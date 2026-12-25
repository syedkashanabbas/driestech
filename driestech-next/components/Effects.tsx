'use client';
import { useEffect } from 'react';

/** Loads the animation / interaction layer once in the browser (every page is a full static page load). */
export default function Effects() {
  useEffect(() => {
    if (/^\/(login|dashboard|start|join)/.test(location.pathname)) { document.documentElement.classList.add('fx-ready'); return; } // plain screens, no animation code to download
    import('@/lib/effects/main.js').catch(() => {
      // effects failed (very old browser): show content without animations
      document.documentElement.classList.remove('js');
      const l = document.querySelector<HTMLElement>('.loader');
      if (l) l.style.display = 'none';
    });
  }, []);
  return null;
}
