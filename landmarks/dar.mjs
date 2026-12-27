// DAR: Memorial Continental Hall (Edward Pearce Casey, 1910), the administration link and Constitution Hall (John Russell Pope, 1929). Survey frame of refs/dar (b30293, b13295, b23632).
import { Kit } from '../src/kit/kit.mjs';
// ---- local helpers
/** wall with openings that simplify with distance */
function wall(k, w, h, o = [], opt = {}) {
  if (k.lod === 2) { k.wall(w, h, [], opt); k.keep(() => { k.mat('paint', '#5a5f62'); for (const q of o) k.quad([q.x - q.w / 2, q.y, .05], [q.x + q.w / 2, q.y, .05], [q.x + q.w / 2, q.y + q.h, .05], [q.x - q.w / 2, q.y + q.h, .05]); }); return; }
  if (k.lod === 1) for (const q of o) if (!q.fill || q.fill === 'glass') { q.fill = 'dark'; q.tint = '#2a333a'; q.reveal = .25; }
  k.wall(w, h, o, opt);
}
/** frame on the facade running a -> b (left to right as seen from outside); fn(length), +z faces out */
function face(k, a, b, fn) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(L)); }
/** n positions spaced p apart, centred on c */
const xs = (n, p, c = 0) => Array.from({ length: n }, (_, i) => c + (i - (n - 1) / 2) * p);
const flat = (k, outline, y) => k.prism(outline, y - .1, y, { walls: false });
const R = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const col = (k, o) => k.lod === 2 ? k.box(o.r * 1.6, o.h, o.r * 1.6, 0, 0, 0, 'd') : k.column(o);
/** flat pilaster on a facade plane (z=0), from y, height h */
function pil(k, x, y, h, w, cap = 'corinthian') { if (k.lod === 2) return; k.solid(false); k.box(w + .24, .45, .3, x, y, .15, 'b'); const ch = cap === 'corinthian' ? w * 1.15 : w * .5; k.box(w, h - .45 - ch, .2, x, y + .45, .1, 'b'); if (cap === 'corinthian') { k.box(w + .08, ch * .45, .26, x, y + h - ch, .13, 'b'); k.box(w + .22, ch * .3, .32, x, y + h - ch * .55, .16, 'b'); k.box(w + .4, ch * .25, .4, x, y + h - ch * .25, .2, 'b'); if (!k.lod) for (const s of [-1, 0, 1]) k.ellipsoid(w * .14, ch * .2, .12, { x: x + s * w * .33, y: y + h - ch * .5, z: .3, seg: 6 }); } else { k.box(w + .2, ch * .6, .3, x, y + h - ch, .15, 'b'); k.box(w + .36, ch * .4, .36, x, y + h - ch * .4, .18, 'b'); } k.solid(true); }
export const meta = { name: 'DAR Memorial Continental Hall and Constitution Hall', x: -456.4, z: -478.8, front: 90, replaces: ['b30293', 'b13295', 'b23632'], glow: 0.5, lod: [220, 800],
  info: 'Headquarters of the Daughters of the American Revolution, with Memorial Continental Hall on 17th Street and Constitution Hall behind it.' };
