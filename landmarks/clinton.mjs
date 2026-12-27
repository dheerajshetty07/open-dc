// William Jefferson Clinton Federal Building (the former New Post Office): the 12th Street crescent and the Wilson Plaza hemicycle. Survey frame of refs/mellon, north part of footprint b2038.
import { Kit } from '../src/kit/kit.mjs';
const OX = 95, OZ = -160;
export const meta = { name: 'Clinton Federal Building', x: 454.4 + OX, z: -334.2 + OZ, front: 180, replaces: [], glow: 0.5, lod: [300, 1000],
  info: 'The 1934 New Post Office, now the William Jefferson Clinton Federal Building: a curved colonnade faces 12th Street and a matching hemicycle faces Woodrow Wilson Plaza.' };
const STONE = '#cfc6b2', BASE = '#c6bca7', TRIM = '#d8d0bd', TILE = '#a8553a';
/** wall with windows that simplify with distance */
function W(k, w, h, o = [], opt = {}, court = false) {
  if (k.lod === 2) { k.wall(w, h, [], opt); k.keep(() => { k.mat('paint', '#565a5c'); const rows = new Map(); for (const q of o) rows.set(q.y, q); for (const q of rows.values()) if (w > 6) k.quad([-w * .45, q.y, .04], [w * .45, q.y, .04], [w * .45, q.y + q.h * .5, .04], [-w * .45, q.y + q.h * .5, .04]); }); return; }
  for (const q of o) if (!q.fill || q.fill === 'glass') { if (court || k.lod === 1) { q.fill = 'dark'; q.tint = '#27313a'; q.reveal = .25; } else q.mull = q.mull || [2, 2]; }
  k.wall(w, h, o, opt);
}
const col = (k, o) => k.lod === 2 ? k.box(o.r * 1.6, o.h, o.r * 1.6, 0, 0, 0, 'ud') : k.column(o);

/** one bay-rhythm wall in a frame whose +z faces out */
function facade(k, L, { rich = false, pil = false, court = false } = {}) {
  const n = Math.max(1, Math.round(L / 4.7)), s = L / n;
  if (L < 1.6) { k.mat('limestone', BASE).wall(L, 11, []); k.mat('limestone', STONE).at(0, 11, 0, () => k.wall(L, 16.2, [])); return; }
  const w = Math.min(2.1, s * .5), xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * s);
  const base = [], up = [];
  for (const x of xs) {
    base.push({ x, y: 1.5, w, h: 3.9, arch: rich, mull: [2, 3] }, { x, y: 7.0, w, h: 2.6, mull: [2, 2] });
    up.push({ x, y: 1.4, w, h: 3.6 }, { x, y: 6.4, w, h: 3.4 }, { x, y: 11.4, w: w * .92, h: 2.6, mull: [2, 2] });
  }
  k.mat('rusticated', BASE); W(k, L, 11, base, {}, court);
  k.mat('limestone', STONE).at(0, 11, 0, () => { W(k, L, 16.2, up, {}, court); if (court || k.lod) return; k.trims(up.filter((_, i) => i % 3 === 0), { mat: 'limestone', tint: TRIM, ped: rich ? (i => i % 2 ? 'seg' : 'tri') : 'flat' }); k.trims(up.filter((_, i) => i % 3), { mat: 'limestone', tint: TRIM, w: .16 }); });
  if (court || k.lod === 2) return;
  k.mat('limestone', TRIM).solid(false);
  k.box(L, .55, .45, 0, 10.75, .12, 'b');
  k.box(L, 1.0, .35, 0, -.0, .05, 'bd'); k.box(L, 1.5, .35, 0, -1.5, .05, 'b');
  if (pil && k.lod < 2) for (let i = 0; i <= n; i++) { const x = Math.max(-L / 2 + .5, Math.min(L / 2 - .5, -L / 2 + i * s)); k.box(.95, 15.2, .28, x, 11.3, .14, 'b'); k.box(1.25, .55, .42, x, 26.5, .2, 'b'); k.box(1.2, .4, .4, x, 11.3, .2, 'b'); }
  k.solid(true);
}
function edges(pts, fn) { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .3) continue; fn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), L, a, b); } }
function cornice(k, path, closed = true) {
  k.mat('limestone', TRIM).sweep([[.05, 27.1], [.3, 27.2], [.3, 28], [.5, 28.1], [.35, 28.2], [.35, 29.2], [.65, 29.35], [.7, 29.6], [1.25, 29.75], [1.3, 30.15], [.1, 30.5]], path, { closed });
}
const arc = (cx, cz, R, t0, t1, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (t0 + (t1 - t0) * i / n) * Math.PI / 180; return [cx + R * Math.cos(t), cz + R * Math.sin(t)]; });
const EAST = arc(153, -147, 47, 100, 260, 14).map(p => [p[0], p[1]]), WEST = arc(44, -148, 35, -90, 90, 12);
const OUT = [[140, -57.8], [135.5, -61], [135.5, -69], [151, -70], [151, -93], [143, -97], ...EAST.slice(1, -1), [143, -197], [151, -200], [151, -225.4], [137.2, -225.5], [137, -257], [117, -265], [51, -287.3], [45, -276], [45, -207], [39.1, -204.7], [39.1, -186], ...WEST, [39.2, -109], [39.2, -89.9], [44.7, -87.6], [44.9, -57.8]];
const COURTS = [[[82.2, -251.4], [68.3, -241.5], [65.6, -251], [65.5, -203.3], [80.3, -195.1], [92.6, -183.8], [97.4, -184.1], [105.6, -196.8], [118.4, -209.3], [118.8, -241.9], [75, -256.6]], [[91.1, -112.5], [77.3, -99.7], [65.2, -92.8], [65.5, -61], [118.3, -61], [118.4, -85.6], [105.1, -98.3], [95.4, -112.5]]];
const ROOF = [[140, -59], [150, -71], [150, -96], ...arc(153, -147, 48, 100, 260, 8), [150, -201], [150, -224], [137, -226], [136, -256], [52, -285], [46, -275], [46, -186], ...arc(44, -148, 36, -90, 90, 8), [44, -90], [46, -59]];

