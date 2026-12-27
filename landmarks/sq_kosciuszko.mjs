// Brigadier General Thaddeus Kosciuszko (1910), Antoni Popiel: northeast corner of Lafayette Square.
import { stack } from './jackson.mjs';
import { statue, person, eagle } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { base, name, rail, flagOn, PI } from './_plinth.mjs';
export const meta = { name: 'Kosciuszko Statue', x: -11.6, z: -1168.1, y: 19.13, front: 0, glow: .35, replaces: ['b1880'], lod: [45, 400],
  info: 'Thaddeus Kosciuszko, the Polish engineer who fortified Saratoga and West Point, by Antoni Popiel, 1910. An American eagle spreads its wings over a globe below him.' };
export function build(k) {
  const L = k.lod, P = PATINA.dark, G = '#bdb9af'; k.solid(true).mat('granite', G);
  // stepped cross-shaped base with a round front, then four low arms that carry the groups
  for (const [w, d, y0, y1] of [[7, 4.4, -1.6, .28], [6.2, 3.6, .28, .56], [5.3, 2.7, .56, 1.5]]) { stack(k, [[w, d, y0], [w, d, y1]]); stack(k, [[d, w, y0], [d, w, y1]]); }
  for (const [w, d] of [[5.45, 2.85], [2.85, 5.45]]) stack(k, [[w, d, 1.5], [w, d, 1.66], [w - .2, d - .2, 1.74]]);
  stack(k, [[2.6, 2.6, 1.7], [2.6, 2.6, 2.0], [2.35, 2.35, 2.3], [1.62, 1.62, 5.0], [1.72, 1.72, 5.1], [2.1, 2.1, 5.24], [2.1, 2.1, 5.46], [1.85, 1.85, 5.55]]);
  name(k, 'KOSCIUSZKO', 4.45, .915, { size: .155, tilt: .135 }); name(k, 'SARATOGA', 1.0, 2.67, { size: .22 });
  k.at(0, 5.55, 0, () => { k.mat('bronze', P.base).solid(false); stack(k, [[1.15, 1.15, 0], [1.05, 1.05, .1]]); k.at(0, .1, 0, () => { k.scale(1.45); statue(k, { coat: 'military', cape: false, epaulettes: true, sash: true, footL: [.13, 0, .2], R: [-.3, 1.02, .3], Rp: [-1, -.3, -.4], L: [.24, .98, .1], Lp: [1, -.1, -.6], sword: true, hd: { hat: 'bicorne', hair: 'long', yaw: -.2 }, prop: (S, w) => S.cap([w[0] - .1, w[1] + .02, w[2]], [w[0] + .16, w[1] + .06, w[2] + .1], .024, .024, .006) }, { tris: 8000, patina: P }); }); });
  if (L < 2) {
    // eagle defending shield, flag and sword above the globe, set against the front of the shaft
    k.mat('bronze', '#53503f').at(0, 1.74, 1.86, () => k.ellipsoid(.92, .74, .66, { y: .22, seg: 24 })); if (!L) { k.mat('bronze', '#77725a'); k.at(0, 1.96, 1.86, () => { for (const a of [-.9, -.3, .3, .9]) k.tube(Array.from({ length: 9 }, (_, i) => { const t = (i / 8 - .15) * 1.9; return [Math.sin(a) * Math.cos(t - .4) * .93, Math.sin(t - .4) * .75, Math.cos(a) * Math.cos(t - .4) * .67]; }), .008, 4); }); }
    k.at(0, 2.56, 1.72, () => { k.scale(1.15); statue(k, S => { eagle(S, { spread: 1, turn: .7 }); S.k = .02; S.box(.1, .1, .1, .2, .035, .16, .02, .02); S.rope([[-.6, .04, .16], [0, .1, .24], [.55, .02, .12]], [.02, .025, .012], .01); }, { tris: 4200, cell: .015, patina: P }); });
    const pair = (s, t, fn) => k.at(s * 1.88, 1.74, .1, s * PI / 2, () => { k.scale(1.14); statue(k, fn, { tris: t, cell: .017, patina: P }); });
    pair(1, 6200, S => { S.at(-.3, 0, -.1, 0, .35, 0, () => person(S, { coat: 'military', open: true, R: [-.1, 1.05, .34], L: [.36, 1.02, .3], twist: .15, hd: { hair: 'long', yaw: .3, pitch: .3 }, sword: true, seed: 2 })); S.at(.42, -.36, .22, .2, -1.0, 0, () => person(S, { coat: 'jacket', footR: [-.12, .36, -.38], footL: [.14, .36, .24], hips: .86, R: [-.12, 1.0, .3], L: [.12, 1.02, .3], hd: { yaw: .3, pitch: -.3, hair: 'long' }, seed: 5 })); flagOn(S, [-.52, .1, -.2], [-.6, 2.3, -.24], .5, .7); });
    pair(-1, 6200, S => { S.at(.25, 0, -.12, 0, -.3, 0, () => person(S, { coat: 'jacket', R: [-.3, 1.7, .1], Rp: [-1, 0, .1], L: [.36, 1.0, .3], hd: { hair: 'long', yaw: -.3 }, seed: 6 })); S.at(-.4, -.38, .24, .12, .9, 0, () => person(S, { coat: 'jacket', footR: [-.12, .38, -.4], footL: [.14, .38, .2], hips: .86, R: [-.28, .9, .3], L: [.3, .8, .2], bend: .25, hd: { pitch: .35, hair: 'long' }, seed: 8 })); });
    rail(k, 4.3);
  }
  k.light(0, 0, 4, { r: 9 });
}
