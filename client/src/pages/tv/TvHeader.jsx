import { Card, LiveDot, ThemeToggle } from '../../components/ui';
import { LogoRow, LogoTile, TitleSponsorLockup, Wordmark } from '../../components/brand';
import { useNow } from '../../store/clock';
import { venueTime } from '../../lib/clock';
import { fmtTime } from '../../lib/format';
import { currentPhase } from '../../lib/selectors';

function WallClock() {
  const t = venueTime(useNow());
  return <div className="d tv-clock">{t.hm}<span> {t.ap}</span></div>;
}

export function TvHeader({ data }) {
  const ph = data && currentPhase(data);
  return (
    <Card as="header" className="tv-header">
      <div className="tv-brand"><LogoRow logos={['trace', 'epl']} size={58} gap={8} /><span className="tv-brand-sep" /><LogoTile logo="technoball" size={58} /></div>
      <div className="tv-title">
        <Wordmark full />
        <div className="sub">Salah Al Deen Grounds, Al Mamzar · Sun 13 Dec 2026</div>
      </div>
      <div style={{ flex: 1 }} />
      {ph && (
        <div className="tv-phase">
          {ph.live && <LiveDot />}<b>{ph.text}</b>
          {ph.time && <span className="mut">{ph.live ? 'Kick-off' : 'Next'} {fmtTime(ph.time)}</span>}
        </div>
      )}
      <WallClock />
      <ThemeToggle />
      <div className="tv-sponsor"><span className="k vertical">Title sponsor</span><TitleSponsorLockup /></div>
    </Card>
  );
}
