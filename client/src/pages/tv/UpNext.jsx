import { Card, CardHeader } from '../../components/ui';
import { fmtTime } from '../../lib/format';
import { upcomingSlots } from '../../lib/selectors';

export function UpNext({ data }) {
  const slots = upcomingSlots(data, 2);
  if (!slots.length) return null;
  return (
    <Card className="tv-upnext">
      <CardHeader title="Fixtures · up next" note="G1 · G2 · G3" />
      {slots.map((s, i) => (
        <div key={s.time} className="tv-slot">
          <div className={i ? 'd tv-slot-time mut' : 'd tv-slot-time live-t'}>{fmtTime(s.time)}</div>
          {s.matches.map((m) => (
            <div key={m.id} className="nx"><span className="s">{m.ground}</span><span className="s">{m.id}</span><span className="t">{m.aLabel} <span className="mut">vs</span> {m.bLabel}</span></div>
          ))}
        </div>
      ))}
    </Card>
  );
}
