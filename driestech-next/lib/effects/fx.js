// Extra interaction layer: cursor, magnetic elements, text scramble, card tilt,
// hero logo parallax, scroll-velocity marquee and hover prefetch.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- custom cursor ---------- */
function cursor() {
  if (!finePointer || reduced) return;
  const dot = document.createElement('div');
  dot.className = 'cursor';
  dot.setAttribute('aria-hidden', 'true');
  dot.innerHTML = '<span class="cursor__label"></span>';
  document.body.append(dot);
  document.documentElement.classList.add('has-cursor');
  const label = dot.firstChild;
  const x = gsap.quickTo(dot, 'x', { duration: 0.35, ease: 'power3.out' });
  const y = gsap.quickTo(dot, 'y', { duration: 0.35, ease: 'power3.out' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); dot.classList.add('is-visible'); }, { passive: true });
  document.addEventListener('pointerleave', () => dot.classList.remove('is-visible'));
  addEventListener('pointerdown', () => dot.classList.add('is-down'));
  addEventListener('pointerup', () => dot.classList.remove('is-down'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('a, button, [data-cursor], input, textarea, select, .roster__row');
    dot.classList.toggle('is-hover', !!t && !t.matches('input, textarea, select'));
    dot.classList.toggle('is-text', !!t && t.matches('input, textarea'));
    const text = t?.closest('[data-cursor]')?.dataset.cursor || (t?.matches('.work-card') ? 'View' : '');
    label.textContent = text;
    dot.classList.toggle('has-label', !!text);
  });
}

/* ---------- magnetic ---------- */
function magnetic() {
  if (!finePointer || reduced) return;
  $$('.cta__arrow, .hero__arrow, .rail__toggle, .btn-big, .link-arrow, .footer__hello a, [data-magnetic]').forEach((el) => {
    const host = el.closest('.cta__band') || el;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
    const strength = el.matches('.cta__arrow') ? 0.18 : 0.32;
    host.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    host.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ---------- text scramble on hover ---------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_#';
function scramble(el) {
  const final = el.dataset.text || (el.dataset.text = el.textContent);
  let frame = 0;
  cancelAnimationFrame(el._raf);
  const run = () => {
    const out = [...final].map((ch, i) => (ch === ' ' || i < frame / 2 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    el.textContent = out;
    if (frame++ < final.length * 2) el._raf = requestAnimationFrame(run);
    else el.textContent = final;
  };
  run();
}
function scrambles() {
  if (reduced) return;
  // only plain-text targets, so markup inside is never lost
  $$('.footer__col a, .menu__social a, .roster__name, .eyebrow, .stack__count').forEach((el) => {
    if (el.children.length) return;
    const host = el.closest('a, li') || el;
    host.addEventListener('pointerenter', () => scramble(el));
  });
}

/* ---------- 3D tilt cards ---------- */
function tilt() {
  if (!finePointer || reduced) return;
  $$('.work-card, .tech__item, .principle, .stack__media').forEach((card) => {
    card.style.transformStyle = 'preserve-3d';
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    gsap.set(card, { transformPerspective: 900 });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * 6); rx(-py * 6);
      card.style.setProperty('--mx', `${(px + 0.5) * 100}%`);
      card.style.setProperty('--my', `${(py + 0.5) * 100}%`);
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

/* ---------- hero logo: follows pointer + spins with scroll ---------- */
function heroMark() {
  const mark = document.querySelector('.hero-mark');
  if (!mark || reduced) return;
  const img = mark.querySelector('img');
  gsap.from(img, { scale: 0.6, rotate: -25, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.6 });
  gsap.to(img, { rotate: 30, yPercent: 25, ease: 'none', scrollTrigger: { trigger: mark.closest('.hero'), start: 'top top', end: 'bottom top', scrub: true } });
  if (!finePointer) return;
  const x = gsap.quickTo(mark, 'x', { duration: 1.2, ease: 'expo.out' });
  const y = gsap.quickTo(mark, 'y', { duration: 1.2, ease: 'expo.out' });
  const hero = mark.closest('.hero');
  hero.addEventListener('pointermove', (e) => {
    x((e.clientX / innerWidth - 0.5) * 60);
    y((e.clientY / innerHeight - 0.5) * 60);
  });
}

/* ---------- marquee speeds up with scroll velocity ---------- */
function marquee() {
  const track = document.querySelector('.marquee__track');
  if (!track || reduced) return;
  track.style.animation = 'none';
  let x = 0, speed = 1, dir = -1;
  ScrollTrigger.create({
    trigger: track, start: 'top bottom', end: 'bottom top',
    onUpdate: (self) => {
      dir = self.direction === 1 ? -1 : 1;
      speed = 1 + Math.min(Math.abs(self.getVelocity()) / 220, 9);
    },
  });
  gsap.ticker.add((_, dt) => {
    const half = track.scrollWidth / 2;
    x += dir * speed * dt * 0.06;
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    speed += (1 - speed) * 0.06;
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
}

/* ---------- prefetch internal pages on hover (faster navigation) ---------- */
function prefetch() {
  const done = new Set([location.pathname]);
  document.addEventListener('pointerover', (e) => {
    const a = e.target.closest('a[href^="/"]');
    if (!a) return;
    const path = new URL(a.href).pathname;
    if (done.has(path)) return;
    done.add(path);
    const l = document.createElement('link');
    l.rel = 'prefetch'; l.href = path;
    document.head.append(l);
  });
}

export function initFx() {
  cursor();
  magnetic();
  scrambles();
  tilt();
  heroMark();
  marquee();
  prefetch();
}
