'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon, ago } from '../parts';
import { Avatar, PERMS, day, nameOf, today, useWork } from './kit';
import { Choose } from './ui';

export function Roles() {
  const { t, me, open } = useWork();
  return (
    <>
      <div className="bar"><p className="dim">Choose a role to change what it can do. It works at once for everyone who has it.</p><button type="button" className="btn btn--go bar__go" onClick={() => open({ kind: 'role' })}><Icon n="plus" />New role</button></div>
      <div className="card card--flush matrix"><table><thead><tr><th><span className="sr">Permission</span></th>{t.roles.map((r) => { const n = t.people.filter((p) => p.role_id === r.id && p.active).length; return <th key={r.id}><button type="button" onClick={() => open({ kind: 'role', id: r.id })}>{r.name}<small>{r.id === me.role_id ? 'You' : n === 1 ? '1 person' : `${n} people`}</small></button></th>; })}</tr></thead>
        {PERMS.map(([g, l]) => <tbody key={g}><tr><th colSpan={t.roles.length + 1}>{g}</th></tr>{l.map(([k, n]) => <tr key={k}><td>{n}</td>{t.roles.map((r) => <td key={r.id}>{r.perms.includes(k) ? <><Icon n="check" /><span className="sr">Yes</span></> : <span className="sr">No</span>}</td>)}</tr>)}</tbody>)}</table></div>
    </>
  );
}

type Entry = { id: number; at: string; user_id: number | null; what: string; project_id: number | null; task_id: number | null };
export function Activity() {
  const { t, open } = useWork();
  const [l, setL] = useState<Entry[] | null>(null);
  const [end, setEnd] = useState(false);
  const [err, setErr] = useState(false);
  const more = useCallback(async (before: number) => {
    const r = await fetch(`/api/team?kind=log&id=${before}`, { cache: 'no-store' }).then((x) => x.json()).catch(() => null);
    if (!r?.log) { setErr(true); return; }
    setErr(false); setL((old) => (before ? [...(old || []), ...r.log] : r.log)); setEnd(r.log.length < 100);
  }, []);
  useEffect(() => { more(0); }, [more]);
  const days = [...new Set((l || []).map((x) => new Date(x.at).toLocaleDateString('en-CA')))];
  return (
    <section className="card">
      {err && <p role="alert" className="form__err">Could not load the activity. <button type="button" onClick={() => more(l?.at(-1)?.id || 0)}>Try again</button></p>}
      {!l && !err && <div className="task__wait" role="status" aria-label="Loading">{[70, 55, 62, 48].map((w) => <i key={w} className="sk" style={{ height: 18, width: `${w}%`, borderRadius: 6 }} />)}</div>}
      {l && !l.length && <div className="empty"><b>Nothing yet</b><p>Changes to people, roles, projects and tasks are kept here.</p></div>}
      {days.map((d) => <div className="group" key={d}><h3>{d === today() ? 'Today' : day(d, { weekday: 'long', day: 'numeric', month: 'long' })}</h3><ul className="rows">{l!.filter((x) => new Date(x.at).toLocaleDateString('en-CA') === d).map((x) => { const has = x.task_id && t.tasks.some((y) => y.id === x.task_id), text = <><span dir="auto"><b>{nameOf(t, x.user_id)}</b> {x.what}</span></>; return <li className="row" key={x.id}><Avatar id={x.user_id} />{has ? <button type="button" className="row__main row__main--text" onClick={() => open({ kind: 'task', id: x.task_id! })}>{text}</button> : <div className="row__main row__main--text">{text}</div>}<small>{ago(x.at)}</small></li>; })}</ul></div>)}
      {l && l.length > 0 && !end && <button type="button" className="btn" onClick={() => more(l.at(-1)!.id)}>Show older</button>}
    </section>
  );
}

export function Profile() {
  const { t, me, run } = useWork();
  const [busy, setBusy] = useState(false);
  const zones = useMemo(() => { let l: string[] = []; try { l = (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone'); } catch {} return [...new Set([me.timezone, 'Asia/Karachi', 'UTC', ...l])]; }, [me.timezone]);
  return (
    <form className="card set" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true); await run('profile', Object.fromEntries(f), 'Profile saved'); setBusy(false); }}>
      <div><h2>Your profile</h2><p>What the team sees. You sign in as <b>{t.me.username}</b>, with the role <b>{t.roles.find((r) => r.id === me.role_id)?.name}</b>.</p></div>
      <div><div className="set__row"><label>Name<input name="name" required minLength={2} maxLength={80} defaultValue={me.name} autoComplete="name" /></label><label>Job title<input name="title" maxLength={80} defaultValue={me.title || ''} /></label></div>
        <div className="set__row"><label>Email<input name="email" type="email" maxLength={160} defaultValue={t.me.email || ''} autoComplete="email" /></label><label>Time zone<Choose name="timezone" label="Time zone" defaultValue={me.timezone} opts={zones.map((z) => ({ v: z, n: z.replace(/_/g, ' ') }))} /></label></div>
        <button className="btn btn--go" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></div>
    </form>
  );
}
