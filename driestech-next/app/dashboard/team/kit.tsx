'use client';
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { DAY, Face, Icon, fmt } from '../parts';

/* ---- what /api/team returns ---- */
export type Person = { id: number; name: string; title: string | null; role_id: number; team_id: number | null; manager_id: number | null; timezone: string; active: boolean; joined: boolean; seen_at: string | null; email: string | null; username: string | null; reach: boolean };
export type Role = { id: number; name: string; locked: boolean; perms: string[]; reach: boolean };
export type Team = { id: number; name: string; lead_id: number | null };
export type Project = { id: number; key: string; name: string; client: string | null; about: string | null; status: string; color: number; lead_id: number | null; due: string | null; members: number[]; flow: Flow[]; created_at: string };
export type Flow = { id: string; name: string; max?: number | null };
export type Sprint = { id: number; project_id: number; name: string; goal: string | null; starts: string; ends: string; status: string; points_planned: number | null; points_done: number | null };
export type Task = { id: number; project_id: number; no: number; title: string; kind: string; status: string; priority: number; points: number | null; assignee_id: number | null; creator_id: number | null; sprint_id: number | null; due: string | null; pos: number; checklist: { t: string; d: boolean }[]; done_at: string | null; comments: number; minutes: number; parent_id: number | null; module_id: number | null; labels: string[]; starts: string | null; estimate: number | null; intake: string | null; files: number; created_at: string; updated_at: string };
export type Module = { id: number; project_id: number; name: string; about: string | null; status: string; lead_id: number | null; starts: string | null; ends: string | null };
export type Fav = { kind: 'project' | 'sprint' | 'module' | 'view' | 'doc'; ref: number };
export type SavedView = { id: number; user_id: number; project_id: number; name: string; q: Record<string, unknown>; shared: boolean };
export type TimeLog = { id: number; task_id: number; user_id: number; day: string; minutes: number; note: string | null; project_id: number; task: string };
export type Standup = { user_id: number; day: string; did: string | null; plan: string | null; blocked: string | null; at: string };
export type Leave = { id: number; user_id: number; starts: string; ends: string; status: string; kind?: string; note?: string | null; mine_to_decide?: boolean };
export type Note = { id: number; by_id: number | null; text: string; task_id: number | null; at: string; read: boolean };
export type Doc = { id: number; title: string; project_id: number | null; updated_by: number | null; updated_at: string; parent_id: number | null };
export type TeamData = {
  me: { id: number; username: string; email: string | null; owner: boolean; perms: string[] };
  people: Person[]; roles: Role[]; teams: Team[]; projects: Project[]; sprints: Sprint[]; tasks: Task[]; time: TimeLog[]; standups: Standup[]; leave: Leave[];
  notices: { id: number; user_id: number | null; title: string; body: string | null; at: string }[]; docs: Doc[]; notes: Note[];
  modules: Module[]; links: { from_id: number; to_id: number; kind: string }[]; watching: number[]; filters: SavedView[]; favs: Fav[]; stickies: { id: number; body: string; color: number; at: string }[];
};
export type Result = { ok?: boolean; error?: string; id?: number; invite?: string };
export type Sheet =
  | { kind: 'task'; id: number } | { kind: 'new-task'; project_id?: number; sprint_id?: number | null; status?: string; mine?: boolean; intake?: boolean; set?: Partial<Task> }
  | { kind: 'project'; id?: number; name?: string; client?: string; about?: string } | { kind: 'sprint'; id?: number; project_id: number } | { kind: 'close-sprint'; id: number }
  | { kind: 'module'; id?: number; project_id: number } | { kind: 'person'; id?: number } | { kind: 'link'; name: string; url: string } | { kind: 'team'; id?: number } | { kind: 'role'; id?: number } | null;
export type Ask = { title: string; text: string; yes: string; run: () => void } | null;

