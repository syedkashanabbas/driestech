'use client';
import { useState } from 'react';
import { Face, Icon } from '../parts';
import { MODULE } from './project';
import { Choose, DateField, StateMark, type Opt } from './ui';
import { Avatar, Drawer, PERMS, addDays, crew, size, to, today, useWork, type Person, type Sheet } from './kit';

type Close = { close: () => void };
const num = (v: FormDataEntryValue | null) => (v ? Number(v) : null);
const folk = (l: Person[], none = 'Nobody yet'): Opt[] => [{ v: '', n: none, i: <Avatar id={null} /> }, ...l.map((x) => ({ v: x.id, n: x.name, i: <Avatar id={x.id} /> }))];

export default function Sheets({ s, close }: { s: Sheet } & Close) {
  const { t } = useWork();
  if (!s) return null;
  if (s.kind === 'task' || s.kind === 'new-task') return null;
  if (s.kind === 'module') return <ModuleSheet s={s} close={close} />;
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
    <Drawer mid close={close} title={title}>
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

/* ---- projects and sprints ---- */
const keyFrom = (n: string) => { const w = n.toUpperCase().replace(/[^A-Z0-9 ]/g, '').split(/\s+/).filter(Boolean); return (w.length > 1 ? w.map((x) => x[0]).join('') : (w[0] || '')).replace(/^[0-9]+/, '').slice(0, 4); };
export function Picker({ value, set, people }: { value: number[]; set: (v: number[]) => void; people: { id: number; name: string }[] }) {
  return <div className="chips">{people.map((x) => <button type="button" key={x.id} aria-pressed={value.includes(x.id)} onClick={() => set(value.includes(x.id) ? value.filter((y) => y !== x.id) : [...value, x.id])}><Face name={x.name} />{x.name}</button>)}</div>;
}
function ProjectSheet({ s, close }: { s: Extract<NonNullable<Sheet>, { kind: 'project' }> } & Close) {
  const { t, me, run, go } = useWork();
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
      close(); if (!p) go(`p/${(key || keyFrom(name)).toUpperCase()}/items`);
    }}>
      <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} autoFocus /></label>
      {!p && <label>Short code<input value={key || keyFrom(name)} onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} required pattern="[A-Z][A-Z0-9]{1,5}" title="2 to 6 letters or numbers, starting with a letter" maxLength={6} /><small>Work item numbers start with it, like {(key || keyFrom(name) || 'ABC')}-1. It cannot be changed later.</small></label>}
      <label>Client<input name="client" defaultValue={p?.client || s.client || ''} maxLength={120} placeholder="Leave empty for our own work" /></label>
      <label>About<textarea name="about" rows={3} defaultValue={p?.about || s.about || ''} maxLength={4000} /></label>
      <div className="form__row"><label>Lead<Choose name="lead_id" label="Lead" defaultValue={p ? p.lead_id || '' : me.id} opts={folk(people)} /></label><label>Due<DateField name="due" label="Due" defaultValue={p?.due || ''} /></label></div>
      <fieldset><legend>People</legend><Picker value={team} set={setTeam} people={people} /></fieldset>
      <fieldset><legend>Colour</legend><div className="swatches">{[0, 1, 2, 3, 4, 5].map((c) => <button type="button" key={c} className={`dot--${c}`} aria-pressed={color === c} aria-label={`Colour ${c + 1}`} onClick={() => setColor(c)} />)}</div></fieldset>
      {p && <label>Status<Choose name="status" label="Status" defaultValue={p.status} opts={[{ v: 'active', n: 'Active' }, { v: 'paused', n: 'Paused' }, { v: 'done', n: 'Archived, hidden from the menu' }]} /></label>}
    </FormSheet>
  );
}
function SprintSheet({ s, close }: { s: Extract<NonNullable<Sheet>, { kind: 'sprint' }> } & Close) {
  const { t, run, ask } = useWork();
  const x = t.sprints.find((y) => y.id === s.id), mine = t.sprints.filter((y) => y.project_id === s.project_id), last = mine.at(-1);
  const from = x?.starts || (last && last.ends >= today() ? addDays(last.ends, 1) : today());
  return (
    <FormSheet title={x ? `Edit ${x.name}` : 'Add a cycle'} go={x ? 'Save cycle' : 'Add cycle'} close={close}
      save={async (f) => { const r = await run('sprint-save', { ...(x ? { id: x.id } : { project_id: s.project_id }), name: f.get('name'), goal: f.get('goal'), starts: f.get('starts'), ends: f.get('ends') }, 'Cycle saved'); if (r.error) return r.error; close(); }}
      extra={x?.status === 'planned' && <button type="button" className="btn btn--quiet" onClick={() => ask({ title: `Delete ${x.name}?`, text: 'Its work items stay, without a cycle.', yes: 'Delete cycle', run: async () => { close(); await run('sprint-delete', { id: x.id }, 'Cycle deleted'); } })}><Icon n="trash" />Delete cycle</button>}>
      <label>Name<input name="name" required maxLength={80} defaultValue={x?.name || `Cycle ${mine.length + 1}`} autoFocus /></label>
      <label>Goal<textarea name="goal" rows={2} maxLength={500} defaultValue={x?.goal || ''} placeholder="One sentence: what will work at the end?" /></label>
      <div className="form__row"><label>Starts<DateField name="starts" label="Starts" defaultValue={from} /></label><label>Ends<DateField name="ends" label="Ends" defaultValue={x?.ends || addDays(from, 13)} /></label></div>
    </FormSheet>
  );
}
function CloseSprint({ id, close }: { id: number } & Close) {
  const { t, run } = useWork();
  const x = t.sprints.find((y) => y.id === id), mine = t.tasks.filter((y) => y.sprint_id === id), open = mine.filter((y) => y.status !== 'done' && y.status !== 'cancelled'), next = t.sprints.filter((y) => y.project_id === x?.project_id && y.status === 'planned');
  if (!x) return null;
  return (
    <FormSheet title={`Finish ${x.name}`} go="Finish cycle" close={close} save={async (f) => { const r = await run('sprint-close', { id, to: num(f.get('to')) }, `${x.name} is finished`); if (r.error) return r.error; close(); }}>
      <p>{mine.length - open.length} of {mine.length} work items are done, {mine.filter((y) => y.status === 'done').reduce((a, y) => a + size(y), 0)} points.</p>
      {open.length > 0 && <label>Where do the {open.length} open ones go?<Choose name="to" label="Move open work to" defaultValue={next[0]?.id || ''} opts={[{ v: '', n: 'Out of the cycle' }, ...next.map((y) => ({ v: y.id, n: y.name }))]} /></label>}
    </FormSheet>
  );
}

