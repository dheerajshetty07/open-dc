// Clark Mills's equestrian Andrew Jackson (1853). Also exports the statuary helpers used by the other squares and circles.
import { Kit } from '../src/kit/kit.mjs';
import { equestrian, wear } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI, TAU = PI * 2;
export const BRONZE = '#465244', VERDIGRIS = '#4d6b5c', MARBLE = '#d9d6cd', GRANITE = '#a9a7a2';

// ---------------- shared helpers
/** rectangular moulded block: stack of [w, d, y] sections (bottom to top), closed on top */
export function stack(k, sec) {
  const cor = (w, d, y) => [[-w / 2, y, d / 2], [w / 2, y, d / 2], [w / 2, y, -d / 2], [-w / 2, y, -d / 2]];
  for (let i = 0; i + 1 < sec.length; i++) { const A = cor(...sec[i]), B = cor(...sec[i + 1]); for (let s = 0; s < 4; s++) { const t = (s + 1) % 4; k.quad(A[s], A[t], B[t], B[s]); } }
  const T = cor(...sec[sec.length - 1]); k.quad(T[0], T[1], T[2], T[3]);
}
/** ground height relative to the anchor from a radial table [[r, y], ...] */
export const radial = tab => r => { if (r <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (r <= tab[i][0]) { const [a, p] = tab[i - 1], [b, q] = tab[i]; return p + (q - p) * (r - a) / (b - a); } return tab[tab.length - 1][1]; };
export const oval = (rx, rz, n) => Array.from({ length: n }, (_, i) => [Math.sin(i / n * TAU) * rx, Math.cos(i / n * TAU) * rz]);
/** iron fence round an oval, following the ground */
export function ovalFence(k, rx, rz, yr, { h = 1.1, n = 40, gap = .17 } = {}) {
  if (k.lod === 2) return; k.keep(() => { k.mat('iron').solid(true); const p = oval(rx, rz, k.lod ? 24 : n);
    p.forEach((a, i) => { const b = p[(i + 1) % p.length]; const y = yr(Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); k.at(0, y - .05, 0, () => k.fence([a, b], { h, gap, post: 4 })); });
    if (k.lod === 0) p.forEach(a => { const y = yr(Math.hypot(...a)); k.at(a[0], y - .05 + h * 1.06, a[1], () => k.lathe([[.05, 0], [.07, .06], [0, .2]], { seg: 6 })); }); });
}
/** planted ring between radii r0..r1 (x), squashed by sz, following the ground */
export function bed(k, r0, r1, yr, { sz = 1, n = 48, color = '#b8455a', seed = 1, blooms = true } = {}) {
  if (k.lod === 2) return; k.keep(() => { k.solid(false); const m = k.lod ? 20 : n;
    const P = (r, i, dy) => { const t = i / m * TAU, x = Math.sin(t) * r, z = Math.cos(t) * r * sz; return [x, yr(Math.hypot(x, z)) + dy, z]; };
    k.mat('mulch'); for (let i = 0; i < m; i++) { k.quad(P(r0, i, .06), P(r1, i, .06), P(r1, i + 1, .06), P(r0, i + 1, .06)); }
    if (k.lod === 0 && blooms) { let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const N = Math.round((r0 + r1) * 9);
      for (let i = 0; i < N; i++) { const a = i / N * TAU + rnd() * .1, r = r0 + .1 + rnd() * (r1 - r0 - .2), x = Math.sin(a) * r, z = Math.cos(a) * r * sz, y = yr(Math.hypot(x, z)) + .1; k.mat('hedge'); k.ellipsoid(.17, .1, .17, { x, y, z, seg: 6 }); k.mat('flowers', i % 7 < 5 ? color : '#e8d9a0'); k.ellipsoid(.08, .06, .08, { x: x + rnd() * .12 - .06, y: y + .09, z: z + rnd() * .12 - .06, seg: 5 }); } } });
}
/** flat paving ring following the ground */
export function paving(k, r0, r1, yr, { mat = 'plaza', tint, n = 48, sz = 1, dy = .035 } = {}) {
  k.keep(() => { k.mat(mat, tint).solid(false); const m = k.lod ? 24 : n, steps = 3;
    const P = (r, i) => { const t = i / m * TAU, x = Math.sin(t) * r, z = Math.cos(t) * r * sz; return [x, yr(Math.hypot(x, z)) + dy, z]; };
    for (let j = 0; j < steps; j++) { const a = r0 + (r1 - r0) * j / steps, b = r0 + (r1 - r0) * (j + 1) / steps; for (let i = 0; i < m; i++) k.quad(P(a, i), P(b, i), P(b, i + 1), P(a, i + 1)); } });
}
/** DC park bench, facing +z */
export function bench(k, w = 2) {
  if (k.lod === 2) return; k.keep(() => { k.mat('wood', '#3f574b').solid(true); if (k.lod) { k.box(w, .08, .5, 0, .4); k.box(w, .5, .07, 0, .5, -.25); return; }
    for (let i = 0; i < 4; i++) k.box(w, .045, .09, 0, .43, .18 - i * .115); for (let i = 0; i < 4; i++) k.box(w, .085, .035, 0, .52 + i * .11, -.23 - i * .025);
    k.mat('iron'); for (const x of [-w / 2 + .08, 0, w / 2 - .08]) { k.box(.05, .43, .05, x, 0, .18); k.box(.05, .95, .05, x, 0, -.27); k.box(.05, .05, .48, x, .38, -.03); if (x) { k.box(.05, .22, .05, x, .43, .2); k.box(.06, .04, .46, x, .64, -.03); } } });
}
/** ring of benches facing the centre */
export function benchRing(k, r, n, yr, { gaps = [], sz = 1, w = 2, out = false } = {}) {
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU; if (gaps.some(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < .2)) continue; const x = Math.sin(a) * r, z = Math.cos(a) * r * sz; k.at(x, yr(Math.hypot(x, z)), z, out ? a : a + PI, () => bench(k, w)); }
}
/** Washington globe lamp */
export function lamp(k, x, y, z, h = 3.4) {
  if (k.lod === 2) return; k.keep(() => { k.at(x, y, z, () => { k.mat('iron', '#20261f').solid(true); k.lathe([[.2, -.3], [.2, .25], [.1, .45], [.07, h - .5], [.12, h - .4], [.1, h - .3], [0, h - .3]], { seg: 8 }); k.mat('emissive').glow(.9).solid(false); k.lathe([[.1, h - .3], [.24, h - .05], [.22, h + .2], [.08, h + .35]], { seg: 10 }); k.glow(0).mat('iron'); k.lathe([[.16, h + .3], [0, h + .5]], { seg: 8 }); }); }); k.light(x, y + h, z, { r: 9 });
}
/** bronze field gun on a painted carriage with man-high spoked wheels, muzzle towards +z */
export function cannon(k, len = 2.4) {
  k.keep(() => { k.mat('bronze', '#6f7a62').solid(true); const R = .72, L = k.lod;
    k.at(0, R + .2, -len * .4, () => { k.rotX(PI / 2 - .06); k.lathe([[0, -.2], [.06, -.18], [.07, -.12], [.035, -.05], [.17, 0], [.19, .05], [.19, .12], [.165, .16], [.155, len * .42], [.175, len * .44], [.17, len * .48], [.135, len * .5], [.11, len * .9], [.15, len * .94], [.145, len], [.06, len], [0, len - .1]], { seg: 14 }); });
    if (L === 2) { k.mat('iron', '#5c675f'); k.box(1.3, 1.3, .5, 0, 0); return; }
    k.mat('iron', '#5d6860'); k.limb([-.18, R + .1, .1], [-.18, .16, -len * .78], .1, .08, 6); k.limb([.18, R + .1, .1], [.18, .16, -len * .78], .1, .08, 6); k.box(.5, .16, .3, 0, .08, -len * .8); k.box(.42, .1, .6, 0, R * .55, -len * .4);
    for (const s of [1, -1]) { const x = s * .62, n = L ? 12 : 28; k.at(x, R, .05, () => { k.rotZ(-PI / 2); k.lathe([[R - .1, -.045], [R, -.05], [R, .05], [R - .1, .045], [R - .1, -.045]], { seg: n, smooth: false }); k.lathe([[.0, -.14], [.085, -.14], [.12, -.03], [.12, .05], [.075, .17], [0, .17]], { seg: 10 }); });
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.limb([x + s * .03, R + Math.cos(a) * .1, .05 + Math.sin(a) * .1], [x, R + Math.cos(a) * (R - .08), .05 + Math.sin(a) * (R - .08)], .034, .028, L ? 4 : 5); } }
    k.box(1.24, .13, .15, 0, R - .065, .05); });
}

