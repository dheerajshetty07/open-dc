// Friendship Archway (Alfred Liu, 1986), H Street NW just east of 7th: seven glazed roofs on painted brackets, two red columns.
// Position and heights from the city's lidar surface and 8 cm aerial (columns 9.9 m either side of z -1145, x 1179.3; 17.1 m kerb to kerb passes under);
// proportions and painted pattern from photographs of both faces. Local +x = north, +z = east.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Chinatown Friendship Archway', lon: -77.02180, lat: 38.89983, front: 90, glow: 1, replaces: ['b19479'], lod: [150, 600],
  clear: [[-15, 11], [9.5, 11], [9.5, 15.6], [-15, 15.6]], info: 'A gift of friendship with Beijing, the 1986 archway spans H Street with seven golden pagoda roofs over painted brackets.' };
const CX = -2.7, CZ = 13.25, HS = 9.9;
const RED = '#7d2620', DRED = '#5c1d18', GREEN = '#76aa9a', TEAL = '#8cbaad', PALE = '#c3d6cc', BLUE = '#4a5a80', PG = '#dcc48a', PG2 = '#b9b07a', BBLU = '#31506a', NAVY = '#1b2846', GOLD = '#b99a55', DGOLD = '#8f7440', TILE = '#6f4023', RIB = '#94582c', RIDGE = '#8a4f28', DISC = '#a8733d', DARK = '#1b3734', EDGE = '#cfdac2', STONE = '#b4b1a8';
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

