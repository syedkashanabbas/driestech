'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sendAlert } from '@/lib/alert';
import { SITE } from '@/lib/site';
import Booking, { type Booked } from './Booking';
import './builder.css';

type Biz = { id: string; label: string; items: [string, string][]; ask: string; reply: string; done: string; sys: [unit: string, alert: string, what: string, invoice: string] };
const BIZ: Biz[] = [
  { id: 'shop', label: 'Shop', items: [['Linen shirt', '38'], ['Canvas bag', '24'], ['Wool scarf', '29']], ask: 'Do you have the linen shirt in large?', reply: 'Yes, 3 left in large. Shall I keep one for you?', done: 'Linen shirt, large', sys: ['in stock', 'Canvas bag is running low', '6 left. Order more?', 'Linen shirt × 12, sent'] },
  { id: 'restaurant', label: 'Restaurant', items: [['Lamb biryani', '16'], ['Grilled chicken', '14'], ['Mint lemonade', '4']], ask: 'Table for 4 tonight at 8?', reply: 'Yes, 8:00 is free. Shall I book it?', done: 'Table for 4, 20:00', sys: ['sold today', 'Chicken is running low', 'Enough for 6 plates. Order more?', 'Office lunch for 12, sent'] },
  { id: 'clinic', label: 'Clinic', items: [['Check-up', '40'], ['Dental cleaning', '60'], ['Blood test', '25']], ask: 'Can I see a dentist tomorrow?', reply: 'Tomorrow has 10:30 and 16:15 free. Which one suits you?', done: 'Dentist, 10:30', sys: ['booked', 'Gloves are running low', '6 boxes left. Order more?', 'Dental cleaning, sent'] },
  { id: 'property', label: 'Property', items: [['2-bed flat', '210k'], ['Family villa', '480k'], ['Office floor', '320k']], ask: 'Any 2-bed near the metro?', reply: 'Two match. One is a 4 minute walk away. Want to visit?', done: 'Visit, Friday 17:00', sys: ['new leads', 'A lead is waiting', 'No reply for 2 days. Call now?', 'Deposit, 2-bed flat, sent'] },
  { id: 'wholesale', label: 'Wholesale', items: [['Rice, 25 kg', '31'], ['Cooking oil, 16 L', '27'], ['Sugar, 50 kg', '38']], ask: 'Rate for 200 bags of rice?', reply: '31 a bag, ready on Monday. Shall I make the invoice?', done: '200 bags of rice', sys: ['in stock', 'Cooking oil is running low', '6 left. Order more?', 'Rice, 200 bags, sent'] },
  { id: 'other', label: 'Something else', items: [['Single visit', '30'], ['Full service', '75'], ['Yearly plan', '240']], ask: 'Can someone come this week?', reply: 'Thursday at 11:00 is free. Shall I book it?', done: 'Visit, Thursday 11:00', sys: ['booked', 'A customer is waiting', 'No reply for 2 days. Call now?', 'Full service, sent'] },
];
type NeedId = 'agent' | 'shop' | 'app' | 'system';
const NEEDS: { id: NeedId; type: string; label: string; sub: string; adds: string[] }[] = [
  { id: 'agent', type: 'AI agent', label: 'Answer my customers', sub: 'An AI agent for WhatsApp and your website', adds: ['Takes bookings and orders', 'Saves every lead', 'Speaks two languages', 'Reads photos', 'Hands over to a person'] },
  { id: 'shop', type: 'Website or shop', label: 'Sell online', sub: 'A website or shop that is yours', adds: ['Online payments', 'Search', 'Offers and codes', 'Two languages', 'AI chat'] },
  { id: 'app', type: 'Mobile app', label: 'Give customers an app', sub: 'iPhone and Android, one build', adds: ['Customer login', 'Notifications', 'Loyalty points', 'Live tracking', 'Works offline'] },
  { id: 'system', type: 'CRM or ERP', label: 'Get stock and sales right', sub: 'One system for the whole team', adds: ['Live reports', 'Smart alerts', 'Invoices', 'Several branches', 'Staff roles'] },
];
const WHEN = ['Right away', '1 to 3 months', 'No rush'];
const STEPS = ['Business', 'Job', 'Features', 'Send'];
const first = (n: number) => NEEDS[n].adds.slice(0, 2);

