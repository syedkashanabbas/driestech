'use client';
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { sendAlert, type Alert } from '@/lib/alert';
import Booking, { calendarUrl, type Booked } from './Booking';

type Msg = { role: 'user' | 'bot'; text: string; calendar?: boolean; booked?: Booked };
const HELLO: Msg = { role: 'bot', text: 'Hi, I’m DRIX, the AI assistant at DriesTech. Tell me what slows your business down and I’ll show you what we would build. English, اردو or Roman Urdu, all fine.' };
const STARTERS = ['I get too many WhatsApp messages', 'My stock is never right', 'I need a website', 'Book a meeting'];
const KEY = 'dt-drix';
const Bubble = () => <svg className="drix-bubble" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 4h15A1.5 1.5 0 0 1 21 5.500v10a1.5 1.5 0 0 1-1.5 1.500H11l-4.5 4v-4h-2A1.5 1.5 0 0 1 3 15.500v-10A1.5 1.5 0 0 1 4.5 4z" /><path d="M7.5 8.700h9M7.5 12.300h5.5" /></svg>;

const okLink = (u: string) => /^\/(?!\/)/.test(u) || /^https:\/\/(wa\.me|www\.instagram\.com|pk\.linkedin\.com)\//.test(u) || /^(mailto|tel):/.test(u);
/** Small safe formatter: links, bold, bullets. Never inserts HTML. */
function inline(t: string): ReactNode[] {
  return t.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/).map((s, i) => {
    const l = s.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (l) return okLink(l[2]) ? <a key={i} href={l[2]} {...(l[2].startsWith('https') ? { target: '_blank', rel: 'noopener' } : {})}>{l[1]}</a> : <Fragment key={i}>{l[1]}</Fragment>;
    return s.startsWith('**') && s.length > 4 ? <b key={i}>{s.slice(2, -2)}</b> : <Fragment key={i}>{s}</Fragment>;
  });
}
const Text = ({ t }: { t: string }) => <>{t.split(/\n+/).filter(Boolean).map((l, i) => (/^[-*•] /.test(l) ? <p className="drix__li" key={i}>{inline(l.slice(2))}</p> : <p key={i}>{inline(l)}</p>))}</>;
const mood = (m: string) => dispatchEvent(new CustomEvent('drix:mood', { detail: m }));

/** DRIX: the talking robot on every page. Any element with data-drix-open opens it; data-drix-ask also asks a question. */
export default function Drix() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [busy, setBusy] = useState(false);
  const id = useRef('');
  const list = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null), launcher = useRef<HTMLButtonElement>(null);
  const live = useRef({ msgs, busy });
  live.current = { msgs, busy };

  // the conversation follows the visitor from page to page (this tab only)
  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) || '{}');
      if (Array.isArray(s.msgs) && s.msgs.length) setMsgs(s.msgs);
      id.current = s.id || '';
      if (s.open && innerWidth > 820) setOpen(true);
    } catch {}
  }, []);
  useEffect(() => {
    if (msgs.length > 1 || open) try { sessionStorage.setItem(KEY, JSON.stringify({ id: id.current, open, msgs: msgs.slice(-30).map((m) => ({ ...m, calendar: false })) })); } catch {}
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, open, busy]);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim().slice(0, 700);
    if (!text || live.current.busy) return;
    if (!id.current) id.current = crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));
    const next: Msg[] = [...live.current.msgs.map((m) => ({ ...m, calendar: false })), { role: 'user', text }];
    setMsgs(next); setBusy(true); mood('think');
    try {
      const r = await fetch('/api/drix', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id.current, page: location.pathname, messages: next.slice(-14).map(({ role, text: t }) => ({ role, text: t })) }) });
      const d = await r.json();
      if (!d.text) throw new Error();
      (d.alerts as Alert[] | undefined)?.forEach(sendAlert);
      setMsgs((m) => [...m, { role: 'bot', text: d.text, calendar: d.calendar, booked: d.booked }]);
      mood(d.booked ? 'happy' : 'talk');
    } catch {
      setMsgs((m) => [...m, { role: 'bot', text: 'I can’t reach my brain right now. Please try again, or write to a person on [WhatsApp](https://wa.me/923140300572).' }]);
      mood('idle');
    } finally { setBusy(false); }
  }, []);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-drix-open]');
      if (!el) return;
      e.preventDefault(); setOpen(true);
      if (el.dataset.drixAsk) send(el.dataset.drixAsk);
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [send]);
  useEffect(() => {
    if (!open) return;
    mood('hello');
    if (matchMedia('(hover: hover)').matches) input.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); launcher.current?.focus(); } };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open]);

  const submit = () => { const el = input.current!; if (!live.current.busy) { send(el.value); el.value = ''; el.style.height = ''; } };
  const topic = msgs.filter((m) => m.role === 'user').map((m) => m.text).join(' / ').slice(-900);
  return (
    <>
      <button ref={launcher} type="button" className={`drix-launch${open ? ' is-hidden' : ''}`} aria-label="Ask DRIX, the DriesTech AI assistant" aria-expanded={open} aria-controls="drix" onClick={() => setOpen(true)}>
        <Bubble /><span>Ask DRIX</span>
      </button>
      <section id="drix" className="drix" role="dialog" aria-label="Chat with DRIX" hidden={!open} data-lenis-prevent="">
        <header className="drix__top">
          <div className="drix__stage"><canvas className="blocks drix__robot" data-blocks="robot" data-mode="free" data-look="page" data-drix-robot="" aria-hidden="true" /><span className="drix__flat"><Bubble /></span></div>
          <p className="drix__name display">DRIX</p>
          <p className="drix__state">{busy ? 'Thinking…' : 'AI assistant, not a person'}</p>
          <button type="button" className="drix__close" aria-label="Close chat" onClick={() => { setOpen(false); launcher.current?.focus(); }}>×</button>
        </header>
        <div className="drix__list" ref={list} role="log" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`drix__msg drix__msg--${m.role}`} dir="auto">
              <Text t={m.text} />
              {m.booked && (
                <div className="drix__ticket">
                  <b>{new Date(m.booked.starts_at).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</b>
                  <a href={calendarUrl(m.booked, 'Meeting with DriesTech', 'driestech@gmail.com, +92 314 0300572')} target="_blank" rel="noopener">Add to Google Calendar</a>
                </div>
              )}
              {m.calendar && i === msgs.length - 1 && <Booking topic={topic} onBooked={(b, name) => { setMsgs((x) => [...x.map((y) => ({ ...y, calendar: false })), { role: 'bot', text: `Booked, ${name}. A person from DriesTech will confirm on the number or email you gave.`, booked: b }]); mood('happy'); }} />}
            </div>
          ))}
          {busy && <div className="drix__msg drix__msg--bot drix__dots" aria-label="DRIX is thinking"><i /><i /><i /></div>}
          {msgs.length === 1 && !busy && <div className="drix__starters">{STARTERS.map((s) => <button type="button" key={s} onClick={() => send(s)}>{s}</button>)}</div>}
        </div>
        <form className="drix__form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <textarea ref={input} rows={1} maxLength={700} aria-label="Your message" placeholder="Type your problem…" dir="auto"
            onInput={(e) => { const t = e.currentTarget; t.style.height = 'auto'; t.style.height = `${Math.min(120, t.scrollHeight)}px`; }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} />
          <button aria-label="Send" disabled={busy}>↑</button>
        </form>
        <p className="drix__legal">AI can be wrong. Chats are saved. For adults; no passwords or card numbers. <a href="/privacy-policy#drix">How we use chats</a></p>
      </section>
    </>
  );
}
