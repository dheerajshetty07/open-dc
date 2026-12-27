// American Red Cross national headquarters (Trowbridge & Livingston, 1917) with its 1930s north-west annex. Survey frame of refs/redcross (footprints b9360, b17270).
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
export const meta = { name: 'American Red Cross Headquarters', x: -421.7, z: -589.8, front: 90, replaces: ['b9360', 'b17270'], glow: 0.55, lod: [200, 750],
  info: 'The white marble headquarters of the American Red Cross, opened in 1917 as a memorial to the heroic women of the Civil War.' };
const M = '#eeebe2', TR = '#f4f1e9', ROOF = '#4a524f', RED = '#c11f2b', CX = 7.05, X0 = -14.5, X1 = 28.6, Z0 = -21, Z1 = 2.3;
const win = (x, y, w, h, extra = {}) => ({ x, y, w, h, reveal: .4, mull: [3, 4], ...extra });
export function build(k) {
  const L = k.lod;
  const entab = (path, y) => { k.mat('marble', TR).at(0, y, 0, () => { k.sweep([[.02, 0], [.2, .02], [.2, .5], [.12, .55], [.12, 1.1], [.35, 1.2], [.4, 1.35], [.8, 1.45], [.85, 1.75], [.02, 1.85]], path); }); };
  // ---- one long facade: basement, two tall storeys between pilasters, attic
  const facade = (bays, pitch, len, { portico = false } = {}) => {
    const b = xs(bays, pitch), mid = x => portico && Math.abs(x) < pitch * 1.2;
    k.mat('rusticated', '#e2dfd5'); wall(k, len, 3.2, b.filter(x => !mid(x)).map(x => win(x, .8, 1.6, 1.6, { mull: [3, 2] })));
    k.mat('marble', M); const o = b.flatMap(x => mid(x) ? [{ x, y: .05, w: 2.1, h: 4.6, fill: 'door', reveal: .6, mull: [2, 4] }, win(x, 6.2, 1.8, 2.8)] : [win(x, .8, 1.8, 3.6), win(x, 6.1, 1.8, 2.9)]);
    k.at(0, 3.2, 0, () => { wall(k, len, 10, o); if (!L) { k.trims(o.filter(q => !q.fill), { mat: 'marble', tint: TR, w: .16, d: .08 }); k.trims(o.filter(q => q.fill === 'door'), { mat: 'marble', tint: TR, w: .25, d: .15, sill: false, head: true }); } for (let i = 0; i <= bays; i++) { const x = -bays * pitch / 2 + i * pitch; if (!(portico && Math.abs(x) < pitch * 1.6)) { k.mat('marble', TR); pil(k, x, 0, 10, .8); } } });
    k.mat('marble', TR).solid(false); if (L < 2) k.box(len + .3, .3, .35, 0, 3.05, .12, 'b'); k.solid(true);
    // attic storey, set just behind the balustrade
    k.mat('marble', M).at(0, 15, -.9, () => wall(k, len - 1.6, 2.6, b.map(x => win(x, .8, 1.3, 1.2, { mull: [2, 2] }))));
    if (!portico) { k.mat('marble', TR).at(0, 15, .25, () => k.balustrade([[-len / 2, 0], [len / 2, 0]], { h: 1.05, pier: pitch })); }
  };
  face(k, [X0, Z1], [X1, Z1], l => facade(9, 4.6, l, { portico: true }));
  face(k, [X1, Z1], [X1, Z0], l => facade(5, 4.4, l));
  face(k, [X1, Z0], [X0, Z0], l => facade(9, 4.6, l));
  face(k, [X0, Z0], [X0, Z1], l => facade(5, 4.4, l));
  // balustrade on the front, either side of the pediment
  k.mat('marble', TR); for (const [a, b] of [[X0, -.6], [14.7, X1]]) k.at(0, 15, Z1 + .25, () => k.balustrade([[a, 0], [b, 0]], { h: 1.05, pier: 4.6 }));
  entab(R(X0, X1, Z0, Z1), 13.2);
  k.mat('roof'); flat(k, R(X0, X1, Z0, Z1), 15.02);
  k.mat('marble', TR).sweep([[.02, 17.3], [.3, 17.4], [.3, 17.65], [-.3, 17.7]], R(X0 + .8, X1 - .8, Z0 + .9, Z1 - .9));
  k.mat('slate', ROOF).at((X0 + X1) / 2, 17.55, (Z0 + Z1) / 2, () => k.hip(X1 - X0 - 1.6, Z1 - Z0 - 1.8, 3.4, { over: 0, run: 8 }));
  k.mat('glass', '#8fa4a8').box(6, .45, 2.2, CX, 20.9, -9.4);
  for (const x of [-12.4, -5.1, 4.8, 11.9]) { k.mat('marble', M).box(1.15, 5.6, 1.6, CX + x, 17.5, -15.3, 'd'); k.mat('marble', TR).box(1.45, .3, 1.9, CX + x, 23.1, -15.3); }
  // end pavilion bays
  for (const [x, s] of [[-16.2, -1], [30.3, 1]]) { const xi = s < 0 ? X0 : X1; const o = () => xs(3, 3.8).map(q => win(q, 4, 1.8, 3.6)).concat(xs(3, 3.8).map(q => win(q, 9.3, 1.8, 2.9)));
    face(k, s < 0 ? [x, -16] : [x, -2.7], s < 0 ? [x, -2.7] : [x, -16], l => { k.mat('marble', M); wall(k, l, 13.2, o()); });
    k.mat('marble', M); face(k, s < 0 ? [x, -2.7] : [xi, -2.7], s < 0 ? [xi, -2.7] : [x, -2.7], l => wall(k, l, 13.2)); face(k, s < 0 ? [xi, -16] : [x, -16], s < 0 ? [x, -16] : [xi, -16], l => wall(k, l, 13.2));
    const out = R(Math.min(x, xi), Math.max(x, xi), -16, -2.7); entab(out, 13.2); k.mat('roof'); flat(k, out, 15.02); }
  // ---- portico: four Corinthian columns, pediment with the red cross
  k.mat('marble', M2()).box(14.6, 4.7, 3.9, CX, -1.5, Z1 + 1.9, 'd');
  for (const x of [-6.4, -2.15, 2.15, 6.4]) { k.mat('marble', TR).at(CX + x, 3.2, Z1 + 3, () => col(k, { h: 10, r: .55, order: 'corinthian' })); k.at(CX + x, 3.2, Z1, () => pil(k, 0, 0, 10, .85)); }
  k.mat('marble', TR); k.box(14.2, .55, 3.8, CX, 13.2, Z1 + 1.9); k.box(14.1, .7, 3.75, CX, 13.75, Z1 + 1.87); k.box(14.8, .2, 4.1, CX, 14.45, Z1 + 2.05); k.box(15.3, .35, 4.35, CX, 14.65, Z1 + 2.17);
  k.at(CX, 15, 0, () => k.pediment(15.3, 3.15, Z1 + 4.35, { rake: .45 }));
  k.mat('slate', ROOF); for (const s of [-1, 1]) { const a = [CX + s * 7.65, 15.05], b = [CX, 18.2]; if (s < 0) k.quad([a[0], a[1], Z1 + 4], [a[0], a[1], -1], [b[0], b[1], -1], [b[0], b[1], Z1 + 4]); else k.quad([a[0], a[1], -1], [a[0], a[1], Z1 + 4], [b[0], b[1], Z1 + 4], [b[0], b[1], -1]); }
  k.tri([CX + 7.65, 15.05, -1], [CX - 7.65, 15.05, -1], [CX, 18.2, -1]);
  const cross = (y, s, z) => { k.mat('paint', RED).solid(false); k.box(s, s / 3, .08, CX, y - s / 6, z, 'b'); for (const d of [1, -1]) k.box(s / 3, s / 3, .08, CX, y - s / 6 + d * s / 3, z, 'b'); k.solid(true); };
  cross(16.45, 1.5, Z1 + 4.04); cross(9.0, .8, Z1 + .3);
  if (L < 2) k.at(CX, 13.95, Z1 + 3.8, () => k.text('AMERICAN NATIONAL RED CROSS', { size: .42, color: '#77705f' }));
  // ---- stairs: upper flight, landing, broad lower flight, cheek pedestals and lamps
  const st = Z1 + 3.85; k.mat('marble', '#dcd8cd');
  k.box(16, 3.1, 2.6, CX, -1.5, st + 4.2 + 1.3, 'd'); k.at(CX, 1.6, st, () => k.steps(12, 10, .16, .42)); k.at(CX, 0, st + 6.8, () => k.steps(21, 10, .16, .36));
  if (L < 2) { k.mat('iron').solid(false); for (const x of [-1.4, 1.4]) { k.tube([[CX + x, 4.1, st], [CX + x, 2.55, st + 4.2]], .04, 6); k.tube([[CX + x, 2.55, st + 6.8], [CX + x, .95, st + 10.4]], .04, 6); } k.solid(true); }
  for (const s of [-1, 1]) { const x = CX + s * 7; k.mat('marble', TR).box(2, 5, 4.4, x, -1.5, st + 2.1, 'd'); k.box(2.3, .25, 4.7, x, 3.5, st + 2.1);
    k.mat('iron').at(x, 3.75, st + 3.3, () => { k.cylinder(.09, 2.4, { seg: 8, r2: .06 }); k.mat('emissive').box(.42, .6, .42, 0, 2.4, 0); k.mat('iron').box(.55, .15, .55, 0, 3, 0); }); k.light(x, 0, st + 8, { r: 12 });
    k.mat('marble', TR).balustrade([[CX + s * 11, st + 7], [CX + s * 27, st + 7]], { h: 1, pier: 4 }); k.box(1.4, 1.5, 1.4, CX + s * 11, 0, st + 7); }
  // ---- north-west annex (1932): matching marble block with a hipped roof
  const an = R(29, 46.6, -77.5, -40.5);
  for (const [a, b, n] of [[[29, -40.5], [46.6, -40.5], 4], [[46.6, -40.5], [46.6, -77.5], 8], [[46.6, -77.5], [29, -77.5], 4], [[29, -77.5], [29, -40.5], 8]]) face(k, a, b, l => { const q = xs(n, l / (n + .3)); k.mat('marble', M); wall(k, l, 13.2, q.flatMap(x => [win(x, .8, 1.5, 1.6, { mull: [2, 2] }), win(x, 4, 1.7, 3.6), win(x, 9.2, 1.7, 2.7)])); if (!L) for (let i = 1; i < n; i++) { k.mat('marble', TR); pil(k, (i - n / 2) * l / (n + .3), 3.2, 10, .7); } });
  entab(an, 13.2); k.mat('slate', ROOF).at(37.8, 15, -59, () => k.hip(17.8, 37.2, 4.4, { over: 0, run: 8 }));
  function M2() { return '#e6e2d8'; }
}
