// Capital One Arena (1997), F Street and 7th Street NW. Local frame: front (+z) is 7th Street, +x is F Street, -z is 6th Street.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Capital One Arena', lon: -77.02090, lat: 38.89810, front: 270, replaces: ['b3231'], glow: 0.55, lod: [220, 900],
  info: 'Home of the Capitals and Wizards since 1997, built over the Gallery Place Metro station in Chinatown.' };

const PRE = '#c9b99d', BRICK = '#9a6450', METAL = '#8b9296', DARK = '#22262b', GLASS = '#3a515c', RED = '#b3132b', NAVY = '#0c2340';

export function build(k) {
  const L = k.lod;
  // ---- outline
  const arcF = [], arcB = [], N = L ? 8 : 20;
  for (let i = 0; i <= N; i++) { const x = 34 - 78 * i / N; arcF.push([x, 63 + 14.6 * Math.max(0, 1 - ((x + 5) / 39) ** 2)]); }
  for (let i = 0; i <= N; i++) { const x = -40 + 76 * i / N; arcB.push([x, -57.5 - 11 * Math.max(0, 1 - ((x + 2) / 38) ** 2)]); }
  const main = [[-66.6, -57.5], ...arcB, [46, -57.5], [46, -19], [58.4, -19], [58.4, 26], [46, 26], [46, 63], ...arcF, [-44, 63], [-44, 45], [-66.6, 45]];
  const block = (pts, h, tint = PRE, mat = 'precast') => { k.mat(mat, tint).prism(pts, -1.5, h, { top: false }); k.mat('roof', '#d8d8d4').prism(pts, h - 0.6, h - 0.5, { walls: false }); if (L < 2) k.mat('precast', '#d6cbb5').sweep([[0.02, h - 0.55], [0.22, h - 0.45], [0.22, h + 0.25], [-0.35, h + 0.25], [-0.35, h - 0.55]], pts); };
  block(main, 27.4, '#bdb4a4');
  const R = (x0, x1, z0, z1) => Kit.rect(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2);
  block(R(-65.8, -25.6, 44.9, 74.9), 21.7, BRICK, 'brick');
  block(R(36.2, 71.3, 26, 77.6), 24.4, BRICK, 'brick');
  block(R(20, 36.1, 62.5, 74.6), 21, BRICK, 'brick');
  block(R(46.2, 71.4, -70.3, -19), 24.6, BRICK, 'brick');
  block(R(-61, -16, -67.6, -57.4), 21.6, BRICK, 'brick');
  block(R(9, 46.1, -66.9, -57.4), 21.2, BRICK, 'brick');
  block(R(-70.6, -66.5, -18.6, 25.4), 26.5);
  // ---- arched central roof
  const ry = x => 35.2 - 7.4 * ((x + 4) / 62.4) ** 2, n = L ? 8 : 24;
  for (let i = 0; i < n; i++) {
    const a = -66.4 + 124.8 * i / n, b = -66.4 + 124.8 * (i + 1) / n;
    k.mat('roof', '#e4e5e3').quad([a, ry(a), 33.4], [b, ry(b), 33.4], [b, ry(b), -25.7], [a, ry(a), -25.7]);
    k.mat('seam', METAL); k.quad([a, 26.8, 33.4], [b, 26.8, 33.4], [b, ry(b), 33.4], [a, ry(a), 33.4]); k.quad([b, 26.8, -25.7], [a, 26.8, -25.7], [a, ry(a), -25.7], [b, ry(b), -25.7]);
    if (L < 2) { k.mat('paint', '#b9bcbc'); k.limb([a, ry(a) + 0.05, 33.4], [b, ry(b) + 0.05, 33.4], 0.3, 0.3, 6); k.limb([a, ry(a) + 0.05, -25.7], [b, ry(b) + 0.05, -25.7], 0.3, 0.3, 6); }
  }
  k.mat('seam', METAL); for (const x of [-66.4, 58.4]) { const z0 = -25.7, z1 = 33.4, y = ry(x); if (x < 0) k.quad([x, 26.8, z0], [x, 26.8, z1], [x, y, z1], [x, y, z0]); else k.quad([x, 26.8, z1], [x, 26.8, z0], [x, y, z0], [x, y, z1]); }
  if (L < 2) { k.mat('paint', '#b7b9b8'); for (const [x, z] of [[-55, -48], [52, -48], [52, 48], [50, 55]]) k.box(5, 1.8, 4.5, x > 45 ? 41 : x, 26.8, z); }

  // ---- facade helpers (drawn in a frame whose +z faces out)
  const face = (x, z, ry_, fn) => k.at(x, 0, z, ry_, fn);
  const shopfront = (w, sign) => {
    const c = Math.max(1, Math.round(w / 4.6)), m = w / c;
    k.mat('granite', '#8f887e').box(w, 0.5, 0.25, 0, -0.1, 0.1);
    for (let i = 0; i < c; i++) { const x = -w / 2 + m * (i + 0.5);
      k.mat('glass', '#4a5a5e').glow(0.9).box(m - 0.6, 3.7, 0.08, x, 0.4, 0.05, 'b'); k.glow(0.55);
      if (L < 2) { k.mat('paint', DARK); for (const d of [-m / 2 + 0.35, 0, m / 2 - 0.35]) k.box(0.09, 3.7, 0.1, x + d, 0.4, 0.12, 'b'); k.box(m - 0.6, 0.1, 0.1, x, 3.0, 0.12, 'b'); k.mat('precast', PRE).box(0.55, 5.0, 0.4, x - m / 2, 0, 0.18); }
    }
    k.mat('paint', DARK).box(w, 0.9, 0.3, 0, 4.2, 0.13);
    if (L < 2) { k.mat('precast', '#d6cbb5').box(w + 0.1, 0.45, 0.45, 0, 5.1, 0.2); if (sign) sign.forEach((s, i) => { const x = -w / 2 + w * (i + 0.5) / sign.length; k.at(x, 4.65, 0.44, () => k.text(s, { size: 0.45, font: 'sans-serif', color: '#f1ede4', emissive: 0.8 })); }); }
  };
  const windows = (w, y, h, ww = 2.4, step = 4.6) => {
    if (L === 2) { k.mat('glass', GLASS).box(w - 2, h, 0.06, 0, y, 0.04, 'b'); return; }
    const c = Math.max(1, Math.floor((w - 1) / step));
    for (let i = 0; i < c; i++) { const x = (i - (c - 1) / 2) * step; k.mat('glass', GLASS).glow(0.25 + 0.3 * (i % 3 === 0)).box(ww, h, 0.06, x, y, 0.04, 'b'); k.glow(0.55); k.mat('paint', DARK).box(0.08, h, 0.06, x, y, 0.09, 'b'); k.box(ww, 0.08, 0.06, x, y + h * 0.55, 0.09, 'b'); k.mat('precast', '#d6cbb5').box(ww + 0.4, 0.22, 0.22, x, y - 0.22, 0.1, 'b'); k.box(ww + 0.4, 0.35, 0.18, x, y + h, 0.08, 'b'); }
  };
  const band = (w, y, h = 0.5) => k.mat('precast', '#d6cbb5').box(w, h, 0.2, 0, y, 0.08, 'b');
  const brickBay = (w, h, sign) => { shopfront(w, sign); windows(w, 7.0, 3.4); windows(w, 12.4, 3.4); windows(w, 17.6, Math.min(2.2, h - 19.3), 1.6, 3.4); band(w, 11.3); band(w, 16.6); };
  /** big LED video board */
  const screen = (w, h, y, lines, bg) => {
    k.mat('paint', '#0c0d10').box(w + 0.7, h + 0.7, 0.45, 0, y - 0.35, 0.2);
    k.mat('emissive', bg).glow(1).box(w, h, 0.06, 0, y, 0.46, 'b');
    k.mat('emissive', '#e8ecf2').box(w * 0.99, 0.25, 0.07, 0, y + h * 0.22, 0.47, 'b'); k.mat('emissive', bg === RED ? NAVY : RED).box(w * 0.99, h * 0.18, 0.07, 0, y + 0.05, 0.47, 'b'); k.glow(0.55);
    lines.forEach(([t, dy, s]) => k.at(0, y + h * dy, 0.56, () => k.text(t, { size: s, font: 'sans-serif', weight: 800, color: '#ffffff', emissive: 1 })));
  };

  // ---- 7th Street (+z)
  face(-55, 74.9, 0, () => brickBay(21.4, 21.7, ['CLYDE’S', 'TEAM STORE']));
  face(53.8, 77.6, 0, () => { brickBay(34.8, 24.4, ['BOX OFFICE', 'CAPITAL ONE CAFÉ']); screen(27, 11, 8.6, [['WASHINGTON CAPITALS', 0.66, 1.3], ['ALL CAPS', 0.38, 1.3], ['CAPITAL ONE ARENA', 0.09, 0.9]], RED); });
  face(28, 74.6, 0, () => { if (L < 2) { /* mostly behind the drum */ shopfront(16); } });
  // curved glass drum with arched top
  for (let i = 0; i < arcF.length - 1; i++) {
    const [ax, az] = arcF[i + 1], [bx, bz] = arcF[i], w = Math.hypot(bx - ax, bz - az), a = Math.atan2(-(bz - az), bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2;
    if (mz < 64.5) continue;
    face(mx, mz, a, () => {
      const t = Math.max(0, 1 - ((mx + 5) / 32) ** 2), top = 17 + 6 * Math.sqrt(t);
      shopfront(w);
      k.mat('glass', GLASS).glow(0.55).box(w - 0.15, top - 6, 0.08, 0, 5.8, 0.05, 'b'); k.glow(0.55);
      if (L < 2) { k.mat('paint', '#c4c8ca'); for (let y = 9; y < top - 1; y += 3.2) k.box(w, 0.16, 0.14, 0, y, 0.12, 'b'); k.box(0.16, top - 5.6, 0.22, -w / 2, 5.6, 0.14, 'b'); k.box(0.07, top - 5.6, 0.1, 0, 5.6, 0.12, 'b'); k.mat('seam', '#a9aeb0').box(w + 0.15, 0.75, 0.4, 0, top, 0.18); }
      band(w, 25.6, 0.7);
    });
  }
  face(-5, 77.95, 0, () => { k.mat('paint', NAVY).box(30, 3.0, 0.3, 0, 23.6, 0.1); k.at(0, 25.1, 0.3, () => k.text('CAPITAL ONE ARENA', { size: 1.7, font: 'sans-serif', weight: 800, color: '#ffffff', emissive: 0.9 }));
    k.mat('paint', RED).box(30, 0.3, 0.34, 0, 23.55, 0.12); k.mat('seam', '#9fa5a8').box(26, 0.3, 3.4, 0, 5.6, 0.5); if (L < 2) k.mat('paint', DARK); for (const x of [-11, -4, 4, 11]) k.limb([x, 8.4, -0.4], [x, 5.9, 1.9], 0.07, 0.07, 6); });

  // ---- F Street (+x)
  const E = Math.PI / 2;
  face(71.3, 51.8, E, () => { brickBay(51.6, 24.4, ['SPORTSBOOK', 'TEAM STORE', 'BAR & GRILL']); screen(30, 9.6, 8.8, [['WASHINGTON WIZARDS', 0.64, 1.45], ['DC FAMILY', 0.36, 1.2], ['MONUMENTAL SPORTS', 0.09, 0.8]], NAVY); });
  face(71.4, -44.7, E, () => brickBay(51.2, 24.6, ['F STREET ENTRANCE', 'GATE F']));
  face(58.4, 3.5, E, () => {
    // main entrance: tall glass hall behind a steel canopy
    k.mat('glass', '#55727e').glow(0.8).box(44, 20.5, 0.1, 0, 0.1, 0.06, 'b'); k.glow(0.55);
    if (L < 2) { k.mat('paint', '#c9cdcf'); for (let i = 0; i <= 16; i++) k.box(0.14, 20.5, 0.2, -22 + i * 2.75, 0.1, 0.18, 'b'); for (const y of [3.4, 6.6, 9.9, 13.2, 16.5]) k.box(44, 0.18, 0.16, 0, y, 0.14, 'b');
      k.mat('paint', DARK); for (let i = -3; i <= 3; i++) { k.box(3.2, 3.2, 0.12, i * 4.6, 0.05, 0.2, 'b'); k.mat('glass', '#8a9fa6').glow(1).box(1.35, 2.8, 0.06, i * 4.6 - 0.75, 0.15, 0.29, 'b'); k.box(1.35, 2.8, 0.06, i * 4.6 + 0.75, 0.15, 0.29, 'b'); k.glow(0.55); k.mat('paint', DARK); } }
    for (const s of [-1, 1]) k.mat('precast', PRE).box(2.2, 28.6, 1.4, s * 22.4, 0, 0.5);
    k.mat('paint', NAVY).box(42.6, 5.2, 0.6, 0, 20.6, 0.35); k.mat('paint', RED).box(42.6, 0.35, 0.7, 0, 20.4, 0.36);
    k.at(0, 23.9, 0.69, () => k.text('CAPITAL ONE ARENA', { size: 2.3, font: 'sans-serif', weight: 800, color: '#ffffff', emissive: 0.9 }));
    k.at(0, 21.8, 0.69, () => k.text('HOME OF THE CAPITALS · WIZARDS · HOYAS', { size: 0.75, font: 'sans-serif', color: '#dfe5ee', emissive: 0.7 }));
    // canopy
    k.mat('seam', '#b4b9bb').box(45, 0.45, 14.6, 0, 5.1, 7.4); k.mat('paint', RED).box(45.1, 0.6, 0.2, 0, 5.05, 14.8);
    k.at(0, 5.36, 14.93, () => k.text('CAPITAL ONE ARENA', { size: 0.34, font: 'sans-serif', weight: 800, color: '#ffffff', emissive: 1 }));
    k.mat('paint', '#aeb3b6'); for (let i = -3; i <= 3; i++) { k.at(i * 7, 0, 14.2, () => k.cylinder(0.18, 5.1, { seg: 10 })); if (L < 2) { k.mat('emissive').box(1.2, 0.05, 0.6, i * 7, 5.04, 7, 'u'); k.mat('paint', '#aeb3b6'); } }
    for (const x of [-14, 0, 14]) k.light(x, 0, 9, { r: 14 });
  });
  // ---- 6th Street (-z): service side
  const B = Math.PI;
  face(58.8, -70.4, B, () => brickBay(25, 24.6));
  face(-38.5, -67.6, B, () => brickBay(44.6, 21.6));
  face(27.5, -66.9, B, () => { windows(36.8, 8, 3.2); windows(36.8, 13.5, 3.2); band(36.8, 17); for (const x of [-10, 0, 10]) { k.mat('paint', '#4a4d4f').box(5.4, 4.6, 0.12, x, 0, 0.08); if (L < 2) for (let y = 0.5; y < 4.5; y += 0.5) k.mat('paint', '#63666a').box(5.2, 0.07, 0.06, x, y, 0.17); } });
  face(-2, -68.6, B, () => { k.mat('glass', GLASS).box(18, 16, 0.1, 0, 6, 0.1, 'b'); if (L < 2) { k.mat('paint', '#c4c8ca'); for (let x = -9; x <= 9; x += 3) k.box(0.14, 16, 0.14, x, 6, 0.2, 'b'); } k.mat('paint', NAVY).box(20, 2.6, 0.2, 0, 23, 0.1); k.at(0, 24.3, 0.23, () => k.text('CAPITAL ONE ARENA', { size: 1.1, font: 'sans-serif', weight: 800, color: '#fff', emissive: 0.8 })); });
  // north side against Gallery Place
  face(-65.8, 59.9, -E, () => { windows(28, 7, 3.4); windows(28, 13, 3.4); });
  for (const [x, z] of [[62, 80], [20, 80], [-30, 80], [76, 45], [76, -40]]) k.light(x, 0, z, { r: 16 });
}
