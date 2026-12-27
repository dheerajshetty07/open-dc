// Organization of American States, the Pan American Union Building (Paul Cret and Albert Kelsey, 1910), with the Queen Isabella statue. Survey frame of refs/oas (b1471).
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
export const meta = { name: 'Organization of American States', x: -439.1, z: -367.8, front: 90, replaces: ['b1471'], clear: [[-18, -35], [31, -35], [31, 33], [10, 33], [10, 58], [2, 58], [2, 33], [-18, 33]], glow: 0.55, lod: [200, 750],
  info: 'The Pan American Union Building of 1910, headquarters of the Organization of American States, with its three great arches facing 17th Street.' };
const M = '#ebe8df', TR = '#f2efe6', TILE = '#98503c', IRON = '#2b2925', C = 6.4;
const win = (x, y, w, h, extra = {}) => ({ x, y, w, h, reveal: .4, mull: [2, 3], ...extra });
export function build(k) {
  const L = k.lod;
  const cornice = (path, y, closed = true) => k.mat('marble', TR).at(0, y, 0, () => k.sweep([[.02, 0], [.16, .02], [.16, .3], [.55, .5], [.6, .8], [.02, .9]], path, { closed }));
  const acroteria = (path, y) => { if (L < 2) face(k, path[0], path[1], l => { k.mat('copper', '#8fae9d').solid(false); const n = Math.floor(l / 1.2); for (let i = 0; i < n; i++) k.ellipsoid(.16, .28, .1, { x: (i - (n - 1) / 2) * 1.2, y: y + .2, z: .4, seg: 6 }); k.solid(true); }); };
  /** allegorical group on a pedestal: a tall central figure with two companions */
  const group = () => { k.mat('marble', M).box(5, 1.7, 2.2, 0, -.4, 0, 'd'); k.mat('marble', TR).box(5.3, .22, 2.5, 0, 1.3, 0); if (L === 2) { k.box(2, 3.6, 1.2, 0, 1.5, 0); return; } k.solid(false).mat('marble', '#e4e0d4'); k.box(3.6, 1.1, 1.3, 0, 1.5, -.35); k.limb([0, 2, -.4], [0, 3.6, -.35], 1.0, .35, 10); for (const s of [-1, 1]) k.limb([s * 1.4, 1.8, 0], [s * .4, 3.2, -.3], .5, .25, 8); k.at(0, 1.52, -.1, () => k.figure(3.9, 'robe')); k.at(-1.4, 1.52, .3, .35, () => k.figure(2.5, 'stand')); k.at(1.4, 1.52, .3, -.35, () => k.figure(2.3, 'seated')); k.limb([-.3, 4.3, -.1], [-1.7, 3.6, .4], .22, .12); k.limb([.3, 4.3, -.1], [1.7, 3.3, .4], .22, .12); k.solid(true); };
  // ---- the two end pavilions
  for (const [x0, x1] of [[-10.4, -3.1], [15.8, 23.2]]) {
    const xm = (x0 + x1) / 2;
    face(k, [x0, 21], [x1, 21], l => { k.mat('marble', M); const d = win(0, 3, 2.2, 3.6, { mull: [3, 4] }); wall(k, l, 17, [d, win(0, .4, 1.6, 1.4)], { ends: true }); if (L < 2) { k.trims([d], { mat: 'marble', tint: TR, w: .25, d: .15, head: true, ped: 'tri' });
        // carved relief panel above the window
        k.mat('marble', TR).solid(false); k.box(5.2, .2, .2, 0, 9.5, .1, 'b'); k.box(5.2, .2, .2, 0, 12.6, .1, 'b'); for (const s of [-1, 1]) k.box(.2, 2.9, .2, s * 2.5, 9.7, .1, 'b'); k.mat('marble', '#d6d1c2').box(4.8, 2.9, .06, 0, 9.7, .03, 'b'); if (!L) { k.mat('marble', TR); for (const x of [-1.6, -.55, .55, 1.6]) k.at(x, 9.8, .12, () => { k.scale(1, 1, .45); k.figure(2.4, x < 0 ? 'walk' : 'raise'); }); } k.solid(true); } });
    face(k, [x1, 21], [x1, x0 < 0 ? 19 : 18.8], l => { k.mat('marble', M); wall(k, l, 17); }); face(k, [x0, x0 < 0 ? 19 : 18.8], [x0, 21], l => { k.mat('marble', M); wall(k, l, 17); });
    k.at(xm, 0, 23.2, () => group());
    // attic with an eagle (or condor) over each pavilion
    k.mat('marble', M).box(x1 - x0 - .6, 1.9, 3, xm, 17.8, 19.2, 'd'); k.mat('marble', TR).box(x1 - x0 - .2, .25, 3.4, xm, 19.7, 19.2);
    if (L < 2) k.at(xm, 19.95, 20, () => { k.mat('marble', '#d8d3c4').solid(false); k.ellipsoid(.4, .7, .45, { y: .65, seg: 10 }); k.ellipsoid(.22, .24, .26, { y: 1.5, z: .2, seg: 8 }); for (const s of [-1, 1]) { k.limb([s * .25, .9, 0], [s * 1.7, 1.5, -.1], .28, .15, 8); k.limb([s * 1.7, 1.5, -.1], [s * 2.3, .5, -.1], .15, .05, 6); for (let i = 0; i < 6; i++) k.limb([s * (.4 + i * .3), 1.05 + i * .1, -.05], [s * (.6 + i * .32), .1 + i * .12, -.05], .17, .05, 6); } k.solid(true); });
  }
  // ---- central loggia: three tall arches with iron gates
  face(k, [-3.1, 20.2], [15.8, 20.2], l => {
    const x = xs(3, 5.2), arches = x.map(q => ({ x: q, y: 2.4, w: 3.8, h: 7.6, arch: true, fill: 'dark', tint: '#211d18', reveal: 1.6 })), up = x.map(q => win(q, 12, 2, 3, { mull: [2, 3] }));
    k.mat('marble', M); wall(k, l, 17, [...arches, ...up]);
    if (L < 2) { k.trims(arches, { mat: 'marble', tint: TR, w: .4, d: .18, sill: false, key: true }); k.trims(up, { mat: 'marble', tint: TR, w: .2, d: .12, head: true }); k.mat('iron', IRON).solid(false); for (const q of x) { for (let i = -4; i <= 4; i++) k.box(.06, 5.4, .06, q + i * .42, 2.4, -.5, 'd'); for (const y of [2.5, 5, 7.6]) k.box(3.8, .1, .08, q, y, -.5); } k.mat('marble', TR); for (const q of x) { k.box(3, .25, .7, q, 11.45, .3); k.balustrade([[q - 1.4, .55], [q + 1.4, .55]], { h: .65, pier: 2.8, gap: .3 }); } for (const q of [-2.6, 2.6]) k.at(q, 9.3, .1, () => { k.scale(1, 1, .35); k.ellipsoid(.75, .75, .6, { seg: 12 }); }); k.solid(true); } });
  k.mat('marble', TR); k.box(18.9, .35, .5, C, 11.1, 20.35);
  if (L < 2) k.at(C, 16.25, 20.32, () => k.text('PAN AMERICAN UNION', { size: .65, color: '#6c6657' }));
  cornice([[-10.4, 19], [-10.4, 21], [-3.1, 21], [-3.1, 20.2], [15.8, 20.2], [15.8, 21], [23.2, 21], [23.2, 19]], 16.9, false); acroteria([[-3.1, 20.2], [15.8, 20.2]], 17.8);
  k.mat('marble', TR).at(0, 17.8, 20.1, () => k.balustrade([[-3, 0], [15.8, 0]], { h: 1.1, pier: 5.2 }));
  // ---- main block
  const bays = (l, h, pitch) => { const n = Math.max(1, Math.round(l / pitch)), q = xs(n, (l - 1.2) / n); k.mat('marble', M); wall(k, l, h, q.flatMap(x => [win(x, .5, 1.5, 1.6, { mull: [2, 2] }), win(x, 3.4, 1.8, 4.4), win(x, 9.4, 1.6, 2.4)])); if (!L) k.trims(q.map(x => ({ x, y: 3.4, w: 1.8, h: 4.4 })), { mat: 'marble', tint: TR, w: .18, d: .1, head: true }); };
  face(k, [23, 18.8], [23, -16], l => bays(l, 17, 4.4)); face(k, [-10.4, -16], [-10.4, 19], l => bays(l, 17, 4.4));
  cornice(R(-10.4, 23, -16, 19), 16.85); k.mat('roof'); flat(k, R(-10.4, 23, -16, 19), 17.6);
  k.mat('glass', '#7b9297').at(C, 17.6, 0, () => k.hip(17, 16, 2.2, { over: 0, run: 4 }));
  // low side wings with terrace roofs
  for (const [x0, x1] of [[-18.1, -10.4], [23, 30.6]]) {
    face(k, [x0, 18.9], [x1, 18.9], l => bays(l, 12.6, 3.6));
    if (x0 < 0) face(k, [x0, -31], [x0, 18.9], l => bays(l, 12.6, 4.6)); else face(k, [x1, 18.9], [x1, -31], l => bays(l, 12.6, 4.6));
    face(k, [x1, -31], [x0, -31], l => bays(l, 12.6, 3.6));
    cornice(R(x0, x1, -31, 18.9), 12.5); k.mat('roof'); flat(k, R(x0, x1, -31, 18.9), 13.45);
    k.mat('marble', TR).at(0, 13.4, 0, () => k.balustrade([[x0 + .2, -30.8], [x0 < 0 ? x0 + .2 : x1 - .2, -30.8], [x0 < 0 ? x0 + .2 : x1 - .2, 18.8], [x0 < 0 ? x1 : x0, 18.8]].filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]), { h: 1, pier: 4.6 }));
  }
  // ---- Hall of the Americas at the back: tall windows under a red tile hipped roof
  face(k, [23.2, -34.9], [-10.3, -34.9], l => { const q = xs(5, 5.6); k.mat('marble', M); wall(k, l, 20.4, q.flatMap(x => [win(x, 1, 1.8, 2.6), win(x, 7, 3, 9.6, { arch: true, mull: [4, 6] })])); });
  face(k, [-10.4, -34.9], [-10.4, -16], l => { k.mat('marble', M); wall(k, l, 20.4, xs(3, 5.4).map(x => win(x, 14, 2, 3))); }); face(k, [23.1, -16], [23.1, -34.9], l => { k.mat('marble', M); wall(k, l, 20.4, xs(3, 5.4).map(x => win(x, 14, 2, 3))); });
  face(k, [-10.4, -16], [23.1, -16], l => { k.mat('marble', M).at(0, 17.6, 0, () => wall(k, l, 2.8)); });
  cornice(R(-10.4, 23.15, -34.9, -16), 19.9); k.mat('tile', TILE).at(6.4, 20.7, -25.45, () => k.hip(34.4, 19.8, 4, { over: 0 }));
  k.mat('tile', '#8e3f2b').box(14.6, .25, .5, C, 24.65, -25.45);
  // ---- front terrace, steps, lamps and flags
  k.mat('granite', '#c9c4b6').prism(R(-17.5, 30.3, 18.9, 25.2), -1.5, .9);
  k.at(C, 0, 25.2, () => k.steps(24, 6, .15, .36));
  k.mat('marble', M).box(18.9, 1.5, 2.4, C, .9, 21.3, 'd'); k.at(C, .9, 22.5, () => k.steps(17, 10, .15, .3));
  for (const s of [-1, 1]) { k.mat('brick', '#9c5a47').box(1.6, .08, 5, C + s * 17, .9, 22); if (L < 2) { k.mat('iron').at(C + s * 9.6, .9, 24.4, () => { k.cylinder(.1, 3, { seg: 8, r2: .06 }); k.mat('emissive').box(.45, .65, .45, 0, 3, 0); }); } k.light(C + s * 9.6, 0, 29, { r: 12 }); }
  // ---- Queen Isabella I in the forecourt
  k.at(C, 0, 54, () => { k.mat('marble', M).box(4.4, .7, 4.4, 0, -.3, 0, 'd'); k.box(2.2, 2.8, 2.2, 0, .4, 0, 'd'); k.mat('marble', TR).box(2.6, .3, 2.6, 0, 3.2, 0); k.mat('bronze', '#45402f').at(0, 3.5, 0, () => { k.figure(2.9, 'robe'); if (L < 2) { k.mat('gold').cylinder(.16, .18, { seg: 8, y: 2.82 }); k.mat('bronze').limb([.25, 2.1, .1], [.5, 1.9, .4], .09, .07); k.ellipsoid(.16, .16, .16, { x: .52, y: 2, z: .45, seg: 8 }); } }); if (L < 2) k.at(0, 1.9, 1.12, () => k.text('ISABEL LA CATÓLICA', { size: .18, color: '#5d584a' })); });
}
