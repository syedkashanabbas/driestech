'use client';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../parts';
import { Avatar, Dot, KIND, PRIO, addDays, closed, codeOf, crew, day, daysBetween, flowName, items, mayEdit, monday, nameOf, size, today, useWork, type Project, type Task } from './kit';
import { Chip, Chip2, Field, KindMark, PROP, useSet, type Prop } from './props';
import { Cal, LabelDot, More, Options, Pop, PrioMark, StateMark, saveCsv, type Act, type Opt } from './ui';
import { Head } from './shell';

/* ---- what is shown ---- */
export type Filter = { status: string[]; priority: number[]; assignee_id: number[]; labels: string[]; sprint_id: number[]; module_id: number[]; kind: string[]; due: string[]; q: string };
export type Look = { layout: string; group: string; order: string; sub: boolean; empty: boolean; props: string[] };
export const NONE: Filter = { status: [], priority: [], assignee_id: [], labels: [], sprint_id: [], module_id: [], kind: [], due: [], q: '' };
const LAYOUTS = [['list', 'List', 'list'], ['board', 'Board', 'board'], ['calendar', 'Calendar', 'meetings'], ['table', 'Table', 'table'], ['timeline', 'Timeline', 'timeline']] as const;
const GROUPS = [['status', 'State'], ['priority', 'Priority'], ['assignee_id', 'Assignee'], ['sprint_id', 'Cycle'], ['module_id', 'Module'], ['labels', 'Label'], ['kind', 'Type'], ['project_id', 'Project'], ['none', 'Nothing']] as const;
const ORDERS = [['pos', 'By hand'], ['priority', 'Priority'], ['due', 'Due date'], ['created_at', 'Newest'], ['updated_at', 'Last changed'], ['title', 'Name']] as const;
const SHOW: [string, string][] = [['id', 'Number'], ['kind', 'Type'], ['status', 'State'], ['priority', 'Priority'], ['starts', 'Start date'], ['due', 'Due date'], ['assignee_id', 'Assignee'], ['labels', 'Labels'], ['module_id', 'Module'], ['sprint_id', 'Cycle'], ['points', 'Points'], ['estimate', 'Estimate'], ['parent_id', 'Parent'], ['counts', 'Counts']];
const LOOK: Look = { layout: 'list', group: 'status', order: 'pos', sub: true, empty: true, props: ['id', 'priority', 'due', 'assignee_id', 'labels', 'module_id', 'sprint_id', 'points', 'counts'] };
const DUE: [string, string][] = [['late', 'Late'], ['today', 'Today'], ['week', 'Next 7 days'], ['none', 'No due date']];
const isDue = (x: Task, k: string) => (k === 'none' ? !x.due : !!x.due && (k === 'late' ? x.due < today() && !closed(x) : k === 'today' ? x.due === today() : x.due >= today() && x.due <= addDays(today(), 7)));

export type Group = { id: string; name: string; mark?: ReactNode; l: Task[]; set: Partial<Task> | null; max?: number | null };
type Scope = { id: string; crumbs: ReactNode; of: (x: Task) => boolean; project?: Project; add?: Partial<Task>; start?: { f?: Partial<Filter>; d?: Partial<Look> }; hide?: string[]; side?: ReactNode; acts?: ReactNode; more?: Act[]; none?: ReactNode; above?: ReactNode };

