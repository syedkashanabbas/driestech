// All page copy lives here. Items marked PLACEHOLDER should be replaced with real data before launch.

export type StackItem = {
  id: string;
  title: [string, string?];
  role: string;
  body: string;
  img: string; // file name in /public/images without extension
  alt: string;
  tags?: string[];
  href?: string;
  cta?: string;
};

export const SERVICES_STACK: StackItem[] = [
  { id: 'web-apps', title: ['Web apps', '& platforms'], role: 'Scalable platforms for digital business processes',
    body: 'Web applications designed around your workflow. B2B portals, SaaS products or internal tools — we digitise your processes so they run faster and with fewer errors.',
    tags: ['Laravel', 'Livewire', 'React', 'Node.js', 'PWA'], img: 'work-01', alt: 'Web application dashboard preview', href: '/services/web-development' },
  { id: 'mobile-apps', title: ['Mobile', 'apps'], role: 'Native & cross-platform products for iOS and Android',
    body: 'Apps for iOS and Android from a single codebase with Flutter or React Native. From the first idea to App Store launch, we guide you every step of the way.',
    tags: ['Flutter', 'React Native', 'Offline-first', 'Push'], img: 'work-02', alt: 'Mobile app interface preview', href: '/services/mobile-app-development' },
  { id: 'crm', title: ['CRM &', 'ERP systems'], role: 'Sales, stock, accounts and teams — in one place',
    body: 'Custom CRMs and ERPs that match how your business actually works: outlets, inventory, invoicing, roles and real-time reporting, built on FilamentPHP admin panels.',
    tags: ['FilamentPHP', 'Dashboards', 'Roles & permissions', 'Reports'], img: 'work-03', alt: 'CRM reporting screen preview', href: '/services/crm-erp-development' },
  { id: 'ai-automation', title: ['AI &', 'automation'], role: 'Intelligent connectivity & system architecture',
    body: 'Robust APIs, third-party integrations and AI features inside your apps — summarising documents, drafting replies, routing requests and preparing routine reports.',
    tags: ['REST APIs', 'Payments', 'LLM integration', 'Workflows'], img: 'work-04', alt: 'Automation workflow preview', href: '/services/ai-automation' },
  { id: 'legacy-rescue', title: ['Legacy', 'rescue'], role: 'Scale & secure complex, high-debt systems',
    body: 'Outdated systems put your investment at risk. We take over maintenance, run code audits and bring your application back up to speed through targeted refactoring.',
    tags: ['Code audit', 'Refactoring', 'Testing', 'Hosting'], img: 'work-05', alt: 'Code refactoring preview', href: '/services/custom-software-development' },
  { id: 'devops-iot', title: ['DevOps', '& IoT'], role: 'Infrastructure that stays up while you sleep',
    body: 'CI/CD pipelines, cloud hosting, backups, monitoring and connected-device projects — so your software is fast, secure and always available.',
    tags: ['CI/CD', 'Docker', 'Cloud', 'IoT'], img: 'work-06', alt: 'Server infrastructure preview', href: '/services/devops-cloud' },
];

export const CAPS: [string, string, string][] = [
  ['Custom software & apps', 'Web, PWA, iOS & Android', 'work-01'],
  ['Single sign-on (SSO)', 'Secure cross-platform login', 'work-02'],
  ['Marketplace dashboards', 'Real-time data & Stripe / PayPal', 'work-03'],
  ['Code audit & refactoring', 'Technical debt & security', 'work-04'],
  ['API integrations & plugins', 'Bi-directional, no silos', 'work-05'],
  ['Database development', 'Optimised, scalable, safe', 'work-06'],
  ['Laravel & FilamentPHP', 'Admin panels & workflows', 'work-07'],
  ['E-commerce setup', 'Stores, payments, logistics', 'work-08'],
  ['CMS migrations', 'WordPress, redirects, QA', 'work-01'],
  ['Ongoing support & hosting', 'Updates, backups, uptime', 'work-02'],
  ['IT consulting', 'Strategy & architecture', 'work-03'],
];

