// Samuel Hahnemann Monument (1900), Charles Niehaus and Julius Harder, east side of Scott Circle: a curved granite bench wall with a mosaic niche.
import { Kit } from '../src/kit/kit.mjs';
import { stack } from './jackson.mjs';
import { statue, seated } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { relief, PI } from './_plinth.mjs';
const { sin, cos } = Math;
export const meta = { name: 'Samuel Hahnemann Monument', x: -41.5, z: -1971.1, y: 22.79, front: 270, glow: .4, replaces: ['b1198'], lod: [50, 400],
  info: 'The founder of homeopathy sits before a glowing mosaic niche, by Charles Niehaus and Julius Harder, 1900. Four bronze panels show his life as student, chemist, teacher and doctor.' };
export function build(k) {
  const L = k.lod, G = '#c4c0b7', P = PATINA.green; k.solid(true).mat('granite', G);
  // elliptical steps
  const ell = (a, b, z0, n = L ? 20 : 48) => Array.from({ length: n }, (_, i) => { const t = i / n * PI * 2; return [sin(t) * a, z0 + cos(t) * b]; });
  for (let i = 0; i < 4; i++) k.prism(ell(6.5 - i * .38, 3.9 - i * .34, -.2), i ? i * .17 - .01 : -1.4, .17 + i * .17); const Y = .68; k.mat('paver', '#8a5a4c').prism(ell(4.9, 2.4, -.2), Y - .02, Y + .02);
  // wings: bench, inscription course, panel, cornice, on a curve open to the front
  k.mat('granite', G); const R = 7.4, zc = 5.4, at = a => [sin(a) * R, zc - cos(a) * R];
  for (const s of [1, -1]) { k.solid(true).mat('granite', G); const A = [], n = L ? 6 : 16; for (let i = 0; i <= n; i++) A.push(at(s * (.17 + .47 * i / n))); const W = s > 0 ? A : A.slice().reverse();
    k.sweep([[-.42, Y], [-.42, Y + .1], [-.42, Y + 2.35], [-.54, Y + 2.42], [-.54, Y + 2.6], [.36, Y + 2.6], [.36, Y + 2.42], [.24, Y + 2.35], [.24, Y + 1.0], [.32, Y + .96], [.32, Y + .8], [.24, Y + .74], [.24, Y + .5], [.72, Y + .47], [.72, Y + .38], [.6, Y + .34], [.6, Y]], W, { closed: false });
    k.mat('granite', G); const e = at(s * .7); k.at(e[0], Y, e[1], -s * .7, () => { stack(k, [[1.15, 1.3, -.6], [1.15, 1.3, .55], [1.0, 1.15, .62], [.95, 1.1, 2.6], [1.15, 1.3, 2.72], [1.15, 1.3, 2.95], [.8, .9, 3.0]]); if (L < 2) { k.lathe([[.34, 3.0], [.42, 3.2], [.3, 3.45], [.12, 3.6], [0, 3.68]], { seg: 12 }); if (!L) k.at(0, 1.8, .565, () => { k.mat('marble', '#d6d2c8'); k.lathe([[0, .01], [.01, 0]], { seg: 3 }); k.at(0, 0, 0, () => { k.rotX(PI / 2); k.lathe([[.3, 0], [.28, .05], [.2, .06], [.18, .03], [0, .04]], { seg: 20 }); }); }); } }); k.mat('granite', G);
    if (L < 2) { const m = at(s * .405); k.at(m[0], Y + 1.08, m[1], -s * .405, () => { k.move(0, 0, .27); relief(k, 2.5, 1.12, 7, { patina: P, tris: 2300, seed: s + 5 }); }); }
    if (!L) { const m = at(s * .405); k.at(m[0], Y + .81, m[1], -s * .405, () => { k.move(0, 0, .4); k.text(s < 0 ? 'DIE MILDE MACHT IST GROSS' : 'IN OMNIBUS CARITAS', { size: .09, color: '#77726a' }); }); } }
  // the tall central niche between paired columns
  k.at(0, Y, -2.12, () => { k.mat('granite', G); const H = 3.55;
    k.box(3.3, H, .5, 0, 0, -.5); for (const s of [1, -1]) { k.box(.62, H, 1.0, s * 1.34, 0, 0); if (L < 2) for (const q of [-.17, .17]) k.at(s * 1.34 + q, 0, .62, () => { k.lathe([[.15, .0], [.15, .12], [.115, .2], [.1, 2.95], [.13, 3.05], [.16, 3.2], [.16, 3.3], [0, 3.3]], { seg: L ? 8 : 16 }); }); k.box(.72, .3, .42, s * 1.34, H - .25, .62); }
    // niche head: a half dome of gold, red and green glass mosaic, and its arch ring
    const n = L ? 10 : 24, r = 1.02, y0 = 2.05; const arc = (q, z) => Array.from({ length: n + 1 }, (_, i) => { const t = PI * i / n; return [cos(t) * q, y0 + sin(t) * q, z]; });
    const strip = (A, B) => { for (let i = 0; i < n; i++) k.quad(B[i], B[i + 1], A[i + 1], A[i]); };
    k.solid(false); for (const [q0, q1, c] of [[.0, .24, '#4d7a45'], [.24, .34, '#d6a63a'], [.34, .62, '#a8402c'], [.62, .7, '#3f7a62'], [.7, .94, '#c4812f'], [.94, 1.02, '#7a2c22']]) { k.mat('gold', c); strip(arc(q0, -.2), arc(q1, -.2)); }
    if (!L) { for (let i = 0; i < 9; i++) { const t = PI * (i + .5) / 9; k.mat('gold', i % 2 ? '#d9b04a' : '#c25036'); k.at(cos(t) * .8, y0 + sin(t) * .8, -.19, () => { k.rotZ(t - PI / 2); k.quad([-.09, -.08, 0], [.09, -.08, 0], [.03, .1, 0], [-.03, .1, 0]); }); k.mat('gold', '#e2bb55'); k.at(cos(t) * .48, y0 + sin(t) * .48, -.19, () => { k.rotZ(t - PI / 2); k.quad([-.03, -.1, 0], [.03, -.1, 0], [.07, .1, 0], [-.07, .1, 0]); }); } }
    k.solid(true).mat('granite', '#cbc7be'); strip(arc(r, .42), arc(r + .24, .42)); strip(arc(r, -.2), arc(r, .42)); { const A = arc(r + .24, .42); for (let i = 0; i < n; i++) k.quad(A[i], A[i + 1], [A[i + 1][0], H, .42], [A[i][0], H, .42]); }
    k.box(2.06, .1, .3, 0, y0 - .12, -.15); k.box(3.5, .28, 1.5, 0, H, .1); k.box(3.3, .62, 1.3, 0, H + .28, .1); k.box(3.6, .16, 1.6, 0, H + .9, .1); k.box(3.3, .1, 1.3, 0, H + 1.06, .1);
    if (!L) k.at(0, H + .6, .77, () => k.text('HAHNEMANN', { size: .24, color: '#77726a' }));
    // the doctor in his gown, legs crossed, head on his hand
    k.box(1.3, 1.2, 1.25, 0, 0, .75); k.box(1.42, .12, 1.35, 0, 1.2, .75); if (!L) k.at(0, .75, 1.39, () => ['SIMILIA', 'SIMILIBUS', 'CURENTUR'].forEach((t, i) => k.at(0, .22 - i * .2, 0, () => k.text(t, { size: .12, color: '#77726a' }))));
    k.at(0, 1.32, .62, () => { k.scale(1.08); statue(k, S => { S.k = .02; S.box(0, .46, -.05, .29, .035, .28, .02, .02); for (const s of [1, -1]) { S.box(s * .3, .62, .02, .035, .03, .26, .02, .015); S.box(s * .29, .3, .2, .03, .3, .03, .01, .01); S.box(s * .29, .3, -.28, .03, .3, .03, .01, .01); } S.box(0, .72, -.31, .27, .36, .03, .02, .015); seated(S, { R: [-.13, 1.18, .12], L: [.3, .69, .22], feetL: [.05, .1, .5], feetR: [-.12, 0, .4], hd: { pitch: .3, yaw: .12, roll: -.12, hair: 'none' } }); }, { tris: 8500, patina: P }); });
  });
  k.light(0, Y, 1.6, { r: 7 }); k.light(-3, Y, .6, { r: 6 }); k.light(3, Y, .6, { r: 6 });
}
