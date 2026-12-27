import { Kit } from '../src/kit/kit.mjs';
// World Bank Group headquarters, 1818 H Street NW (Kohn Pedersen Fox, 1997). Front = H Street (north). The code below is written in
// survey coordinates (+x east, +z south) and turned half round so that local +z faces H Street.
export const meta = { name: 'World Bank Headquarters', x: -625.3, z: -1050.6, front: 0, glow: 0.2, lod: [260, 850], replaces: ['b29759'],
  clear: [[-9, 56], [9, 56], [9, 63], [-9, 63]],
  info: 'The World Bank\'s headquarters: white frame and glass around a great glazed atrium, with its main door on H Street.' };
const WHITE = '#dbd9d2', GL = '#2f5058', GL2 = '#3c636b', STEEL = '#c4c9ca';
export function build(k) {
  const L = k.lod; k.rotY(Math.PI);
  const white = () => k.mat('precast', WHITE), steel = () => k.mat('seam', STEEL);
  const face = (a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(l)); };
  const plane = (w, y, h, x, z) => k.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]);
  const G = 8.6, F = 3.9, N = 8, TOP = G + N * F;
  // outline, anticlockwise from above so that each face() looks outward
  const P = [[-70.5, -55.2], [-70.3, -42], [-73.5, -32.5], [-73.3, 32.3], [-71.2, 32.3], [-71.2, 54.5], [-57.7, 57.7], [21.7, 57.5], [21.6, 55.4], [41.9, 52.6], [42.9, 55.5], [50.9, 55.5], [50.9, 48.9], [48.1, 48.7], [47.7, 21.4], [51.8, 20.9], [51.1, -13.4], [50.8, -37.1], [50.4, -43.6], [52.9, -47.9], [52.9, -56], [3.3, -56.2], [-4.9, -55.6], [-30.6, -55.2], [-62.2, -55.9]];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; face(a, b, l => {
    if (l < 0.4) return;
    // base: double-height glass behind white piers
    k.glow(0.55); k.mat('glass', '#33464a'); plane(l, -2, G + 2, 0, -0.45); k.glow(0.2);
    const m = Math.max(1, Math.round(l / 8.8)), bw = l / m;
    white(); for (let j = 0; j <= m; j++) { const x = -l / 2 + j * bw, cx = Math.max(-l / 2 + 0.45, Math.min(l / 2 - 0.45, x)); k.box(0.9, G + 2, 0.8, cx, -2, -0.3, 'bd'); }
    k.box(l + 0.1, 0.9, 0.9, 0, G - 0.9, -0.2, 'b'); if (L < 2) { steel(); k.box(l, 0.14, 0.14, 0, 4.2, -0.4, 'b'); for (let x = -l / 2 + 1.5; x < l / 2; x += 2.2) k.box(0.08, G - 0.9, 0.08, x, 0, -0.4, 'bd'); }
    k.mat('granite', '#8d8984'); k.box(l, 2.5, 0.4, 0, -2, -0.2, 'b');
    // shaft
    k.mat('glass', GL); plane(l, G, N * F, 0, -0.3);
    for (let f = 0; f < N; f++) { const y = G + f * F; white(); plane(l, y, 1.05, 0, 0); if (L < 2) { k.quad([-l / 2, y + 1.05, 0], [l / 2, y + 1.05, 0], [l / 2, y + 1.05, -0.3], [-l / 2, y + 1.05, -0.3]); k.quad([-l / 2, y, -0.3], [l / 2, y, -0.3], [l / 2, y, 0], [-l / 2, y, 0]); } if (L === 0) { steel(); k.box(l, 0.08, 0.35, 0, y + 3.0, -0.14, 'b'); } }
    if (L < 2) { steel(); const n = Math.max(1, Math.round(l / 1.47)); for (let j = 1; j < n; j++) { if (L && j % 3) continue; k.box(0.07, N * F, 0.12, -l / 2 + j * l / n, G, -0.24, 'bud'); } }
    white(); for (let j = 0; j <= m; j++) { const x = Math.max(-l / 2 + 0.3, Math.min(l / 2 - 0.3, -l / 2 + j * bw)); k.box(0.6, TOP - G, 0.5, x, G, -0.05, 'bd'); }
    // crown: parapet and projecting sunshade
    k.box(l + 0.1, 1.2, 0.6, 0, TOP, -0.15, 'b');
    if (L < 2 && l > 6) { steel(); k.box(l, 0.18, 0.3, 0, TOP + 0.55, 1.55); for (let x = -l / 2 + 0.6; x < l / 2; x += L ? 4.4 : 1.47) k.box(0.1, 0.16, 1.7, x, TOP + 0.55, 0.85); }
  }); }
  k.mat('roof', '#c4c0b6').prism(P, TOP + 0.6, TOP + 0.75, { walls: false });
  // set-back upper storeys and plant
  const set = (x0, x1, z0, z1, h) => { const r = Kit.rect(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2); const q = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]; for (let i = 0; i < 4; i++) face(q[i], q[(i + 1) % 4], l => { k.mat('glass', GL2); plane(l, TOP + 0.6, h - TOP - 1.2, 0, 0); if (L < 2) { steel(); for (let x = -l / 2; x <= l / 2 + 0.01; x += l / Math.max(1, Math.round(l / 2.9))) k.box(0.12, h - TOP - 0.6, 0.14, x, TOP + 0.6, 0.02, 'bd'); } white(); k.box(l + 0.6, 0.6, 0.7, 0, h - 0.6, 0.05, 'b'); }); k.mat('roof', '#b9b5ab').prism(r, h - 0.2, h - 0.05, { walls: false }); };
  set(-60.2, 18.3, -42, -30, 46); set(-62, -43, -8, 45, 45.5); set(-37.2, 38, 33.4, 45, 44.6); set(31, 50, -42, -14, 47.2); set(17.7, 35.8, -30, -3, 45.6); set(18, 36, -2.8, 33.2, 42.8);
  // west wing roof louvres
  steel(); if (L < 2) for (let i = 0; i < 9; i++) k.box(17, 0.7, 1.2, -52.5, 45.6, -5 + i * 3);
  // ---- the great atrium roof: a shallow glass vault on white trusses
  const x0 = -37.1, x1 = 17.5, z0 = -16.6, z1 = 32.7, nz = L === 2 ? 4 : 12, Y = t => 48.8 + 6 * Math.sin(Math.PI * t), Z = t => z0 + (z1 - z0) * t;
  for (let i = 0; i < nz; i++) { const a = i / nz, b = (i + 1) / nz; k.mat('glass', '#8fb6bd'); k.quad([x0, Y(b), Z(b)], [x1, Y(b), Z(b)], [x1, Y(a), Z(a)], [x0, Y(a), Z(a)]);
    for (const [x, s] of [[x0, -1], [x1, 1]]) { k.mat('glass', GL2); const q = [[x, TOP + 0.6, Z(b)], [x, TOP + 0.6, Z(a)], [x, Y(a), Z(a)], [x, Y(b), Z(b)]]; k.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]])); }
    if (L < 2) { white(); k.tube([[x0, Y(a) + 0.05, Z(a)], [x1, Y(a) + 0.05, Z(a)]], 0.09, 4); } }
  k.mat('glass', GL2); k.quad([x1, TOP + 0.6, z0], [x0, TOP + 0.6, z0], [x0, Y(0), z0], [x1, Y(0), z0]); k.quad([x0, TOP + 0.6, z1], [x1, TOP + 0.6, z1], [x1, Y(1), z1], [x0, Y(1), z1]);
  white(); for (let j = 0; j <= 16; j++) { const x = x0 + (x1 - x0) * j / 16; if (L === 2) continue; for (let i = 0; i < nz; i++) { const a = i / nz, b = (i + 1) / nz; k.tube([[x, Y(a) + 0.12, Z(a)], [x, Y(b) + 0.12, Z(b)]], j % 4 ? 0.1 : 0.22, 4); } if (L < 2) { k.box(0.22, 8.4, 0.22, x, TOP + 0.6, z0 - 0.05); k.box(0.22, 8.4, 0.22, x, TOP + 0.6, z1 + 0.05); } }
  white(); for (const z of [z0, z1]) k.box(x1 - x0 + 1.2, 0.7, 0.9, (x0 + x1) / 2, 48.3, z);
  // ---- H Street entrance (north): tall glazed bay, canopy, name and flags
  k.at(-1, 0, -56.2, Math.PI, () => {
    k.glow(0.45); k.mat('glass', '#6d98a0'); plane(15, 0, TOP - 3, 0, 0.55); k.mat('glass', GL2); for (const s of [-1, 1]) k.at(s * 7.5, 0, 0.27, Math.PI / 2 * s, () => plane(0.56, 0, TOP - 3, 0, 0)); k.glow(0.2);
    white(); for (const x of [-8, 8]) k.box(1.2, TOP + 3.4, 1.7, x, -1, 0.4); k.box(17.2, 1.0, 1.8, 0, TOP - 3, 0.4);
    steel(); for (let x = -5; x <= 5; x += 2.5) k.box(0.12, TOP - 3, 0.2, x, 0, 0.65); if (L < 2) for (let y = 4.4; y < TOP - 3; y += 3.9) k.box(14.8, 0.14, 0.22, 0, y, 0.66);
    white(); k.box(16.5, 0.45, 5, 0, 5.2, 2.6); steel(); k.box(16.7, 0.12, 5.2, 0, 5.65, 2.6); for (const x of [-7.2, 7.2]) k.at(x, 0, 4.6, () => k.cylinder(0.17, 5.2, { seg: 10 }));
    k.mat('paint', '#10324f'); k.box(9.4, 0.95, 0.18, 0, 5.75, 4.9); k.at(0, 6.22, 5.02, () => k.text('THE WORLD BANK', { size: 0.55, color: '#f4f4f0', font: 'sans-serif', weight: 700, spacing: 0.14, emissive: 0.5 }));
    // globe emblem
    if (L < 2) { steel(); k.at(0, 8.6, 1.0, () => { const ring = f => { const p = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2; p.push(f(a)); } k.tube(p, 0.07, 5); }; for (const w of [1.7, 1.15, 0.5]) ring(a => [Math.cos(a) * w, Math.sin(a) * 1.7, 0]); for (const h of [-0.85, 0, 0.85]) { const w = Math.sqrt(1.7 * 1.7 - h * h); k.tube([[-w, h, 0], [w, h, 0]], 0.06, 5); } }); }
    for (const x of [-12, -10, 10, 12]) k.at(x, 0, 4, () => k.flag(9));
    k.light(-5, 4, 5, { r: 11 }); k.light(5, 4, 5, { r: 11 });
  });
}
