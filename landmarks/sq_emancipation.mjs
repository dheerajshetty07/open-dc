// Emancipation Memorial (1876), Thomas Ball, Lincoln Park. Turned in 1974 to face the Bethune memorial to the east.
import { stack } from './jackson.mjs';
import { statue, person, head, sheet, arm } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { name, rail, base } from './_plinth.mjs';
export const meta = { name: 'Emancipation Memorial', x: 3903.5, z: -34.4, y: 28.0, front: 90, glow: .35, replaces: ['b37553'], lod: [45, 400],
  info: 'Thomas Ball’s 1876 memorial, paid for by formerly enslaved people and dedicated with a speech by Frederick Douglass. Archer Alexander was the model for the rising man.' };
export function build(k) {
  const L = k.lod, P = PATINA.dark; k.solid(true); k.mat('granite', '#c2bdb1'); stack(k, [[3.9, 3.9, -1.4], [3.9, 3.9, .28]]); stack(k, [[3.3, 3.3, .28], [3.3, 3.3, .56]]);
  // pedestal with cut corners
  const oct = (w, c) => { const h = w / 2; return [[h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c], [-h + c, -h], [h - c, -h], [h, -h + c]].reverse(); }, S8 = (w, y0, y1, c = .42) => k.prism(oct(w, c), y0, y1);
  S8(2.9, .56, .95); S8(2.7, .95, 1.1); S8(2.35, 1.1, 1.95); S8(2.5, 1.95, 2.05); S8(2.85, 2.05, 2.25); S8(2.6, 2.25, 2.33);
  k.at(0, 2.33, 0, () => { k.mat('bronze', P.base); k.prism(oct(2.15, .35), 0, .22); k.at(-.1, .22, -.1, () => { k.scale(1.42); statue(k, S => {
    // Lincoln, the proclamation under his right hand on a column, left arm held out over the man rising at his feet
    S.at(-.18, 0, -.08, () => { person(S, { coat: 'frock', open: true, footR: [-.12, 0, -.04], footL: [.12, 0, .12], R: [-.42, 1.03, .1], Rp: [-1, .1, -.6], rd: [-.2, -.1, 1], L: [.62, 1.35, .32], Lp: [.5, -1, .1], fist: false, ld: [1, -.05, .3], belt: false, boots: false, hd: { beard: 'full', hair: 'short', pitch: .15, yaw: .35 }, seed: 3 }); });
    S.k = .012; S.drum(-.62, .0, 0, .08, .19, .19, .01); S.drum(-.62, 0, .08, .9, .135, .125, .01); S.drum(-.62, 0, .9, .98, .18, .18, .01); S.box(-.6, 1.0, .06, .13, .012, .17, .006, .006);
    sheet(S, [[[-.42, .95, -.24], [-.2, .98, -.26]], [[-.46, .5, -.28], [-.16, .5, -.3]], [[-.52, .03, -.3], [-.12, .03, -.34]]], { n: 7, r: .034, k: .035, fold: .02 });
    // the man: one knee up, one knee down, head raised, broken shackles
    S.at(.44, 0, .24, 0, .45, 0, () => S.scaled(.92, () => { S.k = .03; const H = [0, .42, -.12]; S.cap([.09, .42, -.1], [.15, .52, .3], .1, .072, .04); S.cap([.15, .52, .3], [.14, .09, .24], .066, .045, .03); S.cap([.14, .05, .2], [.16, .035, .42], .045, .034, .02); S.cap([-.09, .42, -.1], [-.12, .09, .16], .1, .072, .04); S.cap([-.12, .09, .16], [-.11, .07, -.26], .066, .045, .03); S.cap([-.11, .07, -.26], [-.11, .03, -.4], .042, .034, .02);
      S.at(...H, .42, 0, 0, () => S.at(0, -.92, 0, () => { S.ell(0, .95, 0, .165, .12, .13, .05); S.ell(0, 1.12, .0, .145, .16, .105, .06); S.ell(0, 1.3, -.005, .19, .15, .125, .05); S.cap([-.11, 1.4, -.015], [.11, 1.4, -.015], .065, .065, .05); for (const s of [1, -1]) { S.ell(s * .078, 1.32, .08, .088, .06, .034, .03); S.ell(s * .1, 1.32, -.09, .09, .1, .04, .04); } S.cap([0, 1.44, -.01], [0, 1.57, .03], .062, .055, .03); S.at(0, 1.56, .04, () => head(S, { pitch: -.75, yaw: -.3, hair: 'short' })); S.skirt([[.2, .66], [.18, .98]], { n: 9, a: .02, ez: .9, k: .03 }); }));
      arm(S, [-.2, .92, .1], [-.2, .5, .42], [-1, 0, -.4], { bare: true }); arm(S, [.2, .92, .1], [.17, .66, .42], [1, 0, -.4], { bare: true }); S.k = .006; for (const p of [[-.2, .52, .4], [.17, .67, .4]]) S.drum(p[0], p[2], p[1] - .03, p[1] + .03, .045, .045, .003); S.rope([[-.2, .48, .42], [-.24, .3, .44], [-.2, .12, .4]], .013, .004); }));
  }, { tris: 13500, patina: P }); }); });
  if (!L) k.at(0, 1.55, 1.19, () => k.text('FREEDOM’S MEMORIAL', { size: .085, color: '#5b564c', spacing: .03 })); if (!L) k.at(0, 2.44, 1.09, () => k.text('EMANCIPATION', { size: .105, color: '#a89c70' }));
  if (L < 2) k.at(0, -.12, 0, () => rail(k, 4.1, .7)); k.light(0, 0, 4, { r: 8 });
}
