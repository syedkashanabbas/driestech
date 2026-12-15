# Generates index/services/work/about/contact/404 HTML from content below.
# Edit the content here and re-run:  python scripts/build-pages.py
import json, html as H

SITE = "https://driestech.netlify.app"

def ld(obj):
    return '<script type="application/ld+json">\n' + json.dumps(obj, indent=1, ensure_ascii=False) + '\n</script>'

def crumbs(name, path):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
        {"@type": "ListItem", "position": 2, "name": name, "item": SITE + path}]}

def page(slug, title, desc, path, body, schema):
    return f'''<!doctype html>
<html lang="en">
<head>
<!--@include head title="{title}" desc="{desc}" path="{path}"-->
{ld({"@context": "https://schema.org", "@graph": schema})}
</head>
<body data-page="{slug}">
<!--@include chrome-->
<main id="main">
{body}
  <!--@include cta-->
</main>
<!--@include footer-->
<script type="module" src="/src/main.js"></script>
</body>
</html>
'''

def lines(*ls):
    return ' '.join(f'<span class="line-mask"><span>{l}</span></span>' for l in ls)

def hero(h1, lead, note, extra=''):
    return f'''  <section class="hero">
    <div class="hero__main">
      <h1 class="display">{lines(*h1)}</h1>
      <p class="lead serif" data-hero-fade>{lead}</p>
      <!--@include arrow-->
    </div>
    <div class="hero__side">
      <p class="note" data-hero-fade>{note}</p>
      {extra}
    </div>
  </section>'''

def stack(items, label):
    n = len(items)
    out = []
    for i, it in enumerate(items, 1):
        tags = ''.join(f'<li>{t}</li>' for t in it.get('tags', []))
        link = f'<a class="link-arrow" href="{it["href"]}">{it.get("cta", "Find out more")} <span aria-hidden="true">&rarr;</span></a>' if it.get('href') else ''
        out.append(f'''    <article class="stack__item" id="{it['id']}">
      <div class="stack__left">
        <h3 class="stack__title display display--md">{lines(*it['title'])}</h3>
        <div class="stack__lines"><canvas class="zigzag" data-zigzag data-color="rgba(201,244,91,.32)"></canvas></div>
      </div>
      <div class="stack__right">
        <span class="stack__count">{i:02d} &mdash; {n:02d}</span>
        <p class="stack__role serif">{it['role']}</p>
        <figure class="stack__media"><img src="/images/{it['img']}.svg" alt="{it['alt']}" width="1200" height="800" loading="lazy"></figure>
        <p class="stack__body">{it['body']}</p>
        {'<ul class="tags">' + tags + '</ul>' if tags else ''}
        {link}
      </div>
    </article>''')
    return f'''  <section class="stack" aria-label="{label}">
    <h2 class="sr-only">{label}</h2>
{chr(10).join(out)}
  </section>'''

def rest(title_html, rows, rid):
    r = '\n'.join(f'      <li class="roster__row" data-img="/images/{img}.svg"><span class="roster__n">{i}</span><span class="roster__name">{nm}</span><span class="roster__role">{role}</span></li>'
                  for i, (nm, role, img) in enumerate(rows, 1))
    return f'''  <section class="rest" aria-labelledby="{rid}">
    <div class="rest__sticky">
      <div class="reveal__panel"><h2 class="display reveal__title" id="{rid}">{title_html}</h2></div>
    </div>
    <ol class="roster">
{r}
    </ol>
  </section>'''

def section_head(h2, side):
    return f'''    <div class="section__head">
      <h2 class="display display--sm">{h2}</h2>
      <div>{side}</div>
    </div>'''

def acc(items, ids=False):
    out = []
    for k, it in enumerate(items, 1):
        if ids:
            i, t, d = it
            idattr, ctrl, pid = f' id="{i}"', f' aria-controls="p-{i}"', f' id="p-{i}"'
        else:
            t, d = it
            idattr = ctrl = pid = ''
        out.append(f'''
      <div class="acc__item"{idattr}>
        <h3><button class="acc__btn" type="button" aria-expanded="false"{ctrl}><span class="n">{k:02d}</span><span class="t">{t}</span><span class="plus" aria-hidden="true">+</span></button></h3>
        <div class="acc__panel"{pid}><div><p>{d}</p></div></div>
      </div>''')
    return '    <div class="acc">' + ''.join(out) + '\n    </div>'

