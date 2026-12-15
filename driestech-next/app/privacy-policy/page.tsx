import Legal from '@/components/Legal';
import { meta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = meta({ title: 'Privacy Policy — Data, Cookies & Ads | DriesTech', description: 'How DriesTech collects, uses and protects personal data, and how cookies, analytics and advertising work on this website.', path: '/privacy-policy' });

export default function Privacy() {
  return (
    <Legal title="Privacy policy" updated="15 December 2026">
      <p>This policy explains what personal data DriesTech (“we”, “us”), based in Karachi, Pakistan, collects through this website and how we use it. Questions: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      <h2 id="what-we-collect">What we collect</h2>
      <ul>
        <li><strong>Contact form:</strong> your name, email, company, project details and anything else you choose to send. The form is processed by our hosting or form provider (such as Vercel, Netlify or Web3Forms) and delivered to us by email.</li>
        <li><strong>Email, phone and WhatsApp:</strong> the details you share when you contact us directly.</li>
        <li><strong>Technical data:</strong> standard server logs (IP address, browser, pages requested) kept by our hosting provider for security and reliability.</li>
        <li><strong>Cookies:</strong> only if you accept them in the cookie banner (see below).</li>
      </ul>
      <h2 id="how-we-use-it">How we use it</h2>
      <p>To reply to enquiries, prepare proposals, deliver and support projects, keep the website secure, and — with your consent — understand how the site is used and show advertising. We do not sell your personal data.</p>
      <h2 id="cookies">Cookies, analytics and advertising</h2>
      <p>Essential storage remembers your cookie choice. If you click “Accept all”, we may load Google Analytics to measure visits and Google AdSense to show ads.</p>
      <ul>
        <li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
        <li>Google’s use of advertising cookies enables it and its partners to serve ads to you based on your visits to this and/or other sites on the Internet.</li>
        <li>You may opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a>, or opt out of third-party vendors’ cookies at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info</a>.</li>
        <li>Learn how Google uses data at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">policies.google.com/technologies/partner-sites</a>.</li>
      </ul>
      <p>You can change your choice at any time with the “Cookie settings” link in the footer.</p>
      <h2 id="sharing">Who we share data with</h2>
      <p>Service providers that help us run the website and our business (hosting, email, analytics and advertising when consented), and authorities when required by law.</p>
      <h2 id="retention">How long we keep it</h2>
      <p>Enquiries are kept for up to 24 months unless they lead to a project, in which case we keep project records for as long as needed for the contract, support and legal obligations.</p>
      <h2 id="your-rights">Your rights</h2>
      <p>You can ask us to access, correct or delete your personal data, or to stop contacting you, by emailing <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. If you are in the EU or UK you also have the rights given by the GDPR, including the right to complain to your local data protection authority.</p>
      <h2 id="changes">Changes</h2>
      <p>We may update this policy; the date at the top shows the latest version.</p>
    </Legal>
  );
}
