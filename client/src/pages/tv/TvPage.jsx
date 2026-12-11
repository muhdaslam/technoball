import { useEffect } from 'react';
import { useLive } from '../../store/live';
import { setTheme } from '../../store/theme';
import { useStageScale } from '../../hooks/useStageScale';
import { ConnectionBanner } from '../../components/ui';
import { isDone } from '../../lib/format';
import { TvHeader } from './TvHeader';
import { TvFooter } from './TvFooter';
import { GroundPanel } from './GroundPanel';
import { UpNext } from './UpNext';
import { GroupsBoard } from './boards/GroupsBoard';
import '../../styles/tv.css';

/**
 * 1920×1080 venue board, scaled to the screen.
 * One page all day: the classic slot switches from tables to brackets when the groups finish.
 * Query: ?theme=light|dark.
 */
export default function TvPage() {
  const { data, byId, connected } = useLive();
  const scale = useStageScale(1920, 1080);
  const params = new URLSearchParams(location.search);
  useEffect(() => { if (params.get('theme')) setTheme(params.get('theme')); }, []);
  // Every game played: the ground cards and fixtures slide away and the champions get the full width.
  const allDone = !!data && data.matches.every(isDone);

  return (
    <div className="tv-root">
      <div className="stage" style={{ transform: `translate(-50%,-50%) scale(${scale})` }}>
        <PitchLines />
        <TvHeader data={data} />
        <main className={allDone ? 'tv-main all-done' : 'tv-main'}>
          <section className="tv-left" aria-hidden={allDone || undefined}>
            {data && data.grounds.map((g) => <GroundPanel key={g.id} data={data} ground={g} />)}
            {data && <UpNext data={data} />}
          </section>
          <section className="tv-right">
            {data && <GroupsBoard data={data} byId={byId} />}
          </section>
        </main>
        <TvFooter />
      </div>
      <ConnectionBanner connected={connected || !data} />
    </div>
  );
}

const PitchLines = () => (
  <svg aria-hidden="true" className="pitch" width="1920" height="1080" viewBox="0 0 1920 1080" fill="none" strokeWidth="3">
    <path d="M360 1080 A 600 600 0 0 1 1560 1080" /><path d="M560 1080 A 400 400 0 0 1 1360 1080" style={{ stroke: 'var(--glowA)' }} />
    <line x1="760" y1="0" x2="760" y2="1080" /><line x1="1160" y1="0" x2="1160" y2="1080" />
  </svg>
);
