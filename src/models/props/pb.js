// Small modelling helper for street furniture. Y up, +z = front. Colours are sRGB hex; every vertex carries roughness, metalness, an effect kind and a texture mode.
import * as THREE from 'three';
/** effect kinds, see material.js */
export const K = { none: 0, globe: 1, led: 2, red: 3, yellow: 4, green: 5, ped: 6, tens: 7, ones: 8, back: 9, flag: 10, ad: 11, stepDown: 12, stepUp: 13, leaf: 14, lit: 15, tint: 20, bird: 21, wing: 22 };
const M4 = THREE.Matrix4, V3 = THREE.Vector3, TAU = Math.PI * 2, hexc = new Map();
const rgb = h => { let c = hexc.get(h); if (!c) { const n = parseInt(h.slice(1), 16); hexc.set(h, c = [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => v * 0.89 + [24, 28, 32][i] * (1 - v / 255) + v * 0.11 * (v / 255))); } return c; };
export class PB {
  constructor(white) { this.P = []; this.N = []; this.C = []; this.U = []; this.X = []; this.I = []; this.m = new M4(); this.st = []; this.c = rgb('#ffffff'); this.r = 0.6; this.mt = 0; this.kd = 0; this.w = white; }
  /** colour, roughness, metalness, kind */
  mat(hex, r = 0.6, m = 0, k = 0) { this.c = rgb(hex); this.r = r; this.mt = m; this.kd = k; return this; }
  kind(k) { this.kd = k; return this; }
  push() { this.st.push(this.m.clone()); return this; } pop() { this.m = this.st.pop(); return this; }
  move(x, y = 0, z = 0) { this.m.multiply(new M4().makeTranslation(x, y, z)); return this; }
  rx(a) { this.m.multiply(new M4().makeRotationX(a)); return this; } ry(a) { this.m.multiply(new M4().makeRotationY(a)); return this; } rz(a) { this.m.multiply(new M4().makeRotationZ(a)); return this; }
  sc(x, y = x, z = x) { this.m.multiply(new M4().makeScale(x, y, z)); return this; }
  at(x, y, z, ry, fn) { this.push().move(x, y, z); if (ry) this.ry(ry); fn(this); return this.pop(); }
  v(x, y, z, nx, ny, nz, u, v, mode = 0) { const e = this.m.elements, p = this.P; p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    let a = e[0] * nx + e[4] * ny + e[8] * nz, b = e[1] * nx + e[5] * ny + e[9] * nz, c = e[2] * nx + e[6] * ny + e[10] * nz; const l = Math.hypot(a, b, c) || 1; this.N.push(a / l * 127, b / l * 127, c / l * 127, 0);
    this.C.push(this.c[0], this.c[1], this.c[2], 255); if (mode) this.U.push(u, v); else this.U.push(this.w[0], this.w[1]); this.X.push(this.r * 255, this.mt * 255, this.kd, mode); return p.length / 3 - 1; }
  tri(a, b, c) { this.I.push(a, b, c); }
  quad(a, b, c, d, uv, mode = 0) { // a,b,c,d counter-clockwise from the front
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const q = [a, b, c, d].map((p, i) => this.v(...p, ...n, uv ? uv[i][0] : 0, uv ? uv[i][1] : 0, mode)); this.tri(q[0], q[1], q[2]); this.tri(q[0], q[2], q[3]); return this; }
  /** w x h panel centred at x,y facing +z. rect [u,v,w,h] of the atlas, or 'inst' for the per-instance rectangle */
  panel(w, h, x = 0, y = 0, z = 0, rect = 'inst') { const i = rect === 'inst', [u, v, a, b] = i ? [0, 0, 1, 1] : rect; return this.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], [[u, v + b], [u + a, v + b], [u + a, v], [u, v]], i ? 2 : 1); }
  /** box centred in x,z with its base at y. skip faces: u d f b l r */
  box(w, h, d, x = 0, y = 0, z = 0, skip = '') { const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h, s = f => !skip.includes(f);
    if (s('f')) this.quad([a, y, e], [b, y, e], [b, t, e], [a, t, e]); if (s('b')) this.quad([b, y, c], [a, y, c], [a, t, c], [b, t, c]); if (s('r')) this.quad([b, y, e], [b, y, c], [b, t, c], [b, t, e]); if (s('l')) this.quad([a, y, c], [a, y, e], [a, t, e], [a, t, c]); if (s('u')) this.quad([a, t, e], [b, t, e], [b, t, c], [a, t, c]); if (s('d')) this.quad([a, y, c], [b, y, c], [b, y, e], [a, y, e]); return this; }
  /** surface of revolution. prof [[r,y],...] bottom to top. flute: radius ratio of every second vertex. sharp: hard edges between rings */
  lathe(prof, n = 10, { flute = 1, sharp = false, a0 = 0 } = {}) { const rows = [];
    for (let k = 0; k < prof.length; k++) { const [r, y] = prof[k], mk = (nr, ny) => { const row = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * TAU, R = r * (flute !== 1 && i % 2 ? flute : 1); row.push(this.v(Math.sin(a) * R, y, Math.cos(a) * R, Math.sin(a) * nr, ny, Math.cos(a) * nr)); } return row; };
      const nb = (a, b) => { const dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; }; const A = k ? nb(prof[k - 1], prof[k]) : null, B = k < prof.length - 1 ? nb(prof[k], prof[k + 1]) : null;
      if (sharp || (A && B && A[0] * B[0] + A[1] * B[1] < 0.55)) rows.push([A && mk(...A), B && mk(...B)]); else { const q = A && B ? [A[0] + B[0], A[1] + B[1]] : A || B, r_ = mk(...q); rows.push([r_, r_]); } }
    for (let k = 0; k < prof.length - 1; k++) { const a = rows[k][1], b = rows[k + 1][0]; for (let i = 0; i < n; i++) { if (prof[k][0] > 1e-5) this.tri(a[i], a[i + 1], b[i + 1]); if (prof[k + 1][0] > 1e-5) this.tri(a[i], b[i + 1], b[i]); } } return this; }
  cyl(r0, r1, h, x = 0, y = 0, z = 0, n = 8, top = true) { this.push().move(x, y, z); this.lathe(top ? [[r0, 0], [r1, h], [0, h]] : [[r0, 0], [r1, h]], n); return this.pop(); }
  /** rod between two points */
  rod(a, b, r = 0.02, n = 6, r1 = r) { const A = new V3(...a), d = new V3(...b).sub(A), l = d.length(); this.push(); this.m.multiply(new M4().compose(A, new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1))); this.lathe([[r, 0], [r1, l]], n); return this.pop(); }
  /** tube through points */
  tube(pts, r = 0.02, n = 6) { const c = pts.map(p => new V3(...p)), rows = []; let u = null; c.forEach((p, k) => { const t = (c[k + 1] || p).clone().sub(c[k - 1] || p).normalize(); u = u ? u.clone().addScaledVector(t, -u.dot(t)).normalize() : new V3(Math.abs(t.y) > 0.9 ? 1 : 0, Math.abs(t.y) > 0.9 ? 0 : 1, 0).cross(t).normalize(); const w = t.clone().cross(u), R = Array.isArray(r) ? r[k] : r, row = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); row.push(this.v(p.x + q.x * R, p.y + q.y * R, p.z + q.z * R, q.x, q.y, q.z)); } rows.push(row); });
    for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < n; i++) { const a = rows[k], b = rows[k + 1]; this.tri(a[i], a[i + 1], b[i + 1]); this.tri(a[i], b[i + 1], b[i]); } return this; }
  /** multiply vertex colours from vertex index i0 by f(x,y,z) */
  shade(f, i0 = 0) { for (let i = i0; i < this.P.length / 3; i++) { const s = f(this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2]); for (let k = 0; k < 3; k++) this.C[i * 4 + k] = Math.min(255, this.C[i * 4 + k] * s); } return this; }
  get n() { return this.P.length / 3; }
  geometry() { const g = new THREE.BufferGeometry(), n = this.n; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.N), 4, true)); g.setAttribute('col', new THREE.BufferAttribute(new Uint8Array(this.C), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.U), 2)); g.setAttribute('vm', new THREE.BufferAttribute(new Uint8Array(this.X), 4)); g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); return g; }
}
