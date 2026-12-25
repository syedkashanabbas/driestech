'use client';
import { useState, type ReactNode } from 'react';

export type Lead = { id: number; created_at: string; source: string; name: string; contact: string; company: string | null; need: string | null; details: Record<string, string>; status: string };
export type Meeting = { id: number; created_at: string; starts_at: string; minutes: number; name: string; contact: string; topic: string | null; source: string; status: string };
export type Chat = { id: string; created_at: string; updated_at: string; page: string; messages: { role: string; text: string; at: string; booked?: string }[] };
export type Settings = { days: number[]; start_min: number; end_min: number; slot_min: number };
export type Data = { name: string; leads: Lead[]; meetings: Meeting[]; chats: Chat[]; chats_week: number; settings: Settings };
export type Update = (kind: string, data: Record<string, unknown>, done?: string) => Promise<string>;
export type Pick = { kind: 'lead' | 'meeting' | 'chat'; id: number | string } | null;

/* ---- dates, always Pakistan time ---- */
const TZ = { timeZone: 'Asia/Karachi' } as const;
export const DAY = 864e5;
export const dkey = (s: string | Date | number) => new Date(s).toLocaleDateString('en-CA', TZ);
export const time = (s: string) => new Date(s).toLocaleTimeString('en-GB', { ...TZ, hour: '2-digit', minute: '2-digit' });
export const fmt = (s: string | Date | number, o: Intl.DateTimeFormatOptions) => new Date(s).toLocaleDateString('en-GB', { ...TZ, ...o });
export const minuteOf = (s: string) => { const [h, m] = time(s).split(':').map(Number); return h * 60 + m; };
export const weekday = (s: string | Date | number) => new Date(`${dkey(s)}T12:00Z`).getUTCDay() || 7; // Monday = 1
export const ago = (s: string) => {
  const m = Math.round((Date.now() - +new Date(s)) / 60000);
  return m < 1 ? 'now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : m < 10080 ? `${Math.floor(m / 1440)}d ago` : fmt(s, { day: 'numeric', month: 'short' });
};
export const until = (s: string) => {
  const m = Math.round((+new Date(s) - Date.now()) / 60000);
  return m <= 0 ? 'happening now' : m < 60 ? `in ${m} min` : m < 1440 ? `in ${Math.floor(m / 60)}h ${m % 60}m` : `in ${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? 'day' : 'days'}`;
};
/** The time booked in a chat: typed to DRIX, or picked in the calendar inside that chat (its topic is what the visitor wrote so far). */
export const bookedIn = (c: Chat, meetings: Meeting[]) => c.messages.find((m) => m.booked)?.booked || meetings.find((m) => m.topic
  && c.messages.filter((x) => x.role === 'user').map((x) => x.text).join(' / ').startsWith(m.topic)
  && +new Date(m.created_at) >= +new Date(c.created_at) - 6e4 && +new Date(m.created_at) <= +new Date(c.updated_at) + 36e5)?.starts_at;
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export const FROM: Record<string, string> = { form: 'Contact form', builder: 'Project builder', drix: 'DRIX', calendar: 'Calendar' };
export const STATUS = ['new', 'contacted', 'won', 'lost'];
export const needOf = (l: Lead) => l.need || l.details.features || l.details.type || 'No details given';

