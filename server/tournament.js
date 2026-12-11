'use strict';
// TRACE Technoball 7.0 — fixtures, groups and the rules that turn results into tables and brackets.
// Source: "ESPA EIEME TRACE Technoball 7.0 Schedule" and "Rules & Regulations" (docs/).

const META = {
  title: 'TRACE Technoball 7.0',
  season: 'Season 7',
  venue: 'Salah Al Deen Grounds, Al Mamzar',
  date: '2026-12-13',
  dateLabel: 'Sun 13 Dec 2026',
  timezone: 'Asia/Dubai',
};

const GROUNDS = [
  { id: 'G1', n: 1, name: 'Al Dharis Arena', short: 'Al Dharis' },
  { id: 'G2', n: 2, name: 'Prosperity Park', short: 'Prosperity' },
  { id: 'G3', n: 3, name: 'Comerapay Court', short: 'Comerapay' },
];

const CATS = {
  classic: 'Classic',
  plate: 'Plate',
  masters: 'Masters',
  ladies: 'Ladies',
  kids: 'Kids',
};

const GROUPS = [
  { id: 'A', name: 'Group A', cat: 'classic', color: '#3E8EE0', teams: ['BIT', 'MACE', 'ILAHIA'] },
  { id: 'B', name: 'Group B', cat: 'classic', color: '#F08A1C', teams: ['MESCE', 'IESCE', 'WEC'] },
  { id: 'C', name: 'Group C', cat: 'classic', color: '#4CAF62', teams: ['MEA', 'NSSCE', 'GECK'] },
  { id: 'D', name: 'Group D', cat: 'classic', color: '#A148C2', teams: ['CEKA', 'AEC', 'HKBK'] },
  { id: 'E', name: 'Group E', cat: 'classic', color: '#E4507F', teams: ['KEAN FC', 'AWH', 'CUBAA'] },
  { id: 'F', name: 'Group F', cat: 'classic', color: '#1E9E90', teams: ['VAST FC', 'PACE', 'KVGCE'] },
  { id: 'G', name: 'Group G', cat: 'classic', color: '#E5B800', teams: ['KEE', 'TRACE', 'CETA'] },
  { id: 'H', name: 'Group H', cat: 'classic', color: '#8D6E63', teams: ['AMCET', 'TKMCE', 'VJEC'] },
  { id: 'MA', name: 'Group MA', cat: 'masters', color: '#D93A3A', teams: ['AEC', 'CEKA', 'KEE', 'TRACE'] },
  { id: 'MB', name: 'Group MB', cat: 'masters', color: '#3A50D0', teams: ['MESCE', 'NI-TTE', 'NIT', 'TKMCE'] },
  { id: 'LA', name: 'Group LA', cat: 'ladies', color: '#E85A9B', teams: ['PACE', 'TRACE', 'GECK'] },
  { id: 'LB', name: 'Group LB', cat: 'ladies', color: '#E85A9B', teams: ['ACE', 'CUBAA', 'MESCE'] },
  { id: 'KA', name: 'Group KA', cat: 'kids', color: '#9AA0AE', teams: ['ACE', 'GECK', 'MESCE'] },
  { id: 'KB', name: 'Group KB', cat: 'kids', color: '#9AA0AE', teams: ['CEKA', 'KVGCE', 'AEC'] },
  { id: 'KC', name: 'Group KC', cat: 'kids', color: '#9AA0AE', teams: ['PACE', 'KEE', 'TRACE'] },
  // Kids final: the three group winners play each other.
  { id: 'KF', name: 'Kids final group', cat: 'kids', color: '#E3262F', teams: ['@KAW', '@KBW', '@KCW'] },
];

