// Martin Luther King Jr. Memorial Library (Mies van der Rohe, 1972; Mecanoo rooftop pavilion, 2020).
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Martin Luther King Jr. Memorial Library', lon: -77.02480, lat: 38.89860, front: 180, replaces: ['b16916'], glow: 0.5, lod: [180, 700], info: 'Mies van der Rohe’s black steel and bronze glass central library, renovated in 2020 with a rooftop pavilion and garden.' };

const X0 = -52.2, X1 = 58.1, Z0 = -38.2, Z1 = 17.6, W = X1 - X0, D = Z1 - Z0, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2;
const H0 = 5.4, FH = 4.7, TOP = H0 + 3 * FH + 0.5; // 20.0
const STEEL = '#17191c', GLASS = '#2a2d2c', SPAN = '#1d1f22', BRICK = '#c4b396';

export function build(k) {
  const L = k.lod, R = 4.4; // loggia depth
  k.mat('plaza', '#aaa59b').prism(Kit.rect(W, D, CX, CZ), -1.5, 0.04);
  k.at(CX, 0, CZ, () => {
    k.sides(W, D, (side, len) => {
      const n = side % 2 ? 12 : 24, m = len / n;
      // upper three storeys: bronze glass, steel spandrels, projecting I-section mullions
      for (let f = 0; f < 3; f++) {
        const y = H0 + f * FH;
        k.mat('paint', SPAN).box(len, 0.85, 0.3, 0, y, -0.17);
        k.mat('glass', GLASS).glow(L < 2 ? 0.12 : 0).quad([-len / 2, y + 0.85, -0.2], [len / 2, y + 0.85, -0.2], [len / 2, y + FH, -0.2], [-len / 2, y + FH, -0.2]); k.glow(0);
        if (L === 0) { k.mat('paint', STEEL).solid(false); k.box(len, 0.07, 0.08, 0, y + 1.75, -0.16, 'b'); k.box(len, 0.1, 0.14, 0, y + 0.85, -0.13, 'b');
          for (let i = 0; i < n; i++) { const x = -len / 2 + m * (i + 0.5); k.box(0.07, FH - 0.85, 0.08, x, y + 0.85, -0.16, 'bud'); k.mat('paint', i % 5 === f ? '#6b675c' : '#4a4a44').box(m / 2 - 0.3, 0.5 + ((i * 7 + f * 3) % 4) * 0.22, 0.02, x + m / 4, y + FH - (0.5 + ((i * 7 + f * 3) % 4) * 0.22), -0.19, 'bud'); k.mat('paint', STEEL); } k.solid(true); }
      }
      k.mat('paint', STEEL).box(len, TOP - H0 - 3 * FH, 0.4, 0, H0 + 3 * FH, -0.19);
      k.box(len + 0.3, 0.16, 0.5, 0, TOP, -0.15);
      k.box(len, 0.5, 0.45, 0, H0 - 0.3, -0.2);
      // mullions (H section: web and outer flange)
      for (let i = 0; i <= n; i++) {
        const x = -len / 2 + m * i; if (L === 2 && i % 2) continue;
        k.mat('paint', STEEL).solid(false); k.box(0.09, TOP - H0 + 0.3, 0.3, x, H0 - 0.3, 0.1, 'b'); if (L < 2) k.box(0.24, TOP - H0 + 0.3, 0.05, x, H0 - 0.3, 0.27, 'b'); k.solid(true);
      }
      // ground-floor steel columns every two modules
      for (let i = 0; i <= n; i += 2) { const x = -len / 2 + m * i; k.mat('paint', STEEL); const cx = i === 0 ? x + 0.25 : i === n ? x - 0.25 : x; k.box(0.46, H0, 0.46, cx, 0, -0.24); if (L === 0) { k.box(0.62, H0, 0.05, cx, 0, 0.02); k.box(0.62, 0.05, 0.62, cx, 0.04, -0.24); } }
      // recessed ground-floor wall: glass, with buff brick on the back and west
      const gl = len - 2 * R, brickSide = side === 2 || side === 3;
      if (brickSide) {
        k.mat('brick', BRICK).at(0, 0, -R, () => k.wall(gl, H0, L < 2 ? Array.from({ length: Math.floor(gl / 9.2) }, (_, i) => ({ x: (i - (Math.floor(gl / 9.2) - 1) / 2) * 9.2, y: i % 3 === 1 ? 0.05 : 1.2, w: i % 3 === 1 ? 4 : 3, h: i % 3 === 1 ? 3.2 : 2.6, frame: { mat: 'paint', tint: STEEL }, mull: [3, 1] })) : [], { ends: true }));
      } else {
        k.mat('glass', '#6a6e66').glow(0.45).box(gl, H0 - 0.1, 0.2, 0, 0, -R - 0.1, 'bd'); k.glow(0);
        if (L < 2) { k.mat('paint', STEEL).solid(false); const c = Math.round(gl / (m / 2)); for (let i = 0; i <= c; i++) k.box(i % 2 ? 0.06 : 0.12, H0, 0.1, -gl / 2 + gl * i / c, 0, -R + 0.04, 'b'); k.box(gl, 0.09, 0.08, 0, 3.0, -R + 0.03, 'b'); k.box(gl, 0.2, 0.12, 0, 0.02, -R + 0.05, 'b'); k.solid(true); }
      }
      if (L < 2) { // soffit lamps
        k.mat('emissive').solid(false); for (let i = 1; i < n; i += 2) { const x = -len / 2 + m * i; k.box(0.5, 0.04, 0.5, x, H0 - 0.34, -R / 2, 'u'); if (i % 4 === 1) k.light(x, 0, -R / 2, { r: 7, s: 0.6 }); } k.solid(true);
      }
    });
    // loggia ceiling
    k.mat('paint', '#dcd8cc').glow(0.25).prism(Kit.rect(W - 0.6, D - 0.6), H0 - 0.3, H0 - 0.02, { top: false, bottom: true, walls: false }); k.glow(0);
  });
  // corner covers
  k.mat('paint', STEEL); for (const x of [X0, X1]) for (const z of [Z0, Z1]) k.box(0.3, TOP - H0 + 0.45, 0.3, x, H0 - 0.3, z);
  // main entrance on G Street: brick panel with lettering, doors and canopy frame
  const ez = Z1 - R;
  k.mat('brick', BRICK).box(8.8, H0 - 0.35, 0.5, -10.9, 0, ez + 0.05);
  k.at(-10.9, 3.2, ez + 0.34, () => k.text('THE MARTIN LUTHER KING, JR. MEMORIAL LIBRARY', { size: 0.185, font: 'sans-serif', color: '#161616' }));
  k.at(-10.9, 2.65, ez + 0.34, () => k.text('THE PUBLIC LIBRARY', { size: 0.15, font: 'sans-serif', color: '#161616' }));
  k.at(-10.9, 2.3, ez + 0.34, () => k.text('DISTRICT OF COLUMBIA', { size: 0.15, font: 'sans-serif', color: '#161616' }));
  if (L < 2) for (const x of [-1.7, 5.4, 9.05]) { k.mat('paint', STEEL).box(3.6, 0.18, 0.5, x, 3.0, ez + 0.2); for (const dx of [-1.75, 0, 1.75]) k.box(0.1, 3.0, 0.45, x + dx, 0, ez + 0.2); for (const dx of [-0.87, 0.87]) { k.mat('glass', '#465052').glow(0.6).box(1.55, 2.85, 0.05, x + dx, 0.08, ez + 0.14); k.glow(0).mat('paint', '#c9c9c4').box(0.05, 0.9, 0.07, x + dx * 0.25, 0.8, ez + 0.2); k.mat('paint', STEEL); } }
  if (L < 2) { k.at(-1.7, 4.15, ez + 0.3, () => k.text('901 G ST NW', { size: 0.34, font: 'sans-serif', color: '#e8e6df', emissive: 0.5 })); for (let i = 0; i < 7; i++) { k.mat('paint', '#3a3c3e'); k.at(-30 + i * 1.3, 0, Z1 + 1.8, () => k.tube([[0, 0, 0], [0, 0.85, 0], [0.5, 0.85, 0], [0.5, 0, 0]], 0.04, 6)); } }
  // roof deck, green roof and parapet rail
  k.mat('grass', '#66713f').prism(Kit.rect(W - 0.8, D - 0.8, CX, CZ), TOP - 0.75, TOP - 0.45);
  const PV = [[-40, -32], [44, -32], [45.5, -30], [36.5, 7.5], [33.5, 10], [-27.5, 10], [-30.5, 7.5], [-41.5, -30]];
  // pavilion
  const PY = TOP - 0.5, PH = 24.3;
  k.mat('glass', '#343b3e').glow(0.3).prism(PV, PY, PH - 0.5, { top: false }); k.glow(0);
  k.mat('paint', '#3b3d40').sweep([[0.1, PH - 0.6], [1.0, PH - 0.55], [1.0, PH - 0.1], [-0.3, PH]], PV);
  k.mat('roof', '#8f918d').prism(PV, PH - 0.3, PH - 0.05, { walls: false });
  k.mat('grass', '#6c7544').prism(PV.map(([x, z]) => [2 + (x - 2) * 0.88, -11 + (z + 11) * 0.84]), PH - 0.1, PH + 0.08);
  if (L < 2) {
    const P = Kit.ccw(PV); k.mat('paint', STEEL).solid(false); for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.max(1, Math.round(l / (L ? 4.6 : 2.3))); for (let j = 0; j < c; j++) k.box(0.09, PH - PY - 0.6, 0.09, a[0] + (b[0] - a[0]) * j / c, PY, a[1] + (b[1] - a[1]) * j / c); } k.solid(true);
    k.mat('precast', '#cbc5b8'); for (const x of [-10, 17]) k.box(1.1, 0.06, 32, x, PH + 0.07, -12); k.box(27, 0.06, 1.1, 3.5, PH + 0.08, -23);
    for (const [x, z] of [[-24, -27], [-24, -21], [14, -27], [28, -27], [-22, 1], [27, 1]]) k.mat('precast', '#b9b5ab').box(3.2, 1.0, 3, x, PH, z);
    k.mat('paint', '#9a9d9e').box(13, 1.7, 4.5, 4, PH, -27); for (let i = 0; i < 4; i++) k.mat('paint', '#55585a').cylinder(0.9, 0.5, { y: PH + 1.7, seg: 12 }).move(0, 0, 0);
    for (const x of [-0.5, 8.5]) k.at(x, PH + 1.7, -27, () => k.mat('paint', '#565a5c').cylinder(1.3, 0.45, { seg: 14 }));
    k.at(3, PH, -20, () => k.mat('precast', '#bdb8ac').box(7, 2.6, 4)); k.at(3, PH + 2.6, -20, () => k.mat('paint', '#444').box(7.4, 0.2, 4.4));
    // terrace rail set behind the parapet
    const rail = [[X0 + 1.2, Z0 + 1.2], [X1 - 1.2, Z0 + 1.2], [X1 - 1.2, Z1 - 1.2], [X0 + 1.2, Z1 - 1.2]];
    k.mat('paint', '#b8bcbd').sweep([[0.03, TOP + 0.62], [0.03, TOP + 0.68], [-0.03, TOP + 0.68], [-0.03, TOP + 0.62]], rail); k.solid(false); for (let i = 0; i < 4; i++) { const a = rail[i], b = rail[(i + 1) % 4], c = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.3); for (let j = 0; j < c; j++) k.box(0.05, 1.1, 0.05, a[0] + (b[0] - a[0]) * j / c, TOP - 0.45, a[1] + (b[1] - a[1]) * j / c); } k.solid(true);
    // east roof garden: criss-crossing paths; west terrace paths
    const path = (a, b, w, y) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => k.box(l, 0.06, w, 0, y, 0)); };
    k.mat('precast', '#d2ccbd'); [[[55, -34], [40, -12]], [[44, -18], [56, 2]], [[56, -12], [40, 9]], [[47, -34], [56, -20]], [[42, -2], [54, 15]], [[46, 15], [56, 4]]].forEach(([a, b], i) => path(a, b, 1.6, TOP - 0.44 + i * 0.004)); path([42, 13.5], [-20, 13.5], 2.2, TOP - 0.41); path([-50, 4], [-37, 1], 1.2, TOP - 0.43); path([-50, -30], [-39, -20], 1.2, TOP - 0.43);
    for (let i = 0; i < 26; i++) { const x = 41 + (i * 37 % 15), z = -32 + (i * 53 % 46); k.mat('hedge', i % 3 ? '#5c6a38' : '#8a7a4a').ellipsoid(0.7, 0.45, 0.7, { seg: 8, x, y: TOP - 0.3, z }); }
  }
  // flags at the west end of the front
  for (const [x, kind] of [[-47, 'us'], [-41, 'dc']]) k.at(x, 0, Z1 + 3, () => k.flag(13, { kind }));
}
