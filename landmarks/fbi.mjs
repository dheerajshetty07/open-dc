import { Kit } from '../src/kit/kit.mjs';
export const meta = {
  name: 'J. Edgar Hoover Building (FBI)', x: 879.6, z: -633.8, front: 180, glow: 0.12, lod: [220, 800],
  replaces: ['b22360', 'b25547'],
  clear: [[-60, -88], [81, -88], [81, 86], [63, 96], [-44, 58], [-50, 47], [-50, 2], [-60, 2]],
  info: 'The FBI headquarters of 1975, a Brutalist block of buff concrete whose top floors on E Street hang out over the sidewalk.'
};
const C = '#b3a893', C2 = '#a89d88', CD = '#958b78';
const inset = (p, d) => { const q = Kit.ccw(p), n = q.length; return q.map((b, i) => { const a = q[(i - 1 + n) % n], c = q[(i + 1) % n]; const nr = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z); return [-z / l, x / l]; }; const n0 = nr(a, b), n1 = nr(b, c), m = Math.max(.35, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [b[0] - (n0[0] + n1[0]) / m * d, b[1] - (n0[1] + n1[1]) / m * d]; }); };
const edges = (p, fn) => { const q = Kit.ccw(p); q.forEach((a, i) => { const b = q[(i + 1) % q.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); fn(l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), a, b, i); }); };

