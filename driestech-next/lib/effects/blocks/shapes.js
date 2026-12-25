// Shape library for the 3D blocks. A shape is a function (x, y, z) => colour (0 = empty) inside a
// bounding box; voxelize() turns it into block positions. To add a shape: add it to SHAPES below.
// Colours: 1 volt, 2 brand green, 3 paper, 4 deep green, 5 sage
const V = 1, G = 2, P = 3, D = 4, S = 5;

/* ---------- small helpers: is the point inside ...? ---------- */
const { abs, hypot, max, min, sin, cos, PI, floor } = Math;
const box = (x, y, z, cx, cy, cz, w, h, d) => abs(x - cx) <= w && abs(y - cy) <= h && abs(z - cz) <= d;
const rbox = (x, y, z, cx, cy, cz, w, h, d, r) => {
  const qx = max(abs(x - cx) - w + r, 0), qy = max(abs(y - cy) - h + r, 0), qz = max(abs(z - cz) - d + r, 0);
  return qx * qx + qy * qy + qz * qz <= r * r;
};
const ball = (x, y, z, cx, cy, cz, r) => hypot(x - cx, y - cy, z - cz) <= r;

/* ---------- flat artwork (the logo) pushed into depth ---------- */
function mask(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  paint(ctx);
  const d = ctx.getImageData(0, 0, w, h).data;
  return (u, v) => {
    const px = floor(u * w), py = floor(v * h);
    return px >= 0 && py >= 0 && px < w && py < h && d[(py * w + px) * 4 + 3] > 120;
  };
}
const loadImage = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export const SHAPES = {
  logo: async () => {
    const img = await loadImage('/brand/mark-white.webp');
    const m = mask(240, 231, (c) => c.drawImage(img, 0, 0, 240, 231));
    return { ext: [1, 0.96, 0.16], f: (x, y, z) => (m((x + 1) / 2, (1 - y / 0.96) / 2) ? (z > 0 ? V : S) : 0) };
  },
  robot: () => ({
    ext: [1, 1, 0.72], f: (x, y, z) => {
      if (ball(x, y, z, 0, 0.88, 0, 0.12)) return V;                                   // antenna
      if (box(x, y, z, 0, 0.7, 0, 0.045, 0.12, 0.045)) return P;
      if (box(x, y, z, 0, 0, 0, 0.98, 0.2, 0.2) && abs(x) > 0.78) return V;            // ears
      if (box(x, y, z, 0, -0.78, 0, 0.32, 0.14, 0.26)) return G;                       // neck
      if (!rbox(x, y, z, 0, 0, 0, 0.8, 0.62, 0.6, 0.26)) return 0;
      if (rbox(x, y, 0, 0, 0.04, 0, 0.62, 0.4, 1, 0.2) && z > 0.42) {                  // face plate
        if (hypot(x - 0.28, y - 0.12) < 0.14 || hypot(x + 0.28, y - 0.12) < 0.14) return V;
        if (abs(y + 0.26 - x * x * 1.7) < 0.05 && abs(x) < 0.27) return V;
        return D;
      }
      return P;
    },
  }),
  apps: () => ({ // what we build: a website window with a phone in front of it
    ext: [1.4, 1.02, 0.42], f: (x, y, z) => {
      if (rbox(x, y, 0, 0.82, -0.2, 0, 0.42, 0.78, 1, 0.12) && abs(z - 0.26) <= 0.09) {
        if (z < 0.28 || !rbox(x, y, 0, 0.82, -0.2, 0, 0.34, 0.68, 1, 0.06)) return D;
        const u = x - 0.82, v = y + 0.2;
        if (v > 0.44) return G;
        if (abs(v - 0.2) < 0.15 && abs(u) < 0.26) return V;
        if ((abs(v + 0.12) < 0.07 || abs(v + 0.32) < 0.07) && abs(u) < 0.26) return S;
        return P;
      }
      if (!rbox(x, y, 0, -0.18, 0.12, 0, 1.18, 0.86, 1, 0.1) || abs(z + 0.18) > 0.08) return 0;
      if (y > 0.76) return hypot(x + 1.18, y - 0.87) < 0.05 || hypot(x + 1.02, y - 0.87) < 0.05 ? V : D;
      if (abs(y - 0.42) < 0.2 && x > -1.2 && x < -0.3) return V;
      if (abs(y - 0.42) < 0.2 && x > -0.16 && x < 0.84) return G;
      if (x > -1.2 && x < 0.3 && y < 0.08 && y > -0.62) {
        const bar = floor((x + 1.2) / 0.25);
        return (x + 1.2) % 0.25 < 0.17 && y < -0.62 + [0.25, 0.4, 0.32, 0.52, 0.45, 0.68][bar] ? G : P;
      }
      return P;
    },
  }),
  globe: () => { // where our clients are: rough land shapes (longitude, latitude, half width, half height)
    const land = [[20, 5, 17, 14], [22, -16, 12, 17], [2, 16, 19, 14], [38, 9, 10, 7], [15, 49, 16, 7], [-3, 41, 5, 4], [-3, 54, 4, 5], [18, 64, 10, 7], [45, 57, 28, 11], [90, 60, 42, 13],
      [47, 24, 10, 9], [54, 33, 9, 7], [70, 31, 9, 6], [79, 20, 8, 11], [102, 34, 20, 11], [102, 15, 8, 9], [116, -1, 14, 5], [134, -25, 18, 10], [138, 37, 4, 6], [47, -19, 3, 7],
      [-100, 48, 26, 13], [-98, 33, 15, 7], [-90, 15, 7, 6], [-62, -8, 16, 13], [-65, -32, 7, 16], [-42, 72, 13, 8]];
    return { ext: [1, 1, 1], f: (x, y, z) => {
      const r = hypot(x, y, z);
      if (r > 1 || r < 0.86) return 0;
      const lat = Math.asin(y / r) * 180 / PI, lon = Math.atan2(x, z) * 180 / PI + 38; // Karachi and Europe face the visitor
      const away = (a) => ((lon - a + 540) % 360) - 180;
      if (hypot(away(67) * cos(lat * PI / 180), lat - 25) < 5) return P; // Karachi
      for (const [a, b, w, h] of land) if (hypot(away(a) / w, (lat - b) / h) < 1) return V;
      return G;
    } };
  },
  inbox: () => { // the problem: message bubbles everywhere
    const b = [[-1.25, 0.62, 0.1, 0.34, V], [-0.42, 0.78, -0.35, 0.3, P], [0.42, 0.7, 0.25, 0.36, G], [1.28, 0.6, -0.1, 0.32, P], [-0.95, -0.02, -0.3, 0.3, G], [-0.1, 0.12, 0.35, 0.42, V],
      [0.82, 0.02, -0.25, 0.34, S], [1.45, -0.2, 0.3, 0.26, V], [-1.3, -0.66, 0.25, 0.32, P], [-0.45, -0.62, -0.1, 0.34, S], [0.4, -0.64, 0.2, 0.32, P], [1.12, -0.74, -0.2, 0.3, G]];
    return { ext: [1.85, 1.05, 0.5], f: (x, y, z) => {
      for (const [cx, cy, cz, w, c] of b) {
        const u = x - cx, v = y - cy;
        if (abs(z - cz) > 0.07) continue;
        if (rbox(u, v, 0, 0, 0, 0, w, w * 0.6, 1, 0.09)) return z > cz && abs(v) < w * 0.14 && abs(abs(u) - w * 0.42) < w * 0.12 || (z > cz && abs(v) < w * 0.14 && abs(u) < w * 0.12) ? D : c;
        if (v < -w * 0.5 && v > -w * 0.95 && u > -w * 0.7 && u < -w * 0.25 + (v + w * 0.5) * 0.8) return c;
      }
      return 0;
    } };
  },
};

