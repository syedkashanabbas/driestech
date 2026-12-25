'use client';
import { useState, type ReactNode } from 'react';
import { Icon, ago, fmt, needOf, time, type Data, type Pick } from '../parts';
import { Avatar, Dot, addDays, codeOf, isFav, items, nameOf, to, today, useWork, type Fav, type Project, type TeamData, type Work } from './kit';
import { More, StateMark, type Act } from './ui';

/* ---- the header of a page: where you are, and what you can do ---- */
export const Head = ({ crumbs, children }: { crumbs: ReactNode; children?: ReactNode }) => <header className="w-head"><div className="w-crumbs">{crumbs}</div><div className="w-head__acts">{children}</div></header>;
export function Crumb({ n, icon, at, children }: { n: ReactNode; icon?: string; at?: string; children?: ReactNode }) {
  const { go } = useWork(), body = <>{children}{icon && <Icon n={icon} />}<span dir="auto">{n}</span></>;
  return at ? <><button type="button" onClick={() => go(at)}>{body}</button><Icon n="right" /></> : <h1>{body}</h1>;
}
export const ProjectCrumb = ({ p }: { p: Project }) => <Crumb n={p.name} at={to(p, 'overview')}><Dot p={p} /></Crumb>;
export function Star({ kind, id }: { kind: Fav['kind']; id: number }) {
  const { t, run } = useWork(), on = isFav(t, kind, id);
  return <button type="button" className={`w-ic w-star${on ? ' is-on' : ''}`} aria-pressed={on} title={on ? 'Remove from favourites' : 'Add to favourites'} aria-label={on ? 'Remove from favourites' : 'Add to favourites'} onClick={(e) => { e.stopPropagation(); run('fav', { kind, ref: id, on: !on }, ''); }}><Icon n="star" /></button>;
}
export const Tabs = ({ list, at, go }: { list: [string, string, number?][]; at: string; go: (k: string) => void }) => <nav className="w-tabs" aria-label="Parts of this page">{list.map(([k, n, c]) => <button type="button" key={k} aria-current={at === k ? 'page' : undefined} onClick={() => go(k)}>{n}{!!c && <em>{c}</em>}</button>)}</nav>;

/* ---- the menu ---- */
export type Badges = Record<string, number>;
const SECTION: Record<string, string> = { docs: 'pages', standups: 'team', time: 'team', timeoff: 'team', people: 'team', overview: 'site', leads: 'site', meetings: 'site', chats: 'site', settings: 'settings', roles: 'settings', activity: 'settings' };
export const sectionOf = (route: string[]) => SECTION[route[0]] || 'work';
export const PAGES: Record<string, [string, string?]> = { home: ['Home'], you: ['Your work'], inbox: ['Inbox'], drafts: ['Drafts'], stickies: ['Stickies'], projects: ['Projects'], all: ['All work items'], analytics: ['Analytics', 'people.see'], docs: ['Pages'], standups: ['Stand-ups'], time: ['Time'], timeoff: ['Time off'], people: ['People'], overview: ['Overview', 'website'], leads: ['Leads', 'website'], meetings: ['Meetings', 'website'], chats: ['Chats', 'website'], settings: ['Settings'], roles: ['Roles', 'roles.manage'], activity: ['Activity', 'activity'] };
const ICON: Record<string, string> = { you: 'mywork', drafts: 'pen', stickies: 'sticky', all: 'items', analytics: 'reports' };
export const PARTS: [string, string, string][] = [['overview', 'Overview', 'overview'], ['items', 'Work items', 'items'], ['cycles', 'Cycles', 'cycles'], ['modules', 'Modules', 'modules'], ['views', 'Views', 'views'], ['pages', 'Pages', 'docs'], ['intake', 'Intake', 'intake']];
export const favName = (t: TeamData, f: Fav): [string, string, string] | null => {
  const s = f.kind === 'sprint' ? t.sprints.find((x) => x.id === f.ref) : f.kind === 'module' ? t.modules.find((x) => x.id === f.ref) : f.kind === 'view' ? t.filters.find((x) => x.id === f.ref) : undefined;
  if (f.kind === 'project') { const p = t.projects.find((x) => x.id === f.ref); return p ? [p.name, 'projects', to(p, 'overview')] : null; }
  if (f.kind === 'doc') { const d = t.docs.find((x) => x.id === f.ref); return d ? [d.title, 'docs', d.project_id ? to(t.projects.find((p) => p.id === d.project_id), 'pages', d.id) : `docs/${d.id}`] : null; }
  const p = t.projects.find((x) => x.id === s?.project_id), part = f.kind === 'sprint' ? 'cycles' : f.kind === 'module' ? 'modules' : 'views';
  return s && p ? [s.name, part, to(p, part, s.id)] : null;
};

