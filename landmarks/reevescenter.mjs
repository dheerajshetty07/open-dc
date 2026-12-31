// Frank D. Reeves Center of Municipal Affairs, 14th and U Streets (north-west corner).
// Sources: Commons photo of 1 May 2026 from the south-east (south and east sides, still standing), city footprint, 2024 LiDAR heights, 2025 aerial (roofs, skylights).
// The north and west sides are not in any photo we found: they are plain precast with joints. Local x is east, z is south.
export const meta = {
  name: 'Frank D. Reeves Center', x: 250, z: -3075, front: 180, glow: 0.3, lod: [260, 900],
  replaces: ['b28714'],
  info: 'City government offices, opened in 1986 on the corner of 14th and U. The stepped glass atrium runs the full length of the building.'
};
const PRE = '#c2a493', PALE = '#cbb09f', JOINT = '#a3877a', GLASS = '#47646a', FRAME = '#c9cbcb', METAL = '#a6a8a4', GREEN = '#5f8a84', ROOF = '#b7a98c', IN = 1.25, P = 3.35;

/** one face, w wide, seen from outside with its left end at local x 0. seg: [kind, width, bays]; rows of windows hang from the roof line H */
function facade(k, w, H, rows, seg, { base = 0 } = {}) {
  const L = k.lod, fas = 1.7, y0 = H - fas - rows * P; let x = 0;
  k.mat('concrete', PRE).box(w, fas, .5, w / 2, H - fas, -.25);
  for (let r = 0; r < rows; r++) k.box(w, 1.05, .5, w / 2, y0 + r * P - .0, -.25);
  for (const [kind, sw, n = 1] of seg) { const a = x, b = x + sw, m = (a + b) / 2; x = b;
    if (kind === 'wall') { k.mat('concrete', PRE).box(sw, H - fas + 1.5 - base, .56, m, base - 1.5, -.25); continue; }
    for (let r = 0; r < rows; r++) { const y = y0 + r * P + 1.05, h = P - 1.05; // recessed glass with a low rail, fins between
      k.mat('glass', GLASS).quad([a, y, -IN + .04], [b, y, -IN + .04], [b, y + h, -IN + .04], [a, y + h, -IN + .04]); if (L === 2) continue;
      if (kind === 'frame') { k.mat('concrete', PALE); for (let i = 0; i <= n; i++) k.box(.42, h, IN - .1, a + .21 + (sw - .42) * i / n, y, -IN / 2 - .02, 'du'); k.box(sw, .16, .2, m, y + h - .42, .0); }
      if (!L) { k.mat('paint', FRAME).solid(false); const c = kind === 'frame' ? n * 2 : 3; for (let i = 0; i <= c; i++) k.box(.07, h, .07, a + .04 + (sw - .08) * i / c, y, -IN + .07, 'b'); k.box(sw, .06, .07, m, y + .62, -IN + .07, 'b'); k.solid(true); }
    } }
}
const joints = (k, w, y0, y1, vs, z = .012) => { if (k.lod) return; k.mat('paint', JOINT).solid(false); for (let y = y0; y < y1 - .3; y += P / 2) k.box(w, .035, .012, w / 2, y, z, 'b'); for (const v of vs) k.box(.03, y1 - y0, .012, v, y0, z, 'b'); k.solid(true); };
/** a face of blank precast with joints */
const blank = (k, x, z, ry, w, y1) => k.at(x, 0, z, ry, () => joints(k, w, 1, y1, Array.from({ length: Math.max(0, Math.round(w / 3.3) - 1) }, (_, i) => (i + 1) * w / Math.round(w / 3.3))));
/** curtain wall: glass with white bars */
function curtain(k, w, y0, y1, { cw = 1.25, ch = 1.1, tint = GLASS } = {}) {
  const h = y1 - y0; k.mat('glass', tint).quad([0, y0, 0], [w, y0, 0], [w, y1, 0], [0, y1, 0]); if (k.lod === 2) return; k.mat('paint', FRAME).solid(false);
  const s = k.lod ? 2 : 1, n = Math.max(1, Math.round(w / cw / s)), m = Math.max(1, Math.round(h / ch / s)); for (let i = 1; i < n; i++) k.box(.06, h, .06, i * w / n, y0, .02, 'b'); for (let j = 1; j < m; j++) k.box(w, .06, .06, w / 2, y0 + j * h / m, .02, 'b');
  k.solid(true); for (const x of [.1, w - .1]) k.box(.24, h, .24, x, y0, 0);
}
/** gabled skylight with its ridge along x from x0 to x1, between z0 and z1 */
function skylight(k, x0, x1, z0, z1, y, h) {
  const m = (z0 + z1) / 2; k.mat('glass', GREEN).quad([x0, y, z1], [x1, y, z1], [x1, y + h, m], [x0, y + h, m]).quad([x1, y, z0], [x0, y, z0], [x0, y + h, m], [x1, y + h, m]); k.tri([x1, y, z1], [x1, y, z0], [x1, y + h, m]); k.tri([x0, y, z0], [x0, y, z1], [x0, y + h, m]); if (k.lod) return;
  k.mat('paint', FRAME).solid(false); const n = Math.round((x1 - x0) / 1.25); for (const z of [z0, z1]) { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; k.limb([x, y + .03, z], [x, y + h + .03, m], i % n ? .035 : .08, i % n ? .035 : .08, 4); } for (const t of [.33, .66]) k.limb([x0, y + h * t + .03, z + (m - z) * t], [x1, y + h * t + .03, z + (m - z) * t], .035, .035, 4); } k.limb([x0, y + h + .04, m], [x1, y + h + .04, m], .07, .07, 4); k.solid(true);
}
const slab = (k, x0, x1, z0, z1, y0, y1, col = PRE, mat = 'concrete') => k.mat(mat, col).prism([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, { top: false });
const roof = (k, x0, x1, z0, z1, y, col = ROOF) => { k.mat('roof', col).quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]); };

