'use client';
import { useEffect, useRef, useState } from 'react';
import DrixFace from '@/components/DrixFace';

const WHY: Record<string, string> = {
  link: 'This link was already used or is older than 7 days. Ask your manager for a new one.',
  short: 'Use at least 10 characters.', easy: 'Leave your username out of the password.',
  limit: 'Too many tries. Wait 15 minutes, then open the link again.',
};
const ask = async (data: object) => {
  const r = await fetch('/api/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => null);
  return r ? await r.json().catch(() => ({ error: 'unavailable' })) : { error: 'unavailable' };
};

/** The invite sits after the # in the link, so it never reaches server logs. */
export default function Join() {
  const [who, setWho] = useState<{ name: string; username: string } | null>(null);
  const [note, setNote] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const invite = useRef('');
  useEffect(() => {
    invite.current = location.hash.slice(1);
    ask({ invite: invite.current }).then((r) => (r.error ? setNote(WHY[r.error] || 'Could not open the link. Please try again.') : setWho(r)));
  }, []);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get('password'));
    setBusy(true); setNote('');
    const r = await ask({ invite: invite.current, password });
    if (r.ok) {
      history.replaceState(null, '', '/join');
      const l = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: r.username, password }) }).catch(() => null);
      location.href = l?.ok ? '/dashboard' : '/login';
      return;
    }
    setNote(WHY[r.error] || 'Could not save it. Please try again.'); setBusy(false);
  };
  return (
    <div role="main" className="login">
      <div className="login__art"><DrixFace /><p className="display">Welcome to the team</p></div>
      <form className="login__form" onSubmit={submit}>
        <a href="/" className="login__home"><img src="/brand/mark-green.png" alt="DriesTech home" width={240} height={231} /></a>
        <h1 className="display">{who ? `Hello, ${who.name.split(' ')[0]}` : note ? 'Link not valid' : 'One moment'}</h1>
        {who && <>
          <label htmlFor="u">Your username</label>
          <input id="u" name="username" autoComplete="username" value={who.username} readOnly />
          <label htmlFor="p">Choose a password, 10 characters or more</label>
          <div className="login__pass">
            <input id="p" name="password" type={show ? 'text' : 'password'} autoComplete="new-password" minLength={10} maxLength={200} required autoFocus />
            <button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </div>
          <button className="login__go" disabled={busy}>{busy ? 'Saving…' : 'Save and open the workspace'}</button>
        </>}
        <p role="alert" className="login__note">{note}</p>
      </form>
    </div>
  );
}
