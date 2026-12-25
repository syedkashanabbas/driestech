'use client';
import { useState } from 'react';

const DAY: [string, string, string, string][] = [
  ['9:00', '47 unread WhatsApp messages', 'Messages answered', '3 need you'],
  ['11:30', 'Stock: count it again?', 'Stock, all outlets', 'Live'],
  ['14:00', 'Copy orders into Excel', 'Orders saved', 'Automatic'],
  ['17:00', 'Who has not paid yet?', 'Payment reminders', 'Sent'],
  ['21:00', 'Still doing the report', 'Daily report', 'Ready at 6'],
];

/** One working day, before and after. Drag anywhere on it, or use the arrow keys. */
export default function BeforeAfter() {
  const [x, setX] = useState(52);
  return (
    <div className="ba" style={{ '--x': `${x}%` } as React.CSSProperties}>
      <div className="ba__side ba__side--after">
        <p className="ba__h">With your own system</p>
        <ul>{DAY.map(([t, , a, s]) => <li key={t}><time>{t}</time><span>{a}</span><em>{s}</em></li>)}</ul>
      </div>
      <div className="ba__side ba__side--before">
        <p className="ba__h">Today</p>
        <ul>{DAY.map(([t, b]) => <li key={t}><time>{t}</time><span>{b}</span></li>)}</ul>
      </div>
      <span className="ba__bar" aria-hidden="true"><b>↔</b></span>
      <input type="range" min={0} max={100} step={0.5} value={x} onChange={(e) => setX(+e.target.value)} aria-label="Compare the day before and after" aria-valuetext={x > 60 ? 'Mostly before' : x < 40 ? 'Mostly after' : 'Half and half'} />
    </div>
  );
}
