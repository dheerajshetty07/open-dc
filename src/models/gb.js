// Tiny merged-geometry builder used by the Metro: flat quads with colour, material id and metre uvs.
import * as THREE from 'three';
const C = new THREE.Color();
export class GB {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.d = []; this.col = [255, 255, 255]; this.m = 0; this.door = 0; }
  set(m, hex) { this.m = m; if (hex) { C.set(hex); this.col = [C.r, C.g, C.b].map(v => Math.round(Math.sqrt(v) * 255)); } return this; } // colour stored as sqrt(linear)
  v(x, y, z, nx, ny, nz, u, v) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(...this.col, this.m); this.u.push(u, v); this.d.push(this.door); return this.p.length / 3 - 1; }
  /** quad a,b,c,d counter-clockwise seen from the front; uv: [u0,v0,u1,v1] maps a->(u0,v0) c->(u1,v1), else metres */
  quad(a, b, c, d, uv, nrm) {
    let nx, ny, nz; if (nrm) [nx, ny, nz] = nrm; else { const e = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]; nx = e[1] * f[2] - e[2] * f[1]; ny = e[2] * f[0] - e[0] * f[2]; nz = e[0] * f[1] - e[1] * f[0]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; }
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), U = uv ? null : ay > ax && ay > az ? q => [q[0], q[2]] : ax > az ? q => [q[2], q[1]] : q => [q[0], q[1]];
    const uvs = uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] : [U(a), U(b), U(c), U(d)]; const N = Array.isArray(nrm?.[0]) ? nrm : null;
    const k = [a, b, c, d].map((q, j) => N ? this.v(...q, ...N[j], ...uvs[j]) : this.v(...q, nx, ny, nz, ...uvs[j])); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); return this;
  }
  /** skip: string of faces to leave out from 'xXyYzZ' (lower = min side) */
  box(x0, y0, z0, x1, y1, z1, skip = '') {
    if (x1 < x0) [x0, x1] = [x1, x0]; if (y1 < y0) [y0, y1] = [y1, y0]; if (z1 < z0) [z0, z1] = [z1, z0];
    if (!skip.includes('Y')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); if (!skip.includes('y')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    if (!skip.includes('Z')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); if (!skip.includes('z')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    if (!skip.includes('X')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); if (!skip.includes('x')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); return this;
  }
  /** extrude an open polyline [[x,y]..] along z; the front is on the left of the direction of travel when looking towards -z. smooth: averaged normals */
  sweep(P, z0, z1, smooth, closed) {
    const n = P.length, N = []; for (let i = 0; i < n - 1; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy) || 1; N.push([-dy / l, dx / l, 0]); }
    for (let i = 0; i < n - 1; i++) { let a = N[i], b = N[i]; if (smooth) { const p = N[i - 1] || (closed ? N[n - 2] : N[i]), q = N[i + 1] || (closed ? N[0] : N[i]); const m = (s, t) => { const x = s[0] + t[0], y = s[1] + t[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, 0]; }; a = m(p, N[i]); b = m(q, N[i]); }
      this.quad([...P[i], z0], [...P[i], z1], [...P[i + 1], z1], [...P[i + 1], z0], null, smooth ? [a, a, b, b] : N[i]); } return this;
  }
  cyl(x, y0, y1, z, r, n = 12, r1 = r, cap = true) {
    for (let k = 0; k < n; k++) { const a = k / n * 6.28318, b = (k + 1) / n * 6.28318, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); this.quad([x + ca * r, y0, z - sa * r], [x + cb * r, y0, z - sb * r], [x + cb * r1, y1, z - sb * r1], [x + ca * r1, y1, z - sa * r1], null, [[ca, 0, -sa], [cb, 0, -sb], [cb, 0, -sb], [ca, 0, -sa]]);
      if (cap) this.quad([x, y1, z], [x + ca * r1, y1, z - sa * r1], [x + cb * r1, y1, z - sb * r1], [x, y1, z], null, [0, 1, 0]); } return this;
  }
  /** box beam between two points, w wide, h high */
  beam(a, b, w, h) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), f = d.map(v => v / l); let s = Math.abs(f[1]) > .99 ? [1, 0, 0] : [-f[2], 0, f[0]]; const sl = Math.hypot(...s); s = s.map(v => v / sl * w / 2); const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]], ul = Math.hypot(...u); const t = u.map(v => v / ul * h / 2);
    const q = (e, i, j) => [e[0] + s[0] * i + t[0] * j, e[1] + s[1] * i + t[1] * j, e[2] + s[2] * i + t[2] * j];
    this.quad(q(a, 1, 1), q(b, 1, 1), q(b, -1, 1), q(a, -1, 1)); this.quad(q(a, -1, -1), q(b, -1, -1), q(b, 1, -1), q(a, 1, -1)); this.quad(q(a, 1, -1), q(b, 1, -1), q(b, 1, 1), q(a, 1, 1)); this.quad(q(a, -1, 1), q(b, -1, 1), q(b, -1, -1), q(a, -1, -1)); this.quad(q(a, -1, -1), q(a, 1, -1), q(a, 1, 1), q(a, -1, 1)); this.quad(q(b, 1, -1), q(b, -1, -1), q(b, -1, 1), q(b, 1, 1)); return this;
  }
  /** triangulated flat shape with holes in the plane z = const, facing sgn*z */
  plate(outer, holes, z, sgn) {
    const s = new THREE.Shape(outer.map(p => new THREE.Vector2(...p))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p)))); const g = new THREE.ShapeGeometry(s, 1), P = g.attributes.position, b = this.p.length / 3;
    for (let k = 0; k < P.count; k++) this.v(P.getX(k), P.getY(k), z, 0, 0, sgn, P.getX(k), P.getY(k)); const I = g.index.array; for (let k = 0; k < I.length; k += 3) sgn > 0 ? this.i.push(b + I[k], b + I[k + 1], b + I[k + 2]) : this.i.push(b + I[k], b + I[k + 2], b + I[k + 1]); g.dispose(); return this;
  }
  get tris() { return this.i.length / 3; }
  build(extra) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Int8BufferAttribute(new Int8Array(this.n.map(v => Math.round(v * 127))), 3, true)); g.setAttribute('cm', new THREE.Uint8BufferAttribute(new Uint8Array(this.c), 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    if (extra) g.setAttribute('dr', new THREE.Int8BufferAttribute(new Int8Array(this.d), 1)); g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); return g;
  }
}
