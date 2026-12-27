// Dupont Circle Fountain (1921), Daniel Chester French and Henry Bacon: white marble tazza on a three-sided shaft carved with the Sea, the Wind and the Stars.
import { Kit } from '../src/kit/kit.mjs';
import { oval, lamp } from './jackson.mjs';
import { statue, sheet, joint } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI, TAU = PI * 2, { sin, cos } = Math;
export const meta = { name: 'Dupont Circle Fountain', x: -710.55, z: -2237.7, front: 180, glow: .45, replaces: ['b4804', 'b8901'], lod: [60, 420], clear: oval(17.4, 17.4, 24),
  info: 'The 1921 marble fountain by sculptor Daniel Chester French and architect Henry Bacon honours Rear Admiral Samuel Francis du Pont with figures of the Sea, the Stars and the Wind.' };
const M = '#e4e1d8';
// ground heights from the lidar survey every 11.25 degrees at the chess tables and at the benches, so nothing floats or sinks
const G = { 13.7: [-0.81, -0.87, -0.88, -0.9, -0.93, -0.94, -0.96, -0.95, -0.94, -0.92, -0.9, -0.86, -0.85, -0.83, -0.8, -0.79, -0.77, -0.74, -0.71, -0.69, -0.65, -0.65, -0.66, -0.69, -0.7, -0.69, -0.71, -0.74, -0.77, -0.78, -0.79, -0.79], 16.2: [-0.82, -0.88, -0.9, -0.93, -0.93, -0.97, -0.98, -0.94, -0.95, -0.91, -0.9, -0.86, -0.86, -0.86, -0.81, -0.79, -0.7, -0.65, -0.69, -0.63, -0.63, -0.61, -0.62, -0.61, -0.64, -0.7, -0.69, -0.72, -0.74, -0.77, -0.79, -0.79] };
const gy = (r, a) => { const T = G[r], t = ((a / TAU) % 1 + 1) % 1 * 32, i = Math.floor(t), f = t - i; return T[i % 32] * (1 - f) + T[(i + 1) % 32] * f; };
/** the long curved slatted park bench that rings the plaza, facing the middle */
function arcBench(k, r, a0, a1) {
  const L = k.lod, n = Math.max(2, Math.round((a1 - a0) * r / (L ? 3 : 1.5))), at = q => { return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [sin(a) * q, cos(a) * q]; }); };
  const slat = (q, y, w, h) => { const o = at(q); k.sweep([[w / 2, y], [w / 2, y + h], [-w / 2, y + h], [-w / 2, y], [w / 2, y]], o, { closed: false }); }, y = gy(16.2, (a0 + a1) / 2);
  k.mat('wood', '#3f574b').solid(true);
  if (L) { slat(r - .1, y + .4, .46, .05); slat(r + .17, y + .52, .05, .36); } else { for (let i = 0; i < 4; i++) slat(r - .27 + i * .115, y + .43 - i * .008, .095, .035); for (let i = 0; i < 4; i++) slat(r + .15 + i * .03, y + .52 + i * .105, .03, .08); }
  if (!L) { k.mat('iron', '#23292a'); const m = Math.max(2, Math.round((a1 - a0) * r / 2.4)); for (let i = 0; i <= m; i++) { const a = a0 + .02 / r + (a1 - a0 - .04 / r) * i / m; k.at(sin(a) * r, y, cos(a) * r, a + PI, () => { k.box(.05, .42, .05, 0, -.02, .25); k.box(.05, .05, .52, 0, .37, .02); k.limb([0, 0, -.12], [0, .92, -.27], .026, .022, 5); if (true) { k.box(.05, .2, .045, 0, .42, .27); k.box(.055, .04, .44, 0, .62, .08); } }); } }
}
/** cloth thrown up behind a figure like a sail */
const sail = (S, s) => sheet(S, [[[s * .1, 1.86, -.12], [s * .42, 1.72, .02], [s * .56, 1.35, .06]], [[s * .1, 1.4, -.16], [s * .42, 1.2, -.04], [s * .5, .95, .06]], [[s * .1, .9, -.12], [s * .3, .72, .06], [s * .34, .6, .16]]], { n: 9, r: .03, k: .05, fold: .008 });
const long = (S, x0, x1, y0, z, n = 6) => sheet(S, [[[x0, y0, z], [x1, y0, z]], [[x0 * 1.05, y0 * .5, z + .03], [x1 * 1.05, y0 * .5, z + .02]], [[x0 * 1.15, .03, z + .1], [x1 * 1.15, .03, z + .08]]], { n, r: .036, k: .035, fold: .022 });
const FIG = [
  // the Wind: a nude youth with a billowing sail, a conch at his shoulder and a ship at his feet
  S => { S.k = .03; const o = { coat: 'nude', footR: [-.13, 0, .1], footL: [.12, 0, -.06], R: [.12, .92, .3], Rp: [-1, -.4, .5], L: [.36, 1.55, .1], Lp: [1, -.2, .4], hd: { hair: 'long', yaw: -.6, pitch: .1 }, twist: -.12, bend: .06 }; personX(S, o); sail(S, -1); sheet(S, [[[.02, 1.0, .16], [.22, 1.02, .1]], [[-.05, .62, .22], [.26, .6, .2]], [[-.12, .3, .26], [.3, .28, .22]]], { n: 8, r: .035, k: .045, fold: .01 }); sheet(S, [[[.3, 1.6, .05], [.38, 1.62, .0]], [[.36, 1.38, .02], [.5, 1.4, -.02]], [[.4, 1.15, .06], [.6, 1.22, .02]]], { n: 5, r: .025, k: .03, fold: .014 });
    S.rope([[.3, 1.6, .14], [.38, 1.62, .17], [.45, 1.56, .16]], [.03, .055, .03], .02); S.rope([[-.12, .1, .3], [.06, .07, .36], [.26, .12, .3]], [.03, .075, .04], .02); S.box(.08, .12, .32, .19, .02, .09, .01, .02); },
  // the Sea: robed, a ship in the crook of her arm, a gull at her shoulder and a dolphin at her feet
  S => { personX(S, { coat: 'robe', woman: true, bareArms: true, footR: [-.1, 0, .06], footL: [.1, 0, -.02], R: [.02, 1.13, .28], Rp: [-1, -.5, .2], L: [.3, 1.62, .16], Lp: [1, -.6, .2], hd: { hair: 'woman', pitch: .22, yaw: -.25 }, seed: 3 }); long(S, -.3, -.2, 1.2, .02, 4); long(S, .22, .32, 1.35, -.02, 4);
    S.at(-.12, 1.17, .27, 0, .15, -.1, () => { S.box(0, 0, 0, .24, .035, .05, .02, .01); S.cap([-.24, .02, 0], [-.31, .09, 0], .03, .012, .02); S.cap([.22, .02, 0], [.27, .08, 0], .032, .015, .02); }); S.rope([[.18, 1.62, .12], [.28, 1.7, .16], [.36, 1.72, .1]], [.02, .05, .02], .01); S.rope([[.26, 1.72, .12], [.12, 1.86, .02], [-.02, 1.84, -.06]], [.03, .04, .015], .02);
    S.rope([[.02, .1, .34], [.2, .12, .32], [.3, .3, .24], [.24, .5, .18], [.3, .62, .14]], [.07, .095, .075, .045, .02], .02); S.cap([.3, .6, .14], [.42, .58, .14], .03, .01, .02); S.cap([.3, .6, .14], [.24, .72, .12], .03, .01, .02); },
  // the Stars: a nude woman, one arm over her head, holding a globe
  S => { personX(S, { coat: 'nude', woman: true, bareArms: true, footR: [-.06, 0, .06], footL: [.02, .02, .16], hips: .95, R: [-.02, 1.88, .02], Rp: [-1, .3, .3], L: [.2, 1.36, .25], Lp: [1, -.8, .1], hd: { hair: 'woman', pitch: .35, yaw: .35 }, bend: -.03 }); S.ball([.24, 1.44, .2], .1, .01); long(S, -.32, -.14, 1.5, -.06, 6); long(S, .16, .36, 1.3, -.04, 6); sheet(S, [[[-.26, 1.72, .0], [-.34, 1.74, -.04]], [[-.22, 1.5, .04], [-.36, 1.5, -.02]], [[-.24, 1.2, .02], [-.36, 1.2, -.04]]], { n: 5, r: .028, k: .03, fold: .015 }); sheet(S, [[[.05, 1.02, .1], [.2, 1.1, .1]], [[.12, .7, .14], [.26, .72, .08]], [[.16, .2, .12], [.34, .2, .06]]], { n: 5, r: .03, k: .035, fold: .018 }); S.ell(-.02, .06, .14, .2, .07, .12, .03); S.rope([[-.1, 1.8, .02], [-.02, 1.9, -.02], [.1, 1.84, -.06]], [.03, .045, .03], .03); }];
