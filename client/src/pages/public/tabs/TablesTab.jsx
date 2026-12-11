import { Fragment, useState } from 'react';
import { ChipGroup } from '../../../components/ui';
import { GroupTable, QualifyLegend } from '../../../components/tables';
import { CATEGORY_TABS, RULES_NOTE } from '../../../lib/constants';
import { shownGroups } from '../../../lib/selectors';

export function TablesTab({ data }) {
  const [cat, setCat] = useState('classic');
  return (
    <>
      <ChipGroup label="Category" options={CATEGORY_TABS} value={cat} onChange={setCat} />
      <QualifyLegend cat={cat} />
      <div className="grid2">
        {shownGroups(data, cat).map((g, i, all) => (
          <Fragment key={g.id}>
            <GroupTable group={g} framed />
            {/* Kids final group sits on top; a divider separates it from the groups that fed it. */}
            {g.id === 'KF' && i < all.length - 1 && <div className="grp-sep"><span>Group stage</span></div>}
          </Fragment>
        ))}
      </div>
      <p className="footnote">{RULES_NOTE}</p>
    </>
  );
}
