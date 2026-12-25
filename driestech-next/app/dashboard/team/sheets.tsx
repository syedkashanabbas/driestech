'use client';
import { useCallback, useEffect, useState } from 'react';
import { Face, Icon, ago } from '../parts';
import { Avatar, Drawer, Dot, FLOW, KIND, PERMS, PRIO, addDays, codeOf, crew, day, hours, mayEdit, mayGive, nameOf, parseTime, size, today, useWork, type Sheet, type Task } from './kit';

type Close = { close: () => void };
const num = (v: FormDataEntryValue | null) => (v ? Number(v) : null);

export default function Sheets({ s, close }: { s: Sheet } & Close) {
  const { t } = useWork();
  if (!s) return null;
  if (s.kind === 'task') { const x = t.tasks.find((y) => y.id === s.id); return <TaskSheet key={s.id} id={s.id} x={x} close={close} />; }
  if (s.kind === 'new-task') return <NewTask s={s} close={close} />;
  if (s.kind === 'project') return <ProjectSheet key={s.id || 0} s={s} close={close} />;
  if (s.kind === 'sprint') return <SprintSheet s={s} close={close} />;
  if (s.kind === 'close-sprint') return <CloseSprint id={s.id} close={close} />;
  if (s.kind === 'person') return <PersonSheet id={s.id} close={close} />;
  if (s.kind === 'link') return <LinkSheet s={s} close={close} />;
  if (s.kind === 'team') return <TeamSheet id={s.id} close={close} />;
  return <RoleSheet id={s.id} close={close} />;
}

/** A form in a side panel. It stays open and says why when saving fails. */
function FormSheet({ title, go, save, close, children, extra }: { title: string; go: string; save: (f: FormData) => Promise<string | undefined>; children: React.ReactNode; extra?: React.ReactNode } & Close) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <Drawer close={close} title={title}>
      <h2 className="drawer__title">{title}</h2>
      <form className="fields" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true); setErr(''); const r = await save(f); setBusy(false); if (r) setErr(r); }}>
        {children}
        {err && <p role="alert" className="form__err">{err}</p>}
        <div className="acts"><button className="btn btn--go" disabled={busy}>{busy ? 'Saving…' : go}</button><button type="button" className="btn" onClick={close}>Cancel</button></div>
      </form>
      {extra}
    </Drawer>
  );
}

