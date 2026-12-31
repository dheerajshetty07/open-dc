import { Kit } from '../src/kit/kit.mjs';
// Nationals Park (HOK Sport / Devrouax & Purnell, 2008).
// Local frame = the map's axes: +x east, +z south, y = height above sea level, origin at a point in short centre field.
// Plan and heights are read off the city's 2025 aerial (8 to 25 cm) and its 2024 height survey (0.5 m), looks from dated photographs (see the pull request).
// Fronts for which no open photograph was found (1st Street, South Capitol Street, the north side) are kept plain.
export const meta = { name: 'Nationals Park', x: 2410, z: 1840, y: 0, front: 180, glow: 0.45, lod: [380, 1300], replaces: ['b2480'],
  clear: [[-114, -104], [-104, -104], [-68, -78], [-30, -99], [-6, -99], [4, -112], [26, -112], [34, -106], [54, -104], [96, -90], [109, -88], [110, 10], [106, 40], [88, 74], [64, 98], [62, 116], [16, 124], [-10, 133], [-55, 131], [-64, 112], [-90, 124], [-104, 152], [-115, 152], [-115, 70], [-104, 70], [-114, 0]],
  info: 'Nationals Park, home of the Washington Nationals since 2008, with its field below street level and views north toward the Capitol.' };

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const PANEL = '#b4b1ab', DARK = '#8b8a88', CONC = '#bdb8ac', FASCIA = '#dcd9d1', STEEL = '#e3e0d6', SEAT = '#2b3a5c', STEP = '#8f8e8c', AISLE = '#c9c5ba', NAVY = '#1b2a4d', RED = '#b5242f', GREEN = '#1f5a45', GLASS = '#33505a', TRACK = '#6b4437', DIRT = '#b68c67', GRASS = '#3f7a34', GRASS2 = '#4a883c';

// distances from the origin at each compass bearing: f field wall, r rim of the lower bowl, a and b canopy front and back, o outer wall (metres)
const T = {
  f: [[92, 73.5], [97, 73.8], [101, 72], [105, 67.5], [110, 61], [115, 57.5], [120, 55], [125, 53], [130, 51.5], [140, 50], [155, 49.5], [170, 50], [180, 51], [190, 53.5], [200, 57], [205, 58.5], [210, 59.5], [215, 60], [220, 59], [225, 57], [230, 55], [235, 53.5], [240, 52], [250, 51.5], [260, 52.8], [270, 53.5], [280, 54.3], [285, 55.5], [290, 58], [295, 60.5], [303, 62.5], [308, 66]],
  r: [[92, 75.5], [100, 76], [105, 76.8], [120, 77.8], [135, 78.6], [150, 78.6], [160, 79.6], [170, 81], [180, 83.2], [190, 88], [200, 91], [210, 92.6], [215, 92.6], [220, 91.8], [225, 90.2], [230, 88], [235, 86], [240, 84], [250, 82.4], [260, 81.6], [275, 82], [285, 83], [295, 85], [303, 87.4], [308, 89.5]],
  a: [[92, 87.2], [105, 87.8], [120, 87.6], [135, 88.2], [143, 88.2], [152, 88], [160, 88.8], [170, 90.6], [180, 92.6], [190, 97], [200, 101], [210, 103], [215, 103], [220, 102], [230, 98], [240, 94], [250, 91.8], [260, 90.6], [275, 91.4], [285, 92.6], [295, 94.6], [303, 97]],
  b: [[92, 101.8], [105, 103.6], [120, 105], [135, 106], [143, 106], [152, 104.6], [160, 106.2], [170, 108.4], [180, 110.8], [190, 115], [200, 118.2], [210, 119.6], [215, 119.2], [220, 118.4], [230, 115.4], [240, 111.6], [250, 109.2], [260, 108], [275, 108.2], [285, 110], [295, 112.6], [303, 115]],
  o: [[92, 109.8], [105, 111.6], [120, 113.1], [135, 113.8], [143, 113.8], [152, 114], [160, 115.4], [170, 116.6], [180, 118.8], [190, 123], [200, 126], [210, 127.2], [215, 127.2], [220, 126.6], [230, 124], [240, 119.8], [250, 117.2], [260, 116], [275, 115.6], [285, 119]] };
