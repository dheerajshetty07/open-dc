// Clipped hedges, flower beds and street tree boxes. Built in small cells around the player from the OSM layer baked by pipeline/trees_build.py.
import * as THREE from 'three';
import { loadDCB } from '../../core/dcb.js';
import { patch } from '../../core/shading.js';
import { rng } from './species.js';
import { U as TREE_U, WIND } from './shade.js';
import { CELLGLSL } from './atlas.js';
const CELL = 64, key = (x, z) => Math.floor(x / CELL) + '_' + Math.floor(z / CELL);
const HV = () => 'attribute vec3 aUv;attribute vec4 aCol;varying vec3 vP;varying vec4 vC;' + WIND, HF = 'uniform sampler2D uLeaf,uLeafN;uniform float uHard;' + CELLGLSL + 'varying vec3 vP;varying vec4 vC;';
// bed colour schemes per season: [A, B, atlas cell] ; index = bed id % n
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const BEDS = [[['#5d6b46', '#6b7450', 13]], [['#d8232e', '#f2c21c', 12], ['#f1e6ee', '#d94f8a', 12], ['#f0b51e', '#e8641e', 12], ['#7a3fa0', '#f3eef6', 12]], [['#e23b4e', '#f6f1ee', 15], ['#f2a01c', '#d9481f', 15], ['#c24fa8', '#f1d8ea', 15]], [['#c9781f', '#8e2f22', 15], ['#e6c13a', '#a8431f', 15]]];
export class Planting {
  constructor(app, root, trees, treePatch) {
    this.app = app; this.root = root; this.trees = trees; this.live = new Map(); this.cells = new Map(); this.p = new THREE.Vector3(1e9);
    this.leafM = treePatch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .75, alphaToCoverage: true }), { key: 'treehedge', vertexPars: HV(),
      vertex: 'vP=aUv;vC=aCol;transformed=treeWind(transformed,aCol.a*.8,fract(position.x*3.1),step(.01,aCol.a),position.xz,uTime);', fragmentPars: HF,
      surface: /* glsl */`bool wall=vP.z<.5;float c=wall?14.:vP.z-1.;vec2 uv=leafCell(c,wall?fract(vP.xy):vP.xy);vec4 t,m;if(wall){vec2 k=vec2(.25,.2)*.984;t=textureGrad(uLeaf,uv,dFdx(vP.xy)*k,dFdy(vP.xy)*k);m=textureGrad(uLeafN,uv,dFdx(vP.xy)*k,dFdy(vP.xy)*k);}else{t=texture(uLeaf,uv);m=texture(uLeafN,uv);}
        float a=wall?1.:leafCut(t.a,uv);if(a<mix(.12,.5,uHard))discard;diffuseColor.a=a;vec3 q=t.rgb/max(t.a,.05);float pet=smoothstep(.3,.9,m.z/max(m.a,.05)),tone=q.r*1.62;vec3 g=vec3(.075,.135,.034)*(.8+.5*q.g);bool fl=abs(c-12.)<.5||abs(c-15.)<.5;
        s.albedo=(fl?mix(g,vC.rgb*.85,pet):vC.rgb*(.75+.5*q.g))*tone;if(wall)s.albedo*=mix(.22,1.,smoothstep(.2,.7,t.a));s.rough=.6;s.ao=clamp(vC.a*1.7+.35,0.,1.);
        vec3 dx=dFdx(vWp),dy=dFdy(vWp),gn=normalize(cross(dx,dy));vec2 ux=dFdx(vP.xy),uy=dFdy(vP.xy);float dt=ux.x*uy.y-ux.y*uy.x;vec3 T=normalize(dx*uy.y-dy*ux.y)*sign(dt),B=normalize(dy*ux.x-dx*uy.x)*sign(dt);vec2 nn=(m.xy/max(m.a,.05)*2.-1.)*(wall||gl_FrontFacing?1.:-1.);vec3 Ln=normalize(T*nn.x+B*nn.y+gn*.75);
        N=normalize(N+Ln*(wall?1.1:.6));gSh=treeShadow(vWp+uSunDir*.10+N*.03);s.emit=leafGlow(s.albedo,smoothstep(.1,-.8,dot(Ln,uSunDir))*(wall?.12:.8));` });
    this.soilM = patch(new THREE.MeshStandardMaterial({ roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { key: 'mulch', surface: 's.albedo=vec3(.105,.066,.042);dcTexSurf(15,vWp.xz,vWp,N,1.,1.,s);s.albedo*=.75+.5*texture(uNoise,vWp.xz*.6).g;s.rough=.95;' });
    this.bedM = this.soilM.clone(); this.bedM.onBeforeCompile = this.soilM.onBeforeCompile; this.bedM.customProgramCacheKey = this.soilM.customProgramCacheKey; this.bedM.polygonOffsetFactor = -6; this.bedM.polygonOffsetUnits = -400; // beds lie over the ground's own flower pattern
    // a low mound: hides small differences in ground height around the box
    const g = new THREE.BufferGeometry(), v = [], ix = [], N = 6; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = i / N * 2 - 1, z = j / N * 2 - 1, e = Math.max(Math.abs(x), Math.abs(z)); v.push(x * .5, e > .99 ? -.10 : .055 * (1 - e * e * .7) + .012 * Math.sin(i * 5.1 + j * 3.3), z * .5); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
    this.box = new THREE.InstancedMesh(g, this.soilM, 400); this.box.count = 0; this.box.frustumCulled = false; this.box.matrixAutoUpdate = false; root.add(this.box);
  }
  async load() {
    const d = await loadDCB('data/trees/plant.bin'); if (!d) return; const { hedge, bedv, bedi, clump, cinfo } = d.bufs, H = hedge.array, C = (k) => this.cells.get(k) || this.cells.set(k, { h: [], c: [], b: [] }).get(k); this.d = d.bufs; this.m = d.meta;
    for (let i = 0; i < H.length; i += 6) { const L = Math.hypot(H[i + 2] - H[i], H[i + 3] - H[i + 1]), n = Math.max(1, Math.ceil(L / 24)); for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, s = [H[i] + (H[i + 2] - H[i]) * a, H[i + 1] + (H[i + 3] - H[i + 1]) * a, H[i] + (H[i + 2] - H[i]) * b, H[i + 1] + (H[i + 3] - H[i + 1]) * b, H[i + 4], H[i + 5]]; C(key((s[0] + s[2]) / 2, (s[1] + s[3]) / 2)).h.push(s); } }
    for (let i = 0; i < clump.count; i++) C(key(d.meta.x0 + clump.array[i * 2] / 8, d.meta.z0 + clump.array[i * 2 + 1] / 8)).c.push(i);
    for (let i = 0; i < bedi.array.length; i += 3) { const a = bedi.array[i] * 2; C(key(bedv.array[a], bedv.array[a + 1])).b.push(i); }
  }
  season() { for (const [k, m] of this.live) this.drop(k, m); this.live.clear(); this.p.set(1e9, 0, 0); }
  drop(k, g) { g.children.forEach(m => { this.app.shadow.remove(m); m.geometry.dispose(); }); this.root.remove(g); }
  update(p) {
    if (!this.d) return; if (this.queue?.length) { const k = this.queue.shift(); if (!this.live.has(k)) this.build(k); if (this.app.booting) while (this.queue.length) this.build(this.queue.shift()); }
    if (Math.hypot(p.x - this.p.x, p.z - this.p.z) < 6) return; this.p.copy(p); const R = 170 * this.app.quality.view, want = new Set(); this.queue = [];
    for (let i = Math.floor((p.x - R) / CELL); i <= Math.floor((p.x + R) / CELL); i++) for (let j = Math.floor((p.z - R) / CELL); j <= Math.floor((p.z + R) / CELL); j++) { const k = i + '_' + j; if (!this.cells.has(k)) continue; const d = Math.hypot((i + .5) * CELL - p.x, (j + .5) * CELL - p.z); if (d > R || p.y - this.app.terrainY(p.x, p.z) > 200) continue; want.add(k); if (!this.live.has(k)) this.queue.push([d, k]); } this.queue = this.queue.sort((a, b) => a[0] - b[0]).map(v => v[1]);
    for (const [k, g] of this.live) if (!want.has(k)) { this.drop(k, g); this.live.delete(k); }
    this.boxes(p);
  }
  boxes(p) { // mulch around street trees
    const T = this.trees.T, m = this.box; let n = 0; const M = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
    for (const i of this.trees.near(p.x, p.z, 75)) { const b = T.ext[i * 4 + 3]; if (!(T.ext[i * 4 + 1] & 1) || !b || n >= 400) continue; q.setFromAxisAngle(Y, -T.ext[i * 4 + 2] / 255 * Math.PI); m.setMatrixAt(n++, M.compose(P.set(T.x[i], Math.max(this.app.groundY(T.x[i], T.z[i]), T.y[i]) + .02, T.z[i]), q, S.set(Math.max(1, (b >> 4) * .2), 1, Math.max(.9, (b & 15) * .2)))); }
    m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
  }
  build(k) {
    const c = this.cells.get(k), app = this.app, R = rng(k.length * 97 + k.charCodeAt(0) * 31 + k.charCodeAt(k.length - 1)), g = new THREE.Group(), P = [], N = [], U = [], C = [], I = [], se = this.trees.season | 0; this.live.set(k, g);
    const v = (x, y, z, nx, ny, nz, u, w, s, r, gg, b, a) => { P.push(x, y, z); N.push(nx, ny, nz); U.push(u, w, s); C.push(r, gg, b, a); return P.length / 3 - 1; }, quad = (a, b, d, e) => I.push(a, b, d, a, d, e), blocked = this.clear ||= this.trees.clearTest();
    const card = (x, y, z, s, cell, col, nx, ny, nz, fl) => { const a = R() * 6.283, b = (R() - .5) * 1.6, ux = Math.cos(a) * s, uz = Math.sin(a) * s, vx = -Math.sin(a) * Math.sin(b) * s, vy = Math.cos(b) * s, vz = Math.cos(a) * Math.sin(b) * s; quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => v(x + ux * i + vx * j, y + vy * j, z + uz * i + vz * j, nx, ny, nz, i * .5 + .5, j * .5 + .5, cell + 1, ...col, fl))); };
    for (const [x0, z0, x1, z1, w, h] of c.h) { const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, nx = -dz, nz = dx, n = Math.max(1, Math.round(L / 1.2)), T = .8 + R() * .3, col = [.075 * T, .155 * T, .040 * T]; if (blocked((x0 + x1) / 2, (z0 + z1) / 2)) continue; const rc = .1, sec = [[-1, 0, -1, .1], [-1, h - rc, -1, .25], [-(1 - rc * 2 / w), h, -.5, 1], [1 - rc * 2 / w, h, .5, 1], [1, h - rc, 1, .25], [1, 0, 1, .1]]; let prev = null;
      for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = app.terrainY(x, z), row = sec.map(([o, H, sn, up], q) => { const j = (R() - .5) * .05; return v(x + nx * (o * w / 2 + j), y + H - (q % 5 ? 0 : .15) + (H ? j : 0), z + nz * (o * w / 2 + j), nx * sn, up, nz * sn, t * L * .9, q < 2 || q > 3 ? H * .9 : o * w * .45, 0, ...col, Math.max(.02, .62 * H / h)); }); if (prev) for (let q = 0; q < 5; q++) quad(prev[q], row[q], row[q + 1], prev[q + 1]); else quad(row[0], row[1], row[4], row[5]), quad(row[1], row[2], row[3], row[4]); prev = row; }
      quad(prev[5], prev[4], prev[1], prev[0]); quad(prev[4], prev[3], prev[2], prev[1]);
      const m = Math.round(L * (w + h * 2) * 5); for (let i = 0; i < m; i++) { const t = R(), x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = app.terrainY(x, z), u = R() * (w + 2 * h); let o, H, sn = 0, up = .3; if (u < h) o = -w / 2, H = u, sn = -1; else if (u < 2 * h) o = w / 2, H = u - h, sn = 1; else o = u - 2 * h - w / 2, H = h, up = 1; card(x + nx * o, y + H, z + nz * o, .07 + R() * .04, 9, col.map(q => q * 1.25), nx * sn, up, nz * sn, .3 + .3 * H / h); } }
    const cl = this.d.clump.array, ci = this.d.cinfo.array; for (const i of c.c) { const x = this.m.x0 + cl[i * 2] / 8 + (R() - .5) * .12, z = this.m.z0 + cl[i * 2 + 1] / 8 + (R() - .5) * .12; if (blocked(x, z)) continue; const y = app.groundY(x, z), bed = ci[i * 4], edge = ci[i * 4 + 1] / 20, sh = ci[i * 4 + 2]; const S = BEDS[se], [a, b, cell] = sh ? ['#4d6b34', '#5b7a3c', 13] : S[bed % S.length], band = edge < .55 ? b : a, col = lin(se === 0 || sh ? (R() < .5 ? a : b) : band), s = (sh ? .5 : cell === 12 ? .28 : .31) * (.85 + R() * .3), a0 = R() * 3;
      for (let q = 0; q < 3; q++) { const e = a0 + q * 1.047, ux = Math.cos(e) * s * 1.1, uz = Math.sin(e) * s * 1.1; quad(...[[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([i2, j]) => v(x + ux * i2, y + j * s * 1.9 - .02, z + uz * i2, ux * i2 * .8, .9, uz * i2 * .8, i2 * .5 + .5, j, cell + 1, ...col, .08 + j * .4))); } }
    if (P.length) { const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); e.setAttribute('aUv', new THREE.Float32BufferAttribute(U, 3)); e.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 4)); e.setIndex(I); const m = new THREE.Mesh(e, this.leafM); m.matrixAutoUpdate = false; g.add(m); if (c.h.length) app.shadow.add(m, { max: 1, material: this.dm ||= new THREE.ShaderMaterial({ uniforms: TREE_U, vertexShader: 'attribute vec3 aUv;varying vec3 vP;void main(){vP=aUv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D uLeaf;varying vec3 vP;' + CELLGLSL.split('/* cutout')[0] + 'void main(){if(vP.z>.5&&texture2D(uLeaf,leafCell(vP.z-1.,vP.xy)).a<.5)discard;gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }) }); }
    if (c.b.length) { const V = this.d.bedv.array, X = this.d.bedi.array, q = [], up = ([x, z]) => [x, app.groundY(x, z) + .07, z], work = c.b.map(i => [0, 1, 2].map(o => [V[X[i + o] * 2], V[X[i + o] * 2 + 1]]));
      while (work.length) { const f = work.pop(), e = [0, 1, 2].map(o => Math.hypot(f[o][0] - f[(o + 1) % 3][0], f[o][1] - f[(o + 1) % 3][1])), o = e.indexOf(Math.max(...e)); if (e[o] > 3 && q.length < 180000) { const a = f[o], b = f[(o + 1) % 3], h = f[(o + 2) % 3], n = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; work.push([a, n, h], [n, b, h]); continue; } const t = f.map(up); /* split to 3 m so the soil follows the ground */ const s = (t[1][0] - t[0][0]) * (t[2][2] - t[0][2]) - (t[1][2] - t[0][2]) * (t[2][0] - t[0][0]); q.push(...t[0], ...(s > 0 ? [...t[2], ...t[1]] : [...t[1], ...t[2]])); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); e.computeVertexNormals(); const m = new THREE.Mesh(e, this.bedM); m.matrixAutoUpdate = false; g.add(m); }
    this.root.add(g); g.updateMatrixWorld(true);
  }
}
