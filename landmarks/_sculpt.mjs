// Sculpting by distance fields, for statues. A Sculpt collects soft shapes (muscles, folds, locks of hair); emit() turns them into one smooth, thinned-out skin
// with patina painted per vertex, and writes it into the kit. Runs only when landmarks are baked.
import { Matrix4, Vector3, Color } from 'three';
const { min, max, abs, sqrt, hypot, floor, ceil, sin, cos } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const mix = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** smooth curve through points, n steps per span */
export const spline = (P, n = 4) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } o.push(P[P.length - 1].slice()); return o; };
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0); return min(a, b) - h * h / (4 * k); }, smax = (a, b, k) => -smin(-a, -b, k);

export class Sculpt {
  constructor() { this.L = []; this.m = new Matrix4(); this.st = []; this.k = .03; this.focus = []; }
  /** keep more triangles inside this ball: faces, hands */
  mind(p, r, w = 6) { this.focus.push([...this.P(p), r * this.s, w]); return this; }
  at(x, y, z, rx, ry, rz, fn) { if (typeof rx === 'function') { fn = rx; rx = ry = rz = 0; } this.st.push(this.m.clone()); this.m.multiply(new Matrix4().makeTranslation(x, y, z)); if (ry) this.m.multiply(new Matrix4().makeRotationY(ry)); if (rx) this.m.multiply(new Matrix4().makeRotationX(rx)); if (rz) this.m.multiply(new Matrix4().makeRotationZ(rz)); fn(this); this.m = this.st.pop(); return this; }
  scaled(s, fn) { this.st.push(this.m.clone()); this.m.multiply(new Matrix4().makeScale(s, s, s)); const k0 = this.k; fn(this); this.k = k0; this.m = this.st.pop(); return this; }
  get s() { const e = this.m.elements; return hypot(e[0], e[1], e[2]); }
  P(p) { const v = new Vector3(...p).applyMatrix4(this.m); return [v.x, v.y, v.z]; }
  push(o) { this.L.push(o); return this; }
  /** round cone from a to b */
  cap(a, b, r0, r1 = r0, k = this.k, sub) { const s = this.s; a = this.P(a); b = this.P(b); r0 *= s; r1 *= s; k *= s; const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz || 1e-9; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    return this.push({ k, sub, c, R: sqrt(l2) / 2 + max(r0, r1), f: (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / l2, 0, 1), dx = px - bx * t, dy = py - by * t, dz = pz - bz * t; return sqrt(dx * dx + dy * dy + dz * dz) - (r0 + (r1 - r0) * t); } }); }
  /** tapered rope through points; r a number or a list. One shape, so it does not swell where its pieces meet */
  rope(pts, r, k = this.k, n = 4) { const q = spline(pts, n), R = i => { if (!Array.isArray(r)) return r; const t = i / (q.length - 1) * (r.length - 1), j = min(r.length - 2, floor(t)); return mix(r[j], r[j + 1], t - j); }, m = this.L.length; for (let i = 0; i < q.length - 1; i++) this.cap(q[i], q[i + 1], R(i), R(i + 1), k); const G = this.L.splice(m), c = [0, 1, 2].map(i => (min(...G.map(o => o.c[i] - o.R)) + max(...G.map(o => o.c[i] + o.R))) / 2), W = max(...G.map(o => hypot(o.c[0] - c[0], o.c[1] - c[1], o.c[2] - c[2]) + o.R)), F = G.map(o => o.f), N = F.length; return this.push({ k: G[0].k, c, R: W, f: (x, y, z) => { let d = 1e3; for (let i = 0; i < N; i++) { const v = F[i](x, y, z); if (v < d) d = v; } return d; } }); }
  local() { const inv = this.m.clone().invert().elements.slice(), s = this.s; return { s, T: (x, y, z) => [inv[0] * x + inv[4] * y + inv[8] * z + inv[12], inv[1] * x + inv[5] * y + inv[9] * z + inv[13], inv[2] * x + inv[6] * y + inv[10] * z + inv[14]] }; }
  prim(f, c, R, k = this.k, sub) { const { s, T } = this.local(); return this.push({ k: k * s, sub, c: this.P(c), R: R * s, f: (x, y, z) => { const p = T(x, y, z); return f(p[0], p[1], p[2]) * s; } }); }
  ell(x, y, z, rx, ry, rz, k = this.k, sub) { return this.prim((px, py, pz) => { px -= x; py -= y; pz -= z; const a = px / rx, b = py / ry, c = pz / rz, k0 = sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = sqrt(d * d + e * e + f * f); return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1; }, [x, y, z], max(rx, ry, rz), k, sub); }
  ball(p, r, k = this.k, sub) { return this.ell(p[0], p[1], p[2], r, r, r, k, sub); }
  /** rounded box, centred */
  box(x, y, z, hx, hy, hz, r = .01, k = this.k, sub) { return this.prim((px, py, pz) => { const a = abs(px - x) - hx + r, b = abs(py - y) - hy + r, c = abs(pz - z) - hz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; }, [x, y, z], hypot(hx, hy, hz), k, sub); }
  /** upright frustum y0..y1, elliptical by ez */
  drum(x, z, y0, y1, r0, r1, k = this.k, ez = 1, sub) { const h = (y1 - y0) / 2, cy = (y0 + y1) / 2; return this.prim((px, py, pz) => { const q = hypot(px - x, (pz - z) / ez), t = clamp((py - y0) / (y1 - y0), 0, 1), a = (q - mix(r0, r1, t)) * min(1, ez), b = abs(py - cy) - h; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0); }, [x, cy, z], hypot(h, max(r0, r1) * max(1, ez)), k, sub); }
  /** surface of revolution-ish cloth: profile [[r,y]...] with folds n deep a, squashed ez, open by arc. thin wall t */
  skirt(prof, { n = 14, a = .02, ez = .8, t = .012, k = this.k, fill = true, ph = 0, cut } = {}) { const y0 = prof[0][1], y1 = prof[prof.length - 1][1], R = max(...prof.map(p => p[0])) + a; const rad = y => { if (y <= y0) return prof[0][0]; for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) return mix(prof[i - 1][0], prof[i][0], (y - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1])); return prof[prof.length - 1][0]; };
    return this.prim((x, y, z) => { const q = hypot(x, z / ez), g = Math.atan2(x, z / ez), w = clamp((y1 - y) / (y1 - y0), 0, 1), r = rad(y) + a * w * (sin(g * n + ph + 2 * w) * .7 + sin(g * (n * .55 | 0) + 1.7 * ph) * .5); let d = (q - r) * .8 * min(1, ez + .1); if (!fill) d = max(d, -(d + t * 2)); d = max(d, y - y1, y0 - y); if (cut) d = max(d, cut(x, y, z)); return d; }, [0, (y0 + y1) / 2, 0], hypot(R * max(1, ez), (y1 - y0) / 2), k); }
  /** layer lying `off` proud of everything sculpted so far, inside region(x,y,z)<0 (local space) with bounding ball c, R */
  shell(off, region, c, R, k = .006, only) { const base = (only || this.L).slice(), { s, T } = this.local(), wc = this.P(c), wR = R * s, near = base.filter(o => hypot(o.c[0] - wc[0], o.c[1] - wc[1], o.c[2] - wc[2]) < o.R + wR + .1); off *= s; return this.push({ k: k * s, c: wc, R: wR, f: (x, y, z) => { const p = T(x, y, z), b = region(p[0], p[1], p[2]) * s; if (b > .1) return b; return max(field(near, x, y, z) - off, b); } }); }
  mark() { return this.L.length; } since(i) { return this.L.slice(i); }
}
function field(L, x, y, z) { let d = 1e3; for (let i = 0; i < L.length; i++) { const o = L[i], v = o.f(x, y, z); if (o.sub) d = smax(d, -v, o.k || .004); else d = o.k > 1e-6 ? smin(d, v, o.k) : min(d, v); } return d; }

