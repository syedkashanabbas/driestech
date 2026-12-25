import { notFound } from 'next/navigation';
import Page from '@/components/Page';
import { Hero, SectionHead, Accordion, LinkArrow, JsonLd } from '@/components/ui';
import { getService, getServices, getPosts, fmtDate } from '@/lib/md';
import AgentDemo from '@/components/AgentDemo';
import { Img } from '@/components/ui';
import { WORK, slugify, workAlt } from '@/lib/content';
import { meta, graph, crumbsLd, faqLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() {
  return getServices().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = getService((await params).slug);
  if (!s) return {};
  return meta({ title: s.metaTitle, description: s.description, path: `/services/${s.slug}`, image: `/og/services-${s.slug}.jpg`, keywords: [s.keyword, ...s.tags] });
}

const split = (t: string) => {
  const w = t.split(' ');
  if (w.length < 2) return [t];
  const mid = Math.ceil(w.length / 2);
  return [w.slice(0, mid).join(' '), w.slice(mid).join(' ')];
};

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getService((await params).slug);
  if (!s) notFound();
  // posts that link to this service first, then posts sharing a tag
  const all = getPosts();
  const linked = all.filter((p) => p.html.includes(`/services/${s.slug}"`));
  const tagged = all.filter((p) => !linked.includes(p) && p.tags.some((t) => s.tags.includes(t)));
  const reading = [...linked, ...tagged].slice(0, 3);
  const others = getServices().filter((o) => o.slug !== s.slug).slice(0, 4);
  const url = `/services/${s.slug}`;
  return (
    <Page page="services">
      <JsonLd data={graph(
        { '@type': 'Service', '@id': abs(url + '#service'), name: s.title, serviceType: s.title, description: s.description, url: abs(url), provider: { '@id': abs('/#org') }, areaServed: [{ '@type': 'Country', name: 'Pakistan' }, 'Worldwide'] },
        crumbsLd([{ name: 'Services', path: '/services' }, { name: s.title, path: url }]),
        ...(s.faqs.length ? [faqLd(s.faqs)] : []),
      )} />
      <Hero
        shape={s.slug === 'ai-agents' ? 'robot' : undefined}
        h1={split(s.title)}
        lead={s.intro}
        note={<><p>{s.description}</p>{s.tags.length > 0 && <ul className="tags tags--hero">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>}</>}
        extra={<div className="hero-links" data-hero-fade="">{s.slug === 'ai-agents' && <button type="button" className="ask-drix" data-drix-open="">Talk to DRIX, our robot</button>}<LinkArrow href="/contact#project">Get a free quote</LinkArrow><LinkArrow href="/work">See our work</LinkArrow></div>}
        breadcrumb={[{ href: '/services', label: 'Services' }, { href: url, label: s.title }]}
      />
      {s.slug === 'ai-agents' && (
        <>
          <section className="section section--ink" aria-labelledby="demo-title">
            <SectionHead title={['Watch an', 'AI agent work']} id="demo-title">
              <p className="lead serif text-volt">Messages arrive in a WhatsApp group. The agent reads each one and fills the price board and the lead list — no one has to scroll.</p>
            </SectionHead>
            <AgentDemo />
          </section>
          <section className="section" aria-labelledby="aiwork-title">
            <SectionHead title={['AI agents', 'we have built']} id="aiwork-title">
              <LinkArrow href="/work" className="text-volt">All case studies</LinkArrow>
            </SectionHead>
            <div className="work-grid">
              {WORK.filter((w) => w.cat.startsWith('AI ')).map((w) => (
                <a className="work-card" href={`/work/${slugify(w.title)}`} data-reveal="" key={w.title}>
                  <div className="work-card__media"><Img name={w.img} alt={workAlt(w)} /></div>
                  <div className="work-card__meta"><h3 className="work-card__title">{w.title}</h3><span className="work-card__cat">{w.cat}</span></div>
                  <p>{w.desc}</p>
                </a>
              ))}
            </div>
          </section>
        </>
      )}
      <section className="section section--paper">
        <article className="prose pad" dangerouslySetInnerHTML={{ __html: s.html }} />
      </section>
      {s.faqs.length > 0 && (
        <section className="section section--volt" aria-labelledby="faq-title">
          <SectionHead title={['Questions', 'answered']} id="faq-title"><p className="note">What clients usually ask before starting a {s.title.toLowerCase()} project.</p></SectionHead>
          <Accordion items={s.faqs.map((f) => [f.q, f.a])} />
        </section>
      )}
      {reading.length > 0 && (
        <section className="section section--paper" aria-labelledby="reading-title">
          <SectionHead title={['Related', 'reading']} id="reading-title"><LinkArrow href="/blog">All articles</LinkArrow></SectionHead>
          <div className="post-grid">
            {reading.map((r) => (
              <a className="post-card" href={`/blog/${r.slug}`} key={r.slug}>
                <div className="post-card__media"><img src={r.cover} alt="" width={1600} height={900} loading="lazy" decoding="async" /></div>
                <p className="post-card__meta">{fmtDate(r.date)} · {r.readingMinutes} min read</p>
                <h3 className="post-card__title">{r.title}</h3>
              </a>
            ))}
          </div>
        </section>
      )}
      <section className="section" aria-labelledby="more-title">
        <SectionHead title={['More', 'services']} id="more-title"><LinkArrow href="/services" className="text-volt">All services</LinkArrow></SectionHead>
        <ol className="svc-list">
          {others.map((o, i) => (
            <li key={o.slug}><a className="svc-list__row" href={`/services/${o.slug}`}><span className="n">{String(i + 1).padStart(2, '0')}</span><span className="t">{o.title}</span><span className="d">{o.intro}</span><span className="a" aria-hidden="true">→</span></a></li>
          ))}
        </ol>
      </section>
    </Page>
  );
}