export type Work = {
  t: TeamData; me: Person; can: (p: string) => boolean;
  run: (kind: string, data?: Record<string, unknown>, done?: string) => Promise<Result>;
  open: (s: Sheet) => void; ask: (a: Ask) => void; go: (tab: string) => void; say: (s: string) => void;
  route: string[];
};
export const Ctx = createContext<Work | null>(null);
export const useWork = () => useContext(Ctx)!;

/* ---- words ---- */
/** What a state means, whatever the project calls it. */
export const groupOf = (s: string) => (['backlog', 'todo', 'done', 'cancelled'].includes(s) ? s : 'started');
export const closed = (x: Task) => x.status === 'done' || x.status === 'cancelled';
export const flowName = (t: TeamData, x: { project_id: number; status: string }) => t.projects.find((p) => p.id === x.project_id)?.flow.find((f) => f.id === x.status)?.name || x.status;
export const PRIO = ['Low', 'Normal', 'High', 'Urgent'];
export const KIND: Record<string, string> = { task: 'Task', story: 'Story', bug: 'Bug', epic: 'Epic', subtask: 'Sub-item' };
/** Every permission, in plain words, grouped the way the menu is. Keep in step with app.perms() in supabase/workspace.sql. */
export const PERMS: [string, [string, string][]][] = [
  ['Projects and work items', [['projects.all', 'See all projects'], ['projects.manage', 'Create and edit projects'], ['sprints.manage', 'Plan and run cycles and modules'], ['tasks.create', 'Add work items'], ['tasks.assign', 'Give work items to others'], ['tasks.edit', 'Edit any work item in their projects'], ['tasks.delete', 'Delete work items']]],
  ['Team', [['people.see', 'See everyone’s stand-ups, hours and reports'], ['leave.approve', 'Approve time off'], ['notices.post', 'Post company news'], ['docs.edit', 'Write pages'], ['team.manage', 'Invite and manage people']]],
  ['Website', [['website', 'See leads, meetings and chats'], ['website.edit', 'Change leads and meetings']]],
  ['Company', [['roles.manage', 'Manage roles'], ['activity', 'See the activity log'], ['settings', 'Change company settings']]],
];

