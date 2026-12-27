import { Kit } from '../src/kit/kit.mjs';

export const meta = {
  name: 'National Air and Space Museum', lon: -77.01990, lat: 38.88810, front: 0, replaces: ['b1282', 'b1296'], glow: 0.35, lod: [260, 900],
  clear: [[-115, -36], [104, -36], [104, 44], [18, 44], [18, 58], [-22, 58], [-22, 44], [-115, 44]],
  info: 'HOK’s 1976 museum, renovated 2018-2026: four windowless blocks of Tennessee marble linked by three glass halls of air and spacecraft.',
};

const MARBLE = '#e4d8cc', MARBLE2 = '#d6c8bc', H = 25.1;

export function build(k) {
  const L = k.lod;
  // thin recessed-looking joint lines that read the big marble panels
  const joints = (w, levels = [4.4, 9.2, 14, 18.8, 23.2]) => { if (L > 1) return; k.keep(() => { k.mat('marble', '#c4b6aa').solid(false); for (const y of levels) k.box(w - 0.1, 0.07, 0.05, 0, y, 0.025, 'bd'); const n = Math.round(w / 3.1); if (L === 0) for (let i = 1; i < n; i++) k.box(0.05, H - 0.8, 0.04, -w / 2 + w * i / n, 0.3, 0.02, 'bd'); }); };

  // ---------- four marble blocks (surveyed outlines)
  const A = [[-110.3, -28.3], [-82.6, -28.9], [-82.6, 40.4], [-109.5, 40.4], [-109.7, 16.8], [-101, 16.8], [-101, -4.6], [-110.2, -4.6]];
  const B = [[-48.8, -29.3], [-23.3, -29.7], [-22.3, 39.3], [-48.8, 39.7]];
  const C = [[11.6, -30.4], [37.4, -30.6], [38.3, 37.8], [12.7, 38.3]];
  const D = [[72.5, -31.3], [98.4, -31.7], [98.9, -5.8], [87, -5.6], [87, 11], [99.1, 11.1], [99.6, 37.1], [73.6, 37.5]];
  for (const O of [A, B, C, D]) {
    k.mat('marble', MARBLE); k.prism(O, -1.6, H, { top: false });
    k.mat('granite', '#9d9690'); k.sweep([[0.02, -1.6], [0.14, -1.6], [0.14, 0.55], [0.02, 0.6]], O);
    k.mat('marble', MARBLE2); k.sweep([[0.02, H - 0.45], [0.1, H - 0.4], [0.1, H], [-0.45, H], [-0.45, H - 0.7]], O);
    k.mat('roof', '#d9d8d4'); k.prism(O, H - 1.1, H - 0.7, { walls: false });
    // joints on each long face
    const P = Kit.ccw(O);
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < 7) continue; k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(-dz, dx), () => joints(len)); }
  }
  // rooftop plant and the west block's skylight
  k.mat('paint', '#b9bab8'); k.at(-37, H - 0.7, 3, () => { k.box(5, 1.2, 12); k.box(3, 2, 3, 0, 0, -1); });
  // end recesses: tall strip windows in the notches of the two end blocks
  for (const [x, z, a, w] of [[-101, 6.1, -Math.PI / 2, 20], [87, 2.7, Math.PI / 2, 15.4]]) k.at(x, 0, z, a, () => {
    k.mat('glass', '#263038'); k.box(w - 1.6, 20.5, 0.08, 0, 1.2, 0.05, 'bd');
    k.mat('paint', '#c9c6c0'); const n = Math.round(w / 2.2); for (let i = 0; i <= n; i++) k.box(0.12, 20.5, 0.14, -(w - 1.6) / 2 + (w - 1.6) * i / n, 1.2, 0.09, 'bd'); for (let y = 1.2; y <= 21.8; y += 3.4) k.box(w - 1.6, 0.14, 0.16, 0, y, 0.1, 'bd');
  });

  // ---------- three glass atria on the Mall side
  const curtain = (w, h, cols, rows) => { // in a frame whose +z faces out
    k.mat('glass', '#34464f'); k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]);
    if (L > 1) return;
    k.mat('paint', '#d7d8d6'); k.solid(false);
    for (let i = 0; i <= cols; i++) k.box(i % 4 === 0 ? 0.24 : 0.09, h, i % 4 === 0 ? 0.3 : 0.16, -w / 2 + w * i / cols, 0, 0.08, 'bd');
    for (let j = 1; j <= rows; j++) k.box(w, 0.1, 0.18, 0, h * j / rows - 0.05, 0.09, 'bd');
    k.solid(true);
  };
  const bays = [[-82.6, -48.8], [-22.8, 12.4], [37.9, 73.3]];
  bays.forEach(([x0, x1], bi) => {
    const w = x1 - x0, cx = (x0 + x1) / 2, zf = 33.4, zb = -3, yb = 23.4, yf = 22.4;
    // north curtain wall
    k.at(cx, 0, zf, () => curtain(w, yf, 16, 6));
    k.mat('paint', '#e3e3e0'); k.box(w, 0.55, 0.6, cx, yf - 0.15, zf);
    // sloping glazed roof
    k.mat('glass', '#2c3a44'); k.quad([x0, yf, zf], [x1, yf, zf], [x1, yb, zb], [x0, yb, zb]);
    if (L < 2) {
      k.mat('paint', '#8f969a'); k.solid(false);
      const n = L ? 8 : 16, rise = yb - yf, len = zf - zb;
      for (let i = 1; i < n; i++) { const x = x0 + w * i / n, t = i % 4 === 0 ? 0.14 : 0.06; k.quad([x - t, yf + 0.08, zf], [x + t, yf + 0.08, zf], [x + t, yb + 0.08, zb], [x - t, yb + 0.08, zb]); }
      for (let j = 1; j < 9; j++) { const t = j / 9, z = zf - len * t, y = yf + rise * t + 0.1; k.quad([x0, y, z + 0.1], [x1, y, z + 0.1], [x1, y, z - 0.1], [x0, y, z - 0.1]); }
      k.solid(true);
    }
    // glazed clerestory strip between the atrium roof and the south bay
    k.mat('marble', MARBLE); k.box(w, yb + 0.4, 7.2, cx, -1.5, -6.6);
    k.mat('roof', '#d9d8d4'); k.box(w, 0.2, 7.4, cx, yb - 1.05, -6.6);
    // ---- Independence Avenue side: stepped marble bay with a projecting centre and glass slots beside the blocks
    k.mat('marble', MARBLE2); k.box(w, 21.3, 0.5, cx, -1.5, -24.4);
    k.mat('marble', MARBLE); k.box(w, 1.5 + 19.8, 14.4, cx, -1.5, -17.2);
    const pw = w - 12; k.box(pw, 1.5 + 19.8, 5.4, cx, -1.5, -27);
    k.mat('roof', '#cfcdc8'); k.box(pw - 0.8, 0.25, 4.8, cx, 19.8, -27);
    k.mat('marble', MARBLE2); k.sweep([[0, 19.3], [0.1, 19.4], [0.1, 20.05], [-0.4, 20.05]], Kit.rect(pw, 5.4, cx, -27));
    k.at(cx, 0, -29.75, Math.PI, () => {
      joints(pw, [4.4, 9.2, 14]);
      if (bi === 1) { // Independence Avenue entrance in the middle bay
        k.mat('glass', '#22303a'); k.box(15, 5, 0.1, 0, 0, 0.06, 'bd'); k.mat('paint', '#c9cbca'); for (let i = 0; i <= 8; i++) k.box(0.14, 5, 0.18, -7.5 + i * 15 / 8, 0, 0.1, 'bd'); k.box(15, 0.14, 0.2, 0, 2.7, 0.1, 'bd');
        k.mat('marble', MARBLE2); k.box(18, 0.7, 2.6, 0, 5, 1.3);
        k.at(0, 8.2, 0.1, () => k.text('NATIONAL AIR AND SPACE MUSEUM', { size: 0.75, color: '#4b443e', font: 'sans-serif', spacing: 0.08 }));
      } else { k.mat('glass', '#26333d'); k.box(pw - 3, 1.5, 0.06, 0, 2.2, 0.04, 'bd'); }
    });
    for (const s of [-1, 1]) k.at(cx + s * (w / 2 - 3), 0, -24.72, Math.PI, () => curtain(6, 19.4, 4, 6));
  });

  // ---------- low terrace on the Mall side, planters and steps
  k.mat('granite', '#b9aea2');
  for (const [x, w] of [[-66, 33], [55.5, 34]]) { k.box(w, 2.4, 6, x, -1.9, 37); k.mat('hedge'); k.box(w - 2, 0.6, 3.6, x, 0.5, 37.4); k.mat('granite', '#b9aea2'); }
  k.mat('granite', '#c2b8ab'); k.box(228, 2.6, 2, -5.3, -2.75, 46.8);
  for (const [x, w] of [[-66, 82], [56, 80]]) k.box(w, 1.4, 1.2, x, -1.3, 50);

  // ---------- new north entrance: glass vestibule under a sharp white canopy
  const vest = [[-13, 33.4], [-10.5, 45], [-3, 47.2], [7, 44.6], [9.5, 33.4]];
  k.mat('glass', '#40545e'); k.prism(vest, -0.3, 6.4, { top: false });
  if (L < 2) { k.mat('paint', '#dfe1e0'); for (let i = 1; i < 4; i++) { const a = vest[i], b = vest[i + 1] || a, p = vest[i]; const q = vest[i - 1]; const len = Math.hypot(p[0] - q[0], p[1] - q[1]), n = Math.max(2, Math.round(len / 1.7)); for (let j = 0; j <= n; j++) k.box(0.12, 6.4, 0.12, q[0] + (p[0] - q[0]) * j / n, -0.3, q[1] + (p[1] - q[1]) * j / n); } for (let i = 0; i < 4; i++) k.tube([[vest[i][0], 3.2, vest[i][1]], [vest[i + 1][0], 3.2, vest[i + 1][1]]], 0.07, 5); }
  // entrance doors on the two prow faces
  for (const [x, z, a] of [[-6.75, 46.1, -0.285], [2, 45.9, 0.254]]) k.at(x, -0.1, z + 0.06, a, () => {
    k.mat('paint', '#c6c9ca'); for (let i = 0; i <= 4; i++) k.box(0.1, 2.7, 0.14, -2.6 + i * 1.3, 0, 0); k.box(5.3, 0.14, 0.16, 0, 2.7, 0);
    k.mat('paint', '#9a9ea0'); for (let i = 0; i < 4; i++) k.box(0.05, 0.7, 0.08, -1.95 + i * 1.3 + (i % 2 ? -0.45 : 0.45), 0.9, 0.08);
  });
  // canopy: a thin wing whose edge undulates, rising to a prow
  const back = [], front = [];
  const Z = [[-30, 40.5], [-22, 40], [-13, 43], [-6, 49.5], [0, 52.5], [7, 49], [13, 45.5], [20, 46.5]];
  const Y = [8.6, 7.6, 7.2, 8.0, 9.2, 7.8, 7.2, 8.2];
  Z.forEach(([x, z], i) => { front.push([x, Y[i], z]); back.push([x * 0.9 - 0.5, 7.4, 33.5]); });
  k.mat('paint', '#eeeeea');
  for (let i = 0; i < Z.length - 1; i++) {
    const a = back[i], b = back[i + 1], c = front[i + 1], d = front[i], dn = p => [p[0], p[1] - 0.5, p[2]];
    k.quad(d, c, b, a); k.quad(dn(a), dn(b), dn(c), dn(d)); k.quad(dn(d), dn(c), c, d);
    if (i === 0) k.quad(dn(a), dn(d), d, a); if (i === Z.length - 2) k.quad(dn(c), dn(b), b, c);
  }
  for (const x of [-20, 14]) k.limb([x, 0, 40], [x * 0.96, 7.1, 39.5], 0.22, 0.16, 10);
  // lettering on the Mall front
  for (const [x, t] of [[-35.6, 'NATIONAL AIR AND SPACE MUSEUM'], [25.4, 'SMITHSONIAN INSTITUTION']]) k.at(x, 4.9, x < 0 ? 39.62 : 38.2, x < 0 ? 0.015 : 0.02, () => k.text(t, { size: 0.78, color: '#4b443e', font: 'sans-serif', spacing: 0.07 }));

  // ---------- Ad Astra: Richard Lippold's needle of stars at the Mall entrance
  k.at(-1, 0, 56.5, () => {
    k.mat('granite', '#6f6a66'); k.box(3.2, 1.6, 3.2, 0, -1.3, 0);
    k.mat('gold', '#d9b65a');
    for (const a of [0, 2.094, 4.189]) k.limb([0.55 * Math.sin(a), 0.3, 0.55 * Math.cos(a)], [0.05 * Math.sin(a), 29, 0.05 * Math.cos(a)], 0.2, 0.05, 6);
    k.limb([0, 0.3, 0], [0, 32, 0], 0.12, 0.04, 6);
    // star cluster near the top
    const c = [0, 29, 0], dirs = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) if (i || j || l) dirs.push([i, j, l]);
    dirs.forEach(([i, j, l], n) => { const d = Math.hypot(i, j, l), r = n % 2 ? 3.4 : 2.2; k.limb(c, [c[0] + r * i / d, c[1] + r * j / d, c[2] + r * l / d], 0.09, 0.012, 4); });
    k.light(0, 0.5, 2, { r: 12 });
  });
  // ---------- Continuum: Charles Perry's bronze ring at the south doors
  k.at(0, 0, -36, () => {
    k.mat('granite', '#a39c94'); k.box(3, 2.6, 3, 0, -1.5, 0);
    k.mat('gold', '#b98e44'); const n = 48; const pt = (i, off) => { const a = i / n * Math.PI * 2, tw = a * 1.5; const R = 2.3 + off * Math.cos(tw); return [R * Math.sin(a), 3.6 + R * Math.cos(a) * 0.95, off * Math.sin(tw)]; };
    for (let i = 0; i < n; i++) { k.quad(pt(i, -0.5), pt(i, 0.5), pt(i + 1, 0.5), pt(i + 1, -0.5)); k.quad(pt(i + 1, -0.5), pt(i + 1, 0.5), pt(i, 0.5), pt(i, -0.5)); }
  });
  // flags and night lighting
  for (const x of [-30, 17]) k.at(x, -0.5, 52, () => k.flag(13));
  for (const x of [-96, -66, -36, 25, 55, 86]) k.light(x, 0.5, 43, { r: 18, s: 0.8 });
  for (const x of [-60, -5, 55]) k.light(x, 0.5, -36, { r: 18, s: 0.7 });
}
