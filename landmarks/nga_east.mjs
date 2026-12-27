import { Kit } from '../src/kit/kit.mjs';
const C = [-14.9, 135.1], R = 18.3;
export const meta = {
  name: 'National Gallery of Art, East Building', x: 1634.2, z: -189.6, front: 270, y: 3.69, replaces: ['b1414', 'b1909'], glow: 0.13, lod: [180, 700],
  clear: [[-53.5, 73.5], [-34, 124], [-34, 146], [-22, 155], [-6, 154], [5, 144], [5, 126], [22, 73.5], [31.5, 73], [30, -29], [29.5, -46.5], [-14.5, -46], [-18.5, -34]],
  info: 'I. M. Pei cut this 1978 gallery for modern art from two triangles of pink Tennessee marble; the blue rooster on the roof is Katharina Fritsch\'s Hahn/Cock.',
};
const M = '#d6c7bd', LIN = '#ddd0c7', RF = '#a99c92', MUL = '#4b4d4e', GL = '#31454f', SKY = '#86a7a3';
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// inset polygon by d (convex or not, lines offset inwards)
const inset = (poly, d) => { const p = Kit.ccw(poly), n = p.length; return p.map((b, i) => { const a = p[(i - 1 + n) % n], c = p[(i + 1) % n]; const nr = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z); return [-z / l, x / l]; }; const A = nr(a, b), B = nr(b, c), k = 1 + A[0] * B[0] + A[1] * B[1]; return [b[0] - d * (A[0] + B[0]) / k, b[1] - d * (A[1] + B[1]) / k]; }); };

