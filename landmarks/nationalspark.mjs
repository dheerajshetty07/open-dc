import { Kit } from '../src/kit/kit.mjs';
// Nationals Park (HOK Sport / Devrouax & Purnell, 2008). Local frame faces north: +x = west (left field), +z = north (centre field).
export const meta = { name: 'Nationals Park', lon: -77.00740, lat: 38.87300, front: 0, glow: 0.45, lod: [350, 1200], replaces: ['b2480'],
  clear: [[-108, -5], [-106, -40], [-82, -82], [-55, -100], [-28, -114], [10, -124], [55, -118], [89, -97], [107, -62], [121, -20], [121, 98], [96, 116], [-96, 116], [-108, 80]],
  info: 'Nationals Park, home of the Washington Nationals since 2008, with its field below street level and views north toward the Capitol.' };
const PRE = '#d9d2c2', CONC = '#b9b5ab', STEEL = '#dfe1de', NAVY = '#1f3566', RED = '#9d2430', GRASS = '#3f7a2e', GRASS2 = '#4c8a36', DIRT = '#a8603a';

// stations round the bowl: [inner x,z, outer x,z, upper-deck height scale]
const ST = [[-57, -23, -102, -20, 0.55], [-40, -36, -97, -52, 0.6], [-20, -47, -81, -79, 0.68], [-2, -56, -56, -97, 0.8], [15, -63, -29, -110, 0.95], [31, -65, 9, -121, 1], [41, -60, 53, -116, 1], [46, -49, 85, -97, 1], [49, -37, 104, -63, 1], [54, -10, 113, -24, 1], [55, 18, 114, 16, 1], [57, 40, 113, 52, 0.95], [53, 54, 100, 86, 0.8]];
const lerp = (a, b, t) => a + (b - a) * t;
const P = (i, t, y) => { const s = ST[i]; return [lerp(s[0], s[2], t), y, lerp(s[1], s[3], t)]; };
// quad that always faces the wanted direction
function face(k, a, b, c, d, want) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (Math.hypot(...n) < 1e-6) n = [w[1] * v[2] - w[2] * v[1], w[2] * v[0] - w[0] * v[2], w[0] * v[1] - w[1] * v[0]]; if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] >= 0) k.quad(a, b, c, d); else k.quad(d, c, b, a); }
const inward = i => { const s = ST[i], dx = s[0] - s[2], dz = s[1] - s[3], l = Math.hypot(dx, dz); return [dx / l, 0, dz / l]; };
const mixv = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// one raked seating deck between two stations: concrete steps with a band of seat backs on every row
function deck(k, i, j, a, b, rows, seat) {
  // a, b = [tAt_i, yAt_i, tAt_j, yAt_j] for front and back
  const n = k.lod ? (k.lod === 1 ? 4 : 1) : rows, w = mixv(inward(i), inward(j));
  const pt = (side, f, dy = 0) => side ? P(j, lerp(a[2], b[2], f), lerp(a[3], b[3], f) + dy) : P(i, lerp(a[0], b[0], f), lerp(a[1], b[1], f) + dy);
  for (let r = 0; r < n; r++) { const f0 = r / n, f1 = (r + 1) / n, rise0 = (b[1] - a[1]) / n, rise1 = (b[3] - a[3]) / n;
    if (k.lod === 2) { k.mat('paint', seat); face(k, pt(0, f0), pt(1, f0), pt(1, f1), pt(0, f1), [0, 1, 0]); continue; }
    const q0 = pt(0, f1), q1 = pt(1, f1); q0[1] = pt(0, f0)[1]; q1[1] = pt(1, f0)[1];
    k.mat('concrete', '#77767a'); face(k, pt(0, f0), pt(1, f0), q1, q0, [0, 1, 0]);
    k.mat('paint', seat); face(k, q0, q1, pt(1, f1), pt(0, f1), w);
    if (k.lod === 0) { const m0 = pt(0, f0 + 0.62 / n), m1 = pt(1, f0 + 0.62 / n); m0[1] = pt(0, f0)[1]; m1[1] = pt(1, f0)[1]; const h = Math.min(0.55, Math.max(0.3, (rise0 + rise1) / 2)); face(k, m0, m1, [m1[0], m1[1] + h, m1[2]], [m0[0], m0[1] + h, m0[2]], w); face(k, m0, m1, [m1[0], m1[1] + h, m1[2]], [m0[0], m0[1] + h, m0[2]], [-w[0], 0, -w[2]]); }
  }
  if (k.lod === 0) { k.mat('concrete', '#d3d0c8'); for (const f of [0.5]) { const s = []; for (const [t, dy] of [[0, 0.62], [1, 0.62]]) s.push(P(i, lerp(a[0], b[0], t), lerp(a[1], b[1], t) + dy), P(j, lerp(a[2], b[2], t), lerp(a[3], b[3], t) + dy)); const m = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)]; face(k, m(s[0], s[1], f - 0.035), m(s[0], s[1], f + 0.035), m(s[2], s[3], f + 0.035), m(s[2], s[3], f - 0.035), [0, 1, 0]); } }
}
// a flat or sloping band between stations from (t0,y0) to (t1,y1)
function band(k, i, j, t0, y0i, y0j, t1, y1i, y1j, want) { face(k, P(i, t0, y0i), P(j, t0, y0j), P(j, t1, y1j), P(i, t1, y1i), want); }

