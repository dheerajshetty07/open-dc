// Admiral David G. Farragut (1881), Vinnie Ream, in Farragut Square: telescope in hand, foot on a capstan, mortars at the corners.
import { Kit } from '../src/kit/kit.mjs';
import { stack, oval, radial, bed, ovalFence, benchRing, lamp } from './jackson.mjs';
import { statue, person } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI;
const yr = radial([[4, -.05], [8, -.32], [13, -.6]]);
export const meta = { name: 'Admiral Farragut Statue', x: -322.3, z: -1381.8, front: 156, glow: .4, replaces: ['b1193'], lod: [60, 420], clear: oval(13, 13, 14),
  info: 'Vinnie Ream’s 1881 statue of Admiral David Farragut, cast from the bronze propeller of his flagship USS Hartford, stands in Farragut Square.' };
export function build(k) {
  const L = k.lod;
  // three tiers of rough pink-grey granite with a rock-faced block at every corner, then a tapered shaft
  k.mat('granite', '#b0a097'); stack(k, [[6.6, 6.6, -1.6], [6.6, 6.6, .3]]); stack(k, [[5.5, 5.5, .3], [5.5, 5.5, .72]]); stack(k, [[4.3, 4.3, .72], [4.3, 4.3, 1.2]]);
  k.mat('granite', '#b3a59c'); stack(k, [[2.95, 2.95, 1.2], [2.95, 2.95, 1.7], [2.6, 2.6, 1.86], [2.5, 2.5, 2.2]]); stack(k, [[2.15, 2.15, 2.2], [1.72, 1.72, 4.5]]); stack(k, [[1.8, 1.8, 4.5], [2.2, 2.2, 4.68], [2.2, 2.2, 4.92], [1.9, 1.9, 5.02]]); stack(k, [[1.45, 1.45, 5.02], [1.38, 1.38, 5.2]]);
  if (L === 0) k.at(0, 4.18, .915, () => { k.rotX(-.093); k.text('FARRAGUT', { size: .17, color: '#7a6d64' }); });
  const P = PATINA.dark;
  // the admiral: left foot up on a coil of rope and a block, spyglass across his body
  k.at(0, 5.2, 0, () => { k.scale(1.72); statue(k, S => { person(S, { coat: 'frock', open: true, footR: [-.13, 0, -.05], footL: [.14, .3, .26], R: [-.24, .92, .26], Rp: [-1, -.1, -.4], L: [.08, 1.2, .27], Lp: [1, -.5, -.1], sword: true, boots: false, epaulettes: false, hd: { hat: 'kepi', yaw: -.15, hair: 'short' } }); S.k = .006; S.cap([-.33, .82, .3], [.05, 1.3, .3], .026, .036, .004); S.cap([-.1, 1.11, .3], [.06, 1.31, .3], .036, .042, .004); S.k = .02; S.box(.15, .1, .32, .2, .1, .18, .015, .01); for (let i = 0; i < 4; i++) { const y = .05 + i * .06, q = .2 + .018 * Math.sin(i * 2); S.rope(Array.from({ length: 13 }, (_, j) => [.15 + Math.sin(j / 12 * 2 * PI) * q * 1.12, y, .32 + Math.cos(j / 12 * 2 * PI) * q]), .032, .008, 2); } }, { tris: 9500, patina: P }); });
  if (L === 2) return;
  // green bronze mortars on the corner blocks
  for (const sx of [1, -1]) for (const sz of [1, -1]) k.at(sx * 2.35, .72, sz * 2.35, Math.atan2(sx, sz), () => { k.mat('granite', '#b0a097').solid(true).box(1.15, .5, 1.15, 0, -.1); k.mat('bronze', '#5f7a66'); k.at(0, .4, 0, () => { for (const s of [1, -1]) k.box(.12, .34, .8, s * .3, 0); k.box(.7, .1, .9); k.at(0, .38, -.08, () => { k.rotX(PI / 2 - .8); k.lathe([[0, -.3], [.2, -.24], [.27, 0], [.25, .3], [.3, .34], [.3, .58], [.2, .58], [.18, .3], [0, .3]], { seg: L ? 10 : 18 }); }); }); });
  bed(k, 4.8, 6.2, yr, { color: '#e3b43a' });
  ovalFence(k, 6.8, 6.8, yr, { h: .8 });
  benchRing(k, 11.6, 16, yr, { gaps: [0, PI * .28, PI * .75, PI, PI * 1.3, PI * 1.72] });
  for (const a of [PI * .5, PI * 1.5]) lamp(k, Math.sin(a) * 10.8, yr(10.8), Math.cos(a) * 10.8);
  k.light(0, 0, 5, { r: 10 });
}