# ---------------- shared content ----------------
SERVICES = [
    dict(id="web-apps", title=("Web apps", "&amp; platforms"), role="Scalable platforms for digital business processes",
         body="Web applications designed around your workflow. B2B portals, SaaS products or internal tools &mdash; we digitise your processes so they run faster and with fewer errors.",
         tags=["Laravel", "Livewire", "React", "Node.js", "PWA"], img="work-01", alt="Placeholder artwork of a web application dashboard", href="/services#web"),
    dict(id="mobile-apps", title=("Mobile", "apps"), role="Native &amp; cross-platform products for iOS and Android",
         body="Apps for iOS and Android from a single codebase with Flutter or React Native. From the first idea to App Store launch, we guide you every step of the way.",
         tags=["Flutter", "React Native", "Offline-first", "Push"], img="work-02", alt="Placeholder artwork of a mobile app interface", href="/services#mobile"),
    dict(id="crm", title=("CRM &amp;", "ERP systems"), role="Sales, stock, accounts and teams &mdash; in one place",
         body="Custom CRMs and ERPs that match how your business actually works: outlets, inventory, invoicing, roles and real-time reporting, built on FilamentPHP admin panels.",
         tags=["FilamentPHP", "Dashboards", "Roles &amp; permissions", "Reports"], img="work-03", alt="Placeholder artwork of a CRM reporting screen", href="/services#crm"),
    dict(id="ai-automation", title=("AI &amp;", "automation"), role="Intelligent connectivity &amp; system architecture",
         body="Robust APIs, third-party integrations and AI features inside your apps &mdash; summarising documents, drafting replies, routing requests and preparing routine reports.",
         tags=["REST APIs", "Payments", "LLM integration", "Workflows"], img="work-04", alt="Placeholder artwork of an automation workflow", href="/services#ai"),
    dict(id="legacy-rescue", title=("Legacy", "rescue"), role="Scale &amp; secure complex, high-debt systems",
         body="Outdated systems put your investment at risk. We take over maintenance, run code audits and bring your application back up to speed through targeted refactoring.",
         tags=["Code audit", "Refactoring", "Testing", "Hosting"], img="work-05", alt="Placeholder artwork of code being refactored", href="/services#legacy"),
    dict(id="devops-iot", title=("DevOps", "&amp; IoT"), role="Infrastructure that stays up while you sleep",
         body="CI/CD pipelines, cloud hosting, backups, monitoring and connected-device projects &mdash; so your software is fast, secure and always available.",
         tags=["CI/CD", "Docker", "Cloud", "IoT"], img="work-06", alt="Placeholder artwork of server infrastructure", href="/services#devops"),
]

CAPS = [
    ("Custom software &amp; apps", "Web, PWA, iOS &amp; Android", "work-01"),
    ("Single sign-on (SSO)", "Secure cross-platform login", "work-02"),
    ("Marketplace dashboards", "Real-time data &amp; Stripe / PayPal", "work-03"),
    ("Code audit &amp; refactoring", "Technical debt &amp; security", "work-04"),
    ("API integrations &amp; plugins", "Bi-directional, no silos", "work-05"),
    ("Database development", "Optimised, scalable, safe", "work-06"),
    ("Laravel &amp; FilamentPHP", "Admin panels &amp; workflows", "work-07"),
    ("E-commerce setup", "Stores, payments, logistics", "work-08"),
    ("CMS migrations", "WordPress, redirects, QA", "work-01"),
    ("Ongoing support &amp; hosting", "Updates, backups, uptime", "work-02"),
    ("IT consulting", "Strategy &amp; architecture", "work-03"),
]

WORK = [
    ("Dhaga Button", "Trading software", "Sales and accounts across outlets, stock and transfers by location &mdash; Laravel &amp; Livewire business workflows, live for daily operations.", "work-01", ["Laravel", "Livewire", "ERP"]),
    ("Qaabil", "Learning platform", "A learning platform with course management, student progress tracking and an admin panel the team runs on its own.", "work-02", ["Laravel", "Filament", "LMS"]),
    ("SpeedEx Fiber", "ISP operations", "Customer onboarding, billing and field-team tracking for a fibre internet provider, with dashboards for management.", "work-03", ["CRM", "Billing", "Dashboards"]),
    ("Factory ERP", "On-site manufacturing", "An on-site manufacturing ERP covering production orders, raw material stock and shift reporting.", "work-04", ["ERP", "IoT", "Reports"]),
    ("Retail POS", "Point of sale", "A fast, offline-capable point-of-sale and inventory app for multi-branch retail. (Placeholder case study.)", "work-05", ["Flutter", "Offline", "POS"]),
    ("Clinic Connect", "Healthcare portal", "Appointments, SSO-secured patient records and reminders for a group of clinics. (Placeholder case study.)", "work-06", ["SSO", "React", "Node.js"]),
]

