// What keeps cars out of the bike lanes: flexible posts, rubber wheel stops, concrete stops and kerbs. Positions from pipeline/ground_bike.py (data/bikeway.bin).
// They are low or bend, so they carry no colliders: the bike never snags on them.
import * as THREE from 'three';
import { patch } from '../core/shading.js';
import { loadDCB } from '../core/dcb.js';
const hex = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
class B { // flat-shaded parts with a colour per face
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  quad(a, b, c, d, col) { const o = this.p.length / 3, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; for (const q of [a, b, c, d]) { this.p.push(...q); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(...col); } this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  tube(r0, r1, y0, y1, k, col, top) { const P = (r, y, a) => [Math.cos(a) * r, y, Math.sin(a) * r]; for (let j = 0; j < k; j++) { const a = j / k * 6.2832, b = (j + 1) / k * 6.2832, o = this.p.length / 3; for (const [r, y, t] of [[r0, y0, a], [r1, y1, a], [r1, y1, b], [r0, y0, b]]) { this.p.push(...P(r, y, t)); this.n.push(Math.cos(t), 0, Math.sin(t)); this.c.push(...col); } this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); if (top) { const q = this.p.length / 3; for (const v of [P(r1, y1, b), P(r1, y1, a), [0, y1, 0]]) { this.p.push(...v); this.n.push(0, 1, 0); this.c.push(...col); } this.i.push(q, q + 1, q + 2); } } }
  /** bar along z with sloping sides; bands: [z0,z1,colour] cut into the length */
  bar(L, w0, w1, h, slope, bands) { const z = L / 2, y = -.03; for (const [a, b, col] of bands) { const e = q => Math.min(1, (z - Math.abs(q)) / slope), H = q => slope ? y + (h - y) * Math.max(.0, e(q)) : h; const A = H(a), D = H(b); this.quad([-w1, A, b], [w1, A, b], [w1, A, a], [-w1, A, a], col); const g = this.p.length - 12; this.p[g + 1] = D; this.p[g + 4] = D; this.quad([-w0, y, a], [-w0, y, b], [-w1, D, b], [-w1, A, a], col); this.quad([w0, y, b], [w0, y, a], [w1, A, a], [w1, D, b], col); } const c0 = bands[0][2], c1 = bands.at(-1)[2]; if (!slope) { this.quad([-w0, y, z], [w0, y, z], [w1, h, z], [-w1, h, z], c1); this.quad([w0, y, -z], [-w0, y, -z], [-w1, h, -z], [w1, h, -z], c0); } }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
const WHT = hex('#e6e5df'), REF = hex('#f4f4ee'), BLK = hex('#1b1b1c'), GRY = hex('#8d8b84'), CON = hex('#c2bdb1'), COD = hex('#b4afa3');
function post(far) { const b = new B(), k = far ? 5 : 10; if (!far) { b.tube(.105, .085, -.03, .035, k, BLK, 1); b.tube(.045, .04, .03, .72, k, WHT); b.tube(.0415, .0415, .72, .80, k, REF); b.tube(.04, .04, .80, .84, k, GRY); b.tube(.0415, .0415, .84, .92, k, REF); b.tube(.04, .036, .92, .97, k, WHT, 1); } else b.tube(.05, .045, -.02, .97, k, WHT, 1); return b.geo(); }
function rubber(far) { const b = new B(), z = .915, t = []; if (far) t.push([-z, z, BLK]); else { t.push([-z, -.72, BLK]); for (let q = -.72; q < .70; q += .36) { t.push([q, q + .24, BLK], [q + .24, q + .36, REF]); } t.push([.72, z, BLK]); } b.bar(1.83, .078, .05, .10, .07, t); return b.geo(); }
function conc(far) { const b = new B(); b.bar(2.35, .13, .085, .15, 0, [[-1.175, 1.175, CON]]); if (!far) for (const s of [-.75, .75]) b.tube(.022, .022, .14, .156, 6, GRY, 1); return b.geo(); }
function kerb() { const b = new B(); b.bar(2.95, .17, .15, .17, 0, [[-1.475, 1.475, COD]]); return b.geo(); }
const TYPES = [[post, 34, 230, 1], [rubber, 30, 170, 0], [conc, 34, 220, 0], [kerb, 34, 260, 0]];
export default { name: 'bikeway', busy: true, shown: true,
  async init(app) {
    this.root = new THREE.Group(); this.root.name = 'bikeway'; app.scene.add(this.root); this.at = new THREE.Vector3(1e9, 0, 0);
    try { const d = await loadDCB('data/bikeway.bin'); if (d) { this.p = d.bufs.p.array; this.t = d.bufs.t.array; this.cells = []; let k = ''; for (let i = 0; i < this.t.length; i++) { const x = Math.floor(this.p[i * 4] / 64), z = Math.floor(this.p[i * 4 + 2] / 64), q = x + '_' + z; if (q !== k) { this.cells.push({ x: x * 64 + 32, z: z * 64 + 32, a: i, b: i }); k = q; } this.cells.at(-1).b = i + 1; } } } catch (e) { console.warn('bikeway', e); }
    if (this.p) { const mat = patch(new THREE.MeshStandardMaterial({ vertexColors: true }), { key: 'bikeway', surface: 's.rough=.62;' });
      this.pools = TYPES.map(([f, n, r, sh]) => [0, 1].map(l => { const m = new THREE.InstancedMesh(f(l), mat, l ? 1400 : 220); m.count = 0; m.frustumCulled = false; m.matrixAutoUpdate = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.name = 'bikeway'; this.root.add(m); if (!l && sh) app.shadow.add(m, { max: 0 }); return m; })); }
    this.busy = false;
  },
  setSurface(v) { this.shown = v; this.root.visible = v; },
  update(dt, app) {
    if (!this.p || !this.shown) return; const c = app.camera.position; if (Math.hypot(c.x - this.at.x, c.z - this.at.z, (c.y - this.at.y) * .5) < 6) return; this.at.copy(c);
    const P = this.p, h = Math.max(0, c.y - (app.groundY?.(c.x, c.z) || 0) - 3), V = app.quality.view || 1, n = TYPES.map(() => [0, 0]);
    for (const q of this.cells) { if (Math.abs(q.x - c.x) > 300 || Math.abs(q.z - c.z) > 300) continue;
      for (let i = q.a; i < q.b; i++) { const k = this.t[i], T = TYPES[k], d = Math.hypot(P[i * 4] - c.x, P[i * 4 + 2] - c.z, h); if (d > T[2] * V) continue; const l = d < T[1] ? 0 : 1, M = this.pools[k][l], a = M.instanceMatrix.array; if (n[k][l] * 16 >= a.length) continue; const o = n[k][l]++ * 16, s = Math.sin(P[i * 4 + 3]), u = Math.cos(P[i * 4 + 3]);
        a[o] = u; a[o + 1] = 0; a[o + 2] = -s; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = 1; a[o + 6] = 0; a[o + 7] = 0; a[o + 8] = s; a[o + 9] = 0; a[o + 10] = u; a[o + 11] = 0; a[o + 12] = P[i * 4]; a[o + 13] = P[i * 4 + 1]; a[o + 14] = P[i * 4 + 2]; a[o + 15] = 1; } }
    this.pools.forEach((L, k) => L.forEach((m, l) => { m.count = n[k][l]; m.visible = m.count > 0; const b = m.instanceMatrix; b.clearUpdateRanges(); b.addUpdateRange(0, m.count * 16); b.needsUpdate = true; }));
  } };