export function build(k) {
  const L = k.lod, G = -0.5;
  const seg = (p, q, fn) => k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), () => fn(Math.hypot(q[0] - p[0], q[1] - p[1]))); // p to q with the outside on the left hand of the kit's sweep convention
  const walls = (poly, y0, y1, skip = []) => { const p = Kit.ccw(poly); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (skip.some(s => Math.hypot(a[0] - s[0], a[1] - s[1]) < .3)) return; k.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); }); };
  // a flat-topped marble mass with a thin parapet round a gravel roof
  const mass = (poly, y0, y1, { drop = .4, par = .45, bottom = false, skip = [], holes = [], roof = 'gravel', tint = RF } = {}) => {
    k.mat('marble', M); walls(poly, y0, y1, skip); if (bottom) k.prism(poly, y0, y0 + .01, { walls: false, top: false, bottom: true });
    if (L === 2) { k.mat(roof, tint).prism(poly, 0, y1, { walls: false }); return; }
    const inn = inset(poly, par); k.mat('marble', LIN).prism(poly, y1 - drop, y1, { walls: false, holes: [inn] }); k.mat('marble', M); { const q = Kit.ccw(inn).slice().reverse(); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; k.quad([a[0], y1 - drop, a[1]], [b[0], y1 - drop, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); }); }
    k.mat(roof, tint).prism(inn, 0, y1 - drop, { walls: false, holes });
  };
  // glass skin in the local xy plane between x0..x1, y0..y1 at z
  const glaze = (x0, x1, y0, y1, z, { dx = 1.5, dy = 0, tint = GL, m = .06 } = {}) => { k.mat('glass', tint); k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); if (L > 1) return; k.keep(() => { k.mat('paint', MUL).solid(false); const n = Math.max(1, Math.round((x1 - x0) / (L ? dx * 2 : dx))); for (let i = 0; i <= n; i++) k.box(m, y1 - y0, .1, x0 + (x1 - x0) * i / n, y0, z + .05, 'bud'); if (dy) { const r = Math.round((y1 - y0) / dy); for (let i = 1; i < r; i++) k.box(x1 - x0, m, .1, (x0 + x1) / 2, y0 + (y1 - y0) * i / r, z + .05, 'blr'); } }); };

  // ------------------------------------------------ gallery block: H of three towers round the glazed court
  const A = [[-52.2, 72.2], [-35.1, 72.2], [-26.5, 47], [-44.3, 47]], B = [[1.7, 72.2], [20.9, 72.2], [10.9, 45.7], [-8, 45.7]], Cc = [[-17.5, 20.5], [-8.1, -5.9], [-17.4, -31.6], [-26.9, -5.2]], H = 7.8;
  mass(A, -2, 32.2); mass(Cc, -2, 32.2); mass(B, H, 32.2, { bottom: true });
  mass([[-35.1, 72.2], [1.7, 72.2], [-7.4, 47.3], [-26.6, 47.3]], H, 17.7, { bottom: true }); // crossbar of the H over the entrance
  k.mat('marble', M).prism([[-26.9, 48.4], [-7, 48.4], [-8, 45.7], [-26, 45.7]], 17.2, 18.8);
  k.glow(.42).mat('marble', M); // ground storey left standing under the crossbar
  for (const p of [[[-35.1, 72.2], [-33.8, 72.2], [-29.4, 60], [-31, 60]], [[2.3, 72.2], [6.2, 72.2], [1.6, 60], [-2.3, 60]], [[12.2, 72.2], [20.9, 72.2], [16.3, 60], [7.6, 60]]]) k.prism(p, -2, H, { top: false });
  k.prism([[-31, 60], [16.3, 60], [10.9, 45.7], [-26.1, 45.7]], -2, H, { top: false });
  if (L === 2) for (const [a, b] of [[-29.3, -2.35], [1.7, 7.5]]) k.mat('glass', GL).quad([a, G, 60.1], [b, G, 60.1], [b, H, 60.1], [a, H, 60.1]);
  if (L < 2) {
    k.mat('marble', LIN).box(50.4, 1.25, .06, -11.9, H, 72.23); // smooth lintel course
    k.mat('paver', '#a5968b').prism([[-33.8, 72.6], [12.2, 72.6], [7.6, 60], [-29.4, 60]], -2, G + .06);
    k.at(0, 0, 60, () => {
      for (const [a, b] of [[-29.3, -2.35], [1.7, 7.5]]) { glaze(a, b, G + .06, 2.5, .06, { dx: 1.5 }); glaze(a, b, 3.7, H, .06, { dx: 1.5, dy: 2 }); k.mat('marble', LIN).box(b - a, 1.2, .7, (a + b) / 2, 2.5, .35); }
      k.mat('iron').solid(false); if (!L) for (let i = 0; i < 8; i++) k.box(.05, 2.4, .1, -21 + i * 1.5 + .7, G, .16);
      k.solid(true).mat('emissive', '#fff0d2'); for (let i = 0; i < (L ? 0 : 9); i++) for (const z of [3, 7]) k.at(-28 + i * 3.4 + z * -.1, H - .03, z, () => k.box(.35, .02, .35)); 
    });
    if (!L) { // triangular coffers in the ceiling of the porch
      k.mat('marble', '#c9b9ae').solid(false); const X = (z, u) => -33.8 + (72 - z) * .3725 + u, za = 60.2, zb = 70.4, rows = 3, dz = (zb - za) / rows, W = 45, du = 3.75;
      for (let r = 0; r <= rows; r++) k.box(W - .1, .55, .22, X(za + r * dz, W / 2), H - .55, za + r * dz, 'u');
      for (let r = 0; r < rows; r++) for (let i = 0; i <= 12; i++) { const u = Math.min(i * du, W - .1), z0 = za + r * dz, z1 = z0 + dz, rib = (a, b) => seg([X(z0, a), z0], [X(z1, b), z1], l => k.box(l, .55, .2, 0, H - .56, 0, 'ulr')); rib(u, u); if (i < 12) rib(u, Math.min(u + du, W - .1)); } k.solid(true); }
    k.glow(.13); // incised title on the left tower beside the entrance
    k.at(-42.8, 3.2, 72.24, () => { k.text('EAST BUILDING', { size: .26, color: '#6e5f56' }); k.move(0, -.5, 0).text('NATIONAL GALLERY OF ART', { size: .26, color: '#6e5f56' }); });
    // Henry Moore, Knife Edge Mirror Two Piece
    k.at(-25.2, G + .06, 67.4, () => { k.mat('granite', '#8d827b').box(8, .25, 3.4); k.mat('bronze', '#735733');
      k.at(-1.9, .2, 0, .12, () => { k.ellipsoid(1.5, 2.7, .75, { y: 2.6, seg: 22 }); k.ellipsoid(1.0, 1.5, 1.0, { x: -.5, y: 1.3, z: .1, seg: 18 }); k.mat('bronze', '#a98249').ellipsoid(.55, 1.5, .28, { x: .55, y: 3.3, z: .58, seg: 16 }); k.mat('bronze', '#735733'); });
      k.at(1.75, .2, .1, -.12, () => { k.push().scale(1, 1, .5); k.lathe([[1.42, 0], [1.4, .5], [1.24, 1.4], [1.1, 2.3], [1.1, 3.0], [1.28, 3.9], [1.62, 4.75], [1.7, 5.0], [1.5, 5.06], [0, 4.8]], { seg: 26, crease: .6 }); k.pop(); k.mat('bronze', '#a98249').limb([-1.45, 4.6, .3], [-1.02, 2.4, .42], .16, .05, 8); }); });
  }
  k.glow(.13); // north roof terrace (18.4 m parapet) with the blue rooster
  mass([[-44.3, 47], [-26.5, 47], [-17.5, 20.5], [-26.9, -5.2]], -2, 18.4, { drop: 1.0, par: .4, roof: 'plaza', tint: '#b9a99c' });
  // ------------------------------------------------ atrium and its tetrahedral skylights: five rows, 25 cells
  k.mat('marble', M); { const p = [[-26.5, 47], [11.4, 47], [20.3, 45.5], [-3.6, -19], [-8.1, -5.9], [-17.5, 20.5]]; walls(p, -2, 17.9); k.mat('roof', '#8f8a84').prism(p, 0, 17.9, { walls: false }); }
  { const T = [-4.6, -16.9], Lf = [-25.6, 45.4], Rt = [18.6, 45.4], n = 5, y0 = 18.0, P = (r, c) => { const l = lerp(T, Lf, r / n), q = lerp(T, Rt, r / n); return r ? lerp(l, q, c / r) : T; };
    const bar = (a, b, w) => { if (L < 2) k.limb(a, b, w, w, 5); };
    const cell = (a, b, c, h) => { const m = [(a[0] + b[0] + c[0]) / 3, y0 + h, (a[1] + b[1] + c[1]) / 3], v = [a, b, c].map(q => [q[0], y0, q[1]]); k.solid(true).mat('glass', '#4d666c'); for (let i = 0; i < 3; i++) { const p = v[i], q = v[(i + 1) % 3]; k.tri(p, q, m); } k.mat('paint', '#dcdedc').solid(false); for (const p of v) bar(p, m, .13); if (!L) for (let i = 0; i < 3; i++) { const p = v[i], q = v[(i + 1) % 3]; for (const t of [.33, .66]) k.limb(lerp(p, m, t), lerp(q, m, t), .05, .05, 4); k.limb(lerp(p, q, .5), m, .05, .05, 4); } };
    for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) { cell(P(r + 1, c), P(r + 1, c + 1), P(r, c), 3.2); if (c < r) cell(P(r, c), P(r + 1, c + 1), P(r, c + 1), 3.2); }
    k.mat('paint', '#e4e5e3').solid(false); for (let r = 1; r <= n; r++) { const s = (a, b) => bar([a[0], y0 + .1, a[1]], [b[0], y0 + .1, b[1]], .2); s(P(r, 0), P(r, r)); for (let c = 0; c < r; c++) { s(P(r, c), P(r - 1, c)); s(P(r, c + 1), P(r - 1, c)); } } k.solid(true); }
  // glass between the two buildings: court side to the east, study centre door in the west slot
  if (L < 2) {
    seg([-3.5, -19.15], [-8.0, -6.05], l => { glaze(-l / 2 + .3, l / 2 - .3, G, 16.5, .12, { dx: 1.6, dy: 2.8 }); });
    k.at(16, 0, 46.9, () => glaze(-4.2, 4.8, G, 8.4, .2, { dx: 1.5, dy: 3 }));
  }
  k.mat('marble', LIN).prism([[11.6, 47.4], [21.1, 47.4], [22.8, 52], [13.4, 52]], 8.4, 9.9, { bottom: true });
  // ------------------------------------------------ study centre: right triangle with the 19 degree knife edge
  const hyp = z => -13.1 + (z + 44.6) * .3725, S1 = [[-13.1, -44.6], [hyp(71.2), 71.2], [29.6, 49.6], [3.6, -22.8], [20.3, -23.6], [28.1, -45.4]], well = [[-.8, -31.4], [7.4, -31.6], [4.7, -24.6], [-3.1, -24.6]];
  { // the edge is a real blade: both faces meet at 30, 71.2
    mass(S1, -2, 32.2, { skip: L < 2 ? [[28.1, -45.4]] : [], holes: L < 2 ? [well] : [] });
    if (L < 2) { k.mat('marble', M); Kit.ccw(well).slice().reverse().forEach((a, i, q) => { const b = q[(i + 1) % 4]; k.quad([a[0], 28.3, a[1]], [b[0], 28.3, b[1]], [b[0], 31.85, b[1]], [a[0], 31.85, a[1]]); }); k.mat('glass', '#55686c').prism(well, 0, 28.3, { walls: false }); k.mat('paint', '#d5d6d3').solid(false); for (let i = 1; i < 6; i++) { k.limb([lerp(well[0], well[3], i / 6)[0], 28.4, lerp(well[0], well[3], i / 6)[1]], [lerp(well[1], well[2], i / 6)[0], 28.4, lerp(well[1], well[2], i / 6)[1]], .06, .06, 4); k.limb([lerp(well[0], well[1], i / 6)[0], 28.4, lerp(well[0], well[1], i / 6)[1]], [lerp(well[3], well[2], i / 6)[0], 28.4, lerp(well[3], well[2], i / 6)[1]], .06, .06, 4); } k.solid(true); }
  }
  if (L < 2) seg([28.1, -45.4], [-13.1, -44.6], l => { // Third Street side: strip windows and the loggia under the roof
    const W = l - 9, x = -l / 2 + 1.2 + W / 2, y0 = -2, strip = (y, h, r = .5) => ({ x, y: y - y0, w: W, h, reveal: r, fill: (kk, o) => { if (r > 1) { k.mat('marble', M).quad([-W / 2, 0, 0], [W / 2, 0, 0], [W / 2, h, 0], [-W / 2, h, 0]); glaze(-W / 2 + 1, W / 2 - 1, 0, h - .5, .05); } else glaze(-W / 2, W / 2, 0, h, .02, { dx: 1.5 }); } });
    k.mat('marble', M).at(0, y0, 0, () => k.wall(l, 34.2, [strip(-.4, 5.2, 2.2), strip(8.2, 2.3), strip(12.6, 2.3), strip(17, 2.3), strip(21.4, 2.3), strip(25.6, 3.3, 3)]));
    k.mat('glass', '#7f9ba0').solid(false).box(W, .8, .04, x, 25.6, -.12); k.solid(true); });
  // reading-room garden level (26.6 m) with the two sharp piers rising through it
  mass([[3.6, -22.8], [14.4, 6.8], [28.9, 6.8], [28.4, -28.2], [22.2, -28.4], [20.3, -23.6]], -2, 27.2, { drop: .9, roof: 'plaza', tint: '#b5a596' });
  mass([[21.2, -6.8], [16.4, 6.95], [29.0, 6.95], [24.4, -6.8]], 20, 32.2); k.mat('marble', M); walls([[22.6, 6.0], [16.4, 6.95], [29.0, 6.95]], -2, 20.1);
  mass([[23.2, -14.4], [28.75, -2.1], [28.5, -28.3]], 20, 32.2);
  // Mall side: terrace deck over the recessed glass wall of the study centre
  k.mat('marble', M).prism([[14.6, 6.95], [29.0, 6.95], [29.75, 49.9], [29.4, 49.4]], 21.4, 23.6, { bottom: true });
  k.mat('plaza', '#b9a99c').prism([[14.8, 7.1], [28.7, 7.1], [29.3, 48.9]], 0, 23.63, { walls: false });
  seg([25.0, 35.7], [24.6, 6.95], l => { for (let i = 0; i < 5; i++) { const y = G + i * 4.38; if (L < 2) { glaze(-l / 2, l / 2, y, y + 3.5, .02, { dx: 1.5, dy: 1.75 }); k.mat('marble', LIN).box(l, .88, .5, 0, y + 3.5, .1); } } if (L === 2) glaze(-l / 2, l / 2, G, 21.4, 0); });
  if (L < 2) {
    k.mat('glass', '#8fb0b2').solid(true).box(.04, .95, 41, 28.95, 23.6, 27.8); k.mat('paint', '#c9c9c5').box(.07, .05, 41, 28.95, 24.55, 27.8);
    seg([27, 42.7], [15.1, 9.6], l => glaze(-l / 2, l / 2, 24.1, 26.8, .66, { dx: 1.6 })); // terrace strip window
    k.at(26.6, 23.6, 0, () => { if (!L) for (let i = 0; i < 6; i++) k.at(i % 2 ? .8 : -.8, 0, 14 + i * 4, () => { k.mat('paint', '#e9e7e1').solid(false); k.cylinder(.03, 2.3, { seg: 6 }); k.at(0, 2.0, 0, () => k.lathe([[1.3, 0], [0, .5]], { seg: 8 })); k.cylinder(.5, .74, { seg: 10 }); }); k.solid(true); });
    k.mat('hedge'); for (const [x, z, r] of [[9.4, -18.5, 1], [12.4, -20.4, 1.2], [16, -20.6, 1.1], [12.6, -11, 1.0], [15.5, -3.6, 1.2], [18.6, -16, 1.3]]) { k.ellipsoid(r, r * .9, r, { x, y: 27.1, z, seg: 9 }); }
    k.mat('glass', SKY); // laylights of the tower galleries, with louvred frames
    const lay = (p, y, ax) => { k.mat('glass', SKY).prism(p, y - .2, y); k.mat('paint', '#d8dcd9').solid(false); k.sweep([[.12, y - .2], [.12, y + .1], [-.1, y + .1], [-.1, y - .2]], p); const zs = p.map(q => q[1]), z0 = Math.min(...zs), z1 = Math.max(...zs), n = Math.round((z1 - z0) / (L ? 4 : 1.6)), Q = Kit.ccw(p); for (let i = 1; i < n; i++) { const z = z0 + (z1 - z0) * i / n, xs = []; Q.forEach((a, j) => { const b = Q[(j + 1) % Q.length]; if ((a[1] - z) * (b[1] - z) < 0) xs.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); }); if (xs.length > 1) k.box(Math.abs(xs[1] - xs[0]), .1, i % 2 ? .14 : .5, (xs[0] + xs[1]) / 2, y, z, 'd'); } k.solid(true); };
    lay([[-24.6, -5.4], [-21.4, -13.6], [-13.4, -13.6], [-10.1, -5.4], [-13.4, 1.8], [-21.4, 1.8]], 32.0); lay([[-19.4, -20], [-15.6, -20], [-15.8, -26.4], [-17.4, -28.2], [-18.6, -26]], 32.0);
    lay([[-45.6, 60.6], [-43.4, 51.8], [-34.8, 51.8], [-31.6, 58.8], [-34.4, 66.8], [-42.6, 66.8]], 32.0); lay([[4.4, 69.8], [18.6, 69.8], [14.6, 58.8], [8.6, 58.8]], 32.0); lay([[-49.6, 71], [-46.2, 71], [-46.2, 65.2], [-48.4, 65.2]], 32.0);
    k.at(-25, 17.4, 7.6, () => { k.mat('glass', SKY); for (let i = 0; i < 3; i++) { const v = [[-2.6, 0, 3], [2.6, 0, 3], [0, 0, -4]], m = [0, 1.6, .7]; k.tri(v[i], v[(i + 1) % 3], m); } });
    rooster(k, -35.3, 17.4, 40.3);
    k.mat('marble', LIN).box(9, .45, .9, -31, 17.4, 25, 'd');
  }
  if (L < 2) plaza(k);
}

