'use client';
import { useState, type ReactNode } from 'react';
import { Icon } from '../parts';
import { Avatar, Dot, KIND, PRIO, closed, codeOf, crew, day, dayWord, flowName, groupOf, hours, items, leftWord, mayEdit, mayGive, nameOf, parseTime, today, useWork, type Task } from './kit';
import { Cal, LabelDot, Options, Pop, PrioMark, StateMark, type Opt } from './ui';

export type Draft = Pick<Task, 'project_id' | 'kind' | 'status' | 'priority' | 'assignee_id' | 'starts' | 'due' | 'labels' | 'sprint_id' | 'module_id' | 'points' | 'parent_id' | 'estimate'> & { id?: number };
export type Prop = 'kind' | 'status' | 'priority' | 'assignee_id' | 'starts' | 'due' | 'labels' | 'sprint_id' | 'module_id' | 'points' | 'parent_id' | 'estimate';
export const PROP: Record<Prop, [string, string]> = { status: ['State', 'cycles'], priority: ['Priority', 'reports'], assignee_id: ['Assignee', 'people'], starts: ['Start date', 'meetings'], due: ['Due date', 'meetings'], labels: ['Labels', 'tag'], sprint_id: ['Cycle', 'cycles'], module_id: ['Module', 'modules'], points: ['Points', 'points'], estimate: ['Estimate', 'time'], parent_id: ['Parent', 'parent'], kind: ['Type', 'items'] };
export const KindMark = ({ k }: { k: string }) => <i className={`w-kind w-kind--${k}`} aria-hidden="true"><Icon n={k === 'epic' ? 'star' : k === 'story' ? 'docs' : k === 'bug' ? 'close' : k === 'subtask' ? 'parent' : 'check'} /></i>;

