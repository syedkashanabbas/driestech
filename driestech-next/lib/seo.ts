import type { Metadata } from 'next';
import { SITE, abs } from './site';

/** Builds complete per-page metadata: title, description, canonical, Open Graph, Twitter, robots. */
export function meta({ title, description, path, image = '/og-image.png', type = 'website', noindex = false, keywords, published, modified }: {
  title: string; description: string; path: string; image?: string; type?: 'website' | 'article'; noindex?: boolean; keywords?: string[]; published?: string; modified?: string;
}): Metadata {
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: path === '/' ? SITE.url + '/' : abs(path) },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      type, url: path === '/' ? SITE.url + '/' : abs(path), siteName: SITE.name, title, description, locale: 'en_PK',
      images: [{ url: abs(image), width: image.endsWith('.webp') ? 1600 : 1200, height: image.endsWith('.webp') ? 900 : 630, alt: title }],
      ...(type === 'article' ? { publishedTime: published, modifiedTime: modified || published, authors: [SITE.name] } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, images: [abs(image)] },
  };
}

export const orgLd = {
  '@type': ['Organization', 'ProfessionalService', 'LocalBusiness'],
  '@id': abs('/#org'),
  name: SITE.name,
  url: abs('/'),
  logo: abs('/brand/logo-green.png'),
  image: abs('/og-image.png'),
  email: SITE.email,
  telephone: SITE.phone,
  foundingDate: SITE.founded,
  founder: { '@type': 'Person', name: SITE.founder, jobTitle: 'CEO & Founder' },
  numberOfEmployees: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 10 },
  address: { '@type': 'PostalAddress', addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: SITE.country },
  areaServed: [{ '@type': 'Country', name: 'Pakistan' }, 'Worldwide'],
  priceRange: '$$',
  sameAs: [SITE.social.linkedin, SITE.social.instagram],
  description: SITE.description,
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', email: SITE.email, telephone: SITE.phone, areaServed: 'PK', availableLanguage: ['English', 'Urdu'] }],
  knowsAbout: ['Custom software development', 'CRM development', 'ERP systems', 'Web development', 'Mobile app development', 'E-commerce', 'Laravel', 'Flutter', 'React Native', 'MERN stack', 'DevOps', 'IoT', 'AI integration', 'AI agents', 'AI chatbots', 'WhatsApp automation', 'Claude AI'],
};

export const crumbsLd = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});

export const faqLd = (faqs: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
