import { Kit } from '../src/kit/kit.mjs';
// CityCenterDC (Foster + Partners with Shalom Baranes, 2013-14). Six buildings, Palmer Alley and the cross passage. +z = H Street.
export const meta = { name: 'CityCenterDC', x: 862.4, z: -1222.1, front: 180, glow: 0.15, lod: [260, 850], replaces: ['b3257', 'b25988', 'b11384', 'b17116', 'b3265', 'b23150', 'b14524', 'b17535', 'b24990', 'b28444'],
  clear: [[-48, 13], [104, 13], [104, 21.5], [-48, 21.5]],
  info: 'Six Foster + Partners buildings of terraces, louvres and glass around Palmer Alley, on the old convention centre site.' };
const B = [
  ['res', 39.4, [[-47.6,13.7],[25.5,13.8],[25.5,6.6],[24.4,6.6],[24.5,3.4],[25.7,3.5],[25.7,-5.1],[24.5,-5.1],[24.5,-7.8],[34.7,-7.8],[34.7,-16.0],[24.6,-16.0],[24.6,-18.3],[25.6,-18.3],[25.6,-28.9],[-47.5,-28.9],[-47.6,-17.5],[-46.2,-17.5],[-46.2,-15.3],[-47.6,-15.3],[-47.6,-7.8],[-46.2,-7.8],[-46.2,-5.3],[-47.6,-5.3],[-47.6,3.1],[-46.4,3.1],[-46.4,6.3],[-47.6,6.3]]],
  ['off', 45.7, [[-72.3,21.1],[-133.4,21.0],[-133.4,25.3],[-134.3,25.3],[-134.3,62.0],[-133.4,62.0],[-133.4,63.1],[-72.7,63.1],[-72.8,62.1],[-72.3,62.1],[-72.3,42.1],[-70.9,42.1],[-70.9,36.2],[-72.3,36.2]]],
  ['res', 39.4, [[42.7,42.8],[24.3,42.6],[24.3,39.4],[27.4,39.4],[27.4,19.2],[5.7,19.2],[5.7,21.1],[-47.7,21.0],[-47.7,28.4],[-44.7,28.4],[-44.7,31.5],[-47.6,31.5],[-47.6,39.9],[-46.3,39.9],[-46.3,42.6],[-47.7,42.6],[-47.7,49.8],[-46.5,49.8],[-46.5,52.1],[-47.5,52.1],[-47.5,63.5],[36.6,63.7],[36.6,52.2],[34.2,52.2],[34.2,51.8],[42.7,51.7]]],
  ['res', 38.6, [[104.1,21.3],[55.3,21.2],[55.3,29.2],[56.5,29.2],[56.5,32.9],[55.3,32.9],[55.2,40.1],[57.2,40.1],[57.2,42.8],[42.7,42.8],[42.7,51.7],[52.0,51.7],[52.0,54.6],[50.7,54.5],[50.7,63.7],[104.0,63.8],[104.0,54.6],[102.8,54.6],[102.8,50.9],[104.0,50.9],[104.0,43.7],[102.7,43.7],[102.7,40.0],[104.0,40.0],[104.0,32.9],[102.9,32.9],[103.0,29.3],[104.1,29.3]]],
  ['off', 45.7, [[-133.3,13.6],[-71.6,13.7],[-71.6,-1.4],[-70.8,-1.4],[-70.8,-7.3],[-71.6,-7.3],[-71.6,-27.2],[-72.3,-27.2],[-72.3,-27.7],[-133.2,-27.7],[-133.2,-27.4],[-134.0,-27.4],[-134.0,11.0],[-133.3,11.0]]],
  ['res', 38.6, [[55.2,13.8],[104.1,13.9],[104.1,5.8],[103.1,5.8],[103.1,2.2],[104.2,2.2],[104.2,-5.0],[102.9,-5.0],[102.9,-8.6],[104.2,-8.6],[104.2,-15.8],[102.9,-15.8],[102.9,-19.5],[104.1,-19.5],[104.2,-28.7],[41.7,-28.8],[41.6,-19.7],[43.0,-19.7],[43.0,-16.0],[41.7,-16.0],[41.7,-7.8],[56.6,-7.8],[56.6,-4.8],[55.4,-4.8],[55.3,1.9],[56.6,1.9],[56.5,5.8],[55.3,5.8]]],
];
const SLAB = '#d9d6ce', GL = '#33505c', GL2 = '#45606a', BRONZE = '#8a6f52', TERRA = '#c9b9a2', STEEL = '#9aa3a8';
export function build(k) {
  const L = k.lod; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const faces = (path, fn) => { const p = Kit.ccw(path).slice().reverse(); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 0.3) continue; let ang = Math.atan2(-dz, dx); const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; // make +z point outward
    const nx = Math.sin(ang), nz = Math.cos(ang); if (inside(path, mx + nx * 0.2, mz + nz * 0.2)) ang += Math.PI; k.at(mx, 0, mz, ang, () => fn(l)); } };
  const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const plane = (w, y, h, x, z) => k.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]);
  // a curtain wall: glass, floor slabs, mullions, louvre screens
  const curtain = (l, y0, y1, kind) => {
    const fh = (y1 - y0) / Math.max(1, Math.round((y1 - y0) / 3.35)), nf = Math.round((y1 - y0) / fh);
    k.mat('glass', kind === 'off' ? GL2 : GL); plane(l, y0, y1 - y0, 0, -0.35);
    if (L === 2) { k.mat('precast', SLAB); for (let f = 1; f <= nf; f += 2) plane(l, y0 + f * fh - 0.35, 0.35, 0, -0.1); return; }
    for (let f = 0; f <= nf; f++) { const y = y0 + f * fh; k.mat(kind === 'off' ? 'seam' : 'precast', kind === 'off' ? STEEL : SLAB); k.box(l + 0.1, 0.34, 0.66, 0, y - 0.34, -0.13, 'b'); }
    const n = Math.max(1, Math.round(l / 1.55)), sp = l / n;
    if (L === 0) { k.mat('paint', '#b9bdbd'); for (let j = 0; j <= n; j++) plane(0.07, y0, y1 - y0, -l / 2 + j * sp, -0.3); }
    if (kind === 'off') { if (L === 0) { k.mat('seam', STEEL); for (let f = 0; f < nf; f++) for (const d of [2.25, 2.6]) k.box(l, 0.07, 0.4, 0, y0 + f * fh + d, 0.12, 'b'); for (let j = 0; j <= n; j += 4) k.box(0.1, y1 - y0, 0.65, -l / 2 + j * sp, y0, 0, 'bd'); } return; }
    // residential: timber-bronze and stone louvre panels, staggered floor by floor, with glass balcony rails
    const m = Math.max(1, Math.round(l / 3.1)), bw = l / m;
    for (let f = 0; f < nf; f++) for (let j = 0; j < m; j++) { const r = rnd(); if (r > 0.46) continue; const x = -l / 2 + (j + 0.5) * bw, w = bw * (r < 0.2 ? 0.62 : 0.38), y = y0 + f * fh; k.mat('paint', r < 0.3 ? BRONZE : TERRA); if (L === 0) { const s = Math.max(3, Math.round(w / 0.24)); for (let q = 0; q < s; q++) k.box(0.09, fh - 0.34, 0.2, x - w / 2 + (q + 0.5) * w / s, y, 0.02, 'bud'); } else plane(w, y, fh - 0.34, x, -0.1); }
    if (L === 0) for (let f = 1; f < nf; f++) { k.mat('glass', '#7c99a2'); plane(l, y0 + f * fh, 0.95, 0, 0.02); k.mat('seam', STEEL); k.box(l, 0.05, 0.06, 0, y0 + f * fh + 0.95, 0.02, 'b'); }
  };
  for (const [kind, H, P] of B) {
    const xs = P.map(p => p[0]), zs = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, S = H - 6.6;
    // double-height shopfronts with canopy
    faces(P, l => { k.glow(0.55); k.mat('glass', '#3d4a50'); plane(l, -1.5, 6.3, 0, -0.55); k.glow(0.15); if (L === 0) { k.mat('emissive', '#d8b884'); plane(l - 0.8, 3.42, 0.14, 0, -0.45); } if (L < 2) { k.mat('paint', '#33363a'); const n = Math.max(1, Math.round(l / 3.2)); for (let j = 0; j <= n; j++) k.box(0.1, 6.3, 0.16, -l / 2 + j * l / n, -1.5, -0.47, 'b'); k.box(l, 0.1, 0.14, 0, 3.3, -0.48, 'b'); if (l > 8) { k.mat('seam', '#4b5258'); k.box(l - 1.2, 0.14, 1.3, 0, 3.75, 0.1); } k.mat('granite', '#8f8a84'); for (let j = 0; j <= n; j += 2) k.box(0.7, 6.3, 0.7, -l / 2 + 0.35 + j * (l - 0.7) / n, -1.5, -0.35, 'bd'); } });
    k.mat('precast', SLAB); k.sweep([[-0.6, 4.75], [0.15, 4.75], [0.15, 5.5], [-0.6, 5.5]], P);
    faces(P, l => curtain(l, 5.5, S, kind));
    k.mat('roof', '#b7b0a2').prism(P, S - 0.05, S + 0.05, { walls: false });
    k.mat('precast', SLAB).sweep([[-0.3, S], [0.25, S], [0.25, S + 0.35], [-0.3, S + 0.35]], P);
    // glass terrace rail, then two set-back storeys
    if (L < 2) { k.mat('glass', '#7c99a2'); faces(P, l => plane(l, S + 0.35, 0.95, 0, 0.05)); }
    const inX = Math.min(8, (x1 - x0) * 0.1), inZ = Math.min(6, (z1 - z0) * 0.15), top = Kit.rect(x1 - x0 - 2 * inX, z1 - z0 - 2 * inZ, cx, cz);
    faces(top, l => curtain(l, S + 0.05, H - 0.6, kind));
    k.mat('precast', SLAB).sweep([[-0.5, H - 0.6], [0.7, H - 0.5], [0.7, H - 0.15], [-0.5, H - 0.15]], top);
    k.mat('roof', '#a9a49a').prism(top, H - 0.3, H - 0.18, { walls: false });
    if (L < 2) { k.mat('paint', '#7d8487'); k.box((x1 - x0) * 0.42, 1.7, (z1 - z0) * 0.22, cx, H - 0.2, cz);
      for (let i = 0; i < 14; i++) { const t = i / 14, px = x0 + 2.5 + (x1 - x0 - 5) * ((t * 7) % 1), pz = i < 7 ? z0 + 2 : z1 - 2; if (!inside(P, px, pz)) continue; k.mat('wood', '#6b533c').box(3.2, 0.5, 1.2, px, S + 0.05, pz); k.mat('hedge').ellipsoid(1.3, 0.55, 0.6, { x: px, y: S + 0.75, z: pz, seg: 8 }); } }
  }
  // rooftop pool of the north-west residences
  k.mat('water', '#3fb0c4').box(9.5, 0.15, 3.6, -11, 39.25, 7.0); k.mat('precast', SLAB).box(11.5, 0.12, 5.4, -11, 39.15, 7.0);
  // glazed links bridging the alley
  for (const [x, w, y0, y1] of [[-24, 5, 12, 25], [73, 5.5, 8, 15], [-90.2, 5.7, 30, 39]]) { k.mat('glass', GL2).box(w, y1 - y0, 7.3, x, y0, 17.45); for (let y = y0; y <= y1; y += 3.3) k.mat('seam', STEEL).box(w + 0.2, 0.25, 7.5, x, y - 0.2, 17.45); }
  // ---- Palmer Alley and the cross passage: paving, planters, strings of lights
  k.mat('paver', '#a79a8a').box(148, 0.12, 5.1, 28.3, -0.06, 16.5); k.box(6.8, 0.12, 93, 38.2, -0.055, 17.5);
  if (L < 2) { for (let x = -42; x <= 100; x += 6.5) { const sag = []; for (let i = 0; i <= 8; i++) { const t = i / 8; sag.push([x + (i % 2 ? 0.0 : 0.0) + t * 3.2, 6.4 - Math.sin(Math.PI * t) * 0.9, 13.8 + t * 5.6]); } k.mat('iron').solid(false); if (L === 0) for (let i = 0; i < 8; i++) k.tube([sag[i], sag[i + 1]], 0.012, 4); k.mat('emissive'); for (let i = 1; i < 8; i++) k.ellipsoid(0.07, 0.09, 0.07, { x: sag[i][0], y: sag[i][1] - 0.08, z: sag[i][2], seg: 5 }); k.solid(true); }
    for (const x of [-30, -8, 16, 60, 86]) { k.mat('granite', '#77726d').box(2.6, 0.55, 0.8, x, 0, 14.9); k.mat('hedge').ellipsoid(1.2, 0.45, 0.35, { x, y: 0.75, z: 14.9, seg: 8 }); } }
  for (const x of [-30, 5, 70]) k.light(x, 4, 16.5, { r: 10 });
  // names over the entrances to the alley
  if (L < 2) for (const [x, z, a] of [[38.2, 63.9, 0], [38.2, -28.9, Math.PI]]) k.at(x, 0, z, a, () => { k.mat('seam', '#3c4247').box(8.6, 0.8, 0.2, 0, 4.7, 0); k.at(0, 5.1, 0.12, () => k.text('CITYCENTERDC', { size: 0.46, color: '#f1ede4', font: 'sans-serif', spacing: 0.18, emissive: 0.8 })); });
}
