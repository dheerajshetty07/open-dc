import { Kit } from '../src/kit/kit.mjs';
// House of the Temple, Scottish Rite (John Russell Pope, 1915), after the Mausoleum at Halicarnassus. Origin = under the pyramid; +z faces 16th Street.
export const meta = { name: 'House of the Temple', x: -55.2, z: -2687.8, front: 270, glow: 0.55, lod: [260, 900], replaces: ['b26666'],
  clear: [[-31, 43], [31, 43], [24, -35], [-24, -35]],
  info: 'John Russell Pope\'s Scottish Rite temple: 33 columns, each 33 feet tall, under a stepped pyramid, guarded by two sphinxes.' };
const ST = '#d3cab6', ST2 = '#c6bda9', STEP = '#c2bbac';
export function build(k) {
  const L = k.lod, st = () => k.mat('limestone', ST), st2 = () => k.mat('limestone', ST2);
  if (L === 2) { const w0 = k.wall.bind(k); k.wall = (w, h, ops = [], o) => { w0(w, h, [], o); k.keep(() => { k.mat('glass', '#232a33'); for (const p of ops) k.quad([p.x - p.w / 2, p.y, 0.05], [p.x + p.w / 2, p.y, 0.05], [p.x + p.w / 2, p.y + p.h, 0.05], [p.x - p.w / 2, p.y + p.h, 0.05]); }); return k; }; }
  const win = (x, y, w, h) => ({ x, y, w, h, reveal: 0.55, tint: '#232a30', mull: [2, 3], frame: { mat: 'bronze', tint: '#3f3628', w: 0.09 } });
  // ---- low base: wings and apse
  const base = [[-22, 22.3], [-11, 22.3], [-11, 15.6], [11, 15.6], [11, 22.3], [22.5, 22.3], [22.5, -23.2], [14, -23.2], [11.8, -28.3], [9.7, -30.1], [5.4, -32], [2.1, -32.6], [-2.2, -32.3], [-7.1, -30.5], [-10.4, -27.9], [-13.4, -23.2], [-22, -23.2]];
  const face = (a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(l)); };
  for (let i = 0; i < base.length; i++) { const a = base[i], b = base[(i + 1) % base.length]; if (i === 2) continue; face(a, b, l => { const n = l > 9 ? Math.floor(l / 5) : l > 3.3 ? 1 : 0, ops = Array.from({ length: n }, (_, j) => win((j - (n - 1) / 2) * (l / n), 4.6, 1.5, 3.0)); st(); k.at(0, -2, 0, () => k.wall(l, 11.5, ops.map(o => ({ ...o, y: o.y + 2 })))); if (L < 2) { st2(); k.trims(ops, { mat: 'limestone', tint: ST2, w: 0.25, d: 0.14, head: true }); } }); }
  const oo = [...base.slice(3), ...base.slice(0, 3)], trimPath = Kit.area(base) > 0 ? oo.slice().reverse() : oo, open = { closed: false };
  st2(); k.sweep([[0, -2], [0.45, -2], [0.45, 1.8], [0.2, 2.1], [0, 2.1]], trimPath, open); k.sweep([[0, 8.4], [0.3, 8.5], [0.3, 8.9], [0.65, 9.1], [0.65, 9.5], [0, 9.55]], trimPath, open);
  if (L === 0) k.sweep([[0, 3.3], [0.1, 3.35], [0.1, 3.6], [0, 3.65]], trimPath, open);
  k.mat('roof', '#d8d4c8').prism(base, 9.3, 9.5, { walls: false });
  // ---- upper stylobate
  const up = Kit.rect(32, 31.5, 0, -0.75);
  st(); k.prism(up, 9.4, 12.6, { top: false }); st2(); k.sweep([[0, 12.1], [0.45, 12.25], [0.45, 12.65], [0, 12.7]], up); k.stepsAround(Kit.rect(30.6, 30.1, 0, -0.75).map(([x, z]) => [x, z]), 1, 0.01); st(); k.prism(up, 12.6, 13, { walls: true });
  // ---- cella with tall slit windows
  k.at(0, 13, -0.75, () => { k.sides(22.6, 22.1, (i, l) => { const ops = i === 0 ? [win(-6.9, 2, 1.0, 6), win(-3.45, 2, 1.0, 6), win(0, 2, 1.0, 6), win(3.45, 2, 1.0, 6), win(6.9, 2, 1.0, 6)] : [-6.9, -3.45, 0, 3.45, 6.9].map(x => win(x, 2, 1.0, 6)); st(); k.wall(l, 10.2, ops); if (L < 2) { st2(); k.trims(ops, { mat: 'limestone', tint: ST2, w: 0.2, d: 0.1, head: true }); } }); });
  // ---- 33 Ionic columns: 9 to the front, 8 more down each side, 8 across the back
  const H = 10.06, hx = 14.2, zf = 13.2, zb = -14.7, cols = [];
  for (let i = 0; i < 9; i++) cols.push([-hx + i * 2 * hx / 8, zf]);
  for (const s of [-1, 1]) for (let i = 1; i <= 8; i++) cols.push([s * hx, zf - i * (zf - zb) / 8]);
  for (let i = 1; i <= 8; i++) cols.push([-hx + i * 2 * hx / 9, zb]);
  k.mat('limestone', '#dcd4c2'); for (const [x, z] of cols) k.at(x, 13, z, () => L === 2 ? k.box(1.25, H, 1.25, 0, 0, 0, 'ud') : k.column({ h: H, r: 0.72, order: 'ionic', top: 0.84 }));
  // ---- entablature and parapet
  const ring = Kit.rect(2 * hx, zf - zb, 0, (zf + zb) / 2), y1 = 13 + H;
  st(); k.prism(ring, y1 - 0.02, y1 + 0.02, { walls: false, bottom: true, top: false });
  k.at(0, y1, 0, () => { k.entablature(ring, 3.0, { kind: 'ionic', out: 0.75 }); });
  k.mat('roof', '#cfcabd').prism(Kit.rect(2 * hx + 1.4, zf - zb + 1.4, 0, (zf + zb) / 2), y1 + 2.8, y1 + 3, { walls: false });
  if (L < 2) { k.at(0, y1 + 1.55, zf + 0.79, () => k.text('FREEMASONRY BUILDS ITS TEMPLES IN THE HEARTS OF MEN AND AMONG NATIONS', { size: 0.4, color: '#5a5343' })); st2(); for (let i = 0; i < 27; i++) { const t = -hx - 0.6 + i * (2 * hx + 1.2) / 26; k.ellipsoid(0.22, 0.45, 0.22, { x: t, y: y1 + 3.45, z: zf + 0.95, seg: 6 }); for (const s of [-1, 1]) k.ellipsoid(0.22, 0.45, 0.22, { x: s * (hx + 0.95), y: y1 + 3.45, z: (zf + zb) / 2 + t * (zf - zb) / (2 * hx), seg: 6 }); } }
  // ---- stepped pyramid
  const cz = -0.75, base0 = y1 + 3, N = 13, top = 39.6, rise = (top - base0 - 1.2) / N;
  st(); k.at(0, base0, cz, () => k.box(2 * hx - 0.4, 1.2, zf - zb - 0.4, 0, 0, 0));
  for (let i = 0; i < N; i++) { const w = 27 - i * (27 - 8) / (N - 1); (i % 2 ? st2() : st()); k.at(0, base0 + 1.2 + i * rise, cz, () => { k.box(w, rise, w, 0, 0, 0, 'd'); if (L === 0) k.box(w + 0.18, 0.12, w + 0.18, 0, rise - 0.12, 0); }); }
  // crowning platform, glazed lantern and corner blocks
  st(); k.box(8.4, 0.5, 8.4, 0, top, cz); k.mat('copper', '#6f9a8c').at(0, top + 0.5, cz, () => k.hip(6.4, 6.4, 1.5, { over: 0 }));
  st2(); for (const x of [-3.8, 3.8]) for (const z of [-3.8, 3.8]) { k.box(0.8, 0.9, 0.8, x, top + 0.5, cz + z); k.ellipsoid(0.28, 0.4, 0.28, { x, y: top + 1.7, z: cz + z, seg: 8 }); }
  // apse roof rising to the stylobate
  st(); k.at(0, 9.5, -16.4, () => k.lathe([[9.5, 0], [9.5, 2.2], [8.8, 2.4], [0, 4.2]], { seg: 32, a0: Math.PI / 2, a1: Math.PI * 1.5 }));
  // ---- entrance wall in the recess
  st(); k.at(0, 0, 15.6, () => { const door = { x: 0, y: 6, w: 4.4, h: 6.2, fill: 'door', tint: '#3a2f22', reveal: 0.8, mull: [2, 4], frame: { mat: 'bronze', tint: '#6b5a3a', w: 0.16 } }; const side = [win(-7.4, 6.4, 1.8, 4.2), win(7.4, 6.4, 1.8, 4.2)]; k.wall(22, 13.4, [door, ...side]); st2(); k.trims([door], { mat: 'limestone', tint: ST2, w: 0.55, d: 0.3, sill: false, head: true }); k.trims(side, { mat: 'limestone', tint: ST2, w: 0.3, d: 0.16, ped: 'flat' }); k.box(22.4, 0.5, 0.7, 0, 13, 0.2);
    if (L < 2) { k.at(0, 14.0, 0.05, () => {}); k.at(0, 12.45, 0.5, () => k.text('THE TEMPLE OF THE SUPREME COUNCIL OF THE 33° AND LAST DEGREE', { size: 0.3, color: '#4d4636' })); k.mat('bronze', '#8a7238'); k.at(0, 13.28, 0.62, () => { k.ellipsoid(0.38, 0.38, 0.12, { seg: 12 }); for (const s of [-1, 1]) for (let i = 1; i <= 7; i++) k.ellipsoid(0.24, 0.16 - i * 0.012, 0.08, { x: s * (0.3 + i * 0.36), y: 0.03 * i, seg: 6 }); }); } });
  k.at(0, 13.6, 15.4, () => { st(); k.box(22, 0.3, 0.5); });
  // ---- the great stair
  k.mat('granite', STEP); k.box(58, 2, 17.6, 0, -2, 31.1); // bed under the flights
  k.at(0, 0, 33, () => k.steps(56, 18, 0.165, 0.4)); k.box(56, 2.97, 6, 0, 0, 30);
  k.at(0, 2.97, 24.6, () => k.steps(19.6, 18, 0.17, 0.3)); k.box(19.6, 6.03, 9.0, 0, 0, 20.1);
  // cheek walls carrying the sphinxes
  for (const s of [-1, 1]) { if (L === 2) { st(); k.box(6, 6.8, 7.4, s * 12.9, 0, 26.2); k.box(1.9, 3.2, 5, s * 12.9, 6.8, 26.2); continue; } st(); k.box(6, 3.9, 7.4, s * 12.9, 2.5, 26.2); k.box(6, 3, 7.4, s * 12.9, 0, 26.2); st2(); k.box(6.4, 0.4, 7.8, s * 12.9, 6.4, 26.2); k.box(4.2, 0.6, 6.2, s * 12.9, 6.8, 26.2);
    // the sphinx
    k.mat('limestone', '#cfc5ae'); k.at(s * 12.9, 7.4, 25.9, () => { k.limb([0, 0.95, -2.2], [0, 1.15, 0.7], 0.95, 0.9, 14); for (const q of [-1, 1]) { k.ellipsoid(0.62, 0.85, 1.05, { x: q * 0.75, y: 0.75, z: -1.8, seg: 12 }); k.limb([q * 0.7, 0.3, -1.4], [q * 0.85, 0.22, -0.2], 0.24, 0.2); k.limb([q * 0.62, 0.3, 0.6], [q * 0.62, 0.22, 2.55], 0.3, 0.22); k.box(0.52, 0.32, 0.6, q * 0.62, 0, 2.65); }
      k.limb([0, 1.0, 0.7], [0, 2.3, 1.05], 0.85, 0.6, 14); k.limb([0, 2.3, 1.05], [0, 2.9, 1.2], 0.38, 0.34); k.ellipsoid(0.5, 0.62, 0.52, { y: 3.25, z: 1.25, seg: 16 });
      // nemes headdress
      k.ellipsoid(0.74, 0.42, 0.55, { y: 3.55, z: 1.08, seg: 14 }); k.box(1.45, 0.95, 0.35, 0, 2.6, 0.95); for (const q of [-1, 1]) { k.box(0.36, 1.0, 0.22, q * 0.5, 2.3, 1.55); } k.box(0.16, 0.34, 0.16, 0, 3.8, 1.6); }); }
  // lamps at the head of the stair
  for (const x of L === 2 ? [] : [-8.6, 8.6]) { k.mat('bronze', '#35402f'); k.at(x, 6.03, 22.3, () => { k.lathe([[0.55, 0], [0.55, 0.3], [0.2, 0.6], [0.14, 3.2], [0.45, 3.5], [0.2, 3.6]], { seg: 12 }); k.mat('emissive').ellipsoid(0.3, 0.45, 0.3, { y: 4.0, seg: 12 }); }); k.light(x, 6, 23.5, { r: 9 }); }
  k.light(0, 0, 38, { r: 16 });
}
