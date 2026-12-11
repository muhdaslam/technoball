import { TeamName } from './bits';

function ScoreCell({ m }) {
  if (m.status === 'scheduled') return <span className="sc d faint">vs</span>;
  if (m.status === 'void') return <span className="sc sc-note warn">Void</span>;
  return (
    <span className={m.status === 'live' ? 'sc d live-t' : 'sc d'}>
      {m.sa}–{m.sb}
      {m.pa != null && <small>p {m.pa}–{m.pb}</small>}
      {m.status === 'walkover' && <small className="warn">W/O</small>}
    </span>
  );
}

/** One fixture line: ground · code · team · score · team. Tapping opens the match. */
export function FixtureRow({ match: m, showGround = true, lead, onOpen }) {
  return (
    <button type="button" className="fx" onClick={() => onOpen?.(m.id)}>
      <span className="sm">{showGround ? m.ground : ''}</span>
      <span className="sm">{lead ?? m.id}</span>
      <TeamName match={m} side="a" />
      <ScoreCell m={m} />
      <span className="ta-r"><TeamName match={m} side="b" /></span>
    </button>
  );
}