/** The phone: a small working picture of the visitor's own product. Every answer changes it. */
function Phone({ biz, need, adds, name }: { biz: Biz; need: NeedId; adds: string[]; name: string }) {
  const box = useRef<HTMLDivElement>(null);
  const last = adds.at(-1);
  useEffect(() => {
    const el = last && box.current?.querySelector<HTMLElement>(`[data-f="${last}"]`);
    const b = box.current;
    if (b) b.scrollTo({ top: el ? Math.max(0, el.offsetTop - (b.clientHeight - el.offsetHeight) / 2) : 0, behavior: 'smooth' });
  }, [last, need, biz.id]);
  const has = (f: string) => adds.includes(f);
  const on = (f: string, c: string, inside: ReactNode) => has(f) && <div className={`ph-new ${c}`} data-f={f} key={f}>{inside}</div>;
  const [a, b, c] = biz.items;
  return (
    <div className="ph" data-need={need}>
      <div className="ph__bar"><b>{name}</b><span>{need === 'agent' ? 'AI agent, online' : need === 'system' ? 'Today' : 'Open now'}</span>{has('Two languages') && <i className="ph-new" data-f="Two languages">EN / DE</i>}</div>
      <div className="ph__screen" ref={box}>
        {need === 'agent' && <>
          <p className="me">{biz.ask}</p><p className="it">{biz.reply}</p>
          {on('Takes bookings and orders', 'ph-pair', <><p className="me">Yes please</p><div className="ph-card"><small>Confirmed</small><b>{biz.done}</b></div></>)}
          {on('Saves every lead', 'ph-note', <><b>New lead saved</b><span>Sara M., wants: {a[0].toLowerCase()}</span></>)}
          {on('Speaks two languages', 'ph-pair', <><p className="me">Haben Sie am Sonntag offen?</p><p className="it">Ja, von 10 bis 18 Uhr.</p></>)}
          {on('Reads photos', 'ph-pair', <><div className="me ph-photo"><svg viewBox="0 0 120 74" aria-hidden="true"><path d="M20 8h80v58l-10-6-10 6-10-6-10 6-10-6-10 6-10-6-10 6z" fill="#f5f3ec" /><path d="M32 22h40M32 33h54M32 44h30" stroke="#1c7150" strokeWidth="4" /></svg></div><p className="it">I read your receipt: order 1042, paid on Monday.</p></>)}
          {on('Hands over to a person', 'ph-join', <>Ali from your team joined the chat</>)}
        </>}
        {need === 'shop' && <>
          {on('Search', 'ph-search', <>Search {a[0].toLowerCase()}…</>)}
          {on('Offers and codes', 'ph-offer', <><b>10% off today</b><span>Code WELCOME10</span></>)}
          <div className="ph-hero"><b>{a[0]}</b><span>{a[1]}</span></div>
          <div className="ph-two">{[b, c].map(([n, p]) => <div key={n}><i /><b>{n}</b><span>{p}</span></div>)}</div>
          {on('Online payments', 'ph-pay', <><b>Pay {a[1]}</b><span>Card, Apple Pay, bank transfer</span></>)}
          {on('AI chat', 'ph-pair', <><p className="me">{biz.ask}</p><p className="it">{biz.reply}</p></>)}
        </>}
        {need === 'app' && <>
          {on('Notifications', 'ph-note', <><b>{name}</b><span>{biz.done}: confirmed</span></>)}
          {has('Customer login') ? <p className="ph-new ph-hi" data-f="Customer login">Hi Sara,<br />welcome back</p> : <p className="ph-hi">Welcome</p>}
          {on('Loyalty points', 'ph-points', <><b>7 of 10</b><span>3 more visits and one is free</span><em>{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < 7 ? 'is-on' : ''} />)}</em></>)}
          <div className="ph-rows">{biz.items.map(([n, p]) => <div key={n}><i /><b>{n}</b><span>{p}</span></div>)}</div>
          {on('Live tracking', 'ph-map', <><svg viewBox="0 0 280 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 34h280M0 88h280M62 0v120M150 0v120M226 0v120" stroke="#f5f3ec" strokeWidth="9" /><path d="M62 104V88h88V34h76" fill="none" stroke="#0e4b35" strokeWidth="5" /><circle cx="150" cy="60" r="10" fill="#062a1d" /></svg><b>Arrives in 12 min</b></>)}
          {on('Works offline', 'ph-join', <>No signal? Saved, and sent later</>)}
        </>}
        {need === 'system' && <>
          <div className="ph-sum"><b>4,280</b><span>sold today, 36 orders</span></div>
          {on('Several branches', 'ph-tabs', <><b>All</b><span>City</span><span>Airport</span><span>Online</span></>)}
          {on('Live reports', 'ph-bars', <>{[42, 58, 50, 71, 64, 88, 100].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</>)}
          {on('Smart alerts', 'ph-note', <><b>{biz.sys[1]}</b><span>{biz.sys[2]}</span></>)}
          <div className="ph-rows">{biz.items.map(([n, p], i) => <div key={n}><b>{n}</b><span>{[124, 6, 57][i]} {biz.sys[0]}</span></div>)}</div>
          {on('Invoices', 'ph-card', <><small>Invoice 1043</small><b>{biz.sys[3]}</b></>)}
          {on('Staff roles', 'ph-staff', <><div><b>Ali</b><span>Manager, sees all</span></div><div><b>Sara</b><span>Sales, own orders</span></div></>)}
        </>}
      </div>
    </div>
  );
}

