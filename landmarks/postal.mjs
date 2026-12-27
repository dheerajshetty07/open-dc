import { Kit } from '../src/kit/kit.mjs';
// City Post Office (Graham & Burnham, 1914), now the National Postal Museum: Ionic colonnade on Massachusetts Avenue between two arched pavilions.
export const meta = { name: 'National Postal Museum', lon: -77.00810, lat: 38.89790, front: 207, y: 15.5, glow: 0.45, lod: [200, 750], replaces: ['b13766', 'b3357'],
  clear: [[-46, 40], [46, 34], [40, 58], [-46, 58]],
  info: 'The old City Post Office of 1914, a white granite companion to Union Station and home of the Smithsonian’s National Postal Museum.' };
const GR = '#d6d2c8', GR2 = '#c9c5ba', SASH = '#23262a';
const FOOT = [[-99.4, -56.4], [-45.1, 50.0], [38.0, 50.0], [38.0, 36.7], [45.0, 35.1], [15.0, -114.4], [10.9, -116.2]];
const LOW = -7.5, COLB = 2.5, COLH = 11, ENT = COLB + COLH, ATT = ENT + 2.0, TOP = 19.6;

const win = (x, y, w, h, extra) => ({ x, y: y - LOW, w, h, reveal: 0.4, frame: { mat: 'paint', tint: SASH, w: 0.1 }, mull: [2, 3], ...extra });
// far away: a plain wall with dark window bands
function far(k, len, y0, y1, ys, h) { k.quad([-len / 2, y0, 0], [len / 2, y0, 0], [len / 2, y1, 0], [-len / 2, y1, 0]); k.mat('glass'); for (const y of ys) k.quad([-len / 2 + 1, y, 0.08], [len / 2 - 1, y, 0.08], [len / 2 - 1, y + h, 0.08], [-len / 2 + 1, y + h, 0.08]); }
// entablature, attic cornice and base mouldings along a straight run of length l, wall face at z=0
function bands(k, l, proj = 0) {
  k.mat('granite', GR);
  k.box(l, 0.55, proj + 0.35, 0, ENT, (proj + 0.35) / 2, 'b'); k.box(l, 0.75, proj + 0.2, 0, ENT + 0.55, (proj + 0.2) / 2, 'b'); k.box(l + 0.3, 0.3, proj + 0.75, 0, ENT + 1.3, (proj + 0.75) / 2, 'b'); k.box(l + 0.4, 0.28, proj + 0.95, 0, ENT + 1.6, (proj + 0.95) / 2, 'b');
  k.box(l + 0.2, 0.35, 0.7, 0, TOP - 0.85, 0.35, 'b'); k.box(l, 0.5, 0.25, 0, TOP - 0.5, 0.125, 'b');
  if (k.lod === 0) { const n = Math.floor(l / 0.5); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.5; k.box(0.24, 0.24, 0.24, x, ENT + 1.06, proj + 0.34, 'b'); if (i % 2 === 0) k.box(0.4, 0.22, 0.45, x, TOP - 1.07, 0.23, 'b'); } }
  k.mat('granite', GR2).box(l, COLB - 0.1, 0.3, 0, 0.1, 0.15, 'b'); k.box(l, 0.3, 0.5, 0, COLB - 0.3, 0.25, 'b');
  k.mat('granite', '#aaa69d').box(l, -LOW + 0.1, 0.4, 0, LOW, 0.2, 'b');
}
function bayWindows(n, bw, len) {
  const ops = [];
  for (let i = 0; i < n; i++) { const x = -len / 2 + bw * (i + 0.5), w = Math.min(2.1, bw * 0.55); ops.push(win(x, COLB + 0.8, w, 3.9), win(x, COLB + 6.0, w, 3.9), win(x, ATT + 0.55, w * 0.75, 1.55, { mull: [2, 2] }), win(x, -2.6, w * 0.8, 2.0, { mull: [2, 1] })); }
  return ops;
}
function facade(k, len, { pil = true } = {}) {
  if (k.lod === 2) { k.mat('granite', GR); far(k, len, LOW, TOP, [COLB + 1, COLB + 6, ATT + 0.6], pil ? 3.2 : 3.6); return; }
  const n = Math.max(1, Math.round(len / 3.9)), bw = len / n;
  const ops = len > 3 ? bayWindows(n, bw, len) : [];
  if (k.lod === 1) for (const o of ops) { o.fill = 'dark'; o.tint = '#232c33'; o.arch = false; }
  k.mat('granite', GR).at(0, LOW, 0, () => k.wall(len, TOP - LOW, ops));
  bands(k, len);
  if (k.lod === 2) return;
  k.mat('granite', GR2); for (const o of ops) if (o.y + LOW > 0) k.box(o.w + 0.45, 0.16, 0.22, o.x, o.y + LOW - 0.16, 0.11, 'b');
  if (pil) { k.mat('granite', GR); for (let i = 0; i <= n; i++) { const x = -len / 2 + bw * i; k.box(0.95, COLH - 0.5, 0.28, x, COLB, 0.14, 'b'); k.box(1.25, 0.5, 0.4, x, ENT - 0.5, 0.2, 'b'); k.box(1.15, 0.35, 0.36, x, COLB, 0.18, 'b'); k.box(0.7, TOP - ATT - 0.85, 0.15, x, ATT, 0.075, 'b'); } }
}
function wreath(k, x, y, r, z) { k.mat('granite', GR2); k.at(x, y, z, () => { k.rotX(Math.PI / 2); k.lathe([[r, 0], [r, 0.2], [r * 0.66, 0.28], [r * 0.45, 0.08], [0, 0.18]], { seg: 16 }); }); if (k.lod === 0) for (const s of [1, -1]) { k.tube([[x + s * r, y + r * 0.2, z + 0.1], [x + s * r * 1.9, y - r * 0.1, z + 0.1], [x + s * r * 2.3, y - r * 0.9, z + 0.08]], 0.16, 7); } }
function pavilion(k, lines) {
  const W = 14.4;
  const arch = { x: 0, y: COLB - LOW, w: 4.4, h: 8.2, arch: true, reveal: 1.1, fill: (k2) => { k2.mat('glass'); k2.box(4.4, 6.0, 0.06, 0, 0, 0.02, 'b'); k2.at(0, 6.0, 0.05, () => { k2.rotX(Math.PI / 2); k2.lathe([[2.2, 0], [0, 0]], { a0: Math.PI / 2, a1: Math.PI * 1.5, seg: 20 }); }); k2.mat('bronze', '#33291d'); for (const x of [-2.1, -0.75, 0.75, 2.1]) k2.box(0.14, 4.2, 0.14, x, 0, 0.12); for (const y of [3.0, 4.1, 5.95]) k2.box(4.4, 0.2, 0.16, 0, y, 0.12); if (k2.lod === 0) for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; k2.tube([[0, 6.0, 0.12], [Math.cos(a) * 2.15, 6.0 + Math.sin(a) * 2.15, 0.12]], 0.05, 5); } } };
  const small = [win(-5.4, ATT + 0.55, 0.9, 1.5), win(5.4, ATT + 0.55, 0.9, 1.5)].slice(0, 0);
  k.mat('granite', GR).at(0, LOW, 0, () => { k.wall(W, TOP - LOW, [arch, ...small], { t: 1.2 }); k.trims([arch], { mat: 'granite', tint: GR2, w: 0.55, d: 0.18, sill: false, key: true }); });
  bands(k, W);
  // paired antae and two Ionic columns framing the arch
  k.mat('granite', GR); for (const x of [-6.6, 6.6]) { k.box(1.2, COLH, 0.35, x, COLB, 0.175); k.box(1.5, 0.5, 0.5, x, ENT - 0.5, 0.25); }
  for (const x of [-3.7, 3.7]) k.at(x, COLB, 0.85, () => k.column({ h: COLH, r: 0.62, order: 'ionic' }));
  // carved panel over the arch: eagle and shield
  if (k.lod < 2) { k.mat('granite', GR2).box(4.8, 0.3, 0.3, 0, COLB + 8.9, 0.15); k.ellipsoid(0.55, 0.75, 0.22, { x: 0, y: COLB + 9.9, z: 0.15, seg: 12 }); for (const s of [1, -1]) { k.limb([s * 0.3, COLB + 10.4, 0.15], [s * 2.0, COLB + 10.5, 0.1], 0.3, 0.12, 8); k.limb([s * 0.6, COLB + 9.8, 0.12], [s * 1.9, COLB + 9.4, 0.1], 0.25, 0.1, 8); } k.ellipsoid(0.2, 0.3, 0.2, { x: 0, y: COLB + 10.8, z: 0.3, seg: 8 }); }
  for (const x of [-5.3, 5.3]) wreath(k, x, COLB + 9.8, 0.55, 0.05);
  // attic inscription tablet and medallions
  k.mat('granite', GR2).box(8.2, 2.35, 0.2, 0, ATT + 0.25, 0.1);
  if (k.lod < 2) lines.forEach((s, i) => k.at(0, ATT + 2.25 - i * 0.4, 0.23, () => k.text(s, { size: 0.24, color: '#4c473e' })));
  for (const x of [-5.6, 5.6]) wreath(k, x, ATT + 1.5, 0.75, 0.02);
  k.mat('granite', GR).box(W + 0.3, 0.9, 0.9, 0, TOP, 0); k.box(W + 0.6, 0.25, 1.15, 0, TOP + 0.9, 0);
  // banner
  for (const x of [-5.4, 5.4]) if (k.lod < 2) { k.mat('cloth', '#22285a').box(1.7, 3.2, 0.08, x, 8.0, 0.55); k.mat('cloth', '#c8682c').box(1.7, 2.6, 0.08, x, 5.4, 0.55); ['National', 'Postal', 'Museum'].forEach((s, i) => k.at(x, 10.55 - i * 0.5, 0.61, () => k.text(s, { size: 0.3, color: '#ffffff', font: 'Helvetica, Arial, sans-serif' }))); k.mat('iron').box(1.9, 0.06, 0.1, x, 11.2, 0.55); }
  // entrance steps, bronze lamps and cheek blocks
  k.at(0, 0, 0.3, () => k.mat('granite', '#b7b3aa').steps(9, 16, COLB / 16, 0.34));
  k.mat('granite', GR2); for (const s of [1, -1]) { k.box(1.5, 2.9, 3.0, s * 5.3, -0.3, 1.5); k.box(1.2, 1.3, 3.0, s * 5.3, -0.3, 4.4); if (k.lod < 2) { k.at(s * 5.3, 2.6, 2.2, () => { k.mat('bronze', '#2e3128').cylinder(0.5, 0.25, { seg: 10 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; k.tube([[Math.sin(a) * 0.45, 0.2, Math.cos(a) * 0.45], [Math.sin(a) * 0.3, 1.5, Math.cos(a) * 0.3]], 0.05, 5); } k.lathe([[0.3, 1.4], [0.55, 1.65], [0.55, 1.85], [0.2, 2.0], [0, 2.0]], { seg: 12 }); k.mat('emissive').glow(1); for (let i = 0; i < 7; i++) k.ellipsoid(0.17, 0.17, 0.17, { x: Math.sin(i) * 0.38 * (i ? 1 : 0), z: Math.cos(i) * 0.38 * (i ? 1 : 0), y: i ? 2.1 : 2.4, seg: 8 }); k.glow(0); k.mat('granite', GR2); }); k.light(s * 5.3, 4.8, 2.6, { r: 9 }); } }
  if (k.lod === 0) { k.mat('gold'); for (const x of [-1.6, 1.6]) { k.tube([[x, 0.9, 5.6], [x, 3.45, 0.4]], 0.04, 5); for (const [y, z] of [[0, 5.6], [COLB, 0.4]]) k.box(0.06, 0.95, 0.06, x, y, z); } }
}

