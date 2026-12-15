// Generates placeholder (fake) artwork into public/images.
// Replace any file there with a real photo of the same name (or update the <img src>).
import { mkdirSync, writeFileSync } from 'node:fs';

const out = new URL('../public/images/', import.meta.url);
mkdirSync(out, { recursive: true });

const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const grain = `<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;

// Portrait: coloured studio backdrop + soft lit silhouette.
function portrait(i, bg, shirt, skin, hair) {
  const r = rand(i * 97 + 13);
  const headX = 300 + (r() - 0.5) * 50;
  const tilt = (r() - 0.5) * 8;
  const long = r() > 0.55;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 540" preserveAspectRatio="xMidYMid slice">
<defs>
<radialGradient id="bg" cx="${40 + r() * 30}%" cy="35%" r="80%"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient>
<linearGradient id="sk" x1="0" x2="1"><stop offset="0" stop-color="${skin}"/><stop offset="1" stop-color="${skin}" stop-opacity=".72"/></linearGradient>
<linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shirt[0]}"/><stop offset="1" stop-color="${shirt[1]}"/></linearGradient>
${grain}
</defs>
<rect width="600" height="540" fill="url(#bg)"/>
<g transform="rotate(${tilt} ${headX} 260)">
${long ? `<path d="M${headX - 95} 210 q0 -130 95 -130 q95 0 95 130 l12 190 h-214z" fill="${hair}"/>` : ''}
<path d="M${headX - 190} 560 q10 -170 190 -175 q180 5 190 175z" fill="url(#sh)"/>
<rect x="${headX - 34}" y="300" width="68" height="70" rx="20" fill="url(#sk)"/>
<ellipse cx="${headX}" cy="235" rx="78" ry="96" fill="url(#sk)"/>
<path d="M${headX - 82} 220 q-4 -105 82 -108 q90 2 84 110 q-30 -60 -84 -58 q-50 0 -82 56z" fill="${hair}"/>
</g>
<rect width="600" height="540" filter="url(#g)"/>
</svg>`;
}

// Abstract "project" artwork: UI mock / chevrons.
function project(i, a, b, c) {
  const r = rand(i * 31 + 7);
  let bars = '';
  for (let k = 0; k < 6; k++) {
    const h = 60 + r() * 160;
    bars += `<rect x="${520 + k * 70}" y="${600 - h}" width="44" height="${h}" fill="${c}" opacity="${0.5 + k * 0.08}"/>`;
  }
  let lines = '';
  for (let k = 0; k < 7; k++) lines += `<rect x="150" y="${300 + k * 42}" width="${200 + r() * 140}" height="14" rx="7" fill="${c}" opacity=".35"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>${grain}</defs>
<rect width="1200" height="800" fill="url(#p)"/>
<g opacity=".18" stroke="${c}" fill="none" stroke-width="2">${Array.from({ length: 22 }, (_, k) => `<path d="M${k * 60} 0 l40 200 l-40 200 l40 200 l-40 200"/>`).join('')}</g>
<rect x="110" y="150" width="980" height="520" rx="22" fill="#0d0d0d" opacity=".82"/>
<rect x="110" y="150" width="980" height="56" rx="22" fill="#1d1d1d"/>
<circle cx="150" cy="178" r="9" fill="${c}"/><circle cx="180" cy="178" r="9" fill="${c}" opacity=".6"/><circle cx="210" cy="178" r="9" fill="${c}" opacity=".3"/>
<rect x="150" y="240" width="300" height="34" rx="6" fill="${c}"/>
${lines}${bars}
<rect width="1200" height="800" filter="url(#g)"/>
</svg>`;
}

const bgs = [
  ['#dcebd3', '#a9c79c'], ['#f5f3ec', '#cfcabb'], ['#1c7150', '#0b3a28'], ['#c9f45b', '#8fb92a'],
  ['#2f5d4a', '#14302a'], ['#e7e3d6', '#b9b39f'], ['#7fa88f', '#3f6b56'], ['#0e4b35', '#041f15'],
];
const shirts = [['#0e4b35', '#062a1d'], ['#f5f3ec', '#d4cfc0'], ['#1f2a26', '#0a0f0d'], ['#3f6b56', '#1d3a2d'], ['#111', '#000'], ['#c9f45b', '#94b832']];
const skins = ['#c99a78', '#b07f5e', '#e0b494', '#8f6248', '#d4a582'];
const hairs = ['#1a120d', '#2b1b12', '#0c0c0c', '#3b2617'];

for (let i = 1; i <= 24; i++) {
  const svg = portrait(i, bgs[i % bgs.length], shirts[i % shirts.length], skins[i % skins.length], hairs[i % hairs.length]);
  writeFileSync(new URL(`team-${String(i).padStart(2, '0')}.svg`, out), svg);
}

const palettes = [
  ['#0e4b35', '#062a1d', '#c9f45b'], ['#1c7150', '#0b3a28', '#f5f3ec'], ['#dcebd3', '#a9c79c', '#0e4b35'],
  ['#c9f45b', '#8fb92a', '#062a1d'], ['#062a1d', '#000000', '#c9f45b'], ['#f5f3ec', '#cfcabb', '#1c7150'],
  ['#2f5d4a', '#0e1f18', '#dcebd3'], ['#3f6b56', '#13261d', '#c9f45b'],
];
palettes.forEach((p, i) => writeFileSync(new URL(`work-${String(i + 1).padStart(2, '0')}.svg`, out), project(i + 1, ...p)));

// Studio / menu image
writeFileSync(new URL('studio.svg', out), project(42, '#1c7150', '#062a1d', '#c9f45b'));

console.log('placeholders written');