export function build(k) {
  const L = k.lod;
  // square deep-set windows in a flat concrete grid
  const grid = (len, h, y0, floors, fh, { bay = 3.85, w = 2.55, wh = 2.35, margin = 1.2 } = {}) => {
    const n = Math.max(0, Math.floor((len - 2 * margin) / bay)), o = [];
    if (L < 2) for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) o.push({ x: (i - (n - 1) / 2) * ((len - 2 * margin) / n), y: y0 + f * fh, w: Math.min(w, (len - 2 * margin) / n - .7), h: wh, reveal: .75, mull: [1, 1], frame: { mat: 'bronze', tint: '#38342e', w: .09 } });
    k.mat('concrete', C).wall(len, h, o);
    if (L === 2) for (let f = 0; f < floors; f++) { k.mat('glass', '#3a3d3c'); k.box(len - 2 * margin, wh * .7, .04, 0, y0 + f * fh + .3, .03, 'bkud'.replace('k', '')); }
    if (L === 0) { k.mat('concrete', CD).solid(false); for (const q of o) k.box(q.w + .1, .12, .14, q.x, q.y - .12, .06, 'b'); k.solid(true); }
  };
  // ---- Pennsylvania Avenue U-shaped wing: open arcade, six office floors, flat parapet
  const U = [[-48.8, .9], [-48.8, 46.8], [-42.2, 56], [60, 92.6], [69.7, 85.9], [69.7, .9], [41.6, .9], [41.6, 49.6], [36.2, 53.5], [-15.8, 34.2], [-19.8, 28.4], [-19.8, .9]];
  edges(U, (l, x, z, a) => { if (z < 1.2) return; k.at(x, 9.3, z, a, () => { grid(l, 23.6, 1.5, 6, 3.55); k.mat('concrete', C2).box(l, .35, .25, 0, 23.25, .06, 'b'); if (L < 2) k.box(l, .45, .2, 0, 0, .05, 'b'); }); });
  k.mat('concrete', CD).prism(U, 9.28, 9.3, { top: false, bottom: true, walls: false });
  k.mat('roof', '#9c8672').prism(inset(U, .4), 32.2, 32.25, { walls: false });
  edges(inset(U, .5), (l, x, z, a) => { k.mat('concrete', C2).at(x, 32.2, z, a, () => k.box(l, .7, .1, 0, 0, 0)); });
  // recessed ground floor behind the columns
  const In = inset(U, 4.6);
  edges(In, (l, x, z, a) => k.at(x, -1.8, z, a, () => {
    const n = Math.max(1, Math.round(l / 3.9)), s = l / n, o = [];
    if (L === 0) for (let i = 0; i < n; i++) o.push({ x: -l / 2 + s * (i + .5), y: 2.0, w: s - .7, h: 3.6, reveal: .2, mull: [3, 2], frame: { mat: 'bronze', tint: '#24221f' } }, { x: -l / 2 + s * (i + .5), y: 7.0, w: s - .7, h: 3.0, reveal: .2, mull: [3, 1], frame: { mat: 'bronze', tint: '#24221f' } });
    k.mat('concrete', CD).wall(l, 11.2, o);
    if (L > 0) k.mat('glass', '#22282b').box(l - .6, 7.5, .05, 0, 2.2, .04, 'b');
  }));
  // tall square columns
  if (L < 2) edges(inset(U, .95), (l, x, z, a) => { if (z < 4 || l < 7) return; const n = Math.max(1, Math.round(l / 7.7)); k.mat('concrete', C).at(x, 0, z, a, () => { for (let i = 0; i <= n; i++) { const px = -l / 2 + l * i / n; k.box(1.35, 11.1, 1.5, px, -1.8, 0, 'd'); if (L === 0) k.box(1.7, .5, 1.85, px, 8.8, 0); } }); });
  else edges(inset(U, 1), (l, x, z, a) => { const n = Math.round(l / 8); k.mat('concrete', C).at(x, 0, z, a, () => { for (let i = 0; i <= n; i++) k.box(1.4, 11, 1, -l / 2 + l * i / Math.max(1, n), -1.8, 0, 'udb'); }); });
  // blank stair towers that close the two Pennsylvania Avenue corners and stand above the roof
  const towers = [[[-49.1, 46.9], [-42.3, 56.5], [-36.6, 52.4], [-43.4, 42.8]], [[70.1, 85.9], [59.9, 93.2], [55.6, 87.1], [65.8, 79.8]]];
  towers.forEach(t => { k.mat('concrete', C).prism(t, -1.8, 39.8); if (L < 2) { k.mat('concrete', CD); for (let y = 6; y < 38; y += 4.4) k.sweep([[0, 0], [.04, 0], [.04, .09], [0, .09]], t.map(p => p), {}); } });
  k.mat('concrete', C2).prism([[-44.2, 45.6], [-40.1, 51.4], [-18.8, 36.3], [-22.9, 30.5]], 32.2, 39.8);
  k.prism([[44, 52.9], [38.5, 56.7], [59.9, 86.9], [65.3, 83]], 32.2, 39.8);

  // ---- E Street block below the great overhang
  const x0 = -48.8, x1 = 69.7, z0 = -66, z1 = .9, W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const side = (l) => { // ground storey dark openings between piers, then office grid
    const n = Math.floor((l - 2) / 3.85), o = [];
    if (L < 2) for (let i = 0; i < n; i++) o.push({ x: (i - (n - 1) / 2) * 3.85, y: 1.9, w: 2.7, h: 7, reveal: .6, mull: [2, 3], frame: { mat: 'bronze', tint: '#2c2924' } });
    k.mat('concrete', C2).wall(l, 11.1, o); k.at(0, 11.1, 0, () => grid(l, 22.9, 1.0, 6, 3.6));
  };
  k.at(cx, -1.8, z0, Math.PI, () => side(W));
  k.at(x1, -1.8, cz, Math.PI / 2, () => side(D));
  k.at(x0, -1.8, cz, -Math.PI / 2, () => side(D));
  k.at(cx, -1.8, z1, 0, () => side(W));
  // ---- the cantilevered top: three storeys of ribbed concrete
  const bx0 = -58.8, bx1 = 80.2, bz0 = -86.5, bz1 = 1.6, bw = bx1 - bx0, bd = bz1 - bz0, mx = (bx0 + bx1) / 2, mz = (bz0 + bz1) / 2, by = 33.6, bh = 14.7;
  k.glow(.16);
  k.at(mx, by, mz, () => k.sides(bw, bd, (i, l) => {
    const n = Math.floor((l - 3) / 2.3), s = (l - 3) / n, o = [];
    if (L < 2) for (let j = 0; j < n; j++) o.push({ x: -l / 2 + 1.5 + s * (j + .5), y: 2.4, w: .8, h: 8.6, reveal: .7, mull: [1, 3], frame: { mat: 'bronze', tint: '#33302a', w: .07 } });
    k.mat('concrete', C).wall(l, bh, o);
    k.mat('concrete', C2).box(l + .5, 1.0, .25, 0, 0, .12, 'b'); k.box(l + .5, .7, .25, 0, bh - .7, .12, 'b');
    if (L === 0) for (let j = 0; j <= n; j += 1) k.box(.34, 9.4, .28, -l / 2 + 1.5 + s * j, 2.0, .14, 'b');
    if (L === 2) for (let j = 0; j < n; j += 2) k.mat('glass', '#33383a').box(.9, 8.6, .04, -l / 2 + 1.5 + s * (j + .5), 2.4, .03, 'bud');
  }));
  k.mat('concrete', CD).prism(Kit.rect(bw, bd, mx, mz), by, by + .02, { top: false, bottom: true, walls: false });
  if (L < 2) { // coffered soffit
    k.mat('concrete', C2);
    for (let x = bx0 + .5; x <= bx1; x += (bw - 1) / 30) k.box(.45, .6, bd - .4, x, by - .6, mz, 'u');
    for (let z = bz0 + .5; z <= bz1; z += (bd - 1) / 18) k.box(bw - .4, .55, .4, mx, by - .58, z, 'u');
  }
  k.mat('roof', '#b7a184').prism(Kit.rect(bw - .6, bd - .6, mx, mz), 47.9, 47.95, { walls: false });
  // service piers: four on E Street carry the overhang, eight break through the roof
  for (const [a, b] of [[-52.5, -47.2], [-20.9, -15.4], [37.2, 42.9], [68.6, 74.5]]) {
    const w = b - a, x = (a + b) / 2;
    k.mat('concrete', C).box(w, by + 1.8, 12.9, x, -1.8, -71.55, 'd'); k.box(w, 6.6, 12.9, x, 47.9, -71.55, 'd'); k.box(w, 6.6, 13.2, x, 47.9, -14.3, 'd');
    if (L === 0) { k.mat('concrete', CD); for (let y = 4; y < 32; y += 3.6) k.box(w + .06, .07, 12.96, x, y, -71.55, 'ud'); }
  }
  for (const x of [-49.85, 71.55]) { k.mat('concrete', C).box(5.3, by + 1.8, 13.2, x, -1.8, -14.3, 'd'); }
  k.mat('concrete', C2);
  k.box(110, 5.8, 27, 11, 47.9, -42.7, 'd');
  k.mat('roof', '#bfa98b').box(109, .1, 26, 11, 53.7, -42.7, 'd');
  if (L === 0) { k.mat('paint', '#70726f'); for (const [x, z] of [[11, -61], [11, -22]]) { k.box(29, 1.2, 8, x, 53.8, z); for (let i = -5; i <= 5; i++) k.cylinder(1.0, .5, { seg: 10, y: 0 }), k.at(x + i * 2.5, 55, z, () => k.cylinder(1, .5, { seg: 10 })); } for (const x of [-33.7, 56]) for (const z of [-56, -29]) k.mat('paint', '#8a8578').box(10.3, 1.2, 11.5, x, 53.8, z); }
  k.glow(.12);

  // ---- entrance on Pennsylvania Avenue, courtyard, flags, planters
  const ang = Math.atan2(-36.6, 102.2), px = 8.9, pz = 74.3;
  k.at(px, 0, pz, ang, () => {
    k.mat('concrete', C2).box(24, 1.3, 4.8, 0, 4.4, -2.9);
    if (L < 2) { k.at(0, 4.85, -.46, () => k.text('J. EDGAR HOOVER  F.B.I. BUILDING', { size: .5, color: '#2e2a22', font: 'sans-serif' })); for (let i = -3; i <= 3; i++) k.mat('bronze', '#2e2a24').box(.14, 4.4, .14, i * 2.6, 0, -4.4); }
  });
  if (L < 2) {
    for (const t of [-30, -20, 22, 32]) k.at(px + Math.cos(ang) * t, -.8, pz - Math.sin(ang) * t + 1.6, () => k.flag(11, { w: 2.6 }));
    edges([[-48, 57], [66, 98], [65, 99], [-49, 58]], (l, x, z, a, p, q, i) => { if (l < 20 || i > 0 && z < 70) return; });
    k.at(px, 0, pz, ang, () => { for (let i = -13; i <= 13; i++) if (Math.abs(i) > 1) k.mat('concrete', '#a59b88').box(2.2, .85, 1.1, i * 4, -1.2, 3.4); });
  }
  k.mat('granite').at(24.2, -1, 21, () => { k.cylinder(6.4, 1.5, { seg: 28 }); k.mat('water').cylinder(5.6, .05, { seg: 28, y: 1.5 }); });
  for (const [x, z] of [[-10, 70], [28, 81]]) k.light(x, 0, z, { r: 18, s: .6 });
}
