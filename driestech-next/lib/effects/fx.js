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
  $$('.cta__arrow, .hero__arrow, .rail__toggle, .btn-big, .link-arrow, .footer__hello a, .case-next__arrow, [data-magnetic]').forEach((el) => {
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
  if (!mark || reduced || document.documentElement.classList.contains('gl')) return; // 3D logo is on
  const img = mark.querySelector('img');
  gsap.from(img, { scale: 0.6, rotate: -25, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.6 });
  gsap.to(img, { rotate: 30, yPercent: -30, ease: 'none', scrollTrigger: { trigger: mark.closest('.hero'), start: 'top top', end: 'bottom top', scrub: true } });
  if (!finePointer) return;
  const x = gsap.quickTo(mark, 'x', { duration: 1.2, ease: 'expo.out' });
  const y = gsap.quickTo(mark, 'y', { duration: 1.2, ease: 'expo.out' });
  const hero = mark.closest('.hero');
  hero.addEventListener('pointermove', (e) => {
    x((e.clientX / innerWidth - 0.5) * 60);
    y((e.clientY / innerHeight - 0.5) * 60);
  });
}

/* ---------- hero field: a 3D sea of light points that rises under the pointer ----------
   Plain 2D canvas with its own perspective (no WebGL), so it is there instantly and runs on old phones.
   Pauses off-screen; reduced-motion users get one still frame. */
function heroField() {
  $$('[data-hero-field]').forEach((canvas) => {
    if (document.documentElement.classList.contains('gl') && canvas.closest('.hero--3d')) return; // the 3D blocks take over
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const host = canvas.parentElement;
    let w = 0, h = 0, cols = 0, visible = true;
    const ROWS = 30;
    const m = { x: 0.7, z: 0.35, tx: 0.7, tz: 0.35, on: false };
    const frame = (t) => {
      ctx.clearRect(0, 0, w, h);
      if (!m.on) { m.tx = 0.62 + 0.26 * Math.sin(t * 0.00031); m.tz = 0.36 + 0.2 * Math.sin(t * 0.00043 + 1); }
      m.x += (m.tx - m.x) * 0.07; m.z += (m.tz - m.z) * 0.07;
      const horizon = h * 0.5, floor = h * 1.04, T = t * 0.00075;
      for (let r = 0; r < ROWS; r++) {
        const d = 1 - r / (ROWS - 1);                 // 1 far .. 0 near
        const k = 1 / (1 + d * 4.2);                  // perspective
        const y0 = horizon + (floor - horizon) * (k - 1 / 5.2) / (1 - 1 / 5.2);
        const size = 1 + k * 2.6;
        for (let c = 0; c < cols; c++) {
          const u = (c / (cols - 1) - 0.5) * 3.4;
          const x = w / 2 + u * w * k * 0.92;
          if (x < -6 || x > w + 6) continue;
          const dx = x / w - m.x, dz = (1 - d) - m.z;
          const lift = Math.exp(-(dx * dx * 26 + dz * dz * 15));
          const wave = Math.sin(u * 3.1 + T * 1.7 + d * 5) * 0.5 + Math.sin(u * 1.7 - T * 1.1 + d * 9) * 0.5;
          const y = y0 - (wave * 0.05 + lift * 0.3) * h * (k * 0.75 + 0.12);
          const crest = Math.max(0, wave - 0.35) * 0.7 + lift;
          ctx.fillStyle = crest > 0.06 ? 'rgba(201,244,91,' + Math.min(1, (0.2 + crest) * (0.35 + k)).toFixed(2) + ')' : 'rgba(220,235,211,' + (0.08 + k * 0.3).toFixed(2) + ')';
          const s = size * (1 + lift * 0.9);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
    };
    const build = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      w = r.width; h = r.height; cols = w < 600 ? 44 : 84;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frame(performance.now());
    };
    if ('ResizeObserver' in window) new ResizeObserver(build).observe(host); else addEventListener('resize', build);
    build();
    if (reduced) return; // one still frame only
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(host);
    if (finePointer) {
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        m.on = true; m.tx = (e.clientX - r.left) / r.width; m.tz = Math.max(0, Math.min(1, ((e.clientY - r.top) / r.height - 0.35) * 1.4));
      });
      host.addEventListener('pointerleave', () => (m.on = false));
    }
    const loop = (t) => { if (visible && !document.hidden) frame(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
}

/* ---------- statement paragraphs light up word by word while scrolling ---------- */
function wordReveal() {
  if (reduced) return;
  $$('[data-words]').forEach((el) => {
    // wrap each word of every text node; links and <strong> keep their markup
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    gsap.fromTo($$('.w', el), { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true } });
  });
}

/* ---------- process page: counter + bar follow the step in view ---------- */
function processSteps() {
  const wrap = document.querySelector('[data-process]');
  if (!wrap || !('IntersectionObserver' in window)) return;
  const steps = $$('.process__step', wrap);
  const n = wrap.querySelector('[data-process-n]');
  const bar = wrap.querySelector('[data-process-bar]');
  const title = wrap.querySelector('[data-process-title]');
  const set = (i) => {
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    if (n) n.textContent = String(i + 1).padStart(2, '0');
    if (bar) bar.style.transform = 'scaleX(' + (i + 1) / steps.length + ')';
    if (title) title.textContent = steps[i].querySelector('.process__title').textContent;
  };
  set(0);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) set(+e.target.dataset.step); }), { rootMargin: '-45% 0px -50% 0px' });
  steps.forEach((s) => io.observe(s));
}

