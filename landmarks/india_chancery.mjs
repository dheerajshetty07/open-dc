import { Kit } from '../src/kit/kit.mjs';
// Embassy of India chancery, 2107 Massachusetts Avenue NW: a limestone town house and the painted-brick house beside it, used as one building.
// The 2023 survey draws it and the Phillips Collection's old house as one footprint (b4690), so phillips.mjs replaces that id for both and the two files belong together.
// +z = the street front (south), +x = east. Heights share the Phillips's zero; the ground here is lower. The street fronts follow photographs, the back only the survey.
export const meta = { name: 'Embassy of India Chancery', x: -1026.5, z: -2427, y: 25.55, front: 180, glow: 0.08, lod: [150, 600],
  clear: [[-15.6, 9], [-15.6, 16.6], [14.6, 16.6], [14.6, 9]],
  info: 'Two neighbouring town houses on Massachusetts Avenue that together hold the offices of the Embassy of India.' };
const LIME = '#c6bba4', LIME2 = '#b9ad95', CREAM = '#d6c1a8', CREAM2 = '#cfb99f', WHITE = '#e6e3da', GL = '#2c383e', IRON = '#1b1d1f', SLATE = '#6d7377', SLATE2 = '#6a716f', LEAD = '#26292b', FLAT = '#d9d8d2', OLDCU = '#8fb3a0';

