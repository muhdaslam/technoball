import { Card, Empty } from '../../../components/ui';
import { TrophyIcon } from '../../../components/ui/Icons';
import { FixtureRow, LiveMatchCard, TeamName } from '../../../components/match';
import { CHAMPION_LABELS } from '../../../lib/constants';
import { fmtTime, when } from '../../../lib/format';
import { ground, groundNow, latestResults, liveMatches, nextKickOff } from '../../../lib/selectors';

function Champions({ champions }) {
  return Object.keys(CHAMPION_LABELS).filter((k) => champions[k]).map((k) => (
    <Card key={k} className="champ">
      <TrophyIcon size={28} stroke="var(--yellow)" />
      <div><div className="k">{CHAMPION_LABELS[k]}</div><div className="d champ-name">{champions[k]}</div></div>
    </Card>
  ));
}

export function LiveTab({ data, onOpen }) {
  const live = liveMatches(data);
  const next = data.grounds.map((g) => groundNow(data, g.id).next).filter(Boolean);
  const results = latestResults(data);
  const nk = nextKickOff(data);

  return (
    <>
      <Champions champions={data.champions} />
      {live.length
        ? live.map((m) => { const g = ground(data, m.ground); return <LiveMatchCard key={m.id} match={m} title={`${g.id} · ${g.name}`} onClick={() => onOpen(m.id)} />; })
        : <Empty>No match is live right now.{nk && <><br />Next kick-off <b>{fmtTime(nk.time)} · {nk.id}</b>.</>}</Empty>}

      {next.length > 0 && (
        <Card className="list-card">
          <div className="card-head"><span className="k fg">Up next</span><span className="k">by ground</span></div>
          {next.map((m) => <FixtureRow key={m.id} match={m} lead={when(m)} onOpen={onOpen} />)}
        </Card>
      )}

      {results.length > 0 && (
        <Card className="list-card">
          <div className="card-head"><span className="k fg">Latest results</span></div>
          {results.map((m) => <FixtureRow key={m.id} match={m} onOpen={onOpen} />)}
        </Card>
      )}
    </>
  );
}
