import { Card, Sheet, SheetClose } from '../../components/ui';
import { BigScore, MatchClock, MatchStatus, MatchTimeline } from '../../components/match';
import { metaLine, teamName, when } from '../../lib/format';
import { ground } from '../../lib/selectors';

/** Details of one match: score, penalties / walkover note, timeline. */
export function MatchSheet({ match: m, data, onClose }) {
  const g = m && ground(data, m.ground);
  const hasEvents = m && m.events.some((e) => e.kind !== 'note');
  return (
    <Sheet open={!!m} onClose={onClose} label="Match details">
      {m && (
        <>
          <div className="sheet-head">
            <div style={{ flex: 1 }}>
              <div className="d sheet-title">{metaLine(m)}</div>
              <div className="sub">{g.id} · {g.name} · {when(m)}</div>
            </div>
            <SheetClose onClose={onClose} />
          </div>
          <Card className="sheet-score">
            <div className="row-between">
              <MatchStatus match={m} />
              {m.status === 'live' && <span className="d sheet-clock"><MatchClock match={m} /></span>}
            </div>
            <div className="live-card-board">
              <span className="d tn">{teamName(m, 'a')}</span>
              {m.status === 'scheduled' ? <div className="d big-score faint">vs</div> : m.status === 'void' ? <div className="d big-score">Void</div> : <BigScore match={m} />}
              <span className="d tn ta-r">{teamName(m, 'b')}</span>
            </div>
            {m.pa != null && <p className="center sub">Penalties {m.pa}–{m.pb}</p>}
            {m.status === 'walkover' && <p className="center warn small">Walkover awarded to {teamName(m, m.wo)} (3 pts, 2–0)</p>}
          </Card>
          {hasEvents ? (
            <div><div className="k fg" style={{ margin: '0 2px 6px' }}>Timeline</div><MatchTimeline match={m} hideNotes /></div>
          ) : (
            <p className="empty-line">{m.status === 'scheduled' ? `Kick-off ${when(m)} · ${m.half * 2} min (2 × ${m.half})` : 'No events recorded.'}</p>
          )}
        </>
      )}
    </Sheet>
  );
}
