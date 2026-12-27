// Major General George H. Thomas (1879), John Quincy Adams Ward, on a granite pedestal in Thomas Circle.
import { Kit } from '../src/kit/kit.mjs';
import { BRONZE, GRANITE, oval, radial, bed, ovalFence } from './jackson.mjs';
import { equestrian, statue, sheet, eagle, seated, wear, head } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI, TAU = PI * 2;
const yr = radial([[3, -.2], [5, -.48], [10, -.75], [14, -1.0]]);
export const meta = { name: 'General George H. Thomas Statue', x: 285.5, z: -1794, front: 180, glow: .45, lod: [60, 420], clear: oval(6.5, 7.5, 14),
  info: 'John Quincy Adams Ward’s 1879 equestrian statue of General George Thomas, the Rock of Chickamauga, gives Thomas Circle its name.' };
/** plan with semicircular ends: half width a, half length of the straight part b */
const stadium = (a, b, n = 12) => [...Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * PI) * a, b + Math.sin(i / n * PI) * a]), ...Array.from({ length: n + 1 }, (_, i) => [-Math.cos(i / n * PI) * a, -b - Math.sin(i / n * PI) * a])];
export function build(k) {
  const L = k.lod, n = L ? 6 : 14, tier = (a, b, y0, y1) => { k.prism(stadium(a, b, n), y0, y1); };
  k.mat('granite', GRANITE); tier(3.0, 1.4, -1.6, .2); tier(2.55, 1.35, .2, .5); tier(2.1, 1.3, .5, .8);
  tier(1.72, 1.3, .8, 1.35); k.sweep([[0, 1.35], [.1, 1.42], [.1, 1.55], [-.1, 1.65]], stadium(1.72, 1.3, n));
  tier(1.45, 1.25, 1.4, 3.9);
  k.sweep([[0, 3.6], [.1, 3.68], [.14, 3.9], [.36, 4.02], [.36, 4.22], [.1, 4.3]], stadium(1.45, 1.25, n)); tier(1.55, 1.25, 3.9, 4.28); tier(1.25, 1.2, 4.28, 4.55);
  if (L === 0) for (const s of [1, -1]) k.at(s * 1.47, 2.7, 0, s * PI / 2, () => k.text('GEORGE H. THOMAS', { size: .22, color: '#4c4943' }));
  if (L === 0) k.at(0, 2.0, 2.72, () => k.text('THOMAS', { size: .26, color: '#4c4943' }));
  if (L < 2) { k.mat('bronze', BRONZE).solid(false); for (const s of [1, -1]) k.at(0, 3.0, s * 2.73, s > 0 ? 0 : PI, () => { k.ellipsoid(.42, .42, .09, { seg: 16 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.ellipsoid(.09, .09, .07, { x: Math.sin(a) * .5, y: Math.cos(a) * .5, seg: 6 }); } }); }
  k.mat('bronze', BRONZE).solid(false);
  k.at(0, 4.55, .15, () => { k.scale(1.48); // head up and ears pricked on the crest of a rise, the general bareheaded with his hat at his side
    equestrian(k, { patina: PATINA.dark, h: { gait: 'stand', neck: -.18, tilt: .06, tail: 'fly', legs: { fr: [.1, .62, 0], fl: [.1, .54, 0], hr: [0, -.66, 0], hl: [0, -.9, 0] } }, r: { heavy: 1.1, epaulettes: true, R: [-.4, 1.62, .12], Rp: [-1, .1, -.6], hd: { beard: 'full', pitch: -.05 } }, prop: (S, w) => S.at(w[0] - .04, w[1] - .2, w[2] + .05, 1.35, 0, .2, () => wear(S, 'slouch', 0, -.2, 0)) }); if (L < 2) { k.mat('bronze', '#5b5a48'); k.lathe([[.62, -.02], [.6, .06], [.4, .11], [0, .12]], { seg: 10 }); } });
  if (L === 2) return;
  // four bronze eagle lamps at the foot
  for (const sx of [1, -1]) for (const sz of [1, -1]) k.at(sx * 3.1, yr(4.5), sz * 3.3, () => { k.mat('granite', GRANITE).solid(true); k.box(.7, .9, .7); k.mat('bronze', BRONZE); k.lathe([[.22, .9], [.09, 1.15], [.07, 2.1], [.15, 2.25], [0, 2.3]], { seg: 10 }); k.mat('emissive').glow(.8); k.ellipsoid(.2, .26, .2, { y: 2.55, seg: 10 }); k.glow(0).mat('bronze', BRONZE); k.ellipsoid(.1, .13, .1, { y: 2.9, seg: 8 }); for (const s of [1, -1]) k.limb([0, 2.9, 0], [s * .35, 3.08, 0], .06, .01, 6); });
  bed(k, 4.2, 5.4, yr, { sz: 1.15, color: '#b63d58' });
  ovalFence(k, 6, 7, yr, { h: .9 });
  k.light(0, 0, 6, { r: 11 }); k.light(0, 0, -6, { r: 11 });
}
