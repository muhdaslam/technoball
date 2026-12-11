import { KnockoutCard } from '../../../components/match';
import { cx } from '../../../components/ui';

/**
 * Bracket lines between two rounds. `n` cards feed in, in pairs, and each pair joins into one
 * card of the next round. Cards in a column sit at evenly spaced centres ((2i+1)/2n of the height,
 * which is what `justify-content: space-around` gives), so the lines can be drawn on a 0–100 grid.
 * `flip` mirrors the lines for the right-hand half.
 */
function Links({ n, flip, style }) {
  const y = (i) => ((2 * i + 1) / (2 * n)) * 100;
  let d = '';
  if (n === 1) d = 'M0 50 H100';
  else for (let k = 0; k < n; k += 2) {
    const a = y(k), b = y(k + 1), m = (a + b) / 2;
    d += `M0 ${a} H50 V${b} H0 M50 ${m} H100 `;
  }
  return (
    <div className={cx('mb-links', flip && 'flip')} style={style} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={d} vectorEffect="non-scaling-stroke" /></svg>
    </div>
  );
}

const Round = ({ ids, byId, style, right }) => (
  <div className={cx('mb-round', right && 'right')} style={style}>{ids.map((id) => <KnockoutCard key={id} match={byId[id]} variant="mini" compact />)}</div>
);

/**
 * Mirrored knockout bracket: left half → final ← right half, like a printed "road to the final".
 * `left` and `right` are lists of rounds (outermost first), each a list of match ids, top to bottom.
 * `titles` names the rounds, outermost first. `champion` shows under the final once decided.
 * `label` adds a big "Final" above the final box (on by default). The trophy is kept for the
 * champions celebration, after the final.
 * `animate` plays an entrance on mount: the final appears first, then each round outwards.
 */
export function MirrorBracket({ left, right, final, titles, finalTitle, champion, byId, label = true, animate, className }) {
  const rounds = left.length;
  // Grid: round, link, round, link … final … link, round (mirrored). The outermost round is wider:
  // it holds real team names from the start, while inner rounds show TBD until teams go through.
  const cols = [];
  for (let r = 0; r < rounds; r++) cols.push(`minmax(0,${r === 0 ? 1.45 : 1}fr)`, 'var(--mb-link)');
  const template = [...cols, 'minmax(0,1.2fr)', ...cols.reverse()].join(' ');

  // Entrance stagger: rounds nearer the final come in first.
  const delay = (r, extra = 0) => (animate ? { animationDelay: `${(rounds - 1 - r) * 140 + 120 + extra}ms` } : undefined);
  const side = (list, flip) => {
    const out = [];
    list.forEach((ids, r) => {
      const round = <Round key={`${flip ? 'R' : 'L'}r${r}`} ids={ids} byId={byId} style={delay(r, 60)} right={flip} />;
      const links = <Links key={`${flip ? 'R' : 'L'}l${r}`} n={ids.length} flip={flip} style={delay(r)} />;
      out.push(round, links);
    });
    // Right half reads from the final outwards: link, semi, link, quarter … so reverse the run.
    return flip ? out.reverse() : out;
  };
  const head = (list, p) => list.map((t, r) => [<div key={`${p}t${r}`} className="ct">{t}</div>, <span key={`${p}s${r}`} />]).flat();

  return (
    // With no rounds left (every semi played) the final stands alone, centred and larger.
    <div className={cx('mb', animate && 'mb-animate', rounds === 0 && 'mb-solo', className)} style={{ gridTemplateColumns: template }}>
      {head(titles, 'L')}
      <div className="ct mb-final-t">{finalTitle}</div>
      {head(titles, 'R').reverse()}

      {side(left, false)}
      <div className="mb-final">
        {label && <div className="mb-final-top"><span className="d mb-final-label">Final</span></div>}
        <KnockoutCard match={byId[final]} variant="mini" compact />
        {champion && <div className="mb-champ"><span className="k">Champions</span><b className="d">{champion}</b></div>}
      </div>
      {side(right, true)}
    </div>
  );
}
