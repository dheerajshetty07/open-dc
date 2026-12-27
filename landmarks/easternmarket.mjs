import { Kit } from '../src/kit/kit.mjs';
// Eastern Market: Adolf Cluss's South Hall (1873), the 1908 North Hall, and the green Farmers' Line shed on 7th Street SE.
export const meta = { name: 'Eastern Market', lon: -76.99648, lat: 38.88663, front: 90, glow: 0.25, lod: [180, 700],
  replaces: ['b11420', 'b9897', 'b14754'],
  clear: [[-55, -15], [44, -15], [45, 19], [-55, 19]],
  info: 'Eastern Market, Adolf Cluss’s 1873 red-brick market hall on Capitol Hill, still selling produce, meat and flowers.' };

const BRICK = '#8e4632', DARK = '#6e3426', STONE = '#9a9184', SASH = '#3d2a22';

// brick corbel table and projecting cornice along a wall of length l, wall face at z=0
function cornice(k, l, h) {
  k.mat('brick', DARK).box(l + 0.1, 0.35, 0.14, 0, h - 1.05, 0.07);
  if (k.lod === 0) { const n = Math.floor(l / 0.55); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.55; k.box(0.26, 0.45, 0.12, x, h - 0.7, 0.06, 'b'); k.box(0.13, 0.22, 0.1, x, h - 0.92, 0.05, 'b'); } }
  k.mat('brick', BRICK).box(l + 0.2, 0.25, 0.26, 0, h - 0.27, 0.13, 'b');
  k.mat('paint', '#3a2d28').box(l + 0.8, 0.22, 0.55, 0, h, 0.15);
}
// round window facing +z
function oculus(k, x, y, r) {
  k.at(x, y, 0.03, () => { k.rotX(Math.PI / 2); k.mat('glass').lathe([[r, 0], [0, 0]], { seg: 20 }); k.mat('brick', DARK).lathe([[r + 0.28, 0], [r + 0.28, 0.12], [r, 0.12], [r, 0]], { seg: 20, smooth: false }); });
  if (k.lod === 0) { k.mat('paint', SASH).box(r * 2, 0.07, 0.05, x, y - 0.035, 0.06); k.box(0.07, r * 2, 0.05, x, y - r, 0.065); }
}
const win = (x, w = 1.9, y = 2.0, h = 4.5) => ({ x, y, w, h, arch: true, reveal: 0.3, mull: [2, 4], frame: { mat: 'paint', tint: SASH, w: 0.1 } });
const door = (x, w = 2.0, h = 4.1) => ({ x, y: 0.15, w, h, arch: true, reveal: 0.45, fill: 'door' });
function dress(k, ops) {
  k.trims(ops, { mat: 'brick', tint: DARK, w: 0.26, d: 0.1, sill: false, key: true });
  k.mat('limestone', STONE); for (const o of ops) if (o.y > 1) k.box(o.w + 0.5, 0.18, 0.22, o.x, o.y - 0.18, 0.11, 'b');
}
// a long side: bays divided by brick pilasters
function longWall(k, len, h, bays, skip = () => false) {
  const bw = len / bays, ops = [];
  for (let i = 0; i < bays; i++) { const x = -len / 2 + bw * (i + 0.5); if (!skip(i, x)) ops.push(win(x, Math.min(1.9, bw * 0.45))); }
  k.mat('brick', BRICK).wall(len, h, ops);
  dress(k, ops);
  if (k.lod === 2) return;
  k.mat('brick', BRICK); for (let i = 0; i <= bays; i++) k.box(0.7, h - 1.0, 0.22, -len / 2 + bw * i, 0, 0.11, 'b');
  k.mat('limestone', STONE).box(len, 0.22, 0.3, 0, 0.95, 0.15, 'b');
  k.mat('granite', '#8b8782').box(len, 2.45, 0.16, 0, -1.5, 0.08, 'b');
  cornice(k, len, h);
}
// the six-bay end front with two doors, oculi and the name board
function endWall(k, len, h, sign) {
  const s = len / 17.5;
  const ops = [win(-7.0 * s, 1.6), door(-4.3 * s), win(-1.45 * s, 1.7, 2.3, 4.2), win(1.45 * s, 1.7, 2.3, 4.2), door(4.3 * s), win(7.0 * s, 1.6)];
  k.mat('brick', BRICK).wall(len, h, ops);
  dress(k, ops);
  oculus(k, -4.3 * s, 5.55, 0.68); oculus(k, 4.3 * s, 5.55, 0.68);
  k.mat('brick', BRICK); for (const x of [-8.55, -5.7, -2.9, 2.9, 5.7, 8.55]) k.box(0.45, h - 1.0, 0.2, x * s, 0, 0.1, 'b');
  k.mat('granite', '#8b8782').box(len, 1.75, 0.14, 0, -1.6, 0.07, 'b');
  if (sign && k.lod < 2) { k.mat('paint', '#2b2421').box(5.9, 0.72, 0.1, 0, 6.72, 0.14); k.mat('limestone', STONE).box(6.1, 0.1, 0.16, 0, 7.44, 0.14); k.at(0, 7.08, 0.2, () => k.text('EASTERN MARKET', { size: 0.42, color: '#e7d9b0', weight: 700 })); }
  cornice(k, len, h);
}
// hipped roof with optional hip at either end, ridge along x
function roof(k, x0, x1, z0, z1, e, r, hipA, hipB) {
  const zc = (z0 + z1) / 2, o = 0.35, a = x0 - o, b = x1 + o, f = z1 + o, g = z0 - o, ra = hipA ? x0 + hipA : x0, rb = hipB ? x1 - hipB : x1;
  k.mat('slate', '#474c55');
  k.quad([a, e, f], [b, e, f], [rb, r, zc], [ra, r, zc]);
  k.quad([b, e, g], [a, e, g], [ra, r, zc], [rb, r, zc]);
  if (hipA) k.tri([a, e, g], [a, e, f], [ra, r, zc]); else { k.mat('brick', BRICK).tri([x0, e, z0], [x0, e, z1], [x0, r, zc]); k.mat('slate', '#474c55'); }
  if (hipB) k.tri([b, e, f], [b, e, g], [rb, r, zc]); else { k.mat('brick', BRICK).tri([x1, e, z1], [x1, e, z0], [x1, r, zc]); }
  k.mat('paint', '#8a8f94').box(rb - ra, 0.12, 0.3, (ra + rb) / 2, r - 0.04, zc);
}

