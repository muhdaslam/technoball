'use strict';
// Technoball 7.0 live server — no dependencies, Node 18+.
// Serves the React app (public board /, TV board /tv, match control /admin) from dist/,
// keeps tournament state in SQLite (data/technoball.db) and pushes every change to all screens over SSE.

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const T = require('./tournament');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist'); // React build (npm run build)
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
const DEFAULT_PASSWORD = 'technoball';
const SESSION_MS = 36 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------------------------
// State + persistence (SQLite, see db.js). The server keeps the live state in memory for speed
// and writes every change through to the database in one transaction.

fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_FILE = path.join(DATA_DIR, 'technoball.db');
const store = require('./db').open(DB_FILE);

function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 32).toString('hex') };
}

let state = store.loadState();
state.auth = store.getSetting('auth');
if (!state.auth || (state.auth.isDefault && process.env.ADMIN_PASSWORD)) {
  state.auth = { ...hashPassword(process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD), isDefault: !process.env.ADMIN_PASSWORD };
  store.setSetting('auth', state.auth);
}

// Hourly snapshots in data/backups — cheap insurance on match day.
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
fs.mkdirSync(BACKUP_DIR, { recursive: true });
function snapshot(file) { try { fs.unlinkSync(file); } catch {} store.backup(file); return file; }
setInterval(() => {
  try { snapshot(path.join(BACKUP_DIR, 'technoball-' + String(new Date().getHours()).padStart(2, '0') + 'h.db')); } catch (e) { console.error('Backup failed:', e.message); }
}, 60 * 60 * 1000).unref();

// ---------------------------------------------------------------------------------------------
// Public payload + live push

let payloadCache = null;
function payload() {
  if (!payloadCache || payloadCache.version !== state.version) {
    payloadCache = { version: state.version, json: JSON.stringify({ version: state.version, ...T.derive(state) }) };
  }
  return payloadCache.json;
}

const clients = new Set();
let pushTimer = null;
function changed() {
  state.version++;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    const msg = 'event: state\ndata: ' + payload() + '\n\n';
    for (const res of clients) res.write(msg);
  }, 60);
}
setInterval(() => {
  const ping = 'event: ping\ndata: ' + Date.now() + '\n\n';
  for (const res of clients) res.write(ping);
}, 20000).unref();

// ---------------------------------------------------------------------------------------------
// Auth

function newSession(user) {
  const token = crypto.randomBytes(24).toString('hex');
  store.addSession(token, user, Date.now() + SESSION_MS);
  return token;
}
function sessionFor(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  const s = token && store.getSession(token);
  return s ? { token, ...s } : null;
}
const attempts = new Map();
function rateLimited(ip) {
  const now = Date.now(), a = (attempts.get(ip) || []).filter((t) => now - t < 60000);
  a.push(now);
  attempts.set(ip, a);
  return a.length > 10;
}
function checkPassword(pw) {
  const { hash } = hashPassword(String(pw || ''), state.auth.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(state.auth.hash, 'hex'));
}

// ---------------------------------------------------------------------------------------------
// Match actions — sent as small commands so several ground admins never overwrite each other.

class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const SIDES = ['a', 'b'];
const int = (v, min = 0, max = 99) => { if (v == null || v === '') return min; const n = Math.floor(Number(v)); if (!Number.isFinite(n)) throw new HttpError(400, 'Bad number'); return Math.max(min, Math.min(max, n)); };
const clean = (v, n = 40) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);

// Match minute for the log, football style: the second half counts on from the first,
// so in a 2×7 game three minutes into the second half reads 10′.
function clockOf(m, halfMins, now = Date.now()) {
  const secs = (m.phase === 1 || m.phase === 3) && m.periodStart ? Math.max(0, Math.floor((now - m.periodStart) / 1000)) : 0;
  const mins = Math.floor(secs / 60) + (m.phase >= 3 ? halfMins : 0);
  return String(mins).padStart(2, '0') + '′';
}

