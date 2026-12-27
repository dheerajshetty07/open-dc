// Major General Friedrich Wilhelm von Steuben (1910), Albert Jaegers: northwest corner of Lafayette Square.
import { stack } from './jackson.mjs';
import { statue, person } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { base, die, name, rail, PI } from './_plinth.mjs';
export const meta = { name: 'von Steuben Statue', x: -214.5, z: -1168.1, y: 21.05, front: 315, glow: .35, replaces: ['b1881'], lod: [45, 400],
  info: 'Baron von Steuben, who drilled the Continental Army at Valley Forge, by Albert Jaegers, 1910. The side groups are Military Instruction and Commemoration.' };
export function build(k) {
  const L = k.lod, P = PATINA.dark; k.solid(true).mat('granite', '#b5b1a8'); base(k, 7, 3, .22, .5); stack(k, [[5.5, 3.0, .66], [5.5, 3.0, 1.5], [5.65, 3.15, 1.6], [5.65, 3.15, 1.75]]); const y = die(k, 2.2, 2.1, 1.75, 3.2, .84);
  name(k, 'STEUBEN', 1.0, 1.54, { size: .3, tilt: 0 });
  k.at(0, y, 0, () => { k.mat('bronze', P.base).solid(false); stack(k, [[1.2, 1.2, 0], [1.1, 1.1, .1]]); k.at(0, .1, 0, () => { k.scale(1.52); statue(k, { coat: 'frock', cape: 'wide', footR: [-.16, 0, .06], footL: [.14, 0, .0], R: [-.18, 1.0, .24], Rp: [-1, -.1, -.3], L: [.27, .95, .1], Lp: [1, -.1, -.5], epaulettes: true, boots: true, sword: true, hd: { hat: 'bicorne', hair: 'queue', yaw: .15 } }, { tris: 8000, patina: P }); }); });
  if (L < 2) {
    for (const s of [1, -1]) k.at(s * 1.95, 1.75, .1, s * .5, () => { k.solid(false); k.mat('granite', '#b5b1a8').box(1.3, .3, 1.2, 0, 0, 0); k.at(0, .3, 0, () => { k.scale(1.02); statue(k, s < 0 ? // Military Instruction: an older warrior teaches a youth the sword
      S => { S.at(-.2, 0, -.1, 0, .3, 0, () => person(S, { coat: 'nude', R: [-.3, 1.0, .3], L: [.4, 1.15, .28], hd: { hat: 'helmet', beard: 'full', yaw: .4 } })); S.at(.36, 0, .22, 0, -.5, 0, () => S.scaled(.9, () => person(S, { coat: 'nude', R: [-.2, 1.1, .34], L: [.1, 1.12, .36], bend: .08, hd: { hair: 'short', yaw: .2 } }))); S.k = .005; S.rope([[.2, 1.02, .5], [.12, 1.4, .56], [.04, 1.8, .62]], [.02, .024, .008], .004, 2); }
      : S => { person(S, { coat: 'robe', woman: true, R: [-.34, .95, .22], L: [.3, 1.5, .12], Lp: [1, -.2, .2], hd: { hair: 'woman', pitch: .3 }, seed: 4 }); S.at(.42, 0, .26, 0, -.7, 0, () => S.scaled(.62, () => person(S, { coat: 'nude', R: [-.2, 1.4, .24], L: [.2, 1.2, .3], hd: { hair: 'long', pitch: -.3 } }))); S.k = .02; S.rope([[.26, 1.5, .16], [.34, 1.75, .12], [.3, 1.95, .02]], [.02, .05, .015], .02); }, { tris: 5600, cell: .017, patina: P }); }); });
    rail(k, 4.3);
  }
  k.light(0, 0, 4, { r: 9 });
}
