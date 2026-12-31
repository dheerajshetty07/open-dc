// Parks, greens and schools: courts, fields, fences, gates and play equipment. Tiles come from pipeline/parks.py (surveyed in parks/*.json); models in src/models/parks.
// Like the street furniture, every kind is one instanced mesh for the whole neighbourhood, refilled as the player moves. Surfaces and lines are laid on the ground's own triangles.
import * as THREE from 'three';
import { patch } from '../core/shading.js';
import { groundLayer } from './ground.js';
import { F, PATTERN, fenceMaterials, net_R, shadowMat, solids } from '../models/parks/fence.js';
import { NAMES as TYPES, SIZE, blocks, buildKit, scale } from '../models/parks/kit.js';
const { sin, cos, hypot, PI, max } = Math, KIND = Object.keys(F).reduce((o, k) => { o[F[k]] = k; return o; }, {}), NEAR = 42, ROUND = new Set([0, 4]), METAL = [.55, .3, 0, 0, .5, 0, .5];
/** instanced mesh that can grow. x: extra data per instance, a and b, four numbers each */
export class Pool {
  constructor(geo, mat, x, name) { this.geo = new THREE.InstancedBufferGeometry(); for (const k in geo.attributes) this.geo.setAttribute(k, geo.attributes[k]); this.geo.setIndex(geo.index); this.x = x; this.n = 0; this.mesh = new THREE.InstancedMesh(this.geo, mat, 0); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.name = 'park ' + name; this.a = {}; this.grow(16); }
  grow(c) { const f = (n, o) => { const a = new Float32Array(c * n); if (o) a.set(o.array); const b = new THREE.InstancedBufferAttribute(a, n); b.setUsage(THREE.DynamicDrawUsage); return b; }; if (this.cap) this.geo.dispose(); this.mesh.instanceMatrix = f(16, this.cap && this.mesh.instanceMatrix); for (const k of this.x) this.geo.setAttribute('i' + k.toUpperCase(), this.a[k] = f(4, this.a[k])); this.cap = c; }
  next() { if (this.n >= this.cap) this.grow(this.cap * 2); return this.n++; }
  commit() { const m = this.mesh; m.count = this.n; m.visible = this.n > 0; if (!this.n) return; for (const [b, s] of [[m.instanceMatrix, 16], ...Object.values(this.a).map(b => [b, 4])]) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * s); b.needsUpdate = true; } }
}
function kitMaterials() {
  const vertexPars = 'attribute vec4 col;attribute vec4 vm;attribute vec4 iB;varying vec3 vC;varying vec4 vPa;', solid = patch(new THREE.MeshStandardMaterial({ roughness: .6 }), { key: 'parkkit', vertexPars, vertex: 'vC=pow(col.rgb,vec3(2.2));if(vm.z>19.5&&iB.a>.5)vC=pow(iB.rgb,vec3(2.2));vPa=vec4(vm.xy/255.,transformed.y*length(instanceMatrix[1].xyz),0.);objectNormal.xz/=vec2(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));objectNormal.y/=dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz);', fragmentPars: 'varying vec3 vC;varying vec4 vPa;',
    surface: 'vec2 q=abs(N.y)>.7?vWp.xz:vec2(vWp.x*N.z-vWp.z*N.x,vWp.y);float n=dcN(q*.9).g,d=.4*smoothstep(.45,.0,vPa.z+.3*(n-.5))*(.5+.8*n);s.albedo=mix(vC*(.88+.24*n),vec3(.14,.12,.10),d);s.rough=clamp(vPa.x+.2*(n-.5)+.4*d,.05,1.);s.metal=vPa.y*(1.-d);s.ao=.68+.32*smoothstep(0.,.2,vPa.z);' });
  const net = patch(new THREE.MeshStandardMaterial({ roughness: .8, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { key: 'parkcord', vertexPars, vertex: 'vC=pow(col.rgb,vec3(2.2));vPa=vec4(uv.x*length(instanceMatrix[0].xyz),uv.y*length(instanceMatrix[1].xyz),vm.x*.01,vm.y*.001);', fragmentPars: PATTERN + 'varying vec3 vC;varying vec4 vPa;',
    surface: 'vec2 q=vPa.xy;if(vPa.z<.08)q=vec2(q.x+q.y,q.x-q.y)*.70711;vec2 p=max(fwidth(q),vec2(1e-5));float a=both(rep(q.x,vPa.z,vPa.w,p.x),rep(q.y,vPa.z,vPa.w,p.y));if(a<.004)discard;s.albedo=vC;s.rough=.9;diffuseColor.a=a;' });
  const sheet = document.createElement('canvas'); sheet.width = 1024; sheet.height = 1024; const tex = new THREE.CanvasTexture(sheet); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4;
  const text = patch(new THREE.MeshStandardMaterial({ roughness: .6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), { key: 'parktext', uniforms: { uSheet: { value: tex } }, vertexPars: 'attribute vec4 iA;varying vec2 vU;', vertex: 'vU=iA.xy+vec2(uv.x,uv.y)*iA.zw;', fragmentPars: 'uniform sampler2D uSheet;varying vec2 vU;', surface: 'float a=texture2D(uSheet,vU).r;if(a<.02)discard;s.albedo=vec3(.82,.80,.72);diffuseColor.a=a;' });
  return { solid, net, text, sheet, tex };
}
/** words for signs: 8 by 4 fields of one picture, given out to the nearest signs */
class Words {
  constructor(m) { this.m = m; this.c = m.sheet.getContext('2d'); this.at = new Map(); this.t = 0; }
  rect(s) { let e = this.at.get(s); if (!e) { let i = this.at.size; if (i >= 32) { const [k, o] = [...this.at].reduce((a, b) => a[1].t < b[1].t ? a : b); if (o.t === this.t) return null; this.at.delete(k); i = o.i; } this.at.set(s, e = { i, t: 0 }); this.draw(s, i); } e.t = this.t; return [(e.i & 3) / 4, 1 - ((e.i >> 2) + 1) / 8, 1 / 4, 1 / 8]; }
  draw(s, i) { const c = this.c, x = (i & 3) * 256, y = (i >> 2) * 128; c.save(); c.beginPath(); c.rect(x, y, 256, 128); c.clip(); c.fillStyle = '#000'; c.fillRect(x, y, 256, 128); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let z = 44, L; for (; z > 10; z -= 2) { c.font = `600 ${z}px Georgia, serif`; L = [[]]; for (const w of s.split(/\s+/)) { const l = L[L.length - 1]; if (l.length && c.measureText([...l, w].join(' ')).width > 236) L.push([w]); else l.push(w); } if (L.length * z * 1.15 < 116 && L.every(l => c.measureText(l.join(' ')).width < 240)) break; } L.forEach((l, k) => c.fillText(l.join(' '), x + 128, y + 64 + (k - (L.length - 1) / 2) * z * 1.15)); c.restore(); this.m.tex.needsUpdate = true; }
}
export default {
  name: 'parks', busy: true,
  async init(app) {
    this.app = app; this.group = new THREE.Group(); this.group.name = 'parks'; app.scene.add(this.group); this.recs = new Map(); this.at = new THREE.Vector3(1e9, 0, 0); this.mats = { ...fenceMaterials(), kit: kitMaterials() }; this.words = new Words(this.mats.kit);
    this.layer = app.tiles.register({ name: 'parks', dir: 'parks', radius: 480, build: (d, i, j, g) => this.build(d, i, j, g), unload: r => this.unload(r) }); const ready = app.tiles.loadIndex(this.layer);
    const S = solids(), sm = shadowMat(), quad = new THREE.PlaneGeometry(1, 1).translate(.5, .5, 0), add = (p, sh, o) => { this.group.add(p.mesh); if (sh !== undefined) app.shadow.add(p.mesh, { max: sh, ...o }); return p; };
    this.f = { net: add(new Pool(quad, this.mats.net, 'ab', 'fence')), wall: add(new Pool(S.wall, this.mats.wall, 'b', 'wall'), 2, { material: sm }) }; this.f.net.mesh.renderOrder = 4;
    for (const k in S) if (k !== 'wall') this.f[k] = add(new Pool(S[k], this.mats.solid, 'b', k), k === 'boards' || k === 'picket' ? 1 : 0, { material: sm });
    const K = buildKit(); this.k = {}; for (const t of TYPES) { const m = K[t], big = SIZE[t][2] > 1.5; this.k[t] = { s: m.solid.map((g, l) => add(new Pool(g, this.mats.kit.solid, 'b', t + l), l ? big ? 2 : undefined : 1)), net: m.net && add(new Pool(m.net, this.mats.kit.net, 'b', t + ' net')), text: m.text && add(new Pool(new THREE.PlaneGeometry(m.text[0], m.text[1]).translate(...m.text.slice(2)), this.mats.kit.text, 'a', t + ' text')) }; if (this.k[t].net) this.k[t].net.mesh.renderOrder = 5; if (this.k[t].text) this.k[t].text.mesh.renderOrder = 6; }
    this.pools = [...Object.values(this.f), ...Object.values(this.k).flatMap(k => [...k.s, k.net, k.text].filter(Boolean))]; app.on('quality', () => { this.dirty = true; }); this.commit();
    if (app.params.has('kit')) this.gallery(); await ready; this.busy = false;
  },
  /** ?kit lays out every model in rows at height 100, for looking at them */
  gallery() { const n = TYPES.length, b = { ip: { array: new Int16Array(n * 3) }, ir: { array: new Uint16Array(n).fill(32768) }, is: { array: new Uint16Array(n * 3) }, it: { array: new Uint8Array(n * 2) }, ic: { array: new Uint8Array(n * 4) } }; TYPES.forEach((t, i) => { b.ip.array.set([(i % 7) * 9 * 64, 100 * 64, (i / 7 | 0) * 9 * 64], i * 3); b.it.array[i * 2] = i; }); this.recs.set('kit', { X0: 0, Z0: 0, b, texts: ['SHAW DOG PARK'] }); this.dirty = true; },
  build(d, i, j, group) {
    const X0 = i * 256, Z0 = j * 256, b = d.bufs, key = 'parks:' + i + '_' + j, m = d.meta, o = groundLayer(d); if (o) { o.name = 'park ground'; o.renderOrder = 2; group.add(o); o.updateMatrixWorld(true); this.app.byName.ground?.map?.add(key, o); }
    const c = blocks(b, X0, Z0); if (c.segs.length) this.app.colliders.add(key + 's', { segs: new Float32Array(c.segs) }); if (c.boxes.length) this.app.colliders.add(key + 'b', { boxes: new Float32Array(c.boxes) }); if (c.cyl.length) this.app.colliders.add(key + 'c', { cyl: new Float32Array(c.cyl) });
    const r = { key, X0, Z0, b, texts: m.texts || [] }; if (b.sp || b.ip) { this.recs.set(key, r); this.dirty = true; } return r;
  },
  unload(q) { const r = q.out; if (!r) return; this.recs.delete(r.key); this.app.byName.ground?.map?.remove(r.key); for (const k of 'sbc') this.app.colliders.remove(r.key + k); this.dirty = true; },
  setSurface(v) { this.group.visible = v; },
  /** one span: x axis from post to post (and up the slope), y its height, z its depth */
  span(p, x0, y0, z0, x1, y1, z1, h, dz, col, al) { const i = p.next(), M = p.mesh.instanceMatrix.array, o = i * 16, L = hypot(x1 - x0, z1 - z0) || 1; M[o] = x1 - x0; M[o + 1] = y1 - y0; M[o + 2] = z1 - z0; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = h; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = -(z1 - z0) / L * dz; M[o + 9] = 0; M[o + 10] = (x1 - x0) / L * dz; M[o + 11] = 0; M[o + 12] = x0; M[o + 13] = y0; M[o + 14] = z0; M[o + 15] = 1; const B = p.a.b.array; B[i * 4] = col[0]; B[i * 4 + 1] = col[1]; B[i * 4 + 2] = col[2]; B[i * 4 + 3] = al; return i; },
  fences(r, c, R) {
    const { X0, Z0, b } = r, P = b.sp.array, Y = b.sy.array, A = b.sa.array, C = b.sc.array, N = this.f, GAL = [.64, .66, .66], q = [0, 0, 0];
    for (let i = 0, n = P.length / 4; i < n; i++) {
      const x0 = X0 + P[i * 4] / 64, z0 = Z0 + P[i * 4 + 1] / 64, x1 = X0 + P[i * 4 + 2] / 64, z1 = Z0 + P[i * 4 + 3] / 64, d = hypot((x0 + x1) / 2 - c.x, (z0 + z1) / 2 - c.z, Y[i * 2] / 64 - c.y), kk = A[i * 4], k = kk & 31, h = A[i * 4 + 1] / 16, f = A[i * 4 + 2]; if (d > (k >= 16 ? R * 1.6 : R)) continue; let y0 = Y[i * 2] / 64, y1 = Y[i * 2 + 1] / 64; q[0] = C[i * 4] / 255; q[1] = C[i * 4 + 1] / 255; q[2] = C[i * 4 + 2] / 255;
      if (k >= 16) { this.span(N.wall, x0, y0, z0, x1, y1, z1, h, f / 16, q, k === 17 ? 1 : k === 18 ? .4 : 0); continue; }
      const leaf = f & 4, only = f & 16, scr = kk & 32, me = METAL[k] ?? 0, pc = scr ? GAL : q, near = d < NEAR, PO = ROUND.has(k) ? N.postR : k === 3 || k === 2 || k === 5 ? N.postW : N.postS, hh = h;
      if (!only) { if (leaf) { y0 += .07; y1 += .07; } const s = this.span(N.net, x0, y0, z0, x1, y1, z1, leaf ? h - .07 : h, 1, q, me), a = N.net.a.a.array; a[s * 4] = hypot(x1 - x0, z1 - z0); a[s * 4 + 1] = leaf ? h - .07 : h; a[s * 4 + 2] = kk; a[s * 4 + 3] = f & 6; }
      if (!near || k > 6) continue; const L = hypot(x1 - x0, z1 - z0) || 1, ux = (x1 - x0) / L, uz = (z1 - z0) / L, dy = (y1 - y0) / L;
      if (!only && (!leaf || k === 1 || k === 2 || k === 5)) this.span(N[KIND[k]], x0, y0, z0, x1, y1, z1, leaf ? h - .07 : h, 1, pc, me); if (leaf) this.span(N.frame, x0, y0, z0, x1, y1, z1, h - .07, 1, pc, me);
      if (!leaf || leaf && f & 1) this.span(PO, x0, y0 - (leaf ? .07 : 0), z0, x0 + ux, y0, z0 + uz, hh, 1, pc, me); if (!leaf && f & 2) this.span(PO, x1, y1, z1, x1 + ux, y1, z1 + uz, hh, 1, pc, me);
    }
  },
  things(r, c, VR) {
    const { X0, Z0, b } = r, I = b.ip.array, R = b.ir.array, S = b.is.array, T = b.it.array, C = b.ic.array;
    for (let i = 0; i < R.length; i++) {
      const x = X0 + I[i * 3] / 64, y = I[i * 3 + 1] / 64, z = Z0 + I[i * 3 + 2] / 64, t = TYPES[T[i * 2]], s = SIZE[t], d = hypot(x - c.x, y - c.y, z - c.z); if (d > s[4] * VR) continue; const k = this.k[t], l = d < s[3] ? 0 : 1, a = R[i] / 65536 * PI * 2, sn = sin(a), cs = -cos(a), [sx, sz, sy] = scale(S, i, s), al = C[i * 4 + 3];
      const put = p => { const n = p.next(), M = p.mesh.instanceMatrix.array, o = n * 16; M[o] = cs * sx; M[o + 1] = 0; M[o + 2] = -sn * sx; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = sy; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = sn * sz; M[o + 9] = 0; M[o + 10] = cs * sz; M[o + 11] = 0; M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1; if (p.a.b) { const B = p.a.b.array; B[n * 4] = C[i * 4] / 255; B[n * 4 + 1] = C[i * 4 + 1] / 255; B[n * 4 + 2] = C[i * 4 + 2] / 255; B[n * 4 + 3] = al ? 1 : 0; } return n; };
      put(k.s[l]); if (k.net && d < s[3] * 2.5) put(k.net); if (k.text && d < 90) { const w = r.texts[T[i * 2 + 1]], q = w && this.words.rect(w); if (q) { const n = put(k.text); k.text.a.a.array.set(q, n * 4); } }
    }
  },
  commit() { for (const p of this.pools) p.commit(); this.app.shadow.invalidate(); },
  fill(c) { const VR = this.app.quality.view, R = net_R.value = 400 * VR; this.words.t++; for (const p of this.pools) p.n = 0; for (const r of this.recs.values()) { if (r.X0 !== undefined && max(r.X0 - c.x, c.x - r.X0 - 256, 0, r.Z0 - c.z, c.z - r.Z0 - 256) > 900 * VR) continue; if (r.b.sp) this.fences(r, c, R); if (r.b.ip) this.things(r, c, VR); } this.commit(); },
  update(dt, app) {
    if (!this.pools || !this.group.visible) return; const c = app.camera.getWorldPosition(this._c ||= new THREE.Vector3()), m = hypot(c.x - this.at.x, c.z - this.at.z, (c.y - this.at.y) * .5);
    if (m > (c.y > 150 ? 25 : 6) || this.dirty && (app.booting || (this.wait = (this.wait || 0) + 1) > 10)) { this.dirty = false; this.wait = 0; this.at.copy(c); this.fill(c); }
  },
};
