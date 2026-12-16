import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import Page from '@/components/Page';
import { Img, JsonLd, Lines, LinkArrow, ArrowRight } from '@/components/ui';
import { WORK, CASES, slugify, workAlt } from '@/lib/content';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() {
  return WORK.map((w) => ({ slug: slugify(w.title) }));
}

const find = (slug: string) => {
  const i = WORK.findIndex((w) => slugify(w.title) === slug);
  return i < 0 ? null : { w: WORK[i], c: CASES[slug], next: WORK[(i + 1) % WORK.length], i };
};
const hasImg = (name: string) => existsSync(join(process.cwd(), 'public', 'images', `${name}.webp`));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = find(slug);
  if (!f) return {};
  const kind = f.w.url ? 'website' : f.w.cat.startsWith('AI ') ? 'development' : 'software';
  return meta({
    title: `${f.w.title} — ${f.w.cat} ${kind} case study | DriesTech`,
    description: `${f.w.title}${f.w.place ? ` (${f.w.place})` : ''}: ${f.w.desc}`.slice(0, 158),
    path: `/work/${slug}`,
    image: `/images/${f.w.img}.webp`,
  });
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = find(slug);
  if (!f) notFound();
  const { w, c, next, i } = f;
  const mobile = `${w.img}-mobile`;
  const showMobile = c?.mobile && hasImg(mobile);
  const [first, ...rest] = w.title.split(' ');
  const host = w.url ? new URL(w.url).hostname.replace(/^www\./, '') : '';

  return (
    <Page page="case">
      <JsonLd data={graph(
        { '@type': 'CreativeWork', name: `${w.title} — ${w.cat}`, url: abs(`/work/${slug}`), image: abs(`/images/${w.img}.webp`), creator: { '@id': abs('/#org') }, about: w.cat, keywords: w.tags.join(', '), ...(w.url ? { sameAs: w.url } : {}), description: w.desc },
        crumbsLd([{ name: 'Work', path: '/work' }, { name: w.title, path: `/work/${slug}` }]),
      )} />

      <section className="case-hero">
        <canvas className="hero-field" data-hero-field="" aria-hidden="true" />
        <nav className="crumbs" aria-label="Breadcrumb" data-hero-fade="">
          <ol><li><a href="/">Home</a></li><li><a href="/work">Work</a></li><li><span aria-current="page">{w.title}</span></li></ol>
        </nav>
        <p className="case-hero__count" data-hero-fade="">Case study {String(i + 1).padStart(2, '0')} / {String(WORK.length).padStart(2, '0')}</p>
        <h1 className="display case-hero__title"><Lines lines={[first, rest.join(' ') || undefined]} /></h1>
        <p className="lead serif case-hero__lead" data-hero-fade="">{w.desc}</p>
        <dl className="case-meta" data-hero-fade="">
          <div><dt>Industry</dt><dd>{w.cat}</dd></div>
          <div><dt>Location</dt><dd>{w.place || '—'}</dd></div>
          <div><dt>Built with</dt><dd>{w.tags.join(' · ')}</dd></div>
          <div><dt>{w.url ? 'Live site' : 'Status'}</dt><dd>{w.url ? <a href={w.url} target="_blank" rel="noopener">{host} ↗</a> : (w.status || 'In daily use (private system)')}</dd></div>
        </dl>
      </section>

      <section className="case-shot" aria-label={`${w.title} screenshot`}>
        <figure className="browser" data-parallax-shot="">
          <div className="browser__bar" aria-hidden="true"><i /><i /><i /><span>{host || `${slug}.app`}</span></div>
          <div className="browser__screen"><Img name={w.img} alt={workAlt(w)} eager /></div>
        </figure>
        {w.illustration && <p className="case-shot__note">Illustration with sample data. The client’s system and data are private.</p>}
      </section>

      {c && (
        <section className="section case-story">
          <div className="case-story__col">
            <h2 className="case-label">The brief</h2>
            <p className="case-story__big serif" data-words="">{c.brief}</p>
          </div>
          <div className="case-story__col">
            <h2 className="case-label">The challenge</h2>
            <p data-reveal="">{c.challenge}</p>
          </div>
        </section>
      )}

      {c && (
        <section className="section section--volt case-built" aria-labelledby="built-title">
          <h2 className="display display--sm" id="built-title"><Lines lines={['What we', 'built']} /></h2>
          <ol className="case-built__list">
            {c.built.map(([t, d], k) => (
              <li key={t} data-reveal=""><span className="case-built__n">{String(k + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </section>
      )}

      {showMobile && (
        <section className="section case-devices" aria-label="Desktop and mobile views">
          <div className="case-devices__text">
            <h2 className="case-label">Every screen</h2>
            <p className="serif case-story__big" data-words="">{c.mobile}</p>
          </div>
          <figure className="phone" data-reveal="">
            <div className="phone__screen"><Img name={mobile} alt={`${w.title} on a mobile phone — built by DriesTech`} w={780} h={1688} /></div>
          </figure>
        </section>
      )}

      <section className="section case-actions">
        {w.url && <LinkArrow href={w.url}>Visit {host}</LinkArrow>}
        <LinkArrow href="/contact#project">Start a similar project</LinkArrow>
        <LinkArrow href="/work">All work</LinkArrow>
      </section>

      <a className="case-next" href={`/work/${slugify(next.title)}`} data-magnetic-area="">
        <span className="case-next__label">Next project</span>
        <span className="case-next__title display">{next.title}</span>
        <span className="case-next__meta serif">{next.cat}{next.place ? ` · ${next.place}` : ''}</span>
        <span className="case-next__arrow" aria-hidden="true"><ArrowRight /></span>
      </a>
    </Page>
  );
}
