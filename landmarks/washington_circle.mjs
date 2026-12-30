// Lieutenant General George Washington at the Battle of Princeton (1860), Clark Mills, in Washington Circle.
import { Kit } from '../src/kit/kit.mjs';
import { stack, oval } from './jackson.mjs';
import { equestrian } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI;
// lawn edge heights every 15 degrees of compass bearing, relative to the anchor (survey terrain)
const EDGE = [-.73, -.76, -.77, -.77, -.68, -.57, -.49, -.41, -.36, -.39, -.44, -.47, -.51, -.55, -.61, -.63, -.61, -.59, -.54, -.55, -.57, -.63, -.65, -.69];
const edge = b => { const q = ((b / 15) % 24 + 24) % 24, i = q | 0; return EDGE[i] + (EDGE[(i + 1) % 24] - EDGE[i]) * (q - i); };
/** post-and-chain line on a circle of radius r between compass bearings b0 and b1: 0.7 m iron posts 1.8 m apart, one sagging chain (photo 2024, post shadows on the 2025 aerial) */
function chain(k, r, b0, b1, dy) {
  if (k.lod === 2) return; const n = Math.round(r * (b1 - b0) * PI / 180 / 1.78), P = Array.from({ length: n + 1 }, (_, i) => { const b = b0 + (b1 - b0) * i / n, a = (117 - b) * PI / 180; return [Math.sin(a) * r, edge(b) + dy, Math.cos(a) * r]; });
  k.keep(() => { k.mat('iron', '#1c1f1e').solid(false); P.forEach((p, i) => { if (i < n || b1 - b0 < 360) k.at(...p, () => k.lathe([[.035, -.2], [.035, .68], [.05, .69], [.05, .74], [0, .77]], { seg: 7 }));
    if (i) { const o = P[i - 1], m = k.lod ? 2 : 4; k.tube(Array.from({ length: m + 1 }, (_, j) => { const t = j / m; return [o[0] + (p[0] - o[0]) * t, o[1] + (p[1] - o[1]) * t + .66 - .3 * 4 * t * (1 - t), o[2] + (p[2] - o[2]) * t]; }), .013, 4); } }); });
}
/** the two spring tulip beds on the statue's axis: corners measured on the aerial, orange, red and yellow in the photo of April 2023 */
function tulips(k, q, y, seed) {
  if (k.lod === 2) return; let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, at = (u, v) => [0, 1].map(i => (q[0][i] * (1 - u) + q[1][i] * u) * (1 - v) + (q[3][i] * (1 - u) + q[2][i] * u) * v);
  k.keep(() => { k.mat('mulch').solid(false); const c = q.map(([x, z], i) => [x, y[i] + .05, z]); k.quad(...c.reverse()); if (k.lod) return; const Y = (u, v) => (y[0] * (1 - u) + y[1] * u) * (1 - v) + (y[3] * (1 - u) + y[2] * u) * v;
    const nu = 28, nv = 17; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = (i + .3 + rnd() * .4) / nu, v = (j + .3 + rnd() * .4) / nv, [x, z] = at(u, v), h = .26 + rnd() * .12, a = rnd() * 6; k.at(x, Y(u, v) + .04, z, a, () => { k.mat('hedge', '#5f7f45'); for (const e of [1, -1]) { const A = [e * .02, .04, -.03], B = [e * .02, .04, .03], T = [e * .1, h * .8, 0]; k.tri(A, B, T); k.tri(B, A, T); } k.mat('flowers', rnd() < .16 ? '#e6c12c' : rnd() < .35 ? '#b32a22' : '#dd5a24'); k.lathe([[0, h - .02], [.062, h + .035], [.045, h + .11]], { seg: 5, crease: -1 }); }); } });
}
export const meta = { name: 'George Washington Statue, Washington Circle', x: -1290.1, z: -1447.9, front: 117, glow: .4, replaces: ['b16152'], lod: [60, 420], clear: oval(13, 13, 16),
  info: 'Clark Mills’s 1860 equestrian statue shows George Washington at the Battle of Princeton, his horse shying from the cannon fire, facing down Pennsylvania Avenue toward the Capitol.' };
