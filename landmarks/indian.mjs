import { Kit } from '../src/kit/kit.mjs';

export const meta = {
  name: 'National Museum of the American Indian', lon: -77.01660, lat: 38.88830, front: 90, replaces: ['b1288'], glow: 0.45, lod: [240, 800],
  clear: [[-50, -58], [32, -58], [32, 86], [-28, 86], [-28, 20], [-50, -30]],
  info: 'Douglas Cardinal’s curving design (opened 2004) in golden Kasota limestone, shaped like rock carved by wind and water, its east door facing the rising sun.',
};

// surveyed roof outline (front = east, +x = north)
const FP = [[18.3,45.5],[20.2,38],[21.3,16.4],[21,10.5],[19.8,4.2],[20.8,.4],[20.7,-4],[20.1,-5.8],[20.6,-12.4],[19.4,-14.5],[20.6,-20.6],[19.7,-25.3],[20.6,-29.3],[19,-32.9],[20.7,-43.1],[19,-48.8],[14.2,-52.8],[8.6,-54.2],[-.9,-54.2],[-14,-54.2],[-25.8,-54.2],[-35.6,-54.4],[-44,-54.2],[-47.5,-52],[-47.6,-50.1],[-44.6,-44.7],[-42.1,-37.1],[-41.1,-32.1],[-37.3,-24.7],[-35.5,-16.4],[-32.5,-10.1],[-31,-3.7],[-28.4,2.3],[-24,8.5],[-23.7,15.8],[-22.2,21.2],[-19.6,25.4],[-16.4,29.6],[-15.9,31.5],[-15.5,39.4],[-8.1,60.7],[-4,61.4],[-.6,60.9],[5.7,58.7],[9.6,56.5],[14,52.4]];
const DOME = [-4.9, 13.8];
const STONES = ['#e2d0ab', '#dcc7a0', '#e5d4b2', '#d9c39b', '#e1ceaa'];

// resample the outline evenly; keep outward normals and arc length
function ring(step) {
  const p = Kit.ccw(FP), n = p.length, seg = [], total = p.reduce((s, a, i) => { const b = p[(i + 1) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); return s + l; }, 0);
  const N = Math.round(total / step), out = [];
  let i = 0, acc = 0;
  for (let k = 0; k < N; k++) { const s = total * k / N; while (acc + seg[i] < s) acc += seg[i++]; const t = (s - acc) / seg[i], a = p[i], b = p[(i + 1) % n]; out.push({ s, x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t }); }
  // smoothed normals
  for (let k = 0; k < N; k++) { const a = out[(k - 2 + N) % N], b = out[(k + 2) % N]; let nx = -(b.z - a.z), nz = b.x - a.x; const l = Math.hypot(nx, nz) || 1; out[k].nx = nx / l; out[k].nz = nz / l; }
  return { pts: out, total };
}