// ---- flat painting on the current face (x right, y up, z out)
const P2 = (k, pts, z) => k.poly(pts.map(p => [p[0], p[1], z]));
function ribbon(k, pts, w, z, ridge = 0) {
  const n = pts.length, W = typeof w === 'function' ? w : () => w, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = W(i / (n - 1)) / 2; L.push([pts[i][0] - dy / l * h, pts[i][1] + dx / l * h, z]); R.push([pts[i][0] + dy / l * h, pts[i][1] - dx / l * h, z]); }
  for (let i = 0; i < n - 1; i++) if (ridge) { const a = [pts[i][0], pts[i][1], z + ridge], b = [pts[i + 1][0], pts[i + 1][1], z + ridge]; k.quad(R[i], R[i + 1], b, a); k.quad(a, b, L[i + 1], L[i]); } else k.quad(R[i], R[i + 1], L[i + 1], L[i]);
}
const disc = (k, x, y, rx, ry, z, n = 12) => { const p = []; for (let i = 0; i < n; i++) p.push([x + Math.cos(i / n * 6.2832) * rx, y + Math.sin(i / n * 6.2832) * ry]); P2(k, p, z); };
const curl = (k, x, y, r, a0, dir, z, w, ridge = 0, turns = 1.15, n = 7) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + dir * t * turns * 6.2832, q = r * (1 - t * 0.78); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } ribbon(k, p, t => w * (0.55 + 0.6 * t), z, ridge); };
/** gilded dragon inside a w x h box, looking towards dir */
function dragon(k, cx, cy, w, h, dir, z, ridge = 0) {
  const X = t => cx + dir * w * t, Y = t => cy + h * t, b = [], long = w > h * 1.5, n = long ? 40 : 22, th = Math.min(h * 0.15, w * 0.08), W = long ? 17.5 : 9.6;
  for (let i = 0; i <= n; i++) { const t = i / n; b.push([X(-0.46 + 0.76 * t - (long ? .027 : .045) * Math.sin(1.2 + t * W * 2)), Y((long ? .29 : .24) * Math.sin(0.6 + t * W) * (0.75 + 0.25 * Math.sin(t * 3.1)))]); }
  ribbon(k, b, t => th * (0.35 + 0.75 * Math.sin(Math.min(1, .12 + t * 1.1) * 2.2)), z, ridge);
  const e = b[n], q = th * 1.15, H = [[-.6, -.7], [.5, -.9], [1.5, -.5], [1.7, .1], [.9, .35], [.5, .95], [-.6, .9]].map(([u, v]) => [e[0] + dir * u * q, e[1] + v * q]); P2(k, dir > 0 ? H : H.reverse(), z + ridge);
  for (const v of [.7, 1.2]) ribbon(k, [[e[0] - dir * q * .3, e[1] + q * .6], [e[0] - dir * q * 1.3, e[1] + q * (v + .5)], [e[0] - dir * q * 2.2, e[1] + q * v]], t => q * .34 * (1.1 - t), z);
  for (const [f, u, v] of [[.22, .05, -.2], [.45, .045, .2], [.68, .05, -.2], [.86, -.02, .2]]) { const p = b[Math.round(f * n)], m = [p[0] + dir * w * u * .5, p[1] + h * v * .55], c = [p[0] + dir * w * u, p[1] + h * v]; ribbon(k, [p, m, c], th * .42, z); for (const g of [-.5, .5]) ribbon(k, [c, [c[0] + th * g * 1.3, c[1] + Math.sign(v) * th * .7]], th * .2, z); }
  for (const [u, v, r] of long ? [[.46, -.28, .14], [-.45, -.3, .14], [-.24, .34, .11], [.02, .34, .11], [.22, .36, .1], [-.12, -.36, .11], [.13, -.36, .11], [.34, -.38, .09], [-.42, .32, .11]] : [[.42, -.34, .12], [-.4, -.34, .12], [-.38, .34, .11]]) curl(k, X(u), Y(v), h * r, u * 9, u > 0 ? 1 : -1, z, th * .3, 0, .95, 6);
}
/** gilded openwork: dragons and cloud scrolls with sky between, drawn for one face */
function carving(k, x0, y0, w, h, big, z = 0.02) {
  k.mat('paint', GOLD); const s = big ? 0.2 : 0.13, nx = Math.round(w / (s * 1.55)), ny = Math.max(2, Math.round(h / (s * 1.5)));
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) curl(k, x0 + w * (i + 0.5) / nx + (rnd() - 0.5) * s * 0.4, y0 + h * (j + 0.5) / ny + (rnd() - 0.5) * s * 0.3, s * 0.95, rnd() * 6.28, rnd() < 0.5 ? 1 : -1, z, s * 0.42, s * 0.16, 1, big ? 6 : 5);
  if (big) { k.mat('paint', '#cdae68'); dragon(k, x0 + w * 0.5, y0 + h * 0.7, w * 0.94, h * 0.6, 1, z + 0.05, 0.03); dragon(k, x0 + w * 0.5, y0 + h * 0.3, w * 0.94, h * 0.6, -1, z + 0.05, 0.03); }
}
/** zigzag cartouche end: outline moved by u */
const ZZ = (h, a, e) => [[0, 0], [-0.52, 0.32], [-0.52, 0.38], [-1, 0.5], [-0.52, 0.62], [-0.52, 0.68], [0, 1]].map(([u, v]) => [e * u * a, v * h]);
/** paint one beam face: bays = [centre, half width, end colour field, middle colour] ; mirrored layout */
function painted(k, w, y0, h, z, mid, side, medal) {
  const H = w / 2, a = h * 0.34, m = y0 + 0.035, hh = h - 0.07;
  const line = (e, u) => ZZ(hh, a, e).map(p => [e * u + p[0] * -1 * -1, m + p[1]]);
  // colour bands from the end of the beam to its middle; the zigzag points outwards
  const mw = medal ? 0.24 * w : 0.27 * w, fw = medal ? 0.13 * w : 0.17 * w; const B = [[mw, mid], [mw + 0.05, PALE], [mw + 0.10, side === BLUE ? TEAL : NAVY], [mw + 0.15, PALE], [mw + 0.15 + fw, side], [mw + 0.2 + fw, PALE], [mw + 0.25 + fw, NAVY], [mw + 0.31 + fw, TEAL], [mw + 0.36 + fw, NAVY], [mw + 0.42 + fw, PALE]];
  for (const e of [1, -1]) { let u0 = 0, first = true;
    const Q = (A, C) => { for (let i = 0; i < 6; i++) { const q = [[A[i][0], A[i][1], z], [C[i][0], C[i][1], z], [C[i + 1][0], C[i + 1][1], z], [A[i + 1][0], A[i + 1][1], z]]; if (e > 0) k.quad(...q); else k.quad(q[1], q[0], q[3], q[2]); } };
    const out = u => ZZ(hh, a, -e).map(p => [e * u + p[0], m + p[1]]), flat = u => ZZ(hh, 0, 1).map(p => [e * u, m + p[1]]);
    for (const [u, c] of B) { if (u + a > H - 0.02) break; k.mat('paint', c); Q(first ? flat(0) : out(u0), out(u)); first = false; u0 = u; }
    const end = H - 0.03; k.mat('paint', GREEN); const sq = medal ? Math.min(end - u0 - a - 0.02, h * 1.25) : 0.3; Q(out(u0), flat(end - sq)); k.mat('paint', medal ? mid === GREEN ? PALE : TEAL : NAVY); Q(flat(end - sq), flat(end));
    k.mat('paint', PG); if (medal) { const c = e * (end - sq / 2); k.mat('paint', mid === GREEN ? NAVY : GREEN); disc(k, c, m + hh / 2, hh * 0.4, hh * 0.46, z + 0.02, 14); k.mat('paint', PG); for (const q of [0, 2.1, 4.2]) curl(k, c + Math.cos(q) * hh * 0.17, m + hh / 2 + Math.sin(q) * hh * 0.17, hh * 0.15, q, 1, z + 0.04, 0.03); }
    else for (let i = 0; i < 4; i++) disc(k, e * (end - sq / 2), m + hh * (i + 0.5) / 4, 0.05, 0.05, z + 0.02, 6);
    k.mat('paint', PG); dragon(k, e * (mw + 0.15 + fw * 0.52 + a * 0.35), m + hh / 2, fw * 0.92, hh * 0.92, e, z + 0.035);
  }
  // cloud scrolls along both edges of the middle field and a thin gilt line round it: the real panels are filled edge to edge
  k.mat('paint', PG2); { const p = hh * .27, n = Math.max(2, Math.floor((2 * mw - .1) / p)); for (let i = 0; i < n; i++) for (const v of [.13, .87]) curl(k, (i - (n - 1) / 2) * p, m + hh * v, hh * .1, v > .5 ? 3.6 : .4, i % 2 ? 1 : -1, z + .012, .022, 0, 1, 5); for (const v of [.035, .965]) { const y = m + hh * v; k.quad([-mw, y - .009, z + .012], [mw, y - .009, z + .012], [mw, y + .009, z + .012], [-mw, y + .009, z + .012]); } }
  k.mat('paint', PG); for (const e of [1, -1]) dragon(k, e * mw * 0.5, m + hh / 2, mw * 0.94, hh * 0.92, -e, z + 0.035);
}
function beam(k, x0, x1, y0, y1, d, mid, side, medal) {
  const x = (x0 + x1) / 2, w = x1 - x0, h = y1 - y0; k.mat('paint', GREEN).box(w, h, d, x, y0, 0); if (k.lod === 2) return;
  k.mat('paint', NAVY).box(w, 0.045, d + 0.07, x, y0 - 0.005, 0); k.box(w, 0.045, d + 0.07, x, y1 - 0.04, 0);
  k.solid(false); for (const s of [0, Math.PI]) k.at(x, 0, s ? -d / 2 : d / 2, s, () => { if (k.lod) { k.mat('paint', mid); k.quad([-w * .27, y0 + .08, .03], [w * .27, y0 + .08, .03], [w * .27, y1 - .08, .03], [-w * .27, y1 - .08, .03]); } else painted(k, w, y0, h, 0.02, mid, side, medal); }); k.solid(true);
}
/** row of gilded openwork panels between red stiles */
function band(k, x0, x1, y0, y1, d, n, wide) {
  const w = x1 - x0, h = y1 - y0; if (k.lod === 2) { k.mat('paint', '#7a4a28').box(w, h, d * 0.4, (x0 + x1) / 2, y0, 0); return; }
  k.mat('paint', RED).box(w, 0.07, d, (x0 + x1) / 2, y0, 0); k.box(w, 0.07, d, (x0 + x1) / 2, y1 - 0.07, 0);
  const ws = Array.from({ length: n }, (_, i) => wide && i === (n - 1) / 2 ? 2 : 1), T = ws.reduce((a, b) => a + b), st = 0.2, u = (w - st * (n + 1)) / T; let x = x0;
  for (let i = 0; i <= n; i++) { k.mat('paint', RED).box(st, h, d, x + st / 2, y0, 0); if (k.lod === 0) for (const s of [0, Math.PI]) k.at(x + st / 2, y0, s ? -d / 2 : d / 2, s, () => { k.solid(false).mat('paint', GOLD); ribbon(k, [[-.04, .1], [.04, h * .3], [-.04, h * .5], [.04, h * .7], [-.04, h - .1]], .04, .02); k.solid(true); }); x += st; if (i === n) break; const pw = ws[i] * u;
    if (k.lod) k.mat('paint', DGOLD).box(pw, h - 0.14, d * 0.2, x + pw / 2, y0 + 0.07, 0); else for (const s of [0, Math.PI]) k.at(x + pw / 2, y0, 0, s, () => { k.solid(false); carving(k, -pw / 2, 0.06, pw, h - 0.12, false, 0.03); k.solid(true); }); x += pw; }
}
/** red post with gilded scrolls */
function post(k, x, y0, y1, w = 0.4, d = 0.55) {
  k.mat('paint', RED).box(w, y1 - y0, d, x, y0, 0); if (k.lod === 2) return; k.mat('paint', TEAL).box(w + 0.05, 0.22, d + 0.05, x, y0, 0); k.mat('paint', NAVY).box(w + 0.05, 0.26, d + 0.05, x, y1 - 0.26, 0);
  if (k.lod === 0) for (const s of [0, Math.PI]) k.at(x, 0, s ? -d / 2 : d / 2, s, () => { k.solid(false).mat('paint', GOLD); const n = Math.round((y1 - y0 - 0.6) / 0.3); for (let i = 0; i < n; i++) { const y = y0 + 0.4 + (y1 - y0 - 0.8) * i / Math.max(1, n - 1); curl(k, (i % 2 ? 1 : -1) * 0.04, y, 0.13, i % 2 ? 0 : 3.14, i % 2 ? 1 : -1, 0.025, 0.045, 0, 1.1, 6); } k.solid(true); });
}
// ---- dougong: stacked bracket arms stepping out under the eaves, pale edges on dark green and blue
function brackets(k, x, y0, y1, w, d, hip) {
  const T = k.lod ? 2 : 5, th = (y1 - y0) / T;
  if (k.lod === 2) { k.mat('paint', DARK).box(w * 0.85, y1 - y0, d * 0.7, x, y0, 0); return; }
  k.mat('paint', DARK).box(w * 0.9, (y1 - y0) * 0.42, 0.16, x, y0 + (y1 - y0) * 0.58, 0); k.box(w, 0.08, 0.34, x, y0 - 0.02, 0);
  if (k.lod === 1) { k.box(w * 0.92, th, d * 0.45, x, y0, 0); k.mat('paint', GREEN).box(w, th, d * 0.8, x, y0 + th, 0); return; }
  k.solid(false); const n = Math.max(2, Math.round(w / 0.8)), pitch = w / n;
  const arm = (L, y, h, dd, c) => { // boat-shaped arm along x with a pale top edge, both faces
    const b = L * 0.32, t = L / 2, z = dd / 2; k.mat('paint', c); for (const s of [1, -1]) { const A = [[-b, y, s * z], [b, y, s * z], [t, y + h * .55, s * z], [t, y + h, s * z], [-t, y + h, s * z], [-t, y + h * .55, s * z]]; k.poly(s > 0 ? A : A.slice().reverse()); }
    k.quad([-b, y, -z], [b, y, -z], [b, y, z], [-b, y, z]); k.quad([b, y, -z], [t, y + h * .55, -z], [t, y + h * .55, z], [b, y, z]); k.quad([-t, y + h * .55, -z], [-b, y, -z], [-b, y, z], [-t, y + h * .55, z]);
    k.mat('paint', EDGE); for (const s of [1, -1]) { const q = z + 0.02, r = [[-t, y + h - .034], [t, y + h - .034], [t, y + h], [-t, y + h]].map(p => [p[0], p[1], s * q]); k.quad(...(s > 0 ? r : [r[1], r[0], r[3], r[2]])); for (const e of [1, -1]) { const g = [[e * b, y, s * q], [e * t, y + h * .55, s * q], [e * (t - .04), y + h * .66, s * q], [e * (b - .03), y + .04, s * q]]; k.quad(...(e * s > 0 ? g : g.slice().reverse())); } } };
  for (let i = 0; i < n; i++) k.at(x - w / 2 + pitch * (i + 0.5), 0, 0, () => { for (let t = 0; t < T; t++) { const y = y0 + th * t, r = d * 0.5 * (t + 0.6) / T, c = (i + t) % 2 ? BBLU : '#2b5d53'; k.mat('paint', c).box(0.09, th * 0.8, r * 2 + 0.14, 0, y, 0); k.mat('paint', EDGE).box(0.05, th * 0.3, r * 2 + 0.18, 0, y + th * .2, 0, 'tb');
    for (let q = 0; q <= t; q += 2) k.keep(() => { const z = d * 0.5 * (t - q + 0.6) / T; for (const s of [1, -1]) k.at(0, 0, s * z, () => arm(pitch * (0.36 + 0.56 * (t - q * .4) / (T - 1)), y, th * 0.72, 0.09, c)); }); } });
  if (hip) for (const e of hip) for (const s of [1, -1]) for (let t = 0; t < T; t++) { // fans of arms under the raised corners
    const y = y0 + th * t, r = (t + 1) / T; for (const [ax, az] of [[1, 1], [1, 0.35], [0.35, 1]]) { k.mat('paint', (t % 2) ? '#356e61' : BBLU); const a = [x + e * (w / 2 - 0.15), y + th * .3, s * 0.1], b = [x + e * (w / 2 + 0.75 * r * ax), y + th * .55, s * (0.1 + d * 0.5 * r * az)]; k.limb(a, b, 0.055, 0.04, 4); k.mat('paint', EDGE).box(0.09, 0.05, 0.09, b[0], b[1], b[2], 't'); } }
  k.solid(true);
}
/** glazed roof between xa and xb; ha / hb say whether that end is hipped (otherwise it is cut off against a post) */
function roof(k, xa, xb, y, d, h, ha, hb) {
  const L = k.lod, w = xb - xa, run = d * 0.5 * 0.92, D = d / 2, lift = 0.36, xm = (xa + xb) / 2;
  const f = t => h * (0.62 * t + 0.38 * t * t), C = v => Math.max(0, v) ** 2.6;
  const up = (x, z) => { let q = 0; const zz = Math.abs(z) / D; for (const [on, e] of [[ha, xa], [hb, xb]]) if (on) { const dist = Math.abs(x - e); q = Math.max(q, C(1 - dist / (run * 1.15)) * C(0.25 + 0.75 * zz)); } return lift * q; };
  const front = (x, t, s, o = 0) => { const z = D * (1 - t); return [x, y + f(t) + up(x, z) * 1 + o, s * (z + 0.03)]; };
  const tm = x => { let m = 1; if (ha) m = Math.min(m, (x - xa) / run); if (hb) m = Math.min(m, (xb - x) / run); return Math.max(0, m); };
  const side = (z, t, e, o = 0) => { const x = e > 0 ? xb - t * run : xa + t * run; return [x, y + f(t) + up(x, z) + o, z]; };
  const N = L ? L === 2 ? 4 : 8 : Math.max(8, Math.round(w / 0.5)), R = L === 2 ? 1 : 3, Q = (p, s) => k.quad(...(s > 0 ? p : [p[1], p[0], p[3], p[2]]));
  const ex = [xa, xb]; for (const e of [ha && xa + run, hb && xb - run]) if (e) ex.push(e); for (let i = 1; i < N; i++) ex.push(xa + w * i / N); ex.sort((a, b) => a - b); const xs = ex.filter((v, i) => !i || v - ex[i - 1] > 0.02);
  k.mat('paint', TILE);
  for (const s of [1, -1]) for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < R; j++) { const a = xs[i], b = xs[i + 1], ta = tm(a), tb = tm(b); Q([front(a, ta * j / R, s), front(b, tb * j / R, s), front(b, tb * (j + 1) / R, s), front(a, ta * (j + 1) / R, s)], s); }
  const M = L ? 4 : 8; for (const [on, e] of [[ha, -1], [hb, 1]]) if (on) for (let i = 0; i < M; i++) for (let j = 0; j < R; j++) { const a = D - d * i / M, b = D - d * (i + 1) / M, ta = 1 - Math.abs(a) / D, tb = 1 - Math.abs(b) / D; Q([side(a, ta * j / R, e), side(b, tb * j / R, e), side(b, tb * (j + 1) / R, e), side(a, ta * (j + 1) / R, e)], e); }
  // eave edge and soffit
  const sofy = y - 0.12, inx = [xa + (ha ? 0.7 : 0), xb - (hb ? 0.7 : 0)], inz = D * 0.62;
  const edge = (p, q, ip, iq, sg) => { const dn = (v, o) => [v[0], v[1] - o, v[2]]; k.mat('paint', DRED); Q([dn(p, .1), dn(q, .1), q, p], sg); k.mat('paint', '#4a2420'); Q([ip, iq, dn(q, .1), dn(p, .1)], sg); };
  for (const s of [1, -1]) for (let i = 0; i < xs.length - 1; i++) { const c = v => Math.max(inx[0], Math.min(inx[1], v)); edge(front(xs[i], 0, s), front(xs[i + 1], 0, s), [c(xs[i]), sofy, s * inz], [c(xs[i + 1]), sofy, s * inz], s); }
  for (const [on, e] of [[ha, -1], [hb, 1]]) if (on) for (let i = 0; i < M; i++) { const a = D - d * i / M, b = D - d * (i + 1) / M, c = v => Math.max(-inz, Math.min(inz, v)); edge(side(a, 0, e), side(b, 0, e), [inx[e > 0 ? 1 : 0], sofy, c(a)], [inx[e > 0 ? 1 : 0], sofy, c(b)], e); }
  if (L === 0) { k.solid(false).mat('paint', '#3c7367'); const n = Math.round(w / .2); for (const s of [1, -1]) for (let i = 1; i < n; i++) { const x = xa + w * i / n, p = front(x, 0, s), c = Math.max(inx[0], Math.min(inx[1], x)); const A = [x, p[1] - .13, p[2] - s * .05], B = [c, sofy - .03, s * inz], g = .04; Q([[B[0] - g, B[1], B[2]], [B[0] + g, B[1], B[2]], [A[0] + g, A[1], A[2]], [A[0] - g, A[1], A[2]]], s); }
    for (const [on, e] of [[ha, -1], [hb, 1]]) if (on) { const m = Math.round(d / .2), ix = inx[e > 0 ? 1 : 0]; for (let i = 1; i < m; i++) { const v = -D + d * i / m, p = side(v, 0, e), c = Math.max(-inz, Math.min(inz, v)), g = .04; Q([[ix, sofy - .03, c + g], [ix, sofy - .03, c - g], [p[0] - e * .05, p[1] - .13, v - g], [p[0] - e * .05, p[1] - .13, v + g]], e); } } k.solid(true); }
  k.mat('paint', DARK).quad([inx[0], sofy, -inz], [inx[1], sofy, -inz], [inx[1], sofy, inz], [inx[0], sofy, inz]);
  // cut ends: red gable board
  for (const [on, e, x] of [[ha, -1, xa], [hb, 1, xb]]) if (!on) { k.mat('paint', RED); const o = [[D, -.1], [0, h], [-D, -.1]]; for (const g of [e, -e]) { const p = [[x + g * .03, y - .3, D * .9], [x + g * .03, y - .3, -D * .9], [x + g * .03, y + .02, -D], [x + g * .03, y + h, 0], [x + g * .03, y + .02, D]]; k.poly(g > 0 ? p : p.slice().reverse()); } }
  if (L === 2) return;
  k.solid(false);
  // rolls of round tile, with a disc at each eave end
  const roll = (P, tmax, out) => { const n = tmax > 0.6 ? 3 : tmax > 0.25 ? 2 : 1; if (tmax < 0.06) return; const r = 0.066, pr = [[-r, -.01], [-r * .62, r * .85], [r * .62, r * .85], [r, -.01]]; k.mat('paint', RIB);
    for (let j = 0; j < n; j++) { const a = P(tmax * j / n), b = P(tmax * (j + 1) / n); for (let i = 0; i < 3; i++) { const m = (p, q) => [p[0] + q[0] * out[1], p[1] + q[1] + .01, p[2] - q[0] * out[0]], A = m(a, pr[i]), B = m(a, pr[i + 1]), C2 = m(b, pr[i + 1]), D2 = m(b, pr[i]); k.quad(A, B, C2, D2); } }
    const a = P(0), c = [a[0] + out[0] * .02, a[1] + .01, a[2] + out[1] * .02]; k.mat('paint', DISC); const o = []; for (let i = 0; i < 7; i++) { const q = i / 7 * 6.2832; o.push([c[0] + Math.cos(q) * .078 * out[1], c[1] + Math.sin(q) * .078, c[2] - Math.cos(q) * .078 * out[0]]); } k.poly(o); };
  if (L === 0) {
    const n = Math.round(w / 0.245); for (const s of [1, -1]) for (let i = 0; i < n; i++) { const x = xa + w * (i + .5) / n; roll(t => front(x, t, s), tm(x), [0, s]); }
    const m = Math.round(d / 0.25); for (const [on, e] of [[ha, -1], [hb, 1]]) if (on) for (let i = 0; i < m; i++) { const z = -D + d * (i + .5) / m; roll(t => side(z, t, e), 1 - Math.abs(z) / D, [e, 0]); }
    // rafter ends: green squares with a pale flower
    const raf = (p, out) => { const c = [p[0] - out[0] * .1, p[1] - .2, p[2] - out[1] * .1]; k.mat('paint', '#1e6455').box(.085, .085, .085, ...c); k.mat('paint', '#d3cf9f'); const q = .024, g = .049, z = out[0] ? [[0, -1], [0, 1]] : 0; const F = out[0] ? [[out[0] * g, -q, out[0] * q], [out[0] * g, -q, -out[0] * q], [out[0] * g, q, -out[0] * q], [out[0] * g, q, out[0] * q]] : [[-q * out[1], -q, out[1] * g], [q * out[1], -q, out[1] * g], [q * out[1], q, out[1] * g], [-q * out[1], q, out[1] * g]]; k.quad(...F.map(v => [c[0] + v[0], c[1] + .042 + v[1], c[2] + v[2]])); };
    const u = Math.round(w / 0.2); for (const s of [1, -1]) for (let i = 1; i < u; i++) raf(front(xa + w * i / u, 0, s), [0, s]); const v = Math.round(d / 0.2); for (const [on, e] of [[ha, -1], [hb, 1]]) if (on) for (let i = 1; i < v; i++) raf(side(-D + d * i / v, 0, e), [e, 0]);
  }
  // ridge: tall banded roll with owl-tail finials; hip ridges with a horned beast half way and small figures to the tip
  const r0 = xa + (ha ? run : 0.05), r1 = xb - (hb ? run : 0.05), ry = y + h, rw = r1 - r0, rx = (r0 + r1) / 2; k.mat('paint', RIDGE).box(rw, 0.3, 0.2, rx, ry - 0.06, 0); k.mat('paint', RIB).box(rw + .02, 0.05, 0.27, rx, ry + 0.06, 0); k.box(rw + .02, 0.09, 0.26, rx, ry + 0.24, 0);
  const owl = (x, e) => { k.mat('paint', RIDGE).box(0.34, 0.42, 0.24, x, ry + 0.05, 0); k.mat('paint', RIB); const p = [[-.12, .3], [.02, .52], [.0, .74], [.14, .9], [.3, .84], [.3, .7], [.2, .68]].map(([a, b]) => [x + e * (a - .06), ry + b, 0]); for (let i = 0; i < 6; i++) k.limb(p[i], p[i + 1], [.19, .16, .13, .11, .09, .07][i], [.16, .13, .11, .09, .07, .05][i], L ? 5 : 6); k.limb([x - e * .2, ry + .4, 0], [x - e * .24, ry + .86, 0], .05, .04, 5); k.ellipsoid(.07, .05, .07, { x: x - e * .24, y: ry + .88, z: 0, seg: 6 }); };
  owl(r0 + .12, 1); owl(r1 - .12, -1);
  for (const [on, e] of [[ha, -1], [hb, 1]]) if (on) for (const s of [1, -1]) {
    const H = t => { const p = side(s * D * (1 - t), t, e); return [p[0], p[1] + .1, p[2]]; }, pts = [0, .2, .45, .72, 1].map(H); k.mat('paint', RIDGE); for (let i = 0; i < 4; i++) k.limb(pts[i], pts[i + 1], i < 2 ? .1 : .15, i < 1 ? .1 : .15, L ? 5 : 7);
    const c = H(-.03); k.mat('paint', RIB).ellipsoid(.13, .11, .13, { x: c[0], y: c[1] - .03, z: c[2], seg: 8 }); k.ellipsoid(.09, .07, .09, { x: c[0] + e * .09, y: c[1] - .1, z: c[2] + s * .09, seg: 6 });
    const b = H(.46); k.ellipsoid(.17, .2, .14, { x: b[0], y: b[1] + .24, z: b[2], seg: 8 }); k.ellipsoid(.12, .09, .1, { x: b[0] + e * .15, y: b[1] + .26, z: b[2] + s * .08, seg: 6 }); for (const q of [.05, -.05]) k.limb([b[0] - e * .04, b[1] + .38, b[2] + q], [b[0] - e * .12, b[1] + .62, b[2] + q * 2.4], .022, .01, 4);
    if (L === 0) for (const t of [.02, .1, .18, .26]) { const p = H(t); k.limb([p[0], p[1] + .04, p[2]], [p[0], p[1] + .25, p[2]], .055, .035, 5); k.ellipsoid(.05, .055, .05, { x: p[0] + e * .02, y: p[1] + .3, z: p[2], seg: 5 }); }
  }
  k.solid(true);
}
/** carved bracket tapering from a column towards mid span; e = direction of the taper */
function queti(k, x, e, y1, len) {
  const top = y1, O = [[0, -.98], [.5, -.98], [.62, -.8], [1.0, -.8], [1.15, -.62], [1.6, -.6], [1.75, -.46], [2.25, -.44], [2.4, -.3], [2.9, -.28], [len, -.04]], d = .34; if (k.lod === 2) return;
  const o = [...O.map(([a, b]) => [a, b]), [len, 0], [0, 0]], F = (s, z, sc, col) => { k.mat(col[0], col[1]); const c = o.map(([a, b]) => [x + e * (a * sc + (sc < 1 ? .03 : 0)), top + b * (sc < 1 ? .86 : 1) - (sc < 1 ? .03 : 0), s * z]); for (let i = 0; i < O.length - 1; i++) { const p = [c[i], c[i + 1], [c[i + 1][0], top - (sc < 1 ? .03 : 0), s * z], [c[i][0], top - (sc < 1 ? .03 : 0), s * z]]; k.quad(...(s * e > 0 ? p : [p[1], p[0], p[3], p[2]])); } };
  for (const s of [1, -1]) { F(s, d / 2, 1, ['paint', GOLD]); k.solid(false); F(s, d / 2 + .02, .965, ['paint', DRED]); k.solid(true); }
  k.mat('paint', DGOLD); for (let i = 0; i < O.length - 1; i++) { const a = [x + e * O[i][0], top + O[i][1]], b = [x + e * O[i + 1][0], top + O[i + 1][1]]; const p = [[a[0], a[1], -d / 2], [b[0], b[1], -d / 2], [b[0], b[1], d / 2], [a[0], a[1], d / 2]]; k.quad(...(e > 0 ? p : [p[1], p[0], p[3], p[2]])); }
  if (k.lod) return; k.solid(false); for (const s of [0, Math.PI]) k.at(x, top, s ? -d / 2 : d / 2, s, () => { const g = s ? -e : e; let i = 0; for (const [a, b, r] of [[.2, -.2, .15], [.2, -.52, .15], [.2, -.8, .12], [.48, -.36, .14], [.46, -.68, .14], [.5, -.12, .1], [.76, -.2, .15], [.78, -.52, .14], [.98, -.68, .08], [1.05, -.34, .14], [1.05, -.1, .08], [1.32, -.2, .15], [1.36, -.46, .1], [1.62, -.3, .13], [1.62, -.1, .07], [1.88, -.17, .13], [2.0, -.35, .07], [2.14, -.22, .12], [2.4, -.13, .1], [2.62, -.17, .09], [2.86, -.1, .08], [3.05, -.09, .05]]) { k.mat('paint', [TEAL, '#2d55a5', PALE][i % 3]); curl(k, g * a, b, r, i * 1.3, i % 2 ? 1 : -1, .045, r * .5, .02, 1.0, 7); k.mat('paint', GOLD); curl(k, g * a, b, r * 1.22, i * 1.3 + .5, i % 2 ? 1 : -1, .045, .018, 0, .45, 4); i++; } }); k.solid(true);
}

