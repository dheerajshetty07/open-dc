// John A. Wilson Building (the District Building, 1908): DC's city hall. White marble Beaux-Arts block with a green hipped roof. Survey frame of refs/wilson (footprint b1542).
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'John A. Wilson Building', x: 333.1, z: -622.8, front: 0, replaces: ['b1542'], glow: 0.6, lod: [220, 800],
  info: 'The District Building of 1908, home of the Mayor and the Council of the District of Columbia.' };
const STONE = '#e2ddd0', BASE = '#d3cdbf', TRIM = '#e9e5da', ROOF = '#6f9c92';
// The survey frame here is already the front (north) frame: +z towards Pennsylvania Avenue.
const X0 = -42.9, X1 = 31.4, ZF = 17.8, ZB = -41.2, CX = (X0 + X1) / 2, W0 = X1 - X0;
/** wall with windows that simplify with distance */
function W(k, w, h, o = [], opt = {}, court = false) {
  if (k.lod === 2) { k.wall(w, h, [], opt); k.keep(() => { k.mat('paint', '#565a5c'); const rows = new Map(); for (const q of o) rows.set(q.y, q); for (const q of rows.values()) if (w > 6) k.quad([-w * .45, q.y, .04], [w * .45, q.y, .04], [w * .45, q.y + q.h * .5, .04], [-w * .45, q.y + q.h * .5, .04]); }); return; }
  for (const q of o) if (!q.fill || q.fill === 'glass') { if (court || k.lod === 1) { q.fill = 'dark'; q.tint = '#27313a'; q.reveal = .25; } else q.mull = q.mull || [2, 2]; }
  k.wall(w, h, o, opt);
}
const col = (k, o) => k.lod === 2 ? k.box(o.r * 1.6, o.h, o.r * 1.6, 0, 0, 0, 'ud') : k.column(o);


/** a stretch of facade: rusticated two-storey base, three tall storeys, frieze storey, balustrade */
function facade(k, L, n, { eng = false, doors = false } = {}) {
  const s = L / n, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * s), w = Math.min(2.3, s * .48);
  const base = xs.flatMap((x, i) => doors ? [{ x, y: .7, w: 3.2, h: 6.4, arch: true, fill: 'door', reveal: 1 }, { x, y: 8, w: 1.8, h: 1.6 }] : [{ x, y: 1.4, w, h: 4.4, arch: true }, { x, y: 7.2, w, h: 2.2 }]);
  const up = xs.flatMap(x => [{ x, y: 1.3, w, h: 4.6, mull: [2, 3] }, { x, y: 7.3, w, h: 3.6 }, { x, y: 12.2, w, h: 2.8 }]);
  k.mat('rusticated', BASE); W(k, L, 10.4, base, { ends: true });
  if (k.lod < 2) { k.trims(base.filter(o => o.arch), { mat: 'marble', tint: TRIM, w: .3, key: true, sill: false }); }
  k.mat('marble', STONE).at(0, 10.4, 0, () => { W(k, L, 16.2, up, { ends: true }); if (!k.lod) { k.trims(up.filter((_, i) => i % 3 === 0), { mat: 'marble', tint: TRIM, ped: i => i % 2 ? 'seg' : 'tri', w: .2 }); k.trims(up.filter((_, i) => i % 3), { mat: 'marble', tint: TRIM, w: .18 }); } });
  k.mat('marble', STONE).at(0, 26.6, 0, () => W(k, L, 5.4, xs.map(x => ({ x, y: 2.3, w: w * .8, h: 1.9, mull: [2, 1] })), { ends: true }));
  if (k.lod === 2) return;
  k.mat('marble', TRIM).solid(false); k.box(L, .6, .5, 0, 10.1, .15, 'b'); k.box(L + .1, 1, .35, 0, -.1, .1, 'b'); k.mat('granite').box(L, 1.4, .35, 0, -1.5, .1, 'b'); k.mat('marble', TRIM);
  if (!eng) for (let i = 0; i <= n; i++) { const x = Math.max(-L / 2 + .45, Math.min(L / 2 - .45, -L / 2 + i * s)); k.box(.8, 15, .22, x, 10.7, .11, 'b'); k.box(1.05, 1, .35, x, 24.9, .16, 'b'); }
  k.solid(true);
}
const cols = (k, xs, z) => { for (const x of xs) k.at(x, 10.7, z, () => { k.mat('marble', TRIM); col(k, { h: 15.3, r: .72, order: 'corinthian', flutes: false }); }); };
function statue(k, x, y, z, pose, ry = 0) { if (k.lod > 1) return; k.at(x, y, z, ry, () => { k.mat('marble', '#d9d4c6').box(1.5, .7, 1.3); k.solid(false).at(0, .7, 0, () => k.figure(3.1, pose)); k.solid(true); }); }
function entab(k, path, closed = true) { k.mat('marble', TRIM).sweep([[.05, 26], [.3, 26.1], [.3, 27], [.55, 27.1], [.4, 27.3], [.4, 28.2], [1.2, 28.5], [1.3, 29], [.05, 29.3]], path, { closed }); k.sweep([[0, 31.6], [.7, 31.9], [.75, 32.4], [-.6, 32.5]], path, { closed });
  if (!k.lod) { k.solid(false); const n = path.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const p = path[i], q = path[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 2) continue; const P = Kit.ccw(path); const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), c = Math.floor(l / .8); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz / l, dx / l), () => { for (let j = 0; j < c; j++) k.box(.4, .35, .5, (j - (c - 1) / 2) * .8, 28.15, .6, 'b'); }); } k.solid(true); } }

