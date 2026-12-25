import Legal from '@/components/Legal';
import { meta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = meta({ title: 'Accessibility — Using This Website | DriesTech', description: 'How the DriesTech website supports keyboards, screen readers and reduced motion, what is not perfect yet, and how to reach a person.', path: '/accessibility' });

export default function Accessibility() {
  return (
    <Legal title="Accessibility" updated="25 December 2026">
      <p>We want everyone to be able to use this website. Our target is level AA of the Web Content Accessibility Guidelines (WCAG) 2.2. We test it ourselves; it has not been audited by an outside expert, so we do not claim full conformance.</p>
      <h2 id="works">What works</h2>
      <ul>
        <li>Menus, forms, the project builder, the chat and the booking calendar work with a keyboard.</li>
        <li>If your device is set to reduce motion, the opening story, the 3D scenes and the moving effects are switched off.</li>
        <li>The opening story can be skipped with any key, click, tap or scroll.</li>
        <li>Text can be enlarged in the browser, and form fields have written labels or names for screen readers.</li>
      </ul>
      <h2 id="limits">What is not perfect yet</h2>
      <ul>
        <li>The 3D scenes and the phone preview in the project builder are pictures. Screen readers skip them; the text beside them says what matters.</li>
        <li>Some pages have a lot of movement while scrolling unless reduced motion is switched on.</li>
      </ul>
      <h2 id="help">Something in your way?</h2>
      <p>Write to <a href={`mailto:${SITE.email}?subject=Accessibility`}>{SITE.email}</a> or call {SITE.phone}. Tell us the page and what went wrong. We reply within one working day and will give you the information in another way if you need it.</p>
    </Legal>
  );
}
