import { useState } from 'react';
import { ChipGroup } from '../../../components/ui';
import { KnockoutCard } from '../../../components/match';
import { KNOCKOUT_ROUNDS } from '../../../lib/constants';

const BRACKETS = [['classic', 'Classic'], ['plate', 'Plate'], ['masters', 'Masters'], ['ladies', 'Ladies']];

export function KnockoutsTab({ byId, onOpen }) {
  const [bracket, setBracket] = useState('classic');
  return (
    <>
      <ChipGroup label="Competition" options={BRACKETS} value={bracket} onChange={setBracket} />
      {KNOCKOUT_ROUNDS[bracket].map(([title, ids]) => (
        <section key={title} className="ko-round">
          <div className="slot-h"><span className="k fg">{title}</span></div>
          <div className="grid2">{ids.map((id) => <KnockoutCard key={id} match={byId[id]} onOpen={onOpen} />)}</div>
        </section>
      ))}
      <p className="footnote">Level after full time → penalty shoot-out: 3 kicks each, then sudden death.</p>
    </>
  );
}