// What is being played in each time slot (the "Phases" column of the schedule).
const SLOTS = [
  { time: '13:30', phase: 'Group stage · Classic' },
  { time: '13:50', phase: 'Group stage · Classic' },
  { time: '14:10', phase: 'Group stage · Classic' },
  { time: '14:30', phase: 'Group stage · Classic' },
  { time: '14:50', phase: 'Group stage · Classic' },
  { time: '15:10', phase: 'Group stage · Classic' },
  { time: '15:30', phase: 'Group stage · Classic & Masters' },
  { time: '15:50', phase: 'Group stage · Classic & Masters' },
  { time: '16:10', phase: 'Group stage · Classic & Masters' },
  { time: '16:30', phase: 'Pre-QF · Classic · Masters groups' },
  { time: '16:50', phase: 'Pre-QF · Classic · Masters groups' },
  { time: '17:10', phase: 'Pre-QF · Classic · Masters groups' },
  { time: '17:30', phase: 'Pre-QF · Classic · Masters groups' },
  { time: '17:50', phase: 'Plate QF · Masters groups' },
  { time: '18:10', phase: 'Plate QF · Ladies & Kids' },
  { time: '18:30', phase: 'Masters groups · Ladies & Kids' },
  { time: '18:50', phase: 'Masters groups · Ladies & Kids' },
  { time: '19:10', phase: 'Quarter-finals · Ladies & Kids' },
  { time: '19:30', phase: 'Quarter-finals · Ladies & Kids' },
  { time: '19:50', phase: 'Plate semi-finals · Ladies & Kids' },
  { time: '20:10', phase: 'Masters semi-finals · Ladies & Kids' },
  { time: '20:30', phase: 'Classic semi-finals · Plate final' },
  { time: '20:50', phase: 'Masters final' },
  { time: '21:10', phase: 'Classic final' },
];

const LADIES_KIDS_WINDOW = { from: '18:10', to: '20:30', ground: 'G3', label: 'Ladies & Kids · 6:10 – 8:30 PM' };

// Durations (minutes) from Rules III: 2×7 (1 min break) for group, pre-QF, QF and plate;
// 2×9 (2 min break) for Classic & Masters semi-finals and finals.
const SHORT = { half: 7, brk: 1 };
const LONG = { half: 9, brk: 2 };

const STAGE_LABEL = {
  group: 'Group stage', pq: 'Pre-quarter final', qf: 'Quarter-final', sf: 'Semi-final', final: 'Final',
  plqf: 'Plate quarter-final', plsf: 'Plate semi-final', plf: 'Plate final',
  msf: 'Masters semi-final', mf: 'Masters final',
  lsf: 'Ladies semi-final', lf: 'Ladies final', kf: 'Kids final group',
};

const FIXTURES = [];
let ORDER = 0;
function fx(id, time, ground, cat, stage, a, b, extra = {}) {
  const ko = !['group', 'kf'].includes(stage);
  const dur = ['sf', 'final', 'msf', 'mf'].includes(stage) ? LONG : SHORT;
  FIXTURES.push({ id, time, ground, cat, stage, a, b, knockout: ko, half: dur.half, brk: dur.brk, order: ++ORDER, group: null, ...extra });
}
const grp = (id, time, ground, group, a, b) => {
  const g = GROUPS.find((x) => x.id === group);
  fx(id, time, ground, g.cat, group === 'KF' ? 'kf' : 'group', a, b, { group });
};

