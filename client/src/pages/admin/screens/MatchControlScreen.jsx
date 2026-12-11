import { useEffect, useState } from 'react';
import { Button, Card, CardHeader, IconButton, StatusPill, Stepper } from '../../../components/ui';
import { PencilIcon } from '../../../components/ui/Icons';
import { CardChip, MatchClock, MatchTimeline } from '../../../components/match';
import { useNow } from '../../../store/clock';
import { matchClock } from '../../../lib/clock';
import { discipline, metaLine, teamName, when } from '../../../lib/format';
import { ground } from '../../../lib/selectors';
import { AdminHeader, BottomBar } from '../AdminHeader';
import { useMatchAction } from '../useMatchAction';

/** Phase → [chip text, chip tone, primary button]. */
function phaseInfo(m) {
  if (m.status === 'live') {
    return [null, ['● 1st half', 'live', 'End 1st half'], [`Half-time · ${m.brk} min`, 'warn', 'Start 2nd half'], ['● 2nd half', 'live', 'Finish match']][m.phase];
  }
  return { ft: ['Full time · published', 'ok', 'Reopen match'], walkover: ['Walkover', 'warn', null], void: ['Void', 'warn', null] }[m.status] ?? ['Not started', 'ft', 'Start match'];
}

function ClockReadout({ match: m }) {
  const c = matchClock(m, useNow());
  if (m.status !== 'live') return <span className="card-note">{m.half * 2} min · 2 × {m.half}</span>;
  return <span className="d ctl-clock">{c.short}<small>{c.halfTime ? ' break left' : ` / ${c.of}`}</small></span>;
}

function TeamScore({ match: m, side, live, act, player }) {
  const name = teamName(m, side);
  return (
    <div className="ctl-side">
      <span className="d ctl-team">{name}</span>
      <span className="d ctl-score">{m[`s${side}`]}</span>
      <div className="ctl-goal">
        <Button variant="primary" disabled={!live} onClick={() => act({ type: 'goal', side, player })}>+ Goal</Button>
        <Button className="ctl-undo" aria-label={`Undo ${name} goal`} disabled={m[`s${side}`] === 0 || m.status === 'scheduled'} onClick={() => act({ type: 'undoGoal', side })}>−</Button>
      </div>
    </div>
  );
}

const CARD_BUTTONS = [['y', 'Yellow'], ['yy', '2nd Y'], ['r', 'Red']];

function CardButtons({ match: m, side, live, act, player }) {
  return (
    <div className="ctl-cards">
      <span className="ctl-cards-label">{teamName(m, side)} · {discipline(m.cards[side])} pts</span>
      <div className="ctl-cards-grid">
        {CARD_BUTTONS.map(([kind, label]) => (
          <Button key={kind} className="card-btn" disabled={!live} onClick={() => act({ type: 'card', side, kind, player })}><CardChip kind={kind} />{label}</Button>
        ))}
      </div>
    </div>
  );
}

function FinishConfirm({ match: m, onCancel, onConfirm }) {
  const [pens, setPens] = useState({ a: 0, b: 0 });
  const needPens = m.knockout && m.sa === m.sb;
  return (
    <>
      <div className="center small">Confirm full time · <b>{m.aLabel} {m.sa}–{m.sb} {m.bLabel}</b></div>
      {needPens && (
        <div className="pens">
          <span className="lb center">Level — penalty shoot-out result</span>
          <div className="pens-row">
            {['a', 'b'].map((s) => (
              <div key={s} className="pens-side"><b className="small">{teamName(m, s)}</b><Stepper value={pens[s]} label={`${teamName(m, s)} penalties`} onChange={(v) => setPens({ ...pens, [s]: v })} /></div>
            ))}
          </div>
        </div>
      )}
      <div className="bar-row">
        <Button onClick={onCancel} style={{ flex: 1 }}>Cancel</Button>
        <Button variant="primary" size="lg" style={{ flex: 2 }} disabled={needPens && pens.a === pens.b} onClick={() => onConfirm(pens)}>Confirm &amp; publish</Button>
      </div>
    </>
  );
}

