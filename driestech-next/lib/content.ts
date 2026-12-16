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
  { id: 'ai-agents', title: ['AI agents', '& chatbots'], role: 'Agents that read, reply and act for your team',
    body: 'Custom AI agents built on Claude and other leading models, connected to WhatsApp, your website and your own systems. They answer customers, capture leads, and pull prices, orders and contacts out of everyday conversations.',
    tags: ['Claude AI', 'WhatsApp agents', 'Chatbots', 'Lead capture'], img: 'work-ai-whatsapp', alt: 'AI agent dashboard illustration with sample WhatsApp messages and a price board', href: '/services/ai-agents', cta: 'AI agents' },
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
  ['AI agents & chatbots', 'WhatsApp, web & your systems', 'work-ai-whatsapp'],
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

export type Work = { title: string; cat: string; desc: string; img: string; tags: string[]; url?: string; place?: string; status?: string; illustration?: boolean };
export const WORK: Work[] = [
  { title: 'WhatsApp Trading Bot', cat: 'AI agent', desc: 'Custom AI agent for a mobile phone trader — Claude AI reads all of their WhatsApp trading groups and turns the messages into leads, contacts and a live price board by product and vendor.', img: 'work-ai-whatsapp', tags: ['Claude AI', 'WhatsApp', 'Dashboard', 'Lead extraction'], status: 'Private system', illustration: true },
  { title: 'Company AI Chatbot', cat: 'AI chatbot', desc: 'Custom AI chatbot built for a company — it answers questions in everyday language from the information the company provides.', img: 'work-ai-chatbot', tags: ['AI chatbot', 'LLM', 'Custom build'], status: 'Delivered (private)', illustration: true },
  { title: 'Unspoiled Spain', cat: 'Travel booking', place: 'Madrid, Spain', url: 'https://adventuresinunspoiledspain.com/', desc: 'Booking website for small-group food, wine and wellbeing day trips from Madrid — bookable experiences, prices in five currencies, a journal and Google reviews.', img: 'work-adventuresinunspoiledspain', tags: ['WooCommerce', 'Bookings', 'Multi-currency'] },
  { title: 'ABC Bees', cat: 'E-commerce & courses', place: 'Alberta, Canada', url: 'https://abcbees.ca/', desc: 'Online store and learning hub for a Canadian beekeeping school — paid courses, nucs and queens for sale, waitlists, a guide library and a community forum.', img: 'work-abcbees', tags: ['WooCommerce', 'Courses', 'Elementor'] },
  { title: 'Heckto', cat: 'AI creative studio', place: 'Blackburn, UK', url: 'https://heckto.com/', desc: 'Website for a UK AI-only creative studio — AI websites, custom software, AI commercials and brand visuals — with service pages, a work showcase, a blog, English, Italian and German versions, and WhatsApp and call enquiries.', img: 'work-heckto', tags: ['Multilingual', 'Agency', 'Lead gen'] },
  { title: 'Master Copies', cat: 'Luxury retail', place: 'Dubai, UAE', url: 'https://mastercopies.shop/', desc: 'Designer handbag store shipping from Dubai worldwide — shop by brand, AED pricing, WhatsApp ordering and PayPal checkout.', img: 'work-mastercopies', tags: ['WooCommerce', 'PayPal', 'WhatsApp'] },
  { title: 'Zalford', cat: 'Jewellery store', place: 'Pakistan', url: 'https://zalford.com/', desc: 'E-commerce store for an anti-tarnish jewellery brand in Pakistan, with PKR pricing and cash on delivery.', img: 'work-zalford', tags: ['WooCommerce', 'COD', 'Fashion'] },
  { title: 'Madrid Yoga Retreat', cat: 'Wellness directory', place: 'Madrid, Spain', url: 'https://madridyogaretreat.com/', desc: 'English-language directory of yoga and wellbeing in Madrid, with filterable listings, guides and a suggest-a-listing form.', img: 'work-madridyogaretreat', tags: ['WordPress', 'Directory', 'SEO'] },
  { title: 'Adwortise', cat: 'Agency website', place: 'Karachi & London', url: 'https://adwortise.com/', desc: 'Lead-generation website for a digital marketing agency serving the US, UK and Pakistan — service, industry and location pages plus a free-audit form.', img: 'work-adwortise', tags: ['WordPress', 'Lead gen', 'Local SEO'] },
  { title: 'Fashfolio', cat: 'Fashion magazine', place: 'Online', url: 'https://fashfolio.com/', desc: 'Editorial fashion and beauty journal with categories, search and a newsletter.', img: 'work-fashfolio', tags: ['WordPress', 'Editorial', 'Blog'] },
  { title: 'Dhaga Button', cat: 'Trading software', place: 'Pakistan', desc: 'Sales and accounts across outlets, stock and transfers by location — Laravel & Livewire business workflows, live for daily operations.', img: 'work-01', tags: ['Laravel', 'Livewire', 'ERP'] },
  { title: 'SpeedEx Fiber', cat: 'ISP operations', place: 'Pakistan', desc: 'Customer onboarding, billing and field-team tracking for a fibre internet provider, with dashboards for management.', img: 'work-03', tags: ['CRM', 'Billing', 'Dashboards'] },
];
/** Case-study copy for /work/[slug]. Only facts visible on the live sites or given by the client — no invented metrics. */
export type CaseStudy = { brief: string; challenge: string; built: [string, string][]; mobile?: string };
export const CASES: Record<string, CaseStudy> = {
  'whatsapp-trading-bot': {
    brief: 'A mobile phone trader was in a large number of WhatsApp trading groups, where buy and sell messages never stop. Real buyers and the best prices were getting lost in the scroll.',
    challenge: 'Nobody can read every group all day, and every trader writes models, variants and prices in their own way. The useful information had to be pulled out automatically and put in one place.',
    built: [
      ['All groups, one dashboard', 'Messages from every WhatsApp group the trader is in flow into one dashboard, with Claude AI and WhatsApp connected inside the same application.'],
      ['Claude reads every message', 'Claude AI works out what each message is — an offer or a buy request — and which product and price it is about.'],
      ['Leads & contacts', 'Buy requests become leads with the sender’s contact, ready to follow up.'],
      ['Live price board', 'See what each iPhone or Samsung model is selling for, which vendor is offering it, and who is cheapest right now.'],
    ],
  },
  'company-ai-chatbot': {
    brief: 'A company wanted an AI chatbot of its own, built around its business instead of a generic plug-in.',
    challenge: 'The chatbot had to give useful answers in plain language and stay within what the company actually offers.',
    built: [
      ['Custom AI chatbot', 'Built for this company’s own use, not an off-the-shelf widget.'],
      ['Company knowledge', 'Answers come from the information the company provided.'],
      ['Everyday language', 'Understands questions the way people actually ask them.'],
    ],
  },
  'unspoiled-spain': {
    brief: 'A Madrid tour company running small-group food, wine and wellbeing day trips needed a site where visitors could pick an experience and book it directly.',
    challenge: 'Guests arrive from many countries, so prices had to make sense in their own currency, and every trip needed its own page that sells the day before the booking form.',
    built: [['Bookable experiences', 'Each day trip is a product with dates, group size and a booking flow.'], ['Five currencies', 'Visitors switch the price display to their own currency.'], ['Journal', 'A blog for travel stories and guides that also brings search traffic.'], ['Google reviews', 'Real guest reviews on the site to build trust before booking.']],
    mobile: 'Built for the phone first — travellers pick a day trip and book it with one thumb.',
  },
  'abc-bees': {
    brief: 'A Canadian beekeeping school wanted one place to sell courses, bees and equipment and to teach its community all year round.',
    challenge: 'Courses, live nucs and queens and seasonal waitlists all behave differently, and members also needed a library of guides and a forum.',
    built: [['Paid courses', 'Course products with enrolment for in-person and online learning.'], ['Nucs & queens shop', 'Seasonal stock with waitlists when items sell out.'], ['Guide library', 'A searchable set of beekeeping guides for members.'], ['Community forum', 'A space for students to ask questions and share progress.']],
    mobile: 'Built for the phone first — courses and the shop work just as well on a small screen.',
  },
  heckto: {
    brief: 'A UK studio that works only with AI — websites, custom software, AI commercials and brand visuals — needed a site that feels as ambitious as the work.',
    challenge: 'Four very different services had to sit under one brand, in three languages, with a clear way to start a conversation.',
    built: [['Service pages', 'One page per service: AI websites, AI software, AI commercials and AI visuals.'], ['Three languages', 'English, Italian and German versions of the site.'], ['Work & blog', 'A showcase of projects and a blog for studio news.'], ['Fast enquiries', 'WhatsApp, call and “Let’s talk” buttons on every page.']],
    mobile: 'Built for the phone first — every service page and the enquiry buttons fit one thumb.',
  },
  'master-copies': {
    brief: 'A Dubai handbag retailer shipping worldwide needed a premium store that lets shoppers browse by brand and order the way they prefer.',
    challenge: 'Many customers like to ask before they buy, so the store had to support both chat ordering and a normal online checkout.',
    built: [['Shop by brand', 'Collections organised by designer for quick browsing.'], ['AED pricing', 'Prices in UAE dirham with worldwide shipping.'], ['WhatsApp ordering', 'One tap to ask about or order a bag over WhatsApp.'], ['PayPal checkout', 'A standard online checkout for international buyers.']],
    mobile: 'Built for the phone first — shopping by brand and checking out work on any screen.',
  },
  zalford: {
    brief: 'A Pakistani anti-tarnish jewellery brand wanted its own online store instead of selling only through social media.',
    challenge: 'Most shoppers in Pakistan prefer to pay when the parcel arrives, so the checkout had to be built around cash on delivery.',
    built: [['Product catalogue', 'Jewellery collections with clear photos and details.'], ['PKR pricing', 'Prices in Pakistani rupees.'], ['Cash on delivery', 'A checkout built around COD orders.'], ['Mobile-first', 'Designed for shoppers who arrive from Instagram on their phones.']],
    mobile: 'Built for the phone first — the whole store, from product to checkout, works with one thumb.',
  },
  'madrid-yoga-retreat': {
    brief: 'An English-language guide to yoga and wellbeing in Madrid, helping visitors and expats find studios, classes and retreats.',
    challenge: 'A directory is only useful if it is easy to filter and keeps growing, so listings had to be structured and easy to add.',
    built: [['Filterable listings', 'Studios and retreats that can be narrowed down by what you need.'], ['Guides', 'Articles about yoga and wellbeing in the city.'], ['Suggest a listing', 'A form so studios and readers can add new places.'], ['Search-friendly', 'Built so each listing and guide can be found on Google.']],
    mobile: 'Built for the phone first — the whole directory stays easy to browse on a small screen.',
  },
  adwortise: {
    brief: 'A digital marketing agency serving the US, UK and Pakistan needed a website that turns visitors into audit requests.',
    challenge: 'The agency sells to many industries in many cities, so the site needed pages that speak to each one without becoming a maze.',
    built: [['Service pages', 'A page for each marketing service.'], ['Industry & location pages', 'Pages aimed at specific industries and cities.'], ['Free-audit form', 'A lead form offering a free marketing audit.'], ['Local SEO', 'Structure built to rank in each target location.']],
    mobile: 'Built for the phone first — services and the enquiry form read well on any phone.',
  },
  fashfolio: {
    brief: 'An online fashion and beauty journal that needed a clean editorial home for its stories.',
    challenge: 'Editorial sites live on readability and discovery: readers need to find the next story quickly.',
    built: [['Editorial layout', 'A magazine-style design that puts photography first.'], ['Categories', 'Stories grouped by topic.'], ['Search', 'Site search across the archive.'], ['Newsletter', 'Sign-up to keep readers coming back.']],
    mobile: 'Built for the phone first — stories, categories and search are easy to use on the go.',
  },
  'dhaga-button': {
    brief: 'A trading business with several outlets needed sales, stock and accounts in one system instead of separate registers and spreadsheets.',
    challenge: 'Stock moves between locations every day, and every outlet’s sales and accounts had to add up in one place.',
    built: [['Sales & accounts', 'Sales and accounts across all outlets in one system.'], ['Stock by location', 'Live stock levels for every outlet.'], ['Transfers', 'Stock transfers between locations with a full record.'], ['Live daily', 'In use every day for the business’s operations.']],
  },
  'speedex-fiber': {
    brief: 'A fibre internet provider needed one system for new customers, monthly billing and the teams working in the field.',
    challenge: 'Onboarding, billing and field work were tracked separately, which made it hard for management to see the full picture.',
    built: [['Customer onboarding', 'New connections recorded from first request to activation.'], ['Billing', 'Customer billing in the same system.'], ['Field-team tracking', 'Field jobs assigned and followed up.'], ['Management dashboards', 'Dashboards that show the state of the business.']],
  },
};

