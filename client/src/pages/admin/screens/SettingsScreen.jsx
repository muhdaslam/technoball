import { useEffect, useState } from 'react';
import { Button, Card, Field, Notice } from '../../../components/ui';
import { useToast } from '../../../components/ui/Toast';
import { changePassword, download, setGroupOrder } from '../../../lib/api';
import { AdminHeader } from '../AdminHeader';
import { useAdminSession } from '../session';

function PasswordCard() {
  const { mustChange, passwordChanged } = useAdminSession();
  const toast = useToast();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  async function submit(e) {
    e.preventDefault();
    try { await changePassword(cur, next); passwordChanged(); setCur(''); setNext(''); toast('Password changed'); }
    catch (err) { if (err.status !== 401) toast(err.message, true); }
  }
  return (
    <Card as="form" className="stack" onSubmit={submit}>
      <span className="k fg">Admin password</span>
      {mustChange ? <Notice>This is still the default password. Change it now — everyone else will be signed out and needs the new one.</Notice> : <p className="hint">Changing it signs out every other device.</p>}
      <Field id="cur" label="Current password"><input id="cur" className="f" type="password" autoComplete="current-password" required value={cur} onChange={(e) => setCur(e.target.value)} /></Field>
      <Field id="nw" label="New password (6+ characters)"><input id="nw" className="f" type="password" autoComplete="new-password" minLength={6} required value={next} onChange={(e) => setNext(e.target.value)} /></Field>
      <Button type="submit" variant="primary">Change password</Button>
    </Card>
  );
}

/** Manual group order — only for ties a toss had to settle. */
function TossCard({ data }) {
  const toast = useToast();
  const groups = data.groups.filter((g) => g.rows.every((r) => r.resolved));
  const [gid, setGid] = useState('A');
  const group = groups.find((g) => g.id === gid) || groups[0];
  const [order, setOrder] = useState(group.rows.map((r) => r.team));
  useEffect(() => setOrder(group.rows.map((r) => r.team)), [group.id]);
  const level = (a, b) => a && b && a.pts === b.pts && a.gd === b.gd && a.gf === b.gf;
  const tied = group.rows.some((r, i) => i && level(r, group.rows[i - 1]));
  const up = (i) => setOrder((o) => { const n = [...o]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; });

  async function save(manual) {
    try { await setGroupOrder(group.id, manual ? order : null); toast(manual ? 'Order saved' : 'Back to calculated order'); }
    catch (e) { if (e.status !== 401) toast(e.message, true); }
  }

  return (
    <Card className="stack">
      <span className="k fg">Group order after a toss</span>
      <p className="hint">Only needed when teams are still level after goal difference, goals, head-to-head and discipline. The manual order replaces the calculated one for that group.</p>
      <Field id="tg" label="Group">
        <select id="tg" className="f" value={group.id} onChange={(e) => setGid(e.target.value)}>
          {groups.map((g) => <option key={g.id} value={g.id}>{g.name} · {data.cats[g.cat]}{g.manual ? ' (manual)' : ''}</option>)}
        </select>
      </Field>
      {tied && <Notice>Teams in this group are level on every tie-breaker — decide by toss.</Notice>}
      <ol className="toss-list">
        {order.map((t, i) => {
          const r = group.rows.find((x) => x.team === t) || {};
          return (
            <li key={t}><b>{i + 1}</b><span className="t">{t}</span><span className="card-note">{r.pts ?? 0} pts · GD {r.gd ?? 0}</span>
              <button type="button" className="st" aria-label={`Move ${t} up`} disabled={!i} onClick={() => up(i)}>↑</button></li>
          );
        })}
      </ol>
      <div className="bar-row"><Button style={{ flex: 1 }} disabled={!group.manual} onClick={() => save(false)}>Use calculated</Button><Button variant="primary" style={{ flex: 1 }} onClick={() => save(true)}>Save this order</Button></div>
    </Card>
  );
}

export function SettingsScreen({ data }) {
  const { user, signOut } = useAdminSession();
  const toast = useToast();
  const dl = (path) => download(path).catch((e) => toast(e.message, true));
  return (
    <>
      <AdminHeader back="#/courts" title="Settings" sub={`Signed in as ${user}`} />
      <div className="adm-body">
        <PasswordCard />
        <TossCard data={data} />
        <Card className="stack">
          <span className="k fg">Backups</span>
          <p className="hint">The server snapshots the database every hour. Download a copy at the end of the day too.</p>
          <div className="bar-row"><Button style={{ flex: 1 }} onClick={() => dl('/api/admin/export')}>Results (JSON)</Button><Button style={{ flex: 1 }} onClick={() => dl('/api/admin/backup.db')}>Database (.db)</Button></div>
        </Card>
        <Card className="stack">
          <span className="k fg">Screens</span>
          <div className="bar-row"><Button href="/" target="_blank" rel="noopener" style={{ flex: 1 }}>Public board</Button><Button href="/dashboard" target="_blank" rel="noopener" style={{ flex: 1 }}>TV board</Button><Button href="/live" target="_blank" rel="noopener" style={{ flex: 1 }}>Live scores</Button></div>
        </Card>
        <Button variant="danger" onClick={signOut}>Sign out</Button>
      </div>
    </>
  );
}
