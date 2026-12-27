import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'National Portrait Gallery and Smithsonian American Art Museum', lon: -77.022969, lat: 38.897841, front: 180, replaces: ['b6020'], glow: 0.45, lod: [220, 800],
  clear: [[-69, -48], [69, -48], [69, 48], [-69, 48]],
  info: 'The Old Patent Office, a Greek Revival temple to invention begun in 1836, now holds two Smithsonian museums around a courtyard roofed by Foster + Partners’ waving glass canopy.' };

const MARBLE = '#c9c4b9', SAND = '#b09a7f', GRAN = '#aaa59c', TRIM = '#d3cec3', COPPER = '#80a296';
const B = 5.0, CAP = 17.6, TOP = 20.8;   // basement top, pilaster top, cornice top
const stone = (k, t) => k.mat(t === SAND ? 'sandstone' : 'marble', t);
const rust = (k, t = GRAN) => k.mat('limestone', t);

/** run fn in the frame of the wall from a to b (walking counter-clockwise, outside on the +z side) */
function face(k, a, b, fn) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(L)); }

function basement(k, len, n, h = B, doors = []) {
  const bay = len / n, o = [];
  if (k.lod < 2) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * bay; o.push({ x, y: 1.3 + 3, w: 1.3, h: 2.2, mull: [2, 2] }); }
  for (const d of doors) o.length && o.splice(o.findIndex(q => Math.abs(q.x - d.x) < 1.6), 1);
  rust(k).solid(true);
  k.at(0, -3, 0, () => k.wall(len, h + 3, [...o, ...doors.map(d => ({ ...d, y: d.y + 3 }))], { t: .6 }));
  if (k.lod === 0) { k.mat('granite', '#8d897f').solid(false); if (!doors.length) for (let y = .55; y < h - .5; y += .7) for (let i = 0; i <= n; i++) { const x = (i - n / 2) * bay, w = bay - 1.5; if (i === 0) k.box(w / 2 + .1, .06, .02, x + w / 4, y, .012, 'b'); else if (i === n) k.box(w / 2 + .1, .06, .02, x - w / 4, y, .012, 'b'); else k.box(w, .06, .02, x, y, .012, 'b'); } }
  if (k.lod < 2) { k.mat('granite', '#b3aea4').solid(false); k.box(len + .5, .4, .35, 0, h - .2, .1, 'b'); for (const q of o) { k.box(q.w + .4, .24, .18, q.x, q.y - 3 + q.h, .09, 'b'); k.box(q.w + .2, .14, .2, q.x, q.y - 3 - .14, .1, 'b'); } }
}

function upper(k, len, n, tint, { y0 = B, pil = true } = {}) {
  const bay = len / n, o = [];
  for (let i = 0; i < n && k.lod < 2; i++) { const x = (i - (n - 1) / 2) * bay; for (const [y, h] of [[6.5, 2.8], [10.6, 2.9], [14.4, 2.3]]) if (y > y0) o.push({ x, y: y - y0, w: 1.45, h, mull: [2, 3] }); }
  stone(k, tint).solid(true); k.at(0, y0, 0, () => { k.wall(len, CAP + .1 - y0, o, { t: .5 }); if (k.lod === 0) k.trims(o, { w: .16, d: .08, mat: 'marble', tint: TRIM }); });
  if (!pil || k.lod === 2) return;
  stone(k, tint).solid(false);
  for (let i = 0; i <= n; i++) {
    const end = i === 0 || i === n, w = 1.15, x = end ? (i ? len / 2 - w / 2 : -len / 2 + w / 2) : (i - n / 2) * bay;
    k.box(w, CAP - .7 - y0, .32, x, y0, .16, 'b'); k.box(w + .12, .2, .4, x, CAP - .7, .2, 'b'); k.box(w + .34, .26, .52, x, CAP - .5, .26, 'b'); k.box(w + .42, .24, .58, x, CAP - .24, .29, 'b');
    k.box(w + .2, .3, .42, x, y0, .21, 'b');
  }
}

function wing(k, a, b, n, tint) { face(k, a, b, len => { basement(k, len, n); upper(k, len, n, tint); }); }

function column(k, x, z, y = 6.8) { k.at(x, y, z, () => { if (k.lod === 2) k.cylinder(.85, CAP - y, { seg: 8, cap: false }); else k.column({ h: CAP - y, r: .92, order: 'doric', top: .8 }); }); }