/** descriptive alt text for project screenshots */
export const workAlt = (w: { title: string; cat: string; place?: string; url?: string; illustration?: boolean }) =>
  w.illustration
    ? `${w.title} — illustration of the ${w.cat} built by DriesTech, with sample data`
    : w.url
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

/** Detailed steps for /process (same six stages as PROCESS, with what the client receives at each one). */
// Sample messages for the live AI-agent demo (not real data — shown with a "sample" label).
export type DemoMsg = { who: string; text: string; kind: 'offer' | 'lead'; product: string; price?: number };
export const AGENT_DEMO: DemoMsg[] = [
  { who: '+92 300 ••• 214', text: 'iPhone 15 Pro Max 256 — 2 pcs ready, 368k', kind: 'offer', product: 'iPhone 15 Pro Max 256GB', price: 368000 },
  { who: '+92 321 ••• 870', text: 'Need S24 Ultra 12/256 urgent, koi dealer?', kind: 'lead', product: 'Samsung S24 Ultra 256GB' },
  { who: '+92 333 ••• 052', text: 'S24 Ultra 256 box pack 299k, Saddar pickup', kind: 'offer', product: 'Samsung S24 Ultra 256GB', price: 299000 },
  { who: '+92 345 ••• 719', text: '15 pro max 256 natural 359k sirf aaj', kind: 'offer', product: 'iPhone 15 Pro Max 256GB', price: 359000 },
  { who: '+92 302 ••• 338', text: 'Kisi ke paas iPhone 13 128 used hai? budget 140', kind: 'lead', product: 'iPhone 13 128GB' },
  { who: '+92 311 ••• 905', text: 'Samsung S24 Ultra 256GB — 305k, 3 available', kind: 'offer', product: 'Samsung S24 Ultra 256GB', price: 305000 },
];

