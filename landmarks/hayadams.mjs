// Hay-Adams Hotel (Mihran Mesrobian, 1928), 16th and H Streets NW. Front = south (H Street), +x east (16th Street entrance).
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'The Hay-Adams', x: -148, z: -1223, front: 180, replaces: ['b1824'], lod: [180, 700], glow: 0.3,
  info: 'Opened in 1928 on the site of the houses of John Hay and Henry Adams, the hotel looks across Lafayette Square to the White House.' };
const STONE = '#d6cab3', stone = k => k.mat('limestone', STONE), trim = k => k.mat('limestone', '#e0d6c1');
const face = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), () => fn(L)); };
const FR = { mat: 'paint', tint: '#e6e2d6', w: .07 };
const FLOORS = [[5.55, 2.35], [8.9, 2.05], [12.45, 2.25], [15.8, 1.9], [19.1, 2.2], [22.35, 1.85]];
const pane = (k, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); };
const cornice = (k, path, y, s = 1, closed = true) => k.sweep([[0, y - .5 * s], [.1 * s, y - .46 * s], [.1 * s, y - .22 * s], [.42 * s, y - .16 * s], [.5 * s, y + .06 * s], [0, y + .1 * s]], path, { closed });
export function build(k) {
  const L = k.lod;
  // plan (the front pavilion is x -11.6..3.3, the east pavilion z -6.5..7)
  const P = [[-19.3, 19], [-11.6, 19], [-11.6, 20.35], [3.3, 20.35], [3.3, 19], [11, 19], [11, 7], [11.8, 7], [11.8, -6.5], [11, -6.5], [11, -19.8], [-19, -19.8], [-19, -6.7], [-11.1, -6.7], [-11.1, 6.5], [-19.3, 6.5]];
  const outline = Kit.ccw(P);
  k.mat('granite'); k.sweep([[.18, -1.5], [.18, .7], [0, .75]], outline);
  outline.forEach((a, i) => { const b = outline[(i + 1) % outline.length]; face(k, a, b, len => {
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    const pav = (mz > 20 && len > 12) || (mx > 11.5 && len > 12), south = mz > 20;
    if (len < 2.5) { stone(k); k.wall(len, 29); return; }
    if (!pav) {
      // wings: paired windows, rusticated ground storey
      const n = Math.max(1, Math.round(len / 4.1)), s = len / n, xs = [];
      for (let j = 0; j < n; j++) for (const d of [-.8, .8]) xs.push((j - (n - 1) / 2) * s + d);
      const lo = Array.from({ length: n }, (_, j) => ({ x: (j - (n - 1) / 2) * s, y: .8, w: 1.5, h: 3.2, arch: false, frame: { mat: 'paint', tint: '#3c4038', w: .09 }, mull: [2, 3] }));
      k.mat('limestone', '#c9bda5'); k.wall(len, 5, lo); trim(k); k.trims(lo, { w: .14, d: .07, key: true });
      stone(k); const up = xs.flatMap(x => FLOORS.map(([y, h]) => ({ x, y: y - 5, w: 1.02, h, mull: [2, 4], frame: FR, reveal: .22, fill: L ? pane : 'glass' })));
      k.at(0, 5, 0, () => { k.wall(len, 20.2, up); trim(k); if (L < 1) k.trims(up, { w: .09, d: .05 }); });
      // rusticated quoin strips and floor-6 balconies
      if (L < 1) { trim(k); for (const s2 of [1, -1]) for (let y = 5.3; y < 24.5; y += .62) k.box(.7, .5, .09, s2 * (len / 2 - .36), y, .045, 'b'); k.box(len, .2, .14, 0, 11.75, .07);
        if (len > 7) { const x = (len > 10 ? 0 : -s / 2); trim(k); k.box(2.8, .22, .7, x, 18.75, .35); for (const d of [-1.1, 1.1]) k.box(.22, .5, .45, x + d, 18.25, .22); k.mat('iron'); k.box(2.8, .06, .05, x, 19.95, .66); for (let q = -1.35; q <= 1.36; q += .18) k.box(.025, 1.0, .025, x + q, 18.97, .66, 'ud'); } }
      stone(k); const top = xs.map(x => ({ x, y: .75, w: 1.02, h: 2.0, mull: [2, 3], frame: FR, reveal: .22, fill: L ? pane : 'glass' })); k.at(0, 25.2, 0, () => { k.wall(len, 3.8, top); trim(k); if (L < 1) k.trims(top, { w: .09, d: .05 }); });
    } else {
      const bay = 3.9, xs = [-bay, 0, bay], door = !south;
      const lo = xs.map((x, j) => j === 1 && door ? { x, y: 0, w: 2.4, h: 4, arch: true, fill: 'door', tint: '#2f2a22', reveal: .6 } : { x, y: .8, w: 1.7, h: 3.4, arch: true, frame: { mat: 'paint', tint: '#3c4038', w: .09 }, mull: [2, 3] });
      k.mat('limestone', '#c9bda5'); k.wall(len, 5, lo); trim(k); k.trims(lo, { w: .2, d: .08, sill: false, key: true });
      // two pilastered tiers of two storeys each
      for (const [y0, ped] of [[5, 'tri'], [12, 'flat']]) k.at(0, y0, 0, () => {
        stone(k); const low = xs.map(x => ({ x, y: .7, w: 1.35, h: 2.75, mull: [2, 4], frame: FR, fill: L ? pane : 'glass' })), high = xs.map(x => ({ x, y: 4.35, w: 1.35, h: 1.55, mull: [2, 2], frame: FR, fill: L ? pane : 'glass' }));
        k.wall(len, y0 === 5 ? 7 : 6.6, [...low, ...high]); trim(k); if (L < 1) { k.trims(low, { w: .14, d: .08, ped: ped === 'tri' ? j => j === 1 ? 'seg' : 'tri' : undefined, head: ped === 'flat' }); k.trims(high, { w: .11, d: .06 }); }
        for (const x of [-bay * 1.5, -bay / 2, bay / 2, bay * 1.5]) { trim(k); k.at(x, .2, .02, () => { k.box(.75, .35, .34, 0, 0, 0); k.box(.6, 5.6, .24, 0, .35, 0); k.box(.72, .2, .3, 0, 5.95, 0); k.box(.85, .22, .36, 0, 6.15, 0); }); }
        trim(k); cornice(k, [[-len / 2, 0], [len / 2, 0]], y0 === 5 ? 7 : 6.6, .9, false); if (L < 1) { for (const x of xs) { trim(k); k.box(1.8, .14, .35, x, .5, .17); k.mat('iron'); k.box(1.8, .05, .05, x, 1.55, .34); for (let q = -.85; q <= .86; q += .17) k.box(.025, .9, .025, x + q, .64, .34, 'ud'); } } });
      // loggia: three tall arches
      k.at(0, 18.6, 0, () => {
        const loggia = xs.map(x => ({ x, y: .45, w: 2.3, h: 5.75, arch: true, reveal: 1.2, fill: (kk, o) => { kk.mat('limestone', '#c4b79e'); kk.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); for (const [y, h] of [[.15, 2.5], [3.35, 1.5]]) { kk.mat('paint', '#e6e2d6'); kk.box(1.45, h + .14, .05, 0, y - .07, .03, 'b'); kk.mat('glass'); kk.box(1.3, h, .05, 0, y, .06, 'b'); kk.mat('paint', '#e6e2d6'); kk.box(.06, h, .03, 0, y, .1, 'b'); kk.box(1.3, .06, .03, 0, y + h / 2, .1, 'b'); } } }));
        stone(k); k.wall(len, 6.6, loggia); trim(k); k.trims(loggia, { w: .2, d: .1, sill: false, key: true });
        for (const x of [-bay * 1.5, -bay / 2, bay / 2, bay * 1.5]) { trim(k); k.at(x, 0, .2, () => k.column({ h: 6.2, r: .28, order: 'corinthian' })); }
        trim(k); for (const x of xs) { k.box(2.7, .22, .75, x, .22, .3); k.mat('iron'); k.box(2.4, .06, .05, x, 1.55, .6); if (L < 1) for (let q = -1.15; q <= 1.16; q += .17) k.box(.025, 1.1, .025, x + q, .44, .6, 'ud'); trim(k); }
      });
      trim(k); cornice(k, [[-len / 2, 0], [len / 2, 0]], 25.3, 1.1, false);
      stone(k); const top = xs.flatMap(x => [-.75, .75].map(d => ({ x: x + d, y: .75, w: 1.0, h: 2.0, mull: [2, 3], frame: FR, reveal: .22, fill: L ? pane : 'glass' }))); k.at(0, 25.2, 0, () => { k.wall(len, 3.8, top); trim(k); if (L < 1) k.trims(top, { w: .09, d: .05 }); });
    }
  }); });
  // belt courses and cornices
  trim(k); cornice(k, outline, 5.1, .55); cornice(k, outline, 25.2, 1.0); cornice(k, outline, 29.05, 1.1);
  if (L === 0) { trim(k); outline.forEach((a, i) => { const b = outline[(i + 1) % outline.length]; face(k, a, b, len => { for (let x = -len / 2 + .2; x < len / 2; x += .45) { k.box(.2, .16, .18, x, 28.45, .12, 'bu'); k.box(.2, .14, .14, x, 24.66, .1, 'bu'); } }); }); }
  k.mat('roof'); k.prism(outline, 28.95, 29.05, { walls: false });
  // set-back attic with a continuous band of windows, railing and roof terrace
  const A = [[-17.8, 17.6], [9.6, 17.6], [9.6, -18.4], [-17.8, -18.4]];
  Kit.ccw(A).forEach((a, i, p) => face(k, a, p[(i + 1) % p.length], len => { stone(k); const n = Math.floor((len - 1) / 1.9); const o = Array.from({ length: n }, (_, j) => ({ x: (j - (n - 1) / 2) * 1.9, y: .5, w: 1.25, h: 1.9, mull: [2, 2], reveal: .18, fill: L ? pane : 'glass', frame: { mat: 'paint', tint: '#43484a', w: .08 } })); k.at(0, 29.05, 0, () => k.wall(len, 2.9, o)); }));
  k.mat('seam', '#8f9293'); cornice(k, Kit.ccw(A), 32.15, .8); k.prism(A, 31.9, 32.1, { walls: false });
  k.mat('iron'); if (L < 1) k.fence(Kit.ccw(P.filter((_, i) => [0, 5, 10, 11].includes(i))), { h: 1.05, closed: true, gap: .3 });
  k.mat('limestone', '#cfc6b4'); k.prism([[-10, 8], [4, 8], [4, -16], [-10, -16]], 32.1, 34.6); k.mat('seam', '#9a9d9d'); k.prism([[-10.4, 8.4], [4.4, 8.4], [4.4, -16.4], [-10.4, -16.4]], 34.6, 34.85);
  k.mat('paint', '#a9aba7'); k.box(6, 1.2, 4, -4, 34.85, -11);
  // light court floor
  k.mat('roof'); k.prism([[-19, 6.5], [-11.1, 6.5], [-11.1, -6.7], [-19, -6.7]], -.2, .3);
  // ---- porte-cochere on 16th Street
  trim(k); const PC = [[11.8, 4.8], [19.5, 4.8], [19.5, -4.4], [11.8, -4.4]];
  for (const [x, z] of [[19, 4.3], [19, 1.6], [19, -1.2], [19, -3.9], [15.4, 4.3], [15.4, -3.9]]) k.at(x, 0, z, () => k.column({ h: 4.0, r: .26, order: 'ionic' }));
  trim(k); k.prism(PC, 4.0, 4.7, { bottom: true }); cornice(k, PC, 4.95, .7); k.mat('seam', '#6f7a74'); k.prism(PC, 4.9, 5.05, { walls: false });
  k.at(19.62, 4.22, .2, Math.PI / 2, () => k.text('THE HAY-ADAMS', { size: .34, color: '#3a3426' }));
  k.mat('emissive'); for (const z of [-2.5, 0, 2.5]) k.box(.3, .1, .3, 15.5, 3.9, z); k.light(17, 3, 0, { r: 10 });
  // flags over the entrance
  [[-4.6, '#b22234'], [-1.55, '#c43b3b'], [1.55, '#d9d6cc'], [4.6, '#25365c']].forEach(([z, c]) => { k.mat('paint', '#cfd0cc').solid(false); k.limb([11.8, 11.4, z + .2], [14.6, 14.2, z + .2], .05, .04, 6); k.mat('cloth', c); const q = [[13.3, 12.9, z + .22], [14.55, 14.15, z + .22], [14.55, 12.4, z + .5], [13.5, 11.4, z + .45]]; k.quad(q[0], q[1], q[2], q[3]); k.quad(q[3], q[2], q[1], q[0]); k.solid(true); });
}
