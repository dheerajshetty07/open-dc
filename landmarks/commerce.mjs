// Herbert C. Hoover Building (Department of Commerce), 1401 Constitution Ave NW. Front = 15th Street (west). +x = south.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Department of Commerce (Herbert C. Hoover Building)', lon: -77.03290, lat: 38.89400, front: 270, replaces: ['b2040'], glow: 0.35, lod: [260, 900],
  info: 'Opened in 1932 as the largest office building in the world, the Commerce Department stretches three blocks of the Federal Triangle along 14th and 15th Streets.' };
const OUT = [[-140.6,39.8],[-89.8,39.8],[-89.8,44.1],[-71.2,44.1],[-71.2,40.6],[-40.9,40.6],[-40.9,44.3],[-22.5,44.3],[-22.5,40.4],[59.6,40.4],[59.6,44.2],[78.3,44.2],[78.3,41.3],[108.4,41.3],[108.4,44.7],[126.9,44.7],[126.9,40.8],[178.1,40.8],[178.1,23.3],[180.7,23.3],[180.7,-42.9],[178.1,-42.9],[178.1,-59.1],[108.2,-59.1],[108.2,-47.6],[78.3,-47.6],[78.3,-52.8],[-40.6,-52.8],[-40.6,-48],[-70.9,-48],[-70.9,-59.4],[-139.5,-59.4],[-139.5,-42.5],[-143.3,-42.5],[-143.3,24.2],[-140.6,24.2]];
const R = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const COURTS = [R(-123.2,-88.8,-39.7,20.5), R(-72.3,-39.8,-30.4,20.4), R(-23.2,10.5,-30.6,20.5), R(29.5,61,-30.4,20.2), R(77.4,109.6,-30.3,20.5), R(125.2,159.4,-40,-16.8), R(125.5,160.6,-2,20.1)];
const STONE = '#d6cab0', TRIM = '#dfd5bd', BASE = '#cdc1a8', TILE = '#9a553e';
const H = 34.6;
/** call fn(length, nx, nz, mx, mz) in a frame on each outline edge, +z outward */
function edges(k, pts, inward, fn) { let p = Kit.ccw(pts); if (inward) p = p.slice().reverse(); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; k.at(mx, 0, mz, Math.atan2(nx, nz), () => fn(L, nx, nz, mx, mz)); } }
const win = (k) => (kk, o) => { kk.mat('glass'); const w = o.w / 2; kk.quad([-w, 0, 0], [w, 0, 0], [w, o.h, 0], [-w, o.h, 0]); if (kk.lod === 0) { kk.mat('paint', '#d9d6cc').solid(false); kk.box(0.09, o.h, 0.05, 0, 0, 0.03, 'bud'); kk.box(o.w, 0.11, 0.05, 0, o.h * 0.52, 0.03, 'blr'); } };
const bays = (L, pitch, margin) => { const n = Math.max(0, Math.round((L - 2 * margin) / pitch)); const s = n ? (L - 2 * margin) / n : 0; return Array.from({ length: n }, (_, i) => -L / 2 + margin + s * (i + 0.5)); };
// wall band from y0 to y1 with rows of windows [{y,h,w,ped,arch}]
function band(k, L, y0, y1, xs, rows, { mat = 'limestone', tint = STONE, z = 0 } = {}) {
  k.mat(mat, tint);
  k.at(0, y0, z, () => {
    const o = []; for (const x of xs) for (const r of rows) o.push({ x, y: r.y - y0, w: r.w, h: r.h, arch: r.arch, reveal: 0.35, fill: r.door ? 'door' : win(k), ped: r.ped });
    if (k.lod === 0) { k.wall(L, y1 - y0, o); k.mat('limestone', TRIM).solid(false); for (const q of o) { if (q.arch) continue; k.box(q.w + 0.3, 0.16, 0.2, q.x, q.y - 0.16, 0.1, 'b'); k.box(q.w + 0.24, 0.2, 0.1, q.x, q.y + q.h, 0.05, 'b'); if (q.ped) k.at(q.x, q.y + q.h + 0.34, 0, () => { k.box(q.w + 0.7, 0.14, 0.24, 0, -0.14, 0.12, 'b'); k.pediment(q.w + 0.7, 0.55, 0.22, { rake: 0.12 }); }); } k.solid(true); }
    else if (k.lod === 1) { k.wall(L, y1 - y0, []); k.mat('glass'); for (const q of o) k.quad([q.x - q.w / 2, q.y, 0.04], [q.x + q.w / 2, q.y, 0.04], [q.x + q.w / 2, q.y + q.h, 0.04], [q.x - q.w / 2, q.y + q.h, 0.04]); }
  });
}
const BASEROWS = [{ y: 1.3, h: 2.6, w: 1.7 }, { y: 5.6, h: 3.0, w: 1.7 }];
const UP = [{ y: 11.3, h: 2.7, w: 1.6, ped: true }, { y: 15.6, h: 2.6, w: 1.6 }, { y: 19.7, h: 2.6, w: 1.6 }, { y: 23.7, h: 2.2, w: 1.6 }];
const ATTIC = [{ y: 30.6, h: 2.1, w: 1.5 }];
function plain(k, L) {
  const xs = bays(L, 4.6, 1.2);
  band(k, L, -1.5, 10, xs, BASEROWS, { mat: 'limestone', tint: BASE });
  band(k, L, 10, 29.5, xs, UP);
  band(k, L, 29.5, H, xs, ATTIC);
}
// recessed giant-order colonnade: n columns between end piers
function colonnade(k, L, n, pier, { flutes = false } = {}) {
  const inner = L - 2 * pier, D = 2.0, s = inner / n;
  const xs = Array.from({ length: n + 1 }, (_, i) => -inner / 2 + s * (i + 0.0)).slice(1, n);
  const wx = Array.from({ length: n + 1 }, (_, i) => -inner / 2 + s * i).map((x, i) => i === 0 ? x + s * 0.32 : i === n ? x - s * 0.32 : x);
  // between columns: n+1 bays
  const cols = Array.from({ length: n }, (_, i) => -inner / 2 + s * (i + 0.5));
  band(k, inner, 10, 27, wx.slice(1, -1), UP.map(r => ({ ...r, w: Math.min(1.9, s * 0.42), ped: false })), { z: -D });
  // end piers with windows, ledge, soffit
  for (const sd of [-1, 1]) {
    const cx = sd * (L / 2 - pier / 2);
    k.at(cx, 0, 0, () => band(k, pier, 10, 29.5, pier > 2.6 ? [0] : [], UP));
    k.mat('limestone', STONE).at(sd * inner / 2, 10, 0, () => k.quad(...(sd > 0 ? [[0, 0, -D], [0, 0, 0], [0, 17, 0], [0, 17, -D]] : [[0, 0, 0], [0, 0, -D], [0, 17, -D], [0, 17, 0]])));
  }
  k.mat('castiron', TRIM);
  k.quad([-inner / 2, 27, -D], [inner / 2, 27, -D], [inner / 2, 27, 0], [-inner / 2, 27, 0]); // soffit
  k.quad([-inner / 2, 10.02, 0], [inner / 2, 10.02, 0], [inner / 2, 10.02, -D], [-inner / 2, 10.02, -D]); // floor
  k.quad([-inner / 2, 27, 0.01], [inner / 2, 27, 0.01], [inner / 2, 29.5, 0.01], [-inner / 2, 29.5, 0.01]); // architrave face
  k.mat('limestone', TRIM);
  if (k.lod < 2) for (const x of cols) k.at(x, 10.02, -0.95, () => k.column({ h: 16.98, r: 0.85, order: 'doric', flutes: flutes && k.lod === 0 }));
}
function pavilion(k, L) {
  // rusticated base with three arched doorways
  k.mat('limestone', BASE);
  const doors = [-4.6, 0, 4.6].map(x => ({ x, y: 1.5, w: 2.7, h: 6.2, arch: true, fill: 'door', reveal: 0.8 }));
  if (k.lod === 0) { k.at(0, -1.5, 0, () => { const d = doors.map(o => ({ ...o, y: o.y + 0.02 })); k.wall(L, 11.5, d); }); k.trims(doors, { mat: 'limestone', tint: TRIM, w: 0.35, d: 0.14, sill: false, key: true }); }
  else band(k, L, -1.5, 10, [-4.6, 0, 4.6], [{ y: 0.1, h: 5.5, w: 2.7 }], { mat: 'limestone', tint: BASE });
  if (k.lod === 0) { k.mat('limestone', BASE); k.steps(14, 6, 0.2, 0.36); k.mat('bronze'); for (const x of [-6.8, 6.8]) { k.at(x, 1.2, 0.35, () => { k.cylinder(0.08, 3, { seg: 8 }); k.mat('emissive'); k.ellipsoid(0.28, 0.4, 0.28, { y: 3.3, seg: 8 }); k.mat('bronze'); }); k.light(x, 0, 2, { r: 8 }); } }
  colonnade(k, L, 4, 2.9, { flutes: true });
  // pediment with sculpture, and the block behind it
  k.mat('limestone', TRIM);
  k.at(0, 29.5, -0.4, () => {
    k.pediment(L - 0.6, 4.6, 1.3, { rake: 0.55, sculpt: kk => { if (kk.lod) return; kk.mat('limestone', '#cdbf9f').solid(false); kk.at(0, 0, 0.35, () => kk.figure(2.9, 'seated')); for (const s of [-1, 1]) { kk.at(s * 2.2, 0, 0.35, () => kk.figure(2.3, 'stand')); kk.at(s * 4.1, 0, 0.35, () => kk.figure(1.8, 'seated')); kk.limb([s * 5, .3, .3], [s * 7, .2, .3], .35, .15); } kk.solid(true); } });
    k.mat('roof', '#9a968c'); k.at(0, 0, -2.0, () => k.gable(L - 0.6, 4.2, 4.55, 0));
  });
  if (k.lod === 0) { k.at(0, 10.1, 0.7, () => { k.mat('paint', '#d9d9d6'); k.flag(8); }); }
}
export function build(k) {
  if (k.lod === 2) {
    k.mat('limestone', STONE); k.prism(OUT, -1.5, H, { top: false }); for (const c of COURTS) k.prism(Kit.ccw(c).slice().reverse(), 0, H, { top: false });
    k.mat('glass'); edges(k, OUT, false, L => { if (L > 15) for (const y of [2, 12, 16, 20, 24, 31]) k.quad([-L / 2 + 2, y, 0.3], [L / 2 - 2, y, 0.3], [L / 2 - 2, y + 1.3, 0.3], [-L / 2 + 2, y + 1.3, 0.3]); });
  } else {
    edges(k, OUT, false, (L, nx, nz, mx, mz) => {
      if (nz > 0.9 && mz > 43) pavilion(k, L);
      else if (nz < -0.9 && L > 100) { // 14th Street: 24-column colonnade over three entrances
        k.mat('limestone', BASE);
        const xs = bays(L, 4.6, 1.2), mid = xs.filter(x => Math.abs(x) > 9);
        band(k, 18, -1.5, 10, [], [], { mat: 'limestone', tint: BASE });
        for (const s of [-1, 1]) k.at(s * (9 + (L / 2 - 9) / 2), 0, 0, () => band(k, L / 2 - 9, -1.5, 10, bays(L / 2 - 9, 4.6, 0.8), BASEROWS, { mat: 'limestone', tint: BASE }));
        if (k.lod === 0) for (const x of [-5.4, 0, 5.4]) { const d = [{ x, y: 0.4, w: 3, h: 6.6, arch: true }]; k.mat('limestone', TRIM).at(0, 0, 0.02, () => k.trims(d, { w: 0.45, d: 0.2, sill: false, key: true })); k.mat('bronze', '#2c2118'); k.box(3, 5.1, 0.1, x, 0.4, 0.06, 'b'); k.mat('paint', '#14171a'); for (let i = 0; i < 6; i++) k.at(x, 5.5, 0.08, () => { const a = Math.PI * i / 6, b = Math.PI * (i + 1) / 6; k.tri([0, 0, 0], [1.5 * Math.cos(a), 1.5 * Math.sin(a), 0], [1.5 * Math.cos(b), 1.5 * Math.sin(b), 0]); }); }
        colonnade(k, L, 24, 2.2);
        band(k, L, 29.5, H, xs, ATTIC);
        k.at(0, 28.1, 0.1, () => k.text('UNITED STATES DEPARTMENT OF COMMERCE', { size: 0.95 }));
        return;
      } else if (Math.abs(nx) > 0.9 && L > 55) { // Constitution and Pennsylvania Avenue ends
        band(k, L, -1.5, 10, bays(L, 4.6, 1.2), BASEROWS, { mat: 'limestone', tint: BASE });
        colonnade(k, L, 14, 5);
      } else plain(k, L);
      if ((nz > 0.9 && mz > 43) || (Math.abs(nx) > 0.9 && L > 55)) band(k, L, 29.5, H, (nz > 0.9 && mz > 43) ? [] : bays(L, 4.6, 1.2), ATTIC);
    });
    for (const c of COURTS) edges(k, c, true, L => { const xs = bays(L, 4.4, 0.8); k.mat('limestone', STONE); k.at(0, -1.5, 0, () => { const o = []; for (const x of xs) for (const y of [5.5, 11.5, 15.7, 19.8, 23.8, 30.6]) o.push({ x, y: y + 1.5, w: 1.6, h: 2.4, fill: (kk, q) => { kk.mat('glass'); kk.quad([-q.w / 2, 0, 0], [q.w / 2, 0, 0], [q.w / 2, q.h, 0], [-q.w / 2, q.h, 0]); }, reveal: 0.25 }); if (k.lod === 0) k.wall(L, H + 1.5, o); else { k.wall(L, H + 1.5, []); k.mat('glass'); for (const q of o) k.quad([q.x - .8, q.y, .04], [q.x + .8, q.y, .04], [q.x + .8, q.y + 2.4, .04], [q.x - .8, q.y + 2.4, .04]); } }); });
    k.solid(false); k.mat('limestone', '#8f8471'); if (k.lod === 0) for (const y of [0.6, 4.3, 4.95, 9.15]) edges(k, OUT, false, (L, nx, nz, mx, mz) => { if (!((nz > 0.9 && mz > 43))) k.quad([-L / 2, y, 0.015], [L / 2, y, 0.015], [L / 2, y + 0.08, 0.015], [-L / 2, y + 0.08, 0.015]); }); k.solid(true);
    // belt course, main cornice, attic cornice and parapet round the whole block
    k.mat('limestone', TRIM);
    k.sweep([[0, 9.6], [0.3, 9.7], [0.3, 10.1], [0.02, 10.14]], OUT);
    k.sweep([[0.03, 27.6], [0.2, 27.7], [0.2, 27.9]], OUT);
    k.sweep([[0.02, 28.4], [0.3, 28.5], [0.35, 28.9], [0.9, 29.0], [0.95, 29.4], [0.02, 29.6]], OUT);
    k.sweep([[0.02, 33.6], [0.25, 33.8], [0.6, 34.1], [0.62, 34.5], [0.02, 34.7]], OUT);
    k.sweep([[0.1, 34.6], [0.1, 35.5], [0.2, 35.55], [0.2, 35.75], [-0.35, 35.75], [-0.35, 34.6]], OUT);
    if (k.lod === 0) edges(k, OUT, false, L => { k.solid(false); k.mat('limestone', TRIM); const c = Math.floor(L / 0.9); for (let i = 0; i < c; i++) k.box(0.45, 0.32, 0.4, -L / 2 + L * (i + 0.5) / c, 28.62, 0.3, 'bu'); k.mat('paint', '#6f6758'); for (const x of bays(L, 4.6, 1.2)) k.box(2.4, 0.6, 0.03, x, 34.78, 0.12, 'b'); k.solid(true); });
  }
  // flat roof between the walls, low roofs in the courts
  k.mat('roof', '#a39d92'); k.prism(OUT, H - 0.1, H, { walls: false, holes: COURTS });
  for (const c of COURTS) k.prism(c, 3.8, 4, { walls: false });
  // red tile hipped ranges
  k.mat('tile', TILE);
  const hip = (a, b, c, d, y = H, h = 4.6) => k.at((a + b) / 2, y, (c + d) / 2, () => k.hip(b - a, d - c, h, { over: 0 }));
  hip(-141.5, 179, 22.5, 38.8, H + 0.05); hip(-138, -72, -56, -32.5); hip(-73, 80, -50, -32.5, H + 0.02); hip(109, 176.5, -56.5, -41.5);
  for (const [a, b] of [[-141.5, -125], [-87.5, -73.5], [-38.5, -24.5], [12, 28], [62.5, 76], [111, 124], [162, 178]]) hip(a, b, -48, 37, H - 0.03, 4.1);
  hip(125.2, 160.6, -16.5, -2.3, H - 0.06, 3);
  if (k.lod === 0) { k.mat('precast'); for (const [x, z] of [[-56, -41], [2, -41], [45, -41], [142, -9]]) k.box(7, 3.4, 4, x, H + 2.2, z); }
  for (const x of [-100, -20, 60, 140]) { k.light(x, 0, 52, { r: 16 }); k.light(x, 0, -64, { r: 16 }); }
}
