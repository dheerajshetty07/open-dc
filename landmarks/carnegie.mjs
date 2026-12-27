// Carnegie Library (Ackerman & Ross, 1903), Mount Vernon Square. Vermont marble Beaux-Arts, now an Apple store.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Carnegie Library (Apple)', lon: -77.02290, lat: 38.90260, front: 180, replaces: ['b5020'], glow: 0.75, lod: [180, 700],
  clear: [[-40, -23], [33, -23], [33, 28], [-40, 28]], info: 'Washington’s first public library, a 1903 marble gift of Andrew Carnegie, restored as an Apple store in 2019.' };

const C = -3.75, MARBLE = '#d9d4c6', TRIM = '#e3dfd3', BASE = '#c9c2b2', COPPER = '#86b3a0', BRONZE = '#2e261e';
const win = (x, y, w, h, o = {}) => ({ x, y, w, h, reveal: 0.4, frame: { mat: 'bronze', tint: BRONZE, w: 0.09 }, ...o });

function urn(k, x, y, z) { k.at(x, y, z, () => { k.mat('iron', '#2a2c2c').lathe([[0.22, 0], [0.12, 0.12], [0.1, 0.3], [0.34, 0.55], [0.4, 0.85], [0.46, 0.92], [0, 0.95]], { seg: 14 }); }); }
function lamp(k, x, z) { k.at(x, 0, z, () => { k.mat('iron').cylinder(0.11, 3.6, { r2: 0.07, seg: 8 }); k.mat('emissive').ellipsoid(0.3, 0.34, 0.3, { y: 3.9, seg: 10 }); k.mat('iron').cylinder(0.2, 0.1, { y: 4.2, seg: 8 }); }); k.light(x, 0, z, { r: 10 }); }
function cherub(k, x, y, z, h) { k.at(x, y, z, () => k.mat('marble', TRIM).figure(h, 'robe')); }
/** carved foliage and figures suggested by a relief cluster */
function relief(k, w, h) { k.mat('marble', TRIM); const cy = h * 0.45, ring = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI * 2; ring.push([Math.sin(t) * w * 0.11, cy + Math.cos(t) * h * 0.36, 0.14]); } k.tube(ring, 0.07, 6); k.ellipsoid(w * 0.08, h * 0.27, 0.1, { y: cy, seg: 10 }); k.ellipsoid(w * 0.05, h * 0.09, 0.12, { y: cy + h * 0.46, seg: 8 });
  for (const s of [-1, 1]) { k.limb([s * w * 0.14, cy + h * 0.2, 0.08], [s * w * 0.2, cy, 0.1], 0.09, 0.11, 6); k.ellipsoid(0.09, 0.11, 0.09, { x: s * w * 0.14, y: cy + h * 0.33, z: 0.1, seg: 8 }); k.limb([s * w * 0.2, cy, 0.1], [s * w * 0.34, h * 0.1, 0.08], 0.1, 0.05, 6); k.limb([s * w * 0.16, cy - h * 0.18, 0.07], [s * w * 0.44, h * 0.06, 0.06], 0.07, 0.03, 6); for (let i = 1; i <= 3; i++) k.ellipsoid(0.09, 0.09, 0.07, { x: s * w * 0.12 * i, y: h * (0.12 - i * 0.02), z: 0.06, seg: 6 }); } }

