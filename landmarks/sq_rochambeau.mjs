// General Comte Jean de Rochambeau (1902), Fernand Hamar: southwest corner of Lafayette Square.
import { stack } from './jackson.mjs';
import { statue, person, sheet, eagle } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { base, name, rail, flagOn, PI } from './_plinth.mjs';
export const meta = { name: 'Rochambeau Statue', x: -215.1, z: -1057, y: 18.61, front: 180, glow: .35, replaces: ['b1885'], lod: [45, 400],
  info: 'The Comte de Rochambeau, commander of the French army at Yorktown, by Fernand Hamar, 1902. Below him Liberty raises the flags of France and America beside an eagle.' };
export function build(k) {
  const L = k.lod, P = PATINA.dark; k.solid(true).mat('granite', '#c3bfb2'); base(k, 7, 2, .24, .5);
  // flaring limestone pedestal that sweeps up into a tall tapered shaft
  k.mat('marble', '#d3cfc2'); stack(k, [[5.5, 5.2, .48], [5.5, 5.2, .9], [5.2, 4.9, 1.0], [3.9, 3.6, 1.35], [3.35, 3.1, 1.9], [3.3, 3.05, 2.15], [3.6, 3.35, 2.25], [3.6, 3.35, 2.5]]); stack(k, [[2.75, 2.5, 2.5], [2.75, 2.5, 2.7], [2.5, 2.3, 2.85], [1.8, 1.7, 5.0], [1.9, 1.8, 5.1], [2.25, 2.15, 5.25], [2.25, 2.15, 5.45], [2, 1.9, 5.52]]);
  name(k, 'ROCHAMBEAU', 2.32, 1.72, { size: .17 });
  k.at(0, 5.52, 0, () => { k.mat('bronze', P.base).solid(false); stack(k, [[1.35, 1.35, 0], [1.25, 1.25, .1]]); k.at(0, .1, 0, () => { k.scale(1.5); statue(k, S => { person(S, { coat: 'frock', open: true, twist: -.12, footR: [-.13, 0, -.04], footL: [.17, .16, .16], R: [-.6, 1.62, .3], Rp: [-.4, -1, -.2], fist: false, L: [.36, .98, .22], epaulettes: true, boots: true, sword: false, sash: false, hd: { hat: 'bicorne', hair: 'queue', yaw: -.4 }, prop: (S, r, l) => sheet(S, [[[l[0] - .02, l[1] + .03, l[2] + .05], [l[0] + .22, l[1] + .0, l[2] + .02]], [[l[0] - .04, l[1] - .16, l[2] + .07], [l[0] + .2, l[1] - .2, l[2] + .0]], [[l[0] + .0, l[1] - .34, l[2] + .02], [l[0] + .18, l[1] - .36, l[2] + .05]]], { n: 9, r: .02, k: .03, fold: .003 }) }); S.k = .02; S.at(.3, .16, -.16, PI / 2, .5, 0, () => S.drum(0, 0, -.24, .24, .15, .15, .02)); S.ell(.2, .06, .16, .16, .09, .13, .03); S.ball([.42, .09, .12], .09, .01); }, { tris: 8500, patina: P }); }); });
  if (L < 2) {
    // Liberty with the two flags, sword in hand, an eagle at her side on the prow
    k.at(.05, 2.5, 1.5, () => { k.scale(1.3); statue(k, S => { S.at(-.1, .3, 0, () => person(S, { coat: 'robe', woman: true, bareArms: true, bend: .04, footL: [.12, 0, .28], R: [-.36, 1.05, .3], Rp: [-1, -.2, .1], L: [.34, 1.55, -.05], Lp: [1, .1, .2], hd: { hair: 'woman', pitch: .1, yaw: -.3 }, seed: 4 })); S.k = .006; S.rope([[-.46, 1.36, .32], [-.52, .95, .42], [-.58, .5, .52]], [.02, .02, .008], .004, 2); flagOn(S, [.2, .5, -.1], [.34, 2.75, -.28], .62, .9); flagOn(S, [.1, .5, -.12], [.05, 2.45, -.34], -.6, .8);
      S.at(.42, .25, .28, 0, .3, 0, () => S.scaled(.78, () => eagle(S, { spread: .7, turn: -.6 }))); S.k = .05; S.ell(0, .16, .12, .55, .2, .34, .08); for (let i = 0; i < 4; i++) S.rope([[-.55, .05 + i * .05, .2], [0, .1 + i * .05, .46], [.55, .05 + i * .05, .2]], .035, .03); }, { tris: 9500, cell: .017, patina: P }); });
    rail(k, 4.3);
  }
  k.light(0, 0, 4, { r: 9 });
}
