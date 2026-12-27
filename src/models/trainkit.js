// Tools shared by the files that draw the Metro cars: surface ids, the geometry builder, the fold of the body, windows, lamps, trucks and underfloor.
import * as THREE from 'three';
import { GB } from './gb.js';
import { HW, SECTION, UNDER_TOP, ZF, lean } from './traindims.js';
const { hypot, abs, cos, sin, max, min, PI, sign } = Math;
/** surface ids. 7000: steel frame mask silver doorS cloud of decals. Older: alu aluCab brown door6 frame6 silver6. Inside: wall floor seat light tube led ceil strip carpet shell screen cabin doorIn frameIn lampIn steelIn gloss sign. Shared: rubber under dest head rear marker lamp wheel orange winfar roof */
export const X = { steel: 1, frame: 2, rubber: 3, mask: 4, silver: 5, alu: 6, aluCab: 7, wall: 8, floor: 9, seat: 10, light: 11, tube: 12, under: 13, dest: 14, led: 15, head: 16, rear: 17, doorS: 18, lamp: 19, ceil: 20, strip: 21, wheel: 22, orange: 23, carpet: 24, shell: 25, winfar: 26, roof: 27, brown: 28, screen: 29, cabin: 30, marker: 31, door6: 32, frame6: 33, silver6: 34, doorIn: 35, frameIn: 36, lampIn: 37, coil: 38, steelIn: 39, gloss: 40, sign: 41 };
export const mirror = P => [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
export const rect = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
/** rounded convex polygon, corners as arcs of n steps */
export function round(P, r, n) { const out = [], N = P.length; for (let i = 0; i < N; i++) { const p = P[i], a = P[(i + N - 1) % N], b = P[(i + 1) % N], rr = Array.isArray(r) ? r[i] : r; const la = hypot(a[0] - p[0], a[1] - p[1]), lb = hypot(b[0] - p[0], b[1] - p[1]), A = [p[0] + (a[0] - p[0]) / la * rr, p[1] + (a[1] - p[1]) / la * rr], B = [p[0] + (b[0] - p[0]) / lb * rr, p[1] + (b[1] - p[1]) / lb * rr]; for (let k = 0; k <= n; k++) { const t = k / n, w = .59, u = 1 - t, q = u * u + 2 * u * t * w * 1.2 + t * t; out.push([0, 1].map(j => (u * u * A[j] + 2 * u * t * w * 1.2 * p[j] + t * t * B[j]) / q)); } } return out; }
/** move a closed counter-clockwise ring inwards by d */
export function inset(R, d) { const N = R.length; return R.map((p, i) => { const a = R[(i + N - 1) % N], b = R[(i + 1) % N]; const e = (u, v) => { const l = hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, m = e(a, p), n = e(p, b), x = m[0] + n[0], y = m[1] + n[1], l = x * x + y * y || 1; return [p[0] + x * 2 * d / l, p[1] + y * 2 * d / l]; }); }

export class B extends GB {
  v(x, y, z, nx, ny, nz, u, v) { return super.v(x, y, z, nx, ny, nz, this.uvOn ? u : -1, this.uvOn ? v : -1); }
  /** quad that turns itself towards the hint */
  q(a, b, c, d, h, N) { const e = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const ok = n[0] * h[0] + n[1] * h[1] + n[2] * h[2] >= 0; return ok ? this.quad(a, b, c, d, null, N) : this.quad(a, d, c, b, null, N && [N[0], N[3], N[2], N[1]]); }
  /** polygon with holes; map (a,b) -> xyz, nrm vector or function */
  poly(P, H, map, nrm) { const V2 = q => new THREE.Vector2(q[0], q[1]), all = [P, ...H].flat(), F = THREE.ShapeUtils.triangulateShape(P.map(V2), H.map(h => h.map(V2))), b = this.p.length / 3, fn = typeof nrm === 'function'; for (const q of all) this.v(...map(q[0], q[1]), ...(fn ? nrm(q[0], q[1]) : nrm), 0, 0);
    for (const [i, j, k] of F) { const p = n => this.p.slice((b + n) * 3, (b + n) * 3 + 3), a = p(i), c = p(j), d = p(k), e = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = this.n.slice((b + i) * 3, (b + i) * 3 + 3); const s = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2]; s >= 0 ? this.i.push(b + i, b + j, b + k) : this.i.push(b + i, b + k, b + j); } return this; }
  /** strip between two rings of equal length; the visible side looks along dir and towards the hole */
  band(R, m, S, k, dir, aw = 1) { const N = R.length, c = [0, 0]; for (const p of R) { c[0] += p[0] / N; c[1] += p[1] / N; } const C = m(c[0], c[1]); for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = m(...R[i]), b = m(...R[j]), d = k(...S[i]), e = k(...S[j]); const w = [0, 1, 2].map(t => C[t] - (a[t] + b[t]) / 2), l = hypot(...w) || 1; this.q(a, b, e, d, w.map((v, t) => v / l * .5 * aw + dir[t] * (aw < 0 ? .1 : 1))); } return this; }
  tube(P, r, n = 6) { let R0 = null, N0; for (let i = 0; i < P.length; i++) { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], t = [0, 1, 2].map(k => b[k] - a[k]), l = hypot(...t) || 1; t.forEach((v, k) => t[k] = v / l); const u0 = abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0], dt = u0[0] * t[0] + u0[1] * t[1] + u0[2] * t[2], u = u0.map((v, k) => v - dt * t[k]), lu = hypot(...u); u.forEach((v, k) => u[k] = v / lu); if (N0) { const d2 = N0[0] * t[0] + N0[1] * t[1] + N0[2] * t[2], w = N0.map((v, k) => v - d2 * t[k]), lw = hypot(...w); if (lw > .1) w.forEach((v, k) => u[k] = v / lw); } N0 = u; const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]; const R = Array.from({ length: n }, (_, k) => { const a = k / n * 2 * PI, N = u.map((v, j) => v * cos(a) + w[j] * sin(a)); return { p: P[i].map((v, j) => v + N[j] * r), N }; }); if (R0) for (let k = 0; k < n; k++) { const j = (k + 1) % n; this.q(R0[k].p, R0[j].p, R[j].p, R[k].p, R0[k].N.map((v, q) => v + R0[j].N[q]), [R0[k].N, R0[j].N, R[j].N, R[k].N]); } R0 = R; } return this; }
  /** cylinder along x */
  wheel(x0, x1, y, z, r, n) { for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, b = (k + 1) / n * 2 * PI, p = (x, t) => [x, y + r * sin(t), z + r * cos(t)], N = t => [0, sin(t), cos(t)], d = sign(x1 - x0); this.q(p(x0, a), p(x1, a), p(x1, b), p(x0, b), N((a + b) / 2), [N(a), N(a), N(b), N(b)]); this.q([x1, y, z], p(x1, a), p(x1, b), [x1, y, z], [d, 0, 0], [[d, 0, 0], [d, 0, 0], [d, 0, 0], [d, 0, 0]]); } return this; }
  /** picture from the decal atlas on a plane x = const (facing f*x) or z = const (facing f*z) */
  picX(x, f, z0, z1, y0, y1, uv) { this.uvOn = true; const a = f > 0 ? z1 : z0, b = f > 0 ? z0 : z1; this.quad([x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a], uv); this.uvOn = false; return this; }
  picZ(z, f, x0, x1, y0, y1, uv) { this.uvOn = true; const a = f > 0 ? x0 : x1, b = f > 0 ? x1 : x0, Z = typeof z === 'function' ? z : () => z; this.quad([a, y0, Z(a, y0)], [b, y0, Z(b, y0)], [b, y1, Z(b, y1)], [a, y1, Z(a, y1)], uv); this.uvOn = false; return this; }
  /** four digits of the car number; u = 2 + place, read in the shader */
  number(x, f, z, y, h, w) { for (let k = 0; k < 4; k++) { const a = z - f * (k - 2) * w, b = a - f * w; this.picX(x, f, min(a, b), max(a, b), y, y + h, [2 + (3 - k) + .001, 0, 2 + (3 - k) + .999, 1]); } return this; }
}