function bowl(k) {
  for (let i = 0; i < ST.length - 1; i++) {
    const j = i + 1, hi = ST[i][4], hj = ST[j][4], w = mixv(inward(i), inward(j)), out = [-w[0], 0, -w[2]];
    const top = h => 20 + 15.5 * h;
    // field wall and lower bowl
    k.mat('paint', NAVY); band(k, i, j, 0, -0.5, -0.5, 0, 1.3, 1.3, w);
    deck(k, i, j, [0, 1.3, 0, 1.3], [0.44, 10.2, 0.44, 10.2], 26, NAVY);
    // suite level: glass with precast slab edges
    k.mat('concrete', CONC); band(k, i, j, 0.44, 10.2, 10.2, 0.54, 10.2, 10.2, [0, 1, 0]);
    k.mat('glass', '#3a5566'); band(k, i, j, 0.54, 10.2, 10.2, 0.54, 13.4, 13.4, w);
    k.mat('precast', PRE); band(k, i, j, 0.46, 13.4, 13.4, 0.46, 14.3, 14.3, w); band(k, i, j, 0.46, 13.4, 13.4, 0.54, 13.4, 13.4, [0, -1, 0]); band(k, i, j, 0.46, 14.3, 14.3, 0.50, 14.3, 14.3, [0, 1, 0]);
    k.mat('paint', RED); band(k, i, j, 0.458, 13.6, 13.6, 0.458, 14.0, 14.0, w);
    // club deck
    deck(k, i, j, [0.50, 14.3, 0.50, 14.3], [0.62, 17.6, 0.62, 17.6], 8, i % 4 === 2 ? RED : NAVY);
    k.mat('glass', '#31495a'); band(k, i, j, 0.62, 17.6, 17.6, 0.62, 19.2, 19.2, w);
    // upper deck with its underside and fascia
    k.mat('precast', PRE); band(k, i, j, 0.55, 19.2, 19.2, 0.55, 20.5, 20.5, w); band(k, i, j, 0.55, 19.2, 19.2, 0.66, 19.2, 19.2, [0, -1, 0]);
    k.mat('paint', NAVY); band(k, i, j, 0.548, 19.5, 19.5, 0.548, 20.1, 20.1, w);
    deck(k, i, j, [0.55, 20.5, 0.55, 20.5], [0.90, top(hi), 0.90, top(hj)], 22, NAVY);
    k.mat('concrete', '#a5a299'); band(k, i, j, 0.66, 19.2, 19.2, 0.93, top(hi) - 1.6, top(hj) - 1.6, [out[0], -2, out[2]]);
    k.mat('concrete', CONC); band(k, i, j, 0.90, top(hi), top(hj), 0.95, top(hi), top(hj), [0, 1, 0]);
    k.mat('precast', PRE); band(k, i, j, 0.95, top(hi) - 1.8, top(hj) - 1.8, 0.95, top(hi) + 1.0, top(hj) + 1.0, out); band(k, i, j, 0.93, top(hi) - 1.6, top(hj) - 1.6, 0.95, top(hi) - 1.8, top(hj) - 1.8, [0, -1, 0]); band(k, i, j, 0.945, top(hi), top(hj), 0.945, top(hi) + 1.0, top(hj) + 1.0, w); band(k, i, j, 0.945, top(hi) + 1.0, top(hj) + 1.0, 0.95, top(hi) + 1.0, top(hj) + 1.0, [0, 1, 0]);
    k.mat('concrete', '#8c8a86'); band(k, i, j, 0.62, 19.15, 19.15, 1.0, 19.6, 19.6, [0, 1, 0]);
    // cantilevered sun canopy
    if (hi > 0.75 && hj > 0.75) { k.mat('paint', STEEL); band(k, i, j, 0.74, top(hi) + 4.3, top(hj) + 4.3, 1.0, top(hi) + 5.0, top(hj) + 5.0, [0, 1, 0]); band(k, i, j, 0.74, top(hi) + 3.9, top(hj) + 3.9, 1.0, top(hi) + 4.6, top(hj) + 4.6, [0, -1, 0]); band(k, i, j, 0.74, top(hi) + 3.9, top(hj) + 3.9, 0.74, top(hi) + 4.3, top(hj) + 4.3, w); band(k, i, j, 1.0, top(hi) + 4.6, top(hj) + 4.6, 1.0, top(hi) + 5.0, top(hj) + 5.0, out);
      if (k.lod < 2) { const a = P(i, 0.94, top(hi)), b = P(i, 0.94, top(hi) + 4.5), c = P(i, 0.76, top(hi) + 4.1); k.tube([a, b], 0.22, 6).tube([a, c], 0.14, 5); } }
    facade(k, i, j, top(hi), top(hj), out);
  }
  // closed ends of the bowl
  for (const [i, s] of [[0, 1], [ST.length - 1, -1]]) { const h = ST[i][4], top = 20 + 15.5 * h, o = ST[i === 0 ? 1 : i - 1], me = ST[i]; const want = [me[0] - o[0], 0, me[1] - o[1]];
    const prof = [[0, 1.3], [0.44, 10.2], [0.46, 14.3], [0.50, 14.3], [0.62, 17.6], [0.55, 20.5], [0.90, top], [0.95, top], [1.0, top - 8]];
    k.mat('precast', PRE); for (let q = 0; q < prof.length - 1; q++) face(k, P(i, prof[q][0], -1), P(i, prof[q + 1][0], -1), P(i, prof[q + 1][0], prof[q + 1][1]), P(i, prof[q][0], prof[q][1]), want);
    face(k, P(i, 0.95, -1), P(i, 1, -1), P(i, 1, 18), P(i, 0.95, top - 2), want); }
}

