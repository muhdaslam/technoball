'use strict';
// SQLite store (Node's built-in node:sqlite — no install). One file, WAL mode, every admin
// action committed in a single transaction and recorded in an audit log.
//
//  Reference data (seeded from tournament.js on every start, read-only during play)
//    grounds(id, name)
//    groups(id, name, category, color)
//    group_teams(group_id, seed, team_ref)            team_ref is a team name or a slot like @KAW
//    fixtures(id, ord, category, stage, group_id, ground_id, kickoff, team_a_ref, team_b_ref,
//             knockout, half_minutes, break_minutes)
//
//  Live data (written by match control)
//    match_state(match_id → fixtures.id, status, phase, period_start, score_a, score_b,
//                pens_a, pens_b, walkover_side, yellow/second-yellow/red per side, notes,
//                updated_at, updated_by)
//    match_events(id, match_id, seq, kind, side, what, clock, ts, created_by)
//    group_order(group_id, team_order JSON, set_by, set_at)   manual order after a toss
//    audit_log(id, ts, user, match_id, action, payload JSON)  every admin command, never deleted
//    settings(key, value)                                    admin password hash
//    sessions(token_hash, user, expires_at)

const { DatabaseSync } = require('node:sqlite');
const crypto = require('crypto');
const T = require('./tournament');

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS grounds (
  id    TEXT PRIMARY KEY,
  name  TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS groups (
  id        TEXT PRIMARY KEY,
  name      TEXT NOT NULL,
  category  TEXT NOT NULL CHECK (category IN ('classic','plate','masters','ladies','kids')),
  color     TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS group_teams (
  group_id  TEXT NOT NULL REFERENCES groups(id),
  seed      INTEGER NOT NULL,
  team_ref  TEXT NOT NULL,
  PRIMARY KEY (group_id, seed)
);
CREATE TABLE IF NOT EXISTS fixtures (
  id             TEXT PRIMARY KEY,
  ord            INTEGER NOT NULL,
  category       TEXT NOT NULL,
  stage          TEXT NOT NULL,
  group_id       TEXT REFERENCES groups(id),
  ground_id      TEXT NOT NULL REFERENCES grounds(id),
  kickoff        TEXT,
  team_a_ref     TEXT NOT NULL,
  team_b_ref     TEXT NOT NULL,
  knockout       INTEGER NOT NULL,
  half_minutes   INTEGER NOT NULL,
  break_minutes  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS match_state (
  match_id       TEXT PRIMARY KEY REFERENCES fixtures(id),
  status         TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','ft','walkover','void')),
  phase          INTEGER NOT NULL DEFAULT 0 CHECK (phase BETWEEN 0 AND 4),
  period_start   INTEGER,
  score_a        INTEGER NOT NULL DEFAULT 0,
  score_b        INTEGER NOT NULL DEFAULT 0,
  pens_a         INTEGER,
  pens_b         INTEGER,
  walkover_side  TEXT CHECK (walkover_side IN ('a','b')),
  yellow_a       INTEGER NOT NULL DEFAULT 0,
  second_yellow_a INTEGER NOT NULL DEFAULT 0,
  red_a          INTEGER NOT NULL DEFAULT 0,
  yellow_b       INTEGER NOT NULL DEFAULT 0,
  second_yellow_b INTEGER NOT NULL DEFAULT 0,
  red_b          INTEGER NOT NULL DEFAULT 0,
  notes          TEXT NOT NULL DEFAULT '',
  updated_at     INTEGER,
  updated_by     TEXT
);
CREATE TABLE IF NOT EXISTS match_events (
  id          TEXT PRIMARY KEY,
  match_id    TEXT NOT NULL REFERENCES fixtures(id),
  seq         INTEGER NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('ko','ht','ft','goal','y','yy','r','note')),
  side        TEXT CHECK (side IN ('a','b')),
  what        TEXT NOT NULL,
  clock       TEXT NOT NULL,
  ts          INTEGER NOT NULL,
  created_by  TEXT
);
CREATE INDEX IF NOT EXISTS match_events_by_match ON match_events(match_id, seq);
CREATE TABLE IF NOT EXISTS group_order (
  group_id    TEXT PRIMARY KEY REFERENCES groups(id),
  team_order  TEXT NOT NULL,
  set_by      TEXT,
  set_at      INTEGER
);
CREATE TABLE IF NOT EXISTS audit_log (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  ts        INTEGER NOT NULL,
  user      TEXT,
  match_id  TEXT,
  action    TEXT NOT NULL,
  payload   TEXT
);
CREATE INDEX IF NOT EXISTS audit_by_match ON audit_log(match_id, ts);
CREATE TABLE IF NOT EXISTS settings (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,
  user        TEXT NOT NULL,
  expires_at  INTEGER NOT NULL
);
`;

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

function open(file) {
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  const tx = (fn) => {
    db.exec('BEGIN IMMEDIATE');
    try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
  };

  // ---- seed reference data (idempotent; keeps live data) ----
  tx(() => {
    const g = db.prepare('INSERT INTO grounds(id,name) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name');
    for (const x of T.GROUNDS) g.run(x.id, x.name);
    const gr = db.prepare('INSERT INTO groups(id,name,category,color) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,color=excluded.color');
    const gt = db.prepare('INSERT OR REPLACE INTO group_teams(group_id,seed,team_ref) VALUES(?,?,?)');
    for (const x of T.GROUPS) { gr.run(x.id, x.name, x.cat, x.color); x.teams.forEach((t, i) => gt.run(x.id, i, t)); }
    const f = db.prepare(`INSERT INTO fixtures(id,ord,category,stage,group_id,ground_id,kickoff,team_a_ref,team_b_ref,knockout,half_minutes,break_minutes)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET ord=excluded.ord,category=excluded.category,stage=excluded.stage,group_id=excluded.group_id,
      ground_id=excluded.ground_id,kickoff=excluded.kickoff,team_a_ref=excluded.team_a_ref,team_b_ref=excluded.team_b_ref,knockout=excluded.knockout,
      half_minutes=excluded.half_minutes,break_minutes=excluded.break_minutes`);
    const ms = db.prepare('INSERT OR IGNORE INTO match_state(match_id) VALUES(?)');
    for (const x of T.FIXTURES) {
      f.run(x.id, x.order, x.cat, x.stage, x.group, x.ground, x.time, x.a, x.b, x.knockout ? 1 : 0, x.half, x.brk);
      ms.run(x.id);
    }
  });

  // ---- read everything into the in-memory shape the server works with ----
  function loadState() {
    const matches = {};
    for (const r of db.prepare('SELECT * FROM match_state').all()) {
      matches[r.match_id] = {
        id: r.match_id, status: r.status, phase: r.phase, periodStart: r.period_start,
        sa: r.score_a, sb: r.score_b, pa: r.pens_a, pb: r.pens_b, wo: r.walkover_side,
        cards: { a: { y: r.yellow_a, yy: r.second_yellow_a, r: r.red_a }, b: { y: r.yellow_b, yy: r.second_yellow_b, r: r.red_b } },
        events: [], notes: r.notes, updatedAt: r.updated_at, updatedBy: r.updated_by,
      };
    }
    for (const e of db.prepare('SELECT * FROM match_events ORDER BY match_id, seq DESC').all()) {
      if (matches[e.match_id]) matches[e.match_id].events.push({ id: e.id, kind: e.kind, side: e.side, what: e.what, t: e.clock, ts: e.ts, by: e.created_by });
    }
    const groupOrder = {};
    for (const r of db.prepare('SELECT * FROM group_order').all()) groupOrder[r.group_id] = JSON.parse(r.team_order);
    const version = db.prepare('SELECT COALESCE(MAX(id),0) AS v FROM audit_log').get().v + 1;
    return { version, matches, groupOrder };
  }

  const upsertMatch = db.prepare(`UPDATE match_state SET status=?,phase=?,period_start=?,score_a=?,score_b=?,pens_a=?,pens_b=?,walkover_side=?,
    yellow_a=?,second_yellow_a=?,red_a=?,yellow_b=?,second_yellow_b=?,red_b=?,notes=?,updated_at=?,updated_by=? WHERE match_id=?`);
  const delEvents = db.prepare('DELETE FROM match_events WHERE match_id=?');
  const insEvent = db.prepare('INSERT INTO match_events(id,match_id,seq,kind,side,what,clock,ts,created_by) VALUES(?,?,?,?,?,?,?,?,?)');
  const audit = db.prepare('INSERT INTO audit_log(ts,user,match_id,action,payload) VALUES(?,?,?,?,?)');

  // Persist one match (row + its event list) and the command that changed it, atomically.
  function saveMatch(m, user, action, payload) {
    tx(() => {
      const c = m.cards;
      upsertMatch.run(m.status, m.phase, m.periodStart, m.sa, m.sb, m.pa, m.pb, m.wo, c.a.y, c.a.yy, c.a.r, c.b.y, c.b.yy, c.b.r, m.notes, m.updatedAt, m.updatedBy, m.id);
      delEvents.run(m.id);
      const n = m.events.length;
      m.events.forEach((e, i) => insEvent.run(e.id, m.id, n - i, e.kind, e.side, e.what, e.t, e.ts, e.by || null));
      audit.run(Date.now(), user, m.id, action, JSON.stringify(payload || {}));
    });
  }

  function saveGroupOrder(gid, order, user) {
    tx(() => {
      if (order) db.prepare('INSERT OR REPLACE INTO group_order(group_id,team_order,set_by,set_at) VALUES(?,?,?,?)').run(gid, JSON.stringify(order), user, Date.now());
      else db.prepare('DELETE FROM group_order WHERE group_id=?').run(gid);
      audit.run(Date.now(), user, null, 'groupOrder:' + gid, JSON.stringify({ order }));
    });
  }

  // ---- settings & sessions ----
  const getSetting = (k) => { const r = db.prepare('SELECT value FROM settings WHERE key=?').get(k); return r ? JSON.parse(r.value) : null; };
  const setSetting = (k, v) => db.prepare('INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)').run(k, JSON.stringify(v));

  function addSession(token, user, exp) {
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
    db.prepare('INSERT INTO sessions(token_hash,user,expires_at) VALUES(?,?,?)').run(sha(token), user, exp);
  }
  function getSession(token) {
    const r = db.prepare('SELECT user, expires_at FROM sessions WHERE token_hash=?').get(sha(token));
    return r && r.expires_at > Date.now() ? { user: r.user, exp: r.expires_at } : null;
  }
  const dropSession = (token) => db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(token));
  const dropOtherSessions = (token) => db.prepare('DELETE FROM sessions WHERE token_hash<>?').run(sha(token));

  function logAction(user, action, payload) { audit.run(Date.now(), user, null, action, JSON.stringify(payload || {})); }
  const auditFor = (matchId) => db.prepare('SELECT ts,user,action,payload FROM audit_log WHERE match_id=? ORDER BY id DESC LIMIT 200').all(matchId);

  // Consistent snapshot to a second file while the server keeps running.
  function backup(file) { db.exec("VACUUM INTO '" + file.replace(/'/g, "''") + "'"); }

  return { db, loadState, saveMatch, saveGroupOrder, getSetting, setSetting, addSession, getSession, dropSession, dropOtherSessions, logAction, auditFor, backup };
}

module.exports = { open };
