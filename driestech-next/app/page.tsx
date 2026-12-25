import Page from '@/components/Page';
import { Hero, Rest, SectionHead, LinkArrow, Img, JsonLd } from '@/components/ui';
import AgentDemo from '@/components/AgentDemo';
import ServiceStory from '@/components/ServiceStory';
import BeforeAfter from '@/components/BeforeAfter';
import ProjectBuilder from '@/components/ProjectBuilder';
import { CAPS, WORK, PRINCIPLES, CLIENTS, PROCESS_STEPS, slugify, workAlt } from '@/lib/content';
import { getPosts, fmtDate } from '@/lib/md';
import { meta, graph } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'AI Agents & Software House in Karachi | DriesTech',
  description: 'DriesTech is a software house in Karachi building AI agents and chatbots, custom software, CRM and ERP systems, websites and mobile apps for businesses in Pakistan and abroad.',
  path: '/',
  keywords: ['AI agent developers in Pakistan', 'AI agent development company Karachi', 'AI chatbot development Pakistan', 'WhatsApp AI agent', 'software house in Karachi', 'software company in Karachi', 'software house in Pakistan', 'IT company Karachi', 'custom software development Pakistan', 'CRM development Karachi', 'web development company Karachi', 'mobile app development Pakistan'],
});

export default function Home() {
  const posts = getPosts().slice(0, 4);
  return (
    <Page page="home">
      <JsonLd data={graph({ '@type': 'WebPage', '@id': abs('/#page'), url: abs('/'), name: 'DriesTech — Software House in Karachi', isPartOf: { '@id': abs('/#website') }, about: { '@id': abs('/#org') } })} />
      <div className="hero-stage" data-hero-stage="">
      <Hero
        shape="inbox,apps,globe,robot,logo"
        chapter={<>
          <p className="display hero__chapter-title">AI agents that do the busywork</p>
          <p className="lead serif">They read, reply and act on WhatsApp, on the web and inside your own software.</p>
          <button type="button" className="ask-drix" data-drix-open="">Talk to DRIX, our robot</button>
        </>}
        kicker="AI agents & software · Karachi"
        h1={['Software', 'that moves', 'business']}
        lead="AI agents, custom software and apps — scalable, extensible and fully owned by you."
        note={<p>DriesTech is a software house and IT consulting company in Karachi, Pakistan. For growing SMEs and B2B teams we design and build high-performance systems and AI agents that take repetitive work off your team — on WhatsApp, on the web and inside your own software. Every project is delivered milestone by milestone, with continuous code access and strict automated testing. <strong>We are your full-service partner.</strong></p>}
        extra={
          <>
            <div className="hero-links" data-hero-fade="">
              <LinkArrow href="#build">See your product first</LinkArrow>
              <LinkArrow href="/contact">Let’s talk</LinkArrow>
              <LinkArrow href="/work">How we’ve helped</LinkArrow>
              <LinkArrow href="/services/ai-agents">AI agents</LinkArrow>
            </div>
            <div className="hero-mark" aria-hidden="true"><img src="/brand/mark-volt.webp" alt="" width={240} height={231} fetchPriority="high" /></div>
          </>
        }
      />
      <div className="intro3d" aria-hidden="true">
        <p className="display"><span>Too many messages.</span> <span>Not enough hands.</span></p>
        <p className="display"><span>We build the software</span> <span>that does the work.</span></p>
        <p className="display"><span>Made in Karachi,</span> <span>used in 6+ countries.</span></p>
        <p className="display"><span>With AI agents</span> <span>that never clock out.</span></p>
        <p className="display"><span>We are DriesTech.</span> <span>You own every line.</span></p>
        <div className="intro3d__bar"><i /><i /><i /><i /><i /></div>
        <button type="button" tabIndex={-1} data-skip-intro="">Skip intro</button>
      </div>
      </div>
      <section className="marquee-wrap" aria-label="Companies we have worked with">
        <p className="eyebrow pad marquee-label">Companies we have worked with</p>
        <div className="marquee"><div className="marquee__track">{[...CLIENTS, ...CLIENTS].map((c, i) => <span key={i} aria-hidden={i >= CLIENTS.length || undefined}>{c}</span>)}</div></div>
      </section>
      {/* near the top on purpose: it is the fastest way to see what we do. Adverts link to /start, the same builder on its own page. */}
      <section className="section section--volt" id="build" aria-label="See your product before we build it">
        <ProjectBuilder />
      </section>
      <ServiceStory label="Services" />
      <section className="section section--ink" aria-labelledby="demo-title">
        <SectionHead title={['Watch an', 'AI agent work']} id="demo-title">
          <p className="lead serif text-volt">A WhatsApp group full of offers and requests. Our agent reads every message and builds the price board and lead list on its own.</p>
          <LinkArrow href="/services/ai-agents" className="text-volt">AI agents & chatbots</LinkArrow>
        </SectionHead>
        <AgentDemo />
      </section>
      <section className="section section--sage" aria-labelledby="ba-title">
        <SectionHead title={['One day,', 'two ways']} id="ba-title">
          <p className="lead serif">Drag the handle across a normal working day and see what changes.</p>
          <button type="button" className="ask-drix ask-drix--dark" data-drix-open="" data-drix-ask="What would you automate first in a small trading business?">Ask DRIX what to fix first</button>
        </SectionHead>
        <BeforeAfter />
      </section>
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
      <section className="section section--volt" aria-labelledby="how-title">
        <SectionHead title={['How we', 'work']} id="how-title">
          <p className="note">Six steps, the same on every project. You always know what happens next, what it costs and what you get at the end of it.</p>
          <LinkArrow href="/process">The full process</LinkArrow>
        </SectionHead>
        <ol className="steps-row">
          {PROCESS_STEPS.map((s, i) => (
            <li key={s.title} data-reveal=""><span className="steps-row__n">{String(i + 1).padStart(2, '0')}</span><h3>{s.title}</h3><p>{s.body}</p></li>
          ))}
        </ol>
      </section>
      <section className="section" aria-labelledby="ind-title">
        <SectionHead title={['Industries', 'we build for']} id="ind-title">
          <p className="lead serif text-volt">From tour bookings in Madrid to billing for a fibre internet provider in Pakistan.</p>
          <LinkArrow href="/work" className="text-volt">See the case studies</LinkArrow>
        </SectionHead>
        <ul className="industries">
          {WORK.map((w) => (
            <li key={w.title} data-reveal=""><a href={`/work/${slugify(w.title)}`} data-wipe={w.title}><span className="industries__cat">{w.cat}</span><span className="industries__who"><b>{w.title}</b>{w.place ? ` · ${w.place}` : ''}</span></a></li>
          ))}
        </ul>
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
          <div className="post-grid post-grid--home">
            {posts.map((p, i) => (
              <a className={`post-card${i === 0 ? ' post-card--featured' : ''}`} href={`/blog/${p.slug}`} key={p.slug} data-reveal="">
                <div className="post-card__media"><img src={p.cover} alt="" width={1600} height={900} loading="lazy" decoding="async" /></div>
                <p className="post-card__meta">{fmtDate(p.date)} · {p.readingMinutes} min read{p.tags[0] ? ` · ${p.tags[0]}` : ''}</p>
                <h3 className="post-card__title">{p.title}</h3>
                <p className="post-card__desc">{p.description}</p>
              </a>
            ))}
          </div>
        </section>
      )}
      <section className="lab-band" aria-labelledby="lab-title">
        <div>
          <h2 className="display lab-band__title" id="lab-title">From the lab</h2>
          <p>Small experiments in type, canvas and motion that we build between client projects. Try them with a mouse or a finger.</p>
        </div>
        <LinkArrow href="/lab">Open the lab</LinkArrow>
      </section>
    </Page>
  );
}
