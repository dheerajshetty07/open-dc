import { Kit } from '../src/kit/kit.mjs';
// Christian Heurich House, "the Brewmaster's Castle" (J. G. Meyers, 1894). The angled front faces New Hampshire Avenue; +z = Sunderland Place.
export const meta = { name: 'Heurich House Museum', x: -808, z: -2061, front: 180, glow: 0.2, lod: [160, 600], replaces: ['b31005'],
  clear: [[-20, -10], [-3, -12], [20, -2], [20, 10], [-12, 12]],
  info: 'The 1890s brownstone "castle" of brewer Christian Heurich, now a house museum with a beer garden.' };
const STONE = '#80513f', STONE2 = '#6e4536', BRICK = '#8a4a37', COPPER = '#6fa08c', GL = '#232b31', WOOD = '#3a2619';
export function build(k) {
  const L = k.lod, stone = () => k.mat('rusticated', STONE), trim = () => k.mat('sandstone', STONE2), brick = () => k.mat('brick', BRICK);
  const face = (a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(l)); };
  const W = (x, y, w, h, arch) => ({ x, y, w, h, arch, reveal: 0.35, tint: GL, mull: [2, 2], frame: { tint: '#4a3526', w: 0.08 } });
  const wall = (l, H, ops, mat) => { mat(); k.at(0, -2, 0, () => k.wall(l, H + 2, ops.map(o => ({ ...o, y: o.y + 2 })))); if (L < 2) { trim(); k.trims(ops, { mat: 'sandstone', tint: STONE2, w: 0.2, d: 0.12 }); } };
  const bands = (path, closed, H = 16) => { trim(); k.sweep([[0, -2], [0.3, -2], [0.3, 1.0], [0, 1.25]], path, { closed }); if (L < 2) for (const y of [5.4, 9.8]) k.sweep([[0, y], [0.18, y + 0.08], [0.18, y + 0.35], [0, y + 0.42]], path, { closed }); k.sweep([[0, H - 0.7], [0.2, H - 0.55], [0.2, H - 0.2], [0, H - 0.15]], path, { closed }); k.mat('copper', COPPER); k.sweep([[0, H - 0.15], [0.55, H + 0.15], [0.55, H + 0.55], [0, H + 0.65]], path, { closed }); };
  // New Hampshire Avenue front
  const A = [-3.4, -9], B = [-11.7, 3.2];
  face(A, B, l => {
    const xs = [-4.9, -1.2, 2.5, 5.6];
    wall(l, 16, [W(-4.9, 1.6, 1.6, 2.9), { x: 1.2, y: 1.2, w: 2.0, h: 3.6, arch: true, fill: 'door', tint: WOOD, reveal: 0.5 }, W(5.4, 1.6, 1.4, 2.9),
      ...[-4.9, -1.5, 1.9, 5.3].map(x => W(x, 6.3, 1.7, 2.7)), ...[-4.9, -1.5, 1.9, 5.3].map(x => W(x, 10.7, 1.5, 2.8, true))], stone);
    if (L === 0) for (const x of xs) { trim(); k.box(2.1, 0.45, 0.2, x, 9.2, 0.1); }
    // central gabled dormer with its carved panel
    stone(); k.at(-1.5, 16.4, 0, () => { k.wall(5, 2.6, [W(-0.75, 0.4, 0.9, 1.6, true), W(0.75, 0.4, 0.9, 1.6, true)], { t: 0.6, ends: true, back: true }); k.tri([-2.5, 2.6, 0], [2.5, 2.6, 0], [0, 5.6, 0]); k.tri([2.5, 2.6, -0.6], [-2.5, 2.6, -0.6], [0, 5.6, -0.6]); trim(); for (const s of [1, -1]) { const q = [[s * 2.75, 2.5, 0.15], [0, 5.85, 0.15], [0, 5.85, -0.75], [s * 2.75, 2.5, -0.75]]; k.quad(...(s > 0 ? q : [q[3], q[2], q[1], q[0]])); const f = [[s * 2.5, 2.3, 0.15], [s * 2.75, 2.5, 0.15], [0, 5.85, 0.15], [0, 5.5, 0.15]]; k.quad(...(s > 0 ? f : [f[3], f[2], f[1], f[0]])); } k.box(0.35, 0.9, 0.35, 0, 5.6, -0.3); k.box(5.4, 0.3, 0.8, 0, 2.45, -0.25); if (L < 2) k.ellipsoid(0.6, 0.6, 0.15, { y: 3.6, z: 0.05, seg: 12 }); });
    for (const x of [-4.4, 1.4]) { stone(); k.box(0.6, 3.2, 0.7, x, 16.4, -0.3); trim(); k.cylinder(0.01, 0.01); k.at(x, 19.6, -0.3, () => k.lathe([[0.42, 0], [0.25, 0.3], [0, 0.9]], { seg: 8 })); }
  });
  bands([A, B], false);
  // porte-cochere over the entrance
  face([-7.6, -2.9], [-11.6, 2.9], l => {
    const D = 4.6;
    const arcW = (w, ow) => { stone(); k.wall(w, 5.2, [{ x: 0, y: 0, w: ow, h: 4.3, arch: true, fill: 'void', reveal: 0.6 }], { t: 0.6, back: true, ends: true }); if (L < 2) { trim(); k.trims([{ x: 0, y: 0, w: ow, h: 4.3, arch: true }], { mat: 'sandstone', tint: STONE2, w: 0.4, d: 0.14, sill: false, key: true }); } };
    k.at(0, 0, D, () => arcW(6.6, 4.4));
    k.at(3.3, 0, D / 2 - 0.3, Math.PI / 2, () => arcW(D - 0.6, 2.8)); k.at(-3.3, 0, D / 2 - 0.3, -Math.PI / 2, () => arcW(D - 0.6, 2.8));
    trim(); k.box(7.0, 0.35, D + 0.3, 0, 5.2, D / 2); k.mat('copper', COPPER).box(7.2, 0.2, D + 0.5, 0, 5.55, D / 2);
    stone();
    k.at(0, 5.75, 0, () => k.balustrade([[-3.2, 0.3], [-3.2, D - 0.1], [3.2, D - 0.1], [3.2, 0.3]], { h: 0.95, pier: 2.2 }));
    if (L < 2) for (const s of [-1, 1]) { k.mat('granite', '#8b5a48').at(s * 2.55, 0, D + 0.2, () => k.column({ h: 2.7, r: 0.26, order: 'corinthian', flutes: false })); }
    k.mat('emissive').ellipsoid(0.18, 0.28, 0.18, { y: 3.5, z: D - 1.6, seg: 8 }); k.light(0, 3, D, { r: 8 });
    k.mat('granite', '#8d847c').at(0, 0, 0.05, () => k.box(4.2, 1.2, 1.0, 0, 0, 0.5));
  });
  // Sunderland Place side: pressed brick with brownstone trim
  face([-9.6, 8.1], [9.3, 8.4], l => {
    wall(l, 16, [...[1.6, 6.3, 10.7].flatMap(y => [-6.8, -3, 0.6, 4.4, 7.4].map(x => W(x, y, x === 7.4 ? 1.1 : 1.5, y > 10 ? 2.6 : 2.8, y > 10)))], brick);
    // projecting oriel bay
    k.at(0.6, 5.6, 0.45, () => { trim(); k.box(2.9, 0.4, 0.95, 0, -0.1, 0); k.box(2.9, 0.45, 0.95, 0, 8, 0); brick(); k.wall(2.7, 8, [W(0, 0.7, 1.9, 2.8), W(0, 5.1, 1.9, 2.4, true)], { t: 0.3, ends: true }); k.mat('copper', COPPER).at(0, 8.45, 0, () => k.hip(2.9, 0.9, 0.9, { over: 0.15 })); });
  });
  bands([[-10, 8.1], [9.3, 8.4]], false);
  // remaining walls
  face([9.3, 8.4], [9.4, -2.6], l => { wall(l, 16, [-3, 0, 3].map(x => W(x, 10.7, 1.2, 2.4)), brick); }); face([9.4, -2.6], [5.1, -2.5], l => wall(l, 16, [], brick)); face([5.1, -2.5], A, l => wall(l, 16, [-2.4, 0.4, 3].flatMap(x => [1.8, 6.3, 10.7].map(y => W(x, y, 1.1, 2.3))), brick));
  bands([[9.3, 8.4], [9.4, -2.6], [5.1, -2.5], A], false);
  // flat roof with chimneys and a red-tiled lantern
  const roof = [A, B, [-12, 6], [-9.6, 8.1], [9.3, 8.4], [9.4, -2.6], [5.1, -2.5]];
  k.mat('roof', '#77695c').prism(roof, 16.3, 16.55, { walls: false });
  stone(); k.sweep([[-0.3, 16.3], [-0.3, 17.2], [-0.05, 17.3]], [A, B], { closed: false });
  for (const [x, z, h] of [[-5.5, 1.5, 4.2], [1.5, 5.5, 3.4], [7.5, 4, 3.4], [-1, -4.5, 3.8]]) { brick(); k.box(1.1, h, 0.8, x, 16.4, z); trim(); k.box(1.35, 0.3, 1.05, x, 16.4 + h, z); if (L < 2) { k.mat('tile'); k.cylinder; k.box(0.3, 0.45, 0.3, x - 0.25, 16.7 + h, z); k.box(0.3, 0.45, 0.3, x + 0.25, 16.7 + h, z); } }
  brick(); k.box(3, 3.2, 3, 2.9, 16.4, -2); k.mat('tile').at(2.9, 19.6, -2, () => k.hip(3, 3, 2.2, { over: 0.35 })); k.mat('gold').ellipsoid(0.15, 0.4, 0.15, { x: 2.9, y: 22.2, z: -2, seg: 6 });
  // ---- the round corner tower
  const cx = -12.4, cz = 6.0, R = 3.9, n = 9;
  // facets from the avenue side round to Sunderland Place (angles measured from +z towards +x)
  const a0 = -2.5, a1 = 0.55, N = 7, P = Array.from({ length: N + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (N - i) / N; return [cx + R * Math.sin(a), cz + R * Math.cos(a)]; }).reverse();
  for (let i = 0; i < N; i++) face(P[i], P[i + 1], l => { const lit = i % 2 === 1; wall(l + 0.04, 19.2, lit ? [W(0, 1.8, 1.0, 2.6), W(0, 6.3, 1.0, 2.7), W(0, 10.7, 1.0, 2.6), W(0, 15.9, 0.9, 2.2, true)] : [W(0, 15.9, 0.9, 2.2, true)], stone); });
  face(B, P[0], l => wall(l + 0.1, 16, [], stone)); face(P[N], [-9.6, 8.1], l => wall(l + 0.1, 16, [], brick));
  bands(P, false, 14.9);
  trim(); k.sweep([[0, 18.6], [0.25, 18.8], [0.25, 19.1], [0, 19.2]], P, { closed: false });
  k.mat('copper', COPPER); k.at(cx, 19.1, cz, () => { k.lathe([[R + 0.55, 0], [R + 0.5, 0.4], [R - 0.1, 0.7], [R - 0.25, 1.6], [R - 0.9, 3.0], [R - 2.0, 4.1], [0.75, 4.9], [0.55, 5.6], [0.8, 5.75], [0.45, 6.3], [0.1, 7.2], [0.06, 9.3], [0, 9.4]], { seg: 32 }); });
  k.mat('copper', COPPER).at(cx, 19.05, cz, () => k.lathe([[0, 0], [R + 0.55, 0.05]], { seg: 32 }));
  // ---- rear bay and the east wing (conservatory and carriage house)
  brick(); k.prism([[0.4, -6.1], [1.5, -7.6], [12.2, -7.8], [13.5, -6.3], [13.5, -3.5], [12, -2.5], [5.1, -2.5]], -2, 11);
  trim(); k.sweep([[0, 10.3], [0.35, 10.6], [0.35, 11.1], [0, 11.2]], [[0.4, -6.1], [1.5, -7.6], [12.2, -7.8], [13.5, -6.3], [13.5, -3.5], [12, -2.5]], { closed: false });
  if (L < 2) face([12.2, -7.8], [1.5, -7.6], l => { for (let x = -3.6; x < 4; x += 2.4) for (const y of [1.6, 6]) { k.mat('glass', GL).box(1.2, 2.3, 0.08, x, y, 0.02); trim(); k.box(1.5, 0.25, 0.2, x, y + 2.3, 0.06); k.box(1.45, 0.15, 0.2, x, y - 0.15, 0.06); } });
  const E = [[9.3, 8.5], [19.1, 8.5], [18.9, -0.6], [9.4, -0.6]];
  face(E[0], E[1], l => { wall(l, 8, [W(-2.6, 1.2, 1.8, 2.8, true), { x: 1.8, y: 0, w: 3, h: 3.6, arch: 'seg', fill: 'door', tint: WOOD }, W(-2.6, 5, 1.2, 1.8), W(0.4, 5, 1.2, 1.8), W(3.2, 5, 1.2, 1.8)], brick); });
  face(E[1], E[2], l => wall(l, 8, [W(-2.5, 4.8, 1.2, 1.8), W(2.5, 4.8, 1.2, 1.8)], brick)); face(E[2], E[3], l => wall(l, 8, [], brick));
  trim(); k.sweep([[0, 7.5], [0.3, 7.7], [0.3, 8.2], [-0.25, 8.3]], E, { closed: false }); k.mat('tile', '#9a4634').prism(E, 7.9, 8.1, { walls: false });
  // iron fence and beer-garden wall
  k.mat('iron').fence([[19.2, 9.6], [31, 9.6], [31, -12], [10, -12]], { h: 1.8 }); k.fence([[-9.4, 9.8], [9, 9.8]], { h: 1.0 });
}
