'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../parts';
import { addDays, day, groupOf, monday, today } from './kit';

/* ---- small marks ---- */
export function StateMark({ id }: { id: string }) {
  const g = groupOf(id);
  return <svg className={`w-state w-state--${id === 'review' ? 'review' : g}`} viewBox="0 0 16 16" aria-hidden="true">
    {g === 'done' || g === 'cancelled' ? <><circle cx="8" cy="8" r="7" className="is-full" /><path d={g === 'done' ? 'M5 8.200l2.100 2.100L11 6.200' : 'M5.800 5.800l4.400 4.400M10.200 5.800l-4.400 4.400'} /></>
      : <><circle cx="8" cy="8" r="6" strokeDasharray={g === 'backlog' ? '2.200 2.500' : undefined} />{g === 'started' && <circle cx="8" cy="8" r="2.700" className="is-dot" />}</>}
  </svg>;
}
export const PrioMark = ({ n }: { n: number }) => (n === 3
  ? <svg className="w-prio w-prio--3" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.500" y="1.500" width="13" height="13" rx="3" /><path d="M8 4.500v4M8 11.300v.1" /></svg>
  : <svg className={`w-prio w-prio--${n}`} viewBox="0 0 16 16" aria-hidden="true">{[0, 1, 2].map((i) => <rect key={i} x={2 + i * 4.500} y={10 - i * 3.500} width="3" height={4 + i * 3.500} rx="1" className={i <= n ? 'is-on' : ''} />)}</svg>);
const hue = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 6;
export const LabelDot = ({ s }: { s: string }) => <i className={`dot dot--${hue(s)} w-round`} />;

/* ---- a button with a floating panel ---- */
export function Pop({ face, panel, cls = '', title, disabled, wide = 232, end }: { face: ReactNode; panel: (close: () => void) => ReactNode; cls?: string; title?: string; disabled?: boolean; wide?: number; end?: boolean }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null), box = useRef<HTMLDivElement>(null);
  const close = () => { setAt(null); btn.current?.focus({ preventScroll: true }); };
  const place = () => {
    const b = btn.current!.getBoundingClientRect(), h = box.current?.offsetHeight || 0, w = Math.min(wide, innerWidth - 16);
    const x = Math.max(8, Math.min(end ? b.right - w : b.left, innerWidth - w - 8)), down = b.bottom + 4;
    setAt({ x, y: down + h > innerHeight - 8 ? Math.max(8, b.top - h - 4 > 8 ? b.top - h - 4 : innerHeight - h - 8) : down });
  };
  const shown = !!at;
  useLayoutEffect(() => { if (shown) place(); }, [shown]); // eslint-disable-line
  useEffect(() => {
    if (!shown) return;
    const out = (e: Event) => { const n = e.target as Node; if (!box.current?.contains(n) && !btn.current?.contains(n) && !(n as Element).closest?.('.w-pop')) setAt(null); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); } };
    const move = (e: Event) => { if (!box.current?.contains(e.target as Node)) setAt(null); };
    addEventListener('pointerdown', out, true); addEventListener('keydown', key, true); addEventListener('scroll', move, true); addEventListener('resize', move);
    return () => { removeEventListener('pointerdown', out, true); removeEventListener('keydown', key, true); removeEventListener('scroll', move, true); removeEventListener('resize', move); };
  }, [shown]);
  const stop = (e: React.SyntheticEvent) => e.stopPropagation(); // events pass through a portal to the row underneath
  return <>
    <button ref={btn} type="button" className={cls} title={title} aria-label={title} aria-haspopup="dialog" aria-expanded={shown} disabled={disabled} onClick={(e) => { e.stopPropagation(); e.preventDefault(); if (shown) setAt(null); else place(); }}>{face}</button>
    {at && createPortal(<div ref={box} className="w-pop" role="dialog" aria-label={title} style={{ left: at.x, top: at.y, width: Math.min(wide, innerWidth - 16) }} onClick={stop} onMouseDown={stop} onKeyDown={stop} onSubmit={stop} onDragStart={stop}>{panel(close)}</div>, document.querySelector('.app')!)}
  </>;
}

