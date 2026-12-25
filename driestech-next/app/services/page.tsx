import Page from '@/components/Page';
import { Hero, SectionHead, LinkArrow, JsonLd } from '@/components/ui';
import { TECH } from '@/lib/content';
import { getServices } from '@/lib/md';
import ServiceStory from '@/components/ServiceStory';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Software Development Services in Karachi & Pakistan | DriesTech',
  description: 'Custom software development, CRM and ERP systems, web and mobile apps, e-commerce, AI automation, DevOps and IT consulting from DriesTech in Karachi, Pakistan.',
  path: '/services',
});

export default function Services() {
  const services = getServices();
  return (
    <Page page="services">
      <JsonLd data={graph(
        crumbsLd([{ name: 'Services', path: '/services' }]),
        { '@type': 'ItemList', name: 'DriesTech services', itemListElement: services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/services/${s.slug}`), name: s.title })) },
      )} />
      <Hero
        h1={['Our', 'services']}
        lead="Everything you need to design, build, launch and run software."
        note={<p>Custom software, CRM systems, website and full-stack development, e-commerce, automations, DevOps, IoT and IT consulting. One team, one codebase you own, from first workshop to long-term support.</p>}
        breadcrumb={[{ href: '/services', label: 'Services' }]}
      />
      <ServiceStory label="Core services" />
      {services.length > 0 && (
        <section className="section section--paper" aria-labelledby="all-title">
          <SectionHead title={['Every', 'service']} id="all-title">
            <p className="note">Pick a service to see what is included, how we work and typical timelines.</p>
            <LinkArrow href="/contact">Not sure? Ask us</LinkArrow>
          </SectionHead>
          <ol className="svc-list">
            {services.map((s, i) => (
              <li key={s.slug}>
                <a className="svc-list__row" href={`/services/${s.slug}`}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="t">{s.title}</span>
                  <span className="d">{s.intro}</span>
                  <span className="a" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section className="section" aria-labelledby="tech-title">
        <SectionHead title={['Our', 'tech stack']} id="tech-title">
          <p className="lead serif text-volt">Future-proof technologies. Maintainable code.</p>
        </SectionHead>
        <div className="tech">
          {TECH.map(([t, c, d]) => <div className="tech__item" data-reveal="" key={t}><small>{c}</small><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </section>
    </Page>
  );
}
