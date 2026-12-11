// Tournament structure the UI needs (the server owns fixtures and results).

export const CATEGORY_TABS = [
  ['classic', 'Classic'],
  ['masters', 'Masters'],
  ['ladies', 'Ladies'],
  ['kids', 'Kids'],
];

export const KNOCKOUT_ROUNDS = {
  classic: [
    ['Pre-quarter finals', ['PQ1', 'PQ2', 'PQ3', 'PQ4', 'PQ5', 'PQ6', 'PQ7', 'PQ8']],
    ['Quarter-finals', ['QF1', 'QF2', 'QF3', 'QF4']],
    ['Semi-finals', ['SF1', 'SF2']],
    ['Final · 9:10 PM', ['F']],
  ],
  plate: [
    ['Plate quarter-finals', ['PLQF1', 'PLQF2', 'PLQF3', 'PLQF4']],
    ['Plate semi-finals', ['PLSF1', 'PLSF2']],
    ['Plate final · 8:30 PM', ['PLF']],
  ],
  masters: [['Masters semi-finals', ['MSF1', 'MSF2']], ['Masters final · 8:50 PM', ['MF']]],
  ladies: [['Ladies semi-finals', ['LSF1', 'LSF2']], ['Ladies final', ['LF']]],
};

/** Row highlight once a group is final: 'q1' advances, 'q2' drops to the Plate. */
export function qualification(cat, index) {
  if (cat === 'classic') return index < 2 ? 'q1' : 'q2';
  if (cat === 'kids') return index === 0 ? 'q1' : '';
  return index < 2 ? 'q1' : '';
}

export const QUALIFY_LEGEND = {
  classic: [['ok', 'Top 2 → Pre-quarter finals'], ['warn', '3rd → Plate']],
  masters: [['ok', 'Top 2 → Semi-finals']],
  ladies: [['ok', 'Top 2 → Semi-finals']],
  kids: [['ok', 'Group winners → Kids final group']],
};

export const CHAMPION_LABELS = {
  classic: 'Classic champions',
  masters: 'Masters champions',
  plate: 'Plate winners',
  ladies: 'Ladies champions',
  kids: 'Kids champions',
};

export const RULES_NOTE = 'Win 3 · Draw 1 · Loss 0. Ties: goal difference, goals scored, head-to-head, discipline (yellow 1, two yellows 3, red 4), then toss.';
