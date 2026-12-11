import { useState } from 'react';
import { Card, Empty, IconButton, Notice, StatusPill } from '../../../components/ui';
import { ChevronIcon, SlidersIcon } from '../../../components/ui/Icons';
import { LogoTile } from '../../../components/brand';
import { LiveMatchCard, TeamName } from '../../../components/match';
import { useNow } from '../../../store/clock';
import { venueTime } from '../../../lib/clock';
import { fmtTime, isDone, metaLine, statusChip } from '../../../lib/format';
import { groundNow } from '../../../lib/selectors';
import { AdminHeader } from '../AdminHeader';
import { useAdminSession } from '../session';

function GroundTabs({ grounds, value, onChange }) {
  return (
    <Card className="seg-bar" role="tablist" aria-label="Choose ground">
      {grounds.map((g) => (
        <button key={g.id} type="button" role="tab" className="seg" aria-selected={g.id === value} onClick={() => onChange(g.id)}>
          Ground {g.n}<small>{g.short}</small>
        </button>
      ))}
    </Card>
  );
}

function ScheduleRow({ match: m, isNext }) {
  const st = isNext ? { tone: 'ok', text: 'Next' } : statusChip(m);
  return (
    <a className="srow" href={`#/match/${m.id}`}>
      <span className="srow-code"><b>{m.id}</b><small>{m.time ? fmtTime(m.time) : m.cat === 'kids' ? 'Kids' : 'Ladies'}</small></span>
      <span className="srow-teams"><TeamName match={m} side="a" /> <span className="faint">vs</span> <TeamName match={m} side="b" /></span>
      <StatusPill tone={st.tone}>{st.text}</StatusPill>
      <ChevronIcon stroke="var(--mut)" />
    </a>
  );
}

/** Upcoming / Finished switch under the ground tabs. */
function ListTabs({ value, onChange, counts }) {
  const tabs = [['upcoming', 'Upcoming'], ['finished', 'Finished']];
  return (
    <div className="list-tabs" role="tablist" aria-label="Show games">
      {tabs.map(([v, l]) => (
        <button key={v} type="button" role="tab" aria-selected={value === v} onClick={() => onChange(v)}>
          {l}<span className="n">{counts[v]}</span>
        </button>
      ))}
    </div>
  );
}

/** Ground schedule in one tab: the timed fixtures, then the Ladies & Kids window. */
function ScheduleList({ matches, nextId, reverse }) {
  const ordered = reverse ? [...matches].reverse() : matches;
  const timed = ordered.filter((m) => m.time);
  const ladiesKids = ordered.filter((m) => !m.time);
  return (
    <>
      {timed.length > 0 && <Card className="list-card tight">{timed.map((m) => <ScheduleRow key={m.id} match={m} isNext={m.id === nextId} />)}</Card>}
      {ladiesKids.length > 0 && (
        <>
          <div className="row-between pad-x"><span className="k">Ladies &amp; Kids · 6:10–8:30 PM</span>{!reverse && <span className="card-note">Any order</span>}</div>
          <Card className="list-card tight">{ladiesKids.map((m) => <ScheduleRow key={m.id} match={m} isNext={m.id === nextId} />)}</Card>
        </>
      )}
    </>
  );
}

const SignedInAs = ({ user }) => { const t = venueTime(useNow()); return <>Signed in as {user} · {t.hm} {t.ap}</>; };

export function CourtsScreen({ data }) {
  const { user, mustChange } = useAdminSession();
  const [groundId, setGroundId] = useState(() => localStorage.getItem('tb-court') || 'G1');
  const pick = (id) => { setGroundId(id); localStorage.setItem('tb-court', id); };
  const g = data.grounds.find((x) => x.id === groundId) || data.grounds[0];
  const { list, live, next } = groundNow(data, g.id);
  // Remembered for this browser tab, so returning from a finished game's edit screen lands back on Finished.
  const [tab, setTabState] = useState(() => sessionStorage.getItem('tb-court-tab') || 'upcoming');
  const setTab = (t) => { setTabState(t); sessionStorage.setItem('tb-court-tab', t); };
  const upcoming = list.filter((m) => !isDone(m)); // live games stay here until full time
  const finished = list.filter(isDone);

  return (
    <>
      <AdminHeader leading={<LogoTile logo="technoball" size={40} />} title="Match control" sub={<SignedInAs user={user} />}
        actions={<IconButton href="#/settings" label="Settings"><SlidersIcon /></IconButton>} />
      <div className="adm-pad"><GroundTabs grounds={data.grounds} value={g.id} onChange={pick} /></div>
      <div className="adm-body">
        {mustChange && <Notice as="a" href="#/settings">Still using the default password. <b>Set a new one</b> before the first match.</Notice>}
        <div className="row-between pad-x"><span className="k fg">{g.id} · {g.name}</span><span className="k">{finished.length} of {list.length} played</span></div>
        {live.map((m) => (
          <LiveMatchCard key={m.id} match={m} title={metaLine(m)} href={`#/match/${m.id}`}
            footer={<span className="btn btn-primary">Open match controls</span>} />
        ))}
        <ListTabs value={tab} onChange={setTab} counts={{ upcoming: upcoming.length, finished: finished.length }} />
        {tab === 'upcoming' ? (
          <>
            {upcoming.length > 0
              ? <><div className="row-between pad-x"><span className="k">Still to play</span><span className="card-note">Tap a game to run it</span></div>
                  <ScheduleList matches={upcoming} nextId={next?.id} /></>
              : <Empty>Every game on this ground is finished.</Empty>}
          </>
        ) : finished.length > 0
          ? <><div className="row-between pad-x"><span className="k">Most recent first</span><span className="card-note">Tap a game to correct it</span></div>
              <ScheduleList matches={finished} reverse /></>
          : <Empty>No finished games on this ground yet.</Empty>}
      </div>
    </>
  );
}
