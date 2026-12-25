import Page from '@/components/Page';
import { Hero, SectionHead, Accordion, LinkArrow, JsonLd } from '@/components/ui';
import { FAQ } from '@/lib/content';
import { meta, graph, crumbsLd, faqLd } from '@/lib/seo';
import { SITE, abs } from '@/lib/site';

export const metadata = meta({
  title: 'Contact DriesTech — Start Your Software Project in Karachi',
  description: 'Contact DriesTech in Karachi to start your custom software, CRM, website or mobile app project. Email driestech@gmail.com or call +92 314 0300572.',
  path: '/contact',
});

export default function Contact() {
  return (
    <Page page="contact">
      <JsonLd data={graph(
        { '@type': 'ContactPage', name: 'Contact DriesTech', url: abs('/contact'), about: { '@id': abs('/#org') } },
        crumbsLd([{ name: 'Contact', path: '/contact' }]),
        faqLd(FAQ.map(([q, a]) => ({ q, a }))),
      )} />
      <Hero
        h1={['Let’s', 'talk']}
        lead="Tell us what you want to build. We reply within one working day."
        note={<p><a href={`mailto:${SITE.email}`}>{SITE.email}</a><br /><a href={`tel:${SITE.phoneHref}`}>{SITE.phone}</a><br />Karachi, Sindh, Pakistan</p>}
        extra={<div className="hero-links" data-hero-fade=""><LinkArrow href={SITE.whatsapp}>WhatsApp us</LinkArrow><LinkArrow href={SITE.social.linkedin}>LinkedIn</LinkArrow></div>}
        breadcrumb={[{ href: '/contact', label: 'Contact' }]}
      />
      <section className="section section--ink" id="project" aria-labelledby="form-title">
        <SectionHead title={['Start a', 'project']} id="form-title">
          <p className="lead serif text-volt">Your ideas are welcome. The more you tell us, the better our first answer.</p>
        </SectionHead>
        <form className="form" name="project" data-web3forms={SITE.web3formsKey || undefined} data-email={SITE.email} data-whatsapp={SITE.whatsapp} data-netlify-forms={process.env.NEXT_PUBLIC_NETLIFY_FORMS || undefined} method="POST" data-netlify="true" data-netlify-honeypot="company_url" action="/contact?sent=1#project">
          <input type="hidden" name="form-name" value="project" />
          <p className="sr-only"><label>Leave empty <input name="company_url" tabIndex={-1} autoComplete="off" /></label></p>
          <div className="field"><label htmlFor="f-name">Your name</label><input id="f-name" name="name" autoComplete="name" placeholder="Jane Doe" required /></div>
          <div className="field"><label htmlFor="f-email">Email</label><input id="f-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></div>
          <div className="field"><label htmlFor="f-company">Company</label><input id="f-company" name="company" autoComplete="organization" placeholder="Company name" /></div>
          <div className="field"><label htmlFor="f-type">Project type</label><select id="f-type" name="type">{['Custom software', 'CRM / ERP', 'Website', 'Mobile app', 'E-commerce', 'AI / automation', 'DevOps / IoT', 'Something else'].map((o) => <option key={o}>{o}</option>)}</select></div>
          <div className="field"><label htmlFor="f-budget">Budget (USD)</label><select id="f-budget" name="budget">{['Under $2k', '$2k – $5k', '$5k – $15k', '$15k+', 'Not sure yet'].map((o) => <option key={o}>{o}</option>)}</select></div>
          <div className="field"><label htmlFor="f-time">Timeline</label><select id="f-time" name="timeline">{['ASAP', '1 – 3 months', '3 – 6 months', 'Flexible'].map((o) => <option key={o}>{o}</option>)}</select></div>
          <div className="field field--full"><label htmlFor="f-msg">About the project</label><textarea id="f-msg" name="message" rows={4} placeholder="What should it do, who uses it, what exists today?" required /></div>
          <button className="btn-big" type="submit"><span>Send it</span><span aria-hidden="true">→</span></button>
          <p className="form-privacy">We use your details only to answer you. <a href="/privacy-policy">Privacy policy</a></p>
          <p className="form-status" role="status" aria-live="polite" />
        </form>
      </section>
      <section className="section section--sage" id="careers" aria-labelledby="careers-title">
        <SectionHead title={['Join', 'the team']} id="careers-title">
          <p className="lead serif">Laravel, Flutter, React or design — if you care about craft, we want to hear from you.</p>
          <LinkArrow href={`mailto:${SITE.email}?subject=Careers%20at%20DriesTech`}>Send your CV</LinkArrow>
        </SectionHead>
      </section>
      <section className="section section--volt" aria-labelledby="faq-title">
        <SectionHead title={['FAQ']} id="faq-title"><p className="note">Quick answers to what most clients ask first.</p></SectionHead>
        <Accordion items={FAQ} />
      </section>
    </Page>
  );
}