export function build(k) {
  const L = k.lod, lime = () => k.mat('marble', LIME), cream = () => k.mat('brickpaint', CREAM), smooth = () => k.mat('paint', CREAM2), iron = () => k.mat('iron', IRON);
  const face = (a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1]; k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(Math.hypot(dx, dz))); };
  const soft = fn => k.keep(() => { k.solid(false); fn(); }), ledge = (p, path) => k.sweep(p, path, { closed: false, caps: true });
  const win = (x, y, w, h, m) => ({ x, y, w, h, reveal: 0.2, tint: GL, frame: { tint: WHITE, w: 0.09 }, mull: [1, 2], ...m });
  const up = (o, y0) => o.map(w => ({ ...w, y: w.y - y0 }));
  /** plain outside wall from y0 to h with its openings given in building heights */
  const wall = (a, b, h, o = [], y0 = -2.2) => face(a, b, l => k.at(0, y0, 0, () => k.wall(l, h - y0, up(o, y0))));
  const roof = (pts, y) => { k.mat('paint', FLAT); k.prism(pts, y - 0.1, y, { walls: false }); };
  const row = (l, n, ys, arch = 'seg', w = 1.0, h = 1.8) => { const o = []; for (const y of ys) for (let i = 0; i < n; i++) o.push(win((i + 0.5) * l / n - l / 2, y, w, h, { arch: L ? false : arch, mull: [1, 1] })); return L > 1 ? [] : o; };
  const stack = (x, z, w, d, y0, y1, cap = 0.12) => { k.box(w, y1 - y0, d, x, y0, z); if (cap && L < 2) { k.box(w + cap * 2, 0.22, d + cap * 2, x, y1 - 0.5, z); k.box(w + cap, 0.18, d + cap, x, y1, z); } };

  // ---------- ornament
  const carve = (c = LIME) => k.mat('paint', c), rnd = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); };
  /** the opening's edge pushed out by g: up the left side, over the head, down the right */
  const edge = (o, g) => { const a = o.x - o.w / 2 - g, b = o.x + o.w / 2 + g, T = o.y + o.h; if (!o.arch) return [[a, o.y], [a, T + g], [b, T + g], [b, o.y]]; const q = o.arch === 'seg' ? o.w * 0.16 : o.w / 2, R = (o.w * o.w / 4 + q * q) / (2 * q), cy = T - R, th = Math.asin(Math.min(1, (o.w / 2 + g) / (R + g))), n = L ? 5 : 10; return [[a, o.y], ...Array.from({ length: n + 1 }, (_, i) => { const s = -th + 2 * th * i / n; return [o.x + Math.sin(s) * (R + g), cy + Math.cos(s) * (R + g)]; }), [b, o.y]]; };
  /** flat raised band between two matching outlines, its face at z1 and its sides back to z0 */
  const ribbon = (I, O, z1, z0 = 0) => { for (let i = 0; i < I.length - 1; i++) { const a = I[i], b = I[i + 1], c = O[i + 1], d = O[i]; k.quad([...a, z1], [...b, z1], [...c, z1], [...d, z1]); if (L) continue; k.quad([...d, z1], [...c, z1], [...c, z0], [...d, z0]); k.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1]); } };
  const mould = (o, g0, g1, d, z0 = 0) => ribbon(edge(o, g0), edge(o, g1), d, z0);
  /** drawn curtains: soft pleats just in front of the glass */
  const pleats = (o, rv = 0.3, h = o.h * 0.97) => { if (L) return; const n = Math.round(o.w / 0.105); for (let i = 0; i < n; i++) { const x = o.x - o.w / 2 + (i + 0.5) * o.w / n; k.mat('cloth', i % 3 ? '#8b8a82' : '#6d6e69'); k.quad([x - 0.026, o.y + 0.05, -rv + 0.02], [x + 0.026, o.y + 0.05, -rv + 0.02], [x + 0.026, o.y + h, -rv + 0.02], [x - 0.026, o.y + h, -rv + 0.02]); } };
  /** one carved leaf: a ridged blade of length l and width w, pointing along angle a and standing d off the face */
  const leafy = (x, y, z, l, w, a, d) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v, q) => [x + u * c - v * s, y + u * s + v * c, z + q], p0 = P(-l / 2, 0, 0), p1 = P(-l * 0.05, -w / 2, 0), p2 = P(l / 2, 0, 0.01), p3 = P(-l * 0.05, w / 2, 0), m = P(-l * 0.1, 0, d); k.tri(p0, p1, m); k.tri(p1, p2, m); k.tri(p2, p3, m); k.tri(p3, p0, m); };
  /** a scrolled bracket hanging from yT, d deep at the top */
  const console_ = (x, yT, h, d, w, leaf = true) => { const P = [[0, 0], [d, 0], [d, -0.12], [d * 0.97, -0.25], [d * 0.8, -0.38], [d * 0.56, -0.48], [d * 0.44, -0.6], [d * 0.45, -0.74], [d * 0.32, -0.9], [d * 0.08, -1], [0, -1]].map(([z, y]) => [z, yT + y * h]), c = [0, yT - h * 0.4];
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; for (const s of [-1, 1]) { const q = [[x + s * w / 2, c[1], c[0]], [x + s * w / 2, a[1], a[0]], [x + s * w / 2, b[1], b[0]]]; k.tri(...(s > 0 ? q : q.reverse())); } if (i) k.quad([x - w / 2, b[1], b[0]], [x + w / 2, b[1], b[0]], [x + w / 2, a[1], a[0]], [x - w / 2, a[1], a[0]]); }
    k.box(w * 1.25, h * 0.07, d * 1.08, x, yT, d * 0.54); if (!L && leaf) { for (const [v, z, l] of [[0.17, 0.99, 0.2], [0.66, 0.46, 0.3], [0.84, 0.4, 0.22]]) { leafy(x, yT - h * v, d * z, h * l, w * 0.8, -Math.PI / 2, d * 0.07); for (const s of [-1, 1]) leafy(x + s * w * 0.27, yT - h * (v - 0.03), d * z, h * l * 0.8, w * 0.44, -Math.PI / 2 - s * 0.2, d * 0.045); } for (const s of [-1, 1]) for (const [v, z, R] of [[0.2, 0.7, 0.13], [0.8, 0.2, 0.08]]) k.at(x + s * (w / 2 + 0.004), yT - h * v, d * z, s * Math.PI / 2, () => scroll(0, 0, h * R, 0, s, 1.2, 7)); } };
  /** carved fruit and leaves strung along a curve */
  const garland = (f, n, s, z = 0.02) => { if (L) return; const N = n * 7; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, [x, y] = f(u), q = rnd(i), v = (rnd(i + 300) - 0.5) * s * 2.1; leafy(x, y + v, z + 0.05 * (1 - Math.abs(v) / s / 1.1), s * (1.0 + q * 0.7), s * 0.62, (u < 0 ? Math.PI : 0) + (rnd(i + 90) - 0.5) * 2.6, s * (0.5 + 0.5 * rnd(i + 170))); if (i % 7 === 3) for (let j = 0; j < 2; j++) bud(x + (j - 0.5) * s * 0.6, y + (rnd(i + j) - 0.5) * s, z + s * 0.4, s * 0.36); } };
  /** flat wrought-iron bar bent along pts in the plane of the rail */
  const strap = (pts, w = 0.019) => { const e = pts.map((c, i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = -(q[1] - p[1]) / h * w, v = (q[0] - p[0]) / h * w; return [[c[0] + u, c[1] + v, c[2]], [c[0], c[1], c[2] + w], [c[0] - u, c[1] - v, c[2]]]; }); for (let i = 0; i < e.length - 1; i++) { const [a, m, b] = e[i], [c, n, d] = e[i + 1]; k.quad(m, n, c, a); k.quad(b, d, n, m); } };
  /** a small raised bud of four faces */
  const bud = (x, y, z, s) => { const q = [[x - s, y, z], [x, y - s, z], [x + s, y, z], [x, y + s, z]]; for (let i = 0; i < 4; i++) k.tri(q[i], q[(i + 1) % 4], [x, y, z + s]); };
  const scroll = (x, y, R, a0, dir, turns = 1.35, n = 13) => strap(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, q = R * (1 - 0.8 * u), a = a0 + dir * u * turns * Math.PI * 2; return [x + Math.cos(a) * q, y + Math.sin(a) * q, 0]; }));
  /** window air conditioner, as on many of the real windows */
  const cooler = (x, y, z = 0.12) => { if (L) return; k.mat('paint', '#c9c8c1').box(0.56, 0.38, 0.5, x, y, z); k.mat('paint', '#4c4f4f'); k.box(0.48, 0.3, 0.02, x, y + 0.04, z + 0.255); k.mat('paint', '#a9a9a2'); for (let i = 0; i < 5; i++) k.box(0.48, 0.02, 0.02, x, y + 0.07 + i * 0.055, z + 0.27); };
  const bar = (x, y, w, h, rv, d = 0.08) => k.box(w, h, d, x, y, -rv + 0.05);

  limestoneHouse(); brickHouse(); front();

  // ================= the limestone house, next to the Phillips
  function limestoneHouse() {
    const a = -1.15, b = 14.9, F = 11.3, m = (a + b) / 2, W = b - a, line = [[a, F], [b, F]], X = [0, 3.05, 6.1], AX = -4.6, D = [-6.1, -3.05, 0, 3.05, 6.1];
    const CURT = '#6f7470', arch = { x: AX, y: -0.7, w: 2.8, h: 5.5, arch: true, reveal: 0.55, tint: GL, frame: { tint: WHITE, w: 0.12 }, mull: [1, 1] }, low = X.map(x => win(x, 1.45, 1.55, 3.4, { mull: [1, 1], reveal: 0.3, tint: CURT, frame: { tint: WHITE, w: 0.12 } })), high = X.map(x => win(x, 6.15, 1.5, 3.4, { mull: [1, 1], reveal: 0.3, arch: 'seg', tint: CURT, frame: { tint: WHITE, w: 0.12 } })), big = { ...win(AX, 6.15, 2.5, 3.5, { mull: [1, 1], reveal: 0.3, tint: CURT, frame: { tint: WHITE, w: 0.12 } }), arch: 'seg' };
    const side = L ? [] : [-2.55, 2.45].map(q => ({ x: AX + q, y: 0.15, w: 0.62, h: 1.35, fill: 'dark', reveal: 0.16 }));
    k.mat('limestone', LIME);
    wall([a, F], [b, F], 5.8, [arch, ...low, ...side, ...(L ? [] : X.map(x => ({ x, y: -0.35, w: 1.2, h: 0.5, fill: 'dark', reveal: 0.2 })))]);
    lime(); wall([a, F], [b, F], 11.1, [big, ...high], 5.8);
    // cornice, attic storey, mansard
    lime(); ledge(L < 2 ? [[0, 10.75], [0.1, 10.8], [0.12, 11.05], [0.42, 11.3], [0.5, 11.6], [0.5, 11.68]] : [[0, 10.9], [0.5, 11.6]], line);
    if (!L) soft(() => face(...line, l => { for (let i = 0; i < 36; i++) { const x = (i + 0.5) * l / 36 - l / 2; k.box(0.2, 0.1, 0.3, x, 11.17, 0.27, 'bu'); k.box(0.2, 0.1, 0.17, x, 11.07, 0.2, 'bu'); } for (let i = 0; i < 84; i++) k.box(0.09, 0.08, 0.05, (i + 0.5) * l / 84 - l / 2, 10.96, 0.12, 'bu'); }));
    k.mat('paint', LEAD); ledge([[0.5, 11.68], [0.5, 11.78], [-0.25, 11.86]], line);
    lime(); wall([a, F - 0.2], [b, F - 0.2], 13.55, D.map(x => win(x, 11.95, 1.05, 1.4, { mull: [2, 1] })), 11.75);
    k.mat('paint', LEAD); ledge([[-0.2, 13.5], [-0.04, 13.52], [-0.04, 13.64], [-0.3, 13.66]], line);
    k.mat('slate', SLATE); k.sweep([[-0.28, 13.6], [-1.9, 15.5], [-2.7, 16.5]], line, { closed: false, caps: false }); k.mat('paint', LEAD); k.sweep([[-2.6, 16.42], [-2.6, 16.62], [-2.9, 16.62]], line, { closed: false, caps: false });
    k.at(m, 0, F - 0.2, () => { // attic windows with pediments, round-headed dormers above
      for (const x of D) {
        lime(); if (L < 2) soft(() => { for (const s of [-1, 1]) { k.box(0.3, 1.75, 0.16, x + s * 0.7, 11.8, 0.08, 'b'); k.box(0.34, 0.3, 0.22, x + s * 0.7, 13.3, 0.11, 'b'); } k.box(0.24, 0.32, 0.24, x, 13.32, 0.12, 'b'); });
        k.box(1.9, 0.2, 0.75, x, 13.55, -0.1); const y = 13.75, h = 0.55, w = 1.02, z = 0.3, q = -0.75; k.tri([x - w, y, z], [x + w, y, z], [x, y + h, z]); k.quad([x + w, y, z], [x + w, y, q], [x, y + h, q], [x, y + h, z]); k.quad([x - w, y, q], [x - w, y, z], [x, y + h, z], [x, y + h, q]);
        if (L < 2) soft(() => { carve(); ribbon([[x - w * 0.72, y + 0.1], [x, y + h * 0.72 + 0.03], [x + w * 0.72, y + 0.1]], [[x - w - 0.06, y + 0.02], [x, y + h + 0.07], [x + w + 0.06, y + 0.02]], z + 0.08, z - 0.02); k.box(2 * w + 0.1, 0.09, 0.42, x, y - 0.06, z - 0.12); mould({ x, y: 11.95, w: 1.05, h: 1.4 }, 0.0, 0.1, 0.06); if (!L) { for (const s of [-1, 1]) console_(x + s * 0.7, 13.5, 0.5, 0.2, 0.2, false); for (let i = 0; i < 3; i++) k.box(0.045, 0.3, 0.03, x - 0.07 + i * 0.07, 13.33, 0.25, 'b'); } });
        k.at(x, 14.85, -1.05, () => { k.mat('paint', LEAD); k.wall(1.2, 1.45, [{ x: 0, y: 0.12, w: 0.8, h: 1.12, arch: true, reveal: 0.1, tint: GL, frame: { tint: WHITE, w: 0.08 }, mull: [2, 2] }]); if (L < 2) soft(() => { const o = { x: 0, y: 0.12, w: 0.8, h: 1.12, arch: true }; k.mat('paint', WHITE); mould(o, -0.07, 0, -0.03, -0.1); k.mat('paint', LEAD); mould(o, 0.02, 0.1, 0.05); if (!L) { k.ellipsoid(0.09, 0.13, 0.09, { y: 1.72, z: 0.1, seg: 7 }); for (const s of [-1, 1]) { k.ellipsoid(0.11, 0.11, 0.08, { x: s * 0.73, y: 0.98, z: 0.09, seg: 7 }); k.box(0.16, 0.95, 0.12, s * 0.62, 0.02, 0.06, 'b'); } k.box(1.5, 0.07, 0.2, 0, -0.03, 0.08); } }); for (const s of [-1, 1]) k.quad(...(s > 0 ? [[0.6, 0, 0], [0.6, 0, -1.7], [0.6, 1.2, -1.7], [0.6, 1.2, 0]] : [[-0.6, 0, -1.7], [-0.6, 0, 0], [-0.6, 1.2, 0], [-0.6, 1.2, -1.7]]));
          const n = [8, 4, 2][L], p = i => { const t = Math.PI * i / n; return [-0.78 * Math.cos(t), 1.0 + 0.62 * Math.sin(t)]; }; for (let i = 0; i < n; i++) { const c = p(i), d = p(i + 1); k.quad([...c, 0.14], [...d, 0.14], [...d, -1.9], [...c, -1.9]); k.quad([c[0] * 0.8, c[1] - 0.12, 0.14], [d[0] * 0.8, d[1] - 0.12, 0.14], [...d, 0.14], [...c, 0.14]); } });
      }
      if (L > 1) return;
      soft(() => { iron(); for (const x of [-7.6, -4.55, -1.5, 1.55, 4.6, 7.6]) { k.box(0.09, 1.75, 0.09, x, 11.8, 0.07); if (!L) { k.box(0.24, 0.2, 0.2, x, 13.25, 0.1); k.box(0.17, 0.12, 0.15, x, 13.13, 0.08); for (const y of [12.2, 12.8]) k.box(0.14, 0.05, 0.13, x, y, 0.07); } } if (!L) { carve(); for (const x of [-4.55, -1.5, 1.55, 4.6]) for (const s of [-1, 1]) mould({ x: x + s * 0.33, y: 12.0, w: 0.3, h: 1.05 }, 0, 0.05, 0.035); } });
    });
    // raised party walls and the two big chimneys
    for (const x of [a + 0.17, b - 0.17]) { lime(); const p = [[F - 0.1, 11.8], [F - 0.1, 13.9], [F - 2.7, 16.95], [F - 3.2, 16.95], [F - 3.2, 11.8]]; for (const s of [-1, 1]) { const q = p.map(([z, y]) => [x + s * 0.17, y, z]); k.poly(s > 0 ? q.reverse() : q); } for (let i = 0; i < 3; i++) { const [z0, y0] = p[i], [z1, y1] = p[i + 1]; k.quad([x - 0.17, y0, z0], [x + 0.17, y0, z0], [x + 0.17, y1, z1], [x - 0.17, y1, z1]); } }
    lime(); stack(a + 0.2, 7.9, 1.5, 2.6, 13.6, 18.9); stack(b - 0.72, 7.7, 1.35, 2.4, 13.6, 18.7);
    if (!L) { k.mat('paint', '#8d8f8e'); k.at(a + 0.2, 19.05, 8.2, () => k.cylinder(0.22, 0.55, { seg: 10 })); }
    roof([[a, F - 2.85], [b, F - 2.85], [b, -3.1], [a, -3.1]], 16.55);
    // plain party wall against the Phillips house
    lime(); wall([b - 0.02, F], [b - 0.02, F - 3.1], 11.9); wall([b - 0.02, F - 3.1], [b - 0.02, -12.2], 16.5);
    // back, from the survey: a lower wing against the Phillips, a one-storey bay, a middle block
    k.mat('brickpaint', CREAM2); const back = (p, q, h, n, ys, y0) => face(p, q, l => k.at(0, y0 ?? -2.2, 0, () => k.wall(l, h - (y0 ?? -2.2), up(row(l, n, ys, false), y0 ?? -2.2))));
    back([3.9, -3.1], [a, -3.1], 16.6, 2, [10.6, 13.6]); back([3.9, -12.2], [3.9, -3.1], 14.1, 3, [1.4, 4.9, 8.4, 11.4]); back([b, -12.2], [3.9, -12.2], 14.1, 4, [4.9, 8.4, 11.4]);
    back([b, -12.2], [10.6, -12.2], 16.7, 0, [], 14.1); back([10.6, -12.2], [10.6, -3.1], 16.7, 0, [], 14.1); back([10.6, -3.1], [3.9, -3.1], 16.6, 0, [], 14.1);
    roof([[3.9, -3.1], [10.6, -3.1], [10.6, -12.2], [3.9, -12.2]], 14.05); roof([[10.6, -3.1], [b, -3.1], [b, -12.2], [10.6, -12.2]], 16.65);
    k.mat('brickpaint', CREAM2); k.prism([[4.4, -12.1], [4.4, -12.3], [6.0, -13.8], [10.2, -13.9], [11.8, -12.3], [11.8, -12.1]], -2.2, 4.0); k.box(4.2, 12.1, 5.3, 0.3, -2.2, -5.7);

    if (L > 1) { lime(); k.box(W + 0.3, 0.3, 1.1, m, 5.8, F + 0.5); return; }
    k.at(m, 0, F, () => soft(() => {
      // balcony on carved consoles
      lime(); k.box(W + 0.3, 0.12, 1.02, 0, 5.72, 0.5); k.box(W + 0.44, 0.17, 1.12, 0, 5.84, 0.53); carve(); k.box(W + 0.36, 0.05, 1.07, 0, 5.8, 0.51); k.box(W, 0.12, 0.12, 0, 5.6, 0.06); k.box(W, 0.07, 0.07, 0, 5.5, 0.035);
      for (const x of [-7.65, -6.5, -2.7, -1.5, 1.52, 4.55, 7.65]) console_(x, 5.66, 1.35, 0.82, 0.33);
      if (!L) for (const x of X) console_(x, 5.6, 0.62, 0.3, 0.3);
      iron(); k.at(0, 6.01, 0, () => { const w = W / 2 + 0.1; for (const s of [-1, 1]) k.at(s * w, 0, 0.52, Math.PI / 2, () => k.fence([[-0.46, 0], [0.46, 0]], { h: 1.0, gap: L ? 0.6 : 0.14, post: 0.92 }));
        if (L) { k.fence([[-w, 0.98], [w, 0.98]], { h: 1.0, gap: 0.6, post: 1.95 }); return; }
        // scrollwork: a wide panel before each window, a medallion between, plain bars in the rest
        k.at(0, 0, 0.98, () => { k.box(2 * w, 0.05, 0.07, 0, 0.97, 0); k.box(2 * w, 0.025, 0.03, 0, 0.88, 0); k.box(2 * w, 0.025, 0.03, 0, 0.14, 0); k.box(2 * w, 0.04, 0.05, 0, 0.04, 0);
          const wide = [AX, ...X], small = [-7.2, -2.55, 1.525, 4.575, 7.35], busy = [...wide.map(x => [x, 1.0]), ...small.map(x => [x, 0.3])];
          for (let i = 0; i <= 124; i++) { const x = -w + i * 2 * w / 124; if (!busy.some(([c, h]) => Math.abs(x - c) < h)) k.box(0.018, 0.84, 0.018, x, 0.1, 0); }
          for (const [c, h] of busy) for (const s of [-1, 1]) { k.box(0.035, 0.95, 0.035, c + s * h, 0.04, 0); k.box(0.06, 0.07, 0.06, c + s * h, 1.02, 0); }
          for (const x of wide) k.at(x, 0.5, 0, () => { for (const s of [-1, 1]) { scroll(s * 0.66, 0.02, 0.29, s > 0 ? Math.PI : 0, -s, 1.6, 15); scroll(s * 0.24, -0.12, 0.17, s > 0 ? 0 : Math.PI, s, 1.2, 10); strap([[s * 0.95, -0.3, 0], [s * 0.62, -0.31, 0], [s * 0.3, -0.24, 0], [0, -0.36, 0]]); strap([[s * 0.95, 0.3, 0], [s * 0.6, 0.33, 0], [s * 0.3, 0.16, 0], [0, 0.27, 0]]); k.ellipsoid(0.07, 0.07, 0.03, { x: s * 0.66, y: 0.02, seg: 6 }); } for (let i = 0; i < 6; i++) bud(Math.cos(i * 1.047) * 0.1, 0.06 + Math.sin(i * 1.047) * 0.1, 0, 0.06); });
          for (const x of small) k.at(x, 0.51, 0, () => { strap(Array.from({ length: 15 }, (_, i) => [Math.cos(i * Math.PI / 7) * 0.25, Math.sin(i * Math.PI / 7) * 0.25, 0])); for (let i = 0; i < 8; i++) { const g = i * Math.PI / 4; leafy(Math.cos(g) * 0.14, Math.sin(g) * 0.14, 0, 0.19, 0.075, g, 0.025); } k.ellipsoid(0.05, 0.05, 0.03, { seg: 6 }); for (const s of [-1, 1]) k.box(0.018, 0.13, 0.018, 0, s > 0 ? 0.24 : -0.37, 0); });
        }); });
      // tall windows: moulded stone frames, thick white casements, drawn curtains
      for (const [o, u] of [...low.map(o => [o, 0]), ...high.map(o => [o, 1])]) { carve(); mould(o, 0.02, 0.1, 0.07); mould(o, 0.1, 0.24, 0.045); mould(o, u ? 0.3 : 0.38, u ? 0.34 : 0.43, 0.025);
        k.mat('paint', WHITE); if (u) mould(o, -0.12, 0, -0.2, -0.3); bar(o.x, o.y, 0.13, u ? o.h - 0.05 : o.h, 0.3, 0.1); bar(o.x, o.y + o.h * 0.67, o.w, 0.13, 0.3, 0.12); if (!L) { for (const f of [0.14, 0.4]) bar(o.x, o.y + o.h * f, o.w, 0.03, 0.3, 0.06); for (const s of [-1, 1]) bar(o.x + s * 0.09, o.y, 0.015, o.h * 0.67, 0.3, 0.13); k.box(o.w, 0.1, 0.16, o.x, o.y, -0.22); k.mat('bronze', '#6d5a35'); k.box(0.03, 0.16, 0.05, o.x + 0.045, o.y + 1.15, -0.19); } pleats(o, 0.3, u ? o.h * 0.9 : o.h * 0.97); }
      carve(); for (const x of X) { console_(x, 10.12, 0.6, 0.24, 0.3); if (!L) for (let i = 0; i < 3; i++) k.box(0.05, 0.4, 0.03, x - 0.08 + i * 0.08, 9.6, 0.2, 'b'); k.box(2.15, 0.16, 0.14, x, 5.12, 0.07, 'b'); k.box(2.25, 0.07, 0.22, x, 5.28, 0.11, 'b'); }
      ledge([[0, 10.3], [0.05, 10.33], [0.07, 10.42], [0, 10.46]], [[-W / 2, 0], [W / 2, 0]]);
      // the great window: an oval light over a pair of doors
      mould(big, 0.02, 0.14, 0.1); mould(big, 0.14, 0.32, 0.055); k.mat('paint', WHITE); mould(big, -0.12, 0, -0.18, -0.3); bar(AX, 8.35, 2.5, 0.14, 0.3, 0.14); for (const s of [-1, 1]) { bar(AX + s * 0.62, 6.15, 0.14, 2.25, 0.3, 0.12); bar(AX + s * 0.93, 7.1, 0.5, 0.04, 0.3, 0.06); bar(AX + s * 0.3, 7.1, 0.5, 0.04, 0.3, 0.06); } bar(AX, 6.15, 0.13, 2.2, 0.3, 0.12);
      if (!L) { k.at(AX, 9.0, -0.22, () => { const e = (rx, ry, n = 20) => Array.from({ length: n + 1 }, (_, i) => [-Math.cos(i / n * 2 * Math.PI) * rx, Math.sin(i / n * 2 * Math.PI) * ry]); ribbon(e(0.42, 0.3), e(0.52, 0.4), 0.04, -0.06); for (const s of [-1, 1]) { k.ellipsoid(0.1, 0.1, 0.05, { x: s * 0.62, y: -0.42, seg: 7 }); k.ellipsoid(0.07, 0.15, 0.05, { x: s * 0.58, y: -0.24, seg: 7 }); } }); pleats({ ...big, h: 2.2 }, 0.3); }
      // carved cartouche above, garland below the balcony
      carve(LIME2); garland(q => [AX + q * 1.5, 10.42 - q * q * 0.42], 15, 0.13); garland(q => [AX + q * 0.62, 10.5 - Math.abs(q) * 0.12], 7, 0.15, 0.1); garland(q => [AX + q * 1.62, 5.3 - q * q * 0.42 - (Math.abs(q) > 0.85 ? 0.12 : 0)], 19, 0.13);
      carve(); if (!L) { k.ellipsoid(0.3, 0.38, 0.17, { x: AX, y: 10.42, z: 0.12, seg: 12 }); k.ellipsoid(0.2, 0.27, 0.13, { x: AX, y: 10.42, z: 0.2, seg: 10 }); k.ellipsoid(0.19, 0.26, 0.2, { x: AX, y: 5.28, z: 0.14, seg: 10 }); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) leafy(AX + s * (0.36 + 0.03 * i), 10.2 + i * 0.13, 0.08, 0.34, 0.16, s > 0 ? 0.5 + i * 0.12 : Math.PI - 0.5 - i * 0.12, 0.1); for (let i = 0; i < 9; i++) { const g = i * 0.698; leafy(AX + s * 1.8 + Math.cos(g) * 0.13, 4.72 + Math.sin(g) * 0.13, 0.03, 0.24, 0.13, g, 0.08); } k.ellipsoid(0.07, 0.07, 0.08, { x: AX + s * 1.8, y: 4.72, z: 0.07, seg: 6 }); } }
      for (const x of [-7.2, -2.0]) { mould({ x, y: 6.1, w: 0.95, h: 3.0 }, 0, 0.06, 0.035); k.box(1.02, 0.5, 0.06, x, 9.2, 0.03, 'b'); k.box(1.14, 0.08, 0.14, x, 9.7, 0.07, 'b'); k.box(1.1, 0.06, 0.1, x, 9.14, 0.05, 'b'); }
      // the arch: stepped rings, a three-part white window, long sunk panels to either side
      mould(arch, 0.0, 0.1, 0.09); mould(arch, 0.1, 0.3, 0.05); mould(arch, 0.36, 0.41, 0.025); k.mat('paint', WHITE); mould({ ...arch, y: 2.1, h: 2.7 }, -0.16, 0, -0.38, -0.55); for (const s of [-1, 1]) bar(AX + s * 0.68, 2.05, 0.16, 2.5, 0.55, 0.14); bar(AX, 3.75, 1.3, 0.13, 0.55, 0.13); bar(AX, 3.8, 0.09, 0.95, 0.55, 0.1); if (!L) { k.mat('paint', '#b9b8b0').box(1.18, 1.0, 0.02, AX, 2.72, -0.51); pleats({ x: AX - 1.02, y: 2.05, w: 0.46, h: 1.9 }, 0.55); pleats({ x: AX + 1.02, y: 2.05, w: 0.46, h: 1.9 }, 0.55); }
      carve(); for (const x of [-7.5, -1.55]) mould({ x, y: 1.75, w: 0.42, h: 2.55 }, 0, 0.045, 0.025);
      for (const o of side) { carve(); mould(o, 0.0, 0.08, 0.05); iron(); for (let i = 0; i < 6; i++) k.box(0.022, o.h, 0.022, o.x - 0.26 + i * 0.104, o.y, -0.04); for (const f of [0.08, 0.5, 0.92]) k.box(o.w, 0.03, 0.03, o.x, o.y + o.h * f, -0.04); }
      k.mat('marble', LIME2); ledge([[0.05, 0.55], [0.12, 0.6], [0.12, 0.74], [0, 0.8]], [[-1.5, 0], [W / 2, 0]]);
      // window balustrades
      for (const x of X) { lime(); k.box(2.5, 0.16, 0.5, x, 0.3, 0.25, 'b'); k.box(2.5, 0.14, 0.42, x, 1.24, 0.21, 'b'); for (const s of [-1, 1]) { k.box(0.3, 0.8, 0.36, x + s * 1.08, 0.45, 0.18, 'b'); console_(x + s * 1.0, 0.28, 0.75, 0.4, 0.24); if (!L) mould({ x: x + s * 1.08, y: 0.55, w: 0.16, h: 0.52 }, 0, 0.025, 0.375, 0.35); } k.box(2.6, 0.06, 0.54, x, 0.45, 0.27, 'b'); k.box(2.6, 0.06, 0.48, x, 1.19, 0.24, 'b'); if (!L) for (let i = 0; i < 7; i++) k.at(x - 0.78 + i * 0.26, 0.46, 0.22, () => k.lathe([[0.075, 0], [0.04, 0.1], [0.095, 0.26], [0.085, 0.36], [0.035, 0.56], [0.055, 0.62], [0.075, 0.74]], { seg: 6 })); }
      // doorway inside the tall arch
      { const D0 = -0.8, M = '#d8d3c6', door = { x: AX, y: D0, w: 1.56, h: 2.3 }; k.mat('marble', M); for (const s of [-1, 1]) k.box(0.62, 2.5, 0.35, AX + s * 1.08, -0.9, -0.3); k.box(2.8, 0.5, 0.4, AX, 1.5, -0.28); carve(M); k.box(3.0, 0.14, 0.62, AX, 1.95, -0.2); k.box(2.9, 0.06, 0.52, AX, 1.89, -0.22);
        k.at(0, 0, -0.125, () => { mould(door, 0.0, 0.09, 0.07); mould(door, 0.09, 0.22, 0.04); for (const s of [-1, 1]) console_(AX + s * 1.17, 1.88, 0.62, 0.3, 0.22); console_(AX, 1.88, 0.42, 0.3, 0.4); if (!L) { garland(q => [AX + q * 0.85, 1.72 - q * q * 0.03], 9, 0.06, 0.03); for (const s of [-1, 1]) mould({ x: AX + s * 1.22, y: -0.6, w: 0.12, h: 1.6 }, 0, 0.03, 0.025); } k.box(3.0, 0.22, 0.3, AX, -0.95, 0.02); });
        k.mat('bronze', '#191715').box(1.56, 2.3, 0.06, AX, D0, -0.42); if (!L) for (const s of [-1, 1]) { const x = AX + s * 0.39; k.mat('glass', '#46555a'); k.quad([x - 0.27, 0.0, -0.37], [x + 0.27, 0.0, -0.37], [x + 0.27, 1.32, -0.37], [x - 0.27, 1.32, -0.37]); k.mat('bronze', '#5a4b38'); mould({ x, y: 0.0, w: 0.54, h: 1.32 }, 0, 0.07, -0.33, -0.39); k.box(0.68, 0.07, 0.06, x, -0.07, -0.36); mould({ x, y: -0.66, w: 0.46, h: 0.42 }, 0, 0.05, -0.35, -0.39); k.box(0.56, 0.05, 0.04, x, -0.7, -0.37); for (let i = 0; i < 3; i++) k.box(0.02, 1.3, 0.025, x - 0.13 + i * 0.13, 0.0, -0.345); k.mat('gold'); k.tube([[AX + s * 0.07, 0.1, -0.29], [AX + s * 0.07, 0.62, -0.29]], 0.018, 5); k.mat('bronze', '#6d5a35').box(0.7, 0.13, 0.02, x, D0 + 0.01, -0.375); }
        if (!L) { k.mat('paint', '#2a2a2a'); for (const s of [-1, 1]) k.box(0.05, 2.25, 0.03, AX + s * 0.02, D0, -0.375); } }
      iron(); k.at(AX, 2.09, -0.05, () => k.fence([[-1.3, 0], [1.3, 0]], { h: 0.72, gap: L ? 0.5 : 0.13, post: 2.6 }));
      k.mat('bronze', '#6d5a35'); if (!L) k.at(AX - 1.95 , 0.95, 0.03, () => { k.rotX(Math.PI / 2); k.scale(0.24, 1, 0.34); k.lathe([[1, 0], [1, 0.05], [0.88, 0.075], [0.84, 0.05], [0.4, 0.06], [0.3, 0.09], [0, 0.1]], { seg: 20 }); });
    }));
    k.light(m + AX, 1.2, F + 1.2, { r: 7 });
  }

  // ================= the cream painted-brick house with the corner bay
  function brickHouse() {
    const F = 11.45, r = -1.2, w0 = -14.7, bay = [[w0, 9.9], [-15.1, 10.6], [-15.1, 11.9], [-14.1, 13.0], [-12.5, 13.0], [-11.0, F]], fl = r + 11.0, m = (r - 11.0) / 2, at = u => u - m;
    const A = at(-4.9), B = at(-2.45), S = at(-7.6), BL = '#75807f', sash = (x, y, h) => win(x, y, 1.2, h, { arch: 'seg', tint: BL, frame: { tint: WHITE, w: 0.13 } }), gate = { x: at(-9.4), y: -0.95, w: 1.95, h: 3.0, arch: true, fill: 'dark', reveal: 0.9 }, slot = { ...win(S, 7.1, 0.8, 1.7, { arch: 'seg', tint: BL }) };
    cream(); wall([-11.0, F], [r, F], 13.5, [gate, ...[A, B].flatMap(x => [win(x, -0.1, 1.2, 1.5, { arch: 'seg', mull: [3, 2], frame: { tint: IRON, w: 0.05 } }), sash(x, 3.0, 2.45), sash(x, 6.75, 2.2), sash(x, 10.45, 1.75)]), slot]);
    if (L < 2) face([-11.0, F], [r, F], l => soft(() => { smooth(); for (const y of [2.55, 6.4, 10.1]) { k.box(l, 0.13, 0.08, 0, y, 0.04, 'b'); if (!L) for (let i = 0; i < 48; i++) k.box(0.09, 0.09, 0.06, (i + 0.5) * l / 48 - l / 2, y - 0.1, 0.03, 'bu'); }
      for (const x of [A, B]) for (const y of [2.9, 6.65, 10.35]) k.box(1.4, 0.1, 0.12, x, y, 0.06, 'b');
      const blind = { x: S, y: 4.15, w: 1.6, h: 1.05, arch: 'seg' }; mould(blind, 0, 0.09, 0.05); k.box(1.86, 0.1, 0.09, S, 4.05, 0.045, 'b'); k.box(1.0, 0.1, 0.12, S, 7.0, 0.06, 'b');
      for (const y of [2.68, 6.53, 10.23]) k.box(l, 0.05, 0.12, 0, y, 0.06, 'b');
      for (const o of [...[A, B].flatMap(x => [sash(x, 3.0, 2.45), sash(x, 6.75, 2.2), sash(x, 10.45, 1.75)]), slot]) { smooth(); mould(o, 0.0, 0.11, 0.035); k.mat('paint', WHITE); const e = edge(o, -0.01), ys = e[1][1]; for (let i = 1; i < e.length - 2; i++) k.tri([o.x, ys - 0.12, -0.13], [...e[i + 1], -0.13], [...e[i], -0.13]); k.box(o.w, 0.14, 0.09, o.x, ys - 0.13, -0.15); bar(o.x, o.y + o.h * 0.42, o.w, 0.08, 0.2, 0.1); k.box(o.w, 0.07, 0.17, o.x, o.y, -0.1); if (!L) { k.mat('cloth', '#a3a59f'); const bh = o.h * (0.2 + 0.3 * rnd(o.x * 3 + o.y)); k.quad([o.x - o.w / 2 + 0.1, ys - bh, -0.178], [o.x + o.w / 2 - 0.1, ys - bh, -0.178], [o.x + o.w / 2 - 0.1, ys - 0.1, -0.178], [o.x - o.w / 2 + 0.1, ys - 0.1, -0.178]); } }
      if (!L) { cooler(S, 7.12, 0.08); cooler(A + 0.15, 6.8, 0.08); cooler(B, 10.5, 0.08);
        for (const x of [A, B]) { smooth(); mould(win(x, -0.1, 1.2, 1.5, { arch: 'seg' }), 0, 0.11, 0.035); iron(); for (let i = 0; i < 9; i++) { const q = x - 0.62 + i * 0.155; { const P = [[1.32, 0.05], [0.55, 0.06], [0.25, 0.2], [-0.05, 0.2], [-0.12, 0.05]]; for (let j = 0; j < 4; j++) for (const s of [-1, 1]) { const [a, b] = [P[j], P[j + 1]], u = s * 0.013; k.quad(...(s < 0 ? [[q + u, b[0], b[1] - 0.012], [q, b[0], b[1] + 0.01], [q, a[0], a[1] + 0.01], [q + u, a[0], a[1] - 0.012]] : [[q, b[0], b[1] + 0.01], [q + u, b[0], b[1] - 0.012], [q + u, a[0], a[1] - 0.012], [q, a[0], a[1] + 0.01]])); } } } for (const [y, z] of [[1.2, 0.06], [0.62, 0.07], [0.0, 0.21]]) k.box(1.42, 0.03, 0.03, x, y, z); } }
      smooth(); mould(gate, 0, 0.12, 0.1); mould(gate, 0.12, 0.27, 0.05); if (!L) { iron(); for (let i = 0; i < 11; i++) { const q = -0.9 + i * 0.18; k.box(0.025, 1.98 + Math.sqrt(Math.max(0, 0.93 - q * q)) - 0.02, 0.025, gate.x + q, -0.95, -0.6); } for (const y of [-0.8, 0.35, 1.05, 1.98]) k.box(1.92, 0.045, 0.045, gate.x, y, -0.6); for (const s of [-1, 1]) k.at(gate.x + s * 0.42, 0.7, -0.59, () => { scroll(0, 0, 0.27, 0, s, 1.5, 12); }); k.mat('emissive', '#ffd9a0').ellipsoid(0.1, 0.15, 0.1, { x: gate.x, y: 1.75, z: -0.25, seg: 7 }); iron(); k.box(0.02, 0.2, 0.02, gate.x, 1.86, -0.25); }
      k.mat('paint', WHITE); for (const [x, y1] of [[(A + B) / 2, 10.7], [l / 2 - 0.2, 13.2]]) { k.box(0.16, y1 + 0.8, 0.12, x, -0.8, 0.07, 'b'); if (!L) for (let y = 0.8; y < y1; y += 2.4) k.box(0.22, 0.07, 0.16, x, y, 0.09, 'b'); }
      if (!L) { k.mat('bronze', '#4c4335'); k.box(0.45, 0.5, 0.04, at(-7.9), 0.4, 0.03, 'b'); } }));
    // bay: three windowed storeys, ribbed bands between, a tapering foot
    for (let i = 0; i < 5; i++) face(bay[i], bay[i + 1], l => { cream(); k.at(0, 2.4, 0, () => k.wall(l, 11.0, i ? [2.95, 6.9, 10.75].map(y => win(0, y - 2.4, Math.min(1.12, l - 0.3), y > 10 ? 1.85 : 2.3, { tint: '#6a7678', frame: { tint: WHITE, w: 0.1 } })) : []));
      if (i && L < 2) soft(() => { const w = Math.min(1.12, l - 0.3); for (const y of [2.95, 6.9, 10.75]) { const o = { x: 0, y, w, h: y > 10 ? 1.85 : 2.3 }; k.mat('paint', WHITE); mould(o, -0.02, 0.09, 0.05); if (!L) { k.box(w + 0.24, 0.07, 0.12, 0, y - 0.05, 0.06, 'b'); k.box(w, 0.07, 0.1, 0, y + o.h * 0.48, -0.13); k.mat('cloth', '#a3a59f'); const h = o.h * (0.15 + 0.35 * rnd(i * 5 + y)); k.quad([-w / 2 + 0.1, y + o.h - h, -0.178], [w / 2 - 0.1, y + o.h - h, -0.178], [w / 2 - 0.1, y + o.h - 0.08, -0.178], [-w / 2 + 0.1, y + o.h - 0.08, -0.178]); } } if (i === 2) cooler(0, 6.95, 0.12); }); });
    cream(); ledge(L < 2 ? [[0, 2.5], [-0.12, 2.0], [-0.35, 1.5], [-0.75, 0.8], [-0.85, 0], [-0.85, -2.4]].reverse() : [[-0.85, -2.4], [-0.85, 0], [0, 2.4]], bay);
    if (L < 2) soft(() => { smooth(); for (const y of [2.55, 9.35, 5.42]) ledge([[0, y], [0.12, y + 0.05], [0.12, y + 0.18], [0, y + 0.24]], bay); if (!L) { for (const y0 of [5.75, 9.7]) for (let i = 0; i < 5; i++) { const y = y0 + i * 0.2; if (y < y0 + 0.85) ledge([[0, y], [0.05, y + 0.02], [0.05, y + 0.1], [0, y + 0.12]], bay); } for (let i = 0; i < 9; i++) ledge([[-0.8 + i * 0.075, 0.72 + i * 0.17], [-0.72 + i * 0.075, 0.76 + i * 0.17], [-0.7 + i * 0.075, 0.86 + i * 0.17]], bay); } if (!L) { // rows of studs on the bands
        const stud = (x, y, z) => { const s = 0.045, c = [x, y, z + 0.055], q = [[x - s, y - s, z], [x + s, y - s, z], [x + s, y + s, z], [x - s, y + s, z]]; for (let i = 0; i < 4; i++) k.tri(q[i], q[(i + 1) % 4], c); };
        for (let i = 0; i < 5; i++) face(bay[i], bay[i + 1], l => { const n = Math.max(2, Math.round(l / 0.22)); for (const y of [2.94 - 0.58, 5.72, 5.92, 6.12, 6.32, 9.67, 9.87, 10.07, 10.27]) for (let j = 0; j < n; j++) stud((j + 0.5) * l / n - l / 2, y, 0.005); }); }
      for (const y of [6.62, 10.5]) ledge([[0, y], [0.05, y + 0.03], [0.14, y + 0.1], [0.14, y + 0.17], [0, y + 0.2]], bay); ledge([[0, 12.75], [0.12, 12.85], [0.14, 13.1], [0.45, 13.4]], bay); });
    // wide eaves on brackets, slate roof hipped round the bay
    const E = [[w0 - 0.5, 9.5], [-15.6, 10.4], [-15.6, 12.1], [-14.3, 13.5], [-12.3, 13.5], [-11.0, 12.3], [r, 12.3]], top = [-12.4, 17.1, 8.7], y = 13.68;
    smooth(); k.prism([...E, [r, F - 0.2], [-11, F - 0.2], [w0, 9.5]], 13.4, 13.6, { bottom: true });
    if (!L) soft(() => { for (let i = 0; i < 9; i++) k.box(0.14, 0.16, 0.8, -10.3 + i * 1.08, 13.24, F + 0.42, 'u'); k.mat('paint', '#cdb497'); for (let i = 0; i < 6; i++) { const [p, q] = [E[i], E[i + 1]]; face(p, q, l => { const n = Math.max(1, Math.round(l / 0.24)); for (let j = 0; j < n; j++) k.box(0.15, 0.12, 0.16, (j + 0.5) * l / n - l / 2, 13.6, 0, 'b'); }); } });
    k.mat('slate', SLATE2); for (let i = 0; i < 5; i++) k.tri([E[i][0], y, E[i][1]], [E[i + 1][0], y, E[i + 1][1]], top); k.quad([E[5][0], y, E[5][1]], [r, y, 12.3], [r, 17.1, 8.7], top); k.quad([w0, 13, 8.7], [-12.4, 13, 8.7], top, [w0, 17.1, 8.7]);
    k.mat('copper', OLDCU); k.box(r - w0, 0.14, 0.3, (r + w0) / 2, 17.05, 8.65);
    // dormers: one gabled, one wide with a lean-to roof
    const dorm = (x, w, o, gable) => k.at(x, 14.25, 11.35, () => { k.mat('slate', SLATE2); k.wall(w, 1.5, o); for (const s of [-1, 1]) k.quad(...(s > 0 ? [[w / 2, 0, 0], [w / 2, 0, -2], [w / 2, 1.5, -2], [w / 2, 1.5, 0]] : [[-w / 2, 0, -2], [-w / 2, 0, 0], [-w / 2, 1.5, 0], [-w / 2, 1.5, -2]]));
      const e = w / 2 + 0.35; if (gable) { k.quad([e, 1.4, 0.4], [e, 1.4, -2.2], [0, 2.75, -2.2], [0, 2.75, -0.2]); k.quad([-e, 1.4, -2.2], [-e, 1.4, 0.4], [0, 2.75, -0.2], [0, 2.75, -2.2]); k.tri([-e, 1.4, 0.4], [e, 1.4, 0.4], [0, 2.75, -0.2]); } else { k.quad([-e, 1.45, 0.4], [e, 1.45, 0.4], [e - 0.3, 2.35, -1.9], [-e + 0.3, 2.35, -1.9]); k.tri([e, 1.45, 0.4], [e, 1.45, -1.9], [e - 0.3, 2.35, -1.9]); k.tri([-e, 1.45, -1.9], [-e, 1.45, 0.4], [-e + 0.3, 2.35, -1.9]); } smooth(); k.box(2 * e, 0.1, 0.5, 0, 1.36, 0.17); });
    dorm(-8.6, 1.6, [win(0, 0.2, 1.1, 1.1)], true); dorm(-3.9, 3.7, [win(-1.05, 0.2, 1.1, 1.1), win(1.05, 0.2, 1.1, 1.1)], false);
    // side and back walls, from the survey's outline
    cream(); const seg = (p, q, h, n, ys, arch = false) => face(p, q, l => k.at(0, -2.4, 0, () => k.wall(l, h + 2.4, up(row(l, n, ys, arch), -2.4)))); const Y = [3.0, 6.75, 10.45];
    seg([w0, 5.2], [w0, 9.9], 13.5, 0, []); face([w0, 5.2], [w0, 8.7], l => k.at(0, 13.5, 0, () => k.wall(l, 3.6))); seg([-15.4, 5.2], [w0, 5.2], 17.1, 0, []); seg([-15.4, -15.8], [-15.4, 5.2], 16.5, 7, [...Y, 13.6], 'seg');
    seg([-4.8, -15.8], [-15.4, -15.8], 16.6, 4, Y); seg([-4.8, -6.6], [-4.8, -15.8], 16.6, 4, [-0.2, ...Y]); seg([-7.2, -6.6], [-4.8, -6.6], 16.6, 0, []); seg([-7.2, -3.8], [-7.2, -6.6], 16.6, 1, Y); seg([r, -3.8], [-7.2, -3.8], 16.8, 2, Y); seg([r, -3.1], [r, -3.8], 16.8, 0, []);
    k.mat('paint', FLAT); // roofs fall gently to both sides of the long back wing
    const q = (x0, y0, x1, y1, z0, z1) => k.quad([x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0]); q(w0, 17.05, r, 17.0, 5.2, 8.7); q(-7.2, 16.95, r, 16.7, -3.8, 5.2); q(-15.4, 16.3, -10.2, 17.05, -15.8, 5.2); q(-10.2, 17.05, -7.2, 16.95, -6.6, 5.2); q(-10.2, 17.05, -4.8, 16.3, -15.8, -6.6);
    cream(); k.tri([-4.8, 16.3, -15.8], [-15.4, 16.3, -15.8], [-10.2, 17.05, -15.8]); stack(w0 + 0.35, 8.3, 0.9, 1.5, -2.4, 19.6, 0); k.box(2.6, 2.2, 2.5, -13.2, 16.4, 2.0); stack(-14.9, -3.4, 0.9, 1.5, 16, 18.2); stack(-10.3, -11.3, 1.2, 1.4, 16.5, 19.4);
    k.mat('seam', '#8b9496'); { const c = [-13.2, 19.3, 2.0], h = [[-14.7, 3.45], [-11.7, 3.45], [-11.7, 0.55], [-14.7, 0.55]]; for (let i = 0; i < 4; i++) { const p = h[i], s = h[(i + 1) % 4]; k.tri([p[0], 18.55, p[1]], [s[0], 18.55, s[1]], c); } }
  }

  // ================= forecourt: steps, clipped shrubs, the flag
  function front() {
    k.mat('sidewalk', '#b3aca0'); k.box(3.2, 1.6, 1.3, 2.27, -2.4, 12.1); k.box(3.6, 1.42, 1.0, 2.27, -2.4, 13.0); k.box(2.6, 1.45, 1.4, -9.4, -2.4, 12.2); if (L > 1) return;
    const bush = (x, z, w, d, h) => { k.mat('hedge').box(w, h + 1.2, d, x, -2.3, z); };
    bush(-2.0, 13.3, 2.4, 1.2, 1.7); bush(5.6, 13.4, 1.7, 1.5, 2.0); bush(11.2, 13.5, 2.6, 1.5, 1.9); bush(8.4, 13.2, 3, 0.8, 0.7); bush(-6.4, 13.0, 1.4, 1.3, 2.5); bush(-11.3, 14.2, 1.1, 1.1, 2.3);
    k.at(-0.4, -1.4, 14.6, () => soft(() => { k.mat('paint', '#d3d4d2'); k.cylinder(0.07, 9.4, { r2: 0.045, seg: 8 }); k.ellipsoid(0.1, 0.1, 0.1, { y: 9.45, seg: 8 }); // India's tricolour, hanging in light air
      // 6 by 9 ft, 2:3 as the flag code asks; G(u, v) is a point of the cloth, u from the hoist, v from the top
      const n = L ? 5 : 18, H = 1.83, fly = H * 1.5, G = (u, v) => [0.05 + fly * (0.79 * u + 0.03 * Math.sin(u * 9 + v)), 9.32 - H * v - fly * (0.42 * u + 0.16 * u * u), 0.15 * Math.sin(u * 7.2 + v * 1.3) * Math.min(1, u * 2.2)];
      ['#ee7a2a', '#f1efe8', '#1a7a3c'].forEach((c, j) => { k.mat('paint', c); for (let i = 0; i < n; i++) { const a = G(i / n, j / 3), b = G(i / n, (j + 1) / 3), d = G((i + 1) / n, (j + 1) / 3), e = G((i + 1) / n, j / 3); k.quad(b, d, e, a); k.quad(d, b, a, e); } });
      // the navy Ashoka wheel, 24 spokes, laid on both sides of the white band
      k.mat('paint', '#1d2f7d'); const R = H / 3 * 0.42, N = L ? 12 : 24, add = (p, q, s) => p.map((x, i) => x + q[i] * s);
      for (const s of [-1, 1]) { const P = (r, a) => { const u = 0.5 + Math.cos(a) * r / fly, v = 0.5 - Math.sin(a) * r / H, o = G(u, v), x = add(G(u + 0.01, v), o, -1), y = add(G(u, v - 0.01), o, -1), m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; return add(o, m, s * 0.02 / Math.hypot(...m)); }, q = (...c) => k.quad(...(s > 0 ? c : c.reverse()));
        for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2; q(P(R * 0.86, a), P(R, a), P(R, b), P(R * 0.86, b)); if (L) continue; q(P(R * 0.12, a - 0.1), P(R * 0.88, a - 0.028), P(R * 0.88, a + 0.028), P(R * 0.12, a + 0.1)); q(P(0, a), P(R * 0.17, a), P(R * 0.17, b), P(0, b)); } } }));
  }
}
