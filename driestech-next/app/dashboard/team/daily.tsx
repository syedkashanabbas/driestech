'use client';
import { useEffect, useState } from 'react';
import { Icon, ago, cap, time } from '../parts';
import { Avatar, NoProject, addDays, awayNow, codeOf, day, daysBetween, hours, localTime, monday, nameOf, online, parseTime, span, today, useWork, type Doc, type Person } from './kit';

const KINDS: Record<string, string> = { holiday: 'Holiday', sick: 'Sick', other: 'Other' };

/** Today's note. Shows the text once it is written, with a way to change it. */
export function StandupForm() {
  const { t, me, run } = useWork();
  const mine = t.standups.find((s) => s.user_id === me.id && s.day === today()), last = t.standups.find((s) => s.user_id === me.id && s.day < today());
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  if (mine && !edit) return <section className="card stand"><header><h2>Your stand-up today</h2><button type="button" className="more" onClick={() => setEdit(true)}>Change</button></header><Words s={mine} /></section>;
  return (
    <section className="card stand"><header><h2>Your stand-up today</h2></header>
      <form className="fields" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true); const r = await run('standup', { did: f.get('did'), plan: f.get('plan'), blocked: f.get('blocked') }, 'Stand-up shared with your team'); setBusy(false); if (!r.error) setEdit(false); }}>
        <label>Done since last time<textarea name="did" rows={2} maxLength={1500} defaultValue={mine?.did || ''} placeholder={last?.plan ? `You planned: ${last.plan.slice(0, 90)}` : ''} /></label>
        <label>Next<textarea name="plan" rows={2} maxLength={1500} defaultValue={mine?.plan || ''} /></label>
        <label>Anything in your way?<textarea name="blocked" rows={1} maxLength={1500} defaultValue={mine?.blocked || ''} placeholder="Leave empty if not" /></label>
        <div className="acts"><button className="btn btn--go" disabled={busy}>{busy ? 'Sharing…' : 'Share'}</button>{mine && <button type="button" className="btn" onClick={() => setEdit(false)}>Cancel</button>}</div>
      </form>
    </section>
  );
}
const Words = ({ s }: { s: { did: string | null; plan: string | null; blocked: string | null } }) => <dl className="words">{([['Done', s.did], ['Next', s.plan], ['Blocked', s.blocked]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k} className={k === 'Blocked' ? 'is-stuck' : ''}><dt>{k}</dt><dd dir="auto">{v}</dd></div>)}</dl>;

/** People whose stand-ups and hours this person receives. */
const watched = (w: ReturnType<typeof useWork>, team: boolean) => w.t.people.filter((p) => p.active && p.joined && (p.id === w.me.id || w.can('people.see') || p.manager_id === w.me.id || (team && !!p.team_id && p.team_id === w.me.team_id)));

export function Standups() {
  const w = useWork(), { t, me } = w;
  const [at, setAt] = useState(today());
  const folk = watched(w, true), said = t.standups.filter((s) => s.day === at), quiet = folk.filter((p) => !said.some((s) => s.user_id === p.id));
  const mine = said.some((s) => s.user_id === me.id);
  return (
    <>
      <div className="bar"><div className="pager"><button type="button" className="btn btn--icon" aria-label="Day before" disabled={daysBetween(at, today()) >= 13} onClick={() => setAt(addDays(at, -1))}><Icon n="left" /></button><button type="button" className="btn btn--icon" aria-label="Day after" disabled={at >= today()} onClick={() => setAt(addDays(at, 1))}><Icon n="right" /></button></div><h2>{at === today() ? 'Today' : day(at, { weekday: 'long', day: 'numeric', month: 'long' })}</h2><p className="dim">{said.length} of {folk.length} shared</p></div>
      <div className="grid">
        <div className="pile span8">
          {said.sort((a, b) => Number(!!b.blocked) - Number(!!a.blocked)).map((s) => <section className="card said" key={s.user_id}><header><div className="who"><Avatar id={s.user_id} /><span><b>{nameOf(t, s.user_id)}</b><small>{time(s.at)}</small></span></div>{s.blocked && <span className="pill pill--stuck">Needs help</span>}</header><Words s={s} /></section>)}
          {!said.length && <div className="card"><div className="empty"><b>Nobody has written yet</b><p>{at === today() ? 'Be the first. Three short lines are enough.' : 'There is nothing for this day.'}</p></div></div>}
        </div>
        <div className="pile span4">{at === today() && !mine && <StandupForm />}
          <section className="card"><header><h2>Not yet</h2></header>{quiet.length ? <ul className="rows">{quiet.map((p) => <li className="row" key={p.id}><Avatar id={p.id} /><div className="row__main"><b>{p.name}</b><small>{at === today() && awayNow(t, p.id) ? 'Away today' : `${localTime(p.timezone)} for them`}</small></div></li>)}</ul> : <p className="dim">Everyone has shared.</p>}</section></div>
      </div>
    </>
  );
}

