// General Marquis Gilbert de Lafayette (1891), Falguiere and Mercie: southeast corner of Lafayette Square.
import { MARBLE, stack } from './jackson.mjs';
import { statue, person, sheet } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { base, die, name, rail, PI } from './_plinth.mjs';
export const meta = { name: 'Lafayette Statue', x: -11.9, z: -1057.1, y: 17.29, front: 180, glow: .35, replaces: ['b1884'], lod: [45, 400],
  info: 'The Marquis de Lafayette, 1891, by Falguiere and Mercie. A figure of America lifts a sword to him; French officers who served in the Revolution stand at the sides.' };
export function build(k) {
  const L = k.lod, P = PATINA.dark; k.solid(true).mat('granite', '#b1ada4'); base(k, 7.6);
  k.mat('marble', '#cfcbc0'); die(k, 3.7, 3.7, .66, 1.45, .97); const y = die(k, 2.5, 2.5, 2.1, 4.05, .84);
  name(k, 'LAFAYETTE', 1.45, 1.9);
  k.at(0, y, 0, () => { k.mat('bronze', P.base).solid(false); stack(k, [[1.25, 1.25, 0], [1.15, 1.15, .1]]); k.at(0, .1, 0, () => { k.scale(1.5); statue(k, { coat: 'frock', open: true, footL: [.13, 0, .2], R: [-.3, 1.08, .3], L: [.24, 1.0, .24], sword: true, hd: { hair: 'queue', yaw: .15 }, prop: (S, r, l) => sheet(S, [[[.14, 1.08, .22], [.34, 1.06, .1]], [[.12, .82, .24], [.38, .8, .12]], [[.16, .5, .22], [.4, .46, .1]]], { n: 6, r: .034, k: .035, fold: .018 }) }, { tris: 8000, patina: P }); }); });
  if (L < 2) {
    const g = (x, z, ry, s, t, o) => k.at(x, 2.16, z, ry, () => { k.scale(s); statue(k, o, { tris: t, cell: .017, patina: P }); });
    // America, half draped, holds up the sword
    g(-.1, 1.62, 0, 1.28, 5600, S => { person(S, { coat: 'robe', woman: true, bareArms: true, bend: -.06, footR: [-.12, 0, -.06], footL: [.12, 0, .16], R: [-.1, 1.86, -.02], Rp: [-1, .2, .2], L: [.28, 1.2, .26], hd: { hair: 'woman', pitch: -.4 }, seed: 4 }); S.k = .005; S.rope([[-.1, 1.78, .02], [-.04, 2.2, -.06], [.0, 2.62, -.14]], [.02, .02, .01], .004, 2); S.cap([-.17, 1.95, 0], [-.02, 1.93, -.02], .012, .012, .004); });
    for (const s of [1, -1]) { g(s * 1.7, .42, s * PI / 2 - s * .2, 1.14, 5000, S => { S.at(-.24, 0, 0, 0, .25, 0, () => person(S, { coat: 'military', hd: { hat: s > 0 ? 'bicorne' : 'tricorne', hair: 'queue', yaw: -.4 }, R: [-.3, 1.0, .26], epaulettes: true, boots: true, sword: true, seed: 2 })); S.at(.42, 0, -.06, 0, -.35, 0, () => person(S, { coat: 'military', hd: { hair: 'queue', yaw: .4 }, L: [.3, 1.12, .3], R: [-.26, .84, .1], epaulettes: true, seed: 5 })); if (s > 0) { S.k = .015; S.cap([.0, .05, .34], [.42, .95, .3], .028, .024, .01); S.rope([[-.22, .32, .34], [-.02, .06, .36], [.28, .1, .38]], [.02, .045, .02], .01); S.cap([.26, .86, .3], [.52, .8, .32], .018, .018, .01); } }); }
    // two children at the back
    for (const s of [1, -1]) g(s * .36, -1.62, PI - s * .25, .82, 1900, { coat: 'nude', R: s > 0 ? [-.2, 1.6, .2] : [-.3, 1.0, .2], L: s > 0 ? [.3, 1.0, .2] : [.2, 1.6, .2], hd: { hair: 'long', yaw: s * .3 }, seed: 3 });
    k.at(0, -.32, 0, () => rail(k, 4.5)); // the statue stands on a small mound, the rail on the lawn
  }
  k.light(0, 0, 4, { r: 9 });
}
