import Legal from '@/components/Legal';
import { meta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = meta({ title: 'Terms of Use — Website Terms & Conditions | DriesTech', description: 'Terms of use for the DriesTech website: content, the AI assistant, project previews, intellectual property, liability and governing law.', path: '/terms' });

export default function Terms() {
  return (
    <Legal title="Terms of use" updated="25 December 2026">
      <p>These terms cover the use of this website. They are not a contract for a project: every project has its own written agreement, signed by both sides, and that agreement comes first if the two ever differ.</p>
      <h2 id="content">Website content</h2>
      <p>Articles and pages here are general information, not advice for your particular situation. Timelines and costs we mention are examples. Nothing on this site is a binding offer.</p>
      <h2 id="previews">Project builder and previews</h2>
      <p>The project builder shows an example picture of what a product could look like, with invented names, prices and numbers. Sending us a brief is free, and neither you nor we are committed to anything by it.</p>
      <h2 id="ai">The AI assistant</h2>
      <p>DRIX is an AI system. Its answers can be incomplete or wrong, so please check anything important with a person on our team. A price, date or promise from DRIX does not bind us until a person confirms it in writing. Do not enter confidential information, and do not try to misuse it, overload it or make it produce unlawful content. It is meant for adults.</p>
      <h2 id="meetings">Meetings</h2>
      <p>A call you book here is free. We confirm it by phone, WhatsApp or email, and either side can move or cancel it.</p>
      <h2 id="ip">Intellectual property</h2>
      <p>The DriesTech name, logo, design and content of this website belong to DriesTech unless stated otherwise. You may share links to our pages and quote short extracts with attribution. Client names and logos belong to their owners. Who owns software we build is set in each client contract; by default the client owns the code.</p>
      <h2 id="links">Third-party links and ads</h2>
      <p>The site may link to other websites or show third-party advertising. We do not control them and are not responsible for their content or practices.</p>
      <h2 id="use">Fair use of the site</h2>
      <p>Please do not attack the site, try to get into areas that are not public, send spam through the forms or copy the site as a whole.</p>
      <h2 id="liability">Liability</h2>
      <p>We work to keep the website accurate and available but provide it free of charge and “as is”. As far as the law allows, we are not liable for losses from using it.</p>
      <p>Nothing in these terms limits liability that cannot be limited by law. That includes death or personal injury caused by negligence, fraud, and, where German law applies, intent, gross negligence, injury to life, body or health, and product liability.</p>
      <h2 id="law">Governing law</h2>
      <p>These terms are governed by the laws of Pakistan, and the courts of Karachi have jurisdiction. If you use the site as a consumer, you keep the protection of the mandatory laws of the country where you live, and you can also go to the courts there.</p>
      <h2 id="contact">Contact</h2>
      <p><a href={`mailto:${SITE.email}`}>{SITE.email}</a>, {SITE.phone}. Company details: <a href="/legal-notice">legal notice</a>.</p>
    </Legal>
  );
}
