import { Card } from '../../components/ui';
import { MainSponsorLogos, SupportSponsorLogos } from '../../components/brand';

export const TvFooter = () => (
  <Card as="footer" className="tv-footer">
    <span className="k vertical">Sponsors</span>
    <div className="tv-sponsors"><MainSponsorLogos height={40} className="main" /><span className="divider" /><SupportSponsorLogos height={25} rows={2} className="support" /></div>
  </Card>
);