/** One question at a time. Links for ads: /start?need=agent|shop|app|system&for=restaurant (and utm_ tags are saved with the lead). */
export default function ProjectBuilder({ title = 'h2' }: { title?: 'h1' | 'h2' }) {
  const [step, setStep] = useState(0);
  const [biz, setBiz] = useState(0);
  const [need, setNeed] = useState(0);
  const [adds, setAdds] = useState<string[]>(first(0));
  const [when, setWhen] = useState(WHEN[1]);
  const [brand, setBrand] = useState('');
  const [state, setState] = useState<'' | 'busy' | 'fail' | 'contact' | 'limit' | 'sent'>('');
  const [who, setWho] = useState('');
  const [call, setCall] = useState<Booked | null>(null);
  const q = useRef<HTMLHeadingElement>(null), moved = useRef(false), wait = useRef(0), fixed = useRef(false), campaign = useRef('');
  const B = BIZ[biz], N = NEEDS[need];

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    campaign.current = ['utm_source', 'utm_campaign', 'utm_content'].map((k) => p.get(k)).filter(Boolean).join(' / ').slice(0, 200);
    const n = NEEDS.findIndex((x) => x.id === p.get('need')), b = BIZ.findIndex((x) => x.id === p.get('for'));
    if (n >= 0) { setNeed(n); setAdds(first(n)); fixed.current = true; }
    if (b >= 0) { setBiz(b); setStep(n >= 0 ? 2 : 1); }
    return () => clearTimeout(wait.current);
  }, []);
  useEffect(() => { if (!moved.current) return; q.current?.focus({ preventScroll: true }); q.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [step, state]);

  const go = (n: number) => { clearTimeout(wait.current); moved.current = true; setStep(n); };
  // the phone changes first, then the next question comes
  const later = (n: number) => { clearTimeout(wait.current); wait.current = window.setTimeout(() => go(n), 520); };
  const toggle = (a: string) => setAdds((x) => (x.includes(a) ? x.filter((y) => y !== a) : [...x, a]));

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), name = String(f.get('name')).trim();
    setState('busy');
    try {
      const r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: 'builder', name, contact: f.get('contact'), company: brand, message: '', business: B.label, type: N.type, features: adds.join(', '), timeline: when, page: location.pathname, campaign: campaign.current }) });
      if (r.ok) {
        sendAlert({ subject: `New project brief: ${brand || name}`, name, contact: String(f.get('contact')), details: { company: brand, business: B.label, project: N.type, features: adds.join(', '), timeline: when, advert: campaign.current } });
        setWho(name.split(' ')[0]); moved.current = true; setState('sent'); return;
      }
      setState(r.status === 422 ? 'contact' : r.status === 429 ? 'limit' : 'fail');
    } catch { setState('fail'); }
  };
  const brief = `Business: ${B.label}${brand ? ` (${brand})` : ''}\nProject: ${N.type}\nFeatures: ${adds.join(', ') || '-'}\nTimeline: ${when}`;
  const wa = `${SITE.whatsapp}?text=${encodeURIComponent(brief)}`;
  const H = title, sent = state === 'sent';

  return (
    <div className="pb">
      <div className="pb__ask">
        <H className="pb__title">See your product before we build it</H>
        {!sent && <ol className="pb__steps">{STEPS.map((s, i) => <li key={s}><button type="button" disabled={i > step} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>{s}</button></li>)}</ol>}
        <p className="pb__q display" ref={q} tabIndex={-1} role="heading" aria-level={title === 'h1' ? 2 : 3} key={sent ? 'sent' : step}>
          {sent ? `Got it, ${who}` : ['What kind of business is it?', 'What should we take off your hands?', 'What should it do?', 'Who do we reply to?'][step]}
        </p>

        {!sent && step === 0 && <div className="pb__biz">{BIZ.map((x, i) => <button type="button" key={x.id} aria-pressed={moved.current && i === biz} onClick={() => { moved.current = true; setBiz(i); later(fixed.current ? 2 : 1); }}>{x.label}</button>)}</div>}
        {!sent && step === 1 && <div className="pb__needs">{NEEDS.map((x, i) => <button type="button" key={x.id} aria-pressed={i === need} onClick={() => { setNeed(i); if (i !== need) setAdds(first(i)); later(2); }}><b>{x.label}</b><span>{x.sub}</span></button>)}</div>}
        {!sent && step === 2 && <>
          <div className="pb__adds">{N.adds.map((a) => <button type="button" role="switch" aria-checked={adds.includes(a)} key={a} onClick={() => toggle(a)}><span>{a}</span><i /></button>)}</div>
          <button type="button" className="pb__go" onClick={() => go(3)}>Looks right</button>
        </>}
        {!sent && step === 3 && (
          <form className="pb__form" onSubmit={send}>
            <label className="is-wide">{B.id === 'other' ? 'What does your business do?' : 'Business name'}<input name="brand" value={brand} onChange={(e) => setBrand(e.target.value)} autoComplete="organization" maxLength={40} /></label>
            <label>Your name<input name="name" autoComplete="name" required maxLength={120} /></label>
            <label>WhatsApp or email<input name="contact" required maxLength={200} aria-invalid={state === 'contact' || undefined} /></label>
            <fieldset className="is-wide"><legend>When do you need it?</legend>{WHEN.map((w) => <button type="button" key={w} aria-pressed={w === when} onClick={() => setWhen(w)}>{w}</button>)}</fieldset>
            <button className="pb__go" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Send my brief'}</button>
            <p className="pb__small">We only use this to answer you. <a href="/privacy-policy">Privacy policy</a></p>
            <p role="status" className="pb__err">{state === 'contact' ? 'Enter your name and a full email address or phone number.' : state === 'limit' || state === 'fail' ? <>That did not go through. <a href={wa} target="_blank" rel="noopener">Send it on WhatsApp</a>, it’s already filled in.</> : ''}</p>
          </form>
        )}
        {sent && (
          <div className="pb__sent">
            <p>A person from our team will reply within one working day. {call ? 'Your call is booked too.' : 'Want it faster? Pick a time for a free call.'}</p>
            {!call && <div className="pb__book"><Booking topic={brief.replace(/\n/g, ', ')} onBooked={(b) => setCall(b)} /></div>}
            {call && <p className="pb__call">{new Date(call.starts_at).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>}
          </div>
        )}
        {!sent && step > 0 && <button type="button" className="pb__back" onClick={() => go(step - 1)}>Back</button>}
      </div>
      <div className="pb__see" aria-hidden="true"><Phone biz={B} need={N.id} adds={adds} name={(B.id !== 'other' && brand.trim()) || `Your ${B.id === 'other' ? 'business' : B.id === 'property' ? 'agency' : B.id === 'wholesale' ? 'warehouse' : B.id}`} /></div>
    </div>
  );
}
