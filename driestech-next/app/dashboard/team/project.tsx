'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Icon, ago } from '../parts';
import { Avatar, Dot, Faces, addDays, closed, codeOf, crew, day, daysBetween, items, leftWord, nameOf, size, span, to, today, useWork, type Flow, type Module, type Project, type Sprint, type Task } from './kit';
import { Items, tally, type Filter, type Look } from './items';
import { Mini } from './props';
import { PageView, Pages } from './pages';
import { Crumb, CycleActs, Head, ProjectCrumb, Star } from './shell';
import { More, Options, Pop, Split, StateMark } from './ui';

export const MODULE: Record<string, [string, string]> = { planned: ['Planned', 'todo'], active: ['In progress', 'doing'], paused: ['Paused', 'backlog'], done: ['Completed', 'done'], cancelled: ['Cancelled', 'cancelled'] };
const Add = ({ n, run }: { n: string; run: () => void }) => <button type="button" className="w-btn w-btn--go" onClick={run}><Icon n="plus" /><span>{n}</span></button>;
export const None = ({ title, children, go }: { title: string; children: ReactNode; go?: ReactNode }) => <div className="w-none"><b>{title}</b><p>{children}</p>{go}</div>;
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export function ProjectPages() {
  const w = useWork(), { t, route, go } = w, p = t.projects.find((x) => x.key === route[1]), part = route[2] || 'overview', id = Number(route[3]) || 0;
  if (!p) return <><Head crumbs={<Crumb n="Project" icon="projects" />} /><None title="This project is not here" go={<button type="button" className="w-btn" onClick={() => go('projects')}>See all projects</button>}>It was removed, or you are not in it any more.</None></>;
  const of = (x: Task) => x.project_id === p.id, first = <><b>No work items yet</b><p>Everything the team builds, fixes or decides starts as a work item. Add the first one.</p></>;
  if (part === 'items') return <Items key={p.id} id={`p${p.id}`} crumbs={<><ProjectCrumb p={p} /><Crumb n="Work items" icon="items" /></>} of={of} project={p} none={first} />;
  if (part === 'cycles') { const s = t.sprints.find((x) => x.id === id && x.project_id === p.id); return s ? <Items key={s.id} id={`c${s.id}`} crumbs={<><ProjectCrumb p={p} /><Crumb n="Cycles" icon="cycles" at={to(p, 'cycles')} /><Crumb n={s.name} /></>} of={(x) => x.sprint_id === s.id} project={p} add={s.status === 'done' ? {} : { sprint_id: s.id }} hide={['sprint_id']} acts={<><Star kind="sprint" id={s.id} /><CycleActs id={s.id} /></>} side={<CycleSide s={s} />} none={<><b>This cycle is empty</b><p>Add new work here, or open Work items, tick the ones you want and choose this cycle.</p></>} /> : <Cycles p={p} />; }
  if (part === 'modules') { const m = t.modules.find((x) => x.id === id && x.project_id === p.id); return m ? <Items key={m.id} id={`m${m.id}`} crumbs={<><ProjectCrumb p={p} /><Crumb n="Modules" icon="modules" at={to(p, 'modules')} /><Crumb n={m.name} /></>} of={(x) => x.module_id === m.id} project={p} add={{ module_id: m.id }} hide={['module_id']} acts={<><Star kind="module" id={m.id} /><ModuleActs m={m} /></>} side={<ModuleSide m={m} />} none={<><b>This module is empty</b><p>Add new work here, or open Work items, tick the ones that belong to it and choose this module.</p></>} /> : <Modules p={p} />; }
  if (part === 'views') { const v = t.filters.find((x) => x.id === id && x.project_id === p.id); if (!v) return <Views p={p} />; const q = v.q as { f?: Partial<Filter>; d?: Partial<Look> }; return <Items key={v.id} id={`v${v.id}`} crumbs={<><ProjectCrumb p={p} /><Crumb n="Views" icon="views" at={to(p, 'views')} /><Crumb n={v.name} /></>} of={of} project={p} start={{ f: q.f, d: q.d }} acts={<Star kind="view" id={v.id} />} />; }
  if (part === 'pages') return route[3] ? <PageView key={route[3]} id={route[3] === 'new' ? 0 : id} p={p} /> : <Pages p={p} />;
  if (part === 'intake') return <Intake p={p} />;
  if (part === 'settings') return <Setup key={p.id} p={p} />;
  return <Overview p={p} />;
}