/** One property of a work item: shows it, and changes it in place. chip: small, in rows and cards. line: in the side panel. form: in the new item window. */
export function Field({ k, x, set, look = 'chip', off }: { k: Prop; x: Draft; set: (d: Partial<Task>) => unknown; look?: 'chip' | 'line' | 'form'; off?: boolean }) {
  const { t, me, can } = useWork(), p = t.projects.find((y) => y.id === x.project_id), name = PROP[k][0], chip = look === 'chip';
  const late = k === 'due' && !!x.due && x.due < today() && x.status !== 'done' && x.status !== 'cancelled';
  let icon: ReactNode = <Icon n={PROP[k][1]} />, text = '', empty = false, wide = 232, panel: (close: () => void) => ReactNode = () => null;
  const one = (opts: Opt[], v: string | number | null, done = (n: string | number | null) => set({ [k]: n } as Partial<Task>)) => { panel = (close) => <Options hint={`Search ${name.toLowerCase()}`} opts={opts} on={(o) => o === v} pick={(n) => { if (n !== v) done(n); close(); }} />; };
  if (k === 'status') { icon = <StateMark id={x.status} />; text = flowName(t, x); one((p?.flow || []).map((f) => ({ v: f.id, n: f.name, i: <StateMark id={f.id} /> })), x.status); }
  else if (k === 'priority') { icon = <PrioMark n={x.priority} />; text = PRIO[x.priority]; one([3, 2, 1, 0].map((n) => ({ v: n, n: PRIO[n], i: <PrioMark n={n} /> })), x.priority); }
  else if (k === 'kind') { icon = <KindMark k={x.kind} />; text = KIND[x.kind]; one(Object.entries(KIND).filter(([v]) => v !== 'subtask' || !!x.parent_id).map(([v, n]) => ({ v, n, i: <KindMark k={v} /> })), x.kind); }
  else if (k === 'assignee_id') {
    const l = can('tasks.assign') ? crew(t, p) : crew(t, p).filter((y) => y.id === me.id || y.id === x.assignee_id);
    icon = <Avatar id={x.assignee_id} />; text = x.assignee_id ? nameOf(t, x.assignee_id) : look === 'form' ? 'Assignee' : 'Add assignee'; empty = !x.assignee_id;
    one([{ v: null, n: 'Nobody', i: <Avatar id={null} /> }, ...l.sort((a, b) => Number(b.id === me.id) - Number(a.id === me.id)).map((y) => ({ v: y.id, n: y.id === me.id ? `${y.name} (me)` : y.name, i: <Avatar id={y.id} /> }))], x.assignee_id);
  } else if (k === 'starts' || k === 'due') {
    const v = x[k]; text = v ? (k === 'due' && !closed(x as Task) ? dayWord(v) : day(v)) : look === 'line' ? `Add ${name.toLowerCase()}` : name; empty = !v; wide = 256;
    panel = (close) => <Cal v={v} min={k === 'due' ? x.starts : null} pick={(d) => { set(k === 'starts' && d && x.due && x.due < d ? { starts: d, due: d } : { [k]: d }); close(); }} />;
  } else if (k === 'labels') {
    const l = x.labels || [], all = [...new Set([...t.tasks.filter((y) => y.project_id === x.project_id).flatMap((y) => y.labels || []), ...l])].sort(), clean = (s: string) => s.toLowerCase().trim().replace(/\s+/g, '-').slice(0, 30);
    empty = !l.length; text = l.length > 1 && look !== 'line' ? `${l.length} labels` : l.join(', ') || (look === 'line' ? 'Add labels' : 'Labels'); if (l.length) icon = <LabelDot s={l[0]} />;
    panel = () => <Options hint="Find or add a label" opts={all.map((s) => ({ v: s, n: s, i: <LabelDot s={s} /> }))} on={(o) => l.includes(String(o))} pick={(o) => set({ labels: l.includes(String(o)) ? l.filter((s) => s !== o) : [...l, String(o)] })} add={(s) => clean(s) && l.length < 12 && set({ labels: [...l, clean(s)] })} />;
  } else if (k === 'sprint_id') {
    const s = t.sprints.find((y) => y.id === x.sprint_id); text = s?.name || (look === 'line' ? 'Add to a cycle' : 'Cycle'); empty = !s;
    one([{ v: null, n: 'No cycle' }, ...t.sprints.filter((y) => y.project_id === x.project_id && (y.status !== 'done' || y.id === x.sprint_id)).map((y) => ({ v: y.id, n: y.name, s: y.status === 'done' ? 'Finished' : leftWord(y), i: <Icon n="cycles" /> }))], x.sprint_id);
  } else if (k === 'module_id') {
    const m = t.modules.find((y) => y.id === x.module_id); text = m?.name || (look === 'line' ? 'Add to a module' : 'Module'); empty = !m;
    one([{ v: null, n: 'No module' }, ...t.modules.filter((y) => y.project_id === x.project_id).map((y) => ({ v: y.id, n: y.name, i: <Icon n="modules" /> }))], x.module_id);
  } else if (k === 'points') { text = x.points === null ? (look === 'line' ? 'Add points' : 'Points') : String(x.points); empty = x.points === null; one([{ v: null, n: 'Not set' }, ...[...new Set([1, 2, 3, 5, 8, 13, 21, ...(x.points ? [x.points] : [])])].sort((a, b) => a - b).map((n) => ({ v: n, n: String(n) }))], x.points); wide = 160; }
  else if (k === 'estimate') { text = x.estimate ? hours(x.estimate) : look === 'line' ? 'Add estimate' : 'Estimate'; empty = !x.estimate; panel = (close) => <Hours v={x.estimate} done={(m) => { set({ estimate: m }); close(); }} />; }
  else {
    const up = t.tasks.find((y) => y.id === x.parent_id); text = up ? (look === 'line' ? up.title : codeOf(t, up)) : look === 'line' ? 'Add parent' : 'Parent'; empty = !up; wide = 320;
    const l = items(t).filter((y) => y.project_id === x.project_id && y.id !== x.id && (x.kind === 'subtask' ? !['epic', 'subtask'].includes(y.kind) : y.kind === 'epic'));
    one([...(x.kind === 'subtask' ? [] : [{ v: null, n: 'No parent' }]), ...l.map((y) => ({ v: y.id, n: y.title, s: codeOf(t, y), i: <KindMark k={y.kind} /> }))], x.parent_id);
  }
  if (chip && empty && k !== 'assignee_id' && k !== 'due') return null;
  const bare = chip && (k === 'assignee_id' || (k === 'due' && empty));
  const face = <>{icon}{!bare && <span dir="auto">{text}</span>}</>, cls = `w-chip w-chip--${look}${empty ? ' is-empty' : ''}${late ? ' is-late' : ''}${bare ? ' is-bare' : ''}`, title = `${name}: ${empty ? 'none' : text}`;
  return off || (k === 'parent_id' && x.kind === 'epic') ? <span className={`${cls} is-off`} title={title}>{face}</span> : <Pop cls={cls} title={title} wide={wide} face={face} panel={panel} />;
}
function Hours({ v, done }: { v: number | null; done: (m: number | null) => void }) {
  const [s, setS] = useState(v ? hours(v) : '');
  return <form className="w-hours" onSubmit={(e) => { e.preventDefault(); const m = parseTime(s); if (m || !s.trim()) done(m || null); }}><input autoFocus value={s} onChange={(e) => setS(e.target.value)} placeholder="Like 1h 30m" aria-label="Estimate" /><button className="btn btn--go" disabled={!!s.trim() && !parseTime(s)}>Set</button></form>;
}