// street front of one bay: precast piers, glazed concourse, open steel frame and ramps above
function facade(k, i, j, topI, topJ, out) {
  const a = ST[i], b = ST[j], ax = a[2], az = a[3], bx = b[2], bz = b[3], len = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2;
  let nx = -(bz - az) / len, nz = (bx - ax) / len; if (nx * out[0] + nz * out[2] < 0) { nx = -nx; nz = -nz; }
  k.at(mx, 0, mz, Math.atan2(nx, nz), () => {
    const n = Math.max(2, Math.round(len / 7.5)), bw = len / n, ops = [];
    for (let q = 0; q < n; q++) { const x = -len / 2 + bw * (q + 0.5); ops.push({ x, y: 9.2, w: bw - 2.0, h: 4.6, frame: { mat: 'paint', tint: '#56606a', w: 0.14 }, mull: [4, 3], tint: '#2f4654' }, { x, y: 15.6, w: bw - 1.6, h: 3.6, frame: { mat: 'paint', tint: '#8c949a', w: 0.12 }, mull: [5, 2], tint: '#41606f' }); }
    if (i < 4) for (let q = 0; q < n; q++) ops.push({ x: -len / 2 + bw * (q + 0.5), y: 2.6, w: bw - 2.4, h: 4.4, reveal: 0.7, fill: 'dark', tint: '#1b2026' });
    if (k.lod === 2) { k.mat('precast', PRE); k.quad([-len / 2, -1, 0], [len / 2, -1, 0], [len / 2, 20, 0], [-len / 2, 20, 0]); k.mat('glass'); for (const y of [9.4, 15.6]) k.quad([-len / 2 + 1, y, 0.08], [len / 2 - 1, y, 0.08], [len / 2 - 1, y + 3.8, 0.08], [-len / 2 + 1, y + 3.8, 0.08]); return; }
    k.mat('precast', PRE).at(0, -1, 0, () => k.wall(len, 21, ops.map(o => ({ ...o, y: o.y + 1 }))));
    k.box(len + 0.3, 0.55, 0.8, 0, 14.4, 0.2, 'b'); k.box(len + 0.3, 0.6, 0.9, 0, 20.0, 0.2); k.mat('paint', '#3f4a54').box(len, 0.25, 0.3, 0, 8.6, 0.15);
    if (k.lod === 2) return;
    k.mat('precast', '#cbc3b1'); for (let q = 0; q <= n; q++) { const x = -len / 2 + bw * q; k.box(1.2, 21, 0.6, x, -1, 0.3, 'b'); }
    // exposed steel: columns, rails and braces up to the upper deck
    const t = Math.min(topI, topJ) - 2;
    k.mat('paint', STEEL); for (let q = 0; q <= n; q++) k.box(0.4, t - 20, 0.4, -len / 2 + bw * q, 20.3, -0.3);
    for (const y of [24.5, t]) if (y <= t + 0.1) k.box(len, 0.3, 0.35, 0, y, -0.3);
    k.mat('concrete', CONC).box(len, 0.35, 2.6, 0, 24.2, -1.7);
    if (k.lod === 0) { k.mat('paint', STEEL); for (let q = 0; q < n; q++) { const x = -len / 2 + bw * q; k.tube([[x, 20.6, -0.3], [x + bw, 24.4, -0.3]], 0.09, 5); } k.mat('iron').fence([[-len / 2, -0.6], [len / 2, -0.6]], { h: 0.01 }); k.mat('glass').box(len, 1.0, 0.05, 0, 24.55, -0.5); }
    if ((i + 1) % 3 === 0) { k.mat('cloth', RED).box(2.0, 6.5, 0.12, -len / 2 + bw, 8.6 + 5.4, 0.75); k.at(-len / 2 + bw, 17.4, 0.83, () => k.text('W', { size: 1.4, color: '#ffffff', weight: 800 })); }
  });
}

