// Global site settings. Change the domain here (or with NEXT_PUBLIC_SITE_URL) when you move to a custom domain.
export const SITE = {
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
    'https://driestech.netlify.app'
  ).replace(/\/$/, ''),
  name: 'DriesTech',
  legalName: 'DriesTech',
  tagline: 'Software house in Karachi',
  description:
    'DriesTech is a software house in Karachi building AI agents and chatbots, custom software, CRM systems, websites, mobile apps, e-commerce, DevOps and IoT for SMEs and B2B teams.',
  email: 'driestech@gmail.com',
  phone: '+92 314 0300572',
  phoneHref: '+923140300572',
  whatsapp: 'https://wa.me/923140300572',
  city: 'Karachi',
  region: 'Sindh',
  country: 'PK',
  founded: '2025',
  founder: 'Syed Kashan Abbas Naqvi',
  // Shown on /legal-notice and in the privacy policy. Empty lines stay hidden. Only enter facts that are true today:
  // Germany expects a full postal address, plus register and VAT numbers if the business has them.
  legal: {
    registeredName: '',   // exact name on the registration, if it differs from DriesTech
    legalForm: '',        // e.g. 'Sole proprietorship' or 'Private limited company'
    address: '',          // street, area, postcode, Karachi, Pakistan
    register: '',         // e.g. 'SECP, company no. 0000000'
    taxNumber: '',        // NTN, or VAT number once registered in the EU, UK or UAE
    euRepresentative: '', // name and address, once appointed (GDPR Art. 27)
    ukRepresentative: '',
  },
  social: {
    linkedin: 'https://pk.linkedin.com/company/driestech',
    instagram: 'https://www.instagram.com/driestech',
  },
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION || '',
  // free key from https://web3forms.com: contact-form messages are emailed to you (works on Vercel, no backend)
  // this key is public by design (it is visible in the page), so it is safe here
  web3formsKey: process.env.NEXT_PUBLIC_WEB3FORMS_KEY || 'ff9d7781-0cf0-47b9-b2ca-84d4f92a577f',
  bingVerification: process.env.NEXT_PUBLIC_BING_VERIFICATION || '',
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '',
  gaId: process.env.NEXT_PUBLIC_GA_ID || '',
};

export const abs = (path = '/') => SITE.url + (path.startsWith('/') ? path : `/${path}`);

export const NAV = [
  { href: '/work', label: 'Work', key: 'work' },
  { href: '/services/ai-agents', label: 'AI Agents', key: 'ai' },
  { href: '/services', label: 'Services', key: 'services' },
  { href: '/process', label: 'Process', key: 'process' },
  { href: '/about', label: 'About', key: 'about' },
  { href: '/team', label: 'Team', key: 'team' },
  { href: '/blog', label: 'Blog', key: 'blog' },
  { href: '/contact', label: 'Contact', key: 'contact' },
];