/** Who may change which property. The database checks the same again. */
export function useSet() {
  const w = useWork();
  return { save: (x: Task, d: Partial<Task>, done = 'Saved') => w.run('task-save', { id: x.id, ...d }, done), locked: (x: Task, k: Prop) => (k === 'sprint_id' ? !w.can('sprints.manage') || !mayEdit(w, x) || x.kind === 'epic' || x.kind === 'subtask' : k === 'assignee_id' ? !mayGive(w, x) : !mayEdit(w, x)) };
}
export function Chip({ k, x }: { k: Prop; x: Task }) { const { save, locked } = useSet(); return <Field k={k} x={x} off={locked(x, k)} set={(d) => save(x, d)} />; }

/** A short line for lists on Home and in side panels. */
export function Mini({ x, at }: { x: Task; at?: boolean }) {
  const w = useWork(), p = w.t.projects.find((y) => y.id === x.project_id);
  return <li className={`w-row w-row--mini${groupOf(x.status) === 'done' ? ' is-done' : ''}`}><Chip2 x={x} /><button type="button" className="w-row__name" onClick={() => w.open({ kind: 'task', id: x.id })}><small>{codeOf(w.t, x)}</small><b dir="auto">{x.title}</b></button><span className="w-row__chips"><Chip k="priority" x={x} /><Chip k="due" x={x} />{at && p && <span className="w-chip w-chip--chip is-off"><Dot p={p} /><span>{p.name}</span></span>}<Chip k="assignee_id" x={x} /></span></li>;
}
/** The state as a bare mark. */
export function Chip2({ x }: { x: Task }) {
  const { t } = useWork(), { save, locked } = useSet(), p = t.projects.find((y) => y.id === x.project_id), title = `State: ${flowName(t, x)}`;
  return locked(x, 'status') ? <span className="w-mark" title={title}><StateMark id={x.status} /></span> : <Pop cls="w-mark" title={title} face={<StateMark id={x.status} />} panel={(close) => <Options opts={(p?.flow || []).map((f) => ({ v: f.id, n: f.name, i: <StateMark id={f.id} /> }))} on={(v) => v === x.status} pick={(v) => { if (v !== x.status) save(x, { status: String(v) }); close(); }} />} />;
}