const R = (k, b) => { const t = T[k]; if (b <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (b <= t[i][0]) { const [p, u] = t[i - 1], [q, v] = t[i], s = (b - p) / (q - p); return u + (v - u) * s; } return t[t.length - 1][1]; };
const P = (b, r, y) => [Math.sin(b * RAD) * r, y, -Math.cos(b * RAD) * r];
const W = (x, z) => [x - 2410, z - 1840]; // world to local
const lerp = (a, b, t) => a + (b - a) * t;

// quad whose front looks towards 'want'
function face(k, a, b, c, d, want) {
  const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] >= 0) k.quad(a, b, c, d); else k.quad(d, c, b, a);
}
const UP = [0, 1, 0], DOWN = [0, -1, 0], out = b => [Math.sin(b * RAD), 0, -Math.cos(b * RAD)], inn = b => out(b).map(v => -v);
/** stations between two bearings, closer together when near */
const steps = (k, b0, b1, d = 3) => { const n = Math.max(1, Math.round((b1 - b0) / (d * [1, 2, 4][k.lod]))); return Array.from({ length: n + 1 }, (_, i) => lerp(b0, b1, i / n)); };
/** ring surface between bearings; p and q give [distance, height] of its two edges, want = 'in' | 'out' | direction */
function strip(k, b0, b1, p, q, want, d) {
  const B = steps(k, b0, b1, d); for (let i = 0; i < B.length - 1; i++) { const [a, b] = [B[i], B[i + 1]], m = (a + b) / 2; face(k, P(a, ...p(a)), P(b, ...p(b)), P(b, ...q(b)), P(a, ...q(a)), want === 'in' ? inn(m) : want === 'out' ? out(m) : want); }
}
/** rows of seats on concrete steps; lo and hi give [distance, height] at a bearing. Every row has a tread and a band of seat backs. */
function seats(k, b0, b1, lo, hi, rows, { aisle = 9, tint = SEAT } = {}) {
  const n = [rows, 5, 1][k.lod], B = steps(k, b0, b1);
  for (let i = 0; i < B.length - 1; i++) { const a = B[i], b = B[i + 1], w = inn((a + b) / 2), la = lo(a), ha = hi(a), lb = lo(b), hb = hi(b);
    if (k.lod === 2) { k.mat('paint', '#4a5267'); face(k, P(a, ...la), P(b, ...lb), P(b, ...hb), P(a, ...ha), UP); continue; }
    for (let r = 0; r < n; r++) { const f = r / n, g = (r + 1) / n, e = r / Math.max(1, n - 1), da = lerp(la[0], ha[0], f), Da = lerp(la[0], ha[0], g), db = lerp(lb[0], hb[0], f), Db = lerp(lb[0], hb[0], g), ya = lerp(la[1], ha[1], e), yb = lerp(lb[1], hb[1], e), rise = (ha[1] - la[1]) / Math.max(1, n - 1), rb = (hb[1] - lb[1]) / Math.max(1, n - 1);
      k.mat('concrete', STEP); face(k, P(a, da, ya), P(b, db, yb), P(b, Db, yb), P(a, Da, ya), UP); face(k, P(a, da, ya - rise), P(b, db, yb - rb), P(b, db, yb), P(a, da, ya), w);
      k.mat('paint', tint); if (k.lod === 0) { const sa = lerp(da, Da, .55), sb = lerp(db, Db, .55), ta = lerp(da, Da, .78), tb = lerp(db, Db, .78); face(k, P(a, sa, ya + .42), P(b, sb, yb + .42), P(b, tb, yb + .42), P(a, ta, ya + .42), UP); face(k, P(a, sa, ya + .1), P(b, sb, yb + .1), P(b, sb, yb + .42), P(a, sa, ya + .42), w); face(k, P(a, ta, ya + .4), P(b, tb, yb + .4), P(b, tb + .06, yb + .85), P(a, ta + .06, ya + .85), w); face(k, P(a, ta + .07, ya), P(b, tb + .07, yb), P(b, tb + .07, yb + .85), P(a, ta + .07, ya + .85), [-w[0], 0, -w[2]]); }
      else face(k, P(a, lerp(da, Da, .3), ya + .4), P(b, lerp(db, Db, .3), yb + .4), P(b, Db, yb + .5), P(a, Da, ya + .5), UP); } }
  if (k.lod === 0) { k.mat('concrete', AISLE); for (let q = b0 + aisle / 2; q < b1; q += aisle) { const l = lo(q), h = hi(q), u = out(q), ry = Math.atan2(u[0], u[2]); for (let r = 0; r < n; r++) { const d0 = lerp(l[0], h[0], r / n), d1 = lerp(l[0], h[0], (r + 1) / n), y = lerp(l[1], h[1], r / Math.max(1, n - 1)), p = P(q, (d0 + d1) / 2, 0); k.at(p[0], 0, p[2], ry, () => { k.box(1.15, .9, d1 - d0, 0, y + .02, 0, 'dlr'); k.box(1.15, .02, .5, 0, y + .9, 0); }); } } }
}
/** glass guard rail along a ring */
function guard(k, b0, b1, p, h = .95) { if (k.lod === 2) return; const B = steps(k, b0, b1); for (let i = 0; i < B.length - 1; i++) { const a = p(B[i]), b = p(B[i + 1]); k.mat('paint', '#c9cdd0'); if (k.lod === 0) k.tube([P(B[i], a[0], a[1] + h), P(B[i + 1], b[0], b[1] + h)], .035, 5); const q = [P(B[i], a[0], a[1]), P(B[i + 1], b[0], b[1]), P(B[i + 1], b[0], b[1] + h - .04), P(B[i], a[0], a[1] + h - .04)]; k.mat('glass', '#7f9aa3'); if (k.lod === 0) k.pane(...q); } }

// ---- field
const HOME = W(2386, 1879.5), C = Math.atan2(51, -91), at = (a, r) => [HOME[0] + Math.sin(a) * r, HOME[1] + Math.cos(a) * r];
const lim = b => { const p = P(b, R('f', b), 0); return [p[0], p[2]]; };
const BOWL = Array.from({ length: 73 }, (_, i) => lim(92 + i * 3)); // from the right-field corner round home plate to the left-field corner
const FENCE = [W(2356, 1786), W(2357.5, 1781), W(2366, 1774.5), W(2374, 1770), W(2382, 1766.8), W(2411, 1766.8), W(2419, 1768.2), W(2446, 1769), W(2455, 1780), W(2475, 1812), W(2481, 1821), W(2483.5, 1828), W(2483.5, 1842)];
function field(k) {
  const ring = [...BOWL, ...FENCE], c = [5, 5], inset = m => ring.map(q => { const dx = q[0] - c[0], dz = q[1] - c[1], l = Math.hypot(dx, dz); return [q[0] - dx / l * m, q[1] - dz / l * m]; }), inner = inset(4.6), Y = 1.98;
  k.mat('gravel', TRACK).prism(ring, .6, Y, { walls: false }); k.mat('grass', GRASS).prism(inner, 0, Y + .06, { walls: false });
  // mown squares, along and across the line from home plate to centre field, as in the aerial
  if (k.lod === 0) { const u = [Math.sin(C), Math.cos(C)], v = [-u[1], u[0]], S = 6.2, hit = (x, z) => { let s = false; for (let i = 0, j = inner.length - 1; i < inner.length; j = i++) { const [ax, az] = inner[i], [bx, bz] = inner[j]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) s = !s; } return s; }; k.mat('grass', GRASS2);
    for (let i = -1; i < 22; i++) for (let j = -14; j < 14; j++) if ((i + j) & 1) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [HOME[0] + (u[0] * a + v[0] * b) * S, HOME[1] + (u[1] * a + v[1] * b) * S]); if (q.every(p => hit(...p))) k.prism(q, 0, Y + .075, { walls: false }); } }
  const M = at(C, 18.4), arc = [at(C - Math.PI / 4, 2), at(C - Math.PI / 4, 29.5)], y = Y + .1; for (let s = 0; s <= 24; s++) { const a = C - 1.2 + 2.4 * s / 24, p = [M[0] + Math.sin(a) * 29, M[1] + Math.cos(a) * 29], d = Math.atan2(p[0] - HOME[0], p[1] - HOME[1]) - C; if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < Math.PI / 4 + .06) arc.push(p); } arc.push(at(C + Math.PI / 4, 29.5), at(C + Math.PI / 4, 2));
  k.mat('gravel', DIRT).prism(arc, 0, y, { walls: false }); k.mat('grass', GRASS2).prism([at(C, 4.6), at(C - .69, 24.6), at(C - .5, 27), at(C, 35.4), at(C + .5, 27), at(C + .69, 24.6)], 0, y + .03, { walls: false });
  k.mat('gravel', DIRT).at(HOME[0], y + .03, HOME[1], () => k.lathe([[4, 0], [0, .03]], { seg: 24 })); k.at(M[0], y + .03, M[1], () => k.lathe([[2.75, 0], [.9, .25], [0, .26]], { seg: 24 }));
  k.mat('paint', '#f2f1ea').at(M[0], y + .28, M[1], C, () => k.box(.6, .05, .15)); for (const [a, r] of [[C - Math.PI / 4, 27.4], [C, 38.8], [C + Math.PI / 4, 27.4]]) { const p = at(a, r); k.at(p[0], y, p[1], a, () => k.box(.4, .12, .4)); }
  k.at(HOME[0], y + .06, HOME[1], C, () => k.box(.43, .03, .43));
  for (const [a, L] of [[C - Math.PI / 4, 100.5], [C + Math.PI / 4, 100.5]]) { const p = at(a, L / 2 + 1); k.mat('paint', '#f2f1ea').at(p[0], y, p[1], a, () => k.box(.12, .07, L - 2, 0, 0, 0, 'd')); const e = at(a, L); k.mat('paint', '#e8c52a').at(e[0], 1.9, e[1], () => k.cylinder(.15, 15, { seg: 8 })); }
  // padded walls: dark blue round the bowl, green in the outfield
  k.mat('paint', NAVY); strip(k, 92, 308, b => [R('f', b), 1.9], b => [R('f', b), 3.0], 'in'); strip(k, 92, 308, b => [R('f', b), 3.0], b => [R('f', b) + .5, 3.0], UP);
  for (let i = 0; i < FENCE.length - 1; i++) { const p = FENCE[i], q = FENCE[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), rf = i >= 7, h = rf ? 4.1 : 2.9; k.mat('paint', GREEN).at((p[0] + q[0]) / 2, 1.8, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), () => { k.box(l + .3, h, .45); if (k.lod < 2) k.mat('paint', '#e6c233').box(l + .3, .14, .5, 0, h); }); }
  // dugouts under the front rows on both base lines
  if (k.lod < 2) for (const b of [128, 128 + 9, 262, 271]) { const p = P(b, R('f', b) + .2, 0), i = inn(b); k.at(p[0], 0, p[2], Math.atan2(i[0], i[2]), () => { k.mat('paint', '#15181d').box(8.4, 1.15, .3, 0, 1.75, .1); k.mat('paint', NAVY).box(8.6, .2, 2.4, 0, 3.0, -.6); }); }
}