// ---- Timed schedule, slot by slot (G1, G2, G3) ----
grp('M1', '13:30', 'G1', 'A', 'BIT', 'ILAHIA');
grp('M2', '13:30', 'G2', 'D', 'CEKA', 'HKBK');
grp('M3', '13:30', 'G3', 'G', 'KEE', 'CETA');
grp('M4', '13:50', 'G1', 'B', 'MESCE', 'WEC');
grp('M5', '13:50', 'G2', 'E', 'KEAN FC', 'CUBAA');
grp('M6', '13:50', 'G3', 'H', 'AMCET', 'VJEC');
grp('M7', '14:10', 'G1', 'C', 'MEA', 'GECK');
grp('M8', '14:10', 'G2', 'F', 'VAST FC', 'KVGCE');
grp('M9', '14:10', 'G3', 'G', 'TRACE', 'CETA');
grp('M10', '14:30', 'G1', 'A', 'MACE', 'ILAHIA');
grp('M11', '14:30', 'G2', 'D', 'AEC', 'HKBK');
grp('M12', '14:30', 'G3', 'H', 'TKMCE', 'VJEC');
grp('M13', '14:50', 'G1', 'B', 'IESCE', 'WEC');
grp('M14', '14:50', 'G2', 'E', 'AWH', 'CUBAA');
grp('M15', '14:50', 'G3', 'G', 'KEE', 'TRACE');
grp('M16', '15:10', 'G1', 'C', 'NSSCE', 'GECK');
grp('M17', '15:10', 'G2', 'F', 'PACE', 'KVGCE');
grp('M18', '15:10', 'G3', 'H', 'AMCET', 'TKMCE');
grp('M19', '15:30', 'G1', 'A', 'BIT', 'MACE');
grp('M20', '15:30', 'G2', 'D', 'CEKA', 'AEC');
grp('MM1', '15:30', 'G3', 'MA', 'KEE', 'TRACE');
grp('M21', '15:50', 'G1', 'B', 'MESCE', 'IESCE');
grp('M22', '15:50', 'G2', 'E', 'KEAN FC', 'AWH');
grp('MM2', '15:50', 'G3', 'MB', 'NIT', 'TKMCE');
grp('M23', '16:10', 'G1', 'C', 'MEA', 'NSSCE');
grp('M24', '16:10', 'G2', 'F', 'VAST FC', 'PACE');
grp('MM3', '16:10', 'G3', 'MA', 'AEC', 'CEKA');
fx('PQ1', '16:30', 'G1', 'classic', 'pq', '@AW', '@BR');
fx('PQ3', '16:30', 'G2', 'classic', 'pq', '@CW', '@DR');
grp('MM4', '16:30', 'G3', 'MB', 'MESCE', 'NI-TTE');
fx('PQ2', '16:50', 'G1', 'classic', 'pq', '@BW', '@AR');
fx('PQ4', '16:50', 'G2', 'classic', 'pq', '@DW', '@CR');
grp('MM5', '16:50', 'G3', 'MA', 'KEE', 'AEC');
fx('PQ5', '17:10', 'G1', 'classic', 'pq', '@EW', '@FR');
fx('PQ7', '17:10', 'G2', 'classic', 'pq', '@GW', '@HR');
grp('MM6', '17:10', 'G3', 'MB', 'NIT', 'MESCE');
fx('PQ6', '17:30', 'G1', 'classic', 'pq', '@FW', '@ER');
fx('PQ8', '17:30', 'G2', 'classic', 'pq', '@HW', '@GR');
grp('MM7', '17:30', 'G3', 'MA', 'CEKA', 'TRACE');
fx('PLQF1', '17:50', 'G1', 'plate', 'plqf', '@AP', '@EP');
fx('PLQF3', '17:50', 'G2', 'plate', 'plqf', '@CP', '@GP');
grp('MM8', '17:50', 'G3', 'MB', 'NI-TTE', 'TKMCE');
fx('PLQF2', '18:10', 'G1', 'plate', 'plqf', '@BP', '@FP');
fx('PLQF4', '18:10', 'G2', 'plate', 'plqf', '@DP', '@HP');
grp('MM9', '18:30', 'G1', 'MA', 'AEC', 'TRACE');
grp('MM10', '18:30', 'G2', 'MB', 'MESCE', 'TKMCE');
grp('MM11', '18:50', 'G1', 'MA', 'CEKA', 'KEE');
grp('MM12', '18:50', 'G2', 'MB', 'NI-TTE', 'NIT');
fx('QF1', '19:10', 'G1', 'classic', 'qf', '@W:PQ1', '@W:PQ3');
fx('QF3', '19:10', 'G2', 'classic', 'qf', '@W:PQ5', '@W:PQ7');
fx('QF2', '19:30', 'G1', 'classic', 'qf', '@W:PQ2', '@W:PQ4');
fx('QF4', '19:30', 'G2', 'classic', 'qf', '@W:PQ6', '@W:PQ8');
fx('PLSF1', '19:50', 'G1', 'plate', 'plsf', '@W:PLQF1', '@W:PLQF3');
fx('PLSF2', '19:50', 'G2', 'plate', 'plsf', '@W:PLQF2', '@W:PLQF4');
fx('MSF1', '20:10', 'G1', 'masters', 'msf', '@MAW', '@MBR');
fx('MSF2', '20:10', 'G2', 'masters', 'msf', '@MBW', '@MAR');
fx('SF1', '20:30', 'G1', 'classic', 'sf', '@W:QF1', '@W:QF3');
fx('SF2', '20:30', 'G2', 'classic', 'sf', '@W:QF2', '@W:QF4');
fx('PLF', '20:30', 'G3', 'plate', 'plf', '@W:PLSF1', '@W:PLSF2');
fx('MF', '20:50', 'G2', 'masters', 'mf', '@W:MSF1', '@W:MSF2');
fx('F', '21:10', 'G1', 'classic', 'final', '@W:SF1', '@W:SF2');