/** a portico in the frame of its front (+z out): width w, depth d from the wall, n columns */
function portico(k, w, d, n, tint, { doors = [], deep = false } = {}) {
  const half = w / 2, zc = -1.15, sp = (w - 2.2) / (n - 1), BH = 6.8;
  // podium
  rust(k).solid(true);
  k.at(0, -3, 0, () => k.wall(w, BH + 3, doors.map(q => ({ ...q, y: q.y + 3 })), { t: .8, ends: true }));
  for (const s of [-1, 1]) k.at(s * half, -3, -d / 2, s * Math.PI / 2, () => k.wall(d, BH + 3, k.lod < 2 && d > 8 ? [{ x: 0, y: 6.6, w: 1.6, h: 2.6 }] : [], { t: .6 }));
  k.mat('granite', '#b3aea4'); k.prism(Kit.rect(w + .4, d, 0, -d / 2 + .2), BH - .35, BH, {});
  k.mat('marble', tint);
  for (let i = 0; i < n; i++) column(k, (i - (n - 1) / 2) * sp, zc);
  if (deep) for (const s of [-1, 1]) column(k, s * (half - 1.1), zc - 4.4);
  // ceiling under the entablature
  stone(k, '#b7b0a3').solid(false); k.quad([-half + .3, CAP + .02, -d], [half - .3, CAP + .02, -d], [half - .3, CAP + .02, zc + .6], [-half + .3, CAP + .02, zc + .6]);
  // pediment and gable roof behind it
  stone(k, tint).solid(true);
  k.at(0, TOP, zc - .5, () => k.pediment(w + .1, 4.9, 1.15, { rake: .55 }));
  k.mat('copper', COPPER); const L = d + 9, H = 4.95, W = half + .55, z1 = zc + .55, z0 = z1 - L;
  k.quad([W, TOP + .02, z1], [W, TOP + .02, z0], [0, TOP + H + .06, z0], [0, TOP + H + .06, z1]); k.quad([-W, TOP + .02, z0], [-W, TOP + .02, z1], [0, TOP + H + .06, z1], [0, TOP + H + .06, z0]);
  stone(k, tint); k.tri([half, TOP, z0 + .05], [-half, TOP, z0 + .05], [0, TOP + H, z0 + .05]);
}

