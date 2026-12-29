import { Kit } from '../src/kit/kit.mjs';
// Anderson House (Little & Browne, 1902-05), headquarters of the Society of the Cincinnati. +z = Massachusetts Avenue.
// The survey footprint follows the roof edge, so the walls stand 0.95 m inside it. x is measured from the axis of the court.
export const meta = { name: 'Anderson House', lon: -77.04769444, lat: 38.91072222, front: 24, glow: 0.2, lod: [180, 700], replaces: ['b5445'],
  clear: [[-20.8, 21.6], [23, 21.6], [23, -17], [-20.8, -17]],
  info: 'A 1905 Beaux-Arts mansion built for the diplomat Larz Anderson, now the home of the American Revolution Institute of the Society of the Cincinnati.' };
const STONE = '#cbc2b2', TRIM = '#c3b9a8', DARK = '#9d9587', GL = '#26313a', SASH = '#b9b6a6', IRON = '#1d2022', SLATE = '#959f8f', COPPER = '#8cb0a0', WOOD = '#1f2422';
const OV = 0.95, TOP = 16.2;
const EAVES = [[-21.7, 17], [-11.15, 17], [-11.15, 5.2], [11.15, 5.2], [11.15, 17], [21.7, 17], [21.7, -16.7], [11, -16.7], [11, -11.75], [-6.5, -11.75], [-6.5, -16.9], [-17.2, -16.9], [-17.2, -14.7], [-21.7, -14.7]];
/** move a closed outline inwards by d, mitred */
const inset = (p, d) => p.map((b, i) => { const a = p[(i - 1 + p.length) % p.length], c = p[(i + 1) % p.length], n = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z); return [-z / l, x / l]; }, m = n(a, b), o = n(b, c), s = 1 + m[0] * o[0] + m[1] * o[1]; return [b[0] - d * (m[0] + o[0]) / s, b[1] - d * (m[1] + o[1]) / s]; });
const W = inset(EAVES, OV);

export function build(k) { k.at(1.1, 0, 0, () => house(k)); }