export type Work = { title: string; cat: string; desc: string; img: string; tags: string[]; url?: string; place?: string };
export const WORK: Work[] = [
  { title: 'Unspoiled Spain', cat: 'Travel booking', place: 'Madrid, Spain', url: 'https://adventuresinunspoiledspain.com/', desc: 'Booking website for small-group food, wine and wellbeing day trips from Madrid — bookable experiences, prices in five currencies, a journal and Google reviews.', img: 'work-adventuresinunspoiledspain', tags: ['WooCommerce', 'Bookings', 'Multi-currency'] },
  { title: 'ABC Bees', cat: 'E-commerce & courses', place: 'Alberta, Canada', url: 'https://abcbees.ca/', desc: 'Online store and learning hub for a Canadian beekeeping school — paid courses, nucs and queens for sale, waitlists, a guide library and a community forum.', img: 'work-abcbees', tags: ['WooCommerce', 'Courses', 'Elementor'] },
  { title: 'Heckto', cat: 'AI creative studio', place: 'Blackburn, UK', url: 'https://heckto.com/', desc: 'Website for a UK AI-only creative studio — AI websites, custom software, AI commercials and brand visuals — with service pages, a work showcase, a blog, English, Italian and German versions, and WhatsApp and call enquiries.', img: 'work-heckto', tags: ['Multilingual', 'Agency', 'Lead gen'] },
  { title: 'Master Copies', cat: 'Luxury retail', place: 'Dubai, UAE', url: 'https://mastercopies.shop/', desc: 'Designer handbag store shipping from Dubai worldwide — shop by brand, AED pricing, WhatsApp ordering and PayPal checkout.', img: 'work-mastercopies', tags: ['WooCommerce', 'PayPal', 'WhatsApp'] },
  { title: 'Zalford', cat: 'Jewellery store', place: 'Pakistan', url: 'https://zalford.com/', desc: 'E-commerce store for an anti-tarnish jewellery brand in Pakistan, with PKR pricing and cash on delivery.', img: 'work-zalford', tags: ['WooCommerce', 'COD', 'Fashion'] },
  { title: 'Madrid Yoga Retreat', cat: 'Wellness directory', place: 'Madrid, Spain', url: 'https://madridyogaretreat.com/', desc: 'English-language directory of yoga and wellbeing in Madrid, with filterable listings, guides and a suggest-a-listing form.', img: 'work-madridyogaretreat', tags: ['WordPress', 'Directory', 'SEO'] },
  { title: 'Adwortise', cat: 'Agency website', place: 'Karachi & London', url: 'https://adwortise.com/', desc: 'Lead-generation website for a digital marketing agency serving the US, UK and Pakistan — service, industry and location pages plus a free-audit form.', img: 'work-adwortise', tags: ['WordPress', 'Lead gen', 'Local SEO'] },
  { title: 'Fashfolio', cat: 'Fashion magazine', place: 'Online', url: 'http://fashfolio.com/', desc: 'Editorial fashion and beauty journal with categories, search and a newsletter.', img: 'work-fashfolio', tags: ['WordPress', 'Editorial', 'Blog'] },
  { title: 'Dhaga Button', cat: 'Trading software', place: 'Pakistan', desc: 'Sales and accounts across outlets, stock and transfers by location — Laravel & Livewire business workflows, live for daily operations.', img: 'work-01', tags: ['Laravel', 'Livewire', 'ERP'] },
  { title: 'SpeedEx Fiber', cat: 'ISP operations', place: 'Pakistan', desc: 'Customer onboarding, billing and field-team tracking for a fibre internet provider, with dashboards for management.', img: 'work-03', tags: ['CRM', 'Billing', 'Dashboards'] },
];
/** descriptive alt text for project screenshots */
export const workAlt = (w: { title: string; cat: string; place?: string; url?: string }) =>
  w.url
    ? `${w.title} homepage — ${w.cat} website built by DriesTech${w.place ? ` for a client in ${w.place}` : ''}`
    : `${w.title} — ${w.cat} system dashboard built by DriesTech`;
export const slugify = (t: string) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const PRINCIPLES: [string, string][] = [
  ['Work directly with us', 'You work directly with the people building your software. We learn how your business operates, then agree on what to build first.'],
  ['Clear scope', 'We agree on scope and priorities up front, share progress as we go, and raise risks early — no surprises.'],
  ['Code you can maintain', 'Clear code, practical documentation and straightforward interfaces, so your software lasts and can be extended.'],
  ['Tested workflows', 'Automated tests guard your critical business workflows and catch regressions before your customers do.'],
  ['Zero lock-in', 'No proprietary dependencies or hidden code. The software is entirely yours — maintain, extend or move it any time.'],
];

export const CLIENTS = ['ABC Bees', 'Unspoiled Spain', 'Heckto', 'Master Copies', 'Zalford', 'Corporate Technologies', 'Adwortise', 'Dhaga Button', 'SpeedEx Fiber', 'fluxxIT', 'Madrid Yoga Retreat', 'JisuLife', 'Wear In Law', 'Fashfolio'];

