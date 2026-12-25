import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initFx } from './fx.js';
import { initBlocks, playBlocks, playStory, skipStory, endStory, heroProgress, slotOf, STORY_SECONDS } from './blocks/engine.js';

// tells the inline failsafe in layout.tsx that effects loaded
document.documentElement.classList.add('fx-ready');

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(hover: none)').matches;
const root = document.documentElement;

/* ---------------- smooth scroll ---------------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3.2), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------------- zigzag line fields ---------------- */
// Many thin vertical chevron lines with a travelling "fold" — drawn on canvas.
const fields = [];
function initZigzag(canvas) {
  const ctx = canvas.getContext('2d');
  const color = canvas.dataset.color || 'rgba(201,244,91,.3)';
  const f = { canvas, ctx, color, w: 0, h: 0, visible: false, mx: 0.5, phase: Math.random() * 10 };
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    f.w = r.width; f.h = r.height;
    canvas.width = Math.max(1, r.width * dpr);
    canvas.height = Math.max(1, r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(f, 0);
  };
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas); else addEventListener('resize', resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => (f.visible = e.isIntersecting)).observe(canvas); else f.visible = true;
  canvas.parentElement.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    f.mx = (e.clientX - r.left) / r.width;
  });
  fields.push(f);
  resize();
}
function draw(f, t) {
  const { ctx, w, h } = f;
  if (!w || !h) return;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = f.color;
  ctx.lineWidth = 1;
  const gap = w < 500 ? 11 : 14;
  const seg = Math.max(70, h / 5.5);
  const center = w * (0.35 + 0.3 * Math.sin(t * 0.00025 + f.phase)) * 0.6 + w * f.mx * 0.4;
  const spread = w * 0.22;
  for (let x0 = -gap * 6; x0 < w + gap * 2; x0 += gap) {
    const d = (x0 - center) / spread;
    const bulge = Math.exp(-d * d);
    const amp = 12 + bulge * 34 + Math.sin(x0 * 0.02 + t * 0.0006) * 3;
    const shift = Math.sin(t * 0.0004 + x0 * 0.004) * seg * 0.15;
    ctx.beginPath();
    for (let k = -1, y = -seg + shift; y < h + seg; k++, y += seg / 2) {
      const x = x0 + (k % 2 ? amp : 0) + bulge * 10;
      k === -1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
$$('[data-zigzag]').forEach(initZigzag);
if (!reduced) {
  gsap.ticker.add(() => {
    const t = performance.now();
    for (const f of fields) if (f.visible) draw(f, t);
  });
}

/* ---------------- rail: progress + clock ---------------- */
const progress = $('.rail__progress');
const setProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress?.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
};
addEventListener('scroll', setProgress, { passive: true });
setProgress();

const clock = $('[data-clock]');
const tick = () => {
  if (!clock) return;
  const t = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Karachi' }).format(new Date());
  clock.textContent = `${t} PKT`;
};
tick();
setInterval(tick, 15000);
$$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------------- menu ---------------- */
const menu = $('#site-menu');
const toggle = $('.rail__toggle');
let menuOpen = false;
let menuTl;
if (menu) {
  menu.hidden = false;
  menuTl = gsap.timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo(menu, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.75, ease: 'expo.inOut' })
    .from($('.menu__media img', menu), { scale: 1.25, duration: 1.1, ease: 'expo.out' }, 0.35)
    .from($$('.menu__links a', menu), { yPercent: 110, duration: 0.8, stagger: 0.05, ease: 'expo.out' }, 0.4)
    .from($$('.menu__social li, .menu__caption', menu), { opacity: 0, y: 10, duration: 0.5, stagger: 0.04 }, 0.6);
}
function setMenu(open) {
  menuOpen = open;
  root.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (open) { menuTl.timeScale(1).play(); lenis?.stop(); $('.menu__links a', menu)?.focus({ preventScroll: true }); }
  else { menuTl.timeScale(1.6).reverse(); lenis?.start(); }
}
toggle?.addEventListener('click', () => setMenu(!menuOpen));
addEventListener('keydown', (e) => e.key === 'Escape' && menuOpen && setMenu(false));

/* ---------------- loader + page transitions ---------------- */
const loader = $('.loader');
// the loader intro only plays on the first home-page visit (set by the inline script in layout.tsx),
// so visitors landing from Google on any other page see content immediately (better LCP)
const firstVisit = document.documentElement.classList.contains('intro');
try { sessionStorage.setItem('dt-visited', '1'); } catch (e) {}

/* First visit: a 13-second 3D story that says who we are, one shape per sentence. Any click, key or scroll skips it. */
async function story3d() {
  const box = $('.intro3d');
  if (!box || !root.classList.contains('gl') || !root.classList.contains('intro') || root.classList.contains('wipe') || reduced || scrollY > 10 || location.hash) return false;
  const lines = $$('p', box), bars = $$('.intro3d__bar i', box);
  const skip = () => skipStory();
  const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    events.forEach((e) => removeEventListener(e, skip));
    root.classList.remove('intro3d-on');
    lenis?.start();
    heroIn();
  };
  const ok = await playStory((n) => {
    if (n < lines.length) { lines.forEach((l, i) => l.classList.toggle('is-on', i === n)); bars.forEach((b, i) => b.classList.toggle('is-on', i <= n)); return; }
    finish();
  });
  if (!ok) return false;
  setTimeout(() => { if (!done) endStory(); finish(); }, (STORY_SECONDS + 3) * 1000); // whatever happens (scrolled away, graphics lost), the page always opens
  root.classList.add('intro3d-on');
  root.classList.remove('intro');
  lenis?.stop();
  lines[0].classList.add('is-on'); bars[0]?.classList.add('is-on');
  events.forEach((e) => addEventListener(e, skip, { passive: true }));
  gsap.to(loader, { opacity: 0, duration: 0.35, onComplete: () => { loader.style.display = 'none'; loader.style.opacity = ''; } });
  return true;
}

