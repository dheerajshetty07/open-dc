import { Kit } from '../src/kit/kit.mjs';
// Government Publishing Office on North Capitol Street: the red-brick 1903 printing works (south) and its 1938 annex (north).
export const meta = { name: 'Government Publishing Office', lon: -77.00985, lat: 38.89955, front: 90, glow: 0.25, lod: [200, 750], replaces: ['b23036'],
  info: 'The red-brick Government Publishing Office, which has printed the Congressional Record on North Capitol Street for over a century.' };
const BRICK = '#96492f', DEEP = '#7a3825', STONE = '#c3b8a4', TERRA = '#a8593a', SASH = '#2c2a28';
const LOW = -3;
// middle distance: flat dark panes, no frames
const simple = (k, ops) => { if (k.lod === 1) for (const o of ops) if (o.fill !== 'door') { o.fill = 'dark'; o.tint = '#232c33'; o.arch = false; } };
// far away: a plain wall with dark window bands
function far(k, len, y0, y1, ys, h) { k.quad([-len / 2, y0, 0], [len / 2, y0, 0], [len / 2, y1, 0], [-len / 2, y1, 0]); k.mat('glass'); for (const y of ys) k.quad([-len / 2 + 1, y, 0.08], [len / 2 - 1, y, 0.08], [len / 2 - 1, y + h, 0.08], [-len / 2 + 1, y + h, 0.08]); }
const sash = { frame: { mat: 'paint', tint: '#3b3630', w: 0.12 }, mull: [1, 2] };

