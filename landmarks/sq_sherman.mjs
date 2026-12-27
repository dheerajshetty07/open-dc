// General William Tecumseh Sherman Monument (1903), Carl Rohl-Smith and others, south of the Treasury.
import { stack } from './jackson.mjs';
import { equestrian, statue, person, sheet, eagle } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { relief, PI } from './_plinth.mjs';
export const meta = { name: 'General Sherman Monument', x: 81.9, z: -721, y: 9.58, front: 0, glow: .4, replaces: ['b1874'], lod: [70, 480],
  info: 'General William Tecumseh Sherman, 1903, on the spot where he is said to have reviewed the Union army in May 1865. Figures of War and Peace stand at the sides and a soldier of each branch guards every corner.' };
export function build(k) {
  const L = k.lod, G = '#c6c1b4', P = PATINA.dark; k.solid(true);
  // paved terrace with a mosaic band, then three broad steps cut by corner blocks
  k.mat('plaza', '#c9c3b5'); const oct = (w, d, c) => [[w, d - c], [w - c, d], [-w + c, d], [-w, d - c], [-w, -d + c], [-w + c, -d], [w - c, -d], [w, -d + c]].reverse(); k.prism(oct(10.6, 11.7, 2.8), -1.4, .1); k.mat('paver', '#8d6f58').prism(oct(8.7, 9.6, 2), .08, .125); k.mat('plaza', '#cfc9bb').prism(oct(8.3, 9.2, 1.8), .1, .15);
  k.mat('granite', G); for (let i = 0; i < 12; i++) { const w = 17.2 - i * .64; stack(k, [[w, w, i ? .1 + i * .16 : -1], [w, w, .26 + i * .16]]); } const Y = 2.02;
  for (const a of [1, 3, 5, 7]) k.at(Math.sin(a * PI / 4) * 9.3, 0, Math.cos(a * PI / 4) * 9.3, a * PI / 4, () => { k.mat('granite', G).box(2.5, Y + .12, 5, 0, 0, -1.2); for (const s of [1, -1]) k.box(.4, .62, 3.6, s * 1.4, 0, .4); k.mat('granite', G).box(1.0, .16, 1.0, 0, Y + .12); if (L < 2) k.at(0, Y + .28, 0, () => { k.scale(1.12); statue(k, { coat: 'jacket', boots: a % 4 === 1, R: [-.1, 1.12, .27], L: [.09, 1.0, .29], Lp: [1, -.2, -.3], sword: a > 4, hd: { hat: a === 5 ? 'slouch' : 'kepi', beard: ['none', 'mous', 'none', 'full'][(a - 1) / 2] }, prop: S => { if (a < 5) { S.k = .008; S.cap([.05, .04, .3], [-.02, .98, .31], .034, .024, .006); S.cap([-.02, .98, .31], [-.05, 1.42, .31], .014, .012, .004); } } }, { tris: 3300, cell: .018, patina: P }); }); });
  // pedestal: stepped plinth with panels, then a tall plain tapering shaft
  k.mat('granite', G); stack(k, [[6.6, 8.0, Y], [6.6, 8.0, Y + .7], [6.3, 7.7, Y + .85], [6.3, 7.7, Y + 1.15], [5.6, 7.0, Y + 1.3], [5.1, 6.5, Y + 1.5], [4.95, 6.35, Y + 3.3], [5.3, 6.7, Y + 3.42], [5.3, 6.7, Y + 3.62], [4.0, 5.6, Y + 3.8]]); stack(k, [[3.8, 5.5, Y + 3.7], [3.2, 4.9, Y + 7.3], [3.45, 5.15, Y + 7.4], [3.45, 5.15, Y + 7.6], [3.1, 4.8, Y + 7.75]]);
  if (L < 2) { for (const s of [1, -1]) k.at(0, Y + 1.75, s * 3.23, s > 0 ? 0 : PI, () => relief(k, 2.9, 1.3, 9, { tris: 1700, hats: 'kepi', seed: s + 4 }));
    for (const s of [1, -1]) k.at(s * 2.5, 0, 0, s * PI / 2, () => { for (const q of [1, -1]) k.at(q * 2.05, Y + 1.75, 0, () => { k.mat('bronze', P.hollow).box(1.6, 1.25, .1); k.mat('bronze', P.base).box(1.4, 1.05, .06, 0, .1, .05); k.mat('granite', G); }); k.mat('granite', G).box(1.9, 2.5, 1.2, 0, Y + 1.3, .3);
      k.at(0, Y + 3.8, .45, () => { k.scale(1.32); statue(k, S => { person(S, { coat: 'robe', woman: true, bareArms: true, R: s > 0 ? [-.22, 1.2, .24] : [-.3, .9, .2], L: s > 0 ? [.22, 1.2, .24] : [.3, 1.2, .24], hd: { hair: 'woman', pitch: s > 0 ? -.25 : .1 }, seed: 3 + s }); if (s > 0) { S.at(.44, 0, .16, 0, -.4, 0, () => S.scaled(.62, () => eagle(S, { spread: .7, turn: .8 }))); S.k = .04; S.cap([-.5, .12, .3], [.2, .13, .4], .13, .1, .06); S.ball([.34, .15, .42], .085, .02); } else for (const q of [1, -1]) S.at(q * .4, 0, .16, 0, -q * .5, 0, () => S.scaled(.6, () => person(S, { coat: 'nude', R: [-.2, 1.2, .3], L: [.2, 1.4, .24], hd: { hair: 'long' } }))); }, { tris: 4200, cell: .017, patina: P }); }); }); }
  if (!L) k.at(0, Y + 5.6, 2.42, () => { k.rotX(-.08); k.text('SHERMAN', { size: .4, color: '#6e685b' }); });
  k.at(0, Y + 7.75, .1, () => { k.mat('bronze', P.base); stack(k, [[1.7, 3.7, 0], [1.6, 3.6, .12]]); k.at(0, .12, 0, () => { k.scale(1.62); equestrian(k, { patina: P, tris: [7000, 5600], h: { gait: 'stand', neck: -.05, turn: -.15, tail: 'fall' }, r: { R: [-.2, 1.76, .24], cape: false, hd: { beard: 'full', hat: 'none', yaw: -.35, hair: 'short' } } }); }); });
  for (const a of [0, .5, 1, 1.5]) k.light(Math.sin(a * PI) * 6, .3, Math.cos(a * PI) * 6, { r: 11 });
}
