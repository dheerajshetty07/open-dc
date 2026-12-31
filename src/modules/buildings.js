// Buildings: near tiles over an always-loaded simplified city, one facade shader for everything, relief and signs near the camera.
import * as THREE from 'three';
import { patch } from '../core/shading.js';
import { VERT_PARS, VERT, HIDE, FRAG_PARS, SURF, AWN_PAL, FRAME_PAL } from '../core/facade.glsl.js';
import { loadDCB } from '../core/dcb.js';
import { XMIN, ZMIN, TILE } from '../core/frame.js';
import { bldWorker } from './bldworker.js';
import { signArt, SIGN_VERT_PARS, SIGN_VERT, SIGN_FRAG_PARS, SIGN_FRAG } from '../core/signart.js';
import { RU, StreetCube } from '../core/reflect.js';
import { AU, loadShopArt } from '../core/shopart.js';
const tex = (a, w, h, fmt) => { const t = new THREE.DataTexture(a, w, h, fmt); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
const hex = h => { const n = parseInt((h || '#1f4a33').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const U = { uRec: { value: null }, uRoof: { value: null }, uBState: { value: null }, uShop: { value: null }, uOwn: { value: 0 }, ...RU, ...AU };
const mk = far => patch(new THREE.MeshStandardMaterial({ color: 0xffffff }), { key: 'facade', vertexPars: VERT_PARS, vertex: VERT, fragmentPars: FRAG_PARS, surface: SURF, uniforms: { ...U, uFar: { value: far } } });
const mkShadow = far => { const m = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uFar: { value: far } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float bid;uniform highp sampler2D uBState;uniform float uFar;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + HIDE); }; m.customProgramCacheKey = () => 'facadeshadow'; return m; };
const detMat = () => { const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff }), { key: 'facadedetail',
  vertexPars: 'attribute vec4 aCol,aUv;varying vec3 vCol;varying vec2 vU;flat varying int vMat,vMode;', vertex: 'vCol=pow(aCol.rgb/255.,vec3(2.2));vMat=int(aCol.a+.5);vU=aUv.xy/64.;vMode=int(aUv.z+.5);',
  fragmentPars: 'varying vec3 vCol;varying vec2 vU;flat varying int vMat,vMode;',
  surface: `s.albedo=vCol;vec2 uv=abs(N.y)>.7?vWp.xz:vec2(dot(vWp.xz,vec2(N.z,-N.x)),vWp.y);
   if(vMode==1){vec2 f=max(fwidth(vU),.001);float p=.12;float c=clamp((.012-abs(fract(vU.x/p)-.5)*p)/f.x+.5,0.,1.);c=mix(c,.2,smoothstep(.04,.09,f.x));float r=max(clamp((.03-abs(vU.y-.90))/f.y+.5,0.,1.),clamp((.02-abs(vU.y-.08))/f.y+.5,0.,1.));diffuseColor.a=max(c,r);if(diffuseColor.a<.05)discard;s.rough=.5;s.metal=.4;}
   else if(vMode==4){float r=clamp((.035-abs(vU.y-1.03))/max(fwidth(vU.y),.001)+.5,0.,1.);vec3 R=reflect(-V,N);float F=.06+.94*pow(1.-max(dot(N,V),0.),5.);diffuseColor.a=mix(.42+.4*F,1.,r);s.albedo=mix(vec3(.10,.13,.13),s.albedo,r);s.emit+=dcSky(R)*F*(1.-r)*.7;s.rough=.1;}
   else if(vMode==3||vMode>=5&&vMode<=7){ float w=max(fwidth(vU.x),.002),wy=max(fwidth(vU.y),.002);if(vMode==3||vMode==7){float q=abs(fract(vU.x/.44)-.5)*.44-.11;s.albedo=mix(s.albedo,vec3(.70,.66,.56),clamp(.5+q/w,0.,1.));}
     if(vMode==5||vMode==7){float k=.22,sx=(fract(vU.x/k)-.5)*k,e=.165+sqrt(max(k*k*.25-sx*sx,0.))*.62;float fa=smoothstep(.03,.09,w);diffuseColor.a=clamp(.5+(mix(e,.21,fa)-vU.y)/wy,0.,1.);if(diffuseColor.a<.05)discard;s.albedo*=1.-.35*(1.-fa)*(1.-smoothstep(.006,.010+wy,abs(vU.y-e+.018)));s.h=.008*sin(vU.x*9.);}
     vec4 wv=dcN(vU*vec2(.9,.35));s.albedo*=.86+.28*wv.g;s.albedo*=1.-.18*smoothstep(.5,.8,dcN(vU*vec2(.12,.5)).g);s.h+=wv.r*.012+.004*sin(vU.x*3.1);s.rough=.92;float thr=max(dot(-N,uSunDir),0.);s.emit+=s.albedo*uSunColor*thr*.35;s.emit+=s.albedo*vec3(1.,.74,.45)*uNight*.10; }
   else if(vMode==9){s.albedo=vec3(.75,.68,.52);s.rough=.3;s.emit+=vec3(1.,.72,.40)*(.05+1.6*uNight);}
   else{dcSurf(vMat,uv,vWp,N,V,s);if(vMode==2)s.emit+=vec3(1.,.78,.5)*uNight*.55*(.3+s.albedo);if(vMode==8)s.emit+=vec3(1.,.80,.55)*uNight*2.2;if(vMode==10){vec2 e=min(vU,1.-vU);s.emit+=s.albedo*uNight*(.62+.3*smoothstep(0.,.35,min(e.x*2.,e.y)));}
     if(vMode==11){vec2 q=vec2(fract(vU.x)-.5,1.-vU.y);s.emit+=s.albedo*vec3(1.,.78,.50)*uNight*(.22+1.1*exp(-q.x*q.x*9.-q.y*1.3));}if(vMode==13)s.emit+=s.albedo*uNight*4.5;if(vMode==12){float k=fract((uv.x+uv.y)*3.6+uTime*.25);s.albedo=k<.25?vec3(.42,.03,.04):k>.5&&k<.75?vec3(.03,.07,.30):vec3(.62);s.emit+=s.albedo*uNight*.8;s.rough=.2;}}` }); m.alphaToCoverage = true; return m; };
