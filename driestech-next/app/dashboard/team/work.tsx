'use client';
import { useState } from 'react';
import { Icon, ago } from '../parts';
import { Avatar, Dot, Due, FLOW, Faces, NoProject, Prio, ProjectPick, addDays, codeOf, crew, day, dayWord, daysBetween, flowName, leftWord, mayEdit, nameOf, size, span, today, useWork, type Sprint, type Task } from './kit';
import { StandupForm } from './daily';

const byDue = (a: Task, b: Task) => (a.due || '9999').localeCompare(b.due || '9999') || b.priority - a.priority || a.pos - b.pos;

/** One task as a line: finish it with the circle, open it with the title. */
function Line({ x, who, pick }: { x: Task; who?: boolean; pick?: React.ReactNode }) {
  const w = useWork(), p = w.t.projects.find((y) => y.id === x.project_id), done = x.status === 'done';
  return (
    <li className={`row${done ? ' is-done' : ''}`}>{pick}
      <button type="button" className="tick" disabled={!mayEdit(w, x)} aria-label={done ? `Open ${x.title} again` : `Finish ${x.title}`} onClick={() => w.run('task-save', { id: x.id, status: done ? 'todo' : 'done' }, done ? 'Moved to To do' : 'Task finished')}><Icon n="check" /></button>
      <button type="button" className="row__main" onClick={() => w.open({ kind: 'task', id: x.id })}><b dir="auto">{x.title}</b><small>{p && <Dot p={p} />}{codeOf(w.t, x)}{!who && p && <span>{p.name}</span>}</small></button>
      <Prio n={x.priority} /><Due x={x} />
      {who ? <><span className="pts">{x.points ?? '-'}</span><Avatar id={x.assignee_id} /></> : <span className={`pill flow--${x.status}`}>{flowName(x.status)}</span>}
    </li>
  );
}

/** One field, Enter, done. */
function QuickAdd({ project_id, sprint_id = null, assignee_id = null, label }: { project_id: number; sprint_id?: number | null; assignee_id?: number | null; label: string }) {
  const { run, can } = useWork();
  const [v, setV] = useState('');
  if (!can('tasks.create') || !project_id) return null;
  return <form className="quick" onSubmit={async (e) => { e.preventDefault(); const title = v.trim(); if (!title) return; setV(''); const r = await run('task-save', { project_id, title, sprint_id, assignee_id, priority: 1 }, 'Task added'); if (r.error) setV(title); }}><Icon n="plus" /><input value={v} onChange={(e) => setV(e.target.value)} maxLength={200} placeholder={label} aria-label={label} /><button className="btn" disabled={!v.trim()}>Add</button></form>;
}

