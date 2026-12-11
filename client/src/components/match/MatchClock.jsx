import { useNow } from '../../store/clock';
import { matchClock } from '../../lib/clock';
import { statusChip } from '../../lib/format';
import { StatusPill } from '../ui';

/** Running clock text: '2H 04:12' (format 'text') or '04:12' (format 'short'). */
export function MatchClock({ match, format = 'text' }) {
  const c = matchClock(match, useNow());
  return <>{format === 'short' ? c.short : c.text}</>;
}

/** Thin progress bar of the full match. */
export function ClockBar({ match }) {
  const c = matchClock(match, useNow());
  return <div className="bar" aria-hidden="true"><div style={{ width: `${c.pct}%` }} /></div>;
}

/** Status chip that shows the running clock while a match is live. */
export function MatchStatus({ match }) {
  const s = statusChip(match);
  return <StatusPill tone={s.tone}>{match.status === 'live' && match.phase !== 2 ? <MatchClock match={match} /> : s.text}</StatusPill>;
}
