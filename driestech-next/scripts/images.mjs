// Converts every source image to optimised WebP (+ generates blog covers).
// Usage: npm run images     (put real .jpg/.png/.svg photos in scripts/source-images with the same name to replace placeholders)
import sharp from 'sharp';
import { readdirSync, mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
// write via Node (supports long Windows paths) instead of sharp.toFile
const save = async (pipeline, file) => writeFileSync(file, await pipeline.toBuffer());
import { join, parse } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const src = join(root, 'scripts', 'source-images');
const out = join(root, 'public', 'images');
const blogOut = join(out, 'blog');
mkdirSync(blogOut, { recursive: true });

const sizes = { team: 720, work: 1400, studio: 1400 };
let n = 0;
for (const f of readdirSync(src)) {
  const { name, ext } = parse(f);
  if (!['.svg', '.jpg', '.jpeg', '.png', '.webp'].includes(ext.toLowerCase())) continue;
  const width = name.endsWith('-mobile') ? 780 : sizes[name.split('-')[0]] || 1200; // phone screenshots stay phone-sized
  const input = readFileSync(join(src, f));
  await save(sharp(input, { density: 144 }).resize({ width, withoutEnlargement: false }).webp({ quality: 78, effort: 5 }), join(out, `${name}.webp`));
  // small variant for mobile / thumbnails
  await save(sharp(input, { density: 96 }).resize({ width: Math.round(width / 2) }).webp({ quality: 74 }), join(out, `${name}-sm.webp`));
  n += 2;
}

// Blog covers: one per markdown post (green brand artwork with the title)
const blogDir = join(root, 'content', 'blog');
const palettes = [['#0e4b35', '#062a1d', '#c9f45b'], ['#1c7150', '#0b3a28', '#f5f3ec'], ['#dcebd3', '#a9c79c', '#0e4b35'], ['#c9f45b', '#8fb92a', '#062a1d'], ['#062a1d', '#000', '#c9f45b'], ['#2f5d4a', '#0e1f18', '#dcebd3']];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
if (existsSync(blogDir)) {
  const posts = readdirSync(blogDir).filter((f) => f.endsWith('.md'));
  for (const [i, f] of posts.entries()) {
    const slug = f.replace(/\.md$/, '');
    const title = (readFileSync(join(blogDir, f), 'utf8').match(/^title:\s*"?(.+?)"?\s*$/m) || [, slug])[1];
    const [a, b, c] = palettes[i % palettes.length];
    const words = title.toUpperCase().split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > 22) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
    lines.push(cur.trim());
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#g)"/>
<g stroke="${c}" stroke-opacity=".22" fill="none">${Array.from({ length: 70 }, (_, k) => `<path d="M${k * 24} -20 l18 120 l-18 120 l18 120 l-18 120 l18 120 l-18 120 l18 120 l-18 120"/>`).join('')}</g>
<text x="90" y="160" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="30" fill="${c}" letter-spacing="4">DRIESTECH JOURNAL</text>
${lines.slice(0, 4).map((l, k) => `<text x="86" y="${330 + k * 118}" font-family="Impact, Arial Narrow, Arial, sans-serif" font-size="112" fill="${c}">${esc(l)}</text>`).join('')}
</svg>`;
    await save(sharp(Buffer.from(svg)).webp({ quality: 80 }), join(blogOut, `${slug}.webp`));
    n++;
  }
}

// Social share (Open Graph) images: 1200x630 JPG — JPG because LinkedIn/WhatsApp/Facebook all accept it reliably
const ogOut = join(root, 'public', 'og');
mkdirSync(ogOut, { recursive: true });
const wrap = (t, max) => { const ls = []; let cur = ''; for (const w of t.toUpperCase().split(' ')) { if ((cur + ' ' + w).trim().length > max) { ls.push(cur.trim()); cur = w; } else cur += ' ' + w; } ls.push(cur.trim()); return ls; };
async function ogImage(label, title, file, [a, b, c]) {
  const ls = wrap(title, 20).slice(0, 4);
  const size = ls.length > 3 ? 82 : 96;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<g stroke="${c}" stroke-opacity=".18" fill="none">${Array.from({ length: 52 }, (_, k) => `<path d="M${k * 24} -20 l18 110 l-18 110 l18 110 l-18 110 l18 110 l-18 110"/>`).join('')}</g>
<text x="70" y="104" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="26" fill="${c}" letter-spacing="4">${esc(label)}</text>
${ls.map((l, k) => `<text x="66" y="${232 + k * (size + 8)}" font-family="Impact, Arial Narrow, Arial, sans-serif" font-size="${size}" fill="${c}">${esc(l)}</text>`).join('')}
<text x="70" y="580" font-family="Arial, sans-serif" font-size="26" fill="${c}" fill-opacity=".85">driestech · Software house in Karachi</text>
</svg>`;
  await save(sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }), join(ogOut, file));
  n++;
}
const titleOf = (file) => (readFileSync(file, 'utf8').match(/^title:\s*"?(.+?)"?\s*$/m) || [])[1];
for (const [kind, label] of [['blog', 'DRIESTECH JOURNAL'], ['services', 'DRIESTECH SERVICES']]) {
  const dir = join(root, 'content', kind);
  if (!existsSync(dir)) continue;
  for (const [i, f] of readdirSync(dir).filter((x) => x.endsWith('.md')).entries()) {
    const slug = f.replace(/\.md$/, '');
    await ogImage(label, titleOf(join(dir, f)) || slug, `${kind}-${slug}.jpg`, palettes[i % palettes.length]);
  }
}

// brand marks
for (const f of ['mark-white', 'mark-volt', 'mark-green']) {
  await save(sharp(join(root, 'public', 'brand', `${f}.png`)).webp({ quality: 90 }), join(root, 'public', 'brand', `${f}.webp`));
  n++;
}
console.log(`images: ${n} image files written`);