// the 1903 building: rusticated stone base, four storeys between brick piers, arched seventh floor, deep cornice
function oldFacade(k, len, entrance) {
  if (k.lod === 2) { k.mat('brick', BRICK); far(k, len, LOW, 34.9, [2, 6, 11, 15.2, 19.4, 23.6, 28], 2.8); return; }
  const n = Math.max(1, Math.round(len / 5.6)), bw = len / n, w = Math.min(3.6, bw * 0.66), ops = [], trimsA = [], mid = (n - 1) / 2;
  for (let i = 0; i < n; i++) { const x = -len / 2 + bw * (i + 0.5), door = entrance && Math.abs(i - mid) < 0.6;
    if (!door) ops.push({ x, y: 1.2 - LOW, w, h: 3.0, ...sash }, { x, y: 5.6 - LOW, w, h: 3.0, ...sash });
    for (let f = door ? 1 : 0; f < 4; f++) ops.push({ x, y: 10.3 + f * 4.2 - LOW, w, h: 2.9, ...sash });
    const a = { x, y: 27.4 - LOW, w, h: 4.6, arch: true, ...sash }; ops.push(a); trimsA.push(a); }
  if (entrance) ops.push({ x: 0, y: -LOW, w: 4.6, h: 8.6, arch: true, reveal: 1.0, fill: 'door' });
  simple(k, ops);
  k.mat('brick', BRICK).at(0, LOW, 0, () => { k.wall(len, 34 - LOW, ops); if (k.lod === 0) k.trims(trimsA, { mat: 'brick', tint: TERRA, w: 0.45, d: 0.14, sill: false, key: true }); });
  // stone base, belt courses and cornice
  k.mat('limestone', STONE);
  if (entrance) { for (const s of [1, -1]) k.box(len / 2 - 3.4, 0.5, 0.45, s * (len / 4 + 1.7), 9.2, 0.22, 'b'); } else k.box(len, 0.5, 0.45, 0, 9.2, 0.22, 'b');
  k.box(len, 0.35, 0.35, 0, 26.4, 0.17, 'b'); k.box(len + 0.3, 0.6, 0.9, 0, 32.9, 0.45, 'b'); k.box(len + 0.5, 0.35, 1.3, 0, 33.5, 0.6, 'b');
  k.box(len, 0.25, 0.4, 0, 34.9, 0.0); k.mat('brick', BRICK).box(len, 1.1, 0.35, 0, 33.8, -0.1);
  k.mat('granite', '#9c988f').box(len, 1.0 - LOW, 0.2, 0, LOW, 0.1, 'b');
  if (k.lod !== 0) { if (k.lod === 1) { k.mat('brick', BRICK); for (let i = 0; i <= n; i++) k.box(1.15, 23, 0.34, -len / 2 + bw * i, 9.7, 0.17, 'udb'); } return; }
  k.mat('limestone', STONE); for (const o of ops) if (o.fill !== 'door') { const y = o.y + LOW; k.box(o.w + 0.3, 0.18, 0.25, o.x, y - 0.18, 0.12, 'b'); if (!o.arch) k.box(o.w + 0.3, 0.3, 0.14, o.x, y + o.h, 0.07, 'b'); }
  k.mat('brick', BRICK); for (let i = 0; i <= n; i++) { const x = -len / 2 + bw * i; k.box(1.15, 16.8, 0.34, x, 9.7, 0.17, 'b'); k.box(1.0, 5.6, 0.25, x, 26.75, 0.125, 'b'); k.mat('limestone', STONE).box(1.35, 0.6, 0.5, x, 25.8, 0.25, 'b'); if (k.lod === 0) for (let j = 0; j < 4; j++) k.box(1.25, 0.9, 0.18, x, 1.1 + j * 2.0, 0.09, 'bud'); k.mat('brick', BRICK); }
  if (k.lod === 0) { k.mat('brick', TERRA); const m = Math.floor(len / 0.9); for (let i = 0; i < m; i++) k.box(0.3, 0.4, 0.5, (i - (m - 1) / 2) * 0.9, 32.5, 0.25, 'b'); }
}
function entrance(k) {
  const o = [{ x: 0, y: 0, w: 4.6, h: 8.6, arch: true }]; o[0]._ys = 6.3;
  k.keep(() => k.trims(o, { mat: 'limestone', tint: STONE, w: 1.1, d: 0.45, sill: false, key: true }));
  k.mat('limestone', STONE); for (const s of [1, -1]) { k.box(1.1, 9.6, 0.5, s * 4.2, 0, 0.25); k.box(1.4, 0.5, 0.75, s * 4.2, 9.6, 0.38); }
  k.box(10.2, 1.2, 0.7, 0, 10.1, 0.35); k.box(10.8, 0.35, 1.1, 0, 11.3, 0.45);
  if (k.lod < 2) { k.at(0, 10.7, 0.73, () => k.text('GOVERNMENT PUBLISHING OFFICE', { size: 0.46, color: '#4a4337' })); k.mat('limestone', TERRA); k.ellipsoid(0.55, 0.85, 0.3, { x: 0, y: 12.5, z: 0.5, seg: 12 }); for (const s of [1, -1]) { k.limb([s * 0.3, 12.9, 0.5], [s * 2.3, 13.3, 0.35], 0.32, 0.12, 8); k.limb([s * 0.5, 12.3, 0.45], [s * 2.0, 12.1, 0.35], 0.28, 0.1, 8); } k.ellipsoid(0.22, 0.3, 0.22, { x: 0, y: 13.4, z: 0.7, seg: 8 }); }
  k.mat('iron'); for (const s of [1, -1]) { k.box(0.12, 0.12, 0.6, s * 3.2, 4.4, 0.4); k.mat('emissive').glow(0.9).box(0.45, 0.8, 0.45, s * 3.2, 3.5, 0.75); k.glow(0); k.mat('iron'); }
  k.mat('granite', '#a8a49b').at(0, -0.6, 0.2, () => k.steps(8, 4, 0.15, 0.36));
  k.light(0, 4, 2, { r: 12 });
}
// the annex: tall paired windows in vertical strips with stone spandrel lines
function newFacade(k, len, door) {
  if (k.lod === 2) { k.mat('brick', '#a15236'); far(k, len, LOW, 34.6, [1.5, 5.8, 10.2, 14.5, 18.9, 23.2, 27.6], 2.6); return; }
  const n = Math.max(1, Math.round(len / 6)), bw = len / n, w = Math.min(4.2, bw * 0.72), ops = [];
  for (let i = 0; i < n; i++) { const x = -len / 2 + bw * (i + 0.5); for (let f = 0; f < 7; f++) { if (door && f === 0 && Math.abs(i - (n - 1) / 2) < 0.6) { ops.push({ x, y: -LOW, w: 3.6, h: 4.2, fill: 'door', reveal: 0.6 }); continue; } ops.push({ x, y: 1.3 + f * 4.35 - LOW, w, h: 3.0, frame: { mat: 'paint', tint: '#4a463f', w: 0.1 }, mull: [3, 2] }); } }
  simple(k, ops);
  k.mat('brick', '#a15236').at(0, LOW, 0, () => k.wall(len, 34.5 - LOW, ops));
  k.mat('limestone', STONE).box(len, 0.45, 0.3, 0, 8.9, 0.15, 'b'); k.box(len, 0.35, 0.3, 0, 30.3, 0.15, 'b'); k.box(len + 0.2, 0.5, 0.5, 0, 34.3, 0.15);
  k.mat('granite', '#9c988f').box(len, 1.0 - LOW, 0.2, 0, LOW, 0.1, 'b');
  if (k.lod === 2) return;
  k.mat('brick', DEEP); for (let i = 0; i <= n; i++) k.box(1.0, 25.0, 0.2, -len / 2 + bw * i, 9.35, 0.1, 'b');
  k.mat('limestone', STONE); if (k.lod === 0) for (const o of ops) if (o.fill !== 'door') k.box(o.w + 0.2, 0.16, 0.22, o.x, o.y + LOW - 0.16, 0.11, 'b');
  if (door) { k.mat('limestone', STONE); for (const s of [1, -1]) k.box(0.8, 5.0, 0.4, s * 2.3, 0, 0.2); k.box(6.2, 0.9, 0.6, 0, 4.6, 0.3); k.at(0, 5.05, 0.62, () => k.text('U.S. GOVERNMENT PUBLISHING OFFICE', { size: 0.26, color: '#4a4337' })); }
}
function edge(k, a, b, c, fn) { const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let nx = -dz / len, nz = dx / len; if (nx * (mx - c[0]) + nz * (mz - c[1]) < 0) { nx = -nx; nz = -nz; } k.at(mx, 0, mz, Math.atan2(nx, nz), () => fn(k, len)); }

