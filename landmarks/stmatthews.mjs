import { Kit } from '../src/kit/kit.mjs';
// Cathedral of St. Matthew the Apostle (Heins & La Farge). Origin = centre of the dome; +z = the Rhode Island Avenue front.
export const meta = { name: 'Cathedral of St. Matthew the Apostle', x: -437.4, z: -1881.5, front: 156, glow: 0.35, lod: [220, 800], replaces: ['b26840'],
  clear: [[-22, 38], [22, 38], [39, 32], [39, -16], [-22, -23]],
  info: 'Red brick seat of the Archdiocese of Washington; President Kennedy\'s funeral Mass was held here in 1963.' };
const BRICK = '#874234', STONE = '#73423a', TRIM = '#66392f', SLATE = '#4a5159', VERD = '#4f7a6a', DOME = '#56695f', GLASS = '#232a33';
const TAU = Math.PI * 2;
export function build(k) {
  const L = k.lod, brick = () => k.mat('brick', BRICK), stone = () => k.mat('sandstone', STONE), trim = () => k.mat('sandstone', TRIM);
  if (L === 2) { const w0 = k.wall.bind(k); k.wall = (w, h, ops = [], o) => { w0(w, h, [], o); k.keep(() => { k.mat('glass', '#232a33'); for (const p of ops) k.quad([p.x - p.w / 2, p.y, 0.05], [p.x + p.w / 2, p.y, 0.05], [p.x + p.w / 2, p.y + p.h, 0.05], [p.x - p.w / 2, p.y + p.h, 0.05]); }); return k; }; }
  const win = (x, y, w, h) => ({ x, y, w, h, arch: true, tint: GLASS, reveal: 0.4, frame: { tint: '#3a3634' }, mull: [2, 3] });
  const hood = (ops) => { if (L < 2) { stone(); k.trims(ops, { mat: 'sandstone', tint: STONE, w: 0.28, d: 0.14 }); brick(); } };
  // eaves cornice with corbels along a straight wall (local wall frame, z=0 face)
  const eaves = (l, y) => { trim(); k.box(l + 0.3, 0.35, 0.35, 0, y - 0.85, 0.1); k.mat('copper', VERD).box(l + 0.6, 0.45, 0.75, 0, y - 0.3, 0.15); if (L === 0) { trim(); for (let x = -l / 2 + 0.3; x < l / 2; x += 0.6) k.box(0.22, 0.4, 0.28, x, y - 0.75, 0.14); } brick(); };
  const wallRun = (x, z, a, l, h, ops = [], { corn = true } = {}) => k.at(x, 0, z, a, () => { brick(); k.at(0, -4, 0, () => k.wall(l, h + 4, ops.map(o => ({ ...o, y: o.y + 4 })))); hood(ops); if (L < 2) { stone(); k.box(l + 0.1, 5.1, 0.18, 0, -4, 0.09, 'b'); k.box(l + 0.24, 0.3, 0.32, 0, 1.1, 0.14); brick(); } if (corn) eaves(l, h); });
  // slate roof over a rectangle; axis = direction of the ridge; gEnd = which ends get a brick gable
  const roof = (x0, x1, z0, z1, e, r, axis, g0 = true, g1 = true) => {
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, o = 0.35;
    if (axis === 'z') { k.mat('slate', SLATE); k.quad([x1 + o, e, z1], [x1 + o, e, z0], [mx, r, z0], [mx, r, z1]); k.quad([x0 - o, e, z0], [x0 - o, e, z1], [mx, r, z1], [mx, r, z0]); brick(); if (g1) k.tri([x0, e, z1], [x1, e, z1], [mx, r - 0.15, z1]); if (g0) k.tri([x1, e, z0], [x0, e, z0], [mx, r - 0.15, z0]); k.mat('copper', VERD).box(0.35, 0.25, z1 - z0, mx, r - 0.12, mz); }
    else { k.mat('slate', SLATE); k.quad([x0, e, z1 + o], [x1, e, z1 + o], [x1, r, mz], [x0, r, mz]); k.quad([x1, e, z0 - o], [x0, e, z0 - o], [x0, r, mz], [x1, r, mz]); brick(); if (g1) k.tri([x1, e, z1], [x1, e, z0], [x1, r - 0.15, mz]); if (g0) k.tri([x0, e, z0], [x0, e, z1], [x0, r - 0.15, mz]); k.mat('copper', VERD).box(x1 - x0, 0.25, 0.35, mx, r - 0.12, mz); }
    brick();
  };
  // raking cornice of a gable in a wall frame
  const rake = (w, e, r, z = 0) => { if (L === 2) return; const W = w / 2, ang = Math.atan2(r - e, W), len = Math.hypot(W, r - e); for (const s of [1, -1]) k.at(s * W, e, z, () => { k.rotZ(s > 0 ? Math.PI - ang : ang); const up = s > 0 ? -1 : 0; stone(); k.box(len + 0.2, 0.55, 0.6, len / 2, up * 0.55, 0.12); trim(); if (L === 0) for (let x = 0.4; x < len - 0.2; x += 0.55) k.box(0.22, 0.34, 0.3, x, s > 0 ? 0.03 : -0.89, 0.15); }); brick(); };
  const cross = (y, h = 2.2) => { k.mat('gold').solid(false); k.box(0.22, h, 0.22, 0, y, 0); k.box(h * 0.55, 0.22, 0.22, 0, y + h * 0.62, 0); k.solid(true); };

  // ---- nave arm (front) and chancel arm (back)
  const NE = 19.6, NR = 26.3;
  for (const s of [1, -1]) {
    wallRun(s * 10.15, 20.6, s * Math.PI / 2, 21.2, NE, [-6.5, 0, 6.5].map(x => win(x, 14.6, 1.7, 3.3)));
    wallRun(s * 10.15, -14.1, s * Math.PI / 2, 8.2, NE, [win(0, 13, 1.8, 3.6)]);
  }
  wallRun(0, -18.2, Math.PI, 20.3, NE, [-5, 0, 5].map(x => win(x, 12.5, 2, x ? 3.8 : 4.6)));
  roof(-10.15, 10.15, 0, 30.6, NE, NR, 'z', false, false);
  roof(-10.15, 10.15, -18.2, 0, NE, NR, 'z', true, false);
  k.at(0, 0, -18.2, Math.PI, () => { rake(20.6, NE, NR + 0.3); k.at(0, NR + 0.3, 0, () => cross(0, 1.6)); });
  // ---- transepts
  for (const s of [1, -1]) {
    wallRun(s * 20.2, 0, s * Math.PI / 2, 20, NE, [-5.2, 0, 5.2].map(x => win(x, 9.2, 2.6, x ? 5.6 : 6.8)), { corn: false });
    for (const f of [1, -1]) wallRun(s * 15.15, f * 10, f > 0 ? 0 : Math.PI, 10.1, NE, [-1.7, 1.7].map(x => win(x, 14.4, 1.4, 3)));
    roof(Math.min(0, s * 20.2), Math.max(0, s * 20.2), -10, 10, NE, NR, 'x', s < 0, s > 0);
    k.at(s * 20.2, 0, 0, s * Math.PI / 2, () => { rake(20.4, NE, NR + 0.2); trim(); k.box(20.4, 0.5, 0.4, 0, NE - 0.5, 0.1); for (const x of [-9.4, 9.4]) { stone(); k.box(1.4, NE + 4.6, 0.6, x, -4, 0.25); } k.at(0, NR + 0.2, 0, () => cross(0, 1.5)); brick(); });
  }
  // ---- side chapels / aisles beside the nave
  for (const s of [1, -1]) {
    const xm = s * 15.2;
    wallRun(xm, 25, 0, 10.2, 10.8, [-3.1, 0, 3.1].map(x => win(x, 6.7, 2.1, 3.2)));
    wallRun(s * 20.3, 17.5, s * Math.PI / 2, 15, 10.8, [-4.5, 0, 4.5].map(x => win(x, 4.2, 1.7, 3.6)));
    k.mat('slate', SLATE); const a = s * 20.65, b = s * 10.15; const q = [[a, 10.8, 25.3], [a, 10.8, 10], [b, 13.6, 10], [b, 13.6, 25.3]]; k.quad(...(s > 0 ? q : [q[3], q[2], q[1], q[0]])); brick(); k.tri(...(s > 0 ? [[b, 10.8, 25], [a, 10.8, 25], [b, 13.6, 25]] : [[a, 10.8, 25], [b, 10.8, 25], [b, 13.6, 25]]));
    // low polygonal chapel at the front corner, with its little copper cone
    const oct = s < 0 ? [[-20.5, 25], [-20.5, 29.4], [-18.8, 30.8], [-15.3, 30.8], [-13.8, 29.3], [-10.5, 29.3], [-10.5, 25]] : [[10.5, 25], [10.5, 29.3], [13.8, 29.3], [15.3, 30.9], [19.2, 30.9], [20.5, 29.4], [20.5, 25]];
    stone(); k.prism(oct, -4, 5.6); if (L < 2) { trim(); k.sweep([[0, 5.0], [0.35, 5.15], [0.35, 5.6], [0, 5.75]], oct); k.sweep([[0, -0.2], [0.25, -0.2], [0.25, 1.0], [0, 1.25]], oct); }
    k.at(s * 17.1, 0, 30.9, () => { if (L < 2) { const ops = [win(-0.55, 2.0, 0.75, 1.9), win(0.55, 2.0, 0.75, 1.9)]; for (const o of ops) { k.mat('glass', GLASS); k.box(o.w, o.h - 0.35, 0.08, o.x, o.y, 0.05); k.at(o.x, o.y + o.h - 0.38, 0.05, () => k.lathe([[0, 0], [o.w / 2, 0]], { seg: 10 })); } trim(); k.trims(ops, { mat: 'sandstone', tint: TRIM, w: 0.16, d: 0.14 }); } });
    k.mat('copper', VERD).at(s * 17.1, 5.6, 27.8, () => k.lathe([[2.6, 0], [2.4, 0.3], [0.25, 2.4], [0, 3.0]], { seg: 8 }));
    // back corner sacristies
    brick(); k.prism([[s * 10.15, -10], [s * 20.3, -10], [s * 20.3, -17.5], [s * 10.15, -21]], -4, 11.4, { top: false }); k.mat('slate', SLATE); k.prism([[s * 10.15, -10], [s * 20.6, -10], [s * 20.6, -17.8], [s * 10.15, -21.3]], 11.4, (x) => 11.4 + (20.6 - Math.abs(x)) * 0.2, { walls: true });
    trim(); k.sweep([[0, 10.6], [0.4, 10.8], [0.4, 11.4], [0, 11.45]], [[s * 10.15, -10], [s * 20.3, -10], [s * 20.3, -17.5], [s * 10.15, -21]]);
  }
  // ---- east wing (chapel and rectory)
  brick();
  const block = (x0, x1, z0, z1, h, rows, bays) => { const w = x1 - x0, d = z1 - z0; const mk = (l, n) => rows.flatMap(y => Array.from({ length: n }, (_, i) => win((i - (n - 1) / 2) * (l / n), y, 1.15, 2.3))); wallRun((x0 + x1) / 2, z1, 0, w, h, mk(w, bays)); wallRun((x0 + x1) / 2, z0, Math.PI, w, h, mk(w, bays)); wallRun(x1, (z0 + z1) / 2, Math.PI / 2, d, h, mk(d, Math.max(2, Math.round(d / 4)))); wallRun(x0, (z0 + z1) / 2, -Math.PI / 2, d, h, [], { corn: false }); k.mat('slate', SLATE).prism(Kit.rect(w, d, (x0 + x1) / 2, (z0 + z1) / 2), h - 0.05, h + 0.05, { walls: false }); brick(); };
  block(26, 38.4, 10, 30.6, 12, [1.8, 5.4, 8.6], 3);
  k.mat('slate', SLATE); k.at(32.2, 12, 20.3, () => k.hip(12.4, 20.6, 2.6, { over: 0.4 }));
  brick(); block(28, 37, -9, 10, 19.8, [3, 9, 14.6], 2); roof(28, 37, -9, 10, 19.8, 26, 'z');
  block(28, 37, -15, -9, 19.5, [3, 9, 14.6], 2);
  k.mat('brick', BRICK).box(8, 9.4, 30, 24.1, -4, 8.5); k.mat('slate', SLATE).box(8.2, 0.2, 30.2, 24.1, 5.4, 8.5);
  // rectory door wall filling to the nave chapel
  brick(); k.box(5.8, 16, 14, 23.1, -4, 17.4, 'd'); k.mat('copper', VERD).box(6.2, 0.4, 14.4, 23.1, 12, 17.4);
  // ---- the front
  const FZ = 31;
  brick(); k.at(0, -4, FZ, () => k.wall(20.8, NE + 4.4, [win(-5.4, 19.6, 1.15, 2.6), win(-0.85, 19.9, 1.15, 2.6), win(0.85, 19.9, 1.15, 2.6), win(5.4, 19.6, 1.15, 2.6)].map(o => ({ ...o, y: o.y + 0 })), { t: 0.6, ends: true }));
  k.at(0, 0, FZ, () => {
    hood([win(-5.4, 15.6, 1.15, 2.6), win(-0.85, 15.9, 1.15, 2.6), win(0.85, 15.9, 1.15, 2.6), win(5.4, 15.6, 1.15, 2.6)]);
    // gable
    brick(); const gE = 20.0, gR = 28.4; k.tri([-10.4, gE, 0], [10.4, gE, 0], [0, gR, 0]); k.tri([10.4, gE, -0.6], [-10.4, gE, -0.6], [0, gR, -0.6]); k.quad([10.4, gE, 0], [10.4, gE, -0.6], [0, gR, -0.6], [0, gR, 0]); k.quad([-10.4, gE, -0.6], [-10.4, gE, 0], [0, gR, 0], [0, gR, -0.6]);
    rake(21.2, gE, gR + 0.25); trim(); k.box(1.0, 0.7, 0.9, 0, gR, 0); k.at(0, gR + 0.7, 0, () => cross(0, 2.0));
    for (const s of [1, -1]) { stone(); k.box(1.5, gE + 4.3, 0.75, s * 9.75, -4, 0.3); trim(); k.box(1.8, 0.5, 1.0, s * 9.75, gE, 0.3); if (L === 0) for (let y = 9; y < gE - 1; y += 1.3) { stone(); k.box(1.62, 0.55, 0.84, s * 9.75, y, 0.3); } }
    // frontispiece: three doors between engaged columns
    stone();
    const doors = [-5.6, 0, 5.6].map(x => ({ x, y: 0, w: x ? 2.9 : 3.2, h: x ? 5.7 : 6.1, fill: 'door', tint: '#2b231b', frame: { mat: 'bronze', tint: '#4b3d2a', w: 0.14 }, mull: [2, 4], reveal: 0.55 }));
    k.at(0, 0, 0.75, () => k.wall(18, 7.6, doors, { t: 0.75, ends: true, top: true }));
    k.at(0, 0, 0.75, () => k.trims(doors, { mat: 'sandstone', tint: TRIM, w: 0.3, d: 0.2, sill: false, head: true }));
    for (const x of [-8.45, -7.7, -3.3, -2.3, 2.3, 3.3, 7.7, 8.45]) { stone(); if (L === 2) { k.box(0.6, 7.2, 0.6, x, 0, 1.15, 'ud'); continue; } k.box(0.85, 1.0, 0.85, x, 0, 1.15); k.mat('granite', '#7d4a40').at(x, 1.0, 1.15, () => k.column({ h: 6.2, r: 0.31, order: 'corinthian', flutes: false, plinth: false })); }
    stone(); k.box(18.4, 0.55, 1.7, 0, 7.2, 0.8); k.box(18.1, 0.95, 1.35, 0, 7.75, 0.65); trim(); k.box(18.9, 0.45, 2.0, 0, 8.7, 0.85);
    if (L === 0) { for (let x = -9.2; x <= 9.2; x += 0.42) k.box(0.2, 0.2, 0.25, x, 8.5, 1.65); for (const x of [-7.6, 7.6]) for (let i = -4; i <= 4; i++) k.mat('sandstone', '#80493d').ellipsoid(0.2, 0.17, 0.12, { x: x + i * 0.3, y: 8.1 + (i * i) * 0.015, z: 1.36, seg: 6 }); }
    if (L < 2) k.at(0, 8.22, 1.36, () => k.text('CATHEDRAL OF SAINT MATTHEW', { size: 0.34, color: '#d8b968' }));
    // tympanum mosaic of the apostle
    const ay = 10.2, R = 3.2;
    const semi = (r, z, n = L === 2 ? 6 : 20) => { for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n; k.tri([0, ay, z], [Math.cos(a) * r, ay + Math.sin(a) * r, z], [Math.cos(b) * r, ay + Math.sin(b) * r, z]); } };
    const ring = (r0, r1, z0, z1, n = L === 2 ? 6 : 20) => { for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, p = (q, r, z) => [Math.cos(q) * r, ay + Math.sin(q) * r, z]; k.quad(p(a, r0, z1), p(a, r1, z1), p(b, r1, z1), p(b, r0, z1)); k.quad(p(a, r1, z0), p(b, r1, z0), p(b, r1, z1), p(a, r1, z1)); k.quad(p(a, r0, z1), p(b, r0, z1), p(b, r0, z0), p(a, r0, z0)); } };
    stone(); k.box(2 * R + 1.6, 1.1, 0.7, 0, 9.15, 0.3);
    k.mat('paint', '#a3332a').glow(0.6); semi(R, 0.08); trim(); ring(R, R + 0.45, 0, 0.55); stone(); ring(R + 0.45, R + 1.0, 0, 0.35); trim(); ring(R + 1.0, R + 1.18, 0, 0.45);
    if (L < 2) { k.mat('paint', '#d6a93e'); k.at(0, ay + 2.05, 0.11, () => { k.rotX(Math.PI / 2); k.cylinder(0.55, 0.04, { seg: 18 }); }); k.mat('paint', '#7a6a34'); k.quad([-1.25, ay + 0.05, 0.13], [1.15, ay + 0.05, 0.13], [0.55, ay + 1.6, 0.13], [-0.55, ay + 1.6, 0.13]); k.mat('paint', '#c9a488').ellipsoid(0.27, 0.34, 0.08, { y: ay + 1.95, z: 0.19, seg: 10 }); k.limb([-0.45, ay + 1.35, 0.16], [-1.05, ay + 1.95, 0.16], 0.12, 0.08); k.mat('paint', '#e8e0cc').box(0.9, 0.75, 0.06, 0.95, ay + 0.45, 0.2); }
    k.glow(0.35);
    // lanterns between the doors
    for (const x of L === 2 ? [] : [-8.1, -2.8, 2.8, 8.1]) { k.mat('iron').box(0.1, 0.1, 0.6, x, 4.5, 1.75); k.mat('emissive').box(0.3, 0.6, 0.3, x, 3.8, 2.0); k.mat('iron').box(0.42, 0.12, 0.42, x, 4.4, 2.0); k.box(0.36, 0.1, 0.36, x, 3.7, 2.0); }
    k.light(-4, 3, 4, { r: 9 }); k.light(4, 3, 4, { r: 9 });
  });
  // steps down to Rhode Island Avenue
  k.mat('granite', '#b7b4ae'); k.box(19, 4, 1.8, 0, -4, FZ + 0.9); k.at(0, -2.72, FZ + 1.8, () => { k.steps(19, 17, 0.16, 0.33); k.box(19, 1.4, 5.61, 0, -1.4, 2.8); });
  if (L === 0) { k.mat('iron').solid(false); for (const x of [-9.3, -3.1, 3.1, 9.3]) { k.tube([[x, 1.0, FZ + 1.6], [x, -1.6, FZ + 7.2]], 0.045, 6); for (let i = 0; i <= 3; i++) { const t = i / 3; k.box(0.07, 1.0, 0.07, x, 0 - 2.65 * t, FZ + 1.6 + 5.6 * t); } } k.solid(true); }
  for (const s of [1, -1]) { k.mat('brick', BRICK).box(9, 4.6, 0.6, s * 14.5, -4, FZ + 5.3); stone(); k.box(9.3, 0.25, 0.85, s * 14.5, 0.6, FZ + 5.3); k.mat('mulch').box(9, 0.1, 4.4, s * 14.5, 0.3, FZ + 2.8); k.mat('brick', BRICK).box(0.6, 4.6, 4.4, s * 19, -4, FZ + 2.8); k.mat('hedge'); if (L < 2) for (const x of [11.5, 14.5, 17.6]) k.ellipsoid(1.1, 1.3, 1.1, { x: s * x, y: 1.3, z: FZ + 3.2, seg: 10 }); }

  // ---- crossing: square base, octagonal drum, ribbed copper dome, lantern
  const oct = (R) => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [R * Math.sin(a), R * Math.cos(a)]; });
  brick(); k.prism(oct(12.3), 17, 27.4, { top: false });
  trim(); k.sweep([[0, 26.4], [0.35, 26.6], [0.35, 27], [0.75, 27.2], [0.75, 27.7], [0, 27.8]], oct(12.3));
  k.mat('slate', SLATE).prism(oct(12.3), 27.7, 27.75, { walls: false });
  const RD = 9.9, ap = RD * Math.cos(Math.PI / 8), fw = 2 * RD * Math.sin(Math.PI / 8);
  for (let i = 0; i < 8; i++) k.at(0, 0, 0, i * Math.PI / 4, () => k.at(0, 0, ap, () => {
    const ops = [-1.75, 0, 1.75].map(x => ({ x, y: 2.1, w: 1.2, h: 4.3, arch: true, tint: GLASS, reveal: 0.45, mull: [1, 3], frame: { tint: '#3a3634' } }));
    brick(); k.at(0, 27.7, 0, () => { k.wall(fw, 9, ops); if (L < 2) { k.trims(ops, { mat: 'sandstone', tint: STONE, w: 0.2, d: 0.14 }); for (const x of [-2.6, -0.875, 0.875, 2.6]) k.mat('sandstone', '#8a5146').at(x, 2.1, 0.22, () => k.column({ h: 3.75, r: 0.15, order: 'corinthian', flutes: false })); } stone(); k.box(fw, 0.5, 0.5, 0, 1.4, 0.15); k.box(fw, 0.4, 0.3, 0, 7.2, 0.1); if (L === 0) for (let x = -fw / 2 + 0.4; x < fw / 2; x += 0.55) k.box(0.22, 0.4, 0.3, x, 8.2, 0.15); });
  }));
  for (const [x, z] of L === 2 ? [] : oct(RD + 0.15)) { stone(); k.at(x, 27.7, z, () => { k.cylinder(0.62, 9, { seg: 8 }); k.mat('sandstone', TRIM).cylinder(0.8, 0.5, { seg: 8, y: 8.5 }); k.cylinder(0.55, 1.0, { seg: 8, y: 9.9, r2: 0.3 }); k.mat('copper', VERD).ellipsoid(0.3, 0.5, 0.3, { y: 11.2, seg: 8 }); }); }
  trim(); k.sweep([[0, 36.4], [0.3, 36.6], [0.3, 36.9], [0.85, 37.2], [0.85, 37.7], [0, 37.8]], oct(RD));
  brick(); k.prism(oct(9.6), 37.7, 38.6); k.mat('copper', VERD).sweep([[0, 38.3], [0.3, 38.4], [0.3, 38.7], [-0.4, 39]], oct(9.6));
  k.mat('copper', DOME); k.at(0, 38.6, 0, () => { k.cylinder(9.05, 0.8, { seg: 48, cap: false }); k.at(0, 0.8, 0, () => k.dome(8.9, 10.4, { ribs: 24, ribW: 0.32, ribD: 0.14, pow: 0.95, seg: 48 })); });
  // lantern
  k.mat('copper', VERD).at(0, 49.3, 0, () => { k.cylinder(2.5, 0.8, { seg: 16 }); k.at(0, 0.8, 0, () => { k.mat('paint', '#20262a').cylinder(1.35, 3.4, { seg: 16, cap: false }); k.mat('copper', VERD); if (L < 2) k.ring(8, 1.7, () => k.cylinder(0.22, 3.3, { seg: 8 })); k.cylinder(2.2, 0.55, { seg: 16, y: 3.3 }); k.at(0, 3.85, 0, () => k.dome(1.75, 2.0, { seg: 20, ribs: 8, ribW: 0.18, ribD: 0.06 })); k.cylinder(0.25, 1.1, { seg: 8, y: 5.7 }); k.mat('gold').ellipsoid(0.38, 0.38, 0.38, { y: 7.0, seg: 10 }); k.at(0, 7.3, 0, () => cross(0, 1.8)); }); });
  k.light(0, 0, 36, { r: 16 });
}
