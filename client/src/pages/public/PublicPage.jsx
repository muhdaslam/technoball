import { useState } from 'react';
import { useLive } from '../../store/live';
import { useHashRoute, navigate } from '../../hooks/useHashRoute';
import { ConnectionBanner, Empty, ThemeToggle } from '../../components/ui';
import { LogoTile, Wordmark } from '../../components/brand';
import { liveMatches } from '../../lib/selectors';
import { BottomNav, TABS } from './BottomNav';
import { MatchSheet } from './MatchSheet';
import { LiveTab } from './tabs/LiveTab';
import { FixturesTab } from './tabs/FixturesTab';
import { TablesTab } from './tabs/TablesTab';
import { KnockoutsTab } from './tabs/KnockoutsTab';
import { SponsorsTab } from './tabs/SponsorsTab';
import '../../styles/public.css';

const VIEWS = { live: LiveTab, fixtures: FixturesTab, tables: TablesTab, ko: KnockoutsTab, sponsors: SponsorsTab };

export default function PublicPage() {
  const { data, byId, connected } = useLive();
  const route = useHashRoute('live');
  const tab = TABS.some((t) => t.id === route.name) ? route.name : 'live';
  const [openId, setOpenId] = useState(null);
  const View = VIEWS[tab];
  const liveCount = data ? liveMatches(data).length : 0;

  return (
    <div className="pub">
      <header className="pub-top">
        <LogoTile logo="technoball" size={44} />
        <div className="pub-title">
          <Wordmark />
          <div className="sub">Al Mamzar · 13 Dec{liveCount > 0 && <> · <span className="live-t">● {liveCount} live</span></>}</div>
        </div>
        <ThemeToggle />
      </header>
      <main className="pub-main" aria-live="polite">
        {data ? <View data={data} byId={byId} onOpen={setOpenId} /> : <Empty>Loading live scores…</Empty>}
      </main>
      <BottomNav active={tab} onChange={(id) => navigate('#' + id)} />
      {data && <MatchSheet match={openId ? byId[openId] : null} data={data} onClose={() => setOpenId(null)} />}
      <ConnectionBanner connected={connected || !data} />
    </div>
  );
}
