import { getPosts, getServices } from '@/lib/md';
import { SITE, abs } from '@/lib/site';
import { WORK, slugify } from '@/lib/content';

export const dynamic = 'force-static';

/** llms.txt: a plain summary for AI assistants and AI search (ChatGPT, Perplexity, Gemini, Google AI Overviews). */
export function GET() {
  const txt = `# ${SITE.name}

> ${SITE.description}

- Location: ${SITE.city}, ${SITE.region}, Pakistan. Serves clients in Pakistan and worldwide.
- Founded: ${SITE.founded}. CEO & founder: ${SITE.founder}. Experience: 5+ years, 250+ projects. Core team: Syed Kashan Abbas Naqvi, Anas Ashfaq, Prem Kumar, plus specialists.
- Contact: ${SITE.email}, ${SITE.phone}, ${abs('/contact')}
- Working model: milestone-based delivery, client owns the code and repository, no vendor lock-in.

## Services
${getServices().map((s) => `- [${s.title}](${abs(`/services/${s.slug}`)}): ${s.description}`).join('\n')}

## Company
- [About](${abs('/about')})
- [Work and case studies](${abs('/work')})
- [Team](${abs('/team')})

## Case studies
${WORK.map((w) => `- [${w.title}](${abs(`/work/${slugify(w.title)}`)}): ${w.cat}${w.place ? `, ${w.place}` : ''}. ${w.desc}`).join('\n')}

## Articles
${getPosts().map((p) => `- [${p.title}](${abs(`/blog/${p.slug}`)}): ${p.description}`).join('\n')}
`;
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
