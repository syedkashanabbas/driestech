import Page from '@/components/Page';
import { Hero, JsonLd } from '@/components/ui';
import AdSlot from '@/components/AdSlot';
import { getPosts, fmtDate } from '@/lib/md';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Blog — Software, CRM & App Development Guides | DriesTech',
  description: 'Practical guides from DriesTech on custom software, CRM systems, web and mobile app development, costs and choosing the right tech partner in Pakistan.',
  path: '/blog',
});

export default function Blog() {
  const posts = getPosts();
  return (
    <Page page="blog">
      <JsonLd data={graph(
        { '@type': 'Blog', '@id': abs('/blog#blog'), url: abs('/blog'), name: 'DriesTech Journal', publisher: { '@id': abs('/#org') },
          blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: abs(`/blog/${p.slug}`), datePublished: p.date })) },
        crumbsLd([{ name: 'Blog', path: '/blog' }]),
      )} />
      <Hero
        h1={['The', 'journal']}
        lead="Guides, costs and honest advice on building software for your business."
        note={<p>Written by the engineers who build CRMs, ERPs, web platforms and apps every day. New articles every month.</p>}
        breadcrumb={[{ href: '/blog', label: 'Blog' }]}
      />
      <section className="section">
        <div className="post-grid post-grid--all">
          {posts.map((p, i) => (
            <a className={`post-card${i === 0 ? ' post-card--featured' : ''}`} href={`/blog/${p.slug}`} key={p.slug} data-reveal="">
              <div className="post-card__media"><img src={p.cover} alt="" width={1600} height={900} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" /></div>
              <p className="post-card__meta">{fmtDate(p.date)} · {p.readingMinutes} min read{p.tags[0] ? ` · ${p.tags[0]}` : ''}</p>
              <h2 className="post-card__title">{p.title}</h2>
              <p className="post-card__desc">{p.description}</p>
            </a>
          ))}
          {posts.length === 0 && <p className="pad">Articles are coming soon.</p>}
        </div>
        <div className="pad"><AdSlot /></div>
      </section>
    </Page>
  );
}