def slug(t):
    return t.lower().replace(' ', '-')

PRINCIPLES = [
    ("Work directly with us", "You work directly with the people building your software. We learn how your business operates, then agree on what to build first."),
    ("Clear scope", "We agree on scope and priorities up front, share progress as we go, and raise risks early &mdash; no surprises."),
    ("Code you can maintain", "Clear code, practical documentation and straightforward interfaces, so your software lasts and can be extended."),
    ("Tested workflows", "Automated tests guard your critical business workflows and catch regressions before your customers do."),
    ("Zero lock-in", "No proprietary dependencies or hidden code. The software is entirely yours &mdash; maintain, extend or move it any time."),
]

ORG = {"@type": ["Organization", "ProfessionalService"], "@id": SITE + "/#org", "name": "DriesTech", "url": SITE + "/",
       "logo": SITE + "/brand/logo-green.png", "image": SITE + "/og-image.png", "email": "driestech@gmail.com", "telephone": "+92-335-2049834",
       "foundingDate": "2025", "founder": {"@type": "Person", "name": "Syed Kashan Abbas Naqvi", "jobTitle": "CEO & Founder"},
       "numberOfEmployees": {"@type": "QuantitativeValue", "minValue": 2, "maxValue": 10},
       "address": {"@type": "PostalAddress", "addressLocality": "Karachi", "addressRegion": "Sindh", "addressCountry": "PK"},
       "areaServed": "Worldwide", "priceRange": "$$",
       "sameAs": ["https://pk.linkedin.com/company/driestech", "https://www.instagram.com/driestech"],
       "description": "DriesTech is an IT services and consulting company in Karachi building custom software, CRM systems, web and mobile apps, e-commerce, automations, DevOps and IoT solutions.",
       "knowsAbout": ["Custom software development", "CRM systems", "Web development", "Laravel", "Flutter", "React Native", "MERN stack", "DevOps", "IoT", "AI integration"]}
WEBSITE = {"@type": "WebSite", "@id": SITE + "/#website", "url": SITE + "/", "name": "DriesTech", "publisher": {"@id": SITE + "/#org"}, "inLanguage": "en"}

pages = {}

# ---------------- HOME ----------------
home_extra = '''<div class="hero-links" data-hero-fade>
        <a class="link-arrow" href="/contact">Let&rsquo;s talk <span aria-hidden="true">&rarr;</span></a>
        <a class="link-arrow" href="/work">How we&rsquo;ve helped <span aria-hidden="true">&rarr;</span></a>
      </div>
      <div class="hero-mark" aria-hidden="true"><img src="/brand/mark-volt.png" alt="" width="240" height="231" fetchpriority="high"></div>'''
home = [hero(("Software", "that moves", "business"),
             "Custom software, CRMs and apps &mdash; scalable, extensible and fully owned by you.",
             "DriesTech is an IT services and consulting company from Karachi. For growing SMEs and B2B teams we design and build high-performance systems that automate repetitive work. Every project is delivered milestone by milestone, with continuous code access and strict automated testing. <strong>We are your full-service partner.</strong>",
             home_extra)]
home.append('''  <section class="marquee-wrap" aria-label="Companies we have worked with">
    <p class="eyebrow pad marquee-label">Companies we have worked with</p>
    <div class="marquee"><div class="marquee__track">''' + ''.join(f'<span>{c}</span>' for c in ["Qaabil", "Dhaga Button", "SpeedEx Fiber", "Northwind", "Lumen Retail", "Karachi Clinics", "Indus Foods", "Arcade Labs"] * 2) + '''</div></div>
  </section>''')
