import { Card } from '../../components/ui';
import { LiveMatchCard, TeamName } from '../../components/match';
import { metaLine, when } from '../../lib/format';
import { groundNow } from '../../lib/selectors';

/** One ground on the TV: its live match, else the next one due, else "all played". */
export function GroundPanel({ data, ground: g }) {
  const { live, next } = groundNow(data, g.id);
  const title = `${g.id} · ${g.name}`;
  if (live[0]) {
    return <LiveMatchCard match={live[0]} title={title} size="lg" extra={live.length > 1 ? ` · +${live.length - 1} more` : null} />;
  }
  return (
    <Card as="article" className="live-card live-card-lg">
      <div className="live-card-head"><span className="k fg">{title}</span>{next && <span className="mut strong">NEXT · {when(next)}</span>}</div>
      {next ? (
        <>
          <div className="live-card-board">
            <span className="d tn"><TeamName match={next} side="a" /></span>
            <span className="d big-score faint" style={{ fontSize: 40 }}>vs</span>
            <span className="d tn ta-r"><TeamName match={next} side="b" /></span>
          </div>
          <div className="live-card-meta">{metaLine(next)}</div>
        </>
      ) : <div className="d tv-done">All matches played</div>}
    </Card>
  );
}