export function build(k) {
  const L = k.lod;
  k.at(C, 0, 0, () => {
    // ---- wings
    for (const s of [-1, 1]) {
      const cx = s * 24.45, w = 19.2, z0 = -5.1, z1 = 12.5, d = z1 - z0, cz = (z0 + z1) / 2;
      k.mat('granite', '#b3ada0').box(w + 0.5, 3.9, d + 0.5, cx, -1.5, cz, s < 0 ? 'r' : 'l');
      k.at(cx, 2.4, cz, () => k.sides(w, d, (i) => {
        if (i === (s > 0 ? 3 : 1)) return;
        const n = i % 2 ? 3 : 3, m = (i % 2 ? d : w) / n, len = i % 2 ? d : w;
        const arch = Array.from({ length: n }, (_, j) => win((j - 1) * m, 1.0, i % 2 ? 2.6 : 3.0, 5.4, { arch: true, mull: [3, 3] }));
        const att = arch.flatMap(a => [-1, 0, 1].map(q => win(a.x + q * 1.05, 7.35, 0.72, 1.2, { mull: [1, 1] })));
        k.mat('limestone', MARBLE).wall(len, 9.4, [...arch, ...att], { t: 0.6 });
        if (L < 2) {
          k.trims(arch, { mat: 'marble', tint: TRIM, w: 0.32, d: 0.14, key: true });
          k.trims(att, { mat: 'marble', tint: TRIM, w: 0.12, d: 0.07 });
          k.mat('marble', TRIM).solid(false); k.box(len, 0.3, 0.22, 0, 6.85, 0.11, 'b');
          for (const a of arch) { k.box(2.4, 0.85, 0.12, a.x, 0.02, 0.06, 'b'); k.box(2.8, 0.16, 0.24, a.x, 0.87, 0.12, 'b'); }
          for (let j = 0; j <= n; j++) { const x = -len / 2 + m * j; k.box(0.5, 6.85, 0.14, Math.max(-len / 2 + 0.27, Math.min(len / 2 - 0.27, x)), 0, 0.07, 'b'); }
          k.solid(true);
          for (const a of arch) { k.mat('glass', '#20262a'); k.at(a.x, -1.55, 0.29, () => { k.box(1.5, 0.8, 0.04, 0, 0, 0, 'b'); k.mat('iron'); for (let q = -2; q <= 2; q++) k.box(0.05, 0.8, 0.05, q * 0.32, 0, 0.05); }); }
        }
      }));
      // wing cornice, parapet, roof
      const pts = Kit.rect(w, d, cx, cz);
      k.mat('marble', TRIM).sweep([[0, 11.8], [0.15, 11.85], [0.2, 12.15], [0.65, 12.3], [0.7, 12.55], [0, 12.65]], pts);
      k.mat('limestone', MARBLE).sweep([[0.05, 12.6], [0.05, 13.45], [0.2, 13.5], [0.2, 13.65], [-0.45, 13.65], [-0.45, 12.6]], pts);
      k.mat('roof', '#a8a59c').prism(pts, 12.55, 12.7, { walls: false });
      k.mat('copper', COPPER).at(cx, 12.7, cz, () => k.hip(w - 2.4, d - 2.4, 1.6, { run: 4, over: 0 }));
      k.mat('glass', '#5a7076').glow(0.1).at(cx, 14.3, cz, () => k.hip(w - 11.6, d - 11.4, 0.55, { over: 0 })); k.glow(0.75);
    }
    // ---- central block
    const HW = 14.85, ZB = -20.2, ZF = 14.9, ZW = 13.5, PW = 8.85, Y0 = 2.4;
    k.mat('granite', '#b3ada0').box(2 * HW + 0.5, 3.9, ZF - ZB + 0.5, 0, -1.5, (ZF + ZB) / 2, 'u');
    k.mat('plaza', BASE).prism(Kit.rect(2 * HW, ZF - ZB, 0, (ZF + ZB) / 2), 2.3, Y0, { walls: false });
    // three great arches
    const arches = [-5.65, 0, 5.65].map(x => win(x, x ? 3.6 : 0, 3.6, 1, { arch: true, reveal: 0.6, mull: [5, 3] }));
    arches.forEach(a => { a.y = a.x ? 3.3 : 0.02; a.h = a.x ? 4.6 : 7.9; });
    k.mat('limestone', MARBLE).at(0, Y0, ZW, () => { k.wall(2 * PW, 8.6, arches, { t: 0.7 }); if (L < 2) {
      k.trims(arches, { mat: 'marble', tint: TRIM, w: 0.38, d: 0.18, key: true, sill: false });
      for (const x of [-5.65, 5.65]) { k.mat('marble', TRIM); k.box(2.9, 0.22, 0.5, x, 3.0, 0.25); k.box(2.3, 2.2, 0.14, x, 0.75, 0.07); k.box(1.5, 1.6, 0.05, x, 1.05, 0.16); k.box(2.8, 0.2, 0.4, x, 0.55, 0.2); k.at(x, 2.95 - 0.75, 0, () => k.pediment(2.4, 0.6, 0.4, { rake: 0.12 })); }
      // entrance: bronze doors, lettered lintel, pediment and cartouche
      k.mat('wood', '#3b2419').box(2.3, 3.2, 0.12, 0, 0.02, -0.45);
      k.mat('bronze', '#1c1612'); for (const x of [-0.57, 0, 0.57]) k.box(0.06, 3.2, 0.06, x * 2, 0.02, -0.36); k.box(0.07, 3.2, 0.08, 0, 0.02, -0.35); k.box(2.3, 0.08, 0.08, 0, 2.5, -0.35);
      k.mat('marble', TRIM); k.both(1.4, () => k.box(0.45, 3.9, 0.7, 0, 0, -0.25)); k.box(3.3, 0.75, 0.7, 0, 3.22, -0.25); k.box(3.7, 0.2, 0.9, 0, 3.97, -0.15);
      k.at(0, 4.17, -0.4, () => { k.pediment(3.5, 0.85, 0.75, { rake: 0.16 }); }); k.at(0, 4.95, -0.3, () => relief(k, 3.0, 1.9));
    } });
    k.at(0, Y0 + 3.55, ZW + 0.12, () => k.text('PVBLIC LIBRARY', { size: 0.19, color: '#5f594d' }));
    // paired Ionic columns
    for (const x of [-8.3, -3.4, -2.25, 2.25, 3.4, 8.3]) { k.mat('limestone', BASE).box(1.15, 0.55, 1.15, x, Y0, 14.25); k.mat('marble', TRIM).at(x, Y0 + 0.55, 14.25, () => k.column({ h: 8.05, r: 0.47, order: 'ionic', flutes: false })); }
    // roundels in the spandrels
    if (L === 0) for (const x of [-7.65, -3.95, -1.7, 1.7, 3.95, 7.65]) { k.mat('marble', TRIM).at(x, Y0 + 7.75, ZW + 0.06, () => k.ellipsoid(0.32, 0.32, 0.1, { seg: 12 })); }
    // end pavilions
    for (const s of [-1, 1]) {
      const x = s * (HW + PW) / 2, w = HW - PW;
      const a = [win(0, 1.0, 1.9, 4.6, { arch: true })], t = [-1, 0, 1].map(q => win(q * 0.95, 6.7, 0.6, 1.7, { mull: [1, 1] }));
      k.mat('limestone', MARBLE).at(x, Y0, ZF, () => { k.wall(w, 8.6, [...a, ...t], { t: 0.7, ends: true }); if (L < 2) { k.trims(a, { mat: 'marble', tint: TRIM, w: 0.3, d: 0.14, key: true }); k.trims(t, { mat: 'marble', tint: TRIM, w: 0.14, d: 0.08 }); k.mat('marble', TRIM); k.box(3.3, 0.2, 0.34, 0, 6.3, 0.17); k.both(2.62, () => k.box(0.55, 8.6, 0.16, 0, 0, 0.08)); k.at(0, 5.75, 0.1, () => k.text(s < 0 ? '1899' : '1901', { size: 0.26 })); k.at(0, 0.05, 0.12, () => { k.box(2.4, 0.75, 0.16); }); } });
    }
    // sides and back of the central block
    const sideWall = (len, n, x, z, ry) => k.at(x, Y0, z, ry, () => { const m = len / n, a = Array.from({ length: n }, (_, j) => win((j - (n - 1) / 2) * m, 1.0, 2.6, 6.4, { arch: true, mull: [3, 3] })); const t = a.map(o => win(o.x, 7.7, 1.6, 0.7, { mull: [2, 1] })); k.mat('limestone', MARBLE).wall(len, 8.6, [...a, ...t], { t: 0.6 }); if (L < 2) { k.trims(a, { mat: 'marble', tint: TRIM, w: 0.3, d: 0.14, key: true }); k.trims(t, { mat: 'marble', tint: TRIM, w: 0.12, d: 0.07 }); k.mat('marble', TRIM); for (let j = 0; j <= n; j++) k.box(0.6, 8.6, 0.16, Math.max(-len / 2 + 0.32, Math.min(len / 2 - 0.32, -len / 2 + m * j)), 0, 0.08, 'b'); } });
    sideWall(ZF - ZB, 7, HW, (ZF + ZB) / 2, Math.PI / 2); sideWall(ZF - ZB, 7, -HW, (ZF + ZB) / 2, -Math.PI / 2); sideWall(2 * HW, 5, 0, ZB, Math.PI);
    // main entablature, attic, pediments
    const E = Kit.rect(2 * HW, ZF - ZB, 0, (ZF + ZB) / 2);
    const EY = Y0 + 8.6; // 11.0
    k.at(0, EY, 0, () => k.mat('marble', TRIM).entablature(E, 1.8, { kind: 'corinthian', out: 0.12, inn: 0.6 }));
    k.at(0, EY + 0.9, ZF + 0.15, () => k.text('SCIENCE  ·  POETRY  ·  HISTORY', { size: 0.46, spacing: 0.14, color: '#6e675a' }));
    k.mat('limestone', MARBLE).sweep([[0, 12.75], [0, 15.0], [0.25, 15.1], [0.25, 15.4], [-0.6, 15.4], [-0.6, 12.75]], E);
    k.mat('roof', '#a8a59c').prism(E, 12.7, 12.85, { walls: false });
    if (L < 2) {
      for (const [x, lines] of [[-5.8, ['THIS BUILDING A GIFT', 'OF ANDREW CARNEGIE']], [0, ['WASHINGTON', 'PVBLIC LIBRARY']], [5.8, ['DEDICATED TO THE DIFFVSION', 'OF KNOWLEDGE']]]) { k.mat('marble', TRIM).box(4.3, 1.5, 0.16, x, 13.25, ZF + 0.06); lines.forEach((t, i) => k.at(x, 14.25 - i * 0.48, ZF + 0.16, () => k.text(t, { size: 0.17, color: '#6e675a' }))); }
      for (const x of [-2.9, 2.9]) { k.mat('marble', TRIM).box(1.0, 1.4, 0.2, x, 13.2, ZF + 0.08); for (const dx of [-0.55, 0.55]) cherub(k, x + dx, 13.0, ZF + 0.28, 1.7); }
      for (const s of [-1, 1]) { const x = s * 11.85; k.mat('marble', TRIM).at(x, 12.8, ZF + 0.1, () => { k.pediment(6.4, 1.9, 0.65, { rake: 0.28 }); k.at(0, 0.25, 0.5, () => relief(k, 3.6, 1.1)); }); k.mat('limestone', MARBLE).box(6.3, 0.7, 0.9, x, 15.3, ZF - 0.6); }
      // parapet crest
      k.mat('marble', TRIM); for (let i = 0; i <= 24; i++) k.box(0.28, 0.28, 0.28, -HW + 0.2 + i * (2 * HW - 0.4) / 24, 15.4, ZF - 0.1);
    }
    // roof: copper hip around a glazed lantern
    k.mat('copper', COPPER).at(0, 15.0, (ZF + ZB) / 2, () => k.hip(2 * HW - 1.6, ZF - ZB - 1.6, 4.6, { run: 7.8, over: 0 }));
    k.mat('copper', '#6f9a89').box(12.8, 0.5, 19.0, 0, 19.55, (ZF + ZB) / 2);
    k.mat('glass', '#35474f').glow(0.1).at(0, 20.05, (ZF + ZB) / 2, () => k.hip(11.6, 17.8, 0.75, { over: 0 })); k.glow(0.75);
    // ---- entrance terrace and stairs
    k.mat('granite', '#bcb6a8');
    k.at(0, 0.75, ZF, () => k.steps(8.4, 11, 0.15, 0.33, { cheeks: 0 }));
    k.box(21, 2.25, 6.6, 0, -1.5, ZF + 3.3);
    k.at(0, 0, ZF + 6.6, () => { k.steps(21, 5, 0.15, 0.36); k.box(21, 1.5, 1.8, 0, -1.5, 0.9); });
    for (const s of [-1, 1]) {
      k.mat('limestone', MARBLE).box(5.6, 1.15, 0.55, s * 7.45, 0.75, ZF + 3.9); k.mat('marble', TRIM).box(5.8, 0.18, 0.75, s * 7.45, 1.9, ZF + 3.9);
      k.at(s * 7.45, 1.32, ZF + 4.19, () => k.text(s < 0 ? 'A VNIVERSITY' : 'FOR THE PEOPLE', { size: 0.28, spacing: 0.1, color: '#6e675a' }));
      for (const [x, z, h] of [[4.65, ZF + 3.9, 2.1], [10.7, ZF + 4.1, 2.3]]) { k.mat('limestone', MARBLE).box(1.2, h, 1.2, s * x, 0.6, z); k.mat('marble', TRIM).box(1.45, 0.22, 1.45, s * x, 0.6 + h, z); urn(k, s * x, 0.82 + h, z); }
      if (L === 0) for (const x of [1.4, 4.0]) { const p = s * x; k.mat('iron').tube([[p, 3.35, ZF + 0.1], [p, 1.75, ZF + 3.7]], 0.04, 6); k.tube([[p, 2.4, ZF + 0.15], [p, 3.35, ZF + 0.15]], 0.035, 5); k.tube([[p, 0.75, ZF + 3.65], [p, 1.75, ZF + 3.65]], 0.035, 5); }
      lamp(k, s * 13.5, ZF + 8.5);
      k.light(s * 9, 0, ZF + 3, { r: 12, s: 0.7 });
    }
  });
}