const M = '#e9e6dc', TR = '#f0ede4', BASE = '#dcd8cc', LS = '#ddd5c2', LT = '#e6dfcd', COP = '#6f9d8b';
const win = (x, y, w, h, extra = {}) => ({ x, y, w, h, reveal: .4, mull: [2, 4], ...extra });
export function build(k) {
  const L = k.lod;
  const cornice = (path, y, c = TR, closed = true) => { k.mat('marble', c).at(0, y, 0, () => k.sweep([[.02, 0], [.18, .02], [.18, .45], [.1, .5], [.1, 1.05], [.3, 1.15], [.35, 1.35], [.85, 1.45], [.9, 1.8], [.02, 1.9]], path, { closed })); if (!L) { const p = Kit.ccw(path); for (let i = 0; i < p.length - (closed ? 0 : 1); i++) face(k, p[i], p[(i + 1) % p.length], l => { k.solid(false); const n = Math.floor(l / .55); for (let j = 0; j < n; j++) k.box(.26, .22, .5, (j - (n - 1) / 2) * .55, y + 1.22, .4, 'bu'); k.solid(true); }); } };
  const rail = (a, b, y) => k.mat('marble', TR).at(0, y, 0, () => k.balustrade([a, b], { h: 1.1, pier: 4.2 }));
  // ---- Memorial Continental Hall
  const bay = (len, n, { peds = false, quoins = true } = {}) => {
    const q = xs(n, (len - 2) / n);
    k.mat('rusticated', BASE); wall(k, len, 3, q.map(x => win(x, .5, 1.5, 1.6, { mull: [3, 2] })));
    k.at(0, 3, 0, () => { const low = q.map(x => win(x, 1.3, 1.7, 3.2)), up = q.map(x => win(x, 7, 1.55, 2.3, { mull: [2, 3] })); k.mat('marble', M); wall(k, len, 11, [...low, ...up]);
      if (!L) { k.trims(low, { mat: 'marble', tint: TR, w: .16, d: .09, head: true, ped: peds ? i => i % 2 ? 'seg' : 'tri' : 'flat' }); k.trims(up, { mat: 'marble', tint: TR, w: .14, d: .07 }); }
      k.mat('marble', TR).solid(false); if (L < 2) { k.box(len, .25, .3, 0, 0, .1, 'b'); if (quoins) for (const s of [-1, 1]) for (let y = .3; y < 10.6; y += .72) k.box((y / .72 | 0) % 2 ? .9 : 1.4, .62, .12, s * (len / 2 - ((y / .72 | 0) % 2 ? .45 : .7)), y, .06, 'b'); } k.solid(true); });
  };
  const F = [[-6.3, 68.3], [37.1, 68.3]];
  face(k, [-6.3, 68.3], [7.2, 68.3], l => bay(l, 2, { peds: true }));
  face(k, [23.7, 68.3], [37.1, 68.3], l => bay(l, 2, { peds: true }));
  // wall behind the portico, with three tall doors
  face(k, [7.2, 68.3], [23.7, 68.3], l => { const d = xs(3, 4.4).map(x => ({ x, y: 2, w: 2, h: 5.2, arch: true, fill: 'door', reveal: .5 })); k.mat('marble', M); wall(k, l, 14, [...d, ...xs(3, 4.4).map(x => win(x, 9, 1.6, 2.6))]); });
  face(k, [37.1, 68.3], [37.1, 58.7], l => bay(l, 2, { quoins: false }));
  face(k, [37.1, 58.7], [40.3, 58.7], l => bay(l, 1, { quoins: false })); face(k, [40.3, 35.5], [37.1, 35.5], l => bay(l, 1, { quoins: false }));
  face(k, [40.3, 58.7], [40.3, 35.5], l => { const q = xs(5, 4.1); k.mat('rusticated', BASE); wall(k, l, 3, q.map(x => win(x, .5, 1.5, 1.6))); k.mat('marble', M).at(0, 3, 0, () => wall(k, l, 11, q.map(x => win(x, 1, 1.8, 5.4, { arch: true, mull: [3, 5] })))); for (const x of xs(6, 4.1)) k.mat('marble', TR).at(x, 3, .25, () => col(k, { h: 10.5, r: .45, order: 'ionic' })); });
  face(k, [37.1, 35.5], [37.1, 25.4], l => bay(l, 2)); face(k, [37.1, 25.4], [30.5, 25.4], l => bay(l, 1)); face(k, [30.5, 25.4], [30.5, 9.2], l => bay(l, 3));
  face(k, [0.3, 9.2], [0.3, 25.4], l => bay(l, 3)); face(k, [0.3, 25.4], [-6.3, 25.4], l => bay(l, 1));
  face(k, [-6.3, 25.4], [-6.3, 68.3], l => bay(l, 9, { quoins: true }));
  const hall = [[-6.3, 68.3], [37.1, 68.3], [37.1, 25.4], [30.5, 25.4], [30.5, 9.2], [.3, 9.2], [.3, 25.4], [-6.3, 25.4]];
  cornice(hall, 13.9); cornice(R(36, 40.3, 35.5, 58.7), 13.88);
  k.mat('roof'); flat(k, hall, 15.75); flat(k, R(37.1, 40.3, 35.5, 58.7), 15.73);
  for (let i = 0; i < hall.length; i++) { const a = hall[i], b = hall[(i + 1) % hall.length]; if (i < 2 || Math.hypot(b[0] - a[0], b[1] - a[1]) > 8) rail(a, b, 15.75); }
  // copper-framed skylight roof over the auditorium, attic, chimneys and oval dormers
  k.mat('marble', M).box(29, 1.7, 26, 15.5, 15.7, 47, 'd'); k.mat('copper', COP).at(15.5, 17.4, 47, () => k.hip(29, 26, 3.6, { over: .15, run: 8 })); k.mat('glass', '#7f979b').box(10, .3, 8, 15.5, 20.95, 47);
  for (const [x, z] of [[1, 60], [30, 60], [1, 34], [30, 34]]) { k.mat('marble', M).box(1.8, 6, 1.5, x, 15.7, z, 'd'); k.mat('marble', TR).box(2.1, .35, 1.8, x, 21.7, z); }
  if (L < 2) for (const [x, z, a] of [[8, 60.2, 0], [15.5, 60.2, 0], [23, 60.2, 0], [30.2, 47, Math.PI / 2], [.8, 47, -Math.PI / 2]]) k.at(x, 17.9, z, a, () => { k.mat('copper', COP).ellipsoid(1, .95, .5, { seg: 12 }); k.mat('glass').ellipsoid(.55, .55, .2, { z: .45, seg: 12 }); });
  // ---- east portico and carriage porch: paired Ionic columns and a pediment with an oculus
  const C = 15.45, PZ = 76.8;
  k.mat('marble', TR);
  const post = (x, z) => { k.mat('marble', M).box(1.5, 2.9, 1.5, x, -1.0, z, 'd'); k.mat('marble', TR).box(1.7, .2, 1.7, x, 1.9, z); k.at(x, 2.1, z, () => col(k, { h: 10.4, r: .56, order: 'ionic' })); };
  for (const x of [-7.4, -5.6, -2.2, 2.2, 5.6, 7.4]) post(C + x, PZ);
  for (const s of [-1, 1]) { post(C + s * 7.4, 72.6); post(C + s * 7.4, 69.5); }
  k.mat('marble', TR); const ent = (y, h, o) => k.box(16.3 + o * 2, h, PZ + .65 + o - 68.2, C, y, (68.2 + PZ + .65 + o) / 2);
  ent(12.5, .6, 0); ent(13.1, 1.1, -.04); ent(14.2, .25, .2); ent(14.45, .35, .65);
  k.at(C, 14.8, 70, () => { k.pediment(17.6, 3.4, PZ - 68.7, { rake: .45 }); if (L < 2) { k.at(0, 1.55, PZ - 69.02, () => { k.mat('marble', BASE).solid(false); k.ellipsoid(.75, .75, .1, { seg: 16 }); k.mat('glass').ellipsoid(.48, .48, .1, { z: .05, seg: 16 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.mat('marble', TR).ellipsoid(.45 - i * .07, .22 - i * .03, .1, { x: s * (1.2 + i * .75), y: -.35 - i * .12, seg: 8 }); k.solid(true); }); } });
  k.mat('copper', COP); for (const s of [-1, 1]) { const a = [C + s * 8.8, 14.86], b = [C, 18.26], z0 = 64, z1 = PZ + 1.2; if (s < 0) k.quad([a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1]); else k.quad([a[0], a[1], z0], [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0]); }
  k.tri([C + 8.8, 14.86, 64], [C - 8.8, 14.86, 64], [C, 18.26, 64]);
  if (L < 2) k.at(C, 13.65, PZ + .68, () => k.text('MEMORIAL CONTINENTAL HALL', { size: .55, color: '#6f685a' }));
  k.mat('marble', BASE).box(14, 3, 1.6, C, -1, 69.1, 'd'); k.at(C, 0, 69.9, () => k.steps(12, 12, .167, .3));
  k.light(C, 0, 75, { r: 14 });
  // ---- south: semicircular porch of thirteen columns, one for each original state
  const SC = [-6.3, 46.4], SR = 7.6;
  const half = (r, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [SC[0] - Math.sin(a) * r, SC[1] - Math.cos(a) * r]; });
  k.mat('marble', M).prism(half(SR + .8), -1.5, 3); k.mat('marble', TR).sweep([[0, 2.7], [.25, 2.8], [.25, 3.05], [0, 3.05]], half(SR + .8), { closed: false });
  for (let i = 0; i < 13; i++) { const a = Math.PI * (i + .5) / 13; k.mat('marble', TR).at(SC[0] - Math.sin(a) * SR, 3, SC[1] - Math.cos(a) * SR, () => col(k, { h: 9.6, r: .42, order: 'ionic' })); }
  k.mat('marble', TR).prism(half(SR + .55), 12.6, 13.9, { bottom: true }); k.prism(half(SR + 1.1), 13.9, 14.35, { bottom: true }); if (L < 2) k.at(0, 14.35, 0, () => k.balustrade(half(SR + .45, 8), { h: 1, pier: 3 }));
  // terraces with balustrades either side
  for (const [x0, x1] of [[37.7, 47.6], [-15.4, -6.3]]) for (const [z0, z1] of x0 > 0 ? [[27.3, 66.4]] : [[27.3, 37.8], [55, 66.4]]) { k.mat('marble', BASE).prism(R(x0, x1, z0, z1), -1.5, 1.9); const e = x0 > 0 ? x1 - .2 : x0 + .2; rail([e, z0], [e, z1], 1.9); rail([x0 + .2, z1 - .2], [x1 - .2, z1 - .2], 1.9); }
  k.at(34, 0, 75, () => k.flag(16, { w: 2.8 }));
  // ---- administration wing linking the two halls
  const adm = [[.3, 9.2], [30.9, 9.2], [30.8, -26], [18.3, -25.9], [18.4, -15.5], [7.9, -15.7], [7.9, -25.9], [.3, -26]];
  for (let i = 1; i < adm.length; i++) face(k, adm[i], adm[(i + 1) % adm.length], l => { const n = Math.max(1, Math.round(l / 4)), q = xs(n, (l - .5) / n); k.mat('marble', M); wall(k, l, 11.6, q.flatMap(x => [win(x, .8, 1.5, 1.7), win(x, 3.9, 1.6, 2.8), win(x, 8.1, 1.5, 2.2)])); });
  k.mat('marble', TR).sweep([[.02, 10.9], [.45, 11.1], [.5, 11.5], [.2, 11.55], [.2, 12.4], [-.3, 12.4], [-.3, 11.5]], adm); k.mat('roof'); flat(k, adm, 11.7);
  // ---- Constitution Hall
  const H = [[-12.6, -90], [44, -90], [44, -26.2], [-12.6, -26.2]], LW = (x, y, w, h, e) => win(x, y, w, h, e);
  const side = (len, n) => { const q = xs(n, (len - 7) / n); k.mat('limestone', LS); wall(k, len, 13.6, q.flatMap(x => [{ x, y: .3, w: 2.2, h: 4.4, fill: 'door', reveal: .5, mull: [2, 3] }, LW(x, 6.4, 2, 5, { mull: [2, 5] })])); if (!L) { k.trims(q.map(x => ({ x, y: 6.4, w: 2, h: 5 })), { mat: 'limestone', tint: LT, w: .18, d: .1, head: true }); k.trims(q.map(x => ({ x, y: .3, w: 2.2, h: 4.4 })), { mat: 'limestone', tint: LT, w: .2, d: .12, sill: false, head: true }); } k.mat('limestone', LT); for (let i = 0; i <= n; i++) pil(k, -(len - 7) / 2 + i * (len - 7) / n, 1.2, 12.2, .9, 'ionic'); };
  face(k, [44, -90], [-12.6, -90], l => { k.mat('limestone', LS); wall(k, l, 13.6, [-24, -19, 19, 24].flatMap(x => [win(x, 1, 1.6, 3), win(x, 6.6, 1.6, 3.6)]).concat(xs(5, 4.6).map(x => ({ x, y: 1.4, w: 2.2, h: 4.8, fill: 'door', reveal: .6, mull: [2, 3] })), xs(5, 4.6).map(x => win(x, 7.8, 1.9, 3.4)))); });
  face(k, [-12.6, -26.2], [44, -26.2], l => { k.mat('limestone', LS); wall(k, l, 13.6); });
  face(k, [44, -26.2], [44, -90], l => side(l, 9)); face(k, [-12.6, -90], [-12.6, -26.2], l => side(l, 9));
  // 18th Street front (-z here): six Ionic columns and a pediment with the eagle
  k.mat('limestone', LT); for (const x of xs(6, 4.6, 15.7)) k.at(x, 1.2, -91.6, () => col(k, { h: 12.2, r: .65, order: 'ionic' }));
  k.box(27, 1.2, 3.4, 15.7, 0, -91.4); k.at(15.7, 0, -93.1, Math.PI, () => k.steps(27, 8, .15, .34));
  k.box(26, .7, 2.6, 15.7, 13.4, -91.2); k.box(26.4, .9, 2.8, 15.7, 14.1, -91.2); k.box(27.6, .45, 3.4, 15.7, 15, -91.4);
  k.at(15.7, 15.45, -89, Math.PI, () => { k.pediment(27.6, 4.6, 4.1, { rake: .55 }); if (L < 2) { k.mat('limestone', '#cfc6b0').solid(false); k.ellipsoid(.6, 1.1, .35, { y: 1.55, z: 3.7, seg: 10 }); k.ellipsoid(.35, .38, .3, { y: 2.8, z: 3.75, seg: 8 }); for (const s of [-1, 1]) { k.limb([s * .4, 2, 3.7], [s * 2.6, 2.5, 3.7], .35, .25, 8); k.limb([s * 2.6, 2.5, 3.7], [s * 5, 1.1, 3.7], .25, .08, 8); for (let i = 1; i < 7; i++) k.limb([s * (.5 + i * .6), 1.9 - i * .06, 3.68], [s * (.8 + i * .65), .7, 3.66], .17, .05, 6); } k.solid(true); } });
  k.mat('copper', COP); for (const s of [-1, 1]) { const a = 15.7 + s * 13.8; if (s < 0) k.quad([a, 15.5, -86], [15.7, 20.1, -86], [15.7, 20.1, -93.05], [a, 15.5, -93.05]); else k.quad([a, 15.5, -93.05], [15.7, 20.1, -93.05], [15.7, 20.1, -86], [a, 15.5, -86]); } k.tri([1.9, 15.5, -86], [29.5, 15.5, -86], [15.7, 20.1, -86]);
  if (L < 2) k.at(15.7, 14.55, -92.62, Math.PI, () => k.text('CONSTITUTION HALL', { size: .6, color: '#6d6553' }));
  cornice(H, 13.6, LT); k.mat('roof'); flat(k, H, 15.45);
  k.mat('limestone', LT).sweep([[.02, 15.4], [.1, 16.3], [-.5, 16.3], [-.5, 15.4]], H);
  k.mat('copper', COP).at(15.7, 15.6, -58.1, () => k.hip(55, 62, 6.6, { over: 0, run: 13 })); k.mat('roof', '#4a4d4c').box(28.6, .35, 36, 15.7, 22.15, -58);
}