/* ---------- shape -> block positions ---------- */
const cache = {};
/** Returns { pos: Float32Array(n * 4: x, y, z, size), col: Float32Array(n), used } with exactly n blocks.
 *  Blocks the shape does not need become loose dust floating around it. */
export async function buildShape(name, n) {
  const key = name + n;
  if (cache[key]) return cache[key];
  const { ext, f } = await SHAPES[name]();
  const want = floor(n * 0.93);
  let cell = 0.06, out = [];
  for (let step = 0; step < 6; step++) {
    out = fill(ext, f, cell);
    const ratio = out.length / 4 / want;
    if (ratio <= 1 && ratio > 0.93) break;
    cell *= Math.sqrt(ratio) * (ratio > 1 ? 1.012 : 1.004);
  }
  let count = out.length / 4;
  const pos = new Float32Array(n * 4), col = new Float32Array(n);
  // shuffled, so a block travels somewhere unexpected when one shape turns into the next
  const order = [...Array(count).keys()];
  for (let i = count - 1; i > 0; i--) { const j = floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  count = min(count, n);
  for (let i = 0; i < count; i++) {
    const k = order[i] * 4;
    pos[i * 4] = out[k]; pos[i * 4 + 1] = out[k + 1]; pos[i * 4 + 2] = out[k + 2]; pos[i * 4 + 3] = cell * 0.985;
    col[i] = out[k + 3];
  }
  for (let i = count; i < n; i++) {
    const a = Math.random() * PI * 2, r = 1.25 + Math.random() * 1.7;
    pos[i * 4] = cos(a) * r * 1.3; pos[i * 4 + 1] = sin(a) * r * 0.8; pos[i * 4 + 2] = (Math.random() - 0.5) * 2.4;
    pos[i * 4 + 3] = i - count < 150 ? cell * (0.3 + Math.random() * 0.6) : 0;
    col[i] = Math.random() < 0.3 ? V : G;
  }
  return (cache[key] = { pos, col, used: count });
}
function fill([ex, ey, ez], f, c) {
  const nx = Math.ceil(ex / c) + 1, ny = Math.ceil(ey / c) + 1, nz = Math.ceil(ez / c) + 1;
  const X = nx * 2 + 1, Y = ny * 2 + 1, Z = nz * 2 + 1;
  const g = new Uint8Array(X * Y * Z);
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) g[(k * Y + j) * X + i] = f((i - nx) * c, (j - ny) * c, (k - nz) * c);
  const out = [], XY = X * Y;
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const q = (k * Y + j) * X + i;
    if (g[q] && !(g[q - 1] && g[q + 1] && g[q - X] && g[q + X] && g[q - XY] && g[q + XY])) out.push((i - nx) * c, (j - ny) * c, (k - nz) * c, g[q]);
  }
  return out;
}
