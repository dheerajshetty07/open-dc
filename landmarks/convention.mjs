// Walter E. Washington Convention Center (TVS, 2003). Three blocks from Mount Vernon Place to N Street; L and M Streets pass beneath.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Walter E. Washington Convention Center', lon: -77.02300, lat: 38.90365, front: 180, replaces: ['b27253', 'b3230', 'b22613'], glow: 0.55, lod: [300, 1100],
  info: 'The District’s convention center, opened in 2003: six city blocks of exhibit halls with L and M Streets running underneath.' };

const STONE = '#d3c9b4', STONE2 = '#c4b9a3', BRICK = '#a4684c', GLASS = '#3f5a68', WHITE = '#e4e3dd', DARK = '#2a3036';
const CX = 4.7;

export function build(k) {
  const L = k.lod;
  const roofPrism = (x0, x1, z0, z1, h, y0 = -4, tint = STONE, mat = 'limestone') => {
    const p = Kit.rect(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2);
    k.mat(mat, tint).prism(p, y0, h, { top: false, bottom: y0 > 0 }); k.mat('roof', '#e1e1dd').prism(p, h - 0.5, h - 0.4, { walls: false });
    if (L < 2) k.mat('precast', '#ddd5c4').sweep([[0.02, h - 0.45], [0.2, h - 0.35], [0.2, h + 0.3], [-0.35, h + 0.3], [-0.35, h - 0.45]], p);
  };
  /** curtain wall in a frame facing +z, centred, from y0 to y1 */
  const glass = (w, y0, y1, { bay = 3.6, floor = 4.2, z = 0.1, frame = '#c9cdcd', lit = 0.6 } = {}) => {
    k.mat('glass', GLASS).glow(lit).box(w, y1 - y0, 0.12, 0, y0, z - 0.06, 'b'); k.glow(0.55);
    if (L === 2) return; k.mat('paint', frame);
    const c = Math.max(1, Math.round(w / bay)); for (let i = 0; i <= c; i++) k.box(0.13, y1 - y0, 0.18, -w / 2 + w * i / c, y0, z + 0.06, 'b');
    const r = Math.max(1, Math.round((y1 - y0) / floor)); for (let j = 0; j <= r; j++) { const y = y0 + (y1 - y0) * j / r; k.box(w, 0.16, 0.14, 0, y - (j === r ? 0.16 : 0), z + 0.04, 'b'); if (L === 0 && j < r) k.box(w, 0.07, 0.09, 0, y + (y1 - y0) / r * 0.68, z + 0.02, 'b'); }
  };
  const cap = (w, y, d = 3.2, z = 0) => { k.mat('paint', WHITE).box(w + 2.2, 0.55, d, 0, y, z); k.mat('paint', '#b9bcbc').box(w + 1.8, 0.2, d - 0.4, 0, y - 0.2, z); };
  /** street facade: stone piers with glass bays over a granite base with shopfronts */
  const facade = (w, h, { bay = 10.5, y0 = 0, base = true } = {}) => {
    const c = Math.max(1, Math.round(w / bay)), m = w / c;
    if (base) { k.mat('granite', '#8d857a').box(w, 1.0 + 3, 0.3, 0, -3, 0.12, 'b'); }
    for (let i = 0; i < c; i++) {
      const x = -w / 2 + m * (i + 0.5);
      k.at(x, 0, 0, () => {
        if (i % 3 === 1) { glass(m - 2.0, y0 + 1, h - 2.4, { bay: 2.1 }); if (L < 2) cap(m - 2.6, h - 1.9, 1.8, 0.4); }
        else {
          glass(m - 3.6, y0 + 1, y0 + 5.6, { bay: 1.8, floor: 4.6, lit: 0.8 });
          if (L < 2) for (let y = y0 + 8.2; y < h - 4; y += 4.6) { glass(m - 3.8, y, y + 2.6, { bay: 1.7, floor: 2.6, lit: 0.25 }); k.mat('precast', '#ddd5c4').box(m - 3.4, 0.3, 0.4, 0, y - 0.3, 0.15); }
          else glass(m - 3.8, y0 + 8, h - 4, { bay: 3, floor: 4.6 });
        }
        if (L < 2) { k.mat('limestone', STONE2).box(1.5, h - 0.6 - y0, 0.55, -m / 2 + 0.75, y0, 0.27, 'b'); k.mat('brick', BRICK).box(m - 3.2, 1.7, 0.2, 0, y0 + 5.7, i % 3 === 1 ? 0.36 : 0.1, 'b'); }
      });
    }
    k.mat('precast', '#ddd5c4').box(w, 0.6, 0.4, 0, h - 2.2, 0.15);
  };
  const E = Math.PI / 2;

  // ================= south block (Mount Vernon Place to L Street)
  roofPrism(-50, 59, -46, 17, 30);
  roofPrism(-52, 61, 16.9, 47, 31.3);
  roofPrism(-62.6, 71, -48, -37, 23.5);
  roofPrism(-71.4, -49.9, -37.1, 11, 29.4);
  roofPrism(58.9, 80.6, -37, 10.9, 29.8);
  roofPrism(-70.4, -51.9, 10.9, 49.8, 26.4);
  roofPrism(60.9, 80.4, 10.9, 49.8, 26.6);
  roofPrism(-52, 61, 46.9, 51.6, 27.2, 5.6, STONE);
  k.mat('glass', GLASS).glow(0.9).box(94, 9.6, 0.3, CX, -4, 49); k.glow(0.55);
  // barrel vault over the ballroom
  const vy = z => 39.3 - 8.6 * ((z + 15) / 31) ** 2, n = L ? 8 : 22, z0 = -44, z1 = 14.5;
  for (let i = 0; i < n; i++) {
    const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n;
    k.mat('roof', '#eceeec').quad([-48.5, vy(b), b], [57.5, vy(b), b], [57.5, vy(a), a], [-48.5, vy(a), a]);
    for (const [x, s] of [[-48.5, -1], [57.5, 1]]) { k.mat('glass', GLASS).glow(0.5); if (s < 0) k.quad([x, 29.5, a], [x, 29.5, b], [x, vy(b), b], [x, vy(a), a]); else k.quad([x, 29.5, b], [x, 29.5, a], [x, vy(a), a], [x, vy(b), b]); k.glow(0.55);
      if (L < 2) { k.mat('paint', WHITE).limb([x + s * 0.5, vy(a) + 0.1, a], [x + s * 0.5, vy(b) + 0.1, b], 0.45, 0.45, 6); k.box(0.2, vy(a) - 29.5, 0.2, x + s * 0.1, 29.5, a); } }
    if (L < 2 && i % 2 === 0) k.mat('paint', '#c9cccc').box(106, 0.12, 0.25, CX - 0.2, vy(a), a);
  }
  k.mat('paint', WHITE); for (const z of [z0, z1]) { k.quad([-48.5, 29.5, z], [57.5, 29.5, z], [57.5, vy(z), z], [-48.5, vy(z), z]); k.quad([57.5, 29.5, z], [-48.5, 29.5, z], [-48.5, vy(z), z], [57.5, vy(z), z]); }
  // skylight ridges and roof plant
  for (let i = 0; i < 10; i++) { const x = -34 + i * 8.6; k.mat('glass', '#8ca4ae').at(x, 30.8, 30, () => k.hip(2.6, 17, 0.9, { over: 0 })); }
  if (L < 2) { k.mat('paint', '#b4b6b4'); for (const x of [-60, 69]) for (let i = 0; i < 4; i++) k.box(9, 1.6, 6.5, x, 29.3, -30 + i * 10.5); }

  // ---- the Mount Vernon Place front
  k.at(CX, 0, 0, () => {
    // great glass entrance hall, gently prowed
    for (const s of [-1, 1]) {
      const a = [0, 59.5], b = [s * 37, 53.5], [p, q] = s > 0 ? [a, b] : [b, a], w = Math.hypot(q[0] - p[0], q[1] - p[1]), ang = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, ang, () => {
        glass(w, 5.6, 30.4, { bay: 3.05, floor: 4.1, lit: 0.75 }); glass(w, -0.5, 5.6, { bay: 3.05, floor: 6.1, lit: 0.95, frame: DARK });
        k.mat('limestone', STONE); for (let i = 1; i < 5; i++) k.box(0.85, 30.4, 1.1, -w / 2 + w * i / 5, -0.5, 0.5);
        k.mat('paint', WHITE).box(w + 0.6, 0.5, 1.6, 0, 22.8, 0.5);
        cap(w, 30.8, 5, 0.3);
      });
    }
    k.mat('paint', WHITE).box(1.4, 34.5, 1.8, 0, -0.5, 59.6);
    k.mat('roof', '#d9dad6').prism([[-37, 53.5], [0, 59.5], [37, 53.5], [37, 50], [-37, 50]], 30.3, 30.4, { walls: false });
    for (const s of [-1, 1]) {
      // limestone towers
      roofPrism(s * 42.5 - 5.5, s * 42.5 + 5.5, 46, 59.8, 29.5);
      k.at(s * 42.5, 0, 59.8, () => { if (L < 2) { for (const dx of [-3.7, 3.7]) for (let y = 7; y < 25; y += 3.6) glass(1.1, y, y + 2.2, { bay: 1.1, floor: 2.2, z: 0.06, lit: 0.3 }); k.mat('precast', '#ddd5c4').box(11.3, 0.35, 0.3, 0, 26.2, 0.12); k.box(11.3, 0.35, 0.3, 0, 5.7, 0.12); } });
      // corner glass towers
      roofPrism(s * 55 - 7, s * 55 + 7, 42, 56, 27.6, -4, STONE2);
      k.at(s * 55, 0, 56, () => { glass(12, 6, 28.6, { bay: 2.4, floor: 3.8, z: 0.5 }); cap(12, 28.9, 4, 0.3); glass(12, -0.5, 5.2, { bay: 3, floor: 5.7, lit: 0.9, frame: DARK }); });
      // end pavilions
      roofPrism(s * 67.8 - 5.8, s * 67.8 + 5.8, 36, 51.2, 24.5, -4, STONE);
      k.at(s * 67.8, 0, 51.2, () => facade(11.6, 24.5, { bay: 11.6 }));
    }
    // banner on the eastern tower, as hung for big conventions
    k.mat('paint', '#14335c').box(6.4, 14, 0.12, 42.5, 9, 59.95); k.mat('paint', '#d9a83a').box(6.4, 0.5, 0.16, 42.5, 21.4, 59.97);
    k.at(42.5, 18.5, 60.08, () => k.text('WELCOME', { size: 0.85, font: 'sans-serif', weight: 800, color: '#ffffff' }));
    k.at(42.5, 16.4, 60.08, () => k.text('TO', { size: 0.6, font: 'sans-serif', color: '#ffffff' }));
    k.at(42.5, 14.2, 60.08, () => k.text('WASHINGTON', { size: 0.55, font: 'sans-serif', weight: 800, color: '#ffd46a' }));
    // entrance canopy on slim columns
    k.mat('paint', WHITE).box(74, 0.5, 6.4, 0, 5.4, 61.4); k.mat('paint', DARK).box(74.1, 0.95, 0.25, 0, 5.3, 64.6);
    k.mat('paint', WHITE).box(12.4, 0.55, 6, 0, 6.3, 66.8); k.mat('paint', DARK).box(12.5, 1.2, 0.25, 0, 6.0, 69.8);
    k.at(0, 6.6, 69.96, () => k.text('CONVENTION CENTER', { size: 0.55, font: 'sans-serif', color: '#ffffff', emissive: 0.8 }));
    for (const s of [-1, 1]) k.at(s * 21, 5.78, 64.76, () => k.text('WALTER E. WASHINGTON CONVENTION CENTER', { size: 0.55, font: 'sans-serif', color: '#ffffff', emissive: 0.8 }));
    k.mat('paint', '#d4d5d0'); for (const x of [-34, -25, -16, -8, 8, 16, 25, 34]) k.at(x, 0, 63.6, () => k.cylinder(0.22, 5.9, { seg: 10, y: -0.5 }));
    for (const x of [-5.6, 5.6]) k.at(x, 0, 69.2, () => k.cylinder(0.26, 6.8, { seg: 10, y: -0.5 }));
    for (const x of [-28, -10, 10, 28]) k.light(x, 0, 63, { r: 13 });
    for (const x of [-31, 31]) k.at(x, 0, 68, () => k.flag(14));
  });

  // ---- south block sides (9th and 7th Streets) and L Street face
  for (const s of [-1, 1]) {
    const xo = s < 0 ? -71.4 : 80.6, a = s * E;
    k.at(xo, 0, -13, a, () => { facade(47.6, 29.4, { bay: 9.5 }); if (L < 2) cap(44, 29.8, 2.4, 0.2); });
    k.at(s < 0 ? -70.4 : 80.4, 0, 30.4, a, () => facade(38.6, 26.4, { bay: 9.6 }));
    k.at(s < 0 ? -62.6 : 71, 0, -42.5, a, () => facade(10.8, 23.5, { bay: 10.8 }));
  }
  k.at(CX, 0, -48, Math.PI, () => facade(108, 23.5));

  // ---- glass bridge over L Street
  const br = (x0, x1, za, zb) => { const w = x1 - x0, x = (x0 + x1) / 2, d = zb - za, z = (za + zb) / 2; k.mat('paint', '#c5c7c4').box(w, 1.3, d, x, 6.6, z); for (const s of [-1, 1]) k.at(x + s * w / 2, 0, z, s * E, () => glass(d, 7.9, 27.6, { bay: 3.1, floor: 4.9, lit: 0.8 })); k.mat('roof', '#dcdcd8').box(w + 0.6, 0.6, d, x, 27.6, z); k.mat('glass', '#7b939e').at(x, 28.2, z, () => k.hip(w * 0.55, d - 1, 2.6, { over: 0 })); };
  br(-11.6, 21.3, -67.4, -47.9);
  if (L < 2) for (const x of [-6, 15]) k.light(x, 0, -57, { r: 10 });

  // ================= middle and north blocks (L Street to N Street)
  const Z = zc => zc - 172, up = 2.5;
  const hall = (x0, x1, za, zb, h, y0 = -4) => roofPrism(x0, x1, Z(za), Z(zb), h + up, y0);
  // body, broken at M Street so the road runs under it
  hall(-62.8, 60, -40, 105, 24);
  hall(-62.8, 47.4, -60, -40, 24, 7.2);
  hall(-62.8, 47.4, -180, -60, 24);
  hall(-70.4, -62.7, -36, 77, 19.5);
  hall(-70.5, -62.7, -142, -81, 19.5);
  hall(59.9, 79.9, -30, 101, 9.5);
  hall(-70.6, 47.2, -214, -179.9, 9.5);
  // exhibit hall roof monitors
  for (const [za, zb] of [[-168, -62], [-40, 75]]) {
    hall(-39, 22, za, zb, 27.2, 23.8 + up);
    if (L < 2) { k.mat('paint', '#cfd2d0'); for (let z = za + 14; z < zb - 8; z += 16) k.box(16, 1.1, 1.2, 33, 23.6 + up, Z(z)); }
  }
  if (L < 2) { k.mat('paint', '#9da1a1'); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) k.box(4.4, 1.8, 3.6, -20 + i * 7.2, 27.1 + up, Z(-165 + j * 6.4)); }
  // street faces
  const face = (x, za, zb, a, h, o) => k.at(x, 0, Z((za + zb) / 2), a, () => facade(zb - za, h + up, o));
  face(-70.4, -36, 77, -E, 19.5); face(-70.5, -142, -81, -E, 19.5); face(-62.8, -180, -142, -E, 24); face(-62.8, 77, 104.6, -E, 24);
  face(79.9, -30, 101, E, 9.5, { bay: 12 }); face(47.4, -180, -60, E, 24); face(47.2, -214, -180, E, 9.5); face(-70.6, -214, -180, -E, 9.5);
  face(-62.8, -81, -60, -E, 24); face(-62.8, -40, -36, -E, 24);
  // M Street passage: lit soffit and stone portals
  k.at(0, 0, Z(-50), () => { for (const x of [-64, 48.6]) for (const dz of [-10.6, 10.6]) { k.mat('limestone', STONE2).box(2.2, 11, 1.8, x, -3, dz); }
    for (const s of [-1, 1]) k.at(s < 0 ? -62.8 : 47.4, 0, 0, s * E, () => { glass(20, 8.6, 22, { bay: 2.5, floor: 4.4, lit: 0.8 }); k.mat('paint', DARK).box(20, 1.3, 0.3, 0, 7.1, 0.15); });
    if (L < 2) { k.mat('emissive'); for (let x = -54; x <= 40; x += 13) { k.box(2, 0.08, 0.6, x, 7.1, 0); } } for (const x of [-40, -10, 20]) k.light(x, 0, 0, { r: 12 }); });
  k.at(-7.7, 0, Z(-214), Math.PI, () => facade(110, 12));
  k.at(59.9, 0, Z(104.9), 0, () => {}); k.at(40, 0, Z(105), 0, () => facade(38, 23.5 + up)); k.at(-37, 0, Z(105), 0, () => facade(48, 23.5 + up));
}
