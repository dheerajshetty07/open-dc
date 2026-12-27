// Internal Revenue Service headquarters, 1111 Constitution Avenue NW. Front = Constitution Avenue (south). +x = east.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Internal Revenue Service Building', lon: -77.02690, lat: 38.89290, front: 180, replaces: ['b2030'], glow: 0.3, lod: [240, 800],
  info: 'The IRS headquarters, finished in the 1930s, was among the first buildings of the Federal Triangle and faces the Mall with a long Doric colonnade.' };
const OUT = [[-83.8,56.4],[-65.6,56.4],[-65.6,58.9],[37.7,58.9],[37.7,56.8],[58.6,56.8],[58.6,37.7],[56.3,37.7],[56.4,-124],[59.1,-125.5],[59.1,-142.4],[55.5,-144.6],[31.2,-153.3],[32.1,-156.1],[-1.4,-168.3],[-8.6,-165.2],[-8.6,-136],[-6,-134.8],[36.3,-130.8],[36.3,-66.9],[-49.3,-67.1],[-60.2,-70.5],[-68.5,-60.8],[-79.3,-53.3],[-95.6,-49.6],[-96.3,-26.9],[-82.5,-24.5],[-83.8,-16.2]];
const R = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const COURTS = [R(-63.7,-23.6,-46,-15.3), R(-4.1,36,-47.8,-15.3), R(-63.7,-23.7,4,36.4), R(-4.3,35.8,4.1,36.5)];
const STONE = '#cfc6b2', TRIM = '#d9d1be', BASE = '#c4baa6', TILE = '#9a513b';
const H = 33.2;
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
const BASEROWS = [{ y: 1.4, h: 2.8, w: 1.7 }, { y: 6.0, h: 2.4, w: 1.6 }];
const UP = [{ y: 10.8, h: 2.9, w: 1.6, ped: false }, { y: 15.4, h: 2.7, w: 1.6 }, { y: 19.8, h: 2.7, w: 1.6 }, { y: 24.2, h: 2.3, w: 1.6 }];
const ATTIC = [{ y: 30.3, h: 1.9, w: 1.4 }];
function plain(k, L) {
  const xs = bays(L, 4.4, 1.4);
  band(k, L, -1.5, 10, xs, BASEROWS, { mat: 'limestone', tint: BASE });
  band(k, L, 10, 29.5, xs, UP);
  band(k, L, 29.5, H, xs, ATTIC);
}
const DOORX = [-8.4, 0, 8.4];
function front(k, L) {
  // rusticated base: three arched entrances in the middle of the Constitution Avenue front
  const side = (L - 25) / 2;
  for (const s of [-1, 1]) k.at(s * (12.5 + side / 2), 0, 0, () => band(k, side, -1.5, 10, bays(side, 4.16, 0.4), BASEROWS, { mat: 'limestone', tint: BASE }));
  k.mat('limestone', BASE);
  if (k.lod === 0) {
    const d = DOORX.map(x => ({ x, y: 1.52, w: 4.2, h: 7.3, arch: true, fill: 'door', reveal: 1.0 }));
    k.at(0, -1.5, 0, () => k.wall(25, 11.5, d));
    k.trims(d.map(o => ({ ...o, y: 0.02, _ys: undefined, h: 7.3 })), { mat: 'limestone', tint: TRIM, w: 0.5, d: 0.2, sill: false, key: true });
    k.mat('bronze'); for (const x of [-4.2, 4.2, -12.3, 12.3]) { k.at(x, 2.6, 0.3, () => { k.box(0.12, 1.2, 0.3, 0, 0, -0.15); k.mat('emissive'); k.ellipsoid(0.25, 0.4, 0.25, { y: 1.5, seg: 8 }); k.mat('bronze'); }); k.light(x, 0, 3, { r: 9 }); }
    k.at(0, 8.7, 0.06, () => k.text('INTERNAL REVENUE SERVICE', { size: 0.55 }));
  } else band(k, 25, -1.5, 10, DOORX, [{ y: 0.1, h: 7, w: 4.2 }], { mat: 'limestone', tint: BASE });
  colonnade(k, L, 24, 1.7, { flutes: true });
  band(k, L, 29.5, H, bays(L, 4.16, 1.7), ATTIC);
}
export function build(k) {
  if (k.lod === 2) {
    k.mat('limestone', STONE); k.prism(OUT, -1.5, H, { top: false }); for (const c of COURTS) k.prism(Kit.ccw(c).slice().reverse(), 0, H, { top: false });
    k.mat('glass'); edges(k, OUT, false, L => { if (L > 15) for (const y of [2, 11, 16, 20, 25, 30]) k.quad([-L / 2 + 2, y, 0.3], [L / 2 - 2, y, 0.3], [L / 2 - 2, y + 1.3, 0.3], [-L / 2 + 2, y + 1.3, 0.3]); });
  } else {
    edges(k, OUT, false, (L, nx, nz, mx, mz) => { if (nz > 0.9 && L > 90) front(k, L); else plain(k, L); });
    for (const c of COURTS) edges(k, c, true, L => { const xs = bays(L, 4.4, 0.8); k.mat('limestone', STONE); k.at(0, -1.5, 0, () => { const o = []; for (const x of xs) for (const y of [2, 6.4, 11, 15.5, 20, 24.3, 30]) o.push({ x, y: y + 1.5, w: 1.6, h: 2.3, fill: (kk, q) => { kk.mat('glass'); kk.quad([-q.w / 2, 0, 0], [q.w / 2, 0, 0], [q.w / 2, q.h, 0], [-q.w / 2, q.h, 0]); }, reveal: 0.25 }); if (k.lod === 0) k.wall(L, H + 1.5, o); else { k.wall(L, H + 1.5, []); k.mat('glass'); for (const q of o) k.quad([q.x - .8, q.y, .04], [q.x + .8, q.y, .04], [q.x + .8, q.y + 2.3, .04], [q.x - .8, q.y + 2.3, .04]); } }); });
    k.solid(false); k.mat('limestone', '#8a8070'); if (k.lod === 0) for (const y of [0.65, 4.7, 5.35, 8.9]) edges(k, OUT, false, (L, nx, nz) => { if (nz > 0.9 && L > 90) { for (const s of [-1, 1]) k.quad(...[[-1, 0], [1, 0], [1, .08], [-1, .08]].map(([a, b]) => [s * (12.5 + (L - 25) / 4) + a * (L - 25) / 4, y + b, 0.015])); } else k.quad([-L / 2, y, 0.015], [L / 2, y, 0.015], [L / 2, y + 0.08, 0.015], [-L / 2, y + 0.08, 0.015]); }); k.solid(true);
    k.mat('limestone', TRIM);
    k.sweep([[0, 9.4], [0.3, 9.5], [0.3, 9.95], [0.02, 10.0]], OUT);
    k.sweep([[0.03, 27.5], [0.2, 27.6], [0.2, 27.8]], OUT);
    k.sweep([[0.02, 28.4], [0.3, 28.5], [0.35, 28.9], [1.0, 29.0], [1.05, 29.45], [0.02, 29.65]], OUT);
    k.sweep([[0.02, 32.3], [0.25, 32.5], [0.55, 32.8], [0.57, 33.1], [0.02, 33.3]], OUT);
    k.sweep([[0.1, 33.2], [0.1, 33.9], [0.2, 33.95], [0.2, 34.1], [-0.35, 34.1], [-0.35, 33.2]], OUT);
    if (k.lod === 0) edges(k, OUT, false, L => { k.solid(false); k.mat('limestone', TRIM); const c = Math.floor(L / 0.9); for (let i = 0; i < c; i++) k.box(0.45, 0.32, 0.4, -L / 2 + L * (i + 0.5) / c, 28.62, 0.3, 'bu'); k.solid(true); });
  }
  k.mat('roof', '#a39d92'); k.prism(OUT, H - 0.1, H, { walls: false, holes: COURTS });
  for (const c of COURTS) k.prism(c, 2.8, 3, { walls: false });
  // red tile ranges (a grid around the four courtyards, then the wing up to Pennsylvania Avenue)
  k.mat('tile', TILE);
  const hip = (a, b, c, d, y = H, h = 4.2) => k.at((a + b) / 2, y, (c + d) / 2, () => k.hip(b - a, d - c, h, { over: 0 }));
  hip(-82.5, 57, 37.5, 55.5, H + 0.05); hip(-72.5, 54.5, -14, 3); hip(-52, 54.5, -66, -49, H + 0.02);
  hip(-81, -65, -15, 54, H - 0.03, 4); hip(-22.5, -5, -64, 53, H - 0.06, 4); hip(37.5, 55, -142, 54, H - 0.02, 4.1);
  hip(-7, 54, -146, -133, H - 0.09, 3.6);
  // the unfinished western hemicycle has a slate mansard
  k.mat('slate', '#6b7076');
  k.at(0, H, 0, () => k.mansard([[-72,-26],[-82,-26],[-94.6,-28],[-93.9,-48],[-78.6,-52],[-68,-59],[-60.3,-68],[-52,-65.5],[-52,-50],[-66,-40]], 4.6, 2.6, { cap: false })); k.mat('roof', '#7c7f80'); k.prism([[-72,-28.6],[-82,-28.6],[-92,-30],[-91.4,-46],[-78,-49.6],[-66.8,-57],[-60,-65],[-54.6,-63.4],[-54.6,-50],[-68,-40]], H + 4.55, H + 4.6, { walls: false });
  if (k.lod === 0) { k.mat('precast'); for (const [x, z] of [[-18, 43], [45, -36], [-36, -59], [42, -134]]) k.box(7, 3.2, 4, x, H + 2.2, z); k.mat('seam'); for (const x of [-52, -46, -40, -34]) k.box(4, 1.8, 5, x, H + 3.4, -5.5); }
  for (const x of [-60, -14, 30]) k.light(x, 0, 66, { r: 16 });
}
