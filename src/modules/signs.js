// Street signs and street names (pipeline/signs.py). Every plate is one quad in one draw call; its face is drawn at reading size when you come near and as a small stand-in further off.
import * as THREE from 'three';
import { patch } from '../core/shading.js';
import { KINDS, FAR, sizeOf, paint } from '../models/signs/faces.js';
const W = 2048, H = 3072, IN = .0254, SP = [128, 192, 80], SL = [512, 176, 32], cl = Math.min;
class Faces {
  constructor(r) {
    this.r = r; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); this.far = {}; let x = 0, y = 0;
    const put = (id, k, sw, sh) => { if (x + sw > W) { x = 0; y += sh; } this.far[id] = this.draw(c, k, x, y, sw, sh); x += sw; };
    for (const n in KINDS) if (KINDS[n][2] === 'P') put(n, [n, ...(FAR[n] || [])].join('~'), 64, 96); y += 96; x = 0;
    for (const n in KINDS) if (KINDS[n][2] === 'L') put(n, [n, ...(FAR[n] || [])].join('~'), 256, 88); put('n0', 'n~K~ST~NW', 256, 88); put('nf0', 'nf~14th~ST~NW', 256, 88); y += 88;
    const t = this.tex = new THREE.Texture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; r.initTexture(t);
    this.slots = { P: [], L: [] }; const row = (k, [w, h, n]) => { let q = 0; while (this.slots[k].length < n && y + h <= H) { this.slots[k].push({ x: q, y }); q += w; if (q + w > W) { q = 0; y += h; } } if (q) y += h; }; row('L', SL); row('P', SP);
    this.map = new Map(); this.tick = 0; this.cv = {}; for (const [k, [w, h]] of [['P', SP], ['L', SL]]) { const e = document.createElement('canvas'); e.width = w; e.height = h; const tx = new THREE.Texture(e); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = false; tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; this.cv[k] = { c: e.getContext('2d'), tx, w, h }; }
  }
  /** draws a face into a cell, returns its uv rectangle */
  draw(c, k, x, y, sw, sh) { const [w, h] = sizeOf(k), p = cl((sw - 4) / w, (sh - 4) / h); paint(c, k, x + 2, y + 2, p); return [(x + 2) / W, (y + 2) / H, w * p / W, h * p / H]; }
  /** keys in order of distance; draws at most `max` new ones. true when something changed */
  want(keys, max) {
    this.tick++; this.more = false; const use = { P: 0, L: 0 }, todo = [];
    for (const k of keys) { const s = KINDS[k.split('~')[0]][2]; if (use[s] >= this.slots[s].length) continue; use[s]++; const m = this.map.get(k); if (m) m.used = this.tick; else todo.push([k, s]); }
    let n = 0; const T = this.tex; for (const [k, s] of todo) { if (n >= max) { this.more = true; break; } let sl = this.slots[s].find(q => !q.key); if (!sl) { let u = this.tick; for (const q of this.slots[s]) { const v = this.map.get(q.key).used; if (v < u) { u = v; sl = q; } } if (!sl) continue; this.map.delete(sl.key); }
      const b = this.cv[s]; b.c.clearRect(0, 0, b.w, b.h); const r = this.draw(b.c, k, 0, 0, b.w, b.h); sl.key = k; b.tx.needsUpdate = true; T.generateMipmaps = false; this.r.copyTextureToTexture(b.tx, T, null, new THREE.Vector2(sl.x, sl.y)); this.map.set(k, { used: this.tick, r: [r[0] + sl.x / W, r[1] + sl.y / H, r[2], r[3]] }); n++; }
    T.generateMipmaps = true; if (n) { const g = this.r.getContext(); this.r.state.activeTexture(g.TEXTURE0); this.r.state.bindTexture(g.TEXTURE_2D, this.r.properties.get(T).__webglTexture); g.generateMipmap(g.TEXTURE_2D); this.r.state.unbindTexture(); } return n > 0;
  }
}
const quad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, .5, 0, -.5, -.5, 0, .5, -.5, 0, .5, .5, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
/** closed prism over an outline in x, z, one unit high */
const prism = P => { const p = [], n = []; P.forEach(([a, b], i) => { const [c, d] = P[(i + 1) % P.length], l = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / l, nz = (c - a) / l; p.push(a, 0, b, a, 1, b, c, 1, d, a, 0, b, c, 1, d, c, 0, d); for (let k = 0; k < 6; k++) n.push(nx, 0, nz); }); const s = THREE.ShapeUtils.triangulateShape(P.map(q => new THREE.Vector2(...q)), []); for (const t of s) { for (const i of t) p.push(P[i][0], 1, P[i][1]), n.push(0, 1, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; };
const UCH = [[-.041, .014], [-.041, .02], [-.022, .02], [-.014, -.014], [.014, -.014], [.022, .02], [.041, .02], [.041, .014], [.027, .014], [.019, -.02], [-.019, -.02], [-.027, .014]], BOX = [[-.5, -.5], [-.5, .5], [.5, .5], [.5, -.5]];
const bracket = () => { const p = [], n = [], g = new THREE.BufferGeometry(), b = new THREE.BoxGeometry(.022, .026, 1).toNonIndexed(); for (const y of [-.07, .05]) { const q = b.attributes.position.array; for (let i = 0; i < q.length; i += 3) p.push(q[i], q[i + 1] + y, q[i + 2] + .5); n.push(...b.attributes.normal.array); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; };
const TINT = [[.44, .47, .47], [.55, .57, .57], [.35, .25, .16], [.16, .1, .065], [.62, .64, .64], [.6, .62, .62]], THK = [0, .051, .09, .05, .055, 0];
class Pool {
  constructor(geo, mat, name, extra) { this.g = geo; this.m = mat; this.name = name; this.extra = extra; this.size(256); }
  size(c) { const o = this.mesh, g = this.g; this.cap = c; if (!o) { this.mesh = new THREE.InstancedMesh(g, this.m, c); this.mesh.name = this.name; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; } else { this.mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(c * 16), 16); g.dispose(); } this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.a = this.extra.map(([n, k]) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(c * k), k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }); this.mesh.count = 0; }
  room(n) { if (n > this.cap) this.size(Math.ceil(n * 1.4)); this.n = 0; }
  mat(x, y, z, s, c, a, b, d) { const M = this.mesh.instanceMatrix.array, o = this.n * 16; M[o] = c * a; M[o + 1] = 0; M[o + 2] = -s * a; M[o + 4] = 0; M[o + 5] = b; M[o + 6] = 0; M[o + 8] = s * d; M[o + 9] = 0; M[o + 10] = c * d; M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1; }
  done() { const m = this.mesh; m.count = this.n; m.visible = this.n > 0; for (const b of [m.instanceMatrix, ...this.a]) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * b.itemSize); b.needsUpdate = true; } }
}
export default {
  name: 'signs', busy: true,
  async init(app) {
    this.app = app; const F = this.faces = new Faces(app.renderer); this.recs = new Map(); this.at = new THREE.Vector3(1e9, 0, 0); this.group = new THREE.Group(); this.group.name = 'signs'; app.scene.add(this.group);
    const pm = patch(new THREE.MeshStandardMaterial({ roughness: .42, metalness: 0, side: THREE.DoubleSide }), { key: 'signplate', uniforms: { uFace: { value: F.tex } }, vertexPars: 'attribute vec4 iR;attribute vec2 iF;varying vec2 vQ;varying vec4 vR;varying float vD;', vertex: 'vQ=uv;vR=iR;vD=iF.x;', fragmentPars: 'uniform sampler2D uFace;varying vec2 vQ;varying vec4 vR;varying float vD;',
      surface: 'vec2 q=vQ;bool bk=!gl_FrontFacing;if(bk&&vD>.5)q.x=1.-q.x;vec4 tx=texture2D(uFace,vR.xy+q*vR.zw);if(tx.a<.5)discard;float dn=texture2D(uNoise,vWp.xy*.8+vWp.z*.6).g;if(bk&&vD<.5){s.albedo=vec3(.42,.43,.435)*(.86+.24*dn);s.metal=.55;s.rough=.5;}else{s.albedo=min(tx.rgb/max(tx.a,.6),1.)*(.9+.12*dn);s.rough=.38+.15*dn;float fl=smoothstep(.25,.6,min(s.albedo.r,s.albedo.g)-s.albedo.b);s.emit=s.albedo*(uNight*.035+fl*.2*(1.-uNight));}' });
    const qm = patch(new THREE.MeshStandardMaterial({ roughness: .55, metalness: .5 }), { key: 'signpost', vertexPars: 'attribute vec4 iC;varying vec4 vT;varying vec2 vH;', vertex: 'vT=iC;vH=vec2(position.x*(iC.a>0.&&abs(position.x)>.3?.05:1.),position.y);', fragmentPars: 'varying vec4 vT;varying vec2 vH;', surface: 'float dn=texture2D(uNoise,vWp.xy*1.7+vWp.z*1.3).g;s.albedo=vT.rgb*(.8+.35*dn);s.metal=vT.r<.4?.05:.45;s.rough=.55;if(vT.a>0.&&abs(N.y)<.5){float d=length(vWp-uCamPos),f=length(vec2(vH.x,(fract(vH.y*vT.a/.0508)-.5)*.0508));s.albedo*=1.-.8*smoothstep(.0068,.0048,f)*smoothstep(10.,4.,d);}' });
    this.P = new Pool(quad(), pm, 'signs', [['iR', 4], ['iF', 2]]); this.U = new Pool(prism(UCH), qm, 'signposts', [['iC', 4]]); this.B = new Pool(prism(BOX), qm, 'signposts2', [['iC', 4]]); this.K = new Pool(bracket(), qm, 'signbrackets', [['iC', 4]]);
    for (const p of [this.P, this.U, this.B, this.K]) this.group.add(p.mesh); app.shadow.add(this.P.mesh, { max: 1 }); app.shadow.add(this.U.mesh, { max: 1 }); app.shadow.add(this.B.mesh, { max: 1 });
    this.layer = app.tiles.register({ name: 'signs', dir: 'signs', radius: 230, build: (d, i, j) => this.build(d, i, j), unload: r => this.unload(r) }); await app.tiles.loadIndex(this.layer); this.busy = false;
  },
  build(data, i, j) {
    const X = i * 256, Z = j * 256, b = data.bufs, K = data.meta.keys, n = b.k.array.length, key = 'signs:' + i + '_' + j, S = K.map(k => sizeOf(k)), far = K.map(k => { const [m, , , , num] = k.split('~'); return this.faces.far[(m === 'n' || m === 'nf') && !num ? m + '0' : m]; });
    const pl = new Float32Array(n * 9), ks = new Array(n), fr = new Array(n); for (let q = 0; q < n; q++) { const o = q * 9, k = b.k.array[q], a = b.r.array[q] / 65536 * Math.PI * 2, [w, h] = S[k], m = K[k].split('~')[0], bl = m[0] === 'n' && KINDS[m][2] === 'L' || m === 'evac', big = Math.max(w, h) * IN; pl[o] = X + b.p.array[q * 3] / 64; pl[o + 1] = b.p.array[q * 3 + 1] / 64; pl[o + 2] = Z + b.p.array[q * 3 + 2] / 64; pl[o + 3] = Math.sin(a); pl[o + 4] = Math.cos(a); pl[o + 5] = w * IN; pl[o + 6] = h * IN; pl[o + 7] = bl ? 1 : 0; pl[o + 8] = bl ? 82 : big > .7 ? 56 : 42; ks[q] = K[k]; fr[q] = far[k]; }
    const c = b.pt.array.length, po = new Float32Array(c * 8), cyl = []; for (let q = 0; q < c; q++) { const o = q * 8, a = b.pr.array[q] / 65536 * Math.PI * 2; po[o] = X + b.pp.array[q * 3] / 64; po[o + 1] = b.pp.array[q * 3 + 1] / 64; po[o + 2] = Z + b.pp.array[q * 3 + 2] / 64; po[o + 3] = Math.sin(a); po[o + 4] = Math.cos(a); po[o + 5] = b.pt.array[q]; po[o + 6] = b.ps.array[q * 2] / 200; po[o + 7] = b.ps.array[q * 2 + 1] / 200; if (po[o + 5] < 5) cyl.push(po[o], po[o + 2], .035, po[o + 1] - .4, po[o + 1] + 2.4); }
    if (cyl.length) this.app.colliders.add(key, { cyl: new Float32Array(cyl) }); this.recs.set(key, { pl, ks, fr, po }); this.dirty = true; return { key };
  },
  unload(r) { const k = r.out?.key; if (!k) return; this.recs.delete(k); this.app.colliders.remove(k); this.dirty = true; },
  fill(c) {
    const v = this.app.quality.view, near = [], P = [], Q = [], M = this.faces.map;
    for (const { pl, ks, fr, po } of this.recs.values()) {
      for (let o = 0, q = 0; o < pl.length; o += 9, q++) { const dx = pl[o] - c.x, dz = pl[o + 2] - c.z, dy = pl[o + 1] - c.y, d = Math.sqrt(dx * dx + dz * dz + dy * dy), R = cl(190, Math.max(85, Math.max(pl[o + 5], pl[o + 6]) * 215)) * v; if (d > R) continue; const e = { pl, o, k: ks[q], f: fr[q], d, big: d < pl[o + 8] }; P.push(e); if (e.big) near.push(e); }
      for (let o = 0; o < po.length; o += 8) { const dx = po[o] - c.x, dz = po[o + 2] - c.z, d = dx * dx + dz * dz, t = po[o + 5], R = (t === 5 ? 45 : 130) * v; if (d < R * R) Q.push([po, o, d]); }
    }
    near.sort((a, b) => a.d - b.d); const keys = [...new Set(near.map(e => e.k))]; this.keys = keys; this.faces.want(keys, this.app.booting || !this.seen ? 200 : 3); this.seen = P.length > 0;
    const A = this.P; A.room(P.length); const [R, F] = A.a.map(b => b.array); this.P.list = P; let i = 0;
    for (const e of P) { const { pl, o } = e, r = (e.big && M.get(e.k)?.r) || e.f; A.mat(pl[o], pl[o + 1], pl[o + 2], pl[o + 3], pl[o + 4], pl[o + 5], pl[o + 6], 1); R.set(r, i * 4); F[i * 2] = pl[o + 7]; A.n = ++i; } A.done();
    for (const p of [this.U, this.B, this.K]) p.room(Q.length);
    for (const [po, o, d] of Q) { const t = po[o + 5], p = t === 5 ? this.K : t === 0 && d < 1200 ? this.U : this.B, w = p === this.B ? THK[t] || .045 : 1, h = po[o + 7], C = TINT[t], l = po[o + 6] + .045; if (t === 5) p.mat(po[o], po[o + 1], po[o + 2], po[o + 3], po[o + 4], 1, 1, l); else p.mat(po[o], po[o + 1] - .05, po[o + 2], po[o + 3], po[o + 4], w, h, w); p.a[0].array.set([...C, t < 2 ? h : 0], p.n * 4); p.n++; }
    this.U.done(); this.B.done(); this.K.done(); this.app.shadow.invalidate?.();
  },
  update() {
    const c = this.app.camera.position; if (this.dirty || c.distanceToSquared(this.at) > 9 || this.faces.more) { const move = this.dirty || c.distanceToSquared(this.at) > 9;
      if (move) { this.at.copy(c); this.dirty = false; this.fill(c); } else if (this.faces.want(this.keys, 3)) { const R = this.P.a[0], M = this.faces.map; this.P.list.forEach((e, i) => { const r = e.big && M.get(e.k)?.r; if (r) R.array.set(r, i * 4); }); R.clearUpdateRanges(); R.addUpdateRange(0, this.P.n * 4); R.needsUpdate = true; } }
  },
};
