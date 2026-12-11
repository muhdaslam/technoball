import { useMemo } from 'react';

const CONFETTI_COLOURS = ['#E3262F', '#F5C542', '#FFFFFF', '#FF7A7F', '#E9B530'];

/** Deterministic pseudo-random numbers, so the confetti looks the same on every screen. */
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function Confetti({ count = 46 }) {
  const pieces = useMemo(() => {
    const rnd = seeded(7);
    return Array.from({ length: count }, (_, i) => ({
      left: `${rnd() * 100}%`,
      width: 6 + rnd() * 6,
      height: 10 + rnd() * 10,
      background: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
      animationDelay: `${(rnd() * 6).toFixed(2)}s`,
      animationDuration: `${(4.5 + rnd() * 4).toFixed(2)}s`,
      '--spin': `${Math.round(360 + rnd() * 720) * (rnd() > 0.5 ? 1 : -1)}deg`,
      '--drift': `${Math.round(-60 + rnd() * 120)}px`,
      borderRadius: rnd() > 0.7 ? '50%' : '2px',
    }));
  }, [count]);
  return <div className="cel-confetti" aria-hidden="true">{pieces.map((p, i) => <i key={i} style={p} />)}</div>;
}

const BigTrophy = () => (
  <svg className="cel-trophy" width="96" height="96" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <linearGradient id="cel-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9A3" /><stop offset=".5" stopColor="#EDB938" /><stop offset="1" stopColor="#A86F0C" /></linearGradient>
    </defs>
    <path d="M14 6h20v9a10 10 0 0 1-20 0z" fill="url(#cel-g)" />
    <path d="M14 9H8a6 6 0 0 0 7 8M34 9h6a6 6 0 0 1-7 8" fill="none" stroke="url(#cel-g)" strokeWidth="3" strokeLinecap="round" />
    <path d="M21 25h6v8h-6z" fill="url(#cel-g)" />
    <path d="M15 34h18l2 6H13z" fill="url(#cel-g)" />
    <rect x="11" y="40" width="26" height="4" rx="1.5" fill="#1b1b1f" />
  </svg>
);

/** Plate trophy: a gold salver (engraved disc) standing on a small base. */
const PlateTrophy = () => (
  <svg className="cel-trophy" width="96" height="96" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <linearGradient id="cel-p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9A3" /><stop offset=".5" stopColor="#EDB938" /><stop offset="1" stopColor="#A86F0C" /></linearGradient>
      <radialGradient id="cel-pi" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#FFF3C4" /><stop offset=".6" stopColor="#E9B530" /><stop offset="1" stopColor="#B07A12" /></radialGradient>
    </defs>
    <circle cx="24" cy="20" r="17" fill="url(#cel-p)" />
    <circle cx="24" cy="20" r="13.5" fill="url(#cel-pi)" stroke="#B07A12" strokeWidth=".8" />
    <circle cx="24" cy="20" r="10.5" fill="none" stroke="#FFF3C4" strokeOpacity=".7" strokeWidth=".7" strokeDasharray="1.6 1.4" />
    <path d="M24 13.2l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="#FFF6D6" fillOpacity=".9" />
    <path d="M20 36.5h8l1.5 4h-11z" fill="url(#cel-p)" />
    <rect x="15" y="40.5" width="18" height="3.5" rx="1.4" fill="#1b1b1f" />
  </svg>
);

/** "2–1" from the winner's side, with penalties when the final went to a shootout. */
function scoreline(m) {
  const w = m.winner, l = w === 'a' ? 'b' : 'a';
  const base = `${m[`s${w}`]}–${m[`s${l}`]}`;
  return m.pa != null ? `${base} (${m[`p${w}`]}–${m[`p${l}`]} pens)` : base;
}

/**
 * Champions celebration: trophy drops in, the winner's name rises letter by letter, confetti falls
 * continuously. Fills its slot; `title` is e.g. "Classic champions".
 * Give `match` (a decided final) or, where there is no final match (Kids final group), `winner`
 * and a `detail` line. `small` is the compact version for the shorter panels.
 * `trophy="plate"` shows the Plate's salver instead of the cup.
 */
export function Celebration({ match: m, winner: name, detail, title, year, small, trophy = 'cup' }) {
  const winner = m ? (m.winner === 'a' ? m.aLabel : m.bLabel) : name;
  const runnerUp = m && (m.winner === 'a' ? m.bLabel : m.aLabel);
  return (
    <div className={small ? 'cel cel-sm' : 'cel'} role="status" aria-live="polite">
      <div className="cel-glow" aria-hidden="true" />
      <Confetti count={small ? 30 : 46} />
      <div className="cel-body">
        {trophy === 'plate' ? <PlateTrophy /> : <BigTrophy />}
        <div className="cel-text">
          <div className="cel-kicker">{title}{year && <> · {year}</>}</div>
          <div className="d cel-name" aria-label={winner}>
            {[...winner].map((ch, i) => (
              <span key={i} style={{ animationDelay: `${0.55 + i * 0.06}s` }} aria-hidden="true">{ch === ' ' ? ' ' : ch}</span>
            ))}
          </div>
          <div className="cel-congrats">Congratulations!</div>
          <div className="cel-score">{m ? <>Beat <b>{runnerUp}</b> {scoreline(m)} in the final</> : detail}</div>
        </div>
      </div>
    </div>
  );
}