export function build(k) {
  // ---- the three other sides, plus the short returns
  const c = [-20, -15];
  for (let i = 0; i < FOOT.length; i++) {
    const a = FOOT[i], b = FOOT[(i + 1) % FOOT.length]; if (i === 1) continue;
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    let nx = -dz / len, nz = dx / len; if (nx * (mx - c[0]) + nz * (mz - c[1]) < 0) { nx = -nx; nz = -nz; }
    k.at(mx, 0, mz, Math.atan2(nx, nz), () => facade(k, len));
  }
  // ---- Massachusetts Avenue front
  k.at(-37.9, 0, 50.5, () => pavilion(k, ['CARRIER OF NEWS AND KNOWLEDGE', 'INSTRUMENT OF TRADE AND INDUSTRY', 'PROMOTER OF MUTUAL ACQUAINTANCE', 'OF PEACE AND OF GOODWILL', 'AMONG MEN AND NATIONS']));
  k.at(30.8, 0, 50.5, () => pavilion(k, ['MESSENGER OF SYMPATHY AND LOVE', 'SERVANT OF PARTED FRIENDS', 'CONSOLER OF THE LONELY', 'BOND OF THE SCATTERED FAMILY', 'ENLARGER OF THE COMMON LIFE']));
  const X0 = -30.7, X1 = 23.6, L = X1 - X0, cx = (X0 + X1) / 2;
  k.at(cx, 0, 48.6, () => {
    facade(k, L, { pil: false });
    k.mat('granite', GR);
    // entablature carried forward on the columns
    k.box(L, 0.55, 1.6, 0, ENT, 0.8); k.box(L, 0.75, 1.45, 0, ENT + 0.55, 0.72); k.box(L, 0.3, 2.0, 0, ENT + 1.3, 1.0); k.box(L, 0.28, 2.2, 0, ENT + 1.6, 1.1);
    k.mat('granite', GR2).box(L, COLB, 1.7, 0, 0, 0.85);
    k.row(14, L / 14, () => k.mat('granite', GR).at(0, COLB, 0.95, () => k.lod === 2 ? k.box(1.0, COLH, 1.0) : k.column({ h: COLH, r: 0.6, order: 'ionic' })));
  });
  // reveals where the recessed centre meets the pavilions
  k.mat('granite', GR); for (const x of [X0 - 0.05, X1 + 0.05]) k.box(0.4, TOP - LOW, 2.0, x, LOW, 49.5);
  // terrace balustrade and planting before the colonnade
  k.mat('granite', GR2); k.balustrade([[X0 + 0.6, 54.6], [X1 - 0.6, 54.6]], { h: 1.0 });
  k.mat('mulch').box(L - 1.6, 0.25, 3.6, cx, 0, 52.4);
  if (k.lod < 2) for (let i = 0; i < 26; i++) { const x = X0 + 1.6 + i * (L - 3.2) / 25; k.mat('hedge').ellipsoid(0.75, 0.55, 0.75, { x, y: 0.6, z: 52.9, seg: 8 }); if (i % 5 === 2) k.mat('hedge', '#2f4a2a').at(x, 0.2, 51.4, () => k.lathe([[0.55, 0], [0.45, 1.2], [0, 3.0]], { seg: 8 })); }
  // ---- roof: parapet, standing-seam attic roof and flat deck
  const inset = (p, d) => p.map((q, i) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length]; const nrm = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z); let n = [-z / l, x / l]; const m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; if (n[0] * (c[0] - m[0]) + n[1] * (c[1] - m[1]) < 0) n = [-n[0], -n[1]]; return n; }; const n0 = nrm(a, q), n1 = nrm(q, b), s = Math.max(0.4, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [q[0] + (n0[0] + n1[0]) / s * d, q[1] + (n0[1] + n1[1]) / s * d]; });
  const P = [[-99.4, -56.4], [-45.1, 49.6], [37.8, 49.6], [37.8, 36.6], [44.6, 35.0], [14.8, -114.2], [10.9, -116]];
  const A = inset(P, 0.4), B = inset(P, 1.6), C = inset(P, 7.5);
  k.mat('roof', '#b9b8b2'); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; const q = (U, yu, V, yv) => { const pts = [[U[i][0], yu, U[i][1]], [U[j][0], yu, U[j][1]], [V[j][0], yv, V[j][1]], [V[i][0], yv, V[i][1]]]; const mx = (U[i][0] + U[j][0]) / 2 - c[0], mz = (U[i][1] + U[j][1]) / 2 - c[1]; const e1 = [pts[1][0] - pts[0][0], 0, pts[1][2] - pts[0][2]]; const e2 = [pts[2][0] - pts[0][0], yv - yu, pts[2][2] - pts[0][2]]; const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (n[1] > 0.001 || n[0] * mx + n[2] * mz > 0) k.quad(...pts); else k.quad(pts[3], pts[2], pts[1], pts[0]); }; k.mat('roof', '#b9b8b2'); q(P, TOP, B, TOP + 0.02); k.mat('seam', '#66797a'); q(B, TOP, C, 22.9); }
  k.mat('roof', '#d6d6d2').prism(C, 22.8, 22.9, { walls: false });
  // skylight and plant on the deck
  k.mat('glass', '#2b3438'); k.at(-17.5, 22.9, -9, 0.12, () => { k.box(34, 0.5, 13, 0, 0, 0); k.hip(34, 13, 1.8, { over: 0 }); });
  k.mat('paint', '#8d8f8c'); for (const [x, z, w, d] of [[-42, -52, 18, 12], [-18, -52, 7, 10], [-24, 14, 6, 8]]) k.box(w, 1.6, d, x, 22.9, z);
  k.at(cx, TOP, 47.5, () => k.flag(15, { w: 3.4 }));
  k.light(-15, 1, 53, { r: 16 }); k.light(10, 1, 53, { r: 16 });
}