/** skin of the field on a grid of `cell`; returns {V:[x,y,z...], F:[a,b,c...]} */
export function skin(L, cell) {
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const o of L) if (!o.sub) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], o.c[i] - o.R); hi[i] = max(hi[i], o.c[i] + o.R); }
  lo = lo.map(v => v - cell * 2.3); const n = hi.map((v, i) => ceil((v + cell * 2 - lo[i]) / cell) + 1), [nx, ny, nz] = n, G = new Float32Array(nx * ny * nz).fill(9), B = 8, id = (i, j, k) => i + nx * (j + ny * k);
  const hb = B * cell / 2 * 1.7321, kmax = max(.03, ...L.map(o => o.k || 0)), cutR = kmax + cell * 2;
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) { const cx = lo[0] + (bi + B / 2) * cell, cy = lo[1] + (bj + B / 2) * cell, cz = lo[2] + (bk + B / 2) * cell; const S = L.filter(o => { const q = hypot(o.c[0] - cx, o.c[1] - cy, o.c[2] - cz) - o.R - hb; if (q > cutR) return false; return o.sub || o.f(cx, cy, cz) - hb * 1.25 < cutR; }); if (!S.some(o => !o.sub)) continue;
    for (let k = bk; k < min(nz, bk + B); k++) for (let j = bj; j < min(ny, bj + B); j++) for (let i = bi; i < min(nx, bi + B); i++) G[id(i, j, k)] = field(S, lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell); }
  const V = [], F = [], cellV = new Int32Array(nx * ny * nz).fill(-1), E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], g = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0; for (let c = 0; c < 8; c++) { g[c] = G[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (g[c] < 0) m |= 1 << c; } if (!m || m === 255) continue; let x = 0, y = 0, z = 0, q = 0; for (const [a, b] of E) { if ((g[a] < 0) === (g[b] < 0)) continue; const t = g[a] / (g[a] - g[b]); x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); q++; } cellV[id(i, j, k)] = V.length / 3; V.push(lo[0] + (i + x / q) * cell, lo[1] + (j + y / q) * cell, lo[2] + (k + z / q) * cell); }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) F.push(a, c, b, a, d, c); else F.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = G[id(i, j, k)] < 0;
    if (o !== G[id(i + 1, j, k)] < 0) quad(cellV[id(i, j - 1, k - 1)], cellV[id(i, j, k - 1)], cellV[id(i, j, k)], cellV[id(i, j - 1, k)], !o);
    if (o !== G[id(i, j + 1, k)] < 0) quad(cellV[id(i - 1, j, k - 1)], cellV[id(i - 1, j, k)], cellV[id(i, j, k)], cellV[id(i, j, k - 1)], !o);
    if (o !== G[id(i, j, k + 1)] < 0) quad(cellV[id(i - 1, j - 1, k)], cellV[id(i, j - 1, k)], cellV[id(i, j, k)], cellV[id(i - 1, j, k)], !o); }
  return { V, F };
}
/** quadric thinning to about `target` triangles (edge collapse in passes with a rising error limit) */
export function thin(V, F, target, focus = []) {
  let nt = F.length / 3; if (nt <= target) return { V, F }; const nv = V.length / 3, Q = new Float64Array(nv * 10), T = Int32Array.from(F), dead = new Uint8Array(nt); V = Float64Array.from(V);
  const N = (a, b, c) => { const ux = V[b * 3] - V[a * 3], uy = V[b * 3 + 1] - V[a * 3 + 1], uz = V[b * 3 + 2] - V[a * 3 + 2], vx = V[c * 3] - V[a * 3], vy = V[c * 3 + 1] - V[a * 3 + 1], vz = V[c * 3 + 2] - V[a * 3 + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hypot(x, y, z); return l < 1e-12 ? [0, 0, 0, 0] : [x / l, y / l, z / l, l]; };
  for (let t = 0; t < nt; t++) { const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2], [x, y, z, w] = N(a, b, c), d = -(x * V[a * 3] + y * V[a * 3 + 1] + z * V[a * 3 + 2]), q = [x * x, x * y, x * z, x * d, y * y, y * z, y * d, z * z, z * d, d * d]; let m = w; for (const f of focus) if (hypot(V[a * 3] - f[0], V[a * 3 + 1] - f[1], V[a * 3 + 2] - f[2]) < f[3]) { m *= f[4]; break; } for (const v of [a, b, c]) for (let i = 0; i < 10; i++) Q[v * 10 + i] += q[i] * m; }
  const err = (a, b, x, y, z) => { const q = i => Q[a * 10 + i] + Q[b * 10 + i]; return q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9); };
  const best = (a, b) => { const A = [V[a * 3], V[a * 3 + 1], V[a * 3 + 2]], B = [V[b * 3], V[b * 3 + 1], V[b * 3 + 2]], M = lerp3(A, B, .5); let r = null; for (const p of [M, A, B]) { const e = err(a, b, ...p) + (p === M ? 0 : 1e-12); if (!r || e < r[0]) r = [e, p]; } const l = (A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2 + (A[2] - B[2]) ** 2; r[0] = max(r[0], 0) + l * l * 2e-3; return r; };
  for (let pass = 0; pass < 60 && nt > target; pass++) {
    const adj = Array.from({ length: nv }, () => null), edges = []; for (let t = 0; t < dead.length; t++) if (!dead[t]) for (let c = 0; c < 3; c++) { const a = T[t * 3 + c], b = T[t * 3 + (c + 1) % 3]; (adj[a] ||= []).push(t); if (a < b) edges.push([a, b]); }
    const C = edges.map(([a, b]) => { const r = best(a, b); return [r[0], a, b, r[1]]; }).sort((p, q) => p[0] - q[0]), lock = new Uint8Array(nv); let done = 0; const lim = C[floor(C.length * .3)][0];
    for (const [e, a, b, p] of C) { if (e > lim || nt <= target) break; if (lock[a] || lock[b]) continue; const A = adj[a], B = adj[b]; if (A.length + B.length > 18) continue; /* link condition */ const na = new Set(), shared = new Set(); for (const t of A) for (let c = 0; c < 3; c++) na.add(T[t * 3 + c]); for (const t of B) for (let c = 0; c < 3; c++) { const v = T[t * 3 + c]; if (v !== a && v !== b && na.has(v)) shared.add(v); } if (shared.size !== 2) continue;
      let ok = true; const old = [V[a * 3], V[a * 3 + 1], V[a * 3 + 2], V[b * 3], V[b * 3 + 1], V[b * 3 + 2]], live = []; for (const [S, o] of [[A, b], [B, a]]) for (const t of S) { const q = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]; if (q.includes(o)) continue; live.push([q, N(...q)]); } V[a * 3] = V[b * 3] = p[0]; V[a * 3 + 1] = V[b * 3 + 1] = p[1]; V[a * 3 + 2] = V[b * 3 + 2] = p[2]; for (const [q, n0] of live) { const n1 = N(...q); if (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] < .35) { ok = false; break; } } if (!ok) { V.set(old.slice(0, 3), a * 3); V.set(old.slice(3), b * 3); continue; }
      for (const t of B) { let has = false; for (let c = 0; c < 3; c++) if (T[t * 3 + c] === a) has = true; if (has) { dead[t] = 1; nt--; } else for (let c = 0; c < 3; c++) if (T[t * 3 + c] === b) T[t * 3 + c] = a; } for (let i = 0; i < 10; i++) Q[a * 10 + i] += Q[b * 10 + i]; for (const v of na) lock[v] = 1; for (const v of shared) lock[v] = 1; for (const t of B) for (let c = 0; c < 3; c++) lock[T[t * 3 + c]] = 1; lock[a] = lock[b] = 1; done++; }
    if (!done) break; }
  const out = []; for (let t = 0; t < dead.length; t++) if (!dead[t]) out.push(T[t * 3], T[t * 3 + 1], T[t * 3 + 2]); return { V: Array.from(V), F: out };
}
const h1 = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
export const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const q = (a, b, c) => h1(i + a, j + b, k + c); return mix(mix(mix(q(0, 0, 0), q(1, 0, 0), u), mix(q(0, 1, 0), q(1, 1, 0), u), v), mix(mix(q(0, 0, 1), q(1, 0, 1), u), mix(q(0, 1, 1), q(1, 1, 1), u), v), w); };
const lin = h => { const c = new Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };
/** Weathering colours: base metal, hollow (dirt in the folds), rain (what upward faces and streaks turn to), amount 0..1 */
export const PATINA = {
  dark: { mat: 'bronze', base: '#6f6a52', hollow: '#23241c', rain: '#8ea08a', amt: .45 }, green: { mat: 'bronze', base: '#7b8a72', hollow: '#2b3329', rain: '#a4c4b0', amt: .8 }, brown: { mat: 'bronze', base: '#7a6243', hollow: '#2a2117', rain: '#97917a', amt: .35 },
  new: { mat: 'bronze', base: '#a5875a', hollow: '#3a2c1c', rain: '#b79f74', amt: .3 }, marble: { mat: 'paint', base: '#dedacf', hollow: '#8f897c', rain: '#e9e6dd', amt: .5 }, stone: { mat: 'paint', base: '#b9b4a8', hollow: '#77726a', rain: '#c9c5ba', amt: .5 }, gold: { mat: 'gold', base: '#e0b04c', hollow: '#7a5518', rain: '#ecc468', amt: .2 } };
