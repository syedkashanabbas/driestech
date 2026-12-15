import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Host_Grotesk, Instrument_Serif } from 'next/font/google';
import './globals.css';
import { SITE, abs } from '@/lib/site';
import { orgLd, graph } from '@/lib/seo';
import { getServices } from '@/lib/md';
import { JsonLd } from '@/components/ui';
import Effects from '@/components/Effects';
import Consent from '@/components/Consent';

// Self-hosted at build time by next/font (no request to Google from the visitor, no layout shift)
const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['wdth', 'opsz'], variable: '--font-display', display: 'swap' });
const sans = Host_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  formatDetection: { telephone: true, email: true, address: false },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/brand/mark-green.png', type: 'image/png', sizes: '240x240' }],
    apple: '/apple-touch-icon.png',
  },
  verification: {
    ...(SITE.gscVerification ? { google: SITE.gscVerification } : {}),
    ...(SITE.bingVerification ? { other: { 'msvalidate.01': SITE.bingVerification } } : {}),
  },
  alternates: { types: { 'application/rss+xml': [{ url: '/feed.xml', title: 'DriesTech Journal' }] } },
  other: { 'geo.region': 'PK-SD', 'geo.placename': 'Karachi' },
};

export const viewport: Viewport = {
  themeColor: '#0e4b35',
  width: 'device-width',
  initialScale: 1,
};

const websiteLd = { '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: SITE.name, publisher: { '@id': abs('/#org') }, inLanguage: 'en' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        {/* lets CSS hide animated elements only when JS is available; without JS everything is visible */}
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');try{if(location.pathname==='/'&&!sessionStorage.getItem('dt-visited'))d.classList.add('intro');var w=sessionStorage.getItem('dt-wipe');if(w){d.classList.add('wipe');d.setAttribute('data-wipe',w)}}catch(e){}setTimeout(function(){if(!d.classList.contains('fx-ready')){d.classList.remove('js','intro','wipe');var l=document.querySelector('.loader');if(l)l.style.display='none'}},3500)" }} />
        <link rel="preload" as="image" href="/brand/mark-white.webp" type="image/webp" />
        <JsonLd data={graph({ ...orgLd, hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Software development services', itemListElement: getServices().map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, url: abs(`/services/${s.slug}`) } })) } }, websiteLd)} />
      </head>
      <body>
        {children}
        <Effects />
        <Consent adsenseClient={SITE.adsenseClient} gaId={SITE.gaId} />
        <noscript>
          <style>{'.loader{display:none!important}'}</style>
        </noscript>
      </body>
    </html>
  );
}
