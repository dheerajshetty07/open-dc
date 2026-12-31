// J.O. Wilson Elementary School, 660 K Street NE: the 1961 building with the wings added in 2024 to 2026.
// Sources: design drawings shown to the Commission of Fine Arts on 18 July 2024 (Perkins Eastman DC: plans, sections, four elevations), city aerial of January 2026 (which wings were built, roofs),
// 2024 LiDAR heights and city footprint of the walls that were kept. Drawn from the approved concept, not from photos of the finished school: small changes made while building are not known.
// Local x is east, z is south, in metres from the anchor; y = 0 is the ground floor.
export const meta = { name: 'J.O. Wilson Elementary School', x: 3320, z: -1490, y: 12.6, front: 180, glow: .12, lod: [220, 800],
  replaces: ['b12056', 'b17982', 'b29558', 'b18279', 'b30235', 'b30259'],
  info: 'Public elementary school from 1961, rebuilt around its old south front and reopened in August 2026.' };
const X0 = 3320, Z0 = -1490, BRICK = '#8d4c39', RUST = '#a9683f', DARK = '#3b3d3f', ROOF = '#cfcfca', PIER = '#d8d6d0', LOUV = '#86817f', GLASS = '#55636a', H = 13.4, F = [1.4, 5.4, 9.4], WH = 2.4;
export function build(k) {
  const L = k.lod, fr = { mat: 'paint', tint: DARK, w: .07 };
  /** wall seen from outside: side n|e|s|w, from a to b along the street (world metres), at c, up to h; openings use world metres along the wall */
  const wall = (side, a, b, c, h, ops = [], mat = ['brick', BRICK], y0 = 0) => {
    const m = (a + b) / 2, w = b - a, [x, z, r, s] = side === 's' ? [m, c, 0, 1] : side === 'n' ? [m, c, Math.PI, -1] : side === 'e' ? [c, m, Math.PI / 2, -1] : [c, m, -Math.PI / 2, 1];
    k.at(x - X0, y0, z - Z0, r, () => { k.mat(...mat); k.wall(w, h - y0, ops.map(o => ({ reveal: .16, tint: GLASS, frame: fr, mull: [2, 1], ...o, x: (o.x - m) * s, y: o.y - y0 }))); if (!y0) { k.mat(...mat); k.box(w, 2.2, .1, 0, -2.2, -.05, 'udb'); } if (L < 2) { k.mat('seam', DARK); k.box(w, .22, .3, 0, h - y0 - .1, -.1, 'd'); } });
  };
  const roof = (x0, x1, z0, z1, h) => k.mat('roof', ROOF).quad([x0 - X0, h - .35, z1 - Z0], [x1 - X0, h - .35, z1 - Z0], [x1 - X0, h - .35, z0 - Z0], [x0 - X0, h - .35, z0 - Z0]);
  /** a group of windows w wide with one rust-coloured panel at the low (-1) or high (1) end */
  const grp = (c, w, y, side, h = WH) => { const p = w * .21, g = w - p; return [{ x: c - side * p / 2, y, w: g, h, mull: [4, 1] }, { x: c + side * g / 2, y, w: p, h, fill: 'dark', tint: RUST, reveal: .08 }]; };
  const one = (x, y, w = 1.3, h = WH) => ({ x, y, w, h });

  // ---- south front of 1961: seven bays of window bands and louvred panels between white piers
  const A = 3273.4, B = 3343.6, S = -1468.1, bay = (B - A) / 7, TOP = 11.9;
  wall('s', 3270.5, A, S, H, [{ x: 3271.9, y: 0, w: 2.6, h: 2.4, fill: 'door' }]); wall('s', A, B, S, H, [], ['brick', BRICK], TOP);
  k.at(0, 0, S - Z0, 0, () => { const u = A - X0, W = B - A; k.mat('paint', LOUV).quad([u, -2, -.3], [u + W, -2, -.3], [u + W, TOP, -.3], [u, TOP, -.3]);
    for (const y of [1.75, 5.7, 9.65]) { k.mat('glass', GLASS).quad([u, y, -.26], [u + W, y, -.26], [u + W, y + 2.15, -.26], [u, y + 2.15, -.26]); if (L === 2) continue; k.mat('paint', DARK).solid(false); for (const d of L ? [0, 2.1] : [0, .7, 1.4, 2.1]) k.box(W, .07, .3, u + W / 2, y + d, -.12, 'b'); if (!L) for (let i = 1; i < 35; i++) if (i % 5) k.box(.05, 2.15, .06, u + W * i / 35, y, -.22, 'b'); k.solid(true); }
    if (L < 2) for (let i = 0; i <= 7; i++) k.mat('paint', PIER).box(.36, TOP + 2, .5, u + i * bay, -2, -.1); });
  // ---- the bar behind it, its new north side
  wall('w', -1474.4, S, 3270.5, H, F.map(y => one(-1473.4, y, 1.1, 2)));
  wall('n', 3298.3, 3312.4, -1490, H, [5.4, 9.4].flatMap(y => [...grp(3301, 6.2, y, 1), ...grp(3308.6, 6.2, y, -1)]), ['precast', RUST], 4.4);
  wall('n', 3298.3, 3312.4, -1495, 4.7, [...grp(3301, 6.2, F[0], 1), ...grp(3308.6, 6.2, F[0], -1)]); wall('w', -1495, -1490, 3312.4, H, [], ['brick', BRICK], 4.4); roof(3298.3, 3312.4, -1495, -1490, 4.7);
  wall('n', 3312.4, 3349.5, -1496.8, H, [...F.flatMap((y, i) => [one(3346.7, y, 1.4), ...grp(3338.9, 7.9, y, i === 1 ? -1 : 1), ...grp(3328.9, 7.9, y, i === 1 ? -1 : 1), ...(i ? grp(3318.9, 7.9, y, i === 1 ? -1 : 1) : [one(3321.6, y, 1.4), { x: 3318.9, y: 0, w: 1.3, h: 3.6, fill: 'door' }, one(3316.4, y, 1.4)])])]);
  wall('e', -1496.8, S, 3349.5, H, [one(-1474.6, 10.2, 1.1, 2), one(-1477, 10.2, 1.1, 2)]);
  roof(3270.5, 3349.5, -1490, S, H); roof(3312.4, 3349.5, -1496.8, -1490, H);
  // ---- stair towers: beside the main entrance, and at the west end with the rust-coloured bay
  const tower = (x0, x1, z0, z1, h, mw = ['brick', BRICK], ow = []) => { wall('s', x0, x1, z1, h); wall('n', x0, x1, z0, h, [], mw); wall('e', z0, z1, x1, h); wall('w', z0, z1, x0, h, ow, mw); roof(x0, x1, z0, z1, h); };
  tower(3343.6, 3349.7, -1479.6, S + .3, 15.2); tower(3267.6, 3271.5, -1478.5, -1474.4, 15.2);
  tower(3267.2, 3271.5, -1485.6, -1478.5, 15.2, ['precast', RUST], [{ x: -1483.3, y: 5.7, w: 1.35, h: 6.4, mull: [1, 5] }, { x: -1483.3, y: 0, w: 2, h: 3.4, fill: 'door' }]);
  if (L < 2) { k.mat('seam', DARK).box(1.6, .25, 7.4, 3266.5 - X0, 4, -1482 - Z0); }
  // ---- west wing of three floors and the gym
  const G = [-1501.4, -1491.2];
  wall('w', -1510.8, -1485.6, 3270.3, H, F.flatMap((y, i) => [...grp(G[0], 6.6, y, i === 1 ? -1 : 1), ...grp(G[1], 6.6, y, i === 1 ? -1 : 1)]));
  wall('n', 3270.3, 3298.3, -1510.8, H, [...grp(3291, 7.9, 9.7, 1), ...grp(3275.5, 7.9, 9.7, 1)]);
  wall('e', -1510.8, -1490, 3298.3, H, [...grp(-1499.5, 4.8, 9.4, 1), { x: -1504.7, y: 5.6, w: 1.3, h: 6.6, mull: [1, 4] }, one(-1507.5, 9.4), one(-1507.5, 5.4), { x: -1507.5, y: 0, w: 1.3, h: 3.3, fill: 'door' }]); roof(3270.3, 3298.3, -1510.8, -1490, H); 
  const store = { y: .1, w: 9.6, h: 3.9, mull: [8, 4] }, PAN = ['precast', RUST];
  wall('w', -1526, -1510.8, 3269.5, 9, [{ x: -1518.2, ...store }], PAN); wall('e', -1526, -1510.8, 3300.2, 9, [{ x: -1518.3, ...store, y: .9, h: 3 }], PAN); wall('n', 3269.5, 3300.2, -1526, 9, [{ x: 3284.8, y: 3.6, w: 9.4, h: 2.1, mull: [7, 3] }], PAN); wall('s', 3269.5, 3270.3, -1510.8, 9, [], PAN); wall('s', 3298.3, 3300.2, -1510.8, 9, [], PAN); roof(3269.5, 3300.2, -1526, -1510.8, 9);
  // ---- dining hall and kitchen of 1961 on 7th Street, the glazed lobby and the canopy
  const D = 3358.6, E = 3375.2, N1 = -1503.9, N2 = -1506.9, SD = -1467.4;
  wall('s', D, E, SD, 9); wall('n', D, E, N1, 9, [], ['brick', BRICK], 4.7); wall('w', N1, SD, D, 9, [], ['brick', BRICK], 0); roof(D, E, N1, SD, 9);
  wall('e', N1, SD, E, 9, [...[0, 1, 2, 3].flatMap(i => { const c = -1474.7 - i * 6.65; return [{ x: c, y: .2, w: 6.1, h: 3.4, fill: 'dark', tint: '#cdbfb9', reveal: .1 }, { x: c, y: 3.7, w: 6.1, h: 3.1, mull: [4, 4] }]; }), { x: -1469.4, y: .2, w: 1.9, h: 2.7, fill: 'door', tint: '#d5d3cc' }, { x: -1501.2, y: 0, w: 3.6, h: 2.3, fill: 'door' }]);
  if (L < 2) for (let i = 0; i <= 4; i++) k.mat('paint', PIER).box(.3, 6.9, .4, E - X0, 0, -1471.4 - i * 6.65 - Z0);
  wall('n', 3349.5, E, N2, 4.7, [one(3368.2, 1.1, 1.2, 2.5), { x: 3354.6, y: 0, w: 2, h: 2.2, fill: 'door' }, one(3351.2, 1.1, 1.2, 2.5)]); wall('e', N2, N1, E, 4.7); wall('w', N2, -1496.8, 3349.5, 4.7); roof(3349.5, E, N2, N1, 4.7); roof(3349.5, D, N1, -1471.4, 4.7);
  wall('s', 3349.7, D, -1471.4, 4.7, [{ x: 3354.15, y: .1, w: 8.3, h: 3.7, mull: [6, 2] }]);
  k.mat('seam', DARK).box(14, .35, 6.4, 3354.2 - X0, 4.0, -1467.7 - Z0); if (L < 2) for (const x of [3349.9, 3358.3]) k.mat('paint', PIER).box(.3, 6, .3, x - X0, -2, -1465.2 - Z0);
  if (!L) for (const [t, y] of [['J. ORMOND WILSON', 3.5], ['ELEMENTARY SCHOOL', 2.95]]) k.at(3363.3 - X0, y, SD - Z0 + .06, 0, () => k.text(t, { size: .42, color: '#e4e3df', font: 'sans-serif', weight: 500 }));
}
