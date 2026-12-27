// Martin Luther King Jr. Memorial (2011). Also exports the small sculpture toolkit used by the fdr, mason and eisenhower files.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Martin Luther King Jr. Memorial', lon: -77.04437, lat: 38.88626, front: 130, glow: 0.25, replaces: ['b1988', 'b1990', 'b1989', 'b2045', 'b24074', 'b1832'], lod: [200, 700],
  clear: [[-14, -40], [20, -40], [20, -8], [40, -2], [58, 12], [58, 22], [22, 8], [18, 36], [-20, 36], [-24, 8], [-60, 24], [-82, 22], [-82, 10], [-56, 6], [-30, -6], [-14, -10]],
  info: 'Visitors pass through the split Mountain of Despair to reach the Stone of Hope, where Lei Yixin carved Dr. King facing the Tidal Basin beside a long crescent wall of his words.' };

const { min, max, abs, sin, cos, sqrt, hypot, PI, floor } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const noise = (a, b = 0, c = 0) => { const s = sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - floor(s); };

// ---------------------------------------------------------------- signed distance sculpture
/** primitives: E ellipsoid, C tapered capsule, B rounded box. opts: k blend radius, sub carve away, f displacement(x,y,z) */
export const E = (c, r, o = {}) => ({ t: 'e', c, r, k: .02, ...o, lo: c.map((v, i) => v - r[i]), hi: c.map((v, i) => v + r[i]) });
export const C = (a, b, r0, r1 = r0, o = {}) => { const m = max(r0, r1); return { t: 'c', a, b, r0, r1, k: .02, ...o, lo: a.map((v, i) => min(v, b[i]) - m), hi: a.map((v, i) => max(v, b[i]) + m) }; };
export const B = (c, h, round = .01, o = {}) => ({ t: 'b', c, h, round, k: .01, ...o, lo: c.map((v, i) => v - h[i]), hi: c.map((v, i) => v + h[i]) });
function dist(p, x, y, z) {
  if (p.t === 'e') { x -= p.c[0]; y -= p.c[1]; z -= p.c[2]; const [a, b, c] = p.r, k0 = hypot(x / a, y / b, z / c), k1 = hypot(x / a / a, y / b / b, z / c / c); return k1 < 1e-9 ? -min(a, b, c) : k0 * (k0 - 1) / k1; }
  if (p.t === 'c') { const [ax, ay, az] = p.a, dx = p.b[0] - ax, dy = p.b[1] - ay, dz = p.b[2] - az, t = cl(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz || 1), 0, 1); return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - p.r0 - (p.r1 - p.r0) * t; }
  const r = p.round, X = abs(x - p.c[0]) - p.h[0] + r, Y = abs(y - p.c[1]) - p.h[1] + r, Z = abs(z - p.c[2]) - p.h[2] + r; return hypot(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r;
}
/** mesh a primitive list with cell h (surface nets), shading cavities into vertex colour. o: clip [x0,y0,z0,x1,y1,z1] */
export function sculpt(k, prims, h, o = {}) {
  if (k.lod === 2) { let n = 0; for (const p of prims) { const d = p.hi.map((v, i) => v - p.lo[i]); if (!p.sub && d[0] * d[1] + d[1] * d[2] > .09 && n++ < 3) k.box(d[0] * .8, d[1] * .9, d[2] * .8, (p.lo[0] + p.hi[0]) / 2, p.lo[1], (p.lo[2] + p.hi[2]) / 2, 'd'); } return; }
  h *= [1, 2.1][k.lod];
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const p of prims) if (!p.sub) for (let i = 0; i < 3; i++) { b[i] = min(b[i], p.lo[i]); b[i + 3] = max(b[i + 3], p.hi[i]); }
  if (o.clip) for (let i = 0; i < 3; i++) { b[i] = max(b[i], o.clip[i] - h * 2); b[i + 3] = min(b[i + 3], o.clip[i + 3] + h * 2); }
  for (let i = 0; i < 3; i++) { b[i] -= h * 2.3; b[i + 3] += h * 2.3; }
  const f = (x, y, z) => { let d = 1e3; for (const p of prims) { const lo = p.lo, hi = p.hi, m = p.k + h * 3 + .05; if (x < lo[0] - m || x > hi[0] + m || y < lo[1] - m || y > hi[1] + m || z < lo[2] - m || z > hi[2] + m) continue; let q = dist(p, x, y, z); if (p.f) q += p.f(x, y, z); const K = p.k, u = max(K - abs(d - (p.sub ? -q : q)), 0) / K; if (p.sub) d = max(d, -q) + u * u * K * .25; else d = min(d, q) - u * u * K * .25; }
    if (o.clip) { const c = o.clip; d = max(d, c[0] - x, c[1] - y, c[2] - z, x - c[3], y - c[4], z - c[5]); } return d; };
  const nx = Math.ceil((b[3] - b[0]) / h) + 1, ny = Math.ceil((b[4] - b[1]) / h) + 1, nz = Math.ceil((b[5] - b[2]) / h) + 1, F = new Float32Array(nx * ny * nz), id = (i, j, l) => (l * ny + j) * nx + i;
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, l)] = f(b[0] + i * h, b[1] + j * h, b[2] + l * h);
  const vx = new Map(), e = h * .35, ED = []; for (let q = 0; q < 8; q++) for (const a of [1, 2, 4]) if (!(q & a)) ED.push([q, q | a]);
  const c = new Array(8);
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let s = 0; for (let q = 0; q < 8; q++) { c[q] = F[id(i + (q & 1), j + (q >> 1 & 1), l + (q >> 2))]; if (c[q] < 0) s |= 1 << q; } if (!s || s === 255) continue; let X = 0, Y = 0, Z = 0, n = 0;
    for (const [p, q] of ED) if ((c[p] < 0) !== (c[q] < 0)) { const t = c[p] / (c[p] - c[q]); X += (p & 1) + t * ((q & 1) - (p & 1)); Y += (p >> 1 & 1) + t * ((q >> 1 & 1) - (p >> 1 & 1)); Z += (p >> 2) + t * ((q >> 2) - (p >> 2)); n++; }
    const P = [b[0] + (i + X / n) * h, b[1] + (j + Y / n) * h, b[2] + (l + Z / n) * h], N = [f(P[0] + e, P[1], P[2]) - f(P[0] - e, P[1], P[2]), f(P[0], P[1] + e, P[2]) - f(P[0], P[1] - e, P[2]), f(P[0], P[1], P[2] + e) - f(P[0], P[1], P[2] - e)], len = hypot(...N) || 1;
    let oc = 0; for (const [t, w] of [[1.4, .4], [3.2, .35], [7, .25]]) { const T = t * h; oc += w * cl((T - f(P[0] + N[0] / len * T, P[1] + N[1] / len * T, P[2] + N[2] / len * T)) / T, 0, 1.3); }
    vx.set(id(i, j, l), [P, N.map(v => v / len), cl(1.04 - .62 * oc, .42, 1)]); }
  const base = k._col.slice(), neg = k.m.determinant() < 0;
  const quad = (i0, i1, i2, i3, flip) => { const q = [vx.get(i0), vx.get(i1), vx.get(i2), vx.get(i3)]; if (q.some(v => !v)) return; if (flip) q.reverse(); const n0 = k.C.length; k.quad(q[0][0], q[1][0], q[2][0], q[3][0], undefined, [q[0][1], q[1][1], q[2][1], q[3][1]]); if (k.C.length - n0 !== 24) return; (neg ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]).forEach((w, i) => { for (let u = 0; u < 3; u++) k.C[n0 + i * 4 + u] = Math.round(base[u] * q[w][2]); }); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = F[id(i, j, l)] < 0;
    if (a !== F[id(i + 1, j, l)] < 0) quad(id(i, j - 1, l - 1), id(i, j, l - 1), id(i, j, l), id(i, j - 1, l), !a);
    if (a !== F[id(i, j + 1, l)] < 0) quad(id(i - 1, j, l - 1), id(i - 1, j, l), id(i, j, l), id(i, j, l - 1), !a);
    if (a !== F[id(i, j, l + 1)] < 0) quad(id(i - 1, j - 1, l), id(i, j - 1, l), id(i, j, l), id(i - 1, j, l), !a); }
}
/** head about .25 m tall centred on the origin, facing +z. o: hair 'short'|'thin'|'full'|'long'|'bun'|'none', mustache, glasses, wig */
export function headPrims(o = {}) {
  const hair = o.hair || 'short', w = o.wide || 1, P = [E([0, .018, -.012], [.079 * w, .1, .098]), E([0, -.036, .022], [.066 * w, .072, .072], { k: .04 }), E([0, -.082, .052], [.038 * w, .026, .032], { k: .03 }),
    E([.032, .004, .097], [.022, .012, .025], { sub: true, k: .016 }), E([-.032, .004, .097], [.022, .012, .025], { sub: true, k: .016 }), E([.031, .003, .074], [.013, .009, .009], { k: .004 }), E([-.031, .003, .074], [.013, .009, .009], { k: .004 }),
    C([-.048, .027, .078], [-.008, .022, .09], .011, .012, { k: .016 }), C([.048, .027, .078], [.008, .022, .09], .011, .012, { k: .016 }),
    C([0, .018, .088], [0, -.028, .109], .008, .014, { k: .012 }), E([.012, -.031, .093], [.011, .01, .012], { k: .008 }), E([-.012, -.031, .093], [.011, .01, .012], { k: .008 }),
    C([-.022, -.054, .086], [.022, -.054, .086], .007, .007, { k: .008 }), C([-.017, -.066, .083], [.017, -.066, .083], .007, .007, { k: .008 }), C([-.024, -.06, .095], [.024, -.06, .095], .0025, .0025, { sub: true, k: .004 }),
    E([.079 * w, -.004, -.004], [.01, .029, .019], { k: .006 }), E([-.079 * w, -.004, -.004], [.01, .029, .019], { k: .006 }), C([0, -.06, -.01], [0, -.16, -.014], .054, .058, { k: .03 })];
  if (hair !== 'none') { const t = hair === 'short' ? .004 : hair === 'thin' ? .002 : .012; P.push(E([0, .036, -.022], [.081 * w + t, .095 + t, .096 + t], { k: .006, f: (x, y, z) => (z > .03 && y < .075 ? (.075 - y) * 1.4 : 0) + (hair === 'short' ? .0015 * sin(x * 700) * sin(y * 600) * sin(z * 650) : .003 * sin(x * 230 + y * 140 + sin(z * 90) * 2)) }));
    if (hair === 'full' || hair === 'long') P.push(E([.062, -.01, -.035], [.04, .07, .06], { k: .025 }), E([-.062, -.01, -.035], [.04, .07, .06], { k: .025 }), E([0, -.03, -.06], [.075, .07, .05], { k: .03 }));
    if (hair === 'long') P.push(E([0, -.09, -.05], [.085, .09, .055], { k: .03 }));
    if (hair === 'bun') P.push(E([0, -.02, -.105], [.052, .048, .038], { k: .02 })); }
  if (o.mustache) P.push(C([-.027, -.043, .092], [0, -.039, .103], .0045, .007, { k: .004 }), C([.027, -.043, .092], [0, -.039, .103], .0045, .007, { k: .004 }));
  return P;
}
/** draw a head (current material) at p, scale s, turned ry */
export function head(k, p, s = 1, ry = 0, o = {}, h = .0085) { if (k.lod === 2) return; k.at(...p, ry, () => { k.scale(s); if (o.tilt) k.rotX(o.tilt); sculpt(k, headPrims(o), h, { clip: [-.14, -.15, -.15, .14, .17, .15] }); if (o.glasses && k.lod === 0) for (const x of [-.031, .031]) k.tube(Array.from({ length: 11 }, (_, i) => [x + cos(i / 10 * 2 * PI) * .022, .004 + sin(i / 10 * 2 * PI) * .018, .098]), .0022, 5); }); }
/** body joints for a standing 1.8 m person, feet at origin, facing +z; override any of them */
export const stand = (o = {}) => ({ hip: [0, .93, 0], chest: [0, 1.3, 0], neck: [0, 1.52, 0], sL: [.2, 1.43, 0], sR: [-.2, 1.43, 0], eL: [.27, 1.15, -.01], eR: [-.27, 1.15, -.01], hL: [.28, .86, .04], hR: [-.28, .86, .04], kL: [.11, .5, .01], kR: [-.11, .5, .01], fL: [.12, .06, 0], fR: [-.12, .06, 0], ...o });
export function bodyPrims(J, o = {}) {
  const { hip, chest, neck } = J, mid = hip.map((v, i) => (v + chest[i]) / 2), bulk = o.bulk || 1, fold = (x, y, z) => .006 * sin(x * 42 + 3 * sin(y * 9)) * sin(z * 31 + y * 13) + .004 * sin((x + z) * 60 + y * 7);
  const P = [E(chest, [.21 * bulk, .19, .14 * bulk], { k: .06 }), E(mid, [.17 * bulk, .2, .12 * bulk], { k: .08 }), E(hip, [.18 * bulk, .13, .13 * bulk], { k: .06 }), C(J.sL, J.sR, .082 * bulk, .082 * bulk, { k: .08 }), C(chest, neck, .11, .055, { k: .05 })];
  for (const s of ['L', 'R']) { const x = s === 'L' ? .09 : -.09, t = [hip[0] + x, hip[1] - .02, hip[2]], K = J['k' + s], F = J['f' + s];
    P.push(C(t, K, .1 * bulk, .07 * bulk, { f: fold }), C(K, F, .068 * bulk, .052, { f: fold }), E([F[0], F[1] - .02, F[2] + .06], [.055, .042, .13], { k: .015 }));
    P.push(C(J['s' + s], J['e' + s], .078 * bulk, .056 * bulk, { k: .03, f: fold }), C(J['e' + s], J['h' + s], .056 * bulk, .038, { k: .015, f: fold }), E(J['h' + s], [.036, .052, .038], { k: .012 })); }
  if (o.lapel !== false) for (const s of [1, -1]) P.push(C([s * .085, chest[1] + .19, chest[2] + .10], [s * .008, chest[1] - .09, chest[2] + .145], .012, .008, { sub: true, k: .008 }));
  if (o.coat) { const y = o.coat, n = 5, fl = o.flare ?? 1; for (let i = 0; i < n; i++) { const t = i / (n - 1), c = [hip[0], hip[1] + (y - hip[1]) * t, hip[2] - .01]; P.push(E(c, [(.185 + .07 * t * fl) * bulk, (hip[1] - y) / n + .07, (.135 + .06 * t * fl) * bulk], { k: .05, f: (x, yy, z) => .012 * t * sin(Math.atan2(x - c[0], z - c[2]) * 11) })); } P.push(C([0, hip[1] + .02, hip[2] + .2], [0, y - .05, hip[2] + .22], .008, .03, { sub: true, k: .02 })); }
  if (o.dress !== undefined) { const y = o.dress, n = 7; for (let i = 0; i < n; i++) { const t = i / (n - 1), c = [hip[0], hip[1] + .06 + (y - hip[1]) * t, hip[2]]; P.push(E(c, [.17 + .1 * t, (hip[1] - y) / n + .08, .12 + .1 * t], { k: .07, f: (x, yy, z) => .016 * t * sin(Math.atan2(x - c[0], z - c[2]) * 13) })); } }
  return P;
}
/** a whole figure: body, head, and optional hat. o: head options, scale handled by caller */
export function person(k, J, o = {}, h = .026) {
  sculpt(k, [...bodyPrims(J, o), ...(o.extra || [])], h, o.clip ? { clip: o.clip } : {});
  const hp = [J.neck[0], J.neck[1] + .14, J.neck[2] + .015];
  head(k, hp, 1.03, o.turn || 0, o.head || {}, max(.0085, h * .42));
  if (o.hat) k.at(hp[0], hp[1] + .065, hp[2] - .008, o.turn || 0, () => { k.lathe([[.15, -.004], [.15, .008], [.095, .014], [.092, .075], [.075, .105], [0, .095]], { seg: 22 }); k.lathe([[0, -.004], [.15, -.004]], { seg: 22 }); });
}
/** closed irregular rock: rings [[y, [[x,z],...]], ...] with equal point counts, flat facets, noisy */
export function loft(k, rings, { rough = .1, step = .9, groove = 0, vstep = .8, seed = 1, cap = true } = {}) {
  const L = k.lod; step *= [1, 2.2, 6][L]; vstep *= [1, 2, 6][L];
  const base = Kit.ccw(rings[0][1]), flip = Kit.area(rings[0][1]) > 0, R = rings.map(([y, p]) => [y, flip ? p.slice().reverse() : p]), n = base.length, cuts = base.map((a, i) => max(1, Math.round(hypot(base[(i + 1) % n][0] - a[0], base[(i + 1) % n][1] - a[1]) / step)));
  const ring = p => { const o = []; for (let i = 0; i < n; i++) for (let j = 0; j < cuts[i]; j++) { const t = j / cuts[i], a = p[i], b = p[(i + 1) % n]; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return o; };
  const levels = []; for (let s = 0; s < R.length - 1; s++) { const [y0, p0] = R[s], [y1, p1] = R[s + 1], m = max(1, Math.round((y1 - y0) / vstep)); for (let q = s ? 1 : 0; q <= m; q++) { const t = q / m; levels.push([y0 + (y1 - y0) * t, ring(p0.map((a, i) => [a[0] + (p1[i][0] - a[0]) * t, a[1] + (p1[i][1] - a[1]) * t]))]); } }
  const pts = levels.map(([y, p], li) => p.map((a, i) => { const q = p[(i + p.length - 1) % p.length], r = p[(i + 1) % p.length], dx = r[0] - q[0], dz = r[1] - q[1], l = hypot(dx, dz) || 1, top = li === levels.length - 1;
    const off = L === 2 ? 0 : (noise(i, li, seed) - .5) * 2 * rough + (groove && i % 2 ? -groove : 0); return [a[0] - dz / l * off, y + (li && L < 2 ? (noise(i, li, seed + 5) - .5) * (top ? rough * 3 : rough * .8) : 0), a[1] + dx / l * off]; }));
  const col = k._col.slice(), tint = v => { k._col = col.map(c => Math.min(255, Math.round(c * v))); };
  for (let li = 0; li < pts.length - 1; li++) for (let i = 0; i < pts[li].length; i++) { const j = (i + 1) % pts[li].length; tint(.93 + .12 * noise(i, floor(li / 2), seed + 9)); const a = pts[li][i], b = pts[li][j], c = pts[li + 1][j], d = pts[li + 1][i]; k.tri(a, b, c); k.tri(a, c, d); }
  k._col = col; if (cap) { const top = pts[pts.length - 1], cx = top.reduce((s, p) => s + p[0], 0) / top.length, cz = top.reduce((s, p) => s + p[2], 0) / top.length, cy = top.reduce((s, p) => s + p[1], 0) / top.length + rough; for (let i = 0; i < top.length; i++) k.tri(top[i], top[(i + 1) % top.length], [cx, cy, cz]); }
  return k;
}
/** ashlar wall along a polyline: separate blocks, jittered depth and tone, dark joints. h may be fn(distance along)=>height. front face is to the right of travel (+z when travelling +x) */
export function blockWall(k, path, h, t, { course = .62, len = 1.5, jit = .045, gap = .022, seed = 3, cap = .18, base = 0 } = {}) {
  const H = typeof h === 'function' ? h : () => h, col = k._col.slice(); let run = 0;
  for (let s = 0; s < path.length - 1; s++) { const a = path[s], b = path[s + 1], L = hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), r0 = run; run += L;
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ang, () => {
      const nx = k.lod === 2 ? 1 : max(1, Math.round(L / 3)); for (let i = 0; i < nx; i++) { const x = -L / 2 + L * (i + .5) / nx, hh = H(r0 + x + L / 2);
        k._col = col.map(c => Math.round(c * .55)); if (k.lod < 2) k.box(L / nx + .02, hh - base - .05, t - jit * 2 - .08, x, base, 0, 'ud');
        if (k.lod === 2) { k._col = col; k.box(L / nx + .02, hh - base, t, x, base, 0, 'd'); continue; }
        const nc = max(1, Math.round((hh - base - cap) / (course * (k.lod ? 1.8 : 1)))), ch = (hh - base - cap) / nc;
        for (let j = 0; j < nc; j++) { let x0 = -L / 2 + L * i / nx; const x1 = x0 + L / nx; let m = 0; while (x0 < x1 - .01) { let w = len * (.6 + .8 * noise(s * 31 + i, j, m + seed)) * (k.lod ? 2 : 1); if (x1 - x0 - w < .4) w = x1 - x0; const v = .88 + .22 * noise(i + s, j * 7, m * 3 + seed), d = (noise(j, m, i + s + seed) - .5) * 2 * jit; k._col = col.map(c => Math.min(255, Math.round(c * v))); k.box(w - gap, ch - gap, t + d * 2, x0 + w / 2, base + j * ch, 0, ''); x0 += w; m++; } }
        k._col = col.map(c => Math.min(255, Math.round(c * 1.08))); k.box(L / nx + .01, cap, t + .14, x, hh - cap, 0, '');
      } });
  }
  k._col = col; return k;
}