export function build(k) {
  const L = k.lod, E = Math.PI / 2, S = 0;
  // ---- south-west block, eight storeys: arcade and seven rows of deep windows
  slab(k, -52.6, -21, -22.8, 1 - IN, 2.4, 28.1); slab(k, -52.6, -21, -22.8, -3, -1.5, 2.95); roof(k, -52.6, -21, -22.8, 1, 28.05);
  k.at(-52.6, 0, 1, S, () => { facade(k, 31.6, 28.1, 7, [['open', 4.4], ['wall', 1], ['frame', 5, 1], ['wall', 1], ['frame', 15.8, 4], ['wall', .4], ['open', 4]], { base: 4.45 }); k.mat('concrete', PRE).box(31.6, .3, 4, 15.8, 2.75, -2.2); if (L < 2) for (const x of [27.9, 23.5, 18.5, 13.5, 8.5, 3.6]) k.at(x, 0, -.8, () => k.mat('concrete', PALE).lathe([[.42, -1.5], [.42, 2.9]], { seg: 14 })); if (L < 2) k.at(30.6, 0, -.75, () => k.lathe([[.42, -1.5], [.42, 26.4]], { seg: 14 })); });
  blank(k, -52.6, -22.8, -E, 23, 28);
  // ---- long middle block with the plant floor, and the two blank towers at the corner
  slab(k, -35.3, -8.4, -88, -20, -1.5, 22); slab(k, -29, -8.4, -88, -10, -1.5, 28.1); roof(k, -35.3, -29, -88, -22.8, 21.95); roof(k, -29, -21, -88, -22.8, 28.05);
  slab(k, -21.8, -8.3, -10, -1.5, -1.5, 33.1); slab(k, -21, -10.3, -3, 1.5, -1.5, 28.7); roof(k, -21, -10.3, -3, 1.5, 28.65);
  slab(k, -21.9, -8.5, -77.5, -10, 28.1, 33, METAL, 'paint'); roof(k, -21.9, -8.4, -77.5, -1.5, 32.95, '#bdb5a2');
  blank(k, -21, 1.5, S, 10.7, 28.6); blank(k, -10.3, 1.5, E, 3, 28.6); blank(k, -8.3, -1.5, E, 8.5, 33); blank(k, -35.3, -88, -E, 65, 22);
  if (L < 2) { k.mat('paint', '#e8e9e8').box(3.1, 5.6, .08, -18.9, 3.4, 1.54, 'b'); if (!L) { k.mat('paint', '#c9cdd0').box(2.7, .5, .02, -18.9, 8.3, 1.59, 'b'); k.box(2.7, .4, .02, -18.9, 3.6, 1.59, 'b'); } k.mat('glass', '#2d3b40'); for (let i = 0; i < 7; i++) k.box(.55, 2.2, .06, -9.7, 3.6 + i * P, -1.48, 'b'); } // notice panel, slit windows
  k.at(-8.27, 0, -5.8, E, () => { for (const [t, y, s] of [['FRANK D. REEVES', 20.7, .82], ['CENTER', 19.45, .82], ['OF', 18.25, .7], ['MUNICIPAL AFFAIRS', 17.0, .82], ['MARION BARRY JR. MAYOR', 15.4, .5]]) k.at(0, y, .05, () => k.text(t, { size: s * .62, color: '#ded9d2', font: 'sans-serif', spacing: .03 })); });
  // rows of windows above the atrium, grey plant floor with louvres
  k.at(-8.36, 0, -10, E, () => { for (let r = 0; r < 4; r++) { const y = 24 - r * P, w = 67; k.mat('glass', '#4a6c74').box(w, 2.3, .05, w / 2, y, 0, 'b'); if (!L) { k.mat('paint', FRAME).solid(false); for (let i = 0; i <= 42; i++) k.box(i % 2 ? .06 : .12, 2.3, .05, i * w / 42, y, .03, 'b'); k.box(w, .06, .05, w / 2, y + .75, .03, 'b'); k.solid(true); } } if (L < 2) { k.mat('paint', '#6f716f'); for (const [x, w, y, h] of [[4, 6, 28.4, 1], [13, 4.6, 29.4, 2.8], [20, 2.6, 28.3, 4.2]]) k.box(w, h, .06, x, y, .03, 'b'); k.mat('paint', '#d4d5d2').box(67.5, .22, .2, 33.7, 32.85, 0); } });
  if (L < 2) { k.mat('paint', '#e4e4e2').solid(false); for (const [x, z, h] of [[-10, -9, 6], [-10, -12, 5], [-10.4, -13.2, 7], [-10, -16, 5.4], [-10.2, -21, 7.4]]) k.limb([x, 33, z], [x, 33 + h, z], .06, .035, 5); k.solid(true); k.mat('paint', '#8c8f8f').box(9.6, .9, 9, -15.6, 33, -34); k.mat('paint', '#6f4b42').box(2.4, 1.2, 2.8, -17, 33, -16.5); }
  // ---- north-east block
  slab(k, -8.5, 15.9 - IN, -89.8, -66.4 - IN, -1.5, 28.1); roof(k, -8.5, 15.9, -89.8, -66.4, 28.05); slab(k, -29, -8.5, -89.8, -88, -1.5, 28.1); roof(k, -29, -8.5, -89.8, -88, 28.05);
  k.mat('concrete', PRE).box(IN + .1, 29.6, .5, 15.3, -1.5, -89.55);
  k.at(15.9, 0, -66.4, E, () => facade(k, 23.4, 28.1, 7, [['wall', 4.2], ['frame', 15, 4], ['open', 4.2]], { base: 1.5 }));
  k.at(-8.5, 0, -66.4, S, () => facade(k, 24.4, 28.1, 7, [['wall', 17.4], ['open', 3.2], ['wall', 3.8]], { base: 1.5 })); if (L < 2) k.at(10.5, 0, -67.1, () => k.mat('concrete', PALE).lathe([[.4, 0], [.4, 26.4]], { seg: 14 }));
  blank(k, 15.9, -89.8, Math.PI, 44.9, 28);
  // ---- six-storey block along 14th Street
  slab(k, 3.2, 15.9 - IN, -66.4, -21.3 - IN, -1.5, 21.1); roof(k, 3.2, 15.9, -66.4, -21.3, 21.05); const H = 21.1;
  const low = (w, glass) => { k.mat('concrete', PRE).box(w, 1.5, .4, w / 2, 2.95, -.2); k.mat('glass', GLASS).quad([0, 4.4, -IN + .05], [w, 4.4, -IN + .05], [w, 6, -IN + .05], [0, 6, -IN + .05]); if (glass) k.at(0, 0, -.9, () => curtain(k, w, -.5, 2.95, { cw: 1.5, ch: 1.5 })); };
  k.at(3.2, 0, -21.3, S, () => { facade(k, 12.7, H, 4, [['wall', 7.2], ['open', 5.5]], { base: 0 }); k.at(7.2, 0, 0, () => low(5.5, true)); joints(k, 7.2, 1, 19, [1.8, 3.6, 5.4], .045); if (L < 2) k.at(11.9, 0, -.8, () => k.mat('concrete', PALE).lathe([[.42, -1], [.42, 19.4]], { seg: 14 })); });
  k.at(15.9, 0, -21.3, E, () => { facade(k, 45.1, H, 4, [['open', 3.4], ['wall', .4], ['frame', 35.5, 11], ['wall', .4], ['open', 5.4]], { base: 6 }); low(45.1, true); if (L < 2) { k.mat('paint', '#5d6467'); for (let r = 0; r < 4; r++) k.box(3.4, 2.3, .1, 41.6, 7.05 + r * P, -.1, 'b'); k.mat('concrete', PALE); for (let i = 0; i < 11; i++) k.box(.45, 1.6, .5, .6 + i * 4.2, 4.4, -.5, 'du'); } k.at(20, 3.7, .04, () => k.text('FRANK D. REEVES CENTER OF MUNICIPAL AFFAIRS', { size: .62, color: '#dcdad4', font: 'sans-serif', spacing: .06 })); });
  if (L < 2) { k.mat('roof', '#6f6c50'); for (let i = 0; i < 7; i++) k.box(10.4, .12, 3, 8.8, 21.05, -27.7 - i * 6.05, 'd'); for (let i = 0; i < 3; i++) k.box(3, .12, 15.5, -3 + i * 6, 28.05, -80.5, 'd'); }
  // ---- atrium: nine skylights at the top, then two steps down to the corner
  const x0 = -8.3; for (let i = 0; i < 8; i++) skylight(k, x0, 3.2, -22.3 - (i + 1) * 6.05, -22.3 - i * 6.05, 20.9, 2.1); k.at(x0, 0, -22.25, S, () => { curtain(k, 11.5, 15, 20.5); k.mat('paint', FRAME).box(11.5, .6, .4, 5.75, 20.4, .1); });
  const tier = (xa, xb, za, zb, y0, y1, h, zc, xc) => { k.at(xa, 0, zb, S, () => { curtain(k, xb - xa, y0, y1); k.mat('paint', FRAME).box(xb - xa + .3, .7, .4, (xb - xa) / 2, y1, 0); }); k.at(xb, 0, zb, E, () => { curtain(k, zb - za, y0, y1); k.mat('paint', FRAME).box(zb - za + .3, .7, .4, (zb - za) / 2, y1, 0); }); skylight(k, xa, xb, zc, zb, y1 + .65, h); skylight(k, xc, xb, za, zc, y1 + .65, h); };
  tier(x0, 3.3, -22.2, -10, 9, 14.5, 1.9, -16.1, x0); tier(x0, 9.9, -16.2, -3.3, -.5, 7.6, 1.9, -9.8, 3.3);
  // glass doors on both sides of the corner
  if (L < 2) { const door = () => { k.mat('paint', '#d6d8d8').box(1.05, 2.5, .1, 0, -.1, .06, 'b'); k.mat('glass', '#33464a').box(.8, 2.2, .04, 0, 0, .12, 'b'); }; for (const x of [1, 2.3, 4.2]) k.at(x, 0, -3.3, S, door); for (const z of [-5.5, -9, -12]) k.at(9.9, 0, z, E, door); }
  k.light(4, 4, -8, { r: 14, s: 1, color: '#dff0ea' }); k.light(-3, 12, -16, { r: 12, s: .7, color: '#dff0ea' });
}
