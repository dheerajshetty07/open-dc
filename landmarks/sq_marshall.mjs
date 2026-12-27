// John Marshall Park: Chief Justice Marshall (a cast of W. W. Story's 1883 bronze) above grass terraces, and Lloyd Lillie's Chess Players.
import { stack } from './jackson.mjs';
import { statue, seated } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
export const meta = { name: 'John Marshall Statue', x: 1533.7, z: -427.1, y: 7.42, front: 180, glow: .3, lod: [45, 400], clear: [[-3, -3], [3, -3], [3, 3], [-3, 3]],
  info: 'Chief Justice John Marshall sits where his boarding house once stood on John Marshall Place, a cast of William Wetmore Story’s 1883 bronze. The bronze chess players recall his favourite pastime.' };
export function build(k) {
  const L = k.lod, P = PATINA.dark; k.solid(true).mat('granite', '#c4bdad'); stack(k, [[3.5, 3.9, -1.2], [3.5, 3.9, .06]]); stack(k, [[2.5, 2.9, .06], [2.5, 2.9, .32]]); stack(k, [[2.2, 2.6, .32], [2.15, 2.55, .55], [1.9, 2.3, .66], [1.86, 2.26, 1.75], [2.0, 2.4, 1.82], [2.24, 2.64, 1.94], [2.24, 2.64, 2.06]]);
  if (L < 2) { k.mat('granite', '#d6cfbd').box(1.4, .82, .03, 0, .8, 1.13); if (!L) ['JOHN MARSHALL', 'CHIEF JUSTICE', 'OF THE UNITED STATES'].forEach((t, i) => k.at(0, 1.38 - i * .19, 1.165, () => k.text(t, { size: i ? .07 : .1, color: '#6b6558' }))); }
  const chair = S => { S.k = .02; S.box(0, .45, -.05, .3, .04, .3, .02, .02); for (const s of [1, -1]) { S.box(s * .33, .68, .02, .04, .03, .29, .02, .015); for (const z of [.25, -.3]) S.box(s * .31, .34, z, .035, .34, .035, .012, .01); } S.box(0, .85, -.36, .3, .5, .035, .03, .015); };
  k.at(0, 2.06, -.2, () => { k.mat('bronze', P.base); stack(k, [[1.7, 2.1, 0], [1.6, 2.0, .1]]); k.at(0, .1, 0, () => { k.scale(1.62); statue(k, S => { chair(S); seated(S, { R: [-.44, .86, .4], rd: [-.3, .1, 1], L: [.32, .74, .26], feetR: [-.16, 0, .48], feetL: [.14, 0, .62], hd: { pitch: .06, hair: 'long' } }); }, { tris: 9500, patina: P }); }); });
  if (L === 2) return;
  // two life-size players bent over a chess table under the trees to the west
  k.at(-13, .02, -4, .5, () => { const B = PATINA.brown; k.mat('bronze', B.base).solid(true); k.box(.72, .05, .72, 0, .7); k.cylinder(.06, .7, { seg: 10 }); k.cylinder(.3, .04, { seg: 16 }); if (!L) { for (let i = 0; i < 18; i++) k.at(((i * 7) % 8 - 3.5) * .078, .75, ((i * 3) % 8 - 3.5) * .078, () => k.lathe([[.022, 0], [.012, .03], [.014, .05 + .02 * (i % 3)], [0, .07 + .02 * (i % 3)]], { seg: 6 })); }
    for (const s of [1, -1]) k.at(0, 0, -s * .82, s > 0 ? 0 : Math.PI, () => { k.solid(true).mat('bronze', B.base).box(.5, .06, .42, 0, .4, -.05); k.box(.42, .4, .06, 0, 0, -.05); statue(k, S => seated(S, { robe: false, R: s > 0 ? [-.1, .82, .62] : [-.1, 1.12, .26], L: [.2, .8, .42], feetR: [-.16, 0, .3], feetL: [.16, 0, .42], hd: { pitch: .42, hair: 'short', hat: s < 0 ? 'none' : 'none' } }), { tris: 4500, cell: .016, patina: B }); }); });
  // three long granite seat steps between bands of grass, south of the plaza
  for (let i = 0; i < 3; i++) { k.mat('granite', '#b9b3a6').solid(true).box(27, .5, .5, 2, -.14 - i * .02, 7.4 + i * 3.1); }
  k.light(0, 0, 4, { r: 8 });
}
