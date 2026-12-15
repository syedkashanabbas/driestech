import Legal from '@/components/Legal';
import { meta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = meta({ title: 'Terms of Use — Website Terms & Conditions | DriesTech', description: 'Terms of use for the DriesTech website in Karachi, Pakistan: content, intellectual property, third-party links and ads, liability and governing law.', path: '/terms' });

export default function Terms() {
  return (
    <Legal title="Terms of use" updated="15 December 2026">
      <p>By using this website you agree to these terms. If you do not agree, please do not use the site.</p>
      <h2 id="content">Website content</h2>
      <p>Content on this site, including articles, is for general information only and is not professional advice for your specific situation. Project timelines and costs mentioned are illustrative; every engagement is defined in its own written proposal or contract.</p>
      <h2 id="ip">Intellectual property</h2>
      <p>The DriesTech name, logo, design and content of this website belong to DriesTech unless stated otherwise. You may share links to our pages and quote short extracts with attribution. Ownership of software we build for clients is governed by each client contract — by default the client owns the code.</p>
      <h2 id="links">Third-party links and ads</h2>
      <p>The site may link to third-party websites or show third-party advertising. We are not responsible for their content or practices.</p>
      <h2 id="liability">Liability</h2>
      <p>We work to keep the website accurate and available but provide it “as is”, without warranties. To the extent allowed by law, DriesTech is not liable for losses arising from use of the website.</p>
      <h2 id="law">Governing law</h2>
      <p>These terms are governed by the laws of Pakistan, and the courts of Karachi have jurisdiction.</p>
      <h2 id="contact">Contact</h2>
      <p><a href={`mailto:${SITE.email}`}>{SITE.email}</a> · {SITE.phone}</p>
    </Legal>
  );
}