// ---------------- Jackson
export const meta = { name: 'Andrew Jackson Statue', x: -113.5, z: -1112.6, front: 270, glow: .35, replaces: ['b1882'], lod: [60, 420], clear: oval(9.6, 12.6, 16),
  info: "Clark Mills's 1853 bronze of General Andrew Jackson on a rearing horse, the first equestrian statue cast in the United States, ringed by cannon he captured, at the centre of Lafayette Square." };
export function build(k) {
  const yr = radial([[3, 0], [5, -.1], [9, -.45], [12, -.85]]), L = k.lod, M = '#cfcbc0';
  // battered marble pedestal: smooth panels between corner piers, a plain cornice and a mound of rock on top
  k.mat('plaza', '#b9b4a9'); stack(k, [[6.4, 8.4, -1.6], [6.4, 8.4, .1]]);
  k.mat('marble', M); stack(k, [[4.75, 6.75, .1], [4.75, 6.75, .3], [4.6, 6.6, .36]]); stack(k, [[4.3, 6.3, .36], [3.05, 5.05, 2.75]]);
  if (L < 2) for (const sx of [1, -1]) for (const sz of [1, -1]) { const q = (h, y, w) => { const x = sx * (h[0] / 2 - .02), z = sz * (h[1] / 2 - .02); return [[x + sx * .06, y, z + sz * .06], [x - sx * w, y, z + sz * .06], [x - sx * w, y, z - sz * w], [x + sx * .06, y, z - sz * w]]; }, A = q([4.3, 6.3], .36, .62), B = q([3.05, 5.05], 2.75, .5); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; sx * sz > 0 ? k.quad(A[j], A[i], B[i], B[j]) : k.quad(A[i], A[j], B[j], B[i]); } }
  stack(k, [[3.3, 5.3, 2.72], [3.5, 5.5, 2.8], [3.5, 5.5, 3.08], [3.3, 5.3, 3.12]]);
  k.mat('marble', '#dad7ce'); let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; k.solid(false);
  if (L < 2) for (let i = 0; i < (L ? 16 : 70); i++) { const x = (rnd() - .5) * 2.9, z = (rnd() - .5) * 4.9, e = Math.min(1, (1.6 - Math.abs(x)) * 1.1, (2.6 - Math.abs(z)) * .9), r = .2 + rnd() * .2; k.at(x, 3.08 + .24 * e * rnd(), z, rnd() * 6, () => { k.scale(r, .12 + .12 * e, r * .8); k.lathe([[1, -.6], [1.05, .1], [.7, .7], [0, .9]], { seg: 6, smooth: false }); }); } stack(k, [[3.1, 5.1, 3.1], [2.6, 4.5, 3.26], [1.6, 3.2, 3.4]]);
  if (L === 0) { k.at(0, 1.25, 2.86, () => { k.rotX(-.255); k.text('JACKSON', { size: .34, color: '#77736a' }); });
    k.at(-1.88, 1.5, 0, -PI / 2, () => { k.rotX(-.255); ['THE FEDERAL UNION', 'IT MUST BE PRESERVED'].forEach((t, i) => k.at(0, .2 - i * .4, .03, () => k.text(t, { size: .2, color: '#77736a' }))); }); }
  k.at(0, 3.34, .1, () => { k.scale(1.3); equestrian(k, { patina: PATINA.dark, tris: [7800, 6000], h: { gait: 'rear', neck: .35, mane: -1 }, r: { coat: 'tails', epaulettes: true, R: [-.33, 2.36, .3], Rp: [-1, -.4, .3], rd: [0, 1, .2], hd: { yaw: .1 } }, prop: (S, w) => S.at(w[0], w[1] + .1, w[2] + .02, 0, 1.5, 1.0, () => wear(S, 'bicorne', .2, -.22, 0)) }); });
  if (L === 2) return;
  k.solid(true); for (const sx of [1, -1]) for (const sz of [1, -1]) k.at(sx * 4.9, yr(6.6), sz * 5.7, () => { k.mat('granite', GRANITE); stack(k, [[1.9, 2.9, -1], [1.9, 2.9, .03]]); k.rotY(sz > 0 ? sx * .35 : PI - sx * .35); k.move(0, .03, .3); cannon(k, 2.2); });
  bed(k, 7.4, 8.2, r => yr(r), { sz: 1.3, color: '#c4465f' });
  ovalFence(k, 9, 12, yr, { h: 1.0 });
  k.light(0, 0, 6, { r: 10 }); k.light(0, 0, -6, { r: 10 });
}
