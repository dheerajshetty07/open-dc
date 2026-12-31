import fs from 'node:fs';
// Latrobe Gate, Washington Navy Yard: the gatehouse on M Street at 8th Street SE. Front from one square-on photograph (Commons "Latrobe Gate.jpg", 1 April 2026), scaled by the city's
// 2025 aerial (10 cm) and 2024 height survey; roofs from the aerial. The sides and the back, which no open photograph shows, are plain walls.
// Local x runs to the viewer's right as one faces the gate from M Street, +z towards the street, y = 0 at the pavement.
export const meta = { name: 'Latrobe Gate', x: 3493, z: 1457.4, y: 12.85, front: 0, glow: .4, lod: [220, 800], replaces: ['b2579'], info: 'Main ceremonial gate of the Washington Navy Yard, with later storeys built above and around it.' };
const M = .0508, V = .0502, X = p => (p - 450) * M, Y = p => (420 - p) * V, WALL = '#dcdad3', TRIM = '#e6e4de', GLASS = '#39424a', IRON = '#1c1f22';
const win = (a, b, y0, y1, n = 1) => { const w = (b - a) * M / n; return Array.from({ length: n }, (_, i) => ({ x: X(a) + w * (i + .5), y: Y(y0), w: w - .12, h: Y(y1) - Y(y0), tint: GLASS, mull: [2, 2], reveal: .22, frame: { w: .06, tint: '#eceae5' } })); };
// bays of the front: [left, right (photo pixels), how far they stand out, window columns [left, right, sashes]]
const BAYS = [[18, 112, .7, [[43, 90, 2]]], [112, 233, 0, [[126, 143, 1], [168, 187, 1], [211, 230, 1]]], [233, 324, .55, [[254, 300, 2]]], [324, 573, .5, null], [573, 665, .55, [[600, 645, 2]]], [665, 780, 0, [[667, 684, 1], [708, 727, 1], [751, 770, 1]]], [780, 878, .7, [[806, 850, 2]]], [878, 937, .1, [[884, 903, 1]]]];
const REST = JSON.parse(fs.readFileSync(new URL('./_ny_latrobe.json', import.meta.url))).tri;
/** the wall, wings and quarters to the east belong to the same building record: their surveyed shapes, plain */
function rest(k) { for (const [roof, ...v] of REST) { const yard = !roof && v[2] < 1.1 && v[5] < 1.1 && v[8] < 1.1 && Math.max(v[1], v[4], v[7]) < 4.6; k.mat(roof ? 'seam' : yard ? 'brick' : 'paint', roof ? '#8d9196' : yard ? '#7d3f34' : '#d5d2c9'); const p = [0, 3, 6].map(i => [-v[i], v[i + 1], -v[i + 2]]); k.tri(...p); } }
export function build(k) {
  rest(k);
  const L = k.lod, wall = () => k.mat('paint', WALL), trim = () => k.mat('paint', TRIM), top = Y(135), D = 19;
  for (const [a, b, d, cols] of BAYS) { const w = (b - a) * M, cx = (X(a) + X(b)) / 2, ops = [];
    if (cols) for (const [p, q, n] of cols) ops.push(...win(p, q, 380, 333, n), ...win(p, q, 298, 250, n), ...win(p, q, 216, 173, n), ...(L ? [] : [{ x: X((p + q) / 2), y: Y(417), w: (q - p) * M * .8, h: .55, fill: 'dark', reveal: .2 }]));
    else { for (const [p, q, n] of [[345, 361, 1], [381, 401, 1], [428, 471, 2], [498, 517, 1], [537, 553, 1]]) ops.push(...win(p, q, 296, 250, n), ...win(p, q, 218, 176, n)); ops.push({ x: X(394), y: 0, w: 1.15, h: Y(342), fill: 'void', reveal: 1.2 }, { x: X(450), y: 0, w: 3.7, h: Y(341), fill: 'void', reveal: 1.2 }, { x: X(507), y: 0, w: 1.15, h: Y(342), fill: 'void', reveal: 1.2 }); }
    wall(); k.at(cx, 0, d, () => { k.wall(w, top, ops.map(o => ({ ...o, x: o.x - cx }))); }); for (const [e, s] of [[X(a), -1], [X(b), 1]]) k.box(.02, top, d + .02, e - s * .01, 0, d / 2 - .01);
    trim(); if (L < 2) { // plinth, rusticated ground storey, band courses and the bracketed cornice
      if (cols) for (let y = .95; y < Y(325); y += .43) if (L === 0) { let e = X(a) + .02; for (const [p, q] of [...cols.map(c => [X(c[0]) - .1, X(c[1]) + .1]), [X(b) - .02, 0]]) { const inWin = y > Y(384) && y < Y(329); if (inWin) { k.box(p - e, .34, .07, (e + p) / 2, y, d + .035, 'b'); e = q; } } if (!(y > Y(384) && y < Y(329))) k.box(w - .04, .34, .07, cx, y, d + .035, 'b'); }
      if (cols) k.box(w + .1, .62, .16, cx, 0, d + .06, 'b');
      k.box(w + .2, .5, .34, cx, Y(318), d + .1, 'b'); k.box(w + .1, .24, .16, cx, Y(306), d + .05, 'b'); k.box(w + .06, .22, .12, cx, Y(232), d + .04, 'b'); k.box(w + .1, .3, .2, cx, Y(161), d + .06, 'b'); k.box(w + .9, .42, .85, cx, Y(140), d + .32); if (L === 0) { const n = Math.max(2, Math.round(w / .95)); for (let i = 0; i <= n; i++) k.box(.22, .5, .5, X(a) + .15 + (w - .3) * i / n, Y(150), d + .22, 'b'); }
      // flat pilasters between the upper windows of the centre and at the corners of the standing-out bays
      const pil = cols ? (d > .3 ? [a + 6, b - 6] : []) : [331, 370, 411, 488, 527, 566]; for (const p of pil) { k.box(.5, Y(161) - Y(303), .16, X(p), Y(303), d + .06, 'b'); k.box(.62, .28, .22, X(p), Y(170), d + .08, 'b'); }
      if (cols) for (const [p, q] of cols) for (const [y0, y1] of [[298, 250], [216, 173], [380, 333]]) { k.box((q - p) * M + .25, .14, .2, X((p + q) / 2), Y(y0) - .14, d + .07, 'b'); k.box((q - p) * M + .25, .2, .1, X((p + q) / 2), Y(y1), d + .04, 'b'); } } }
  // gateway: four square piers with a lintel, iron side grilles, the arched way through behind them
  const d0 = .5; trim(); for (const p of [382, 412, 488, 519]) { k.box(.55, Y(342), .7, X(p), 0, d0 + .25); if (L < 2) k.box(.72, .25, .85, X(p), Y(347), d0 + .25); } k.box(X(570) - X(330), Y(318) - Y(340), .6, 0, Y(340), d0 + .25);
  k.mat('iron', IRON); if (L === 0) for (const p of [394, 507]) for (let i = -3; i <= 3; i++) k.box(.03, Y(345), .03, X(p) + i * .16, 0, d0 - .4);
  wall(); k.at(0, 0, d0 - 1.2, () => k.wall(9.2, Y(338), [{ x: 0, y: 0, w: 3.8, h: Y(350), arch: true, fill: 'void', reveal: D - 5 }], { t: .4 })); 
  if (L < 2) { k.mat('bronze', '#5b4a35'); for (const p of [352, 549]) k.box(1.05, 1.05, .08, X(p), Y(369), d0 + .04, 'b'); }
  // walls behind the front: outline from the aerial
  const q = x => 3493 - x, z = v => 1457.4 - v, P = (a, b, c, d) => [[q(b), z(d)], [q(a), z(d)], [q(a), z(c)], [q(b), z(c)]];
  wall(); for (const r of [P(3468, 3490.4, 1458, 1471), P(3468.6, 3487.4, 1471, 1478.4), P(3495.6, 3515, 1458, 1472.5), P(3500, 3515, 1472.5, 1475.8)]) k.prism(r, -1, top, { bottom: false }); k.prism(P(3490.4, 3495.6, 1458.6, 1471), Y(345), top, { bottom: true });
  // roofs: low metal slopes, the centre gable with its clock, small gables over the end pavilions
  const metal = '#a29d8c'; k.mat('seam', metal); const rg = (x, zc, w, len, h) => k.at(x, top + .1, zc, () => k.gable(w, len, h, .4)); k.at(X(168), top + .15, -7.2, () => k.hip(X(233) - X(18), 13.6, 2.2)); k.at(X(757), top + .15, -7.2, () => k.hip(X(937) - X(573), 13.6, 2.2));
  k.at(X(448), top + .15, -6.4, () => k.gable(X(575) - X(322) + .4, 14, Y(78) - top - .3, .5)); for (const p of [65, 829]) rg(X(p), -1.6, 5.1, 5, 1.35); k.at(q(3478), top - .4, z(1474.6), () => k.hip(18.6, 7.4, 1.5)); k.at(q(3507.5), top - .4, z(1474), () => k.hip(15, 3.6, 1));
  const ped = (p, w, h, d) => { wall(); k.tri([X(p) - w / 2, top + .15, d], [X(p) + w / 2, top + .15, d], [X(p), top + .15 + h, d]); if (L < 2) { trim(); for (const s of [-1, 1]) { const a = [X(p) + s * (w / 2 + .35), top + .1, d + .2], b = [X(p), top + .35 + h, d + .2]; k.limb(a, b, .2, .2, 4); } } };
  ped(448, X(575) - X(322), Y(78) - top - .3, d0 + .15); ped(65, 5.1, 1.35, .85); ped(829, 5.1, 1.35, .85);
  k.at(X(448), Y(112), d0 + .18, () => { k.rotX(Math.PI / 2); trim(); k.cylinder(.68, .06, { seg: [24, 12, 6][L] }); k.mat('paint', '#3d4844').cylinder(.56, .08, { seg: [24, 12, 6][L] }); k.mat('paint', '#e6e4de'); if (L === 0) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.box(.05, .1, .05, Math.sin(a) * .47, 0, Math.cos(a) * .47); } });
  // two square towers with a pierced parapet
  for (const p of [279, 619]) k.at(X(p), top + .15, -1.5, () => { const w = 4.35, h = Y(62) - top - .15; for (const r of [0, 1, 2, 3]) k.at(0, 0, 0, r * Math.PI / 2, () => k.at(0, 0, w / 2, () => { wall(); k.wall(w, h, r === 0 ? [-.52, .52].map(x => ({ x, y: Y(105) - top - .15, w: .85, h: Y(67) - Y(105), tint: GLASS, mull: [2, 2], reveal: .2, frame: { w: .06, tint: '#eceae5' } })) : []); if (L < 2) { trim(); for (const s of [-1, 1]) k.box(.42, h, .12, s * (w / 2 - .22), 0, .05, 'b'); } }));
    trim(); k.box(w + 1.1, .4, w + 1.1, 0, h - .05, 0); k.box(w + .5, .35, w + .5, 0, h - .4, 0); k.box(w + .1, .16, w + .1, 0, h + 1.1, 0); if (L < 2) for (const s of [-1, 1]) { for (let i = -2; i <= 2; i++) for (const e of [.44]) { k.box(.2, .8, .16, i * 1.05, h + .3, s * (w / 2 - .05)); k.box(.16, .8, .2, s * (w / 2 - .05), h + .3, i * 1.05); void e; } k.box(w, .2, .16, 0, h + .3, s * (w / 2 - .05)); k.box(.16, .2, w, s * (w / 2 - .05), h + .3, 0); } });
  // chimneys, placed from the aerial
  k.mat('paint', '#d3d1cb'); for (const [x, y] of [[3513.4, 1460], [3508, 1460], [3497, 1460.6], [3480.2, 1460.4], [3513, 1469.4], [3506.8, 1469.6]]) { k.box(.75, 2.9, .95, q(x), top + .2, z(y)); if (L < 2) k.box(.95, .2, 1.15, q(x), top + 3, z(y)); }
  if (L < 2) k.light(0, 4, -4, { r: 8 });
}