export function Rail({ badges }: { badges: Badges }) {
  const { route, go, can } = useWork(), at = sectionOf(route), site = can('website');
  const l: [string, string, string, string, number][] = [['work', 'Work', 'items', 'home', 0], ['pages', 'Pages', 'docs', 'docs', 0], ['team', 'Team', 'people', 'standups', badges.timeoff || 0], ...(site ? [['site', 'Website', 'site', 'overview', (badges.leads || 0) + (badges.meetings || 0)] as [string, string, string, string, number]] : []), ['settings', 'Settings', 'settings', 'settings', 0]];
  return <nav className="w-rail" aria-label="Sections">{l.map(([k, n, i, to_, b]) => <button type="button" key={k} aria-current={at === k ? 'page' : undefined} onClick={() => go(to_)}><i><Icon n={i} />{b > 0 && <em>{b > 9 ? '9+' : b}</em>}</i><span>{n}</span></button>)}</nav>;
}

const shut0 = () => { try { return JSON.parse(localStorage.getItem('dt-shut') || '[]') as string[]; } catch { return []; } };
export function Side({ badges }: { badges: Badges }) {
  const w = useWork(), { t, can, go, route, open } = w, [shut, setShut] = useState<string[]>(shut0), at = route.join('/');
  const flip = (k: string) => { const l = shut.includes(k) ? shut.filter((x) => x !== k) : [...shut, k]; setShut(l); try { localStorage.setItem('dt-shut', JSON.stringify(l)); } catch {} };
  const link = (k: string) => { const [n, p] = PAGES[k]; return (!p || can(p)) && <button type="button" key={k} aria-current={route[0] === k ? 'page' : undefined} onClick={() => go(k)}><Icon n={ICON[k] || k} /><span>{n}</span>{badges[k] > 0 && <em>{badges[k]}</em>}</button>; };
  const group = (k: string, n: string, body: ReactNode, add?: () => void) => <div className="w-nav__group" key={k}><h2><button type="button" aria-expanded={!shut.includes(k)} onClick={() => flip(k)}>{n}<Icon n="caret" /></button>{add && <button type="button" className="w-ic" aria-label={`Add to ${n}`} onClick={add}><Icon n="plus" /></button>}</h2>{!shut.includes(k) && body}</div>;
  const sec = sectionOf(route), live = t.projects.filter((p) => p.status !== 'done'), here = route[0] === 'p' ? route[1] : route[0] === 'item' ? route[1]?.split('-')[0] : '';
  const favs = t.favs.map((f) => favName(t, f)).filter(Boolean) as [string, string, string][];
  return (
    <nav className="w-nav" aria-label="Pages">
      <h2 className="w-nav__title">{{ work: 'Work', pages: 'Pages', team: 'Team', site: 'Website', settings: 'Settings' }[sec]}</h2>
      {sec === 'work' && <>
        {can('tasks.create') && <button type="button" className="w-nav__new" onClick={() => (live.length ? open({ kind: 'new-task', project_id: live.find((p) => p.key === here)?.id }) : open({ kind: 'project' }))}><Icon n="plus" />New work item<kbd>C</kbd></button>}
        <div>{['home', 'you', 'inbox', 'drafts', 'stickies'].map(link)}</div>
        {group('ws', 'Workspace', <div>{['projects', 'all', 'analytics'].map(link)}</div>)}
        {favs.length > 0 && group('favs', 'Favourites', <div>{favs.map(([n, i, a]) => <button type="button" key={a} aria-current={at === a ? 'page' : undefined} onClick={() => go(a)}><Icon n={i} /><span dir="auto">{n}</span></button>)}</div>)}
        {group('projects', 'Projects', <div>{live.map((p) => { const on = p.key === here || shut.includes(`+${p.id}`), wait = t.tasks.filter((x) => x.project_id === p.id && x.intake === 'waiting').length; return (
          <div key={p.id} className="w-nav__project"><button type="button" aria-expanded={on} onClick={() => { if (p.key === here) return go(to(p, 'items')); flip(`+${p.id}`); }}><Dot p={p} /><span dir="auto">{p.name}</span><span className={`w-row__open${on ? ' is-on' : ''}`}><Icon n="right" /></span></button>
            {on && <div className="w-nav__sub">{PARTS.map(([k, n, i]) => <button type="button" key={k} aria-current={p.key === here && (route[2] === k || (route[0] === 'item' && k === 'items')) ? 'page' : undefined} onClick={() => go(to(p, k))}><Icon n={i} /><span>{n}</span>{k === 'intake' && wait > 0 && <em>{wait}</em>}</button>)}</div>}</div>); })}
          {!live.length && <p>{can('projects.manage') ? 'No projects yet. Add the first one with the plus.' : 'You are not in a project yet.'}</p>}</div>, can('projects.manage') ? () => open({ kind: 'project' }) : undefined)}
      </>}
      {sec === 'pages' && <>{can('docs.edit') && <button type="button" className="w-nav__new" onClick={() => go('docs/new')}><Icon n="plus" />New page</button>}<div>{link('docs')}</div>
        {group('cdocs', 'Company', <Tree at={at} />)}{live.filter((p) => t.docs.some((d) => d.project_id === p.id)).map((p) => group(`d${p.id}`, p.name, <Tree p={p} at={at} />))}</>}
      {sec === 'team' && <div>{['standups', 'time', 'timeoff', 'people'].map(link)}</div>}
      {sec === 'site' && <div>{['overview', 'leads', 'meetings', 'chats'].map(link)}</div>}
      {sec === 'settings' && <><div>{['settings', 'roles', 'activity'].map(link)}</div>{can('projects.manage') && live.length > 0 && group('psets', 'Project settings', <div>{live.map((p) => <button type="button" key={p.id} onClick={() => go(to(p, 'settings'))}><Dot p={p} /><span>{p.name}</span></button>)}</div>)}</>}
    </nav>
  );
}
/** Pages inside pages. */
export function Tree({ p, at, up = null, deep = 0 }: { p?: Project; at: string; up?: number | null; deep?: number }) {
  const { t, go } = useWork(), all = t.docs.filter((d) => d.project_id === (p?.id ?? null)), l = all.filter((d) => d.parent_id === up || (up === null && !all.some((y) => y.id === d.parent_id)));
  if (!l.length || deep > 6) return deep ? null : <p>No pages yet.</p>;
  return <div className={deep ? 'w-nav__sub' : ''}>{l.map((d) => { const a = p ? to(p, 'pages', d.id) : `docs/${d.id}`; return <div key={d.id}><button type="button" aria-current={at === a ? 'page' : undefined} onClick={() => go(a)}><Icon n="docs" /><span dir="auto">{d.title}</span></button><Tree p={p} at={at} up={d.id} deep={deep + 1} /></div>; })}</div>;
}

