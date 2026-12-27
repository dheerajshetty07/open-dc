// Blair House and Lee House (the President's Guest House), Pennsylvania Avenue, with the Jackson Place corner house and the
// New Executive Office Building behind (it shares a survey footprint with Lee House). Front = south, +x east.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Blair House and Lee House', x: -285, z: -1062, front: 180, replaces: ['b1673', 'b1679', 'b1743'], lod: [180, 700], glow: 0.2,
  clear: [[-30, 9], [-30, 18], [34, 18], [34, 9]],
  info: "The President's Guest House: Blair House (1824) and Lee House, where visiting heads of state stay, across Pennsylvania Avenue from the White House." };
const face = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), () => fn(L)); };
const faces = (k, pts, fn) => { const p = Kit.ccw(pts); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; face(k, a, b, L => fn(i, L, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); }); };
const box4 = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const cornice = (k, path, y, s = 1) => k.sweep([[0, y - .5 * s], [.08 * s, y - .45 * s], [.08 * s, y - .22 * s], [.36 * s, y - .14 * s], [.42 * s, y + .05 * s], [0, y + .08 * s]], path);
const pane = (k, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); };
export function build(k) {
  const L = k.lod;
  const sash = (x, y, h, w = 1.15, tint = '#e9e6dc') => ({ x, y, w, h, mull: [3, 4], reveal: .18, fill: L ? pane : 'glass', frame: { mat: 'paint', tint, w: .07 } });
  const trimW = (o, mat, tint) => { if (L > 0) return; k.mat(mat, tint); k.trims(o, { w: .09, d: .05 }); for (const q of o) k.box(q.w + .34, .24, .1, q.x, q.y + q.h, .05); };
  const house = (pts, mat, tint, H, rows, { front, bays, trim = ['paint', '#e6e2d8'], door = -1 } = {}) => {
    k.mat('granite', '#8d877c'); k.sweep([[.14, -1.5], [.14, 1.5], [0, 1.55]], Kit.ccw(pts));
    faces(k, pts, (i, len, mx, mz) => { const isF = front !== undefined && Math.abs(mz - front) < .3 && len > 4; const n = isF ? bays : Math.floor((len - 1) / 3.6); const s = isF ? len / (n + .3) : 3.6;
      const o = []; for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * s; rows.forEach(([y, h], f) => { if (isF && f === 0 && j === door) return; o.push(sash(x, y, h)); }); }
      const d = isF && door >= 0 ? { x: (door - (n - 1) / 2) * s, y: 1.5, w: 1.4, h: 3.1, fill: 'door', tint: '#2c3a30', mull: [2, 1] } : null;
      k.mat(mat, tint); k.wall(len, H, d ? [...o, d] : o); trimW(o, ...trim);
      if (d && L < 2) { k.mat(...trim); k.trims([d], { w: .28, d: .12, sill: false, head: true, ped: 'flat' }); k.mat('granite'); k.at(d.x, 0, .1, () => k.steps(2.4, 10, .15, .3)); k.mat('iron'); for (const q of [-1.15, 1.15]) { k.tube([[d.x + q, 2.5, .2], [d.x + q, 1.0, 3.1]], .03, 6); for (let t = 0; t <= 4; t++) k.box(.03, 1.0, .03, d.x + q, 1.5 - t * .36, .15 + t * .72); } } });
  };
  // ---- Blair House: painted white-cream brick, three bays, green shutters
  const BH = box4(-15.2, -.8, -2.4, 11);
  const BR = [[2.3, 2.45], [5.75, 2.4], [9.1, 2.1], [12.55, 1.7]];
  house(BH, 'paint', '#e6dfc9', 15.3, BR, { front: 11, bays: 3, door: 1 });
  k.mat('paint', '#e6dfc9'); k.at(0, 15.3, 0, () => k.sweep([[0, 0], [0, .55], [.14, .57], [.14, .72], [-.3, .72], [-.3, 0]], Kit.ccw(BH)));
  k.mat('paint', '#e9e4d2'); cornice(k, BH, 11.9, .8); cornice(k, BH, 15.35, .7);
  if (L === 0) { for (let x = -14.9; x < -1; x += .42) { k.box(.2, .18, .2, x, 11.35, 11.12, 'bu'); } }
  k.mat('roof'); k.prism(BH, 15.25, 15.35, { walls: false });
  if (L < 2) { const s = 14.4 / 3.3; k.mat('paint', '#4d6650'); for (let j = -1; j <= 1; j++) for (const [y, h] of BR.slice(0, 3)) { if (j === 0 && y < 3) continue; for (const q of [-1, 1]) { const x = -8 + j * s + q * .92; k.box(.54, h, .07, x, y, 11.06, 'b'); if (L === 0) for (let v = .12; v < h - .1; v += .16) k.box(.42, .05, .03, x, y + v, 11.11, 'bud'); } } }
  // entrance canopy to the kerb
  k.mat('cloth', '#1f4636'); const can = z => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [-8 - Math.cos(a) * 1.15, 3.55 + Math.sin(a) * .75, z]; });
  { const A = can(11), B = can(17.6); for (let i = 0; i < 8; i++) { k.quad(A[i], B[i], B[i + 1], A[i + 1]); k.quad(A[i + 1], B[i + 1], B[i], A[i]); } for (let i = 1; i < 8; i++) { k.tri(B[0], B[i + 1], B[i]); k.tri(B[0], B[i], B[i + 1]); } for (const x of [-9.15, -6.85]) k.quad([x, 3.3, 11], [x, 3.3, 17.6], [x, 3.55, 17.6], [x, 3.55, 11]), k.quad([x, 3.55, 11], [x, 3.55, 17.6], [x, 3.3, 17.6], [x, 3.3, 11]); }
  k.mat('gold'); for (const x of [-9.1, -6.9]) k.box(.07, 3.5, .07, x, -.1, 17.55);
  // flag on an angled staff
  k.mat('paint', '#d9d9d4'); k.limb([-8, 11.3, 11], [-8, 13.6, 13], .045, .035, 6);
  { const c = (u, v) => [-8 + .05, 13.45 - v - u * .6, 12.85 - u * .5]; for (let s = 0; s < 7; s++) { k.mat('cloth', s % 2 ? '#e8e5dc' : '#b22234'); const q = [c(s * .17, 0), c((s + 1) * .17, 0), c((s + 1) * .17, 2.0), c(s * .17, 2.0)]; k.quad(...q); k.quad(q[3], q[2], q[1], q[0]); } k.mat('cloth', '#27365e'); for (const x of [-7.93, -7.97]) k.box(.02, .8, .5, x, 12.3, 12.62); }
  // ---- Lee House: red brick, three dormers
  const LH = box4(-29.4, -15.2, -3.3, 10.9);
  house(LH, 'brick', '#9a4e3e', 12, [[2.3, 2.35], [5.7, 2.2], [8.95, 1.9]], { front: 10.9, bays: 3, door: 0 });
  k.mat('paint', '#5f4038'); cornice(k, LH, 12.15, 1);
  const roofed = (x0, x1, z0, z1, y, h, n) => { const zm = (z0 + z1) / 2; k.mat('slate', '#565b60'); k.quad([x0, y, z1 + .3], [x1, y, z1 + .3], [x1, y + h, zm], [x0, y + h, zm]); k.quad([x1, y, z0 - .3], [x0, y, z0 - .3], [x0, y + h, zm], [x1, y + h, zm]); k.mat('brick', '#9a4e3e'); k.tri([x1, y, z1], [x1, y, z0], [x1, y + h, zm]); k.tri([x0, y, z0], [x0, y, z1], [x0, y + h, zm]); k.box(.7, 1.6, 1.4, x0 + .45, y + h - .8, zm); k.box(.7, 1.6, 1.4, x1 - .45, y + h - .8, zm);
    for (let j = 0; j < n; j++) { const x = (x0 + x1) / 2 + (j - (n - 1) / 2) * (x1 - x0) / (n + .3); k.mat('paint', '#4c3a34'); k.box(1.4, 1.65, 2.4, x, y + .25, z1 - 1.9, 'd'); k.at(x, y + 1.9, z1 - .68, () => { k.tri([-.82, 0, 0], [.82, 0, 0], [0, .6, 0]); k.mat('slate'); k.quad([-.82, 0, 0], [0, .6, 0], [0, .6, -2.2], [-.82, 0, -2.2]); k.quad([0, .6, 0], [.82, 0, 0], [.82, 0, -2.2], [0, .6, -2.2]); }); k.mat('glass'); k.box(.85, 1.15, .04, x, y + .5, z1 - .68); k.mat('paint', '#d9d5ca'); k.box(.06, 1.15, .03, x, y + .5, z1 - .65); k.box(.85, .06, .03, x, y + 1.05, z1 - .65); } };
  roofed(-29.4, -15.2, -3.3, 10.9, 12.2, 3.6, 3);
  // ---- salmon-brick link and the Jackson Place corner house
  const PK = box4(-.8, 4.7, -2.4, 10);
  house(PK, 'brick', '#bd7a5c', 12.3, [[2.3, 2.35], [5.7, 2.2], [9.0, 1.9]], { front: 10, bays: 1 });
  k.mat('paint', '#5f4038'); cornice(k, PK, 12.45, .8); roofed(-.8, 4.7, -2.4, 10, 12.5, 2.9, 1);
  const CH = [[4.7, 13.7], [34.3, 14], [34.3, -3.3], [20.8, -3.4], [20.8, -3.1], [12.8, -3.5], [12.3, -17.1], [-1.9, -17.2], [-1.9, -2.4], [4.7, -2.4]];
  const CR = [[2.3, 2.4], [5.8, 2.5], [9.3, 2.05], [12.0, 1.55]];
  house(CH, 'brick', '#8c4334', 14.4, CR, { front: 13.85, bays: 8 });
  k.mat('sandstone', '#6f463a'); cornice(k, CH, 14.9, 1.4); cornice(k, CH, 5.25, .5); if (L === 0) for (let x = 5; x < 34; x += .9) k.box(.2, .45, .4, x, 14.05, 14.1, 'b');
  k.mat('roof', '#7c7a76'); k.prism(CH, 14.8, 14.95, { walls: false });
  if (L < 2) { k.mat('sandstone', '#7a4c3e'); k.box(9.5, .3, 1.3, 10, 5.25, 14.6); k.mat('iron'); k.fence([[5.4, 15.15], [14.6, 15.15]], { h: .001 }); for (let x = 5.4; x <= 14.65; x += .2) k.box(.025, 1.0, .025, x, 5.55, 15.15, 'ud'); k.box(9.3, .07, .06, 10, 6.55, 15.15); }
  // garden fence along the avenue
  k.mat('iron'); if (L < 2) { k.fence([[-29.4, 16.6], [-24.2, 16.6]], { h: 1.3 }); k.fence([[-20.4, 16.6], [-10, 16.6]], { h: 1.3 }); k.fence([[-6, 16.6], [34, 16.6]], { h: 1.3 }); }
  k.light(-8, 3, 14, { r: 9 });
  // ---- New Executive Office Building (red brick, 1969): tall dark bay windows and a metal mansard
  const NE = [[-29.9, -61.1], [-41.9, -61.3], [-41.2, -112.4], [-60.5, -112.7], [-61.7, -28.8], [-41.8, -28.5], [-41.7, -38.7], [-29.4, -38.5], [-29.7, -21.4], [-28.7, -20.3], [-10.6, -20.2], [-10.6, -17.8], [-3.8, -18], [-3.4, -43.3], [-5.3, -43.5], [-5.4, -56.4], [-3.7, -56.2], [-3.6, -81.4], [-29.7, -80.7]];
  faces(k, NE, (i, len) => { const n = Math.floor((len - 1.5) / 4.6), o = [];
    for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * 4.6; o.push({ x, y: 1, w: 2.4, h: 3.4, fill: pane }); for (let f = 0; f < 3; f++) o.push({ x, y: 5.6 + f * 3.5, w: 1.3, h: 2, fill: pane }); }
    k.mat('brick', '#8e4434'); k.wall(len, 34, o);
    for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * 4.6; if (L === 2) { k.mat('glass'); k.box(1.9, 15.5, .2, x, 17, .05, 'b'); continue; }
      for (let f = 0; f < 4; f++) { const y = 17 + f * 4; k.mat('bronze', '#34372f'); k.box(2.2, .5, .7, x, y, .3, 'b'); k.mat('glass'); k.quad([x - .65, y + .5, .72], [x + .65, y + .5, .72], [x + .65, y + 3.6, .72], [x - .65, y + 3.6, .72]); for (const s of [1, -1]) { const q = [[x + s * 1.05, y + .5, .02], [x + s * .65, y + .5, .72], [x + s * .65, y + 3.6, .72], [x + s * 1.05, y + 3.6, .02]]; if (s > 0) { k.quad(q[1], q[0], q[3], q[2]); } else k.quad(q[0], q[1], q[2], q[3]); } k.mat('bronze', '#34372f'); k.box(2.2, .4, .75, x, y + 3.6, .32, 'b'); if (L === 0) k.box(.07, 3.1, .05, x, y + .5, .74, 'b'); } } });
  k.mat('brick', '#8e4434'); cornice(k, NE, 34.3, .9); k.mat('seam', '#8b9094'); k.at(0, 34.3, 0, () => k.sweep([[0, 0], [-1.6, 4.2], [-1.9, 4.3]], Kit.ccw(NE))); k.mat('roof'); k.prism(NE, 34.2, 34.35, { walls: false });
  k.mat('seam', '#80868a'); k.prism(box4(-27, -8, -76, -46), 34.3, 40); k.prism(box4(-57, -45, -100, -45), 34.3, 39);
}
