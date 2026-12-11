import { Card, cx } from '../ui';
import { teamKnown, teamName, when } from '../../lib/format';
import { MatchClock, MatchStatus } from './MatchClock';

function Line({ m, side, compact }) {
  const showScore = !['scheduled', 'void'].includes(m.status);
  return (
    <div className={cx('ko-line', m.winner && m.winner !== side && 'lose')}>
      <span className={cx('n', !teamKnown(m, side) && 'pend', m.winner === side && 'win')}>{compact && !teamKnown(m, side) ? 'TBD' : teamName(m, side)}</span>
      <span className="v">{showScore && m[`s${side}`]}{showScore && m.pa != null && <small> ({m[`p${side}`]})</small>}</span>
    </div>
  );
}

/**
 * Knockout tie. variant 'card' (public Knockouts tab) or 'mini' (TV bracket).
 * compact (bracket boxes) shows only the kick-off time (no AM/PM, no ground; none for the untimed
 * Ladies & Kids games) and undecided teams as TBD.
 */
export function KnockoutCard({ match: m, variant = 'card', onOpen, compact }) {
  if (variant === 'mini') {
    return (
      <div className={cx('mc', m.status === 'live' && 'live')}>
        <div className="hd">
          <span>{m.id}</span>
          <span>{m.status === 'live' ? <span className="live-t">● <MatchClock match={m} /></span> : m.status === 'scheduled' ? (compact ? (m.time ? when(m).replace(/\s?[AP]M$/, '') : '') : `${when(m)} · ${m.ground}`) : <MatchStatus match={m} />}</span>
        </div>
        <Line m={m} side="a" compact={compact} /><Line m={m} side="b" compact={compact} />
      </div>
    );
  }
  return (
    <Card as="button" type="button" className="ko" onClick={() => onOpen?.(m.id)}>
      <div className="ko-head"><span className="k">{m.id} · {when(m)} · {m.ground}</span><MatchStatus match={m} /></div>
      <Line m={m} side="a" /><Line m={m} side="b" />
    </Card>
  );
}
