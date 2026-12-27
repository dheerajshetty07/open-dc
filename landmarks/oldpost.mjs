// Old Post Office (1899), 1100 Pennsylvania Avenue NW. Front = Pennsylvania Avenue (north). +x = west (12th Street).
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Old Post Office', lon: -77.02750, lat: 38.89410, front: 0, replaces: ['b24674'], glow: 0.65, lod: [320, 1000],
  info: 'The Romanesque Old Post Office of 1899 and its 96 metre clock tower, saved from demolition in the 1970s and now a hotel; the tower is run by the National Park Service.' };
const STONE = '#b4b1a9', LIGHT = '#c4c1b8', DARK = '#8d8a84', SLATE = '#4a525c';
const WALL = [[-23,48.4],[-7,48.4],[-7,47.8],[21.3,47.8],[21.3,48.4],[37.9,48.4],[37.9,11],[33.9,11],[33.9,-7],[37.9,-7],[37.9,-44],[21.3,-44],[21.3,-40.2],[-7,-40.2],[-7,-44],[-23,-44]];
const TUR = [[-21.7,47.4],[-8.3,47.4],[22.7,47.4],[36.6,47.4],[36.8,12],[36.8,-8],[36.6,-43],[22.7,-43],[-8.3,-43],[-21.7,-43],[-21.9,-8],[-21.9,12]];
const H = 36, TX = 6.85, TZ = 38.5, TW = 13.6;
function edges(k, pts, fn) { const p = Kit.ccw(pts); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; k.at(mx, 0, mz, Math.atan2(nx, nz), () => fn(L, nx, nz, mx, mz, a, b)); } }
const glass = (mull) => (k, o) => { const w = o.w / 2, yt = o.arch ? o.h - w : o.h; k.mat('glass'); k.quad([-w, 0, 0], [w, 0, 0], [w, yt, 0], [-w, yt, 0]); if (o.arch) { const n = k.lod ? 4 : 8; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n; k.tri([0, yt, 0], [w * Math.cos(a), yt + w * Math.sin(a), 0], [w * Math.cos(b), yt + w * Math.sin(b), 0]); } } if (k.lod === 0) { k.mat('paint', '#5a4034').solid(false); k.box(0.1, yt + (o.arch ? w * 0.9 : 0), 0.05, 0, 0, 0.03, 'bud'); for (let i = 1; i <= mull; i++) k.box(o.w, 0.1, 0.05, 0, yt * i / (mull + (o.arch ? 0 : 1)), 0.03, 'blr'); } };
/** wall with openings; y base -1.5 */
function facade(k, L, ops) {
  k.mat('granite', STONE);
  if (k.lod === 0) {
    const o = ops.map(q => ({ ...q, y: q.y + 1.5, fill: q.fill || glass(q.mull ?? 1), reveal: q.reveal ?? 0.45 }));
    k.at(0, -1.5, 0, () => { k.wall(L, H + 1.5, o); k.mat('granite', LIGHT).solid(false); for (const q of o) { if (q.arch) { const y1 = q.y + q.h - q.w / 2, r = q.w / 2, w = q.ring ?? 0.4, n = 9; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, p = (t, R) => [q.x + Math.cos(t) * R, y1 + Math.sin(t) * R, 0.14]; k.quad(p(a, r), p(a, r + w), p(b, r + w), p(b, r)); k.quad([...p(a, r + w).slice(0, 2), 0], [...p(b, r + w).slice(0, 2), 0], p(b, r + w), p(a, r + w)); } k.box(0.24, q.h - r, 0.2, q.x - r - 0.12, q.y, 0.1, 'b'); k.box(0.24, q.h - r, 0.2, q.x + r + 0.12, q.y, 0.1, 'b'); } else k.box(q.w + 0.3, 0.3, 0.14, q.x, q.y + q.h, 0.07, 'b'); k.box(q.w + 0.3, 0.18, 0.24, q.x, q.y - 0.18, 0.12, 'b'); } k.solid(true); });
  } else { k.at(0, -1.5, 0, () => k.wall(L, H + 1.5, [])); k.mat('glass'); for (const q of ops) { const t = q.y + q.h - (q.arch ? q.w * 0.2 : 0); k.quad([q.x - q.w / 2, q.y, 0.05], [q.x + q.w / 2, q.y, 0.05], [q.x + q.w / 2, t, 0.05], [q.x - q.w / 2, t, 0.05]); } }
}
/** the standard stack of storeys for one bay centred at x, width w */
function stack(o, x, w, { ground = true } = {}) {
  const pair = (y, h, arch, n = 2, f = 0.74) => { const cw = w * f / n; for (let i = 0; i < n; i++) o.push({ x: x - w * f / 2 + cw * (i + 0.5), y, w: cw * 0.76, h, arch, ring: 0.22 }); };
  if (ground) o.push({ x, y: 1.0, w: w * 0.68, h: 4.8, arch: true, ring: 0.55, reveal: 0.7 });
  pair(8.0, 2.5); pair(11.9, 2.5);
  o.push({ x, y: 16.0, w: w * 0.7, h: 8.2, arch: true, ring: 0.45, mull: 3, reveal: 0.7 });
  pair(25.9, 2.6); pair(30.2, 3.3, true, 3, 0.8);
}
const cone = (k, r, h) => { k.mat('slate', SLATE); k.lathe([[r * 1.12, 0], [r * 0.9, h * 0.18], [0.08, h]], { seg: 14, smooth: true }); k.mat('copper'); k.cylinder(0.07, 1.1, { y: h - 0.1, seg: 5 }); k.ellipsoid(0.2, 0.25, 0.2, { y: h + 0.6, seg: 7 }); };
function turret(k, x, z, r, top, nx, nz) {
  k.at(x, 0, z, () => {
    k.mat('granite', LIGHT); k.cylinder(r, top + 1.5, { y: -1.5, seg: 18, cap: true });
    if (k.lod < 2) { for (const y of [6.6, 15.2, 25, 29.4]) k.lathe([[r, y], [r + 0.18, y + 0.1], [r + 0.18, y + 0.35], [r, y + 0.45]], { seg: 18 }); k.lathe([[r, top - 1.3], [r + 0.4, top - 0.4], [r + 0.4, top], [0, top]], { seg: 18 }); }
    if (k.lod === 0) { k.mat('glass').solid(false); const a0 = Math.atan2(nx, nz); for (const da of [-0.85, 0, 0.85]) k.at(0, 0, 0, a0 + da, () => { for (const [y, h] of [[8.2, 1.9], [12.1, 1.9], [17, 2.4], [21, 2.4], [26.1, 1.8], [31, 2.2], [top - 3.4, 1.6]]) if (y + h < top - 1.3) k.box(0.55, h, 0.08, 0, y, r + 0.01, 'b'); }); k.solid(true); }
    k.at(0, top, 0, () => cone(k, r + 0.15, r * 3.1));
  });
}
/** tall gabled wall dormer rising through the roof; local origin at the wall face, cornice height */
function gableBay(k, w, h1, h2) {
  k.mat('granite', STONE);
  const ops = [-1, 0, 1].map(i => ({ x: i * w * 0.27, y: 0.9, w: w * 0.18, h: h1 - 1.8, arch: true, ring: 0.2, fill: glass(1) }));
  if (k.lod === 0) k.wall(w, h1, ops, { t: 0.5 }); else { k.wall(w, h1, []); k.mat('glass'); for (const q of ops) k.quad([q.x - q.w / 2, q.y, 0.05], [q.x + q.w / 2, q.y, 0.05], [q.x + q.w / 2, q.y + q.h, 0.05], [q.x - q.w / 2, q.y + q.h, 0.05]); }
  k.mat('granite', STONE); k.tri([-w / 2, h1, 0], [w / 2, h1, 0], [0, h1 + h2, 0]);
  for (const s of [-1, 1]) k.quad(...(s > 0 ? [[w / 2, 0, -5], [w / 2, 0, -5], [w / 2, 0, 0], [w / 2, h1, 0]] : [[-w / 2, h1, 0], [-w / 2, 0, 0], [-w / 2, 0, -5], [-w / 2, 0, -5]]));
  k.quad([w / 2, 0, 0], [w / 2, 0, -5], [w / 2, h1, -5], [w / 2, h1, 0]); k.quad([-w / 2, 0, -5], [-w / 2, 0, 0], [-w / 2, h1, 0], [-w / 2, h1, -5]);
  k.mat('slate', SLATE); const D = 11; k.quad([w / 2, h1, -0.15], [w / 2, h1, -D], [0, h1 + h2 - 0.15, -D], [0, h1 + h2 - 0.15, -0.15]); k.quad([-w / 2, h1, -D], [-w / 2, h1, -0.15], [0, h1 + h2 - 0.15, -0.15], [0, h1 + h2 - 0.15, -D]);
  if (k.lod < 2) { k.mat('granite', LIGHT); const L = Math.hypot(w / 2, h2), a = Math.atan2(h2, w / 2); for (const s of [-1, 1]) k.at(s * w / 4, h1 + h2 / 2, 0.05, () => { k.rotZ(-s * a); k.box(L, 0.45, 0.5, 0, -0.1, 0); }); k.box(w + 0.3, 0.35, 0.45, 0, h1 - 0.15, 0.05); k.cylinder(0.14, 1.4, { y: h1 + h2, seg: 6 }); k.ellipsoid(0.32, 0.4, 0.32, { y: h1 + h2 + 1.5, seg: 8 });
    for (const s of [-1, 1]) k.at(s * (w / 2 + 0.35), 0, -0.1, () => { k.mat('granite', LIGHT); k.cylinder(0.45, h1 + 1.6, { seg: 8 }); k.at(0, h1 + 1.6, 0, () => cone(k, 0.45, 2.2)); }); }
  if (k.lod === 0) { k.mat('glass'); k.at(0, h1 + h2 * 0.32, 0.02, () => k.lathe([[0.01, 0], [0.7, 0.02]], { seg: 6 })); k.quad([-0.45, -0.4, 0], [0.45, -0.4, 0], [0.45, 0.6, 0], [-0.45, 0.6, 0]); }
}
function dormer(k) { k.mat('granite', LIGHT); k.box(1.9, 2.3, 2.6, 0, 0, -1.3); k.mat('glass'); k.quad([-0.55, 0.4, 0.02], [0.55, 0.4, 0.02], [0.55, 1.9, 0.02], [-0.55, 1.9, 0.02]); k.mat('slate', SLATE); k.at(0, 2.3, -1.5, () => k.gable(1.9, 3, 1.5, 0.2)); }
function clockFace(k) { // facing +z, centred on origin
  const disc = (r, z, n = 32) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; k.tri([0, 0, z], [Math.cos(a) * r, Math.sin(a) * r, z], [Math.cos(b) * r, Math.sin(b) * r, z]); } };
  k.mat('granite', LIGHT); disc(3.25, 0.08); k.mat('paint', '#2c2a27'); disc(2.8, 0.12); k.mat('paint', '#e8e3d2').glow(0.9); disc(2.55, 0.16); k.glow(0.65); k.mat('paint', '#222220');
  for (let i = 0; i < 12; i++) k.at(0, 0, 0.19, () => { k.rotZ(i * Math.PI / 6); k.box(0.14, 0.45, 0.04, 0, 1.95, 0); });
  k.at(0, 0, 0.23, () => { k.rotZ(Math.PI / 3); k.box(0.2, 1.7, 0.04, 0, -0.3, 0); }); k.at(0, 0, 0.27, () => { k.rotZ(-Math.PI / 3); k.box(0.13, 2.6, 0.04, 0, -0.35, 0); });
}
function tower(k) {
  const half = TW / 2;
  k.at(TX, 0, TZ, () => {
    k.mat('granite', STONE);
    k.sides(TW, TW, (i, L) => {
      // shaft, slit windows, clock stage
      k.mat('granite', STONE);
      const slits = []; for (const x of [-2.4, 0, 2.4]) for (const y of [39.5, 44, 48.5]) slits.push({ x, y: y - 34, w: 0.75, h: 2.6, arch: true, fill: 'dark', reveal: 0.4 });
      k.at(0, 34, 0, () => { if (k.lod === 0) k.wall(L, 31, slits); else { k.wall(L, 31, []); if (k.lod === 1) { k.mat('glass'); for (const q of slits) k.quad([q.x - .4, q.y, .05], [q.x + .4, q.y, .05], [q.x + .4, q.y + q.h, .05], [q.x - .4, q.y + q.h, .05]); } } });
      // corner buttress strips and the great arch round the clock
      k.mat('granite', LIGHT); for (const s of [-1, 1]) k.box(1.7, 31, 0.45, s * (half - 0.85), 34, 0.22, 'b');
      if (k.lod < 2) { const r = 4.1, yc = 58.6; for (let j = 0; j < 12; j++) { const a = Math.PI * j / 12, b = Math.PI * (j + 1) / 12, p = (t, R, z) => [Math.cos(t) * R, yc + Math.sin(t) * R, z]; k.quad(p(a, r, .4), p(a, r + .7, .4), p(b, r + .7, .4), p(b, r, .4)); k.quad(p(a, r + .7, 0), p(b, r + .7, 0), p(b, r + .7, .4), p(a, r + .7, .4)); k.quad(p(b, r, 0), p(a, r, 0), p(a, r, .4), p(b, r, .4)); } for (const s of [-1, 1]) k.box(0.7, 7, 0.4, s * (r + 0.35), yc - 7, 0.2, 'b'); k.box(L - 3.4, 0.5, 0.5, 0, 51.1, 0.25, 'b'); }
      k.at(0, 58.4, 0, () => clockFace(k));
      // belfry: three open arches per face
      k.mat('granite', STONE);
      const arches = [-3.4, 0, 3.4].map(x => ({ x, y: 2.0, w: 2.5, h: 6.6, arch: true, fill: 'void', reveal: 0.9 }));
      k.at(0, 65, 0, () => { if (k.lod < 2) { k.wall(L, 10, arches, { t: 0.9 }); k.mat('granite', LIGHT).solid(false); if (k.lod === 0) { for (const q of arches) for (let j = 0; j < 9; j++) { const a = Math.PI * j / 9, b = Math.PI * (j + 1) / 9, y1 = q.y + q.h - q.w / 2, p = (t, R) => [q.x + Math.cos(t) * R, y1 + Math.sin(t) * R, 0.2]; k.quad(p(a, q.w / 2), p(a, q.w / 2 + .35), p(b, q.w / 2 + .35), p(b, q.w / 2)); } for (const x of [-5.1, -1.7, 1.7, 5.1]) k.at(x, 2, 0.25, () => k.cylinder(0.27, 5.3, { seg: 10 })); k.mat('granite', LIGHT); for (let x = -5.6; x <= 5.7; x += 0.8) k.box(0.34, 0.6, 0.55, x, 9.4, 0.2, 'b'); k.box(L - 3, 0.9, 0.25, 0, 0.9, 0.12, 'b'); } } else { k.wall(L, 10, []); k.mat('paint', '#15171a'); for (const q of arches) k.quad([q.x - 1.2, q.y, .05], [q.x + 1.2, q.y, .05], [q.x + 1.2, q.y + q.h, .05], [q.x - 1.2, q.y + q.h, .05]); } });
      // parapet with small gable over each face
      k.mat('granite', LIGHT); k.box(L, 1.6, 0.5, 0, 75.6, 0.1); if (k.lod < 2) for (let x = -4.5; x <= 4.6; x += 1.5) k.box(0.7, 0.7, 0.5, x, 77.2, 0.1);
    });
    // belfry floor, dark core and bells
    k.mat('granite', DARK); k.box(TW - 0.2, 0.3, TW - 0.2, 0, 65, 0); k.box(TW - 0.2, 0.3, TW - 0.2, 0, 74.6, 0);
    k.mat('paint', '#22211f'); k.box(5, 9.5, 5, 0, 65.2, 0); if (k.lod === 0) { k.mat('bronze'); for (const [x, z] of [[-4, 4], [4, 4], [-4, -4], [4, -4], [0, 4.4], [0, -4.4], [4.4, 0], [-4.4, 0]]) k.at(x, 68, z, () => k.lathe([[0.8, 0], [0.55, 0.3], [0.4, 1.1], [0.1, 1.35]], { seg: 10 })); }
    // cornices
    k.mat('granite', LIGHT); const sq = Kit.rect(TW, TW);
    k.sweep([[0, 33.8], [0.5, 34.2], [0.5, 34.8], [0, 35]], sq); k.sweep([[0.4, 64.2], [0.7, 64.5], [0.7, 65.1], [0, 65.4]], sq); k.sweep([[0, 74.4], [0.7, 75.0], [0.95, 75.2], [0.95, 75.7], [0, 75.9]], sq);
    // corner turrets and steep pyramid
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.at(sx * (half - 0.2), 0, sz * (half - 0.2), () => { k.mat('granite', LIGHT); k.lathe([[0.2, 69], [1.35, 71.5], [1.35, 80], [1.6, 80.3], [1.6, 80.8], [0, 80.8]], { seg: 12 }); if (k.lod === 0) { k.mat('paint', '#1a1b1d'); for (let j = 0; j < 4; j++) k.at(0, 0, 0, j * Math.PI / 2 + Math.PI / 4, () => k.box(0.4, 1.5, 0.06, 0, 77.8, 1.34, 'b')); } k.at(0, 80.8, 0, () => cone(k, 1.35, 5)); });
    k.mat('slate', SLATE); k.at(0, 77, 0, () => k.hip(TW - 1, TW - 1, 15.5, { over: 0 }));
    k.mat('copper'); k.cylinder(0.3, 1.4, { y: 91.8, seg: 8 }); k.mat('gold'); k.ellipsoid(0.45, 0.45, 0.45, { y: 93.5, seg: 10 }); k.mat('iron'); k.cylinder(0.07, 2.6, { y: 93.6, seg: 5 });
    if (k.lod === 0) for (let j = 0; j < 4; j++) k.at(0, 0, 0, j * Math.PI / 2, () => k.at(0, 79.4, 5.2, () => dormer(k)));
  });
}
function roofs(k) {
  const inset = 9.6;
  k.mat('slate', SLATE); k.sweep([[0.15, H + 0.3], [-1.2, H + 2.6], [-6.4, H + 9.4], [-inset, H + 11.5]], WALL);
  k.mat('roof', '#8f8d88'); k.prism([[-13.5,38.8],[-7,38.8],[-7,38.2],[21.3,38.2],[21.3,38.8],[28.3,38.8],[28.3,20.6],[24.3,20.6],[24.3,-16.6],[28.3,-16.6],[28.3,-34.4],[21.3,-34.4],[21.3,-30.6],[-7,-30.6],[-7,-34.4],[-13.5,-34.4]], H + 11.45, H + 11.5, { walls: false });
  // atrium skylight
  const gx = 6.95, gz = 2.9, gw = 30.5, gd = 56.6, y0 = 47.5, y1 = 49.8, y2 = 58.7, run = 9.15;
  k.mat('seam', '#45616f'); k.at(gx, y0, gz, () => k.box(gw, y1 - y0, gd, 0, 0, 0, 'ud'));
  k.at(gx, y1, gz, () => k.hip(gw, gd, y2 - y1, { over: 0, run }));
  if (k.lod === 0) { k.mat('seam', '#9aa6a8').solid(false);
    for (let z = -gd / 2; z <= gd / 2 + 0.1; z += gd / 16) { k.at(gx, 0, gz + z, () => { k.box(0.14, y1 - y0, 0.14, gw / 2, y0, 0); k.box(0.14, y1 - y0, 0.14, -gw / 2, y0, 0); }); const zz = Math.max(-gd / 2 + run, Math.min(gd / 2 - run, z)); const t = Math.min(1, (gd / 2 - Math.abs(z)) / run); if (t > 0.05) for (const s of [-1, 1]) k.limb([gx + s * gw / 2, y1 + 0.06, gz + z], [gx + s * (gw / 2 - run * t), y1 + (y2 - y1) * t + 0.06, gz + z], 0.07, 0.07, 5); }
    for (const t of [0, 0.5, 1]) { const w = gw / 2 - run * t, d = gd / 2 - run * t, y = y1 + (y2 - y1) * t + 0.06; k.tube([[gx - w, y, gz - d], [gx + w, y, gz - d], [gx + w, y, gz + d], [gx - w, y, gz + d], [gx - w, y, gz - d]], 0.1, 5); }
    k.solid(true); }
}
export function build(k) {
  if (k.lod === 2) {
    k.mat('granite', STONE); k.prism(WALL, -1.5, H, { top: false }); roofs(k);
    k.mat('granite', LIGHT); k.at(TX, 0, TZ, () => { k.box(TW, 43, TW, 0, 34, 0, 'd'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.at(sx * 6.6, 0, sz * 6.6, () => { k.cylinder(1.4, 12, { y: 69, seg: 6 }); k.mat('slate', SLATE); k.lathe([[1.4, 81], [0, 86]], { seg: 6 }); k.mat('granite', LIGHT); }); k.mat('slate', SLATE); k.at(0, 77, 0, () => k.hip(TW - 1, TW - 1, 16, { over: 0 })); k.mat('paint', '#e8e3d2'); k.sides(TW, TW, () => k.quad([-2.5, 56, .1], [2.5, 56, .1], [2.5, 61, .1], [-2.5, 61, .1])); k.mat('paint', '#222426'); k.sides(TW, TW, () => k.quad([-5, 67, .1], [5, 67, .1], [5, 73, .1], [-5, 73, .1])); });
    k.mat('granite', LIGHT); for (const [x, z] of TUR) { k.at(x, 0, z, () => { k.cylinder(2.2, 40, { seg: 6, cap: false }); k.mat('slate', SLATE); k.lathe([[2.4, 40], [0, 47]], { seg: 6 }); k.mat('granite', LIGHT); }); }
    k.mat('glass'); edges(k, WALL, L => { if (L > 8) for (const [y, h] of [[8, 2.5], [12, 2.5], [17, 6], [26, 2.6], [30.5, 2.5]]) k.quad([-L / 2 + 3, y, 0.2], [L / 2 - 3, y, 0.2], [L / 2 - 3, y + h, 0.2], [-L / 2 + 3, y + h, 0.2]); });
    return;
  }
  const gables = [];
  edges(k, WALL, (L, nx, nz, mx, mz) => {
    const o = [], tx = nz, tz = -nx; // world direction of local +x
    const clear = x => TUR.every(([px, pz]) => Math.hypot(mx + tx * x - px, mz + tz * x - pz) > 3.4);
    if (nz > 0.9 && Math.abs(mx - 7.15) < 2) {
      // entrance front under the tower: three great arches, then a triple-storey centre window
      const c = TX - mx;
      for (const dx of [-5.6, 0, 5.6]) o.push({ x: c + dx, y: 0.5, w: 4.3, h: 7.8, arch: true, ring: 0.85, reveal: 1.6, fill: (kk, q) => { kk.mat('wood', '#3b2a1e'); kk.box(q.w, 4.4, 0.1, 0, 0, 0.05, 'b'); kk.mat('glass'); kk.quad([-q.w / 2, 4.4, 0], [q.w / 2, 4.4, 0], [q.w / 2, q.h, 0], [-q.w / 2, q.h, 0]); kk.mat('paint', '#5a4034'); kk.box(0.12, 4.4, 0.06, 0, 0, 0.13, 'b'); kk.box(q.w, 0.25, 0.06, 0, 4.3, 0.13, 'b'); } });
      for (const dx of [-5.6, 0, 5.6]) for (const d of [-1.15, 1.15]) { o.push({ x: c + dx + d, y: 9.8, w: 1.5, h: 2.4 }); o.push({ x: c + dx + d, y: 13.2, w: 1.5, h: 2.6, arch: true, ring: 0.2 }); }
      o.push({ x: c, y: 17.2, w: 6.6, h: 9.6, arch: true, ring: 0.9, mull: 4, reveal: 1.0 });
      for (const dx of [-5.6, 5.6]) { o.push({ x: c + dx, y: 17.2, w: 2.4, h: 6.6, arch: true, ring: 0.3, mull: 3 }); o.push({ x: c + dx, y: 25.6, w: 2.2, h: 2.6 }); }
      for (const dx of [-3, -1, 1, 3]) o.push({ x: c + dx, y: 28.2, w: 1.2, h: 2.6 });
      for (let i = -5; i <= 5; i++) o.push({ x: c + i * 2.3, y: 32, w: 1.25, h: 2.6, arch: true, ring: 0.2 });
      for (const x of [-12.6, 12.6]) { o.push({ x, y: 1, w: 1.8, h: 4.4, arch: true }); for (const y of [9.8, 13.2, 19, 23, 27.5]) o.push({ x, y, w: 1.4, h: 2.5 }); }
    } else if (L < 7) { for (const y of [8, 11.9, 17, 21, 26, 30.5]) if (clear(0)) o.push({ x: 0, y, w: Math.min(1.3, L * 0.4), h: 2.5 }); }
    else {
      const n = Math.max(1, Math.round((L - 4) / 4.4)), s = (L - 4) / n;
      for (let i = 0; i < n; i++) { const x = -L / 2 + 2 + s * (i + 0.5); if (clear(x)) stack(o, x, Math.min(4.6, s)); else if (clear(x + 1.6)) stack(o, x + 1.4, s * 0.55); else if (clear(x - 1.6)) stack(o, x - 1.4, s * 0.55); }
    }
    facade(k, L, o);
    // string courses, main cornice with its corbel table
    k.mat('granite', LIGHT); if (L > 2) { for (const [y, p] of (nz > 0.9 && Math.abs(mx - 7.15) < 2 ? [[9.25, 0.3], [16.45, 0.22], [31.35, 0.2]] : [[6.8, 0.3], [15.1, 0.22], [25.1, 0.25], [29.3, 0.2]])) k.box(L + p * 2, 0.35, p, 0, y, p / 2, 'b'); k.box(L + 1.1, 0.55, 0.65, 0, H - 0.55, 0.3, 'b'); k.box(L + 1.4, 0.25, 0.8, 0, H, 0.35, 'b'); k.mat('granite', DARK); k.box(L + 0.3, 1.2, 0.3, 0, -0.2, 0.15, 'b'); }
    if (k.lod === 0 && L > 2) { k.solid(false); k.mat('granite', LIGHT); const c = Math.floor(L / 1.0); for (let i = 0; i < c; i++) k.box(0.4, 0.7, 0.4, -L / 2 + L * (i + 0.5) / c, H - 1.25, 0.2, 'bu'); k.solid(true); }
  });
  for (const [x, z] of TUR) { const nx = z > 40 || z < -40 ? (Math.abs(x - 7) > 20 ? Math.sign(x - 7) * 0.7 : 0) : Math.sign(x - 7), nz = z > 40 ? 1 : z < -40 ? -1 : 0; turret(k, x, z, 2.25, z > 40 ? 40.5 : 39, nx, nz); }
  // gabled pavilions and dormers
  const G = (x, z, a, w, h1, h2) => k.at(x, H + 0.2, z, a, () => gableBay(k, w, h1, h2));
  G(-15, 48.45, 0, 7.6, 6.2, 6.4); G(29.6, 48.45, 0, 7.6, 6.2, 6.4); G(-15, -44.05, Math.PI, 7.6, 5.6, 5.6); G(29.6, -44.05, Math.PI, 7.6, 5.6, 5.6);
  for (const z of [30, -25]) { G(37.95, z, Math.PI / 2, 7.6, 5.6, 5.8); G(-23.05, z, -Math.PI / 2, 7.6, 5.6, 5.8); }
  G(33.95, 2, Math.PI / 2, 6, 4.6, 4.6); G(-23.05, 2, -Math.PI / 2, 6, 4.6, 4.6);
  const D = (x, z, a) => k.at(x, H + 2.4, z, a, () => dormer(k));
  for (const z of [40, 21, 17, -15, -35]) { D(36.4, z, Math.PI / 2); D(-21.5, z, -Math.PI / 2); }
  for (const x of [-4, 2.5, 7.2, 12, 18]) D(x, -41.6, Math.PI);
  for (const x of [-3.5, 17.5]) D(x, 46.6, 0);
  // steep pyramidal roofs over the four corner pavilions
  k.mat('slate', SLATE); for (const [x, z] of [[-14.8, 39], [29.4, 39], [-14.8, -34.5], [29.4, -34.5]]) k.at(x, H + 1.2, z, () => { k.hip(13.6, 15, 14, { over: 0, run: 6.6 }); if (k.lod < 2) { k.mat('copper'); for (const e of [-0.9, 0.9]) { k.cylinder(0.08, 1.2, { y: 13.9, seg: 5 }); k.ellipsoid(0.22, 0.28, 0.22, { z: e, y: 14.5, seg: 7 }); } k.box(0.25, 0.25, 2.2, 0, 13.9, 0); k.mat('slate', SLATE); } });
  // connecting bridge to the 11th Street annex
  k.mat('granite', STONE); k.box(10, 11, 5.4, -28, -1.5, 2.2, 'd'); k.mat('glass'); for (const [z, a] of [[4.92, 0], [-0.52, Math.PI]]) k.at(-28, 0, z, a, () => { for (let x = -3.6; x < 4; x += 1.8) k.quad([x - 0.6, 5.2, 0], [x + 0.6, 5.2, 0], [x + 0.6, 8, 0], [x - 0.6, 8, 0]); }); k.mat('copper'); k.at(-28, 9.5, 2.2, () => k.hip(10, 5.4, 1.6, { over: 0.15 }));
  roofs(k); tower(k);
  if (k.lod === 0) {
    k.mat('granite', DARK); k.at(TX, 0, 48.0, () => k.steps(18, 3, 0.16, 0.4));
    for (const dx of [-8.4, -2.8, 2.8, 8.4]) { k.mat('iron'); k.at(TX + dx, 3.2, 48.3, () => { k.box(0.1, 0.1, 0.8, 0, 0.6, 0.2); k.mat('emissive'); k.ellipsoid(0.24, 0.38, 0.24, { y: 0.1, z: 0.6, seg: 8 }); }); k.light(TX + dx, 0, 51, { r: 8 }); }
    for (const dx of [-9, -3, 3, 9]) k.at(TX + dx, 9.2, 49.6, () => { k.mat('iron'); k.box(0.08, 0.08, 1.7, 0, 0, -0.85); k.flag(3.6, { w: 2.1 }); });
  }
  for (const x of [-15, 7, 29]) { k.light(x, 0, 56, { r: 16 }); }
}
