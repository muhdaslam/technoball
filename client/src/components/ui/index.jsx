// Small building blocks used across the public board, TV board and match control.
import { useEffect, useRef } from 'react';
import { toggleTheme } from '../../store/theme';
import { SunIcon, CloseIcon, AlertIcon } from './Icons';

const cx = (...c) => c.filter(Boolean).join(' ');
export { cx };

/** Frosted-glass surface from the design. */
export function Card({ as: Tag = 'section', className, children, ...rest }) {
  return <Tag className={cx('g', className)} {...rest}>{children}</Tag>;
}

/** Uppercase small label ("kicker"). */
export const Kicker = ({ strong, className, children, ...rest }) => <span className={cx('k', strong && 'fg', className)} {...rest}>{children}</span>;

/** Header row of a card: kicker on the left, muted note on the right. */
export const CardHeader = ({ title, note, children }) => (
  <div className="card-head"><Kicker strong>{title}</Kicker>{note != null && <span className="card-note">{note}</span>}{children}</div>
);

/** 44×44 icon button, rendered as a link when given href. */
export function IconButton({ label, href, onClick, children, className }) {
  const props = { className: cx('icon-btn', className), 'aria-label': label };
  return href ? <a href={href} {...props}>{children}</a> : <button type="button" onClick={onClick} {...props}>{children}</button>;
}

export const ThemeToggle = () => <IconButton label="Switch light or dark theme" onClick={toggleTheme}><SunIcon /></IconButton>;

/** Primary / secondary action button; `href` makes it a link. */
export function Button({ variant = 'default', size, href, className, children, ...rest }) {
  const cls = cx('btn', variant === 'primary' && 'btn-primary', variant === 'danger' && 'btn-danger', size === 'lg' && 'btn-lg', className);
  return href ? <a href={href} className={cls} {...rest}>{children}</a> : <button type="button" className={cls} {...rest}>{children}</button>;
}

/** Single-select pill row (filters). options: [[value, label], …] */
export function ChipGroup({ options, value, onChange, label }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}

/** Radio pills (status pickers). */
export function RadioPills({ options, value, onChange, label, stretch }) {
  return (
    <div className="pills" role="radiogroup" aria-label={label}>
      {options.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={value === v} className={cx('pill', stretch && 'pill-stretch')} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}

/** − value + control. */
export function Stepper({ value, onChange, label, min = 0, size = 'md' }) {
  return (
    <div className={cx('stepper', size === 'lg' && 'stepper-lg')}>
      <button type="button" className="st" aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <span className="d v">{value}</span>
      <button type="button" className="st" aria-label={`Increase ${label}`} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

const TONES = { live: 'st-live', ft: 'st-ft', up: 'st-up', ok: 'st-ok', warn: 'st-warn' };
export const StatusPill = ({ tone = 'up', children, className }) => <span className={cx('st-chip', TONES[tone], className)}>{children}</span>;

export const LiveDot = () => <i className="dot" aria-hidden="true" />;

export const Notice = ({ children, as: Tag = 'div', ...rest }) => (
  <Tag className="note" {...rest}><AlertIcon stroke="var(--yellow)" style={{ flex: 'none', marginTop: 1 }} /><span>{children}</span></Tag>
);

export const Empty = ({ children }) => <Card className="empty">{children}</Card>;

export function Field({ id, label, hint, children }) {
  return <div className="field"><label htmlFor={id} className="lb">{label}</label>{children}{hint && <p className="hint">{hint}</p>}</div>;
}

/** Bottom sheet / dialog built on <dialog>. */
export function Sheet({ open, onClose, label, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="sheet-dialog" aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {open && <div className="sheet">{children}</div>}
    </dialog>
  );
}
export const SheetClose = ({ onClose }) => <IconButton label="Close" onClick={onClose}><CloseIcon size={18} /></IconButton>;

export const ConnectionBanner = ({ connected }) => (connected ? null : <div className="conn" role="status">Reconnecting… scores may be behind</div>);
