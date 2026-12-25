'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Profile, Reports, Roles } from './team/company';
import { Docs, People, Standups, Time, TimeOff } from './team/daily';
import { Avatar, Ctx, Drawer, codeOf, nameOf, type Ask, type Result, type Sheet, type Task, type TeamData, type Work } from './team/kit';
import Sheets from './team/sheets';
import { Board, MyWork, Projects, Sprints } from './team/work';
import { calendarUrl } from '@/components/Booking';
import { Face, FROM, Icon, Pill, Reach, STATUS, Skeleton, ago, cap, fmt, needOf, time, until, type Data, type Pick } from './parts';
import { Chats, Leads, Meetings, Overview, SettingsView, isUpcoming } from './views';

/** The menu. A page with a permission is only shown to people who have it; the database checks it again. */
const NAV: [string, [string, string, string?][]][] = [
  ['Work', [['mywork', 'My work'], ['projects', 'Projects'], ['board', 'Board'], ['sprints', 'Sprints']]],
  ['Team', [['standups', 'Stand-ups'], ['time', 'Time'], ['timeoff', 'Time off'], ['people', 'People'], ['docs', 'Docs']]],
  ['Website', [['overview', 'Overview', 'website'], ['leads', 'Leads', 'website'], ['meetings', 'Meetings', 'website'], ['chats', 'Chats', 'website']]],
  ['Company', [['reports', 'Reports', 'people.see'], ['roles', 'Roles', 'roles.manage'], ['activity', 'Activity', 'activity'], ['settings', 'Settings']]],
];
const NAMES = Object.fromEntries(NAV.flatMap(([, l]) => l.map(([k, n]) => [k, n])));
const SITE = ['overview', 'leads', 'meetings', 'chats'], BONES: Record<string, string> = { board: 'leads', leads: 'leads', docs: 'chats', chats: 'chats', overview: 'overview', meetings: 'meetings', settings: 'settings' };

