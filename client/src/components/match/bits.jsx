// Tiny match fragments: team names, card pips, scores.
import { cx } from '../ui';
import { teamKnown, teamName } from '../../lib/format';

/** Team name; italic + muted while it is still a slot ("Winner PQ1"), bold when it won. */
export const TeamName = ({ match, side, className }) => (
  <span className={cx('team', !teamKnown(match, side) && 'pend', match.winner === side && 'win', className)}>{teamName(match, side)}</span>
);

export const CardChip = ({ kind }) => <i className={kind === 'r' ? 'card-r' : kind === 'yy' ? 'card-yy' : 'card-y'} aria-hidden="true" />;

/** Yellow / second-yellow / red pips for one side. */
export function CardPips({ cards }) {
  const pips = [...Array(cards.y).fill('y'), ...Array(cards.yy).fill('yy'), ...Array(cards.r).fill('r')];
  const label = [cards.y && `${cards.y} yellow`, cards.yy && `${cards.yy} second yellow`, cards.r && `${cards.r} red`].filter(Boolean).join(', ');
  return <span className="pips" role={label ? 'img' : undefined} aria-label={label || undefined}>{pips.map((k, i) => <CardChip key={i} kind={k} />)}</span>;
}

/** Big score '2 – 1' with a faint dash. */
export const BigScore = ({ match, className }) => (
  <div className={cx('d big-score', className)}>{match.sa}<span className="dash">–</span>{match.sb}</div>
);
