// Read-only queries over the live tournament payload from the server.
import { isDone, isPlayed } from './format';

export const byOrder = (a, b) => a.order - b.order;

export const liveMatches = (d) => d.matches.filter((m) => m.status === 'live').sort((a, b) => a.ground.localeCompare(b.ground) || byOrder(a, b));

/** Everything on one ground, plus what is live now and what is next. */
export function groundNow(d, groundId) {
  const list = d.matches.filter((m) => m.ground === groundId).sort(byOrder);
  return { list, live: list.filter((m) => m.status === 'live'), next: list.find((m) => m.status === 'scheduled') };
}

export const nextKickOff = (d) => d.matches.filter((m) => m.status === 'scheduled' && m.time).sort(byOrder)[0];

export const latestResults = (d, n = 8) => d.matches.filter(isPlayed).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, n);

export const groupsOf = (d, cat) => d.groups.filter((g) => g.cat === cat);

/**
 * Groups to show for a category. Kids show KA, KB and KC until all three are complete; the final
 * group (KF, the three group winners) is hidden until then. After that all four show, the final
 * group first.
 */
export function shownGroups(d, cat) {
  const groups = groupsOf(d, cat);
  if (cat !== 'kids') return groups;
  const first = groups.filter((g) => g.id !== 'KF');
  if (!first.every((g) => g.complete)) return first;
  return [...groups.filter((g) => g.id === 'KF'), ...first]; // final group first, then KA, KB, KC
}

export const groupIsLive = (d, groupId) => d.matches.some((m) => m.group === groupId && m.status === 'live');

export const ground = (d, id) => d.grounds.find((g) => g.id === id);

/** The two next timed slots that still have matches to play (TV "up next"). */
export function upcomingSlots(d, count = 2) {
  const sched = d.matches.filter((m) => m.status === 'scheduled' && m.time).sort(byOrder);
  return [...new Set(sched.map((m) => m.time))].slice(0, count).map((time) => ({ time, matches: sched.filter((m) => m.time === time) }));
}

/** Phase of the day: the slot of the earliest live match, else the next scheduled slot. */
export function currentPhase(d) {
  const slotOf = (m) => d.slots.find((s) => s.time === m.time);
  const live = d.matches.filter((m) => m.status === 'live' && m.time).sort(byOrder);
  if (live.length) return { text: slotOf(live[0])?.phase ?? live[0].stageLabel, live: true, time: live[0].time };
  if (d.matches.some((m) => m.status === 'live')) return { text: 'Ladies & Kids', live: true };
  const next = nextKickOff(d);
  if (next) return { text: slotOf(next)?.phase ?? next.stageLabel, live: false, time: next.time };
  // Untimed Ladies & Kids games (no kick-off time) can still be left after the last timed game.
  if (d.matches.some((m) => !m.time && !isDone(m))) return { text: 'Ladies & Kids', live: false };
  return { text: 'Tournament complete', live: false };
}

/** Fixtures grouped into time slots, with the Ladies & Kids block slotted in at 6:10 PM. */
export function fixtureSlots(d, matches) {
  const slots = [];
  for (const s of d.slots) {
    const rows = matches.filter((m) => m.time === s.time);
    if (rows.length) slots.push({ key: s.time, time: s.time, title: null, phase: s.phase, rows });
    if (s.time === d.window.from) {
      const lk = matches.filter((m) => !m.time);
      if (lk.length) slots.push({ key: 'lk', time: null, title: '6:10 – 8:30 PM', phase: 'Ladies & Kids · Ground 3', rows: lk });
    }
  }
  return slots.map((s) => ({ ...s, live: s.rows.some((m) => m.status === 'live') }));
}

/** True once every group of a category is complete (e.g. 'classic', 'masters', 'ladies'). */
export const groupsDone = (d, cat) => groupsOf(d, cat).every((g) => g.complete);