home.append(stack(SERVICES, "Services"))
home.append(rest("What<br>DriesTech<br>can do<br>for you", CAPS, "caps-title"))
home.append('''  <section class="section section--ink" aria-labelledby="work-title">
''' + section_head('<span id="work-title">' + lines("Proof", "of work") + '</span>', '<p class="lead serif text-volt">What is a promise without proof of work?</p><a class="link-arrow text-volt" href="/work">All case studies <span aria-hidden="true">&rarr;</span></a>') + '''
    <div class="work-grid">''' + ''.join(f'''
      <a class="work-card" href="/work#{slug(t)}" data-reveal>
        <div class="work-card__media"><img src="/images/{img}.svg" alt="{t} project preview (placeholder)" width="1200" height="800" loading="lazy"></div>
        <div class="work-card__meta"><h3 class="work-card__title">{t}</h3><span class="work-card__cat">{c}</span></div>
        <p>{d}</p>
      </a>''' for t, c, d, img, _ in WORK[:4]) + '''
    </div>
  </section>''')
home.append('''  <section class="section section--volt" aria-labelledby="diff-title">
''' + section_head('<span id="diff-title">' + lines("The DriesTech", "difference") + '</span>', '<p class="note">We design, build and audit applications. From architecture and integrations to documentation, we help you own and maintain the software your business relies on.</p>') + '''
    <div class="principles">''' + ''.join(f'''
      <div class="principle" data-reveal><span class="principle__n">{i:02d}</span><h3>{t}</h3><p>{d}</p></div>''' for i, (t, d) in enumerate(PRINCIPLES, 1)) + '''
    </div>
  </section>''')
home.append('''  <section class="section section--paper" aria-label="DriesTech in numbers">
    <div class="stats">
      <div class="stat"><b data-count="25" data-suffix="+">25+</b><span>Projects shipped</span></div>
      <div class="stat"><b data-count="12">12</b><span>Industries served</span></div>
      <div class="stat"><b data-count="100" data-suffix="%">100%</b><span>Code ownership</span></div>
      <div class="stat"><b data-count="24" data-suffix="/7">24/7</b><span>Monitoring &amp; support</span></div>
    </div>
  </section>''')
pages['index'] = page('home', "DriesTech — Custom Software, CRM &amp; App Development in Karachi",
                      "DriesTech is a Karachi-based IT services company building custom software, CRM systems, websites, mobile apps, e-commerce, automations, DevOps and IoT for SMEs and B2B teams.",
                      "/", '\n'.join(home), [ORG, WEBSITE, {"@type": "WebPage", "@id": SITE + "/#page", "url": SITE + "/", "name": "DriesTech — Custom Software Development", "isPartOf": {"@id": SITE + "/#website"}, "about": {"@id": SITE + "/#org"}}])

# ---------------- SERVICES ----------------
svc = [hero(("Our", "services"), "Everything you need to design, build, launch and run software.",
            "Custom software, CRM systems, website and full-stack development, e-commerce, automations, DevOps, IoT and IT consulting. One team, one codebase you own, from first workshop to long-term support.")]
svc.append(stack([dict(s, href=None) for s in SERVICES], "Core services"))
ACC = [
    ("web", "Web applications &amp; platforms", "B2B portals, SaaS products, internal tools and PWAs built with Laravel, Livewire, React and Node.js &mdash; optimised for mobile and desktop."),
    ("mobile", "Mobile app development", "Flutter and React Native apps for iOS and Android from one codebase, with offline capability, push notifications and seamless API integration."),
    ("crm", "CRM &amp; ERP systems", "Sales pipelines, stock and transfers by location, accounts, invoicing and role-based access, delivered as clean FilamentPHP admin interfaces."),
    ("ecommerce", "E-commerce setup", "Online stores with payment providers, inventory sync, shipping and analytics &mdash; on Shopify, WooCommerce or a fully custom stack."),
    ("ai", "AI integration &amp; APIs", "High-performance APIs, custom plugins and AI features: summarising documents, drafting replies, extracting structured data and automating routing."),
    ("legacy", "Legacy modernisation &amp; audits", "Code audits, technical-debt reports, structured refactoring and mandatory testing that bring old systems back up to speed."),
    ("devops", "DevOps &amp; hosting", "CI/CD, containerisation, cloud hosting, backups, monitoring and security hardening for stable, always-on software."),
    ("iot", "IoT solutions", "Connected-device dashboards and data pipelines for manufacturing, logistics and facilities."),
    ("consulting", "IT consulting", "Architecture reviews, technology choices and product roadmaps for founders and operations teams."),
]
svc.append('''  <section class="section section--paper" aria-labelledby="all-title">
''' + section_head('<span id="all-title">' + lines("Full", "capability", "list") + '</span>', '<p class="note">Click a service to see what is included. Not sure where your project fits?</p><a class="link-arrow" href="/contact">Ask us <span aria-hidden="true">&rarr;</span></a>') + '\n' + acc(ACC, ids=True) + '''
  </section>''')
