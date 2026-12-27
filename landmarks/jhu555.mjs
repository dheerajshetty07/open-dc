import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Johns Hopkins University Bloomberg Center (former Newseum)', lon: -77.01920, lat: 38.89310, front: 180, replaces: ['b1509'], glow: 0.45, lod: [200, 700],
  clear: [[-47, -43], [43, -43], [43, 32], [13, 40], [-47, 20]],
  info: '555 Pennsylvania Avenue: built as the Newseum in 2008 and reopened in 2023 as Johns Hopkins University’s Washington home, faced in Tennessee pink marble.' };
const PINK = '#c7aa9d', PINK2 = '#bb9d91', WHITE = '#dcd9d2', FR = '#9ea2a3';
const A = Math.atan(14.1 / 41.3); // Pennsylvania Avenue skew
export function build(k) {
  const L = k.lod;
  // glazed wall from a to b (outward to the left of travel, seen from above with +z down): curtain wall with slab lines and fins
  const curtain = (a, b, y0, y1, { floor = 4.3, bay = 3, tint = '#2a3f48' } = {}) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => { k.mat('glass', tint).quad([-l / 2, y0, 0], [l / 2, y0, 0], [l / 2, y1, 0], [-l / 2, y1, 0]);
      if (L === 2) return; k.mat('paint', FR).solid(false); for (let y = y0 + floor; y < y1 - 1; y += floor) k.box(l, .22, .12, 0, y, .04, 'b'); const n = Math.max(1, Math.round(l / (L ? bay * 2 : bay))); for (let i = 0; i <= n; i++) k.box(.09, y1 - y0, .16, -l / 2 + l * i / n, y0, .06, 'b'); k.solid(true); }); };
  // a skewed volume: glazed walls, stone roof edge
  const vol = (pts, y0, y1, opt) => { const p = Kit.ccw(pts); for (let i = 0; i < p.length; i++) curtain(p[i], p[(i + 1) % p.length], y0, y1, opt); k.mat('roof', '#cfccc4').prism(pts, y1 - .2, y1, { walls: false, bottom: true }); k.mat('paint', WHITE).sweep([[0, y1 - .7], [.35, y1 - .7], [.35, y1 + .35], [-.3, y1 + .35], [-.3, y1 - .1]], p); };
  const t = Math.tan(A), P = (x, z0) => [x, z0 + (x + 28.6) * t]; // z0 = depth of the line where x = -28.6
  // ---- rear (C Street) block
  const rear = [[-45.6, -41.2], [36.6, -41.2], [36.6, -28.4], [30, -28.4], [30, -15], [-45.6, -15]];
  vol(rear, -1.5, 37, { floor: 3.6, bay: 4 });
  k.mat('limestone', PINK).box(8, 38.6, 26.2, -41.55, -1.5, -28.1); k.mat('limestone', PINK).box(5, 38.6, 13, 34.2, -1.5, -34.6);
  k.mat('limestone', WHITE).box(50, 2.4, 9, -6, 37, -33);
  // ---- three stepped bars parallel to the avenue
  vol([P(-45.7, 14), P(14, 14), P(14, 23.6), P(-45.7, 23.6)], -1.5, 23, { floor: 5.6 });
  vol([P(-45.7, -1), P(33, -1), P(33, 14.2), P(-45.7, 14.2)], -1.5, 33.6, { floor: 5.3 });
  vol([P(-37, -17), P(31, -17), P(31, -.8), P(-37, -.8)], 20, 42.6, { floor: 4.6 });
  // fill behind the tall bar
  vol([[-45.6, -15], [30, -15], P(30, -.8), P(-45.6, -.8)], -1.5, 25, { floor: 5 });
  vol([P(14, 14), [30.3, 25.6], [42.2, 30.6], [42.2, -28.4], [30, -28.4], P(30, 0)], -1.5, 24.5, { floor: 4.8 });
  // ---- Pennsylvania Avenue front, in a frame running along the facade (x from the west corner)
  k.at(-28.6, 0, 23.6, -A, () => {
    const W0 = -18, W1 = 45;
    // ground floor: granite piers and entrance
    k.mat('granite', '#8f8a84'); for (let x = W0; x <= W1 - 3; x += 7) k.box(.8, 6, .9, x, -1.5, .4);
    k.mat('paint', WHITE).box(W1 - W0, .7, 1.6, (W0 + W1) / 2, 5.6, .5);
    // the pink marble tower, where the First Amendment tablet once stood
    k.mat('marble', PINK).box(13, 34, 2.2, 27, -1.5, .4);
    k.mat('marble', PINK2); if (L < 2) for (let y = 7; y < 32; y += 2.6) k.box(13.04, .07, 2.24, 27, y, .4);
    k.mat('paint', WHITE).box(13.6, .5, 2.8, 27, 32.5, .4);
    k.at(27, 27.5, 1.53, () => k.text('JOHNS HOPKINS', { size: .9, color: '#2b3446', spacing: .08 }));
    k.at(27, 25.6, 1.53, () => k.text('UNIVERSITY', { size: .75, color: '#2b3446', spacing: .2 }));
    k.at(27, 23.4, 1.53, () => k.text('BLOOMBERG CENTER', { size: .55, color: '#2b3446', spacing: .12 }));
    // the great framed window over the avenue
    k.mat('paint', WHITE); k.box(1.1, 19, 2.6, -8, 8, 1.2); k.box(1.1, 19, 2.6, 20, 8, 1.2); k.box(29.1, 1.1, 2.6, 6, 26.4, 1.2); k.box(29.1, 1.1, 2.6, 6, 8, 1.2);
    curtain([-7.5, 1.0], [19.5, 1.0], 9, 26.5, { floor: 5.8, bay: 2.7, tint: '#3a5560' });
    // terraces: glass guards and the upper loggia
    if (L < 2) { k.mat('glass', '#8fb0b8').solid(false); for (const [x0, x1, y, z] of [[W0, 14 + 28.6, 23.4, -.15], [W0, 42, 34, -9.7]]) { k.box(x1 - x0, 1.0, .05, (x0 + x1) / 2, y, z); k.mat('paint', FR).box(x1 - x0, .06, .1, (x0 + x1) / 2, y + 1.0, z); k.mat('glass', '#8fb0b8'); } k.solid(true);
      k.mat('paint', WHITE); for (let x = -12; x <= 40; x += 6.5) k.box(.3, 8.2, .3, x, 33.6, -10.4); k.box(56, .5, 3.2, 13.5, 41.6, -10.6);
      k.mat('hedge', '#50663f').solid(false); for (let x = W0 + 2; x < 40; x += 3.4) { k.ellipsoid(.8, .5, .8, { x, y: 23.6, z: -1.4, seg: 7 }); } k.solid(true); }
    // west stone pier and canopy
    k.mat('marble', PINK).box(5, 24.8, 1.6, -15.5, -1.5, .1);
    k.mat('paint', WHITE).box(14, .35, 3.4, 6, 4.4, 1.7);
    k.at(6, 4.95, 3.42, () => k.text('555 PENNSYLVANIA AVENUE', { size: .42, color: '#2b3446', spacing: .1 }));
    if (L < 2) { for (const x of [1, 4, 7, 10]) { k.mat('paint', FR).box(.12, 3.6, .2, x, 0, .12); } for (const x of [-2, 6, 14, 24, 32]) k.light(x, 4, 2.5, { r: 9 }); }
  });
  // roof plant
  k.mat('paint', '#a9aba9'); if (L < 2) for (const [x, z] of [[-32, -34], [-16, -35], [2, -36], [20, -34]]) k.box(7, 2.2, 4, x, 39.3, z);
}
