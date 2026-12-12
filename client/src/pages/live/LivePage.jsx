import { useEffect, useRef, useState } from 'react';
import { useLive } from '../../store/live';
import { setTheme } from '../../store/theme';
import { useStageScale } from '../../hooks/useStageScale';
import { useNow } from '../../store/clock';
import { venueTime } from '../../lib/clock';
import { Card, ConnectionBanner, LiveDot, ThemeToggle, cx } from '../../components/ui';
import { LogoTile, Wordmark } from '../../components/brand';
import { BigScore, CardPips, TeamName } from '../../components/match';
import { ClockBar, MatchClock } from '../../components/match/MatchClock';
import { fmtTime, isDone, metaLine, when } from '../../lib/format';
import { liveMatches, nextKickOff } from '../../lib/selectors';
import { BallIcon } from '../../components/ui/Icons';
import '../../styles/tv.css';
import '../../styles/live.css';

/**
 * 1920×1080 live-scores board: one live match at a time, full screen, cycling through the
 * grounds every few seconds. Query: ?every=20 (seconds per ground), ?theme=light|dark.
 */
export default function LivePage() {
  const { data, connected } = useLive();
  const scale = useStageScale(1920, 1080);
  const params = new URLSearchParams(location.search);
  const every = Math.max(3, Number(params.get('every')) || 10);
  useEffect(() => { if (params.get('theme')) setTheme(params.get('theme')); }, []);

  const live = data ? liveMatches(data) : [];
  const current = useRotation(live.map((m) => m.id), every * 1000);
  const match = live.find((m) => m.id === current);

  return (
    <div className="tv-root">
      <div className="stage lv-stage" style={{ transform: `translate(-50%,-50%) scale(${scale})` }}>
        <svg aria-hidden="true" className="pitch" width="1920" height="1080" viewBox="0 0 1920 1080" fill="none" strokeWidth="3">
          <circle cx="960" cy="590" r="230" /><line x1="960" y1="0" x2="960" y2="1080" />
        </svg>
        <Card as="header" className="tv-header lv-header">
          <LogoTile logo="technoball" size={58} />
          <Wordmark className="lv-wordmark" />
          <div style={{ flex: 1 }} />
          {data && <GroundPills grounds={data.grounds} live={live} current={match} />}
          <WallClock />
          <ThemeToggle />
        </Card>
        <main className="lv-main">
          {match
            ? <Scoreboard key={match.id} match={match} ground={data.grounds.find((g) => g.id === match.ground)} every={live.length > 1 ? every : 0} />
            : data && <Idle data={data} />}
        </main>
      </div>
      <ConnectionBanner connected={connected || !data} />
    </div>
  );
}

/** Steps through `ids` every `ms`; stays on the same match when the list changes around it. */
function useRotation(ids, ms) {
  const [cur, setCur] = useState(null);
  const ref = useRef(ids);
  ref.current = ids;
  const shown = ids.includes(cur) ? cur : ids[0] ?? null;
  useEffect(() => {
    if (ids.length < 2) return;
    const t = setInterval(() => setCur((prev) => {
      const list = ref.current;
      const i = list.indexOf(prev);
      return list[(i + 1) % list.length]; // an unknown id (-1) goes to the first match
    }), ms);
    return () => clearInterval(t);
  }, [ids.length, ms]);
  return shown;
}

function WallClock() {
  const t = venueTime(useNow());
  return <div className="d tv-clock">{t.hm}<span> {t.ap}</span></div>;
}

/** G1 · G2 · G3 chips: red dot where a match is live, filled for the ground on screen. */
function GroundPills({ grounds, live, current }) {
  return (
    <div className="lv-pills">
      {grounds.map((g) => {
        const on = live.some((m) => m.ground === g.id);
        return <span key={g.id} className={cx('lv-pill', on && 'on', current?.ground === g.id && 'cur')}>{on && <LiveDot />}{g.id}</span>;
      })}
    </div>
  );
}

/** Player name from 'Goal · Name', if the ground admin entered one. */
const scorer = (e) => String(e.what || '').replace(/^Goal\s*(·\s*)?/, '');

function Goals({ match: m, side }) {
  const goals = m.events.filter((e) => e.kind === 'goal' && e.side === side).reverse();
  return (
    <ul className={cx('lv-goals', side === 'b' && 'right')}>
      {goals.map((e) => <li key={e.id}><BallIcon /><span className="d">{String(e.t || '').replace(/^[12]H\s*/, '')}</span>{scorer(e) && <span className="mut">{scorer(e)}</span>}</li>)}
    </ul>
  );
}

function Scoreboard({ match: m, ground, every }) {
  return (
    <Card as="article" className="lv-board">
      <div className="lv-head">
        <div className="lv-ground"><span className="d">{m.ground}</span>{ground?.name && <span className="lv-gname">{ground.name}</span>}</div>
        <div className="lv-clock live-t">
          <LiveDot />{m.phase === 2 ? 'HALF-TIME' : <>LIVE · <MatchClock match={m} format="short" /></>}
        </div>
      </div>
      <div className="lv-score">
        <span className="d lv-team"><TeamName match={m} side="a" /></span>
        <BigScore match={m} className="lv-big" />
        <span className="d lv-team right"><TeamName match={m} side="b" /></span>
        <div className="lv-side"><CardPips cards={m.cards.a} /><Goals match={m} side="a" /></div>
        <div />
        <div className="lv-side right"><CardPips cards={m.cards.b} /><Goals match={m} side="b" /></div>
      </div>
      <div className="lv-meta">
        <span>{metaLine(m)}</span><ClockBar match={m} /><span>{m.half * 2}′</span>
      </div>
      {every > 0 && <div className="lv-next" style={{ animationDuration: `${every}s` }} aria-hidden="true" />}
    </Card>
  );
}

/** Nothing live: the next kick-off, or a full-time message once every game is done. */
function Idle({ data }) {
  const next = nextKickOff(data) || data.matches.find((m) => m.status === 'scheduled');
  const allDone = data.matches.every(isDone);
  return (
    <Card as="article" className="lv-board lv-idle">
      {allDone || !next ? (
        <div className="d lv-idle-title">All matches played</div>
      ) : (
        <>
          <span className="k">No match live · Next kick-off{next.time ? ` ${fmtTime(next.time)}` : ` ${when(next)}`} · {next.ground}</span>
          <div className="lv-score">
            <span className="d lv-team"><TeamName match={next} side="a" /></span>
            <span className="d lv-big faint">vs</span>
            <span className="d lv-team right"><TeamName match={next} side="b" /></span>
          </div>
          <span className="mut">{metaLine(next)}</span>
        </>
      )}
    </Card>
  );
}
