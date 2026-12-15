import Page from '@/components/Page';
import { Hero, Stack, Rest, SectionHead, LinkArrow, Img, JsonLd } from '@/components/ui';
import { SERVICES_STACK, CAPS, WORK, PRINCIPLES, CLIENTS, slugify, workAlt } from '@/lib/content';
import { getPosts, fmtDate } from '@/lib/md';
import { meta, graph } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Software House in Karachi — Custom Software & Apps | DriesTech',
  description: 'DriesTech is a software house in Karachi building custom software, CRM and ERP systems, websites, mobile apps and AI automation for SMEs across Pakistan.',
  path: '/',
  keywords: ['software house in Karachi', 'software company in Karachi', 'software house in Pakistan', 'IT company Karachi', 'custom software development Pakistan', 'CRM development Karachi', 'web development company Karachi', 'mobile app development Pakistan'],
});

export default function Home() {
  const posts = getPosts().slice(0, 3);
  return (
    <Page page="home">
      <JsonLd data={graph({ '@type': 'WebPage', '@id': abs('/#page'), url: abs('/'), name: 'DriesTech — Software House in Karachi', isPartOf: { '@id': abs('/#website') }, about: { '@id': abs('/#org') } })} />
      <Hero
        kicker="Software house in Karachi"
        h1={['Software', 'that moves', 'business']}
        lead="Custom software, CRMs and apps — scalable, extensible and fully owned by you."
        note={<p>DriesTech is a software house and IT consulting company in Karachi, Pakistan. For growing SMEs and B2B teams we design and build high-performance systems that automate repetitive work. Every project is delivered milestone by milestone, with continuous code access and strict automated testing. <strong>We are your full-service partner.</strong></p>}
        extra={
          <>
            <div className="hero-links" data-hero-fade="">
              <LinkArrow href="/contact">Let’s talk</LinkArrow>
              <LinkArrow href="/work">How we’ve helped</LinkArrow>
            </div>
            <div className="hero-mark" aria-hidden="true"><img src="/brand/mark-volt.webp" alt="" width={240} height={231} fetchPriority="high" /></div>
          </>
        }
      />
      <section className="marquee-wrap" aria-label="Companies we have worked with">
        <p className="eyebrow pad marquee-label">Companies we have worked with</p>
        <div className="marquee"><div className="marquee__track">{[...CLIENTS, ...CLIENTS].map((c, i) => <span key={i} aria-hidden={i >= CLIENTS.length || undefined}>{c}</span>)}</div></div>
      </section>
      <Stack items={SERVICES_STACK} label="Services" />
      <Rest title={['What', 'DriesTech', 'can do', 'for you']} rows={CAPS} id="caps-title" />
      <section className="section section--ink" aria-labelledby="work-title">
        <SectionHead title={['Proof', 'of work']} id="work-title">
          <p className="lead serif text-volt" data-words="">What is a promise without proof of work?</p>
          <LinkArrow href="/work" className="text-volt">All case studies</LinkArrow>
        </SectionHead>
        <div className="hclip">
        <div className="work-grid work-grid--h" data-hgallery="">
          {WORK.map((w, i) => (
            <a className="work-card" href={`/work/${slugify(w.title)}`} data-reveal="" key={w.title}>
              <span className="work-card__n">{String(i + 1).padStart(2, '0')}</span>
              <div className="work-card__media"><Img name={w.img} alt={workAlt(w)} /></div>
              <div className="work-card__meta"><h3 className="work-card__title">{w.title}</h3><span className="work-card__cat">{w.cat}{w.place ? ` · ${w.place}` : ''}</span></div>
              <p>{w.desc}</p>
            </a>
          ))}
          <a className="work-card work-card--all" href="/work" data-wipe="Work">
            <span className="work-card__all-title display">All case studies</span>
            <span className="work-card__all-arrow" aria-hidden="true">→</span>
          </a>
        </div>
        </div>
      </section>
      <section className="section section--volt" aria-labelledby="diff-title">
        <SectionHead title={['The DriesTech', 'difference']} id="diff-title">
          <p className="note">We design, build and audit applications. From architecture and integrations to documentation, we help you own and maintain the software your business relies on.</p>
        </SectionHead>
        <div className="principles">
          {PRINCIPLES.map(([t, d], i) => (
            <div className="principle" data-reveal="" key={t}><span className="principle__n">{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>
      <section className="section section--paper" aria-label="DriesTech in numbers">
        <div className="stats">
          <div className="stat"><b data-count="5" data-suffix="+">5+</b><span>Years of experience</span></div>
          <div className="stat"><b data-count="250" data-suffix="+">250+</b><span>Projects delivered</span></div>
          <div className="stat"><b data-count="6" data-suffix="+">6+</b><span>Countries served</span></div>
          <div className="stat"><b data-count="100" data-suffix="%">100%</b><span>Code ownership</span></div>
        </div>
      </section>
      {posts.length > 0 && (
        <section className="section" aria-labelledby="journal-title">
          <SectionHead title={['From the', 'journal']} id="journal-title">
            <p className="lead serif text-volt">Practical guides on software, CRMs and apps for growing businesses.</p>
            <LinkArrow href="/blog" className="text-volt">All articles</LinkArrow>
          </SectionHead>
          <div className="post-grid">
            {posts.map((p) => (
              <a className="post-card" href={`/blog/${p.slug}`} key={p.slug} data-reveal="">
                <div className="post-card__media"><img src={p.cover} alt="" width={1600} height={900} loading="lazy" decoding="async" /></div>
                <p className="post-card__meta">{fmtDate(p.date)} · {p.readingMinutes} min read</p>
                <h3 className="post-card__title">{p.title}</h3>
              </a>
            ))}
          </div>
        </section>
      )}
    </Page>
  );
}