export function build(k) {
  // ---- 1903 building
  const X0 = -57, X1 = -2.6, Z0 = -119.5, Z1 = 50.2, cx = (X0 + X1) / 2;
  k.at(cx, 0, Z1, () => { oldFacade(k, X1 - X0, true); entrance(k); });
  edge(k, [X0, Z0], [X0, Z1], [cx, -35], (kk, l) => oldFacade(kk, l));
  edge(k, [X1, Z0], [X1, Z1], [cx, -35], (kk, l) => oldFacade(kk, l));
  edge(k, [X0, Z0], [X1, Z0], [cx, -35], (kk, l) => oldFacade(kk, l));
  k.mat('roof', '#d2d0ca').prism(Kit.rect(X1 - X0, Z1 - Z0, cx, (Z0 + Z1) / 2), 33.7, 34, { walls: false });
  // ---- annex
  const A = 5.0, B = 59.8, C = -68, mx = (A + B) / 2;
  k.at(mx, 0, 49.8, () => newFacade(k, B - A, true));
  edge(k, [A, C], [A, 49.8], [mx, -9], (kk, l) => newFacade(kk, l));
  edge(k, [B, C], [B, 49.8], [mx, -9], (kk, l) => newFacade(kk, l));
  edge(k, [A, C], [B, C], [mx, -9], (kk, l) => newFacade(kk, l));
  k.mat('roof', '#d6d4ce').prism(Kit.rect(B - A, 49.8 - C, mx, (C + 49.8) / 2), 34.2, 34.5, { walls: false });
  for (const [a, b] of [[[19, -105], [41, -105]], [[19, -105], [19, -68]], [[41, -105], [41, -68]]]) edge(k, a, b, [30, -86], (kk, l) => newFacade(kk, l));
  k.mat('roof', '#d6d4ce').prism(Kit.rect(22, 37, 30, -86.5), 34.2, 34.5, { walls: false });
  // bridges over the alley
  for (const [z, y] of [[-32, 13], [-6, 21], [22, 13]]) { k.mat('brick', BRICK).box(7.8, 4.0, 4.6, 1.2, y, z); k.mat('glass'); for (const s of [1, -1]) k.box(6.4, 2.2, 0.06, 1.2, y + 1.0, z + s * 2.32); }
  // ---- penthouses, water tanks and vents
  const pent = (x, z, w, h, d, y, t) => { k.mat('brick', t || BRICK).box(w, h, d, x, y, z); k.mat('roof', '#c9c7c0').box(w + 0.5, 0.3, d + 0.5, x, y + h, z); };
  pent(-41, -100, 24, 5, 22, 34); pent(-16, -95, 16, 4, 28, 34); pent(-44, 2, 9, 6, 44, 34); pent(-22, -8, 12, 4.5, 30, 34); pent(-26, 24, 10, 5, 10, 34); pent(-40, -68, 9, 8, 9, 34);
  pent(30, 25, 20, 5, 18, 34.5, DEEP); pent(33, -8, 14, 4, 16, 34.5, DEEP); pent(48, -32, 8, 4.5, 20, 34.5, DEEP);
  if (k.lod < 2) { k.mat('paint', '#a9acaa'); for (let i = 0; i < 6; i++) { k.at(13, 34.5, -58 + i * 6.5, () => { k.cylinder(2.3, 2.6, { seg: 16 }); k.mat('paint', '#2e3132').cylinder(1.6, 0.25, { seg: 16, y: 2.6 }); k.mat('paint', '#a9acaa'); }); } k.mat('paint', '#3c3e40').box(5, 1.5, 46, -48, 34, -2); }
}