/* ---- Ctrl K: find anything, or do something ---- */
export function Finder({ d, w, close, pick, more }: { d: Data | null; w: Work; close: () => void; pick: (p: Pick) => void; more: { n: string; i: string; run: () => void }[] }) {
  const [q, setQ] = useState(''), [at, setAt] = useState(0), { t, can, go, open } = w, s = q.toLowerCase().trim();
  const has = (x: string) => s.split(/\s+/).every((y) => x.toLowerCase().includes(y));
  type Hit = { k: string; icon: ReactNode; name: string; sub?: string; run: () => void };
  let recent: number[] = []; try { recent = JSON.parse(localStorage.getItem('dt-recent') || '[]'); } catch {}
  const item = (x: TeamData['tasks'][number]): Hit => ({ k: `k${x.id}`, icon: <StateMark id={x.status} />, name: x.title, sub: codeOf(t, x), run: () => open({ kind: 'task', id: x.id }) });
  const acts: Hit[] = ([['New work item', 'plus', () => open({ kind: 'new-task' }), can('tasks.create') && t.projects.length > 0], ['New project', 'projects', () => open({ kind: 'project' }), can('projects.manage')], ['New page', 'docs', () => go('docs/new'), can('docs.edit')], ['New sticky', 'sticky', () => w.run('sticky-save', { body: '' }, '').then(() => go('stickies')), true], ['Invite a person', 'people', () => open({ kind: 'person' }), can('team.manage')], ...more.map((m) => [m.n, m.i, m.run, true])] as [string, string, () => void, boolean][]).filter(([n, , , ok]) => ok && has(n)).map(([n, i, run]) => ({ k: `a${n}`, icon: <Icon n={i} />, name: n, run }));
  const groups: [string, Hit[]][] = ([
    ['Recent', s ? [] : recent.map((id) => t.tasks.find((x) => x.id === id)).filter(Boolean).slice(0, 5).map((x) => item(x!))],
    ['Work items', s ? items(t).filter((x) => has(`${codeOf(t, x)} ${x.title} ${(x.labels || []).join(' ')}`)).slice(0, 8).map(item) : []],
    ['Projects', s ? t.projects.filter((p) => has(`${p.name} ${p.key} ${p.client || ''}`)).slice(0, 4).map((p) => ({ k: `p${p.id}`, icon: <Dot p={p} />, name: p.name, sub: p.key, run: () => go(to(p, 'items')) })) : []],
    ['Cycles and modules', s ? [...t.sprints.map((x) => ({ x, part: 'cycles' })), ...t.modules.map((x) => ({ x, part: 'modules' }))].filter(({ x }) => has(x.name)).slice(0, 5).map(({ x, part }) => { const p = t.projects.find((y) => y.id === x.project_id); return { k: `${part}${x.id}`, icon: <Icon n={part} />, name: x.name, sub: p?.name, run: () => go(to(p, part, x.id)) }; }) : []],
    ['Pages', s ? t.docs.filter((x) => has(x.title)).slice(0, 4).map((x) => ({ k: `d${x.id}`, icon: <Icon n="docs" />, name: x.title, sub: t.projects.find((p) => p.id === x.project_id)?.name || 'Company', run: () => go(x.project_id ? to(t.projects.find((p) => p.id === x.project_id), 'pages', x.id) : `docs/${x.id}`) })) : []],
    ['People', s ? t.people.filter((p) => p.active && has(`${p.name} ${p.title || ''}`)).slice(0, 4).map((p) => ({ k: `h${p.id}`, icon: <Avatar id={p.id} />, name: p.name, sub: p.title || '', run: () => go('people') })) : []],
    ['Website', s && d ? [...d.leads.filter((l) => has(`${l.name} ${l.contact} ${needOf(l)}`)).slice(0, 4).map((l) => ({ k: `l${l.id}`, icon: <Icon n="leads" />, name: l.name, sub: needOf(l), run: () => pick({ kind: 'lead', id: l.id }) })), ...d.meetings.filter((m) => has(`${m.name} ${m.contact} ${m.topic}`)).slice(0, 4).map((m) => ({ k: `m${m.id}`, icon: <Icon n="meetings" />, name: m.name, sub: `${fmt(m.starts_at, { weekday: 'short', day: 'numeric', month: 'short' })}, ${time(m.starts_at)}`, run: () => pick({ kind: 'meeting', id: m.id }) })), ...d.chats.filter((c) => has(c.messages.map((m) => m.text).join(' '))).slice(0, 3).map((c) => ({ k: `c${c.id}`, icon: <Icon n="chats" />, name: c.messages[0]?.text || 'Chat', sub: ago(c.updated_at), run: () => pick({ kind: 'chat', id: c.id }) }))] : []],
    ['Do', acts], ['Go to', Object.entries(PAGES).filter(([, [n, p]]) => (!p || can(p)) && has(n)).map(([k, [n]]) => ({ k: `g${k}`, icon: <Icon n={ICON[k] || k} />, name: n, run: () => go(k) }))],
  ] as [string, Hit[]][]).filter(([, l]) => l.length);
  const hits = groups.flatMap(([, l]) => l), run = (i: number) => { const h = hits[i]; if (h) { close(); h.run(); } };
  let n = -1;
  return (
    <div className="veil veil--mid veil--top" onClick={close}><div className="finder" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()}>
      <label><Icon n="search" /><input autoFocus placeholder="Find work, pages and people, or type a command" aria-label="Search" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const v = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % Math.max(1, hits.length); setAt(v); document.getElementById(`hit${v}`)?.scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter') run(at); }} /></label>
      <div className="finder__list">{groups.map(([g, l]) => <section key={g}><h3>{g}</h3><ul>{l.map((h) => { const i = ++n; return <li key={h.k}><button type="button" id={`hit${i}`} className={i === at ? 'is-on' : ''} onPointerMove={() => i !== at && setAt(i)} onClick={() => run(i)}>{h.icon}<b dir="auto">{h.name}</b>{h.sub && <span dir="auto">{h.sub}</span>}</button></li>; })}</ul></section>)}</div>
      {!hits.length && <p>Nothing found for “{q}”.</p>}</div></div>
  );
}

