import { Kit } from '../src/kit/kit.mjs';

export const meta = {
  name: 'United States Botanic Garden', lon: -77.01300, lat: 38.88810, front: 0, replaces: ['b2025', 'b1887'], glow: 0.45, lod: [200, 700],
  clear: [[-55, -48], [40, -48], [40, 30], [-55, 30]],
  info: 'The 1933 Conservatory by Bennett, Parsons and Frost, a limestone orangery before an aluminium and glass palm house; Bartholdi’s 1876 Fountain of Light and Water stands across Independence Avenue.',
};

const STONE = '#d3c4a3', TRIM = '#ddd0b2', ALU = '#c3c9c8', GLASS = '#5d7a80', C = -7.1;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function build(k) {
  const L = k.lod;
  // glazed panel a-b (bottom) c-d (top), counter-clockwise from outside, with aluminium ribs and purlins
  const pane = (a, b, c, d, n = 8, rows = 2, rib = 0.055) => {
    k.mat('glass', GLASS); k.quad(a, b, c, d);
    if (L > 1) return;
    k.mat('paint', ALU); k.solid(false);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const l = Math.hypot(nx, ny, nz) || 1; nx *= 0.04 / l; ny *= 0.04 / l; nz *= 0.04 / l;
    const o = p => [p[0] + nx, p[1] + ny, p[2] + nz];
    const m = L ? Math.ceil(n / 3) : n;
    if (L) { const w = 0.07 / (Math.hypot(...u) || 1); for (let i = 0; i <= m; i++) { const t0 = Math.max(0, i / m - w), t1 = Math.min(1, i / m + w); k.quad(o(lerp(a, b, t0)), o(lerp(a, b, t1)), o(lerp(d, c, t1)), o(lerp(d, c, t0))); } k.solid(true); return; }
    for (let i = 0; i <= m; i++) k.limb(o(lerp(a, b, i / m)), o(lerp(d, c, i / m)), i === 0 || i === m ? rib * 2 : rib, i === 0 || i === m ? rib * 2 : rib, 4);
    for (let j = 0; j <= rows; j++) k.limb(o(lerp(a, d, j / rows)), o(lerp(b, c, j / rows)), rib * 1.4, rib * 1.4, 4);
    k.solid(true);
  };
  // glass box walls of a rectangle from y0 to y1
  const glassWalls = (x0, x1, z0, z1, y0, y1, rows = 2, bay = 1.3) => {
    const P = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / bay)); pane([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], n, rows); }
  };
  // hipped glass roof between an eave rectangle and a smaller top rectangle
  const hipRoof = (e, y0, t, y1, rows = 2, bay = 1.2) => {
    const R = ([x0, x1, z0, z1], y) => [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
    const A = R(e, y0), B = R(t, y1);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; pane(A[i], A[j], B[j], B[i], Math.max(1, Math.round(Math.hypot(A[j][0] - A[i][0], A[j][2] - A[i][2]) / bay)), rows); }
    if (t[1] - t[0] > 0.3 && t[3] - t[2] > 0.3) { k.mat('paint', ALU); k.quad(B[0], B[1], B[2], B[3]); }
  };
  const base = (x0, x1, z0, z1, h = 0.9) => { k.mat('limestone', '#bfb299'); k.box(x1 - x0 + 0.24, h + 1.5, z1 - z0 + 0.24, (x0 + x1) / 2, -1.5, (z0 + z1) / 2); };

  // ---------- the palm house, stepped hips up to the lantern
  base(-16.3, 2.1, -26, 1.9);
  glassWalls(-16.3, 2.1, -26, 1.9, 0.9, 16.8, 5);
  hipRoof([-16.7, 2.5, -26.4, 2.3], 16.8, [-11.4, -2.8, -21.7, -4.3], 20.8, 3);
  glassWalls(-11.4, -2.8, -21.7, -4.3, 20.8, 21.4, 1, 0.9);
  hipRoof([-11.6, -2.6, -21.9, -4.1], 21.4, [C - 0.2, C + 0.2, -17.4, -8.9], 24.4, 2, 1.0);
  k.mat('paint', ALU); k.box(0.5, 0.35, 9, C, 24.3, -13.1);
  if (L < 2) for (let z = -17; z <= -9; z += 1.6) { k.limb([C, 24.6, z], [C, 25.2, z], 0.07, 0.02, 5); }
  // lean-to aisles either side
  for (const s of [1, -1]) {
    const x0 = s < 0 ? -21.6 : 7.3, x1 = s < 0 ? -16.3 : 2.1, z0 = -24, z1 = 1.9;
    base(Math.min(x0, x1), Math.max(x0, x1) - 0.01, z0 + 0.02, z1 - 0.02);
    const out = (a, b) => s < 0 ? [a, b] : [b, a];
    const [za, zb] = out(z0, z1);
    pane([x0, 0.9, za], [x0, 0.9, zb], [x0, 8.2, zb], [x0, 8.2, za], 20, 3);
    pane([x0, 8.2, za], [x0, 8.2, zb], [x1, 11.8, zb], [x1, 11.8, za], 22, 2);
    const e = x0 < x1 ? [x0, x1] : [x1, x0], yl = x => x === x0 ? 8.2 : 11.8;
    for (const [z, f] of [[z1, 1], [z0, -1]]) { const a = f > 0 ? e[0] : e[1], b = f > 0 ? e[1] : e[0]; pane([a, 0.9, z], [b, 0.9, z], [b, yl(b), z], [a, yl(a), z], 4, 3); }
  }

  // ---------- low glasshouses around the two garden courts
  const house = (x0, x1, z0, z1, eave, ridge, alongX) => {
    base(x0, x1, z0, z1, 0.8); glassWalls(x0, x1, z0, z1, 0.8, eave, 1);
    const w = (alongX ? z1 - z0 : x1 - x0) / 2;
    hipRoof([x0 - 0.15, x1 + 0.15, z0 - 0.15, z1 + 0.15], eave, alongX ? [x0 + w, x1 - w, (z0 + z1) / 2 - 0.06, (z0 + z1) / 2 + 0.06] : [(x0 + x1) / 2 - 0.06, (x0 + x1) / 2 + 0.06, z0 + w, z1 - w], ridge, 1);
  };
  house(-47.4, -38.3, -33, -1.7, 2.6, 5.5, false);
  house(23.5, 32.5, -33, -1.7, 2.6, 5.5, false);
  house(-38.2, -21.7, -33, -24.5, 2.8, 6.2, true);
  house(7.4, 23.4, -33, -24.5, 2.8, 6.2, true);
  house(-21.6, 7.3, -33, -26.1, 3.0, 5.6, true);
  // service range along Independence Avenue
  k.mat('limestone', STONE);
  k.prism([[-35.4, -33.1], [20.6, -33.1], [20.6, -44.5], [-35.4, -44.5]], -1.5, 2.6, { top: false });
  k.sweep([[0, 2.4], [0.3, 2.55], [0.3, 2.9], [0, 2.95]], Kit.rect(56, 11.4, -7.4, -38.8));
  k.mat('roof', '#dedcd6'); k.box(55.6, 0.2, 11, -7.4, 2.55, -38.8);
  if (L < 2) for (let x = -32; x <= 18; x += 4.55) k.at(x, 0, -44.52, Math.PI, () => { k.mat('glass', '#2b3a40'); k.box(1.7, 1.5, 0.06, 0, 0.5, 0, 'b'); k.mat('limestone', TRIM); k.box(2.1, 0.2, 0.16, 0, 2.0, 0.04); });
  // courtyard planting
  if (L === 0) for (let i = 0; i < 44; i++) { const west = i % 2, x = (west ? -36 : 9) + ((i * 7.31) % 1) * 13 + (i % 3), z = -22 + ((i * 0.618034) % 1) * 20; k.mat('hedge', ['#3f5e2e', '#55742f', '#2f4d2a'][i % 3]); k.ellipsoid(0.9 + (i % 4) * 0.25, 0.8 + (i % 5) * 0.4, 0.9 + (i % 3) * 0.3, { x, y: 0.5, z, seg: 7 }); }

  // ---------- the stone orangery
  const archWindow = (kk, o) => { // glazing in the opening's frame (origin at sill centre)
    const r = o.w / 2, ys = o.h - r;
    kk.mat('glass', '#31464c'); const n = L ? 8 : 16;
    kk.quad([-r, 0, 0], [r, 0, 0], [r, ys, 0], [-r, ys, 0]);
    for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n; kk.tri([0, ys, 0], [r * Math.cos(a), ys + r * Math.sin(a), 0], [r * Math.cos(b), ys + r * Math.sin(b), 0]); }
    if (L > 1) return;
    kk.mat('paint', '#e9e7df'); kk.solid(false);
    for (const x of [-r + 0.06, 0, r - 0.06]) kk.box(x ? 0.12 : 0.18, ys, 0.12, x, 0, 0.05, 'b');
    for (const y of [0.04, ys - 1.0, ys - 0.14]) kk.box(o.w, y > ys - 0.5 ? 0.34 : 0.12, 0.14, 0, y, 0.06, 'b');
    if (L === 0) { for (const x of [-0.667 * r, -0.333 * r, 0.333 * r, 0.667 * r]) kk.box(0.05, ys - 0.1, 0.07, x, 0, 0.03, 'b'); for (let y = 0.6; y < ys - 0.3; y += 0.62) kk.box(o.w, 0.05, 0.07, 0, y, 0.035, 'b'); }
    if (L) return;
    const arc = (R, t) => { for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n; kk.limb([R * Math.cos(a), ys + 0.2 + R * Math.sin(a) * (R > r * 0.8 ? (r - 0.2) / R : 1), 0.06], [R * Math.cos(b), ys + 0.2 + R * Math.sin(b) * (R > r * 0.8 ? (r - 0.2) / R : 1), 0.06], t, t, 4); } };
    arc(r - 0.08, 0.07); arc(r * 0.42, 0.045);
    for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; kk.limb([r * 0.42 * Math.cos(a), ys + 0.2 + r * 0.42 * Math.sin(a), 0.06], [(r - 0.15) * Math.cos(a), ys + 0.2 + (r - 0.25) * Math.sin(a), 0.06], 0.028, 0.028, 4); }
  };
  // one facade run: width w, arched bays at xs
  const facade = (w, xs, { ww = 3.2, wh = 7.4, door = [] } = {}) => {
    const open = xs.map((x, i) => ({ x, y: door.includes(i) ? 0.55 : 1.0, w: ww, h: door.includes(i) ? wh + 0.45 : wh, arch: true, reveal: 0.6, fill: archWindow }));
    k.mat('limestone', STONE); k.wall(w, 9.9, open, { t: 0.8, top: false });
    for (const o of open) {
      const r = o.w / 2, ys = o.y + o.h - r, n = 11;
      // moulded architrave and a ring of long and short voussoirs
      k.mat('limestone', TRIM); k.solid(false);
      for (let i = 0; i < (L ? 0 : n); i++) {
        const a = Math.PI * i / n, b = Math.PI * (i + 1) / n - 0.012, R0 = r + 0.02, R1 = r + (i % 2 ? 0.72 : 0.98) + (i === 5 ? 0.25 : 0), d = i % 2 ? 0.12 : 0.17;
        const p = (q, R) => [o.x + R * Math.cos(q), ys + R * Math.sin(q), d];
        k.quad(p(a, R0), p(a, R1), p(b, R1), p(b, R0));
        for (const [s, t] of [[p(a, R1), p(b, R1)]]) k.quad([s[0], s[1], 0], [t[0], t[1], 0], t, s);
        k.quad([p(a, R0)[0], p(a, R0)[1], 0], [p(a, R1)[0], p(a, R1)[1], 0], p(a, R1), p(a, R0));
        k.quad(p(b, R0), p(b, R1), [p(b, R1)[0], p(b, R1)[1], 0], [p(b, R0)[0], p(b, R0)[1], 0]);
      }
      for (const s of [-1, 1]) { k.box(0.3, ys - o.y, 0.14, o.x + s * (r + 0.16), o.y, 0.07, 'b'); k.box(0.55, 0.32, 0.24, o.x + s * (r + 0.28), ys - 0.32, 0.1, 'b'); }
      k.box(o.w + 0.9, 0.22, 0.34, o.x, o.y - 0.22, 0.13, 'b');
      // carved mask keystone
      if (L === 0) { const y = ys + r + 0.62; k.box(0.62, 0.9, 0.22, o.x, y - 0.42, 0.11, 'b'); k.ellipsoid(0.26, 0.34, 0.2, { x: o.x, y: y, z: 0.26, seg: 10 }); k.ellipsoid(0.07, 0.11, 0.08, { x: o.x, y: y - 0.05, z: 0.46, seg: 6 }); for (const s of [-1, 1]) k.ellipsoid(0.13, 0.2, 0.1, { x: o.x + s * 0.27, y: y + 0.1, z: 0.22, seg: 6 }); k.ellipsoid(0.3, 0.14, 0.14, { x: o.x, y: y + 0.32, z: 0.22, seg: 8 }); }
      k.solid(true);
    }
    // water table, cornice and balustraded parapet
    k.mat('limestone', TRIM);
    k.sweep([[0.16, -1.5], [0.16, 0.5], [0.04, 0.55]], [[-w / 2, 0], [w / 2, 0]].reverse(), { closed: false });
    k.box(w, 0.35, 0.95, 0, 9.55, -0.33); k.box(w + 0.2, 0.22, 1.4, 0, 9.9, -0.12); k.box(w + 0.3, 0.3, 1.6, 0, 10.12, -0.05); k.box(w, 0.4, 0.8, 0, 10.42, -0.4);
    if (L < 2) for (let x = -w / 2 + 0.3; x < w / 2 - 0.2; x += 0.75) k.box(0.2, 0.2, 0.4, x, 9.72, 0.22);
    if (L === 1) k.box(w - 0.5, 1.05, 0.2, 0, 10.82, -0.25); else if (L === 0) k.at(0, 10.82, -0.25, () => k.balustrade([[-w / 2 + 0.25, 0], [w / 2 - 0.25, 0]], { h: 1.05, pier: w / Math.max(1, xs.length), gap: 0.36, t: 0.32 }));
  };

  const x0 = -36.7, x1 = 22.6, W = x1 - x0, xs9 = Array.from({ length: 9 }, (_, i) => (i - 4) * 6.45);
  k.at(C, 0, 21.6, () => facade(W, xs9, { door: [3, 4, 5] }));
  for (const s of [-1, 1]) {
    const a = s < 0 ? -51.4 : 22.6, b = s < 0 ? -36.7 : 36.6, cx = (a + b) / 2;
    k.at(cx, 0, 22.4, () => facade(b - a, [0], { ww: 4.4, wh: 8.2 }));
    k.at(s < 0 ? a : b, 0, 10.4, s * Math.PI / 2, () => facade(24, [-7, 0, 7]));
    k.at(cx, 0, -1.6, Math.PI, () => facade(b - a, [-3.5, 3.5], { ww: 2.8, wh: 6.6 }));
    // inner return of the projecting pavilion
    k.mat('limestone', STONE); k.at(s < 0 ? b : a, 0, 0, () => { k.box(0.6, 12.4, 23.9, s * 0.31, -1.5, 10.4); });
    k.mat('roof', '#8d7663'); k.box(b - a - 1, 0.25, 23, cx, 9.9, 10.4);
    hipRoof([cx - 1.1, cx + 1.1, 4.5, 15.5], 10.15, [cx - 0.05, cx + 0.05, 5.6, 14.4], 11.3, 1);
  }
  // loggia roof in front of the great glasshouse
  k.mat('roof', '#8f8a80'); k.box(W, 0.3, 5.4, C, 9.9, 18.9);
  k.mat('paint', '#e8e6e0'); for (const x of [-22, 0, 13]) k.box(7, 1.0, 2.4, C + x * 0.9, 10.2, 19);

  // ---------- the long gabled glasshouse behind the orangery
  glassWalls(x0, x1, 1.9, 16.6, 10.0, 12, 1, 1.5);
  k.mat('limestone', STONE); k.box(W, 1.6, 0.3, C, -1.5, 1.95);
  pane([x1, 0.1, 1.85], [x0, 0.1, 1.85], [x0, 10, 1.85], [x1, 10, 1.85], 40, 3);
  hipRoof([x0 - 0.2, x1 + 0.2, 1.7, 16.8], 12, [x0 + 5.4, x1 - 5.6, 9.3, 9.5], 16, 2, 1.5);
  k.mat('paint', ALU); k.box(W - 11, 0.3, 0.45, C - 0.1, 15.9, 9.4);

  // ---------- terrace, steps, urns and lamps on the Maryland Avenue front
  k.mat('granite', '#b7ae9f');
  k.at(C, -0.6, 22.4, () => k.steps(36, 4, 0.15, 0.36));
  for (const s of [-1, 1]) for (const dx of [6.45 * 1.5, 6.45 * 3.5]) {
    k.at(C + s * dx, 0, 23.1, () => {
      k.mat('limestone', TRIM); k.box(0.9, 1.4, 0.9, 0, -0.6, 0); k.lathe([[0.2, 0.8], [0.3, 0.95], [0.55, 1.35], [0.62, 1.45], [0, 1.45]], { seg: 14 });
      k.mat('hedge', '#2f4d33'); k.lathe([[0.55, 1.45], [0.45, 2.3], [0.2, 3.4], [0, 3.9]], { seg: 9 });
    });
  }
  for (const x of [-40, -23, -7, 9, 26]) k.light(x, 0.6, 27, { r: 15, s: 0.9 });
  for (const s of [-1, 1]) k.at(C + s * 3.22, 0, 21.72, () => { k.mat('iron'); k.box(0.3, 0.55, 0.3, 0, 3.2, 0); k.mat('emissive'); k.box(0.2, 0.35, 0.2, 0, 3.3, 0.08); });

  // ---------- Bartholdi Fountain
  k.at(-28.7, -0.3, -107.4, () => {
    const R = 14.6, IRON = '#4b4a38';
    k.mat('granite', '#b9b0a0');
    k.lathe([[R + 0.55, -1.2], [R + 0.55, 0.5], [R + 0.35, 0.68], [R - 0.25, 0.68], [R - 0.35, 0.5], [R - 0.35, 0.1]], { seg: 56 });
    k.mat('water', '#426a70'); k.lathe([[R - 0.35, 0.42], [0, 0.42]], { seg: 56 });
    // the ring of urns on the rim
    if (L < 2) k.ring(12, R + 0.1, () => { k.mat('bronze', IRON); k.lathe([[0.3, 0.66], [0.16, 0.9], [0.42, 1.3], [0.46, 1.42], [0, 1.46]], { seg: 9 }); k.mat('emissive'); k.ellipsoid(0.16, 0.2, 0.16, { y: 1.66, seg: 7 }); });
    // pedestal with its turtles and shells
    k.mat('granite', '#a8a092'); k.lathe([[2.7, 0], [2.7, 0.8], [2.3, 0.95], [0, 0.95]], { seg: 6 });
    k.mat('bronze', IRON);
    k.lathe([[1.9, 0.95], [1.5, 1.3], [1.15, 2.0], [1.35, 2.25], [1.35, 2.4], [0, 2.4]], { seg: 18 });
    k.ring(3, 1.9, () => { k.ellipsoid(0.55, 0.28, 0.65, { y: 1.15, z: 0.1, seg: 10 }); k.ellipsoid(0.16, 0.14, 0.24, { y: 1.2, z: 0.82, seg: 6 }); });
    if (L > 1) { k.cylinder(0.6, 6, { seg: 8, y: 2.4 }); k.lathe([[0.5, 5.7], [3.05, 6.6], [0, 6.5]], { seg: 16 }); k.cylinder(0.3, 2.8, { seg: 6, y: 6.5 }); return; }
    // three caryatid sea nymphs round the stem
    k.cylinder(0.42, 3.6, { seg: 14, y: 2.4 });
    k.ring(3, 0.82, () => { k.at(0, 2.4, 0, () => { k.figure(3.3, 'robe'); k.limb([0.3, 2.65, 0], [0.42, 3.35, -0.1], 0.1, 0.07, 7); k.limb([-0.3, 2.65, 0], [-0.42, 3.35, -0.1], 0.1, 0.07, 7); }); }, { start: 0.5 });
    // great basin with twelve lamps
    k.lathe([[0.5, 5.7], [1.0, 6.0], [2.5, 6.35], [3.05, 6.6], [3.05, 6.75], [2.85, 6.75], [2.6, 6.55], [0, 6.45]], { seg: 32 });
    k.ring(12, 2.9, () => { k.mat('bronze', IRON); k.cylinder(0.05, 0.35, { seg: 6, y: 6.72 }); k.mat('emissive'); k.ellipsoid(0.14, 0.18, 0.14, { y: 7.22, seg: 8 }); });
    k.mat('bronze', IRON);
    k.lathe([[0.45, 6.5], [0.3, 7.2], [0.42, 7.8], [0.25, 7.9]], { seg: 14 });
    k.ring(3, 0.42, () => k.at(0, 6.55, 0, () => k.figure(1.45, 'raise')));
    k.lathe([[0.25, 7.9], [1.25, 8.25], [1.5, 8.5], [1.4, 8.55], [0, 8.35]], { seg: 24 });
    k.lathe([[0.22, 8.4], [0.3, 8.75], [0.55, 9.2], [0.46, 9.2], [0.2, 9.0], [0, 9.0]], { seg: 16 });
    k.ring(8, 0.52, () => k.cylinder(0.07, 0.28, { seg: 5, r2: 0.01, y: 9.15 }));
    // falling water
    if (L < 2) {
      k.solid(false); k.mat('water', '#cfe2e6');
      const jet = (n, r0, y0, r1, y1, lift, t) => k.ring(n, 0, () => { let p = [0, y0, r0]; for (let i = 1; i <= 6; i++) { const u = i / 6, q = [0, y0 + (y1 - y0) * u + lift * 4 * u * (1 - u), r0 + (r1 - r0) * u]; k.limb(p, q, t, t, 4); p = q; } });
      jet(18, 3.02, 6.68, 3.7, 0.45, 0.25, 0.022); jet(10, 1.45, 8.5, 2.5, 6.6, 0.3, 0.025); jet(12, 12.6, 0.45, 7.5, 0.45, 1.5, 0.028);
      k.solid(true);
    }
    for (const [x, z] of [[0, 8], [7, -4], [-7, -4]]) k.light(x, 0.8, z, { r: 12, s: 1.1, color: '#ffe0b0' });
    k.light(0, 7, 0, { r: 20, s: 1 });
  });
}
