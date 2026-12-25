import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { getServices } from '@/lib/md';
import { CASES, CLIENTS, FAQ, LEADERS, PRINCIPLES, PROCESS_STEPS, TECH, WORK, slugify } from '@/lib/content';
import { SITE } from '@/lib/site';

/** What DRIX knows: always the overview below, plus the page sections that match the question.
 *  Everything comes from the site's own content, so editing a page also teaches DRIX. */
let core = '';
export function overview() {
  if (core) return core;
  core = `# ${SITE.name}
${SITE.description}
Based in Karachi, Pakistan; works remotely with clients worldwide. Founded ${SITE.founded} by ${SITE.founder}. The team has 5+ years of experience and 250+ projects.
Email ${SITE.email} | Phone and WhatsApp ${SITE.phone} (${SITE.whatsapp}) | Contact page /contact | LinkedIn ${SITE.social.linkedin} | Instagram ${SITE.social.instagram}
Replies within one working day.

# Services
${getServices().map((s) => `## ${s.title} (/services/${s.slug})\n${s.intro}\n${s.faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n')}`).join('\n\n')}

# General questions
${FAQ.map(([q, a]) => `Q: ${q}\nA: ${a}`).join('\n')}

# How we work (/process)
${PROCESS_STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.body}`).join('\n')}

# Principles
${PRINCIPLES.map(([a, b]) => `- ${a}: ${b}`).join('\n')}

# Technology
${TECH.map((t) => `- ${t.join(': ')}`).join('\n')}

# Team (/team)
${LEADERS.map((l) => `- ${l.first} ${l.last}, ${l.role}: ${l.body}`).join('\n')}

# Work (/work)
${WORK.map((w) => `- ${w.title} (/work/${slugify(w.title)}), ${w.cat}${w.place ? `, ${w.place}` : ''}: ${w.desc}${w.status ? ` [${w.status}]` : ''}`).join('\n')}
Other companies worked with: ${CLIENTS.join(', ')}

# Other pages
About /about, Blog /blog, Lab /lab, Privacy /privacy-policy, Terms /terms`;
  return core;
}

type Part = { page: string; title: string; text: string; words: Set<string> };
let parts: Part[] = [];
const words = (t: string) => t.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
function sections() {
  if (parts.length) return parts;
  const add = (page: string, title: string, text: string) => parts.push({ page, title, text: text.trim().slice(0, 2600), words: new Set(words(`${title} ${text}`)) });
  for (const dir of ['services', 'blog']) {
    const full = path.join(process.cwd(), 'content', dir);
    for (const f of fs.readdirSync(full).filter((x) => x.endsWith('.md'))) {
      const { data, content } = matter(fs.readFileSync(path.join(full, f), 'utf8'));
      for (const s of content.split(/^## /m)) {
        const [h, ...rest] = s.split('\n');
        if (s.trim()) add(`/${dir}/${f.slice(0, -3)}`, `${data.title}: ${h}`, rest.join('\n') || h);
      }
    }
  }
  for (const w of WORK) {
    const c = CASES[w.title] || CASES[slugify(w.title)];
    if (c) add(`/work/${slugify(w.title)}`, `Case study ${w.title}`, `${c.brief}\n${c.challenge}\n${c.built.map((b) => b.join(': ')).join('\n')}`);
  }
  return parts;
}

/** The few sections whose rarer words match the question best. */
export function lookUp(question: string, max = 4) {
  const all = sections();
  const q = [...new Set(words(question))];
  const weight = new Map(q.map((w) => [w, Math.log(all.length / (1 + all.filter((p) => p.words.has(w)).length))]));
  return all.map((p) => ({ p, s: q.reduce((n, w) => n + (p.words.has(w) ? Math.max(0, weight.get(w)!) * (p.title.toLowerCase().includes(w) ? 2 : 1) : 0), 0) }))
    .filter((x) => x.s > 1.5).sort((a, b) => b.s - a.s).slice(0, max)
    .map(({ p }) => `## ${p.title} (${p.page})\n${p.text}`).join('\n\n');
}