// ---- what hangs on the signal poles at 7th and H (positions as in pipeline/props_chinatown.py): NO TURNS plates, lit no-turn signs, DIAGONAL CROSSING plates, and the arch floodlights
const IRON = '#1c1f20', AT = (k, x, z, y, dx, dz, fn) => k.at(-1147.7 - z, y - 13.40, x - 1166.0, Math.atan2(-dz, dx), fn);
function street(k) {
  k.solid(false);
  const plate = (w, h) => { k.mat('paint', '#d9dad6').box(w, h, .02, 0, -h / 2, 0); k.mat('paint', '#17191a'); const a = w / 2 - .025, b = h / 2 - .025, t = .012; for (const [x0, y0, x1, y1] of [[-a, -b, a, -b + t], [-a, b - t, a, b], [-a, -b, -a + t, b], [a - t, -b, a, b]]) k.quad([x0, y0, .03], [x1, y0, .03], [x1, y1, .03], [x0, y1, .03]); };
  const words = (y, str, size) => k.at(0, y, .032, () => k.text(str, { size, color: '#17191a', font: 'Arial, Helvetica, sans-serif', weight: 700, spacing: .03 }));
  // mast poles: x, z, ground, arm, facing
  for (const [x, z, g, ax, az, fx, fz, flood] of [[1166.9, -1136.5, 13.37, 0, -1, -1, 0, 1], [1143.1, -1155.9, 13.55, 0, 1, 1, 0, 0], [1164.5, -1160.7, 13.69, -1, 0, 0, 1, 1], [1145.9, -1131.7, 13.42, 1, 0, 0, -1, 0]]) {
    AT(k, x + ax * 3.3 + fx * .15, z + az * 3.3 + fz * .15, g + 5.4, fx, fz, () => { plate(.62, .7); words(.15, 'NO', .18); words(-.13, 'TURNS', .108); });
    blank(k, x + fx * .2, z + fz * .2, g + 4.5, fx, fz); if (flood) floods(k, x, z, g + 6.2, 1179.3 - x, -1145 - z);
  }
  for (const [x, z, g, fx, fz] of [[1169.9, -1156, 13.56, -1, 0], [1165.6, -1130.4, 13.38, 0, -1], [1142.3, -1136.2, 13.5, 1, 0], [1147.3, -1161.2, 13.67, 0, 1]]) {
    blank(k, x + fx * .2, z + fz * .2, g + 4.52, fx, fz); AT(k, x + fx * .12, z + fz * .12, g + 1.86, fx, fz, () => { plate(.46, .5); words(.13, 'DIAGONAL', .062); words(.0, 'CROSSING', .062); words(-.13, 'OK', .085); });
  }
  for (const [x, z, g] of [[1184.9, -1156, 13.5], [1190.65, -1136.6, 13.41]]) { AT(k, x, z, g, 1, 0, () => { k.solid(true).mat('paint', IRON); k.lathe([[.24, 0], [.23, .3], [.14, .55], [.09, .7], [.06, 7.6], [.09, 7.66], [0, 7.7]], { seg: 12 }); k.solid(false); }); floods(k, x, z, g + 6.7, 1179.3 - x, -1145 - z); }
  // low iron railings round the planted recess behind each plinth
  // (the south one stops short on its east side, so that the way from the kerb to the Metro escalators stays open)
  k.solid(true).mat('paint', IRON); for (const s of [1, -1]) { const c = CX + s * (HS + .1), e = s > 0 ? 4.3 : 1.35, o = { h: .72, gap: .14, post: 1.7 }; k.at(c, 0, CZ, () => { k.fence([[0, -4.3], [s * 1.15, -4.3], [s * 1.15, e], [0, e], ...(s > 0 ? [[0, 1.0]] : [])], o); k.fence([[0, -4.3], [0, -1.0]], o); }); }
}
/** lit square no-turn sign: red ring, bar and arrow on black */
function blank(k, x, z, y, fx, fz) { AT(k, x, z, y, fx, fz, () => { k.mat('paint', '#121314').box(.62, .62, .16, 0, -.31, 0); k.box(.66, .03, .24, 0, .31, .04); k.keep(() => { k.glow(1).mat('paint', '#d8262c'); const c = []; for (let i = 0; i <= 20; i++) c.push([Math.cos(i * .31416) * .235, Math.sin(i * .31416) * .235]); ribbon(k, c, .034, .1); ribbon(k, [[-.165, .165], [.165, -.165]], .034, .12); ribbon(k, [[-.09, -.15], [-.09, .0], [-.05, .055], [.05, .06]], .036, .1); P2(k, [[.04, -.01], [.14, .06], [.04, .13]], .1); }); }); }
function floods(k, x, z, y, dx, dz) { const l = Math.hypot(dx, dz); AT(k, x, z, y, dx / l, dz / l, () => { k.mat('paint', IRON).box(1.75, .06, .06, 0, -.03, .1); for (let i = 0; i < 4; i++) k.at(-.75 + i * .5, .14, .16, () => { k.push().rotX(-.42 + 1.5708); k.mat('paint', IRON); k.lathe([[0, -.16], [.1, -.14], [.15, .08], [.16, .16]], { seg: 10 }); k.pop(); k.push().rotX(-.42); k.keep(() => { k.glow(1).mat('paint', '#e8e4d2'); disc(k, 0, 0, .14, .14, .15, 10); }); k.pop(); }); }); }

