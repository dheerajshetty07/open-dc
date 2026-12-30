// Major General George H. Thomas (1879), John Quincy Adams Ward, on a granite pedestal in Thomas Circle.
// Plan and heights from the 2025 city aerial (8 cm) and 2018 laser points; y = metres above the lawn (25.46 m). Pedestal and steps from Wikimedia Commons
// "Major General George H. Thomas Memorial" (c. 2017), "Northwest corner of Thomas Circle" (2010), "Statue and Steeple at Thomas Circle" (2009). The worn inscription cannot be read in them, so it is left out.
import { BRONZE, GRANITE, oval } from './jackson.mjs';
import { equestrian } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI, TAU = PI * 2;
export const meta = { name: 'General George H. Thomas Statue', x: 285.5, z: -1794, y: 25.46, front: 180, glow: .45, lod: [60, 420], clear: oval(6, 6.8, 14),
  info: 'John Quincy Adams Ward’s 1879 equestrian statue of General George Thomas, the Rock of Chickamauga, gives Thomas Circle its name.' };
/** plan with semicircular ends: half width a, half length of the straight part b */
const stadium = (a, b, n = 12) => [...Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * PI) * a, b + Math.sin(i / n * PI) * a]), ...Array.from({ length: n + 1 }, (_, i) => [-Math.cos(i / n * PI) * a, -b - Math.sin(i / n * PI) * a])];
export function build(k) {
  const L = k.lod, n = [16, 10, 5][L], tier = (a, b, y0, y1) => k.prism(stadium(a, b, n), y0, y1);
  const diag = (a, b, fn) => { for (const sx of [1, -1]) for (const sz of [1, -1]) k.at(sx * a * Math.SQRT1_2, 0, sz * (b + a * Math.SQRT1_2), Math.atan2(sx, sz), fn); };
  // terrace: a low kerb and four steps, broken on the diagonals by square cheek blocks level with the terrace
  k.mat('granite', '#b3aca1'); tier(5.2, .8, -.8, .1); tier(4.72, .8, .1, .3); tier(4.22, .84, .3, .5); tier(3.72, .92, .5, .7); tier(3.3, 1.0, .7, .9);
  diag(4.4, .4, () => k.box(1.55, 1.7, 1.75, 0, -.8, .1));
  // lower block, with a pier on each diagonal
  k.mat('granite', GRANITE); tier(2.08, .86, .9, 1.25); tier(1.98, .86, 1.25, 2.1); k.sweep([[0, 2.1], [.06, 2.13], [.12, 2.2], [.12, 2.3], [-.5, 2.32]], stadium(1.98, .86, n));
  diag(1.98, .86, () => { k.box(1.15, .37, .5, 0, .9, 0); k.box(1.05, 1.2, .4, 0, 1, 0); k.box(1.25, .2, .62, 0, 2.12, 0); if (L === 0) { k.mat('granite', '#8f8d88'); k.box(.6, .55, .03, 0, 1.42, .2); k.mat('granite', GRANITE); } });
  // drum with a frieze of stars and a wide moulded cap
  const D = 1.3, DB = .76; tier(1.5, DB, 2.3, 2.66); k.sweep([[0, 2.66], [.06, 2.68], [.06, 2.74], [-.14, 2.8]], stadium(1.44, DB, n)); tier(D, DB, 2.6, 4.75);
  k.sweep([[0, 3.92], [.05, 3.94], [.05, 4], [0, 4.02]], stadium(D, DB, n)); k.sweep([[0, 4.3], [.06, 4.34], [.09, 4.42], [.3, 4.56], [.34, 4.64], [.34, 4.72], [.22, 4.8], [-.4, 4.82]], stadium(D, DB, n)); tier(1.4, DB, 4.7, 4.82);
  if (L < 2) diag(D, DB, () => { // scroll buttress: a stepped foot with a shell, then a fluted console curling back to the frieze
    k.box(.86, .42, .8, 0, 2.3, .22); k.box(.7, .16, .62, 0, 2.72, .16); k.box(.6, .12, .5, 0, 2.86, .12);
    const c = [[.52, 2.98], [.56, 3.2], [.42, 3.5], [.24, 3.75], [.2, 4], [.26, 4.2]], hw = .2;
    for (let i = 0; i + 1 < c.length; i++) { const [a, y0] = c[i], [b, y1] = c[i + 1]; k.quad([-hw, y0, a], [hw, y0, a], [hw, y1, b], [-hw, y1, b]); for (const s of [1, -1]) { const q = [[s * hw, y0, a], [s * hw, y0, -.1], [s * hw, y1, -.1], [s * hw, y1, b]]; k.quad(...(s > 0 ? q : q.reverse())); } if (L === 0) for (const x of [-.12, 0, .12]) k.limb([x, y0, a], [x, y1, b], .035, .035, 5); }
    k.keep(() => { k.at(0, 4.18, .2, () => { k.rotZ(PI / 2); k.lathe([[0, -.25], [.13, -.25], [.13, .25], [0, .25]], { seg: 12 }); }); k.at(0, 3.12, .46, () => { k.rotZ(PI / 2); k.lathe([[0, -.23], [.17, -.23], [.17, .23], [0, .23]], { seg: 12 }); }); });
    if (L === 0) for (const [y, z, r] of [[2.36, .63, .3], [3, .63, .19]]) for (let i = 0; i <= 8; i++) { const a = (i / 8 - .5) * PI; k.limb([0, y, z], [Math.sin(a) * r, y + Math.cos(a) * r, z], .02, .035, 5); }
  });
  if (L === 0) for (const s of [1, -1]) for (let i = 0; i < 6; i++) k.at(s * (D + .01), 4.16, (i - 2.5) * .27, s * PI / 2, () => { const p = Array.from({ length: 10 }, (_, j) => { const a = j / 10 * TAU, r = j % 2 ? .035 : .085; return [-Math.sin(a) * r, Math.cos(a) * r, .02]; }); k.mat('granite', '#8b8984'); for (let j = 0; j < 10; j++) k.tri([0, 0, .035], p[j], p[(j + 1) % 10]); });
  // bronze wreathed badge between branches on each long side
  if (L < 2) { k.mat('bronze', '#3a3e38').solid(false); for (const s of [1, -1]) k.at(s * (D + .03), 3.4, 0, s * PI / 2, () => { k.ellipsoid(.27, .27, .06, { seg: 18 }); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; k.ellipsoid(.08, .08, .08, { x: Math.sin(a) * .33, y: Math.cos(a) * .36, seg: 6 }); }
    if (L === 0) for (const q of [1, -1]) for (let i = 0; i < 9; i++) { const t = i / 8, x = q * (.12 + t * .8), y = -.38 + t * t * .42; for (const e of [.09, -.07]) k.limb([x, y, .02], [x + q * .13, y + e + .05, .03], .045, .015, 5); } }); }
  k.mat('bronze', BRONZE).solid(false); // the bronze ground rises to a rock under the forefeet
  if (L < 2) { k.at(0, 4.8, 0, () => { k.ellipsoid(1.1, .16, 1.7, { seg: 16 }); k.ellipsoid(.75, .34, .7, { z: .95, seg: 12 }); k.ellipsoid(.4, .25, .4, { x: -.4, z: 1.25, seg: 9 }); }); }
  k.at(0, 4.9, .1, () => { k.scale(1.49); // head up and ears pricked, the general bareheaded, reins in hand
    equestrian(k, { patina: PATINA.dark, h: { gait: 'stand', neck: -.18, tilt: .1, tail: 'fly', legs: { fr: [.1, .5, 0], fl: [.1, .42, 0], hr: [0, -.66, 0], hl: [0, -.9, 0] } }, r: { heavy: 1.1, epaulettes: true, hd: { beard: 'full', pitch: -.05 } } }); });
  if (L === 2) return;
  // iron fence at the edge of the round lawn, open to the northeast and southwest (2025 aerial)
  k.mat('iron').solid(true); for (const [a, b] of [[147, 297], [-33, 121]]) { const m = L ? 14 : 28; k.fence(Array.from({ length: m + 1 }, (_, i) => { const t = (a + (b - a) * i / m) * PI / 180; return [Math.sin(t) * 12.05, Math.cos(t) * 12.05]; }), { h: .95, gap: L ? .5 : .15, post: 2.6 }); }
  k.light(0, 1, 6, { r: 11 }); k.light(0, 1, -6, { r: 11 });
}