function rooster(k, x, y, z) { k.at(x, y, z, -1.9, () => { // Hahn/Cock, about 4.7 m, facing the plaza and Pennsylvania Avenue
  k.mat('paint', '#8f9391').cylinder(.75, .35, { seg: 20 }); k.mat('paint', '#1d3fb0'); k.move(0, .35, 0);
  for (const s of [1, -1]) { k.limb([s * .28, 1.75, 0], [s * .3, 1.1, .05], .26, .11, 8); k.limb([s * .3, 1.1, .05], [s * .3, .08, 0], .08, .07, 8); for (const a of [-.5, 0, .5]) k.limb([s * .3, .06, 0], [s * .3 + Math.sin(a) * .5, .05, Math.cos(a) * .5], .06, .03, 6); k.limb([s * .3, .06, 0], [s * .3, .05, -.3], .05, .03, 6); }
  k.ellipsoid(.62, .72, 1.05, { y: 2.1, seg: 20 }); k.limb([0, 2.3, .55], [0, 3.25, .85], .56, .27, 14); k.limb([0, 2.2, -.5], [0, 2.75, -1.0], .5, .3, 12);
  k.ellipsoid(.25, .27, .32, { y: 3.5, z: .92, seg: 14 }); k.limb([0, 3.46, 1.2], [0, 3.4, 1.45], .09, .02, 6); for (let i = 0; i < 5; i++) k.ellipsoid(.05, .22, .11, { y: 3.82 + [0, .1, .12, .06, -.06][i], z: 1.16 - i * .14, seg: 8 }); for (const s of [1, -1]) { k.ellipsoid(.06, .2, .1, { x: s * .09, y: 3.18, z: 1.16, seg: 8 }); k.ellipsoid(.14, .42, .72, { x: s * .58, y: 2.15, z: -.1, seg: 12 }); }
  for (let i = 0; i < (k.lod ? 4 : 9); i++) { const s = (i % 3 - 1) * .2, h = 1.15 - (i / 9) * .5, r = 1.0 + (i % 4) * .14, pts = []; for (let j = 0; j <= 6; j++) { const a = Math.PI * (.98 - j / 6 * (.95 + i * .02)); pts.push([s * (1 + j * .12), 2.75 + Math.sin(a) * h * 1.35 - (j > 4 ? (j - 4) * .22 : 0), -1.0 - (1 + Math.cos(a)) * r * .62]); } for (let j = 0; j < 6; j++) k.limb(pts[j], pts[j + 1], .15 - j * .016, .134 - j * .016, 6); }
}); }

