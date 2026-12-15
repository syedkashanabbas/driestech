// Reads Markdown content at build time (blog posts + service pages).
// Add a new blog post: drop a .md file into content/blog with the same frontmatter as the others, run `npm run images` (cover) and build.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const ROOT = process.cwd();

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  author: string;
  tags: string[];
  keywords: string[];
  cover: string;
  html: string;
  readingMinutes: number;
  headings: { id: string; text: string }[];
};

export type Service = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  keyword: string;
  intro: string;
  order: number;
  tags: string[];
  faqs: { q: string; a: string }[];
  html: string;
};

const slugId = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function render(md: string) {
  const headings: { id: string; text: string }[] = [];
  const renderer = new marked.Renderer();
  renderer.heading = ({ tokens, depth }) => {
    const text = marked.Parser.parseInline(tokens);
    const id = slugId(text);
    if (depth === 2) headings.push({ id, text: text.replace(/<[^>]+>/g, '') });
    return `<h${depth} id="${id}">${text}</h${depth}>`;
  };
  renderer.link = ({ href, title, tokens }) => {
    const text = marked.Parser.parseInline(tokens);
    const ext = /^https?:\/\//.test(href);
    return `<a href="${href}"${title ? ` title="${title}"` : ''}${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  };
  // task-list items: decorative tick instead of an unlabeled disabled checkbox
  renderer.checkbox = ({ checked }) => `<span class="tick" aria-hidden="true">${checked ? '✓' : '□'}</span> `;
  renderer.table = (token) => {
    const head = token.header.map((c) => `<th>${marked.Parser.parseInline(c.tokens)}</th>`).join('');
    const labels = token.header.map((c) => c.text.replace(/[*_`"<>]/g, '').trim());
    const rows = token.rows.map((r) => `<tr>${r.map((c, i) => `<td data-label="${labels[i] || ''}">${marked.Parser.parseInline(c.tokens)}</td>`).join('')}</tr>`).join('');
    return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  const html = marked.parse(md, { renderer, gfm: true, async: false }) as string;
  return { html, headings };
}

function readDir(dir: string) {
  const full = path.join(ROOT, 'content', dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((f) => f.endsWith('.md')).map((f) => ({ slug: f.replace(/\.md$/, ''), ...matter(fs.readFileSync(path.join(full, f), 'utf8')) }));
}

export function getPosts(): Post[] {
  return readDir('blog')
    .map(({ slug, data, content }) => {
      const { html, headings } = render(content);
      const words = content.split(/\s+/).length;
      return {
        slug,
        title: String(data.title),
        description: String(data.description || ''),
        date: String(data.date),
        updated: data.updated ? String(data.updated) : undefined,
        author: String(data.author || 'DriesTech Team'),
        tags: (data.tags as string[]) || [],
        keywords: (data.keywords as string[]) || [],
        cover: String(data.cover || `/images/blog/${slug}.webp`),
        html,
        headings,
        readingMinutes: Math.max(1, Math.round(words / 220)),
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}
export const getPost = (slug: string) => getPosts().find((p) => p.slug === slug);

export function getServices(): Service[] {
  return readDir('services')
    .map(({ slug, data, content }) => ({
      slug,
      title: String(data.title),
      metaTitle: String(data.metaTitle || data.title),
      description: String(data.description || ''),
      keyword: String(data.keyword || ''),
      intro: String(data.intro || ''),
      order: Number(data.order || 99),
      tags: (data.tags as string[]) || [],
      faqs: (data.faqs as { q: string; a: string }[]) || [],
      html: render(content).html,
    }))
    .sort((a, b) => a.order - b.order);
}
export const getService = (slug: string) => getServices().find((s) => s.slug === slug);

export const fmtDate = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
