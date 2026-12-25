'use client';
import { useEffect, useRef } from 'react';

/** DRIX's face as a small drawing. The eyes follow the pointer; `closed` shuts them (password fields). */
export default function DrixFace({ closed = false, className = '' }: { closed?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
      el.style.setProperty('--ex', `${((dx / d) * k * 5).toFixed(1)}px`);
      el.style.setProperty('--ey', `${((dy / d) * k * 4).toFixed(1)}px`);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
  return (
    <svg ref={ref} className={`drix-face${closed ? ' is-closed' : ''} ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 8v14" stroke="#f5f3ec" strokeWidth="5" /><circle cx="50" cy="9" r="7" fill="#c9f45b" />
      <rect x="4" y="44" width="12" height="24" rx="4" fill="#c9f45b" /><rect x="84" y="44" width="12" height="24" rx="4" fill="#c9f45b" />
      <rect x="11" y="21" width="78" height="68" rx="18" fill="#f5f3ec" /><rect x="19" y="31" width="62" height="48" rx="11" fill="#062a1d" />
      <g className="drix-face__eyes" fill="#c9f45b"><rect x="31" y="42" width="12" height="15" rx="5" /><rect x="57" y="42" width="12" height="15" rx="5" /></g>
      <path d="M39 66q11 8 22 0" fill="none" stroke="#c9f45b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
