// Stroke icons (decorative: always aria-hidden; label the button that holds them).
const Svg = ({ size = 20, sw = 1.8, children, ...rest }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...rest}>{children}</svg>
);

export const SunIcon = (p) => <Svg size={19} {...p}><circle cx="12" cy="12" r="4.5" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></Svg>;
export const BackIcon = (p) => <Svg sw={2} {...p}><path d="M15 6l-6 6 6 6" /></Svg>;
export const ChevronIcon = (p) => <Svg size={16} sw={2} {...p}><path d="M9 6l6 6-6 6" /></Svg>;
export const CloseIcon = (p) => <Svg size={16} sw={2} {...p}><path d="M6 6l12 12M18 6L6 18" /></Svg>;
export const PencilIcon = (p) => <Svg size={19} {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /></Svg>;
export const SlidersIcon = (p) => <Svg {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></Svg>;
export const LockIcon = (p) => <Svg size={13} sw={2} {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Svg>;
export const EyeIcon = (p) => <Svg {...p}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Svg>;
export const AlertIcon = (p) => <Svg size={18} sw={2} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.5" /></Svg>;
export const BallIcon = (p) => <Svg size={14} sw={2} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7l4 3-1.5 5h-5L8 10z" /></Svg>;
export const TrophyIcon = (p) => <Svg size={22} {...p}><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8" /></Svg>;
export const LiveIcon = (p) => <Svg size={22} {...p}><circle cx="12" cy="12" r="3" /><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4" /></Svg>;
export const CalendarIcon = (p) => <Svg size={22} {...p}><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 3v4M15 3v4" /></Svg>;
export const BarsIcon = (p) => <Svg size={22} {...p}><path d="M5 20V10M12 20V4M19 20v-7" /></Svg>;
export const StarIcon = (p) => <Svg size={22} {...p}><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z" /></Svg>;
