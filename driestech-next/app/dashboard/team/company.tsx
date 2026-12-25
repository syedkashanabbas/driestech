'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon, ago } from '../parts';
import { Avatar, PERMS, addDays, day, hours, monday, nameOf, size, today, useWork } from './kit';

/** One measure per row, one colour, the number written out. */
function Bars({ rows, none }: { rows: { k: number | string; name: React.ReactNode; n: number; label: string; go?: () => void }[]; none: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return rows.length ? <ul className="bars">{rows.map((r) => <li key={r.k}><span>{r.name}</span><i><i style={{ width: `${(r.n / max) * 100}%` }} /></i><b>{r.label}</b></li>)}</ul> : <p className="dim">{none}</p>;
}

export function Reports() {
  const { t } = useWork();
  const [n, setN] = useState(4);
  const from = addDays(monday(today()), -7 * (n - 1)), weeks = Array.from({ length: n }, (_, i) => addDays(from, i * 7)), local = (s: string) => new Date(s).toLocaleDateString('en-CA');
  const done = t.tasks.filter((x) => x.done_at && local(x.done_at) >= from), logs = t.time.filter((l) => l.day >= from), open = t.tasks.filter((x) => x.status !== 'done'), late = open.filter((x) => x.due && x.due < today());
  const per = weeks.map((w) => done.filter((x) => local(x.done_at!) >= w && local(x.done_at!) < addDays(w, 7)).length), top = Math.max(1, ...per);
  const sprints = t.sprints.filter((s) => s.status === 'done').slice(-8).reverse(), min = (l: typeof logs) => l.reduce((a, x) => a + x.minutes, 0);
  const load = t.people.filter((p) => p.active).map((p) => { const l = open.filter((x) => x.assignee_id === p.id); return { p, n: l.reduce((a, x) => a + size(x), 0), c: l.length }; }).sort((a, b) => b.n - a.n), free = open.filter((x) => !x.assignee_id).length;
  return (
    <>
      <div className="bar"><div className="seg" role="group" aria-label="Period">{[4, 8].map((x) => <button type="button" key={x} aria-pressed={n === x} onClick={() => setN(x)}>{x} weeks</button>)}</div><p className="dim">Since {day(from)}</p></div>
      <div className="grid">
        <section className="card span8"><header><h2>Tasks finished each week</h2></header><p className="figure"><b>{done.length}</b>finished, {open.length} still open{late.length > 0 && `, ${late.length} of them late`}</p>
          <div className="weeks">{weeks.map((w, i) => <div key={w}><b>{per[i]}</b><i style={{ height: `${(per[i] / top) * 100}%` }} /><small>{day(w)}</small></div>)}</div></section>
        <section className="card span4"><header><h2>Hours by project</h2></header><p className="figure"><b>{hours(min(logs))}</b></p>
          <Bars none="No hours logged in this period." rows={t.projects.map((p) => ({ k: p.id, name: p.name, n: min(logs.filter((l) => l.project_id === p.id)) })).filter((r) => r.n).sort((a, b) => b.n - a.n).map((r) => ({ ...r, label: hours(r.n) }))} /></section>
        <section className="card span8"><header><h2>Open work by person</h2>{free > 0 && <span>{free} tasks have nobody yet</span>}</header>
          <Bars none="Nobody here yet." rows={load.map(({ p, n: v, c }) => ({ k: p.id, name: <><Avatar id={p.id} />{p.name}</>, n: v, label: c ? `${v} points, ${c} ${c === 1 ? 'task' : 'tasks'}` : 'Free' }))} /></section>
        <section className="card span4"><header><h2>Sprints: planned and done</h2></header>
          {sprints.length ? <ul className="meter">{sprints.map((s) => <li key={s.id}><span><b>{t.projects.find((p) => p.id === s.project_id)?.key} {s.name}</b>{s.points_done || 0} of {s.points_planned || 0}</span><i><i style={{ width: `${Math.min(100, ((s.points_done || 0) / Math.max(1, s.points_planned || 0)) * 100)}%` }} /></i></li>)}</ul> : <p className="dim">Shows up after the first finished sprint.</p>}</section>
        <section className="card span12"><header><h2>Hours by person</h2></header>
          <Bars none="Nobody here yet." rows={t.people.filter((p) => p.active).map((p) => ({ k: p.id, name: <><Avatar id={p.id} />{p.name}</>, n: min(logs.filter((l) => l.user_id === p.id)) })).sort((a, b) => b.n - a.n).map((r) => ({ ...r, label: hours(r.n) }))} /></section>
      </div>
    </>
  );
}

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
        <div className="set__row"><label>Email<input name="email" type="email" maxLength={160} defaultValue={t.me.email || ''} autoComplete="email" /></label><label>Time zone<select name="timezone" defaultValue={me.timezone}>{zones.map((z) => <option key={z}>{z}</option>)}</select></label></div>
        <button className="btn btn--go" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></div>
    </form>
  );
}