/* ---- days: a plain date like 2027-01-08, in the person's own time zone ---- */
export const today = () => new Date().toLocaleDateString('en-CA');
export const addDays = (d: string, n: number) => new Date(+new Date(`${d}T12:00Z`) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((+new Date(`${b}T12:00Z`) - +new Date(`${a}T12:00Z`)) / DAY);
export const monday = (d: string) => addDays(d, -((new Date(`${d}T12:00Z`).getUTCDay() || 7) - 1));
export const day = (d: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => fmt(`${d}T12:00Z`, { ...o, timeZone: 'UTC' });
export const dayWord = (d: string) => { const n = daysBetween(today(), d); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n < 0 && n > -8 ? `${-n} days late` : day(d); };
export const span = (a: string, b: string) => (a === b ? day(a) : `${day(a)} to ${day(b)}`);
/** Days left in a sprint, today included. */
export const leftWord = (s: Sprint) => { const n = daysBetween(today(), s.ends) + 1; return daysBetween(today(), s.starts) > 0 ? `Starts ${day(s.starts)}` : n < 1 ? 'Time is up' : n === 1 ? 'Last day' : `${n} days left`; };
export const hours = (m: number) => (m ? `${Math.floor(m / 60) ? `${Math.floor(m / 60)}h` : ''}${m % 60 ? ` ${m % 60}m` : ''}`.trim() : '0h');
/** "1h 30m", "90m", "1.5" and "1:30" all mean an hour and a half. */
export const parseTime = (v: string) => {
  const s = v.trim().toLowerCase().replace(',', '.');
  let m = s.match(/^(\d+):(\d{1,2})$/); if (m) return +m[1] * 60 + +m[2];
  m = s.match(/^(?:(\d+(?:\.\d+)?)\s*h)?\s*(?:(\d+)\s*m(?:in)?)?$/); if (m && (m[1] || m[2])) return Math.round(+(m[1] || 0) * 60) + +(m[2] || 0);
  return /^\d+(\.\d+)?$/.test(s) ? Math.round(+s * 60) : 0;
};
export const localTime = (tz: string) => { try { return new Date().toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
export const online = (p: Person) => !!p.seen_at && Date.now() - +new Date(p.seen_at) < 3 * 60000;
export const awayNow = (t: TeamData, id: number) => t.leave.find((l) => l.user_id === id && l.status === 'approved' && l.starts <= today() && l.ends >= today());

export const size = (t: Task) => t.points ?? 1;
export const codeOf = (t: TeamData, x: Task) => `${t.projects.find((p) => p.id === x.project_id)?.key || '?'}-${x.no}`;
export const nameOf = (t: TeamData, id: number | null) => t.people.find((p) => p.id === id)?.name || 'Someone who left';
/** People who can work in a project: its members, and everyone whose role sees all projects. */
export const crew = (t: TeamData, p?: Project) => t.people.filter((x) => { const r = t.roles.find((y) => y.id === x.role_id); return x.active && p && (p.members.includes(x.id) || r?.perms.includes('projects.all')); });
/** The address of a page inside a project, and of a work item. */
export const to = (p: Project | undefined, ...rest: (string | number)[]) => ['p', p?.key || '', ...rest].join('/');
export const items = (t: TeamData) => t.tasks.filter((x) => !x.intake);
export const isFav = (t: TeamData, kind: Fav['kind'], ref: number) => t.favs.some((f) => f.kind === kind && f.ref === ref);
export const mayEdit = (w: Work, x: Task) => w.can('tasks.edit') || x.assignee_id === w.me.id || x.creator_id === w.me.id;

/** Someone who may add tasks can also pick up a free one, or hand one over if their role allows it. */
export const mayGive = (w: Work, x: Task) => mayEdit(w, x) || (w.can('tasks.create') && (w.can('tasks.assign') || !x.assignee_id));

/* ---- pieces ---- */
export const Avatar = ({ id }: { id: number | null }) => { const { t } = useWork(); return id ? <span className="ava" title={nameOf(t, id)}><Face name={nameOf(t, id)} /></span> : <span className="ava ava--none" title="Nobody yet"><Icon n="leads" /></span>; };
export const Faces = ({ ids, max = 5 }: { ids: number[]; max?: number }) => <span className="faces">{ids.slice(0, max).map((i) => <Avatar key={i} id={i} />)}{ids.length > max && <em>+{ids.length - max}</em>}</span>;
export const Dot = ({ p }: { p: Project }) => <i className={`dot dot--${p.color}`} />;

export function NoProject() {
  const { can, open } = useWork();
  return <div className="card"><div className="empty"><b>No projects yet</b><p>{can('projects.manage') ? 'Create the first one, then add people and work to it.' : 'You will see a project here as soon as someone adds you to it.'}</p>{can('projects.manage') && <button type="button" className="btn btn--go" onClick={() => open({ kind: 'project' })}>New project</button>}</div></div>;
}

export function Drawer({ children, close, title, mid }: { children: ReactNode; close: () => void; title: string; mid?: boolean }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    if (!box.current?.contains(document.activeElement)) box.current?.focus();
    return () => back?.focus?.();
  }, []);
  // Tab stays inside the panel
  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !box.current) return;
    const f = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]')].filter((x) => x.offsetParent), a = f[0], z = f.at(-1);
    if (!a || !z) return;
    if (e.shiftKey && (document.activeElement === a || document.activeElement === box.current)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  };
  return <div className={`veil${mid ? ' veil--mid' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) { (document.activeElement as HTMLElement | null)?.blur(); close(); } }}><aside ref={box} tabIndex={-1} className={`drawer${mid ? ' drawer--mid' : ''}`} role="dialog" aria-modal="true" aria-label={title} onKeyDown={trap}><button type="button" className="btn btn--icon drawer__close" aria-label="Close" onClick={close}><Icon n="close" /></button>{children}</aside></div>;
}