/* ---- overview ---- */
type Entry = { id: number; at: string; user_id: number | null; what: string; task_id: number | null };
function Overview({ p }: { p: Project }) {
  const { t, can, go, open } = useWork(), [log, setLog] = useState<Entry[] | null>(null);
  useEffect(() => { let on = true; fetch(`/api/team?kind=plog&id=${p.id}`, { cache: 'no-store' }).then((r) => r.json()).then((r) => on && setLog(r.log || [])).catch(() => on && setLog([])); return () => { on = false; }; }, [p.id, t]);
  const l = items(t).filter((x) => x.project_id === p.id), k = tally(l), run = t.sprints.find((s) => s.project_id === p.id && s.status === 'active'), late = l.filter((x) => !closed(x) && x.due && x.due < today()), mods = t.modules.filter((m) => m.project_id === p.id && m.status === 'active');
  return <><Head crumbs={<><Crumb n={p.name}><Dot p={p} /></Crumb></>}><Star kind="project" id={p.id} />{can('projects.manage') && <button type="button" className="w-btn" onClick={() => go(to(p, 'settings'))}><Icon n="settings" /><span>Settings</span></button>}<button type="button" className="w-btn w-btn--go" onClick={() => go(to(p, 'items'))}><Icon n="items" /><span>Work items</span></button></Head>
    <div className="w-body has-side"><div className="w-main"><div className="w-sheet">
      <header className="w-hero"><h2 dir="auto">{p.name}</h2>{p.about ? <p dir="auto">{p.about}</p> : <p className="dim">No description yet.</p>}</header>
      <section className="w-part"><header><h3>Progress</h3><span>{k.done} of {k.n} done</span></header><Split parts={k.split} label={`${pct(k.done, k.n)} percent done`} /><ul className="w-legend">{([['done', 'Done'], ['started', 'Started'], ['todo', 'To do'], ['backlog', 'Backlog']] as const).map(([g, n]) => <li key={g}><i className={`w-fill--${g}`} />{n}<b>{k.g[g]}</b></li>)}</ul></section>
      {run && <section className="w-part"><header><h3>Running now</h3></header><CycleRow s={run} /></section>}
      {late.length > 0 && <section className="w-part"><header><h3>Late</h3><span>{late.length}</span></header><ul className="w-minis">{late.sort((a, b) => a.due!.localeCompare(b.due!)).slice(0, 8).map((x) => <Mini key={x.id} x={x} />)}</ul></section>}
      {mods.length > 0 && <section className="w-part"><header><h3>Modules in progress</h3></header><div className="w-gallery">{mods.map((m) => <ModuleCard key={m.id} m={m} />)}</div></section>}
      <section className="w-part"><header><h3>What happened</h3></header>{!log ? <div className="task__wait"><i className="sk" style={{ height: 14, width: '60%', borderRadius: 4 }} /></div> : log.length ? <ol className="w-feed">{log.slice(0, 20).map((e) => <li key={e.id}><Avatar id={e.user_id} /><p dir="auto"><b>{nameOf(t, e.user_id)}</b> {e.task_id && t.tasks.some((x) => x.id === e.task_id) ? <button type="button" onClick={() => open({ kind: 'task', id: e.task_id! })}>{e.what}</button> : e.what}<small>{ago(e.at)}</small></p></li>)}</ol> : <p className="dim">Nothing yet.</p>}</section>
    </div></div><aside className="w-side"><div className="w-props"><h3>Details</h3><dl>
      <div><dt><Icon n="people" />Lead</dt><dd>{p.lead_id ? <span className="w-chip w-chip--line is-off"><Avatar id={p.lead_id} /><span>{nameOf(t, p.lead_id)}</span></span> : 'Nobody yet'}</dd></div><div><dt><Icon n="tag" />Code</dt><dd>{p.key}</dd></div>{p.client && <div><dt><Icon n="projects" />Client</dt><dd dir="auto">{p.client}</dd></div>}
      <div><dt><Icon n="meetings" />Due</dt><dd>{p.due ? day(p.due, { day: 'numeric', month: 'short', year: 'numeric' }) : 'No date'}</dd></div><div><dt><Icon n="leads" />Members</dt><dd>{p.members.length}</dd></div></dl>
      <h3>People</h3><ul className="w-people">{crew(t, p).map((x) => <li key={x.id}><Avatar id={x.id} /><span><b>{x.name}</b><small>{x.title || t.roles.find((r) => r.id === x.role_id)?.name}</small></span><em>{l.filter((y) => y.assignee_id === x.id && !closed(y)).length}</em></li>)}</ul></div></aside></div></>;
}

