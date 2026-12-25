'use client';
import { useMemo, useState } from 'react';
import DrixFace from '@/components/DrixFace';
import { Columns, DAY, Empty, FROM, Face, Heat, Icon, Pill, Reach, SERIES, STATUS, ago, bookedIn, cap, dkey, fmt, minuteOf, needOf, time, until, weekday, type Chat, type Data, type Lead, type Meeting, type Pick, type Settings, type Update } from './parts';

type Open = (p: Pick) => void;
export const isUpcoming = (m: Meeting) => m.status === 'booked' && +new Date(m.starts_at) + m.minutes * 60000 > Date.now();
const Seg = <T extends string | number>({ value, set, items, label }: { value: T; set: (v: T) => void; items: [T, string][]; label: string }) => (
  <div className="seg" role="group" aria-label={label}>{items.map(([v, n]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => set(v)}>{n}</button>)}</div>
);

export function Overview({ d, open, go }: { d: Data; open: Open; go: (t: string) => void }) {
  const [days, setDays] = useState(14);
  const since = (n: number, m = 0) => d.leads.filter((l) => { const a = Date.now() - +new Date(l.created_at); return a < n * DAY && a >= m * DAY; }).length;
  const now = since(days), before = since(days * 2, days), diff = now - before;
  const up = d.meetings.filter(isUpcoming), next = up[0];
  const count = (s: string) => d.leads.filter((l) => l.status === s).length;
  const closed = count('won') + count('lost');
  const week = d.chats.filter((c) => Date.now() - +new Date(c.created_at) < 7 * DAY), booked = week.filter((c) => bookedIn(c, d.meetings)).length;
  const times = [...d.leads.map((l) => l.created_at), ...d.chats.map((c) => c.created_at)];
  return (
    <div className="grid">
      <section className="card span8">
        <header><h2>Enquiries</h2><Seg label="Period" value={days} set={setDays} items={[[7, '7 days'], [14, '14 days'], [30, '30 days']]} /></header>
        <div className="figure"><b>{now}</b>{before > 0 ? <span className={diff >= 0 ? 'up' : ''}>{diff > 0 ? `${diff} more` : diff < 0 ? `${-diff} fewer` : 'Same'} than the {days} days before</span> : <span>in the last {days} days</span>}
          <div className="legend">{SERIES.map(([k, n], i) => <span key={k}><i className={`key s${i}`} />{n}</span>)}</div></div>
        <Columns leads={d.leads} days={days} />
      </section>
      <section className="card span4 card--next">
        <header><h2>Next meeting</h2>{next && <span>{until(next.starts_at)}</span>}</header>
        {next ? <>
          <p className="card--next__time">{time(next.starts_at)}</p>
          <p className="card--next__day">{fmt(next.starts_at, { weekday: 'long', day: 'numeric', month: 'long' })}, {next.minutes} min</p>
          <button type="button" className="card--next__who" onClick={() => open({ kind: 'meeting', id: next.id })}><Face name={next.name} /><span><b>{next.name}</b><small>{next.topic || next.contact}</small></span></button>
          <div className="acts"><Reach contact={next.contact} name={next.name} /></div>
        </> : <div className="card--next__none"><DrixFace /><p>Nothing booked yet. DRIX offers your free hours to every visitor who asks.</p><button type="button" className="btn btn--go" onClick={() => go('settings')}>Set your hours</button></div>}
      </section>
      <section className="card span4">
        <header><h2>Pipeline</h2></header>
        <div className="figure"><b>{count('new') + count('contacted')}</b><span>open {closed > 0 && `and ${Math.round((count('won') / closed) * 100)}% of closed leads won`}</span></div>
        <div className="split" aria-hidden="true">{STATUS.map((s) => count(s) > 0 && <i key={s} className={`st--${s}`} style={{ flexGrow: count(s) }} />)}</div>
        <ul className="facts">{STATUS.map((s) => <li key={s}><i className={`key st--${s}`} />{cap(s)}<b>{count(s)}</b></li>)}</ul>
      </section>
      <section className="card span4">
        <header><h2>DRIX this week</h2><DrixFace /></header>
        <div className="figure"><b>{d.chats_week}</b><span>{d.chats_week === 1 ? 'conversation' : 'conversations'}</span></div>
        <ul className="meter">{[['Asked more than one question', week.filter((c) => c.messages.filter((m) => m.role === 'user').length > 1).length], ['Booked a meeting', booked]].map(([n, v]) => <li key={n}><span>{n}<b>{v}</b></span><i><i style={{ width: `${week.length ? (Number(v) / week.length) * 100 : 0}%` }} /></i></li>)}</ul>
        <button type="button" className="more" onClick={() => go('chats')}>Read the chats<Icon n="right" /></button>
      </section>
      <section className="card span4">
        <header><h2>When people write</h2><span>Pakistan time</span></header>
        <Heat times={times} />
      </section>
      <section className="card span8 card--flush">
        <header><h2>Latest leads</h2><button type="button" className="more" onClick={() => go('leads')}>See all<Icon n="right" /></button></header>
        {d.leads.length ? <Table rows={d.leads.slice(0, 6)} open={open} /> : <Empty title="No leads yet">They arrive here from the contact form, the project builder and DRIX.</Empty>}
      </section>
      <section className="card span4">
        <header><h2>Coming up</h2><button type="button" className="more" onClick={() => go('meetings')}>Calendar<Icon n="right" /></button></header>
        {up.length ? <ul className="agenda">{up.slice(0, 5).map((m) => <li key={m.id}><button type="button" onClick={() => open({ kind: 'meeting', id: m.id })}><time><b>{fmt(m.starts_at, { day: 'numeric' })}</b>{fmt(m.starts_at, { month: 'short' })}</time><span><b>{m.name}</b><small>{fmt(m.starts_at, { weekday: 'short' })}, {time(m.starts_at)}</small></span></button></li>)}</ul> : <Empty title="A clear week">Booked meetings show up here.</Empty>}
      </section>
    </div>
  );
}

