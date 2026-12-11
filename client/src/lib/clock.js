import { mmss } from './format';

/**
 * Match clock, derived from the half's kick-off timestamp so every screen shows the same time.
 * `now` is server-synced (see store/clock.js).
 */
export function matchClock(m, now) {
  if (m.status !== 'live') return { text: '', short: '', pct: m.status === 'ft' ? 100 : 0, running: false };
  const elapsed = m.periodStart ? Math.max(0, Math.floor((now - m.periodStart) / 1000)) : 0;
  const halfSecs = m.half * 60;
  if (m.phase === 2) {
    const left = Math.max(0, m.brk * 60 - elapsed);
    return { text: 'Half-time', short: mmss(left), pct: 50, running: false, halfTime: true };
  }
  const half = m.phase >= 3 ? 2 : 1;
  const pct = Math.min(100, (((half - 1) * halfSecs + Math.min(elapsed, halfSecs)) / (2 * halfSecs)) * 100);
  return { text: `${half}H ${mmss(elapsed)}`, short: mmss(elapsed), of: mmss(halfSecs), pct: Math.round(pct), running: true, over: elapsed > halfSecs };
}

/** Current time of day at the venue. */
export function venueTime(now, timeZone = 'Asia/Dubai') {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).formatToParts(new Date(now));
  const get = (t) => parts.find((p) => p.type === t)?.value ?? '';
  return { hm: `${get('hour')}:${get('minute')}`, ap: get('dayPeriod') };
}