/* ---- a searchable list ---- */
export type Val = string | number | null;
export type Opt = { v: Val; n: string; i?: ReactNode; s?: string };
export function Options({ opts, on, pick, add, hint = 'Search' }: { opts: Opt[]; on: (v: Val) => boolean; pick: (v: Val) => void; add?: (s: string) => void; hint?: string }) {
  const [q, setQ] = useState(''), [at, setAt] = useState(() => Math.max(0, opts.findIndex((o) => on(o.v))));
  const s = q.trim().toLowerCase(), l = opts.filter((o) => o.n.toLowerCase().includes(s)), find = opts.length > 6 || !!add, fresh = !!add && !!s && !opts.some((o) => o.n.toLowerCase() === s);
  const list = useRef<HTMLUListElement>(null), n = l.length + (fresh ? 1 : 0);
  useEffect(() => { list.current?.querySelector('.is-at')?.scrollIntoView({ block: 'nearest' }); }, [at]);
  const take = (i: number) => { if (l[i]) pick(l[i].v); else if (fresh) { add!(q.trim()); setQ(''); } };
  return (
    <div className="w-opts" tabIndex={-1} ref={(e) => { if (e && !find && !e.contains(document.activeElement)) e.focus({ preventScroll: true }); }} onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAt((at + (e.key === 'ArrowDown' ? 1 : n - 1)) % Math.max(1, n)); } else if (e.key === 'Enter') { e.preventDefault(); take(at); } }}>
      {find && <input autoFocus value={q} placeholder={hint} aria-label={hint} onChange={(e) => { setQ(e.target.value); setAt(0); }} />}
      <ul ref={list} role="listbox">{l.map((o, i) => <li key={String(o.v)}><button type="button" role="option" tabIndex={-1} aria-selected={on(o.v)} className={i === at ? 'is-at' : ''} onPointerMove={() => i !== at && setAt(i)} onClick={() => take(i)}>{o.i}<span dir="auto">{o.n}{o.s && <small>{o.s}</small>}</span>{on(o.v) && <Icon n="check" />}</button></li>)}
        {fresh && <li><button type="button" role="option" aria-selected={false} tabIndex={-1} className={at === l.length ? 'is-at' : ''} onClick={() => take(l.length)}><Icon n="plus" /><span>Add “{q.trim()}”</span></button></li>}</ul>
      {!n && <p>{add ? 'Type a name to add one.' : 'Nothing found.'}</p>}
    </div>
  );
}
/** Actions behind the three dots. */
export type Act = { n: string; i?: string; run: () => void; bad?: boolean } | false | null | undefined | '' | 0;
export const More = ({ acts, title = 'More actions' }: { acts: Act[]; title?: string }) => { const l = acts.filter(Boolean) as Exclude<Act, false | null | undefined | '' | 0>[]; return l.length ? <Pop end wide={210} cls="w-ic" title={title} face={<Icon n="dots" />} panel={(close) => <div className="w-opts"><ul>{l.map((a) => <li key={a.n}><button type="button" className={a.bad ? 'is-bad' : ''} onClick={() => { close(); a.run(); }}>{a.i && <Icon n={a.i} />}<span>{a.n}</span></button></li>)}</ul></div>} /> : null; };