/* ---- tasks ---- */
function NewTask({ s, close }: { s: Extract<NonNullable<Sheet>, { kind: 'new-task' }> } & Close) {
  const { t, me, run, can, project } = useWork();
  const live = t.projects.filter((p) => p.status !== 'done');
  const [pid, setPid] = useState(s.project_id || project || live[0]?.id || 0);
  const p = t.projects.find((x) => x.id === pid), sprints = t.sprints.filter((x) => x.project_id === pid && x.status !== 'done');
  const running = sprints.find((x) => x.status === 'active');
  return (
    <FormSheet title="New task" go="Add task" close={close} save={async (f) => {
      const r = await run('task-save', { project_id: pid, title: f.get('title'), about: f.get('about'), assignee_id: num(f.get('assignee_id')), sprint_id: num(f.get('sprint_id')), priority: Number(f.get('priority')), kind: f.get('kind'), points: num(f.get('points')), due: f.get('due') || null, ...(s.status && s.status !== 'todo' ? { status: s.status } : {}) }, 'Task added');
      if (r.error) return r.error; close();
    }}>
      <label>Title<input name="title" required maxLength={200} autoFocus placeholder="What needs to be done?" /></label>
      <label>Details<textarea name="about" rows={4} maxLength={20000} /></label>
      <div className="form__row">
        <label>Project<select value={pid} onChange={(e) => setPid(+e.target.value)}>{live.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label>Sprint<select name="sprint_id" key={`s${pid}`} defaultValue={s.sprint_id === null ? '' : s.sprint_id || running?.id || ''}><option value="">Backlog</option>{sprints.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      </div>
      <div className="form__row">
        <label>For<select name="assignee_id" key={`a${pid}`} defaultValue={s.mine || !can('tasks.assign') ? me.id : ''}><option value="">Nobody yet</option>{crew(t, p).filter((x) => can('tasks.assign') || x.id === me.id).map((x) => <option key={x.id} value={x.id}>{x.id === me.id ? `${x.name} (me)` : x.name}</option>)}</select></label>
        <label>Due<input type="date" name="due" /></label>
      </div>
      <div className="form__row form__row--3">
        <label>Type<select name="kind" defaultValue="task">{Object.entries(KIND).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        <label>Priority<select name="priority" defaultValue={1}>{PRIO.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></label>
        <label>Points<select name="points" defaultValue=""><option value="">Not set</option>{[1, 2, 3, 5, 8, 13].map((n) => <option key={n}>{n}</option>)}</select></label>
      </div>
    </FormSheet>
  );
}

type Detail = { about: string | null; comments: { id: number; user_id: number | null; body: string; at: string }[]; time: { id: number; user_id: number; day: string; minutes: number; note: string | null }[]; log: { id: number; at: string; user_id: number | null; what: string }[] };
function TaskSheet({ id, x, close }: { id: number; x?: Task } & Close) {
  const w = useWork(), { t, me, run, can, ask } = w;
  const [d, setD] = useState<Detail | null>(null);
  const [err, setErr] = useState('');
  const [step, setStep] = useState('');
  const [text, setText] = useState('');
  const [spent, setSpent] = useState('');
  const load = useCallback(() => fetch(`/api/team?kind=task&id=${id}`, { cache: 'no-store' }).then((r) => r.json()).then((r) => (r.error ? setErr(r.error === 'unavailable' ? 'Could not load this task.' : r.error) : setD(r))).catch(() => setErr('No connection.')), [id]);
  useEffect(() => { load(); }, [load]);
  if (!x) return <Drawer close={close} title="Task"><p className="drawer__gap">This task was deleted, finished long ago, or belongs to a project you are not in.</p></Drawer>;
  const p = t.projects.find((y) => y.id === x.project_id)!, edit = mayEdit(w, x);
  const set = async (data: Partial<Record<keyof Task | 'about', unknown>>, done = 'Saved') => { const r = await run('task-save', { id, ...data }, done); if (!r.error) load(); return r; };
  const list = x.checklist || [], sprints = t.sprints.filter((s) => s.project_id === p.id && (s.status !== 'done' || s.id === x.sprint_id));
  const hand = can('tasks.assign') ? crew(t, p) : crew(t, p).filter((y) => y.id === me.id || y.id === x.assignee_id);
  const send = async () => { const r = await run('comment-add', { task_id: id, body: text.trim() }, 'Comment added'); if (!r.error) { setText(''); load(); } };
  return (
    <Drawer close={close} title={x.title} wide>
      <p className="task__code"><Dot p={p} />{p.name}<span>{codeOf(t, x)}</span></p>
      <textarea key={`t${x.title}`} className="task__title" rows={1} aria-label="Title" defaultValue={x.title} disabled={!edit} maxLength={200} ref={(e) => { if (e) { e.style.height = 'auto'; e.style.height = `${e.scrollHeight}px`; } }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== x.title) set({ title: v }); else e.target.value = x.title; }} />
      <div className="steps" role="group" aria-label="Status">{FLOW.map(([k, n]) => <button type="button" key={k} disabled={!edit} aria-pressed={x.status === k} onClick={() => x.status !== k && set({ status: k }, `Moved to ${n}`)}>{n}</button>)}</div>
      <div className="task__facts">
        <label>For<select disabled={!mayGive(w, x)} value={x.assignee_id || ''} onChange={(e) => set({ assignee_id: num(e.target.value) })}><option value="">Nobody yet</option>{hand.map((y) => <option key={y.id} value={y.id}>{y.id === me.id ? `${y.name} (me)` : y.name}</option>)}</select></label>
        <label>Due<input type="date" disabled={!edit} value={x.due || ''} onChange={(e) => set({ due: e.target.value || null })} /></label>
        <label>Sprint<select disabled={!can('sprints.manage')} value={x.sprint_id || ''} onChange={(e) => set({ sprint_id: num(e.target.value) })}><option value="">Backlog</option>{sprints.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>Priority<select disabled={!edit} value={x.priority} onChange={(e) => set({ priority: +e.target.value })}>{PRIO.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></label>
        <label>Points<select disabled={!edit} value={x.points ?? ''} onChange={(e) => set({ points: num(e.target.value) })}><option value="">Not set</option>{[...new Set([1, 2, 3, 5, 8, 13, ...(x.points ? [x.points] : [])])].sort((a, b) => a - b).map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>Type<select disabled={!edit} value={x.kind} onChange={(e) => set({ kind: e.target.value })}>{Object.entries(KIND).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      </div>
      {!edit && <p className="hint">Only the person doing it, the person who added it and leads can change this task.{!x.assignee_id && mayGive(w, x) && ' Nobody has it yet, so you can take it: choose yourself under For.'}</p>}
      {err ? <p role="alert" className="form__err">{err}</p> : !d ? <div className="task__wait" role="status" aria-label="Loading"><i className="sk" style={{ height: 70, borderRadius: 12 }} /><i className="sk" style={{ height: 40, borderRadius: 12 }} /></div> : <>
        <label className="task__about">Details<textarea key={d.about || ''} rows={Math.min(12, Math.max(3, (d.about || '').split('\n').length + 1))} defaultValue={d.about || ''} disabled={!edit} maxLength={20000} placeholder="What does done look like?" onBlur={(e) => { if (e.target.value.trim() !== (d.about || '')) set({ about: e.target.value.trim() }); }} /></label>
        <section className="task__part"><h3>Steps {list.length > 0 && <span>{list.filter((c) => c.d).length} of {list.length}</span>}</h3>
          {list.map((c, i) => <div className="check" key={i}><label><input type="checkbox" checked={c.d} disabled={!edit} onChange={() => set({ checklist: list.map((y, j) => (j === i ? { ...y, d: !y.d } : y)) })} /><span>{c.t}</span></label>{edit && <button type="button" aria-label={`Remove ${c.t}`} onClick={() => set({ checklist: list.filter((_, j) => j !== i) })}><Icon n="close" /></button>}</div>)}
          {edit && list.length < 40 && <form className="inline" onSubmit={async (e) => { e.preventDefault(); if (step.trim()) { await set({ checklist: [...list, { t: step.trim(), d: false }] }); setStep(''); } }}><input value={step} onChange={(e) => setStep(e.target.value)} maxLength={160} placeholder="Add a step" aria-label="New step" /><button className="btn" disabled={!step.trim()}>Add</button></form>}
        </section>
        <section className="task__part"><h3>Time <span>{hours(x.minutes)} in total</span></h3>
          {d.time.slice(0, 6).map((l) => <p className="line" key={l.id}><b>{hours(l.minutes)}</b>{nameOf(t, l.user_id)}<small>{day(l.day)}{l.note && `, ${l.note}`}</small>{l.user_id === me.id && <button type="button" aria-label="Delete this entry" onClick={async () => { await run('time-delete', { id: l.id }, 'Entry deleted'); load(); }}><Icon n="close" /></button>}</p>)}
          <form className="inline" onSubmit={async (e) => { e.preventDefault(); const m = parseTime(spent); if (!m) return; const r = await run('time-add', { task_id: id, day: today(), minutes: m }, 'Time added'); if (!r.error) { setSpent(''); load(); } }}><input value={spent} onChange={(e) => setSpent(e.target.value)} placeholder="Time spent today, like 1h 30m" aria-label="Time spent today" /><button className="btn" disabled={!parseTime(spent)}>Add</button></form>
        </section>
        <section className="task__part"><h3>Comments</h3>
          {d.comments.map((c) => <div className="comment" key={c.id}><Avatar id={c.user_id} /><div><p><b>{nameOf(t, c.user_id)}</b><small>{ago(c.at)}</small>{(c.user_id === me.id || can('tasks.delete')) && <button type="button" aria-label="Delete this comment" onClick={async () => { await run('comment-delete', { id: c.id }, 'Comment deleted'); load(); }}><Icon n="close" /></button>}</p><p dir="auto">{c.body}</p></div></div>)}
          <form className="inline inline--tall" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send(); }}><textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} maxLength={4000} placeholder="Write to the team" aria-label="Comment" onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit(); }} /><button className="btn btn--go" disabled={!text.trim()}>Send</button></form>
        </section>
        <details className="task__part"><summary>History</summary>{d.log.map((l) => <p className="line" key={l.id}>{nameOf(t, l.user_id)} {l.what}<small>{ago(l.at)}</small></p>)}</details>
      </>}
      {(can('tasks.delete') || x.creator_id === me.id) && <button type="button" className="btn btn--quiet" onClick={() => ask({ title: `Delete ${codeOf(t, x)}?`, text: 'Its comments and logged hours go with it, for good. To keep the record, move it to Done instead.', yes: 'Delete task', run: async () => { close(); await run('task-delete', { id }, 'Task deleted'); } })}><Icon n="trash" />Delete task</button>}
    </Drawer>
  );
}

/* ---- projects and sprints ---- */
const keyFrom = (n: string) => { const w = n.toUpperCase().replace(/[^A-Z0-9 ]/g, '').split(/\s+/).filter(Boolean); return (w.length > 1 ? w.map((x) => x[0]).join('') : (w[0] || '')).replace(/^[0-9]+/, '').slice(0, 4); };
export function Picker({ value, set, people }: { value: number[]; set: (v: number[]) => void; people: { id: number; name: string }[] }) {
  return <div className="chips">{people.map((x) => <button type="button" key={x.id} aria-pressed={value.includes(x.id)} onClick={() => set(value.includes(x.id) ? value.filter((y) => y !== x.id) : [...value, x.id])}><Face name={x.name} />{x.name}</button>)}</div>;
}
function ProjectSheet({ s, close }: { s: Extract<NonNullable<Sheet>, { kind: 'project' }> } & Close) {
  const { t, me, run, setProject } = useWork();
  const p = t.projects.find((x) => x.id === s.id);
  const [name, setName] = useState(p?.name || s.name || '');
  const [key, setKey] = useState('');
  const [color, setColor] = useState(p?.color ?? t.projects.length % 6);
  const [team, setTeam] = useState<number[]>(p?.members || [me.id]);
  const people = t.people.filter((x) => x.active);
  return (
    <FormSheet title={p ? 'Edit project' : 'New project'} go={p ? 'Save project' : 'Create project'} close={close} save={async (f) => {
      const r = await run('project-save', { ...(p ? { id: p.id, status: f.get('status') } : { key: (key || keyFrom(name)).toUpperCase() }), name, client: f.get('client'), about: f.get('about'), due: f.get('due') || null, lead_id: num(f.get('lead_id')), color, members: team }, p ? 'Project saved' : 'Project created');
      if (r.error) return r.error === 'That name is already used.' ? 'Another project already uses this short code. Choose a different one.' : r.error;
      if (!p && r.id) setProject(r.id); close();
    }}>
      <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} autoFocus /></label>
      {!p && <label>Short code<input value={key || keyFrom(name)} onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} required pattern="[A-Z][A-Z0-9]{1,5}" title="2 to 6 letters or numbers, starting with a letter" maxLength={6} /><small>Task numbers start with it, like {(key || keyFrom(name) || 'ABC')}-1. It cannot be changed later.</small></label>}
      <label>Client<input name="client" defaultValue={p?.client || s.client || ''} maxLength={120} placeholder="Leave empty for our own work" /></label>
      <label>About<textarea name="about" rows={3} defaultValue={p?.about || s.about || ''} maxLength={4000} /></label>
      <div className="form__row"><label>Lead<select name="lead_id" defaultValue={p ? p.lead_id || '' : me.id}><option value="">Nobody yet</option>{people.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label>Due<input type="date" name="due" defaultValue={p?.due || ''} /></label></div>
      <fieldset><legend>People</legend><Picker value={team} set={setTeam} people={people} /></fieldset>
      <fieldset><legend>Colour</legend><div className="swatches">{[0, 1, 2, 3, 4, 5].map((c) => <button type="button" key={c} className={`dot--${c}`} aria-pressed={color === c} aria-label={`Colour ${c + 1}`} onClick={() => setColor(c)} />)}</div></fieldset>
      {p && <label>Status<select name="status" defaultValue={p.status}><option value="active">Active</option><option value="paused">Paused</option><option value="done">Done, hide from the board</option></select></label>}
    </FormSheet>
  );
}
function SprintSheet({ s, close }: { s: Extract<NonNullable<Sheet>, { kind: 'sprint' }> } & Close) {
  const { t, run, ask } = useWork();
  const x = t.sprints.find((y) => y.id === s.id), mine = t.sprints.filter((y) => y.project_id === s.project_id), last = mine.at(-1);
  const from = x?.starts || (last && last.ends >= today() ? addDays(last.ends, 1) : today());
  return (
    <FormSheet title={x ? `Edit ${x.name}` : 'Plan a sprint'} go={x ? 'Save sprint' : 'Add sprint'} close={close}
      save={async (f) => { const r = await run('sprint-save', { ...(x ? { id: x.id } : { project_id: s.project_id }), name: f.get('name'), goal: f.get('goal'), starts: f.get('starts'), ends: f.get('ends') }, 'Sprint saved'); if (r.error) return r.error; close(); }}
      extra={x?.status === 'planned' && <button type="button" className="btn btn--quiet" onClick={() => ask({ title: `Delete ${x.name}?`, text: 'Its tasks go back to the backlog.', yes: 'Delete sprint', run: async () => { close(); await run('sprint-delete', { id: x.id }, 'Sprint deleted'); } })}><Icon n="trash" />Delete sprint</button>}>
      <label>Name<input name="name" required maxLength={80} defaultValue={x?.name || `Sprint ${mine.length + 1}`} autoFocus /></label>
      <label>Goal<textarea name="goal" rows={2} maxLength={500} defaultValue={x?.goal || ''} placeholder="One sentence: what will work at the end?" /></label>
      <div className="form__row"><label>Starts<input type="date" name="starts" required defaultValue={from} /></label><label>Ends<input type="date" name="ends" required defaultValue={x?.ends || addDays(from, 13)} /></label></div>
    </FormSheet>
  );
}
function CloseSprint({ id, close }: { id: number } & Close) {
  const { t, run } = useWork();
  const x = t.sprints.find((y) => y.id === id), mine = t.tasks.filter((y) => y.sprint_id === id), open = mine.filter((y) => y.status !== 'done'), next = t.sprints.filter((y) => y.project_id === x?.project_id && y.status === 'planned');
  if (!x) return null;
  return (
    <FormSheet title={`Finish ${x.name}`} go="Finish sprint" close={close} save={async (f) => { const r = await run('sprint-close', { id, to: num(f.get('to')) }, `${x.name} is finished`); if (r.error) return r.error; close(); }}>
      <p>{mine.length - open.length} of {mine.length} tasks are done, {mine.filter((y) => y.status === 'done').reduce((a, y) => a + size(y), 0)} points.</p>
      {open.length > 0 && <label>Where do the {open.length} open tasks go?<select name="to" defaultValue={next[0]?.id || ''}><option value="">Back to the backlog</option>{next.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}</select></label>}
    </FormSheet>
  );
}