export const TECH: [string, string, string][] = [
  ['Laravel', 'Backend', 'High-performance backends, clean data models and scalable architecture.'],
  ['Flutter', 'Mobile', 'iOS and Android apps from a shared codebase.'],
  ['Filament', 'Admin', 'Intuitive admin panels with widgets, filters and roles.'],
  ['React Native', 'Mobile', 'Production-ready apps with offline capability.'],
  ['MERN', 'Full-stack', 'MongoDB, Express, React and Node.js applications.'],
  ['TypeScript', 'Web', 'Interactive interfaces and typed server features.'],
  ['AI models', 'Intelligence', 'LLM features inside your existing products.'],
  ['Docker & Cloud', 'DevOps', 'Containerised deploys, backups and monitoring.'],
];

export type Leader = { first: string; last: string; role: string; body: string; img: string; tags: string[]; linkedin: string; sameAs?: string[] };
export const LEADERS: Leader[] = [
  { first: 'Syed Kashan', last: 'Abbas Naqvi', role: 'CEO & Founder', img: 'team-syed-kashan-abbas-naqvi',
    body: 'Full-stack developer specialised in backend development and AI-driven solutions. Founded DriesTech in Karachi to give businesses software they fully own, and leads strategy, client partnerships and product direction. His own builds include a hospital CRM with a public portal, health-insurance management and gym management systems.',
    tags: ['Full-stack', 'Backend', 'AI solutions'], linkedin: 'https://pk.linkedin.com/in/syedkashanabbasnaqvi', sameAs: ['https://syedkashanportfolio.netlify.app/'] },
  { first: 'Anas', last: 'Ashfaq', role: 'WordPress Developer', img: 'team-anas-ashfaq',
    body: 'WordPress developer with 4+ years of experience building business websites and WooCommerce stores — from corporate sites to online shops with payments, bookings and WhatsApp ordering — for clients in Pakistan and abroad.',
    tags: ['WordPress', 'WooCommerce', 'Elementor'], linkedin: 'https://www.linkedin.com/in/anas-ashfaq-361476236/' },
  { first: 'Prem', last: 'Kumar', role: 'Full-Stack Developer', img: 'team-prem-kumar',
    body: 'Full-stack developer who builds the web applications, dashboards and integrations behind DriesTech projects, taking features from database to interface.',
    tags: ['Full-stack', 'Web apps', 'APIs'], linkedin: 'https://www.linkedin.com/in/prem-kumar-fsdev/' },
];



export const INDUSTRIES: [string, string, string][] = [
  ['Retail & trading', 'POS, stock, outlets', 'work-01'], ['Education', 'LMS & student portals', 'work-02'],
  ['Telecom & ISP', 'Billing & field teams', 'work-03'], ['Manufacturing', 'ERP & IoT', 'work-04'],
  ['Healthcare', 'Appointments & records', 'work-05'], ['Logistics', 'Tracking & dispatch', 'work-06'],
  ['Real estate', 'Listings & CRM', 'work-07'], ['Fashion', 'E-commerce & inventory', 'work-08'],
  ['Finance', 'Dashboards & reporting', 'work-01'], ['Startups', 'MVPs & SaaS', 'work-02'],
];

export const PROCESS: [string, string][] = [
  ['Discovery', 'We learn how your business runs, map the workflows and agree on the problems that matter most.'],
  ['Scope & plan', 'A written scope, milestones and a fixed price or retainer — with risks raised up front.'],
  ['Design', 'Wireframes and interface design validated with real users before a line of production code.'],
  ['Build & test', 'Short iterations, continuous code access, code review and automated tests on critical paths.'],
  ['Launch', 'Deployment, data migration, training and documentation, handed over in plain language.'],
  ['Support & grow', 'Monitoring, updates, backups and new features as your business evolves.'],
];

export const FAQ: [string, string][] = [
  ['Do I own the code?', 'Yes, 100%. You get full source access from day one and the software is entirely yours.'],
  ['How long does a project take?', 'A focused MVP usually takes 4–10 weeks; larger platforms are delivered in milestones over a few months.'],
  ['Do you work with international clients?', 'Yes. We work remotely with clients worldwide and overlap with UK, EU, Gulf and US hours.'],
  ['Can you take over an existing project?', 'Yes, after a codebase and risk assessment under NDA so both sides know what we are taking on.'],
  ['Do you offer support after launch?', 'Yes — maintenance, hosting, monitoring, backups and new features on a monthly plan.'],
];
