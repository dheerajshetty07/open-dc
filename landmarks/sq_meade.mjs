// George Gordon Meade Memorial (1927), Charles Grafly: white marble, Pennsylvania Avenue at 3rd Street.
import { stack } from './jackson.mjs';
import { statue, person, sheet } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
export const meta = { name: 'George Gordon Meade Memorial', x: 1628.8, z: -294.8, y: 4.45, front: 180, glow: .5, replaces: ['b1851'], lod: [45, 400],
  info: 'General Meade, victor of Gettysburg, stands among seven figures of the qualities of a great general, by Charles Grafly, 1927. The gold wreath behind him carries the seals of Pennsylvania and the nation.' };
export function build(k) {
  const L = k.lod, M = '#dcd8cd', P = { ...PATINA.marble }; k.solid(true).mat('marble', M); for (const [r, y0, y1] of [[5.2, -1.4, .2], [4.6, .2, .4], [4.0, .4, .5]]) k.cylinder(r, y1 - y0, { y: y0, seg: L ? 24 : 64 }); k.lathe([[3.6, .48], [3.6, .95], [3.45, 1.05], [2.6, 1.18], [2.45, 1.35], [2.2, 1.5], [2.12, 2.75], [2.2, 2.85], [2.36, 2.95], [2.36, 3.15], [0, 3.15]], { seg: L ? 24 : 64 });
  if (!L) ['M', 'E', 'A', 'D', 'E'].forEach((c, i) => { const a = (i - 2) * .115; k.at(Math.sin(a) * 3.62, .73, Math.cos(a) * 3.62, a, () => k.text(c, { size: .27, color: '#857e6e' })); });
  k.at(0, 3.15, 0, () => {
    const N = 7; for (let i = 0; i < N; i++) { if (L === 2 && i % 2) continue; const a = .62 + i * (Math.PI * 2 - 1.24) / (N - 1), w = i === 3; k.at(Math.sin(a) * 1.25, 0, Math.cos(a) * 1.25, a, () => { k.scale(1.42); statue(k, S => { const f = i % 2 === 0 && !w; person(S, { coat: w ? 'robe' : f ? 'robe' : 'nude', woman: f, bareArms: true, R: w ? [-.24, 1.0, .26] : [-.3, 1.0 + .3 * (i % 3) / 2, .24], L: w ? [.24, 1.0, .26] : [.26, 1.5 - .3 * (i % 3) / 2, .16], hd: { hair: f ? 'woman' : 'short', hat: w ? 'helmet' : 'none', pitch: w ? .15 : -.1 }, seed: i }); sheet(S, [[[-.22, 1.45, -.12], [.22, 1.45, -.12]], [[-.26, .8, -.16], [.26, .8, -.16]], [[-.3, .03, -.18], [.3, .03, -.18]]], { n: 9, r: .045, k: .05, fold: .022 }); if (w) for (const q of [1, -1]) for (let j = 0; j < 7; j++) S.rope([[q * .12, 1.45 - j * .03, -.12], [q * (.42 + j * .02), 1.95 - j * .14, -.14], [q * (.46 + j * .015), 1.3 - j * .15, -.1]], [.05, .05, .016], .02, 3); }, { tris: 3300, cell: .018, patina: P }); }); }
    // Meade steps out of his cloak, bareheaded
    k.at(0, 0, 1.15, () => { k.scale(1.6); statue(k, { coat: 'frock', open: false, footL: [.12, 0, .18], R: [-.28, .84, .12], L: [.28, .84, .12], sash: false, epaulettes: true, sword: true, hd: { beard: 'full', hair: 'short' }, cape: 'wide' }, { tris: 6500, cell: .016, patina: P }); });
    // gold standard with its wreath
    k.solid(false).mat('gold', '#d8a93f').at(0, 3.1, -.1, () => { k.cylinder(.05, 1.3, { y: -1.1, seg: 8 }); k.at(0, .75, 0, () => { k.rotX(Math.PI / 2); k.lathe([[.34, -.05], [.44, -.07], [.5, 0], [.44, .07], [.34, .05], [.34, -.05]], { seg: L ? 12 : 28 }); k.lathe([[.24, -.03], [.24, .03], [0, .05]], { seg: 16 }); k.lathe([[0, -.05], [.24, -.03]], { seg: 16 }); }); });
  });
  k.light(0, 0, 5, { r: 9 }); k.light(4, 0, 2, { r: 8 }); k.light(-4, 0, 2, { r: 8 });
}
