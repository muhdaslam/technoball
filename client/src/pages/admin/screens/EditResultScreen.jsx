import { useState } from 'react';
import { Button, Card, CardHeader, RadioPills, Stepper } from '../../../components/ui';
import { LockIcon } from '../../../components/ui/Icons';
import { CardChip } from '../../../components/match';
import { useToast } from '../../../components/ui/Toast';
import { navigate } from '../../../hooks/useHashRoute';
import { discipline, teamName, when } from '../../../lib/format';
import { ground } from '../../../lib/selectors';
import { matchAction } from '../../../lib/api';
import { AdminHeader, BottomBar } from '../AdminHeader';

const STATUSES = [['scheduled', 'Scheduled'], ['live', 'Live'], ['ft', 'Finished'], ['walkover', 'Walkover'], ['void', 'Void']];
const HINTS = {
  scheduled: 'Not yet played. Resets score, cards and log for this match.',
  live: 'Shown as live on every board. Use match control to run the clock.',
  ft: 'Full time. Saving recalculates tables and fills the next knockout round.',
  walkover: 'Team absent 10 min before kick-off, or an appeal upheld: 3 points and a 2–0 score.',
  void: 'Both teams late: match void, no points awarded.',
};
const CARD_ROWS = [['y', 'Yellow'], ['yy', '2nd yellow'], ['r', 'Red']];

const draftFrom = (m) => ({ status: m.status, sa: m.sa, sb: m.sb, pa: m.pa ?? 0, pb: m.pb ?? 0, wo: m.wo ?? 'a', notes: m.notes ?? '', cards: structuredClone(m.cards) });

function FixtureFacts({ match: m, data }) {
  const g = ground(data, m.ground);
  return (
    <Card className="stack" aria-label="Fixture (read only)">
      <div className="row-between"><span className="k fg">Fixture</span><span className="ro-badge"><LockIcon />Read only</span></div>
      <div className="row-between"><span className="d team-lg">{m.aLabel}</span><span className="card-note">vs</span><span className="d team-lg ta-r">{m.bLabel}</span></div>
      <dl className="facts">
        <div><dt>Ground</dt><dd>{g.id} · {g.short}</dd></div>
        <div><dt>Kick-off</dt><dd>{when(m)}</dd></div>
        <div className="span2"><dt>Stage</dt><dd>{m.stageLabel} · {data.cats[m.cat]}{m.group ? ` · Group ${m.group}` : ''}</dd></div>
      </dl>
    </Card>
  );
}

function CardCounts({ name, cards, onChange }) {
  return (
    <div className="card-counts">
      <div className="row-between"><span className="d team-md">{name}</span><span className="card-note">Discipline pts <b>{discipline(cards)}</b></span></div>
      {CARD_ROWS.map(([k, label]) => (
        <div key={k} className="cardrow"><span className="lab"><CardChip kind={k} />{label}</span><Stepper value={cards[k]} label={`${label} cards for ${name}`} onChange={(v) => onChange({ ...cards, [k]: v })} /></div>
      ))}
    </div>
  );
}

export function EditResultScreen({ match: m, data }) {
  const toast = useToast();
  const [d, setD] = useState(() => draftFrom(m));
  const [saving, setSaving] = useState(false);
  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const showScore = d.status === 'live' || d.status === 'ft';
  const needPens = m.knockout && d.status === 'ft' && d.sa === d.sb;

  async function save() {
    if (d.status === 'scheduled' && m.status !== 'scheduled' && !confirm(`Reset ${m.id} to not started? Score, cards and log are cleared.`)) return;
    setSaving(true);
    try {
      await matchAction(m.id, { type: 'setResult', ...d });
      toast('Saved · tables updated');
      navigate(`#/match/${m.id}`);
    } catch (e) { if (e.status !== 401) toast(e.message, true); }
    finally { setSaving(false); }
  }

  const updated = m.updatedAt ? `Last updated ${new Date(m.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} by ${m.updatedBy || 'admin'}` : 'Not played yet';

  return (
    <>
      <AdminHeader back={`#/match/${m.id}`} title={`Edit result · ${m.id}`} sub={updated} />
      <form className="adm-body" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <FixtureFacts match={m} data={data} />

        <Card className="stack">
          <span className="k fg">Result</span>
          <RadioPills label="Status" options={STATUSES} value={d.status} onChange={(status) => set(status === 'walkover' ? { status, sa: 0, sb: 0 } : { status })} />
          {showScore && (
            <div className="two-col">
              {['a', 'b'].map((s) => (
                <div key={s} className="score-edit"><span className="d team-md">{teamName(m, s)}</span><Stepper size="lg" value={d[`s${s}`]} label={`${teamName(m, s)} score`} onChange={(v) => set({ [`s${s}`]: v })} /></div>
              ))}
            </div>
          )}
          {needPens && (
            <div className="field">
              <span className="lb">Penalty shoot-out (knockout draw)</span>
              <div className="pens-row">{['a', 'b'].map((s) => <div key={s} className="pens-side"><b className="small">{teamName(m, s)}</b><Stepper value={d[`p${s}`]} label={`${teamName(m, s)} penalties`} onChange={(v) => set({ [`p${s}`]: v })} /></div>)}</div>
            </div>
          )}
          {d.status === 'walkover' && (
            <div className="field"><span className="lb">Walkover awarded to</span><RadioPills stretch label="Walkover winner" options={[['a', m.aLabel], ['b', m.bLabel]]} value={d.wo} onChange={(wo) => set({ wo })} /></div>
          )}
          <p className="hint">{HINTS[d.status]}</p>
        </Card>

        {showScore && (
          <Card className="stack">
            <CardHeader title="Cards" note="Yellow 1 · 2nd yellow +2 · Red 4" />
            {['a', 'b'].map((s) => <CardCounts key={s} name={teamName(m, s)} cards={d.cards[s]} onChange={(c) => set({ cards: { ...d.cards, [s]: c } })} />)}
            <p className="hint">Counts feed the discipline tie-breaker. A player sent off for two yellows is 1 Yellow + 1 2nd yellow (3 pts).</p>
          </Card>
        )}

        <Card className="stack">
          <label className="lb" htmlFor="nt">Referee / committee notes</label>
          <textarea id="nt" className="f" rows={3} maxLength={500} value={d.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="e.g. Appeal upheld at 2:55 PM" />
        </Card>
      </form>
      <BottomBar row>
        <Button size="lg" href={`#/match/${m.id}`} style={{ flex: 1 }}>Cancel</Button>
        <Button variant="primary" size="lg" style={{ flex: 2 }} disabled={saving || (needPens && d.pa === d.pb)} onClick={save}>Save &amp; update tables</Button>
      </BottomBar>
    </>
  );
}
