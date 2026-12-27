import { Kit } from '../src/kit/kit.mjs';
// Thurgood Marshall Federal Judiciary Building (Edward Larrabee Barnes, 1992). Local frame faces north, so +x is west, towards Union Station.
export const meta = { name: 'Thurgood Marshall Federal Judiciary Building', lon: -77.00430, lat: 38.89640, front: 0, glow: 0.3, lod: [200, 750], replaces: ['b25031'],
  info: 'The federal courts’ administrative headquarters of 1992, a granite neighbour to Union Station with a glazed five-storey atrium.' };
const GR = '#d3cec3', GR2 = '#bdb7ab', SASH = '#31414a', SEAM = '#5f9a94';
const H = 23.5, LOW = -3;

// far away: a plain wall with dark window bands
function far(k, len, y0, y1, ys, h) { k.quad([-len / 2, y0, 0], [len / 2, y0, 0], [len / 2, y1, 0], [-len / 2, y1, 0]); k.mat('glass'); for (const y of ys) k.quad([-len / 2 + 1, y, 0.08], [len / 2 - 1, y, 0.08], [len / 2 - 1, y + h, 0.08], [-len / 2 + 1, y + h, 0.08]); }
// classical-modern bay system: arched ground floor, piers over three storeys of paired windows, arched attic storey
function facade(k, len) {
  if (k.lod === 2) { k.mat('granite', GR); far(k, len, LOW, H, [1, 7.4, 11.1, 14.8, 19], 2.6); return; }
  const n = Math.max(1, Math.round(len / 6.2)), bw = len / n, ops = [], w = Math.min(3.6, bw * 0.62);
  for (let i = 0; i < n; i++) { const x = -len / 2 + bw * (i + 0.5);
    ops.push({ x, y: 0.5 - LOW, w, h: 5.2, arch: true, reveal: 0.6, frame: { mat: 'paint', tint: SASH, w: 0.12 }, mull: [3, 3] });
    for (let f = 0; f < 3; f++) ops.push({ x, y: 7.2 + f * 3.7 - LOW, w, h: 2.7, reveal: 0.45, frame: { mat: 'paint', tint: SASH, w: 0.1 }, mull: [2, 2] });
    ops.push({ x, y: 18.6 - LOW, w, h: 3.7, arch: true, reveal: 0.5, frame: { mat: 'paint', tint: SASH, w: 0.1 }, mull: [2, 2] }); }
  if (k.lod === 1) for (const o of ops) { o.fill = 'dark'; o.tint = '#232c33'; o.arch = false; }
  k.mat('granite', GR).at(0, LOW, 0, () => k.wall(len, H - LOW, ops));
  k.mat('granite', GR2).box(len, 0.45, 0.35, 0, 6.2, 0.175, 'b'); k.box(len, 0.35, 0.3, 0, 17.8, 0.15, 'b'); k.box(len + 0.3, 0.4, 0.7, 0, H - 0.5, 0.35, 'b'); k.box(len + 0.4, 0.3, 1.0, 0, H - 0.1, 0.45, 'b');
  k.mat('granite', '#a39e94').box(len, -LOW + 0.5, 0.25, 0, LOW, 0.125, 'b');
  if (k.lod === 2) return;
  k.mat('granite', GR); for (let i = 0; i <= n; i++) { const x = -len / 2 + bw * i; k.box(0.9, 10.9, 0.3, x, 6.65, 0.15, 'b'); k.box(1.15, 0.45, 0.4, x, 17.35, 0.2, 'b'); k.box(1.2, 5.7, 0.2, x, 0.5, 0.1, 'b'); }
  if (k.lod === 0) { k.mat('granite', GR2); for (const o of ops) if (o.arch && o.y > 10) for (let j = 0; j < 7; j++) { const a = Math.PI * (j + 0.5) / 7, r = o.w / 2 + 0.2; k.at(o.x + Math.cos(a) * r, o.y + LOW + o.h - o.w / 2 + Math.sin(a) * r, 0.07, () => { k.rotZ(a); k.box(0.36, r * Math.PI / 7 - 0.04, 0.14, 0, -(r * Math.PI / 14), 0); }); }
    const m = Math.floor(len / 0.7); k.mat('granite', GR); for (let i = 0; i < m; i++) k.box(0.34, 0.25, 0.35, (i - (m - 1) / 2) * 0.7, H - 0.75, 0.175, 'b'); }
}
function edge(k, a, b, fn, c) { const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let nx = -dz / len, nz = dx / len; if (nx * (mx - c[0]) + nz * (mz - c[1]) < 0) { nx = -nx; nz = -nz; } k.at(mx, 0, mz, Math.atan2(nx, nz), () => fn(k, len)); }
// standing-seam pitched roof along x0..x1 (ridge on the long axis) with hipped ends
function seamHip(k, x0, x1, z0, z1, y, h) { k.mat('seam', SEAM); k.at((x0 + x1) / 2, y, (z0 + z1) / 2, () => { if (x1 - x0 >= z1 - z0) k.hip(x1 - x0, z1 - z0, h, { over: 0 }); else k.at(0, 0, 0, Math.PI / 2, () => k.hip(z1 - z0, x1 - x0, h, { over: 0 })); }); }