/** Every list of work items: a project, a cycle, a module, a saved view, or one person's work. */
export function Items({ id, crumbs, of, project, add = {}, start, hide = [], side, acts, more = [], none, above }: Scope) {
  const w = useWork(), { t, can, open, ask, run } = w, key = `dt-look-${id}`;
  const [f, setF] = useState<Filter>({ ...NONE, ...start?.f }), [d, setD0] = useState<Look>({ ...LOOK, ...start?.d }), [bar, setBar] = useState(false), [sel, setSel] = useState<number[]>([]), [naming, setNaming] = useState(false);
  useEffect(() => { let old = {}; try { old = JSON.parse(localStorage.getItem(key) || '{}'); } catch {} setD0({ ...LOOK, ...start?.d, ...old }); setF({ ...NONE, ...start?.f }); setSel([]); }, [key]); // eslint-disable-line
  const setD = (n: Partial<Look>) => { const v = { ...d, ...n }; setD0(v); try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
  const pool = items(t).filter(of), count = (Object.keys(f) as (keyof Filter)[]).reduce((a, k) => a + (k === 'q' ? (f.q ? 1 : 0) : f[k].length), 0);
  const fits = (x: Task) => (!f.status.length || f.status.includes(x.status)) && (!f.priority.length || f.priority.includes(x.priority)) && (!f.assignee_id.length || f.assignee_id.includes(x.assignee_id || 0)) && (!f.labels.length || f.labels.some((l) => x.labels?.includes(l)))
    && (!f.sprint_id.length || f.sprint_id.includes(x.sprint_id || 0)) && (!f.module_id.length || f.module_id.includes(x.module_id || 0)) && (!f.kind.length || f.kind.includes(x.kind)) && (!f.due.length || f.due.some((k) => isDue(x, k))) && (!f.q || `${codeOf(t, x)} ${x.title}`.toLowerCase().includes(f.q.toLowerCase().trim())) && (d.sub || !x.parent_id || x.kind !== 'subtask');
  const sort = (a: Task, b: Task) => (d.order === 'priority' ? b.priority - a.priority : d.order === 'due' ? (a.due || '9999').localeCompare(b.due || '9999') : d.order === 'created_at' ? b.created_at.localeCompare(a.created_at) : d.order === 'updated_at' ? b.updated_at.localeCompare(a.updated_at) : d.order === 'title' ? a.title.localeCompare(b.title) : 0) || a.pos - b.pos || a.id - b.id;
  const l = pool.filter(fits).sort(sort), people = project ? crew(t, project) : t.people.filter((p) => p.active);
  const flows = useMemo(() => { const m = new Map<string, { id: string; name: string; max?: number | null }>(); (project ? [project] : t.projects.filter((p) => pool.some((x) => x.project_id === p.id))).forEach((p) => p.flow.forEach((s) => { if (!m.has(s.id)) m.set(s.id, s); })); const at = (s: string) => ['backlog', 'todo'].indexOf(s) + 1 || (s === 'done' ? 90 : s === 'cancelled' ? 91 : 50); return [...m.values()].sort((a, b) => at(a.id) - at(b.id)); }, [project, t.projects, t.tasks]); // eslint-disable-line
  const sprints = t.sprints.filter((s) => pool.some((x) => x.sprint_id === s.id) || (project && s.project_id === project.id && s.status !== 'done')), modules = t.modules.filter((m) => (project ? m.project_id === project.id : pool.some((x) => x.module_id === m.id))), labels = [...new Set(pool.flatMap((x) => x.labels || []))].sort();
  const by = d.layout === 'board' && d.group === 'none' ? 'status' : d.group;
  const groups: Group[] = (by === 'status' ? flows.map((s) => ({ id: s.id, name: s.name, mark: <StateMark id={s.id} />, l: l.filter((x) => x.status === s.id), set: { status: s.id }, max: s.max }))
    : by === 'priority' ? [3, 2, 1, 0].map((n) => ({ id: String(n), name: PRIO[n], mark: <PrioMark n={n} />, l: l.filter((x) => x.priority === n), set: { priority: n } }))
    : by === 'assignee_id' ? [...people.map((p) => ({ id: String(p.id), name: p.name, mark: <Avatar id={p.id} />, l: l.filter((x) => x.assignee_id === p.id), set: { assignee_id: p.id } })), { id: '0', name: 'Nobody', mark: <Avatar id={null} />, l: l.filter((x) => !people.some((p) => p.id === x.assignee_id)), set: { assignee_id: null } }]
    : by === 'sprint_id' ? [...sprints.map((s) => ({ id: String(s.id), name: s.name, mark: <Icon n="cycles" />, l: l.filter((x) => x.sprint_id === s.id), set: s.status === 'done' ? null : { sprint_id: s.id } })), { id: '0', name: 'No cycle', l: l.filter((x) => !x.sprint_id), set: { sprint_id: null } }]
    : by === 'module_id' ? [...modules.map((m) => ({ id: String(m.id), name: m.name, mark: <Icon n="modules" />, l: l.filter((x) => x.module_id === m.id), set: { module_id: m.id } })), { id: '0', name: 'No module', l: l.filter((x) => !x.module_id), set: { module_id: null } }]
    : by === 'labels' ? [...labels.map((s) => ({ id: s, name: s, mark: <LabelDot s={s} />, l: l.filter((x) => x.labels?.includes(s)), set: null })), { id: '', name: 'No label', l: l.filter((x) => !x.labels?.length), set: null }]
    : by === 'kind' ? Object.entries(KIND).map(([k, n]) => ({ id: k, name: n, mark: <KindMark k={k} />, l: l.filter((x) => x.kind === k), set: k === 'epic' || k === 'subtask' ? null : { kind: k } }))
    : by === 'project_id' ? t.projects.map((p) => ({ id: String(p.id), name: p.name, mark: <Dot p={p} />, l: l.filter((x) => x.project_id === p.id), set: null }))
    : [{ id: 'all', name: 'All work items', l, set: null }]).filter((g) => g.l.length || (d.empty && by !== 'project_id' && by !== 'kind'));

  const FIELDS: [keyof Omit<Filter, 'q'>, string, Opt[]][] = ([['status', 'State', flows.map((s) => ({ v: s.id, n: s.name, i: <StateMark id={s.id} /> }))], ['priority', 'Priority', [3, 2, 1, 0].map((n) => ({ v: n, n: PRIO[n], i: <PrioMark n={n} /> }))], ['assignee_id', 'Assignee', [...people.map((p) => ({ v: p.id, n: p.name, i: <Avatar id={p.id} /> })), { v: 0, n: 'Nobody', i: <Avatar id={null} /> }]], ['labels', 'Label', labels.map((s) => ({ v: s, n: s, i: <LabelDot s={s} /> }))],
    ['sprint_id', 'Cycle', [...sprints.map((s) => ({ v: s.id, n: s.name })), { v: 0, n: 'No cycle' }]], ['module_id', 'Module', [...modules.map((m) => ({ v: m.id, n: m.name })), { v: 0, n: 'No module' }]], ['kind', 'Type', Object.entries(KIND).map(([v, n]) => ({ v, n, i: <KindMark k={v} /> }))], ['due', 'Due', DUE.map(([v, n]) => ({ v, n }))]] as [keyof Omit<Filter, 'q'>, string, Opt[]][]).filter(([k, , o]) => o.length && !hide.includes(k));
  const flip = (k: keyof Omit<Filter, 'q'>, v: string | number | null) => setF({ ...f, [k]: (f[k] as unknown[]).includes(v) ? (f[k] as unknown[]).filter((y) => y !== v) : [...f[k], v] });
  const fresh = (set: Partial<Task> = {}) => open({ kind: 'new-task', project_id: project?.id, set: { ...add, ...set } });
  const place = (x: Task, g: Group, before: number) => { // where a dragged item lands
    const others = g.l.filter((y) => y.id !== x.id), i = before ? others.findIndex((y) => y.id === before) : others.length, lo = others[i - 1]?.pos, hi = others[i]?.pos;
    const pos = lo === undefined ? (hi === undefined ? x.pos : hi - 1) : hi === undefined ? lo + 1 : (lo + hi) / 2, moved = !g.l.some((y) => y.id === x.id);
    if (before === x.id || (moved && !g.set)) return;
    const n = { ...(moved ? g.set : {}), ...(d.order === 'pos' ? { pos } : {}) };
    if (Object.keys(n).length && (moved || pos !== x.pos)) run('task-save', { id: x.id, ...n }, moved ? `Moved to ${g.name}` : '');
  };
  const csv = () => saveCsv(`work-items-${today()}.csv`, [['Number', 'Title', 'Type', 'State', 'Priority', 'Assignee', 'Start', 'Due', 'Cycle', 'Module', 'Labels', 'Points', 'Minutes logged'], ...l.map((x) => [codeOf(t, x), x.title, KIND[x.kind], flowName(t, x), PRIO[x.priority], x.assignee_id ? nameOf(t, x.assignee_id) : '', x.starts, x.due, t.sprints.find((s) => s.id === x.sprint_id)?.name, t.modules.find((m) => m.id === x.module_id)?.name, (x.labels || []).join(', '), x.points, x.minutes])]);
  const props = d.props.filter((k) => !hide.includes(k)), view: View = { groups, l, d, props, fresh: can('tasks.create') && (project || t.projects.length) ? fresh : undefined, place, sel, setSel, by, project, add };
  return (
    <>
      <Head crumbs={<>{crumbs}<em className="w-count">{l.length}</em></>}>
        <div className="w-seg" role="group" aria-label="Layout">{LAYOUTS.map(([k, n, i]) => <button type="button" key={k} title={n} aria-label={n} aria-pressed={d.layout === k} onClick={() => setD({ layout: k })}><Icon n={i} /></button>)}</div>
        <button type="button" className={`w-ic w-ic--line${count || bar ? ' is-on' : ''}`} title="Filters" aria-label="Filters" aria-pressed={bar} onClick={() => setBar(!bar)}><Icon n="filter" />{count > 0 && <em>{count}</em>}</button>
        <Pop end wide={300} cls="w-btn w-btn--look" title="Display" face={<><Icon n="settings" /><span>Display</span></>} panel={() => <div className="w-look">
          <h3>Show</h3><div className="w-pills">{SHOW.filter(([k]) => !hide.includes(k)).map(([k, n]) => <button type="button" key={k} aria-pressed={d.props.includes(k)} onClick={() => setD({ props: d.props.includes(k) ? d.props.filter((y) => y !== k) : [...d.props, k] })}>{n}</button>)}</div>
          {!['calendar', 'table', 'timeline'].includes(d.layout) && <><h3>Group by</h3><div className="w-pills">{GROUPS.filter(([k]) => !hide.includes(k) && (k !== 'project_id' || !project) && (k !== 'none' || d.layout !== 'board')).map(([k, n]) => <button type="button" key={k} aria-pressed={by === k} onClick={() => setD({ group: k })}>{n}</button>)}</div></>}
          <h3>Order by</h3><div className="w-pills">{ORDERS.map(([k, n]) => <button type="button" key={k} aria-pressed={d.order === k} onClick={() => setD({ order: k })}>{n}</button>)}</div>
          <label><input type="checkbox" checked={d.sub} onChange={() => setD({ sub: !d.sub })} />Show sub-items</label><label><input type="checkbox" checked={d.empty} onChange={() => setD({ empty: !d.empty })} />Show empty groups</label></div>} />
        {acts}
        {view.fresh && <button type="button" className="w-btn w-btn--go" onClick={() => fresh()}><Icon n="plus" /><span>Add work item</span></button>}
        <More acts={[...more, { n: 'Export to Excel (CSV)', i: 'down', run: csv }]} />
      </Head>{above}
      {(bar || count > 0) && <div className="w-filters">
        <label className="w-find"><Icon n="search" /><input value={f.q} placeholder="Find in this list" aria-label="Find in this list" onChange={(e) => setF({ ...f, q: e.target.value })} /></label>
        {FIELDS.map(([k, n, o]) => { const v = f[k] as (string | number)[]; return <span key={k} className={`w-filter${v.length ? ' is-on' : ''}`}><Pop cls="" title={`Filter by ${n.toLowerCase()}`} face={<><span>{n}</span>{v.length > 0 && <b>{o.filter((y) => v.includes(y.v as string)).slice(0, 2).map((y) => y.n).join(', ')}{v.length > 2 && ` +${v.length - 2}`}</b>}</>} panel={() => <Options opts={o} on={(y) => v.includes(y as string)} pick={(y) => flip(k, y)} />} />{v.length > 0 && <button type="button" aria-label={`Clear ${n.toLowerCase()}`} onClick={() => setF({ ...f, [k]: [] })}><Icon n="close" /></button>}</span>; })}
        {count > 0 && <button type="button" className="w-link" onClick={() => setF(NONE)}>Clear all</button>}
        {count > 0 && project && (naming ? <form className="w-saveas" onSubmit={async (e) => { e.preventDefault(); const v = new FormData(e.currentTarget); const r = await run('filter-save', { project_id: project.id, name: v.get('name'), shared: v.get('shared') === 'on', q: { f, d } }, 'View saved'); if (!r.error) { setNaming(false); w.go(`p/${project.key}/views/${r.id}`); } }}><input name="name" required maxLength={60} autoFocus placeholder="Name of the view" aria-label="Name of the view" /><label><input type="checkbox" name="shared" defaultChecked />For everyone</label><button className="w-btn w-btn--go">Save</button><button type="button" className="w-btn" onClick={() => setNaming(false)}>Cancel</button></form> : <button type="button" className="w-btn" onClick={() => setNaming(true)}>Save as view</button>)}
      </div>}
      <div className={`w-body${side ? ' has-side' : ''}`}>
        <div className={`w-main w-main--${d.layout}`}>
          {!pool.length && none && !['calendar', 'timeline'].includes(d.layout) ? <div className="w-none">{none}</div> : !l.length && count > 0 ? <div className="w-none"><b>Nothing matches these filters</b><button type="button" className="w-btn" onClick={() => setF(NONE)}>Clear filters</button></div>
            : d.layout === 'board' ? <Board {...view} /> : d.layout === 'calendar' ? <Calendar {...view} /> : d.layout === 'table' ? <Table {...view} /> : d.layout === 'timeline' ? <Timeline {...view} /> : <List {...view} />}
        </div>{side && <aside className="w-side">{side}</aside>}
      </div>
      {sel.length > 0 && <Bulk sel={sel} clear={() => setSel([])} project={project} ask={ask} />}
    </>
  );
}
type View = { groups: Group[]; l: Task[]; d: Look; props: string[]; fresh?: (s?: Partial<Task>) => void; place: (x: Task, g: Group, before: number) => void; sel: number[]; setSel: (n: number[]) => void; by: string; project?: Project; add: Partial<Task> };

function Counts({ x }: { x: Task }) {
  const { t } = useWork(), kids = t.tasks.filter((y) => y.parent_id === x.id), links = t.links.filter((y) => y.from_id === x.id || y.to_id === x.id).length, stuck = t.links.some((y) => y.kind === 'blocks' && y.to_id === x.id && !closed(t.tasks.find((z) => z.id === y.from_id) || ({ status: 'done' } as Task))) && !closed(x);
  return <>{stuck && <span className="w-chip w-chip--chip is-off is-stuck" title="Blocked by another item"><Icon n="close" /><span>Blocked</span></span>}{([['parent', kids.length && `${kids.filter(closed).length}/${kids.length}`, 'Sub-items'], ['clip', x.files, 'Files'], ['link', links, 'Relations'], ['chats', x.comments, 'Comments']] as const).filter(([, n]) => n).map(([i, n, s]) => <span key={i} className="w-chip w-chip--chip is-off" title={s}><Icon n={i} /><span>{n}</span></span>)}</>;
}
const ROW: Prop[] = ['status', 'priority', 'starts', 'due', 'labels', 'module_id', 'sprint_id', 'points', 'estimate', 'parent_id', 'assignee_id'];
export function Chips({ x, props }: { x: Task; props: string[] }) { return <>{ROW.filter((k) => props.includes(k)).map((k) => <Chip key={k} k={k} x={x} />)}{props.includes('counts') && <Counts x={x} />}</>; }

export function useActs() {
  const w = useWork(), { t, me, can, ask, run, say, open } = w;
  return (x: Task, gone?: () => void): Act[] => { const p = t.projects.find((y) => y.id === x.project_id)!, code = codeOf(t, x), url = `${location.origin}/dashboard#item/${code}`, own = mayEdit(w, x); return [
    { n: 'Open full page', i: 'wide', run: () => w.go(`item/${code}`) }, { n: 'Copy link', i: 'link', run: () => { navigator.clipboard?.writeText(url).then(() => say('Link copied'), () => say(url)); } },
    can('tasks.create') && { n: 'Make a copy', i: 'items', run: () => open({ kind: 'new-task', project_id: x.project_id, set: { title: `${x.title} (copy)`, kind: x.kind, priority: x.priority, labels: x.labels, points: x.points, module_id: x.module_id, parent_id: x.parent_id, status: x.status } as Partial<Task> }) },
    can('tasks.create') && x.kind !== 'subtask' && { n: x.kind === 'epic' ? 'Add an item to this epic' : 'Add a sub-item', i: 'parent', run: () => open({ kind: 'new-task', project_id: x.project_id, set: { parent_id: x.id, kind: x.kind === 'epic' ? 'task' : 'subtask' } }) },
    own && !closed(x) && p.flow.some((f) => f.id === 'cancelled') && { n: 'Cancel it', i: 'archive', run: () => { run('task-save', { id: x.id, status: 'cancelled' }, 'Moved to Cancelled'); } },
    (can('tasks.delete') || x.creator_id === me.id) && { n: 'Delete', i: 'trash', bad: true, run: () => ask({ title: `Delete ${code}?`, text: 'Its sub-items, comments, files and logged hours go with it, for good. To keep the record, cancel it instead.', yes: 'Delete', run: async () => { gone?.(); await run('task-delete', { id: x.id }, `${code} deleted`); } }) },
  ]; };
}

/* ---- list ---- */
function Row({ x, v, g, deep = 0 }: { x: Task; v: View; g: Group; deep?: number }) {
  const w = useWork(), acts = useActs(), kids = items(w.t).filter((y) => y.parent_id === x.id), [on, setOn] = useState(false), drag = useDrag();
  const pick = (e: React.MouseEvent) => { const id = x.id; if (e.shiftKey && v.sel.length) { const l = v.groups.flatMap((y) => y.l.map((z) => z.id)), a = l.indexOf(v.sel.at(-1)!), b = l.indexOf(id); v.setSel([...new Set([...v.sel, ...l.slice(Math.min(a, b), Math.max(a, b) + 1)])]); } else v.setSel(v.sel.includes(id) ? v.sel.filter((y) => y !== id) : [...v.sel, id]); };
  return <>
    <li className={`w-row${closed(x) ? ' is-done' : ''}${v.sel.includes(x.id) ? ' is-sel' : ''}`} style={{ '--deep': deep } as React.CSSProperties} draggable={!deep && mayEdit(w, x)} {...(!deep ? drag(x, v, g) : {})} onClick={() => w.open({ kind: 'task', id: x.id })}>
      <input type="checkbox" className="w-row__tick" aria-label={`Choose ${x.title}`} checked={v.sel.includes(x.id)} onClick={(e) => { e.stopPropagation(); pick(e); }} onChange={() => {}} />
      {kids.length ? <button type="button" className={`w-row__open${on ? ' is-on' : ''}`} aria-label={on ? 'Hide sub-items' : 'Show sub-items'} aria-expanded={on} onClick={(e) => { e.stopPropagation(); setOn(!on); }}><Icon n="right" /></button> : <i className="w-row__gap" />}
      {v.by !== 'status' && !v.props.includes('status') && <Chip2 x={x} />}
      {v.props.includes('id') && <small className="w-row__code">{v.props.includes('kind') && <KindMark k={x.kind} />}{codeOf(w.t, x)}</small>}
      <button type="button" className="w-row__name" onClick={(e) => { e.stopPropagation(); w.open({ kind: 'task', id: x.id }); }}><b dir="auto">{x.title}</b></button>
      <span className="w-row__chips"><Chips x={x} props={v.props} /></span><More acts={acts(x)} />
    </li>{on && kids.map((y) => <Row key={y.id} x={y} v={v} g={g} deep={deep + 1} />)}</>;
}
function List(v: View) {
  const [shut, setShut] = useState<string[]>([]), [all, setAll] = useState<string[]>([]);
  return <div className="w-list">{v.groups.map((g) => { const off = shut.includes(g.id), l = all.includes(g.id) ? g.l : g.l.slice(0, 50); return (
    <section key={g.id} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const x = v.l.find((y) => y.id === dragged); if (x && !e.defaultPrevented) v.place(x, g, 0); }}>
      <header><button type="button" aria-expanded={!off} onClick={() => setShut(off ? shut.filter((y) => y !== g.id) : [...shut, g.id])}><span className={`w-row__open${off ? '' : ' is-on'}`}><Icon n="right" /></span>{g.mark}<b>{g.name}</b><span>{g.l.length}</span></button>{v.fresh && <button type="button" className="w-ic" aria-label={`Add to ${g.name}`} onClick={() => v.fresh!(g.set || {})}><Icon n="plus" /></button>}</header>
      {!off && <ul>{l.map((x) => <Row key={x.id} x={x} v={v} g={g} />)}</ul>}
      {!off && g.l.length > l.length && <button type="button" className="w-link" onClick={() => setAll([...all, g.id])}>Show {g.l.length - l.length} more</button>}
      {!off && v.fresh && <Quick v={v} set={g.set || {}} />}
    </section>); })}</div>;
}
/** Type a name, press Enter, type the next one. */
export function Quick({ v, set, project_id }: { v?: Pick<View, 'project' | 'add'>; set?: Partial<Task>; project_id?: number }) {
  const w = useWork(), [on, setOn] = useState(false), [s, setS] = useState(''), pid = project_id || v?.project?.id;
  if (!w.can('tasks.create')) return null;
  if (!on) return <button type="button" className="w-quick" onClick={() => (pid ? setOn(true) : w.open({ kind: 'new-task', set: { ...v?.add, ...set } }))}><Icon n="plus" />New work item</button>;
  return <form className="w-quick is-on" onSubmit={async (e) => { e.preventDefault(); const title = s.trim(); if (!title) return; setS(''); const r = await w.run('task-save', { project_id: pid, title, priority: 1, ...v?.add, ...set }, 'Work item added'); if (r.error) setS(title); }}><Icon n="plus" /><input autoFocus value={s} maxLength={200} placeholder="Name, then Enter" aria-label="Name of the new work item" onChange={(e) => setS(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setOn(false); } }} onBlur={() => !s.trim() && setOn(false)} /></form>;
}