/* ---- icons ---- */
const P: Record<string, string> = {
  overview: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z',
  leads: 'M16 19c0-2.8-2.2-4.5-5-4.5S6 16.200 6 19M11 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M16 4.500a3.500 3.500 0 0 1 0 6.200M20 19c0-2-1-3.500-2.600-4.200',
  meetings: 'M5 6h14v14H5zM5 10.500h14M9 3.500V8M15 3.500V8', chats: 'M4 5h16v11H11l-4.500 4v-4H4zM8.500 10.500h7',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13M20 20l-4.800-4.800', refresh: 'M20 11a8 8 0 1 0-.8 5M20 5v6h-6', sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  moon: 'M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500', out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9.500', close: 'M6 6l12 12M18 6L6 18', left: 'M14.500 5.500L8 12l6.500 6.500', right: 'M9.500 5.500L16 12l-6.500 6.500',
  down: 'M12 4v11M7 11l5 5 5-5M5 20h14', site: 'M13 5h6v6M19 5l-9 9M16 14v5H5V8h5', board: 'M4 5h4.500v14H4zM10 5h4.500v9H10zM16 5h4v6h-4z', list: 'M4 7h16M4 12h16M4 17h16', trash: 'M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7', check: 'M5 12.500l4.500 4.500L19 7.500',
  plus: 'M12 5v14M5 12h14', bell: 'M6 16.500h12l-1.500-2.500v-4a4.500 4.500 0 0 0-9 0v4zM10 19.500h4', mail: 'M4 6h16v12H4zM4 7.500l8 6 8-6', more: 'M4 7h16M4 12h16M4 17h10',
  mywork: 'M4 6.500l1.500 1.500L8 5M4 13l1.500 1.500L8 11.500M4 19.500l1.500 1.500L8 18M11 7h9M11 13h9M11 19.500h6', projects: 'M4 6h6l2 2.500h8V19H4z', sprints: 'M19 12a7 7 0 1 1-2-4.900M19.500 4v4h-4M12 8.500V12l2.500 1.500',
  standups: 'M4 5h16v11h-7l-4 4v-4H4zM8 9h8M8 12h5', time: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 7.500V12l3 2', timeoff: 'M12 4v16M4 12a8 8 0 0 1 16 0zM12 20a2.500 2.500 0 0 0 4 0', people: 'M12 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M5 20c0-3.500 3-5.500 7-5.500s7 2 7 5.500',
  home: 'M4 11.500L12 4.500l8 7M6 10v9.500h12V10M10 19.500V14h4v5.500', inbox: 'M4 13.500l3-8h10l3 8v5.500H4zM4 13.500h4.500l1.500 2.500h4l1.500-2.500H20', caret: 'M8 10l4 4 4-4', dots: 'M6 12h.01M12 12h.01M18 12h.01', star: 'M12 4.500l2.300 4.700 5.200.8-3.800 3.700.9 5.200-4.600-2.500-4.600 2.500.9-5.200L4.500 10l5.200-.8z',
  items: 'M8 8h11.500v11.500H8zM5 15.500H4.500V4.500h11V5', cycles: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 4v16M12 8a4 4 0 0 1 0 8', modules: 'M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z', views: 'M12 4l8.500 4.500L12 13 3.500 8.500zM3.500 12.500L12 17l8.500-4.500M3.500 16.500L12 21l8.500-4.500', intake: 'M12 4v9M8.500 9.500L12 13l3.500-3.500M4.500 14v5.500h15V14', sticky: 'M5 5h14v9l-5 5H5zM14 19v-5h5',
  table: 'M4 5h16v14H4zM4 10h16M10 5v14', timeline: 'M4 6.500h8M8 12h9M12 17.500h8', filter: 'M4 7h16M7 12h10M10 17h4', wide: 'M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6', link: 'M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1', clip: 'M18.500 11.500l-6.800 6.800a4 4 0 0 1-5.700-5.700l7.500-7.500a2.700 2.700 0 0 1 3.800 3.800l-7.300 7.300a1.300 1.300 0 0 1-1.900-1.900l6.500-6.500', tag: 'M4 4.500h8l8 8-7.500 7.500-8.500-8.500zM8 8.500h.01', points: 'M12 5l8 14H4z', parent: 'M6 4.500v13h6M12 14.500h7v6h-7zM3.500 4.500h5', eye: 'M3 12c2.500-4.300 5.500-6.500 9-6.500s6.500 2.200 9 6.500c-2.500 4.300-5.500 6.500-9 6.500S5.500 16.300 3 12M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  pen: 'M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3', heading: 'M6 5v14M18 5v14M6 12h12', bold: 'M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z', italic: 'M10 5h7M7 19h7M14 5l-4 14', code: 'M8.500 7.500L4 12l4.500 4.500M15.500 7.500L20 12l-4.500 4.500', quote: 'M5 6v12M9 8h10M9 12h10M9 16h6', smile: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16M9 14c.8 1.200 1.800 1.800 3 1.800s2.200-.6 3-1.800M9.300 9.800h.01M14.700 9.800h.01', archive: 'M4 5h16v4H4zM5.500 9v10h13V9M10 12.500h4',
  docs: 'M6 4h8l4 4v12H6zM14 4v4h4M9 12.500h6M9 16h4', reports: 'M4 20h16M7 16.500v-5M12 16.500V6M17 16.500v-8', roles: 'M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6zM9 12l2 2 4-4', activity: 'M3.500 12h4l2.500-7 4 14 2.500-7h4',
};
export const Icon = ({ n }: { n: string }) => <svg className="ic" data-n={n === 'dots' ? n : undefined} viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;

