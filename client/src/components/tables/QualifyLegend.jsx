import { QUALIFY_LEGEND } from '../../lib/constants';

export const QualifyLegend = ({ cat }) => (
  <div className="legend">
    {QUALIFY_LEGEND[cat].map(([tone, text]) => <span key={text}><i className="sw" style={{ background: `var(--${tone})` }} />{text}</span>)}
  </div>
);
