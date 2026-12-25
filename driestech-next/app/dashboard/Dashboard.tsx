'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { calendarUrl } from '@/components/Booking';
import { Face, FROM, Icon, Pill, Reach, STATUS, Skeleton, ago, cap, fmt, needOf, time, until, type Data, type Pick } from './parts';
import { Chats, Leads, Meetings, Overview, SettingsView, isUpcoming } from './views';

const TABS = ['overview', 'leads', 'meetings', 'chats', 'settings'];
type Ask = { title: string; text: string; yes: string; run: () => void } | null;

export default function Dashboard() {
  const [d, setD] = useState<Data | null>(null);
  const [tab, setTab] = useState('overview');
  const [pick, setPick] = useState<Pick>(null);
  const [chat, setChat] = useState('');
  const [find, setFind] = useState(false);
  const [ask, setAsk] = useState<Ask>(null);
  const [dark, setDark] = useState(false);
  const [note, setNote] = useState('');
  const [down, setDown] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch('/api/dashboard', { cache: 'no-store' }).catch(() => null);
    if (r?.status === 401) { location.href = '/login'; return; }
    if (r?.ok) { setD(await r.json()); setDown(false); } else setDown(true);
  }, []);
  useEffect(() => {
    const h = location.hash.slice(1);
    if (TABS.includes(h)) setTab(h);
    let saved = ''; try { saved = localStorage.getItem('dt-theme') || ''; } catch {}
    setDark(saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 30000);
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setFind(true); }
      if (e.key === 'Escape') { setFind(false); setAsk(null); setPick(null); }
    };
    addEventListener('keydown', key);
    return () => { clearInterval(t); removeEventListener('keydown', key); };
  }, [load]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 3500); return () => clearTimeout(t); }, [note]);

  const go = (t: string) => { setTab(t); setPick(null); history.replaceState(null, '', `#${t}`); document.querySelector('.app__view')?.scrollTo(0, 0); };
  const open = (p: Pick) => { if (p?.kind === 'chat') { setChat(String(p.id)); go('chats'); } else setPick(p); };
  const theme = () => { setDark(!dark); try { localStorage.setItem('dt-theme', dark ? 'light' : 'dark'); } catch {} };
  const refresh = async () => { setBusy(true); await load(); setBusy(false); };

  const update = async (kind: string, data: Record<string, unknown>, done = 'Saved') => {
    const old = d; // show the change at once, put it back if saving fails
    if (d && kind === 'lead') setD({ ...d, leads: d.leads.map((l) => (l.id === data.id ? { ...l, status: String(data.status) } : l)) });
    if (d && kind === 'meeting') setD({ ...d, meetings: d.meetings.map((m) => (m.id === data.id ? { ...m, status: String(data.status) } : m)) });
    const r = await fetch('/api/dashboard', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, data }) }).catch(() => null);
    if (r?.status === 401) { location.href = '/login'; return 'login'; }
    const x = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) { if (kind === 'lead' || kind === 'meeting') setD(old); if (kind !== 'password') setNote(x.error === 'taken' ? 'Another meeting already has that time.' : 'Could not save. Please try again.'); return x.error || 'fail'; }
    setNote(done); load(); return '';
  };
  const logout = async () => { await fetch('/api/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {}); location.href = '/login'; };

  const badge: Record<string, number> = d ? { leads: d.leads.filter((l) => l.status === 'new').length, meetings: d.meetings.filter(isUpcoming).length } : {};
  const lead = pick?.kind === 'lead' ? d?.leads.find((l) => l.id === pick.id) : undefined, meet = pick?.kind === 'meeting' ? d?.meetings.find((m) => m.id === pick.id) : undefined;
  return (
    <div className="app" data-theme={dark ? 'dark' : 'light'}>
      <aside className="app__side">
        <a className="app__logo" href="/dashboard"><img src={dark ? '/brand/mark-volt.webp' : '/brand/mark-green.png'} alt="" width={240} height={231} /><b>DriesTech</b></a>
        <nav aria-label="Dashboard">{TABS.map((t) => <button key={t} type="button" aria-current={tab === t ? 'page' : undefined} onClick={() => go(t)}><Icon n={t} /><span>{cap(t)}</span>{badge[t] > 0 && <em>{badge[t]}</em>}</button>)}</nav>
        <div className="app__me">
          <a href="/" target="_blank"><Icon n="site" /><span>Open website</span></a>
          <button type="button" onClick={logout}><Icon n="out" /><span>Log out</span></button>
        </div>
      </aside>
      <div className="app__sheet">
        <header className="app__top">
          <h1>{tab === 'overview' ? (d ? `Hello, ${d.name}` : 'Overview') : cap(tab)}</h1>
          <button type="button" className="app__find" onClick={() => setFind(true)}><Icon n="search" /><span>Search everything</span><kbd>Ctrl K</kbd></button>
          <button type="button" className="btn btn--icon" aria-label="Refresh" onClick={refresh} disabled={busy}><span className={busy ? 'spin' : ''}><Icon n="refresh" /></span></button>
          <button type="button" className="btn btn--icon" aria-label={dark ? 'Use light colours' : 'Use dark colours'} onClick={theme}><Icon n={dark ? 'sun' : 'moon'} /></button>
          <button type="button" className="btn btn--icon app__out" aria-label="Log out" onClick={logout}><Icon n="out" /></button>
        </header>
        <div role="main" className="app__view">
          {down && <div className="down" role="alert">Can’t reach the database. {d && 'You are looking at the last version. '}<button type="button" onClick={refresh}>Try again</button></div>}
          {!d || busy ? <Skeleton view={tab} /> : (
            <div className="view" key={tab}>
              {tab === 'overview' && <Overview d={d} open={open} go={go} />}
              {tab === 'leads' && <Leads list={d.leads} update={update} open={open} />}
              {tab === 'meetings' && <Meetings d={d} open={open} />}
              {tab === 'chats' && <Chats list={d.chats} meetings={d.meetings} id={chat} setId={setChat} remove={(c) => setAsk({ title: 'Delete this chat?', text: 'The conversation is gone for good. Meetings and leads from it stay.', yes: 'Delete chat', run: () => update('delete-chat', { id: c.id }, 'Chat deleted') })} />}
              {tab === 'settings' && <SettingsView s={d.settings} update={update} />}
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
      {find && <Finder d={d} close={() => setFind(false)} open={open} go={go} />}
      {ask && <div className="veil veil--mid" onClick={() => setAsk(null)}><div className="dialog" role="alertdialog" aria-modal="true" aria-label={ask.title} onClick={(e) => e.stopPropagation()}><h2>{ask.title}</h2><p>{ask.text}</p><div className="acts"><button type="button" className="btn" autoFocus onClick={() => setAsk(null)}>Keep it</button><button type="button" className="btn btn--go" onClick={() => { ask.run(); setAsk(null); }}>{ask.yes}</button></div></div></div>}
      <p className={`toast${note ? ' is-on' : ''}`} role="status">{note}</p>
    </div>
  );
}

function Drawer({ children, close, title }: { children: React.ReactNode; close: () => void; title: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { const back = document.activeElement as HTMLElement | null; ref.current?.focus(); return () => back?.focus?.(); }, []);
  return <div className="veil" onClick={close}><aside className="drawer" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}><button ref={ref} type="button" className="btn btn--icon drawer__close" aria-label="Close" onClick={close}><Icon n="close" /></button>{children}</aside></div>;
}

function Finder({ d, close, open, go }: { d: Data | null; close: () => void; open: (p: Pick) => void; go: (t: string) => void }) {
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const has = (s: string) => s.toLowerCase().includes(q.toLowerCase().trim());
  const hits = [
    ...TABS.filter(has).map((t) => ({ k: `t${t}`, icon: t, name: cap(t), sub: 'Go to page', run: () => go(t) })),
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
        <label><Icon n="search" /><input autoFocus placeholder="Search leads, meetings and chats" aria-label="Search" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAt((at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % Math.max(1, hits.length)); } if (e.key === 'Enter') run(at); }} /></label>
        <ul>{hits.map((h, i) => <li key={h.k}><button type="button" className={i === at ? 'is-on' : ''} onPointerMove={() => setAt(i)} onClick={() => run(i)}><Icon n={h.icon} /><b dir="auto">{h.name}</b><span dir="auto">{h.sub}</span></button></li>)}</ul>
        {!hits.length && <p>Nothing found for “{q}”.</p>}
      </div>
    </div>
  );
}
