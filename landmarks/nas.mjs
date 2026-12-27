// National Academy of Sciences (Bertram Goodhue, 1924), its terrace and pools, and Robert Berks's Einstein Memorial. Survey frame of refs/nas (b1493, b1854).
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
export const meta = { name: 'National Academy of Sciences', x: -1089.8, z: -390.3, front: 180, replaces: ['b1493', 'b1854'], clear: [[-61, 74], [-61, 60], [-50, 60], [-39, 23], [45, 23], [45, 40], [6, 40], [6, 75], [0, 75], [0, 40], [-39, 40], [-49, 74]], glow: 0.5, lod: [200, 750],
  info: 'Bertram Goodhue’s white marble home of the National Academy of Sciences, opened in 1924, with the Einstein Memorial in the grove to its south-west.' };
const M = '#e8e5db', TR = '#f0ede3', BZ = '#4b4a3c', COP = '#74a593', CX = 3.1, FZ = 23;
const win = (x, y, w, h, extra = {}) => ({ x, y, w, h, reveal: .45, mull: [2, 4], frame: { mat: 'bronze', tint: BZ, w: .09 }, ...extra });
export function build(k) {
  const L = k.lod;
  const cornice = (path, y) => { k.mat('marble', TR).at(0, y, 0, () => k.sweep([[.02, 0], [.14, .05], [.14, .35], [.4, .5], [.45, .85], [.02, .95]], path)); k.mat('copper', COP).at(0, y + .95, 0, () => k.sweep([[.02, 0], [.42, 0], [.42, .18], [.02, .25]], path)); if (!L) { const p = Kit.ccw(path); for (let i = 0; i < p.length; i++) face(k, p[i], p[(i + 1) % p.length], l => { k.mat('copper', COP).solid(false); const n = Math.floor(l / 1.1); for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * 1.1; k.box(.28, .28, .1, x, y + 1.18, .36, 'b'); k.ellipsoid(.18, .22, .06, { x, y: y + 1.5, z: .36, seg: 6 }); } k.solid(true); }); } };
  const plain = (l, h, pitch = 4) => { const n = Math.max(1, Math.floor((l - 1) / pitch)), q = xs(n, (l - .6) / n); k.mat('marble', M); wall(k, l, h, q.flatMap(x => [win(x, .9, 1.5, 1.8, { mull: [2, 2] }), win(x, 4.6, 1.7, 3.6), win(x, 9.4, 1.6, Math.min(2.4, h - 10.4), { mull: [2, 2] })])); };
  // ---- front range: centre of nine tall bays, three each side, one-bay end pavilions
  const storeys = (x, door) => door ? [{ x, y: 1.9, w: 2.2, h: 4.9, fill: 'door', reveal: .7, mull: [2, 4] }, win(x, 8.4, 2.1, 4.2)] : [win(x, 2.3, 2, 1.7, { mull: [3, 2] }), win(x, 5.2, 2.1, 7.4, { mull: [3, 7] })];
  face(k, [CX - 17.6, FZ + .35], [CX + 17.6, FZ + .35], l => {
    const q = xs(9, 3.75), o = q.flatMap((x, i) => storeys(x, i >= 3 && i <= 5)); k.mat('marble', M); wall(k, l, 14.6, o, { ends: true });
    if (L < 2) { k.solid(false); for (const [i, x] of q.entries()) { if (i < 3 || i > 5) { k.mat('bronze', '#55624f').box(2.06, 1.25, .1, x, 8.3, -.36, 'b'); k.mat('gold', '#a48d4a'); if (!L) k.ellipsoid(.36, .36, .07, { x, y: 8.92, z: -.3, seg: 10 }); } else { k.mat('bronze', BZ).box(2.5, 1, .12, x, 6.95, -.3, 'b'); k.mat('marble', TR); k.box(3, .3, .5, x, 7.95, .15, 'b'); } } k.mat('marble', TR); for (let i = 0; i <= 9; i++) k.box(.55, 10.8, .14, -16.88 + i * 3.75, 2.2, .07, 'b'); k.solid(true); }
  });
  for (const s of [-1, 1]) {
    const a = CX + (s < 0 ? -30.1 : 17.6), b = CX + (s < 0 ? -17.6 : 29.5);
    face(k, [a, FZ], [b, FZ], l => { const q = xs(3, 3.7); const o = q.flatMap(x => [win(x, 2.3, 1.6, 1.7, { mull: [2, 2] }), win(x, 5.6, 1.6, 3.4), win(x, 10.2, 1.5, 2.2, { mull: [2, 2] })]); k.mat('marble', M); wall(k, l, 14.6, o); if (!L) k.trims(o.filter(w => w.y === 5.6), { mat: 'marble', tint: TR, w: .16, d: .1, head: true }); });
    const x0 = s < 0 ? -36 : 32.6, x1 = s < 0 ? -27 : 42.2;
    face(k, [x0, FZ + .6], [x1, FZ + .6], l => { const o = [win(0, 2.2, 2, 1.8, { mull: [3, 2] }), win(0, 5.4, 2.4, 5.6, { mull: [3, 5] })]; k.mat('marble', M); wall(k, l, 14.6, o, { ends: true }); if (L < 2) { k.trims([o[1]], { mat: 'marble', tint: TR, w: .3, d: .18, head: true, ped: 'tri' }); k.mat('bronze', '#66705c').solid(false).box(3, 1, .1, 0, 12.7, .05, 'b'); k.solid(true); } });
    k.mat('marble', M);
    if (s < 0) face(k, [x0, -0 + 10.5], [x0, FZ + .6], l => plain(l, 14.6)); else face(k, [x1, FZ + .6], [x1, 10.5], l => plain(l, 14.6));
    face(k, s < 0 ? [x1, 10.5] : [x1, 10.5], s < 0 ? [x0, 10.5] : [x0, 10.5], l => { k.mat('marble', M); wall(k, l, 14.6); });
    cornice(R(x0, x1, 10.5, FZ + .6), 14.55); k.mat('roof'); flat(k, R(x0, x1, 10.5, FZ + .6), 15.65);
    // side wing running back, with a low copper hip roof
    const w0 = s < 0 ? -35.9 : 31.8, w1 = s < 0 ? -26.2 : 41.6;
    if (s < 0) face(k, [w0, -32.3], [w0, 10.5], l => plain(l, 12.3)); else face(k, [w1, 10.5], [w1, -32.3], l => plain(l, 12.3));
    if (s < 0) face(k, [w1, 10.5], [w1, -32.3], l => plain(l, 12.3)); else face(k, [w0, -32.3], [w0, 10.5], l => plain(l, 12.3));
    face(k, [w1, -32.3], [w0, -32.3], l => plain(l, 12.3));
    cornice(R(w0, w1, -32.3, 10.5), 11.9); k.mat('copper', COP).at((w0 + w1) / 2, 13.1, -10.9, () => k.hip(9.9, 43, 2.1, { over: 0 }));
  }
  k.mat('marble', M); face(k, [CX - 17.6, 10.5], [CX - 30.1, 10.5], l => wall(k, l, 14.6)); face(k, [CX + 29.5, 10.5], [CX + 17.6, 10.5], l => wall(k, l, 14.6)); face(k, [CX + 17.6, 10.5], [CX - 17.6, 10.5], l => wall(k, l, 14.6));
  const fr = [[-27, FZ], [CX - 17.6, FZ], [CX - 17.6, FZ + .35], [CX + 17.6, FZ + .35], [CX + 17.6, FZ], [32.6, FZ], [32.6, 10.5], [-27, 10.5]];
  cornice(fr, 14.55); k.mat('copper', COP).at(2.8, 15.65, 16.75, () => k.hip(59.6, 12.5, 2.8, { over: .1 }));
  // inscriptions
  if (L < 2) { k.at(CX, 13.55, FZ + .42, () => k.text('NATIONAL ACADEMY OF SCIENCES  ·  NATIONAL RESEARCH COUNCIL', { size: .5, color: '#6f6a5a' })); k.at(CX, 14.2, FZ + .42, () => k.text('ΕΠΙΣΤΗΜΗ · ΤΗΣ ΑΛΗΘΕΙΑΣ ΘΕΩΡΙΑ', { size: .3, color: '#8a7b48' })); }
  // ---- Great Hall dome, inner courts and the auditorium block behind
  k.mat('marble', M).prism(R(-26.2, 31.8, -14, 10.5), -1, 11.4, { top: false }); k.mat('roof'); flat(k, R(-26.2, 31.8, -14, 10.5), 11.4);
  k.mat('marble', M).at(CX, 11.3, -3.5, () => { k.rotY(Math.PI / 8); k.lathe([[7.2, 0], [7.2, 5], [7.6, 5.2], [7.6, 5.7], [0, 5.7]], { seg: 8, smooth: false }); });
  k.mat('copper', COP).at(CX, 17, -3.5, () => { k.dome(6.2, 3.6, { ribs: 8, seg: 32 }); k.cylinder(1, 1, { y: 3.4, seg: 8 }); });
  face(k, [-20.4, -42], [26, -42], () => {});
  for (const [a, b] of [[[26, -42.1], [-20.6, -42.1]], [[-20.6, -42.1], [-20.6, -14]], [[26, -14], [26, -42.1]]]) face(k, a, b, l => { const q = xs(Math.floor(l / 4.6), 4.5); k.mat('marble', M); wall(k, l, 15.6, q.flatMap(x => [win(x, .9, 1.5, 1.8, { mull: [2, 2] }), win(x, 5, 1.8, 7)])); });
  k.mat('marble', M); face(k, [-20.6, -14], [26, -14], l => wall(k, l, 15.6));
  cornice(R(-20.6, 26, -42.1, -14), 15.4); k.mat('copper', COP).at(2.7, 16.5, -28.05, () => k.hip(46.4, 28, 3.6, { over: 0, run: 9 })); k.mat('roof').box(19, .3, 9, 2.7, 20, -28);
  // ---- terrace, stairs, pools on the axis
  const T = R(-39, 45, 23.2, 38);
  k.mat('granite', '#cfcabd').prism(T, -1.5, 1.9);
  k.mat('marble', TR).sweep([[0, 1.55], [.2, 1.65], [.2, 2], [0, 2.02]], T);
  for (const [a, b] of [[-39, CX - 9], [CX + 9, 45]]) { k.mat('marble', TR).at(0, 1.9, 37.7, () => k.balustrade([[a, 0], [b, 0]], { h: .9, pier: 5 })); k.mat('hedge').box(b - a - 2, .7, 1.2, (a + b) / 2, 1.9, 36.3); }
  k.mat('granite', '#d4cfc3').at(CX, 0, 38, () => k.steps(17, 12, .158, .34, { cheeks: 1.2 }));
  for (const s of [-1, 1]) { if (L < 2) { k.mat('iron').at(CX + s * 9.6, 2.1, 38.5, () => { k.cylinder(.1, 2.6, { seg: 8, r2: .06 }); k.mat('emissive').box(.45, .6, .45, 0, 2.6, 0); }); } k.light(CX + s * 9.6, 0, 42, { r: 12 }); }
  for (const z of [49, 59.5, 70]) { k.mat('marble', BZ === '' ? M : '#d6d2c6'); k.sweep([[.45, -1.2], [.45, .42], [0, .42], [0, -1.2]], R(CX - 2.2, CX + 2.2, z - 3.6, z + 3.6)); k.mat('water').solid(false); flat(k, R(CX - 2.2, CX + 2.2, z - 3.6, z + 3.6), .25); k.solid(true); }
  // ---- Einstein Memorial: seated bronze on a curved granite bench, star map at his feet
  k.at(-55.4, 0, 66.8, Math.PI / 5, () => {
    k.mat('granite', '#4f5358').cylinder(4.3, .5, { seg: 40, y: -.4 }); if (!L) { k.mat('paint', '#d9dce0').solid(false); for (let i = 0; i < 90; i++) { const r = 4 * Math.sqrt((i + .5) / 90), a = i * 2.4; k.cylinder(.04 + (i % 7) * .008, .03, { seg: 6, y: .1 }); k.push().move(Math.sin(a) * r, .1, Math.cos(a) * r).box(.08, .02, .08).pop(); } k.solid(true); }
    for (const [ro, ri, y] of [[5.0, 2.2, .35], [4.4, 2.6, .9], [3.8, 3.0, 1.45]]) { const n = 20, o = [], i = []; for (let j = 0; j <= n; j++) { const a = Math.PI * .55 + Math.PI * .9 * j / n; o.push([Math.sin(a) * ro, Math.cos(a) * ro]); i.push([Math.sin(a) * ri, Math.cos(a) * ri]); } k.mat('granite', '#d6d3cb').prism([...o, ...i.reverse()], -1.2, y); }
    k.mat('granite', '#d6d3cb').box(3, 1.4, 1.9, 0, 0, -1.7);
    k.mat('bronze', '#4e4636').at(0, .12, -1.7, () => { k.at(0, 0, .25, () => k.figure(4.4, 'seated')); if (L < 2) { for (const [x, y, z, r] of [[-.24, 3.5, .26, .2], [.24, 3.5, .26, .2], [0, 3.66, .24, .22], [-.18, 3.62, .34, .15], [.18, 3.62, .34, .15], [0, 3.55, .1, .24]]) k.ellipsoid(r, r, r, { x, y, z, seg: 8 }); k.ellipsoid(.1, .05, .07, { y: 3.2, z: .65, seg: 8 }); k.push().move(-.5, 1.85, 1.3).rotX(-.5).box(.75, .06, .95).pop(); } });
  });
}
