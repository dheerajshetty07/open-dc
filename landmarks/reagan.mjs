// Ronald Reagan Building and International Trade Center: limestone perimeter, corner rotunda, conical atrium skylight, Woodrow Wilson Plaza front. Survey frame of refs/reagan (footprint b1541).
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Ronald Reagan Building and International Trade Center', x: 411.1, z: -489.6, front: 45, replaces: ['b1541'], glow: 0.5, lod: [320, 1000],
  info: 'Completed in 1998, the last and largest building of Federal Triangle, with a colonnaded corner rotunda and a skylit conical atrium.' };
const STONE = '#d3c9b2', BASE = '#c8bca2', TRIM = '#ddd4c0', TILE = '#a8553a', RC = [62, 121], R = 16.5;
const OUT = [[113.4, 100.6], [96, 118], [78.5, 118], [62, 121], [45.5, 118], [39.6, 122], [20.4, 89], [15.3, 92.8], [4.6, 71], [-3, 75.5], [-12, 75], [-22, 69], [-23.3, 62], [-10.6, 45], [-20.4, 21], [-33.4, 11.4], [-23.6, 0], [-31, -15], [-38, -1.3], [-46.7, -3], [-57.2, 0], [-66, 4.5], [-74.9, 10.6], [-94, -17.3], [-22.5, -91], [8.2, -118.8], [19, -106], [26, -110.5], [47, -71.7], [61, -58], [85, -43], [99.5, -37], [93.6, -31], [107.6, -19], [88, .6], [94.2, 7.5], [74.6, 27.6], [65, 36.8], [56, 42.6]];
/** wall with windows that simplify with distance */
function W(k, w, h, o = [], opt = {}, court = false) {
  if (k.lod === 2) { k.wall(w, h, [], opt); k.keep(() => { k.mat('paint', '#565a5c'); const rows = new Map(); for (const q of o) rows.set(q.y, q); for (const q of rows.values()) if (w > 6) k.quad([-w * .45, q.y, .04], [w * .45, q.y, .04], [w * .45, q.y + q.h * .5, .04], [-w * .45, q.y + q.h * .5, .04]); }); return; }
  for (const q of o) if (!q.fill || q.fill === 'glass') { if (court || k.lod === 1) { q.fill = 'dark'; q.tint = '#27313a'; q.reveal = .25; } else q.mull = q.mull || [2, 2]; }
  k.wall(w, h, o, opt);
}
const col = (k, o) => k.lod === 2 ? k.box(o.r * 1.6, o.h, o.r * 1.6, 0, 0, 0, 'ud') : k.column(o);

function edges(pts, fn) { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .3) continue; fn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), L, a, b); } }

function facade(k, L) {
  const n = Math.max(1, Math.round(L / 5.2)), s = L / n;
  if (L < 3) { k.mat('rusticated', BASE).wall(L, 11, []); k.mat('limestone', STONE).at(0, 11, 0, () => k.wall(L, 22, [])); return; }
  const w = Math.min(2.6, s * .52), xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * s), base = [], up = [];
  for (const x of xs) { base.push({ x, y: .9, w: Math.min(3, s * .6), h: 6, arch: true, mull: [2, 3] }, { x, y: 7.8, w, h: 2 }); up.push({ x, y: 1.5, w, h: 5.4, mull: [2, 3] }, { x, y: 8.4, w, h: 3 }, { x, y: 12.6, w, h: 2.4 }, { x, y: 19.4, w: w * .62, h: 1.8 }); }
  k.mat('rusticated', BASE); W(k, L, 11, base);
  k.mat('limestone', STONE).at(0, 11, 0, () => { W(k, L, 22, up); if (!k.lod) k.trims(up.filter((_, i) => i % 4 === 0), { mat: 'limestone', tint: TRIM, ped: 'flat', w: .18 }); });
  if (k.lod === 2) return;
  k.mat('limestone', TRIM).solid(false); k.box(L, .6, .45, 0, 10.7, .1, 'b'); k.box(L, 2.3, .35, 0, -1.5, .05, 'b');
  for (let i = 0; i <= n; i++) { const x = Math.max(-L / 2 + .55, Math.min(L / 2 - .55, -L / 2 + i * s)); k.box(1.05, 15.3, .3, x, 11.3, .15, 'b'); k.box(1.4, .6, .45, x, 26.5, .2, 'b'); }
  k.solid(true);
}
const band = (k, path, closed = true) => { k.mat('limestone', TRIM).sweep([[.05, 27.1], [.45, 27.2], [.45, 28], [.6, 28.1], [.4, 28.3], [.4, 29.1], [1.1, 29.4], [1.15, 29.7], [.05, 30]], path, { closed }); k.sweep([[0, 32.6], [.6, 32.9], [.65, 33.4], [-.5, 33.5]], path, { closed }); };
/** giant paired portico standing in front of a wall (frame: +z out) */
function portico(k, n, sp) {
  const w = (n - 1) * sp + 3.6, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * sp + (n === 4 ? (i < 2 ? -1.6 : 1.6) : 0)), W2 = w + (n === 4 ? 3.2 : 0);
  k.mat('rusticated', BASE); for (const s of [-1, 1]) k.box(W2 / 2 - 4, 11.2, 2.6, s * (W2 / 4 + 2), -.3, 1.3, 'b');
  k.box(8, 1.6, 2.6, 0, 9.3, 1.3, 'b');
  k.mat('limestone', TRIM); for (const x of xs) k.at(x, 10.9, 1.6, () => col(k, { h: 16.4, r: .95, order: 'tuscan', flutes: false }));
  k.box(W2 + .6, .45, 2.9, 0, 10.7, 1.35, 'b');
  k.mat('limestone', STONE).box(W2, 2.7, 2.8, 0, 27.3, 1.3, 'b'); k.mat('limestone', TRIM).box(W2 + 1.4, .7, 3.6, 0, 30, 1.6, 'b');
  k.mat('limestone', STONE).box(W2 - 1.5, 2.6, 2, 0, 30.7, .9, 'b');
  if (k.lod < 2) for (const s of [-1, 1]) { k.mat('iron').box(.25, 2.4, .3, s * 5.6, 4.2, 2.75); k.mat('emissive').box(.55, 1.9, .5, s * 5.6, 4.4, 2.95); k.light(s * 5.6, 0, 4, { r: 9 }); }
}
function onEdge(k, a, b, t, fn) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const ring = Kit.ccw(OUT); const i = ring.findIndex(p => p[0] === a[0] && p[1] === a[1]), rev = ring[(i + 1) % ring.length][0] !== b[0] ? -1 : 1; k.at(a[0] + dx * t, 0, a[1] + dz * t, Math.atan2(-dz * rev / L, dx * rev / L), fn); }