export function MyWork() {
  const w = useWork(), { t, me, can, open, go, run, ask, project } = w;
  const [to, setTo] = useState(0);
  const now = today(), week = addDays(now, 7), live = t.projects.filter((p) => p.status !== 'done');
  const mine = t.tasks.filter((x) => x.assignee_id === me.id && x.status !== 'done').sort(byDue);
  const groups: [string, Task[]][] = [['Late', mine.filter((x) => x.due && x.due < now)], ['Today', mine.filter((x) => x.due === now)], ['Next 7 days', mine.filter((x) => x.due && x.due > now && x.due <= week)], ['Later', mine.filter((x) => x.due && x.due > week)], ['No date', mine.filter((x) => !x.due)]];
  const away = t.leave.filter((l) => l.status === 'approved' && l.ends >= now && l.starts <= week).sort((a, b) => a.starts.localeCompare(b.starts));
  const decide = t.leave.filter((l) => l.status === 'asked' && l.mine_to_decide), review = t.tasks.filter((x) => x.status === 'review' && x.assignee_id !== me.id && t.projects.find((p) => p.id === x.project_id)?.lead_id === me.id);
  const others = t.people.filter((p) => p.id !== me.id), firsts: [boolean, string, string, () => void][] = [
    [live.length > 0, 'Create a project', 'One per client or product', () => open({ kind: 'project' })],
    [others.length > 0, 'Invite your first person', 'They get a private link to join', () => open({ kind: 'person' })],
    [t.tasks.length > 0, 'Add a task and give it to someone', 'Small enough to finish in a few days', () => (live.length ? open({ kind: 'new-task' }) : open({ kind: 'project' }))],
    [t.sprints.length > 0, 'Plan the first sprint', 'One or two weeks of work', () => go('sprints')],
  ];
  const setup = can('team.manage') && can('projects.manage') && firsts.some(([d]) => !d);
  return (
    <div className="grid grid--work">
      <div className="pile span8">
        {setup && <section className="card setup"><header><h2>Set up the workspace</h2><span>{firsts.filter(([d]) => d).length} of 4</span></header><ol>{firsts.map(([d, n, s, f]) => <li key={n} className={d ? 'is-done' : ''}><i>{d && <Icon n="check" />}</i><div><b>{n}</b><small>{s}</small></div>{!d && <button type="button" className="btn" onClick={f}>Start</button>}</li>)}</ol></section>}
        {(decide.length > 0 || review.length > 0) && <section className="card"><header><h2>Waiting for you</h2></header><ul className="rows">
          {decide.length > 0 && <li className="row"><button type="button" className="row__main" onClick={() => go('timeoff')}><b>{decide.length === 1 ? `${nameOf(t, decide[0].user_id)} asked for time off` : `${decide.length} requests for time off`}</b><small>{decide.length === 1 && span(decide[0].starts, decide[0].ends)}</small></button><Icon n="right" /></li>}
          {review.map((x) => <Line key={x.id} x={x} who />)}</ul></section>}
        <section className="card"><header><h2>My tasks {mine.length > 0 && <span className="count">{mine.length}</span>}</h2>{live.length > 0 && can('tasks.create') && <button type="button" className="more" onClick={() => open({ kind: 'new-task', mine: true })}>With details<Icon n="right" /></button>}</header>
          {live.length > 0 && <div className="quick__line"><QuickAdd project_id={to || project || live[0].id} assignee_id={me.id} label="Add a task for yourself" />{live.length > 1 && can('tasks.create') && <select className="pick" aria-label="Project for the new task" value={to || project || live[0].id} onChange={(e) => setTo(+e.target.value)}>{live.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}</div>}
          {mine.length ? groups.filter(([, l]) => l.length).map(([n, l]) => <div className="group" key={n}><h3>{n}<span>{l.length}</span></h3><ul className="rows">{l.map((x) => <Line key={x.id} x={x} />)}</ul></div>)
            : <div className="empty"><b>Nothing on your list</b><p>{live.length ? 'Add a task above, or take a free one from the board.' : 'Tasks show up here once you are in a project.'}</p>{live.length > 0 && <button type="button" className="btn" onClick={() => go('board')}>Open the board</button>}</div>}
        </section>
      </div>
      <div className="pile span4">
        <StandupForm />
        <section className="card"><header><h2>Away this week</h2><button type="button" className="more" onClick={() => go('timeoff')}>Time off<Icon n="right" /></button></header>
          {away.length ? <ul className="rows">{away.map((l) => <li className="row" key={l.id}><Avatar id={l.user_id} /><div className="row__main"><b>{nameOf(t, l.user_id)}</b><small>{l.starts <= now ? `Back ${dayWord(addDays(l.ends, 1)).toLowerCase()}` : span(l.starts, l.ends)}</small></div></li>)}</ul> : <p className="dim">Everyone is here.</p>}</section>
        <section className="card"><header><h2>Company news</h2></header>
          {can('notices.post') && <details className="newpost"><summary>Write a post</summary><form className="fields" onSubmit={async (e) => { e.preventDefault(); const el = e.currentTarget, f = new FormData(el); const r = await run('notice-add', { title: f.get('title'), body: f.get('body') }, 'Posted'); if (!r.error) { el.reset(); el.closest('details')!.open = false; } }}><input name="title" required maxLength={160} placeholder="Headline" aria-label="Headline" /><textarea name="body" rows={3} maxLength={3000} placeholder="Details" aria-label="Details" /><button className="btn btn--go">Post to everyone</button></form></details>}
          {t.notices.length ? <ul className="news">{t.notices.slice(0, 6).map((n) => <li key={n.id}><b dir="auto">{n.title}</b>{n.body && <p dir="auto">{n.body}</p>}<small>{nameOf(t, n.user_id)}, {ago(n.at)}{can('notices.post') && <button type="button" onClick={() => ask({ title: 'Delete this post?', text: n.title, yes: 'Delete post', run: () => run('notice-delete', { id: n.id }, 'Post deleted') })}>Delete</button>}</small></li>)}</ul> : <p className="dim">No posts yet.</p>}</section>
      </div>
    </div>
  );
}

export function Projects() {
  const { t, can, open, go, setProject } = useWork();
  const [old, setOld] = useState(false);
  const list = t.projects.filter((p) => old || p.status !== 'done');
  if (!t.projects.length) return <NoProject />;
  return (
    <>
      <div className="bar"><p className="dim">{list.length === 1 ? '1 project' : `${list.length} projects`}</p>{t.projects.some((p) => p.status === 'done') && <button type="button" className="btn btn--quiet" onClick={() => setOld(!old)}>{old ? 'Hide finished' : 'Show finished'}</button>}{can('projects.manage') && <button type="button" className="btn btn--go bar__go" onClick={() => open({ kind: 'project' })}><Icon n="plus" />New project</button>}</div>
      <ul className="projects">{list.map((p) => {
        const mine = t.tasks.filter((x) => x.project_id === p.id), done = mine.filter((x) => x.status === 'done').length, late = mine.filter((x) => x.status !== 'done' && x.due && x.due < today()).length, run = t.sprints.find((s) => s.project_id === p.id && s.status === 'active');
        return (
          <li key={p.id} className={`project project--${p.color}`}>
            <button type="button" className="project__open" onClick={() => { setProject(p.id); go('board'); }}><b dir="auto">{p.name}</b><small>{p.key}{p.client && `, for ${p.client}`}{p.status !== 'active' && ` (${p.status === 'paused' ? 'paused' : 'finished'})`}</small></button>
            <div className="project__bar"><span>{mine.length ? `${done} of ${mine.length} tasks done` : 'No tasks yet'}</span><i><i style={{ width: `${mine.length ? (done / mine.length) * 100 : 0}%` }} /></i></div>
            <p>{run ? `${run.name}, ${leftWord(run)}` : 'No sprint running'}<small>{late ? `${late} late` : p.due ? `Due ${day(p.due)}` : 'No due date'}</small></p>
            <Faces ids={p.members} max={4} />
            {can('projects.manage') && <button type="button" className="btn btn--icon" aria-label={`Edit ${p.name}`} onClick={() => open({ kind: 'project', id: p.id })}><Icon n="settings" /></button>}
          </li>
        );
      })}</ul>
    </>
  );
}

export function Board() {
  const w = useWork(), { t, can, open, run, project, go } = w;
  const [who, setWho] = useState(0);
  const [drag, setDrag] = useState(0);
  const [over, setOver] = useState<{ lane: string; before: number } | null>(null);
  const [all, setAll] = useState(false);
  if (!t.projects.some((p) => p.status !== 'done')) return <NoProject />;
  const p = t.projects.find((x) => x.id === project), s = t.sprints.find((x) => x.project_id === project && x.status === 'active');
  const mine = t.tasks.filter((x) => (!project || x.project_id === project) && (!who || x.assignee_id === who) && (all || !s || x.sprint_id === s.id));
  const people = p ? crew(t, p) : t.people.filter((x) => t.tasks.some((y) => y.assignee_id === x.id));
  const lane = (k: string) => (k === 'done' ? mine.filter((x) => x.status === k).sort((a, b) => (b.done_at || '').localeCompare(a.done_at || '')).slice(0, 40) : mine.filter((x) => x.status === k).sort((a, b) => a.pos - b.pos));
  const drop = (k: string) => {
    const x = t.tasks.find((y) => y.id === drag), before = over?.before || 0;
    setDrag(0); setOver(null);
    if (!x || before === x.id) return;
    const l = lane(k).filter((y) => y.id !== x.id), i = before ? l.findIndex((y) => y.id === before) : l.length;
    const lo = l[i - 1]?.pos, hi = l[i]?.pos, pos = lo === undefined ? (hi === undefined ? x.pos : hi - 1) : hi === undefined ? lo + 1 : (lo + hi) / 2;
    if (k !== x.status || pos !== x.pos) run('task-save', { id: x.id, status: k, pos }, k === x.status ? 'Order saved' : `Moved to ${flowName(k)}`);
  };
  return (
    <>
      <div className="bar"><ProjectPick all />
        <div className="who-pick" role="group" aria-label="Show one person">{people.slice(0, 9).map((x) => <button type="button" key={x.id} aria-pressed={who === x.id} aria-label={x.name} onClick={() => setWho(who === x.id ? 0 : x.id)}><Avatar id={x.id} /></button>)}</div>
        {s && <div className="seg"><button type="button" aria-pressed={!all} onClick={() => setAll(false)}>{s.name}</button><button type="button" aria-pressed={all} onClick={() => setAll(true)}>All tasks</button></div>}
        {can('tasks.create') && <button type="button" className="btn btn--go bar__go" onClick={() => open({ kind: 'new-task', project_id: project || undefined })}><Icon n="plus" />New task</button>}
      </div>
      {s && !all ? <SprintStrip s={s} /> : project > 0 && !s && <p className="strip"><span>No sprint is running, so the board shows every task of this project.</span><button type="button" className="more" onClick={() => go('sprints')}>Plan a sprint<Icon n="right" /></button></p>}
      <div className="board">{FLOW.map(([k, n]) => {
        const l = lane(k);
        return (
          <section key={k} className={`lane${over?.lane === k && drag ? ' is-over' : ''}`} onDragOver={(e) => { e.preventDefault(); if (e.target === e.currentTarget && (over?.lane !== k || over.before)) setOver({ lane: k, before: 0 }); }} onDrop={() => drop(k)}>
            <h2><i className={`key flow--${k}`} />{n}<span>{l.length}</span>{can('tasks.create') && k !== 'done' && <button type="button" aria-label={`Add a task to ${n}`} onClick={() => open({ kind: 'new-task', project_id: project || undefined, status: k })}><Icon n="plus" /></button>}</h2>
            {l.map((x) => { const q = t.projects.find((y) => y.id === x.project_id)!, sub = x.checklist?.length || 0; return (
              <button type="button" key={x.id} className={`ticket${drag === x.id ? ' is-drag' : ''}${over?.before === x.id && drag !== x.id ? ' is-before' : ''}`} draggable={mayEdit(w, x)} onDragStart={(e) => { e.dataTransfer.setData('text', String(x.id)); e.dataTransfer.effectAllowed = 'move'; setDrag(x.id); }} onDragEnd={() => { setDrag(0); setOver(null); }} onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); if (over?.before !== x.id) setOver({ lane: k, before: x.id }); }} onClick={() => open({ kind: 'task', id: x.id })}>
                <span className="ticket__name" dir="auto">{x.title}</span>
                {(x.priority > 1 || x.due || x.kind === 'bug') && <span className="ticket__tags">{x.kind === 'bug' && <span className="prio prio--bug">Bug</span>}<Prio n={x.priority} /><Due x={x} /></span>}
                <span className="ticket__foot"><small><Dot p={q} />{codeOf(t, x)}{sub > 0 && <em title="Steps done"><Icon n="check" />{x.checklist.filter((c) => c.d).length}/{sub}</em>}{x.comments > 0 && <em title="Comments"><Icon n="chats" />{x.comments}</em>}{x.points !== null && <em title="Points">{x.points} pt</em>}</small><Avatar id={x.assignee_id} /></span>
              </button>); })}
            {!l.length && <p className="lane__none">{drag ? 'Drop here' : 'Nothing here'}</p>}
          </section>
        );
      })}</div>
    </>
  );
}

