// Lieutenant General George Washington at the Battle of Princeton (1860), Clark Mills, in Washington Circle.
import { Kit } from '../src/kit/kit.mjs';
import { stack, oval, radial, bed, ovalFence, benchRing, lamp } from './jackson.mjs';
import { equestrian, statue, sheet, eagle, seated, wear, head } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI;
const yr = radial([[5, -.07], [13, -.44], [20, -.7]]);
export const meta = { name: 'George Washington Statue, Washington Circle', x: -1290.1, z: -1447.9, front: 117, glow: .4, replaces: ['b16152'], lod: [60, 420], clear: oval(13, 13, 16),
  info: 'Clark Mills’s 1860 equestrian statue shows George Washington at the Battle of Princeton, his horse shying from the cannon fire, facing down Pennsylvania Avenue toward the Capitol.' };
export function build(k) {
  const L = k.lod;
  // plain blocks of white marble, a plinth and a rough-hewn top
  k.mat('marble', '#cfccc1');
  stack(k, [[3.5, 5.5, -1.6], [3.5, 5.5, .62], [3.3, 5.3, .74]]); stack(k, [[2.95, 4.95, .74], [2.85, 4.85, 2.55]]); stack(k, [[2.95, 4.95, 2.55], [2.95, 4.95, 2.92], [2.6, 4.6, 3.02], [1.7, 3.6, 3.16]]);
  if (L === 0) for (const s of [1, -1]) k.at(s * 1.5, 2.73, 0, s * PI / 2, () => k.text('WASHINGTON', { size: .2, color: '#8b877c' }));
  k.at(0, 3.1, .05, () => { k.scale(1.24); // the horse recoils from the guns at Princeton, neck bowed, tail arched; Washington upright with his sword drawn low
    equestrian(k, { patina: PATINA.dark, h: { gait: 'shy', neck: .12, tail: 'arch', mane: -1 }, r: { epaulettes: true, sash: true, sword: false, R: [-.36, 1.82, .16], Rp: [-1, -.3, -.7], hd: { hat: 'bicorne', hair: 'queue' } }, prop: (S, w) => { S.k = .006; S.rope([[w[0], w[1], w[2]], [w[0] - .02, w[1] - .1, w[2] + .3], [w[0] - .04, w[1] - .16, w[2] + .9]], [.016, .016, .006], .005, 3); S.ell(w[0], w[1] - .02, w[2] + .08, .05, .05, .012, .004); } }); });
  if (L === 2) return;
  bed(k, 4.4, 6, yr, { color: '#c0455c' });
  benchRing(k, 18.2, 24, yr, { gaps: [0, PI / 2, PI, -PI / 2] });
  for (const a of [PI / 4, PI * 3 / 4, PI * 5 / 4, PI * 7 / 4]) lamp(k, Math.sin(a) * 14.5, yr(14.5), Math.cos(a) * 14.5);
  k.light(0, 0, 6, { r: 11 }); k.light(0, 0, -6, { r: 11 });
}
