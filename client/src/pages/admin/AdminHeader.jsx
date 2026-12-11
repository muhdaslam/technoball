import { IconButton, ThemeToggle } from '../../components/ui';
import { BackIcon } from '../../components/ui/Icons';

/** Screen header: back/logo · title + subtitle · actions. */
export function AdminHeader({ back, leading, title, sub, actions }) {
  return (
    <header className="adm-top">
      {back ? <IconButton href={back} label="Back"><BackIcon /></IconButton> : leading}
      <div className="adm-title"><div className="d">{title}</div>{sub && <div className="s">{sub}</div>}</div>
      <ThemeToggle />
      {actions}
    </header>
  );
}

/** Floating action bar at the bottom of a screen. */
export const BottomBar = ({ children, row }) => <div className={row ? 'g adm-bottom row' : 'g adm-bottom'}>{children}</div>;
