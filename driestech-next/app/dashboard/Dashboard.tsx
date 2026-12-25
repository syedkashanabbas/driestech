'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Profile, Roles } from './team/company';
import { People, Standups, Time, TimeOff } from './team/daily';
import { All, Analytics, Drafts, Home, Inbox, Projects, Stickies, You } from './team/home';
import { Item, NewItem, Peek } from './team/item';
import { Avatar, Ctx, Drawer, codeOf, type Ask, type Result, type Sheet, type Task, type TeamData, type Work } from './team/kit';
import { PageView, Pages } from './team/pages';
import { ProjectPages } from './team/project';
import Sheets from './team/sheets';
import { Crumb, Finder, Head, PAGES, Rail, Side } from './team/shell';
import { Options, Pop } from './team/ui';
import { calendarUrl } from '@/components/Booking';
import { Face, FROM, Icon, Pill, Reach, STATUS, Skeleton, ago, cap, fmt, needOf, time, until, type Data, type Pick } from './parts';
import { Chats, Leads, Meetings, Overview, SettingsView, isUpcoming } from './views';

const SITE = ['overview', 'leads', 'meetings', 'chats'], BONES: Record<string, string> = { leads: 'leads', chats: 'chats', overview: 'overview', meetings: 'meetings', settings: 'settings' };
/** Old addresses from the first version keep working. */
const OLD: Record<string, string> = { mywork: 'home', board: 'all', sprints: 'projects', reports: 'analytics' };
const read = () => { const h = decodeURIComponent(location.hash.slice(1)).split('/').filter(Boolean); if (OLD[h[0]]) h[0] = OLD[h[0]]; return h[0] && (PAGES[h[0]] || h[0] === 'p' || h[0] === 'item') ? h : ['home']; };