// ---- Ladies & Kids: Ground 3, 6:10–8:30 PM. The schedule gives the window, not kick-off times,
// so these run in this order and the ground admin starts each one when the pitch is free.
const lk = { time: null, window: true };
grp('LA1', null, 'G3', 'LA', 'PACE', 'TRACE');
grp('LB1', null, 'G3', 'LB', 'ACE', 'CUBAA');
grp('KA1', null, 'G3', 'KA', 'ACE', 'GECK');
grp('KB1', null, 'G3', 'KB', 'CEKA', 'KVGCE');
grp('KC1', null, 'G3', 'KC', 'PACE', 'KEE');
grp('LA2', null, 'G3', 'LA', 'TRACE', 'GECK');
grp('LB2', null, 'G3', 'LB', 'CUBAA', 'MESCE');
grp('KA2', null, 'G3', 'KA', 'GECK', 'MESCE');
grp('KB2', null, 'G3', 'KB', 'KVGCE', 'AEC');
grp('KC2', null, 'G3', 'KC', 'KEE', 'TRACE');
grp('LA3', null, 'G3', 'LA', 'PACE', 'GECK');
grp('LB3', null, 'G3', 'LB', 'ACE', 'MESCE');
grp('KA3', null, 'G3', 'KA', 'ACE', 'MESCE');
grp('KB3', null, 'G3', 'KB', 'CEKA', 'AEC');
grp('KC3', null, 'G3', 'KC', 'PACE', 'TRACE');
fx('LSF1', null, 'G3', 'ladies', 'lsf', '@LAW', '@LBR');
fx('LSF2', null, 'G3', 'ladies', 'lsf', '@LBW', '@LAR');
grp('KF1', null, 'G3', 'KF', '@KAW', '@KBW');
grp('KF2', null, 'G3', 'KF', '@KBW', '@KCW');
grp('KF3', null, 'G3', 'KF', '@KAW', '@KCW');
fx('LF', null, 'G3', 'ladies', 'lf', '@W:LSF1', '@W:LSF2');
for (const f of FIXTURES) if (f.time === null) Object.assign(f, lk);

const FIX = Object.fromEntries(FIXTURES.map((f) => [f.id, f]));
const GRP = Object.fromEntries(GROUPS.map((g) => [g.id, g]));

// ---------------------------------------------------------------------------------------------
// Match state

function blankMatch(id) {
  return {
    id, status: 'scheduled', // scheduled | live | ft | walkover | void
    phase: 0, // 0 not started · 1 first half · 2 half-time · 3 second half · 4 full time
    periodStart: null, // ms timestamp the running half kicked off
    sa: 0, sb: 0, pa: null, pb: null, // goals, penalty shoot-out
    wo: null, // walkover: side awarded the win ('a' | 'b')
    cards: { a: { y: 0, yy: 0, r: 0 }, b: { y: 0, yy: 0, r: 0 } },
    events: [], notes: '', updatedAt: null, updatedBy: null,
  };
}

// Discipline points (Rules III, tie-breaker 4): yellow 1, dismissal for two yellows 3, direct red 4.
// A second yellow is logged as its own card worth 2, so with the first yellow it totals 3.
const discipline = (c) => c.y + 2 * c.yy + 4 * c.r;

// ---------------------------------------------------------------------------------------------
// Derivation: standings, slot resolution, winners

function refLabel(ref) {
  if (!ref.startsWith('@')) return ref;
  const r = ref.slice(1);
  if (r.startsWith('W:')) return 'Winner ' + r.slice(2);
  const g = r.slice(0, -1), pos = r.slice(-1);
  return (pos === 'W' ? 'Winner ' : pos === 'R' ? 'Runner-up ' : '3rd ') + g;
}