// ---------------------------------------------------------------- the memorial itself
const GRANITE = '#d3ccbf', WALL = '#77786f';
function king(k) {
  k.keep(() => { k.mat('paint', '#cfc7b9'); kingBody(k); });
}
function kingBody(k) {
  // figure in units of a 1.8 m man; scaled 4.3x, emerging from the front of the Stone of Hope
  const J = stand({ sL: [.215, 1.43, 0], sR: [-.215, 1.43, 0], eL: [.275, 1.16, .07], eR: [-.275, 1.16, .07], hL: [-.13, 1.225, .2], hR: [.15, 1.275, .165], kL: [.11, .5, .02], kR: [-.11, .5, .02] });
  sculpt(k, [...bodyPrims(J, { bulk: 1.1, lapel: false }),
    B([0, 1.04, -.005], [.2, .27, .128], .085, { k: .06, f: (x, y, z) => .004 * sin(x * 50 + y * 6) * sin(y * 23) }), B([.11, .74, .005], [.092, .12, .1], .03, { k: .025 }), B([-.11, .74, .005], [.092, .12, .1], .03, { k: .025 }), C([0, .98, .15], [0, .68, .135], .006, .02, { sub: true, k: .012 }),
    C([.115, .86, .02], [.12, .4, .05], .086, .07, { k: .02 }), C([-.115, .86, .02], [-.12, .4, .05], .086, .07, { k: .02 }),
    ...[1, -1].flatMap(q => [C([q * .105, 1.49, .13], [q * .045, 1.33, .2], .014, .006, { k: .004 }), C([q * .105, 1.49, .12], [q * .015, 1.3, .17], .008, .008, { sub: true, k: .004 })]),
    C([-.27, 1.165, .09], [.14, 1.27, .17], .052, .042, { k: .006 }), C([.27, 1.15, .1], [-.13, 1.21, .215], .052, .042, { k: .006 }),
    C([-.17, 1.19, .255], [-.03, 1.25, .245], .024, .024, { k: .004 }), // the rolled speech in his left hand
    B([0, 1.36, .12], [.018, .09, .012], .008, { k: .008 }), C([0, 1.465, .1], [0, 1.45, .12], .024, .018, { k: .005 }),
    ...[.02, .055, .09].map(d => C([.13 + d * .3, 1.305 - d * .6, .2], [.19 + d * .2, 1.29 - d * .7, .15], .009, .009, { k: .003 }))], .0125, { clip: [-.6, .2, -.3, .6, 1.7, .5] });
  head(k, [0, 1.655, .03], 1.08, -.22, { hair: 'short', mustache: true, wide: 1.07 }, .0042);
}
function inscription(k, path, H, quotes, t) {
  // centre of each segment pair gets one quotation on the plaza face
  let run = 0; const seg = []; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], L = hypot(b[0] - a[0], b[1] - a[1]); seg.push({ a, b, L, r: run }); run += L; }
  quotes.forEach((q, i) => { const s = run * (i + .5) / quotes.length, g = seg.find(g => s <= g.r + g.L) || seg.at(-1), u = cl((s - g.r) / g.L, .25, .75), ang = Math.atan2(-(g.b[1] - g.a[1]), g.b[0] - g.a[0]), hh = H(s);
    k.at(g.a[0] + (g.b[0] - g.a[0]) * u, 0, g.a[1] + (g.b[1] - g.a[1]) * u, ang, () => { const size = min(.17, hh * .06), y = min(2.05, hh * .7), z = t / 2 + .1; q.forEach((line, j) => k.at(0, y - j * size * 1.7, z, () => k.text(line, { size, color: '#e8e4d6' }))); });
    k.keep(() => { k.mat('granite', '#62645c').at(g.a[0] + (g.b[0] - g.a[0]) * u, 0, g.a[1] + (g.b[1] - g.a[1]) * u, ang, () => k.box(min(g.L * .9, 6.4), min(1.7, hh - .55), t + .12, 0, max(.12, min(2.05, hh * .7) - 1.35), 0, 'd')); }); });
  return run;
}
export function build(k) {
  const lod = k.lod;
  // Mountain of Despair: two sheer halves with a 4 m passage between them
  k.mat('granite', GRANITE);
  loft(k, [[-1.2, [[-9.2, -13.4], [-.1, -13.4], [-.1, -4], [-4.5, -3.2], [-9.6, -5.2]]], [4, [[-8.4, -12.8], [-.1, -13], [-.1, -4.8], [-4.4, -4.2], [-8.6, -6]]], [8.2, [[-7, -12], [-.1, -12.4], [-.1, -5.9], [-3.8, -5.4], [-7.4, -7]]], [10.9, [[-5.6, -11.3], [-.1, -11.8], [-.1, -6.8], [-3, -6.4], [-5.8, -7.8]]]], { rough: .08, step: .5, groove: .07, vstep: 1.0, seed: 2 });
  loft(k, [[-1.2, [[3.9, -13.4], [11.6, -13], [13.4, -5.4], [8.4, -3.1], [3.9, -4]]], [4, [[3.9, -13], [10.8, -12.4], [12.4, -6], [8.2, -4], [3.9, -4.8]]], [8.2, [[3.9, -12.4], [9.6, -11.8], [11, -7], [7.6, -5.3], [3.9, -5.9]]], [10.4, [[3.9, -11.8], [8.2, -11.2], [9.6, -7.8], [6.8, -6.4], [3.9, -6.8]]]], { rough: .08, step: .5, groove: .07, vstep: 1.0, seed: 11 });
  // Stone of Hope, pushed out of the mountain towards the water and turned a little
  k.at(4.6, 0, 11.8, -.25, () => {
    const q = (hx, z0, z1) => [[-hx, z0], [hx, z0], [hx, z1], [-hx, z1]];
    loft(k, [[-1, q(2.35, -2.8, 1.75)], [3, q(2.22, -2.65, 1.6)], [9.05, q(1.9, -2.35, 1.3)]], { rough: .035, step: .34, groove: .075, vstep: 1.1, seed: 4 });
    k.at(0, 0, 1.75, () => {
      // rough root of the stone around his legs
      k.keep(() => loft(k, [[-1, [[-2.1, -.5], [2.1, -.5], [1.7, .55], [-1.6, .6]]], [1.6, [[-2, -.5], [2, -.5], [1.4, .45], [-1.5, .5]]], [3.3, [[-1.8, -.5], [1.8, -.5], [.8, .08], [-1.0, .15]]]], { rough: .13, step: .4, vstep: .4, seed: 7 }));
      if (lod < 2) k.at(0, .35, -.14, () => { k.scale(4.75); king(k); });
      else { k.ellipsoid(1.15, 2, .65, { y: 5.6, z: .1, seg: 10 }); k.ellipsoid(.45, .6, .45, { y: 8.2, z: .2, seg: 8 }); k.box(1.8, 3.6, .9, 0, 1, 0); }
    });
    // the line from the 1963 speech on the flank, facing the passage side
    k.at(-2.3, 0, -.6, -PI / 2 + .05, () => { k.keep(() => k.mat('granite', '#c4bdb0').box(3.6, 2.2, .12, 0, 3.3, .02)); ['OUT OF THE', 'MOUNTAIN OF DESPAIR,', 'A STONE OF HOPE'].forEach((s, i) => k.at(0, 4.9 - i * .52, .1, () => k.text(s, { size: .27 }))); });
    k.at(0, 0, -2.72, PI, () => { ['OUT OF THE MOUNTAIN', 'OF DESPAIR'].forEach((s, i) => k.at(0, 3.2 - i * .5, .12, () => k.text(s, { size: .22, color: '#6d665a' }))); });
  });
  // Inscription wall: a 137 m crescent in two arms, highest beside the mountain
  k.mat('granite', WALL);
  const left = [[-8.2, -7.6], [-16.4, -7], [-26.3, -4.8], [-36.5, -1.4], [-46, 4.2], [-56, 11.6], [-67, 20], [-74, 21.3], [-78, 18.6]];
  const right = [[11.8, -5.6], [17, -5.6], [27.8, -2.4], [39, 2.8], [50, 10], [57.5, 16.4], [65, 24.5], [74, 37.2], [80, 40.4], [85.5, 39.2]];
  const HL = s => max(1.0, 3.7 - max(0, s - 18) * .045), HR = HL;
  const rev = left.slice().reverse(), lenL = left.slice(1).reduce((s, p, i) => s + hypot(p[0] - left[i][0], p[1] - left[i][1]), 0);
  blockWall(k, rev, s => HL(lenL - s), .85, { course: .75, len: 2.4, jit: .02, gap: .012 });
  blockWall(k, right, HR, .85, { course: .75, len: 2.4, jit: .02, gap: .012, seed: 8 });
  if (lod < 2) {
    inscription(k, rev, s => HL(lenL - s), [['I HAVE THE AUDACITY TO BELIEVE', 'THAT PEOPLES EVERYWHERE CAN HAVE', 'THREE MEALS A DAY FOR THEIR BODIES'], ['IT IS NOT ENOUGH TO SAY', '"WE MUST NOT WAGE WAR."', 'WE MUST CONCENTRATE ON PEACE'], ['WE ARE DETERMINED HERE IN MONTGOMERY', 'TO WORK AND FIGHT UNTIL JUSTICE', 'RUNS DOWN LIKE WATER'], ['DARKNESS CANNOT DRIVE OUT DARKNESS,', 'ONLY LIGHT CAN DO THAT.'], ['INJUSTICE ANYWHERE IS A THREAT', 'TO JUSTICE EVERYWHERE.']], .85);
    inscription(k, right, HR, [['THE ULTIMATE MEASURE OF A MAN', 'IS NOT WHERE HE STANDS IN MOMENTS', 'OF COMFORT AND CONVENIENCE'], ['WE SHALL OVERCOME BECAUSE', 'THE ARC OF THE MORAL UNIVERSE IS LONG,', 'BUT IT BENDS TOWARD JUSTICE.'], ['MAKE A CAREER OF HUMANITY.', 'COMMIT YOURSELF TO THE NOBLE', 'STRUGGLE FOR EQUAL RIGHTS.'], ['I OPPOSE THE WAR IN VIETNAM', 'BECAUSE I LOVE AMERICA.'], ['TRUE PEACE IS NOT MERELY', 'THE ABSENCE OF TENSION:', 'IT IS THE PRESENCE OF JUSTICE.']], .85);
  }
  // low granite edges of the planted terraces behind the wall and along the basin walk
  k.mat('granite', '#aaa79d');
  for (const [p, h] of [[[[-8.2, -8], [-6.3, -41.4], [-9.6, -42.5], [-37.7, -19.4], [-49.5, -11], [-77.7, 8.3], [-80.8, 13], [-78, 18.6]], .75], [[[11.8, -6], [8.3, -10.9], [17.2, -46], [20.5, -47.8], [24, -47.2], [72.6, 16.6], [87.4, 35], [85.5, 39.2]], .75], [[[19.6, 20.4], [18.5, 14], [21.4, 9], [27, 7], [38, 13], [48, 16], [50.3, 21], [46.4, 26], [37, 28], [27, 25.6], [19.6, 20.4]], .55], [[[-3.4, -47], [9, -59.4], [14, -59.6], [18.2, -54], [17, -51.8], [-2.4, -45.8], [-3.4, -47]], .6]]) blockWall(k, p, h, .6, { course: .5, len: 2, jit: .012, cap: .14, base: -1 });
  for (const [x, z] of [[-6, 4], [11, 4], [-4, 19], [12, 19]]) { k.light(x, .2, z, { r: 14 }); }
  for (let i = 0; i < 6; i++) { k.light(-14 - i * 11, .2, -2 + i * i * .7, { r: 7, s: .6 }); k.light(18 + i * 10, .2, 1 + i * i * 1.1, { r: 7, s: .6 }); }
}
