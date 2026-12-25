import Legal from '@/components/Legal';
import { meta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = meta({ title: 'Privacy Policy — Data, AI Chat & Your Rights | DriesTech', description: 'What personal data DriesTech collects, why, who receives it, how long we keep it, and your rights in the EU, UK, USA, UAE and Pakistan.', path: '/privacy-policy' });

const mail = <a href={`mailto:${SITE.email}`}>{SITE.email}</a>;
export default function Privacy() {
  const L = SITE.legal;
  return (
    <Legal title="Privacy policy" updated="25 December 2026">
      <p>This policy covers this website and the enquiries you send through it. The controller, meaning the business that decides how your data is used, is {L.registeredName || SITE.name}, run by {SITE.founder}, {L.address || `${SITE.city}, ${SITE.region}, Pakistan`}. For anything about your data, write to {mail}. Full company details are on the <a href="/legal-notice">legal notice</a> page.</p>

      <h2 id="short">The short version</h2>
      <ul>
        <li>You can read the whole site without giving us your name or email address.</li>
        <li>If you write to us, book a call, build a brief or chat, we keep what you send so we can answer you.</li>
        <li>We do not sell your personal data, and we do not share it for targeted advertising unless you switch advertising cookies on.</li>
        <li>You can ask for a copy or for deletion at any time.</li>
      </ul>

      <h2 id="what-we-collect">What we collect and why</h2>
      <table>
        <thead><tr><th>Data</th><th>What we use it for</th><th>Legal basis (EU and UK)</th></tr></thead>
        <tbody>
          <tr><td>Contact form, project builder and meeting calendar: name, email or phone, company, project details, chosen time, and the advert or link that brought you here if its address says so</td><td>To answer you, prepare a proposal and hold the meeting</td><td>Steps you asked for before a contract, Art. 6(1)(b) GDPR. For a company contact, our legitimate interest in answering business enquiries, Art. 6(1)(f)</td></tr>
          <tr><td>Chats with DRIX, our AI assistant</td><td>To answer you, follow up if you ask us to, and improve the answers</td><td>Art. 6(1)(b), and our legitimate interest in a useful and safe assistant, Art. 6(1)(f)</td></tr>
          <tr><td>Technical logs: IP address, browser, pages requested, approximate country. For spam limits we keep only a scrambled (hashed) form of your IP address</td><td>To deliver the site, keep it secure and stop abuse</td><td>Legitimate interest in a secure website, Art. 6(1)(f)</td></tr>
          <tr><td>Analytics and advertising cookies</td><td>To measure visits and show ads</td><td>Only with your consent, Art. 6(1)(a)</td></tr>
        </tbody>
      </table>
      <p>You do not have to give us any of this. Without a way to reach you, though, we cannot reply. Please do not send health data, ID numbers, card details or passwords through this site.</p>

      <h2 id="drix">DRIX, our AI assistant</h2>
      <p>DRIX is software, not a person, and its answers can be wrong. To write an answer, your messages are sent to Google’s Gemini API. On the free plan of that service, Google may use the content to improve its products and people may review it. Visitors we recognise as being in the European Economic Area, Switzerland or the United Kingdom are answered from our own prepared guide instead, and their messages are not sent to Google, unless we use Google’s paid plan, under which Google says it does not use the content to improve its products.</p>
      <p>DRIX makes no decisions with legal or similarly important effects for you. The chat is meant for adults. If you prefer a person, use <a href={SITE.whatsapp} target="_blank" rel="noopener">WhatsApp</a>, email or the <a href="/contact">contact form</a>.</p>

      <h2 id="cookies">Cookies and browser storage</h2>
      <table>
        <thead><tr><th>Name</th><th>What it does</th><th>Lasts</th></tr></thead>
        <tbody>
          <tr><td>dt-consent-v1</td><td>Remembers your cookie choice</td><td>Until you clear it</td></tr>
          <tr><td>dt-visited, dt-wipe</td><td>Page animations, so the intro does not repeat on every page</td><td>Until you close the tab</td></tr>
          <tr><td>dt-drix</td><td>Keeps your chat open while you move between pages</td><td>Until you close the tab</td></tr>
          <tr><td>dt-session</td><td>Keeps our own team signed in to the dashboard. Visitors never get it</td><td>Until sign-out or expiry</td></tr>
          <tr><td>Google Analytics, Google AdSense</td><td>Measurement and advertising. Loaded only after you accept them, if we use them at all</td><td>Set by Google</td></tr>
        </tbody>
      </table>
      <p>Saying no is as easy as saying yes, and nothing on the site stops working. Change your mind any time with “Cookie settings” in the footer. If your browser sends a Global Privacy Control signal, we treat it as a no.</p>
      <p>If you accept advertising cookies, third-party vendors, including Google, use cookies to show ads based on your visits to this and other websites. You can switch off personalised ads in <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a> or at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info</a>. See also <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses data from sites like ours</a>.</p>

      <h2 id="sharing">Who receives your data</h2>
      <ul>
        <li><strong>Vercel</strong> hosts this website.</li>
        <li><strong>Supabase</strong> hosts our database of enquiries, meetings and chats.</li>
        <li><strong>Google</strong> writes the AI answers, as described above, and provides our email.</li>
        <li><strong>Web3Forms</strong> delivers the contact form, project briefs and call bookings to our inbox.</li>
        <li><strong>WhatsApp (Meta)</strong>, if you choose to write to us there.</li>
        <li>Authorities, where a law that applies to us requires it.</li>
      </ul>

      <h2 id="transfers">Data in other countries</h2>
      <p>We work from Pakistan and our providers work from several countries, including the United States. The European Commission and the UK government have not decided that Pakistan gives the same protection as their own law. When you write to us yourself, the transfer is needed to answer your request (Art. 49(1)(b) GDPR). For our providers we rely on the data protection terms they offer, such as standard contractual clauses. Ask us if you want to know more about a particular provider.</p>

      <h2 id="retention">How long we keep it</h2>
      <p>Enquiries, meetings and chats: up to 24 months after our last contact. If we work together, project records stay for as long as the contract, support and tax law require. Spam-limit records: a few days.</p>

      <h2 id="your-rights">Your rights</h2>
      <p>Wherever you live, you can ask us to show you your data, correct it, delete it, give you a copy, or stop contacting you. Write to {mail}. We answer within one month and it costs nothing. We may ask a question to be sure it is really you.</p>

      <h3 id="eu-uk">European Economic Area, Switzerland and United Kingdom</h3>
      <p>You have the rights of access, correction, deletion, restriction and portability. <strong>You can object at any time to anything we do on the basis of legitimate interest</strong>, and withdraw a consent for the future. You can complain to the data protection authority where you live or work. In the UK that is the <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener">Information Commissioner’s Office</a>; please tell us first if you can, so that we can put it right.</p>
      {(L.euRepresentative || L.ukRepresentative) && <p>{L.euRepresentative && <>Our representative in the EU: {L.euRepresentative}. </>}{L.ukRepresentative && <>Our representative in the UK: {L.ukRepresentative}.</>}</p>}

      <h3 id="usa">United States</h3>
      <p>In the last 12 months we collected contact details, internet activity (logs) and the content of messages, from you directly and for the purposes in the table above. We do not sell personal information. We do not share it for cross-context behavioural advertising unless you accept advertising cookies. Many states, including California, give residents the right to know, correct, delete and opt out, and not to be treated worse for using these rights. We offer them to everyone. An authorised agent can write for you. We honour Global Privacy Control signals; we do not respond to the older “Do Not Track” setting because there is no common standard for it.</p>

      <h3 id="uae">United Arab Emirates</h3>
      <p>For visitors in the UAE we follow the principles of Federal Decree-Law No. 45 of 2021 on the protection of personal data: we use your data for the purposes above, keep it secure, and you can ask for access, correction, deletion, restriction or a copy, and withdraw a consent.</p>

      <h3 id="pakistan">Pakistan</h3>
      <p>We give visitors in Pakistan the same rights as everyone else.</p>

      <h2 id="security">Security</h2>
      <p>The site uses encrypted connections, the database can only be reached by our server, and only our team can sign in to see enquiries. No system is perfect. If a breach puts you at risk, we will tell you and the authorities as the law requires.</p>

      <h2 id="children">Children</h2>
      <p>This is a website for businesses. It is not meant for anyone under 18, and we do not knowingly collect data from children.</p>

      <h2 id="clients">Data inside client projects</h2>
      <p>When we build or run software for a client, the client decides how the data in it is used, and we act on their instructions under a separate contract. Please ask that business about its own privacy policy.</p>

      <h2 id="changes">Changes</h2>
      <p>If we change this policy, the date at the top changes too. If a change matters to people who already gave us data, we will tell them.</p>
    </Legal>
  );
}