function derive(state) {
  const matches = state.matches;
  const cache = { groups: {}, winners: {} };

  function winnerSide(f, m) {
    if (m.status === 'walkover') return m.wo;
    if (m.status !== 'ft') return null;
    if (m.sa !== m.sb) return m.sa > m.sb ? 'a' : 'b';
    if (f.knockout && m.pa != null && m.pb != null && m.pa !== m.pb) return m.pa > m.pb ? 'a' : 'b';
    return null;
  }

  function resolve(ref, seen = new Set()) {
    if (!ref.startsWith('@')) return ref;
    if (seen.has(ref)) return null;
    seen.add(ref);
    const r = ref.slice(1);
    if (r.startsWith('W:')) {
      const id = r.slice(2), f = FIX[id], m = matches[id];
      const side = winnerSide(f, m);
      if (!side) return null;
      return resolve(side === 'a' ? f.a : f.b, seen);
    }
    const gid = r.slice(0, -1), pos = { W: 0, R: 1, P: 2 }[r.slice(-1)];
    const g = table(gid);
    if (!g.complete) return null;
    return g.rows[pos] ? g.rows[pos].team : null;
  }

  function table(gid) {
    if (cache.groups[gid]) return cache.groups[gid];
    const g = GRP[gid];
    const teams = g.teams.map((t) => ({ ref: t, team: resolve(t) }));
    const fixtures = FIXTURES.filter((f) => f.group === gid);
    const rows = teams.map((t, i) => ({ team: t.team || refLabel(t.ref), resolved: !!t.team, seed: i, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, dp: 0 }));
    const byName = Object.fromEntries(rows.map((r) => [r.team, r]));
    const results = [];
    let done = 0;
    for (const f of fixtures) {
      const m = matches[f.id];
      if (['ft', 'walkover', 'void'].includes(m.status)) done++;
      if (!['ft', 'walkover'].includes(m.status)) continue;
      const A = byName[resolve(f.a)], B = byName[resolve(f.b)];
      if (!A || !B) continue;
      let ga = m.sa, gb = m.sb;
      if (m.status === 'walkover') { ga = m.wo === 'a' ? 2 : 0; gb = m.wo === 'b' ? 2 : 0; }
      results.push({ a: A.team, b: B.team, ga, gb });
      for (const [T, gf, gaa, side] of [[A, ga, gb, 'a'], [B, gb, ga, 'b']]) {
        T.p++; T.gf += gf; T.ga += gaa;
        if (gf > gaa) { T.w++; T.pts += 3; } else if (gf === gaa) { T.d++; T.pts += 1; } else T.l++;
        T.dp += discipline(m.cards[side]);
      }
    }
    for (const r of rows) r.gd = r.gf - r.ga;

    // Tie-breakers (Rules III): points, goal difference, goals scored, head-to-head,
    // disciplinary record (fewer points first), then toss — entered by an admin as a manual order.
    const h2h = (x, y) => {
      let px = 0, py = 0;
      for (const res of results) {
        if (res.a === x.team && res.b === y.team) { px += res.ga > res.gb ? 3 : res.ga === res.gb ? 1 : 0; py += res.gb > res.ga ? 3 : res.ga === res.gb ? 1 : 0; }
        if (res.b === x.team && res.a === y.team) { px += res.gb > res.ga ? 3 : res.ga === res.gb ? 1 : 0; py += res.ga > res.gb ? 3 : res.ga === res.gb ? 1 : 0; }
      }
      return py - px;
    };
    const manual = (state.groupOrder || {})[gid];
    rows.sort((x, y) => (y.pts - x.pts) || (y.gd - x.gd) || (y.gf - x.gf) || h2h(x, y) || (x.dp - y.dp) || (x.seed - y.seed));
    let manualApplied = false;
    if (manual && manual.length === rows.length && manual.every((t) => byName[t])) {
      rows.sort((x, y) => manual.indexOf(x.team) - manual.indexOf(y.team));
      manualApplied = true;
    }
    const out = {
      id: g.id, name: g.name, cat: g.cat, color: g.color,
      complete: fixtures.length > 0 && done === fixtures.length && rows.every((r) => r.resolved),
      played: done, total: fixtures.length, manual: manualApplied,
      rows: rows.map(({ seed, resolved, ...r }) => ({ ...r, resolved })),
    };
    cache.groups[gid] = out;
    return out;
  }

  const groups = GROUPS.map((g) => table(g.id));

  const list = FIXTURES.map((f) => {
    const m = matches[f.id];
    const aName = resolve(f.a), bName = resolve(f.b);
    const side = winnerSide(f, m);
    return {
      ...f,
      stageLabel: STAGE_LABEL[f.stage],
      aLabel: aName || refLabel(f.a), bLabel: bName || refLabel(f.b),
      aResolved: !!aName, bResolved: !!bName,
      status: m.status, phase: m.phase, periodStart: m.periodStart,
      sa: m.sa, sb: m.sb, pa: m.pa, pb: m.pb, wo: m.wo, winner: side,
      cards: m.cards, events: m.events, notes: m.notes, updatedAt: m.updatedAt, updatedBy: m.updatedBy,
    };
  });

  const byId = Object.fromEntries(list.map((x) => [x.id, x]));
  const champ = (id) => { const x = byId[id]; return x.winner ? (x.winner === 'a' ? x.aLabel : x.bLabel) : null; };
  const kf = groups.find((g) => g.id === 'KF');
  const champions = {
    classic: champ('F'), plate: champ('PLF'), masters: champ('MF'), ladies: champ('LF'),
    kids: kf.complete ? kf.rows[0].team : null,
  };

  return { meta: META, grounds: GROUNDS, cats: CATS, slots: SLOTS, window: LADIES_KIDS_WINDOW, groups, matches: list, champions };
}

module.exports = { META, GROUNDS, GROUPS, FIXTURES, FIX, SLOTS, blankMatch, discipline, derive };
