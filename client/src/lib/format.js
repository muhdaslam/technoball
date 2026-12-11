// Pure formatting helpers shared by every screen.

/** '13:30' → '1:30 PM' (or '1:30' without the suffix). */
export function fmtTime(hhmm, withSuffix = true) {
  if (!hhmm) return '';
  const [H, M] = hhmm.split(':').map(Number);
  const h = H % 12 || 12;
  return `${h}:${String(M).padStart(2, '0')}${withSuffix ? (H >= 12 ? ' PM' : ' AM') : ''}`;
}

/** Kick-off text; Ladies & Kids games only have a window. */
export const when = (m) => (m.time ? fmtTime(m.time) : '6:10–8:30 PM');

/** 'M7 · Group C', 'PQ1 · Pre-quarter final', 'KF2 · Kids final'. */
export function metaLine(m) {
  if (m.stage === 'kf') return `${m.id} · Kids final`;
  return `${m.id} · ${m.group ? `Group ${m.group}` : m.stageLabel}`;
}

export const teamName = (m, side) => (side === 'a' ? m.aLabel : m.bLabel);
export const teamKnown = (m, side) => (side === 'a' ? m.aResolved : m.bResolved);

/** Signed goal difference with a real minus sign. */
export const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

export const mmss = (secs) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

/** Discipline points (Rules III): yellow 1, second yellow +2 (dismissal = 3), red 4. */
export const discipline = (c) => c.y + 2 * c.yy + 4 * c.r;

export const isPlayed = (m) => m.status === 'ft' || m.status === 'walkover';
export const isDone = (m) => isPlayed(m) || m.status === 'void';

/** Short status used in chips: Live / HT / FT 2–1 / W/O / Void / kick-off time. */
export function statusChip(m) {
  switch (m.status) {
    case 'live': return { tone: 'live', text: m.phase === 2 ? 'HT' : 'Live' };
    case 'ft': return { tone: 'ft', text: `FT ${m.sa}–${m.sb}${m.pa != null ? ' p' : ''}` };
    case 'walkover': return { tone: 'warn', text: 'W/O' };
    case 'void': return { tone: 'warn', text: 'Void' };
    default: return { tone: 'up', text: m.time ? fmtTime(m.time, false) : 'L&K' };
  }
}