function intro() {
  const tl = gsap.timeline({ onComplete: () => loader && (loader.style.display = 'none') });
  // arrived through the page wipe: uncover the new page
  if (root.classList.contains('wipe') && loader) {
    try { sessionStorage.removeItem('dt-wipe'); } catch (e) {}
    const to = $('[data-loader-to]', loader);
    const logo = $$('.loader__logo span', loader);
    if (to) to.textContent = root.getAttribute('data-wipe') || '';
    loader.style.display = 'grid';
    // keep the logo hidden until the page name has gone (removing .wipe would otherwise show both at once)
    gsap.set(logo, { opacity: 0, yPercent: 100 });
    root.classList.remove('wipe', 'intro');
    if (reduced) { loader.style.display = 'none'; return tl.add(heroIn()); }
    tl.to(to, { yPercent: -40, opacity: 0, duration: 0.4, ease: 'expo.in' }, 0.15)            // 1. page name leaves
      .add(() => { if (to) to.textContent = ''; })
      .to(logo, { opacity: 1, yPercent: 0, duration: 0.55, stagger: 0.08, ease: 'expo.out' })  // 2. then the DriesTech logo
      .to({}, { duration: 0.25 })
      .to(loader, { yPercent: -100, rotate: -2.5, transformOrigin: '0% 100%', duration: 0.9, ease: 'expo.inOut' }) // 3. then the page
      .add(heroIn(), '-=0.45')
      .add(() => { if (to) gsap.set(to, { clearProps: 'all' }); gsap.set(logo, { clearProps: 'all' }); gsap.set(loader, { clearProps: 'transform' }); });
    return tl;
  }
  if (!loader || reduced || !firstVisit) { loader && (loader.style.display = 'none'); document.documentElement.classList.remove('intro'); return tl.add(heroIn()); }
  const spans = $$('.loader__logo span', loader);
  if (firstVisit) {
    // "glitch" assembly of the wordmark
    tl.from(spans, { yPercent: 100, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'expo.out' });
    for (let i = 0; i < 6; i++) {
      tl.to(spans, {
        x: () => gsap.utils.random(-14, 14),
        skewX: () => gsap.utils.random(-18, 18),
        clipPath: () => { const a = gsap.utils.random(0, 60); return `polygon(0 ${a}%, 100% ${a + 8}%, 100% 100%, 0 ${100 - a / 3}%)`; },
        duration: 0.06, ease: 'none',
      });
    }
    tl.to(spans, { x: 0, skewX: 0, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', duration: 0.12 })
      .to({}, { duration: 0.35 });
  } else {
    tl.set(spans, { opacity: 0 });
  }
  tl.to(loader, { yPercent: -100, rotate: -2.5, transformOrigin: '0% 100%', duration: 1, ease: 'expo.inOut' })
    .add(heroIn(), '-=0.55');
  return tl;
}

function heroIn() {
  setTimeout(playBlocks, 150); // the 3D blocks assemble while the headline comes in
  const tl = gsap.timeline();
  const lines = $$('.hero .line-mask > span');
  if (lines.length) tl.from(lines, { yPercent: 105, duration: 1.1, stagger: 0.07, ease: 'expo.out' });
  const extra = $$('.hero [data-hero-fade]');
  if (extra.length) tl.from(extra, { opacity: 0, y: 24, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.25);
  const arrow = $('.hero__arrow');
  if (arrow) tl.from(arrow, { yPercent: -60, opacity: 0, duration: 1, ease: 'expo.out' }, 0.4);
  return tl;
}

// Wipe out on internal navigation.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash) || a.hasAttribute('download')) return;
  if (url.pathname === location.pathname && !url.hash) { e.preventDefault(); menuOpen && setMenu(false); lenis ? lenis.scrollTo(0) : scrollTo(0, 0); return; }
  if (reduced || !loader) return;
  e.preventDefault();
  // name of the page we are going to, shown big on the wipe
  const txt = (a.dataset.wipe || a.querySelector('.case-next__title, .work-card__title, .stack__title')?.textContent || a.textContent || '').replace(/\s+/g, ' ').trim();
  const label = txt && txt.length <= 26 ? txt : (url.pathname.split('/').filter(Boolean).pop() || 'Home').replace(/-/g, ' ');
  try { sessionStorage.setItem('dt-wipe', label); } catch (e) {}
  const to = $('[data-loader-to]', loader);
  if (to) { to.textContent = label; gsap.fromTo(to, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out', delay: 0.35 }); }
  loader.classList.add('is-wiping');
  loader.style.display = 'grid';
  gsap.set($$('.loader__logo span', loader), { opacity: 0 });
  gsap.fromTo(loader, { yPercent: 100, rotate: 2.5, transformOrigin: '100% 0%' }, {
    yPercent: 0, rotate: 0, duration: 0.75, ease: 'expo.inOut',
    onComplete: () => (location.href = url.href),
  });
});
addEventListener('pageshow', (e) => { if (e.persisted && loader) { loader.style.display = 'none'; loader.classList.remove('is-wiping'); try { sessionStorage.removeItem('dt-wipe'); } catch (er) {} } });

/* ---------------- scroll animations ---------------- */
function scrollAnimations() {
  // line-mask headings outside the hero
  $$('.line-mask').forEach((m) => {
    if (m.closest('.hero, .menu, .story')) return;
    gsap.from(m.firstElementChild, { yPercent: 105, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 90%' } });
  });

  // generic fades
  if (!('IntersectionObserver' in window)) { $$('[data-reveal]').forEach((el) => el.classList.add('is-in')); }
  const io = !('IntersectionObserver' in window) ? { observe() {}, unobserve() {} } : new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -2% 0px' });
  $$('[data-reveal]').forEach((el) => io.observe(el));

  // sticky stack: image settle + count
  $$('.stack__item').forEach((item) => {
    const img = $('.stack__media img', item);
    if (img) gsap.to(img, { scale: 1, ease: 'none', scrollTrigger: { trigger: item, start: 'top bottom', end: 'top top', scrub: true } });
    const role = $('.stack__role', item);
    if (role) gsap.from(role, { yPercent: 60, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: item, start: 'top 55%' } });
  });

  // stacking cards: a card sticks and the next one slides over it.
  // Only cards that fit the screen stick (long cards on phones just scroll), and a card's
  // text fades away before the next card reaches it, so text is never half covered.
  $$('.stack').forEach((stack) => {
    const top = innerWidth <= 820 ? 56 : 0;
    const room = innerHeight - top;
    const items = $$('.stack__item', stack);
    const stick = items.map((it) => it.offsetHeight <= room);
    items.forEach((it, i) => {
      if (!stick[i]) return;
      it.classList.add('is-stick');
      it.style.setProperty('--stick-top', top + 'px');
      const next = items[i + 1];
      if (!next) return;
      // a little room after each card: it stays put to be read, its text fades out completely,
      // and only then does the next card slide over an empty card
      it.classList.add('has-next');
      gsap.to(it.children, {
        opacity: 0, scale: 0.94, yPercent: -3, transformOrigin: '50% 0%', ease: 'none',
        scrollTrigger: { trigger: next, start: 'top 128%', end: 'top 100%', scrub: true },
      });
    });
  });

  // "what we can do" panel: pins and opens like a page; the list only follows once it is fully open
  $$('.rest').forEach((rest) => {
    const panel = $('.reveal__panel', rest);
    const title = $('.reveal__title', rest);
    const pin = $('.rest__sticky', rest);
    const top = innerWidth <= 820 ? 56 : 0;
    gsap.set(title, { scale: 0.72, rotate: -3 });
    gsap.set(panel, { clipPath: 'polygon(18% 22%, 82% 16%, 86% 80%, 14% 86%)' });
    gsap.timeline({ scrollTrigger: { trigger: pin, start: 'top ' + top + 'px', end: '+=' + Math.round(innerHeight * 0.9), pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true } })
      .to(panel, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', ease: 'none' })
      .to(title, { scale: 1, rotate: 0, ease: 'none' }, 0)
      .to({}, { duration: 0.25 });
    $$('.roster__row', rest).forEach((row, i) => {
      gsap.from(row, { opacity: 0, y: 20, duration: 0.7, ease: 'expo.out', delay: (i % 6) * 0.03, scrollTrigger: { trigger: row, start: 'top 95%' } });
    });
  });

  // CTA bands rise
  $$('.cta__band').forEach((b) => {
    gsap.from($$('.cta__word, .cta__arrow', b), { yPercent: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 88%' } });
  });

  // footer logo
  const fl = $('.footer__logo');
  if (fl) gsap.from(fl.children, { yPercent: 40, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: fl, start: 'top 85%' } });

  // parallax media
  $$('[data-parallax]').forEach((el) => {
    gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // counters
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => (el.textContent = Math.round(o.v) + (el.dataset.suffix || '')) });
  });
}

/* ---------------- services: problem -> solution ----------------
   The section stays on screen while the page scrolls. Scrolling only picks the state (which service, problem or
   solved); CSS then plays the change in about half a second, so nothing is ever left half-finished. */
function serviceStory() {
  $$('[data-story]').forEach((sec) => {
    if (reduced) return;
    const items = $$('[data-story-item]', sec), nav = $$('[data-story-go]', sec);
    const pin = $('.story__pin', sec);
    // every chip starts somewhere else around the panel
    items.forEach((it) => $$('li', $('.story__panel', it)).forEach((li, i) => {
      const [x, y, r] = [[-24, -34, -9], [30, -16, 7], [-34, 4, 5], [22, 22, -6], [-12, 40, 8]][i];
      li.style.setProperty('--x', x + '%'); li.style.setProperty('--y', y + 'px'); li.style.setProperty('--r', r + 'deg'); li.style.setProperty('--i', i);
    }));
    sec.classList.add('is-live', 'is-still'); // is-still: no transitions while the first state is set
    const step = () => (sec.offsetHeight - innerHeight) / items.length;
    let was = '';
    const update = () => {
      const p = Math.max(0, Math.min(items.length - 0.001, -sec.getBoundingClientRect().top / step()));
      const i = Math.floor(p), solved = p - i > 0.36;
      if (was === i + '' + solved) return;
      was = i + '' + solved;
      items.forEach((it, k) => {
        it.classList.toggle('is-past', k < i); it.classList.toggle('is-on', k === i); it.classList.toggle('is-solved', k < i || (k === i && solved));
        it.inert = k !== i;
      });
      nav.forEach((b, k) => { b.classList.toggle('is-done', k < i); b.classList.toggle('is-on', k === i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
      pin.classList.toggle('is-solved', solved);
    };
    const go = (i, now) => { const y = sec.getBoundingClientRect().top + scrollY + step() * (i + 0.5); lenis ? lenis.scrollTo(y, { immediate: !!now, duration: 0.9 }) : scrollTo(0, y); };
    nav.forEach((b, i) => b.addEventListener('click', () => go(i)));
    addEventListener('scroll', update, { passive: true }); addEventListener('resize', update);
    update();
    const at = items.findIndex((it) => '#' + it.id === location.hash); // links such as /services#crm
    if (at >= 0) setTimeout(() => go(at, true), 120);
    setTimeout(() => sec.classList.remove('is-still'), at >= 0 ? 500 : 60);
    // the panel leans towards the mouse
    if (!isTouch) pin.addEventListener('pointermove', (e) => { pin.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3)); pin.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3)); });
  });
}

/* ---------------- roster hover image ---------------- */
function rosterHover() {
  if (isTouch) return;
  const rows = $$('[data-img]');
  if (!rows.length) return;
  const box = document.createElement('div');
  box.className = 'hover-media';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<img alt="">';
  document.body.append(box);
  const img = box.firstChild;
  const xTo = gsap.quickTo(box, 'x', { duration: 0.6, ease: 'expo.out' });
  const yTo = gsap.quickTo(box, 'y', { duration: 0.6, ease: 'expo.out' });
  addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
  rows.forEach((row) => {
    row.addEventListener('pointerenter', () => {
      img.src = row.dataset.img;
      gsap.to(box, { opacity: 1, scale: 1, rotate: gsap.utils.random(-6, 6), duration: 0.5, ease: 'expo.out' });
    });
    row.addEventListener('pointerleave', () => gsap.to(box, { opacity: 0, scale: 0.85, duration: 0.35 }));
  });
}

/* ---------------- accordion ---------------- */
$$('.acc__btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.acc__item');
    const open = !item.classList.contains('is-open');
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
    setTimeout(() => ScrollTrigger.refresh(), 650);
  });
});