TECH = [("Laravel", "Backend", "High-performance backends, clean data models and scalable architecture."),
        ("Flutter", "Mobile", "iOS and Android apps from a shared codebase."),
        ("Filament", "Admin", "Intuitive admin panels with widgets, filters and roles."),
        ("React Native", "Mobile", "Production-ready apps with offline capability."),
        ("MERN", "Full-stack", "MongoDB, Express, React and Node.js applications."),
        ("TypeScript", "Web", "Interactive interfaces and typed server features."),
        ("AI models", "Intelligence", "LLM features inside your existing products."),
        ("Docker &amp; Cloud", "DevOps", "Containerised deploys, backups and monitoring.")]
svc.append('''  <section class="section" aria-labelledby="tech-title">
''' + section_head('<span id="tech-title">' + lines("Our", "tech stack") + '</span>', '<p class="lead serif">Future-proof technologies. Maintainable code.</p>') + '''
    <div class="tech">''' + ''.join(f'''
      <div class="tech__item" data-reveal><small>{c}</small><h3>{t}</h3><p>{d}</p></div>''' for t, c, d in TECH) + '''
    </div>
  </section>''')
svc_schema = [crumbs("Services", "/services"), {"@type": "ItemList", "name": "DriesTech services", "itemListElement": [
    {"@type": "ListItem", "position": k, "item": {"@type": "Service", "name": H.unescape(t), "description": H.unescape(d), "provider": {"@id": SITE + "/#org"}, "areaServed": "Worldwide"}}
    for k, (_, t, d) in enumerate(ACC, 1)]}]
pages['services'] = page('services', "Services — Custom Software, CRM, Web &amp; Mobile Apps | DriesTech",
                         "Custom software development, CRM &amp; ERP systems, web and mobile apps, e-commerce, AI automation, DevOps, IoT and IT consulting from DriesTech, Karachi.",
                         "/services", '\n'.join(svc), svc_schema)

# ---------------- WORK ----------------
wk = [hero(("Selected", "work"), "What is a promise without proof of work?",
           "Live systems running sales, stock, learning and operations for businesses across Pakistan and beyond. Some case studies use placeholder artwork while we prepare full write-ups.")]
wk.append(stack([dict(id=slug(t), title=tuple(t.split(' ', 1)), role=c, body=d, tags=tg, img=img,
                      alt=f"{t} project preview (placeholder)", href="/contact", cta="Start a similar project") for t, c, d, img, tg in WORK], "Case studies"))
wk.append(rest("Industries<br>we have<br>built for", [("Retail &amp; trading", "POS, stock, outlets", "work-01"), ("Education", "LMS &amp; student portals", "work-02"),
                                                   ("Telecom &amp; ISP", "Billing &amp; field teams", "work-03"), ("Manufacturing", "ERP &amp; IoT", "work-04"),
                                                   ("Healthcare", "Appointments &amp; records", "work-05"), ("Logistics", "Tracking &amp; dispatch", "work-06"),
                                                   ("Real estate", "Listings &amp; CRM", "work-07"), ("Fashion", "E-commerce &amp; inventory", "work-08"),
                                                   ("Finance", "Dashboards &amp; reporting", "work-01"), ("Startups", "MVPs &amp; SaaS", "work-02")], "ind-title"))
pages['work'] = page('work', "Work &amp; Case Studies — DriesTech Software Projects",
                     "Case studies from DriesTech: trading software for Dhaga Button, the Qaabil learning platform, SpeedEx Fiber operations, manufacturing ERP and more.",
                     "/work", '\n'.join(wk), [crumbs("Work", "/work"), {"@type": "CollectionPage", "name": "DriesTech work", "url": SITE + "/work"}])

# ---------------- ABOUT ----------------
ab = [hero(("Built in", "Karachi"), "A young studio with a simple promise: software you fully own.",
           "DriesTech was founded in 2025 by Syed Kashan Abbas Naqvi, with the team shipping client work since 2024. We are a small, senior team of 2&ndash;10 people &mdash; which means you always talk to the people actually writing your code.")]