// everything is drawn about the axis of the court
function house(k) {
  const L = k.lod, stone = () => k.mat('marble', STONE), trim = () => k.mat('marble', TRIM), dark = () => k.mat('marble', DARK); // the marble finish has the faint joints of the smooth Indiana limestone; the kit's limestone is much blockier
  const face = (a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1]; k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(Math.hypot(dx, dz))); };
  const blank = (q, o) => { stone(); q.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); };
  // ---- window types: ground, main floor, attic
  const win = (x, y, w, h, more) => ({ x, y, w, h, reveal: 0.32, tint: GL, frame: { tint: SASH, w: 0.07 }, mull: [2, 2], ...more });
  const G = (x, m) => win(x, 1.0, 1.3, 2.4, { kind: 'g', ...m }), M = (x, m) => win(x, 6.3, 1.2, 3.15, { kind: 'm', mull: [3, 4], ...m }), U = (x, m) => win(x, 12.2, 1.2, 1.55, { kind: 'u', ...m }), bay = (x, m) => [G(x), M(x, m), U(x)];
  const door = { fill: 'door', tint: WOOD, frame: { mat: 'paint', tint: '#2a302d', w: 0.09 } };
  const keystone = (x, y, d = 0.24) => { k.quad([x - 0.17, y, d], [x + 0.17, y, d], [x + 0.27, y + 0.62, d + 0.06], [x - 0.27, y + 0.62, d + 0.06]); k.quad([x + 0.17, y, d], [x + 0.17, y, 0], [x + 0.27, y + 0.62, 0], [x + 0.27, y + 0.62, d + 0.06]); k.quad([x - 0.17, y, 0], [x - 0.17, y, d], [x - 0.27, y + 0.62, d + 0.06], [x - 0.27, y + 0.62, 0]); k.quad([x - 0.27, y + 0.62, d + 0.06], [x + 0.27, y + 0.62, d + 0.06], [x + 0.27, y + 0.62, 0], [x - 0.27, y + 0.62, 0]); };
  const dress = o => { if (L > 1 || !o.kind) return; const y1 = o.y + o.h; k.keep(() => { k.solid(false); trim();
    if (o.kind === 'u') { k.trims([o], { w: 0.24, d: 0.09, sill: false }); for (const s of [-1, 1]) { k.box(0.16, 0.32, 0.09, o.x + s * (o.w / 2 + 0.32), y1 - 0.08, 0.045, 'b'); k.box(0.42, 0.16, 0.1, o.x + s * (o.w / 2 + 0.03), o.y - 0.38, 0.05, 'b'); } k.box(o.w + 0.48, 0.22, 0.1, o.x, o.y - 0.22, 0.05, 'b'); keystone(o.x, y1 + 0.02); }
    if (o.kind === 'm') { k.trims([o], { w: 0.2, d: 0.1, sill: false }); for (const s of [-1, 1]) { k.box(0.17, o.h + 0.2, 0.07, o.x + s * (o.w / 2 + 0.32), o.y, 0.035, 'b'); k.box(0.17, 0.62, 0.26, o.x + s * (o.w / 2 + 0.32), y1 - 0.12, 0.13, 'b'); } k.box(o.w + 0.9, 0.34, 0.12, o.x, y1 + 0.2, 0.06, 'b'); dark(); k.box(o.w + 1.15, 0.12, 0.36, o.x, y1 + 0.54, 0.18, 'b'); k.box(o.w + 1.35, 0.13, 0.46, o.x, y1 + 0.66, 0.23, 'b'); }
    if (o.kind === 'g') { keystone(o.x, y1 + 0.02, 0.26); if (!o.arch) k.box(o.w + 0.3, 0.16, 0.16, o.x, o.y - 0.16, 0.08, 'b'); if (!o.nogrille && L === 0) { k.mat('iron', IRON); for (let i = 0; i < 8; i++) k.box(0.028, o.h, 0.028, o.x + (i - 3.5) * o.w / 8, o.y, 0.04); for (const t of [0.04, 0.35, 0.66, 0.96]) k.box(o.w, 0.035, 0.035, o.x, o.y + o.h * t - 0.02, 0.04); } }
  }); };
  /** banded masonry of the ground floor: wide courses stand proud, cut round the openings */
  const bands = (l, ops, y0 = 0.95, y1 = 4.55, n = 6, d = 0.08) => { if (L) return; k.keep(() => { k.solid(false); stone(); const s = (y1 - y0) / n; for (let i = 0; i < n; i++) { const a = y0 + i * s + 0.05, b = y0 + (i + 1) * s - 0.09; let x = -l / 2 - d; for (const o of [...ops].filter(o => o.y < b && o.y + o.h > a).sort((p, q) => p.x - q.x).concat({ x: l / 2 + d, w: 0 })) { const e = o.x - o.w / 2 - (o.w ? 0.02 : 0); if (e - x > 0.05) k.box(e - x, b - a, d, (x + e) / 2, a, d / 2, 'b'); x = o.x + o.w / 2 + 0.02; } } }); };
  const wall = (l, ops, { h = TOP, band = true } = {}) => { stone(); k.at(0, -1.5, 0, () => k.wall(l, h + 1.5, ops.map(o => ({ ...o, y: o.y + 1.5 })))); ops.forEach(dress); if (band) bands(l, ops); };

  // ---- walls, clockwise from the east wing's street front
  const F = (i, ops, o) => face(W[i], W[(i + 1) % W.length], l => wall(l, typeof ops === 'function' ? ops(l) : ops, o));
  F(0, [bay(-1.97), bay(1.97)].flat());                                                 // east wing, street
  F(1, [bay(-1.75), bay(3.25)].flat());                                                 // east wing, court
  F(3, [bay(1.75), bay(-3.25)].flat());                                                 // west wing, court
  F(4, [bay(-1.97, { fill: blank }), bay(1.97, { fill: blank })].flat());               // west wing, street: the tall windows are blind
  F(5, [3.2, 7.2, 11.2].flatMap(x => [win(x, 1.2, 1, 1.9), win(x, 6.6, 1, 2.2), win(x, 12.2, 1, 1.5)])); // against the neighbour
  F(13, [...bay(12.2), ...[8.2, 4.4, 0.6, -3.2, -7, -10.8].flatMap(x => [win(x, 1.2, 1, 1.9), win(x, 6.6, 1, 2.2), win(x, 12.2, 1, 1.5)])]);
  F(11, []); F(12, bay(0));
  // recessed centre: plain bays either side of a slightly projecting pavilion
  const wz = W[2][1], PW = 4.7;
  for (const s of [-1, 1]) { const a = s < 0 ? W[2][0] : PW, b = s < 0 ? -PW : W[3][0]; face([a, wz], [b, wz], l => { const m = (a + b) / 2; wall(l, [6.4, 10].flatMap(x => bay(s * x - m))); }); }
  k.at(0, 0, wz + 0.25, () => {
    const ops = [{ ...G(0), y: 0.12, w: 1.5, h: 3.35, arch: true, nogrille: true, ...door, reveal: 0.6 }, G(-2.15, { w: 0.95, y: 1.1, h: 2.2, nogrille: true }), G(2.15, { w: 0.95, y: 1.1, h: 2.2, nogrille: true }),
      ...[-2.15, 0, 2.15].map(x => win(x, 6.3, 1.25, 3.0, { mull: [3, 4] })), ...[-2.15, 0, 2.15].map(x => win(x, 11.0, 1.15, 3.35, { arch: true, mull: [2, 3] }))];
    wall(PW * 2, ops, {}); stone(); for (const s of [-1, 1]) k.quad(...(s > 0 ? [[PW, -1.5, 0], [PW, -1.5, -0.3], [PW, TOP, -0.3], [PW, TOP, 0]] : [[-PW, -1.5, -0.3], [-PW, -1.5, 0], [-PW, TOP, 0], [-PW, TOP, -0.3]]));
    if (L < 2) { trim(); k.solid(false); k.trims(ops.slice(6), { w: 0.2, d: 0.08, sill: false });
      if (!L) { for (const x of [-2.15, 0, 2.15]) { keystone(x, 14.4, 0.2); keystone(x, 9.32, 0.3); for (const s of [-1, 1]) k.at(x + s * 0.45, 9.32, 0, () => { k.box(0.3, 0.5, 0.18, 0, 0, 0.09, 'b'); }); }
        for (const x of [-3.2, -1.075, 1.075, 3.2]) for (let i = 0; i < 7; i++) k.box(i % 2 ? 0.52 : 0.8, 0.36, 0.13, x, 6.32 + i * 0.425, 0.065, 'b'); // blocked piers between the windows
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(i % 2 ? 0.45 : 0.62, 0.42, 0.24, s * 1.12, 0.15 + i * 0.47, 0.12, 'b'); k.box(1.0, 0.2, 0.34, -1.15, 2.95, 0.17, 'b'); k.box(1.0, 0.2, 0.34, 1.15, 2.95, 0.17, 'b'); }
      for (const s of [-1, 1]) lamp(s * 3.25, 2.3, 0.35); k.solid(true); }
  });

  // ---- garden front: two end pavilions with Palladian windows, five bays between them behind a terrace
  const pav = [win(0, 0.1, 1.9, 3.2, { ...door, mull: [4, 3] }), win(-1.75, 0.1, 0.75, 3.2, { mull: [2, 4] }), win(1.75, 0.1, 0.75, 3.2, { mull: [2, 4] }), win(0, 5.9, 2.1, 4.75, { arch: true, mull: [4, 4] }), win(-1.72, 5.9, 0.8, 2.95, { mull: [2, 4] }), win(1.72, 5.9, 0.8, 2.95, { mull: [2, 4] }), win(0, 12.3, 1.6, 1.5, { mull: [3, 2] }), win(-1.9, 12.3, 0.62, 1.5, { mull: [1, 2] }), win(1.9, 12.3, 0.62, 1.5, { mull: [1, 2] })];
  for (const i of [6, 10]) face(W[i], W[i + 1], l => { wall(l, pav); if (L > 1) return; k.solid(false);
    trim(); arc(0, 8.98, 2.3, 0.3, 0.3); arc(0, 9.6, 1.05, 0.14, 0.08); for (const s of [-1, 1]) { k.box(0.3, 3.1, 0.3, s * 2.45, 5.9, 0.15, 'b'); k.box(1.25, 0.2, 0.2, s * 1.72, 8.86, 0.1, 'b'); k.at(s * 1.17, 5.9, 0.12, () => k.column({ h: 2.95, r: 0.12, order: 'tuscan', flutes: false })); }
    k.trims(pav.slice(6), { w: 0.16, d: 0.08 });
    for (const s of [-1, 1]) pilaster(s * (l / 2 - 0.62)); // giant order
    trim(); for (const s of [-1, 1]) { k.box(0.35, 0.8, 0.7, s * 1.3, 4.1, 0.35, 'b'); k.box(0.35, 0.8, 0.7, s * 2.35, 4.1, 0.35, 'b'); } k.solid(true).box(5.4, 0.3, 1.0, 0, 4.95, 0.5, 'b'); k.at(0, 5.25, 0.82, () => k.balustrade([[-2.55, 0], [2.55, 0]], { h: 0.85, pier: 2.6 })); });
  const french = (x, seg) => win(x, 5.05, 1.15, 4.3, { mull: [2, 5], ped: seg ? 'seg' : 'tri' }), hood = ops => { if (L < 2) { ops.forEach(o => { if (o.ped) { trim(); k.trims([o], { w: 0.17, d: 0.12, sill: false, ped: o.ped }); } }); } };
  const ret = [french(0), U(0)]; F(7, ret, { band: false }); F(9, ret, { band: false }); face(W[7], W[8], () => hood(ret)); face(W[9], W[10], () => hood(ret));
  const mid = [-6.6, -2.7, 0, 2.7, 6.6].flatMap(x => [french(x, Math.abs(x) < 3), win(x, 12.3, 1.2, 1.5, {})]);
  face(W[8], W[9], l => { wall(l, mid, { band: false }); hood(mid); if (L < 2) { k.trims(mid.filter(o => !o.ped), { mat: 'marble', tint: TRIM, w: 0.16, d: 0.08 }); for (const x of [-4.05, -1.35, 1.35, 4.05]) k.at(x, 5.0, 0.22, () => { trim(); k.box(1.15, 0.9, 0.9); k.at(0, 0.9, 0, () => k.column({ h: 9.1, r: 0.42, order: 'ionic', flutes: false })); }); trim(); k.box(9.8, 0.35, 0.8, 0, 15.0, 0.4, 'b'); } });
  const TZ = -15.3, tx = (W[8][0] + W[9][0]) / 2, TW = W[8][0] - W[9][0];
  k.at(tx, 0, TZ, Math.PI, () => {
    const side = x => [win(x, 0.15, 1.7, 3.35, { arch: 'seg', mull: [4, 4] }), win(x - 1.45, 0.15, 0.75, 3.35, { mull: [2, 4] }), win(x + 1.45, 0.15, 0.75, 3.35, { mull: [2, 4] })], ops = [...side(-6.6), ...side(6.6), ...[-2.7, 0, 2.7].map(x => win(x, 0.15, 1.6, 3.6, { arch: true, mull: [4, 4], kind: 'g', nogrille: true }))];
    wall(TW, ops, { h: 4.9 }); if (L < 2) { trim(); for (const x of [-6.6, 6.6]) for (const s of [-1, 1]) k.at(x + s * 0.96, 0.12, 0.1, () => k.column({ h: 3.4, r: 0.17, order: 'tuscan', flutes: false })); }
    trim(); k.sweep([[0, 4.5], [0.2, 4.6], [0.42, 4.75], [0.42, 5.05], [-0.3, 5.05]], [[-TW / 2, 0], [TW / 2, 0]], { closed: false, caps: false });
    k.mat('sidewalk', '#b5ada0').quad([-TW / 2, 5.0, 0], [TW / 2, 5.0, 0], [TW / 2, 5.0, -4.6], [-TW / 2, 5.0, -4.6]);
    trim(); k.at(0, 5.05, 0.12, () => k.balustrade([[-TW / 2, 0], [TW / 2, 0]], { h: 0.95, pier: 2.4 })); k.at(0, -1.3, 0, () => k.box(TW, 1.42, 1.3, 0, 0, 0.65)); k.box(TW, 1.42, 2.0, 0, -1.42, 1.0); });

  // ---- mouldings. The plinth and courses break at the doors.
  const split = i => { const [a, b] = [W[i], W[i + 1]], m = (a[0] + b[0]) / 2; return [[m + 2.3, a[1]], [m - 2.3, a[1]]]; }, [r1, r2] = split(6), [l1, l2] = split(10);
  trim(); for (const p of [[[PW, wz], ...W.slice(3, 7), r1], [r2, W[7], W[8]], [W[9], W[10], l1], [l2, ...W.slice(11), ...W.slice(0, 3), [-PW, wz]]]) k.sweep([[0, -1.5], [0.2, -1.5], [0.2, 0.75], [0.1, 0.9], [0, 0.95]], p, { closed: false, caps: false });
  const course = [[0, 4.65], [0.14, 4.72], [0.3, 4.95], [0.3, 5.08], [0.1, 5.2], [0, 5.24]];
  if (L < 2) { k.sweep(course, W); k.sweep([[0, 6.02], [0.14, 6.08], [0.14, 6.24], [0, 6.28]], [...W.slice(10), ...W.slice(0, 7)], { closed: false }); k.at(0, 0, wz + 0.25, () => { k.sweep(course, [[-PW, 0], [PW, 0]], { closed: false }); k.sweep([[0, 6.02], [0.14, 6.08], [0.14, 6.24], [0, 6.28]], [[-PW, 0], [PW, 0]], { closed: false }); }); }
  const cornice = [[0, 14.95], [0.1, 15.0], [0.1, 15.2], [0.22, 15.32], [0.24, 15.62], [0.78, 15.64], [0.8, 15.86], [OV, TOP], [-0.3, TOP]];
  const modillions = path => { if (L) return; k.solid(false); for (let i = 0; i < path.length - 1; i++) face(path[i], path[i + 1], l => { const n = Math.floor(l / 0.62); for (let j = 0; j < n; j++) k.box(0.24, 0.24, 0.5, (j - (n - 1) / 2) * 0.62, 15.38, 0.47, 'bu'); const m = Math.floor(l / 0.2); for (let j = 0; j < m; j++) k.box(0.11, 0.1, 0.1, (j - (m - 1) / 2) * 0.2, 15.21, 0.15, 'bu'); }); k.solid(true); };
  dark(); if (L < 2) k.sweep(cornice, W); else k.sweep([[0, 15.1], [OV, 15.7], [OV, TOP], [-0.3, TOP]], W); modillions([...W, W[0]]);
  const pc = [[-PW, wz], [-PW, wz + 0.25], [PW, wz + 0.25], [PW, wz]]; if (L < 2) { dark(); k.sweep(cornice.map(([a, y]) => [a, y + 0.01]), pc, { closed: false, caps: false }); }

  // ---- roof: blocking course, slate slopes, copper flat (survey: 16.5 rising to 19.0)
  stone(); k.sweep([[-0.75, TOP], [-0.75, 16.72], [-1.25, 16.72]], EAVES);
  k.mat('slate', SLATE).sweep([[-1.15, 16.45], [-3.75, 19.0]], EAVES); k.mat('copper', COPPER).prism(inset(EAVES, 3.75), 18.98, 19.0, { walls: false });
  if (L < 2) { dark(); k.sweep([[-3.62, 18.86], [-3.62, 19.06], [-3.9, 19.06]], EAVES); }
  for (const s of [-1, 1]) { const x = s * 16.42; stone(); k.box(8.9, 0.75, 0.5, x, TOP, 15.98); trim(); k.box(2.7, 0.95, 0.62, x, TOP, 15.98); for (const t of [-1, 1]) { k.box(0.8, 1.0, 0.8, x + t * 4.05, TOP, 15.95); if (L < 2) urn(x + t * 4.05, TOP + 1.0, 15.95); } }
  if (L < 2) for (const x of [-4.05, -1.35, 1.35, 4.05]) { trim(); k.box(0.55, 0.75, 0.55, tx - x, TOP, -10.6); urn(tx - x, TOP + 0.75, -10.6); }
  // chimneys, placed from the laser survey
  for (const [x, z, h, w, d] of [[-3.6, -0.2, 21.8, 0.85, 1.5], [3.6, -0.2, 21.8, 0.85, 1.5], [-12.9, -4.6, 21.3, 1.8, 1.4], [-17.1, -13.6, 22.6, 1.3, 0.9], [-16.7, 8.3, 21.1, 1.7, 1.2], [15.9, 7.5, 21, 1.5, 1.2], [3.5, -6, 21.1, 1.6, 1], [15.4, -7.5, 21, 2.4, 1.1], [11.9, -7, 20.9, 1.3, 1], [16.4, -2, 20.9, 1.2, 1], [-8.5, -8.5, 20.8, 1.3, 0.9]]) { stone(); k.box(w, h - 16.6, d, x, 16.6, z, 'd'); if (L < 2) { dark(); k.box(w + 0.16, 0.18, d + 0.16, x, h - 0.3, z); } }
  // pediment over the entrance
  dark(); k.at(0, TOP + 0.01, 1.9, () => { k.pediment(PW * 2 + OV * 2, 2.05, 3.55, { rake: 0.38, sculpt: q => { trim(); if (L) return; q.ellipsoid(0.42, 0.5, 0.14, { y: 0.62, seg: 12 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) q.ellipsoid(0.3 - i * 0.03, 0.24 - i * 0.035, 0.1, { x: s * (0.7 + i * 0.42), y: 0.5 - i * 0.075, seg: 8 }); } }); });
  if (L < 2) for (const s of [-1, 1]) { trim(); k.box(0.55, 0.9, 0.55, s * 4.55, TOP + 0.5, 3.3); urn(s * 4.55, TOP + 1.4, 3.3); }

  // ---- semicircular portico
  const ZC = 5.9, R = 4.35, na = [28, 14, 6][L], P = [[-R, wz + 0.25], ...Array.from({ length: na + 1 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / na; return [R * Math.sin(a), ZC + R * Math.cos(a)]; }), [R, wz + 0.25]], P1 = r => P.map(([x, z], i) => i && i < P.length - 1 ? [x * r / R, ZC + (z - ZC) * r / R] : [x * r / R, z]);
  k.mat('sidewalk', '#b1aa9d').prism(P1(5.35), -1, 0.12);
  const posts = [[-R, 5.45], [-2.37, 9.55], [2.37, 9.55], [R, 5.45]];
  for (const [x, z] of posts) k.at(x, 0.12, z, () => { trim(); k.box(1.2, 1.1, 1.2); k.box(1.3, 0.2, 1.3, 0, -0.05); if (L < 2) k.at(0, 1.1, 0, () => { k.column({ h: 8.1, r: 0.41, order: 'corinthian' }); if (!L) for (let i = 0; i < 4; i++) k.at(0, 7.72, 0, Math.PI / 4 + i * Math.PI / 2, () => k.at(0.045, 0, 0.5, Math.PI / 2, () => k.cylinder(0.15, 0.001) && k.ellipsoid(0.17, 0.17, 0.09, { seg: 10 }))); }); else k.box(0.7, 8.1, 0.7, 0, 1.1); });
  if (L < 2) for (const s of [-1, 1]) { trim(); k.box(0.72, 8.0, 0.2, s * R, 1.3, wz + 0.35); k.box(0.95, 1.2, 0.3, s * R, 0, wz + 0.4); k.box(0.95, 0.8, 0.32, s * R, 8.5, wz + 0.4); }
  trim(); k.sweep([[-0.4, 10.0], [-0.4, 9.3], [0.42, 9.3], [0.42, 9.52], [0.47, 9.54], [0.47, 9.76], [0.53, 9.8], [0.42, 9.86], [0.42, 10.14], [0.52, 10.18]], P, { closed: false, caps: false }); dark(); k.sweep([[0.52, 10.18], [0.55, 10.36], [0.86, 10.38], [0.88, 10.52], [1.0, 10.72], [-0.2, 10.72]], P, { closed: false, caps: false });
  k.mat('paint', '#c9c1b1').prism(P, 9.95, 9.96, { walls: false, top: false, bottom: true }); k.mat('copper', '#9aa79a').prism(P, 10.7, 10.73, { walls: false });
  if (!L) { k.solid(false); dark(); for (let i = 0; i < 27; i++) k.at(0, 0, ZC, -Math.PI / 2 + Math.PI * (i + 0.5) / 27, () => k.box(0.22, 0.17, 0.3, 0, 10.2, R + 0.69, 'bu')); k.solid(true); }
  // its balustrade
  const Q = P1(4.72); trim(); k.at(0, 10.72, 0, () => { k.sweep([[0.15, 0], [0.15, 0.2], [-0.15, 0.2], [-0.15, 0]], Q, { closed: false }); k.sweep([[0.1, 0.84], [0.18, 0.88], [0.18, 1.02], [-0.18, 1.02], [-0.18, 0.88], [-0.1, 0.84], [0.1, 0.84]], Q, { closed: false }); const N = L ? 0 : 41; k.solid(false); for (let i = 0; i <= N; i++) if (N) k.at(0, 0.2, ZC, -Math.PI / 2 + Math.PI * i / N, () => { if (i % 41 % 10 === 0 || i === 41) k.box(0.36, 0.64, 0.34, 0, 0, 4.72); else k.at(0, 0, 4.72, () => k.lathe([[0.07, 0], [0.11, 0.17], [0.045, 0.45], [0.08, 0.64]], { seg: 6 })); }); k.solid(true); if (L) k.sweep([[0.04, 0.2], [0.04, 0.84], [-0.04, 0.84], [-0.04, 0.2]], Q, { closed: false }); });
  if (L < 2) { k.at(0, 10.7, 9.9, () => k.flag(5, { w: 1.7 })); }
  // the big hanging lantern
  if (L < 2) { k.solid(false); k.mat('iron', IRON); k.box(0.05, 4.6, 0.05, 0, 5.3, 7); lantern(0, 3.75, 7, 0.36, 1.35); k.light(0, 3.6, 7, { r: 10 }); k.solid(true); }

  // ---- the two archways and the screen wall
  const SZ = 15.95, SD = 1.0;
  for (const s of [-1, 1]) k.at(s * 9.1, 0, 0, () => {
    const lo = s < 0 ? -0.42 : -0.6, o = [{ x: 0, y: 1.5 + lo, w: 2.9, h: 4.9 - lo, arch: true, fill: 'void', reveal: SD }];
    stone(); k.at(0, -1.5, SZ, () => k.wall(6, 7.0, o, { t: SD, back: true, ends: true }));
    if (L < 2) { trim(); k.at(0, 0, SZ, () => { const q = { ...o[0], y: lo }; k.wall; q._ys = 3.45; k.trims([q], { w: 0.34, d: 0.1, sill: false }); keystone(0, 4.8, 0.3); for (const t of [-1, 1]) { k.box(0.62, 0.26, 0.22, t * 1.64, 3.3, 0.11, 'b'); k.at(t * 2.3, 0, 0.38, () => { trim(); k.box(0.95, 1.65, 0.8, 0, -1.1); k.at(0, 0.55, 0, () => k.column({ h: 4.65, r: 0.33, order: 'tuscan', flutes: false })); k.box(0.95, 0.5, 0.85, 0, 5.2); }); } }); }
    // entablature, then the curved pediment
    dark(); const e = Kit.rect(5.5, SD + 0.2, 0, SZ - SD / 2), ent = L < 2 ? [[0, 5.5], [0.12, 5.6], [0.12, 5.75], [0.42, 5.85], [0.46, 6.1], [-0.3, 6.1]] : [[0, 5.5], [0.4, 5.9], [0.4, 6.1], [-0.3, 6.1]]; k.sweep(ent, e); for (const t of [-1, 1]) if (L < 2) k.box(1.0, 0.36, 0.5, t * 2.3, 5.75, SZ + 0.68);
    // the drive slopes from the court down to the street, 0.4 m lower on the east side and 0.6 m on the west
    k.mat('gravel', '#b9ab91').quad([-1.45, lo, 16.5], [1.45, lo, 16.5], [1.45, 0.06, 13.4], [-1.45, 0.06, 13.4]); k.quad([-1.45, lo - 0.4, 17.6], [1.45, lo - 0.4, 17.6], [1.45, lo, 16.5], [-1.45, lo, 16.5]);
    const n = [14, 7, 4][L], B = 3.05, H = 1.5, RR = (B * B + H * H) / (2 * H), th = Math.asin(B / RR), pt = (i, r) => { const a = -th + 2 * th * i / n; return [r * Math.sin(a), 6.1 + H - RR + r * Math.cos(a)]; }, zf = SZ + 0.52, zb = SZ - SD - 0.45;
    for (let i = 0; i < n; i++) { const a = pt(i, RR), b = pt(i + 1, RR), c = pt(i + 1, RR - 0.32), d = pt(i, RR - 0.32), up = y => Math.max(6.1, y); dark(); k.quad([d[0], up(d[1]), zf], [c[0], up(c[1]), zf], [...b, zf], [...a, zf]); k.quad([...a, zf], [...b, zf], [...b, zb], [...a, zb]); k.quad([c[0], up(c[1]), zf], [d[0], up(d[1]), zf], [d[0], up(d[1]), zf - 0.4], [c[0], up(c[1]), zf - 0.4]); k.quad([c[0], up(c[1]), zb], [d[0], up(d[1]), zb], [...a, zb], [...b, zb]); stone(); k.quad([d[0], 6.1, zf - 0.4], [c[0], 6.1, zf - 0.4], [c[0], up(c[1]), zf - 0.4], [d[0], up(d[1]), zf - 0.4]); k.quad([c[0], 6.1, zb], [d[0], 6.1, zb], [d[0], up(d[1]), zb], [c[0], up(c[1]), zb]); }
    // iron overthrow, lantern, and the doors folded back into the court
    if (L < 2) { k.solid(false).mat('iron', IRON); for (const y of [3.42, 3.78]) k.box(2.8, 0.05, 0.06, 0, y, SZ - 0.5); if (!L) for (let i = 0; i < 9; i++) k.at((i - 4) * 0.31, 3.62, SZ - 0.5, () => k.rotX(Math.PI / 2).lathe([[0.1, -0.02], [0.14, -0.02], [0.14, 0.02], [0.1, 0.02], [0.1, -0.02]], { seg: 12 })); lantern(0, 2.75, SZ - 0.5, 0.24, 0.75); k.light(0, 2.8, SZ - 0.5, { r: 7 }); k.solid(true);
      for (const t of [-1, 1]) k.at(t * 1.5, 0, SZ - SD - 0.72, t * Math.PI / 2, () => { k.mat('wood', WOOD).box(1.4, 3.4, 0.1); k.solid(false); for (const [y, h] of [[0.2, 1.2], [1.6, 1.6]]) for (const u of [-0.33, 0.33]) for (const f of [-1, 1]) k.box(0.5, h, 0.03, u, y, f * 0.06); k.solid(true); }); }
    // curved ramp down to the low wall
    const m = [8, 4, 2][L], x0 = -s * 3; stone(); for (let i = 0; i < m; i++) { const f = i => { const a = Math.PI / 2 * i / m; return [x0 - s * 1.3 * (1 - Math.cos(a)), 3.2 + 1.9 * (1 - Math.sin(a))]; }, [xa, ya] = f(i), [xb, yb] = f(i + 1), z0 = SZ - 0.25, z1 = SZ - 0.75, q = (...v) => k.quad(...(s < 0 ? v : v.reverse())); q([xa, 3.1, z0], [xb, 3.1, z0], [xb, yb, z0], [xa, ya, z0]); q([xb, 3.1, z1], [xa, 3.1, z1], [xa, ya, z1], [xb, yb, z1]); q([xa, ya, z0], [xb, yb, z0], [xb, yb, z1], [xa, ya, z1]); }
  });
  k.at(0, 0, SZ - 0.5, () => { stone(); k.box(12.2, 4.6, 0.5, 0, -1.5); trim(); k.box(12.2, 0.85, 0.66, 0, -0.3); k.box(12.2, 0.2, 0.74, 0, 3.08); if (L < 2) for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) k.box(1.2, 0.4, 0.86, s * 2.5, 0.55 + i * 0.5, 0); } if (!L) { for (const [x, w] of [[0, 3.3], [-4.6, 2.4], [4.6, 2.4]]) { k.box(w, 0.07, 0.6, x, 2.75); k.box(w, 0.07, 0.6, x, 0.85); for (const t of [-1, 1]) k.box(0.07, 1.9, 0.6, x + t * w / 2, 0.85); } } });

  // ---- forecourt: gravel court and drives, lawn planting, the bronze of Washington
  k.mat('gravel', '#b9ab91').prism([[-12, 14.95], [-10.55, 14.95], [-10.55, 13.4], [-7.65, 13.4], [-7.65, 14.95], [7.65, 14.95], [7.65, 13.4], [10.55, 13.4], [10.55, 14.95], [12, 14.95], [12, 4.3], [-12, 4.3]], -0.6, 0.06);
  if (L < 2) { for (const s of [-1, 1]) { k.solid(false).mat('hedge', '#2f4d27'); for (const [x, h, w] of [[13.6, 4.6, 2.15], [20.3, 4.1, 1.9]]) k.at(s * x, -0.6, 18.8, () => k.scale(w, 1, 1.7).lathe([[0.94, 0], [1, 1.6], [0.98, h * 0.55], [0.88, h * 0.76], [0.66, h * 0.92], [0.35, h * 1.02], [0, h * 1.05]], { seg: 22, crease: -1 })); k.solid(true); k.box(11.2, 2.1, 1.1, s * 16.6, -0.9, 21.2); k.box(2.2, 1.3, 0.8, s * 4.6, -0.4, 17); }
    k.at(0.4, 0, 19.4, () => { k.mat('granite').box(1.5, 1.25, 1.3, 0, -1); k.mat('bronze').at(0, 0.25, 0, () => { k.figure(1.95); k.at(0.62, 0, 0, () => { k.cylinder(0.2, 1.15, { seg: 12 }); }); k.limb([-0.32, 1.0, 0.18], [-0.42, 0, 0.32], 0.025, 0.02, 6); }); }); }

  // ---- small parts
  function urn(x, y, z) { trim(); k.at(x, y, z, () => { k.solid(false); k.lathe([[0.22, 0], [0.1, 0.14], [0.1, 0.22], [0.3, 0.5], [0.31, 0.64], [0.2, 0.78], [0.12, 0.98], [0, 1.08]], { seg: 10 }); k.solid(true); }); }
  function arc(x, y, r, w, d) { const n = L ? 7 : 14; for (let i = 0; i < n; i++) { const p = (j, q) => { const a = Math.PI * j / n; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }; k.quad([...p(i, r), d], [...p(i, r + w), d], [...p(i + 1, r + w), d], [...p(i + 1, r), d]); k.quad([...p(i, r + w), d], [...p(i, r + w), 0], [...p(i + 1, r + w), 0], [...p(i + 1, r + w), d]); k.quad([...p(i, r), 0], [...p(i, r), d], [...p(i + 1, r), d], [...p(i + 1, r), 0]); } }
  function pilaster(x) { trim(); k.box(1.05, 0.7, 0.3, x, 5.24, 0.15, 'b'); k.box(0.8, 8.3, 0.18, x, 5.9, 0.09, 'b'); k.box(1.0, 0.3, 0.26, x, 14.2, 0.13, 'b'); k.box(0.86, 0.45, 0.24, x, 14.5, 0.12, 'b'); }
  function lantern(x, y, z, r, h) { k.at(x, y, z, () => { k.mat('emissive', '#ffdca0').lathe([[r * 0.62, h * 0.12], [r * 0.8, h * 0.68]], { seg: 6 }); k.mat('iron', IRON); k.lathe([[0, -h * 0.12], [r * 0.3, 0], [r * 0.75, h * 0.1], [r * 0.7, h * 0.13]], { seg: 6 }); k.lathe([[r * 0.95, h * 0.68], [r * 0.95, h * 0.74], [r * 0.4, h * 0.92], [0.03, h * 1.1]], { seg: 6 }); if (!L) k.ring(6, r * 0.76, () => k.box(0.035, h * 0.6, 0.035, 0, h * 0.1)); }); }
  function lamp(x, y, z) { k.mat('iron', IRON).box(0.05, 0.4, z, x, y - 0.3, z / 2); lantern(x, y, z, 0.18, 0.7); }
}