// ---- seating bowl
const LOW = [b => [R('f', b) + .6, 2.9], b => [R('r', b) - 1.4, b > 303 ? 8.2 : 8.4]];
function main(k) { // home plate and third base: three tiers, bearings 152 to 303
  const r = b => R('r', b), press = b => b > 192 && b < 233, A = 152, B = 303;
  k.mat('concrete', '#6f6d69'); strip(k, A, B, b => [r(b) - 1.4, 8.4], b => [r(b) + 8, 8.6], UP); k.mat('paint', '#3a3f45'); strip(k, A, B, b => [r(b) + 8, 8.6], b => [r(b) + 8, 13.2], 'in');
  k.mat('concrete', FASCIA); strip(k, A, B, b => [r(b), 12.8], b => [r(b), 14.0], 'in'); strip(k, A, B, b => [r(b), 12.8], b => [r(b) + 8, 12.8], DOWN);
  seats(k, A, B, b => [r(b) + .3, 14.0], b => [r(b) + 7, 17.4], 8); guard(k, A, B, b => [r(b) + .05, 14.0], .8);
  k.mat('glass', GLASS); strip(k, A, B, b => [r(b) + 7, 17.4], b => [r(b) + 7, 22.4], 'in'); k.mat('concrete', FASCIA); strip(k, A, B, b => [r(b) + 6.6, 19.7], b => [r(b) + 6.6, 20.2], 'in');
  strip(k, A, B, b => [r(b) + 1.6, 22.4], b => [r(b) + 1.6, 24.3], 'in'); strip(k, A, B, b => [r(b) + 1.6, 22.4], b => [r(b) + 7, 22.4], DOWN); guard(k, A, B, b => [r(b) + 1.65, 24.3], .8);
  // upper deck, and the stepped glass press levels that take its place behind home plate
  const up = b => [r(b) + 2, 24.3], bk = b => [R('b', b) - 6, 24.3 + .62 * (R('b', b) - 8 - r(b))];
  seats(k, A, 192, up, bk, 20); seats(k, 233, B, up, bk, 20); seats(k, 192, 233, up, b => [r(b) + 9.4, 28.2], 9);
  k.mat('paint', DARK); for (const [p, q] of [[A, 192], [233, B]]) { strip(k, p, q, bk, b => [bk(b)[0], R('b', b) ? 39.6 : 0], 'in'); strip(k, p, q, b => [bk(b)[0] + .3, 30], b => [bk(b)[0] + .3, 39.6], 'out'); }
  for (let f = 0; f < 3; f++) { const y = 28.2 + f * 3.9, s = b => r(b) + 9.4 + f * .9; k.mat('glass', '#26343c'); strip(k, 192, 233, b => [s(b), y], b => [s(b), y + 3.3], 'in'); k.mat('concrete', FASCIA); strip(k, 192, 233, b => [s(b) - .4, y + 3.2], b => [s(b) - .4, y + 3.9], 'in'); strip(k, 192, 233, b => [s(b) - .4, y + 3.9], b => [s(b) + 1, y + 3.9], UP); strip(k, 192, 233, b => [s(b) - .4, y + 3.2], b => [s(b) + .1, y + 3.2], DOWN);
    if (k.lod === 0) { k.mat('paint', '#5b666c'); for (let q = 193.5; q < 233; q += 1.5) { const p = P(q, s(q) - .04, 0), i = inn(q); k.at(p[0], y, p[2], Math.atan2(i[0], i[2]), () => k.box(.08, 3.2, .08)); } } }
  k.mat('paint', DARK); strip(k, 192, 233, b => [R('b', b) - 3, 32], b => [R('b', b) - 3, 40.4], 'out'); for (const [q, w] of [[192, -1], [233, 1]]) { const u = P(q, r(q) + 9.4, 28.2), v = P(q, R('b', q) - 3, 28.2), n = out(q + 90 * w); face(k, u, v, [v[0], 40.4, v[2]], [u[0], 40.4, u[2]], n); }
  canopy(k, A, B, b => R('a', b), b => R('b', b), 44.0, 41.1); canopyPosts(k, A, B, 32.2, 40.4); racks(k, [156.5, 165.4, 173.7, 182.5, 238, 246, 254, 262, 270, 278, 286, 294], 44.2);
  // ends of the tiers
  for (const [q, w] of [[A, -1], [B, 1]]) { const n = out(q + 90 * w), pr = [[r(q), 12.8], [r(q), 14], [r(q) + 7, 17.4], [r(q) + 1.6, 22.4], [r(q) + 1.6, 24.3], bk(q)], o = R('b', q); k.mat('concrete', CONC); for (const [i, j] of [[1, 2], [4, 5]]) face(k, P(q, pr[i][0], pr[i][1] - 1.6), P(q, pr[j][0], pr[j][1] - 1.6), P(q, ...pr[j]), P(q, ...pr[i]), n); k.mat('paint', PANEL); face(k, P(q, r(q) + 7, 4), P(q, o, 4), P(q, o, 24), P(q, r(q) + 7, 24), n); face(k, P(q, r(q) + 9, 24), P(q, o, 24), P(q, o, 33), P(q, bk(q)[0], 36), n); }
}
function first(k) { // first base and right field: two tiers under a lower canopy, bearings 92 to 143
  const r = b => R('r', b), A = 92, B = 143;
  k.mat('concrete', '#6f6d69'); strip(k, A, B, b => [r(b) - 1.4, 7.9], b => [r(b) + 8, 8.1], UP); k.mat('paint', '#3a3f45'); strip(k, A, B, b => [r(b) + 8, 8.1], b => [r(b) + 8, 12.6], 'in');
  k.mat('concrete', FASCIA); strip(k, A, B, b => [r(b) + .9, 12.2], b => [r(b) + .9, 13.4], 'in'); strip(k, A, B, b => [r(b) + .9, 12.2], b => [r(b) + 8, 12.2], DOWN);
  seats(k, A, B, b => [r(b) + 1.2, 13.4], b => [r(b) + 7, 16.4], 7); guard(k, A, B, b => [r(b) + .95, 13.4], .8); k.mat('glass', GLASS); strip(k, A, B, b => [r(b) + 7, 16.4], b => [r(b) + 7, 19.4], 'in');
  k.mat('concrete', FASCIA); strip(k, A, B, b => [r(b) + 4.2, 19.2], b => [r(b) + 4.2, 20.9], 'in'); strip(k, A, B, b => [r(b) + 4.2, 19.2], b => [r(b) + 7, 19.2], DOWN); guard(k, A, B, b => [r(b) + 4.25, 20.9], .8);
  const bk = b => [R('b', b) - 5, 20.9 + .62 * (R('b', b) - 9.6 - r(b))]; seats(k, A, B, b => [r(b) + 4.6, 20.9], bk, 18);
  k.mat('paint', DARK); strip(k, A, B, bk, b => [bk(b)[0], 33.2], 'in'); strip(k, A, B, b => [bk(b)[0] + .3, 21], b => [bk(b)[0] + .3, 33.2], 'out');
  canopy(k, A, B, b => R('a', b), b => R('b', b), 35.7, 33.9); canopyPosts(k, A, B, 21.7, 33.2); racks(k, [110, 121, 131, 139], 35.9);
  for (const [q, w] of [[A, -1], [B, 1]]) { const n = out(q + 90 * w), o = R('b', q); k.mat('paint', PANEL); face(k, P(q, r(q) + 7, 3), P(q, o, 3), P(q, o, 21), P(q, r(q) + 7, 21), n); face(k, P(q, r(q) + 4.6, 19.6), P(q, bk(q)[0], 21), P(q, ...bk(q)), P(q, r(q) + 4.6, 20.9), n); }
}
function canopy(k, A, B, a, b, y0, y1) { // folded metal roof, high towards the field
  k.mat('seam', '#c9c5ba'); strip(k, A, B, q => [a(q), y0], q => [b(q), y1], UP); k.mat('paint', '#d6d2c7'); strip(k, A, B, q => [a(q), y0 - .5], q => [b(q), y1 - .7], DOWN); strip(k, A, B, q => [a(q), y0 - .5], q => [a(q), y0], 'in'); strip(k, A, B, q => [b(q), y1 - .7], q => [b(q), y1], 'out');
  for (const [q, w] of [[A, -1], [B, 1]]) face(k, P(q, a(q), y0 - .5), P(q, b(q), y1 - .7), P(q, b(q), y1), P(q, a(q), y0), out(q + 90 * w));
}
function canopyPosts(k, A, B, y0, y1) { // pairs of white columns with one raking strut, seen from outside above the ring roof
  if (k.lod === 2) return; const st = 4.6; for (let q = A + 1.5; q < B; q += st) for (const e of [-.55, .55]) { const b = q + e, o = R('b', b) - 1.2; k.mat('paint', STEEL).tube([P(b, o, y0), P(b, o, y1 + .2)], .27, 6); if (e < 0 || k.lod === 0) k.tube([P(b, o - .2, y0 + 1.2), P(b, o - 4.6, y1 - 3)], .16, 5); if (e < 0) k.tube([P(b + 1.1, o, y0 + .6), P(b + st - 1.1, o, y0 + 2.4)], .13, 5); }
}
function racks(k, list, y) { // light racks standing on the front edge of the canopy
  for (const b of list) { const p = P(b, R('a', b) + .8, 0), i = inn(b); k.at(p[0], y, p[2], Math.atan2(i[0], i[2]), () => { k.mat('paint', STEEL); if (k.lod < 2) for (const x of [-4.8, -1.6, 1.6, 4.8]) k.box(.14, 2.6, .14, x, 0, -.15); for (const h of [.4, 1.35, 2.3]) k.box(10, .12, .12, 0, h, -.05); k.mat('emissive', '#f2f4ff').glow(.9); if (k.lod === 0) for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) k.box(.6, .55, .3, -4.4 + c * 1.1, .12 + r * .95, .2); else k.box(9.6, 2.4, .1, 0, .2, .2); k.glow(.45); }); }
}