const cache = new Map();
/** Skin the sculpt and write it into the kit at the kit's current transform. tris = triangles at the finest level. */
export function emit(k, S, { cell = .02, tris = 8000, patina = PATINA.dark, solid = false } = {}) {
  const L = S.L, lv = k.lod, c = cell * [1, 1.6, 3.2][lv], tgt = tris * [1, .22, .035][lv]; let { V, F } = skin(L, c); ({ V, F } = thin(V, F, max(120, tgt), S.focus));
  const B = 8 * c, bins = new Map(); // nearby shapes for quick normals
  const near = (x, y, z) => { const i = floor(x / B), j = floor(y / B), q = floor(z / B), key = i + ',' + j + ',' + q; let r = bins.get(key); if (!r) { const X = (i + .5) * B, Y = (j + .5) * B, Z = (q + .5) * B; r = L.filter(o => hypot(o.c[0] - X, o.c[1] - Y, o.c[2] - Z) - o.R < B + .22); bins.set(key, r); } return r; };
  const e = max(.004, c * .3), used = new Map(), N = {}, C = {}, base = lin(patina.base), hol = lin(patina.hollow), rain = lin(patina.rain); const col = [];
  for (const v of F) if (!used.has(v)) { let x = V[v * 3], y = V[v * 3 + 1], z = V[v * 3 + 2]; const R = near(x, y, z); let nx, ny, nz; for (let it = 0; it < 3; it++) { const d = field(R, x, y, z); nx = field(R, x + e, y, z) - field(R, x - e, y, z); ny = field(R, x, y + e, z) - field(R, x, y - e, z); nz = field(R, x, y, z + e) - field(R, x, y, z - e); const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (it < 2) { const m = clamp(d, -c * .5, c * .5); x -= nx * m; y -= ny * m; z -= nz * m; } }
    V[v * 3] = x; V[v * 3 + 1] = y; V[v * 3 + 2] = z; let ao = 0; for (const h of [.02, .06, .15]) ao += clamp(field(R, x + nx * h, y + ny * h, z + nz * h) / h, 0, 1) / 3; ao = clamp(ao * 1.15 - .1, 0, 1);
    const st = noise(x * 13, y * 1.6, z * 13), bl = noise(x * 4 + 9, y * 4, z * 4), up = clamp(ny * 1.1 + .15, 0, 1), w = clamp(patina.amt * (up * .8 + (st - .45) * 1.1 * (1 - abs(ny)) + (bl - .5) * .5), 0, 1); const q = []; for (let i = 0; i < 3; i++) q.push(clamp(Math.round(mix(hol[i], mix(base[i], rain[i], w), ao * ao * (3 - 2 * ao)) * (.94 + .12 * bl)), 0, 255)); used.set(v, 1); N[v] = [nx, ny, nz]; C[v] = q; }
  k.keep(() => { k.mat(patina.mat, patina.base).solid(solid); const p3 = v => [V[v * 3], V[v * 3 + 1], V[v * 3 + 2]]; for (let t = 0; t < F.length; t += 3) { const a = F[t], b = F[t + 1], c2 = F[t + 2], n0 = k.S.length; k.tri(p3(a), p3(b), p3(c2), null, [N[a], N[b], N[c2]]); if (k.S.length > n0) { const o = k.C.length - 12, det = k.m.determinant() < 0, vs = det ? [a, c2, b] : [a, b, c2]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) k.C[o + i * 4 + j] = C[vs[i]][j]; } } });
  return F.length / 3;
}
