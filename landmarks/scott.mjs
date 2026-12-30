// Lieutenant General Winfield Scott (1874), Henry Kirke Brown: bronze cast from captured cannon on a colossal granite pedestal.
// Plan and heights from the 2025 city aerial (8 cm) and 2018 laser points; y = metres above the lawn (22.74 m).
// Shapes from Wikimedia Commons "Winfield Scott Memorial - south side" and "- west side" (2010), colour (2023) from "Winfield Scott Memorial and Embassy of Australia", hedges also "Scott Circle panorama" (2022).
import { oval } from './jackson.mjs';
import { equestrian } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI;
export const meta = { name: 'General Winfield Scott Statue', x: -111.4, z: -1970.9, y: 22.74, front: 180, glow: .4, replaces: ['b1197'], lod: [60, 420], clear: oval(4.5, 6, 14),
  info: 'Henry Kirke Brown’s 1874 statue of General Winfield Scott, cast from cannon captured in the Mexican War, rides atop great blocks of granite in Scott Circle.' };
const G = '#b4ada0';
/** plan with half-round ends (half width a, half length of the straight part b) and a flat block standing out p on each long side, half length c */
const plan = (a, b, p, c, n) => { const o = [], m = Math.max(1, n); for (let i = 0; i <= m; i++) { const t = i / m * PI; o.push([Math.cos(t) * a, b + Math.sin(t) * a]); } o.push([-a, c], [-a - p, c], [-a - p, -c], [-a, -c]); for (let i = 0; i <= m; i++) { const t = PI + i / m * PI; o.push([Math.cos(t) * a, -b + Math.sin(t) * a]); } o.push([a, -c], [a + p, -c], [a + p, c], [a, c]); return o; };
export function build(k) {
  const L = k.lod, n = [16, 10, 4][L];
  const loft = sec => { for (let i = 0; i + 1 < sec.length; i++) { const A = plan(...sec[i][0], n), B = plan(...sec[i + 1][0], n), y = sec[i][1], z = sec[i + 1][1]; for (let j = 0; j < A.length; j++) { const m = (j + 1) % A.length; k.quad([A[m][0], y, A[m][1]], [A[j][0], y, A[j][1]], [B[j][0], z, B[j][1]], [B[m][0], z, B[m][1]]); } } const T = sec[sec.length - 1]; k.prism(plan(...T[0], n), T[1] - .02, T[1], { walls: false }); };
  k.mat('granite', G); const w = 2.7, d = 4.15, cx = 1.75, cz = 1.5; k.prism([[w - cx + .3, d], [w, d - cz], [w, -d + cz], [w - cx + .3, -d], [-w + cx - .3, -d], [-w, -d + cz], [-w, d - cz], [-w + cx - .3, d]], -.8, .6);
  loft([[[1.45, 1.75, .2, 1.95], .6], [[1.45, 1.75, .2, 1.95], 1.55], [[1.0, 1.75, .14, 1.75], 1.85]]); loft([[[.98, 1.72, .14, 1.7], 1.83], [[.98, 1.72, .14, 1.7], 2.2]]);
  loft([[[.95, 1.7, .14, 1.66], 2.2], [[.97, 1.7, .14, 1.66], 2.32], [[.84, 1.58, .13, 1.56], 2.48], [[.82, 1.56, .13, 1.54], 2.5]]);
  loft([[[.78, 1.54, .12, 1.52], 2.48], [[.74, 1.5, .12, 1.48], 4.35], [[.78, 1.54, .13, 1.52], 4.38], [[.78, 1.54, .13, 1.52], 4.72], [[.85, 1.6, .14, 1.58], 4.8], [[1.02, 1.74, .16, 1.72], 4.98], [[1.04, 1.76, .17, 1.74], 5.12], [[.8, 1.6, .14, 1.5], 5.36]]);
  if (L === 0) { // acanthus leaves round the foot of the drum, and triglyphs in the frieze
    const P = plan(.9, 1.64, .135, 1.61, 16), F = plan(.79, 1.55, .13, 1.53, 16); let u = 0; const walk = (Q, step, fn) => { for (let j = 0; j < Q.length; j++) { const a = Q[j], b = Q[(j + 1) % Q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .02) continue; for (; u < l; u += step) { const t = u / l; k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + PI, () => fn()); } u -= l; } };
    walk(P, .23, () => { k.limb([0, 2.21, .07], [0, 2.44, .0], .1, .05, 6); k.ellipsoid(.07, .05, .05, { y: 2.43, z: .04, seg: 6 }); }); u = 0; k.mat('granite', '#8d877b'); walk(F, .56, () => { for (const x of [-.09, 0, .09]) k.box(.05, .2, .02, x, 4.45, 0); });
    k.at(0, 3.55, 2.29, () => k.text('SCOTT', { size: .26, color: '#6a655b' })); }
  k.mat('bronze', '#6c8a7c'); loft([[[.72, 1.42, 0, 1.3], 5.34], [[.66, 1.4, 0, 1.3], 5.45]]);
  k.at(0, 5.45, .1, () => { k.scale(1.6); // the heavy old general at rest in his cocked hat, right hand on his hip, on a small quiet mare
    equestrian(k, { patina: PATINA.green, big: 1.13, h: { gait: 'stand', neck: .05 }, r: { heavy: 1.22, epaulettes: true, sash: true, R: [-.3, 1.42, -.02], Rp: [-1, 0, -.2], hd: { hat: 'bicorne', hair: 'short', beard: 'side' } } }); });
  if (L < 2) { // clipped evergreen hedges north and south of the statue
    k.mat('hedge').solid(true); for (const [x0, x1, z0, z1] of [[-118.7, -103, -1986.9, -1982.7], [-119.3, -103.5, -1959.5, -1954.8]]) { const r = (z1 - z0) / 2, zc = (z0 + z1) / 2 + 1970.9, a = x0 + 111.4 + r, b = x1 + 111.4 - r, o = []; for (let i = 0; i <= 8; i++) { const t = -PI / 2 + i / 8 * PI; o.push([b + Math.cos(t) * r, zc + Math.sin(t) * r]); } for (let i = 0; i <= 8; i++) { const t = PI / 2 + i / 8 * PI; o.push([a + Math.cos(t) * r, zc + Math.sin(t) * r]); } k.prism(o.reverse(), -.2, 1.15); }
    k.light(0, 1, 7, { r: 12 }); k.light(0, 1, -7, { r: 12 }); }
}