function lightTower(k, x, z, y0, y1) {
  k.mat('paint', STEEL); k.at(x, 0, z, Math.atan2(5 - x, -5 - z), () => { k.box(0.8, y1 - y0, 0.8, 0, y0, 0); k.box(11, 3.6, 0.4, 0, y1, 0.3); k.mat('emissive', '#f4f6ff').glow(1); if (k.lod < 2) for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) k.box(0.7, 0.75, 0.15, -4.7 + c * 1.04, y1 + 0.3 + r * 1.08, 0.55); else k.box(10, 3, 0.1, 0, y1 + 0.3, 0.55); k.glow(0); });
}

function field(k) {
  const WALL = [[-57, -23], [-40, -36], [-20, -47], [-2, -56], [15, -63], [31, -65], [41, -60], [46, -49], [49, -37], [54, -10], [55, 18], [57, 40], [53, 54], [37, 63], [0, 63], [-32, 61], [-45, 50], [-62, 17], [-64, 6]];
  k.mat('gravel', '#8f4c33').prism(WALL, -1, 0.18);
  const c = WALL.reduce((s, q) => [s[0] + q[0] / WALL.length, s[1] + q[1] / WALL.length], [0, 0]);
  const inner = WALL.map(q => { const dx = q[0] - c[0], dz = q[1] - c[1], l = Math.hypot(dx, dz); return [q[0] - dx / l * 4.2, q[1] - dz / l * 4.2]; });
  k.mat('grass', GRASS).prism(inner, 0, 0.3, { walls: false });
  // mowing stripes
  if (k.lod === 0) { k.mat('grass', GRASS2); for (let x = -48; x < 50; x += 9) { const zs = []; for (let e = 0; e < inner.length; e++) { const p = inner[e], q = inner[(e + 1) % inner.length]; const xm = x + 2.25; if ((p[0] - xm) * (q[0] - xm) < 0) zs.push(p[1] + (q[1] - p[1]) * (xm - p[0]) / (q[0] - p[0])); } if (zs.length >= 2) { const lo = Math.min(...zs) + 1.5, hi = Math.max(...zs) - 1.5; k.quad([x, 0.34, hi], [x + 4.5, 0.34, hi], [x + 4.5, 0.34, lo], [x, 0.34, lo]); } } }
  const H = [29, -53], dir = a => [Math.sin(a), Math.cos(a)], cf = Math.atan2(-9, 18), at = (a, r) => [H[0] + dir(a)[0] * r, H[1] + dir(a)[1] * r];
  // infield dirt, grass diamond, mound, bases and chalk
  const M = at(cf, 18.4); const arc = [at(cf - Math.PI / 4, -2), at(cf - Math.PI / 4, 27)]; for (let s = 0; s <= 20; s++) { const a = cf - 1.25 + 2.5 * s / 20; arc.push([M[0] + Math.sin(a) * 29, M[1] + Math.cos(a) * 29]); } arc.push(at(cf + Math.PI / 4, 27), at(cf + Math.PI / 4, -2));
  k.mat('gravel', DIRT).prism(arc, 0, 0.4, { walls: false });
  k.mat('grass', GRASS2).prism([at(cf, 4.5), at(cf - 0.68, 26), at(cf, 35.5), at(cf + 0.68, 26)], 0, 0.45, { walls: false });
  k.mat('gravel', DIRT); k.at(H[0], 0.46, H[1], () => k.lathe([[4.2, 0], [0, 0.03]], { seg: 24 })); k.at(M[0], 0.46, M[1], () => k.lathe([[2.8, 0], [1.0, 0.25], [0, 0.26]], { seg: 24 }));
  k.mat('paint', '#f2f1ea'); k.box(0.6, 0.06, 0.16, M[0], 0.72, M[1]);
  for (const [a, r] of [[cf - Math.PI / 4, 27.4], [cf, 38.8], [cf + Math.PI / 4, 27.4], [cf, 0]]) { const p = at(a, r); k.box(0.6, 0.14, 0.6, p[0], 0.4, p[1]); }
  for (const a of [cf - Math.PI / 4, cf + Math.PI / 4]) { const p = at(a, 52); k.at(p[0], 0, p[1], a, () => k.box(0.16, 0.03, 100, 0, 0.46, 0)); const e = at(a, a < cf ? 101 : 100); k.mat('paint', '#e8c52a').at(e[0], 0, e[1], () => { k.cylinder(0.16, 14, { seg: 8 }); }); k.mat('paint', '#f2f1ea'); }
  // outfield wall
  const OF = WALL.slice(11).concat([[-57, -23]]);
  for (let e = 0; e < OF.length - 1; e++) { const p = OF[e], q = OF[e + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), h = p[0] < -30 && q[0] < -30 ? 4.3 : 2.6; k.mat('paint', NAVY).at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), () => { k.box(l + 0.3, h, 0.7, 0, -0.5, 0); k.mat('paint', '#e6c233').box(l + 0.3, 0.18, 0.75, 0, h - 0.5, 0); }); }
  // dugouts
  for (const [x, z, a] of [[-4, -55.5, Math.atan2(9, 18)], [49.5, -24, -1.35]]) k.at(x, 0, z, a, () => { k.mat('paint', '#14161a').box(20, 1.3, 1.6, 0, -0.1, 0); k.mat('paint', RED).box(20.4, 0.3, 2.4, 0, 1.3, 0.2); });
}