/* ---- drag, shared by list and board ---- */
let dragged = 0;
function useDrag() {
  return (x: Task, v: View, g: Group) => ({
    onDragStart: (e: React.DragEvent) => { dragged = x.id; e.dataTransfer.setData('text', codeOf0(x)); e.dataTransfer.effectAllowed = 'move'; (e.currentTarget as HTMLElement).classList.add('is-drag'); },
    onDragEnd: (e: React.DragEvent) => { dragged = 0; (e.currentTarget as HTMLElement).classList.remove('is-drag'); document.querySelectorAll('.is-before').forEach((n) => n.classList.remove('is-before')); },
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); if (dragged !== x.id) (e.currentTarget as HTMLElement).classList.add('is-before'); }, onDragLeave: (e: React.DragEvent) => (e.currentTarget as HTMLElement).classList.remove('is-before'),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); (e.currentTarget as HTMLElement).classList.remove('is-before'); const y = v.l.find((z) => z.id === dragged); if (y) v.place(y, g, x.id); document.querySelectorAll('.w-lane.is-over').forEach((n) => n.classList.remove('is-over')); },
  });
}
const codeOf0 = (x: Task) => `${x.no}`;

/* ---- board ---- */
function Board(v: View) {
  const w = useWork(), acts = useActs(), drag = useDrag();
  return <div className="w-board">{v.groups.map((g) => { const over = !!g.max && g.l.length > g.max; return (
    <section key={g.id} className="w-lane" onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('is-over'); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) e.currentTarget.classList.remove('is-over'); }} onDrop={(e) => { e.currentTarget.classList.remove('is-over'); const x = v.l.find((y) => y.id === dragged); if (x) v.place(x, g, 0); }}>
      <header>{g.mark}<b>{g.name}</b><span className={over ? 'is-late' : ''}>{g.l.length}{g.max ? ` of ${g.max}` : ''}</span>{v.fresh && <button type="button" className="w-ic" aria-label={`Add to ${g.name}`} onClick={() => v.fresh!(g.set || {})}><Icon n="plus" /></button>}</header>
      <div className="w-lane__in">{g.l.slice(0, 60).map((x) => (
        <article key={x.id} className="w-card" draggable={mayEdit(w, x)} {...drag(x, v, g)} onClick={() => w.open({ kind: 'task', id: x.id })}>
          <div>{v.props.includes('id') && <small>{(v.props.includes('kind') || x.kind !== 'task') && <KindMark k={x.kind} />}{codeOf(w.t, x)}</small>}<More acts={acts(x)} /></div>
          <button type="button" className="w-card__name" dir="auto" onClick={(e) => { e.stopPropagation(); w.open({ kind: 'task', id: x.id }); }}>{x.title}</button>
          <div className="w-card__chips"><Chips x={x} props={v.props.filter((k) => k !== v.by || k === 'labels')} /></div>
        </article>))}
        {g.l.length > 60 && <p className="dim">{g.l.length - 60} more in the list</p>}{v.fresh && <Quick v={v} set={g.set || {}} />}</div>
    </section>); })}</div>;
}

