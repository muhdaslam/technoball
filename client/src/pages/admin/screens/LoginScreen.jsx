import { useState } from 'react';
import { Button, Card, Field, ThemeToggle } from '../../../components/ui';
import { EyeIcon } from '../../../components/ui/Icons';
import { LogoTile } from '../../../components/brand';
import { useToast } from '../../../components/ui/Toast';
import { navigate } from '../../../hooks/useHashRoute';
import { useAdminSession } from '../session';

export function LoginScreen() {
  const { signIn, user: lastUser } = useAdminSession();
  const toast = useToast();
  const [user, setUser] = useState(lastUser);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const j = await signIn(user, password);
      navigate(j.mustChange ? '#/settings' : '#/courts');
    } catch (err) { toast(err.message, true); }
    finally { setBusy(false); }
  }

  return (
    <div className="login">
      <div className="login-theme"><ThemeToggle /></div>
      <div className="login-brand">
        <LogoTile logo="technoball" size={84} />
        <div className="center"><h1 className="d login-h">MATCH CONTROL</h1><p className="sub">Technoball 7.0 · Organiser access</p></div>
      </div>
      <Card as="form" className="form-card" onSubmit={submit}>
        <Field id="u" label="Your name or ground" hint="Shown next to every score you enter, so ground admins can be told apart.">
          <input id="u" className="f" value={user} onChange={(e) => setUser(e.target.value)} placeholder="e.g. G1 · Arun" autoComplete="username" required maxLength={24} />
        </Field>
        <Field id="p" label="Password">
          <div className="pw-wrap">
            <input id="p" className="f" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            <button type="button" className="pw-eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}><EyeIcon /></button>
          </div>
        </Field>
        <Button type="submit" variant="primary" size="lg" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      </Card>
      <div className="login-foot"><span>Salah Al Deen Grounds, Al Mamzar · 13 Dec 2026</span><span>Need access? Ask the TRACE organising committee.</span><a href="/">Open the public board</a></div>
    </div>
  );
}