function ModuleSheet({ s, close }: { s: Extract<NonNullable<Sheet>, { kind: 'module' }> } & Close) {
  const { t, run, go } = useWork(), m = t.modules.find((y) => y.id === s.id), p = t.projects.find((y) => y.id === s.project_id);
  return (
    <FormSheet title={m ? `Edit ${m.name}` : 'Add a module'} go={m ? 'Save module' : 'Add module'} close={close} save={async (f) => { const r = await run('module-save', { ...(m ? { id: m.id } : { project_id: s.project_id }), name: f.get('name'), about: f.get('about'), lead_id: num(f.get('lead_id')), status: f.get('status'), starts: f.get('starts') || null, ends: f.get('ends') || null }, 'Module saved'); if (r.error) return r.error; close(); if (!m && r.id) go(to(p, 'modules', r.id)); }}>
      <label>Name<input name="name" required maxLength={80} defaultValue={m?.name || ''} autoFocus placeholder="Payments" /></label>
      <label>What is in it<textarea name="about" rows={3} maxLength={4000} defaultValue={m?.about || ''} /></label>
      <div className="form__row"><label>Lead<Choose name="lead_id" label="Lead" defaultValue={m?.lead_id || ''} opts={folk(crew(t, p))} /></label><label>State<Choose name="status" label="State" defaultValue={m?.status || 'planned'} opts={Object.entries(MODULE).map(([v, [n, g]]) => ({ v, n, i: <StateMark id={g} /> }))} /></label></div>
      <div className="form__row"><label>Starts<DateField name="starts" label="Starts" defaultValue={m?.starts || ''} /></label><label>Ends<DateField name="ends" label="Ends" defaultValue={m?.ends || ''} /></label></div>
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
      {p.active ? <button type="button" className="btn btn--quiet" onClick={() => ask({ title: `Switch off ${p.name}?`, text: 'They are logged out now and cannot come back in. Their open work becomes free for others. Their history stays.', yes: 'Switch off', run: async () => { close(); await run('person-off', { id }, `${p.name} is switched off`); } })}>Switch off</button>
        : <button type="button" className="btn" onClick={() => run('person-on', { id }, `${p.name} is active again`)}>Switch on again</button>}
    </div>}>
      <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} autoFocus={!p} /></label>
      {!p && <label>Username<input value={user || guess} onChange={(e) => setUser(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))} required minLength={3} maxLength={40} autoCapitalize="none" spellCheck={false} /><small>They sign in with it. It cannot be changed later.</small></label>}
      <label>Job title<input name="title" defaultValue={p?.title || ''} maxLength={80} placeholder="Frontend developer" /></label>
      <label>Email<input name="email" type="email" defaultValue={p?.email || ''} maxLength={160} /></label>
      <label>Role<Choose name="role_id" label="Role" disabled={self} defaultValue={p?.role_id || roles.find((r) => r.name === 'Member')?.id || roles[0]?.id} opts={roles.map((r) => ({ v: r.id, n: r.name }))} /><small>{self ? 'Someone else has to change your own role.' : 'The role decides what they can see and do.'}</small></label>
      <div className="form__row"><label>Team<Choose name="team_id" label="Team" defaultValue={p?.team_id || ''} opts={[{ v: '', n: 'No team' }, ...t.teams.map((x) => ({ v: x.id, n: x.name }))]} /></label>
        <label>Reports to<Choose name="manager_id" label="Reports to" defaultValue={p ? p.manager_id || '' : me.id} opts={folk(t.people.filter((x) => x.active && x.id !== id), 'Nobody')} /></label></div>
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
      <label>Lead<Choose name="lead_id" label="Lead" defaultValue={x?.lead_id || ''} opts={folk(t.people.filter((y) => y.active))} /></label>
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