function applyAction(id, body, user) {
  const f = T.FIX[id], m = state.matches[id];
  if (!f || !m) throw new HttpError(404, 'No such match');
  const now = Date.now();
  const side = body.side;
  const log = (kind, s, what) => {
    m.events.unshift({ id: crypto.randomBytes(5).toString('hex'), kind, side: s || null, what: clean(what, 60), t: clockOf(m, f.half, now), ts: now, by: user });
  };
  const needSide = () => { if (!SIDES.includes(side)) throw new HttpError(400, 'side must be a or b'); };
  const player = clean(body.player, 12);
  const pl = player ? ' · #' + player : '';
  const live = () => { if (m.status !== 'live') throw new HttpError(409, 'Match is not live'); };

  switch (body.type) {
    case 'start': {
      if (m.status === 'live') throw new HttpError(409, 'Already live');
      const d = T.derive(state).matches.find((x) => x.id === id);
      if (!d.aResolved || !d.bResolved) throw new HttpError(409, 'Teams for ' + id + ' are not decided yet');
      Object.assign(m, { status: 'live', phase: 1, periodStart: now });
      log('ko', null, 'Kick-off');
      break;
    }
    case 'endHalf': live(); if (m.phase !== 1) throw new HttpError(409, 'Not in first half'); log('ht', null, 'Half-time'); m.phase = 2; m.periodStart = now; break;
    case 'startSecond': live(); if (m.phase !== 2) throw new HttpError(409, 'Not at half-time'); m.phase = 3; m.periodStart = now; log('ko', null, 'Second half'); break;
    case 'finish': {
      live();
      if (f.knockout && m.sa === m.sb) {
        const pa = int(body.pa), pb = int(body.pb);
        if (pa === pb) throw new HttpError(400, 'Knockout draw: enter a penalty shoot-out result with a winner');
        m.pa = pa; m.pb = pb;
      } else { m.pa = null; m.pb = null; }
      Object.assign(m, { status: 'ft', phase: 4 });
      log('ft', null, 'Full time' + (m.pa != null ? ' · pens ' + m.pa + '–' + m.pb : ''));
      break;
    }
    case 'reopen':
      if (m.status !== 'ft') throw new HttpError(409, 'Only a finished match can be reopened');
      Object.assign(m, { status: 'live', phase: 3, pa: null, pb: null });
      log('note', null, 'Reopened');
      break;
    case 'goal': needSide(); live(); m['s' + side]++; log('goal', side, 'Goal' + pl); break;
    case 'undoGoal': {
      needSide();
      if (m['s' + side] <= 0) break;
      m['s' + side]--;
      const i = m.events.findIndex((e) => e.kind === 'goal' && e.side === side);
      if (i >= 0) m.events.splice(i, 1);
      break;
    }
    case 'card': {
      needSide(); live();
      const kind = body.kind;
      if (!['y', 'yy', 'r'].includes(kind)) throw new HttpError(400, 'Bad card');
      m.cards[side][kind]++;
      log(kind, side, { y: 'Yellow', yy: '2nd yellow · sent off', r: 'Red · sent off' }[kind] + pl);
      break;
    }
    case 'deleteEvent': {
      const i = m.events.findIndex((e) => e.id === body.eventId);
      if (i < 0) break;
      const e = m.events[i];
      if (e.kind === 'goal' && e.side && m['s' + e.side] > 0) m['s' + e.side]--;
      if (['y', 'yy', 'r'].includes(e.kind) && e.side && m.cards[e.side][e.kind] > 0) m.cards[e.side][e.kind]--;
      m.events.splice(i, 1);
      break;
    }
    case 'setResult': {
      const status = body.status;
      if (!['scheduled', 'live', 'ft', 'walkover', 'void'].includes(status)) throw new HttpError(400, 'Bad status');
      const sa = int(body.sa), sb = int(body.sb);
      const cards = {};
      for (const s of SIDES) {
        const c = (body.cards || {})[s] || {};
        cards[s] = { y: int(c.y), yy: int(c.yy), r: int(c.r) };
      }
      let pa = null, pb = null, wo = null;
      if (status === 'ft' && f.knockout && sa === sb) {
        pa = int(body.pa); pb = int(body.pb);
        if (pa === pb) throw new HttpError(400, 'Knockout draw: enter a penalty shoot-out result with a winner');
      }
      if (status === 'walkover') { wo = body.wo; if (!SIDES.includes(wo)) throw new HttpError(400, 'Pick the team awarded the walkover'); }
      if (status === 'scheduled') {
        Object.assign(m, T.blankMatch(id), { notes: clean(body.notes, 500) });
        break;
      }
      const before = m.status;
      Object.assign(m, { status, sa: status === 'walkover' ? (wo === 'a' ? 2 : 0) : sa, sb: status === 'walkover' ? (wo === 'b' ? 2 : 0) : sb, pa, pb, wo, cards, notes: clean(body.notes, 500) });
      if (status === 'live' && before !== 'live') Object.assign(m, { phase: 1, periodStart: now });
      if (status === 'ft') m.phase = 4;
      if (status === 'walkover' || status === 'void') m.phase = 0;
      log('note', null, 'Result edited · ' + ({ live: 'Live', ft: 'Full time', walkover: 'Walkover', void: 'Void' }[status]));
      break;
    }
    default: throw new HttpError(400, 'Unknown action');
  }
  m.updatedAt = now;
  m.updatedBy = user;
  store.saveMatch(m, user, body.type, body);
  changed();
}

