import type { MetadataRoute } from 'next';
import { abs } from '@/lib/site';
import { getPosts, getServices } from '@/lib/md';
import { WORK, slugify } from '@/lib/content';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const latest = getPosts()[0]?.date;
  const now = '2026-12-25';
  const pages: [string, number, MetadataRoute.Sitemap[number]['changeFrequency']][] = [
    ['/', 1, 'weekly'], ['/services', 0.9, 'monthly'], ['/work', 0.8, 'monthly'], ['/about', 0.7, 'monthly'], ['/process', 0.7, 'monthly'], ['/lab', 0.4, 'monthly'],
    ['/team', 0.6, 'monthly'], ['/contact', 0.8, 'yearly'], ['/blog', 0.8, 'weekly'], ['/privacy-policy', 0.2, 'yearly'], ['/terms', 0.2, 'yearly'], ['/legal-notice', 0.2, 'yearly'], ['/accessibility', 0.2, 'yearly'], ['/start', 0.8, 'monthly'],
  ];
  return [
    ...pages.map(([p, priority, changeFrequency]) => ({ url: abs(p), lastModified: p === '/blog' || p === '/' ? latest || now : now, changeFrequency, priority })),
    ...WORK.map((w) => ({ url: abs(`/work/${slugify(w.title)}`), lastModified: now, changeFrequency: 'yearly' as const, priority: 0.6, images: [abs(`/images/${w.img}.webp`)] })),
    ...getServices().map((s) => ({ url: abs(`/services/${s.slug}`), lastModified: now, changeFrequency: 'monthly' as const, priority: 0.9 })),
    ...getPosts().map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: p.updated || p.date, changeFrequency: 'monthly' as const, priority: 0.7, images: [abs(p.cover)] })),
  ];
}
