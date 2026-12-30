// Dupont Circle Fountain (1921), Daniel Chester French and Henry Bacon: white marble tazza on a three-sided shaft carved with the Sea, the Wind and the Stars.
import { Kit } from '../src/kit/kit.mjs';
import { oval, lamp } from './jackson.mjs';
import { statue, sheet } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI, TAU = PI * 2, { sin, cos } = Math;
export const meta = { name: 'Dupont Circle Fountain', x: -710.55, z: -2237.7, front: 180, glow: .45, replaces: ['b4804', 'b8901'], lod: [60, 420], clear: oval(18.6, 18.6, 24),
  info: 'The 1921 marble fountain by sculptor Daniel Chester French and architect Henry Bacon honours Rear Admiral Samuel Francis du Pont with figures of the Sea, the Stars and the Wind.' };
const M = '#e4e1d8';
// ground heights from the lidar survey every 11.25 degrees at the chess tables, the benches and the lamps, so nothing floats or sinks
const G = { 13.7: [-0.81, -0.87, -0.88, -0.9, -0.93, -0.94, -0.96, -0.95, -0.94, -0.92, -0.9, -0.86, -0.85, -0.83, -0.8, -0.79, -0.77, -0.74, -0.71, -0.69, -0.65, -0.65, -0.66, -0.69, -0.7, -0.69, -0.71, -0.74, -0.77, -0.78, -0.79, -0.79], 17.3: [-0.79, -0.84, -0.89, -0.91, -0.8, -0.95, -0.98, -0.91, -0.89, -0.84, -0.82, -0.8, -0.82, -0.82, -0.79, -0.68, -0.68, -0.67, -0.66, -0.62, -0.59, -0.59, -0.61, -0.59, -0.62, -0.62, -0.66, -0.66, -0.72, -0.75, -0.73, -0.78], 20.2: [-0.68, -0.7, -0.96, -0.79, -0.79, -0.8, -1.02, -0.85, -0.82, -0.75, -0.71, -0.66, -0.66, -0.79, -0.61, -0.57, -0.5, -0.48, -0.62, -0.46, -0.41, -0.41, -0.57, -0.34, -0.36, -0.38, -0.41, -0.48, -0.55, -0.75, -0.64, -0.66] };
const BR = 17.3;
const gy = (r, a) => { const T = G[r], t = ((a / TAU) % 1 + 1) % 1 * 32, i = Math.floor(t), f = t - i; return T[i % 32] * (1 - f) + T[(i + 1) % 32] * f; };
/** the long curved slatted park bench that rings the plaza, facing the middle */
function arcBench(k, r, a0, a1) {
  const L = k.lod, n = Math.max(2, Math.round((a1 - a0) * r / (L ? 3 : 1.5))), at = q => { return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [sin(a) * q, cos(a) * q]; }); };
  const slat = (q, y, w, h) => { const o = at(q); k.sweep([[w / 2, y], [w / 2, y + h], [-w / 2, y + h], [-w / 2, y], [w / 2, y]], o, { closed: false }); }, y = gy(BR, (a0 + a1) / 2);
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
/** ground of the game under the apron, every 15 degrees from south through east, 0 = terrain at the centre. The laser points of 2018 lie up to 20 cm lower on the south side; the apron follows the game's ground so that it does not show through. */
const A7 = [-0.2, -0.25, -0.27, -0.26, -0.28, -0.34, -0.38, -0.43, -0.41, -0.42, -0.46, -0.49, -0.48, -0.47, -0.45, -0.46, -0.34, -0.24, -0.24, -0.24, -0.32, -0.28, -0.26, -0.22], A8 = [-0.34, -0.36, -0.38, -0.44, -0.45, -0.51, -0.55, -0.59, -0.56, -0.58, -0.57, -0.61, -0.62, -0.6, -0.59, -0.57, -0.39, -0.3, -0.32, -0.33, -0.45, -0.4, -0.38, -0.36], A9 = [-0.55, -0.51, -0.5, -0.59, -0.63, -0.67, -0.69, -0.72, -0.72, -0.74, -0.67, -0.69, -0.67, -0.69, -0.66, -0.62, -0.44, -0.35, -0.39, -0.42, -0.53, -0.52, -0.49, -0.5];
const round24 = A => a => { const t = (a / TAU % 1 + 1) % 1 * 24, i = Math.floor(t), f = t - i; return A[i % 24] * (1 - f) + A[(i + 1) % 24] * f; }, high = round24(A7), mid = round24(A8), foot = round24(A9);
const T = -.135; // top of the terrace round the basin (laser 27.77 m, terrain 27.905 m)
const FLIGHTS = [334, 295, 35, 113, 156, 218].map(b => PI - b * PI / 180); // the six flights of steps, 2025 aerial photo
const SPOUTS = [80, 200, 320].map(b => PI - b * PI / 180); // over the pilasters
// what the inscription says where: two stretches read in photos, each centred on its measured bearing
const WORDS = [['THIS MEMORIAL FOUNTAIN REPLACES A STATUE ERECTED BY THE CONGRESS', 'REPLACES', 36], ['SAMUEL FRANCIS DU PONT · REAR-ADMIRAL UNITED STATES NAVY · 1803-1865', 'ADMIRAL', 157]];
/** ring wall between radii r0 < r1, top height y(a), from angle a0 to a1; base far below ground */
function arcRing(k, r0, r1, y0, y1, a0 = 0, a1 = TAU, base = -1.6) {
  const n = Math.max(2, Math.round((a1 - a0) / TAU * (k.lod ? 30 : 84))), P = (r, a, y) => [sin(a) * r, y, cos(a) * r];
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; k.quad(P(r1, a, y1(a)), P(r1, b, y1(b)), P(r0, b, y0(b)), P(r0, a, y0(a))); k.quad(P(r1, a, base), P(r1, b, base), P(r1, b, y1(b)), P(r1, a, y1(a))); k.quad(P(r0, b, base), P(r0, a, base), P(r0, a, y0(a)), P(r0, b, y0(b))); }
}
/** Terrace: a level ring at the basin, a cobbled apron sloping down to a kerb, and six flights of steps between low sloping cheeks. */
function terrace(k) {
  const L = k.lod, R0 = 6.97, R1 = 9.0, R2 = 9.3, kerb = a => foot(a) + .1, one = v => () => v;
  k.mat('concrete', '#b9b5a8'); arcRing(k, 5.2, R0, one(T), one(T));
  arcRing(k, R1, R2, kerb, kerb);
  k.mat('granite', '#a9a79f'); const in7 = a => Math.min(T - .07, high(a) + .03); arcRing(k, R0 - .02, 8, in7, a => mid(a) + .045); arcRing(k, 8, R1, a => mid(a) + .045, a => kerb(a) - .015);
  if (L === 2) return;
  for (const a of FLIGHTS) k.at(0, 0, 0, a, () => { const top = T, bot = kerb(a), n = 4, h = (top - bot) / n, d = (R1 - R0) / 3.2;
    k.mat('concrete', '#b3aea1'); for (let i = 1; i < n; i++) k.box(2.1, 1.6 + top - h * i, d * (i < n - 1 ? 1 : 1.2) + .02, 0, -1.6, R0 - .02 + d * (i - 1) + d * (i < n - 1 ? .5 : .6));
    k.mat('concrete', '#bcb8ab'); for (const s of [1, -1]) { const x0 = s * 1.15 - .1, x1 = s * 1.15 + .1, A = [R0 - .12, top + .015], B = [R0 + .35, top + .015], C = [R1 - .02, bot + .1], D = [R1 + .02, bot - .4]; const pr = [[A[0], -1.6], A, B, C, D, [R1 + .02, -1.6]];
      for (let i = 1; i < pr.length - 1; i++) { const p = pr[i], q = pr[i + 1]; k.quad([x0, p[1], p[0]], [x0, q[1], q[0]], [x1, q[1], q[0]], [x1, p[1], p[0]]); }
      k.poly(pr.slice().reverse().map(([z, y]) => [x1, y, z]).reverse()); k.poly(pr.map(([z, y]) => [x0, y, z]).reverse()); } });
}
export function build(k) {
  const L = k.lod, n = L ? 28 : 72;
  // Sizes: laser survey 2018 (terrace 27.77 m, basin rim 28.25 m, bowl rim 32.65 m above sea level) and the 2025 aerial photo; proportions of shaft and foot from photos
  k.at(0, T, 0, () => {
    // low basin with its inscribed wall; people sit on the rim
    k.mat('marble', M);
    k.lathe([[5.46, -.4], [5.46, .06], [5.4, .1], [5.4, .36], [5.44, .39], [5.46, .42], [5.46, .48], [5.42, .5], [4.86, .5], [4.8, .46], [4.8, -.05]], { seg: 72 });
    k.mat('concrete', '#b7ab93'); k.prism(oval(4.82, 4.82, n), -.3, -.04, { walls: false });
    k.mat('water', '#4f6d6c'); k.prism(oval(4.82, 4.82, n), -.2, .3, { walls: false });
    if (L === 0) for (const [t, w0, b] of WORDS) { const W = c => c === ' ' ? .1 : 'I·1-'.includes(c) ? .085 : 'MW'.includes(c) ? .185 : .14, w = q => [...q].reduce((p, c) => p + W(c), 0), i = t.indexOf(w0); let u = (PI - b * PI / 180) * 5.42 - w(t.slice(0, i)) - w(w0) / 2;
      for (const c of t) { const a = (u + W(c) / 2) / 5.42; u += W(c); if (c !== ' ') k.at(sin(a) * 5.415, .235, cos(a) * 5.415, a, () => k.text(c, { size: .14, color: '#8b8577' })); } }
    // round foot and three-sided shaft with a pilaster on each corner
    k.mat('marble', M);
    k.lathe([[1.26, -.2], [1.26, .52], [1.2, .62], [1.02, .7], [.9, .8], [.86, .92], [0, .92]], { seg: 48 });
    const S = PI - 140 * PI / 180, tri = (r, c) => { const p = []; for (let i = 0; i < 3; i++) { const a = S + i * TAU / 3 + PI / 3; for (const s of [-1, 1]) p.push([sin(a) * r + cos(a) * c * s, cos(a) * r - sin(a) * c * s]); } return p; };
    if (L < 2) { k.prism(tri(.62, .16), .92, 3.45); k.prism(tri(.36, .4), .92, 3.45); for (let i = 0; i < 3; i++) k.at(0, 0, 0, S + i * TAU / 3 + PI / 3, () => { k.box(.5, .13, .36, 0, .92, .62); k.box(.44, .09, .31, 0, 1.05, .62); k.box(.38, 2.1, .26, 0, 1.14, .62); k.box(.44, .08, .31, 0, 3.22, .62); k.box(.5, .2, .36, 0, 3.3, .62); if (!L) { k.box(.24, 1.8, .02, 0, 1.3, .76); } }); } else k.cylinder(.74, 2.6, { y: .92, seg: 8 });
    k.lathe([[.84, 3.44], [.87, 3.5], [.84, 3.56], [.84, 3.82], [.9, 3.87], [.86, 3.91]], { seg: 48 });
    // the upper bowl, with three spouts over the pilasters
    k.lathe([[.84, 3.88], [1.15, 3.97], [1.55, 4.18], [1.84, 4.45], [2.0, 4.72], [2.05, 4.8], [2.06, 4.87], [2.0, 4.89], [1.9, 4.84], [1.4, 4.55], [.6, 4.45], [.2, 4.45]], { seg: 72 });
    for (const a of SPOUTS) k.at(0, 0, 0, a, () => { k.limb([0, 4.1, 1.35], [0, 4.62, 2.04], .1, .2, L ? 6 : 12); k.box(.46, .1, .34, 0, 4.68, 2.06); for (const s of [1, -1]) k.box(.08, .24, .4, s * .2, 4.72, 2.03); });
    k.mat('water', '#4f6d6c'); k.prism(oval(1.9, 1.9, n), 4.4, 4.79, { walls: false });
    k.mat('marble', M).lathe([[.2, 4.45], [.17, 4.8], [.22, 4.88], [0, 4.92]], { seg: 16 });
    const P = { ...PATINA.marble, mat: 'castiron', base: '#e6e1d4', hollow: '#6d6452', rain: '#f0ece2', amt: .75 };
    // the Sea looks south-east (140 degrees), the Wind north-north-east, the Stars west
    [[0, 20], [1, 140], [2, 260]].forEach(([i, b]) => k.at(0, 0, 0, PI - b * PI / 180, () => k.at(0, .92, .5, () => { k.mat('marble', M).solid(true); if (L < 2) k.box(.86, .14, .6, 0, 0, 0); k.solid(false); k.at(0, .14, .03, () => { k.scale(1.2); statue(k, FIG[i], { tris: 6000, cell: .014, patina: P }); }); })));
    // water leaves the bowl only at the three spouts
    if (L < 2) { k.mat('paint', '#e9f2f4').solid(false); for (const a of SPOUTS) k.at(0, 0, 0, a, () => { for (let j = 0; j < (L ? 1 : 7); j++) { const x = (j - 3) * .045, w = .006 + .004 * (j % 3); k.tube([[x, 4.79, 2.15], [x * 1.05, 4.72, 2.27], [x * 1.15, 3.6 - .2 * (j % 2), 2.42], [x * 1.4, .31, 2.52]], w, 4); } if (!L) k.at(0, 0, 2.52, () => k.lathe([[.26, .315], [.14, .35], [0, .36]], { seg: 8 })); }); }
  });
  k.solid(true); terrace(k);
  if (L === 2) return;
  // long benches where the 2025 aerial photo shows them (bearings from, to)
  for (const [b0, b1] of [[352, 364], [368, 381], [41, 73], [74, 105], [123, 143], [168, 205], [227, 278], [304, 319]]) { const a0 = PI - b1 * PI / 180, a1 = PI - b0 * PI / 180, m = Math.max(1, Math.round((a1 - a0) / .42)); for (let j = 0; j < m; j++) arcBench(k, BR, a0 + (a1 - a0) * j / m + .006, a0 + (a1 - a0) * (j + 1) / m - .006); }
  for (let i = 0; i < 6; i++) { const a = PI * .46 + i * .125, r = 13.7, y = gy(r, a); k.at(sin(a) * r, y - .03, cos(a) * r, a, () => { k.mat('concrete', '#a9a498'); k.lathe([[.3, 0], [.3, .06], [.12, .12], [.12, .68]], { seg: 12 }); k.box(.78, .08, .78, 0, .68); for (const s of [1, -1]) k.at(0, 0, s * .74, () => k.cylinder(.19, .46, { seg: 12 })); if (!L) { k.mat('marble', '#e2ddcf').box(.5, .012, .5, 0, .761, 0, 'd'); k.mat('paint', '#3b3936').solid(false); for (let p = 0; p < 8; p++) for (let q = p % 2; q < 8; q += 2) { const x = (p - 3.5) * .058, z = (q - 3.5) * .058; k.quad([x - .029, .794, z + .029], [x + .029, .794, z + .029], [x + .029, .794, z - .029], [x - .029, .794, z - .029]); } k.solid(true); } }); }
  // lamps in the planted ring behind the benches (2025 aerial photo)
  for (const b of [46, 134.5, 225, 271, 314, 356]) { const a = PI - b * PI / 180; lamp(k, sin(a) * 20.2, gy(20.2, a) - .03, cos(a) * 20.2, 3.8); }
  k.light(0, 0, 7, { r: 12, color: '#e8f0ff' }); k.light(0, 0, -7, { r: 12, color: '#e8f0ff' });
}