export function build(k) {
  const S = 40.6, SH = 36.5, N = -45.3, NH = -42, X = 62.6, P = 39.4, Q = 15.55;
  // ---------- walls, counter-clockwise from the south-west corner
  wing(k, [-X, S], [-P, S], 5, MARBLE);
  wing(k, [-P, S], [-P, SH], 1, MARBLE);
  wing(k, [-P, SH], [-Q, SH], 6, SAND);
  wing(k, [Q, SH], [P, SH], 6, SAND);
  wing(k, [P, SH], [P, S], 1, MARBLE);
  wing(k, [P, S], [X, S], 5, MARBLE);
  wing(k, [X, S], [X, 8.2], 7, MARBLE);
  wing(k, [X, -14.2], [X, N], 7, MARBLE);
  wing(k, [X, N], [P, N], 5, MARBLE);
  wing(k, [P, N], [P, NH], 1, MARBLE);
  wing(k, [P, NH], [15.3, NH], 6, MARBLE);
  wing(k, [-15.3, NH], [-P, NH], 6, MARBLE);
  wing(k, [-P, NH], [-P, N], 1, MARBLE);
  wing(k, [-P, N], [-X, N], 5, MARBLE);
  wing(k, [-X, N], [-X, -14.2], 7, MARBLE);
  wing(k, [-X, 8.2], [-X, S], 7, MARBLE);
  // walls behind the porticos
  face(k, [-Q, SH], [Q, SH], l => upper(k, l, 7, SAND, { y0: 6.8, pil: true }));
  face(k, [15.3, NH], [-15.3, NH], l => upper(k, l, 7, MARBLE, { y0: 6.8 }));
  face(k, [X, 8.2], [X, -14.2], l => upper(k, l, 5, MARBLE, { y0: 6.8 }));
  face(k, [-X, -14.2], [-X, 8.2], l => upper(k, l, 5, MARBLE, { y0: 6.8 }));
  // ---------- porticos
  const door = (x, w = 1.9, h = 3.9, y = -1.35) => ({ x, y, w, h, fill: 'door', tint: '#5a4228', reveal: .35, frame: { mat: 'bronze', tint: '#8a6a44', w: .1 }, mull: [2, 2] });
  k.at(0, 0, 46.9, () => portico(k, 31.1, 10.4, 8, SAND, { doors: [-8, -4, 0, 4, 8].map(x => door(x)), deep: true }));
  k.at(0, 0, -46.9, Math.PI, () => portico(k, 30.6, 4.9, 8, MARBLE, { doors: [-4, 0, 4].map(x => door(x, 1.9, 3.6, .9)) }));
  k.at(68.4, 0, -3, Math.PI / 2, () => portico(k, 22.4, 5.8, 6, MARBLE, { doors: [door(0, 2, 3.2, .1)] }));
  k.at(-68.4, 0, -3, -Math.PI / 2, () => portico(k, 22.4, 5.8, 6, MARBLE, { doors: [door(0, 2, 3.2, .1)] }));
  // ---------- Doric entablature running round the whole building
  const ring = [[-X, S], [-P, S], [-P, SH], [-15.2, SH], [-15.2, 45.6], [15.2, 45.6], [15.2, SH], [P, SH], [P, S], [X, S], [X, 8], [67.1, 8], [67.1, -14], [X, -14], [X, N], [P, N], [P, NH], [15, NH], [15, -45.6], [-15, -45.6], [-15, NH], [-P, NH], [-P, N], [-X, N], [-X, -14], [-67.1, -14], [-67.1, 8], [-X, 8], [-X, S]];
  stone(k, '#c2bbad').solid(true); k.at(0, CAP, 0, () => k.entablature(ring.slice(0, -1), TOP - CAP, { kind: k.lod ? 'plain' : 'doric', out: .42 }));
  k.mat('roof', '#8d918c'); k.prism(ring.slice(0, -1), TOP - .1, TOP - .02, { walls: false });
  // blocking course above the cornice (wings only)
  stone(k, '#c2bbad');
  const block = pts => k.sweep([[.1, TOP - .05], [.1, 21.9], [.22, 21.9], [.22, 22.1], [-.5, 22.1], [-.5, TOP - .05]], pts, { closed: false });
  block([[16.6, SH], [P, SH], [P, S], [X, S], [X, 9.4]]); block([[X, -15.4], [X, N], [P, N], [P, NH], [16.4, NH]]); block([[-16.4, NH], [-P, NH], [-P, N], [-X, N], [-X, -15.4]]); block([[-X, 9.4], [-X, S], [-P, S], [-P, SH], [-16.6, SH]]);
  // ---------- copper roofs on the four wings
  k.solid(true);
  for (const s of [-1, 1]) { k.mat('copper', COPPER); k.at(s * 52.6, 21.2, -2.4, () => k.hip(19.4, 85, 3.2, { over: 0, run: 9.7 }));
    k.mat('glass', '#b9ccd2'); if (s < 0) k.box(3, .5, 62, -52.6, 24.1, -2.4); }
  k.mat('copper', COPPER); k.at(0, 21.15, 26.8, () => k.hip(95, 18.6, 2.9, { over: 0, run: 9.3 })); k.at(0, 21.15, -32.4, () => k.hip(95, 18.2, 2.9, { over: 0, run: 9.1 }));
  k.mat('glass', '#b9ccd2'); for (const s of [-1, 1]) { k.box(19, .5, 2.8, s * 15, 23.75, 26.8); k.box(19, .5, 2.4, s * 15, 23.75, -32.4); }
  canopy(k);
  if (k.lod < 2) details(k);
}

