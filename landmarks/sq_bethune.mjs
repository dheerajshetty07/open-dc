// Mary McLeod Bethune Memorial (1974), Robert Berks, Lincoln Park: she hands her legacy to two children.
import { stack } from './jackson.mjs';
import { statue, person } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
export const meta = { name: 'Mary McLeod Bethune Memorial', x: 3995.7, z: -34.5, y: 27.07, front: 270, glow: .35, replaces: ['b36551'], lod: [45, 400],
  info: 'Educator Mary McLeod Bethune, by Robert Berks, 1974, passes her legacy to two children. It was the first monument to a Black woman on public parkland in Washington.' };
export function build(k) {
  const L = k.lod, P = { ...PATINA.brown, amt: .45 }; k.solid(true).mat('plaza', '#b3aea3'); stack(k, [[12, 12, -1.2], [12, 12, .05]]); k.mat('granite', '#8d8780'); stack(k, [[7, 4.2, -.2], [7, 4.2, .28]]); stack(k, [[6.2, 3.4, .28], [6.2, 3.4, .9]]);
  if (!L) ['LET HER WORKS PRAISE HER', 'MARY McLEOD BETHUNE 1875 – 1955'].forEach((t, i) => k.at(0, .7 - i * .24, 1.73, () => k.text(t, { size: .17, color: '#e3dcc8' })));
  k.at(-1.0, .9, 0, .25, () => { k.scale(1.78); statue(k, S => { person(S, { coat: 'robe', woman: true, R: [-.26, .92, .3], Rp: [-1, -.2, -.3], L: [.5, 1.02, .34], Lp: [.6, -1, 0], fist: false, footL: [.12, 0, .14], hd: { hair: 'woman', yaw: .3, pitch: .12 }, seed: 2 }); S.k = .05; S.ell(0, 1.02, 0, .2, .22, .16, .06); S.ell(0, 1.28, .06, .16, .1, .1, .05); S.k = .006; S.cap([-.27, .96, .32], [-.3, .02, .42], .014, .012, .004); S.rope([[-.27, .96, .32], [-.25, 1.0, .3], [-.22, .97, .27]], .015, .004); S.cap([.44, 1.04, .34], [.7, 1.06, .36], .026, .026, .004); }, { tris: 9500, cell: .015, patina: P }); });
  for (const [x, z, ry, s, g] of [[1.15, .1, -1.05, 1.3, 1], [2.25, -.35, -.8, 1.2, 0]]) k.at(x, .9, z, ry, () => { k.scale(s); statue(k, S => { person(S, { coat: g ? 'jacket' : 'robe', woman: !g, boots: false, R: g ? [-.2, 1.25, .38] : [-.3, 1.0, .3], L: g ? [.12, 1.28, .4] : [.3, 1.2, .28], fist: false, belt: false, collar: !!g, cravat: false, hd: { hair: g ? 'short' : 'woman', pitch: -.2 }, seed: 6 + g }); if (!g) S.skirt([[.27, .5], [.16, 1.05]], { n: 9, a: .02, ez: .85, k: .03 }); }, { tris: 5200, cell: .017, patina: P }); });
  k.light(0, 0, 5, { r: 9 });
}
