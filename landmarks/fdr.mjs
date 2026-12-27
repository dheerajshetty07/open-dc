// Franklin Delano Roosevelt Memorial (Lawrence Halprin, 1997). Frame: +x north along the strip, +z east towards the Tidal Basin.
import { Kit } from '../src/kit/kit.mjs';
import { E, C, B, sculpt, person, head, stand, bodyPrims, loft, blockWall, noise } from './mlk.mjs';
const { sin, cos, hypot, max, min, floor, PI, atan2 } = Math;
export const meta = { name: 'Franklin Delano Roosevelt Memorial', lon: -77.04350, lat: 38.88370, front: 90, y: 2.21, glow: 0.2, lod: [220, 750],
  replaces: ['b6996', 'b9993', 'b10135', 'b14050', 'b14611', 'b17445', 'b20933', 'b22025', 'b22443', 'b27735', 'b31621'],
  clear: [[45, -62], [33, -80], [2, -72], [-22, -40], [-56, 14], [-72, 40], [-116, 96], [-132, 116], [-132, 168], [-96, 166], [-92, 120], [-66, 78], [-38, 40], [-20, 4], [12, -26], [44, -34]],
  info: 'Four open-air rooms of red South Dakota granite, one for each of Roosevelt\'s terms, with waterfalls, carved quotations and bronzes of the breadline, FDR with his dog Fala, and Eleanor.' };