ab.append('''  <section class="section section--volt" aria-labelledby="story-title">
''' + section_head('<span id="story-title">' + lines("Our", "story") + '</span>', '''<p class="lead serif">We started DriesTech because too many businesses were stuck with software they couldn&rsquo;t change, couldn&rsquo;t move and didn&rsquo;t understand.</p>
      <p class="note">Our answer is transparent engineering: milestone-based delivery, continuous code access, automated tests on the workflows that matter, and documentation you can hand to anyone. Featured at the Young CEO Summit, we keep growing one honest partnership at a time.</p>''') + '''
  </section>''')
ab.append('''  <section class="section section--ink" aria-labelledby="fit-title">
''' + section_head('<span id="fit-title">' + lines("Before we", "kick off") + '</span>', '<p class="lead serif text-volt">Is DriesTech the right fit for your project? Before any agreement is signed, three things.</p>') + '''
    <div class="principles principles--3">
      <div class="principle" data-reveal><span class="principle__n">01</span><h3>Codebase access &amp; risk assessment</h3><p>Bringing an existing codebase? We assess its technical health under a strict NDA &mdash; with a clause that lets either party walk away if it turns out unmaintainable.</p></div>
      <div class="principle" data-reveal><span class="principle__n">02</span><h3>Two-question audit</h3><p>Scalability: can your architecture support future features? Continuity: can we successfully take over from your previous team?</p></div>
      <div class="principle" data-reveal><span class="principle__n">03</span><h3>Zero vendor lock-in</h3><p>No proprietary dependencies, hidden code or opaque implementations. We earn your partnership, we never force it.</p></div>
    </div>
  </section>''')
ab.append('''  <section class="section" aria-labelledby="how-title">
''' + section_head('<span id="how-title">' + lines("How we", "work") + '</span>', '<p class="note">A clear, milestone-based process so you always know what is happening, what it costs and what comes next.</p>') + '\n' + acc([
    ("Discovery", "We learn how your business runs, map the workflows and agree on the problems that matter most."),
    ("Scope &amp; plan", "A written scope, milestones and a fixed price or retainer &mdash; with risks raised up front."),
    ("Design", "Wireframes and interface design validated with real users before a line of production code."),
    ("Build &amp; test", "Short iterations, continuous code access, code review and automated tests on critical paths."),
    ("Launch", "Deployment, data migration, training and documentation, handed over in plain language."),
    ("Support &amp; grow", "Monitoring, updates, backups and new features as your business evolves.")]) + '''
  </section>''')
ab.append('''  <section class="section section--paper" aria-labelledby="people-title">
''' + section_head('<span id="people-title">' + lines("The people", "behind it") + '</span>', '<p class="note">Engineers, designers and builders who obsess over every detail.</p><a class="link-arrow" href="/team">Meet the team <span aria-hidden="true">&rarr;</span></a>') + '''
  </section>''')
pages['about'] = page('about', "About DriesTech — IT Services &amp; Consulting Company in Karachi",
                      "About DriesTech: founded in 2025 in Karachi by Syed Kashan Abbas Naqvi. Transparent, milestone-based custom software development with zero vendor lock-in.",
                      "/about", '\n'.join(ab), [crumbs("About", "/about"), {"@type": "AboutPage", "name": "About DriesTech", "url": SITE + "/about", "about": {"@id": SITE + "/#org"}}, ORG])

# ---------------- CONTACT ----------------
FAQ = [
    ("Do I own the code?", "Yes, 100%. You get full source access from day one and the software is entirely yours."),
    ("How long does a project take?", "A focused MVP usually takes 4&ndash;10 weeks; larger platforms are delivered in milestones over a few months."),
    ("Do you work with international clients?", "Yes. We work remotely with clients worldwide and overlap with UK, EU, Gulf and US hours."),
    ("Can you take over an existing project?", "Yes, after a codebase and risk assessment under NDA so both sides know what we are taking on."),
    ("Do you offer support after launch?", "Yes &mdash; maintenance, hosting, monitoring, backups and new features on a monthly plan."),
]
ct = [hero(("Let&rsquo;s", "talk"), "Tell us what you want to build. We reply within one working day.",
           '<a href="mailto:driestech@gmail.com">driestech@gmail.com</a><br><a href="tel:+923352049834">+92 335 2049834</a><br>Karachi, Sindh, Pakistan',
           '<div class="hero-links" data-hero-fade><a class="link-arrow" href="https://wa.me/923352049834" target="_blank" rel="noopener">WhatsApp us <span aria-hidden="true">&rarr;</span></a><a class="link-arrow" href="https://pk.linkedin.com/company/driestech" target="_blank" rel="noopener">LinkedIn <span aria-hidden="true">&rarr;</span></a></div>')]
