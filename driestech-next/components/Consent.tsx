'use client';
import { useEffect, useState } from 'react';

type Choice = 'all' | 'essential' | null;
const KEY = 'dt-consent-v1';

/**
 * Cookie consent (needed for Google AdSense / Analytics, especially for EU/UK visitors).
 * Ads and analytics scripts are only injected after the visitor accepts.
 */
export default function Consent({ adsenseClient, gaId }: { adsenseClient: string; gaId: string }) {
  const [choice, setChoice] = useState<Choice>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = (localStorage.getItem(KEY) as Choice) || null;
    setChoice(saved);
    // only ask when there is something that needs consent
    if (!saved && (adsenseClient || gaId)) setOpen(true);
    const reopen = (e: Event) => { if ((e.target as HTMLElement).closest('[data-open-consent]')) setOpen(true); };
    document.addEventListener('click', reopen);
    return () => document.removeEventListener('click', reopen);
  }, [adsenseClient, gaId]);

  useEffect(() => {
    if (choice !== 'all') return;
    const add = (src: string, attrs: Record<string, string> = {}) => {
      if (document.querySelector(`script[src^="${src.split('?')[0]}"]`)) return;
      const s = document.createElement('script');
      s.async = true; s.src = src;
      Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
      document.head.append(s);
    };
    if (adsenseClient) {
      add(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`, { crossorigin: 'anonymous' });
      document.querySelectorAll('ins.adsbygoogle:not([data-adsbygoogle-status])').forEach(() => {
        try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch {}
      });
    }
    if (gaId) {
      add(`https://www.googletagmanager.com/gtag/js?id=${gaId}`);
      const w = window as any;
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer.push(arguments); };
      w.gtag('js', new Date());
      w.gtag('config', gaId, { anonymize_ip: true });
    }
  }, [choice, adsenseClient, gaId]);

  const save = (c: Exclude<Choice, null>) => { localStorage.setItem(KEY, c); setChoice(c); setOpen(false); if (c === 'essential' && choice === 'all') location.reload(); };

  if (!open) return null;
  return (
    <div className="consent" role="dialog" aria-modal="false" aria-labelledby="consent-title">
      <p className="consent__title" id="consent-title">Cookies</p>
      <p className="consent__text">
        We use essential storage to run this site. With your permission we also use cookies for analytics and ads. See our <a href="/privacy-policy">privacy policy</a>.
      </p>
      <div className="consent__actions">
        <button type="button" className="consent__btn" onClick={() => save('essential')}>Essential only</button>
        <button type="button" className="consent__btn consent__btn--primary" onClick={() => save('all')}>Accept all</button>
      </div>
    </div>
  );
}