export const PROCESS_STEPS: { title: string; body: string; out: string[] }[] = [
  { title: 'Discovery', body: 'We learn how your business actually runs — who does what, where time is lost and which problems are worth solving first.', out: ['A kick-off call with the people who will build it', 'A map of your current workflow', 'A short list of priorities we agree on'] },
  { title: 'Scope & plan', body: 'Everything is written down before work starts: what we build, in which order, for what price, and the risks we can already see.', out: ['A written scope in plain language', 'Milestones with dates', 'A fixed price or a monthly retainer'] },
  { title: 'Design', body: 'Screens are designed and clicked through before production code, so changes cost minutes instead of weeks.', out: ['Wireframes of the key screens', 'A clickable prototype', 'Your sign-off before we build'] },
  { title: 'Build & test', body: 'Short iterations with a working demo at every milestone. The code lives in your repository from day one.', out: ['Access to the code from the first day', 'A demo at the end of each milestone', 'Automated tests on the critical paths'] },
  { title: 'Launch', body: 'We deploy, move your data, train your team and hand over documentation anyone can follow.', out: ['Deployment to your hosting', 'Data migration and checks', 'Training and written documentation'] },
  { title: 'Support & grow', body: 'After launch we keep it fast, safe and up to date — and add features as your business changes.', out: ['Monitoring and backups', 'Security and plugin updates', 'New features when you need them'] },
];

export const FAQ: [string, string][] = [
  ['Do I own the code?', 'Yes, 100%. You get full source access from day one and the software is entirely yours.'],
  ['How long does a project take?', 'A focused MVP usually takes 4–10 weeks; larger platforms are delivered in milestones over a few months.'],
  ['Do you work with international clients?', 'Yes. We work remotely with clients worldwide and overlap with UK, EU, Gulf and US hours.'],
  ['Can you take over an existing project?', 'Yes, after a codebase and risk assessment under NDA so both sides know what we are taking on.'],
  ['Do you offer support after launch?', 'Yes — maintenance, hosting, monitoring, backups and new features on a monthly plan.'],
];