export function MatchControlScreen({ match: m, data }) {
  const act = useMatchAction(m.id);
  const [player, setPlayer] = useState('');
  const [confirming, setConfirming] = useState(false);
  useEffect(() => setConfirming(false), [m.id, m.status]);
  const g = ground(data, m.ground);
  const live = m.status === 'live';
  const [chip, tone, primary] = phaseInfo(m);
  const blocked = m.status === 'scheduled' && !(m.aResolved && m.bResolved);

  // Goals and cards use the jersey number once, then clear it.
  const send = async (a) => { if (await act(a) && (a.type === 'goal' || a.type === 'card')) setPlayer(''); };

  async function onPrimary() {
    if (m.status === 'scheduled') return send({ type: 'start' });
    if (m.status === 'ft') { if (confirm(`Reopen ${m.id}? It goes back to live and the tables update.`)) send({ type: 'reopen' }); return; }
    if (m.phase === 1) return send({ type: 'endHalf' });
    if (m.phase === 2) return send({ type: 'startSecond' });
    setConfirming(true);
  }

  return (
    <>
      <AdminHeader back="#/courts" title={metaLine(m)} sub={`${g.id} · ${g.name} · ${when(m)}`}
        actions={<IconButton href={`#/edit/${m.id}`} label="Edit result"><PencilIcon /></IconButton>} />
      <div className="adm-body">
        <Card className="ctl-board">
          <div className="row-between"><StatusPill tone={tone}>{chip}</StatusPill><ClockReadout match={m} /></div>
          <div className="ctl-score-grid">
            <TeamScore match={m} side="a" live={live} act={send} player={player} />
            <span className="d ctl-dash">–</span>
            <TeamScore match={m} side="b" live={live} act={send} player={player} />
          </div>
          {m.pa != null && <p className="center sub">Penalties {m.pa}–{m.pb}</p>}
        </Card>

        <Card className="stack">
          <CardHeader title="Cards" note="Y 1 · 2nd Y +2 · R 4" />
          <div className="field">
            <label htmlFor="jn" className="lb small">Player / jersey no. (optional, for the next goal or card)</label>
            <input id="jn" className="f f-sm" inputMode="numeric" maxLength={12} value={player} onChange={(e) => setPlayer(e.target.value)} placeholder="e.g. 9" />
          </div>
          <div className="two-col">
            <CardButtons match={m} side="a" live={live} act={send} player={player} />
            <CardButtons match={m} side="b" live={live} act={send} player={player} />
          </div>
        </Card>

        <Card className="stack log-card">
          <CardHeader title="Match log" note={`${m.events.length} events`} />
          {m.events.length
            ? <MatchTimeline match={m} showAuthor onDelete={(e) => confirm('Remove this event? A goal or card is taken off the score too.') && send({ type: 'deleteEvent', eventId: e.id })} />
            : <p className="empty-line">Nothing yet. Start the match to run the clock.</p>}
        </Card>
      </div>

      <BottomBar>
        {confirming && live ? (
          <FinishConfirm match={m} onCancel={() => setConfirming(false)} onConfirm={(p) => { setConfirming(false); send({ type: 'finish', pa: p.a, pb: p.b }); }} />
        ) : primary ? (
          <>
            {blocked && <div className="center small warn">Teams not decided yet — waits for {[!m.aResolved && m.aLabel, !m.bResolved && m.bLabel].filter(Boolean).join(' and ')}</div>}
            <Button variant={m.status === 'ft' ? 'default' : 'primary'} size="lg" disabled={blocked} onClick={onPrimary}>
              {live && m.phase !== 2 ? <>{primary} · <MatchClock match={m} format="short" /></> : primary}
            </Button>
          </>
        ) : (
          <Button size="lg" href={`#/edit/${m.id}`}>Edit result</Button>
        )}
      </BottomBar>
    </>
  );
}