/* ---- cycles ---- */
function CycleRow({ s }: { s: Sprint }) {
  const { t, go } = useWork(), k = tally(t.tasks.filter((x) => x.sprint_id === s.id)), p = t.projects.find((x) => x.id === s.project_id), who = [...new Set(t.tasks.filter((x) => x.sprint_id === s.id && x.assignee_id).map((x) => x.assignee_id!))];
  return <div className="w-cycle"><Ring n={pct(k.done, k.n)} /><button type="button" onClick={() => go(to(p, 'cycles', s.id))}><b dir="auto">{s.name}</b><small>{span(s.starts, s.ends)}</small></button><span className={`w-badge w-badge--${s.status}`}>{s.status === 'done' ? 'Finished' : leftWord(s)}</span><span className="w-cycle__n">{k.done} of {k.n} items</span><Faces ids={who} max={3} /><Star kind="sprint" id={s.id} /><CycleActs id={s.id} /></div>;
}
const Ring = ({ n }: { n: number }) => <span className="w-ring" role="img" aria-label={`${n} percent done`}><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" pathLength="100" strokeDasharray={`${n} 100`} /></svg><b>{n}</b></span>;
function Cycles({ p }: { p: Project }) {
  const { t, can, open } = useWork(), l = t.sprints.filter((s) => s.project_id === p.id), run = l.find((s) => s.status === 'active'), next = l.filter((s) => s.status === 'planned'), past = l.filter((s) => s.status === 'done').reverse(), add = () => open({ kind: 'sprint', project_id: p.id });
  const pace = past.length ? Math.round(past.slice(0, 3).reduce((a, s) => a + (s.points_done || 0), 0) / Math.min(3, past.length)) : 0;
  return <><Head crumbs={<><ProjectCrumb p={p} /><Crumb n="Cycles" icon="cycles" /></>}>{can('sprints.manage') && <Add n="Add cycle" run={add} />}</Head><div className="w-body"><div className="w-main">
    {!l.length ? <None title="Work in short cycles" go={can('sprints.manage') && <button type="button" className="w-btn w-btn--go" onClick={add}>Add the first cycle</button>}>A cycle is one or two weeks with a fixed set of work. It shows early if the team took on too much.</None> : <div className="w-list w-list--cycles">
      {run && <section><header><b>Running</b></header><CycleRow s={run} /><div className="w-now"><div><h4>Progress</h4><Progress s={run} /></div><div><h4>Points left, day by day</h4><Burn s={run} /></div><div><h4>By person</h4><ByPerson l={t.tasks.filter((x) => x.sprint_id === run.id)} /></div></div></section>}
      {next.length > 0 && <section><header><b>Coming up</b><span>{next.length}</span>{pace > 0 && <span>Usual pace: {pace} points</span>}</header>{next.map((s) => <CycleRow key={s.id} s={s} />)}</section>}
      {past.length > 0 && <section><header><b>Finished</b><span>{past.length}</span></header>{past.map((s) => <CycleRow key={s.id} s={s} />)}</section>}</div>}</div></div></>;
}
function Progress({ s }: { s: Sprint }) {
  const { t } = useWork(), k = tally(t.tasks.filter((x) => x.sprint_id === s.id));
  return <><Split parts={k.split} label={`${pct(k.done, k.n)} percent done`} /><ul className="w-legend">{([['done', 'Done'], ['started', 'Started'], ['todo', 'To do'], ['backlog', 'Backlog']] as const).map(([g, n]) => <li key={g}><i className={`w-fill--${g}`} />{n}<b>{k.g[g]}</b></li>)}</ul></>;
}
function ByPerson({ l }: { l: Task[] }) {
  const { t } = useWork(), ids = [...new Set(l.map((x) => x.assignee_id))];
  return ids.length ? <ul className="w-who">{ids.map((id) => { const m = l.filter((x) => x.assignee_id === id && x.status !== 'cancelled'), d = m.filter((x) => x.status === 'done').length; return <li key={id || 0}><Avatar id={id} /><span>{id ? nameOf(t, id) : 'Nobody'}</span><i className="w-line"><i style={{ width: `${pct(d, m.length)}%` }} /></i><b>{d} of {m.length}</b></li>; })}</ul> : <p className="dim">Nothing in it yet.</p>;
}
function CycleSide({ s }: { s: Sprint }) {
  const { t } = useWork(), l = t.tasks.filter((x) => x.sprint_id === s.id), k = tally(l);
  return <div className="w-props"><h2 dir="auto">{s.name}</h2><p><span className={`w-badge w-badge--${s.status}`}>{s.status === 'done' ? 'Finished' : leftWord(s)}</span> {span(s.starts, s.ends)}</p>{s.goal && <p dir="auto">{s.goal}</p>}
    <dl><div><dt><Icon n="items" />Work items</dt><dd>{k.done} of {k.n}</dd></div><div><dt><Icon n="points" />Points</dt><dd>{k.ptsDone} of {k.pts}</dd></div></dl><h3>Progress</h3><Progress s={s} />{l.length > 0 && s.status !== 'planned' && <><h3>Points left</h3><Burn s={s} /></>}<h3>By person</h3><ByPerson l={l} /></div>;
}
/** What is left, day by day, next to an even pace. */
function Burn({ s }: { s: Sprint }) {
  const { t } = useWork(), [on, setOn] = useState(-1);
  const mine = t.tasks.filter((x) => x.sprint_id === s.id && x.status !== 'cancelled'), all = mine.reduce((a, x) => a + size(x), 0), n = Math.max(1, daysBetween(s.starts, s.ends)), now = today();
  const rows = Array.from({ length: n + 1 }, (_, i) => addDays(s.starts, i)).map((d) => ({ d, left: all - mine.filter((x) => x.done_at && new Date(x.done_at).toLocaleDateString('en-CA') <= d).reduce((a, x) => a + size(x), 0) }));
  const seen = rows.filter((r) => r.d <= now), X = (i: number) => (i / n) * 100, Y = (v: number) => 100 - (v / Math.max(1, all)) * 100;
  return (
    <div className="burn"><div className="burn__plot" onPointerLeave={() => setOn(-1)} onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setOn(Math.max(0, Math.min(n, Math.round(((e.clientX - b.left) / b.width) * n)))); }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${seen.at(-1)?.left ?? all} of ${all} points left`}><path className="burn__pace" d={`M0 ${Y(all)}L100 100`} />{seen.length > 1 && <path className="burn__line" d={`M${seen.map((r, i) => `${X(i)} ${Y(r.left)}`).join('L')}`} />}</svg>
      {seen.length > 0 && <i className="burn__dot" style={{ left: `${X(seen.length - 1)}%`, top: `${Y(seen.at(-1)!.left)}%` }} />}
      {on >= 0 && <><i className="burn__at" style={{ left: `${X(on)}%` }} /><div className="tip" style={{ left: `${X(on)}%`, transform: `translateX(${on > n * 0.5 ? '-105%' : '6px'})` }}><b>{day(rows[on].d, { weekday: 'short', day: 'numeric', month: 'short' })}</b>{rows[on].d <= now && <span><i className="key s0" />Left<em>{rows[on].left}</em></span>}<span><i className="key key--pace" />Even pace<em>{Math.round(all * (1 - on / n))}</em></span></div></>}
      <span className="burn__top">{all} pt</span></div>
      <p><span>{day(s.starts)}</span><span className="legend"><span><i className="key s0" />Left</span><span><i className="key key--pace" />Even pace</span></span><span>{day(s.ends)}</span></p></div>
  );
}

/* ---- modules ---- */
function ModuleActs({ m }: { m: Module }) {
  const { t, can, open, ask, run, go } = useWork();
  return can('sprints.manage') ? <More acts={[{ n: 'Edit', i: 'settings', run: () => open({ kind: 'module', id: m.id, project_id: m.project_id }) }, { n: 'Delete', i: 'trash', bad: true, run: () => ask({ title: `Delete ${m.name}?`, text: 'Its work items stay, without a module.', yes: 'Delete module', run: async () => { go(to(t.projects.find((p) => p.id === m.project_id), 'modules')); await run('module-delete', { id: m.id }, 'Module deleted'); } }) }]} /> : null;
}
function ModuleState({ m }: { m: Module }) {
  const { can, run } = useWork(), face = <><StateMark id={MODULE[m.status][1]} /><span>{MODULE[m.status][0]}</span></>;
  return can('sprints.manage') ? <Pop cls="w-chip w-chip--chip" title="State of the module" face={face} panel={(c) => <Options opts={Object.entries(MODULE).map(([v, [n, g]]) => ({ v, n, i: <StateMark id={g} /> }))} on={(v) => v === m.status} pick={(v) => { c(); if (v !== m.status) run('module-save', { id: m.id, status: v }, 'Saved'); }} />} /> : <span className="w-chip w-chip--chip is-off">{face}</span>;
}
function ModuleCard({ m }: { m: Module }) {
  const { t, go } = useWork(), k = tally(t.tasks.filter((x) => x.module_id === m.id)), p = t.projects.find((x) => x.id === m.project_id), at = to(p, 'modules', m.id);
  return <article className="w-module" onClick={() => go(at)}><header><button type="button" dir="auto" onClick={(e) => { e.stopPropagation(); go(at); }}>{m.name}</button><Star kind="module" id={m.id} /><ModuleActs m={m} /></header><p><Icon n="items" />{k.done} of {k.n} work items{m.lead_id && <Avatar id={m.lead_id} />}</p><Split parts={k.split} label={`${pct(k.done, k.n)} percent done`} /><footer><ModuleState m={m} /><small>{m.starts && m.ends ? span(m.starts, m.ends) : m.ends ? `Until ${day(m.ends)}` : m.starts ? `From ${day(m.starts)}` : 'No dates'}</small></footer></article>;
}
function Modules({ p }: { p: Project }) {
  const { t, can, open } = useWork(), l = t.modules.filter((m) => m.project_id === p.id), order = Object.keys(MODULE), at = ['active', 'planned', 'paused', 'done', 'cancelled'], add = () => open({ kind: 'module', project_id: p.id });
  return <><Head crumbs={<><ProjectCrumb p={p} /><Crumb n="Modules" icon="modules" />{l.length > 0 && <em className="w-count">{l.length}</em>}</>}>{can('sprints.manage') && order.length > 0 && <Add n="Add module" run={add} />}</Head><div className="w-body"><div className="w-main">{l.length ? <div className="w-gallery w-gallery--page">{[...l].sort((a, b) => at.indexOf(a.status) - at.indexOf(b.status) || a.name.localeCompare(b.name)).map((m) => <ModuleCard key={m.id} m={m} />)}</div>
    : <None title="Split the project into modules" go={can('sprints.manage') && <button type="button" className="w-btn w-btn--go" onClick={add}>Add the first module</button>}>A module is one part of the product, like Payments or Admin panel, with its own lead and dates. Work items can be in a module and a cycle at the same time.</None>}</div></div></>;
}
function ModuleSide({ m }: { m: Module }) {
  const { t } = useWork(), l = t.tasks.filter((x) => x.module_id === m.id), k = tally(l);
  return <div className="w-props"><h2 dir="auto">{m.name}</h2><p><ModuleState m={m} /></p>{m.about && <p dir="auto">{m.about}</p>}<dl><div><dt><Icon n="people" />Lead</dt><dd>{m.lead_id ? nameOf(t, m.lead_id) : 'Nobody yet'}</dd></div><div><dt><Icon n="meetings" />Dates</dt><dd>{m.starts || m.ends ? `${m.starts ? day(m.starts) : 'Now'} to ${m.ends ? day(m.ends) : 'open'}` : 'No dates'}</dd></div><div><dt><Icon n="items" />Work items</dt><dd>{k.done} of {k.n}</dd></div><div><dt><Icon n="points" />Points</dt><dd>{k.ptsDone} of {k.pts}</dd></div></dl><h3>Progress</h3><Split parts={k.split} label={`${pct(k.done, k.n)} percent done`} /><h3>By person</h3><ByPerson l={l} /></div>;
}

/* ---- views ---- */
function Views({ p }: { p: Project }) {
  const { t, me, run, ask, go } = useWork(), l = t.filters.filter((v) => v.project_id === p.id);
  return <><Head crumbs={<><ProjectCrumb p={p} /><Crumb n="Views" icon="views" /></>}><Add n="New view" run={() => go(to(p, 'items'))} /></Head><div className="w-body"><div className="w-main">{l.length ? <ul className="w-lines">{l.map((v) => <li key={v.id}><button type="button" onClick={() => go(to(p, 'views', v.id))}><Icon n="views" /><b dir="auto">{v.name}</b></button><span className="w-badge">{v.shared ? 'Everyone' : 'Only you'}</span><Avatar id={v.user_id} /><Star kind="view" id={v.id} />{v.user_id === me.id && <More acts={[{ n: 'Delete', i: 'trash', bad: true, run: () => ask({ title: `Delete ${v.name}?`, text: 'Only the view goes. The work items stay.', yes: 'Delete view', run: () => run('filter-delete', { id: v.id }, 'View deleted') }) }]} />}</li>)}</ul>
    : <None title="Save the lists you open often" go={<button type="button" className="w-btn w-btn--go" onClick={() => go(to(p, 'items'))}>Open work items</button>}>Set filters on the work items, like “urgent bugs” or “no assignee”, then choose Save as view.</None>}</div></div></>;
}

/* ---- intake ---- */
function Intake({ p }: { p: Project }) {
  const { t, can, open, run } = useWork(), [at, setAt] = useState('waiting'), all = t.tasks.filter((x) => x.project_id === p.id && x.intake), l = all.filter((x) => x.intake === at).sort((a, b) => b.id - a.id);
  return <><Head crumbs={<><ProjectCrumb p={p} /><Crumb n="Intake" icon="intake" /></>}><div className="w-seg w-seg--text">{[['waiting', 'Waiting'], ['declined', 'Declined']].map(([k, n]) => <button type="button" key={k} aria-pressed={at === k} onClick={() => setAt(k)}>{n} {all.filter((x) => x.intake === k).length || ''}</button>)}</div><Add n="Send a request" run={() => open({ kind: 'new-task', project_id: p.id, intake: true })} /></Head>
    <div className="w-body"><div className="w-main">{l.length ? <ul className="w-lines">{l.map((x) => <li key={x.id}><button type="button" onClick={() => open({ kind: 'task', id: x.id })}><small>{codeOf(t, x)}</small><b dir="auto">{x.title}</b></button><small>{x.creator_id ? nameOf(t, x.creator_id) : ''}, {ago(x.created_at)}</small>{can('tasks.edit') && <>{at === 'waiting' && <button type="button" className="w-btn" onClick={() => run('intake-decide', { id: x.id, accept: false }, 'Declined')}>Decline</button>}<button type="button" className="w-btn w-btn--go" onClick={() => run('intake-decide', { id: x.id, accept: true }, 'Accepted')}>Accept</button></>}</li>)}</ul>
      : <None title={at === 'waiting' ? 'Nothing is waiting' : 'Nothing was declined'}>{at === 'waiting' ? 'Requests and ideas from anyone in the project wait here. A lead accepts them before they reach the board.' : 'Declined requests stay here, so the reason is not lost.'}</None>}</div></div></>;
}

/* ---- settings ---- */
function Setup({ p }: { p: Project }) {
  const { t, can, open, run, ask, go } = useWork(), [flow, setFlow] = useState<Flow[]>(p.flow), [busy, setBusy] = useState(false), dirty = JSON.stringify(flow) !== JSON.stringify(p.flow);
  useEffect(() => { setFlow(p.flow); }, [p.flow]);
  if (!can('projects.manage')) return <><Head crumbs={<ProjectCrumb p={p} />} /><None title="Only managers can open this">Ask the project lead if something has to change.</None></>;
  const set = (i: number, d: Partial<Flow>) => setFlow(flow.map((f, j) => (j === i ? { ...f, ...d } : f))), move = (i: number, n: number) => { const l = [...flow], [x] = l.splice(i, 1); l.splice(i + n, 0, x); setFlow(l); };
  return <><Head crumbs={<><ProjectCrumb p={p} /><Crumb n="Settings" icon="settings" /></>}><button type="button" className="w-btn w-btn--go" onClick={() => open({ kind: 'project', id: p.id })}>Edit details and people</button></Head><div className="w-body"><div className="w-main"><div className="w-sheet">
    <section className="w-part"><header><h3>States</h3><span>The steps work goes through, and the columns on the board. A limit warns when too much is open in one step.</span></header>
      <ul className="w-flow">{flow.map((f, i) => { const used = t.tasks.filter((x) => x.project_id === p.id && x.status === f.id).length, fixed = f.id === 'todo' || f.id === 'done'; return <li key={f.id}><StateMark id={f.id} /><input value={f.name} maxLength={30} aria-label="Name of the state" onChange={(e) => set(i, { name: e.target.value })} /><small>{used} items</small><label>Limit<input inputMode="numeric" value={f.max || ''} placeholder="None" maxLength={2} onChange={(e) => set(i, { max: Number(e.target.value.replace(/\D/g, '')) || null })} /></label><button type="button" className="w-ic" disabled={!i} aria-label={`Move ${f.name} up`} onClick={() => move(i, -1)}><span className="w-up"><Icon n="caret" /></span></button><button type="button" className="w-ic" disabled={i === flow.length - 1} aria-label={`Move ${f.name} down`} onClick={() => move(i, 1)}><Icon n="caret" /></button><button type="button" className="w-ic" disabled={fixed || used > 0} title={fixed ? 'This state always stays' : used ? 'Move its items out first' : undefined} aria-label={`Remove ${f.name}`} onClick={() => setFlow(flow.filter((_, j) => j !== i))}><Icon n="trash" /></button></li>; })}</ul>
      <div className="acts"><button type="button" className="w-btn" disabled={flow.length >= 10} onClick={() => { let id = 's1'; for (let n = 1; flow.some((f) => f.id === id); n++) id = `s${n}`; const l = [...flow]; l.splice(flow.findIndex((f) => f.id === 'done'), 0, { id, name: 'New state' }); setFlow(l); }}><Icon n="plus" />Add a state</button>{dirty && <><button type="button" className="w-btn" onClick={() => setFlow(p.flow)}>Undo</button><button type="button" className="w-btn w-btn--go" disabled={busy || flow.some((f) => !f.name.trim())} onClick={async () => { setBusy(true); await run('flow-save', { project_id: p.id, flow }, 'States saved'); setBusy(false); }}>Save states</button></>}</div></section>
    <section className="w-part"><header><h3>Labels</h3><span>Add a label on any work item and it shows up here.</span></header><p className="w-pills">{[...new Set(t.tasks.filter((x) => x.project_id === p.id).flatMap((x) => x.labels || []))].sort().map((s) => <span key={s}>{s}</span>)}</p></section>
    <section className="w-part"><header><h3>Archive</h3><span>The project leaves the menu. Nothing is deleted, and you can bring it back from Projects.</span></header><div className="acts"><button type="button" className="w-btn" onClick={() => ask({ title: `Archive ${p.name}?`, text: 'You can bring it back at any time.', yes: 'Archive', run: async () => { const r = await run('project-save', { id: p.id, name: p.name, client: p.client, about: p.about, lead_id: p.lead_id, due: p.due, status: p.status === 'done' ? 'active' : 'done' }, 'Project archived'); if (!r.error) go('projects'); } })}><Icon n="archive" />Archive project</button></div></section>
  </div></div></div></>;
}