export function build(k) {
  const sideW = 14.5, midW = 26, hyW = (W0 - midW - 2 * sideW) / 2;
  const mx = CX, ex = [X0 + sideW / 2, X1 - sideW / 2];
  // Pennsylvania Avenue front: centre pavilion, two recessed ranges, two end pavilions
  k.at(mx, 0, ZF + .9, () => { facade(k, midW, 5, { eng: true, doors: true }); });
  cols(k, [-12.2, -7.8, -2.6, 2.6, 7.8, 12.2].map(x => mx + x), ZF + 1.7);
  for (const x of ex) { k.at(x, 0, ZF + .5, () => facade(k, sideW, 3, { eng: true })); cols(k, [x - 6.5, x - 5, x + 5, x + 6.5].filter((_, i) => true).map(v => v), ZF + 1.3); }
  for (const s of [-1, 1]) k.at(mx + s * (midW + hyW) / 2, 0, ZF - .6, () => facade(k, hyW, 2));
  // the other three sides
  for (const [x, a] of [[X1, Math.PI / 2], [X0, -Math.PI / 2]]) k.at(x, 0, (ZF + ZB) / 2, a, () => facade(k, ZF - ZB, 11));
  k.at(CX, 0, ZB, Math.PI, () => facade(k, W0, 13));
  const ring = [[X0, ZB], [X0, ZF + .5], [ex[0] + sideW / 2, ZF + .5], [ex[0] + sideW / 2, ZF - .6], [mx - midW / 2, ZF - .6], [mx - midW / 2, ZF + .9], [mx + midW / 2, ZF + .9], [mx + midW / 2, ZF - .6], [ex[1] - sideW / 2, ZF - .6], [ex[1] - sideW / 2, ZF + .5], [X1, ZF + .5], [X1, ZB]];
  entab(k, ring);
  // column entablature blocks, attic over the centre with the inscription
  k.mat('marble', STONE); k.box(midW + .8, 2.6, 1.7, mx, 26, ZF + 1.5); for (const x of ex) k.box(sideW + .2, 2.6, 1.3, x, 26, ZF + 1.1);
  k.mat('marble', TRIM).box(midW + 1.8, .5, 2.3, mx, 28.6, ZF + 1.6); for (const x of ex) k.box(sideW + 1, .5, 1.9, x, 28.6, ZF + 1.2);
  k.mat('marble', STONE).box(14, 3.6, 1.2, mx, 32.5, ZF + .4); k.mat('marble', TRIM).box(14.8, .5, 1.7, mx, 36.1, ZF + .4);
  k.at(mx, 36.6, ZF + .4, () => k.pediment(9, 2, 1.3));
  k.at(mx, 34.3, ZF + 1.05, () => k.text('DISTRICT BUILDING', { size: .85, color: '#6a6250' }));
  if (k.lod < 2) { k.mat('marble', TRIM); k.ellipsoid(.75, 1, .14, { x: mx, y: 30.4, z: ZF + 1.2, seg: 14 }); k.box(2.6, .25, .4, mx, 29.2, ZF + 1.2); }
  // allegorical figures above the columns
  [-12.2, -7.8, 7.8, 12.2].forEach((x, i) => statue(k, mx + x, 29.1, ZF + 1.7, i % 2 ? 'robe' : 'stand'));
  for (const x of ex) for (const s of [-1, 1]) statue(k, x + s * 5.7, 29.1, ZF + 1.2, 'robe');
  for (const s of [-1, 1]) statue(k, mx + s * 8.4, 32.5, ZF + .2, 'seated', -s * .5);
  // parapet balustrade
  if (!k.lod) { k.mat('marble', TRIM); for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 3) continue; k.at(0, 32.45, 0, () => k.balustrade([a, b], { h: .95, gap: .55, pier: 4.6 })); } }
  // green hipped roof round a flat centre, with the fan skylight
  k.mat('roof').prism(ring, 31.8, 32.4, { walls: false });
  k.mat('copper', ROOF).sweep([[-1, 32.5], [-6, 37.2], [-11.5, 33.2]], Kit.rect(W0, ZF - ZB, CX, (ZF + ZB) / 2));
  k.mat('roof').box(W0 - 22, 2.2, ZF - ZB - 22, CX, 32.4, (ZF + ZB) / 2, 'd');
  k.at(CX + .5, 34.6, -6, () => { k.mat('glass', '#557b78').lathe([[13, 0], [8, 2.2], [0, 3]], { seg: 24, a0: Math.PI * .65, a1: Math.PI * 1.35, smooth: false }); for (const a of [Math.PI * .65, Math.PI * 1.35]) { const p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], q = [p(0, 0), p(13, 0), p(8, 2.2), p(0, 3)]; k.poly(q); k.poly(q.slice().reverse()); } k.mat('copper', ROOF); if (k.lod < 2) for (let i = 0; i <= 8; i++) { const a = Math.PI * (.65 + .7 * i / 8), p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; k.tube([p(13, .1), p(8, 2.3), p(.3, 3.05)], .14, 5); } });
  if (k.lod < 2) for (const [x, z] of [[-20, -18], [8, -18], [-18, -1], [6, -2], [-6, -27]]) k.mat('precast', '#d9d8d2').box(4, 1.6, 3, x, 34.6, z);
  // entrance: steps, lamps, flags
  k.mat('granite').at(mx, 0, ZF + .9, () => k.steps(17, 5, .14, .36));
  for (const s of [-1, 1]) for (const d of [2.7, 8.2]) k.at(mx + s * d, 0, ZF + 3.3, () => { k.mat('iron').cylinder(.16, 3.4, { r2: .09, seg: 8 }); k.mat('emissive').ellipsoid(.32, .45, .32, { y: 3.8, seg: 10 }); k.mat('iron').ellipsoid(.2, .14, .2, { y: 4.3, seg: 8 }); k.light(0, 0, 1, { r: 9 }); });
  if (k.lod < 2) for (const x of [-5.2, 0, 5.2]) k.at(mx + x, 13.2, ZF + 2.4, () => { // District flag banners: three red stars over two red bars
    k.solid(false); k.mat('iron').box(2.9, .1, .1, 0, 3.55, 0); k.mat('paint', '#f2efe8').box(2.6, 3.4, .06, 0, .1, 0);
    k.mat('paint', '#c4202f'); for (const y of [.75, 1.65]) k.box(2.62, .48, .03, 0, y, .05);
    for (const dx of [-.8, 0, .8]) { const p = i => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .14 : .36; return [dx + Math.cos(a) * r, 2.85 + Math.sin(a) * r, .065]; }; for (let i = 0; i < 10; i++) k.tri([dx, 2.85, .065], p(i), p(i + 1)); }
    k.solid(true); });
  for (const s of [-1, 1]) k.at(mx + s * 16, 0, ZF + 5.5, () => k.flag(13, { w: 2.6 }));
}
