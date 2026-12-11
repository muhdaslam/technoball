import { teamName } from '../../lib/format';
import { BallIcon, CloseIcon } from '../ui/Icons';
import { CardChip } from './bits';

const REMOVABLE = new Set(['goal', 'y', 'yy', 'r', 'note']);

function Marker({ kind }) {
  if (kind === 'goal') return <BallIcon />;
  if (kind === 'y' || kind === 'yy' || kind === 'r') return <CardChip kind={kind} />;
  return <span className="ev-dot" aria-hidden="true" />;
}

/**
 * Event log, newest first. With onDelete (match control) goals/cards get a remove button;
 * showAuthor adds who entered each event.
 */
export function MatchTimeline({ match: m, onDelete, showAuthor, hideNotes }) {
  const events = hideNotes ? m.events.filter((e) => e.kind !== 'note') : m.events;
  return (
    <ol className="timeline">
      {events.map((e) => (
        <li key={e.id} className={onDelete ? 'ev ev-del' : 'ev'}>
          <span className="d ev-t">{String(e.t || '').replace(/^[12]H\s*/, '')}</span>
          <Marker kind={e.kind} />
          <span>
            {e.side && <><b>{teamName(m, e.side)}</b> · </>}{e.what}
            {showAuthor && e.by && <small className="ev-by">{e.by}</small>}
          </span>
          {onDelete && (REMOVABLE.has(e.kind)
            ? <button type="button" className="ev-x" aria-label="Remove event" onClick={() => onDelete(e)}><CloseIcon /></button>
            : <span />)}
        </li>
      ))}
    </ol>
  );
}