// ---- stands beyond the outfield wall
function bank(k, st, y0, y1, rows, tint = SEAT, gap = 8) { // st: [front, back] pairs; yN may be a function of the station
  const n = [rows, 4, 1][k.lod], pt = (s, f, y) => [lerp(s[0][0], s[1][0], f), y, lerp(s[0][1], s[1][1], f)];
  for (let i = 0; i < st.length - 1; i++) { const a = st[i], b = st[i + 1], w = [a[0][0] - a[1][0] + b[0][0] - b[1][0], 0, a[0][1] - a[1][1] + b[0][1] - b[1][1]], L = Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]);
    for (let r = 0; r < n; r++) { const f = r / n, g = (r + 1) / n, y = lerp(y0, y1, n > 1 ? r / (n - 1) : 1), h = (y1 - y0) / Math.max(1, n - 1); k.mat('concrete', STEP); face(k, pt(a, f, y), pt(b, f, y), pt(b, g, y), pt(a, g, y), UP); face(k, pt(a, f, y - h), pt(b, f, y - h), pt(b, f, y), pt(a, f, y), w); k.mat('paint', tint); const s = lerp(f, g, .55), t = lerp(f, g, .8);
      if (k.lod === 0) { face(k, pt(a, s, y + .42), pt(b, s, y + .42), pt(b, t, y + .42), pt(a, t, y + .42), UP); face(k, pt(a, t, y + .1), pt(b, t, y + .1), pt(b, t, y + .85), pt(a, t, y + .85), w); face(k, pt(a, t + .004, y), pt(b, t + .004, y), pt(b, t + .004, y + .85), pt(a, t + .004, y + .85), w.map(v => -v)); } else face(k, pt(a, s, y + .45), pt(b, s, y + .45), pt(b, g, y + .5), pt(a, g, y + .5), UP); }
    if (k.lod === 0) { const m = Math.max(1, Math.round(L / gap)); k.mat('concrete', AISLE); for (let q = 0; q < m; q++) { const t = (q + (i ? .5 : 0)) / m, c = [[lerp(a[0][0], b[0][0], t), lerp(a[0][1], b[0][1], t)], [lerp(a[1][0], b[1][0], t), lerp(a[1][1], b[1][1], t)]], d = Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) / n; for (let r = 0; r < n; r++) { const p = pt(c, (r + .5) / n, 0); k.at(p[0], lerp(y0, y1, r / (n - 1)), p[2], Math.atan2(c[1][0] - c[0][0], c[1][1] - c[0][1]), () => k.box(1.1, .9, d, 0, .02, 0, 'dlr')); } } } }
  k.mat('concrete', CONC); for (const [e, o] of [[st[0], st[1]], [st[st.length - 1], st[st.length - 2]]]) { const w = [e[0][0] - o[0][0], 0, e[0][1] - o[0][1]]; face(k, pt(e, 0, 1.6), pt(e, 1, 1.6), pt(e, 1, y1), pt(e, 0, y0), w); }
  for (let i = 0; i < st.length - 1; i++) { const a = st[i], b = st[i + 1]; face(k, pt(a, 1, 1.6), pt(b, 1, 1.6), pt(b, 1, y1), pt(a, 1, y1), [a[1][0] - a[0][0], 0, a[1][1] - a[0][1]]); }
}
const RF = [[[2455, 1780], [2460.8, 1776.4], [2469.6, 1770.8]], [[2475, 1812], [2480.8, 1808.4], [2489.4, 1802.9]], [[2481, 1821], [2484.6, 1819.2], [2496, 1813.5]], [[2483.7, 1828], [2485, 1828], [2499, 1827.5]], [[2483.7, 1843], [2485, 1843], [2499, 1843]]].map(s => s.map(q => W(...q)));
function outfield(k) {
  const e8 = P(308, R('f', 308) + .6, 0), r8 = P(308, R('r', 308) - 1.4, 0);
  bank(k, [[[e8[0], e8[2]], [r8[0], r8[2]]], [W(2356, 1786), W(2338.5, 1777)], [W(2358, 1781), W(2341.5, 1768)], [W(2366, 1775), W(2348.5, 1760.5)], [W(2374, 1770.4), W(2360, 1751)], [W(2382, 1767.2), W(2376, 1744)], [W(2386, 1767), W(2383.5, 1742.6)]], 4.3, 10, 22);
  // bullpen cut into the left-field stand
  const B0 = W(2386.4, 1766.6), B1 = W(2411, 1759.6), bx = (B0[0] + B1[0]) / 2, bz = (B0[1] + B1[1]) / 2, bw = B1[0] - B0[0], bd = B0[1] - B1[1]; k.mat('grass', GRASS).at(bx, 0, bz, () => { k.box(bw, .3, bd, 0, 1.75, 0, 'd'); k.mat('paint', GREEN).box(bw, 3, .3, 0, 1.9, -bd / 2 - .1); });
  bank(k, [[W(2386, 1759.4), W(2383.5, 1742.6)], [W(2410.8, 1759.4), W(2403, 1742)]], 5.2, 10, 15);
  bank(k, [[W(2419, 1768), W(2411.2, 1750.4)], [W(2433.6, 1768), W(2440, 1750.4)]], 4.6, 8.6, 14, '#9c2f33', 6);
  // the batter's eye: a green slope rising to the plaza
  const e = [[2434, 1768, 4.6], [2446.5, 1768.6, 7], [2458.5, 1768.4, 10.6], [2456, 1761, 11.2], [2441, 1744.6, 10.6]].map(([x, z, y]) => [x - 2410, y, z - 1840]); k.mat('paint', GREEN).poly(e); for (let i = 0; i < 2; i++) face(k, [e[i][0], 1.8, e[i][2]], [e[i + 1][0], 1.8, e[i + 1][2]], e[i + 1], e[i], [0, 0, 1]); face(k, [e[2][0], 1.8, e[2][2]], [e[3][0], 1.8, e[3][2]], e[3], e[2], [1, 0, 0]); face(k, [e[3][0], 1.8, e[3][2]], [e[4][0], 1.8, e[4][2]], e[4], e[3], [1, 0, -1]); face(k, [e[4][0], 1.8, e[4][2]], [e[0][0], 1.8, e[0][2]], e[0], e[4], [-1, 0, 0]);
  // right field: a few rows at the wall, then the terrace in front of the scoreboard
  bank(k, RF.slice(0, 4).map(s => [s[0], s[1]]), 5.9, 7.2, 5); bank(k, RF.map(s => [[lerp(s[1][0], s[2][0], .06), lerp(s[1][1], s[2][1], .06)], s[2]]), 13.6, 17.4, 9);
  k.mat('paint', NAVY); for (let i = 0; i < RF.length - 1; i++) face(k, [RF[i][1][0], 6, RF[i][1][1]], [RF[i + 1][1][0], 6, RF[i + 1][1][1]], [RF[i + 1][1][0], 13.7, RF[i + 1][1][1]], [RF[i][1][0], 13.7, RF[i][1][1]], [-1, 0, .4]);
  // concourse roof behind it and the long building on 1st Street
  k.mat('concrete', '#c6c2b8').prism([W(2469.6, 1770.8), W(2489.4, 1802.9), W(2496, 1813.5), W(2499, 1827.5), W(2499, 1846), W(2507.2, 1846), W(2507.2, 1752.5), W(2482, 1761.5)], 4, 17.7);
  k.mat('paint', PANEL).prism([W(2507, 1846), W(2519, 1846), W(2518, 1840), W(2518, 1752), W(2507, 1752)], 3.4, 21.4); k.mat('roof', '#dddbd4').prism([W(2507, 1846), W(2519, 1846), W(2518, 1840), W(2518, 1752), W(2507, 1752)], 21.4, 21.7);
}
function scoreboard(k) { // photograph: 2021 panorama. Dark screen, side panels, the name above it; positions from the survey (57 m long, tops at 43 to 49.5 m)
  const A = W(2463.6, 1765), B = W(2496.2, 1813.6), L = Math.hypot(B[0] - A[0], B[1] - A[1]); k.at((A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2, Math.atan2(-(B[1] - A[1]), B[0] - A[0]), () => {
    // +x is the right-hand end seen from the field, -z is behind
    k.at(0, 0, 0, 0, () => { k.mat('paint', '#cfd2d2'); for (let x = -27; x <= 27; x += 9) { k.box(.7, 26, .7, x, 17, -2.2); if (k.lod < 2) k.tube([[x, 17.6, -5], [x, 40, -2.4]], .2, 5); }
      if (k.lod < 2) for (const y of [24, 31, 38]) k.box(L - 2, .3, .3, 0, y, -2.2);
      const o = -8; k.mat('paint', '#14181e').box(27, 15.4, 1.6, o, 25, -.9); k.mat('emissive', '#131c2c').glow(.35).box(25.6, 13.8, .1, o, 25.8, -.02); k.glow(.45);
      k.mat('paint', RED).box(27, 2.7, 1.2, o, 40.8, -.7); k.at(o, 42.15, -.05, () => k.text('NATIONALS PARK', { size: 1.7, color: '#ffffff', font: 'Helvetica, Arial, sans-serif', weight: 800, emissive: .7 }));
      k.mat('paint', '#e2e0da'); for (const x of [-2, 4, 10, 16]) k.box(.2, 7, .2, x, 41, -.9); for (const y of [44.2, 47.4]) k.box(20, .16, .16, 7, y, -.9);
      k.at(7, 45.8, -.6, () => k.text('NATIONALS', { size: 2.7, color: '#d02a38', font: 'Georgia, serif', weight: 800, emissive: .6 }));
      // plain panels either side where the photograph shows advertising
      for (const [x, w, y, h, c] of [[-25, 6.6, 26, 7, '#8a2a30'], [-25, 6.6, 33.5, 6.5, '#27406b'], [11.6, 11.4, 25.4, 7.4, '#8a2a30'], [11.6, 11.4, 33.4, 7, '#27406b']]) k.mat('paint', c).box(w, h, .8, x, y, -.6);
      k.mat('paint', STEEL).box(19, 5.8, .3, -15.5, 43.6, -.8); k.mat('emissive', '#f2f4ff').glow(.9); if (k.lod === 0) for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) k.box(.9, .8, .2, -24.2 + c * 1.33, 44 + r * 1.35, -.55); else k.box(18, 5, .1, -15.5, 44, -.6); k.glow(.45);
      if (k.lod < 2) k.at(23.4, 43.6, -.5, () => k.text('W', { size: 5, color: '#d02a38', font: 'Georgia, serif', weight: 800, emissive: .6 })); k.mat('paint', '#e2e0da'); for (const x of [21, 26]) k.box(.2, 22, .2, x, 24, -.9); }); });
}