/* ---------------- contact form ----------------
   Always saved to the dashboard first (/api/lead). Then, or if that fails:
   1. NEXT_PUBLIC_WEB3FORMS_KEY set  -> also emailed via Web3Forms
   2. otherwise on Netlify            -> Netlify Forms
   3. neither available               -> opens the visitor's email app with the message filled in
   In case 3, and when sending fails, WhatsApp and email links with the message filled in are shown,
   so an enquiry is never lost. */
$$('form[data-netlify]').forEach((form) => {
  const status = $('.form-status', form);
  const to = form.dataset.email || 'driestech@gmail.com';
  const button = $('button[type="submit"]', form);
  const summary = (data) => ['name', 'email', 'company', 'type', 'budget', 'timeline', 'message']
    .map((k) => `${k[0].toUpperCase() + k.slice(1)}: ${data.get(k) || '-'}`).join('\n');
  const mailUrl = (data) => `mailto:${to}?subject=${encodeURIComponent('New project enquiry — ' + (data.get('name') || ''))}&body=${encodeURIComponent(summary(data))}`;
  const link = (href, text) => {
    const a = document.createElement('a');
    a.href = href; a.textContent = text;
    if (href.startsWith('https:')) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  };
  const showLinks = (intro, data) => {
    const parts = [intro, ' '];
    if (form.dataset.whatsapp) parts.push(link(`${form.dataset.whatsapp}?text=${encodeURIComponent('New project enquiry\n' + summary(data))}`, 'Send it on WhatsApp'), ' or ');
    parts.push(link(mailUrl(data), `email ${to}`), '. Your message is already filled in.');
    status.textContent = '';
    status.append(...parts);
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.disabled) return; // already sending
    const data = new FormData(form);
    if (data.get('company_url')) { form.reset(); status.textContent = 'Thank you!'; return; } // bot honeypot
    status.textContent = 'Sending…';
    button.disabled = true;
    try {
      let res;
      // 1. the site's own dashboard
      const d = Object.fromEntries(data.entries());
      const saved = await fetch('/api/lead', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'form', name: d.name, contact: d.email, company: d.company, message: d.message, type: d.type, budget: d.budget, timeline: d.timeline, page: location.pathname }),
      }).then((r) => r.ok, () => false);
      if (saved && !form.dataset.web3forms) {
        form.reset();
        status.textContent = 'Thank you — we will get back to you within one working day.';
        return;
      }
      if (form.dataset.web3forms) {
        const payload = Object.fromEntries(data.entries());
        delete payload['form-name']; delete payload.company_url;
        res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: form.dataset.web3forms, subject: 'New project enquiry from driestech website', from_name: 'DriesTech website', ...payload }),
        }).catch((err) => { if (!saved) throw err; });
      } else if (location.hostname.endsWith('.netlify.app') || form.dataset.netlifyForms === '1') {
        res = await fetch('/__forms.html', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(data).toString(),
        });
      } else {
        // no form service configured (e.g. Vercel without a Web3Forms key)
        showLinks('If your email app did not open:', data);
        location.href = mailUrl(data);
        return;
      }
      if (!saved) { // already in the dashboard: a failed email copy does not matter to the visitor
        if (!res.ok) throw new Error(String(res.status));
        if (form.dataset.web3forms && !(await res.json()).success) throw new Error('rejected');
      }
      form.reset();
      status.textContent = 'Thank you — we will get back to you within one working day.';
    } catch (err) {
      showLinks('Could not send right now.', data);
    } finally {
      button.disabled = false;
    }
  });
});

