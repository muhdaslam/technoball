import { cx } from '../ui';
import { signed } from '../../lib/format';
import { qualification } from '../../lib/constants';

/** Group table: Team P W D L GF GA GD Pts. Qualification bars appear once the group is final. */
export function StandingsTable({ group, size = 'md' }) {
  return (
    <table className={cx('pt', size === 'lg' && 'pt-lg')}>
      <thead>
        <tr>
          <th scope="col" className="tm">Team</th>
          {['P', 'W', 'D', 'L', 'GF', 'GA', 'GD'].map((h) => <th scope="col" key={h}>{h}</th>)}
          <th scope="col" className="pts">Pts</th>
        </tr>
      </thead>
      <tbody>
        {group.rows.map((r, i) => (
          <tr key={r.team} className={group.complete ? qualification(group.cat, i) : undefined}>
            <th scope="row" className={cx('tm', !r.resolved && 'pend')} title={r.team}>{r.team}</th>
            <td>{r.p}</td><td>{r.w}</td><td>{r.d}</td><td>{r.l}</td><td>{r.gf}</td><td>{r.ga}</td><td>{signed(r.gd)}</td>
            <td className="pts">{r.pts}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