// ---- buildings round the bowl
function box(k, p, y0, y1, tint = PANEL, roof = '#dddbd4') { k.mat('paint', tint).prism(p, y0, y1, { top: false }); k.mat('roof', roof).prism(p, y0, y1 - .35, { walls: false }); if (k.lod < 2) { k.mat('paint', tint).sweep([[0, y1], [-.35, y1], [-.35, y1 - .36]], p); } }
/** level joints on a panel wall between two points */
function joints(k, p, q, y0, y1, d = 2.4, tint = '#97948e', t = .05) { if (k.lod) return; const L = Math.hypot(q[0] - p[0], q[1] - p[1]); k.mat('paint', tint).at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), () => { for (let y = y0 + d; y < y1 - .5; y += d) k.box(L, .06, t, 0, y, .02, t > .05 ? 'd' : 'b'); }); }
function ring(k) {
  const o = b => R('o', b), at0 = b => P(b, o(b), 0);
  // roof of the ring, between the canopy and the street front
  k.mat('roof', '#d8d5cc'); strip(k, 152, 285, b => [R('b', b) - 7, 32.2], b => [o(b) - .3, 32.2], UP); strip(k, 92, 143, b => [R('b', b) - 6, 21.6], b => [o(b) - .3, 21.6], UP);
  // parapets
  k.mat('paint', PANEL); strip(k, 152, 285, b => [o(b), 27.4], b => [o(b), 32.5], 'out'); strip(k, 152, 285, b => [o(b) - .35, 32.2], b => [o(b) - .35, 32.5], 'in'); strip(k, 152, 285, b => [o(b), 32.5], b => [o(b) - .35, 32.5], UP);
  strip(k, 230, 285, b => [o(b), 8], b => [o(b), 27.4], 'out'); strip(k, 92, 143, b => [o(b), 2.5], b => [o(b), 22], 'out'); strip(k, 92, 143, b => [o(b), 22], b => [o(b) - .35, 22], UP); strip(k, 92, 143, b => [o(b) - .35, 21.6], b => [o(b) - .35, 22], 'in');
  if (k.lod === 0) { k.mat('paint', '#97948e'); for (const y of [28.6, 29.8, 31]) strip(k, 152, 285, b => [o(b) + .03, y], b => [o(b) + .03, y + .07], 'out'); for (let y = 10.5; y < 27; y += 2.4) strip(k, 230, 285, b => [o(b) + .03, y], b => [o(b) + .03, y + .07], 'out'); for (let y = 6; y < 21; y += 2.6) strip(k, 92, 143, b => [o(b) + .03, y], b => [o(b) + .03, y + .07], 'out'); }
  // south front (photographs, June 2024): stone-coloured base, curved glass wall in level bands, grey panels at its right end with three pale stripes
  const g0 = 179.5, g1 = 214.5; k.mat('precast', '#cdb99c'); strip(k, 152, 230, b => [o(b) + .25, 4], b => [o(b) + .25, 14.6], 'out'); strip(k, 152, 230, b => [o(b) + .25, 14.6], b => [o(b) - .1, 14.6], UP);
  k.mat('paint', '#a19f9d'); strip(k, 152, g0, b => [o(b), 14.6], b => [o(b), 27.4], 'out'); strip(k, g1, 230, b => [o(b), 14.6], b => [o(b), 27.4], 'out');
  k.mat('paint', '#d9d7d1'); if (k.lod < 2) for (const y of [17.2, 20.2, 23.2]) strip(k, 172, g0 - .6, b => [o(b) + .06, y], b => [o(b) + .06, y + .8], 'out');
  k.mat('glass', '#2f5358'); strip(k, g0, g1, b => [o(b) - .1, 14.6], b => [o(b) - .1, 27.4], 'out'); if (k.lod < 2) { k.mat('paint', '#b9c0bf'); for (const y of [14.6, 17.1, 19.7, 20.6, 23.4, 26.0, 27.2]) { strip(k, g0, g1, b => [o(b) + .02, y], b => [o(b) + .02, y + .16], 'out'); strip(k, g0, g1, b => [o(b) + .02, y + .16], b => [o(b) - .1, y + .16], UP); } }
  if (k.lod === 0) { k.mat('paint', '#7f8d8d'); for (let b = g0; b <= g1; b += .68) { const p = P(b, o(b) - .04, 0), u = out(b); k.at(p[0], 14.6, p[2], Math.atan2(u[0], u[2]), () => k.box(.07, 12.7, .1)); } }
  // red letters and the two diamonds on the panel band
  [...'NATIONALS'].forEach((c, i) => { const b = lerp(205.4, 191.9, i / 8), p = P(b, o(b) + .3, 30), u = out(b); k.at(p[0], p[1], p[2], Math.atan2(u[0], u[2]), () => k.text(c, { size: 2.1, color: '#c4252f', font: 'Georgia, serif', weight: 800, emissive: .5 })); });
  if (k.lod < 2) for (const b of [209, 189]) { const p = P(b, o(b) + .1, 28.7), u = out(b); k.at(p[0], p[1], p[2], Math.atan2(u[0], u[2]), () => { k.rotZ(Math.PI / 4); k.mat('paint', RED).box(1.7, 1.7, .16, .85, .3); k.mat('paint', '#f0ece2').box(1.3, 1.3, .2, .85, .5); k.mat('paint', RED).box(1.1, 1.1, .24, .85, .6); }); }
  // flags on the canopy
  if (k.lod < 2) for (let b = 156; b < 236; b += 9.5) { const p = P(b, R('b', b) - .6, 41); k.at(p[0], p[1], p[2], () => { if (Math.round(b * 2) % 3) { k.mat('paint', '#e4e4e0').cylinder(.05, 5, { seg: 6 }); k.mat('cloth', RED).box(1.1, .7, .03, .58, 4.2, 0); } else k.flag(5, { w: 1.2 }); }); }
  // low annexes and tents at the foot of the south front
  box(k, [W(2360, 1959.5), W(2383, 1964), W(2382, 1973), W(2359, 1969)], 6, 13.2, '#e9e7e1', '#f1efea'); box(k, [W(2384.5, 1961), W(2418, 1957.5), W(2419, 1966), W(2385, 1967.5)], 6, 14.3, '#d8d4ca'); box(k, [W(2384.5, 1968), W(2406, 1967.5), W(2406, 1973.5), W(2384.5, 1973.5)], 6, 12, '#e9e7e1', '#f1efea'); box(k, [W(2413, 1973), W(2424, 1966.5), W(2432, 1962), W(2437, 1974), W(2420, 1983)], 4.5, 12.4, '#e9e7e1', '#f1efea');
  // open ramps east of the ring, with a concrete stair tower at the end
  const q = [W(2425, 1955), W(2458.5, 1943.6), W(2469, 1945), W(2469, 1951), W(2426, 1961)]; k.mat('concrete', CONC); for (const y of [9.6, 13.6, 17.6, 21.6, 25.9]) k.prism(q, y, y + .45, { bottom: true }); if (k.lod === 0) for (const y of [10, 14, 18, 22]) { k.mat('iron').at(0, y + .05, 0, () => k.fence([[q[2][0], q[2][1]], [q[3][0], q[3][1] - .2], [q[4][0], q[4][1] - .2]], { h: 1.1, gap: .5 })); } k.mat('concrete', CONC); for (const t of [.02, .25, .5, .75]) { const c = [lerp(q[4][0], q[3][0], t), lerp(q[4][1], q[3][1], t) - .6]; k.box(.7, 23, .7, c[0], 3, c[1]); }
  box(k, [W(2462, 1949.6), W(2470.6, 1947.6), W(2472, 1954.6), W(2463.4, 1956.8)], 3.5, 29.6, '#c4beb1'); { const t = [W(2462, 1949.6), W(2470.6, 1947.6), W(2472, 1954.6), W(2463.4, 1956.8)]; for (let i = 0; i < 4; i++) { const p = t[i], q = t[(i + 1) % 4]; joints(k, p, q, 3.5, 29.6, 2.9, '#8f897d', .1); if (k.lod === 0) { k.mat('paint', '#8f897d'); for (const f of [1 / 3, 2 / 3]) k.box(.08, 26, .08, lerp(p[0], q[0], f), 3.6, lerp(p[1], q[1], f)); } } } // panel joints: photograph of June 2024
  // west side on South Capitol Street: a long bar against the bowl
  const w = [W(2295, 1734.6), W(2305.2, 1739.8), W(2305.2, 1829), W(2304.4, 1840), W(2295, 1840)]; box(k, w, 8, 32.4); joints(k, w[0], w[4], 9, 32); const w2 = [W(2295.4, 1841.5), W(2301.5, 1841.5), W(2300, 1846), W(2295.6, 1846)]; box(k, w2, 8, 33.4);
  strip(k, 285, 303, b => [Math.min(R('b', b), 114), 28.3], b => [118 - (b - 285) * .2, 28.3], UP);
  // north-west terrace, its stair wall, and the light tower with its board over the left-field corner
  k.mat('paint', '#a5625c').prism([W(2305, 1745.6), W(2331, 1760), W(2338.4, 1764), W(2331, 1777), W(2325, 1783), W(2305, 1783)], 8, 28.2, { walls: false }); k.mat('paint', PANEL).prism([W(2305, 1745.6), W(2331, 1760), W(2338.4, 1764), W(2331, 1777), W(2325, 1783), W(2305, 1783)], 8, 28.3, { top: false }); box(k, [W(2305, 1741), W(2329, 1753.8), W(2331, 1758), W(2328, 1762), W(2305, 1750)], 8, 31.6, '#7c8596', '#5b6473');
  k.at(...(p => [p[0], 0, p[1]])(W(2333.4, 1767.2)), Math.atan2(52, 60), () => { k.mat('paint', STEEL); for (const x of [-7.6, 7.6]) k.box(.8, 21.5, .8, x, 28, 0); if (k.lod < 2) for (const y of [36, 40.5]) k.box(15.6, .3, .3, 0, y); k.mat('paint', '#1d3f74').box(15.4, 5.6, .7, 0, 34.6, .2); k.mat('paint', STEEL).box(16, 8, .3, 0, 41.4, 0); k.mat('emissive', '#f2f4ff').glow(.9); if (k.lod === 0) for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) k.box(.8, .75, .25, -7 + c * 1.27, 41.9 + r * 1.22, .25); else k.box(15, 7.2, .1, 0, 41.8, .3); k.glow(.45); });
  // south-west offices: a wedge between South Capitol Street and the walk to the gate, the tower with its slanted top, two boxes beside it
  const z = [W(2295, 1927), W(2306, 1927), W(2313, 1923), W(2322, 1928), W(2330, 1939), W(2341.5, 1942.5), W(2334, 1952), W(2320, 1964.5), W(2306, 1984), W(2300.5, 1991.5), W(2295, 1991.8)]; box(k, z, 7.5, 25.4, '#8f8f90', '#cfccc4'); glassWall(k, z[8], z[5], 11, 23.6);
  box(k, [W(2295, 1927), W(2305.6, 1927), W(2305.6, 1979), W(2295, 1979)], 25, 27.2, '#d6d3ca'); box(k, [W(2295, 1914), W(2305, 1921), W(2305.4, 1927), W(2295, 1927)], 8, 32.6, '#b8ac9c'); box(k, [W(2306, 1918.5), W(2314, 1917), W(2314, 1924), W(2306, 1927)], 8, 28.4, '#b8ac9c');
  box(k, [W(2330.6, 1939), W(2337.4, 1936), W(2343, 1942), W(2334, 1945)], 8, 36.2, '#a7a5a2'); box(k, [W(2329, 1930.5), W(2336, 1930.5), W(2337.4, 1937), W(2330.6, 1939.6)], 8, 42.8, '#b8ac9c'); const f = [W(2322.6, 1929.4), W(2331.4, 1929.4), W(2331.4, 1937.4), W(2322.6, 1937.4)], top = x => 48.4 - (x + 87.4) * .42; k.mat('paint', '#77757b').prism(f, 8, x => top(x));
  // big screen on the end wall by the corner, shown dark
  k.at(...(p => [p[0], 0, p[1]])(W(2300.2, 1992.2)), .25, () => { k.mat('paint', '#7d7c78').box(11.6, 19.6, 1.2, 0, 7.6, 0); k.mat('emissive', '#15171c').glow(.25).box(8.2, 13, .1, 0, 10.6, .66); k.glow(.45); });
  void at0;
}
function glassWall(k, p, q, y0, y1) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), () => { k.mat('glass', '#2b4660'); const n = [3, 3, 1][k.lod], h = (y1 - y0) / n; for (let f = 0; f < n; f++) { k.box(L - 2, h - .9, .1, 0, y0 + f * h, .06, 'b'); if (k.lod === 0) { k.keep(() => { k.mat('paint', '#8e979e'); for (let x = -L / 2 + 2; x < L / 2 - 1; x += 1.6) k.box(.07, h - .9, .06, x, y0 + f * h, .13, 'b'); }); } } }); }