/* ---- a month to pick a day from ---- */
export function Cal({ v, pick, min }: { v: string | null; pick: (d: string | null) => void; min?: string | null }) {
  const [m, setM] = useState((v || (min && min > today() ? min : today())).slice(0, 7));
  const from = monday(`${m}-01`), shift = (n: number) => { const d = new Date(`${m}-15T12:00Z`); d.setUTCMonth(d.getUTCMonth() + n); setM(d.toISOString().slice(0, 7)); };
  return (
    <div className="w-cal">
      <header><b>{day(`${m}-01`, { month: 'long', year: 'numeric' })}</b><button type="button" className="w-ic" aria-label="Month before" onClick={() => shift(-1)}><Icon n="left" /></button><button type="button" className="w-ic" aria-label="Month after" onClick={() => shift(1)}><Icon n="right" /></button></header>
      <div className="w-cal__grid">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <small key={i}>{d}</small>)}{Array.from({ length: 42 }, (_, i) => addDays(from, i)).map((d) => <button type="button" key={d} disabled={!!min && d < min} aria-label={day(d, { day: 'numeric', month: 'long', year: 'numeric' })} aria-pressed={d === v} className={`${d.slice(0, 7) !== m ? 'is-far' : ''}${d === today() ? ' is-today' : ''}`} onClick={() => pick(d)}>{+d.slice(8)}</button>)}</div>
      <footer>{([['Today', today()], ['Tomorrow', addDays(today(), 1)], ['Next week', addDays(monday(today()), 7)]] as const).filter(([, d]) => !min || d >= min).map(([n, d]) => <button type="button" key={n} onClick={() => pick(d)}>{n}</button>)}{v && <button type="button" onClick={() => pick(null)}>Clear</button>}</footer>
    </div>
  );
}