/* ---------------- 3D blocks ----------------
   Sets html.gl when 3D works. Without it (old browser, no graphics card) the flat artwork stays. */
function blocks3d() {
  if (!initBlocks()) return;
  // home: the headline steps back as the logo bursts, then the second message arrives
  const stage = $('[data-hero-stage]');
  if (stage) {
    const first = $$('.hero__main, .hero__side', stage), chapter = $('.hero__chapter', stage);
    const show = (el, v, move) => { el.style.opacity = v; el.style.visibility = v < 0.02 ? 'hidden' : 'visible'; el.style.transform = move; };
    let was = -1;
    gsap.ticker.add(() => {
      const p = stage.classList.contains('is-live') ? heroProgress() : 0;
      if (p === was) return;
      was = p;
      const out = Math.min(1, p / 0.35), back = Math.min(1, Math.max(0, (p - 0.6) / 0.4));
      first.forEach((el) => show(el, 1 - out, out ? `perspective(1000px) translateZ(${-out * 260}px)` : ''));
      show(chapter, back, `translateY(${(1 - back) * 40}px)`);
    });
  }
  // DRIX reacts to the conversation
  const drix = $('[data-drix-robot]');
  if (drix) addEventListener('drix:mood', (e) => {
    const s = slotOf(drix);
    if (!s) return;
    s.wake = 1; s.mood = e.detail; s.mt = 0;
    if (e.detail !== 'think') { s.beat = 1; s.tap = { x: 0, y: 0, t: 0 }; }
  });
  // agent demo: the robot beats each time it reads a message
  $$('[data-agent-demo]').forEach((box) => {
    const s = slotOf($('.agent-demo__robot canvas', box));
    if (s) new MutationObserver(() => { if (box.classList.contains('is-thinking')) { s.beat = 1; s.tap = { x: 0, y: 0, t: 0 }; } }).observe(box, { attributes: true, attributeFilter: ['class'] });
  });
}

/* ---------------- boot ---------------- */
const start = () => {
  blocks3d();
  serviceStory(); // sets the section height, so before the scroll triggers are measured
  scrollAnimations();
  rosterHover();
  initFx();
  story3d().then((played) => played || intro());
  // open a section from the hash (e.g. /contact#careers)
  if (location.hash) {
    const t = document.getElementById(location.hash.slice(1));
    if (t && !t.matches('[data-story-item]')) setTimeout(() => (lenis ? lenis.scrollTo(t, { offset: 0, immediate: true }) : t.scrollIntoView()), 50);
  }
};
Promise.race([document.fonts?.ready || Promise.resolve(), new Promise((r) => setTimeout(r, 2200))]).then(start);
addEventListener('load', () => ScrollTrigger.refresh());
