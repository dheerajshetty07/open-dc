// Daniel Webster Memorial (1900), Gaetano Trentanove, west side of Scott Circle.
import { stack } from './jackson.mjs';
import { statue, person } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { base, die, name, relief, PI } from './_plinth.mjs';
export const meta = { name: 'Daniel Webster Memorial', x: -178.4, z: -1970.8, y: 22.76, front: 90, glow: .35, replaces: ['b1196'], lod: [45, 400],
  info: 'Senator Daniel Webster, by Gaetano Trentanove, 1900. Bronze panels show his reply to Hayne and the dedication of the Bunker Hill Monument.' };
export function build(k) {
  const L = k.lod, P = PATINA.green; k.solid(true).mat('granite', '#c3bfb5'); base(k, 5.3, 3, .26, .42); stack(k, [[3.5, 3.5, .78], [3.5, 3.5, 1.35], [3.2, 3.2, 1.55]]); const y = die(k, 2.5, 2.5, 1.5, 3.35, .9);
  name(k, 'WEBSTER', 1.08, 1.77, { size: .3 });
  if (L < 2) for (const s of [1, -1]) k.at(0, 2.55, s * 1.2, s > 0 ? 0 : PI, () => relief(k, 1.75, 1.15, 6, { patina: P, tris: 2300, seed: s + 3 }));
  if (!L) ['LIBERTY AND UNION', 'NOW AND FOREVER', 'ONE AND INSEPARABLE'].forEach((t, i) => k.at(1.21, 3.3 - i * .26, 0, PI / 2, () => k.text(t, { size: .13, color: '#5b564c' })));
  k.at(0, y, 0, () => { k.mat('bronze', P.base); stack(k, [[1.2, 1.2, 0], [1.1, 1.1, .1]]); k.at(0, .1, 0, () => { k.scale(2.0); statue(k, web, { tris: 8500, patina: P }); }); });
  k.light(0, 0, 4, { r: 8 });
}
function web(S) { person(S, { coat: 'frock', open: true, footR: [-.13, 0, .08], footL: [.12, 0, -.06], R: [-.3, .96, .22], Rp: [-1, 0, -.6], L: [.26, .84, .02], boots: false, belt: false, hd: { hair: 'short', pitch: -.04 }, seed: 2 }); S.k = .02; S.box(-.34, .45, .22, .12, .42, .1, .02, .01); S.box(-.34, .88, .22, .15, .025, .13, .01, .008); }