// ---------- the Kogod courtyard canopy: three swelling glass vaults in a diagrid
function canopy(k) {
  const x0 = -43, x1 = 43, z0 = -23, z1 = 17.5, zc = (z0 + z1) / 2, base = 22.9;
  const H = (x, z) => { const ex = Math.min(1, (x - x0) / 7, (x1 - x) / 7), ez = Math.sin(Math.PI * (z - z0) / (z1 - z0)); const g = (cx, h) => h * Math.exp(-((x - cx) ** 2) / 120); return base + Math.max(0, ez) * (1.3 + (g(-26, 3.3) + g(0, 4.9) + g(26, 3.3))) * Math.sqrt(Math.max(0, ex)); };
  k.mat('paint', '#d9dcdc').solid(true);
  k.sweep([[0, TOP - .1], [0, base - .15], [.35, base - .15], [.35, base + .15], [-.4, base + .15], [-.4, TOP - .1]], Kit.rect(x1 - x0, z1 - z0, 0, zc));
  const nx = [40, 22, 10][k.lod], nz = [18, 10, 5][k.lod], dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
  const P = (i, j) => { const x = x0 + dx * i, z = z0 + dz * j; return [x, H(x, z), z]; };
  const nr = p => { const e = .2, gx = (H(Math.min(x1, p[0] + e), p[2]) - H(Math.max(x0, p[0] - e), p[2])) / (2 * e), gz = (H(p[0], Math.min(z1, p[2] + e)) - H(p[0], Math.max(z0, p[2] - e))) / (2 * e), l = Math.hypot(gx, 1, gz); return [-gx / l, 1 / l, -gz / l]; };
  k.mat('glass', '#aebfc6');
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = P(i, j + 1), b = P(i + 1, j + 1), c = P(i + 1, j), d = P(i, j); k.quad(a, b, c, d, null, [nr(a), nr(b), nr(c), nr(d)]); }
  if (k.lod === 0) { k.mat('paint', '#e6e8e6').solid(false);
    const strut = (a, b) => { const ux = b[0] - a[0], uz = b[2] - a[2], l = Math.hypot(ux, uz), px = -uz / l * .08, pz = ux / l * .08, u = .09; k.quad([a[0] - px, a[1] + u, a[2] - pz], [a[0] + px, a[1] + u, a[2] + pz], [b[0] + px, b[1] + u, b[2] + pz], [b[0] - px, b[1] + u, b[2] - pz]); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { strut(P(i, j), P(i + 1, j + 1)); strut(P(i + 1, j), P(i, j + 1)); } }
}

function details(k) {
  // Reynolds Center lettering on the F Street podium
  k.at(0, 5.35, 47.02, () => k.text('DONALD W. REYNOLDS CENTER FOR AMERICAN ART AND PORTRAITURE', { size: .46, color: '#3f3a32' }));
  for (const [x, a, b] of [[-12.2, 'SMITHSONIAN', 'AMERICAN ART MUSEUM'], [12.2, 'NATIONAL', 'PORTRAIT GALLERY']]) { k.at(x, 2.7, 47.02, () => k.text(a, { size: .27, color: '#2f2b25' })); k.at(x, 2.0, 47.02, () => k.text(b, { size: .27, color: '#2f2b25' })); }
  // exhibition banners between the columns
  const sp = (31.1 - 2.2) / 7;
  for (const [s, c, a, b] of [[-1, '#1f5d86', 'AMERICAN', 'ART'], [1, '#8a2f2a', 'PORTRAIT', 'GALLERY']]) { const x = s * 2 * sp; k.mat('paint', c).solid(false); k.box(2.3, 7.6, .06, x, 8.6, 45.55); k.at(x, 15.2, 45.62, () => k.text(a, { size: .3, color: '#f4efe4', font: 'sans' })); k.at(x, 14.6, 45.62, () => k.text(b, { size: .3, color: '#f4efe4', font: 'sans' })); k.mat('paint', '#d9c8a8'); k.box(1.6, 4.6, .04, x, 9.2, 45.58); }
  // north steps up to the G Street doors
  k.mat('granite', GRAN).solid(true); k.at(0, -.3, -46.9, Math.PI, () => k.steps(13, 8, .15, .34, { cheeks: .8 }));
  // flagpoles, lamps and the iron garden fence
  for (const x of [-20, 20]) k.at(x, -1.4, 45, () => k.flag(19));
  k.mat('iron').solid(true);
  for (const [a, b] of [[-62, -17], [17, 62]]) k.at(0, -1.45, 0, () => { k.mat('granite', GRAN).box(b - a, .5, .5, (a + b) / 2, 0, 47.6); k.mat('iron'); k.at(0, .5, 0, () => k.fence([[a, 47.6], [b, 47.6]], { h: 1.3 })); });
  for (const x of [-15, -6, 6, 15]) { k.mat('iron'); k.box(.16, 3.2, .16, x, -1.4, 48.4); k.mat('emissive'); k.box(.42, .55, .42, x, 1.8, 48.4); k.mat('iron'); k.box(.56, .1, .56, x, 2.35, 48.4); k.light(x, 0, 49, { r: 11 }); }
}