function rotunda(k) {
  const P = a => [RC[0] + Math.sin(a) * R, RC[1] + Math.cos(a) * R], deg = Math.PI / 180, step = 30 * deg, chord = 2 * R * Math.sin(step / 2);
  for (let j = -4; j <= 4; j++) {
    const a = j * step, ap = R * Math.cos(step / 2), mid = Math.abs(j) < 2.5;
    k.at(RC[0] + Math.sin(a) * ap, 0, RC[1] + Math.cos(a) * ap, a, () => {
      const base = mid ? [{ x: 0, y: .2, w: 5.4, h: 8.6, arch: true, mull: [4, 4], reveal: .9 }] : [{ x: 0, y: 1.5, w: 2.4, h: 4.5 }, { x: 0, y: 7.6, w: 2.4, h: 2 }];
      k.mat('rusticated', BASE); W(k, chord, 11.3, base); if (mid) k.trims(base, { mat: 'limestone', tint: TRIM, w: .45, key: true, sill: false });
    });
    const ai = (R - 1.7) * Math.cos(step / 2);
    k.at(RC[0] + Math.sin(a) * ai, 11.3, RC[1] + Math.cos(a) * ai, a, () => { const up = [{ x: 0, y: 1.2, w: 3, h: 7.4, mull: [3, 4] }, { x: 0, y: 9.8, w: 3, h: 2.8 }, { x: 0, y: 13.6, w: 3, h: 2.4 }]; k.mat('limestone', STONE); W(k, chord * (R - 1.7) / R + .02, 18.2, up); if (!k.lod) k.trims(up, { mat: 'limestone', tint: TRIM, w: .2 }); });
  }
  k.mat('limestone', TRIM).at(RC[0], 0, RC[1], () => { k.lathe([[R - 2, 11], [R + .35, 11.05], [R + .35, 11.6], [R - 2, 11.62]], { seg: 48 }); });
  for (const d of [-112, -105, -82, -60, -37, -15, 15, 37, 60, 82, 105, 112]) k.at(RC[0] + Math.sin(d * deg) * (R - .85), 11.6, RC[1] + Math.cos(d * deg) * (R - .85), d * deg, () => { k.mat('limestone', TRIM); col(k, { h: 15.6, r: .72, order: 'tuscan', flutes: false }); });
  k.at(RC[0], 0, RC[1], () => {
    k.mat('limestone', STONE).lathe([[R - 2, 27.1], [R, 27.2], [R, 28.1], [R + .2, 28.3], [R, 28.5], [R, 30.4], [R + .9, 30.8], [R + .95, 31.3], [R - .3, 31.6], [R - .3, 35.6], [R + .25, 35.8], [R + .25, 36.3], [R - 4, 36.5], [R - 4, 39.6], [R - 3.5, 39.8], [R - 3.5, 40.2], [R - 4.6, 40.3]], { seg: 56 });
    k.mat('roof').lathe([[R - 4.6, 40.3], [8, 41.1], [4, 41.6], [0, 41.8]], { seg: 40 });
    if (k.lod < 2) k.mat('paint', '#20272d').ring(36, R - 3.98, () => k.box(1.1, 1.5, .08, 0, 37.3, 0, 'b'));
    // the name runs round the frieze, a word or half-word per flat panel
    if (k.lod < 2) for (const [c, deg] of [['RONALD', -67], ['REAGAN', -44], ['BUILDING', -18], ['AND', 1], ['INTER', 16], ['NATIONAL', 35], ['TRADE', 60], ['CENTER', 82]]) { const a = deg * Math.PI / 180; k.at(Math.sin(a) * (R + .28), 29.4, Math.cos(a) * (R + .28), a, () => k.text(c, { size: .95, color: '#4a4235' })); }
  });
}
function atrium(k) {
  k.at(24, 0, -35, () => {
    k.mat('limestone', STONE).lathe([[24.5, 33.4], [24.5, 36], [25, 36.2], [25, 36.6], [23.4, 36.7]], { seg: 48 });
    k.mat('glass', '#44606c').lathe([[23.4, 36.6], [17, 38.6], [9, 40.4], [0, 41.6]], { seg: 48, smooth: false });
    if (k.lod < 2) { k.mat('seam'); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; k.tube([p(23.4, 36.7), p(17, 38.7), p(9, 40.5), p(.5, 41.65)], .14, 5); } for (const [r, y] of [[17, 38.65], [9, 40.45]]) k.tube(Array.from({ length: 33 }, (_, i) => [Math.sin(i / 32 * Math.PI * 2) * r, y, Math.cos(i / 32 * Math.PI * 2) * r]), .12, 5); }
  });
}
export function build(k) {
  const ring = Kit.ccw(OUT);
  edges(ring, (x, z, a, L, p, q) => { if (Math.hypot(p[0] - RC[0], p[1] - RC[1]) < R + 1 && Math.hypot(q[0] - RC[0], q[1] - RC[1]) < R + 1) return; k.at(x, 0, z, a, () => facade(k, L)); });
  band(k, ring);
  k.mat('roof').prism(OUT, 32.8, 33.4, { walls: false });
  // tile roofs on the street and plaza ranges
  for (const [path, rev] of [[[[-90, -15], [-22, -84], [7, -111]], 1], [[[-31, 14], [-11, 43], [13, 82], [40, 122]], 0], [[[111, 100], [58, 45]], 0], [[[-56, 2], [-74, 8], [-89, -14]], 1]]) k.mat('tile', TILE).sweep([[.3, 33.4], [-3.4, 36.2], [-7.1, 33.4]], rev ? path.slice().reverse() : path, { closed: false });
  // penthouse storeys and rooftop solar arrays
  for (const [x, z, w, d] of [[-25, -55, 42, 30], [56, 0, 40, 34], [42, 62, 26, 46]]) k.at(x, 33.4, z, Math.PI / 4, () => { k.mat('limestone', BASE).box(w, 2.6, d, 0, 0, 0, 'd'); k.mat('roof').box(w - .6, .2, d - .6, 0, 2.6); if (k.lod < 2) { k.mat('glass', '#27354d'); for (let i = -w / 2 + 3; i < w / 2 - 2; i += 4.4) for (let j = -d / 2 + 3; j < d / 2 - 2; j += 3.2) k.box(3.8, .12, 2.3, i, 3, j); } });
  atrium(k); rotunda(k);
  // Woodrow Wilson Plaza front: paired columns over a tall arch; 14th Street colonnade; curved north entry
  onEdge(k, [-20.4, 21], [-10.6, 45], .5, () => { portico(k, 4, 3); k.mat('paint', '#1b2228').box(6, 9, .2, 0, 0, .15, 'b'); k.mat('limestone', TRIM); for (const x of [-3.3, 0, 3.3]) k.box(.2, 9, .3, x * .9, 0, .25, 'b'); });
  onEdge(k, [113.4, 100.6], [56, 42.6], .5, () => { portico(k, 8, 4.6); const d = [-9.2, -4.6, 0, 4.6, 9.2].map(x => ({ x, y: .2, w: 3, h: 7.6, arch: true, fill: 'dark' })); k.at(0, 0, .3, () => k.mat('rusticated', BASE).wall(27, 9.3, d, { ends: true })); });
  onEdge(k, [-22.5, -91], [-94, -17.3], .5, () => portico(k, 6, 4.8));
  // plaza: glazed round entrance pavilion, lamps and flags
  k.at(-14, 0, 63, () => { k.mat('glass', '#3d565e').cylinder(6.5, 5.2, { cap: false, seg: 32 }); k.mat('seam').lathe([[7.8, 5.2], [7.8, 5.7], [4, 6.6], [0, 7]], { seg: 32 }); k.mat('limestone', TRIM); if (k.lod < 2) k.ring(12, 6.6, () => k.box(.35, 5.2, .35)); });
  for (const [x, z] of [[-44, 12], [-34, 30], [-28, 46]]) k.at(x, 0, z, () => { k.mat('iron').cylinder(.11, 4.6, { seg: 8 }); k.mat('emissive').ellipsoid(.35, .45, .35, { y: 4.9, seg: 8 }); k.light(0, 0, 0, { r: 12 }); });
  for (const x of [42, 82]) k.at(x, 0, 143, () => k.flag(11, { w: 2.6 }));
}