export function build(k) {
  const L = k.lod, { pts, total } = ring([1.15, 2.6, 6][L]), N = pts.length, TAU = Math.PI * 2;
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const wave = (s, a, b) => Math.sin(TAU * a * s / total + b);
  // outline of one stratum: f pulls the east end back (the great overhang), g pulls the north and west faces
  const outline = (f, phase, inset) => pts.map(p => {
    let x = p.x, z = p.z;
    if (z > 22) z = 22 + (z - 22) * f;
    const rough = p.z < -52 ? 0.45 : p.x > 17 && p.z < 30 ? 0.8 : 1.5;   // straighter north and west walls
    const lobe = Math.abs(Math.sin(Math.PI * 14 * p.s / total + phase * 0.35)) - 0.65; // rounded buttresses of weathered rock
    const off = -inset + rough * (0.62 * wave(p.s, 9, phase) + 0.38 * wave(p.s, 17, 1.7 - phase * 0.6) - 0.55 + 1.15 * lobe);
    return [x + p.nx * off, z + p.nz * off];
  });
  // slots: [centre arc fraction, half width fraction, depth]; arc 0 starts at the first surveyed point
  const near = (x, z) => { let best = 0, d = 1e9; pts.forEach(p => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; best = p.s; } }); return best / total; };
  const S = (x, z, half, depth = 1.7) => ({ c: near(x, z), h: half / total, d: depth });
  const recess = (slots, s) => { let r = 0; for (const q of slots) { let u = Math.abs(s / total - q.c); u = Math.min(u, 1 - u) / q.h; if (u < 1) r = Math.max(r, q.d * sm((1 - u) * 2.6)); } return r; };
  const layers = [
    // y0, y1, east factor, wave phase, inset, slots
    [-1.6, 4.5, 0.56, 0.0, 0.5, []],
    [4.5, 5.9, 0.58, 0.15, 0.3, [S(21, -30, 9), S(21, 0, 7), S(-41, -33, 8), S(-24, 14, 9)]],
    [5.9, 10.6, 0.63, 0.35, 0.1, []],
    [10.6, 12.2, 0.67, 0.5, 0.35, [S(3, 50, 24, 2.2), S(-37, -24, 15), S(20, -42, 8), S(-17, 36, 8)]],
    [12.2, 16.8, 0.76, 0.75, 0, []],
    [16.8, 18.5, 0.80, 0.9, 0.3, [S(8, 46, 27, 2.4), S(-31, -5, 16), S(21, -16, 12)]],
    [18.5, 22.8, 0.90, 1.2, -0.1, []],
    [22.8, 24.2, 0.90, 1.35, 0.25, [S(-9, 45, 22, 2.6), S(-43, -42, 9), S(20, 12, 8), S(2, -54, 17, 1.0)]],
    [24.2, 26.2, 1.0, 1.55, -0.2, []],
    [26.2, 28.9, 0.28, 1.8, 0.2, [S(-33, -12, 7, 1.0)]],
    [28.9, 30.9, 0.30, 2.0, 0, []],
  ];
  const built = layers.map(([y0, y1, f, ph, inset, slots], i) => {
    const bot = outline(f, ph, inset), top = outline(f, ph + 0.12, inset - 0.18);
    const rec = pts.map(p => recess(slots, p.s));
    const pull = (o) => o.map(([x, z], j) => [x - pts[j].nx * rec[j], z - pts[j].nz * rec[j]]);
    return { y0, y1, rec, bot: pull(bot), top: pull(top), i };
  });
  const smoothN = (o, j) => { const a = o[(j - 1 + N) % N], b = o[(j + 1) % N]; const nx = -(b[1] - a[1]), nz = b[0] - a[0], l = Math.hypot(nx, nz) || 1; return [nx / l, 0, nz / l]; };
  const band = (a, ya, b, yb, smooth) => { for (let j = 0; j < N; j++) { const m = (j + 1) % N; const na = smooth && [smoothN(a, j), smoothN(a, m), smoothN(b, m), smoothN(b, j)]; k.quad([a[j][0], ya, a[j][1]], [a[m][0], ya, a[m][1]], [b[m][0], yb, b[m][1]], [b[j][0], yb, b[j][1]], null, na || null); } };

  built.forEach((c, i) => {
    // wall of this stratum, glazed wherever it is recessed
    for (let j = 0; j < N; j++) {
      const m = (j + 1) % N, a = c.bot[j], b = c.bot[m], d = c.top[j], e = c.top[m];
      const glazed = (c.rec[j] > 0.55 && c.rec[m] > 0.55);
      if (glazed) k.mat('glass', '#22343a'); else k.mat('limestone', STONES[i % STONES.length]);
      k.quad([a[0], c.y0, a[1]], [b[0], c.y0, b[1]], [e[0], c.y1, e[1]], [d[0], c.y1, d[1]], null, [smoothN(c.bot, j), smoothN(c.bot, m), smoothN(c.top, m), smoothN(c.top, j)]);
      if (glazed && L === 0) { k.mat('paint', '#8d9290'); k.solid(false); k.limb([a[0] + pts[j].nx * 0.08, c.y0, a[1] + pts[j].nz * 0.08], [d[0] + pts[j].nx * 0.08, c.y1, d[1] + pts[j].nz * 0.08], 0.05, 0.05, 4); k.solid(true); }
    }
    // ledge or soffit up to the next stratum, then a rounded drip course
    const up = built[i + 1];
    if (up) {
      for (let j = 0; j < N; j++) {
        const m = (j + 1) % N, a = c.top[j], b = c.top[m], d = up.bot[j], e = up.bot[m];
        const soffit = (d[0] - a[0]) * pts[j].nx + (d[1] - a[1]) * pts[j].nz > 0.7;
        if (soffit) k.mat('paint', '#e2dac8'); else k.mat('limestone', '#e3d2ac');
        k.quad([a[0], c.y1, a[1]], [b[0], c.y1, b[1]], [e[0], c.y1, e[1]], [d[0], c.y1, d[1]]);
      }
    }
  });
  // projecting eyebrows over the window slots and at the great overhang
  if (L < 2) {
    k.mat('limestone', '#e0cca2');
    for (const i of [2, 4, 6, 8, 10]) {
      const c = built[i]; const lip = c.bot.map((q, j) => [q[0] + pts[j].nx * 0.32, q[1] + pts[j].nz * 0.32]);
      band(c.bot, c.y0, lip, c.y0, false); band(lip, c.y0, lip, c.y0 + 0.34, true); band(lip, c.y0 + 0.34, c.bot, c.y0 + 0.62, true);
    }
  }
  // ---------- roof, parapet and dome
  const cap = built[built.length - 1].top;
  k.mat('limestone', '#d9c59c');
  const lipIn = cap.map((q, j) => [q[0] - pts[j].nx * 0.9, q[1] - pts[j].nz * 0.9]);
  band(cap, 30.9, cap, 31.6, true); band(cap, 31.6, lipIn, 31.6, false); band(lipIn, 31.6, lipIn, 30.9, false);
  k.mat('roof', '#cdbb98'); k.prism(cap.map((q, j) => [q[0] - pts[j].nx * 0.5, q[1] - pts[j].nz * 0.5]), 30.8, 31.0, { walls: false });
  // curled parapet at the north-west corner
  k.mat('limestone', '#d6bf92');
  const pent = [[-36.9, -33.8], [-34, -37], [-28.6, -41], [-27.5, -47], [-23.6, -50.5], [-32, -50.5], [-40.5, -50.3], [-41.4, -48.5], [-39, -42.6]];
  k.prism(pent, 30.9, 34.3);
  // penthouse swirl behind the dome
  k.prism([[-22.6, -10.2], [-19.8, -12.2], [-15.2, -16], [-9, -17], [-6, -13], [-8, -9], [-14, -7], [-18, -4], [-23.8, -3.5], [-25, -7]], 30.9, 33.9);
  // skylights and solar arrays
  k.mat('glass', '#8fa3ab'); for (const x of [4, -12.9]) { k.box(1.7, 1.3, x > 0 ? 30.5 : 24.5, x, 30.9, x > 0 ? -33.2 : -33.8); }
  k.mat('slate', '#39434f');
  const array = (x0, x1, z0, z1) => { for (let z = z0; z < z1 - 1; z += 2.2) { k.quad([x0, 31.35, z + 1.6], [x1, 31.35, z + 1.6], [x1, 32.0, z], [x0, 32.0, z]); if (L === 0) { k.quad([x1, 31.35, z + 1.6], [x0, 31.35, z + 1.6], [x0, 31.29, z + 1.5], [x1, 31.29, z + 1.5]); k.box(x1 - x0, 1.0, 0.08, (x0 + x1) / 2, 30.98, z + 0.1); } } };
  array(-9, -0.5, -47, -21); array(9, 14.5, -44, -2); array(1.5, 7.5, -15, -2); array(-19, -15, -40, -20);
  // the white corbelled dome with its skylight oculus
  k.at(DOME[0], 30.9, DOME[1], () => {
    k.mat('limestone', '#d9c59c'); k.lathe([[14.9, 0], [14.9, 0.7], [14.2, 0.8]], { seg: 48 });
    k.mat('paint', '#e6e1d3');
    const prof = [[14.2, 0.8]]; const n = L ? 5 : 13;
    for (let i = 1; i <= n; i++) { const t = i / n, r = 14.2 - 11.8 * t, y = 0.8 + 4.9 * Math.sin(t * Math.PI / 2 * 0.92); prof.push([r + 0.75, y - 0.06], [r, y]); }
    k.lathe(prof, { seg: 48, crease: 0.98 });
    const y = prof[prof.length - 1][1];
    k.mat('paint', '#8d8f8c'); k.lathe([[2.5, y - 0.1], [2.5, y + 0.45], [2.1, y + 0.5]], { seg: 24 });
    k.mat('glass', '#35606a'); k.lathe([[2.1, y + 0.45], [1.3, y + 0.85], [0, y + 1.05]], { seg: 24 });
  });

  // ---------- east entrance under the overhang
  const east = built[0].bot, ex = 22 + 39 * 0.56;
  k.at(2.5, 0, ex - 2.0, 0.0, () => {
    k.mat('glass', '#263a40'); k.box(11, 6.6, 1.2, 0, -0.1, -0.1);
    k.mat('paint', '#a9aca8'); for (let i = 0; i <= 8; i++) k.box(0.1, 6.6, 0.16, -5.5 + i * 11 / 8, -0.1, 0.52); for (const y of [2.8, 4.7, 6.4]) k.box(11.1, 0.12, 0.18, 0, y, 0.53);
    k.mat('wood', '#8a5a34'); k.box(11.6, 0.45, 1.8, 0, 6.5, 0.2);
  });
  // name stone at the head of the entrance walk
  k.at(-17, 0, 60, 0.3, () => {
    k.mat('limestone', '#d6bf92'); k.box(11, 2.2, 0.8, 0, -0.6, 0);
    k.at(0, 1.05, 0.42, () => k.text('National Museum of the', { size: 0.38, color: '#4a3b26', font: 'sans-serif' }));
    k.at(0, 0.45, 0.42, () => k.text('American Indian', { size: 0.55, color: '#4a3b26', font: 'sans-serif' }));
  });
  // round stone piers carrying the deepest part of the cantilever
  k.mat('limestone', '#d6bf92');
  for (const [x, z, r, h] of [[-9.2, 50, 1.3, 22.9], [13, 44, 1.0, 18.6]]) k.at(x, 0, z, () => k.lathe([[r * 1.15, -1.5], [r, 3], [r * 0.92, h * 0.6], [r * 1.05, h], [0, h + 0.05]], { seg: 22 }));
  k.light(3, 3, 49, { r: 16, s: 1.2 });

  // ---------- landscape: wetland, water along the north wall, grandfather rocks, grasses
  const blob = (cx, cz, rx, rz, n = 28, w = 0.14) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, m = 1 + w * Math.sin(3 * a + 1) + w * 0.6 * Math.sin(5 * a); return [cx + rx * m * Math.sin(a), cz + rz * m * Math.cos(a)]; });
  const pool = (o, y) => { k.mat('granite', '#8d877c'); k.sweep([[0.55, -1.4], [0.55, y + 0.22], [0, y + 0.24], [0, y - 0.1]], o); k.mat('water', '#3f5444'); k.prism(o, y - 0.3, y + 0.05, { walls: false }); };
  pool(blob(11, 74, 12, 8), 0.65);
  pool([[24, 34], [27.5, 33], [29, 20], [27, 8], [29, -6], [26.5, -10], [24.5, -5], [24.5, 8], [25.5, 20]], 0.4);
  const rock = (x, z, r, sq, rot, tint) => k.at(x, 0.1, z, rot, () => { k.mat('granite', tint); k.lathe([[r * 0.85, -0.6], [r, r * 0.25], [r * 0.78, r * sq * 0.75], [r * 0.34, r * sq], [0, r * sq * 1.04]], { seg: 11, smooth: false, rFn: a => 1 + 0.2 * Math.sin(2 * a + rot * 3) + 0.12 * Math.sin(5 * a + r * 7) }); });
  const tints = ['#8e867a', '#a39584', '#77736c', '#998a78'];
  const rocks = [[1, 70, 1.6], [4, 79, 1.0], [19, 70, 2.1], [22, 76, 1.2], [13, 64.5, 0.9], [8, 83, 1.3], [-4, 70, 2.3], [25, 30, 1.3], [28, 24, 0.8], [26, 2, 1.5], [28.6, -12, 1.8], [24.8, 16, 0.7], [23, 48, 1.9], [20, 56, 1.2], [-20, 58, 1.6], [-23, 48, 1.1], [-26, 34, 2.0], [-31, 14, 1.3], [-40, -12, 1.5], [-12, 74, 1.2], [15, 80, 0.8], [27, 62, 1.4]];
  rocks.forEach(([x, z, r], i) => rock(x, z, r, 0.7 + (i % 3) * 0.22, i * 1.3, tints[i % 4]));
  if (L < 2) {
    k.solid(false);
    for (let i = 0; i < (L ? 50 : 170); i++) {
      const h = (i * 0.618034) % 1, a = h * TAU, rr = 1.06 + ((i * 0.754877) % 1) * 0.7;
      const q = i % 3 === 0 ? [27.8 + Math.sin(i) * 2, -28 + (i % 57)] : [11 + 13.5 * rr * Math.sin(a), 74 + 9 * rr * Math.cos(a)];
      k.mat(i % 4 ? 'hedge' : 'mulch', i % 4 ? (i % 2 ? '#6a7a38' : '#4c6630') : '#9a8450'); k.ellipsoid(0.5 + (i % 5) * 0.14, 0.45 + (i % 3) * 0.3, 0.5 + (i % 4) * 0.12, { x: q[0], y: 0.35, z: q[1], seg: 7 });
    }
    k.solid(true);
  }
  // flags of the east plaza and soft wall-washing light
  for (const [x, z] of [[-18, 60], [-31, 30], [28, 48], [28, -20], [-30, -54], [10, -60]]) k.light(x, 0.3, z, { r: 17, s: 0.9 });
}