const signMat = t => patch(new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { key: 'facadesign', vertexPars: SIGN_VERT_PARS, vertex: SIGN_VERT, fragmentPars: SIGN_FRAG_PARS, surface: SIGN_FRAG, uniforms: { uSdf: { value: t } } });

export default {
  name: 'buildings', pend: 0, far: [], recs: new Map(), get busy() { return this.pend > 0; },
  setSurface(v) { this.farG && (this.farG.visible = v); this.detG && (this.detG.visible = v); },
  async init(app) {
    this.app = app; this.pend = 1; const test = app.params.get('bld') === 'test', sfx = test ? 'test' : '';
    const [rec, lm, signs, brands] = await Promise.all([loadDCB(`data/bldrec${test ? '_test' : ''}.bin`), fetch('data/landmarks/index.json').then(r => r.ok ? r.json() : []).catch(() => []), test ? null : fetch('data/bldsigns.json').then(r => r.ok ? r.json() : null).catch(() => null), fetch('data/brands.json').then(r => r.ok ? r.json() : null).catch(() => null)]);
    for (const q of Object.values(signs || {})) if (/^(Residence of|Embassy of (Afghanistan|Syria|Morocco)$)|Staff Apartment/.test(q.n)) delete q.n; // homes get no name; these embassies are closed, unconfirmed or elsewhere (pipeline/embassies.json)
    if (!rec) { this.pend = 0; return console.warn('no bldrec.bin'); }
    const ra = new Uint8Array(rec.bufs.rec.array), n = ra.length / 32, h = Math.ceil(n / 256); this.n = n; U.uOwn.value = n - (rec.meta.own || 0); this.signs = signs || {}; this.shopD = new Uint8Array(65536 * 12); U.uShop.value = tex(this.shopD, 256, 768, THREE.RGBAFormat);
    const full = new Uint8Array(2048 * h * 4); full.set(ra); U.uRec.value = tex(full, 2048, h, THREE.RGBAFormat); const rf = new Uint8Array(256 * h * 4); rf.set(rec.bufs.roof.array); U.uRoof.value = tex(rf, 256, h, THREE.RGBAFormat);
    this.state = new Uint8Array(256 * h); this.hidden = []; if (!test) for (const m of Array.isArray(lm) ? lm : lm.landmarks || []) for (const b of m.replaces || []) { const i = +String(b).slice(1); if (i < n) { this.state[i] = 2; this.hidden.push(i); } } U.uBState.value = tex(this.state, 256, h, THREE.RedFormat);
    this.mat = mk(0); this.fmat = mk(1); this.smat = mkShadow(0); this.fsmat = mkShadow(1); this.dmat = detMat();
    this.farG = new THREE.Group(); this.farG.name = 'bldfar'; this.detG = new THREE.Group(); this.detG.name = 'blddetail'; app.scene.add(this.farG, this.detG);
    const src = `const SIGN=(${signArt.toString()})();(${bldWorker.toString()})()`; this.w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); this.w.onmessage = e => this.msg(e.data); this.w.onerror = e => { console.error('bldworker', e.message, e.lineno); this.pend = 0; };
    const t = test ? null : app.terrain; const entA = rec.bufs.ent ? rec.bufs.ent.array.slice() : new Uint8Array(n);
    this.w.postMessage({ t: 'init', rec: full, own: U.uOwn.value, ent: entA, awn: AWN_PAL.map(hex), frames: FRAME_PAL.map(hex), hide: this.hidden, signs, brands, terrain: t ? { w: t.w, h_: t.h_, step: t.step, scale: t.scale, h: t.h, xmin: XMIN, zmin: ZMIN } : { w: 2, h_: 2, step: 1e5, scale: 1, h: new Float32Array(4).fill(10), xmin: XMIN, zmin: ZMIN } });
    this.layer = app.tiles.register({ name: 'bld', dir: 'bld' + sfx, radius: 620, hyst: 90, build: (d, i, j, g) => this.build(d, i, j, g), unload: r => this.unload(r) }); await app.tiles.loadIndex(this.layer);
    if (!test) this.loadFar(app); this.cube = new StreetCube(app); this.pend++; loadShopArt(app.quality.name).then(() => { this.pend--; }); this.pend--;
  },
  geo(d) { const b = d.bufs, g = new THREE.BufferGeometry(), A = (k, n, f, norm) => g.setAttribute(n, new THREE.BufferAttribute(b[k].array, b[k].itemSize, norm)); A('pos', 'position'); A('nrm', 'normal', 0, true); A('bid', 'bid'); A('wuv', 'wuv'); A('wdim', 'wdim'); A('kind', 'kind'); g.setIndex(new THREE.BufferAttribute(b.idx.array, 1)); g.computeBoundingSphere(); return g; },
  mesh(d, mat) { const m = new THREE.Mesh(this.geo(d), mat), M = d.meta; m.position.set(M.x0, M.y0, M.z0); m.scale.setScalar(M.scale); m.updateMatrix(); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; return m; },
  async loadFar(app) {
    const r = await fetch('data/bldfar/index.json').catch(() => null); if (!r?.ok) return; const j = await r.json(), list = (j.tiles || j).slice(); this.pend++;
    const one = async () => { while (list.length) { const k = list.shift(); try { const d = await loadDCB(`data/bldfar/${k}.bin`); if (!d) continue; const m = this.mesh(d, this.fmat); m.name = 'far' + k; this.farG.add(m); this.far.push(m); app.shadow.add(m, { material: this.fsmat }); app.shadow.invalidate(); } catch (e) { console.warn('bldfar', k, e.message); } } }; await Promise.all(Array.from({ length: 12 }, one)); this.pend--;
  },
  mark(ids, v) { for (const i of ids) if (this.state[i] !== 2) this.state[i] = v; U.uBState.value.needsUpdate = true; this.app.shadow.invalidate(); },
  build(d, i, j, g) {
    const m = this.mesh(d, this.mat), k = i + '_' + j, b = d.bufs; m.name = 'bld' + k; g.add(m); this.app.shadow.add(m, { material: this.smat }); const ids = new Set(b.bid.array); this.mark(ids, 1);
    const R = { k, i, j, m, ox: d.meta.x0, oz: d.meta.z0, ids, det: null, cx: (i + .5) * TILE, cz: (j + .5) * TILE }; this.recs.set(k, R); this.pend++;
    this.w.postMessage({ t: 'tile', k, d: { meta: d.meta, pos: b.pos.array, nrm: b.nrm.array, bid: b.bid.array, wuv: b.wuv.array, wdim: b.wdim.array, kind: b.kind.array, idx: b.idx.array } }); return R;
  },
  unload(rec) { const R = rec.out; if (!R) return; this.mark(R.ids, 0); this.dropDetail(R); this.dropFine(R); this.recs.delete(R.k); this.app.colliders.remove('bld:' + R.k); this.app.lamps.set('bld:' + R.k, null); this.w.postMessage({ t: 'drop', k: R.k }); },
  dropDetail(R) { if (!R.det) { R.want = 0; return; } R.want = 0; for (const m of R.det) { this.app.shadow.remove(m); this.detG.remove(m); m.geometry.dispose(); if (m.userData.tex) { m.userData.tex.dispose(); m.material.dispose(); } } R.det = null; this.app.shadow.invalidate(); },
  msg(m) {
    const R = this.recs.get(m.k);
    if (m.t === 'tile') { this.pend--; if (!R) return; if (m.ix.length) { for (let i = 0; i < m.ix.length; i++) { const o = m.ix[i] * 4, q = i * 4; this.shopD.set(m.ixv.subarray(q, q + 4), o); this.shopD.set(m.ixf.subarray(q, q + 4), o + 262144); this.shopD.set(m.ixa.subarray(q, q + 4), o + 524288); } U.uShop.value.needsUpdate = true; } R.m.geometry.setAttribute('wx', new THREE.BufferAttribute(m.wx, 4)); R.ready = 1; if (m.lamps.length) this.app.lamps.set('bld:' + m.k, m.lamps); if (m.segs.length) this.app.colliders.add('bld:' + m.k, { segs: m.segs }); }
    else if (m.t === 'detail') { this.pend--; if (!R || !R.want) return; const o = m.o; R.det = []; if (o.I.length) { const me = this.solid(o, R, 'det'); this.place(me, R); this.app.shadow.add(me, { max: 1 }); }
      this.app.shadow.invalidate(); }
    else if (m.t === 'signs') { this.pend--; if (R && R.want && R.det && m.g) this.lettering(R, m.g); }
    else if (m.t === 'fine') { this.pend--; if (!R || !R.wantF || !m.o.I.length) return; const me = R.fine = this.solid(m.o, R, 'fine'); me.updateMatrix(); me.updateMatrixWorld(true); me.matrixAutoUpdate = false; this.detG.add(me); this.app.shadow.add(me, { max: 1 }); this.app.shadow.invalidate(); }
  },
  solid(o, R, nm) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(o.X, 3)); g.setAttribute('normal', new THREE.BufferAttribute(o.N, 4, true)); g.setAttribute('aCol', new THREE.BufferAttribute(o.C, 4)); g.setAttribute('aUv', new THREE.BufferAttribute(o.U, 4)); g.setIndex(new THREE.BufferAttribute(o.I, 1)); g.computeBoundingSphere(); const me = new THREE.Mesh(g, this.dmat); me.name = nm + R.k; me.position.set(R.ox, 0, R.oz); return me; },
  dropFine(R) { R.wantF = 0; if (!R.fine) return; const m = R.fine; R.fine = null; this.app.shadow.remove(m); this.detG.remove(m); m.geometry.dispose(); this.app.shadow.invalidate(); },
  place(me, R) { me.updateMatrix(); me.updateMatrixWorld(true); me.matrixAutoUpdate = false; this.detG.add(me); R.det.push(me); },
  // ---- signs: one distance-field atlas (R8) and one mesh per tile, laid out by core/signart.js in the worker
  lettering(R, o) {
    const t = new THREE.DataTexture(o.T, o.W, o.H, THREE.RedFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; };
    const g = new THREE.BufferGeometry(), A = (n, a, k, norm) => g.setAttribute(n, new THREE.BufferAttribute(a, k, norm)); A('position', o.P, 3); A('normal', o.N, 4, true); A('aT', o.UV, 2); A('aA', o.A, 4); A('aB', o.B, 4); A('aK', o.K, 4); A('aC', o.C, 4); g.setIndex(new THREE.BufferAttribute(o.I, 1)); g.computeBoundingSphere();
    const me = new THREE.Mesh(g, signMat(t)); me.name = 'sign' + R.k; me.position.set(R.ox, 0, R.oz); me.userData.tex = t; me.renderOrder = 5; this.place(me, R);
  },
  update(dt, app) {
    if (!this.layer) return; const p = app.camera.position, V = Math.min(1.3, app.quality.view), F = { low: 0, medium: 24, high: 45, ultra: 80 }[app.quality.name] ?? 45;
    for (const R of this.recs.values()) { if (!R.ready) continue; const d = Math.hypot(Math.max(0, Math.abs(p.x - R.cx) - TILE / 2), Math.max(0, Math.abs(p.z - R.cz) - TILE / 2), Math.max(0, p.y - 90) * .8); if (!R.want && d < 170 * V) { R.want = 1; this.pend += 2; this.w.postMessage({ t: 'detail', k: R.k }); } else if (R.want && R.det && d > 230 * V) this.dropDetail(R);
      if (!R.wantF && d < F) { R.wantF = 1; this.pend++; this.w.postMessage({ t: 'fine', k: R.k }); } else if (R.wantF && R.fine && d > F + 40) this.dropFine(R); }
    this.cube?.update(dt);
  },
};
