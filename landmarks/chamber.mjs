// U.S. Chamber of Commerce headquarters, 1615 H Street NW (Cass Gilbert, 1925). Front = south (H Street), +x east.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'U.S. Chamber of Commerce', x: -205, z: -1232, front: 180, replaces: ['b916'], lod: [180, 700], glow: 0.35,
  info: "Cass Gilbert's 1925 headquarters of the U.S. Chamber of Commerce, with a giant Corinthian colonnade facing Lafayette Square." };
const OUT = [[-33.7, -14.2], [-33.8, -12], [-16.3, 26.1], [-14.9, 28.2], [33.1, 27.7], [33.7, 26.8], [33.9, -12.3], [26.5, -13.5], [26.4, -27.2], [-6.4, -26.7]];
const STONE = '#d8ccb3', stone = k => k.mat('limestone', STONE), base = k => k.mat('limestone', '#cdc2aa');
const face = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), () => fn(L)); };
const inset = (p, d) => p.map((b, i) => { const n = p.length, a = p[(i - 1 + n) % n], c = p[(i + 1) % n]; const nm = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z); return [-z / l, x / l]; }; const n0 = nm(a, b), n1 = nm(b, c), q = Math.max(.3, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [b[0] - (n0[0] + n1[0]) / q * d, b[1] - (n0[1] + n1[1]) / q * d]; });
const FR = { mat: 'paint', tint: '#8d948a', w: .08 };
export function build(k) {
  const L = k.lod, P = Kit.ccw(OUT);
  k.mat('granite'); k.sweep([[.25, -1.5], [.25, .6], [0, .65]], P);
  P.forEach((a, i) => { const b = P[(i + 1) % P.length]; face(k, a, b, len => {
    const mz = (a[1] + b[1]) / 2, mx = (a[0] + b[0]) / 2;
    const south = len > 40 && mz > 20, west = len > 35 && mx < -20, colonnade = south || west;
    const pier = 4.2, n = colonnade ? Math.round((len - 2 * pier) / 3.45) : Math.max(0, Math.floor((len - 1.6) / 3.45)), bay = colonnade ? (len - 2 * pier) / n : 3.45;
    const xs = Array.from({ length: n }, (_, j) => (j - (n - 1) / 2) * bay);
    const ex = colonnade ? [-(len / 2 - 2.1), len / 2 - 2.1] : [];
    const door = south || west ? Math.floor(n / 2) : -1;
    // rusticated ground storey
    const lo = [...xs, ...ex].map((x, j) => j === door ? { x, y: 0, w: 2.2, h: 4.4, fill: 'door', tint: '#4a3322', reveal: .6 } : { x, y: 1.35, w: 1.7, h: 3.5, mull: [3, 4], frame: FR, reveal: .35 });
    k.at(0, .6, 0, () => { base(k); k.wall(len, 6, lo); });
    stone(k);
    // upper storeys
    const ups = xs.flatMap(x => [[7.9, 3.35], [12.25, 3.2], [16.55, 2.75]].map(([y, h]) => ({ x, y: y - 7, w: Math.min(1.95, bay - 1.35), h, mull: [3, 4], frame: FR, reveal: .25 })));
    if (colonnade) {
      k.at(0, 7, -1.15, () => { stone(k); k.wall(len - 2 * pier + .2, 13.4, ups); stone(k); if (L < 2) k.trims(ups, { w: .13, d: .06, sill: true }); });
      for (const s of [1, -1]) { stone(k); k.at(s * (len / 2 - pier / 2), 7, 0, () => { const o = L < 2 ? [8, 12.3].map(y => ({ x: 0, y: y - 7 + .2, w: .001, h: .001 })) : []; k.box(pier, 13.4, 1.2, 0, 0, -.6, 'd'); });
        k.at(s * (len / 2 - pier + .15), 7, -.3, () => { stone(k); pilaster(k); }); }
      for (let j = 0; j <= n; j++) { if (j === 0 || j === n) continue; stone(k); k.at((j - n / 2) * bay, 7, -.55, () => k.column({ h: 13.4, r: .62, order: 'corinthian', flutes: true, top: .85 })); }
    } else { k.at(0, 7, 0, () => { stone(k); k.wall(len, 13.4, ups); stone(k); if (L < 1) k.trims(ups, { w: .13, d: .05 }); }); }
    // belt course
    k.keep(() => { stone(k); k.box(len + .1, .22, .34, 0, 6.6, .05); k.box(len + .2, .2, .46, 0, 6.82, .08); });
    if (door >= 0 && L < 2) { stone(k); const x = xs[door]; k.box(3.6, .4, .55, x, 5.15, .25); k.box(3.9, .16, .75, x, 5.55, .32); for (const s of [1, -1]) k.box(.4, 4.55, .2, x + s * 1.35, .6, .1); if (south) k.at(x, 5.32, .545, () => k.text('CHAMBER OF COMMERCE OF THE UNITED STATES OF AMERICA', { size: .13, color: '#4a4438' }));
      k.mat('iron'); for (const s of [1, -1]) { k.box(.12, 2.6, .12, x + s * 2.4, .4, .7); k.mat('emissive'); k.ellipsoid(.28, .34, .28, { x: x + s * 2.4, y: 3.25, z: .7, seg: 10 }); k.mat('iron'); } k.light(x, 3, 2.5, { r: 9 });
      k.mat('granite'); k.at(x, 0, .25, () => k.steps(5, 4, .15, .34)); }
    // planter wall and clipped shrubs along the two street fronts
    if (colonnade && L < 2) { for (const s of [1, -1]) { const w = len / 2 - 4.5, cx = s * (len / 2 + 4.2) / 2 - s * .5; k.mat('granite'); k.box(w, .65, .25, cx, -.2, 2.7); k.mat('hedge'); for (let x = -w / 2 + .6; x < w / 2 - .4; x += 1.25) k.ellipsoid(.45, .5, .45, { x: cx + x, y: .42, z: 1.7, seg: 8 }); k.mat('mulch'); k.box(w, .3, 2.2, cx, -.2, 1.45); } }
  }); });
  // decks and soffit
  k.mat('roof', '#b7b2a6'); k.prism(inset(P, .3), 6.9, 7.0, { walls: false });
  stone(k); k.prism(inset(P, .05), 20.35, 20.4, { top: false, bottom: true, walls: false });
  k.at(0, 20.4, 0, () => { stone(k); k.entablature(P, 3.0, { kind: 'corinthian', out: .15, inn: 1.3 }); });
  // attic balustrade
  k.at(0, 23.4, 0, () => { stone(k); k.balustrade(inset(P, .35), { h: 1.55, closed: true, gap: .36, pier: 3.45, t: .4 }); });
  k.mat('roof'); k.prism(inset(P, .2), 23.3, 23.42, { walls: false });
  // set-back roof storey and plant
  k.mat('limestone', '#cfc5b0'); k.prism([[-8, 14], [24, 14], [24, -4], [-8, -4]], 23.4, 26.6); k.mat('roof'); k.prism([[-7.5, 13.5], [23.5, 13.5], [23.5, -3.5], [-7.5, -3.5]], 26.6, 26.7);
  k.mat('paint', '#9b9c98'); k.box(9, 1.8, 6, 12, 23.4, -16); k.box(5, 1.4, 4, -2, 26.7, 2);
  k.at(-13.5, 23.4, 24.5, () => k.flag(14, { w: 3.6 }));
  function pilaster(k) { k.box(.95, .5, .75, 0, 0, 0); k.box(.8, 11.55, .62, 0, .5, -.02); k.box(.95, 1.0, .74, 0, 12.05, 0); k.box(1.15, .35, .9, 0, 13.05, 0); if (L === 0) { for (const x of [-.22, 0, .22]) k.box(.07, 11, .03, x, .75, .3); for (const x of [-.3, 0, .3]) k.ellipsoid(.14, .3, .09, { x, y: 12.4, z: .38, seg: 8 }); } }
}