export function Time() {
  const w = useWork(), { t, me, run } = w;
  const [from, setFrom] = useState(monday(today()));
  const [who, setWho] = useState(me.id);
  const [spent, setSpent] = useState('');
  const folk = watched(w, false), week = Array.from({ length: 7 }, (_, i) => addDays(from, i)), logs = t.time.filter((l) => l.day >= from && l.day <= week[6]);
  const mine = logs.filter((l) => l.user_id === who), tasks = [...new Map(mine.map((l) => [l.task_id, l.task])).entries()], sum = (l: typeof logs) => l.reduce((a, x) => a + x.minutes, 0);
  const can = t.tasks.filter((x) => x.status !== 'done' || (x.done_at || '') > addDays(today(), -14)).sort((a, b) => Number(b.assignee_id === me.id) - Number(a.assignee_id === me.id) || a.title.localeCompare(b.title));
  return (
    <>
      <div className="bar"><div className="pager"><button type="button" className="btn btn--icon" aria-label="Week before" disabled={daysBetween(from, today()) > 49} onClick={() => setFrom(addDays(from, -7))}><Icon n="left" /></button><button type="button" className="btn btn--icon" aria-label="Week after" disabled={week[6] >= today()} onClick={() => setFrom(addDays(from, 7))}><Icon n="right" /></button></div><h2>{span(from, week[6])}</h2>
        {folk.length > 1 && <select className="pick" aria-label="Person" value={who} onChange={(e) => setWho(+e.target.value)}>{folk.map((p) => <option key={p.id} value={p.id}>{p.id === me.id ? 'My hours' : p.name}</option>)}</select>}<p className="dim">{hours(sum(mine))} this week</p></div>
      {who === me.id && (can.length ? <form className="card log" onSubmit={async (e) => { e.preventDefault(); const el = e.currentTarget, f = new FormData(el), m = parseTime(spent); if (!m) return; const r = await run('time-add', { task_id: Number(f.get('task')), day: f.get('day'), minutes: m, note: f.get('note') }, 'Time added'); if (!r.error) { setSpent(''); (el.elements.namedItem('note') as HTMLInputElement).value = ''; } }}>
        <label>Task<select name="task" required>{can.map((x) => <option key={x.id} value={x.id}>{codeOf(t, x)} {x.title}</option>)}</select></label><label>Day<input type="date" name="day" required defaultValue={today()} max={today()} min={addDays(today(), -59)} /></label>
        <label>Time<input value={spent} onChange={(e) => setSpent(e.target.value)} placeholder="1h 30m" required /></label><label>Note<input name="note" maxLength={300} /></label><button className="btn btn--go" disabled={!parseTime(spent)}>Add time</button></form> : !t.projects.length && <NoProject />)}
      <div className="card card--flush sheet"><table><thead><tr><th>Task</th>{week.map((d) => <th key={d} className={d === today() ? 'is-today' : ''}>{day(d, { weekday: 'short' })}<small>{day(d, { day: 'numeric' })}</small></th>)}<th>Total</th></tr></thead>
        <tbody>{tasks.map(([id, n]) => <tr key={id}><th dir="auto"><button type="button" onClick={() => w.open({ kind: 'task', id })}>{n}</button></th>{week.map((d) => { const c = mine.filter((l) => l.task_id === id && l.day === d); return <td key={d} title={c.map((l) => l.note).filter(Boolean).join(', ') || undefined}>{c.length ? hours(sum(c)) : ''}</td>; })}<td><b>{hours(sum(mine.filter((l) => l.task_id === id)))}</b></td></tr>)}
          {!tasks.length && <tr><td colSpan={9} className="sheet__none">No hours this week.</td></tr>}</tbody>
        {tasks.length > 0 && <tfoot><tr><th>All tasks</th>{week.map((d) => <td key={d}>{hours(sum(mine.filter((l) => l.day === d)))}</td>)}<td><b>{hours(sum(mine))}</b></td></tr></tfoot>}</table></div>
      {folk.length > 1 && <section className="card card--flush sheet sheet--team"><header><h2>Everyone this week</h2><span>{hours(sum(logs))}</span></header><table><tbody>{folk.map((p) => { const l = logs.filter((x) => x.user_id === p.id); return <tr key={p.id}><th><button type="button" onClick={() => setWho(p.id)}><Avatar id={p.id} />{p.name}</button></th>{week.map((d) => <td key={d}>{l.some((x) => x.day === d) ? hours(sum(l.filter((x) => x.day === d))) : ''}</td>)}<td><b>{hours(sum(l))}</b></td></tr>; })}</tbody></table></section>}
    </>
  );
}

