import { Card } from '../../components/ui';
import { BarsIcon, CalendarIcon, LiveIcon, StarIcon, TrophyIcon } from '../../components/ui/Icons';

export const TABS = [
  { id: 'live', label: 'Live', Icon: LiveIcon },
  { id: 'fixtures', label: 'Fixtures', Icon: CalendarIcon },
  { id: 'tables', label: 'Tables', Icon: BarsIcon },
  { id: 'ko', label: 'Knockouts', Icon: TrophyIcon },
  { id: 'sponsors', label: 'Sponsors', Icon: StarIcon },
];

/** Floating glass tab bar (from the mobile design). */
export function BottomNav({ active, onChange }) {
  return (
    <Card as="nav" className="pub-nav" aria-label="Sections">
      {TABS.map(({ id, label, Icon }) => (
        <button key={id} type="button" className="tab" aria-current={active === id ? 'page' : undefined} onClick={() => { onChange(id); window.scrollTo(0, 0); }}>
          <Icon />{label}
        </button>
      ))}
    </Card>
  );
}
