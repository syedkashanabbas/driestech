'use client';
import { useState } from 'react';
import DrixFace from '@/components/DrixFace';

const WHY: Record<string, string> = {
  wrong: 'Wrong username or password.', locked: 'Too many wrong tries. Wait 15 minutes, then try again.',
  unavailable: 'The dashboard can’t reach its database. Check the environment settings.',
};

export default function Login() {
  const [hide, setHide] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setNote('');
    try {
      const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: f.get('username'), password: f.get('password') }) });
      if (r.ok) { location.href = '/dashboard'; return; }
      setNote(WHY[(await r.json()).error] || 'Could not log in. Please try again.');
    } catch { setNote('No connection. Please try again.'); }
    setBusy(false);
  };
  return (
    <div role="main" className="login">
      <div className="login__art"><DrixFace closed={hide && !show} /><p className="display">{hide && !show ? 'I’m not looking' : 'Welcome back'}</p></div>
      <form className="login__form" onSubmit={submit}>
        <a href="/" className="login__home"><img src="/brand/mark-green.png" alt="DriesTech home" width={240} height={231} /></a>
        <h1 className="display">Log in</h1>
        <label htmlFor="u">Username</label>
        <input id="u" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
        <label htmlFor="p">Password</label>
        <div className="login__pass">
          <input id="p" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required onFocus={() => setHide(true)} onBlur={() => setHide(false)} />
          <button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
        </div>
        <button className="login__go" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p role="alert" className="login__note">{note}</p>
      </form>
    </div>
  );
}