/* ---- calendar ---- */
function Calendar(v: View) {
  const w = useWork(), [m, setM] = useState(today().slice(0, 7)), [more, setMore] = useState('');
  const from = monday(`${m}-01`), n = daysBetween(from, `${m}-28`) > 34 ? 42 : 35, days = Array.from({ length: addDays(from, 35).slice(0, 7) === m ? 42 : n }, (_, i) => addDays(from, i));
  const shift = (k: number) => { const d = new Date(`${m}-15T12:00Z`); d.setUTCMonth(d.getUTCMonth() + k); setM(d.toISOString().slice(0, 7)); }, none = v.l.filter((x) => !x.due && !closed(x)).length;
  return (
    <div className="w-month"><header><b>{day(`${m}-01`, { month: 'long', year: 'numeric' })}</b>{none > 0 && <span className="dim">{none} open without a due date</span>}<button type="button" className="w-btn" onClick={() => setM(today().slice(0, 7))}>Today</button><button type="button" className="w-ic" aria-label="Month before" onClick={() => shift(-1)}><Icon n="left" /></button><button type="button" className="w-ic" aria-label="Month after" onClick={() => shift(1)}><Icon n="right" /></button></header>
      <div className="w-month__names">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="w-month__grid">{days.map((d) => { const l = v.l.filter((x) => x.due === d), cut = more === d ? l : l.slice(0, 4); return (
        <div key={d} className={`${d.slice(0, 7) !== m ? 'is-far' : ''}${d === today() ? ' is-today' : ''}${l.length ? ' has' : ''}`} onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('is-over'); }} onDragLeave={(e) => e.currentTarget.classList.remove('is-over')} onDrop={(e) => { e.currentTarget.classList.remove('is-over'); const x = v.l.find((y) => y.id === dragged); if (x && x.due !== d) w.run('task-save', { id: x.id, due: d, ...(x.starts && x.starts > d ? { starts: d } : {}) }, `Due ${day(d)}`); }}>
          <p><b>{+d.slice(8)}</b><span>{day(d, { weekday: 'long' })}</span>{v.fresh && <button type="button" aria-label={`Add for ${day(d)}`} onClick={() => v.fresh!({ due: d })}><Icon n="plus" /></button>}</p>
          {cut.map((x) => <button type="button" key={x.id} className={`w-pill${closed(x) ? ' is-done' : ''}`} draggable={mayEdit(w, x)} onDragStart={(e) => { dragged = x.id; e.dataTransfer.setData('text', codeOf0(x)); }} onDragEnd={() => { dragged = 0; }} onClick={() => w.open({ kind: 'task', id: x.id })}><StateMark id={x.status} /><span dir="auto">{x.title}</span></button>)}
          {l.length > cut.length && <button type="button" className="w-link" onClick={() => setMore(d)}>{l.length - cut.length} more</button>}</div>); })}</div></div>
  );
}

