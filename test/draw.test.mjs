import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
import { split, clearPass } from '../src/core/clearpass.js'; import { due } from '../src/core/shadow.js';
import { remember } from '../src/core/glmemory.js';

const mesh = (o = {}, name = '') => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(o)); m.name = name; return m; }, glass = { transparent: true, depthWrite: false };
const city = () => { const S = new THREE.Scene(), g = new THREE.Group(), off = new THREE.Group(), wall = mesh({}, 'wall'), solid = mesh({}, 'keep'); off.visible = false; solid.userData.cannotReceiveAO = true; const shy = mesh(glass, 'shy'); shy.userData.treatAsOpaque = true;
  off.add(mesh(glass, 'hidden')); wall.add(mesh(glass, 'on wall')); g.add(mesh(glass, 'water'), wall, mesh({ transparent: true }, 'decal'), solid, shy); S.add(new THREE.DirectionalLight(), g, off, mesh(glass, 'sign')); return S; };
/** what n8ao 2.1.2 would show in its two passes: it sets .visible on everything that has a material */
const theirs = S => [o => o.material.transparent && !o.material.depthWrite && !o.userData.treatAsOpaque || !!o.userData.cannotReceiveAO, o => o.material.transparent && o.material.depthWrite && !o.userData.treatAsOpaque].map(want => { const out = [], walk = o => { if (!o.visible || o.material && !want(o)) return; if (o.material) out.push(o.name); o.children.forEach(walk); }; walk(S); return out; });

test('the short lists hold what n8ao would draw, in its order', () => {
  const S = city(), L = split(S); assert.deepEqual([L.a, L.b].map(l => l.map(o => o.name)), theirs(S)); assert.deepEqual(L.a.map(o => o.name), ['water', 'keep', 'sign']); assert.deepEqual(L.b.map(o => o.name), ['decal']); assert.equal(L.lights.length, 1);
});
test('see-through things that carry others, or groups with a drawing order, go n8ao\'s own way', () => {
  const S = city(), m = mesh(glass); m.add(mesh()); S.add(m); assert.equal(split(S), null); const Q = city(); Q.children[1].renderOrder = 2; assert.equal(split(Q), null);
});
test('the city is whole again after the pass, also when drawing fails', () => {
  const S = city(), kids = S.children, hook = S.onBeforeRender, drawn = []; let fail = false; S.background = new THREE.Color(1, 0, 0);
  const r = { autoClearDepth: true, capabilities: {}, getClearAlpha: () => 1, getClearColor: c => c.set(0x123456), setClearColor(c, a) { this.c = [new THREE.Color(c).getHex(), a]; }, setRenderTarget() {}, clear() {}, render: s => { assert.equal(s.background, null); drawn.push(s.children.filter(o => !o.isLight).map(o => o.name)); if (fail) throw new Error('lost'); } };
  const ao = { scene: S, configuration: {}, renderTransparency() {}, beautyRenderTarget: {}, depthCopyPass: { material: { uniforms: { depthTexture: {}, reverseDepthBuffer: {} } }, render() {} } }; clearPass(ao); assert.equal(ao.configuration.transparencyAware, true);
  for (fail of [false, true]) { if (fail) assert.throws(() => ao.renderTransparency(r)); else { ao.renderTransparency(r); assert.deepEqual(drawn, theirs(S)); } assert.equal(S.children, kids); assert.equal(S.onBeforeRender, hook); assert.equal(S.background.getHex(), 0xff0000); assert.equal(S.matrixWorldAutoUpdate, true); assert.equal(r.autoClearDepth, true); assert.deepEqual(r.c, [0x123456, 1]); }
});
test('a change redraws the near shadows at once and the far ones one per frame', () => {
  const every = [1, 2, 6, 20], still = [0, 0, 0, 0], L = [0, 0, 0, 0].map((_, c) => ({ f: 100 - c, stale: true })), seen = [];
  for (let f = 101; f < 104; f++) { const t = due(L, still, f, every, false, false); seen.push(t); for (const c of t) { L[c].f = f + 1; L[c].stale = false; } }
  assert.deepEqual(seen, [[0, 1, 3], [0, 2], [0]]);
  L.forEach(l => { l.stale = true; }); assert.deepEqual(due(L, still, 104, every, false, true), [0, 1, 2, 3], 'pictures wait for nothing'); assert.deepEqual(due(L, [9, 9, 9, 9], 104, every, false, false), [0, 1, 2, 3], 'a jump to another place');
  let n = [0, 0]; for (let f = 200; f < 240; f++) { L.forEach(l => { l.stale = true; }); for (const c of due(L, still, f, every, false, false)) { L[c].f = f + 1; L[c].stale = false; if (c > 1) n[c - 2]++; } } assert.deepEqual(n, [20, 20], 'neither far one is forgotten while tiles keep coming');
});
test('upload settings are remembered, everything else is still asked', () => {
  const asked = [], sent = [], gl = { UNPACK_ROW_LENGTH: 1, UNPACK_IMAGE_HEIGHT: 2, UNPACK_SKIP_PIXELS: 3, UNPACK_SKIP_ROWS: 4, UNPACK_SKIP_IMAGES: 5, pixelStorei(k, v) { sent.push([k, v]); }, getParameter(k) { asked.push(k); return 'card'; } }; remember(gl);
  assert.equal(gl.getParameter(1), 0); gl.pixelStorei(1, 640); gl.pixelStorei(9, true); assert.equal(gl.getParameter(1), 640); assert.equal(gl.getParameter(9), 'card'); assert.deepEqual(asked, [9]); assert.deepEqual(sent, [[1, 640], [9, true]]);
});
