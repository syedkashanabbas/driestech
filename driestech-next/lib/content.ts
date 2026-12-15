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

export type Work = { title: string; cat: string; desc: string; img: string; tags: string[] };
export const WORK: Work[] = [
  { title: 'Dhaga Button', cat: 'Trading software', desc: 'Sales and accounts across outlets, stock and transfers by location — Laravel & Livewire business workflows, live for daily operations.', img: 'work-01', tags: ['Laravel', 'Livewire', 'ERP'] },
  { title: 'Qaabil', cat: 'Learning platform', desc: 'A learning platform with course management, student progress tracking and an admin panel the team runs on its own.', img: 'work-02', tags: ['Laravel', 'Filament', 'LMS'] },
  { title: 'SpeedEx Fiber', cat: 'ISP operations', desc: 'Customer onboarding, billing and field-team tracking for a fibre internet provider, with dashboards for management.', img: 'work-03', tags: ['CRM', 'Billing', 'Dashboards'] },
  { title: 'Factory ERP', cat: 'On-site manufacturing', desc: 'An on-site manufacturing ERP covering production orders, raw material stock and shift reporting.', img: 'work-04', tags: ['ERP', 'IoT', 'Reports'] },
  // PLACEHOLDER case studies
  { title: 'Retail POS', cat: 'Point of sale', desc: 'A fast, offline-capable point-of-sale and inventory app for multi-branch retail. (Placeholder case study.)', img: 'work-05', tags: ['Flutter', 'Offline', 'POS'] },
  { title: 'Clinic Connect', cat: 'Healthcare portal', desc: 'Appointments, SSO-secured patient records and reminders for a group of clinics. (Placeholder case study.)', img: 'work-06', tags: ['SSO', 'React', 'Node.js'] },
];
export const slugify = (t: string) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const PRINCIPLES: [string, string][] = [
  ['Work directly with us', 'You work directly with the people building your software. We learn how your business operates, then agree on what to build first.'],
  ['Clear scope', 'We agree on scope and priorities up front, share progress as we go, and raise risks early — no surprises.'],
  ['Code you can maintain', 'Clear code, practical documentation and straightforward interfaces, so your software lasts and can be extended.'],
  ['Tested workflows', 'Automated tests guard your critical business workflows and catch regressions before your customers do.'],
  ['Zero lock-in', 'No proprietary dependencies or hidden code. The software is entirely yours — maintain, extend or move it any time.'],
];

export const CLIENTS = ['Qaabil', 'Dhaga Button', 'SpeedEx Fiber', /* PLACEHOLDER → */ 'Northwind', 'Lumen Retail', 'Karachi Clinics', 'Indus Foods', 'Arcade Labs'];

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

export type Leader = { first: string; last: string; role: string; body: string; img: string };
export const LEADERS: Leader[] = [
  { first: 'Syed Kashan', last: 'Abbas Naqvi', role: 'CEO & Founder', body: 'Founded DriesTech in Karachi to give SMEs software they fully own. Leads strategy, client partnerships and product direction.', img: 'team-01' },
  // PLACEHOLDER team members below — replace with real people
  { first: 'Ayesha', last: 'Siddiqui', role: 'Chief Technology Officer', body: 'Owns architecture across Laravel, Node and mobile. Makes sure every build is testable, documented and ready to scale.', img: 'team-02' },
  { first: 'Hamza', last: 'Raza', role: 'Head of Engineering', body: 'Runs delivery milestone by milestone. Keeps code reviews strict and release days boring — in the best way.', img: 'team-03' },
  { first: 'Mehwish', last: 'Ali', role: 'Lead Product Designer', body: 'Turns messy workflows into interfaces people enjoy. Research, UX, design systems and every pixel in between.', img: 'team-04' },
  { first: 'Bilal', last: 'Ahmed', role: 'DevOps & Cloud Lead', body: 'Pipelines, servers, backups and monitoring. If it deploys, scales or stays up at 3 AM, it went through Bilal.', img: 'team-05' },
  { first: 'Zara', last: 'Khan', role: 'Business Development', body: 'First point of contact for new partners. Scopes projects honestly and keeps communication clear from day one.', img: 'team-06' },
];
export const TEAM_REST: [string, string][] = [
  ['Usman Tariq', 'Senior Laravel Developer'], ['Fatima Noor', 'Flutter Developer'], ['Ali Hassan', 'Full-Stack Developer (MERN)'],
  ['Sana Iqbal', 'QA & Test Automation'], ['Danish Mirza', 'React Native Developer'], ['Hira Shah', 'UI Designer'],
  ['Omer Farooq', 'Backend Engineer'], ['Maryam Javed', 'Project Coordinator'], ['Taha Qureshi', 'AI Integration Engineer'],
  ['Areeba Malik', 'Frontend Developer'], ['Saad Rehman', 'Database Engineer'], ['Noor Fatima', 'Content & SEO'],
  ['Hassan Jafri', 'IoT Engineer'], ['Iqra Aslam', 'Junior Developer'], ['Fahad Sheikh', 'Support Engineer'],
  ['Laiba Anwar', 'Marketing Associate'], ['Rayyan Abbas', 'Intern, Engineering'],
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
