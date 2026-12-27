// Corcoran Gallery of Art / Corcoran School of the Arts and Design (Ernest Flagg, 1897; Clark wing 1928). Survey frame of refs/corcoran (b21041).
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
export const meta = { name: 'Corcoran School of the Arts and Design', x: -386.9, z: -700.8, front: 90, replaces: ['b21041'], glow: 0.5, lod: [200, 750],
  info: 'Ernest Flagg’s Beaux-Arts Corcoran Gallery of 1897, one of Washington’s first art museums and now an art school of George Washington University.' };
const M = '#e9e6de', TR = '#f0ede5', G = '#c4bbb0', COP = '#78a794', C = 4.8;
const win = (x, y, w, h, extra = {}) => ({ x, y, w, h, reveal: .45, mull: [2, 4], frame: { mat: 'iron', tint: '#35332c', w: .08 }, ...extra });
const NAMES = ['PHIDIAS', 'GIOTTO', 'DÜRER', 'MICHELANGELO', 'RAPHAEL', 'VELÁZQUEZ', 'REMBRANDT', 'RUBENS', 'REYNOLDS', 'ALLSTON', 'INGRES'];
export function build(k) {
  const L = k.lod;
  const OUT = [[-30.4, 3], [-23.2, 3], [-23.2, 4.1], [32.6, 4.2], [34.5, 3.3], [43.3, 2.2], [48.6, -2.5], [49.9, -7.3], [49.4, -12.3], [40.3, -37.2], [46.8, -39.4], [44, -47.3], [37.3, -44.9], [21.8, -88.8], [11.9, -88.8], [1.1, -84.3], [1.1, -75.9], [-16.3, -75.8], [-16.4, -82.1], [-30.4, -82.3]];
  /** standard bay treatment: granite ground storey, marble piano nobile */
  const stone = (l, { door = false, upper = 'slot' } = {}) => {
    const n = Math.max(l > 2.5 ? 1 : 0, Math.round(l / 5)), q = n ? xs(n, (l - 1) / n) : [], mid = x => door && Math.abs(x) < 3.6;
    k.mat('granite', G); wall(k, l, 6.6, [...q.filter(x => !mid(x)).map(x => win(x, 1.7, Math.min(2.2, l - .8), 3, { mull: [3, 3] })), ...(door ? [{ x: 0, y: 1.3, w: 3.6, h: 4.8, fill: 'door', reveal: .9, mull: [2, 3] }] : [])]);
    const o = upper === 'tall' ? q.map(x => win(x, 2.2, Math.min(2.2, l - 1), 5.8, { arch: false, mull: [3, 6] })) : q.map(x => win(x, 6.5, Math.min(2.4, l - 1), 1.7, { mull: [4, 2] }));
    k.mat('marble', M).at(0, 6.6, 0, () => { wall(k, l, 11.2, o); if (!L) k.trims(o, { mat: 'marble', tint: TR, w: .18, d: .1, head: true });
      if (upper === 'slot' && L < 2) { k.mat('marble', TR).solid(false); for (const x of q) { const w = Math.min(3, l - .8); k.box(w, .18, .14, x, 1.3, .07, 'b'); k.box(w, .18, .14, x, 5.6, .07, 'b'); for (const s of [-1, 1]) k.box(.18, 4.12, .14, x + s * (w / 2 - .09), 1.48, .07, 'b'); } k.solid(true); } });
  };
  for (let i = 0; i < OUT.length; i++) {
    const a = OUT[i], b = OUT[(i + 1) % OUT.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 1) continue;
    if (i === 2) face(k, a, b, l => { // the 17th Street front
      k.mat('granite', G); const q = xs(11, 4.8), side = q.filter(x => Math.abs(x) > 4);
      wall(k, l, 6.6, [...side.map(x => win(x, 1.7, 2.2, 3, { mull: [3, 3] })), { x: 0, y: 1.3, w: 3.8, h: 4.9, fill: 'door', reveal: 1, mull: [2, 3] }]);
      const slots = q.map(x => win(x, 6.5, 2.4, 1.7, { mull: [4, 2] }));
      k.mat('marble', M).at(0, 6.6, 0, () => { wall(k, l, 11.2, slots); if (!L) k.trims(slots, { mat: 'marble', tint: TR, w: .18, d: .1, head: true });
        if (L < 2) { k.mat('marble', TR).solid(false); for (const x of q) { k.box(3.4, .2, .16, x, 1.3, .08, 'b'); k.box(3.4, .2, .16, x, 6, .08, 'b'); for (const s of [-1, 1]) k.box(.2, 4.5, .16, x + s * 1.6, 1.5, .08, 'b'); } k.solid(true); } });
      if (L < 2) { for (const [x, s] of [[-13, NAMES.slice(0, 6)], [13, NAMES.slice(6)]]) k.at(x, 16.3, .1, () => k.text(s.join('     '), { size: .46, color: '#6f6a5c' }));
        // the entrance: carved surround, bracketed cornice and name
        k.mat('granite', '#d0c8bd').solid(false); for (const s of [-1, 1]) { k.box(.8, 5.2, .5, s * 2.35, 1.3, .25, 'b'); k.box(.5, 1, .9, s * 2.35, 5.9, .45, 'b'); } k.box(6.6, .55, 1.2, 0, 6.85, .6, 'b'); k.box(5.6, .6, .5, 0, 6.25, .25, 'b'); k.solid(true);
        k.at(0, 7.12, 1.23, () => k.text('CORCORAN GALLERY OF ART', { size: .27, color: '#4d473d' })); }
      k.mat('granite', '#b8b0a5').at(0, 0, 2.6, () => k.steps(9, 9, .145, .36)); k.box(9, 2.8, 2.6, 0, -1.5, 1.3, 'd');
      // the two bronze lions
      for (const s of [-1, 1]) { k.mat('granite', G).box(1.7, 3, 3.6, s * 5.4, -1.2, 2.6, 'd'); k.box(1.9, .2, 3.8, s * 5.4, 1.8, 2.6);
        if (L < 2) k.at(s * 5.4, 2, 2.4, () => { k.mat('bronze', '#4d5b49').solid(false); k.limb([0, .45, -1.1], [0, .55, .3], .42, .46); k.limb([0, .6, .35], [0, 1.25, .75], .45, .3); k.ellipsoid(.45, .5, .4, { y: 1.35, z: .7, seg: 10 }); k.ellipsoid(.26, .26, .3, { y: 1.35, z: 1.05, seg: 8 }); for (const d of [-1, 1]) { k.limb([d * .28, .7, .5], [d * .3, .15, 1.0], .18, .12, 8); k.limb([d * .3, .14, 1.0], [d * .3, .14, 1.55], .13, .12, 8); k.limb([d * .42, .5, -.9], [d * .5, .15, -.2], .24, .13, 8); } k.tube([[0, .4, -1.45], [.55, .15, -1.2], [.65, .12, -.4]], .07, 6); k.solid(true); });
        k.light(s * 5.4, 0, 7, { r: 10 }); }
    }); else face(k, a, b, l => stone(l, { upper: i >= 4 && i <= 7 ? 'tall' : 'slot' }));
  }
  // engaged Ionic columns round the New York Avenue hemicycle
  for (let i = 4; i <= 8; i++) { const a = OUT[i], b = OUT[i + 1]; if (i === 8) break; face(k, a, b, l => { k.mat('marble', TR).at(-l / 2, 7.3, .25, () => col(k, { h: 9.4, r: .42, order: 'ionic' })); }); }
  face(k, OUT[7], OUT[8], l => k.mat('marble', TR).at(l / 2, 7.3, .25, () => col(k, { h: 9.4, r: .42, order: 'ionic' })));
  // granite water table, belt course, frieze and cornice
  k.mat('granite', G).sweep([[0, -1.5], [.3, -1.5], [.3, 1.1], [0, 1.2]], OUT);
  k.sweep([[0, 6.3], [.3, 6.4], [.35, 6.9], [0, 7]], OUT);
  k.mat('marble', TR).sweep([[.02, 15.35], [.2, 15.4], [.2, 15.65], [.02, 15.7]], OUT);
  k.sweep([[.02, 16.9], [.18, 17], [.18, 17.6], [.35, 17.7], [.4, 17.95], [1, 18.2], [1.05, 18.6], [.2, 18.75], [.2, 20], [-.35, 20], [-.35, 18.6]], OUT);
  k.mat('roof'); flat(k, OUT, 19.1);
  // cresting along the parapet
  if (L === 0) for (let i = 0; i < OUT.length; i++) face(k, OUT[i], OUT[(i + 1) % OUT.length], l => { k.mat('copper', COP).solid(false); const n = Math.floor(l / 1.3); for (let j = 0; j < n; j++) k.ellipsoid(.18, .34, .1, { x: (j - (n - 1) / 2) * 1.3, y: 20.3, z: .02, seg: 6 }); k.solid(true); });
  // ---- copper hipped roofs with long skylights over the galleries
  const hipped = (x, z, w, d, h = 5, sky = true) => { k.mat('copper', COP).at(x, 19.12, z, () => k.hip(w, d, h, { over: 0, run: Math.min(w, d) / 2 * .85 })); if (sky) { const run = Math.min(w, d) / 2 * .85; k.mat('glass', '#8aa3a8').box(Math.max(.6, w - 2 * run - .3), .45, Math.max(.6, d - 2 * run - .3), x, 19 + h, z); } };
  hipped(4.8, -3, 52.6, 13, 5.2); hipped(-24.3, -43, 11.6, 76, 4.4); hipped(3, -30, 40, 26, 4.6); hipped(36, -20, 14, 30, 3.6, false); hipped(10, -60, 30, 28, 4.4); hipped(13, -80, 16, 14, 3);
}
