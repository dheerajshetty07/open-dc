import { Kit } from '../src/kit/kit.mjs';
// St. Aloysius Gonzaga Church (Benedict Sestini SJ, 1859): red-brick temple front on North Capitol Street with its clock tower to the north.
export const meta = { name: 'St. Aloysius Church', lon: -77.00973, lat: 38.90152, front: 90, glow: 0.35, lod: [200, 750], replaces: ['b28681'],
  clear: [[-8, -18], [21, -18], [21, 42], [-8, 42]],
  info: 'St. Aloysius Church of 1859, the Jesuit parish beside Gonzaga College High School, known for its red-brick clock tower.' };
const BRICK = '#97482e', DEEP = '#7c3624', STONE = '#d3ccbd', SASH = '#d9d2c2';
const X0 = -7, X1 = 14.8, CX = 3.9, W = X1 - X0, ZF = 35.8, ZB = -16.5, BASE = 3.2, EAVE = 19.4, APEX = 24.6, LOW = -2;
const stained = { frame: { mat: 'paint', tint: SASH, w: 0.14 }, mull: [3, 5], tint: '#2b2f3c' };

function cornice(k, len) {
  k.mat('brick', DEEP).box(len, 0.9, 0.22, 0, EAVE - 1.9, 0.11, 'b');
  k.mat('limestone', '#9a7a64').box(len, 0.22, 0.4, 0, EAVE - 2.1, 0.2, 'b');
  k.mat('brick', BRICK).box(len + 0.3, 0.45, 0.6, 0, EAVE - 0.7, 0.3, 'b'); k.mat('paint', '#8a5a48').box(len + 0.6, 0.3, 0.95, 0, EAVE - 0.25, 0.42, 'b');
  if (k.lod === 0) { k.mat('brick', BRICK); const n = Math.floor(len / 0.55); for (let i = 0; i < n; i++) k.box(0.26, 0.3, 0.42, (i - (n - 1) / 2) * 0.55, EAVE - 1.0, 0.21, 'b'); }
}
function side(k, len) {
  const n = 7, bw = len / n, ops = [];
  for (let i = 0; i < n; i++) { const x = -len / 2 + bw * (i + 0.5); ops.push({ x, y: BASE + 2.6 - LOW, w: 2.1, h: 9.8, arch: true, ...stained }, { x, y: 0.5 - LOW, w: 1.6, h: 1.9, arch: 'seg', frame: { mat: 'paint', tint: SASH, w: 0.1 }, mull: [2, 2] }); }
  k.mat('brick', BRICK).at(0, LOW, 0, () => k.wall(len, EAVE - LOW, ops));
  k.mat('limestone', STONE).box(len, 0.35, 0.3, 0, BASE - 0.35, 0.15, 'b');
  cornice(k, len);
  if (k.lod === 2) return;
  k.mat('brick', BRICK); for (let i = 0; i <= n; i++) k.box(1.0, EAVE - 2.0 - BASE, 0.32, -len / 2 + bw * i, BASE, 0.16, 'b');
  k.mat('limestone', STONE); for (const o of ops) k.box(o.w + 0.3, 0.16, 0.25, o.x, o.y + LOW - 0.16, 0.12, 'b');
  k.trims(ops.filter(o => o.h > 5), { mat: 'brick', tint: DEEP, w: 0.28, d: 0.1, sill: false, key: false });
}
export function build(k) {
  const L = k.lod, len = ZF - ZB;
  // ---- nave
  k.at(X1, 0, (ZF + ZB) / 2, Math.PI / 2, () => side(k, len));
  k.at(X0, 0, (ZF + ZB) / 2, -Math.PI / 2, () => side(k, len));
  k.at(CX, 0, ZB, Math.PI, () => { k.mat('brick', BRICK).at(0, LOW, 0, () => k.wall(W, EAVE - LOW, [])); cornice(k, W); k.mat('brick', BRICK).tri([-W / 2, EAVE, 0], [W / 2, EAVE, 0], [0, APEX, 0]); });
  k.mat('slate', '#737a80'); const R = APEX + 0.15, o = 0.55, ye = EAVE + 0.02;
  k.quad([X1 + o, ye, ZF + 0.3], [X1 + o, ye, ZB - 0.3], [CX, R, ZB - 0.3], [CX, R, ZF + 0.3]); k.quad([X0 - o, ye, ZB - 0.3], [X0 - o, ye, ZF + 0.3], [CX, R, ZF + 0.3], [CX, R, ZB - 0.3]);
  // ---- temple front
  k.at(CX, 0, ZF, () => {
    const bays = [-6, 0, 6], ops = [];
    for (const x of bays) ops.push({ x, y: BASE + 7.0 - LOW, w: 2.7, h: 6.4, arch: true, ...stained }, { x, y: BASE - LOW, w: 2.5, h: 4.9, arch: true, reveal: 0.6, fill: 'door' });
    k.mat('brick', BRICK).at(0, LOW, 0, () => k.wall(W, EAVE - LOW, ops));
    k.mat('limestone', STONE); if (L < 2) for (const x of bays) k.box(3.1, 0.22, 0.35, x, BASE + 6.78, 0.17, 'b');
    k.trims(ops.map(q => ({ ...q, y: q.y + LOW, _ys: q._ys === undefined ? undefined : q._ys + LOW })), { mat: 'brick', tint: DEEP, w: 0.32, d: 0.12, sill: false, key: false });
    if (L < 2) { k.mat('brick', DEEP); for (const x of bays) k.box(2.9, 0.75, 0.1, x, BASE + 5.5, 0.05, 'b'); }
    // four giant engaged brick columns with stone bases and capitals
    for (const x of [-9.7, -3, 3, 9.7]) {
      k.mat('brick', BRICK).box(1.9, BASE - LOW + 0.4, 1.1, x, LOW, 0.55);
      k.mat('limestone', STONE).box(2.15, 0.35, 1.35, x, BASE + 0.4, 0.62); k.at(x, 0, 0.3, () => { k.lathe([[0.95, BASE + 0.75], [0.8, BASE + 1.2]], { seg: 20 }); k.mat('brick', BRICK).lathe([[0.72, BASE + 1.2], [0.6, EAVE - 3.0]], { seg: 20 }); k.mat('limestone', '#b08f78').lathe([[0.62, EAVE - 3.0], [0.75, EAVE - 2.8], [0.68, EAVE - 2.65], [0.95, EAVE - 2.3]], { seg: 20 }); });
      k.box(1.95, 0.25, 1.35, x, EAVE - 2.32, 0.62);
    }
    cornice(k, W);
    // pediment with oculus and cross
    k.mat('brick', BRICK).tri([-W / 2, EAVE, 0.05], [W / 2, EAVE, 0.05], [0, APEX, 0.05]);
    const ang = Math.atan2(APEX - EAVE, W / 2), rl = Math.hypot(W / 2 + 0.6, (APEX - EAVE) * (1 + 1.2 / W));
    k.mat('paint', '#8a5a48'); for (const s of [1, -1]) k.at(s * (W / 4 + 0.15), (EAVE + APEX) / 2, 0.35, () => { k.rotZ(-s * ang); k.box(rl, 0.4, 0.95, 0, -0.05, 0); if (L === 0) { const n = Math.floor(rl / 0.55); for (let i = 1; i < n - 1; i++) k.box(0.24, 0.28, 0.4, (i - (n - 1) / 2) * 0.55, -0.33, -0.1); } });
    k.at(0, EAVE + 1.9, 0.08, () => { k.rotX(Math.PI / 2); k.mat('glass').lathe([[0.8, 0], [0, 0]], { seg: 24 }); k.mat('limestone', STONE).lathe([[1.12, 0], [1.12, 0.18], [0.8, 0.18], [0.8, 0]], { seg: 24, smooth: false }); });
    k.mat('limestone', STONE).box(1.2, 0.8, 1.0, 0, APEX - 0.1, 0.35); k.box(0.3, 2.2, 0.3, 0, APEX + 0.7, 0.35); k.box(1.3, 0.3, 0.3, 0, APEX + 2.0, 0.35);
    // raised porch: stone terrace, twin flights and balustrades
    k.mat('limestone', STONE).box(14, BASE - LOW, 2.6, 0, LOW, 1.3); k.box(14.4, 0.25, 2.8, 0, BASE - 0.25, 1.4);
    k.mat('paint', '#3a2b20').box(1.4, 2.1, 0.1, 0, 0, 2.63);
    for (const s of [1, -1]) {
      k.mat('granite', '#bdb8ad'); for (let i = 0; i < 20; i++) k.box(0.3, BASE - i * 0.16 - LOW, 2.3, s * (2.2 + i * 0.3 + 0.15), LOW, 3.75);
      k.mat('limestone', STONE).box(0.6, 1.0 - LOW, 0.6, s * 8.45, LOW, 4.9);
      if (L < 2) k.tube([[s * 2.2, BASE + 0.95, 4.82], [s * 8.2, 0.95, 4.82]], 0.09, 6);
      if (L === 0) for (let i = 0; i < 19; i++) k.box(0.1, 0.95, 0.1, s * (2.35 + i * 0.31), BASE - i * 0.165 - 0.05, 4.82);
    }
    k.mat('limestone', STONE).box(4.4, BASE - LOW, 2.4, 0, LOW, 3.75);
    if (L < 2) { k.at(0, BASE, 0, () => { k.balustrade([[-2.2, 4.8], [2.2, 4.8]], { h: 1.0 }); }); }
    for (const x of [-8.5, 8.5]) { k.mat('emissive').glow(0.9).box(0.35, 0.5, 0.35, x, 1.4, 4.9); k.glow(0); }
    k.light(0, 5, 6, { r: 16 });
  });
  // ---- clock tower, north of the sanctuary end
  k.at(17.3, 0, -10.6, () => {
    k.mat('brick', BRICK).box(4.8, 28 - LOW, 4.8, 0, LOW, 0);
    k.sides(4.8, 4.8, () => {
      k.mat('brick', DEEP); if (L < 2) { for (const x of [-2.05, 2.05]) k.box(0.7, 27.5, 0.22, x, 0, 0.11, 'b'); for (const y of [8, 16, 22.3]) k.box(5.0, 0.4, 0.34, 0, y, 0.17, 'b'); for (const y of [4.5, 11.5, 18.5]) { k.mat('paint', '#1f2226').box(0.8, 2.0, 0.08, 0, y, 0.02, 'b'); k.mat('limestone', STONE).box(1.1, 0.18, 0.2, 0, y - 0.18, 0.1, 'b'); k.box(1.1, 0.25, 0.14, 0, y + 2.0, 0.07, 'b'); } }
      // clock face
      k.at(0, 25.1, 0.1, () => { k.rotX(Math.PI / 2); k.mat('paint', '#f1eee4').glow(0.5).lathe([[1.4, 0.02], [0, 0.02]], { seg: 28 }); k.glow(0); k.mat('limestone', STONE).lathe([[1.7, 0], [1.7, 0.16], [1.4, 0.16], [1.4, 0]], { seg: 28, smooth: false }); });
      if (L === 0) { k.mat('iron'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.box(0.08, 0.2, 0.03, Math.sin(a) * 1.15, 25.0 + Math.cos(a) * 1.15, 0.16); } k.tube([[0, 25.1, 0.18], [-0.5, 25.45, 0.18]], 0.06, 5); k.tube([[0, 25.1, 0.19], [0.45, 26.0, 0.19]], 0.045, 5); }
      k.mat('paint', '#8a5a48').box(5.3, 0.45, 0.6, 0, 27.6, 0.0, 'b');
      // open belfry with stone-trimmed arch
      const a = { x: 0, y: 0.5, w: 1.9, h: 4.2, arch: true, fill: 'void' };
      k.mat('limestone', '#b9aa98').at(0, 28, -0.45, () => { k.wall(3.9, 5.4, [a], { t: 0.45, back: true }); k.trims([a], { mat: 'limestone', tint: STONE, w: 0.25, d: 0.1, sill: true }); if (L < 2) { k.mat('limestone', STONE); for (const x of [-1.6, 1.6]) k.at(x, 0, 0.15, () => k.column({ h: 5.2, r: 0.18, order: 'tuscan', flutes: false })); } });
      k.mat('limestone', STONE).box(4.5, 0.5, 0.45, 0, 33.3, -0.35);
      k.mat('limestone', STONE); k.tri([-1.5, 33.8, -0.25], [1.5, 33.8, -0.25], [0, 35.0, -0.25]);
    });
    k.mat('paint', '#4a3d35').box(3.6, 0.2, 3.6, 0, 28, 0);
    k.mat('bronze').at(0, 29.6, 0, () => k.lathe([[0.85, 0], [0.75, 0.2], [0.5, 0.9], [0.3, 1.2], [0, 1.25]], { seg: 16 }));
    k.mat('limestone', STONE).box(3.7, 0.3, 3.7, 0, 33.8, 0);
    k.mat('copper', '#7fae9b').at(0, 34.1, 0, () => { k.lathe([[1.9, 0], [1.6, 0.25], [1.3, 0.3], [0.35, 4.6], [0, 4.6]], { seg: 8, smooth: false }); k.ellipsoid(0.32, 0.32, 0.32, { y: 4.8, seg: 8 }); });
    k.mat('gold').box(0.16, 1.9, 0.16, 0, 39.0, 0); k.box(0.95, 0.16, 0.16, 0, 40.2, 0);
    k.light(0, 2, 5, { r: 8 });
  });
}