/* ---- form fields that look like the rest ---- */
export function Choose({ name, opts, value, defaultValue = '', onChange, disabled, label, cls = '' }: { name?: string; opts: Opt[]; value?: Val; defaultValue?: Val; onChange?: (v: Val) => void; disabled?: boolean; label?: string; cls?: string }) {
  const [own, setOwn] = useState<Val>(defaultValue), v = value !== undefined ? value : own, o = opts.find((x) => String(x.v ?? '') === String(v ?? '')) || opts[0];
  return <><Pop cls={`w-choose ${cls}`} title={label} disabled={disabled} wide={260} face={<>{o?.i}<span dir="auto">{o?.n || 'Choose'}</span><Icon n="caret" /></>} panel={(close) => <Options opts={opts} on={(x) => String(x ?? '') === String(o?.v ?? '')} pick={(x) => { setOwn(x); onChange?.(x); close(); }} />} />{name && <input type="hidden" name={name} value={String(o?.v ?? '')} />}</>;
}
export function DateField({ name, value, defaultValue = '', onChange, min, label }: { name?: string; value?: string; defaultValue?: string; onChange?: (v: string) => void; min?: string; label?: string }) {
  const [own, setOwn] = useState(defaultValue), v = value !== undefined ? value : own;
  return <><Pop cls={`w-choose${v ? '' : ' is-empty'}`} title={label} wide={256} face={<><Icon n="meetings" /><span>{v ? day(v, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : 'Choose a day'}</span></>} panel={(close) => <Cal v={v || null} min={min} pick={(d) => { setOwn(d || ''); onChange?.(d || ''); close(); }} />} />{name && <input type="hidden" name={name} value={v} />}</>;
}

/* ---- text with simple marks. Built from elements, never from HTML. ---- */
function inline(s: string, names: string[], k = ''): ReactNode[] {
  const who = names.length ? `|@(?:${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length).join('|')})` : '';
  return s.split(new RegExp(`(\`[^\`]+\`|\\*\\*[^*]+\\*\\*|~~[^~]+~~|\\*[^*\\s][^*]*\\*|\\[[^\\]]+\\]\\(https?:\\/\\/[^\\s)]+\\)|https?:\\/\\/[^\\s<>()]+${who})`)).map((x, i) => {
    const key = `${k}${i}`; if (i % 2 === 0) return x;
    if (x[0] === '`') return <code key={key}>{x.slice(1, -1)}</code>;
    if (x.startsWith('**')) return <strong key={key}>{x.slice(2, -2)}</strong>;
    if (x.startsWith('~~')) return <s key={key}>{x.slice(2, -2)}</s>;
    if (x[0] === '*') return <em key={key}>{x.slice(1, -1)}</em>;
    if (x[0] === '@') return <span key={key} className="w-at">{x}</span>;
    const m = x.match(/^\[([^\]]+)\]\((.*)\)$/);
    return <a key={key} href={m ? m[2] : x} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>{m ? m[1] : x}</a>;
  });
}
export function Rich({ body, names = [], tick }: { body: string; names?: string[]; tick?: (line: number) => void }) {
  const out: ReactNode[] = [], lines = body.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], h = l.match(/^(#{1,3})\s+(.*)/);
    if (l.startsWith('```')) { const code: string[] = []; while (++i < lines.length && !lines[i].startsWith('```')) code.push(lines[i]); out.push(<pre key={i}><code>{code.join('\n')}</code></pre>); continue; }
    if (h) { const H = `h${h[1].length + 1}` as 'h2'; out.push(<H key={i}>{inline(h[2], names)}</H>); continue; }
    if (/^---+$/.test(l.trim())) { out.push(<hr key={i} />); continue; }
    if (l.startsWith('> ')) { const q: string[] = []; const at = i; for (; i < lines.length && lines[i].startsWith('> '); i++) q.push(lines[i].slice(2)); i--; out.push(<blockquote key={at}>{q.map((x, j) => <p key={j}>{inline(x, names)}</p>)}</blockquote>); continue; }
    const kind = (x: string) => (/^\s*[-*]\s+\[[ xX]\]\s/.test(x) ? 'todo' : /^\s*[-*]\s+/.test(x) ? 'ul' : /^\s*\d+[.)]\s+/.test(x) ? 'ol' : ''), k = kind(l);
    if (k) {
      const items: ReactNode[] = [], at = i;
      for (; i < lines.length && kind(lines[i]) === k; i++) { const n = i, x = lines[i]; items.push(k === 'todo' ? <li key={n} className={/\[[xX]\]/.test(x.slice(0, 12)) ? 'is-done' : ''}><input type="checkbox" checked={/\[[xX]\]/.test(x.slice(0, 12))} disabled={!tick} aria-label="Done" onClick={(e) => e.stopPropagation()} onChange={() => tick?.(n)} /><span>{inline(x.replace(/^\s*[-*]\s+\[[ xX]\]\s/, ''), names)}</span></li> : <li key={n}>{inline(x.replace(k === 'ul' ? /^\s*[-*]\s+/ : /^\s*\d+[.)]\s+/, ''), names)}</li>); }
      i--; out.push(k === 'ol' ? <ol key={at}>{items}</ol> : <ul key={at} className={k === 'todo' ? 'w-todo' : ''}>{items}</ul>); continue;
    }
    if (l.trim()) out.push(<p key={i}>{inline(l, names)}</p>);
  }
  return <div className="w-rich" dir="auto">{out}</div>;
}
/** Tick or untick a "- [ ]" line. */
export const flip = (body: string, n: number) => body.split('\n').map((l, i) => (i === n ? (/\[ \]/.test(l) ? l.replace('[ ]', '[x]') : l.replace(/\[[xX]\]/, '[ ]')) : l)).join('\n');