function plaza(k) { // round building at the centre-field gate and the roofs beside it (survey: 10.3 m radius, top at 22.2 m)
  k.at(...(p => [p[0], 0, p[1]])(W(2425, 1739.2)), () => { k.mat('precast', '#d8d3c6').cylinder(10.2, 13, { y: 8.6, seg: 40, cap: false }); k.mat('paint', '#eceae4').lathe([[10.6, 21.2], [10.6, 22], [9.4, 22.3], [0, 22.4]], { seg: 40 }); k.lathe([[9.8, 21.2], [10.6, 21.2]], { seg: 40 }); });
  box(k, [W(2434.5, 1733.8), W(2463, 1734.4), W(2463, 1739.6), W(2447, 1741), W(2434.5, 1741)], 9, 20, '#8a3034', '#a4473f'); if (k.lod < 2) { k.mat('concrete', CONC); for (const [x, z] of [[2447, 1744], [2453, 1750], [2459, 1757]]) { const p = W(x, z); k.box(.8, 10, .8, p[0], 8.4, p[1]); } } k.mat('concrete', CONC).prism([W(2440, 1741.4), W(2447, 1741), W(2466, 1763.6), W(2461, 1767)], 17.2, 18, { bottom: true });
}
export function build(k) {
  field(k); seats(k, 92, 308, LOW[0], LOW[1], 26, { aisle: 7.5 }); main(k); first(k);
  // open gap between the two upper stands: a walk at street level
  k.mat('concrete', CONC); strip(k, 143, 152, b => [R('r', b) - 1.4, 8.4], b => [112, 9.8], UP); strip(k, 303, 308, b => [R('r', b) - 1.4, 8.2], () => [96, 10.2], UP);
  outfield(k); scoreboard(k); ring(k); plaza(k);
  k.light(0, 34, 0, { r: 75, color: '#eef2ff' }); for (const b of [200, 185]) { const p = P(b, 132, 14); k.light(p[0], p[1], p[2], { r: 18 }); } void TAU; void Kit;
}