export function build(k) {
  const H = 8.2;
  // ---- South Hall, x -54..10, z -8..9.5
  k.at(-40.9, 0, 9.5, () => longWall(k, 26.2, H, 5));
  k.at(-2.7, 0, 9.5, () => longWall(k, 25.4, H, 5));
  k.at(-21.6, 0, 9.5, () => k.mat('brick', BRICK).wall(12.4, H, []));
  k.at(-22, 0, -7.9, Math.PI, () => longWall(k, 64, H, 12));
  k.at(-54, 0, 0.8, -Math.PI / 2, () => endWall(k, 17.4, H, true));
  k.at(10, 0, 0.8, Math.PI / 2, () => k.mat('brick', BRICK).wall(17.4, H, []));
  roof(k, -54, 10, -7.9, 9.5, H + 0.2, 12.1, 8.5, 6.5);
  // ridge lantern (clerestory)
  k.mat('paint', '#5a5f63').box(49, 0.8, 1.5, -21.5, 11.8, 0.8);
  if (k.lod === 0) { k.mat('glass'); for (let x = -45; x < 2.5; x += 1.5) for (const s of [1, -1]) k.box(1.2, 0.42, 0.04, x, 12.02, 0.8 + s * 0.77); }
  k.mat('seam', '#aeb4b6'); k.quad([-46.2, 12.6, 1.75], [3.2, 12.6, 1.75], [3.2, 13.0, 0.8], [-46.2, 13.0, 0.8]); k.quad([3.2, 12.6, -0.15], [-46.2, 12.6, -0.15], [-46.2, 13.0, 0.8], [3.2, 13.0, 0.8]);
  for (const [x, s] of [[-46.2, -1], [3.2, 1]]) { const t = [[x, 12.6, 1.75], [x, 12.6, -0.15], [x, 13.0, 0.8]]; s > 0 ? k.tri(...t) : k.tri(t[1], t[0], t[2]); }

  // ---- entrance pavilion on 7th Street, gable at z 13.5
  k.at(-22, 0, 13.4, () => {
    const W = 11.6, E = 8.6, A = 11.9;
    const ops = [win(-3.9, 1.5, 2.1, 4.1), door(0, 3.3, 5.1), win(3.9, 1.5, 2.1, 4.1)];
    k.mat('brick', BRICK).wall(W, E, ops); dress(k, ops);
    k.mat('brick', BRICK).tri([-W / 2, E, 0], [W / 2, E, 0], [0, A, 0]);
    oculus(k, 0, 7.6, 0.85);
    k.mat('brick', BRICK); for (const x of [-5.55, -2.35, 2.35, 5.55]) k.box(0.55, E + (Math.abs(x) < 3 ? 1.2 : 0.3), 0.3, x, 0, 0.15, 'b');
    // stone caps and raking cornice
    k.mat('limestone', STONE); for (const x of [-5.55, -2.35, 2.35, 5.55]) { const y = E + (Math.abs(x) < 3 ? 1.2 : 0.3); k.box(0.75, 0.2, 0.5, x, y, 0.15); k.tri([x - 0.32, y + 0.2, 0.4], [x + 0.32, y + 0.2, 0.4], [x, y + 0.75, 0.15]); k.tri([x + 0.32, y + 0.2, 0.4], [x + 0.32, y + 0.2, -0.1], [x, y + 0.75, 0.15]); k.tri([x - 0.32, y + 0.2, -0.1], [x - 0.32, y + 0.2, 0.4], [x, y + 0.75, 0.15]); k.tri([x + 0.32, y + 0.2, -0.1], [x - 0.32, y + 0.2, -0.1], [x, y + 0.75, 0.15]); }
    const ang = Math.atan2(A - E, W / 2), L = Math.hypot(W / 2, A - E);
    k.mat('paint', '#3a2d28'); for (const s of [1, -1]) k.at(s * W / 4, (A + E) / 2, 0.15, () => { k.rotZ(-s * ang); k.box(L + 0.2, 0.3, 0.5, 0, 0, 0); });
    if (k.lod === 0) { k.mat('brick', DARK); for (let i = 1; i < 12; i++) for (const s of [1, -1]) { const t = i / 12; k.box(0.22, 0.4, 0.1, s * (W / 2) * (1 - t), E + (A - E) * t - 0.55, 0.05); } }
    k.mat('limestone', STONE).box(4.8, 0.85, 0.1, 0, 5.55, 0.05); k.at(0, 5.98, 0.13, () => k.text('EASTERN MARKET', { size: 0.4, color: '#3a2a20', weight: 700 }));
    k.both(2.35, () => { k.mat('iron').box(0.1, 0.4, 0.3, 0, 3.6, 0.5); k.mat('emissive').glow(0.9).box(0.3, 0.45, 0.3, 0, 3.1, 0.6); k.glow(0); });
    // side returns
    for (const s of [1, -1]) k.at(s * W / 2, 0, -1.95, s * Math.PI / 2, () => { const o = [win(0, 1.3, 2.1, 4.1)]; k.mat('brick', BRICK).wall(3.9, E, o); dress(k, o); cornice(k, 3.9, E); });
    // gable roof back into the main slope
    k.mat('slate', '#474c55'); k.quad([W / 2 + 0.3, E - 0.1, 0.2], [W / 2 + 0.3, E - 0.1, -8], [0, A + 0.15, -10.5], [0, A + 0.15, 0.2]); k.quad([-W / 2 - 0.3, E - 0.1, -8], [-W / 2 - 0.3, E - 0.1, 0.2], [0, A + 0.15, 0.2], [0, A + 0.15, -10.5]);
    k.light(0, 3.5, 2, { r: 10 });
  });

  // ---- North Hall, x 10..43
  const N = 9.3;
  k.at(31.2, 0, 9.5, () => longWall(k, 23.6, N, 4));
  k.at(14.7, 0, 9.5, () => longWall(k, 9.4, N - 0.6, 2));
  k.at(26.5, 0, -7.9, Math.PI, () => longWall(k, 33, N, 6));
  k.at(10, 0, -7.9 + 2.6, -Math.PI / 2, () => k.mat('brick', BRICK).wall(5.2, N, []));
  k.at(43, 0, 0.8, Math.PI / 2, () => endWall(k, 17.4, N, true));
  k.at(19.4, 0, 0.8, -Math.PI / 2, () => k.mat('brick', BRICK).wall(17.4, N + 0.3, []));
  roof(k, 19.4, 43, -7.9, 9.5, N + 0.2, 12.5, 7.5, 8);
  // flat-roofed link with plant
  k.mat('roof', '#b9bab6').box(9.4, 0.15, 17.2, 14.7, 8.5, 0.8);
  if (k.lod < 2) { k.mat('paint', '#d5d6d2'); for (const [x, z, w, d] of [[13, -4, 3, 2.4], [16, 2, 2.6, 4], [13.5, 6, 2, 2]]) k.box(w, 1.1, d, x, 8.65, z); k.mat('paint', '#8c8f90').cylinder(0.4, 1.3, { y: 9.0, seg: 10 }); }
  // rear porch
  k.mat('iron'); for (const x of [6, 12.4, 18.8]) k.box(0.16, 3.6, 0.16, x, 0, -13.7);
  k.mat('seam', '#8e979b').box(14, 0.18, 6.1, 12.4, 3.6, -11);
  // boiler chimney
  k.mat('brick', BRICK).box(1.6, 15, 1.6, -43, 0, -6.4); k.mat('brick', DARK).box(1.9, 0.5, 1.9, -43, 14.4, -6.4); k.mat('paint', '#1b1a19').box(1.0, 0.05, 1.0, -43, 14.91, -6.4);

  // ---- Farmers' Line: green metal shed on iron posts
  for (const [a, b] of [[-53.8, -25.2], [-17.8, 44]]) {
    const L = b - a, cx = (a + b) / 2;
    k.mat('seam', '#64806a'); k.quad([a, 3.55, 18.4], [b, 3.55, 18.4], [b, 4.5, 15.7], [a, 4.5, 15.7]); k.quad([b, 3.55, 13.05], [a, 3.55, 13.05], [a, 4.5, 15.7], [b, 4.5, 15.7]);
    k.mat('paint', '#2f4a39'); k.quad([a, 4.44, 15.7], [b, 4.44, 15.7], [b, 3.49, 18.4], [a, 3.49, 18.4]); k.quad([b, 4.44, 15.7], [a, 4.44, 15.7], [a, 3.49, 13.05], [b, 3.49, 13.05]);
    for (const x of [a, b]) { const t = [[x, 3.55, 18.4], [x, 3.55, 13.05], [x, 4.5, 15.7]]; k.tri(...t); k.tri(t[1], t[0], t[2]); }
    for (const z of [13.05, 18.4]) k.box(L, 0.22, 0.1, cx, 3.38, z);
    if (k.lod < 2) { const n = Math.round(L / 3.9); for (let i = 0; i <= n; i++) { const x = a + 0.2 + (L - 0.4) * i / n; for (const z of [13.4, 17.9]) { k.mat('iron', '#27382d').box(0.14, 3.5, 0.14, x, 0, z); if (k.lod === 0) { const dz = z < 15 ? 0.6 : -0.6; k.tube([[x, 2.75, z], [x, 3.45, z + dz]], 0.035, 5); } } k.mat('iron', '#27382d').box(0.09, 0.14, 5.2, x, 3.4, 15.7); } }
    // stalls under the shed
    if (k.lod === 0) for (let x = a + 3; x < b - 2; x += 6.4) { k.mat('wood', '#7a5a3a').box(2.6, 0.85, 1.0, x, 0, 15.2); for (let i = 0; i < 4; i++) { k.mat('paint', ['#c4432f', '#e39a2d', '#6e9a35', '#d8c04a'][(i + Math.round(x + 60)) % 4]); k.box(0.52, 0.18, 0.7, x - 0.93 + i * 0.62, 0.85, 15.2); } }
  }
  k.light(-35, 3.2, 15.7, { r: 9 }); k.light(0, 3.2, 15.7, { r: 9 }); k.light(25, 3.2, 15.7, { r: 9 });
}