export function build(k) {
  const c = [-20, 40];
  // outer walls
  edge(k, [-43.9, -46.4], [-43.9, 87.3], facade, c);
  edge(k, [-43.9, 87.3], [33.2, 87.3], facade, c);
  edge(k, [33.2, 87.3], [47.3, 37.1], facade, c);
  edge(k, [47.3, 37.1], [32.8, 33], facade, [0, 60]);
  edge(k, [32.8, 17.8], [44, -2.6], facade, [0, 0]);
  edge(k, [44, -2.6], [-43.9, -46.4], facade, c);
  // ---- entrance: a tall glazed arch in a granite frame, facing Columbus Circle
  k.at(32.8, 0, 25.4, Math.PI / 2, () => {
    const o = { x: 0, y: -LOW, w: 11, h: 20.5, arch: true, reveal: 1.4, frame: { mat: 'paint', tint: SASH, w: 0.2 }, mull: [5, 7] };
    k.mat('granite', GR).at(0, LOW, 0, () => { k.wall(15.4, H + 2.5 - LOW, [o], { t: 1.4, top: true, ends: true }); k.trims([o], { mat: 'granite', tint: GR2, w: 0.8, d: 0.3, sill: false, key: true }); });
    k.mat('granite', GR2).box(16.2, 0.6, 1.0, 0, H + 1.6, 0.3); k.box(16.6, 0.35, 1.3, 0, H + 2.5, 0.4);
    k.mat('granite', GR2).box(12.6, 0.5, 2.4, 0, 5.2, 0.4);
    for (const x of [-4.6, -1.7, 1.7, 4.6]) { k.mat('granite', GR).at(x, 0, 1.3, () => k.column({ h: 5.2, r: 0.36, order: 'tuscan' })); }
    k.mat('bronze', '#2c241b'); for (const x of [-3.1, 0, 3.1]) k.box(2.2, 3.4, 0.12, x, 0, -1.3);
    k.at(0, H + 0.8, 0.12, () => k.text('THURGOOD MARSHALL FEDERAL JUDICIARY BUILDING', { size: 0.42, color: '#4c473e' }));
    k.mat('granite', GR2).at(0, -0.6, 1.7, () => k.steps(14, 4, 0.15, 0.4));
    for (const x of [-7, 7]) { k.mat('emissive').glow(0.9).box(0.4, 0.8, 0.3, x, 3.4, 0.35); k.glow(0); } k.light(0, 3, 3, { r: 14 });
  });
  // parapet returns beside the arch
  k.mat('granite', GR).box(2.0, H, 0.6, 33.5, 0, 17.9); k.box(2.0, H, 0.6, 33.5, 0, 33);
  // ---- tall office ring under teal pitched roofs
  k.mat('roof', '#aaa9a3'); k.prism([[-43.9, -46.4], [-2, -25.5], [-2, 53], [32.8, 53], [32.8, 33], [47.3, 37.1], [33.2, 87.3], [-43.9, 87.3]], H - 0.4, H - 0.2, { walls: false });
  seamHip(k, -40, -29.5, -31, 81, H - 0.2, 5.4);
  seamHip(k, -13, -2.5, -15, 62, H - 0.2, 5.4);
  seamHip(k, -40, 36, 70, 81, H - 0.2, 5.4);
  seamHip(k, -13, 34, 53, 62.5, H - 0.2, 5.4);
  seamHip(k, -40, -2.5, -27, -15, H - 0.2, 5.4);
  // inner walls of the ring above the atrium and low roof
  k.at(15.4, 19, 53, Math.PI, () => { k.mat('granite', GR).wall(35, H - 19, Array.from({ length: 8 }, (_, i) => ({ x: -15 + i * 4.3, y: 1, w: 2.4, h: 2.6 }))); });
  k.at(-2, 19, 14, Math.PI / 2, () => { k.mat('granite', GR).wall(78, H - 19, Array.from({ length: 16 }, (_, i) => ({ x: -36 + i * 4.8, y: 1, w: 2.4, h: 2.6 }))); });
  // plant in the roof well
  if (k.lod < 2) { k.mat('paint', '#b9bbb8'); for (let i = 0; i < 9; i++) k.box(6 + (i % 3) * 2, 1.4 + (i % 2), 5, -21.5 + (i % 2) * 2, H - 0.2, -8 + i * 8); k.mat('paint', '#d7a62c').box(1.6, 1.8, 5, -16, H - 0.2, 33); }
  // ---- south-west block with the round lantern
  k.mat('granite', GR2).prism([[-2, -25.5], [44, -2.6], [32.8, 17.8], [-2, 17.8]], 18.6, 19, { walls: false });
  k.at(25.5, 19, 0.5, () => { k.mat('granite', GR); k.lathe([[9, 0], [9, 4.2], [9.5, 4.4], [9.5, 4.8], [7.5, 5.0], [7.0, 6.2], [2.4, 6.9], [2.4, 6.0], [0, 6.0]], { seg: 48, smooth: false }); if (k.lod < 2) k.ring(24, 9.02, () => { k.mat('glass').box(1.2, 2.4, 0.1, 0, 1.0, 0); k.mat('granite', GR2).box(0.5, 3.8, 0.35, 1.18, 0.3, 0); }); });
  // ---- glazed atrium
  k.mat('glass', '#4f7d7b').box(33.8, 0.1, 35, 15.1, 19.0, 35.4);
  k.mat('paint', '#cfd8d6'); for (let i = 0; i <= 8; i++) k.box(0.18, 0.25, 35, -1.8 + i * 4.22, 19.1, 35.4); for (let i = 0; i <= 8; i++) k.box(33.8, 0.25, 0.18, 15.1, 19.12, 17.9 + i * 4.37);
  if (k.lod === 0) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = 0.3 + i * 4.22, z = 20.1 + j * 4.37; k.tube([[x - 2.1, 19.2, z - 2.18], [x + 2.1, 19.2, z + 2.18]], 0.05, 4); k.tube([[x + 2.1, 19.21, z - 2.18], [x - 2.1, 19.21, z + 2.18]], 0.05, 4); }
  k.mat('granite', GR2).box(2.2, 0.6, 35, 32, 18.7, 35.4);
  k.light(48, 0.5, 62, { r: 15 }); k.light(10, 0.5, 92, { r: 15 }); k.light(10, 0.5, -30, { r: 15 });
}
