// DriesTech 3D blocks: thousands of lit blocks that build one shape and rebuild as the next.
// Plain WebGL2, no 3D library (a few KB instead of ~150 KB). One hidden WebGL canvas draws every
// scene; each [data-blocks] canvas on the page receives its picture, so there is only one GPU context.
import { buildShape, SHAPES } from './shapes.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const small = Math.min(innerWidth, screen.width) < 821;
const N = small || touch || (navigator.deviceMemory || 8) < 4 ? 1700 : 3400;
const FOV = 0.32; // tan(half field of view)
const CAM = 7;    // camera distance

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in vec4 aA;
layout(location=3) in vec4 aB;
layout(location=4) in float aCa;
layout(location=5) in float aCb;
layout(location=6) in vec4 aSeed;
uniform float uMorph, uScatter, uTime, uAspect, uScale, uFly, uRing;
uniform vec2 uShift, uTurn;
uniform vec3 uPtr, uTap;
out vec3 vN, vP;
out vec3 vCol;
out float vGlow, vFog;
vec3 pal(float c){
  return c < 1.5 ? vec3(.76,1.,.24) : c < 2.5 ? vec3(.10,.45,.31) : c < 3.5 ? vec3(.93,.92,.86) : c < 4.5 ? vec3(.02,.13,.09) : vec3(.66,.82,.60);
}
mat3 turn(vec3 a, float t){
  float c = cos(t), s = sin(t), k = 1. - c;
  return mat3(a.x*a.x*k+c, a.x*a.y*k+a.z*s, a.x*a.z*k-a.y*s, a.x*a.y*k-a.z*s, a.y*a.y*k+c, a.y*a.z*k+a.x*s, a.x*a.z*k+a.y*s, a.y*a.z*k-a.x*s, a.z*a.z*k+c);
}
void main(){
  float wait = aSeed.w * .45;
  float m = smoothstep(0., 1., clamp((uMorph * 1.45 - wait), 0., 1.));
  float s = smoothstep(0., 1., clamp((uScatter * 1.45 - wait), 0., 1.));
  float arc = sin(m * 3.14159);
  vec3 dir = normalize(aSeed.xyz - .5 + 1e-4);
  vec3 p = mix(aA.xyz, aB.xyz, m);
  float size = mix(aA.w, aB.w, m);
  p += dir * arc * .55;
  vec3 far = vec3((aSeed.x - .5) * 7., (aSeed.y - .5) * 4.6, (aSeed.z - .42) * 8.);
  p = mix(p, far, s);
  p += dir * sin(uTime * .7 + aSeed.w * 40.) * (.004 + s * .12);

  // whole object turns
  float cy = cos(uTurn.x), sy = sin(uTurn.x), cx = cos(uTurn.y), sx = sin(uTurn.y);
  mat3 R = mat3(1,0,0, 0,cx,sx, 0,-sx,cx) * mat3(cy,0,-sy, 0,1,0, sy,0,cy);
  vec3 w = R * p * uScale;

  // the pointer pushes blocks aside; a click sends a ring through them
  vec2 pd = w.xy - uPtr.xy;
  float near = exp(-dot(pd, pd) / (.075 * uScale * uScale)) * uPtr.z;
  w += vec3(normalize(pd + 1e-4) * near * .14, near * (.3 + aSeed.w * .55)) * uScale;
  float td = length(w.xy - uTap.xy);
  float ring = exp(-pow((td - uTap.z * 3.2) * 4.5, 2.)) * uRing;
  w += vec3(normalize(w.xy - uTap.xy + 1e-4) * ring * .12, ring * .5);

  float spin = arc * 5. + s * (5. + uTime * .35) + near * 2.4 + ring * 2.;
  mat3 L = R * turn(dir, spin);
  vec3 wp = w + L * (aPos * size) * uScale;
  wp.z += uFly;
  vN = L * aNor;
  vP = wp;

  // a band of light travels through the object
  float band = dot(p, vec3(.55, .75, .2)) - (fract(uTime * .11) * 7. - 3.5);
  vGlow = exp(-band * band * 34.) * (1. - s) * .8 + near * .55 + ring * .8;
  vCol = mix(pal(aCa), pal(aCb), m) * (.86 + aSeed.w * .24);

  float z = ${CAM.toFixed(1)} - wp.z;
  vFog = clamp((z - ${(CAM + 0.6).toFixed(1)}) / 5., 0., .8);
  if (z < .35 || size < .0001) { gl_Position = vec4(2., 2., 2., 1.); return; }
  gl_Position = vec4(wp.x / (${FOV} * uAspect) + uShift.x * z, wp.y / ${FOV} + uShift.y * z, (z * 1.02 - .4), z);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vN, vP, vCol;
in float vGlow, vFog;
out vec4 o;
// a tiny photo studio: dark green room, a big soft light above-left and a lime strip on the right
vec3 studio(vec3 r){
  vec3 c = mix(vec3(.01,.09,.06), vec3(.16,.36,.27), smoothstep(-.6, .9, r.y));
  c += vec3(1., .98, .9) * smoothstep(.72, .95, dot(r, normalize(vec3(-.5, .75, .5)))) * 1.5;
  c += vec3(.62, .95, .2) * smoothstep(.12, .0, abs(r.x - .82)) * smoothstep(-.3, .5, r.y + .3) * .9;
  return c;
}
void main(){
  vec3 n = normalize(vN), v = normalize(vec3(0., 0., ${CAM.toFixed(1)}) - vP);
  float key = max(dot(n, normalize(vec3(-.38, .58, .82))), 0.);
  float back = max(dot(n, normalize(vec3(.9, -.15, -.25))), 0.);
  float sky = n.y * .5 + .5;
  vec3 c = vCol * (key * 1.02 + mix(vec3(.05,.12,.09), vec3(.30,.40,.35), sky)) + vCol * back * vec3(.35,.6,.12);
  float fr = pow(1. - max(dot(n, v), 0.), 4.);
  c += studio(reflect(-v, n)) * (.09 + fr * .7);
  c = mix(c, vec3(.86, 1., .42), clamp(vGlow, 0., .85));
  c = mix(c, vec3(.055, .294, .208), vFog);
  o = vec4(pow(c / (1. + c * .16), vec3(.92)), 1.);
}`;

/** a cube with bevelled edges, so every block catches the light */
function blockMesh() {
  const h = 0.5, b = 0.4, pos = [], nor = [], idx = [];
  const at = {};
  const v = (sx, sy, sz, ax) => {
    const k = sx + ',' + sy + ',' + sz + ',' + ax;
    if (at[k] === undefined) {
      at[k] = pos.length / 3;
      pos.push(sx * (ax === 0 ? h : b), sy * (ax === 1 ? h : b), sz * (ax === 2 ? h : b));
      nor.push(ax === 0 ? sx : 0, ax === 1 ? sy : 0, ax === 2 ? sz : 0);
    }
    return at[k];
  };
  const tri = (a, c, d) => { // wind every triangle outwards
    const P = (i) => pos.slice(i * 3, i * 3 + 3), [A, B, C] = [P(a), P(c), P(d)];
    const u = B.map((x, i) => x - A[i]), w = C.map((x, i) => x - A[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const out = n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]);
    out > 0 ? idx.push(a, c, d) : idx.push(a, d, c);
  };
  const quad = (a, c, d, e) => { tri(a, c, d); tri(a, d, e); };
  const s = [-1, 1];
  const mk = (ax, a, p, q) => { const t = [0, 0, 0]; t[ax] = a; t[(ax + 1) % 3] = p; t[(ax + 2) % 3] = q; return t; };
  for (let ax = 0; ax < 3; ax++) for (const a of s) quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => v(...mk(ax, a, p, q), ax)));
  for (let ax = 0; ax < 3; ax++) for (const p of s) for (const q of s) { // 12 edges
    const A = mk(ax, -1, p, q), B = mk(ax, 1, p, q), f = (ax + 1) % 3, g = (ax + 2) % 3;
    quad(v(...A, f), v(...B, f), v(...B, g), v(...A, g));
  }
  for (const x of s) for (const y of s) for (const z of s) tri(v(x, y, z, 0), v(x, y, z, 1), v(x, y, z, 2));
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(idx) };
}

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const ease = (x) => 1 - Math.pow(1 - x, 4);

let gl, glCanvas, U, mesh, seedBuf, quality = 1, started = false;
// when each change of the loader story starts, in seconds
const STORY = [2.7, 5.4, 8, 10.5], STORY_END = 12.7;
export const STORY_SECONDS = STORY_END;
const slots = [];
const mouse = { x: -1e4, y: -1e4 };

function setup() {
  glCanvas = document.createElement('canvas');
  gl = glCanvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
  gl.useProgram(prog);
  U = {};
  ['uMorph', 'uScatter', 'uTime', 'uAspect', 'uScale', 'uFly', 'uRing', 'uShift', 'uTurn', 'uPtr', 'uTap'].forEach((k) => (U[k] = gl.getUniformLocation(prog, k)));
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enable(gl.SCISSOR_TEST);
  const m = blockMesh();
  mesh = { pos: buffer(m.pos), nor: buffer(m.nor), idx: gl.createBuffer(), n: m.idx.length };
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idx);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
  const seed = new Float32Array(N * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
  seedBuf = buffer(seed);
  glCanvas.addEventListener('webglcontextlost', () => { gl = null; document.documentElement.classList.remove('gl'); });
  return true;
}
function buffer(data) {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return b;
}
const gpu = {};
async function shapeBuffers(name) {
  if (!gpu[name]) gpu[name] = buildShape(name, N).then((s) => ({ pos: buffer(s.pos), col: buffer(s.col) }));
  return gpu[name];
}
function makeVao(a, b) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const at = (loc, buf, size, inst) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, inst);
  };
  at(0, mesh.pos, 3, 0); at(1, mesh.nor, 3, 0);
  at(2, a.pos, 4, 1); at(3, b.pos, 4, 1); at(4, a.col, 1, 1); at(5, b.col, 1, 1); at(6, seedBuf, 4, 1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idx);
  gl.bindVertexArray(null);
  return vao;
}

class Slot {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = canvas.dataset.mode || 'free'; // hero: full-width scene, free: fills its box
    this.names = canvas.dataset.blocks.split(',').filter((s) => SHAPES[s]);
    // the first shapes only appear in the loader story: later visits build the last two and start faster
    if (this.names.length > 2 && !document.documentElement.classList.contains('intro')) this.names = this.names.slice(-2);
    this.host = canvas.closest('.hero') || canvas.parentElement;
    this.stage = canvas.closest('[data-hero-stage]');
    this.vaos = []; this.visible = false; this.born = 0; this.wake = 0;
    this.ptr = { x: 0, y: 0, on: 0 }; this.look = { x: 0, y: 0 };
    this.tap = { x: 0, y: 0, t: 9 };
    this.beat = 0;
    this.mood = 'idle'; this.mt = 0; // DRIX: think | talk | happy | hello
    this.page = canvas.dataset.look === 'page'; // looks at the pointer anywhere on the page
    this.anchor = null;
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.load(); }, { rootMargin: '25% 0px' }).observe(canvas);
    new ResizeObserver(() => this.layout()).observe(this.host);
    this.host.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button, input')) return;
      const p = this.toWorld(e.clientX, e.clientY);
      this.tap = { x: p[0], y: p[1], t: 0 };
    });
    this.layout();
  }
  async load() {
    if (this.loading) return;
    this.loading = true;
    try {
      const s = [];
      for (const n of this.names) s.push(await shapeBuffers(n)); // one after another: keeps the page responsive
      if (!gl) return;
      this.vaos = s.length > 1 ? s.slice(1).map((b, i) => makeVao(s[i], b)) : [makeVao(s[0], s[0])];
      this.vaos.pair = s.length > 1; // several shapes: the last one is the resting shape
      this.ready = true;
    } catch (e) { this.c.style.display = 'none'; }
  }
  layout() {
    const r = this.c.getBoundingClientRect();
    if (!r.width || !r.height) { this.w = 0; return; }
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 1.5) * quality;
    this.w = r.width; this.h = r.height;
    this.pw = Math.max(1, Math.round(r.width * dpr)); this.ph = Math.max(1, Math.round(r.height * dpr));
    this.c.width = this.pw; this.c.height = this.ph;
    const spots = [...this.host.querySelectorAll('[data-blocks-anchor]')].filter((a) => a.offsetHeight);
    const spot = (el) => { const a = el.getBoundingClientRect(); return { x: (a.left + a.width / 2 - r.left) / r.width * 2 - 1, y: 1 - (a.top + a.height / 2 - r.top) / r.height * 2, s: Math.min(a.width, a.height) }; };
    this.anchor = this.mode === 'hero' && spots.length ? spot(spots[0]) : { x: 0, y: 0, s: Math.min(this.w * 0.78, this.h * 0.8) };
    this.c.style.setProperty('--ax', ((this.anchor.x + 1) * 50).toFixed(1) + '%');
    this.c.style.setProperty('--ay', ((1 - this.anchor.y) * 50).toFixed(1) + '%');
    this.dirty = true;
  }
  toWorld(cx, cy) {
    const r = this.c.getBoundingClientRect();
    const k = FOV * CAM;
    return [((cx - r.left) / r.width * 2 - 1 - (this.sx || 0)) * k * (this.w / this.h), (1 - (cy - r.top) / r.height * 2 - (this.sy || 0)) * k, r];
  }
  frame(t, dt) {
    if (!this.visible || !this.ready || !this.w || !this.wake) return false;
    const r = this.c.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return false;
    if (reduced && !this.dirty) return false;
    this.dirty = false;
    this.born += dt;
    let pos = this.vaos.pair ? this.vaos.length : 0, scatter = 0, fly = 0;
    let { x: sx, y: sy, s: size } = this.anchor;
    const intro = reduced ? 1 : ease(clamp(this.born / 1.1));
    if (this.story) {
      // loader story: one shape per sentence, then the logo lands in the hero
      const now = performance.now(), st = this.story;
      const step = (now - (st.at || now)) / 1000; // real time: never drags on a slow machine
      const s = (st.t += step), last = STORY.length;
      st.at = now;
      const want = STORY.reduce((p, at) => p + smooth((s - at) / 0.95), 0);
      st.p = st.fast ? Math.min(last, st.p + step * 5.5) : want; // skipped: run through the remaining shapes quickly
      pos = st.p;
      const change = Math.sin((pos % 1) * Math.PI); // 0 while a shape stands still, 1 half way to the next
      scatter = Math.max(1 - ease(clamp(s / 0.9)), change * 0.2);
      fly = change * 1.1 + Math.sin(s * 0.9) * 0.12;
      const m = smooth((s - STORY_END) / 0.9);
      const mid = 1 - (innerHeight * 0.4 - r.top) / this.h * 2, big = Math.min(this.w * 0.7, innerHeight * 0.58);
      sx *= m; sy = mid + (sy - mid) * m; size = big + (size - big) * m;
      STORY.forEach((at, i) => { if (s > at + 0.15) st.beat(i + 1); });
      if (s > STORY_END + 0.1) st.beat(last + 1);
      if (s > STORY_END + 0.95 && pos >= last) this.story = null;
    } else if (this.mode === 'hero') {
      scatter = 1 - intro;
      if (this.stage?.classList.contains('is-live')) {
        // scrolling only triggers the change; it then plays by itself in about a second,
        // so blocks never hang in the air when the visitor stops scrolling
        const want = -this.stage.getBoundingClientRect().top > (this.stage.offsetHeight - innerHeight) * 0.22 ? 1 : 0;
        const a = this.progress = clamp((this.progress || 0) + clamp(want - (this.progress || 0), -dt / 1.05, dt / 1.05));
        const m = smooth(a);
        pos -= smooth((a - 0.12) / 0.7);
        scatter = Math.max(scatter, Math.sin(a * Math.PI) * 0.62);
        fly = Math.sin(a * Math.PI) * 2.6;
        size += (Math.min(this.w * 0.42, this.h * 0.7) - size) * m;
        sx += (0.44 - sx) * m; sy += (0 - sy) * m;
      }
    } else scatter = (1 - intro) * 0.6;
    const vao = clamp(Math.floor(pos), 0, this.vaos.length - 1), morph = clamp(pos - vao);
    this.sx = sx; this.sy = sy;
    const unit = FOV * CAM / (this.h / 2);
    const scale = size / 2 * unit;

    // pointer: follow softly, or wander by itself on touch screens
    const inside = !touch && mouse.x > r.left && mouse.x < r.right && mouse.y > r.top && mouse.y < r.bottom;
    const [mx, my] = inside ? this.toWorld(mouse.x, mouse.y) : [this.ptr.x, this.ptr.y];
    const f = 1 - Math.pow(0.001, dt);
    this.ptr.x += (mx - this.ptr.x) * f; this.ptr.y += (my - this.ptr.y) * f;
    this.ptr.on += ((inside ? 1 : 0) - this.ptr.on) * f;
    let lx = inside ? clamp(this.ptr.x / (scale * 2.2), -1, 1) : 0, ly = inside ? clamp(this.ptr.y / (scale * 2.2), -1, 1) : 0;
    if (this.page && !touch && mouse.x > -1e3) { lx = clamp((mouse.x - r.left - r.width / 2) / 420, -1, 1); ly = clamp((r.top + r.height / 2 - mouse.y) / 420, -1, 1); }
    this.look.x += (lx - this.look.x) * f * 0.6; this.look.y += (ly - this.look.y) * f * 0.6;
    this.tap.t += dt; this.beat *= Math.pow(0.05, dt);
    let yaw = (reduced ? -0.42 : this.page ? Math.sin(t * 0.45) * 0.12 : -0.3 + Math.sin(t * 0.45) * 0.34) + this.look.x * 0.75;
    let pitch = 0.2 + Math.sin(t * 0.37 + 1) * 0.06 - this.look.y * 0.4;
    this.mt += dt;
    const fade = clamp(1.6 - this.mt); // nods last a second and a half
    if (this.mood === 'think') { yaw += Math.sin(this.mt * 2.6) * 0.42; pitch -= 0.2; }
    else if (this.mood === 'talk' || this.mood === 'hello') pitch += Math.sin(this.mt * 9) * 0.2 * fade;
    else if (this.mood === 'happy') yaw += smooth(this.mt / 1.1) * Math.PI * 2;

    if (glCanvas.width < this.pw || glCanvas.height < this.ph) { glCanvas.width = Math.max(glCanvas.width, this.pw); glCanvas.height = Math.max(glCanvas.height, this.ph); }
    gl.viewport(0, 0, this.pw, this.ph); gl.scissor(0, 0, this.pw, this.ph);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(U.uMorph, morph); gl.uniform1f(U.uScatter, scatter); gl.uniform1f(U.uTime, reduced ? 0 : t);
    gl.uniform1f(U.uAspect, this.w / this.h); gl.uniform1f(U.uScale, scale * (1 + this.beat * 0.08)); gl.uniform1f(U.uFly, fly);
    gl.uniform2f(U.uShift, sx, sy); gl.uniform2f(U.uTurn, yaw, pitch);
    gl.uniform3f(U.uPtr, this.ptr.x, this.ptr.y, this.ptr.on * (1 - scatter));
    gl.uniform3f(U.uTap, this.tap.x, this.tap.y, this.tap.t); gl.uniform1f(U.uRing, clamp(1.1 - this.tap.t));
    gl.bindVertexArray(this.vaos[vao]);
    gl.drawElementsInstanced(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0, N);
    this.ctx.clearRect(0, 0, this.pw, this.ph);
    this.ctx.drawImage(glCanvas, 0, glCanvas.height - this.ph, this.pw, this.ph, 0, 0, this.pw, this.ph);
    if (!this.shown) { this.shown = true; this.c.classList.add('is-on'); }
    return true;
  }
}

/** Finds every [data-blocks] canvas. Returns false when 3D is not available, and the page keeps its flat artwork. */
export function initBlocks() {
  const list = [...document.querySelectorAll('canvas[data-blocks]')];
  if (!list.length || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return false;
  try { if (!setup()) return false; } catch (e) { console.warn('3D off:', e.message); return false; }
  document.documentElement.classList.add('gl');
  // the pinned home scene needs a hero that fits the screen; elsewhere it scrolls normally
  const stage = document.querySelector('[data-hero-stage]');
  const pin = () => stage && stage.classList.toggle('is-live', !reduced && innerWidth > 820 && stage.firstElementChild.offsetHeight <= innerHeight + 4);
  pin(); addEventListener('resize', pin);
  list.forEach((c) => slots.push(new Slot(c)));
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.x = -1e4; });

  let last = performance.now(), slow = 0, seen = 0;
  const loop = (now) => {
    if (!gl) return;
    requestAnimationFrame(loop);
    const gap = now - last; last = now;
    if (document.hidden) return;
    let drew = false;
    for (const s of slots) drew = s.frame(now / 1000, Math.min(gap, 1000) / 1000) || drew;
    // slow computer: lower the resolution step by step until it runs smoothly
    if (!drew || gap > 400) return;
    seen++; if (gap > 24) slow++;
    if (seen >= 50) {
      if (slow > 25 && quality > 0.5) { quality -= 0.17; slots.forEach((s) => s.layout()); }
      seen = slow = 0;
    }
  };
  requestAnimationFrame(loop);
  return true;
}

/** Plays the loader story in the hero. onBeat(n) is called at each new line. Resolves false when 3D is not ready in time. */
export async function playStory(onBeat) {
  const s = slots.find((x) => x.stage);
  if (!s || reduced) return false;
  s.load();
  for (let i = 0; i < 35 && !s.ready; i++) await new Promise((r) => setTimeout(r, 100));
  if (!s.ready || !gl) return false;
  let at = 0;
  s.story = { t: 0, p: 0, beat: (n) => { while (at < n) onBeat(++at); } };
  s.born = 9; s.wake = 1;
  return true;
}
export function skipStory() { const s = slots.find((x) => x.story); if (s && s.story.t < STORY_END) { s.story.fast = true; s.story.t = STORY_END; } }

export function endStory() { const s = slots.find((x) => x.story); if (s) s.story = null; } // straight to the resting logo

/** Starts the assembly (called when the loader lifts). */
export function playBlocks() { if (!started) { started = true; slots.forEach((s) => (s.wake = 1)); } }
export const heroProgress = () => slots.find((s) => s.stage)?.progress || 0;
export const slotOf = (canvas) => slots.find((s) => s.c === canvas);
