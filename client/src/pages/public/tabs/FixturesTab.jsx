import { useState } from 'react';
import { Card, ChipGroup, Empty } from '../../../components/ui';
import { FixtureRow } from '../../../components/match';
import { fmtTime } from '../../../lib/format';
import { fixtureSlots } from '../../../lib/selectors';

const GROUNDS = [['All', 'All grounds'], ['G1', 'G1 · Al Dharis'], ['G2', 'G2 · Prosperity'], ['G3', 'G3 · Comerapay']];
const CATS = [['All', 'All'], ['classic', 'Classic'], ['plate', 'Plate'], ['masters', 'Masters'], ['lk', 'Ladies & Kids']];

export function FixturesTab({ data, onOpen }) {
  const [groundF, setGround] = useState('All');
  const [cat, setCat] = useState('All');
  const matches = data.matches.filter((m) =>
    (groundF === 'All' || m.ground === groundF) &&
    (cat === 'All' || (cat === 'lk' ? m.cat === 'ladies' || m.cat === 'kids' : m.cat === cat)));
  const slots = fixtureSlots(data, matches);

  return (
    <>
      <ChipGroup label="Ground" options={GROUNDS} value={groundF} onChange={setGround} />
      <ChipGroup label="Category" options={CATS} value={cat} onChange={setCat} />
      {slots.length === 0 && <Empty>No matches for this filter.</Empty>}
      {slots.map((s) => (
        <section key={s.key}>
          <div className="slot-h"><span className={s.live ? 'd slot-time live-t' : 'd slot-time'}>{s.title ?? fmtTime(s.time)}</span><span className="k ta-r">{s.phase}</span></div>
          <Card className="list-card">{s.rows.map((m) => <FixtureRow key={m.id} match={m} showGround={groundF === 'All'} onOpen={onOpen} />)}</Card>
        </section>
      ))}
    </>
  );
}