/* ---- small pieces ---- */
export const Face = ({ name }: { name: string }) => {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
  return <span className={`face face--${h}`} aria-hidden="true">{name.split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase()}</span>;
};
export const Pill = ({ s }: { s: string }) => <span className={`pill pill--${s}`}>{cap(s)}</span>;
export const Empty = ({ title, children }: { title: string; children: ReactNode }) => <div className="empty"><b>{title}</b><p>{children}</p></div>;

const waNumber = (c: string) => c.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '92');
export const Reach = ({ contact, name }: { contact: string; name: string }) => (contact.includes('@')
  ? <a className="btn btn--go" href={`mailto:${encodeURIComponent(contact).replace('%40', '@')}?subject=${encodeURIComponent('DriesTech: your project')}`}>Send email</a>
  : <><a className="btn btn--go" href={`https://wa.me/${waNumber(contact)}?text=${encodeURIComponent(`Hi ${name.split(' ')[0]}, this is DriesTech.`)}`} target="_blank" rel="noopener">WhatsApp</a><a className="btn" href={`tel:${contact.replace(/[^\d+]/g, '')}`}>Call</a></>);

/* ---- charts ---- */
export const SERIES = [['form', 'Contact form'], ['builder', 'Project builder'], ['drix', 'DRIX']] as const;

/** Stacked columns: enquiries per day, split by where they came from. */
export function Columns({ leads, days }: { leads: Lead[]; days: number }) {
  const [on, setOn] = useState(-1);
  const rows = Array.from({ length: days }, (_, i) => {
    const at = Date.now() - (days - 1 - i) * DAY, k = dkey(at), mine = leads.filter((l) => dkey(l.created_at) === k);
    return { at, n: SERIES.map(([s]) => mine.filter((l) => l.source === s).length), total: mine.length };
  });
  const top = Math.max(4, ...rows.map((r) => r.total)), step = Math.ceil(top / 4), max = step * 4;
  const every = days <= 7 ? 1 : days <= 14 ? 2 : 5;
  return (
    <div className="cols" data-days={days} onPointerLeave={() => setOn(-1)}>
      <div className="cols__grid" aria-hidden="true">{[4, 3, 2, 1, 0].map((i) => <span key={i}><i>{i * step}</i></span>)}</div>
      <div className="cols__plot">
        {rows.map((r, i) => (
          <div key={r.at} className={`cols__day${on === i ? ' is-on' : ''}`} onPointerEnter={() => setOn(i)}>
            <div className="cols__bar" style={{ height: `${(r.total / max) * 100}%`, animationDelay: `${i * 18}ms` }}>
              {[2, 1, 0].map((s) => r.n[s] > 0 && <i key={s} className={`s${s}`} style={{ flexGrow: r.n[s] }} />)}
            </div>
            {(days - 1 - i) % every === 0 && <small>{fmt(r.at, { day: 'numeric', month: 'short' })}</small>}
          </div>
        ))}
        {on >= 0 && (
          <div className="tip" style={{ left: `${((on + 0.5) / days) * 100}%`, transform: `translateX(${on > days * 0.7 ? '-100%' : on < days * 0.3 ? '0' : '-50%'})` }}>
            <b>{fmt(rows[on].at, { weekday: 'short', day: 'numeric', month: 'short' })}</b>
            {SERIES.map(([k, n], s) => <span key={k}><i className={`key s${s}`} />{n}<em>{rows[on].n[s]}</em></span>)}
          </div>
        )}
      </div>
      <table className="sr"><caption>Enquiries per day</caption><tbody>{rows.map((r) => <tr key={r.at}><th>{fmt(r.at, { day: 'numeric', month: 'long' })}</th>{r.n.map((v, s) => <td key={s}>{SERIES[s][1]}: {v}</td>)}</tr>)}</tbody></table>
    </div>
  );
}

