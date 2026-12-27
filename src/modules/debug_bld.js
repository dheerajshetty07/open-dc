// Massing preview for pipeline/buildings.py. Active only with ?dbgbld=1 (near tiles), 2 (far blocks), 3 (colour by facing class).
import * as THREE from 'three';
import { patch } from '../core/shading.js';
export default { name: 'debug_bld', async init(app) {
  const m = +app.params.get('dbgbld'); if (!m) return;
  const mat = patch(new THREE.MeshStandardMaterial({ roughness: .85 }), { key: 'dbgbld' + m, vertexPars: 'attribute vec4 kind;attribute vec2 wuv,wdim;attribute float bid;varying vec4 vK;varying vec2 vU,vD;varying float vB;', vertex: 'vK=kind;vU=wuv/64.;vD=wdim/64.;vB=bid;', fragmentPars: 'varying vec4 vK;varying vec2 vU,vD;varying float vB;',
    surface: `int k=int(vK.x+.5),f=int(vK.y+.5);float r=dcHash1(vB);vec3 c=mix(vec3(.55,.30,.22),vec3(.72,.66,.56),step(.45,r));if(vD.y>16.)c=mix(vec3(.7,.68,.63),vec3(.5,.52,.54),r);
     if(k==0&&f<2){float n=max(1.,floor(vD.x/3.)),w=vD.x/n;vec2 g=vec2(fract(vU.x/w)*w,fract(vU.y/3.4)*3.4);if(abs(g.x-w*.5)<.6&&g.y>1.&&g.y<2.8&&vU.y<vD.y-.7){c=vec3(.06,.08,.1);s.rough=.2;}if(vU.y>vD.y-.5&&vU.y<vD.y)c*=1.25;}
     if(k==1)c=vec3(.42,.42,.41);if(k==2)c=vec3(.23,.24,.27);if(k==3)c=vec3(.62,.6,.56);if(k==4)c=vec3(.5,.5,.52);if(k==5)c=vec3(.75,.75,.78);
     ${m === 3 ? 'if(k==0)c=f==0?vec3(.1,.6,.15):f==1?vec3(.7,.45,.05):vec3(.6,.05,.05);if(k==4)c=vec3(.1,.2,.7);' : ''} s.albedo=c;` });
  const layer = app.tiles.register({ name: 'dbgbld', dir: m === 2 ? 'bldfar' : 'bld', radius: 1300, build(d, i, j, g) {
    const ge = new THREE.BufferGeometry(), b = d.bufs; for (const [n, k] of [['position', 'pos'], ['normal', 'nrm'], ['kind', 'kind'], ['wuv', 'wuv'], ['wdim', 'wdim'], ['bid', 'bid']]) ge.setAttribute(n, new THREE.BufferAttribute(b[k].array, b[k].itemSize, b[k].normalized)); ge.setIndex(new THREE.BufferAttribute(b.idx.array, 1));
    const me = new THREE.Mesh(ge, mat); me.position.set(d.meta.x0, d.meta.y0, d.meta.z0); me.scale.setScalar(d.meta.scale); ge.computeBoundingSphere(); g.add(me); app.shadow.add(me); } });
  if (m === 2) { layer.index = new Set(); const { loadDCB } = await import('../core/dcb.js'); const ix = await (await fetch('data/bldfar/index.json')).json(); for (const k of ix.tiles) { const g = new THREE.Group(); layer.build(await loadDCB(`data/bldfar/${k}.bin`), 0, 0, g); app.scene.add(g); } } else await app.tiles.loadIndex(layer);
  const t = app.terrain, s = 2, W = (t.w - 1) / s + 1 | 0, H = (t.h_ - 1) / s + 1 | 0, P = new Float32Array(W * H * 3), I = new Uint32Array((W - 1) * (H - 1) * 6); let q = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 3; P[o] = i * 4 * s - 13 * 256; P[o + 2] = j * 4 * s - 13 * 256; P[o + 1] = t.h[j * s * t.w + i * s] * t.scale; if (i < W - 1 && j < H - 1) { const a = j * W + i; I.set([a, a + W, a + 1, a + 1, a + W, a + W + 1], q); q += 6; } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(P, 3)); ge.setIndex(new THREE.BufferAttribute(I, 1)); ge.computeVertexNormals(); app.scene.add(new THREE.Mesh(ge, patch(new THREE.MeshStandardMaterial({ color: 0x6d7364, roughness: 1 }), { key: 'dbgter' })));
} };
