import Legal from '@/components/Legal';
import { meta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = meta({ title: 'Legal Notice (Impressum) — Company Details | DriesTech', description: 'Who runs the DriesTech website: company details, contact and responsible person. Impressum for visitors from Germany.', path: '/legal-notice' });

/** Only shows facts that are filled in under `legal` in lib/site.ts. */
export default function LegalNotice() {
  const L = SITE.legal;
  const rows: [string, React.ReactNode][] = ([
    ['Business', L.registeredName || SITE.name],
    ['Legal form', L.legalForm],
    ['Represented by', SITE.founder],
    ['Address', L.address || `${SITE.city}, ${SITE.region}, Pakistan`],
    ['Email', <a key="m" href={`mailto:${SITE.email}`}>{SITE.email}</a>],
    ['Phone and WhatsApp', <a key="p" href={`tel:${SITE.phoneHref}`}>{SITE.phone}</a>],
    ['Company register', L.register],
    ['Tax or VAT number', L.taxNumber],
    ['Responsible for the content', `${SITE.founder}, address as above`],
    ['Representative in the EU', L.euRepresentative],
    ['Representative in the UK', L.ukRepresentative],
  ] as [string, React.ReactNode][]).filter(([, v]) => v);
  return (
    <Legal title="Legal notice" updated="25 December 2026">
      <p>Information about the provider of this website. For visitors from Germany: this is our Impressum.</p>
      <table><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
      <h2 id="disputes">Consumer disputes</h2>
      <p>We work with businesses. We are neither obliged nor willing to take part in dispute resolution before a consumer arbitration board.</p>
      <h2 id="content">Content and links</h2>
      <p>If something on this site is wrong or infringes your rights, tell us at <a href={`mailto:${SITE.email}`}>{SITE.email}</a> and we will look at it and remove it if needed. The owners of linked websites are responsible for their own content.</p>
      <h2 id="more">More</h2>
      <p><a href="/privacy-policy">Privacy policy</a>, <a href="/terms">terms of use</a> and <a href="/accessibility">accessibility</a>.</p>
    </Legal>
  );
}
