// Major General James B. McPherson (1876), Louis Rebisso, in McPherson Square.
import { Kit } from '../src/kit/kit.mjs';
import { stack, oval, radial, bed, ovalFence, benchRing, lamp } from './jackson.mjs';
import { equestrian, statue, sheet, eagle, seated, wear, head } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI;
const yr = radial([[4, -.1], [5, -.25], [8, -.44], [13, -.7]]);
export const meta = { name: 'General McPherson Statue', x: 97.8, z: -1383.8, front: 205, glow: .4, replaces: ['b1194'], lod: [60, 420], clear: oval(13, 13, 14),
  info: 'Louis Rebisso’s 1876 equestrian statue of General James B. McPherson, killed at the Battle of Atlanta, was cast from captured cannon.' };
export function build(k) {
  const L = k.lod;
  k.mat('granite', '#a5a29b');
  stack(k, [[4.8, 6.6, -1.6], [4.8, 6.6, .1]]); stack(k, [[4.1, 5.9, .1], [4.1, 5.9, .4]]); stack(k, [[3.4, 5.2, .4], [3.4, 5.2, .7]]);
  stack(k, [[2.8, 4.6, .7], [2.75, 4.55, 1.15], [2.45, 4.25, 1.35]]); stack(k, [[2.25, 4.05, 1.35], [2.05, 3.85, 3.2]]); stack(k, [[2.1, 3.9, 3.2], [2.55, 4.35, 3.42], [2.55, 4.35, 3.65], [2.15, 3.95, 3.78]]);
  if (L === 0) k.at(0, 2.35, 2.04, () => k.text('McPHERSON', { size: .19, color: '#45423c' }));
  k.at(0, 3.78, .1, () => { k.scale(1.3); // turned in the saddle to survey the field, field glasses in his right hand
    equestrian(k, { patina: PATINA.dark, h: { gait: 'stand', turn: .35, neck: -.05, tail: 'fall' }, r: { twist: -.55, epaulettes: true, boots: 'high', R: [-.3, 1.98, .22], Rp: [-1, -.8, -.2], hd: { beard: 'full', yaw: -.25, hair: 'short' } }, prop: (S, w) => { for (const q of [-.03, .03]) S.cap([w[0] + q, w[1] + .06, w[2] + .02], [w[0] + q, w[1] + .05, w[2] + .16], .026, .034, .006); } }); });
  if (L === 2) return;
  bed(k, 3.9, 5.2, yr, { sz: 1.15, color: '#e0b23e' });
  ovalFence(k, 5.8, 6.8, yr, { h: .8 });
  benchRing(k, 11.4, 16, yr, { gaps: [0, PI * .28, PI * .75, PI, PI * 1.3, PI * 1.72] });
  for (const a of [PI * .5, PI * 1.5]) lamp(k, Math.sin(a) * 10.5, yr(10.5), Math.cos(a) * 10.5);
  k.light(0, 0, 5, { r: 10 });
}