// a free-standing bleacher bank: front line a-b, rising by 'rise' over 'depth' away from the field
function bleacher(k, a, b, depth, y0, rise, rows, seat) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; }
  k.at(mx, 0, mz, Math.atan2(nx, nz), () => { const n = k.lod ? (k.lod === 1 ? 4 : 1) : rows, d = depth / n, h = rise / n, w = len / 2;
    for (let r = 0; r < n; r++) { const z = r * d, y = y0 + r * h; k.mat('concrete', '#77767a'); k.quad([-w, y, z + d], [w, y, z + d], [w, y, z], [-w, y, z]); k.mat('paint', seat); k.quad([w, y, z + d], [-w, y, z + d], [-w, y + h, z + d], [w, y + h, z + d]); if (k.lod === 0) { const s = z + d * 0.6; k.quad([w, y, s], [-w, y, s], [-w, y + 0.5, s], [w, y + 0.5, s]); k.quad([-w, y, s], [w, y, s], [w, y + 0.5, s], [-w, y + 0.5, s]); } }
    k.mat('paint', NAVY).box(len, y0 + 1, 0.3, 0, -1, -0.15);
    k.mat('precast', PRE); k.quad([w, -1, depth], [-w, -1, depth], [-w, y0 + rise + 1.1, depth], [w, y0 + rise + 1.1, depth]); k.quad([-w, y0 + rise + 1.1, depth], [w, y0 + rise + 1.1, depth], [w, y0 + rise, depth - 0.01], [-w, y0 + rise, depth - 0.01]);
    for (const s of [1, -1]) { const p = [[s * w, -1, 0], [s * w, -1, depth], [s * w, y0 + rise + 1.1, depth], [s * w, y0 + 1, 0]]; if (s > 0) k.poly(p); else k.poly(p.slice().reverse()); }
    if (k.lod === 0) { k.mat('concrete', '#d6d3cb'); for (let q = -w + 8; q < w - 3; q += 9) for (let r = 0; r < n; r++) k.box(1.0, 0.08, d, q, y0 + r * h + 0.52, r * d + d / 2); } });
}

