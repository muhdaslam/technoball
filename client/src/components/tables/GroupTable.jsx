import { Card, cx } from '../ui';
import { StandingsTable } from './StandingsTable';

/** Group name + state badge above its standings. `framed` wraps it in a card (phones). */
export function GroupTable({ group, live, framed, size }) {
  const badge = live
    ? <span className="badge live-t">● LIVE</span>
    : group.complete
      ? <span className="badge ok">{framed ? 'Final' : 'FINAL'}{group.manual ? ' · toss' : ''}</span>
      : framed ? <span className="badge">{group.played}/{group.total} played</span> : null;
  const body = (
    <>
      <div className="gt-name"><span className="sw" style={{ background: group.color }} />{group.name}{badge}</div>
      <StandingsTable group={group} size={size} />
    </>
  );
  return framed ? <Card className="gt gt-framed">{body}</Card> : <div className={cx('gt')}>{body}</div>;
}
