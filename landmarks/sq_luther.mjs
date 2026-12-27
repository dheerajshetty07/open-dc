// Martin Luther (1884), a cast of Ernst Rietschel's Worms statue, in front of Luther Place Church on Thomas Circle.
import { stack } from './jackson.mjs';
import { statue, person } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
export const meta = { name: 'Martin Luther Statue', x: 307.7, z: -1895, y: 27.32, front: 180, glow: .3, replaces: ['b1195'], lod: [45, 400],
  info: 'Martin Luther with his Bible, an 1884 casting of Ernst Rietschel’s statue in Worms, stands before Luther Place Memorial Church.' };
export function build(k) {
  const L = k.lod, P = PATINA.green; k.solid(true).mat('granite', '#b4aca4'); stack(k, [[2.9, 2.9, -1.4], [2.9, 2.9, .2], [2.6, 2.6, .5]]); k.mat('granite', '#c5beb4'); stack(k, [[2.15, 2.15, .5], [2.05, 2.05, .75], [1.75, 1.75, .9], [1.65, 1.65, 3.1], [1.75, 1.75, 3.2], [2.0, 2.0, 3.34], [2.0, 2.0, 3.55], [1.75, 1.75, 3.62]]);
  if (!L) k.at(0, 2.0, .875, () => k.text('MARTIN LUTHER', { size: .108, color: '#5f584e' }));
  k.at(0, 3.62, 0, () => { k.mat('bronze', P.base); stack(k, [[1.3, 1.3, 0], [1.2, 1.2, .1]]); k.at(0, .1, 0, () => { k.scale(1.9); statue(k, S => { person(S, { coat: 'robe', R: [.02, 1.14, .3], Rp: [-1, -.3, .1], L: [.14, 1.04, .26], Lp: [1, -.4, -.2], footL: [.12, 0, .1], cape: 'wide', hd: { hair: 'short', pitch: -.15, yaw: -.1 }, seed: 5 }); S.k = .012; S.box(.1, 1.1, .25, .085, .12, .035, .01, .008); }, { tris: 8000, patina: P }); }); });
  k.light(0, 0, 4, { r: 8 });
}