/** Actions of a cycle, used in its row and on its own page. */
export function CycleActs({ id }: { id: number }) {
  const { t, can, open, ask, run, go } = useWork(), s = t.sprints.find((x) => x.id === id);
  if (!s || !can('sprints.manage')) return null;
  const l = t.tasks.filter((x) => x.sprint_id === id), busy = t.sprints.some((x) => x.project_id === s.project_id && x.status === 'active'), p = t.projects.find((x) => x.id === s.project_id);
  const acts: Act[] = [
    s.status === 'planned' && !busy && { n: 'Start cycle', i: 'right', run: () => ask({ title: `Start ${s.name}?`, text: `${l.length} work items. Everyone in the project is told.`, yes: 'Start cycle', run: () => run('sprint-start', { id }, `${s.name} is running`) }) },
    s.status === 'active' && { n: 'Finish cycle', i: 'check', run: () => open({ kind: 'close-sprint', id }) }, s.status !== 'done' && { n: 'Edit', i: 'settings', run: () => open({ kind: 'sprint', id, project_id: s.project_id }) },
    s.status === 'planned' && { n: 'Delete', i: 'trash', bad: true, run: () => ask({ title: `Delete ${s.name}?`, text: 'Its work items stay, without a cycle.', yes: 'Delete cycle', run: async () => { go(to(p, 'cycles')); await run('sprint-delete', { id }, 'Cycle deleted'); } }) },
  ];
  return <More acts={acts} />;
}
export const soon = (d: string | null) => !!d && d <= addDays(today(), 7);
export const who = nameOf;