/* ---- table ---- */
const COLS: Prop[] = ['status', 'priority', 'assignee_id', 'labels', 'starts', 'due', 'sprint_id', 'module_id', 'points', 'estimate', 'kind'];
function Table(v: View) {
  const w = useWork(), { save, locked } = useSet();
  return <div className="w-table"><table><thead><tr><th>Work item</th>{COLS.map((k) => <th key={k}><span><Icon n={PROP[k][1]} />{PROP[k][0]}</span></th>)}</tr></thead>
    <tbody>{v.l.slice(0, 300).map((x) => <tr key={x.id}><th><button type="button" onClick={() => w.open({ kind: 'task', id: x.id })}><small>{codeOf(w.t, x)}</small><b dir="auto">{x.title}</b></button></th>{COLS.map((k) => <td key={k}><Field k={k} x={x} look="line" off={locked(x, k)} set={(d) => save(x, d)} /></td>)}</tr>)}</tbody></table>{v.fresh && <Quick v={v} />}</div>;
}

/* ---- timeline ---- */
function Timeline(v: View) {
  const w = useWork(), box = useRef<HTMLDivElement>(null), [zoom, setZoom] = useState(28), [mv, setMv] = useState<{ id: number; a: number; b: number } | null>(null);
  const l = v.l.filter((x) => x.starts || x.due), loose = v.l.length - l.length, first = l.map((x) => x.starts || x.due!).sort()[0] || today(), last = l.map((x) => x.due || x.starts!).sort().at(-1) || today();
  const from = monday(addDays(first < today() ? first : today(), -14)), n = Math.min(400, daysBetween(from, addDays(last > today() ? last : today(), 45))), days = Array.from({ length: n }, (_, i) => addDays(from, i));
  useEffect(() => { if (box.current) box.current.scrollLeft = Math.max(0, daysBetween(from, today()) * zoom - 220); }, [zoom]); // eslint-disable-line
  const grab = (e: React.PointerEvent, x: Task, how: 'move' | 'end' | 'start') => {
    if (!mayEdit(w, x) || e.button) return; e.preventDefault(); e.stopPropagation(); const x0 = e.clientX; let a = 0, b = 0;
    const span = daysBetween(x.starts || x.due!, x.due || x.starts!);
    const go = (ev: PointerEvent) => { const k = Math.round((ev.clientX - x0) / zoom); a = how === 'end' ? 0 : how === 'start' ? Math.min(k, span) : k; b = how === 'start' ? 0 : how === 'end' ? Math.max(k, -span) : k; setMv({ id: x.id, a, b }); };
    const up = () => { removeEventListener('pointermove', go); removeEventListener('pointerup', up); setMv(null); if (a || b) w.run('task-save', { id: x.id, starts: addDays(x.starts || x.due!, a), due: addDays(x.due || x.starts!, b) }, 'Dates changed'); else if (how === 'move') w.open({ kind: 'task', id: x.id }); };
    addEventListener('pointermove', go); addEventListener('pointerup', up);
  };
  return (
    <div className="w-time"><header><div className="w-seg w-seg--text">{([[36, 'Week'], [28, 'Month'], [9, 'Quarter']] as const).map(([z, s]) => <button type="button" key={z} aria-pressed={zoom === z} onClick={() => setZoom(z)}>{s}</button>)}</div>{loose > 0 && <span className="dim">{loose} without dates are not shown</span>}</header>
      <div className="w-time__box" ref={box}><div className="w-time__in" style={{ '--day': `${zoom}px`, width: `calc(var(--names) + ${n * zoom}px)` } as React.CSSProperties}>
        <div className="w-time__head"><b>Work item</b>{days.map((d, i) => (zoom > 12 ? <span key={d} className={d === today() ? 'is-today' : i % 7 > 4 ? 'is-off' : ''}>{(d.endsWith('-01') || (i % 7 === 0 && +d.slice(8) > 4 && +d.slice(8) < 26)) && <em>{day(d, { month: 'long' })}</em>}{+d.slice(8)}</span> : <span key={d} className={d === today() ? 'is-today' : ''}>{(d.endsWith('-01') || i === 0) && <em>{day(d, { month: 'short', year: '2-digit' })}</em>}{i % 7 === 0 && <i>{+d.slice(8)}</i>}</span>))}</div>
        {l.map((x) => { const m = mv?.id === x.id ? mv : { a: 0, b: 0 }, a = daysBetween(from, x.starts || x.due!) + m.a, b = daysBetween(from, x.due || x.starts!) + m.b; return (
          <div key={x.id} className="w-time__row"><button type="button" onClick={() => w.open({ kind: 'task', id: x.id })}><StateMark id={x.status} /><small>{codeOf(w.t, x)}</small><b dir="auto">{x.title}</b></button>
            <div style={{ left: `calc(var(--names) + ${a * zoom}px)`, width: Math.max(zoom, (b - a + 1) * zoom) - 4 }} className={`w-bar w-bar--${x.status === 'done' ? 'done' : closed(x) ? 'off' : x.due && x.due < today() ? 'late' : 'on'}${mayEdit(w, x) ? '' : ' is-off'}`} title={`${x.title}: ${day(x.starts || x.due!)} to ${day(x.due || x.starts!)}`} onPointerDown={(e) => grab(e, x, 'move')}><i onPointerDown={(e) => grab(e, x, 'start')} />{(b - a + 1) * zoom > 70 ? <span dir="auto">{x.title}</span> : <span />}<i onPointerDown={(e) => grab(e, x, 'end')} /></div></div>); })}
        <i className="w-time__now" style={{ left: `calc(var(--names) + ${daysBetween(from, today()) * zoom + zoom / 2}px)` }} />
      </div></div>{!l.length && <div className="w-none"><b>No dates yet</b><p>Give work items a start or due date and they line up here.</p></div>}{v.fresh && <Quick v={v} set={{ due: today() }} />}</div>
  );
}