function Table({ rows, open }: { rows: Lead[]; open: Open }) {
  return (
    <div className="table"><table>
      <thead><tr><th>Name</th><th>Needs</th><th>From</th><th>Status</th><th>When</th></tr></thead>
      <tbody>{rows.map((l) => (
        <tr key={l.id} onClick={() => open({ kind: 'lead', id: l.id })}>
          <td><button type="button" className="who"><Face name={l.name} /><span><b>{l.name}</b><small>{l.contact}</small></span></button></td>
          <td className="cut" dir="auto">{needOf(l)}</td><td>{FROM[l.source]}</td><td><Pill s={l.status} /></td><td className="num">{ago(l.created_at)}</td>
        </tr>))}</tbody>
    </table></div>
  );
}

export function Leads({ list, update, open }: { list: Lead[]; update: Update; open: Open }) {
  const [view, setView] = useState('board');
  const [q, setQ] = useState('');
  const [drag, setDrag] = useState(0);
  const [over, setOver] = useState('');
  const rows = useMemo(() => list.filter((l) => `${l.name} ${l.contact} ${l.company} ${l.need} ${FROM[l.source]} ${Object.values(l.details).join(' ')}`.toLowerCase().includes(q.toLowerCase())), [list, q]);
  const csv = () => {
    const cell = (v: unknown) => { const s = String(v ?? '').replace(/"/g, '""'); return `"${/^[=+\-@\t\r]/.test(s) ? "'" : ''}${s}"`; }; // the ' stops Excel from running text as a formula
    const text = [['Date', 'Name', 'Contact', 'Company', 'Status', 'Source', 'Type', 'Features', 'Budget', 'Timeline', 'Need'], ...rows.map((l) => [`${dkey(l.created_at)} ${time(l.created_at)}`, l.name, l.contact, l.company, l.status, FROM[l.source], l.details.type, l.details.features, l.details.budget, l.details.timeline, l.need])].map((r) => r.map(cell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' })); a.download = `driestech-leads-${dkey(Date.now())}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const drop = (s: string) => { const l = list.find((x) => x.id === drag); if (l && l.status !== s) update('lead', { id: l.id, status: s }, `${l.name} moved to ${cap(s)}`); setDrag(0); setOver(''); };
  return (
    <>
      <div className="bar">
        <Seg label="View" value={view} set={setView} items={[['board', 'Board'], ['table', 'Table']]} />
        <label className="find"><Icon n="search" /><input type="search" placeholder="Filter leads" aria-label="Filter leads" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <button type="button" className="btn" onClick={csv} disabled={!rows.length}><Icon n="down" />Export</button>
      </div>
      {!rows.length ? <div className="card"><Empty title={list.length ? 'Nothing matches' : 'No leads yet'}>{list.length ? 'Try another word.' : 'They arrive here from the contact form, the project builder and DRIX.'}</Empty></div>
        : view === 'table' ? <div className="card card--flush"><Table rows={rows} open={open} /></div> : (
          <div className="board">{STATUS.map((s) => { const mine = rows.filter((l) => l.status === s); return (
            <section key={s} className={`lane${over === s ? ' is-over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(s); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(''); }} onDrop={() => drop(s)}>
              <h2><i className={`key st--${s}`} />{cap(s)}<span>{mine.length}</span></h2>
              {mine.map((l) => (
                <button type="button" key={l.id} className={`ticket${drag === l.id ? ' is-drag' : ''}`} draggable onDragStart={(e) => { setDrag(l.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', l.name); }} onDragEnd={() => { setDrag(0); setOver(''); }} onClick={() => open({ kind: 'lead', id: l.id })}>
                  <span className="ticket__top"><Face name={l.name} /><b>{l.name}</b></span>
                  <span className="ticket__need" dir="auto">{needOf(l)}</span>
                  <span className="ticket__foot"><small>{FROM[l.source]}</small><small>{ago(l.created_at)}</small></span>
                </button>))}
              {!mine.length && <p className="lane__none">Drop a lead here</p>}
            </section>); })}</div>)}
    </>
  );
}

export function Meetings({ d, open }: { d: Data; open: Open }) {
  const [shift, setShift] = useState(0);
  const mon = Date.now() - (weekday(Date.now()) - 1) * DAY + shift * 7 * DAY;
  const days = Array.from({ length: 7 }, (_, i) => mon + i * DAY);
  const live = d.meetings.filter((m) => m.status !== 'cancelled');
  const mine = live.filter((m) => days.some((x) => dkey(x) === dkey(m.starts_at)));
  const from = Math.floor(Math.min(d.settings.start_min, ...mine.map((m) => minuteOf(m.starts_at))) / 60), to = Math.ceil(Math.max(d.settings.end_min, ...mine.map((m) => minuteOf(m.starts_at) + m.minutes)) / 60);
  const H = 58, today = dkey(Date.now()), nowMin = minuteOf(new Date().toISOString());
  return (
    <>
      <div className="bar">
        <div className="pager"><button type="button" className="btn btn--icon" aria-label="Week before" onClick={() => setShift(shift - 1)}><Icon n="left" /></button><button type="button" className="btn" onClick={() => setShift(0)} disabled={!shift}>This week</button><button type="button" className="btn btn--icon" aria-label="Week after" onClick={() => setShift(shift + 1)}><Icon n="right" /></button></div>
        <h2>{fmt(days[0], { day: 'numeric', month: 'long' })} to {fmt(days[6], { day: 'numeric', month: 'long' })}</h2>
        <span className="bar__end">{mine.length} {mine.length === 1 ? 'meeting' : 'meetings'}, Pakistan time</span>
      </div>
      <div className="card week">
        <div className="week__head"><span />{days.map((x) => <p key={x} className={dkey(x) === today ? 'is-today' : ''}>{fmt(x, { weekday: 'short' })}<b>{fmt(x, { day: 'numeric' })}</b></p>)}</div>
        <div className="week__body" style={{ height: (to - from) * H, '--h': `${H}px` } as React.CSSProperties}>
          <div className="week__hours" aria-hidden="true">{Array.from({ length: to - from }, (_, i) => <span key={i}>{`${String(from + i).padStart(2, '0')}:00`}</span>)}</div>
          {days.map((x) => (
            <div key={x} className={`week__day${d.settings.days.includes(weekday(x)) ? '' : ' is-off'}`}>
              <b className="week__label">{fmt(x, { weekday: 'long', day: 'numeric', month: 'long' })}</b>
              {dkey(x) === today && nowMin > from * 60 && nowMin < to * 60 && <i className="week__now" style={{ top: ((nowMin - from * 60) / 60) * H }} />}
              {mine.filter((m) => dkey(m.starts_at) === dkey(x)).map((m) => (
                <button type="button" key={m.id} className={`event${isUpcoming(m) ? '' : ' is-past'}`} style={{ top: ((minuteOf(m.starts_at) - from * 60) / 60) * H + 1, height: Math.max(26, (m.minutes / 60) * H - 3) }} onClick={() => open({ kind: 'meeting', id: m.id })}><b>{m.name}</b><small>{time(m.starts_at)}</small></button>))}
            </div>))}
        </div>
        {!mine.length && <p className="week__none">No meetings this week.</p>}
      </div>
    </>
  );
}

export function Chats({ list, meetings, id, setId, remove }: { list: Chat[]; meetings: Meeting[]; id: string; setId: (s: string) => void; remove: (c: Chat) => void }) {
  const [only, setOnly] = useState('all');
  const hot = (c: Chat) => !!bookedIn(c, meetings);
  const rows = list.filter((c) => only === 'all' || hot(c)), c = rows.find((x) => x.id === id) || rows[0];
  if (!list.length) return <div className="card"><Empty title="No chats yet">Every conversation with DRIX shows up here.</Empty></div>;
  const title = (x: Chat) => x.messages.find((m) => m.role === 'user')?.text || 'Chat';
  return (
    <div className={`inbox${id ? ' is-open' : ''}`}>
      <div className="inbox__list">
        <Seg label="Show" value={only} set={setOnly} items={[['all', 'All chats'], ['booked', 'Booked']]} />
        {rows.map((x) => <button type="button" key={x.id} aria-pressed={x === c} onClick={() => setId(x.id)}><b dir="auto">{title(x)}</b><span dir="auto">{x.messages.at(-1)?.text.replace(/[*[\]]|\([^)]*\)/g, '')}</span><small>{ago(x.updated_at)}{hot(x) && <em>Booked</em>}</small></button>)}
        {!rows.length && <Empty title="None booked yet">Chats that end in a meeting show here.</Empty>}
      </div>
      {c && <div className="inbox__talk">
        <header><button type="button" className="btn btn--icon inbox__back" aria-label="Back to all chats" onClick={() => setId('')}><Icon n="left" /></button><p><b>{fmt(c.created_at, { weekday: 'long', day: 'numeric', month: 'long' })}, {time(c.created_at)}</b><small>Started on {c.page === '/' ? 'the home page' : c.page}{hot(c) && `, booked ${fmt(bookedIn(c, meetings)!, { weekday: 'short', day: 'numeric', month: 'short' })} at ${time(bookedIn(c, meetings)!)}`}</small></p><button type="button" className="btn btn--icon" aria-label="Delete this chat" onClick={() => remove(c)}><Icon n="trash" /></button></header>
        <div className="talk">{c.messages.map((m, i) => <div key={i} className={m.role === 'user' ? 'is-user' : ''}>{m.role !== 'user' && <DrixFace />}<p dir="auto">{m.text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '')}{m.booked && <small><Icon n="check" />Booked {fmt(m.booked, { weekday: 'short', day: 'numeric', month: 'short' })}, {time(m.booked)}</small>}</p></div>)}</div>
      </div>}
    </div>
  );
}

export function SettingsView({ s, update, hours }: { s: Settings; update: Update; hours: boolean }) {
  const hhmm = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  const mins = (v: string) => { const [h, m] = v.split(':').map(Number); return h * 60 + m; };
  const [f, setF] = useState({ days: s.days, from: hhmm(s.start_min), to: hhmm(Math.min(s.end_min, 1439)), len: s.slot_min });
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const slots = Math.max(0, Math.floor((mins(f.to) - mins(f.from)) / f.len)) || 0;
  return (
    <>
      {hours && <form className="card set" onSubmit={async (e) => { e.preventDefault(); setBusy('hours'); await update('settings', { days: [...f.days].sort(), start_min: mins(f.from), end_min: mins(f.to), slot_min: f.len }, 'Meeting hours saved'); setBusy(''); }}>
        <div><h2>Meeting hours</h2><p>DRIX only offers times inside these hours. Pakistan time.</p></div>
        <div>
          <fieldset><legend>Days</legend><div className="days">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((n, i) => <button type="button" key={n} aria-pressed={f.days.includes(i + 1)} onClick={() => setF({ ...f, days: f.days.includes(i + 1) ? f.days.filter((x) => x !== i + 1) : [...f.days, i + 1] })}>{n}</button>)}</div></fieldset>
          <div className="set__row"><label>From<input type="time" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} required /></label><label>To<input type="time" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} required /></label>
            <label>Length<select value={f.len} onChange={(e) => setF({ ...f, len: +e.target.value })}>{[15, 30, 45, 60].map((n) => <option key={n} value={n}>{n} minutes</option>)}</select></label></div>
          <p>{slots ? `${slots} times a day, ${f.days.length} ${f.days.length === 1 ? 'day' : 'days'} a week.` : 'The end time must be after the start time.'}</p>
          <button className="btn btn--go" disabled={!slots || busy === 'hours'}>{busy === 'hours' ? 'Saving…' : 'Save hours'}</button>
        </div>
      </form>}
      <form className="card set" onSubmit={async (e) => { e.preventDefault(); const el = e.currentTarget, v = new FormData(el); setBusy('pass'); const r = await update('password', { old: v.get('old'), new: v.get('new') }, 'Password changed'); setBusy(''); setErr(r === 'wrong' ? 'The current password is wrong.' : r === 'short' ? 'Use at least 10 characters.' : r ? 'Could not change it. Please try again.' : ''); if (!r) el.reset(); }}>
        <div><h2>Password</h2><p>At least 10 characters. A short sentence is easy to remember and hard to guess.</p></div>
        <div><div className="set__row"><label>Current password<input type="password" name="old" autoComplete="current-password" required /></label><label>New password<input type="password" name="new" minLength={10} autoComplete="new-password" required /></label></div>
          {err && <p role="alert"><b>{err}</b></p>}<button className="btn btn--go" disabled={busy === 'pass'}>{busy === 'pass' ? 'Changing…' : 'Change password'}</button></div>
      </form>
    </>
  );
}