function block(k, x0, x1, z0, z1, y1, floors) {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  k.at(cx, 0, cz, () => k.sides(w, d, (i, l) => { const n = Math.max(1, Math.round(l / 5)), ops = []; if (k.lod === 2) { k.mat('precast', PRE); k.quad([-l / 2, -1, 0], [l / 2, -1, 0], [l / 2, y1, 0], [-l / 2, y1, 0]); k.mat('glass'); for (let f = 0; f < floors; f++) { const y = y1 - (floors - f) * 4; k.quad([-l / 2 + 1, y, 0.08], [l / 2 - 1, y, 0.08], [l / 2 - 1, y + 2.8, 0.08], [-l / 2 + 1, y + 2.8, 0.08]); } return; } for (let q = 0; q < n; q++) for (let f = 0; f < floors; f++) ops.push({ x: -l / 2 + l / n * (q + 0.5), y: y1 - 1 - (floors - f) * 4 + 1, w: l / n - 1.3, h: 2.8, frame: { mat: 'paint', tint: '#6b747c', w: 0.1 }, mull: [3, 1], tint: '#35505f' }); k.mat('precast', PRE).at(0, -1, 0, () => k.wall(l, y1 + 1, ops.map(o => ({ ...o, y: o.y + 1 })))); k.box(l + 0.2, 0.5, 0.5, 0, y1 - 0.5, 0.1); }));
  k.mat('roof', '#d5d4cf').prism(Kit.rect(w, d, cx, cz), y1 - 0.4, y1 - 0.1, { walls: false });
}

