import { Kit } from '../src/kit/kit.mjs';
// National Geographic Society, 17th Street building (Edward Durell Stone, 1963). Origin = tower centre; +z = M Street, +x = 17th Street.
export const meta = { name: 'National Geographic Headquarters', x: -248.25, z: -1738.9, front: 0, glow: 0.25, lod: [200, 700], replaces: ['b1086'],
  info: 'Edward Durell Stone\'s 1963 headquarters, ringed with white marble fins; the yellow frame marks the museum entrance on M Street.' };
const MARBLE = '#e3e0d8', DARK = '#2b2b2e', GL = '#263540';
export function build(k) {
  const L = k.lod, W = 33.4, D = 86.6, Y0 = 6.2, FL = 3.55, N = 9, Y1 = Y0 + N * FL;
  const marble = () => k.mat('marble', MARBLE);
  // podium
  k.mat('granite', '#8d8985').box(W + 3, 2.1, D + 3, 0, -1.6, 0);
  // recessed glass lobby
  k.mat('glass', '#34444c').box(W - 6, Y0 - 0.5, D - 6, 0, 0.5, 0, 'ud');
  if (L < 2) { k.mat('bronze', '#5a4d38'); k.sides(W - 6, D - 6, (i, l) => { for (let x = -l / 2 + 2; x < l / 2; x += 2.2) k.box(0.09, Y0 - 0.6, 0.1, x, 0.5, 0.04); k.box(l, 0.12, 0.12, 0, 3.6, 0.04); }); }
  // black granite piers of the ground colonnade
  k.sides(W, D, (i, l) => { const n = Math.round(l / 7.8); for (let j = 0; j <= n; j++) { if (j === n) continue; const x = -l / 2 + 0.55 + j * (l - 1.1) / n; k.mat('granite', '#35353a').box(0.85, Y0 - 0.5, 0.85, x, 0.5, -0.55); } });
  k.mat('paint', '#d9d5cc').prism(Kit.rect(W, D), Y0 - 0.45, Y0 - 0.4, { walls: false, top: false, bottom: true });
  // shaft: dark glass, black spandrels, marble floor slabs and fins
  const gw = W - 1.6, gd = D - 1.6;
  k.mat('glass', GL).box(gw, Y1 - Y0, gd, 0, Y0, 0, 'ud');
  k.sides(W, D, (i, l) => {
    const n = i % 2 ? 46 : 17, sp = (l - 0.5) / n;
    for (let f = 0; f < N; f++) { const y = Y0 + f * FL; k.mat('granite', '#2a2a2e').box(l - 1.5, 0.85, 0.1, 0, y, -0.76, 'bd'); if (L < 2) { marble(); k.box(l - 0.1, 0.16, 0.55, 0, y - 0.08, -0.52, 'b'); } if (L === 0) { k.mat('paint', '#8d9396'); k.box(l - 1.5, 0.06, 0.05, 0, y + 2.4, -0.77, 'b'); } }
    marble(); if (L < 2) for (let j = 0; j <= n; j++) { const x = -(l - 0.5) / 2 + j * sp; k.box(0.34, Y1 - Y0, 0.78, x, Y0, -0.4, 'bd'); } else for (let j = 0; j <= n; j += 3) k.box(0.7, Y1 - Y0, 0.5, -(l - 0.5) / 2 + j * sp, Y0, -0.55, 'bd');
  });
  // base slab and crowning cornice
  marble(); k.sweep([[-0.9, Y0 - 0.5], [0.7, Y0 - 0.5], [0.7, Y0 + 0.05], [-0.9, Y0 + 0.05]], Kit.rect(W, D));
  k.sweep([[-0.9, Y1], [0.35, Y1], [1.15, Y1 + 0.45], [1.15, Y1 + 0.95], [0.3, Y1 + 0.95], [0.3, Y1 + 0.75], [-0.9, Y1 + 0.75]], Kit.rect(W, D));
  if (L === 0) k.sides(W, D, (i, l) => { marble(); const n = i % 2 ? 46 : 17, sp = (l - 0.5) / n; for (let j = 0; j <= n; j++) k.box(0.34, 0.45, 0.9, -(l - 0.5) / 2 + j * sp, Y1, 0.2, 'b'); });
  k.mat('roof', '#cfcac0').prism(Kit.rect(W - 0.4, D - 0.4), Y1 + 0.6, Y1 + 0.75, { walls: false });
  // penthouse and plant (positions from the aerial survey)
  marble(); k.box(19, 4.6, 45, -0.6, Y1 + 0.7, 0); k.mat('roof', '#b9b8b2').box(18.4, 0.15, 44.4, -0.6, Y1 + 5.3, 0);
  k.mat('paint', '#5d666b'); k.box(14, 1.8, 10, -0.6, Y1 + 0.7, -30); if (L < 2) { for (let i = 0; i < 5; i++) k.box(1.8, 0.8, 7, -5.6 + i * 2.5, Y1 + 2.5, -30); k.box(10, 0.9, 6, -0.6, Y1 + 5.4, -16); }
  // M Street entrance: canopy, yellow frame and lettering
  k.at(0, 0, D / 2, () => {
    marble(); k.box(13, 0.35, 3.2, 0, 4.3, 0.6); k.at(0, 4.82, 2.22, () => k.text('NATIONAL GEOGRAPHIC', { size: 0.55, color: '#1c1c1e', font: 'sans-serif', weight: 700, spacing: 0.12 })); k.mat('paint', '#efece4').box(10, 0.85, 0.1, 0, 4.65, 2.14);
    k.mat('paint', '#ffcc00').glow(0.8); k.box(0.34, 3.3, 0.34, -8.4, 0.5, 1.6); k.box(0.34, 3.3, 0.34, -6.3, 0.5, 1.6); k.box(2.44, 0.34, 0.34, -7.35, 3.46, 1.6); k.box(2.44, 0.34, 0.34, -7.35, 0.5, 1.6); k.glow(0.25);
    k.mat('granite', '#8d8985'); k.at(0, 0, 1.5, () => k.steps(14, 3, 0.167, 0.36));
    k.light(-5, 3.5, 2.5, { r: 9 }); k.light(5, 3.5, 2.5, { r: 9 });
  });
  k.at(10, 0.5, D / 2 + 3, () => k.flag(11)); k.at(13, 0.5, D / 2 + 3, () => k.flag(11));
  // roll of the society above the colonnade on 17th Street
  if (L < 2) k.at(W / 2 + 0.72, Y0 - 0.22, 24, () => { k.rotY(Math.PI / 2); k.text('NATIONAL GEOGRAPHIC SOCIETY', { size: 0.34, color: '#4a463e', font: 'sans-serif', spacing: 0.2 }); });
}