const HG = ['ABCCCDDEEEFFGGGFFFEEDDCBBBBCFBBBA??>=','BBCCCDDEEEFGGGGGEEEDDCBBCCFHFCBB@@?>>','BCCDDDEEEFFFGGGFEEDDCBBCEGJGCBBBAAA??','CCCDEEEEFFFGGFFEEDDDCBCDGKMCBBCBBBBA?','CDDDDEFFFGGGFFEEEDCCBBDGLPQJBCCCBCC@A','CDEEEFFFFGGGFEEEDDCBACFKQUDDCBBCCCBBB','DDEEEFFGGGGGFEEEDDBACFJPVZDCBCCCCCCBB','DDDEFGGGGGFFFEEDDCBBDIOUZPCCCCCCCCCCB','EDEFFGGHGGFEEEDDCBBDHNTZZBBCCCBCCCCBA','DEEFGGGGGFEEDDDCCBCGLTYZAAABCDCBDCBA;','DEEFGGGGFEEEDDCCCDFKRX[Z@@AACDCCCB@:6','EEFFGGGFFEDDDBCCCFJPWZZJ=@@AABBCB@:62','EFFFGGGFFEDCBBBCEHNU[XRJA?@@AABC@<620','FFFGGGGFFDCBBABCELU[YQGBA?@@@AA?=8400','FFGGGGGFEDCBAAACFOYZSGBAB@?>>??>:5000','FFGGGGFFDCCB@ABDIOUTJCBBA@??<==<72000','FGGGGFEEDBB@@ACEIMQLFBBAA@@;;=;840000','FGGGGFEDCCA@@ACEHILHDBAA@??98<8500000','GGGGFEDCCC@@ABCDCEDBBBAA??=;654100000','GGGFFFDCCA@@ABFEBABBBAA@?><<941000000','GGFFEDCDCBAABGJLB@ABCBA@?<<;951000000','GFFEEDCCBCCCGNS;<?@ABBB@>=;:840000000','GFFFEECCDEFHNUXI9:?@AABA=;:8620000000','GFEEEDDDEFJOVZTN>8??@@@?<;97300000000','FFDEEDEEEINVYRKB?=A????=;:85100000000','FFFFEEEEFKTYTJ@=>@>>===<:973000000000','FFFFEEEEHOVVMB>>??>=<=<;:952000000000','FFFFEEEFKQVZG@?@?>=<=<;:9740000000000','FFFEDEEGMTW[ZD@@?>==<;<:9630000000000','FEEDDEFIPUZZZZH?>=><;<<:9610000000000','EDCCDEGKRYTQP[@?>><<;;:98500000000000','DCACDEIOVZ?<BA@@?<=;;;:97200000000000','CABCDFLSZD;@AA@>;::;;;:95100000000000','CCCCDHOVZEAA@@?>;:::;;:74100000000000','CCCDFMRW[BAA@@?>;:::<<:72000000000000','BBDEJPVZZLAA@B??<:::;:951000000000000','BBDGOUZXFABAA@?>:9::;:730000000000000','ACEKUY[J<=?AAA@=:::::8510000000000000','ADHPW[XF==?AA@?;::;:96000000000000000','BEKSWZ[O;<@A@?@;::;741000000000000000','DHQTVX[Z99@@??=;:87543000000000000000','FKQT:39;8:;@A?>=;;:840000000000000000','FNR@22789<99@?><<;9730000000000000000','GNG227899999@?><;97510000000000000000','FMA27889999:@?<::94000000000000000000','CJJ2999:999@??;9872000000000000000000','>AC6:<<;9;@??=98630000000000000000000',';=@><<=C@@???:86400000000000000000000',';=@?=;>@??>>:864000000000000000000000','@A@@?>?@?>;:7650000000000000000000000','CA@@?A@??=:96410000000000000000000000','@@@????><;762000000000000000000000000'];
const G = (x, z) => { const u = min(35.999, max(0, (x + 135) / 5)), v = min(50.999, max(0, (z + 85) / 5)), i = floor(u), j = floor(v), a = u - i, b = v - j, h = (p, q) => (HG[q].charCodeAt(p) - 48) / 10 - 1; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
const P1 = (x, z) => min(1.0, G(x, z));
const RED = '#b4806e', DARK = '#966a5d', PAVE = '#ab998f', BRONZE = '#4c4232';
const face = (x, z, nx, nz) => [x, z, atan2(nx, nz)];
function wall(k, pts, h, y, o = {}) { blockWall(k, pts, y + h, o.t ?? 1.5, { course: .72, len: 1.7, jit: .09, gap: .028, base: y - 1.6, cap: .3, ...o }); }
/** quotation centred on a wall segment a->b (front to the right of travel) */
function quote(k, a, b, t, y, lines, size = .26, u = .5) { const ang = atan2(-(b[1] - a[1]), b[0] - a[0]); k.at(a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u, ang, () => { const W = max(...lines.map(s => s.length)) * size * .84 + .4, H = lines.length * size * 1.75 + .35; k.keep(() => { k.mat('granite', '#b08576').box(W, H, .14, 0, -H + size * 1.3, t / 2 + .09, 'b'); }); lines.forEach((s, i) => k.at(0, -i * size * 1.75, t / 2 + .175, () => k.text(s, { size, color: '#2f211d' }))); }); }
/** tumbled rough block */
function stone(k, x, y, z, w, h, d, ry, seed) { if (k.lod === 2) { if (w > 2) k.at(x, y, z, ry, () => k.box(w, h, d, 0, 0, 0, 'd')); return; } k.at(x, y, z, ry, () => loft(k, [[0, [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]], [h, [[-w / 2 * .94, -d / 2 * .95], [w / 2 * .96, -d / 2 * .93], [w / 2 * .95, d / 2 * .94], [-w / 2 * .95, d / 2 * .96]]]], { rough: .07, step: .7, vstep: .6, seed })); }
/** water surface and falling sheets */
function water(k, outline, y) { k.keep(() => { k.mat('water', '#3d5f66').solid(false); k.prism(outline, y - .06, y, { walls: false }); }); }
function fall(k, x, y0, y1, z, w, seed = 1) { if (k.lod === 2) return; k.keep(() => { k.solid(false); k.mat('water', '#8fb0b6'); const n = max(2, Math.round(w / .5)); for (let i = 0; i < n; i++) { const a = x - w / 2 + w * i / n, b = a + w / n, o = z + noise(i, seed) * .07; k.quad([a, y0, o + .28], [b, y0, o + .28], [b, y1, o], [a, y1, o]); if (k.lod < 2) { k.keep(() => { k.mat('paint', '#d7e4e6'); for (let j = 0; j < 3; j++) { const s = a + (b - a) * (.12 + .7 * noise(i, j, seed)), l = (y1 - y0) * (.3 + .6 * noise(j, i, seed + 2)); k.quad([s, y0, o + .31], [s + .05, y0, o + .31], [s + .035, y0 + l, o + .29 - .28 * l / (y1 - y0)], [s + .01, y0 + l, o + .29 - .28 * l / (y1 - y0)]); } }); } } if (k.lod < 2) { k.mat('paint', '#cfdfe2'); for (let i = 0; i < w * 3; i++) k.ellipsoid(.16, .07, .14, { x: x - w / 2 + (i + .5) / 3, y: y0 + .03, z: z + .38 + noise(i, seed, 4) * .25, seg: 7 }); } }); }
/** a cascade: courses of projecting ledges, water between them, pool in front */
function cascade(k, x, y, z, ry, w, h, pool, seed) { k.at(x, y, z, ry, () => {
  const n = 3; k.mat('granite', DARK); k.box(w, h + 1.4, 1.2, 0, -1.4, -.9);
  for (let i = 0; i < n; i++) { const yy = h * i / n, d = (n - 1 - i) * .75; let a = -w / 2, m = 0; while (a < w / 2 - .1) { let s = 1.4 + 2 * noise(i, m, seed); if (w / 2 - a - s < 1) s = w / 2 - a; const hh = h / n * (.75 + .5 * noise(m, i, seed + 1)); k.mat('granite', noise(m, i, seed + 3) > .5 ? RED : DARK); stone(k, a + s / 2, yy - .1, d - .4, s - .06, hh, 1.2 + noise(i + m, seed) * .5, 0, seed + i * 9 + m); if (noise(i * 3, m, seed + 6) > .3) fall(k, a + s / 2, i ? yy - .1 : .12, yy - .1 + hh, d + .25 + noise(i + m, seed) * .25, s * .7, seed + m); a += s; m++; } }
  k.mat('granite', RED); for (let i = 0; i < w / 2.4; i++) stone(k, -w / 2 + 1.2 + i * 2.4 + noise(i, seed) - .5, h - .1, -.9, 2.1, .5 + noise(seed, i) * .9, 1.4, noise(i, 7, seed) * .2 - .1, seed + i);
  if (pool) { water(k, [[-w / 2, 0], [w / 2, 0], [w / 2, pool], [-w / 2, pool]], .34); k.mat('granite', RED); k.box(w + .8, .8, .45, 0, -.3, pool + .2); k.both(w / 2 + .2, () => k.box(.45, .8, pool, 0, -.3, pool / 2)); for (let i = 0; i < 5; i++) stone(k, (noise(i, seed, 2) - .5) * (w - 2), .2, 1.6 + noise(seed, i, 3) * (pool - 2.4), .9 + noise(i, 1) * .6, .3 + noise(i, 2) * .5, .8, noise(i, 3) * 3, seed + 40 + i); }
  k.light(0, .4, pool ? pool * .6 : 2, { r: 9 });
}); }
const chair = (k, w, y, d) => { k.box(w, .06, d, 0, y, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.06, y, .06, sx * (w / 2 - .04), 0, sz * (d / 2 - .04)); k.box(w, .55, .06, 0, y, -d / 2 + .03); };
const seatedJ = (o = {}) => stand({ hip: [0, .58, -.02], chest: [0, .93, -.04], neck: [0, 1.15, -.01], sL: [.2, 1.07, -.04], sR: [-.2, 1.07, -.04], eL: [.29, .8, .03], eR: [-.29, .8, .03], hL: [.2, .68, .32], hR: [-.2, .68, .32], kL: [.14, .6, .42], kR: [-.14, .6, .42], fL: [.16, .07, .5], fR: [-.16, .07, .5], ...o });
function fala(k) { if (k.lod === 2) return; // the Scottish terrier, sitting
  const P = [C([0, .2, -.16], [0, .36, .08], .13, .12), E([0, .14, -.17], [.15, .13, .17]), C([0, .36, .08], [0, .55, .15], .09, .075), E([0, .6, .17], [.085, .085, .1], { k: .03 }), B([0, .565, .29], [.05, .045, .085], .03, { k: .025 }), E([0, .53, .31], [.052, .05, .06], { f: (x, y, z) => .008 * sin(x * 220) * sin(z * 180) }), E([0, .59, .378], [.022, .018, .015], { k: .008 })];
  for (const s of [1, -1]) P.push(C([s * .055, .66, .14], [s * .075, .78, .13], .03, .006, { k: .012 }), C([s * .08, .3, .1], [s * .085, .04, .13], .05, .04), E([s * .085, .03, .17], [.045, .032, .065]), C([s * .1, .15, -.14], [s * .15, .06, .05], .065, .04), E([s * .15, .03, .08], [.045, .03, .07]), E([s * .035, .625, .26], [.012, .012, .012], { k: .002 }));
  P.push(C([0, .18, -.3], [0, .42, -.4], .045, .018, { k: .03 }), E([0, .26, .09], [.1, .11, .07], { f: (x, y, z) => .01 * sin(x * 130) * sin(y * 40) }));
  sculpt(k, P, .02);
}
function rooseveltSeated(k) { // in his cloak, as at Yalta
  const J = seatedJ({ eL: [.34, .8, .02], eR: [-.34, .8, .02], hL: [.25, .72, .3], hR: [-.2, .72, .3], neck: [0, 1.16, -.01] });
  const folds = (x, y, z) => .016 * sin(atan2(x, z + .05) * 14 + y * 2) * min(1, max(0, 1.2 - y));
  const cape = [C([0, 1.03, -.09], [0, .65, -.14], .23, .34, { k: .08, f: folds }), C([0, .65, -.14], [0, .06, -.1], .34, .46, { k: .06, f: folds }), C([.19, 1.08, -.04], [.42, .25, .05], .1, .13, { k: .07, f: folds }), C([-.19, 1.08, -.04], [-.42, .25, .05], .1, .13, { k: .07, f: folds }), C([0, .66, .1], [0, .58, .5], .21, .2, { k: .05 }), C([0, .55, .5], [0, .08, .55], .2, .27, { k: .05, f: folds })];
  sculpt(k, [...bodyPrims(J), ...cape, C([0, 1.04, .1], [0, .72, .2], .022, .09, { sub: true, k: .03 })], .024);
  head(k, [0, 1.31, .015], 1.08, -.18, { hair: 'thin', glasses: true, wide: 1.04, tilt: -.08 }, .008);
  if (k.lod < 2) k.keep(() => { chair(k, .7, .48, .5); });
}
function man(k, seed, o = {}) { const s = noise(seed) - .5; person(k, stand({ neck: [0, 1.5, .045], chest: [0, 1.28, .015], sL: [.19, 1.4, .02], sR: [-.19, 1.4, .02], eL: [.24, 1.13, .02], eR: [-.24, 1.13, .02], hL: [.17, .93, .12 + s * .1], hR: [-.19, .92, .1 - s * .1], fL: [.12, .06, s * .24], fR: [-.12, .06, -s * .24], kL: [.11, .5, s * .13], kR: [-.11, .5, -s * .1], ...o }), { coat: .6 + s * .15, flare: .3, hat: true, head: { hair: 'short' } }, .03); }
export function build(k) {
  const lod = k.lod;
  // ---- paved walk that strings the rooms together
  const walk = [[34, -76], [16, -68], [3, -58], [-4, -46], [-8, -34], [-14, -18], [-24, -4], [-32, 8], [-38, 22], [-45, 34], [-58, 50], [-68, 66], [-77, 82], [-84, 100], [-88.5, 114], [-101, 127], [-106, 140], [-104, 152]];
  k.mat('paver', PAVE);
  for (let i = 0; i < walk.length - 1; i++) { const a = walk[i], b = walk[i + 1], L = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 4.2, nz = (b[0] - a[0]) / L * 4.2, m = lod === 2 ? 1 : Math.ceil(L / 3);
    for (let j = 0; j < m; j++) { const at = (t, s) => { const x = a[0] + (b[0] - a[0]) * t + nx * s, z = a[1] + (b[1] - a[1]) * t + nz * s; return [x, P1(x, z) + .07 + i * .002, z]; }; for (const [s0, s1] of [[-1, 0], [0, 1]]) k.quad(at(j / m - .03, s1), at((j + 1) / m + .03, s1), at((j + 1) / m + .03, s0), at(j / m - .03, s0)); } }
  // ---- visitor pavilion at the north entrance, and the prologue: Roosevelt in his wheelchair
  k.mat('granite', RED);
  { const y = G(30, -48); k.at(30.5, y, -48.5, -.74, () => { k.keep(() => { k.mat('granite', DARK).box(17, 3.6, 7, 0, -1, -2.6); for (let i = 0; i < 6; i++) { k.mat('granite', RED).box(1.1, 4.6, 1.1, -8 + i * 3.2, -1, 2.4); if (i < 5) { k.mat('glass').box(1.6, 2.5, .08, -6.4 + i * 3.2, 0, .95, 'b'); } } k.mat('granite', RED).box(17.8, .7, 8.8, 0, 3.6, -1.2); k.mat('roof').box(16.6, .12, 7.6, 0, 4.3, -1.2, 'd'); }); k.at(0, 3.82, 3.22, () => k.text('FRANKLIN DELANO ROOSEVELT MEMORIAL', { size: .34, color: '#2f211d' })); }); }
  { const [x, z] = [6.5, -72.5], y = G(x, z); k.at(x, y, z, .7, () => { k.mat('granite', PAVE).box(2.6, .25, 2.6, 0, -.1, 0); k.mat('bronze', BRONZE).at(0, .15, 0, () => { k.scale(1.12); const J = seatedJ({ eL: [.3, .82, -.02], eR: [-.3, .82, -.02], hL: [.26, .66, .1], hR: [-.26, .66, .1] }); person(k, J, { coat: .45, head: { hair: 'thin', glasses: true } }, .026); if (lod < 2) { for (const s of [1, -1]) { k.tube(Array.from({ length: 17 }, (_, i) => [s * .36, .3 + sin(i / 8 * PI) * .29, -.12 + cos(i / 8 * PI) * .29]), .024, 6); for (let i = 0; i < 4; i++) k.limb([s * .36, .3, -.12], [s * .36, .3 + sin(i * PI / 4) * .28, -.12 + cos(i * PI / 4) * .28], .008); k.tube([[s * .3, .06, .38], [s * .3, .52, .3], [s * .3, .52, -.28], [s * .3, 1.02, -.3]], .022, 6); k.ellipsoid(.03, .07, .07, { x: s * .3, y: .07, z: .38, seg: 8 }); } k.box(.56, .05, .5, 0, .47, .02); k.box(.56, .4, .04, 0, .62, -.27); } }); }); }
  // ---- room one: first term
  const w0 = [[8, -58], [1, -65]], w1 = [[21, -38], [3, -53.5]], w2 = [[0, -25.5], [-18, -33.5]], w3 = [[-7, -18], [-13.5, -24.5]];
  k.mat('granite', RED); wall(k, w0, 3.4, G(4, -62)); wall(k, w1, 4.3, G(10, -46), { seed: 5 }); wall(k, w2, 4, G(-9, -30), { seed: 7 }); wall(k, w3, 3.2, G(-10, -22), { seed: 9 });
  if (lod < 2) { quote(k, w0[0], w0[1], 1.5, G(4, -62) + 2.4, ['FRANKLIN DELANO', 'ROOSEVELT', 'PRESIDENT OF THE', 'UNITED STATES', '1933 · 1945'], .28);
    quote(k, w1[0], w1[1], 1.5, G(10, -46) + 2.9, ['THIS GENERATION OF AMERICANS', 'HAS A RENDEZVOUS WITH DESTINY'], .36, .48);
    quote(k, w2[0], w2[1], 1.5, G(-9, -30) + 2.7, ['THE ONLY THING WE HAVE', 'TO FEAR IS FEAR ITSELF'], .34, .72); }
  cascade(k, -6.4, G(-7, -28) + 0, -27.3, atan2(-.4, .92), 4.2, 2.8, 2.4, 3);
  // ---- room two: the Depression. Breadline, fireside chat, rural couple, the great cascade
  const w4 = [[-37, 9.5], [-24.5, 20]], w5 = [[-80.5, 45], [-66, 59.5]];
  k.mat('granite', RED); wall(k, w4, 4.2, G(-30, 15), { seed: 11 }); wall(k, w5, 3.6, G(-73, 52), { seed: 13, t: 1.3 });
  { const [x, z, ry] = face(-31.6, 15.9, -.64, .77), y = P1(-33.5, 18) + .06; k.at(x, y, z, ry, () => {
    k.keep(() => { k.mat('bronze', '#3a3025').box(1.25, 2.5, .14, 2.9, 0, .02); k.mat('bronze', '#554839'); for (const [px, pw] of [[2.22, .14], [3.58, .14]]) k.box(pw, 2.66, .24, px, 0, .06); k.box(1.5, .16, .24, 2.9, 2.5, .06); for (const yy of [.3, 1.4]) k.box(.9, .85, .03, 2.9, yy, .1); });
    for (let i = 0; i < 5; i++) k.at(1.5 - i * .92, 0, 1.0 + noise(i, 2) * .12, PI / 2 - .12 + (noise(i, 5) - .5) * .25, () => { k.mat('bronze', BRONZE); k.scale(.99 + noise(i, 8) * .1); man(k, i + 1); });
  });
    if (lod < 2) quote(k, w4[0], w4[1], 1.5, G(-30, 15) + 3.75, ['THE TEST OF OUR PROGRESS IS NOT WHETHER WE ADD MORE', 'TO THE ABUNDANCE OF THOSE WHO HAVE MUCH; IT IS WHETHER', 'WE PROVIDE ENOUGH FOR THOSE WHO HAVE TOO LITTLE.'], .17, .42); }
  { // fireside chat: a man leaning towards his radio
    const [x, z, ry] = face(-70.5, 52.5, .7, -.71), y = P1(-69, 51) + .05; k.at(x, y, z, ry, () => { k.mat('bronze', BRONZE); k.at(.5, 0, .5, -PI / 2 + .35, () => { k.scale(1.08); person(k, seatedJ({ chest: [0, .91, .05], neck: [0, 1.1, .16], sL: [.19, 1.04, .09], sR: [-.19, 1.04, .09], eL: [.24, .76, .22], eR: [-.24, .76, .22], hL: [.05, .74, .44], hR: [-.05, .74, .44] }), { head: { hair: 'short' } }, .03); if (lod < 2) chair(k, .52, .47, .46); }); k.at(-.65, 0, .55, .35, () => { k.box(.75, .7, .45, 0, 0, 0); k.ellipsoid(.3, .34, .2, { y: .92, seg: 16 }); k.box(.6, .22, .4, 0, .7, 0); k.keep(() => { k.mat('bronze', '#2a231b'); for (let i = -2; i <= 2; i++) k.box(.035, .25, .03, i * .08, .9, .2); for (const s of [1, -1]) k.ellipsoid(.04, .04, .03, { x: s * .14, y: .8, z: .2, seg: 8 }); }); }); }); }
  { // rural couple before a weathered barn door
    const [x, z, ry] = face(-66.6, 57.2, .7, -.71), y = P1(-66, 57) + .05; k.at(x, y, z, ry, () => { k.mat('bronze', '#41382b'); for (let i = 0; i < 9; i++) k.box(.3, 2.6 + noise(i, 3) * .25, .08, -1.3 + i * .32, 0, .0); k.box(3, .14, .14, 0, 1.9, .06); k.mat('bronze', BRONZE); k.at(-.6, 0, 1.0, .15, () => { k.scale(1.06); person(k, seatedJ({ hL: [.08, .72, .34], hR: [-.08, .72, .34] }), { head: { hair: 'short' } }, .03); if (lod < 2) chair(k, .55, .47, .46); }); k.at(.65, 0, .75, -.2, () => person(k, stand({ hL: [.05, 1.05, .2], hR: [-.05, 1.05, .2], eL: [.25, 1.14, .08], eR: [-.25, 1.14, .08] }), { dress: .3, lapel: false, head: { hair: 'bun' } }, .03)); }); }
  cascade(k, -52.5, G(-52, 28) + .1, 25.5, atan2(.6, .8), 10, 4, 4.5, 21);
  k.mat('granite', RED); for (const [x, z, s] of [[-59, 19, 1], [-61, 23.5, 2], [-46, 34, 3], [-43.5, 30.5, 4]]) stone(k, x, G(x, z) - .5, z, 2.6, 2 + noise(s, 1) * 2.2, 2, atan2(.6, .8), s * 17);
  { const y = G(-38, -2); for (let i = 0; i < 4; i++) stone(k, -40 + i * .6, y - 1 + i * 1.05, -3 + i * .2, 7.5 - i * 1.2, 1.12, 6.2 - i, .75, 50 + i); }
  // ---- room three: the war. Tumbled blocks, FDR in his cloak and Fala
  const w6 = [[-83, 88], [-71.5, 99.5]], w7 = [[-95.6, 114.5], [-94.6, 96.5]];
  k.mat('granite', RED); wall(k, w6, 3.8, G(-77, 94), { seed: 17, jit: .18, t: 1.7 }); wall(k, w7, 4.4, .6, { seed: 19, t: 1.6 });
  wall(k, [[-91, 90.5], [-83, 88]], 2.6, G(-87, 89), { seed: 23, t: 2.4, jit: .25 }); wall(k, [[-95.6, 114.5], [-99, 121]], 2.2, .2, { seed: 24 });
  if (lod < 2) { quote(k, w6[0], w6[1], 2.0, G(-77, 94) + 2.6, ['I HATE WAR'], .72);
    quote(k, w7[0], w7[1], 1.7, 4.45, ['THEY WHO SEEK TO ESTABLISH SYSTEMS OF GOVERNMENT', 'BASED ON THE REGIMENTATION OF ALL HUMAN BEINGS BY', 'A HANDFUL OF INDIVIDUAL RULERS... CALL THIS A NEW ORDER.', 'IT IS NOT NEW AND IT IS NOT ORDER.'], .17, .55); }
  { const [x, z, ry] = face(-77, 93.6, -.71, .71), y = P1(-79, 96); k.mat('granite', RED); k.at(x, y, z, ry, () => { for (let i = 0; i < 13; i++) { const s = .7 + noise(i, 31); k.mat('granite', i % 3 ? RED : DARK); stone(k, (noise(i, 32) - .5) * 10, -.3, 2 + noise(i, 33) * 3, s * 1.3, .4 + noise(i, 34) * .9, s, noise(i, 35) * 3, 100 + i); } }); }
  { const [x, z, ry] = face(-92.3, 105.5, .99, .08), y = .6; k.at(x, y, z, ry, () => {
    k.mat('granite', PAVE).box(4.6, .3, 2.6, -.3, -.3, .1); k.mat('granite', RED).box(5, 1.8, 1.6, -.3, -1.8, .1);
    k.mat('bronze', BRONZE).at(.45, 0, 0, () => { k.scale(1.65); rooseveltSeated(k); }); k.at(-1.55, 0, .65, .2, () => { k.scale(1.55); fala(k); }); });
    k.light(x + 3, y + .2, z, { r: 10 }); }
  // ---- room four: peace. Eleanor Roosevelt at the United Nations, and the final cascade
  const u = [[-102.7, 153.8], [-110.8, 156.4], [-115.2, 142.6], [-121.6, 144.6]];
  k.mat('granite', RED); wall(k, [[-100.2, 161.8], [-112.2, 165.6]], 3.8, G(-108, 158), { seed: 29, t: 1.2 }); wall(k, [[-110.8, 156.4], [-115.6, 141.4]], 4.6, G(-110, 150), { seed: 31 }); wall(k, [[-102.7, 154.6], [-110.8, 157.2]], 3.4, G(-108, 154), { seed: 33, t: 1.3 });
  wall(k, [[-121.6, 144.6], [-126, 143.4], [-121, 160], [-114.6, 158.1]], 2.8, .2, { seed: 37, t: 1.1 });
  if (lod < 2) quote(k, [-102.7, 154.6], [-110.8, 157.2], 1.3, G(-108, 154) + 2.85, ['FREEDOM OF SPEECH', 'FREEDOM OF WORSHIP', 'FREEDOM FROM WANT', 'FREEDOM FROM FEAR'], .27, .5);
  { const [x, z, ry] = face(-112.2, 149.6, .95, -.31), y = P1(-110, 150) + .05; k.at(x, y, z, ry, () => {
    k.mat('granite', DARK).box(2.2, 3.5, .3, 0, 0, -.05); k.mat('granite', RED); k.both(1.3, () => k.box(.45, 3.7, .9, 0, -.2, .1)); k.box(3.1, .45, 1.0, 0, 3.45, .1); k.box(2.2, .22, .9, 0, 0, .55);
    k.mat('bronze', BRONZE).at(0, .22, .6, () => { k.scale(1.22); person(k, stand({ eL: [.25, 1.16, .03], eR: [-.25, 1.16, .03], hL: [.02, .98, .18], hR: [-.02, .98, .18] }), { coat: .55, dress: .2, head: { hair: 'bun' } }, .026); });
    if (lod < 2) k.at(0, 2.85, .2, () => { const ring = (r, t) => k.tube(Array.from({ length: 25 }, (_, i) => [cos(i / 24 * 2 * PI) * r, sin(i / 24 * 2 * PI) * r, 0]), t, 6); ring(.36, .022); ring(.2, .012); k.limb([-.36, 0, 0], [.36, 0, 0], .01); k.limb([0, -.36, 0], [0, .36, 0], .01); for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const a = -PI / 2 + s * (.25 + i * .26); k.ellipsoid(.035, .07, .025, { x: cos(a) * .47, y: sin(a) * .47, seg: 7 }); } });
  }); }
  cascade(k, -124.6, -.15, 133, atan2(.92, .4), 11, 3.8, 5.5, 41);
  k.mat('granite', RED); wall(k, [[-126.5, 143.4], [-129, 133], [-126, 124]], 3, -.2, { seed: 43 }); for (const [x, z, s] of [[-121, 122, 5], [-126, 120, 6], [-118, 138.5, 7]]) stone(k, x, -1.2, z, 2.8, 2.5 + noise(s, 9) * 1.5, 2.2, atan2(.92, .4), s * 19);
  // the long granite wall that closes the rooms on the landward side
  k.mat('granite', DARK); { const back = [[-94, 135], [-100, 124], [-100, 120], [-97, 96], [-84, 89], [-73, 80.5], [-65, 66], [-55, 58]]; const b2 = [[-44, 44], [-37, 33], [-33, 24]], b3 = [[-24, 6], [-17, -6], [-11, -16]]; const inland = p => p.map(([x, z]) => [x - 9, z - 8]);
    [inland(b3), inland(b2)].forEach((p, i) => wall(k, p, 2.6, .7, { seed: 60 + i, t: 1.1 })); wall(k, inland(back.slice(4)), 2.8, .7, { seed: 63, t: 1.1 }); }
  // low seat walls and night lights along the walk
  k.mat('granite', PAVE); for (const [x, z] of [[24, -62], [-20, -20], [-48, 46], [-62, 68], [-88, 112]]) stone(k, x, G(x, z) - .1, z, 3.2, .55, .75, atan2(-.75, -.66), floor(x));
  for (const [x, z] of walk) k.light(x, P1(x, z) + .3, z, { r: 9, s: .7 });
}
