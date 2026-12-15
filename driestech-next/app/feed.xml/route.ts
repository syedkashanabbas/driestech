import { getPosts } from '@/lib/md';
import { SITE, abs } from '@/lib/site';

export const dynamic = 'force-static';

const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** RSS feed of the blog: lets readers, aggregators and Google pick up new posts quickly. */
export function GET() {
  const posts = getPosts();
  const items = posts.map((p) => `    <item>
      <title>${x(p.title)}</title>
      <link>${abs(`/blog/${p.slug}`)}</link>
      <guid isPermaLink="true">${abs(`/blog/${p.slug}`)}</guid>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <description>${x(p.description)}</description>
${p.tags.map((t) => `      <category>${x(t)}</category>`).join('\n')}
    </item>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>DriesTech Journal</title>
    <link>${abs('/blog')}</link>
    <atom:link href="${abs('/feed.xml')}" rel="self" type="application/rss+xml" />
    <description>${x(`Guides on custom software, CRM, web and app development from ${SITE.name}, a software house in Karachi.`)}</description>
    <language>en</language>
    ${posts[0] ? `<lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>` : ''}
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