// ---------------------------------------------------------------------------------------------
// HTTP

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
// The React app handles /, /dashboard (and the old /tv), /live and /admin itself; everything else is a built file.
const APP_ROUTES = new Set(['/', '/dashboard', '/dashboard/', '/tv', '/tv/', '/live', '/live/', '/admin', '/admin/']);

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > 64 * 1024) { reject(new HttpError(413, 'Too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(new HttpError(400, 'Bad JSON')); } });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  const rel = APP_ROUTES.has(pathname) ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const file = path.normalize(path.join(DIST, rel));
  if (!file.startsWith(DIST + path.sep)) return send(res, 404, 'Not found', 'text/plain');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      if (rel === 'index.html') return send(res, 503, 'Frontend not built yet: run "npm run build" (or "npm run dev" while developing).', 'text/plain');
      return send(res, 404, 'Not found', 'text/plain');
    }
    const ext = path.extname(file);
    // Vite's hashed bundles never change; logos change rarely; the HTML must always be fresh.
    const hashed = /-[A-Za-z0-9_-]{8,}\.(js|css)$/.test(file);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : ext === '.png' ? 'public, max-age=86400' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (p === '/api/state' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Server-Now': String(Date.now()) });
      return res.end(payload());
    }
    if (p === '/api/stream' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write('retry: 2000\n\n');
      res.write('event: state\ndata: ' + payload() + '\n\n');
      res.write('event: ping\ndata: ' + Date.now() + '\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }
    if (p === '/api/time') return send(res, 200, { now: Date.now() });

    if (p === '/api/login' && req.method === 'POST') {
      const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
      if (rateLimited(ip)) throw new HttpError(429, 'Too many attempts — wait a minute');
      const body = await readBody(req);
      const user = clean(body.user, 24) || 'admin';
      if (!checkPassword(body.password)) throw new HttpError(401, 'Wrong password');
      return send(res, 200, { token: newSession(user), user, mustChange: !!state.auth.isDefault });
    }

    if (p.startsWith('/api/admin/')) {
      let mm;
      const s = sessionFor(req);
      if (!s) throw new HttpError(401, 'Sign in again');
      if (req.method === 'GET' && p === '/api/admin/me') return send(res, 200, { user: s.user, mustChange: !!state.auth.isDefault });
      if (req.method === 'GET' && p === '/api/admin/export') {
        res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="technoball-7-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json"' });
        return res.end(JSON.stringify({ exportedAt: new Date().toISOString(), ...JSON.parse(payload()), audit: store.db.prepare('SELECT * FROM audit_log ORDER BY id').all() }, null, 2));
      }
      if (req.method === 'GET' && p === '/api/admin/backup.db') {
        const file = snapshot(path.join(BACKUP_DIR, 'download.db'));
        res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': 'attachment; filename="technoball-7-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.db"' });
        return fs.createReadStream(file).pipe(res);
      }
      if (req.method === 'GET' && (mm = p.match(/^\/api\/admin\/audit\/([A-Z0-9]+)$/))) {
        return send(res, 200, store.auditFor(mm[1]));
      }
      if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
      const body = await readBody(req);
      if (p === '/api/admin/logout') { store.dropSession(s.token); return send(res, 200, { ok: true }); }
      if (p === '/api/admin/password') {
        if (!checkPassword(body.current)) throw new HttpError(401, 'Current password is wrong');
        const next = String(body.next || '');
        if (next.length < 6) throw new HttpError(400, 'Use at least 6 characters');
        state.auth = { ...hashPassword(next), isDefault: false };
        store.setSetting('auth', state.auth);
        store.dropOtherSessions(s.token); // sign out every other device
        store.logAction(s.user, 'passwordChanged');
        return send(res, 200, { ok: true });
      }
      if ((mm = p.match(/^\/api\/admin\/match\/([A-Z0-9]+)$/))) {
        applyAction(mm[1], body, s.user);
        return send(res, 200, { ok: true, version: state.version });
      }
      if ((mm = p.match(/^\/api\/admin\/group\/([A-Z]+)\/order$/))) {
        const g = T.GROUPS.find((x) => x.id === mm[1]);
        if (!g) throw new HttpError(404, 'No such group');
        if (Array.isArray(body.order) && body.order.length) state.groupOrder[g.id] = body.order.map((t) => clean(t, 30));
        else delete state.groupOrder[g.id];
        store.saveGroupOrder(g.id, state.groupOrder[g.id] || null, s.user);
        changed();
        return send(res, 200, { ok: true });
      }
      throw new HttpError(404, 'Not found');
    }

    if (req.method === 'GET' || req.method === 'HEAD') return serveStatic(req, res, p);
    throw new HttpError(405, 'Method not allowed');
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.code, { error: e.message });
    console.error(e);
    return send(res, 500, { error: 'Server error' });
  }
});

server.listen(PORT, () => {
  console.log('Technoball 7.0 running on http://localhost:' + PORT);
  console.log('  Public board  /      TV board  /dashboard      Live scores  /live      Match control  /admin');
  console.log('  Database      ' + DB_FILE);
  if (state.auth.isDefault) console.log('  Admin password is the default "' + DEFAULT_PASSWORD + '" — set ADMIN_PASSWORD or change it in /admin before match day.');
});

function shutdown() { try { store.db.close(); } catch {} process.exit(0); }
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