const TOOLS: [string, string, string, string?][] = [['Heading', 'heading', '## '], ['Bold', 'bold', '**', '**'], ['Italic', 'italic', '*', '*'], ['Code', 'code', '`', '`'], ['List', 'list', '- '], ['Checklist', 'mywork', '- [ ] '], ['Quote', 'quote', '> '], ['Link', 'link', '[', '](https://)']];
/** A writing box with a small toolbar and @names. */
export function Editor({ value, set, hint, rows = 4, max = 20000, people = [], send, focus, extra }: { value: string; set: (s: string) => void; hint?: string; rows?: number; max?: number; people?: { id: number; name: string }[]; send?: () => void; focus?: boolean; extra?: ReactNode }) {
  const ref = useRef<HTMLTextAreaElement>(null), [at, setAt] = useState<string | null>(null);
  const put = (text: string, a: number, b: number) => { set(text); requestAnimationFrame(() => { ref.current?.focus(); ref.current?.setSelectionRange(a, b); }); };
  const mark = (a: string, z = '') => {
    const e = ref.current!; let s = e.selectionStart; const n = e.selectionEnd;
    if (z) return put(value.slice(0, s) + a + value.slice(s, n) + z + value.slice(n), s + a.length, n + a.length);
    s = value.lastIndexOf('\n', s - 1) + 1; const part = value.slice(s, n).split('\n').map((l) => a + l).join('\n');
    put(value.slice(0, s) + part + value.slice(n), s + part.length, s + part.length);
  };
  const look = (e: HTMLTextAreaElement) => setAt(people.length ? e.value.slice(0, e.selectionStart).match(/(?:^|\s)@([^\s@]*)$/)?.[1] ?? null : null);
  const hits = at === null ? [] : people.filter((p) => p.name.toLowerCase().split(' ').some((w) => w.startsWith(at.toLowerCase()))).slice(0, 6);
  const name = (n: string) => { const e = ref.current!, s = e.selectionStart, b = value.slice(0, s).replace(/@[^\s@]*$/, `@${n} `); setAt(null); put(b + value.slice(s), b.length, b.length); };
  return (
    <div className="w-edit">
      {hits.length > 0 && <ul className="w-edit__who">{hits.map((p, i) => <li key={p.id}><button type="button" className={i === 0 ? 'is-at' : ''} onMouseDown={(e) => { e.preventDefault(); name(p.name); }}>{p.name}</button></li>)}</ul>}
      <textarea ref={ref} dir="auto" autoFocus={focus} value={value} rows={rows} maxLength={max} placeholder={hint} aria-label={hint} onChange={(e) => { set(e.target.value); look(e.target); }} onClick={(e) => look(e.currentTarget)} onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          if (hits.length && (e.key === 'Enter' || e.key === 'Tab')) { e.preventDefault(); name(hits[0].name); return; }
          if (e.ctrlKey || e.metaKey) { const k = e.key.toLowerCase(); if (k === 'enter') { e.preventDefault(); send?.(); } else if (k === 'b' || k === 'i') { e.preventDefault(); mark(k === 'b' ? '**' : '*', k === 'b' ? '**' : '*'); } return; }
          if (e.key === 'Enter' && !e.shiftKey) { // carry a list on
            const s = e.currentTarget.selectionStart, from = value.lastIndexOf('\n', s - 1) + 1, l = value.slice(from, s), m = l.match(/^(\s*)([-*] \[[ xX]\] |[-*] |(\d+)\. )/);
            if (m) { e.preventDefault(); if (l === m[0]) put(value.slice(0, from) + value.slice(s), from, from); else { const nx = `\n${m[1]}${m[3] ? `${+m[3] + 1}. ` : m[2].replace(/\[[xX]\]/, '[ ]')}`; put(value.slice(0, s) + nx + value.slice(s), s + nx.length, s + nx.length); } }
          }
        }} />
      <div className="w-edit__bar">{TOOLS.map(([n, i, a, z]) => <button type="button" key={n} title={n} aria-label={n} onMouseDown={(e) => e.preventDefault()} onClick={() => mark(a, z)}><Icon n={i} /></button>)}<span />{extra}</div>
    </div>
  );
}

export function saveCsv(name: string, rows: unknown[][]) {
  const cell = (v: unknown) => { const s = String(v ?? '').replace(/"/g, '""'); return `"${/^[=+\-@\t\r]/.test(s) ? "'" : ''}${s}"`; }; // the ' stops Excel from running text as a formula
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/** How far along: one thin bar, split by state. */
export const Split = ({ parts, label }: { parts: [string, number][]; label: string }) => <i className="w-split" role="img" aria-label={label}>{parts.filter(([, n]) => n > 0).map(([k, n]) => <i key={k} className={`w-fill--${k}`} style={{ flexGrow: n }} />)}</i>;
