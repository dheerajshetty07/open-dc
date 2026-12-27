// General Nathanael Greene (1877), Henry Kirke Brown, in the middle of Stanton Park.
import { stack, oval, radial, bed, ovalFence } from './jackson.mjs';
import { equestrian } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
export const meta = { name: 'Nathanael Greene Statue', x: 3099.2, z: -453.3, y: 25.72, front: 243, glow: .35, replaces: ['b14109'], lod: [60, 420], clear: oval(4.6, 4.6, 12),
  info: 'General Nathanael Greene, who commanded the Continental Army in the South, by Henry Kirke Brown, 1877, in the middle of Stanton Park.' };
export function build(k) {
  const L = k.lod; k.solid(true).mat('granite', '#b7b3aa'); stack(k, [[3.6, 6.2, -1.6], [3.6, 6.2, .3]]); stack(k, [[3.0, 5.6, .3], [3.0, 5.6, .62]]); stack(k, [[2.65, 5.2, .62], [2.65, 5.2, 1.0], [2.3, 4.85, 1.3], [2.15, 4.6, 1.4], [2.05, 4.5, 3.3], [2.2, 4.65, 3.4], [2.6, 5.05, 3.6], [2.6, 5.05, 3.82], [2.2, 4.6, 3.95]]);
  if (!L) for (const s of [1, -1]) k.at(s * 1.075, 2.35, 0, s * Math.PI / 2, () => k.text('GREENE', { size: .42, color: '#6b665c' }));
  k.at(0, 3.95, .05, () => { k.scale(1.5); equestrian(k, { patina: PATINA.dark, h: { gait: 'walk', neck: -.05, tail: 'fall' }, r: { epaulettes: true, sash: true, R: [-.52, 2.3, .52], Rp: [-1, -.8, 0], hd: { hat: 'tricorne', hair: 'queue', yaw: -.3 } }, prop: (S, w) => S.cap(w, [w[0] - .03, w[1] + .02, w[2] + .17], .014, .009, .004) }); });
  if (L < 2) { const y = radial([[3, 0], [10, -.12]]); bed(k, 3.9, 4.7, y, { sz: 1.2, color: '#c94f68' }); }
  k.light(0, 0, 5, { r: 9 }); k.light(0, 0, -5, { r: 9 });
}