/** glazed opening in a side wall, seen from outside: rubber, or a bolted frame when `frame` is a surface id; then the glass. x = depth of the wall, door = 1 for door leaves. Returns nothing: the inside is reveal() in traininside.js */
export function glazing(g, gl, s, R, lod, { x = HW, door = 0, frame = 0 } = {}) {
  const at = d => (z, y) => [s * (x + d), y, z], o = [s, 0, 0];
  if (lod) { g.set(frame || X.rubber, frame ? '#c9cbcc' : '#101010'); const I = inset(R, .05); g.band(R, at(0), I, at(-.012), o); g.set(X.winfar, '#0c0e10').poly(I, [], at(-.012), o); return; }
  let G = R; if (!frame) { G = inset(R, .035); g.set(X.rubber, '#0b0b0c').band(R, at(0), inset(R, .014), at(.008), o).band(inset(R, .014), at(.008), G, at(-.016), o); }
  else { const a = inset(R, .012), b = inset(R, .050), c = inset(R, .062); g.set(X.rubber, '#111214').band(R, at(-.001), a, at(-.001), o); g.set(frame, '#c9cbcc').band(a, at(0), a, at(.008), o, -1).band(a, at(.008), b, at(.008), o).band(b, at(.008), c, at(-.004), o); G = inset(R, .072); g.set(X.rubber, '#0b0b0c').band(c, at(-.004), G, at(-.018), o); }
  gl.set(door ? 1 : 0, '#ffffff').poly(G, [], at(-.018), o);
}
/** outline of a window on the side wall in (z, y) */
export const winRing = (w, lod) => round(rect(w.z0, w.z1, w.y[0], w.y[1]), w.r, lod ? 1 : 5);
/** outline of the window in a door leaf; m = -1 or 1 */
export const leafRing = (T, d, m, lod) => { const c = d + m * T.doorHalf / 2, w = T.leaf; return round(rect(c - w.half, c + w.half, w.y[0], w.y[1]), w.r, lod ? 1 : 5); };
export const area = R => { let a = 0; R.forEach((p, i) => { const q = R[(i + 1) % R.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; };
export const ccw = R => area(R) > 0 ? R : R.slice().reverse();

// front end surface: bowed in plan, slightly raked
/** z of the cab face at (x, y), its normal, and a map (x, y) -> point on it, d behind */
export const P = (x, y) => ZF + .20 * Math.pow(abs(x) / 1.5, 2.3) + max(0, y - .9) * .062, PN = (x, y) => { const e = .01, dx = (P(x + e, y) - P(x - e, y)) / 2 / e, dy = (P(x, y + e) - P(x, y - e)) / 2 / e, l = hypot(dx, dy, 1); return [dx / l, dy / l, -1 / l]; }, on = (d = 0) => (x, y) => [x, y, P(x, y) + d];

/** round lamp on the cab face; k = surface id, ring and rim colours */
export function lamp(g, x, y, r, k, lod, frame, back = 0) {
  const c = [x, y], z = P(x, y), N = lod ? 6 : 16, C = q => Array.from({ length: N }, (_, i) => [c[0] + q * cos(i / N * 2 * PI), c[1] + q * sin(i / N * 2 * PI)]), pl = d => (u, v) => [u, v, z + d], F = [0, 0, -1];
  g.set(frame, r > .09 ? '#8d9092' : '#2b2c2e').band(C(r * 1.18), pl(.03 + back), C(r * 1.14), pl(-.030), F, -1).band(C(r * 1.14), pl(-.030), C(r), pl(-.030), F); g.band(C(r), pl(-.030), C(r * .92), pl(-.012), F);
  g.uvOn = true; g.set(k, '#ffffff'); const b = g.p.length / 3; g.v(c[0], c[1], z - .012, 0, 0, -1, .5, .5); C(r * .92).forEach((p, i) => g.v(p[0], p[1], z - .012, 0, 0, -1, .5 + .5 * cos(i / N * 2 * PI), .5 + .5 * sin(i / N * 2 * PI))); for (let i = 0; i < N; i++) g.i.push(b, b + 1 + (i + 1) % N, b + 1 + i); g.uvOn = false;
}

/** fold the flat shell to the real section: cuts every triangle at the inner points of SECTION, so the crease is a real edge on doors, frames, glass and signs, then moves x and turns the normals */
export function bend(b) {
  const K = SECTION.slice(1, -1).map(s => s[0]), E = 1e-5, n0 = b.p.length / 3, S = { p: b.p, n: b.n, c: b.c, u: b.u, d: b.d }, W = { p: 3, n: 3, c: 4, u: 2, d: 1 }, O = { p: [], n: [], c: [], u: [], d: [] }, I = [], seen = new Map(), knots = [-1e3, ...K, 1e3];
  const slope = knots.slice(1).map((k, i) => { const lo = max(knots[i], SECTION[0][0]), hi = min(k, SECTION.at(-1)[0]); return hi > lo ? (lean(hi - E) - lean(lo + E)) / (hi - lo - 2 * E) : 0; });
  const put = (v, s) => { const key = v.key + '|' + s; let i = seen.get(key); if (i !== undefined) return i; i = O.p.length / 3; seen.set(key, i); for (const k in W) for (let j = 0; j < W[k]; j++) { const a = S[k][v.a * W[k] + j]; O[k].push(v.t ? k === 'd' ? a : a + (S[k][v.b * W[k] + j] - a) * v.t : a); }
    const x = O.p[i * 3], y = O.p[i * 3 + 1], f = lean(y), q = y <= SECTION[0][0] || y >= SECTION.at(-1)[0] + E ? 0 : slope[s], nx = O.n[i * 3], ny = f * O.n[i * 3 + 1] - x * q * nx, nz = f * O.n[i * 3 + 2], l = hypot(nx, ny, nz) || 1; O.p[i * 3] = x * f; O.n[i * 3] = nx / l; O.n[i * 3 + 1] = ny / l; O.n[i * 3 + 2] = nz / l; return i; };
  const Y = v => S.p[v.a * 3 + 1] + (v.t ? (S.p[v.b * 3 + 1] - S.p[v.a * 3 + 1]) * v.t : 0);
  for (let t = 0; t < b.i.length; t += 3) {
    let T = [0, 1, 2].map(k => ({ a: b.i[t + k], t: 0, key: b.i[t + k] })); const y = T.map(Y), lo = min(...y), hi = max(...y);
    for (let s = 0; s < knots.length - 1; s++) { const a = knots[s], c = knots[s + 1]; if (hi <= a + E && !(hi === lo && abs(hi - a) <= E && s === 0) || lo >= c - E) continue;
      let R = T; for (const [k, up] of [[a, 1], [c, -1]]) { if (up > 0 ? lo >= k - E : hi <= k + E) continue; const Q = []; for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length], dp = (Y(p) - k) * up, dq = (Y(q) - k) * up; if (dp >= -E) Q.push(p); if (dp > E && dq < -E || dp < -E && dq > E) Q.push(cross(p, q, k)); } R = Q; }
      const id = R.map(v => put(v, s)); for (let i = 1; i + 1 < id.length; i++) I.push(id[0], id[i], id[i + 1]); if (hi === lo) break; }
  }
  /** point at height k on the edge p-q; p and q lie on one edge of the source triangle */
  function cross(p, q, k) { const A = p.t ? [p.a, p.b] : [p.a], B = q.t ? [q.a, q.b] : [q.a], e = [...new Set([...A, ...B])]; let a, c; if (e.length === 2) [a, c] = e; else { /* chord of an earlier cut cannot cross another level */ [a, c] = [p.a, q.a]; } if (a > c) [a, c] = [c, a]; const ya = S.p[a * 3 + 1], yc = S.p[c * 3 + 1], t = (k - ya) / (yc - ya); return { a, b: c, t, key: a + '_' + c + '@' + k }; }
  Object.assign(b, O); b.i = I; return b;
}

/** trucks and boxes under the floor, the same for both types; true x */
export function trucks(g, lod) {
  const n = lod ? 9 : 22; for (const c of [-7.9, 7.9]) { for (const s of [-1, 1]) { g.set(X.under, '#2b2c2f'); g.box(s * .98, .40, c - 1.45, s * 1.13, .60, c + 1.45); if (!lod) { g.box(s * .99, .30, c - .42, s * 1.15, .64, c + .42).box(s * .60, .52, c - .30, s * 1.10, .80, c + .30); g.set(X.under, '#17181a').wheel(s * .86, s * 1.10, .74, c, .24, 14); }
      for (const a of [-1.115, 1.115]) { g.set(X.wheel, '#8b8783').wheel(s * .68, s * .80, .355, c + a, .355, n); if (!lod) { g.set(X.under, '#3a3530').wheel(s * .78, s * .815, .355, c + a, .27, n).wheel(s * .8, s * .845, .355, c + a, .11, 10); g.set(X.under, '#303236').box(s * .98, .22, c + a - .17, s * 1.17, .50, c + a + .17); } }
      if (!lod) { g.set(X.under, '#6d5a3c').box(s * 1.13, .25, c - .5, s * 1.18, .36, c + .5); g.set(X.under, '#51463a').box(s * 1.18, .16, c - .16, s * 1.44, .20, c + .16).box(s * 1.18, .20, c - .05, s * 1.24, .34, c + .05); } }
    if (!lod) { g.set(X.under, '#26272a').wheel(-.68, .68, .355, c - 1.115, .085, 8).wheel(-.68, .68, .355, c + 1.115, .085, 8).box(-.95, .34, c - .2, .95, .58, c + .2).box(-.45, .24, c - .9, .45, .52, c - .5).box(-.45, .24, c + .5, .45, .52, c + .9); } }
  // boxes under the floor
  for (const s of [-1, 1]) for (const [a, b, y, col] of [[-6.1, -4.7, .24, '#3b3d40'], [-4.5, -2.5, .20, '#2a2c2e'], [-2.3, -1.5, .27, '#6b6d6f'], [-1.3, .7, .18, '#313336'], [.9, 1.9, .24, '#54402e'], [2.1, 4.1, .20, '#2e3033'], [4.3, 5.3, .28, '#707274'], [5.4, 6.1, .25, '#36383b']]) { const m = s > 0 ? 1 : -1; g.set(X.under, col).box(s * .32, y, min(a * m, b * m), s * 1.40, UNDER_TOP, max(a * m, b * m), 'Y'); }
}
/** coupler and hose under the cab; true x */
export function coupler(g, lod) { g.set(X.under, '#4b4d50').box(-.17, .26, ZF - .34, .17, .56, ZF - .06).box(-.09, .32, ZF - .1, .09, .5, ZF + .9); g.set(X.orange, '#d9780f').box(-.35, .24, ZF - .30, -.22, .58, ZF - .10).box(.22, .24, ZF - .30, .35, .58, ZF - .10); if (lod) return; g.tube([[-.02, .30, ZF - .34], [-.05, .20, ZF - .42], [-.12, .10, ZF - .46]], .022, 6); g.set(X.wheel, '#8b8d90'); for (const x of [-.09, .09]) g.box(x - .045, .33, ZF - .37, x + .045, .49, ZF - .34); }