export function build(k) {
  k.move(-OX, 0, -OZ);
  const ring = Kit.ccw(OUT), inner = (z0, z1) => z0 > -58.5 && z1 > -58.5;
  edges(ring, (x, z, a, L, p, q) => { if (inner(p[1], q[1])) return; const curved = [EAST, WEST].some(c => c.some(v => Math.hypot(v[0] - p[0], v[1] - p[1]) < .6) && c.some(v => Math.hypot(v[0] - q[0], v[1] - q[1]) < .6)); k.at(x, 0, z, a, () => facade(k, L, { rich: true, pil: !curved && L > 9 })); });
  for (const c of COURTS) edges(Kit.ccw(c).slice().reverse(), (x, z, a, L) => k.at(x, 0, z, a, () => facade(k, L, { court: true })));
  // giant Doric order around both curves
  for (const [pts, sgn] of [[EAST, 1], [WEST, 1]]) {
    const c = pts === EAST ? [153, -147] : [44, -148], R = pts === EAST ? 47 : 35, toward = -1;
    const t0 = pts === EAST ? 104 : -86, t1 = pts === EAST ? 256 : 86, n = pts === EAST ? 25 : 20;
    for (const p of arc(c[0], c[1], R - 1.05, t0, t1, n)) k.at(p[0], 11.4, p[1], () => { k.mat('limestone', TRIM); col(k, { h: 15.8, r: .72, order: 'doric', flutes: false }); });
    if (k.lod < 2) { const ring2 = arc(c[0], c[1], R - 1.1, t0, t1, n); k.mat('limestone', TRIM).sweep([[-.95, 11], [.95, 11], [.95, 11.45], [-.95, 11.45]], ring2, { closed: false }); k.sweep([[-.9, 27.15], [.9, 27.15], [.9, 30.2], [-.9, 30.2]], ring2, { closed: false }); }
  }
  cornice(k, ring);
  edges(ring, (x, z, a, L, p, q) => { if (inner(p[1], q[1])) return; k.at(x, 30.4, z, a, () => { const n = Math.max(1, Math.round(L / 4.7)); k.mat('limestone', STONE); W(k, L, 2.6, L < 2 ? [] : Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * L / n, y: .55, w: Math.min(1.5, L / n * .4), h: 1.35, reveal: .25 }))); k.mat('limestone', TRIM).box(L, .3, .55, 0, 2.6, -.05); }); });
  for (const c of COURTS) edges(Kit.ccw(c).slice().reverse(), (x, z, a, L) => k.at(x, 30.4, z, a, () => k.mat('limestone', STONE).wall(L, 2.6, [])));
  k.mat('roof').prism(OUT, 30.4, 32.4, { walls: false, holes: COURTS });
  k.mat('tile', TILE).sweep([[-.3, 32.5], [-6.2, 36.6], [-12, 32.45]], ROOF);
}
