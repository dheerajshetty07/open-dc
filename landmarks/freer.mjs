import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Freer Gallery of Art', lon: -77.02740, lat: 38.88810, front: 0, replaces: ['b2033'], glow: 0.45, lod: [180, 700],
  clear: [[-41, 37], [33, 37], [33, -37], [-41, -37]], info: "Charles Platt's 1923 Renaissance palazzo for Charles Lang Freer's collection of Asian and American art, with a three-arched loggia on the Mall." };

const G = '#cfc4b0', G2 = '#d8cebb', GD = '#b9ae9b';

export function build(k) {
  const L = k.lod;
  const rust = () => k.mat('rusticated', G), smooth = (t = G2) => k.mat('limestone', t);
  const face = (a, b, y0, h, openings = [], opt) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ang, () => k.wall(l, h, L === 2 ? openings.filter(o => o.arch) : openings, opt)); };
  const CX = -4.2, ZF = 31, Y0 = -1.5, FL = 1.5, H = 11;
  const barred = (kk, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); if (L) return; k.mat('iron', '#25292b').solid(false); for (let x = -o.w / 2 + .25; x < o.w / 2; x += .25) k.box(.04, o.h, .04, x, 0, .08, 'bud'); for (const y of [.05, o.h * .5, o.h - .1]) k.box(o.w, .06, .05, 0, y, .09, 'b'); k.solid(true); };
  const small = l => ({ x: l, y: FL - Y0 + .4, w: 1.5, h: 2.3, fill: barred, reveal: .45 });
  // ---------------- perimeter (surveyed: recessed end pavilions)
  const W0 = -39.5, W1 = 31.4, P0 = -25.2, P1 = 17.2, BK = -29.5;
  // end pavilions, north front
  for (const [a, b, z] of [[W0, P0, 28.5], [P1, W1, 28]]) { const l = b - a; rust(); face([a, z], [b, z], Y0, H - Y0, [-4.4, 0, 4.4].map(x => small(x))); }
  rust(); face([P0, 28.5], [P0, ZF], Y0, H - Y0); face([P1, ZF], [P1, 28], Y0, H - Y0);
  // sides
  rust(); face([W1, 28], [W1, BK], Y0, H - Y0, Array.from({ length: 9 }, (_, i) => small(-24 + i * 6))); face([W0, BK], [W0, 28.5], Y0, H - Y0, Array.from({ length: 9 }, (_, i) => small(-24 + i * 6)));
  // south front: one great arch and two doors
  const s0 = -(CX - (W0 + W1) / 2); // local x of the centre axis on the back wall
  rust(); face([W1, BK], [W0, BK], Y0, H - Y0, [{ x: s0, y: FL - Y0, w: 5.2, h: 7.4, arch: true, fill: barred, reveal: .8 }, ...[-9, 9].map(d => ({ x: s0 + d, y: FL - Y0, w: 2, h: 4, fill: 'door', reveal: .5 })), ...[-28, -23, -18, 18, 23, 28].map(d => small(s0 + d))]);
  // north centre: niches, and the three-arched loggia
  const arches = [-6, 0, 6].map(x => ({ x, y: FL - Y0, w: 4.2, h: 7.6, arch: true, fill: 'void', reveal: 1 }));
  const niches = [-16.3, 16.3].map(x => ({ x, y: FL - Y0 + .9, w: 2.7, h: 5.8, arch: true, reveal: .9, fill: (kk, o) => { smooth(GD); k.quad([-1.35, 0, 0], [1.35, 0, 0], [1.35, o.h, 0], [-1.35, o.h, 0]); } }));
  const l = P1 - P0, mid = (P0 + P1) / 2, off = CX - mid;
  rust(); face([P0, ZF], [P1, ZF], Y0, H - Y0, [...arches, ...niches].map(o => ({ ...o, x: o.x + off })), { t: 1 });
  // loggia interior: floor, back wall with doors, ceiling
  k.mat('marble', '#cfc7b6').box(17.4, FL - Y0, 4.6, CX, Y0, ZF - 2.3);
  smooth(); face([CX - 8.7, ZF - 4.4], [CX + 8.7, ZF - 4.4], FL, 8, [-6, 0, 6].map(x => ({ x, y: 0, w: 2.4, h: x ? 4.4 : 5, fill: 'door' })));
  face([CX - 8.7, ZF - 1], [CX - 8.7, ZF - 4.4], FL, 8); face([CX + 8.7, ZF - 4.4], [CX + 8.7, ZF - 1], FL, 8);
  k.quad([CX - 8.7, 9.4, ZF - 4.4], [CX + 8.7, 9.4, ZF - 4.4], [CX + 8.7, 9.4, ZF - .99], [CX - 8.7, 9.4, ZF - .99]);
  if (L < 2) { k.mat('iron', '#20231f'); k.at(CX, 6.4, ZF - 2.3, () => { k.cylinder(.03, 3, { seg: 6 }); k.mat('emissive').ellipsoid(.35, .5, .35, { seg: 10 }); }); k.light(CX, FL, ZF - 1, { r: 10 }); }
  // loggia pilasters, archivolts, keystones and roundels
  for (const x of [-9.1, -3, 3, 9.1]) { smooth(); k.box(1.15, 7.5, .35, CX + x, FL, ZF + .17, 'bd'); k.box(1.5, .45, .55, CX + x, FL, ZF + .26, 'b'); k.box(1.4, .28, .55, CX + x, FL + 7.5, ZF + .26, 'b'); k.box(1.55, .22, .65, CX + x, FL + 7.78, ZF + .3, 'b'); }
  if (L < 2) { smooth(); for (const o of arches) k.trims([{ ...o, x: CX + o.x, y: FL }].map(a => (a._ys = FL + 7.6 - 2.1, a)), { w: .32, d: .14, sill: false, key: true }); }
  if (L < 2) for (const x of [-16.3, 16.3]) { smooth(); const o = { x: CX + x, y: FL + .9, w: 2.7, h: 5.8, arch: true, _ys: FL + .9 + 5.8 - 1.35 }; k.at(0, 0, ZF + .02 - 0, () => k.trims([o], { w: .38, d: .18, key: true }));
    k.box(3.5, .3, .6, CX + x, FL + .5, ZF + .28, 'b'); for (const s of [-2.2, 2.2]) k.box(.55, 7.6, .25, CX + x + s, FL, ZF + .12, 'bd'); k.box(5.2, .4, .5, CX + x, FL + 7.6, ZF + .2);
    k.mat('marble', '#d9d4c8').at(CX + x, FL + 1.6, ZF - .55, () => { k.box(1.1, .7, .6); k.at(0, .7, 0, () => k.figure(2.5, 'robe')); }); }
  // carved panels beside the south arch
  if (L < 2) { for (const d of [-5, 5]) { smooth(); k.box(2.2, 2.4, .16, CX + d, 6, BK - .08, 'f'); k.mat('limestone', GD).ellipsoid(.75, .8, .12, { x: CX + d, y: 7.2, z: BK - .16, seg: 12 }); } smooth(); k.at(CX, 0, BK, Math.PI, () => k.trims([{ x: 0, y: FL, w: 5.2, h: 7.4, arch: true, _ys: FL + 4.8 }], { w: .7, d: .22, sill: false, key: true })); }
  // ---------------- base course, Doric frieze, cornice, parapet
  const plan = [[W0, 28.5], [P0, 28.5], [P0, ZF], [P1, ZF], [P1, 28], [W1, 28], [W1, BK], [W0, BK]];
  k.mat('granite', '#b4ab9d'); const base = [[.22, Y0], [.22, 1.2], [.06, 1.4], [0, 1.4]];
  k.sweep(base, [[CX + 10.2, ZF], [P1, ZF], [P1, 28], [W1, 28], [W1, BK], [CX + 3, BK]], { closed: false }); k.sweep(base, [[CX - 3, BK], [W0, BK], [W0, 28.5], [P0, 28.5], [P0, ZF], [CX - 10.2, ZF]], { closed: false });
  smooth(); k.sweep([[0, 9.6], [.14, 9.65], [.14, 9.9], [.08, 9.95], [.08, 10.85], [.3, 11], [.34, 11.2], [.75, 11.35], [.82, 11.65], [0, 11.75]], plan);
  if (!L) plan.forEach((a, i) => { const b = plan[(i + 1) % plan.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 5) return; const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ang, () => { const n = Math.floor(len / 1.75), s = len / n; smooth(); for (let j = 0; j <= n; j++) for (const o of [-.15, 0, .15]) k.box(.09, .86, .06, -len / 2 + s * j + o, 9.95, .11, 'bd'); k.mat('limestone', GD); for (let j = 0; j < n; j++) k.ellipsoid(.26, .26, .08, { x: -len / 2 + s * (j + .5), y: 10.38, z: .08, seg: 8 }); }); });
  k.mat('roof', '#8f8c86'); k.prism(plan, 11.68, 11.72, { walls: false, holes: [Kit.rect(19, 20, CX - .2, -4)] });
  smooth(); if (L < 2) plan.forEach((a, i) => { const b = plan[(i + 1) % plan.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 4) return; const inset = p => [p[0] + (p[0] < CX ? .25 : -.25), p[1] + (p[1] > 0 ? -.25 : .25)]; k.at(0, 11.72, 0, () => k.balustrade([inset(a), inset(b)], { h: 1.15, gap: .42, pier: 3.6 })); });
  else k.sweep([[0, 11.7], [0, 12.9], [-.4, 12.9], [-.4, 11.7]], plan);
  // central attic with relief panel
  smooth(); k.box(18.6, 2.7, 1.4, CX, 11.72, ZF - .6); k.box(19.2, .3, 1.8, CX, 14.42, ZF - .6); k.box(8, .5, 1.4, CX, 14.72, ZF - .6);
  if (L < 2) { k.mat('limestone', GD); k.box(5.4, 1.8, .14, CX, 12.2, ZF + .15, 'b'); smooth(); if (!L) for (let i = -2; i <= 2; i++) k.at(CX + i * .95, 12.25, ZF + .22, () => { k.scale(1, 1, .3); k.figure(1.65 - Math.abs(i) * .12, i ? 'walk' : 'raise'); }); for (const s of [-6.3, 6.3]) { k.mat('limestone', GD).ellipsoid(.7, .7, .14, { x: CX + s, y: 13.1, z: ZF + .1, seg: 12 }); } }
  if (!L) k.at(CX, 10.4, ZF + .2, () => { k.mat('limestone', G2).box(10.4, .85, .06, 0, -.42, -.03, 'b'); k.at(0, 0, .02, () => k.text('FREER GALLERY OF ART', { size: .48, color: '#6d6353', spacing: .2 })); });
  // ---------------- courtyard walls, arcades, pool
  const x0 = CX - 9.7, x1 = CX + 9.3, z0 = -14, z1 = 6;
  const arc = [-5.5, 0, 5.5].map(x => ({ x, y: 1.6, w: 3.4, h: 5.6, arch: true, fill: 'glass' }));
  smooth(); face([x0, z0], [x1, z0], 0, 11.7, arc); face([x1, z1], [x0, z1], 0, 11.7, arc); face([x0, z1], [x0, z0], 0, 11.7, arc); face([x1, z0], [x1, z1], 0, 11.7, arc);
  k.mat('paver').box(19, 1.6, 20, CX - .2, -1.5, -4); k.mat('water').box(5, .12, 5, CX - .2, .12, -4);
  // glazed skylights over the galleries
  for (const [x, z, w, d] of [[CX - 22, -4, 9, 44], [CX + 22, -4, 9, 44], [CX, -22, 26, 8], [CX, 17, 30, 8]]) k.at(x, 11.72, z, () => { smooth(GD).box(w + .5, .35, d + .5); k.mat('glass', '#53656d'); if (w > d) { k.rotY(Math.PI / 2); k.at(0, .35, 0, () => k.hip(d, w, 1.4, { over: 0 })); } else k.at(0, .35, 0, () => k.hip(w, d, 1.4, { over: 0 })); });
  // ---------------- steps, lamps, bollards
  k.mat('granite', '#b9b2a6'); k.at(CX, 0, ZF, () => k.steps(19, 10, .15, .34, { cheeks: 0 })); k.box(19, 1.5, 3.4, CX, -1.5, ZF + 1.7, 'u');
  k.at(CX, 0, BK, Math.PI, () => { k.steps(7, 10, .15, .34, { cheeks: .7 }); k.box(8.4, 1.5, 3.5, 0, -1.5, 1.75, 'u'); });
  if (L < 2) { for (const [x, z] of [[-4.4, BK - 2.6], [4.4, BK - 2.6], [-10.6, ZF + 2], [10.6, ZF + 2]]) { k.mat('copper', '#5f8a7a').at(CX + x, -.4, z, () => { k.lathe([[.45, 0], [.45, .5], [.16, .8], [.12, 3.2], [.3, 3.45]], { seg: 10 }); k.mat('emissive').ellipsoid(.34, .4, .34, { y: 3.82, seg: 10 }); }); k.light(CX + x, 0, z, { r: 11 }); }
    for (const x of [-8.5, -5, -1.6, 1.6, 5, 8.5]) { k.mat('granite', '#c2b6a2').at(CX + x, -.4, BK - 6, () => { k.cylinder(.22, .7, { seg: 8 }); k.ellipsoid(.45, .45, .45, { y: 1.05, seg: 12 }); }); }
    k.mat('iron'); for (const x of [-3, 3]) { k.tube([[CX + x, 2.4, ZF + .2], [CX + x, .95, ZF + 3.4]], .045, 6); for (const t of [0, .5, 1]) k.limb([CX + x, 1.5 - 1.5 * t, ZF + .2 + 3.2 * t], [CX + x, 2.4 - 1.45 * t, ZF + .2 + 3.2 * t], .035); } }
}
