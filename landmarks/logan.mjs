// Major General John A. Logan (1901), Franklin Simmons; pedestal of bronze on a pink granite base by Richard Morris Hunt.
import { Kit } from '../src/kit/kit.mjs';
import { BRONZE, stack, oval, radial, bed, ovalFence, benchRing, lamp } from './jackson.mjs';
import { equestrian, statue, sheet, eagle, person, wear } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI;
const yr = radial([[5, -.05], [7, -.17], [15, -.62], [20, -.75]]);
export const meta = { name: 'General John A. Logan Statue', x: 487.9, z: -2237.4, front: 180, glow: .4, replaces: ['b9878'], lod: [60, 420], clear: oval(17, 17, 18),
  info: 'Franklin Simmons’s 1901 equestrian statue of General John A. Logan, unusual for its all-bronze sculpted pedestal, stands in the middle of Logan Circle.' };
export function build(k) {
  const L = k.lod;
  k.mat('granite', '#b59a90'); stack(k, [[6.4, 8.8, -1.6], [6.4, 8.8, .25]]); stack(k, [[5.6, 8, .25], [5.6, 8, .55]]); stack(k, [[4.8, 7.2, .55], [4.8, 7.2, .85]]); stack(k, [[4.3, 6.8, .85], [4.2, 6.7, 1.25], [3.9, 6.4, 1.35]]);
  // bronze pedestal
  k.mat('bronze', '#625f4a');
  stack(k, [[3.7, 6.2, 1.35], [3.7, 6.2, 1.65], [3.3, 5.8, 1.9], [3.0, 5.5, 2.0], [2.85, 5.35, 2.15]]);
  stack(k, [[2.85, 5.35, 2.15], [2.7, 5.2, 4.2]]);
  stack(k, [[2.7, 5.2, 4.2], [2.95, 5.45, 4.35], [3.25, 5.75, 4.5], [3.25, 5.75, 4.68], [2.8, 5.3, 4.8]]);
  stack(k, [[2.3, 4.7, 4.8], [2.15, 4.55, 5.1]]);
  if (L < 2) {
    k.mat('bronze', '#566252').solid(false);
    for (const s of [1, -1]) {
      // the long sides carry bronze reliefs: Logan with his officers (west), Logan sworn in as senator (east)
      k.at(s * 1.37, 2.3, 0, s * PI / 2, () => { k.mat('bronze', '#6f6a52'); k.box(4.3, .1, .14, 0, -.1, 0); k.box(4.3, .1, .14, 0, 1.62, 0); for (const q of [1, -1]) k.box(.1, 1.8, .14, q * 2.15, -.1, 0);
        statue(k, S => { for (let i = 0; i < 9; i++) S.at((i - 4) * .5, 0, -.02, 0, (4 - i) * .12, 0, () => person(S, { coat: s < 0 || i % 3 === 0 ? 'jacket' : 'frock', R: i % 2 ? [-.2, 1.05, .2] : [-.27, .85, .06], L: i % 3 ? [.26, .86, .06] : [.24, 1.1, .22], footL: [.12, 0, .04 + .08 * (i % 2)], hd: { hat: s < 0 && i % 2 ? 'kepi' : 'none', beard: ['full', 'mous', 'side'][i % 3] }, seed: i })); }, { tris: 2600, cell: .024, patina: PATINA.dark }); });
      // War stands at the south end, Peace at the north
      k.at(0, 2.0, s * 2.62, s > 0 ? 0 : PI, () => { k.mat('bronze', '#6f6a52'); k.box(1.5, .16, .7, 0, 0, .3); k.at(0, .16, .28, () => { k.scale(1.2); statue(k, S => { person(S, { coat: 'robe', woman: s < 0, bareArms: s < 0, R: s > 0 ? [-.32, 1.02, .22] : [-.3, 1.2, .25], L: s > 0 ? [.3, 1.5, .1] : [.26, .9, .16], hd: { hat: s > 0 ? 'helmet' : 'none' }, seed: 4 + s }); if (s > 0) { S.k = .005; S.rope([[-.32, 1.1, .24], [-.33, .6, .28], [-.34, .08, .3]], [.02, .02, .006], .004, 2); S.at(.28, .8, .22, 0, .4, 0, () => S.ell(0, 0, 0, .26, .32, .05, .01)); } else S.rope([[-.3, 1.2, .3], [-.36, 1.45, .32], [-.34, 1.66, .26]], [.02, .05, .02], .02); }, { tris: 2000, cell: .016, patina: PATINA.dark }); }); });
    }
    if (L === 0) for (const s of [1, -1]) k.at(0, 1.45, s * 3.13, s > 0 ? 0 : PI, () => k.text('LOGAN', { size: .24, color: '#c9bfa0' }));
  }
  k.at(0, 5.1, .1, () => { k.scale(1.62); // sword drawn, leading his line, the horse at a trot
    equestrian(k, { patina: PATINA.dark, tris: [7000, 5800], h: { gait: 'trot', neck: .05, tail: 'fly' }, r: { epaulettes: true, sword: false, R: [-.38, 1.8, .2], Rp: [-1, -.3, -.7], hd: { hat: 'slouch', beard: 'mous', hair: 'long' } }, prop: (S, w) => { S.k = .006; S.rope([[w[0], w[1], w[2]], [w[0] - .02, w[1] - .1, w[2] + .3], [w[0] - .04, w[1] - .16, w[2] + .9]], [.016, .016, .006], .005, 3); S.ell(w[0], w[1] - .02, w[2] + .08, .05, .05, .012, .004); } }); });
  if (L === 2) return;
  ovalFence(k, 7.2, 8.4, yr, { h: .9 });
  bed(k, 5.4, 6.4, yr, { sz: 1.15, color: '#d96b52' });
  benchRing(k, 16.2, 28, yr, { gaps: [0, PI * .52, PI * 1.0, PI * 1.47] });
  for (const a of [PI / 4, PI * 3 / 4, PI * 5 / 4, PI * 7 / 4]) lamp(k, Math.sin(a) * 14.6, yr(14.6), Math.cos(a) * 14.6);
  k.light(0, 0, 7, { r: 11 }); k.light(0, 0, -7, { r: 11 });
}