export function build(k) {
  field(k);
  bowl(k);
  // left field, centre-field red seats and the two-tier right-field stands
  bleacher(k, [53, 55], [37.5, 63.8], 27, 3, 9, 16, NAVY);
  bleacher(k, [37, 63.8], [9, 63.8], 24, 3.4, 7.5, 14, NAVY);
  bleacher(k, [6, 63.8], [-30, 62.5], 18, 3, 5.5, 12, RED);
  bleacher(k, [-45.8, 50.6], [-62.8, 17.5], 13, 4.8, 6, 9, NAVY);
  bleacher(k, [-57.4, 56.6], [-75.8, 20.8], 9, 12.5, 4.6, 6, NAVY);
  // batter's eye
  k.mat('hedge', '#1f3b24').box(13, 6.5, 1.2, -38, -0.5, 68);
  // the high-definition scoreboard above right field
  k.at(-72.5, 0, 48.5, Math.atan2(101.5, -52.5), () => {
    k.mat('paint', STEEL); for (const x of [-14, -5, 5, 14]) k.box(0.8, 20, 0.8, x, -1, -1.2);
    k.mat('paint', '#10151f').box(33, 15.5, 1.4, 0, 18, -0.6);
    k.mat('emissive', '#122a52').glow(0.6).box(31.4, 13.6, 0.1, 0, 19, 0.15); k.mat('emissive', '#8f1f2c').box(9.6, 8.6, 0.06, -10.4, 23.4, 0.22); k.glow(0);
    k.at(-10.4, 27.7, 0.3, () => k.text('W', { size: 5.4, color: '#ffffff', weight: 800, emissive: 0.9 }));
    if (k.lod < 2) { k.at(5.4, 30.4, 0.25, () => k.text('WASHINGTON NATIONALS', { size: 1.3, color: '#ffffff', font: 'Helvetica, Arial, sans-serif', weight: 800, emissive: 0.8 })); ['1  2  3  4  5  6  7  8  9    R  H  E', 'VISITORS   0  0  1  0  0  0  0  0  0    1  5  0', 'NATIONALS  2  0  0  1  0  3  0  0       6  9  0'].forEach((s, i) => k.at(5.4, 27.4 - i * 2.1, 0.25, () => k.text(s, { size: 0.9, color: i ? '#ffffff' : '#f2c94c', font: 'Helvetica, Arial, sans-serif', weight: 700, emissive: 0.8 }))); k.mat('emissive', '#c9a13a').glow(0.6).box(31.4, 1.5, 0.08, 0, 19.3, 0.22); k.glow(0); }
    k.mat('paint', STEEL); for (const y of [20, 26, 32]) k.box(32, 0.3, 0.3, 0, y, -1.45);
    k.mat('paint', RED).box(22, 3.6, 0.1, 0, 24.2, -1.65); k.at(0, 26, -1.72, () => { k.rotY(Math.PI); k.text('NATIONALS PARK', { size: 1.7, color: '#ffffff', weight: 800, emissive: 0.7 }); });
    k.mat('paint', RED).box(33.4, 1.6, 1.6, 0, 33.5, -0.6);
    k.at(0, 34.3, 0.25, () => k.text('NATIONALS PARK', { size: 1.0, color: '#ffffff', weight: 800, emissive: 0.7 }));
  });
  // right-field offices on South Capitol Street, left-field gallery and the north-west office wing
  block(k, -104.5, -94.6, -4, 80, 19.8, 3);
  block(k, 110.3, 120.4, 16, 92, 24, 3);
  block(k, 50, 108, 114.5, 129, 27, 5);
  // centre-field plaza, pavilions and the round drum
  k.mat('paver', '#b9ada0').prism([[-91, 112], [-91, 78], [-62, 66], [-44, 80], [-30, 82], [8, 82], [36, 90], [64, 92], [91, 80], [77, 104], [50, 104], [36, 112]], 7.6, 8.5);
  k.mat('precast', PRE); for (let x = -28; x <= 30; x += 6.4) k.box(0.9, 9, 0.9, x, -1, 83);
  block(k, -76, -46, 80, 92, 15, 1);
  block(k, 16, 38, 92, 104, 14, 1);
  k.at(-10.5, 0, 92, () => { k.mat('precast', PRE).cylinder(10.2, 19.6, { seg: 36 }); k.mat('paint', STEEL).at(0, 19.6, 0, () => k.lathe([[10.8, 0], [10.8, 0.7], [9, 0.9], [0, 1.5]], { seg: 36 })); if (k.lod < 2) { k.ring(20, 10.22, () => { k.mat('glass').box(2.1, 3.6, 0.1, 0, 14.2, 0); k.box(2.1, 3.2, 0.1, 0, 9.4, 0); }); k.ring(2, 10.35, () => { k.mat('paint', RED).box(6, 1.8, 0.15, 0, 17.8, 0); k.at(0, 18.7, 0.1, () => k.text('NATIONALS PARK', { size: 0.6, color: '#ffffff', weight: 800 })); }); } });
  // signs over the home-plate and centre-field gates
  for (const [i, j] of [[4, 5], [6, 7]]) { const a = ST[i], b = ST[j], mx = (a[2] + b[2]) / 2, mz = (a[3] + b[3]) / 2; let nx = -(b[3] - a[3]), nz = b[2] - a[2]; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; } k.at(mx, 0, mz, Math.atan2(nx, nz), () => { k.mat('paint', '#14264a').box(22, 2.6, 0.3, 0, 19.2 - 0.1, 0.85); k.at(0, 20.4, 1.03, () => k.text('NATIONALS PARK', { size: 1.5, color: '#ffffff', weight: 800, emissive: 0.6 })); k.light(0, 12, 6, { r: 18 }); }); }
  // light towers on the roof and behind the outfield
  for (const i of [2, 4, 6, 8, 10, 11]) { const h = ST[i][4], top = 20 + 15.5 * h, p = P(i, 0.96, 0); lightTower(k, p[0], p[2], top, top + 10); }
  lightTower(k, -84, 8, 10, 34);
  // cherry trees round the plaza and the west gate
  if (k.lod < 2) { const trees = []; for (let x = -84; x <= -54; x += 10) trees.push([x, 106, 8.5]); for (let x = 6; x <= 42; x += 9) trees.push([x, 108, 8.5]); for (let x = 46; x <= 72; x += 8.6) trees.push([x, 99, 8.5]); for (const [x, z, y] of trees) { k.mat('wood', '#4b362a').limb([x, y - 0.2, z], [x, y + 1.7, z], 0.22, 0.14, 6); if (k.lod === 0) for (const s of [-1, 1]) k.limb([x, y + 1.3, z], [x + s * 1.1, y + 2.7, z + s * 0.4], 0.1, 0.05, 5); k.mat('flowers', '#e8a9bd'); k.ellipsoid(2.0, 1.4, 2.0, { x, y: y + 3.2, z, seg: 10 }); k.ellipsoid(1.2, 0.9, 1.2, { x: x + 1.3, y: y + 2.8, z: z + 0.5, seg: 8 }); k.ellipsoid(1.1, 0.9, 1.1, { x: x - 1.2, y: y + 3.0, z: z - 0.6, seg: 8 }); } }
  k.light(0, 30, 0, { r: 70, color: '#eef2ff' });
}