/* ---------- lab experiments (only on /lab) ---------- */
function canvasFit(canvas, cb) {
  const ctx = canvas.getContext('2d');
  const fit = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.max(1, r.width * dpr); canvas.height = Math.max(1, r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cb(r.width, r.height);
  };
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(canvas); else addEventListener('resize', fit);
  fit();
  return ctx;
}
function labRepel() {
  const stage = document.querySelector('[data-lab-repel]');
  if (!stage) return;
  const letters = $$('.lab__word span', stage).map((el) => ({ el, x: 0, y: 0, r: 0 }));
  const p = { x: -9999, y: -9999 };
  const move = (cx, cy) => { p.x = cx; p.y = cy; };
  stage.addEventListener('pointermove', (e) => move(e.clientX, e.clientY));
  stage.addEventListener('pointerleave', () => move(-9999, -9999));
  stage.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: true });
  stage.addEventListener('touchend', () => move(-9999, -9999));
  const tick = () => {
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - l.x, cy = r.top + r.height / 2 - l.y;
      const dx = cx - p.x, dy = cy - p.y, d = Math.hypot(dx, dy) || 1;
      const R = Math.max(140, r.height * 1.4);
      const f = d < R ? (1 - d / R) : 0;
      const tx = (dx / d) * f * R * 0.38, ty = (dy / d) * f * R * 0.5, tr = (dx / d) * f * 18;
      l.x += (tx - l.x) * 0.16; l.y += (ty - l.y) * 0.16; l.r += (tr - l.r) * 0.16;
      l.el.style.transform = 'translate(' + l.x.toFixed(1) + 'px,' + l.y.toFixed(1) + 'px) rotate(' + l.r.toFixed(1) + 'deg)';
      l.el.classList.toggle('is-hot', f > 0.15);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function labFold() {
  const canvas = document.querySelector('[data-lab-fold]');
  if (!canvas) return;
  let w = 0, h = 0, mx = 0.5;
  const ctx = canvas.getContext('2d') && canvasFit(canvas, (W, H) => { w = W; h = H; });
  const val = (sel) => +(document.querySelector(sel)?.value || 0);
  canvas.parentElement.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; });
  const draw = (t) => {
    if (!w) return requestAnimationFrame(draw);
    const gap = val('[data-fold-gap]'), A = val('[data-fold-amp]'), sp = val('[data-fold-speed]') / 10;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.2;
    const seg = Math.max(60, h / 5);
    const center = w * (0.5 + 0.3 * Math.sin(t * 0.0003 * sp)) * 0.5 + w * mx * 0.5;
    for (let x0 = -gap * 4; x0 < w + gap * 2; x0 += gap) {
      const d = (x0 - center) / (w * 0.2);
      const bulge = Math.exp(-d * d);
      ctx.strokeStyle = 'rgba(201,244,91,' + (0.18 + bulge * 0.7) + ')';
      const amp = 6 + bulge * A;
      const shift = Math.sin(t * 0.0006 * sp + x0 * 0.01) * seg * 0.2;
      ctx.beginPath();
      for (let k = -1, y = -seg + shift; y < h + seg; k++, y += seg / 2) {
        const x = x0 + (k % 2 ? amp : 0);
        k === -1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
function labGlow() {
  const canvas = document.querySelector('[data-lab-glow]');
  if (!canvas) return;
  let w = 0, h = 0, cells = [], cols = 0;
  const G = 18;
  const ctx = canvasFit(canvas, (W, H) => {
    w = W; h = H; cols = Math.ceil(W / G);
    cells = new Float32Array(cols * Math.ceil(H / G));
  });
  let down = false, last = null;
  const paint = (x, y) => {
    const pts = last ? Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / 6)) : 1;
    for (let i = 0; i < pts; i++) {
      const px = last ? last.x + (x - last.x) * (i / pts) : x, py = last ? last.y + (y - last.y) * (i / pts) : y;
      const cx = Math.floor(px / G), cy = Math.floor(py / G);
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        const k = (cy + oy) * cols + (cx + ox);
        if (cx + ox < 0 || cx + ox >= cols || k < 0 || k >= cells.length) continue;
        cells[k] = Math.max(cells[k], 1 - Math.hypot(ox, oy) / 3);
      }
    }
    last = { x, y };
  };
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', (e) => { down = true; last = null; canvas.setPointerCapture?.(e.pointerId); paint(...pos(e)); });
  canvas.addEventListener('pointermove', (e) => { if (down || e.pointerType === 'mouse') paint(...pos(e)); });
  addEventListener('pointerup', () => { down = false; last = null; });
  canvas.addEventListener('pointerleave', () => { last = null; });
  document.querySelector('[data-glow-clear]')?.addEventListener('click', () => cells.fill(0));
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (let k = 0; k < cells.length; k++) {
      const v = cells[k];
      const x = (k % cols) * G + G / 2, y = Math.floor(k / cols) * G + G / 2;
      if (v > 0.01) {
        ctx.fillStyle = 'rgba(201,244,91,' + (0.25 + v * 0.75) + ')';
        const s = 2 + v * 9;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
        cells[k] = v * 0.985;
      } else {
        ctx.fillStyle = 'rgba(245,243,236,.14)';
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* ---------- home: pinned horizontal gallery on desktop ---------- */
function hGallery() {
  const track = document.querySelector('[data-hgallery]');
  if (!track || reduced || !matchMedia('(min-width: 1100px)').matches) return;
  const section = track.closest('section');
  track.classList.add('is-pinned');
  track.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  const dist = () => Math.max(0, track.scrollWidth - track.clientWidth);
  // cards stand on a curved wall and turn to face you as they pass
  const media = $$('.work-card__media', track);
  gsap.set(media, { transformPerspective: 900 });
  const curve = () => media.forEach((m) => {
    const r = m.parentElement.getBoundingClientRect();
    const d = Math.max(-1.2, Math.min(1.2, (r.left + r.width / 2 - innerWidth / 2) / (innerWidth / 2)));
    gsap.set(m, { rotationY: -d * 26, z: -Math.abs(d) * 70 });
  });
  curve();
  gsap.to(track, {
    onUpdate: curve,
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: { trigger: section, start: () => (section.offsetHeight > innerHeight ? 'bottom bottom' : 'top top'), end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
  });
}

/* ---------- AI agent demo: replay the WhatsApp group message by message ---------- */
function agentDemo() {
  $$('[data-agent-demo]').forEach((box) => {
    const msgs = $$('.agent-demo__msg', box);
    const rows = $$('[data-row]', box);
    const leads = $$('[data-lead]', box);
    const replay = box.querySelector('[data-demo-replay]');
    if (reduced || !msgs.length) { if (replay) replay.hidden = true; return; }
    const rs = (n) => 'Rs ' + Number(n).toLocaleString('en-PK');
    let timers = [];
    const flash = (el) => { el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash'); };
    const reset = () => {
      timers.forEach(clearTimeout); timers = [];
      box.classList.add('is-playing');
      msgs.forEach((m) => { m.classList.add('is-hidden'); m.classList.remove('is-read'); });
      rows.forEach((r) => { r.classList.add('is-empty'); r.querySelector('[data-cell="price"]').textContent = '—'; r.querySelector('[data-cell="who"]').textContent = '—'; r.querySelector('[data-cell="n"]').textContent = '0'; });
      leads.forEach((l) => l.classList.add('is-hidden'));
    };
    const best = {};
    const apply = (m) => {
      if (m.dataset.kind === 'offer') {
        const p = m.dataset.product, price = +m.dataset.price;
        const b = best[p] || (best[p] = { price: Infinity, who: '', n: 0 });
        b.n += 1;
        if (price < b.price) { b.price = price; b.who = m.dataset.who; }
        const row = rows.find((r) => r.dataset.row === p);
        if (!row) return;
        row.classList.remove('is-empty');
        row.querySelector('[data-cell="price"]').textContent = rs(b.price);
        row.querySelector('[data-cell="who"]').textContent = b.who;
        row.querySelector('[data-cell="n"]').textContent = String(b.n);
        flash(row);
      } else {
        const l = leads.find((x) => x.dataset.lead === m.dataset.i);
        if (l) { l.classList.remove('is-hidden'); flash(l); }
      }
    };
    const play = () => {
      reset();
      Object.keys(best).forEach((k) => delete best[k]);
      let t = 400;
      msgs.forEach((m) => {
        timers.push(setTimeout(() => m.classList.remove('is-hidden'), t));
        t += 1000;
        timers.push(setTimeout(() => { m.classList.add('is-read'); box.classList.add('is-thinking'); apply(m); }, t));
        timers.push(setTimeout(() => box.classList.remove('is-thinking'), t + 600));
        t += 700;
      });
      timers.push(setTimeout(() => box.classList.remove('is-playing'), t));
    };
    replay?.addEventListener('click', play);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.35 });
      io.observe(box);
    }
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
  heroField();
  wordReveal();
  processSteps();
  labRepel();
  labFold();
  labGlow();
  hGallery();
  agentDemo();
  marquee();
  prefetch();
}