/** When visitors write: weekday by three-hour block. One hue, darker means more. */
export function Heat({ times }: { times: string[] }) {
  const g = Array.from({ length: 7 }, () => Array(8).fill(0) as number[]);
  times.forEach((t) => { g[weekday(t) - 1][Math.floor(minuteOf(t) / 180)]++; });
  const max = Math.max(1, ...g.flat());
  return (
    <div className="heat">
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
        <div key={d}><small>{d}</small>{g[i].map((n, h) => { const label = `${d}, ${String(h * 3).padStart(2, '0')}:00 to ${String(h * 3 + 3).padStart(2, '0')}:00: ${n}`; return <i key={h} title={label} aria-label={label} role="img" style={{ '--v': n ? 0.2 + 0.8 * (n / max) : 0 } as React.CSSProperties} />; })}</div>
      ))}
      <div className="heat__x" aria-hidden="true"><small /><span>00</span><span>06</span><span>12</span><span>18</span></div>
    </div>
  );
}

/* ---- skeletons: the same shapes as the real screens ---- */
const S = ({ w, h = 12, r = 6, c = '' }: { w?: number | string; h?: number; r?: number; c?: string }) => <i className={`sk ${c}`} style={{ width: w ?? '100%', height: h, borderRadius: r }} />;
const Rows = ({ n }: { n: number }) => <>{Array.from({ length: n }, (_, i) => <div className="sk-row" key={i}><S w={34} h={34} r={17} /><div><S w={`${38 + ((i * 17) % 30)}%`} /><S w={`${60 + ((i * 11) % 30)}%`} h={9} /></div><S w={74} h={22} r={11} /></div>)}</>;
export function Skeleton({ view }: { view: string }) {
  return (
    <div className="skeleton" role="status" aria-label="Loading">
      {view === 'overview' && <div className="grid">
        <div className="card span8"><S w={90} /><S w={120} h={40} r={9} /><div className="sk-cols">{Array.from({ length: 14 }, (_, i) => <S key={i} w={18} h={40 + ((i * 53) % 130)} r={5} />)}</div></div>
        <div className="card span4 card--next"><S w={100} /><S w={150} h={46} r={10} /><S w="70%" /><S w="50%" /><S h={42} r={10} c="sk-end" /></div>
        {[0, 1, 2].map((i) => <div className="card span4" key={i}><S w={110} /><S w={80} h={32} r={8} /><S h={i ? 90 : 12} r={8} /><S w="80%" /></div>)}
        <div className="card span8"><S w={110} /><Rows n={5} /></div><div className="card span4"><S w={90} /><Rows n={4} /></div></div>}
      {view === 'leads' && <><div className="sk-bar"><S w={300} h={38} r={10} /><S w={180} h={38} r={10} /></div><div className="board">{[3, 2, 2, 1].map((n, i) => <div className="lane" key={i}><S w={90} />{Array.from({ length: n }, (_, j) => <div className="ticket" key={j}><S w="60%" /><S /><S w="75%" /><S w={64} h={20} r={10} /></div>)}</div>)}</div></>}
      {view === 'meetings' && <><div className="sk-bar"><S w={220} h={38} r={10} /></div><div className="card sk-week">{Array.from({ length: 7 }, (_, i) => <div key={i}><S w={44} h={34} r={8} />{i % 3 !== 2 && <S h={56} r={9} />}{i % 2 === 0 && <S h={56} r={9} />}</div>)}</div></>}
      {view === 'chats' && <div className="inbox"><div className="inbox__list"><Rows n={8} /></div><div className="inbox__talk">{[52, 68, 40, 74, 46].map((w, i) => <S key={i} w={`${w}%`} h={i % 2 ? 74 : 42} r={16} c={i % 2 ? '' : 'sk-right'} />)}</div></div>}
      {view === 'rows' && <div className="grid"><div className="card span8"><S w={110} /><Rows n={7} /></div><div className="card span4"><S w={90} /><S h={64} r={10} /><S h={64} r={10} /><S w={110} h={38} r={10} /></div></div>}
      {view === 'settings' && [0, 1].map((i) => <div className="card set" key={i}><div><S w={130} h={16} /><S w={210} /></div><div><S h={42} r={10} /><S w="70%" h={42} r={10} /><S w={120} h={40} r={10} /></div></div>)}
    </div>
  );
}
