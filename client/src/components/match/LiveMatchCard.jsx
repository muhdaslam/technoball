import { Card, LiveDot, cx } from '../ui';
import { metaLine } from '../../lib/format';
import { BigScore, CardPips, TeamName } from './bits';
import { ClockBar, MatchClock } from './MatchClock';

/**
 * Scoreboard card for a live match — public Live tab, TV ground panels and admin courts.
 * size: 'md' (phones) | 'lg' (TV). Pass href or onClick to make the whole card interactive.
 */
export function LiveMatchCard({ match: m, title, size = 'md', href, onClick, extra, footer }) {
  const Tag = href ? 'a' : onClick ? 'button' : 'article';
  return (
    <Card as={Tag} href={href} onClick={onClick} type={Tag === 'button' ? 'button' : undefined} className={cx('live-card', `live-card-${size}`)}>
      <div className="live-card-head">
        <span className="k fg">{title}</span>
        <span className="live-t live-clock">
          <LiveDot />{m.phase === 2 ? 'HALF-TIME' : <>{size === 'lg' && 'LIVE · '}<MatchClock match={m} format="short" /></>}{extra}
        </span>
      </div>
      <div className="live-card-board">
        <div className="side"><span className="d tn"><TeamName match={m} side="a" /></span><CardPips cards={m.cards.a} /></div>
        <BigScore match={m} />
        <div className="side right"><span className="d tn"><TeamName match={m} side="b" /></span><CardPips cards={m.cards.b} /></div>
      </div>
      {footer ?? (
        <div className="live-card-meta"><span>{metaLine(m)}</span><ClockBar match={m} /><span>{m.half * 2}′</span></div>
      )}
    </Card>
  );
}