export default function Dashboard() {
  const [d, setD] = useState<Data | null>(null);
  const [t, setT] = useState<TeamData | null>(null);
  const [route, setRoute] = useState<string[]>(['home']);
  const [pick, setPick] = useState<Pick>(null);
  const [peek, setPeek] = useState(0);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [chat, setChat] = useState('');
  const [find, setFind] = useState(false);
  const [menu, setMenu] = useState(false);
  const [slim, setSlim] = useState(false);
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
    let saved = ''; try { saved = localStorage.getItem('dt-theme') || ''; setSlim(localStorage.getItem('dt-slim') === '1'); } catch {}
    setDark(saved === 'dark');
    setRoute(read()); const move = () => { setRoute(read()); setPeek(0); setPick(null); setMenu(false); };
    const all = () => { loadTeam(); load(); }; all();
    const timer = setInterval(() => { if (!document.hidden) all(); }, 40000), back = () => { if (!document.hidden) all(); };
    addEventListener('popstate', move); addEventListener('hashchange', move); document.addEventListener('visibilitychange', back);
    return () => { clearInterval(timer); removeEventListener('popstate', move); removeEventListener('hashchange', move); document.removeEventListener('visibilitychange', back); };
  }, [load, loadTeam]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 3500); return () => clearTimeout(t); }, [note]);

  const go = (h: string) => { history.pushState(null, '', `#${h}`); setRoute(read()); setPick(null); setPeek(0); setSheet(null); setMenu(false); document.querySelector('.w-main,.app__view')?.scrollTo(0, 0); };
  const show = (p: Pick) => { if (p?.kind === 'chat') { setChat(String(p.id)); go('chats'); } else setPick(p); };
  const theme = () => { setDark(!dark); try { localStorage.setItem('dt-theme', dark ? 'light' : 'dark'); } catch {} };
  const refresh = async () => { setBusy(true); await Promise.all([loadTeam(), load()]); setBusy(false); };
  const fold = () => { setSlim(!slim); try { localStorage.setItem('dt-slim', slim ? '0' : '1'); } catch {} };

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
  const run = async (kind: string, data: Record<string, unknown> = {}, done = 'Saved'): Promise<Result> => {
    const old = t;
    if (t && kind === 'task-save' && data.id) { // show the change at once, put it back if saving fails
      turn.current++;
      const now = new Date().toISOString(), { about: _, ...rest } = data;
      setT({ ...t, tasks: t.tasks.map((x): Task => (x.id === data.id ? { ...x, ...rest, updated_at: now, done_at: data.status === 'done' ? now : data.status ? null : x.done_at } : x)) });
    }
    const r = await fetch('/api/team', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, data }) }).catch(() => null);
    if (r?.status === 401) { location.href = '/login'; return { error: 'Please log in again.' }; }
    const x: Result = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) { const error = r?.status === 409 && x.error ? x.error : 'Could not save. Check your connection and try again.'; if (kind === 'task-save' && data.id) setT(old); setNote(error); loadTeam(); return { error }; }
    if (done) setNote(done);
    await loadTeam(); return x;
  };
  const open = (s: Sheet) => { setPick(null); if (s?.kind === 'task') setPeek(s.id); else setSheet(s); };
  const work: Work | null = t && me ? { t, me, can, run, open, ask: setAsk, go, say: setNote, route } : null;
  const need = PAGES[route[0]]?.[1], view = !t || !need || can(need) ? route[0] : 'home', site = SITE.includes(view), unread = t?.notes.filter((n) => !n.read).length || 0;
  const badges: Record<string, number> = { inbox: unread, ...(d ? { leads: d.leads.filter((l) => l.status === 'new').length, meetings: d.meetings.filter(isUpcoming).length } : {}), ...(t ? { timeoff: t.leave.filter((l) => l.status === 'asked' && l.mine_to_decide).length } : {}) };
  const lead = pick?.kind === 'lead' ? d?.leads.find((l) => l.id === pick.id) : undefined, meet = pick?.kind === 'meeting' ? d?.meetings.find((m) => m.id === pick.id) : undefined;
  const item = view === 'item' && t ? t.tasks.find((x) => codeOf(t, x) === (route[1] || '').toUpperCase()) : undefined;

  const keys = useRef<(e: KeyboardEvent) => void>(() => {}), chord = useRef(0);
  keys.current = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setFind(true); return; }
    if (e.key === 'Escape') { const el = document.activeElement as HTMLElement | null; if (ask) setAsk(null); else if (find) setFind(false); else if (menu) setMenu(false); else if (sheet) document.querySelector<HTMLElement>('.drawer__close')?.click(); else if (el?.matches('input,textarea')) el.blur(); else { setPeek(0); setPick(null); } return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !work || sheet || find || ask || (e.target as HTMLElement).closest('input,textarea,[contenteditable],.w-pop')) return;
    const k = e.key.toLowerCase(), was = Date.now() - chord.current < 900, p = t!.projects.find((x) => x.key === (route[0] === 'p' ? route[1] : ''));
    if (was) { chord.current = 0; const g: Record<string, string> = { h: 'home', y: 'you', i: 'inbox', p: 'projects', d: 'docs' }; if (g[k]) { e.preventDefault(); go(g[k]); } return; }
    if (k === 'g') chord.current = Date.now(); else if (k === 'c' && can('tasks.create')) { e.preventDefault(); open({ kind: 'new-task', project_id: p?.id }); } else if (k === '/') { e.preventDefault(); setFind(true); } else if (k === '[') fold();
  };
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);

  const classic = (name: string, icon: string, el: React.ReactNode) => <><Head crumbs={<Crumb n={name} icon={icon} />}><button type="button" className="w-ic" aria-label="Refresh" title="Refresh" onClick={refresh} disabled={busy}><span className={busy ? 'spin' : ''}><Icon n="refresh" /></span></button></Head><div className="app__view"><div className="view" key={view}>{el}</div></div></>;
  const tab = (k: string, n: string, i: string) => <button type="button" key={k} aria-current={!menu && view === k ? 'page' : undefined} onClick={() => go(k)}><Icon n={i} /><span>{n}</span>{badges[k] > 0 && <em>{badges[k]}</em>}</button>;
  return (
    <Ctx.Provider value={work}>
    <div className={`app${slim ? ' is-slim' : ''}${menu ? ' is-menu' : ''}`} data-theme={dark ? 'dark' : 'light'}>
      <header className="w-top">
        <a href="/dashboard" className="w-top__logo"><img src={dark ? '/brand/mark-volt.webp' : '/brand/mark-green.png'} alt="" width={240} height={231} /><b>DriesTech</b></a>
        <button type="button" className="w-ic w-top__fold" title={slim ? 'Show the menu' : 'Hide the menu'} aria-label={slim ? 'Show the menu' : 'Hide the menu'} aria-pressed={slim} onClick={fold}><Icon n="more" /></button>
        <button type="button" className="w-search" onClick={() => setFind(true)}><Icon n="search" /><span>Search or type a command</span><kbd>Ctrl K</kbd></button>
        <div><button type="button" className="w-ic" title="Inbox" aria-label={unread ? `Inbox, ${unread} new` : 'Inbox'} onClick={() => go('inbox')}><Icon n="inbox" />{unread > 0 && <em />}</button>
          <button type="button" className="w-ic" title={dark ? 'Light colours' : 'Dark colours'} aria-label={dark ? 'Use light colours' : 'Use dark colours'} onClick={theme}><Icon n={dark ? 'sun' : 'moon'} /></button>
          {work && <Pop end wide={220} cls="w-me" title="You" face={<Avatar id={work.me.id} />} panel={(close) => <><p className="w-pop__who"><b>{work.me.name}</b><small>{t!.roles.find((r) => r.id === work.me.role_id)?.name}</small></p><Options on={() => false} opts={[{ v: 'you', n: 'Your work', i: <Icon n="mywork" /> }, { v: 'settings', n: 'Profile and password', i: <Icon n="settings" /> }, { v: 'site', n: 'Open website', i: <Icon n="site" /> }, { v: 'out', n: 'Log out', i: <Icon n="out" /> }]} pick={(v) => { close(); if (v === 'out') logout(); else if (v === 'site') window.open('/', '_blank', 'noopener'); else go(String(v)); }} /></>} />}</div>
      </header>
      {menu && <div className="w-shade" onClick={() => setMenu(false)} />}
      <div className="w-menu">{work ? <><Rail badges={badges} /><Side badges={badges} /></> : <div className="w-wait" aria-hidden="true">{[70, 58, 48, 62, 74, 40, 60].map((w, i) => <i key={i} className="sk" style={{ width: `${w}%`, height: 14, borderRadius: 4 }} />)}</div>}</div>
      <div role="main" className="w-panel">
        {down && <div className="down" role="alert">Can’t reach the database. {t && 'You are looking at the last version. '}<button type="button" onClick={refresh}>Try again</button></div>}
        {!work || ((site || view === 'settings') && !d) ? <div className="app__view"><Skeleton view={BONES[view] || 'rows'} /></div> : <>
          {view === 'home' && <Home />}{view === 'you' && <You />}{view === 'inbox' && <Inbox />}{view === 'drafts' && <Drafts />}{view === 'stickies' && <Stickies />}{view === 'projects' && <Projects />}{view === 'all' && <All />}{view === 'analytics' && <Analytics />}
          {view === 'p' && <ProjectPages />}{view === 'item' && (item ? <Item key={item.id} id={item.id} page /> : <><Head crumbs={<Crumb n={route[1] || 'Work item'} icon="items" />} /><div className="w-none"><b>This work item is not here</b><p>It was deleted, finished long ago, or belongs to a project you are not in.</p></div></>)}
          {view === 'docs' && (route[1] ? <PageView key={route.slice(1).join('/')} id={Number(route[1]) || 0} /> : <Pages />)}
          {view === 'standups' && classic('Stand-ups', 'standups', <Standups />)}{view === 'time' && classic('Time', 'time', <Time />)}{view === 'timeoff' && classic('Time off', 'timeoff', <TimeOff />)}{view === 'people' && classic('People', 'people', <People />)}{view === 'roles' && classic('Roles', 'roles', <Roles />)}{view === 'activity' && classic('Activity', 'activity', <Activity />)}
          {d && view === 'overview' && classic('Website', 'overview', <Overview d={d} open={show} go={go} />)}
          {d && view === 'leads' && classic('Leads', 'leads', <Leads list={d.leads} update={update} open={show} />)}
          {d && view === 'meetings' && classic('Meetings', 'meetings', <Meetings d={d} open={show} />)}
          {d && view === 'chats' && classic('Chats', 'chats', <Chats list={d.chats} meetings={d.meetings} id={chat} setId={setChat} remove={(c) => setAsk({ title: 'Delete this chat?', text: 'The conversation is gone for good. Meetings and leads from it stay.', yes: 'Delete chat', run: () => update('delete-chat', { id: c.id }, 'Chat deleted') })} />)}
          {d && view === 'settings' && classic('Settings', 'settings', <><Profile /><SettingsView s={d.settings} update={update} hours={can('settings')} /></>)}
          {peek > 0 && !(view === 'item' && item?.id === peek) && <Peek id={peek} close={() => setPeek(0)} />}
        </>}
      </div>
      {work && <nav className="w-dock" aria-label="Main">{tab('home', 'Home', 'home')}{tab('you', 'Your work', 'mywork')}{tab('inbox', 'Inbox', 'inbox')}{tab('projects', 'Projects', 'projects')}<button type="button" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon n="more" /><span>Menu</span></button></nav>}

      {(lead || meet) && <Drawer close={() => setPick(null)} title={(lead || meet)!.name}>
        {lead && <>
          <div className="drawer__who"><Face name={lead.name} /><div><h2>{lead.name}</h2><p>{lead.contact}</p></div></div>
          <div className="acts"><Reach contact={lead.contact} name={lead.name} /></div>
          <div className="steps" role="group" aria-label="Status">{STATUS.map((s) => <button type="button" key={s} aria-pressed={lead.status === s} onClick={() => lead.status !== s && update('lead', { id: lead.id, status: s }, `Moved to ${cap(s)}`)}><i className={`key st--${s}`} />{cap(s)}</button>)}</div>
          <p className="drawer__text" dir="auto">{needOf(lead)}</p>
          <dl>{([['From', FROM[lead.source]], ['Received', `${fmt(lead.created_at, { day: 'numeric', month: 'long' })}, ${time(lead.created_at)} (${ago(lead.created_at)})`], ['Company', lead.company], ...['business', 'type', 'features', 'budget', 'timeline', 'page', 'campaign'].map((k) => [cap(k), lead.details[k]])] as [string, string | null][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {lead.status === 'won' && can('projects.manage') && <button type="button" className="btn btn--go" onClick={() => open({ kind: 'project', name: lead.company || lead.name, client: lead.name, about: needOf(lead) })}>Start a project from this lead</button>}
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
      {work && sheet && (sheet.kind === 'new-task' ? <NewItem s={sheet} close={() => setSheet(null)} /> : <Sheets s={sheet} close={() => setSheet(null)} />)}
      {find && work && <Finder d={d} w={work} close={() => setFind(false)} pick={show} more={[{ n: dark ? 'Use light colours' : 'Use dark colours', i: dark ? 'sun' : 'moon', run: theme }, { n: 'Refresh everything', i: 'refresh', run: refresh }, { n: 'Log out', i: 'out', run: logout }]} />}
      {ask && <div className="veil veil--mid veil--ask" onClick={() => setAsk(null)}><div className="dialog" role="alertdialog" aria-modal="true" aria-label={ask.title} onClick={(e) => e.stopPropagation()}><h2>{ask.title}</h2><p>{ask.text}</p><div className="acts"><button type="button" className="btn" autoFocus onClick={() => setAsk(null)}>Keep it</button><button type="button" className="btn btn--go" onClick={() => { ask.run(); setAsk(null); }}>{ask.yes}</button></div></div></div>}
      <p className={`toast${note ? ' is-on' : ''}`} role="status">{note}</p>
    </div>
    </Ctx.Provider>
  );
}
