// Lieutenant General Winfield Scott (1874), Henry Kirke Brown: bronze cast from captured cannon on a colossal granite pedestal.
import { Kit } from '../src/kit/kit.mjs';
import { stack, oval, bed, ovalFence } from './jackson.mjs';
import { equestrian, statue, sheet, eagle, seated, wear, head } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI;
export const meta = { name: 'General Winfield Scott Statue', x: -111.8, z: -1970.8, front: 180, glow: .4, replaces: ['b1197'], lod: [60, 420], clear: oval(6, 7.5, 14),
  info: 'Henry Kirke Brown’s 1874 statue of General Winfield Scott, cast from cannon captured in the Mexican War, rides atop great blocks of granite in Scott Circle.' };
const G = '#aeaaa2';
export function build(k) {
  const L = k.lod, yr = () => 0;
  k.mat('granite', G);
  stack(k, [[6.4, 9, -1.6], [6.4, 9, .28]]); stack(k, [[5.6, 8.2, .28], [5.6, 8.2, .62]]); stack(k, [[4.8, 7.4, .62], [4.8, 7.4, .98]]);
  stack(k, [[4.1, 6.7, .98], [4.05, 6.65, 1.7], [3.7, 6.3, 1.95]]);
  stack(k, [[3.3, 5.9, 1.95], [3.15, 5.75, 4.3]]);
  stack(k, [[3.2, 5.8, 4.3], [3.75, 6.35, 4.6], [3.75, 6.35, 4.95], [3.3, 5.9, 5.1]]);
  stack(k, [[2.6, 5.1, 5.1], [2.45, 4.95, 5.45]]);
  if (L === 0) { k.at(0, 3.2, 2.95, () => { k.text('SCOTT', { size: .46, color: '#4c4943' }); }); for (const s of [1, -1]) k.at(s * 1.65, 3.2, 0, s * PI / 2, () => k.text('WINFIELD SCOTT', { size: .3, color: '#4c4943' })); }
  k.at(0, 5.45, .1, () => { k.scale(1.6); // the heavy old general at rest, baton on his thigh, on a small quiet mare
    equestrian(k, { patina: PATINA.dark, big: 1.13, h: { gait: 'stand', neck: .05 }, r: { heavy: 1.22, epaulettes: true, sash: true, R: [-.36, 1.74, .16], Rp: [-1, -.2, -.8], hd: { hat: 'bicorne', hair: 'short', beard: 'side' } }, prop: (S, w) => S.cap([w[0] - .02, w[1] - .02, w[2] - .06], [w[0] + .03, w[1] + .1, w[2] + .3], .017, .019, .004) }); });
  if (L === 2) return;
  bed(k, 4.6, 5.8, yr, { sz: 1.3, color: '#d8545e' });
  ovalFence(k, 6.4, 8.2, yr, { h: .8 });
  k.light(0, 0, 7, { r: 12 }); k.light(0, 0, -7, { r: 12 });
}
