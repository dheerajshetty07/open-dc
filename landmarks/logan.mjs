// Major General John A. Logan (1901), Franklin Simmons; pedestal of bronze on a pink granite base by Richard Morris Hunt.
// Plan and heights from the 2025 city aerial (8 cm) and 2018 laser points; y = metres above 28.8 m (the edge of the round lawn is just below, its middle .45 m above).
// Shapes from Wikimedia Commons "Major General John A. Logan" (2020) and "John A. Logan Memorial - south side" (2010). The benches and lamps of the ring walk come with the city's ground data.
import { oval } from './jackson.mjs';
import { equestrian, statue, person } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI, VG = '#5c7468', VD = '#47594f';
export const meta = { name: 'General John A. Logan Statue', x: 487.8, z: -2237.4, y: 28.8, front: 180, glow: .4, replaces: ['b9878'], lod: [60, 420], clear: oval(6, 7, 14),
  info: 'Franklin Simmons’s 1901 equestrian statue of General John A. Logan, unusual for its all-bronze sculpted pedestal, stands in the middle of Logan Circle.' };
const oct = (w, d, c) => [[w / 2 - c, d / 2], [w / 2, d / 2 - c], [w / 2, -d / 2 + c], [w / 2 - c, -d / 2], [-w / 2 + c, -d / 2], [-w / 2, -d / 2 + c], [-w / 2, d / 2 - c], [-w / 2 + c, d / 2]];
export function build(k) {
  const L = k.lod;
  /** rings of the same outline at growing heights: [w, d, corner, y] */
  const loft = sec => { for (let i = 0; i + 1 < sec.length; i++) { const A = oct(...sec[i]), B = oct(...sec[i + 1]), y = sec[i][3], z = sec[i + 1][3]; for (let j = 0; j < 8; j++) { const m = (j + 1) % 8; k.quad([A[m][0], y, A[m][1]], [A[j][0], y, A[j][1]], [B[j][0], z, B[j][1]], [B[m][0], z, B[m][1]]); } }
    const T = sec[sec.length - 1]; k.prism(oct(...T), T[3] - .02, T[3], { walls: false }); };
  k.mat('granite', '#b39a89'); loft([[4.9, 7.6, .75, -.6], [4.9, 7.6, .75, 1.12], [3.7, 6.1, .35, 1.34]]);
  k.mat('bronze', VG); loft([[3.45, 5.6, .06, 1.3], [3.45, 5.6, .06, 1.55], [3.3, 5.45, .06, 1.62], [3.25, 5.4, .06, 1.78], [2.95, 5.1, .06, 1.95], [2.8, 4.95, .06, 2.05]]);
  k.mat('bronze', VD); loft([[2.7, 4.85, .06, 2.03], [2.7, 4.85, .06, 2.85]]);
  k.mat('bronze', VG); loft([[2.75, 4.9, .06, 2.83], [2.95, 5.1, .06, 2.95], [2.98, 5.13, .06, 3.05], [2.6, 4.75, .06, 3.18], [2.5, 4.65, .06, 3.22]]);
  k.mat('bronze', VD); loft([[2.1, 4.25, .06, 3.2], [2.1, 4.25, .06, 5.28]]);
  k.mat('bronze', VG); loft([[2.38, 4.53, .06, 5.2], [2.42, 4.57, .06, 5.3], [2.36, 4.5, .06, 5.32], [2.36, 4.5, .06, 5.62], [2.6, 4.75, .06, 5.75], [2.8, 4.95, .06, 5.88], [2.8, 4.95, .06, 5.98], [2.2, 4.35, .06, 6.06]]); loft([[2.1, 4.2, .06, 6.05], [2.1, 4.2, .06, 6.3], [2.0, 4.1, .06, 6.35], [1.95, 4.05, .06, 6.5]]);
  if (L < 2) {
    // broad fluted pilasters at the four corners
    k.mat('bronze', VG).solid(false); for (const sx of [1, -1]) for (const sz of [1, -1]) { k.box(.42, 2.0, .42, sx * .97, 3.21, sz * 2.04); if (L === 0) { k.mat('bronze', '#3c4b43'); for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .09; k.box(.035, 1.75, .012, sx * .97 + o, 3.32, sz * 2.255); k.box(.012, 1.75, .035, sx * 1.185, 3.32, sz * 2.04 + o); } k.mat('bronze', VG); } k.box(.5, .1, .5, sx * .97, 5.12, sz * 2.04); }
    for (const s of [1, -1]) {
      // the long sides carry bronze groups: Logan with his officers (west), Logan sworn in as senator (east)
      k.at(s * 1.08, 3.24, 0, s * PI / 2, () => statue(k, S => { for (let i = 0; i < 9; i++) S.at((i - 4) * .37, 0, .02 + .1 * (Math.abs(i - 4) > 2), 0, (4 - i) * .12, 0, () => person(S, { coat: s < 0 || i % 3 === 0 ? 'jacket' : 'frock', R: i % 2 ? [-.2, 1.05, .2] : [-.27, .85, .06], L: i % 3 ? [.26, .86, .06] : [.24, 1.1, .22], footL: [.12, 0, .04 + .08 * (i % 2)], hd: { hat: s < 0 && i % 2 ? 'kepi' : 'none', beard: ['full', 'mous', 'side'][i % 3] }, seed: i })); }, { tris: 2600, cell: .024, patina: PATINA.green }));
      // War (helmet, sword and round shield) stands at the south end, Peace at the north
      k.at(0, 3.2, s * 2.2, s > 0 ? 0 : PI, () => { k.scale(1.12); statue(k, S => { person(S, { coat: 'robe', woman: s < 0, bareArms: s < 0, R: [-.3, 1.0, .16], L: s > 0 ? [.28, 1.2, .16] : [.26, .9, .16], hd: { hat: s > 0 ? 'helmet' : 'none' }, seed: 4 + s }); if (s > 0) { S.k = .005; S.rope([[-.3, 1.0, .2], [-.34, .55, .2], [-.37, .08, .18]], [.02, .02, .006], .004, 2); S.at(.3, 1.22, .24, 0, .2, 0, () => S.ell(0, 0, 0, .27, .27, .04, .01)); } else S.rope([[-.3, 1.0, .22], [-.36, 1.3, .24], [-.34, 1.56, .2]], [.02, .05, .02], .02); }, { tris: 2000, cell: .016, patina: PATINA.green }); });
    }
    if (L === 0) { // shields in leaves round the dado, LOGAN on the long sides, garlands in the frieze
      const shield = () => { k.ellipsoid(.27, .27, .05, { seg: 16 }); k.ellipsoid(.12, .12, .1, { seg: 10 }); for (const q of [1, -1]) for (let i = 0; i < 5; i++) k.limb([q * (.3 + i * .05), -.22 + i * .09, 0], [q * (.42 + i * .03), -.14 + i * .11, .02], .04, .015, 5); };
      for (const s of [1, -1]) { k.mat('bronze', VG); k.at(0, 2.44, s * 2.43, s > 0 ? 0 : PI, shield); k.at(s * 1.36, 2.44, 0, s * PI / 2, () => { k.box(1.35, .52, .05, 0, -.26, 0); for (const q of [1, -1]) k.at(q * 1.75, 0, 0, shield); k.at(0, 0, .035, () => k.text('LOGAN', { size: .3, color: '#8fb9a8' })); });
        k.at(0, 5.47, s * 2.25, s > 0 ? 0 : PI, () => { for (const q of [1, -1]) k.limb([q * .95, .06, .02], [q * .35, -.03, .02], .07, .04, 6); k.box(.6, .1, .05, 0, -.05, .02); }); k.at(s * 1.18, 5.47, 0, s * PI / 2, () => { for (let i = -4; i <= 4; i++) k.limb([i * .42 - .18, .06, .02], [i * .42 + .18, .06, .02], .05, .05, 5); }); }
      for (const sx of [1, -1]) for (const sz of [1, -1]) k.at(sx * 1.24, 5.45, sz * 2.31, Math.atan2(sx, sz), () => { k.ellipsoid(.12, .2, .12, { seg: 8 }); k.ellipsoid(.07, .08, .1, { y: .22, z: .05, seg: 7 }); for (const q of [1, -1]) k.ellipsoid(.13, .16, .04, { x: q * .15, y: .04, z: -.04, seg: 7 }); }); }
  }
  k.at(0, 6.5, .1, () => { k.scale(1.72); // in slouch hat and beard, sword at his side, the horse stepping out with a raised foreleg
    equestrian(k, { patina: PATINA.green, tris: [7000, 5800], h: { gait: 'trot', neck: .05, tail: 'fly' }, r: { epaulettes: true, hd: { hat: 'slouch', beard: 'mous', hair: 'long' } } }); });
  if (L === 2) return;
  k.light(0, 1, 7, { r: 11 }); k.light(0, 1, -7, { r: 11 });
}
