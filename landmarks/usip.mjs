import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'United States Institute of Peace', x: -1350.0, z: -379.4, front: 180, glow: 0.25, replaces: ['b1484'], lod: [300, 900],
  info: 'Moshe Safdie\'s 2011 headquarters facing the Lincoln Memorial, its atria covered by white translucent glass roofs that evoke the wings of a dove.' };
// window: glass with a meeting rail, set back in a real reveal
const pane = (tint, bar) => (k, o) => { const a = -o.w / 2, b = o.w / 2; k.mat('glass', tint); k.quad([a, 0, 0], [b, 0, 0], [b, o.h, 0], [a, o.h, 0]); if (k.lod === 0) { k.mat('paint', bar); k.quad([a, o.h * .52, .02], [b, o.h * .52, .02], [b, o.h * .52 + .07, .02], [a, o.h * .52 + .07, .02]); k.quad([-.035, 0, .025], [.035, 0, .025], [.035, o.h, .025], [-.035, o.h, .025]); } };
const STONE = '#ded9cc', TRIM = '#cbc5b6';
// smooth polyline through control points, sampled evenly in parameter
const spline = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]]; return [0, 1, 2].map(c => .5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * u + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * u * u + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * u * u * u)); };
export function build(k) {
  const L = k.lod;
  // a curved glazed shell lofted between two edge curves; returns a sampler
  const shell = (A, B, bulge, nu, nv) => {
    nu = Math.max(8, Math.round(nu * [1, .55, .3][L])); nv = Math.max(3, Math.round(nv * [1, .6, .4][L]));
    const at = (u, v, dy = 0) => { const a = spline(A, u), b = spline(B, u); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + bulge * Math.sin(Math.PI * v) * Math.min(1, .25 + 3 * u * (1 - u)) + dy, a[2] + (b[2] - a[2]) * v]; };
    let flip; { const p = at(.5, .3), q = at(.55, .3), r = at(.5, .7); flip = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) < 0; }
    const quad = (a, b, c, d, up) => (up !== flip ? k.quad(a, b, c, d) : k.quad(a, d, c, b));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv;
      k.glow(.5); k.mat('paint', (i + j) % 2 ? '#e3e8ea' : '#d8dfe3'); quad(at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1), true);
      k.glow(.35); k.mat('paint', '#c9cfd1'); quad(at(u0, v0, -.45), at(u1, v0, -.45), at(u1, v1, -.45), at(u0, v1, -.45), false);
    }
    k.glow(.25); k.mat('paint', '#f0f1ee');
    for (let i = 0; i < nu; i++) for (const [v, up] of [[0, false], [1, true]]) { const u0 = i / nu, u1 = (i + 1) / nu; const a = at(u0, v, -.5), b = at(u1, v, -.5), c = at(u1, v, .12), d = at(u0, v, .12); k.quad(a, b, c, d); k.quad(b, a, d, c); }
    for (let j = 0; j < nv; j++) for (const u of [0, 1]) { const a = at(u, j / nv, -.5), b = at(u, (j + 1) / nv, -.5), c = at(u, (j + 1) / nv, .12), d = at(u, j / nv, .12); k.quad(a, b, c, d); k.quad(b, a, d, c); }
    // glazing ribs
    if (L === 0) { k.mat('paint', '#b7bfc2').solid(false); for (let i = 2; i < nu; i += 2) { const p = []; for (let j = 0; j <= nv; j++) p.push(at(i / nu, j / nv, .05)); k.tube(p, .05, 5); } k.solid(true); }
    k.glow(.25); return at;
  };
  // glazed curtain wall from the ground up to a top curve
  const curtain = (pts, topY, { bay = 2.4, floor = 3.8, y0 = -1.5 } = {}) => {
    for (let s = 0; s + 1 < pts.length; s++) {
      const a = pts[s], b = pts[s + 1], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx), h = Array.isArray(topY) ? [topY[s], topY[s + 1]] : [topY, topY];
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ry, () => {
        k.glow(.45); k.mat('glass', '#4f6b76'); k.quad([-len / 2, y0, 0], [len / 2, y0, 0], [len / 2, h[1], 0], [-len / 2, h[0], 0]); k.glow(.25);
        if (L < 2) { k.mat('paint', '#d9dbd8'); const n = Math.max(1, Math.round(len / bay)); for (let i = 0; i <= n; i++) { const t = i / n, x = -len / 2 + len * t; k.box(.13, h[0] + (h[1] - h[0]) * t - y0, .2, x, y0, .08, 'b'); } for (let y = .15; y < Math.min(...h) - .5; y += floor) k.box(len, .2, .14, 0, y, .06, 'b'); }
      });
    }
  };
  // precast wall with punched ribbon windows, outside to the right of travel
  const face = (a, b, y1, { y0 = -1.5, bay = 3.0, w = 2.2, floor = 3.6, from = 1.0 } = {}) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx);
    k.at((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ry, () => {
      const o = [], n = L === 2 ? 0 : Math.floor((len - 1.2) / bay), s = n ? (len - 1.2) / n : 0;
      for (let i = 0; i < n; i++) for (let y = from; y + 2.6 < y1; y += floor) o.push({ x: -len / 2 + .6 + s * (i + .5), y: y - y0, w: Math.min(w, s - .5), h: 2.2, reveal: .3, fill: pane('#32444d', '#c9ccc8') });
      k.mat('precast', STONE); k.wall(len, y1 - y0, o);
      if (L === 0) { k.mat('precast', TRIM).solid(false); for (let y = from; y + 2.6 < y1; y += floor) k.box(len, .16, .14, 0, y - y0 - .5, .07, 'b'); k.solid(true); }
    });
  };
  const flat = (pts, y, tint = '#b9b6ad') => { k.mat('roof', tint); k.prism(pts, y - .2, y, { walls: false }); };
  const loop = (pts, y1, o) => { const p = Kit.ccw(pts); for (let i = 0; i < p.length; i++) face(p[i], p[(i + 1) % p.length], y1, o); flat(p, y1 - .6); if (L < 2) { k.mat('precast', TRIM); k; } };
  const coping = (pts, y) => { if (L < 2) k.at(0, y, 0, () => { k.mat('precast', TRIM); k.sweep([[0, -.35], [.2, -.25], [.2, .1], [-.3, .12]], Kit.ccw(pts)); }); };
  const block = (pts, y1, o) => { const p = Kit.ccw(pts); for (let i = 0; i < p.length; i++) face(p[i], p[(i + 1) % p.length], y1, o); flat(p, y1 - .6); coping(p, y1); };
  // north office bar, west and east wings
  block(Kit.rect(44.7, 13, -13.1, -32.5), 19.2);
  block(Kit.rect(13.8, 22, -17.6, 5), 18.4);
  block(Kit.rect(15.2, 46, 22.1, -7), 19.6);
  block([[-35.5, -26], [-26, -26], [-26, -8], [-40, -20]], 18);
  // central atrium: glass roof at the lower level between the wings
  flat([[-10.7, -26], [14.5, -26], [14.5, 16], [-10.7, 16]], 17.6, '#c3c9c9'); flat([[-26, -26], [-10.7, -26], [-10.7, -6], [-26, -6]], 17.4, '#a9a8a2');
  if (L < 2) { k.mat('paint', '#8e979a'); for (let x = -9; x <= 13; x += 2.2) k.box(.12, .12, 40, x, 17.62, -5); }
  // great hall south: the curved glass wall towards the Mall
  const south = [[-10.7, 16], [-9.5, 20.9], [-7.3, 24.6], [-.7, 30.7], [4.2, 32.7], [10.4, 33.2], [15.7, 32.1], [19.2, 30.5], [14.5, 16]];
  curtain(south, [19, 19.4, 19.8, 20.6, 21, 20.8, 20.4, 20, 19], { bay: 1.9 });
  flat([...south.slice(0, -1), [14.5, 16]], 17.8, '#c3c9c9');
  // west glass wall between the crescent wing and the west office block
  curtain([[-26, -6], [-24.5, -8], [-24.5, -6]], 18, {}); curtain([[-40, -20], [-26, -6]], [18, 19], {});
  curtain([[-10.7, 16], [-10.7, 15.9]], 19);
  // great hall shells, meeting along a diagonal ridge
  const ridge = [[-6, 21.5, -9], [-3, 25, -4], [3, 26.8, 3], [10, 25.6, 10], [16, 21.5, 16]];
  shell([[-6, 21.3, -9], [-10, 19.8, -1], [-11.5, 19.3, 11], [-8, 19.8, 24], [1, 21, 32.5], [11, 20.8, 33.6], [18.5, 20, 30], [16, 21.3, 16]], ridge, 1.6, 40, 8);
  shell(ridge, [[-6, 21.3, -9], [-1, 20, -14], [7, 19.6, -18], [16, 19.4, -17], [20.5, 19.6, -10], [19.5, 19.6, 2], [17, 20, 11], [16, 21.3, 16]], 1.7, 40, 8);
  // the long sweeping wing over the north atrium
  shell([[-40, 19.5, -19], [-33, 22, -27], [-20, 23, -31.5], [-5, 22.5, -32.5], [8, 21.5, -31], [18, 20.4, -28], [27, 19.8, -20]], [[-24, 20, -6], [-21, 24.5, -15], [-14, 25.6, -21], [-4, 24.8, -24], [6, 23, -23], [14, 21.2, -19], [27, 19.8, -20]], 1.5, 44, 7);
  // supports beneath the wing edges
  k.mat('paint', '#e8e8e4'); for (const [x, z, h] of [[-38, -20, 19.4], [-33, -18, 21.5], [-24, -8, 20], [-6, -9, 21], [16, 16, 21]]) k.at(x, 17.4, z, () => k.cylinder(.22, h - 17.4, { seg: 10 }));
  // the thin link to the older buildings on Navy Hill
  k.mat('precast', STONE).box(4, 13.5, 16.2, 4, -1.5, -47);
  k.mat('precast', TRIM).box(46, 7.5, 16, -10, -1.5, -47);
  // the old Navy Hill house that shares the survey outline
  const house = Kit.rect(28.8, 18.4, -28.6, -68.6);
  k.mat('brick', '#a5705a'); { const p = Kit.ccw(house); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, -1.5, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => { const o = [], n = L === 2 ? 0 : Math.floor(len / 3.4); for (let q = 0; q < n; q++) for (const y of [10.2, 13.8, 17.2]) o.push({ x: (q - (n - 1) / 2) * 3.4, y, w: 1.3, h: 2.1, reveal: .25, fill: pane('#2c3840', '#e8e4da') }); k.mat('brick', '#a5705a'); k.wall(len, 21.6, o); if (L < 2) k.trims(o, { mat: 'paint', tint: '#e3ded2', w: .12, d: .06 }); }); } }
  k.mat('limestone', '#d8d1bf').at(0, 20.1, 0, () => k.sweep([[0, -.3], [.35, -.1], [.35, .1], [0, .1]], house));
  k.mat('slate', '#565b61').at(-28.6, 20.15, -68.6, () => k.hip(28.8, 18.4, 3.3, { over: .4 }));
  // entrance terrace, fountain and lettering
  k.mat('granite', '#bdb8ac').box(30, .25, 5, 2, -.1, 36);
  k.mat('granite', '#c9c4b8').at(28, 0, 41, () => { k.lathe([[3, -1], [3, .45], [2.6, .45], [2.6, .2], [0, .2]], { seg: 28, crease: .99 }); k.mat('water').cylinder(2.6, .02, { y: .3, seg: 28 }); });
  k.mat('precast', STONE).box(9, 1.1, .5, 21, 0, 37.5);
  k.at(21, .72, 37.77, () => k.text('UNITED STATES INSTITUTE OF PEACE', { size: .3, color: '#4c4840' }));
  for (const x of [-8, 4, 14]) k.light(x, 4, 36, { r: 12, color: '#e8f0ff', s: .7 });
}