/* ---- people, teams, roles ---- */
function PersonSheet({ id, close }: { id?: number } & Close) {
  const { t, me, run, open, ask } = useWork();
  const p = t.people.find((x) => x.id === id), self = p?.id === me.id;
  const roles = t.roles.filter((r) => r.reach || r.id === p?.role_id);
  const link = (name: string, invite: string) => open({ kind: 'link', name, url: `${location.origin}/join#${invite}` });
  const [name, setName] = useState(p?.name || '');
  const [user, setUser] = useState('');
  const guess = name.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').trim().split(/\s+/).slice(0, 2).join('.');
  return (
    <FormSheet title={p ? p.name : 'Invite a person'} go={p ? 'Save' : 'Create the invite link'} close={close} save={async (f) => {
      const data = { name, title: f.get('title'), email: f.get('email'), role_id: self ? p!.role_id : num(f.get('role_id')), team_id: num(f.get('team_id')), manager_id: num(f.get('manager_id')) };
      const r = await run(p ? 'person-save' : 'person-add', p ? { id, ...data } : { username: user || guess, ...data }, p ? 'Saved' : 'Person added');
      if (r.error) return r.error;
      if (r.invite) link(name, r.invite); else close();
    }} extra={p && !self && <div className="acts person__more">
      {p.active && <button type="button" className="btn" onClick={async () => { const r = await run('person-link', { id }, ''); if (r.invite) link(p.name, r.invite); }}>{p.joined ? 'Reset password' : 'New invite link'}</button>}
      {p.active ? <button type="button" className="btn btn--quiet" onClick={() => ask({ title: `Switch off ${p.name}?`, text: 'They are logged out now and cannot come back in. Their open tasks become free for others. Their history stays.', yes: 'Switch off', run: async () => { close(); await run('person-off', { id }, `${p.name} is switched off`); } })}>Switch off</button>
        : <button type="button" className="btn" onClick={() => run('person-on', { id }, `${p.name} is active again`)}>Switch on again</button>}
    </div>}>
      <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} autoFocus={!p} /></label>
      {!p && <label>Username<input value={user || guess} onChange={(e) => setUser(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))} required minLength={3} maxLength={40} autoCapitalize="none" spellCheck={false} /><small>They sign in with it. It cannot be changed later.</small></label>}
      <label>Job title<input name="title" defaultValue={p?.title || ''} maxLength={80} placeholder="Frontend developer" /></label>
      <label>Email<input name="email" type="email" defaultValue={p?.email || ''} maxLength={160} /></label>
      <label>Role<select name="role_id" required disabled={self} defaultValue={p?.role_id || roles.find((r) => r.name === 'Member')?.id}>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select><small>{self ? 'Someone else has to change your own role.' : 'The role decides what they can see and do.'}</small></label>
      <div className="form__row"><label>Team<select name="team_id" defaultValue={p?.team_id || ''}><option value="">No team</option>{t.teams.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label>Reports to<select name="manager_id" defaultValue={p ? p.manager_id || '' : me.id}><option value="">Nobody</option>{t.people.filter((x) => x.active && x.id !== id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label></div>
    </FormSheet>
  );
}
function LinkSheet({ s, close }: { s: { name: string; url: string } } & Close) {
  const { say } = useWork();
  const first = s.name.split(' ')[0];
  return (
    <Drawer close={close} title="Private link">
      <h2 className="drawer__title">Send this link to {first}</h2>
      <p>{first} opens it and chooses a password. It works once, for 7 days, and is not shown again. Send it only to {first}: whoever opens it first gets the account.</p>
      <p className="drawer__text">{s.url}</p>
      <div className="acts"><button type="button" className="btn btn--go" autoFocus onClick={() => navigator.clipboard?.writeText(s.url).then(() => say('Link copied'), () => say('Select the link and copy it'))}>Copy link</button>
        <a className="btn" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Hi ${first}, welcome to DriesTech. Open this link to set your password: ${s.url}`)}`}>Send on WhatsApp</a></div>
    </Drawer>
  );
}
function TeamSheet({ id, close }: { id?: number } & Close) {
  const { t, run, ask } = useWork();
  const x = t.teams.find((y) => y.id === id);
  return (
    <FormSheet title={x ? `Edit ${x.name}` : 'New team'} go="Save team" close={close} save={async (f) => { const r = await run('team-save', { ...(x ? { id } : {}), name: f.get('name'), lead_id: num(f.get('lead_id')) }, 'Team saved'); if (r.error) return r.error; close(); }}
      extra={x && <button type="button" className="btn btn--quiet" onClick={() => ask({ title: `Delete ${x.name}?`, text: 'Its people stay, without a team.', yes: 'Delete team', run: async () => { close(); await run('team-delete', { id }, 'Team deleted'); } })}><Icon n="trash" />Delete team</button>}>
      <label>Name<input name="name" required minLength={2} maxLength={60} defaultValue={x?.name || ''} autoFocus placeholder="Mobile" /></label>
      <label>Lead<select name="lead_id" defaultValue={x?.lead_id || ''}><option value="">Nobody yet</option>{t.people.filter((y) => y.active).map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}</select></label>
      <p className="hint">To put someone in this team, open them under People.</p>
    </FormSheet>
  );
}
function RoleSheet({ id, close }: { id?: number } & Close) {
  const { t, me, run, ask, can } = useWork();
  const r = t.roles.find((x) => x.id === id), locked = !!r && (r.locked || !r.reach || r.id === me.role_id);
  const [on, setOn] = useState<string[]>(r?.perms || ['tasks.create', 'docs.edit']);
  const used = t.people.filter((p) => p.role_id === id).length;
  return (
    <FormSheet title={r ? r.name : 'New role'} go="Save role" close={close} save={async (f) => { if (locked) return 'This role cannot be changed.'; const x = await run('role-save', { ...(r ? { id } : {}), name: f.get('name'), perms: on }, 'Role saved'); if (x.error) return x.error; close(); }}
      extra={r && !locked && !used && <button type="button" className="btn btn--quiet" onClick={() => ask({ title: `Delete ${r.name}?`, text: 'Nobody has this role now.', yes: 'Delete role', run: async () => { close(); await run('role-delete', { id }, 'Role deleted'); } })}><Icon n="trash" />Delete role</button>}>
      {locked ? <p>{r!.locked ? 'The owner can do everything. This role cannot be changed.' : r!.id === me.role_id ? 'This is your own role, so someone else has to change it.' : 'This role can do more than yours, so you cannot change it.'}</p> : <label>Name<input name="name" required minLength={2} maxLength={40} defaultValue={r?.name || ''} autoFocus={!r} /></label>}
      {PERMS.map(([g, list]) => <fieldset key={g}><legend>{g}</legend>{list.map(([k, n]) => <label className="toggle" key={k}><span>{n}</span><input type="checkbox" role="switch" checked={on.includes(k)} disabled={locked || !can(k)} onChange={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])} /></label>)}</fieldset>)}
      {used > 0 && !locked && <p className="hint">{used === 1 ? '1 person has' : `${used} people have`} this role. Changes work at once.</p>}
    </FormSheet>
  );
}
