// Franklin Park: the Commodore John Barry memorial (1914, John J. Boyle) on the 14th Street side, the 2021 oval fountain plaza and the park cafe pavilion on the south side.
import { Kit } from '../src/kit/kit.mjs';
import { stack, oval, bench, bed, lamp } from './jackson.mjs';
import { statue, person, eagle } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI, TAU = PI * 2;
export const meta = { name: 'Franklin Park', x: 383, z: -1380, front: 180, glow: .25, replaces: ['b1191', 'b1192', 'b2060'], lod: [110, 480],
  info: 'Franklin Park was rebuilt in 2021 with a new fountain plaza and cafe; on its 14th Street side stands Commodore John Barry, a father of the American Navy.' };
// survey outline of the pavilion
const PAV = [[-14.9, 43.3], [-31.4, 41.9], [-32.3, 42.6], [-32.5, 45.7], [-42.9, 47.2], [-42.2, 53], [-32, 51.7], [-15.3, 53.2], [-14.5, 52.1], [-14, 49.1], [-10.8, 49]];
function barry(k) {
  const L = k.lod, G = '#bcb8ae';
  k.mat('granite', G);
  stack(k, [[8, 8, -1.6], [8, 8, .22]]); stack(k, [[6.6, 6.6, .22], [6.6, 6.6, .46]]); stack(k, [[5.3, 5.3, .46], [5.3, 5.3, .72]]);
  k.mat('marble', '#d3cfc6');
  stack(k, [[3.3, 3.3, .72], [3.3, 3.3, 1.45], [2.85, 2.85, 1.75]]); stack(k, [[2.45, 2.45, 1.75], [2.1, 2.1, 4.9]]); stack(k, [[2.15, 2.15, 4.9], [2.75, 2.75, 5.15], [2.75, 2.75, 5.4], [2.3, 2.3, 5.55]]); stack(k, [[1.5, 1.5, 5.55], [1.4, 1.4, 5.9]]);
  if (L < 2) k.at(0, 1.72, 1.45, () => { k.scale(1.5); statue(k, S => { person(S, { coat: 'robe', woman: true, bareArms: true, footL: [.12, 0, .2], R: [-.36, 1.12, .28], L: [.34, 1.55, .2], Lp: [1, -.3, .1], hd: { hair: 'woman' }, seed: 4 }); S.k = .02; S.rope([[.34, 1.4, .24], [.38, 1.65, .24], [.34, 1.9, .16]], [.02, .05, .015], .02); S.at(-.36, 0, .32, 0, .3, 0, () => S.scaled(.62, () => eagle(S, { spread: .8, turn: .5 }))); S.cap([-.55, .06, .1], [.5, .06, .1], .09, .09, .06); }, { tris: 4000, cell: .016, patina: PATINA.marble }); }); // Victory at the prow
  if (L === 0) k.at(0, 4.55, 1.12, () => k.text('JOHN BARRY', { size: .24, color: '#55514a' }));
  k.at(0, 5.9, 0, () => { k.scale(1.55); statue(k, S => { person(S, { coat: 'frock', open: true, cape: true, footL: [.13, 0, .16], R: [-.2, 1.02, .28], Rp: [-1, -.1, -.3], L: [.26, 1.0, .2], sword: false, boots: true, epaulettes: true, hd: { hair: 'queue' } }); S.k = .006; S.cap([-.2, 1.04, .3], [-.26, .04, .42], .018, .01, .004); S.cap([-.27, 1.0, .3], [-.13, 1.0, .3], .012, .012, .004); }, { tris: 6000, patina: PATINA.dark }); });
}
function umbrella(k, x, z) {
  k.at(x, 0, z, () => { k.mat('iron').solid(false); k.cylinder(.03, 2.3, { seg: 6 }); k.mat('cloth', '#c9302c'); k.lathe([[1.25, 2.08], [.9, 2.32], [0, 2.56]], { seg: 8 }); k.lathe([[0, 2.52], [.9, 2.28], [1.25, 2.06]], { seg: 8 });
    k.mat('iron', '#3b3f40').solid(true); k.cylinder(.45, .05, { y: .72, seg: 12 }); for (let i = 0; i < 3; i++) k.at(0, 0, 0, i * TAU / 3 + .4, () => { k.box(.4, .05, .4, 0, .44, .85); k.box(.4, .45, .04, 0, .47, 1.04); for (const s of [1, -1]) for (const q of [1, -1]) k.box(.03, .46, .03, s * .17, -.02, .85 + q * .17); }); });
}
export function build(k) {
  const L = k.lod, n = L ? 28 : 64;
  k.at(-76, -.2, 0, -PI / 2, () => barry(k));
  // central oval pool with low granite seat wall and jets
  const rim = oval(6.6, 4.6, n);
  k.mat('granite', '#8f8c86'); k.sweep([[.3, -.6], [.3, .34], [.42, .4], [.42, .5], [-.3, .5], [-.3, .1]], rim);
  k.mat('water'); k.prism(oval(6.35, 4.35, n), -.3, .34, { walls: false });
  if (L === 0) { k.mat('paint', '#eef6f8').solid(false); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = Math.sin(a) * 4.6, z = Math.cos(a) * 2.8; k.tube([[x, .34, z], [x * .84, 1.35, z * .84], [x * .66, 1.55, z * .66], [x * .5, 1.3, z * .5], [x * .36, .35, z * .36]], .016, 4); } k.limb([0, .34, 0], [0, 2.3, 0], .08, .012, 7); }
  k.light(0, 0, 0, { r: 12, color: '#dcecff' });
  // cafe pavilion: glass walls under a thin flat roof with a deep overhang
  k.at(0, -1.66, 0, () => {
    const inner = [[-16, 44.4], [-30.6, 43.2], [-31.2, 46.8], [-40.6, 48.2], [-40.3, 51.4], [-31, 50.3], [-16, 51.8]];
    k.mat('granite', '#8d8a84').solid(true); k.prism(PAV, -1, .18);
    k.mat('glass', '#3a4c50'); k.prism(inner, .18, 3.25, { top: false });
    k.mat('wood', '#8a6644').prism([[-24, 45], [-30, 44.6], [-30.4, 50], [-24, 50.5]], .18, 3.3, { top: false });
    k.mat('paint', '#2e3132'); k.prism(PAV, 3.3, 3.62, { bottom: true }); k.mat('roof', '#7d8f66').prism(PAV.map(([x, z]) => [-26 + (x + 26) * .93, 47.5 + (z - 47.5) * .85]), 3.62, 3.68);
    if (L < 2) { k.mat('paint', '#2e3132').solid(false); const P = Kit.ccw(inner); P.forEach((a, i) => { const b = P[(i + 1) % P.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(len / 1.5)); for (let j = 0; j < m; j++) k.box(.09, 3.1, .09, a[0] + (b[0] - a[0]) * j / m, .18, a[1] + (b[1] - a[1]) * j / m); k.tube([[a[0], 2.55, a[1]], [b[0], 2.55, b[1]]], .04, 4); });
      for (const [x, z] of [[-14.8, 44], [-14.8, 52.4], [-31.8, 42.6], [-41.8, 47.8]]) k.box(.16, 3.15, .16, x, .18, z); }
    for (const x of [-34, -27, -20]) k.light(x, 3, 47, { r: 8 });
  });
  if (L === 2) return;
  for (const s of [1, -1]) for (const [x, z] of [[-2.3, 8.6], [.9, 9.6], [2.8, 7.9], [-.5, 11.6]]) umbrella(k, x, s * z);
  // long curved benches round the edge of the plaza, leaving the four walks open
  for (let i = 0; i < 40; i++) { const a = (i + .5) / 40 * TAU; if ([0, PI / 2, PI, PI * 1.5].some(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < .3)) continue; const x = Math.sin(a) * 24, z = Math.cos(a) * 16; k.at(x, -.06, z, Math.atan2(-x / 576, -z / 256), () => bench(k, 2.2)); }
  for (const [x, z] of [[14, 14.5], [-14, 14.5], [14, -14.5], [-14, -14.5]]) lamp(k, x, -.08, z, 3.8);
  // the children's garden in the northeast corner: pale plaza, two rubber play mounds, a slide, a net dome, balance logs, two umbrellas
  k.at(0, .58, 0, () => { const F = (p, t, y, m = 'plaza') => k.mat(m, t).solid(true).prism(p, -.6, y); const ring = (cx, cz, a, b, r = 0, n = L ? 14 : 30) => Array.from({ length: n }, (_, i) => { const t = -i / n * TAU, x = Math.sin(t) * a, z = Math.cos(t) * b; return [cx + x * Math.cos(r) - z * Math.sin(r), cz + x * Math.sin(r) + z * Math.cos(r)]; });
    F([[63, -17], [70, -17], [74.5, -12.5], [66, -5.5], [64, -3.5], [64, 1], [57, -2], [59.5, -8]].reverse(), '#cfcac0', .07); F(ring(57.6, -14.8, 4.1, 4.6), '#a9785c', .1, 'paint'); k.at(0, 1.2, 0, () => F(ring(68.4, -25.4, 4, 4), '#a9785c', .3, 'paint'));
    k.mat('paint', '#b98566'); k.at(57.6, .08, -15.6, () => k.lathe([[2.9, 0], [2.5, .34], [1.6, .78], [.7, .95], [0, .98]], { seg: 22 })); if (!L) { k.mat('paint', '#3f7fa6'); k.at(57.4, 0, -19.6, () => { for (const s of [1, -1]) k.sweep([[.03, 0], [.03, .22], [-.03, .22], [-.03, 0]], [[s * .38, -1.4], [s * .38, 2.4]], { closed: false }); k.quad([-.36, .22, 2.6], [.36, .22, 2.6], [.36, 1.5, -.2], [-.36, 1.5, -.2]); k.quad([-.36, 1.5, -.2], [.36, 1.5, -.2], [.36, 1.52, -1.2], [-.36, 1.52, -1.2]); for (const s of [1, -1]) { k.limb([s * .4, .28, 2.6], [s * .4, 1.62, -.2], .035, .035, 6); k.limb([s * .4, 0, -1.2], [s * .4, 2.3, -1.2], .035, .035, 6); k.limb([s * .4, 0, -.2], [s * .4, 2.3, -.2], .035, .035, 6); } for (let i = 1; i < 6; i++) k.limb([-.4, i * .25, -1.2], [.4, i * .25, -1.2], .018, .018, 5); }); }
    // climbing dome of white rope on steel hoops
    k.mat('paint', '#e6e3da').solid(false); k.at(74.6, .9, -15.6, () => { const n = L ? 5 : 9; for (let i = 0; i < n; i++) { const a = i / n * PI; k.tube(Array.from({ length: L ? 7 : 13 }, (_, j) => { const t = PI * j / (L ? 6 : 12); return [Math.cos(t) * 3.1 * Math.cos(a), Math.sin(t) * 2.3 - .9 * (j % (L ? 6 : 12) === 0 ? 1 : 0), Math.cos(t) * 3.1 * Math.sin(a)]; }), .03, 4); } if (!L) for (const h of [.35, .85, 1.35, 1.85]) { const q = Math.sqrt(1 - (h / 2.3) ** 2) * 3.1; k.tube(Array.from({ length: 25 }, (_, j) => [Math.sin(j / 24 * TAU) * q, h, Math.cos(j / 24 * TAU) * q]), .02, 4); } });
    k.mat('wood', '#9a7448').solid(true); if (!L) for (let i = 0; i < 7; i++) k.at(63.2 + Math.sin(i * 1.1) * .5, .1, -19 - i * .8, i, () => k.cylinder(.22, .25 + .12 * (i % 3), { seg: 10 }));
    k.at(0, .06, 0, () => { umbrella(k, 58.5, -8.8); umbrella(k, 67.4, -8.8); }); });
  k.at(-76, -.2, 0, () => bed(k, 4.8, 6, r => 0, { color: '#e2dfd2' }));
}