ct.append('''  <section class="section section--ink" id="project" aria-labelledby="form-title">
''' + section_head('<span id="form-title">' + lines("Start a", "project") + '</span>', '<p class="lead serif text-volt">Your ideas are welcome. The more you tell us, the better our first answer.</p>') + '''
    <form class="form" name="project" method="POST" data-netlify="true" netlify-honeypot="company_url" action="/contact">
      <input type="hidden" name="form-name" value="project">
      <p class="sr-only"><label>Leave empty <input name="company_url" tabindex="-1" autocomplete="off"></label></p>
      <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" placeholder="Jane Doe" required></div>
      <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" placeholder="you@company.com" required></div>
      <div class="field"><label for="f-company">Company</label><input id="f-company" name="company" autocomplete="organization" placeholder="Company name"></div>
      <div class="field"><label for="f-type">Project type</label><select id="f-type" name="type"><option>Custom software</option><option>CRM / ERP</option><option>Website</option><option>Mobile app</option><option>E-commerce</option><option>AI / automation</option><option>DevOps / IoT</option><option>Something else</option></select></div>
      <div class="field"><label for="f-budget">Budget (USD)</label><select id="f-budget" name="budget"><option>Under $2k</option><option>$2k &ndash; $5k</option><option>$5k &ndash; $15k</option><option>$15k+</option><option>Not sure yet</option></select></div>
      <div class="field"><label for="f-time">Timeline</label><select id="f-time" name="timeline"><option>ASAP</option><option>1 &ndash; 3 months</option><option>3 &ndash; 6 months</option><option>Flexible</option></select></div>
      <div class="field field--full"><label for="f-msg">About the project</label><textarea id="f-msg" name="message" rows="4" placeholder="What should it do, who uses it, what exists today?" required></textarea></div>
      <button class="btn-big" type="submit"><span>Send it</span><span aria-hidden="true">&rarr;</span></button>
      <p class="form-status" role="status" aria-live="polite"></p>
    </form>
  </section>''')
ct.append('''  <section class="section section--sage" id="careers" aria-labelledby="careers-title">
''' + section_head('<span id="careers-title">' + lines("Join", "the team") + '</span>', '<p class="lead serif">Laravel, Flutter, React or design &mdash; if you care about craft, we want to hear from you.</p><a class="link-arrow" href="mailto:driestech@gmail.com?subject=Careers%20at%20DriesTech">Send your CV <span aria-hidden="true">&rarr;</span></a>') + '''
  </section>''')
ct.append('''  <section class="section section--volt" aria-labelledby="faq-title">
''' + section_head('<span id="faq-title">' + lines("FAQ") + '</span>', '<p class="note">Quick answers to what most clients ask first.</p>') + '\n' + acc(FAQ) + '''
  </section>''')
pages['contact'] = page('contact', "Contact DriesTech — Start Your Software Project",
                        "Contact DriesTech in Karachi to start your custom software, CRM, website or mobile app project. Email driestech@gmail.com or call +92 335 2049834.",
                        "/contact", '\n'.join(ct), [crumbs("Contact", "/contact"), {"@type": "ContactPage", "name": "Contact DriesTech", "url": SITE + "/contact", "about": {"@id": SITE + "/#org"}},
                        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": H.unescape(a)}} for q, a in FAQ]}])

for name, html in pages.items():
    open(f'{name}.html', 'w', encoding='utf8').write(html)

open('404.html', 'w', encoding='utf8').write('''<!doctype html>
<html lang="en">
<head>
<!--@include head title="Page not found — DriesTech" desc="This page does not exist. Head back to DriesTech." path="/404"-->
<meta name="robots" content="noindex">
</head>
<body data-page="404">
<!--@include chrome-->
<main id="main">
  <section class="notfound">
    <div>
      <h1 class="display">404</h1>
      <p class="lead serif notfound__lead">This page took a wrong turn.</p>
      <a class="link-arrow" href="/">Back to home <span aria-hidden="true">&rarr;</span></a>
    </div>
  </section>
</main>
<!--@include footer-->
<script type="module" src="/src/main.js"></script>
</body>
</html>
''')
print('pages written')
