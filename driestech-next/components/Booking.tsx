'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { pkTime, sendAlert } from '@/lib/alert';
import { SITE } from '@/lib/site';

export type Booked = { starts_at: string; minutes: number };
const HOME_TZ = 'Asia/Karachi';

export const calendarUrl = (b: Booked, title: string, details = '') => {
  const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, '');
  const s = new Date(b.starts_at);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: title, details, dates: `${f(s)}/${f(new Date(s.getTime() + b.minutes * 60000))}` })}`;
};

const PARTS: [string, number, number][] = [['Night', 0, 6], ['Morning', 6, 12], ['Afternoon', 12, 17], ['Evening', 17, 24]];
const dayKey = (d: Date) => d.toLocaleDateString('en-CA');
const clock = (s: string) => new Date(s).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayName = (k: string) => {
  const x = new Date(`${k}T12:00`), n = Math.round((x.getTime() - new Date(`${dayKey(new Date())}T12:00`).getTime()) / 864e5);
  return [n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : x.toLocaleDateString('en-GB', { weekday: 'long' }), x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })];
};

/** One small question at a time: the day, then the time, then who you are. Times show in the visitor's own time zone. */
export default function Booking({ topic = '', onBooked }: { topic?: string; onBooked: (b: Booked, name: string) => void }) {
  const [slots, setSlots] = useState<string[] | null>(null);
  const [all, setAll] = useState(false);
  const [day, setDay] = useState('');
  const [part, setPart] = useState('');
  const [at, setAt] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null), touched = useRef(false);
  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || HOME_TZ, []);
  const load = () => fetch('/api/meeting').then((r) => r.json()).then((d) => setSlots(d.slots || [])).catch(() => setSlots([]));
  useEffect(() => { load(); }, []);

  const days = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const s of slots || []) { const k = dayKey(new Date(s)); m.set(k, [...(m.get(k) || []), s]); }
    return m;
  }, [slots]);
  const view = at ? 'who' : day && days.has(day) ? 'time' : 'day';
  // each question replaces the last one, so keep it in view and move the keyboard to it
  useEffect(() => {
    if (slots) box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (touched.current) box.current?.querySelector<HTMLElement>('[data-head]')?.focus({ preventScroll: true });
  }, [view, slots, part, all]);

  if (!slots) return <div className="booking booking--wait" role="status" aria-label="Finding free times"><i /><i /><i /></div>;
  if (!slots.length) return <div className="booking"><p>No free times online right now. <a href={SITE.whatsapp} target="_blank" rel="noopener">Ask on WhatsApp</a>.</p></div>;

  const times = days.get(day) || [];
  const parts = PARTS.map(([n, a, b]) => [n, times.filter((s) => { const h = new Date(s).getHours(); return h >= a && h < b; })] as const).filter(([, t]) => t.length);
  const shown = parts.find(([n]) => n === part) || parts[0];
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), name = String(f.get('name'));
    setBusy(true); setNote('');
    try {
      const r = await fetch('/api/meeting', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ starts_at: at, name, contact: f.get('contact'), topic }) });
      const d = await r.json();
      if (r.ok) {
        sendAlert({ subject: `New call booked: ${name}`, name, contact: String(f.get('contact')), details: { time: pkTime(d.starts_at), about: topic } });
        return onBooked(d, name);
      }
      if (d.error === 'taken') { setNote('Someone just took that time. Please pick another one.'); setAt(''); load(); }
      else setNote(d.error === 'contact' ? 'Enter a full email address or phone number.' : d.error === 'limit' ? 'Too many bookings from here today. Please write to us on WhatsApp.' : 'Could not book right now. Please try again or write to us on WhatsApp.');
    } catch { setNote('No connection. Please try again.'); } finally { setBusy(false); }
  };
  const head = (t: string, back?: () => void) => (
    <div className="booking__head">
      {back && <button type="button" aria-label="Back" onClick={() => { touched.current = true; back(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>}
      <p data-head="" tabIndex={-1}>{t}</p>
    </div>
  );
  return (
    <div className="booking" ref={box}>
      {view === 'day' && <>
        {head('Which day suits you?')}
        <div className="booking__list">
          {[...days].slice(0, all ? undefined : 4).map(([d]) => { const [a, b] = dayName(d); return <button type="button" key={d} onClick={() => { touched.current = true; setDay(d); setPart(''); setNote(''); }}><b>{a}</b><span>{b}</span></button>; })}
        </div>
        {!all && days.size > 4 && <button type="button" className="booking__more" onClick={() => setAll(true)}>Show later days</button>}
      </>}
      {view === 'time' && <>
        {head(dayName(day).join(', '), () => setDay(''))}
        {parts.length > 1 && <div className="booking__parts" role="group" aria-label="Part of the day">{parts.map(([n]) => <button type="button" key={n} aria-pressed={n === shown[0]} onClick={() => setPart(n)}>{n}</button>)}</div>}
        <div className="booking__times" role="group" aria-label="Time">{shown[1].map((s) => <button type="button" key={s} onClick={() => { touched.current = true; setAt(s); }}>{clock(s)}</button>)}</div>
        <p className="booking__tz">{tz === HOME_TZ ? 'Pakistan time' : `In your time zone, ${tz.replace(/_/g, ' ')}`}</p>
      </>}
      {view === 'who' && <>
        {head(`${dayName(dayKey(new Date(at)))[0]}, ${clock(at)}`, () => setAt(''))}
        <form onSubmit={submit}>
          <label>Your name<input name="name" autoComplete="name" required maxLength={120} /></label>
          <label>WhatsApp or email<input name="contact" required maxLength={200} /></label>
          <button className="booking__go" disabled={busy}>{busy ? 'Booking…' : 'Book the call'}</button>
          <p className="booking__tz">We only use this for the meeting. <a href="/privacy-policy">Privacy</a></p>
        </form>
      </>}
      <p role="status" className="booking__note">{note}</p>
    </div>
  );
}
