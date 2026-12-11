// Organiser and sponsor artwork (files in client/public/assets).
import { cx } from '../ui';

// Bump when any artwork in client/public/assets changes: PNGs are cached for a day, so a new
// query string makes phones and the TV fetch the new file instead of showing the old one.
const V = '?v=9';
const asset = (name) => `/assets/${name}${V}`;

export const LOGOS = {
  trace: { src: asset('trace.png'), alt: 'TRACE' },
  technoball: { src: asset('technoball.png'), alt: 'Trace Technoball' },
  epl: { src: asset('epl.png'), alt: 'Engineers Premier League' },
};
const TITLE_ALT = 'ESPA Pumps Spain and Emirates International Equipments Machinery (EIEME), title sponsors';
/** Main sponsors, one trimmed logo each (client/public/assets/sponsors-main-N.png). */
export const MAIN_SPONSORS = [
  { n: 1, ar: 1093/360, alt: 'Al Dharis SPF' },
  { n: 2, ar: 1485/349, alt: 'Prosperity Services' },
  { n: 3, ar: 1163/354, alt: 'Energenix' },
  { n: 4, ar: 240/360, alt: 'Comera Pay' },
  { n: 5, ar: 806/360, alt: 'CMS Group of Companies' },
  { n: 6, ar: 927/275, alt: 'Ecoval Trading' },
  { n: 8, ar: 190/360, alt: 'Delta' },
  { n: 7, ar: 658/360, alt: 'ASP Exhibition, Events, Interior' },
];
/** Supporting sponsors, one trimmed logo each (client/public/assets/sponsors-support-N.png). */
export const SUPPORT_SPONSORS = [
  { n: 1, ar: 286/300, alt: 'Thekkinkad' },
  { n: 2, ar: 320/225, alt: 'Healora' },
  { n: 3, ar: 711/300, alt: 'Najmat Al Burhan Technology' },
  { n: 4, ar: 847/300, alt: 'Lijan Insulation Contracting' },
  { n: 5, ar: 374/300, alt: 'Starc International' },
  { n: 6, ar: 798/300, alt: 'Solvochem Oil Field Services' },
  { n: 7, ar: 305/300, alt: 'Mill Fabrication Works' },
  { n: 8, ar: 619/300, alt: 'Well Worth Contracting' },
  { n: 9, ar: 300/300, alt: 'Denma' },
  { n: 10, ar: 473/300, alt: 'Ocean Tech Solutions' },
  { n: 11, ar: 1548/300, alt: 'Bulwark IT Security' },
  { n: 12, ar: 735/118, alt: 'SalesboxAI' },
  { n: 13, ar: 1085/300, alt: 'Werner Generators' },
  { n: 14, ar: 978/300, alt: 'AVM Creatives' },
  { n: 15, ar: 750/300, alt: 'Kinetics Group' },
  { n: 16, ar: 298/300, alt: 'Aventus Realtors' },
];

/** White rounded tile holding a logo. */
export const LogoTile = ({ logo, size = 42, radius, className }) => (
  <div className={cx('logo-tile', className)} style={{ width: size, height: size, borderRadius: radius ?? Math.round(size * 0.28), background: LOGOS[logo].bg }}>
    <img src={LOGOS[logo].src} alt={LOGOS[logo].alt} />
  </div>
);

export const LogoRow = ({ logos = ['trace', 'technoball'], size, gap = 6 }) => (
  <div style={{ display: 'flex', gap }}>{logos.map((l) => <LogoTile key={l} logo={l} size={size} />)}</div>
);

/** Stacked title-sponsor artwork (ESPA over EIEME), for roomy, portrait-ish spots. */
export const TitleSponsorImg = (props) => <img src={asset('title-sponsor.png')} alt={TITLE_ALT} {...props} />;

/** Side-by-side title-sponsor lockup (ESPA & EIEME), for wide, short strips. Sits on a black tile. */
export const TitleSponsorLockup = ({ className }) => (
  <div className={cx('tsp-lockup', className)} role="img" aria-label={TITLE_ALT}>
    <img src={asset('title-sponsor-espa.png')} alt="" />
    <span className="amp" aria-hidden="true">&amp;</span>
    <img src={asset('title-sponsor-eieme.png')} alt="" />
  </div>
);
/** Optical sizing: tall logos get taller, very wide ones shorter, so every logo carries similar visual weight. */
const opticalHeight = (base, ar, max = 1.35) => Math.round(base * Math.min(max, Math.max(0.8, Math.sqrt(2.6 / ar))));

/**
 * A set of sponsor logos at even visual weight; `height` is the base logo height, `max` caps how much
 * taller a squarish logo may grow. `rows` splits the list into that many evenly filled rows.
 */
const SponsorLogos = ({ list, file, height, max, rows = 1, className }) => {
  const img = (s) => <img key={s.n} src={asset(`${file}-${s.n}.png`)} alt={s.alt} style={{ height: opticalHeight(height, s.ar, max) }} />;
  if (rows === 1) return <div className={cx('sponsor-logos', className)}>{list.map(img)}</div>;
  const per = Math.ceil(list.length / rows);
  return (
    <div className={cx('sponsor-rows', className)}>
      {Array.from({ length: rows }, (_, r) => <div key={r} className="sponsor-logos">{list.slice(r * per, (r + 1) * per).map(img)}</div>)}
    </div>
  );
};

export const MainSponsorLogos = ({ height = 44, className }) => <SponsorLogos list={MAIN_SPONSORS} file="sponsors-main" height={height} className={className} />;
export const SupportSponsorLogos = ({ height = 28, max = 1.2, rows, className }) => <SponsorLogos list={SUPPORT_SPONSORS} file="sponsors-support" height={height} max={max} rows={rows} className={className} />;

/** "TECHNOBALL 7.0" wordmark. */
export const Wordmark = ({ full, className }) => (
  <h1 className={cx('d wordmark', className)}>{full ? 'TRACE TECHNOBALL' : 'TECHNOBALL'} <span className="ver">7.0</span></h1>
);