/* ---- many at once ---- */
function Bulk({ sel, clear, project, ask }: { sel: number[]; clear: () => void; project?: Project; ask: ReturnType<typeof useWork>['ask'] }) {
  const { t, can, run } = useWork(), l = t.tasks.filter((x) => sel.includes(x.id)), pid = project?.id || (new Set(l.map((x) => x.project_id)).size === 1 ? l[0]?.project_id : 0);
  const set = async (d: Partial<Task>) => { const r = await run('task-bulk', { ids: sel, set: d }, `${sel.length} changed`); if (!r.error) clear(); };
  const blank = { project_id: pid || 0, kind: 'task', status: '', priority: 1, assignee_id: null, starts: null, due: null, labels: [], sprint_id: null, module_id: null, points: null, parent_id: null, estimate: null };
  if (!l.length) return null;
  return <div className="w-bulk" role="region" aria-label="Chosen work items"><b>{sel.length} chosen</b>{pid ? <>{(['status', 'priority', 'assignee_id', 'due', ...(can('sprints.manage') ? ['sprint_id'] : []), 'module_id'] as Prop[]).map((k) => <Pop key={k} cls="w-btn" title={`Change ${PROP[k][0].toLowerCase()}`} face={<><Icon n={PROP[k][1]} /><span>{PROP[k][0]}</span></>} panel={(close) => <BulkPick k={k} x={blank} done={(d) => { close(); set(d); }} />} />)}</> : <span className="dim">From different projects, so they can only be deleted together.</span>}
    {can('tasks.delete') && <button type="button" className="w-btn" onClick={() => ask({ title: `Delete ${sel.length} work items?`, text: 'Their sub-items, comments, files and hours go with them, for good.', yes: `Delete ${sel.length}`, run: async () => { const r = await run('task-bulk', { ids: sel, delete: true }, `${sel.length} deleted`); if (!r.error) clear(); } })}><Icon n="trash" />Delete</button>}<button type="button" className="w-ic" aria-label="Choose nothing" onClick={clear}><Icon n="close" /></button></div>;
}
function BulkPick({ k, x, done }: { k: Prop; x: { project_id: number }; done: (d: Partial<Task>) => void }) {
  const { t } = useWork(), p = t.projects.find((y) => y.id === x.project_id);
  if (k === 'due') return <DuePick done={(d) => done({ due: d })} />;
  const opts: Opt[] = k === 'status' ? p!.flow.map((f) => ({ v: f.id, n: f.name, i: <StateMark id={f.id} /> })) : k === 'priority' ? [3, 2, 1, 0].map((n) => ({ v: n, n: PRIO[n], i: <PrioMark n={n} /> })) : k === 'assignee_id' ? [{ v: null, n: 'Nobody' }, ...crew(t, p).map((y) => ({ v: y.id, n: y.name, i: <Avatar id={y.id} /> }))] : k === 'sprint_id' ? [{ v: null, n: 'No cycle' }, ...t.sprints.filter((s) => s.project_id === p!.id && s.status !== 'done').map((s) => ({ v: s.id, n: s.name }))] : [{ v: null, n: 'No module' }, ...t.modules.filter((m) => m.project_id === p!.id).map((m) => ({ v: m.id, n: m.name }))];
  return <Options opts={opts} on={() => false} pick={(v) => done({ [k]: v } as Partial<Task>)} />;
}
const DuePick = ({ done }: { done: (d: string | null) => void }) => <Cal v={null} pick={done} />;

/** Points and counts by state group, for bars and side panels. */
export const tally = (l: Task[]) => { const g = { done: 0, started: 0, todo: 0, backlog: 0, cancelled: 0 } as Record<string, number>; l.forEach((x) => { g[['backlog', 'todo', 'done', 'cancelled'].includes(x.status) ? x.status : 'started']++; }); const live = l.filter((x) => x.status !== 'cancelled'); return { g, n: live.length, done: g.done, pts: live.reduce((a, x) => a + size(x), 0), ptsDone: l.filter((x) => x.status === 'done').reduce((a, x) => a + size(x), 0), split: (['done', 'started', 'todo', 'backlog'] as const).map((k) => [k, g[k]] as [string, number]) }; };
