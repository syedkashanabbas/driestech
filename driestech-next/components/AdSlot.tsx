import { SITE } from '@/lib/site';

/**
 * Google AdSense slot. Renders nothing until NEXT_PUBLIC_ADSENSE_CLIENT is set,
 * so the site stays clean before AdSense approval. The box reserves its height to avoid layout shift.
 * Create ad units in AdSense and pass their slot id, e.g. <AdSlot slot="1234567890" />.
 */
export default function AdSlot({ slot = '', format = 'auto', label = 'Advertisement' }: { slot?: string; format?: string; label?: string }) {
  if (!SITE.adsenseClient) return null;
  return (
    <aside className="ad" aria-label={label}>
      <span className="ad__label">{label}</span>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={SITE.adsenseClient}
        {...(slot ? { 'data-ad-slot': slot } : {})}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