export default function Dashboard() {
  const [d, setD] = useState<Data | null>(null);
  const [t, setT] = useState<TeamData | null>(null);
  const [tab, setTab] = useState('mywork');
  const [pick, setPick] = useState<Pick>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [project, setProject0] = useState(0);
  const [chat, setChat] = useState('');
  const [find, setFind] = useState(false);
  const [bell, setBell] = useState(false);
  const [menu, setMenu] = useState(false);
  const [ask, setAsk] = useState<Ask>(null);
  const [dark, setDark] = useState(false);
  const [note, setNote] = useState('');
  const [down, setDown] = useState(false);
  const [busy, setBusy] = useState(false);
  const turn = useRef(0); // an answer that started before a newer change must not put old data back

  const loadTeam = useCallback(async () => {
    const n = ++turn.current, r = await fetch('/api/team', { cache: 'no-store' }).catch(() => null);
    if (r?.status === 401) { location.href = '/login'; return; }
    if (r?.ok) { const x = await r.json(); if (n === turn.current) setT(x); setDown(false); } else setDown(true);
  }, []);
  const load = useCallback(async () => {
    const r = await fetch('/api/dashboard', { cache: 'no-store' }).catch(() => null);
    if (r?.status === 401) { location.href = '/login'; return; }
    if (r?.ok) setD(await r.json()); else setDown(true);
  }, []);
  useEffect(() => {
    const h = location.hash.slice(1);
    if (NAMES[h]) setTab(h);
    let saved = ''; try { saved = localStorage.getItem('dt-theme') || ''; setProject0(Number(localStorage.getItem('dt-project')) || 0); } catch {}
    setDark(saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
    const all = () => { loadTeam(); load(); }; all();
    const timer = setInterval(() => { if (!document.hidden) all(); }, 40000);
    const back = () => { if (!document.hidden) all(); };
    document.addEventListener('visibilitychange', back);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', back); };
  }, [load, loadTeam]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setFind(true); }
      if (e.key !== 'Escape') return;
      (document.activeElement as HTMLElement | null)?.blur(); // saves a field that is being edited
      if (ask) setAsk(null); else if (find) setFind(false); else if (bell) setBell(false); else if (menu) setMenu(false); else { setSheet(null); setPick(null); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [ask, find, bell, menu]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 3500); return () => clearTimeout(t); }, [note]);

  const go = (t: string) => { setTab(t); setPick(null); setSheet(null); setMenu(false); setBell(false); history.replaceState(null, '', `#${t}`); document.querySelector('.app__view')?.scrollTo(0, 0); };
  const open = (p: Pick) => { if (p?.kind === 'chat') { setChat(String(p.id)); go('chats'); } else setPick(p); };
  const theme = () => { setDark(!dark); try { localStorage.setItem('dt-theme', dark ? 'light' : 'dark'); } catch {} };
  const refresh = async () => { setBusy(true); await Promise.all([loadTeam(), load()]); setBusy(false); };

  const update = async (kind: string, data: Record<string, unknown>, done = 'Saved') => {
    const old = d; // show the change at once, put it back if saving fails
    if (d && kind === 'lead') setD({ ...d, leads: d.leads.map((l) => (l.id === data.id ? { ...l, status: String(data.status) } : l)) });
    if (d && kind === 'meeting') setD({ ...d, meetings: d.meetings.map((m) => (m.id === data.id ? { ...m, status: String(data.status) } : m)) });
    const r = await fetch('/api/dashboard', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, data }) }).catch(() => null);
    if (r?.status === 401) { location.href = '/login'; return 'login'; }
    const x = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) { if (kind === 'lead' || kind === 'meeting') setD(old); if (kind !== 'password') setNote(x.error === 'taken' ? 'Another meeting already has that time.' : x.error === 'role' ? 'Your role does not allow that.' : 'Could not save. Please try again.'); return x.error || 'fail'; }
    setNote(done); load(); return '';
  };
  const logout = async () => { await fetch('/api/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {}); location.href = '/login'; };

  const me = t?.people.find((p) => p.id === t.me.id), can = (p: string) => !!t?.me.perms.includes(p);
  const setProject = (id: number) => { setProject0(id); try { localStorage.setItem('dt-project', String(id)); } catch {} };
  const run = async (kind: string, data: Record<string, unknown> = {}, done = 'Saved'): Promise<Result> => {
    const old = t;
    if (t && kind === 'task-save' && data.id) { // show the change at once, put it back if saving fails
      turn.current++;
      const now = new Date().toISOString(), { about: _, ...rest } = data;
      setT({ ...t, tasks: t.tasks.map((x): Task => (x.id === data.id ? { ...x, ...rest, done_at: data.status === 'done' ? now : data.status ? null : x.done_at } : x)) });
    }
    const r = await fetch('/api/team', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, data }) }).catch(() => null);
    if (r?.status === 401) { location.href = '/login'; return { error: 'Please log in again.' }; }
    const x: Result = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) { const error = r?.status === 409 && x.error ? x.error : 'Could not save. Check your connection and try again.'; if (kind === 'task-save' && data.id) setT(old); setNote(error); loadTeam(); return { error }; }
    if (done) setNote(done);
    await loadTeam(); return x;
  };
  const live = t?.projects.filter((p) => p.status !== 'done') || [], chosen = live.some((p) => p.id === project) ? project : live.length === 1 ? live[0].id : 0;
  const work: Work | null = t && me ? { t, me, can, run, open: (s) => { setPick(null); setSheet(s); }, ask: setAsk, go, say: setNote, project: chosen, setProject } : null;
  const nav = NAV.map(([g, l]) => [g, l.filter(([, , p]) => !p || can(p))] as const).filter(([, l]) => l.length);
  const allowed = !t || nav.some(([, l]) => l.some(([k]) => k === tab)), view = allowed ? tab : 'mywork';
  const unread = t?.notes.filter((n) => !n.read).length || 0;
  const badge: Record<string, number> = { ...(d ? { leads: d.leads.filter((l) => l.status === 'new').length, meetings: d.meetings.filter(isUpcoming).length } : {}), ...(t ? { timeoff: t.leave.filter((l) => l.status === 'asked' && l.mine_to_decide).length } : {}) };
  const lead = pick?.kind === 'lead' ? d?.leads.find((l) => l.id === pick.id) : undefined, meet = pick?.kind === 'meeting' ? d?.meetings.find((m) => m.id === pick.id) : undefined;
  const item = ([k, n]: readonly [string, string, string?]) => <button key={k} type="button" title={n} aria-current={view === k ? 'page' : undefined} onClick={() => go(k)}><Icon n={k} /><span>{n}</span>{badge[k] > 0 && <em>{badge[k]}</em>}</button>;
  const site = SITE.includes(view);
  return (
    <Ctx.Provider value={work}>
    <div className="app" data-theme={dark ? 'dark' : 'light'}>
      <aside className="app__side">
        <a className="app__logo" href="/dashboard"><img src={dark ? '/brand/mark-volt.webp' : '/brand/mark-green.png'} alt="" width={240} height={231} /><b>DriesTech</b></a>
        <nav aria-label="Dashboard" className="app__nav">{t ? nav.filter(([, l]) => l.some(([k]) => k !== 'settings')).map(([g, l]) => <div key={g} role="group" aria-label={g}><h2>{g}</h2>{l.filter(([k]) => k !== 'settings').map(item)}</div>) : <div className="app__wait" aria-hidden="true">{[70, 58, 48, 62, 74, 40, 60].map((w, i) => <i key={i} className="sk" style={{ width: `${w}%`, height: 14, borderRadius: 6 }} />)}</div>}</nav>
        <nav aria-label="Dashboard" className="app__tabs">{(['mywork', 'board', 'projects', 'standups'] as const).map((k) => item([k, NAMES[k]]))}<button type="button" aria-expanded={menu} aria-current={!['mywork', 'board', 'projects', 'standups'].includes(view) ? 'page' : undefined} onClick={() => setMenu(!menu)}><Icon n="more" /><span>More</span></button></nav>
        <div className="app__me">
          {item(['settings', NAMES.settings])}
          <a href="/" target="_blank" title="Open website"><Icon n="site" /><span>Open website</span></a>
          <button type="button" title="Log out" onClick={logout}><Icon n="out" /><span>Log out</span></button>
        </div>
      </aside>
      <div className="app__sheet">
        <header className="app__top">
          <h1>{view === 'mywork' ? (me ? `Hello, ${me.name.split(' ')[0]}` : 'My work') : view === 'overview' ? 'Website' : NAMES[view]}</h1>
          <button type="button" className="app__find" onClick={() => setFind(true)}><Icon n="search" /><span>Search everything</span><kbd>Ctrl K</kbd></button>
          <div className="bell"><button type="button" className="btn btn--icon" aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'} aria-expanded={bell} onClick={() => setBell(!bell)}><Icon n="bell" />{unread > 0 && <em>{unread > 9 ? '9+' : unread}</em>}</button>
            {bell && t && <><div className="bell__out" onClick={() => setBell(false)} /><div className="bell__box" role="dialog" aria-label="Notifications"><header><h2>Notifications</h2>{unread > 0 && <button type="button" className="more" onClick={() => run('notes-read', {}, '')}>Mark all as read</button>}</header>
              {t.notes.length ? <ul>{t.notes.map((n) => <li key={n.id}><button type="button" className={n.read ? '' : 'is-new'} onClick={() => { setBell(false); if (n.task_id) work?.open({ kind: 'task', id: n.task_id }); else go(/time off/.test(n.text) ? 'timeoff' : /^is blocked/.test(n.text) ? 'standups' : /^posted/.test(n.text) ? 'mywork' : /^started/.test(n.text) ? 'board' : 'projects'); if (unread) run('notes-read', {}, ''); }}><Avatar id={n.by_id} /><span dir="auto"><b>{nameOf(t, n.by_id)}</b> {n.text}<small>{ago(n.at)}</small></span></button></li>)}</ul> : <p className="dim">You will see it here when someone gives you a task, comments or answers a request.</p>}</div></>}</div>
          <button type="button" className="btn btn--icon app__again" aria-label="Refresh" onClick={refresh} disabled={busy}><span className={busy ? 'spin' : ''}><Icon n="refresh" /></span></button>
          <button type="button" className="btn btn--icon" aria-label={dark ? 'Use light colours' : 'Use dark colours'} onClick={theme}><Icon n={dark ? 'sun' : 'moon'} /></button>
        </header>
        <div role="main" className="app__view">
          {down && <div className="down" role="alert">Can’t reach the database. {t && 'You are looking at the last version. '}<button type="button" onClick={refresh}>Try again</button></div>}
          {!work || busy || ((site || view === 'settings') && !d) ? <Skeleton view={BONES[view] || 'rows'} /> : (
            <div className="view" key={view}>
              {view === 'mywork' && <MyWork />}{view === 'projects' && <Projects />}{view === 'board' && <Board />}{view === 'sprints' && <Sprints />}
              {view === 'standups' && <Standups />}{view === 'time' && <Time />}{view === 'timeoff' && <TimeOff />}{view === 'people' && <People />}{view === 'docs' && <Docs />}
              {view === 'reports' && <Reports />}{view === 'roles' && <Roles />}{view === 'activity' && <Activity />}
              {d && view === 'overview' && <Overview d={d} open={open} go={go} />}
              {d && view === 'leads' && <Leads list={d.leads} update={update} open={open} />}
              {d && view === 'meetings' && <Meetings d={d} open={open} />}
              {d && view === 'chats' && <Chats list={d.chats} meetings={d.meetings} id={chat} setId={setChat} remove={(c) => setAsk({ title: 'Delete this chat?', text: 'The conversation is gone for good. Meetings and leads from it stay.', yes: 'Delete chat', run: () => update('delete-chat', { id: c.id }, 'Chat deleted') })} />}
              {d && view === 'settings' && <><Profile /><SettingsView s={d.settings} update={update} hours={can('settings')} /></>}
            </div>
          )}
        </div>
      </div>

      {(lead || meet) && <Drawer close={() => setPick(null)} title={(lead || meet)!.name}>
        {lead && <>
          <div className="drawer__who"><Face name={lead.name} /><div><h2>{lead.name}</h2><p>{lead.contact}</p></div></div>
          <div className="acts"><Reach contact={lead.contact} name={lead.name} /></div>
          <div className="steps" role="group" aria-label="Status">{STATUS.map((s) => <button type="button" key={s} aria-pressed={lead.status === s} onClick={() => lead.status !== s && update('lead', { id: lead.id, status: s }, `Moved to ${cap(s)}`)}><i className={`key st--${s}`} />{cap(s)}</button>)}</div>
          <p className="drawer__text" dir="auto">{needOf(lead)}</p>
          <dl>{([['From', FROM[lead.source]], ['Received', `${fmt(lead.created_at, { day: 'numeric', month: 'long' })}, ${time(lead.created_at)} (${ago(lead.created_at)})`], ['Company', lead.company], ...['business', 'type', 'features', 'budget', 'timeline', 'page', 'campaign'].map((k) => [cap(k), lead.details[k]])] as [string, string | null][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {lead.status === 'won' && can('projects.manage') && <button type="button" className="btn btn--go" onClick={() => work?.open({ kind: 'project', name: lead.company || lead.name, client: lead.name, about: needOf(lead) })}>Start a project from this lead</button>}
          <button type="button" className="btn btn--quiet" onClick={() => setAsk({ title: `Delete ${lead.name}?`, text: 'This lead is gone for good.', yes: 'Delete lead', run: () => { setPick(null); update('delete-lead', { id: lead.id }, 'Lead deleted'); } })}><Icon n="trash" />Delete lead</button>
        </>}
        {meet && <>
          <div className="drawer__when"><b>{time(meet.starts_at)}</b><p>{fmt(meet.starts_at, { weekday: 'long', day: 'numeric', month: 'long' })}<br />{meet.minutes} minutes{isUpcoming(meet) && `, ${until(meet.starts_at)}`}</p></div>
          <div className="drawer__who"><Face name={meet.name} /><div><h2>{meet.name}</h2><p>{meet.contact}</p></div><Pill s={meet.status} /></div>
          <div className="acts"><Reach contact={meet.contact} name={meet.name} /><a className="btn" href={calendarUrl(meet, `DriesTech: ${meet.name}`, `${meet.contact}\n${meet.topic || ''}`)} target="_blank" rel="noopener">Google Calendar</a></div>
          {meet.topic && <p className="drawer__text" dir="auto">{meet.topic}</p>}
          {meet.status === 'booked' && <div className="acts"><button type="button" className="btn" onClick={() => update('meeting', { id: meet.id, status: 'done' }, 'Marked as done')}><Icon n="check" />Mark as done</button>
            <button type="button" className="btn btn--quiet" onClick={() => setAsk({ title: `Cancel the meeting with ${meet.name}?`, text: 'The time becomes free again. They are not told automatically, so write to them.', yes: 'Cancel meeting', run: () => { setPick(null); update('meeting', { id: meet.id, status: 'cancelled' }, 'Meeting cancelled'); } })}>Cancel meeting</button></div>}
        </>}
      </Drawer>}
      {work && sheet && <Sheets s={sheet} close={() => setSheet(null)} />}
      {menu && <div className="veil veil--menu" onClick={() => setMenu(false)}><div className="moremenu" onClick={(e) => e.stopPropagation()}>{nav.map(([g, l]) => <div key={g}><h2>{g}</h2><div>{l.map(item)}</div></div>)}<button type="button" className="btn" onClick={logout}><Icon n="out" />Log out</button></div></div>}
      {find && <Finder d={d} w={work} pages={nav.flatMap(([, l]) => l.map(([k]) => k))} close={() => setFind(false)} open={open} go={go} />}
      {ask && <div className="veil veil--mid veil--ask" onClick={() => setAsk(null)}><div className="dialog" role="alertdialog" aria-modal="true" aria-label={ask.title} onClick={(e) => e.stopPropagation()}><h2>{ask.title}</h2><p>{ask.text}</p><div className="acts"><button type="button" className="btn" autoFocus onClick={() => setAsk(null)}>Keep it</button><button type="button" className="btn btn--go" onClick={() => { ask.run(); setAsk(null); }}>{ask.yes}</button></div></div></div>}
      <p className={`toast${note ? ' is-on' : ''}`} role="status">{note}</p>
    </div>
    </Ctx.Provider>
  );
}

function Finder({ d, w, pages, close, open, go }: { d: Data | null; w: Work | null; pages: string[]; close: () => void; open: (p: Pick) => void; go: (t: string) => void }) {
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const has = (s: string) => s.toLowerCase().includes(q.toLowerCase().trim());
  const hits = [
    ...pages.filter((k) => has(NAMES[k])).slice(0, q.trim() ? 5 : 99).map((k) => ({ k: `t${k}`, icon: k, name: NAMES[k], sub: 'Go to page', run: () => go(k) })),
    ...(q.trim() && w ? [
      ...w.t.tasks.filter((x) => has(`${codeOf(w.t, x)} ${x.title}`)).slice(0, 7).map((x) => ({ k: `k${x.id}`, icon: 'mywork', name: x.title, sub: codeOf(w.t, x), run: () => w.open({ kind: 'task', id: x.id }) })),
      ...w.t.projects.filter((p) => has(`${p.name} ${p.key} ${p.client || ''}`)).slice(0, 4).map((p) => ({ k: `p${p.id}`, icon: 'projects', name: p.name, sub: 'Project', run: () => { w.setProject(p.id); go('board'); } })),
      ...w.t.people.filter((p) => p.active && has(`${p.name} ${p.title || ''}`)).slice(0, 4).map((p) => ({ k: `h${p.id}`, icon: 'people', name: p.name, sub: p.title || 'Person', run: () => go('people') })),
    ] : []),
    ...(q.trim() && d ? [
      ...d.leads.filter((l) => has(`${l.name} ${l.contact} ${needOf(l)}`)).slice(0, 5).map((l) => ({ k: `l${l.id}`, icon: 'leads', name: l.name, sub: needOf(l), run: () => open({ kind: 'lead', id: l.id }) })),
      ...d.meetings.filter((m) => has(`${m.name} ${m.contact} ${m.topic}`)).slice(0, 5).map((m) => ({ k: `m${m.id}`, icon: 'meetings', name: m.name, sub: `${fmt(m.starts_at, { weekday: 'short', day: 'numeric', month: 'short' })}, ${time(m.starts_at)}`, run: () => open({ kind: 'meeting', id: m.id }) })),
      ...d.chats.filter((c) => has(c.messages.map((m) => m.text).join(' '))).slice(0, 5).map((c) => ({ k: `c${c.id}`, icon: 'chats', name: c.messages[0]?.text || 'Chat', sub: ago(c.updated_at), run: () => open({ kind: 'chat', id: c.id }) })),
    ] : []),
  ];
  const run = (i: number) => { const h = hits[i]; if (h) { close(); h.run(); } };
  return (
    <div className="veil veil--mid veil--top" onClick={close}>
      <div className="finder" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()}>
        <label><Icon n="search" /><input autoFocus placeholder="Search tasks, projects, people and leads" aria-label="Search" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAt((at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % Math.max(1, hits.length)); } if (e.key === 'Enter') run(at); }} /></label>
        <ul>{hits.map((h, i) => <li key={h.k}><button type="button" className={i === at ? 'is-on' : ''} onPointerMove={() => setAt(i)} onClick={() => run(i)}><Icon n={h.icon} /><b dir="auto">{h.name}</b><span dir="auto">{h.sub}</span></button></li>)}</ul>
        {!hits.length && <p>Nothing found for “{q}”.</p>}
      </div>
    </div>
  );
}
