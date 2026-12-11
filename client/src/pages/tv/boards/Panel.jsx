import { Card, CardHeader } from '../../../components/ui';
import { GroupTable } from '../../../components/tables';
import { groupIsLive } from '../../../lib/selectors';

/**
 * TV panel: title + group tables in N columns, optional content below.
 * `sepAfter` draws a vertical separator after that many tables (Kids: final group | KA KB KC).
 */
export function TablesPanel({ data, title, note, groups, cols, wide, sepAfter, children }) {
  const table = (g) => <GroupTable key={g.id} group={g} live={groupIsLive(data, g.id)} size="lg" />;
  const template = groups.length === 1 ? 'minmax(0, 620px)'
    : sepAfter ? `repeat(${sepAfter}, minmax(0, 1fr)) 1px repeat(${groups.length - sepAfter}, minmax(0, 1fr))`
    : `repeat(${cols}, minmax(0, 1fr))`;
  return (
    <Card className="panel" style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <CardHeader title={title} note={note} />
      {/* A lone table stays at a normal width, centred, instead of stretching across the panel. */}
      <div className="panel-grid" style={{ gridTemplateColumns: template, justifyContent: groups.length === 1 ? 'center' : undefined }}>
        {sepAfter
          ? <>{groups.slice(0, sepAfter).map(table)}<span className="panel-sep" aria-hidden="true" />{groups.slice(sepAfter).map(table)}</>
          : groups.map(table)}
      </div>
      {children}
    </Card>
  );
}