export function TimeOff() {
  const { t, me, run, ask } = useWork();
  const [busy, setBusy] = useState(false);
  const from = monday(today()), days = Array.from({ length: 42 }, (_, i) => addDays(from, i)), end = days[41];
  const shown = t.leave.filter((l) => l.status !== 'refused' && l.ends >= from && l.starts <= end), folk = [...new Set([me.id, ...shown.map((l) => l.user_id)])];
  const wait = t.leave.filter((l) => l.status === 'asked' && l.mine_to_decide), mine = t.leave.filter((l) => l.user_id === me.id);
  return (
    <div className="grid">
      <div className="pile span8">
        {wait.length > 0 && <section className="card"><header><h2>Waiting for your answer</h2></header><ul className="rows">{wait.map((l) => { const also = t.leave.filter((x) => x.user_id !== l.user_id && x.status === 'approved' && x.starts <= l.ends && x.ends >= l.starts); return <li className="row row--wrap" key={l.id}><Avatar id={l.user_id} /><div className="row__main"><b>{nameOf(t, l.user_id)}, {span(l.starts, l.ends)}</b><small>{KINDS[l.kind || 'other']}{l.note && `: ${l.note}`}{also.length > 0 && `. Also away: ${also.map((x) => nameOf(t, x.user_id)).join(', ')}`}</small></div><div className="acts"><button type="button" className="btn" onClick={() => run('leave-decide', { id: l.id, status: 'refused' }, 'Refused')}>Refuse</button><button type="button" className="btn btn--go" onClick={() => run('leave-decide', { id: l.id, status: 'approved' }, 'Approved')}>Approve</button></div></li>; })}</ul></section>}
        <section className="card"><header><h2>Next six weeks</h2><span className="legend"><span><i className="key s0" />Away</span><span><i className="key key--ask" />Asked</span></span></header>
          <div className="plan"><div className="plan__in"><div className="plan__row plan__head"><span />{days.map((d, i) => <small key={d}>{i % 7 === 0 ? day(d) : ''}</small>)}</div>
            {folk.map((id) => <div className="plan__row" key={id}><span><Avatar id={id} />{nameOf(t, id).split(' ')[0]}</span>{days.map((d, i) => { const l = shown.find((x) => x.user_id === id && x.starts <= d && x.ends >= d); return <i key={d} className={`${l ? (l.status === 'approved' ? 's0' : 'key--ask') : i % 7 > 4 ? 'is-off' : ''}${d === today() ? ' is-today' : ''}`} title={l ? `${nameOf(t, id)}: ${span(l.starts, l.ends)}, ${l.status}` : undefined} />; })}</div>)}</div></div></section>
      </div>
      <div className="pile span4">
        <section className="card"><header><h2>Ask for time off</h2></header><form className="fields" onSubmit={async (e) => { e.preventDefault(); const el = e.currentTarget, f = new FormData(el); setBusy(true); const r = await run('leave-ask', { starts: f.get('starts'), ends: f.get('ends'), kind: f.get('kind'), note: f.get('note') }, 'Request sent'); setBusy(false); if (!r.error) el.reset(); }}>
          <div className="form__row"><label>First day<input type="date" name="starts" required onChange={(e) => { const b = e.currentTarget.form!.elements.namedItem('ends') as HTMLInputElement; b.min = e.target.value; if (!b.value || b.value < e.target.value) b.value = e.target.value; }} /></label><label>Last day<input type="date" name="ends" required /></label></div>
          <label>Reason<select name="kind">{Object.entries(KINDS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label><label>Note<input name="note" maxLength={500} /><small>Only you and the person who approves it can read this.</small></label><button className="btn btn--go" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button></form></section>
        <section className="card"><header><h2>Your requests</h2></header>{mine.length ? <ul className="rows">{mine.map((l) => <li className="row" key={l.id}><div className="row__main"><b>{span(l.starts, l.ends)}</b><small>{KINDS[l.kind || 'other']}</small></div><span className={`pill${l.status === 'approved' ? ' pill--done' : l.status === 'asked' ? ' pill--new' : ''}`}>{cap(l.status)}</span>{(l.status !== 'approved' || l.starts > today()) && <button type="button" className="btn btn--icon btn--quiet" aria-label="Remove this request" onClick={() => ask({ title: 'Remove this request?', text: span(l.starts, l.ends), yes: 'Remove', run: () => run('leave-delete', { id: l.id }, 'Request removed') })}><Icon n="trash" /></button>}</li>)}</ul> : <p className="dim">You have not asked for any time off.</p>}</section>
      </div>
    </div>
  );
}

export function People() {
  const w = useWork(), { t, me, can, open } = w;
  const [q, setQ] = useState('');
  const [off, setOff] = useState(false);
  const boss = can('team.manage'), has = (p: Person) => `${p.name} ${p.title || ''} ${t.roles.find((r) => r.id === p.role_id)?.name}`.toLowerCase().includes(q.toLowerCase().trim());
  const list = t.people.filter((p) => (off ? !p.active : p.active) && has(p)), groups = [...t.teams.map((x) => ({ id: x.id, name: x.name, lead: x.lead_id, l: list.filter((p) => p.team_id === x.id) })), { id: 0, name: t.teams.length ? 'No team' : 'Everyone', lead: null, l: list.filter((p) => !p.team_id) }].filter((g) => g.l.length || (g.id && !q && !off));
  return (
    <>
      <div className="bar"><div className="find"><Icon n="search" /><input placeholder="Search people" aria-label="Search people" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        {t.people.some((p) => !p.active) && <div className="seg"><button type="button" aria-pressed={!off} onClick={() => setOff(false)}>Active</button><button type="button" aria-pressed={off} onClick={() => setOff(true)}>Switched off</button></div>}
        {boss && <div className="acts bar__go"><button type="button" className="btn" onClick={() => open({ kind: 'team' })}>New team</button><button type="button" className="btn btn--go" onClick={() => open({ kind: 'person' })}><Icon n="plus" />Invite a person</button></div>}</div>
      {groups.map((g) => <section className="card card--flush folk" key={g.id}><header><h2>{g.name} <span className="count">{g.l.length}</span></h2>{g.id > 0 && boss ? <button type="button" className="more" onClick={() => open({ kind: 'team', id: g.id })}>Edit team<Icon n="right" /></button> : g.lead && <span>Lead: {nameOf(t, g.lead)}</span>}</header>
        <ul>{g.l.map((p) => { const away = awayNow(t, p.id), edit = boss && (p.reach || p.id === me.id); const body = <><Avatar id={p.id} /><span className="folk__name"><b>{p.name}{p.id === g.lead && <em>Lead</em>}</b><small>{p.title || 'No job title yet'}</small></span><span className="folk__role">{t.roles.find((r) => r.id === p.role_id)?.name}<small>{p.manager_id ? `Reports to ${nameOf(t, p.manager_id).split(' ')[0]}` : ''}</small></span>
          <span className="folk__time">{localTime(p.timezone)}<small>{p.timezone.split('/').pop()!.replace(/_/g, ' ')}</small></span><span className={`folk__state${online(p) ? ' is-on' : ''}`}>{!p.active ? 'Switched off' : !p.joined ? 'Invited' : away ? 'Away' : online(p) ? 'Online' : p.seen_at ? ago(p.seen_at) : 'Not seen yet'}</span></>;
          return <li key={p.id}>{edit ? <button type="button" onClick={() => open({ kind: 'person', id: p.id })}>{body}</button> : <div>{body}</div>}{p.email && p.id !== me.id && <a className="btn btn--icon btn--quiet" href={`mailto:${p.email}`} aria-label={`Email ${p.name}`}><Icon n="mail" /></a>}</li>; })}{!g.l.length && <li><p className="dim">Nobody in this team yet.</p></li>}</ul></section>)}
      {!groups.length && <div className="card"><div className="empty"><b>Nobody found</b><p>Try another name.</p></div></div>}
    </>
  );
}

/** Plain text with "# heading", "- list" and links. Built from elements, never from HTML. */
function Text({ body }: { body: string }) {
  const link = (s: string) => s.split(/(https?:\/\/[^\s<>()]+)/).map((x, i) => (i % 2 ? <a key={i} href={x} target="_blank" rel="noopener noreferrer">{x}</a> : x));
  const out: React.ReactNode[] = []; let list: string[] = [];
  const flush = () => { if (list.length) out.push(<ul key={`u${out.length}`}>{list.map((x, i) => <li key={i}>{link(x)}</li>)}</ul>); list = []; };
  for (const l of body.split('\n')) {
    const m = l.match(/^\s*[-*]\s+(.*)/); if (m) { list.push(m[1]); continue; }
    flush(); const h = l.match(/^#{1,3}\s+(.*)/);
    if (h) out.push(<h3 key={out.length}>{h[1]}</h3>); else if (l.trim()) out.push(<p key={out.length}>{link(l)}</p>);
  }
  flush(); return <div className="doc__text" dir="auto">{out}</div>;
}

export function Docs() {
  const { t, can, run, ask } = useWork();
  const [id, setId] = useState(0); // -1: a new page
  const [d, setD] = useState<(Doc & { body: string }) | null>(null);
  const [edit, setEdit] = useState(false);
  const [err, setErr] = useState('');
  const load = async (n: number) => { setErr(''); const r = await fetch(`/api/team?kind=doc&id=${n}`, { cache: 'no-store' }).then((x) => x.json()).catch(() => ({ error: 'No connection.' })); if (r.error) setErr(r.error === 'unavailable' ? 'Could not load this page.' : r.error); else setD(r); };
  useEffect(() => { setD(null); if (id > 0) load(id); }, [id]);
  const open = (n: number) => { setEdit(n < 0); setId(n); }, groups = [{ n: 'Company', l: t.docs.filter((x) => !x.project_id) }, ...t.projects.map((p) => ({ n: p.name, l: t.docs.filter((x) => x.project_id === p.id) }))].filter((g) => g.l.length);
  return (
    <div className={`inbox docs${id ? ' is-open' : ''}`}>
      <div className="inbox__list">{can('docs.edit') && <button type="button" className="btn docs__new" onClick={() => open(-1)}><Icon n="plus" />New page</button>}
        {groups.map((g) => <div key={g.n}><h3>{g.n}</h3>{g.l.map((x) => <button type="button" key={x.id} aria-pressed={id === x.id} onClick={() => open(x.id)}><b dir="auto">{x.title}</b><small>{nameOf(t, x.updated_by)}, {ago(x.updated_at)}</small></button>)}</div>)}
        {!groups.length && <p className="dim">No pages yet. Good first ones: how we work, how to join a call, who to ask for what.</p>}</div>
      <div className="inbox__talk docs__page">
        {!id ? <div className="empty"><b>Write it once</b><p>What people ask twice belongs here, so nobody has to wait for an answer in another time zone.</p></div>
          : edit ? <form className="docs__form" key={`${id}${d?.updated_at}`} onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const r = await run('doc-save', { ...(id > 0 ? { id, was: d?.updated_at } : {}), title: f.get('title'), body: f.get('body'), project_id: f.get('project') ? Number(f.get('project')) : null }, 'Page saved'); if (r.error) setErr(r.error); else { setEdit(false); if (id > 0) load(id); else if (r.id) setId(r.id); } }}>
            <input name="title" required maxLength={160} defaultValue={d?.title || ''} placeholder="Title" aria-label="Title" autoFocus />
            <select name="project" aria-label="Who can read it" defaultValue={d?.project_id || ''}><option value="">Everyone in the company</option>{t.projects.map((p) => <option key={p.id} value={p.id}>Only {p.name}</option>)}</select>
            <textarea name="body" maxLength={30000} defaultValue={d?.body || ''} placeholder={'# A heading\n- A list item\nLinks work by themselves.'} aria-label="Text" />
            {err && <p role="alert" className="form__err">{err}</p>}<div className="acts"><button className="btn btn--go">Save page</button><button type="button" className="btn" onClick={() => { setErr(''); setEdit(false); if (id < 0) setId(0); }}>Cancel</button></div></form>
            : <><header><button type="button" className="btn btn--icon inbox__back" aria-label="Back to all pages" onClick={() => setId(0)}><Icon n="left" /></button><p><b dir="auto">{d?.title || ''}</b>{d && <small>Changed by {nameOf(t, d.updated_by)}, {ago(d.updated_at)}</small>}</p>{d && can('docs.edit') && <><button type="button" className="btn" onClick={() => setEdit(true)}>Edit</button><button type="button" className="btn btn--icon btn--quiet" aria-label="Delete this page" onClick={() => ask({ title: `Delete ${d.title}?`, text: 'The page is gone for good.', yes: 'Delete page', run: async () => { const r = await run('doc-delete', { id }, 'Page deleted'); if (!r.error) setId(0); } })}><Icon n="trash" /></button></>}</header>
              {err ? <p role="alert" className="form__err">{err}</p> : d ? <Text body={d.body || 'This page is empty.'} /> : <div className="task__wait" role="status" aria-label="Loading"><i className="sk" style={{ height: 14, width: '70%', borderRadius: 6 }} /><i className="sk" style={{ height: 14, width: '55%', borderRadius: 6 }} /></div>}</>}
      </div>
    </div>
  );
}