function plaza(k) { const L = k.lod, G = -.24;
  k.mat('cobble', '#a99c8e').at(C[0], 0, C[1], () => { k.prism(Kit.circle(R + 1.0, 48), -1.2, G, { walls: false }); k.sweep([[3.2, G - .5], [0, G]], Kit.circle(R + 1.0, 48)); }); // paving ramps gently down to the street
  k.mat('granite', '#b39f92'); k.at(C[0], G, C[1], () => k.ring(42, R, () => k.lathe([[.25, 0], [.25, .62], [.22, .76], [.13, .86], [0, .9]], { seg: L ? 8 : 14 })));
  // fountain: long rounded granite walls in a narrow V, a row of 24 jets and the sheet of water sliding to the chute
  const P0 = [-25.2, 120.7], P1 = [-14.9, 123.6], P2 = [-24.5, 150.6], bank = [[.42, 0], [.42, .62], [.3, .76], [-.3, .76], [-.42, .62], [-.42, 0]];
  k.mat('granite', '#b7a294').at(0, G, 0, () => { k.sweep(bank, [P0, P1, P2].reverse(), { closed: false }); for (const [o, h] of [[.75, .48], [1.15, .24]]) k.sweep([[o, 0], [o, h - .06], [o - .06, h], [.3, h]], [[-22.6, 145.3], [-15.6, 125.6]].reverse().reverse(), { closed: false }); });
  k.mat('water', '#58727a').prism([[-22.6, 122.2], [-15.7, 124.1], [-22.9, 144.3]], G - .2, G + .06); k.mat('granite', '#8d7a6c').prism([[-25.4, 121.6], [-22.6, 122.2], [-22.8, 141.4], [-25.0, 141.4]], G - .2, G + .1);
  k.solid(false).mat('paint', '#eef4f6'); const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); }; for (let i = 0; i < 24; i++) { const z = 122.6 + i * .8; for (let j = 0; j < (L ? 12 : 54); j++) { // each jet a frothy plume of slivers
    const q = i * 40 + j, u = rnd(q), H = 2.3 + 1.2 * rnd(i + .31), y0 = H * u * .62, y1 = Math.min(H, y0 + .5 + rnd(q + .4) * .9), sp = .05 + .16 * u, dx = (rnd(q + .2) - .5) * 2 * sp, dz = (rnd(q + .7) - .5) * 2 * sp, w = (.015 + .032 * rnd(q + .9)) * (L ? 2 : 1), a = rnd(q + .13) * 3.1; k.at(-23.7 + dx, G + y0, z + dz, a, () => { const h = y1 - y0; for (const t of [0, Math.PI]) { k.push().rotY(t); const N = [[0, 1, .15], [0, 1, .15], [0, 1, .15]]; k.tri([-w * .4, 0, 0], [w, h * .7, 0], [0, h, 0], undefined, N); k.tri([-w * .4, 0, 0], [0, h, 0], [-w, h * .62, 0], undefined, N); k.pop(); } }); } } k.solid(true);
  // the glass tetrahedra, placed from the aerial photo: skylights of the concourse below
  const tet = (a, b, c, top, h) => { const v = [a, b, c].map(p => [p[0], G - .1, p[1]]), m = [top[0], G + h, top[1]], o = Kit.area([a, b, c]) < 0 ? [0, 1, 2] : [0, 2, 1]; for (let i = 0; i < 3; i++) { const p = v[o[i]], q = v[o[(i + 1) % 3]]; k.mat('glass', '#3d5c70').tri(p, q, m); if (!L) { k.mat('paint', '#22303a').solid(false); for (let j = 1; j < 4; j++) { const t = j / 4; k.limb(lerp(p, m, t), lerp(q, m, t), .025, .025, 4); k.limb(lerp(p, q, t), lerp(p, m, t), .025, .025, 4); } } k.mat('paint', '#d9dcdb').solid(false); k.limb(p, q, .05, .05, 5); k.limb(p, m, .035, .035, 5); k.solid(true); } };
  tet([-14.0, 125.6], [-11.6, 131], [-15.4, 132.6], [-13.4, 131.2], 3.0); tet([-16, 135.9], [-9.4, 132.8], [-6.7, 138.6], [-8.8, 135.2], 4.2); tet([-17.2, 142.7], [-14.4, 138.5], [-9.4, 140.4], [-14.9, 140.7], 2.8); tet([-19.6, 145.0], [-17.4, 139.7], [-16.9, 144.4], [-17.2, 143.2], 2.8);
  for (const [x, z] of [[-26, 116.5], [-4, 116.5], [-26, 153.6], [-4, 153.6]]) k.light(x, 3, z, { r: 12 });
  // Tony Smith's black steel piece on the lawn by the south-west corner
  k.mat('paint', '#17181a').at(25.6, -.6, 80, .5, () => { const slab = (P, d) => { const f = P.map(p => [p[0], p[1], d]), b = P.map(p => [p[0] + .5, p[1], -d]).reverse(); k.poly(f); k.poly(b); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; k.quad([p[0], p[1], d], [p[0] + .5, p[1], -d], [q[0] + .5, q[1], -d], [q[0], q[1], d]); }); }; slab([[-2.9, 0], [-1.0, 0], [.1, 2.3], [-.5, 4.1], [-1.9, 3.7]], .9); slab([[-.7, 4.1], [-.1, 2.2], [1.9, 1.7], [3.1, 2.6]], .85); slab([[1.7, 0], [3.3, 0], [3.1, 2.6], [1.9, 1.75]], .8); });
}