export function build(k) {
  const L = k.lod;
  // stone pad: the pedestal stands across a six-sided slab (2025 aerial)
  k.mat('limestone', '#c2b69f').prism([[-1.3, 2.33], [1.3, 2.33], [2.72, -.2], [1.3, -2.33], [-1.3, -2.33], [-2.72, .1]], -.5, .05);
  // white marble pedestal, 2.6 by 4.7 m at the foot (aerial) and 2.95 m to the top course (2018 laser, photo 2024): base, moulding, three courses, a set-back top course and a rough-hewn rock
  k.mat('marble', '#cfccc1'); stack(k, [[2.6, 4.7, -.6], [2.6, 4.7, .67], [2.52, 4.62, .7]]);
  if (L < 2) k.sweep([[.2, .66], [.21, .71], [.19, .78], [.12, .82], [.07, .87], [.02, .93], [0, .93]], Kit.rect(2.14, 4.24));
  for (const [a, b] of [[.67, 1.51], [1.51, 2.12], [2.12, 2.7]]) stack(k, [[2.13, 4.23, a], [2.14, 4.24, a + .012], [2.14, 4.24, b - .012], [2.13, 4.23, b]]);
  stack(k, [[2.0, 4.1, 2.68], [2.0, 4.1, 2.95]]);
  if (L < 2) { k.mat('paint', '#a5a296').solid(false); [[.67, 1.51, 2.6, 4.7, [-1.5, .1], [-.3]], [1.51, 2.12, 2.14, 4.24, [-.95, .55], [-.55, .5]], [.93, 1.51, 2.14, 4.24, [-1.6, -.2, 1.35], [.1]], [2.12, 2.7, 2.14, 4.24, [-1.7, -.15, .15, 1.5], [0]]].slice(1).forEach(([a, b, w, d, zs, xs]) => { for (const s of [1, -1]) { for (const z of zs) k.at(s * w / 2, 0, z, s * PI / 2, () => k.box(.012, b - a, .006, 0, a, 0)); for (const x of xs) k.at(x, 0, s * d / 2, s > 0 ? 0 : PI, () => k.box(.012, b - a, .006, 0, a, 0)); } }); k.solid(true); }
  k.mat('marble', '#d6d4cb'); { const nx = L === 2 ? 2 : 8, nz = L === 2 ? 3 : 16, H = (i, j) => { const u = Math.abs(i / nx * 2 - 1), v = Math.abs(j / nz * 2 - 1), e = Math.min(1, (1 - Math.max(u * .8, v)) * 5), r = Math.sin(i * 12.9 + j * 78.2) * 43758.5; return [(i / nx - .5) * 1.98, i % nx && j % nz ? 2.97 + .2 * e + (L ? 0 : .07 * (r - Math.floor(r))) : 2.95, (j / nz - .5) * 4.08]; }; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.quad(H(i, j), H(i, j + 1), H(i + 1, j + 1), H(i + 1, j)); }
  if (L === 0) k.at(0, 2.82, 2.06, () => k.text('WASHINGTON', { size: .15, color: '#8b877c' }));
  k.at(0, 3.14, .05, () => { k.scale(1.24); // the horse recoils from the guns at Princeton, neck bowed, tail arched; Washington upright with his sword drawn low
    equestrian(k, { patina: PATINA.dark, h: { gait: 'shy', neck: .12, tail: 'arch', mane: -1 }, r: { epaulettes: true, sash: true, sword: false, R: [-.36, 1.82, .16], Rp: [-1, -.3, -.7], hd: { hat: 'bicorne', hair: 'queue' } }, prop: (S, w) => { S.k = .006; S.rope([[w[0], w[1], w[2]], [w[0] - .02, w[1] - .1, w[2] + .3], [w[0] - .04, w[1] - .16, w[2] + .9]], [.016, .016, .006], .005, 3); S.ell(w[0], w[1] - .02, w[2] + .08, .05, .05, .012, .004); } }); });
  if (L === 2) return;
  chain(k, 15.55, 0, 360, 0); chain(k, 20.45, 142, 185, -.29); // round the lawn, and along the bed on the south-east
  const F = Math.sin(117 * PI / 180), G = -Math.cos(117 * PI / 180), loc = ([x, z]) => [x * G - z * F, x * F + z * G]; // world offsets to the local frame
  tulips(k, [[19.6, 6.2], [27.7, 9.05], [25.2, 14.6], [17.7, 10.5]].map(loc), [-.69, -.74, -.7, -.68], 11); tulips(k, [[-25.2, -14.9], [-18, -10.5], [-19.6, -6.4], [-27.9, -9.3]].map(loc), [-.7, -.6, -.52, -.68], 29);
  k.light(0, 0, 6, { r: 11 }); k.light(0, 0, -6, { r: 11 });
}
