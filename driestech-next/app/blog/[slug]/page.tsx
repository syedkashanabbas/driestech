import { notFound } from 'next/navigation';
import Page from '@/components/Page';
import { JsonLd, LinkArrow } from '@/components/ui';
import AdSlot from '@/components/AdSlot';
import { getPost, getPosts, fmtDate } from '@/lib/md';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug);
  if (!p) return {};
  return meta({ title: (p.title + ' | DriesTech').length <= 65 ? `${p.title} | DriesTech` : p.title, description: p.description, path: `/blog/${p.slug}`, image: `/og/blog-${p.slug}.jpg`, type: 'article', keywords: p.keywords, published: p.date, modified: p.updated });
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const url = `/blog/${p.slug}`;
  const related = getPosts().filter((o) => o.slug !== p.slug).slice(0, 3);
  // split the article after its 2nd section to place one in-content ad
  const parts = p.html.split(/(?=<h2 )/);
  const first = parts.slice(0, 3).join('');
  const rest = parts.slice(3).join('');
  return (
    <Page page="blog">
      <JsonLd data={graph(
        { '@type': 'BlogPosting', '@id': abs(url + '#article'), headline: p.title, description: p.description, image: abs(p.cover), datePublished: p.date, dateModified: p.updated || p.date,
          author: { '@type': 'Organization', name: p.author, url: abs('/') }, publisher: { '@id': abs('/#org') }, mainEntityOfPage: abs(url), keywords: p.keywords.join(', '), inLanguage: 'en' },
        crumbsLd([{ name: 'Blog', path: '/blog' }, { name: p.title, path: url }]),
      )} />
      <article className="post">
        <header className="post__head">
          <nav className="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/blog">Blog</a></li><li><span aria-current="page">{p.title}</span></li></ol></nav>
          <p className="post__meta">{fmtDate(p.date)} · {p.readingMinutes} min read · {p.author}</p>
          <h1 className="post__title display">{p.title}</h1>
          <p className="post__lead serif">{p.description}</p>
          {p.tags.length > 0 && <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
        </header>
        <figure className="post__cover"><img src={p.cover} alt="" width={1600} height={900} loading="eager" fetchPriority="high" /></figure>
        <div className="post__layout">
          {p.headings.length > 2 && (
            <aside className="post__toc" aria-label="On this page">
              <p className="eyebrow">On this page</p>
              <ol>{p.headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
            </aside>
          )}
          <div className="post__body">
            <div className="prose" dangerouslySetInnerHTML={{ __html: first }} />
            <AdSlot />
            <div className="prose" dangerouslySetInnerHTML={{ __html: rest }} />
            <div className="post__cta">
              <p className="serif">Planning something similar? Get honest advice from the team that builds it.</p>
              <LinkArrow href="/contact#project">Talk to DriesTech</LinkArrow>
              <LinkArrow href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(abs(url))}`}>Share on LinkedIn</LinkArrow>
              <LinkArrow href={`https://wa.me/?text=${encodeURIComponent(p.title + ' ' + abs(url))}`}>Share on WhatsApp</LinkArrow>
            </div>
            <AdSlot />
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section className="section" aria-labelledby="related-title">
          <h2 className="display display--sm pad" id="related-title">Keep reading</h2>
          <div className="post-grid">
            {related.map((r) => (
              <a className="post-card" href={`/blog/${r.slug}`} key={r.slug}>
                <div className="post-card__media"><img src={r.cover} alt="" width={1600} height={900} loading="lazy" decoding="async" /></div>
                <p className="post-card__meta">{fmtDate(r.date)} · {r.readingMinutes} min read</p>
                <h3 className="post-card__title">{r.title}</h3>
              </a>
            ))}
          </div>
        </section>
      )}
    </Page>
  );
}