export function build(k) {
  const L = k.lod; sd = 7;
  k.at(CX, 0, CZ, () => {
    for (const s of [-1, 1]) {
      const x = s * HS;
      // carved white stone plinth
      k.mat('marble', STONE).box(1.66, 1.65, 1.66, x, -1.3, 0); if (L < 2) { for (const [w, h, y] of [[1.52, .1, .35], [1.6, .12, .45], [1.46, .09, .57], [1.52, .84, .66], [1.46, .09, 1.5], [1.62, .16, 1.59], [1.5, .1, 1.75], [1.42, .34, 1.85], [1.54, .12, 2.19], [1.66, .22, 2.31], [1.5, .12, 2.53]]) k.box(w, h, w, x, y, 0); } else k.box(1.55, 2.3, 1.55, x, .35, 0);
      if (L === 0) { k.solid(false); for (let f = 0; f < 4; f++) k.at(x, 0, 0, f * Math.PI / 2, () => { k.at(0, 0, .76, () => { k.mat('marble', '#c6c3b9'); for (let i = 0; i < 6; i++) curl(k, -.62 + i * .248, .9, .11, 0, i % 2 ? 1 : -1, .02, .04, .02, 1.1, 6), curl(k, -.62 + i * .248, 1.26, .11, 3, i % 2 ? -1 : 1, .02, .04, .02, 1.1, 6); }); k.at(0, 0, .83, () => { k.mat('marble', '#8f8c84'); for (let i = 0; i < 9; i++) P2(k, [[-.7 + i * .16, 2.36], [-.58 + i * .16, 2.36], [-.6 + i * .16, 2.48], [-.68 + i * .16, 2.48]], .02); }); }); k.solid(true); }
      k.mat('paint', RED).at(x, 2.6, 0, () => k.cylinder(0.37, 4.16, { r2: 0.36, seg: 24 })); k.mat('paint', TEAL).at(x, 6.75, 0, () => k.cylinder(0.39, 2.02, { seg: 24 }));
      if (L < 2) { k.mat('paint', NAVY); for (const y of [6.72, 8.42]) k.at(x, y, 0, () => k.cylinder(0.42, .09, { seg: 24 })); k.mat('paint', PALE).at(x, 8.52, 0, () => k.cylinder(0.43, .26, { seg: 24 })); }
      if (L === 0) { k.solid(false); // gilded ovals round the painted head of the column
        for (let q = 0; q < 6; q++) for (const y of [7.18, 7.96]) k.at(x, y, 0, q * Math.PI / 3, () => { k.mat('paint', GREEN); disc(k, 0, 0, .15, .34, .40, 12); k.mat('paint', GOLD); curl(k, 0, .13, .1, 0, 1, .42, .03); curl(k, 0, -.13, .1, 3, 1, .42, .03); }); k.solid(true); }
      // small bracket outside the column, wavy hanging piece inside
      if (L < 2) { k.mat('paint', TEAL).box(.6, .3, .42, x + s * .55, 8.36, 0); k.box(.36, .3, .42, x + s * .43, 8.06, 0); k.box(.5, .26, .34, x + s * .5, 6.86, 0); k.mat('paint', GOLD); k.box(.46, .07, .46, x + s * .55, 8.48, 0);
        for (let i = 0; i < 11; i++) { k.mat('paint', [TEAL, PALE, GREEN, PALE][i % 4]).ellipsoid(.24 - (i % 4 > 1 ? .04 : 0), i % 2 ? .05 : .13, .17, { x: x - s * (.56 - (i % 4 > 1 ? .05 : 0)), y: 4.28 + i * .15, seg: 8 }); } }
      queti(k, x - s * .36, -s, 6.72, 3.35);
    }
    // main beams between the columns and the two hanging posts
    const I = HS - .38, J = 3.55;
    for (const s of [-1, 1]) { const a = s < 0 ? -I : J + .27, b = s < 0 ? -J - .27 : I;
      beam(k, a, b, 6.75, 7.4, .62, GREEN, BLUE, false); band(k, a, b, 7.4, 8.0, .4, 5); beam(k, a, b, 8.0, 8.76, .66, BLUE, GREEN, false); }
    beam(k, -J + .27, J - .27, 6.75, 7.4, .62, BLUE, GREEN, true); band(k, -J + .27, J - .27, 7.4, 8.0, .4, 5, true); beam(k, -J + .27, J - .27, 8.0, 8.76, .66, GREEN, BLUE, true);
    k.mat('paint', NAVY).box(2 * HS + 1.5, .06, .8, 0, 8.76, 0);
    for (const s of [-1, 1]) { const x = s * J; k.mat('paint', TEAL).box(.53, 2.02, .78, x, 6.74, 0); if (L < 2) { k.mat('paint', NAVY).box(.57, .24, .82, x, 8.5, 0); k.mat('paint', RED).box(.5, .22, .5, x, 6.53, 0);
      if (L === 0) { k.solid(false); for (const f of [0, Math.PI]) k.at(x, 0, f ? -.39 : .39, f, () => { for (const y of [7.2, 7.95]) { k.mat('paint', GREEN); disc(k, 0, y, .19, .33, .02, 12); k.mat('paint', GOLD); curl(k, 0, y + .12, .11, 0, 1, .04, .035); curl(k, 0, y - .12, .11, 3, 1, .04, .035); } }); k.solid(true); }
      k.mat('gold', DGOLD).at(x, 5.72, 0, () => k.lathe([[0, 0], [.12, .1], [.27, .32], [.33, .55], [.3, .68], [.34, .72], [.34, .82], [.0, .82]], { seg: 14 })); if (L === 0) { k.solid(false).mat('paint', GOLD); for (let i = 0; i < 10; i++) { const a = i * .6283; k.limb([x + Math.cos(a) * .15, 5.84, Math.sin(a) * .15], [x + Math.cos(a + .3) * .335, 6.3, Math.sin(a + .3) * .335], .02, .03, 4); } k.solid(true); } } }
    // cloud beam with red dragon ovals under the centre
    k.mat('paint', TEAL).box(9.9, .55, .6, 0, 8.82, 0); if (L === 0) { k.solid(false); for (const f of [0, Math.PI]) k.at(0, 9.095, f ? -.3 : .3, f, () => { for (let i = -4; i <= 4; i++) { const x = i * 1.08; k.mat('paint', GOLD); disc(k, x, 0, .37, .235, .02, 16); k.mat('paint', RED); disc(k, x, 0, .345, .21, .04, 16); k.mat('paint', GOLD); dragon(k, x, 0, .52, .3, i < 0 ? 1 : -1, .06); if (i < 4) { curl(k, x + .54, .1, .11, 0, 1, .02, .035); curl(k, x + .54, -.1, .11, 3.1, 1, .02, .035); } } }); k.solid(true); }
    // outer end roofs, hipped outwards
    for (const s of [-1, 1]) { const a = 8.3, b = 11.55; brackets(k, s * 9.35, 8.85, 9.84, 2.2, 2.5, [s]); roof(k, s > 0 ? a : -b, s > 0 ? b : -a, 9.98, 3.0, .82, s < 0, s > 0); }
    // inner small roofs between the bays
    for (const s of [-1, 1]) { const a = 2.12, b = 4.95; brackets(k, s * (a + b) / 2, 9.42, 10.18, 2.6, 2.4); roof(k, s > 0 ? a : -b, s > 0 ? b : -a, 10.32, 2.8, .86, false, false); }
    // flanking bays: gilded dragon screen in a red frame
    for (const s of [-1, 1]) { const c = s * 6.63; post(k, s * 5.2, 8.8, 11.25); post(k, s * 8.05, 8.8, 11.25);
      k.mat('paint', RED); k.box(2.45, .13, .34, c, 8.8, 0); k.box(2.45, .15, .34, c, 10.42, 0); k.box(.17, 1.7, .34, c - 1.14, 8.8, 0); k.box(.17, 1.7, .34, c + 1.14, 8.8, 0);
      if (L) k.mat('paint', DGOLD).box(2.1, 1.5, .1, c, 8.93, 0); else for (const f of [0, Math.PI]) k.at(c, 0, 0, f, () => { k.solid(false); k.mat('paint', GOLD); for (const [w, h, x, y] of [[2.12, .04, 0, 8.93], [2.12, .04, 0, 10.38], [.04, 1.49, -1.04, 8.93], [.04, 1.49, 1.04, 8.93]]) k.box(w, h, .03, x, y, .18); carving(k, -1.02, 8.97, 2.04, 1.41, true); k.solid(true); });
      beam(k, c - 1.23, c + 1.23, 10.6, 11.18, .5, GREEN, TEAL, false); k.mat('paint', NAVY).box(3.5, .06, .7, c, 11.24, 0); brackets(k, c, 11.3, 12.36, 4.6, 3.0, [-1, 1]); roof(k, c - 3.3, c + 3.3, 12.5, 3.5, 1.05, true, true); }
    // centre bay with the name tablet
    for (const s of [-1, 1]) post(k, s * 1.87, 9.35, 12.2, .4, .58); k.mat('paint', DGOLD).box(3.34, 2.2, .34, 0, 9.4, 0); if (L === 0) { k.solid(false); for (const f of [0, Math.PI]) k.at(0, 0, f ? -.17 : .17, f, () => { k.mat('paint', DRED); for (const [x0, x1, y0, y1] of [[-1.65, 1.65, 9.42, 9.72], [-1.65, 1.65, 11.27, 11.58], [-1.65, -1.36, 9.72, 11.27], [1.36, 1.65, 9.72, 11.27]]) { k.quad([x0, y0, .02], [x1, y0, .02], [x1, y1, .02], [x0, y1, .02]); } k.mat('paint', GOLD); for (let i = 0; i < 13; i++) for (const y of [9.57, 11.43]) curl(k, -1.5 + i * .25, y, .125, i * 2, i % 2 ? 1 : -1, .04, .05, .02, 1.1, 6); for (let i = 0; i < 6; i++) for (const x of [-1.505, 1.505]) curl(k, x, 9.86 + i * .25, .125, i * 2, i % 2 ? 1 : -1, .04, .05, .02, 1.1, 6); }); k.solid(true); }
    k.mat('paint', '#3a2414').box(2.74, 1.6, .46, 0, 9.7, 0); k.mat('paint', '#f4f4f0').glow(1).box(2.62, 1.48, .5, 0, 9.76, 0); k.glow(.75);
    for (const [z, a] of [[.275, 0], [-.275, Math.PI]]) k.at(0, 10.56, z, a, () => { k.at(.09, 0, 0, () => k.text('城 國 中', { size: .4, color: '#6a4a12', weight: 700 })); if (L === 0) { k.solid(false).mat('gold', DGOLD); P2(k, [[-1.25, -.34], [-1.18, -.34], [-1.18, -.1], [-1.25, -.1]], 0); k.solid(true); } });
    beam(k, -1.67, 1.67, 11.62, 12.18, .54, BLUE, GREEN, false); k.mat('paint', NAVY).box(4.4, .06, .75, 0, 12.2, 0); brackets(k, 0, 12.26, 13.28, 5.2, 3.1, [-1, 1]); roof(k, -3.65, 3.65, 13.42, 3.6, 1.12, true, true);
    // tie rods that hold the eaves down
    if (L === 0) { k.solid(false).mat('paint', '#5c1f17'); for (const z of [-.55, .55]) for (const [x, y0, y1, ze] of [[-1.75, 8.35, 13.2, 1.1], [-1.5, 8.35, 13.2, 1.1], [1.5, 8.35, 13.2, 1.1], [1.75, 8.35, 13.2, 1.1], [-2.85, 8.4, 10.2, .9], [2.85, 8.4, 10.2, .9], [-4.5, 8.4, 10.2, .9], [4.5, 8.4, 10.2, .9], [-5.1, 8.3, 12.3, 1.1], [-8.15, 7.1, 12.3, 1.1], [5.1, 8.3, 12.3, 1.1], [8.15, 7.1, 12.3, 1.1], [-9.6, 8.3, 9.9, .9], [9.6, 8.3, 9.9, .9]]) { k.limb([x, y0, z * .8], [x, y1, Math.sign(z) * ze], .017, .017, 4); k.ellipsoid(.05, .07, .05, { x, y: y0, z: z * .8, seg: 5 }); } k.solid(true); }
    for (const x of [-HS, HS]) k.light(x, 0, 2.5, { r: 9, color: '#ffc070' });
  });
  if (L < 2) street(k);
}