import { person as personX } from './_figures.mjs';
export function build(k) {
  const L = k.lod, n = L ? 28 : 72;
  // great round basin with its inscribed wall
  k.mat('marble', M);
  k.lathe([[5.75, -1.6], [5.75, .02], [5.6, .1], [5.42, .14], [5.36, .24], [5.36, .66], [5.42, .7], [5.5, .76], [5.5, .86], [5.44, .92], [4.72, .92], [4.66, .84], [4.66, .2]], { seg: 72 });
  k.mat('water', '#4f6d6c'); k.prism(oval(4.68, 4.68, n), -.2, .72, { walls: false });
  if (L === 0) { // cut letter by letter round the outer wall
    const T = 'THIS MEMORIAL FOUNTAIN REPLACES A STATUE ERECTED BY THE CONGRESS IN RECOGNITION OF SAMUEL FRANCIS DU PONT · REAR ADMIRAL UNITED STATES NAVY · 1803 – 1865', W = c => c === ' ' ? .085 : 'I·'.includes(c) ? .085 : 'MW'.includes(c) ? .185 : .145; let u = -.72 * 5.45 - 5;
    for (const c of T) { const w = W(c), a = (u + w / 2) / 5.45; u += w; if (c !== ' ') k.at(sin(a) * 5.43, .45, cos(a) * 5.43, a, () => k.text(c, { size: .15, color: '#8b8577' })); } }
  // round foot and three-sided shaft with a pilaster on each corner
  k.mat('marble', M);
  k.lathe([[2.0, .2], [2.0, .78], [1.92, .84], [1.5, .9], [1.5, 1.12], [1.42, 1.18], [0, 1.18]], { seg: 48 });
  const tri = (r, c) => { const p = []; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 3; for (const s of [-1, 1]) p.push([sin(a) * r + cos(a) * c * s, cos(a) * r - sin(a) * c * s]); } return p; };
  if (L < 2) { k.prism(tri(.82, .2), 1.18, 3.72); k.prism(tri(.5, .5), 1.18, 3.5); for (let i = 0; i < 3; i++) k.at(0, 0, 0, i * TAU / 3 + PI / 3, () => { k.box(.62, .14, .5, 0, 1.18, .88); k.box(.54, .1, .42, 0, 1.32, .88); k.box(.46, 2.06, .34, 0, 1.4, .88); k.box(.54, .08, .42, 0, 3.4, .88); k.box(.6, .2, .48, 0, 3.52, .88); if (!L) for (const s of [-1, 0, 1]) k.box(.05, 1.85, .03, s * .13, 1.5, 1.045); }); } else k.cylinder(.95, 2.54, { y: 1.18, seg: 8 });
  k.lathe([[1.2, 3.68], [1.24, 3.76], [1.18, 3.84], [1.1, 3.88]], { seg: 48 });
  // the upper bowl
  k.lathe([[1.05, 3.8], [1.45, 3.92], [2.1, 4.16], [2.6, 4.42], [2.82, 4.6], [2.92, 4.66], [2.95, 4.74], [2.92, 4.84], [2.8, 4.87], [2.66, 4.76], [2.1, 4.55], [1.0, 4.4], [.35, 4.4]], { seg: 72, rFn: L ? undefined : t => 1 + .01 * cos(t * 48) });
  k.mat('water', '#4f6d6c'); k.prism(oval(2.72, 2.72, n), 4.4, 4.77, { walls: false });
  k.mat('marble', M).lathe([[.34, 4.4], [.26, 4.74], [.34, 4.86], [.2, 4.93], [0, 4.95]], { seg: 20 });
  const P = { ...PATINA.marble, mat: 'castiron', base: '#e6e1d4', hollow: '#6d6452', rain: '#f0ece2', amt: .75 };
  FIG.forEach((f, i) => k.at(0, 0, 0, i * TAU / 3, () => k.at(0, 1.18, .82, () => { k.mat('marble', M).solid(true); if (L < 2) k.box(1.0, .12, .8, 0, 0, -.02); k.solid(false); k.at(0, .12, .04, () => { k.scale(1.24); statue(k, f, { tris: 6000, cell: .014, patina: P }); }); })));
  // water slipping over the rim in thin curtains
  if (L < 2) { k.mat('paint', '#e9f2f4').solid(false); k.ring(12, 0, i => { for (let j = 0; j < (L ? 1 : 5); j++) { const x = (j - 2) * .055, w = .005 + .003 * ((i * 7 + j * 3) % 3); k.tube([[x, 4.86, 2.86], [x * 1.05, 4.74, 3.02], [x * 1.1, 3.6 - .2 * (j % 2), 3.12], [x * 1.3, .73, 3.18]], w, 4); } if (!L) k.lathe([[.16, .735], [.1, .76], [0, .77]], { seg: 8 }); }, { start: PI / 12 }); }
  // plaza: concrete paving, marble kerb, the ring of long benches, chess tables, lamps
  k.solid(true);
  k.mat('granite', '#b9b6af').lathe([[6.45, -1.6], [6.45, -.12], [6.38, -.06], [5.7, -.02]], { seg: 72 });
  if (L === 2) return;
  const gaps = [0, PI * .38, PI * .76, PI * 1.22, PI * 1.68]; gaps.forEach((g, i) => { const h = (i + 1 < gaps.length ? gaps[i + 1] : gaps[0] + TAU), a0 = g + .2, a1 = h - .2, m = Math.max(1, Math.round((a1 - a0) / .42)); for (let j = 0; j < m; j++) arcBench(k, 16.2, a0 + (a1 - a0) * j / m + .012, a0 + (a1 - a0) * (j + 1) / m - .012); });
  for (let i = 0; i < 6; i++) { const a = PI * .46 + i * .125, r = 13.7, y = gy(r, a); k.at(sin(a) * r, y - .03, cos(a) * r, a, () => { k.mat('concrete', '#a9a498'); k.lathe([[.3, 0], [.3, .06], [.12, .12], [.12, .68]], { seg: 12 }); k.box(.78, .08, .78, 0, .68); for (const s of [1, -1]) k.at(0, 0, s * .74, () => k.cylinder(.19, .46, { seg: 12 })); if (!L) { k.mat('marble', '#e2ddcf').box(.5, .012, .5, 0, .761, 0, 'd'); k.mat('paint', '#3b3936').solid(false); for (let p = 0; p < 8; p++) for (let q = p % 2; q < 8; q += 2) { const x = (p - 3.5) * .058, z = (q - 3.5) * .058; k.quad([x - .029, .794, z + .029], [x + .029, .794, z + .029], [x + .029, .794, z - .029], [x - .029, .794, z - .029]); } k.solid(true); } }); }
  for (const a of [PI * .19, PI * .57, PI * .99, PI * 1.45, PI * 1.84]) lamp(k, sin(a) * 14.9, gy(16.2, a), cos(a) * 14.9, 3.8);
  k.light(0, 0, 7, { r: 12, color: '#e8f0ff' }); k.light(0, 0, -7, { r: 12, color: '#e8f0ff' });
}