function SprintStrip({ s }: { s: Sprint }) {
  const { t } = useWork();
  const mine = t.tasks.filter((x) => x.sprint_id === s.id), sum = (l: Task[]) => l.reduce((a, x) => a + size(x), 0);
  return <div className="strip"><span dir="auto"><b>{s.goal || s.name}</b></span><i className="strip__bar" role="img" aria-label={`${sum(mine.filter((x) => x.status === 'done'))} of ${sum(mine)} points done`}>{FLOW.slice().reverse().map(([k]) => { const n = sum(mine.filter((x) => x.status === k)); return n > 0 && <i key={k} className={`flow--${k}`} style={{ flexGrow: n }} />; })}</i><span>{sum(mine.filter((x) => x.status === 'done'))} of {sum(mine)} points</span><span>{leftWord(s)}</span></div>;
}

/** What is left, day by day, next to an even pace. */
function Burndown({ s }: { s: Sprint }) {
  const { t } = useWork();
  const [on, setOn] = useState(-1);
  const mine = t.tasks.filter((x) => x.sprint_id === s.id), all = mine.reduce((a, x) => a + size(x), 0), n = Math.max(1, daysBetween(s.starts, s.ends)), now = today();
  const rows = Array.from({ length: n + 1 }, (_, i) => addDays(s.starts, i)).map((d) => ({ d, left: all - mine.filter((x) => x.done_at && new Date(x.done_at).toLocaleDateString('en-CA') <= d).reduce((a, x) => a + size(x), 0) }));
  const seen = rows.filter((r) => r.d <= now), X = (i: number) => (i / n) * 100, Y = (v: number) => 100 - (v / Math.max(1, all)) * 100;
  return (
    <div className="burn">
      <div className="burn__plot" onPointerLeave={() => setOn(-1)} onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setOn(Math.max(0, Math.min(n, Math.round(((e.clientX - b.left) / b.width) * n)))); }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${seen.at(-1)?.left ?? all} of ${all} points left`}><path className="burn__pace" d={`M0 ${Y(all)}L100 100`} />{seen.length > 1 && <path className="burn__line" d={`M${seen.map((r, i) => `${X(i)} ${Y(r.left)}`).join('L')}`} />}</svg>
        {seen.length > 0 && <i className="burn__dot" style={{ left: `${X(seen.length - 1)}%`, top: `${Y(seen.at(-1)!.left)}%` }} />}
        {on >= 0 && <><i className="burn__at" style={{ left: `${X(on)}%` }} /><div className="tip" style={{ left: `${X(on)}%`, transform: `translateX(${on > n * 0.6 ? '-105%' : '6px'})` }}><b>{day(rows[on].d, { weekday: 'short', day: 'numeric', month: 'short' })}</b>{rows[on].d <= now && <span><i className="key s0" />Left<em>{rows[on].left}</em></span>}<span><i className="key key--pace" />Even pace<em>{Math.round(all * (1 - on / n))}</em></span></div></>}
        <span className="burn__top">{all} pt</span>
      </div>
      <p><span>{day(s.starts)}</span><span className="legend"><span><i className="key s0" />Points left</span><span><i className="key key--pace" />Even pace</span></span><span>{day(s.ends)}</span></p>
    </div>
  );
}

export function Sprints() {
  const { t, can, open, ask, run, project, setProject } = useWork();
  const [sel, setSel] = useState<number[]>([]);
  const live = t.projects.filter((p) => p.status !== 'done');
  if (!live.length) return <NoProject />;
  if (!project) return <div className="card"><div className="empty"><b>Choose a project</b><p>Every project has its own sprints.</p><div className="chips">{live.map((p) => <button type="button" key={p.id} onClick={() => setProject(p.id)}><Dot p={p} />{p.name}</button>)}</div></div></div>;
  const mine = t.sprints.filter((s) => s.project_id === project), active = mine.find((s) => s.status === 'active'), planned = mine.filter((s) => s.status === 'planned'), past = mine.filter((s) => s.status === 'done').reverse(), plan = can('sprints.manage');
  const back = t.tasks.filter((x) => x.project_id === project && !x.sprint_id && x.status !== 'done').sort((a, b) => b.priority - a.priority || a.pos - b.pos), sum = (l: Task[]) => l.reduce((a, x) => a + size(x), 0), of = (id: number) => t.tasks.filter((x) => x.sprint_id === id).sort((a, b) => a.pos - b.pos);
  const pace = past.length ? Math.round(past.slice(0, 3).reduce((a, s) => a + (s.points_done || 0), 0) / Math.min(3, past.length)) : 0;
  const move = async (id: string) => { const l = sel; setSel([]); for (const x of l) if ((await run('task-save', { id: x, sprint_id: +id }, l.length === 1 ? 'Task moved' : `${l.length} tasks moved`)).error) break; };
  return (
    <>
      <div className="bar"><ProjectPick />{pace > 0 && <p className="dim">Usual pace: {pace} points a sprint</p>}{plan && <button type="button" className="btn btn--go bar__go" onClick={() => open({ kind: 'sprint', project_id: project })}><Icon n="plus" />Plan a sprint</button>}</div>
      <div className="grid">
        <div className="pile span8">
          {[...(active ? [active] : []), ...planned].map((s) => { const l = of(s.id); return (
            <section className="card" key={s.id}><header><div><h2>{s.name}{s.status === 'active' && <span className="pill pill--done">Running</span>}</h2><small>{span(s.starts, s.ends)}, {sum(l)} points{pace > 0 && s.status === 'planned' && sum(l) > pace && `, ${sum(l) - pace} above your usual pace`}</small></div>
              {plan && <div className="acts">{<button type="button" className="btn btn--icon" aria-label={`Edit ${s.name}`} onClick={() => open({ kind: 'sprint', id: s.id, project_id: project })}><Icon n="settings" /></button>}{s.status === 'active' ? <button type="button" className="btn" onClick={() => open({ kind: 'close-sprint', id: s.id })}>Finish sprint</button> : !active && <button type="button" className="btn btn--go" disabled={!l.length} onClick={() => ask({ title: `Start ${s.name}?`, text: `${l.length} tasks, ${sum(l)} points, until ${day(s.ends)}. Everyone in the project is told.`, yes: 'Start sprint', run: () => run('sprint-start', { id: s.id }, `${s.name} is running`) })}>Start sprint</button>}</div>}</header>
              {s.goal && <p className="goal" dir="auto">{s.goal}</p>}
              {s.status === 'active' && l.length > 0 && <Burndown s={s} />}
              {l.length ? <ul className="rows">{l.map((x) => <Line key={x.id} x={x} who />)}</ul> : <p className="dim">No tasks yet. Add one here, or choose some from the backlog.</p>}
              <QuickAdd project_id={project} sprint_id={s.id} label={`Add a task to ${s.name}`} />
            </section>); })}
          <section className="card"><header><h2>Backlog <span className="count">{back.length}</span></h2>{plan && sel.length > 0 ? <select className="pick" aria-label="Move the chosen tasks to" value="" onChange={(e) => move(e.target.value)}><option value="">Move {sel.length} to…</option>{[active, ...planned].map((s) => s && <option key={s.id} value={s.id}>{s.name}</option>)}</select> : back.length > 0 && plan && (active || planned.length > 0) && <span>Tick tasks to move them into a sprint</span>}</header>
            {back.length ? <ul className="rows">{back.map((x) => <Line key={x.id} x={x} who pick={plan && (active || planned.length > 0) && <input type="checkbox" aria-label={`Choose ${x.title}`} checked={sel.includes(x.id)} onChange={() => setSel(sel.includes(x.id) ? sel.filter((y) => y !== x.id) : [...sel, x.id])} />} />)}</ul> : <p className="dim">Empty. Everything you want to build some day goes here first.</p>}
            <QuickAdd project_id={project} label="Add a task to the backlog" />
          </section>
        </div>
        <section className="card span4 card--top"><header><h2>Finished sprints</h2></header>
          {past.length ? <ul className="meter">{past.slice(0, 8).map((s) => <li key={s.id}><span><b>{s.name}</b>{s.points_done || 0} of {s.points_planned || 0} points</span><i><i style={{ width: `${Math.min(100, ((s.points_done || 0) / Math.max(1, s.points_planned || 0)) * 100)}%` }} /></i></li>)}</ul> : <p className="dim">After two or three sprints this shows how much the team really finishes, so the next plan is honest.</p>}</section>
      </div>
    </>
  );
}
