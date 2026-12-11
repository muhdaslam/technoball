import { LogoTile, MainSponsorLogos, SupportSponsorLogos, TitleSponsorImg } from '../../../components/brand';

export function SponsorsTab({ data }) {
  return (
    <>
      <span className="k">Title sponsor</span>
      <div className="spon-tile title"><TitleSponsorImg /></div>
      <span className="k">Organised by</span>
      <div className="spon-orgs">{['trace', 'technoball', 'epl'].map((l) => <LogoTile key={l} logo={l} size={96} radius={18} className="spon-org" />)}</div>
      <span className="k">Partners</span>
      <div className="spon-tile column"><MainSponsorLogos height={40} className="wrap" /><span className="spon-rule" /><SupportSponsorLogos height={26} className="wrap small" /></div>
      <p className="footnote center">{data.meta.venue} · {data.meta.dateLabel}</p>
    </>
  );
}
