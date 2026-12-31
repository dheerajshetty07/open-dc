// Cascaded sun shadows in one 2x2 depth atlas. Far cascades refresh rarely, so a static city costs almost nothing.
import * as THREE from 'three';
import { G, NC } from './shading.js';
/** which cascades to draw now. L = [{ f: frame last drawn, stale: the city changed since }], moved = how far each centre went, in parts of its range.
 *  A change redraws the two near ones at once and one far one per frame, oldest first: new tiles arrive in rows, and four drawings of half the city in one frame are a jolt. */
export function due(L, moved, frame, every, sunMoved, all) {
  const must = L.map((l, c) => c === 0 || moved[c] > 0.3 || (c === 1 || all) && l.stale || frame - l.f >= every[c] && (moved[c] > 0.1 || sunMoved || c === 1));
  let far = -1; if (!must.some((m, c) => m && c > 1)) L.forEach((l, c) => { if (c > 1 && l.stale && (far < 0 || l.f < L[far].f)) far = c; }); return L.map((l, c) => c).filter(c => must[c] || c === far);
}
export class Shadows {
  constructor(renderer, size = 4096) {
    this.r = renderer; this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.items = new Set(); this.frame = 0; this.dirty = true;
    this.rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType), generateMipmaps: false, format: THREE.RedFormat });
    this.rt.depthTexture.compareFunction = THREE.LessEqualCompare; this.rt.depthTexture.minFilter = this.rt.depthTexture.magFilter = THREE.LinearFilter;
    G.uShadowMap.value = this.rt.depthTexture;
    this.cams = Array.from({ length: NC }, () => new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 3000)); this.last = Array.from({ length: NC }, () => ({ p: new THREE.Vector3(1e9), f: -1e9, stale: true }));
    this.sun = new THREE.Vector3(); this.size = size; this.every = [1, 2, 6, 20];
    this.mat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
  }
  /** Register a mesh (Mesh or InstancedMesh) as a caster. opts: { material: depth material for custom vertex motion/alpha, max: highest cascade index that draws it (default 3), geometry } */
  add(mesh, o = {}) {
    const m = o.material || this.mat, g = o.geometry || mesh.geometry; let p;
    if (mesh.isInstancedMesh) { p = new THREE.InstancedMesh(g, m, 0); p.instanceMatrix = mesh.instanceMatrix; } else p = new THREE.Mesh(g, m);
    p.matrixAutoUpdate = false; p.matrixWorldAutoUpdate = false; p.frustumCulled = mesh.frustumCulled; const it = { src: mesh, p, max: o.max ?? 3, dyn: !!o.dynamic }; mesh.__sh = it; this.items.add(it); this.scene.add(p); this.dirty = true; return it;
  }
  remove(mesh) { const it = mesh.__sh; if (!it) return; this.items.delete(it); this.scene.remove(it.p); mesh.__sh = null; if (it.p.isInstancedMesh) it.p.dispose?.call && 0; }
  invalidate() { this.dirty = true; }
  update(camera, focus) {
    if (!G.uShadowOn.value || G.uSunDir.value.y < -0.02) return;
    const sun = G.uSunDir.value, s = G.uShadowSplit.value, splits = [s.x, s.y, s.z, s.w], sunMoved = sun.distanceToSquared(this.sun) > 2e-6; const cp = camera.getWorldPosition(new THREE.Vector3()), dir = camera.getWorldDirection(new THREE.Vector3());
    const ctr = splits.map(d => cp.clone().addScaledVector(dir, d * 0.42)); if (this.dirty) for (const L of this.last) L.stale = true;
    const todo = due(this.last, this.last.map((L, c) => ctr[c].distanceTo(L.p) / splits[c]), this.frame, this.every, sunMoved, this.all);
    if (sunMoved && this.frame % 4 === 0) this.sun.copy(sun);
    this.dirty = false; this.frame++;
    if (!todo.length) return;
    const R = this.r, old = R.getRenderTarget(), ac = R.autoClear; R.setRenderTarget(this.rt); R.autoClear = false; const h = this.size / 2;
    const now = []; for (const it of this.items) { let vis = it.src.visible; for (let q = it.src.parent; vis && q; q = q.parent) vis = q.visible; if (!vis) { it.p.visible = false; continue; } now.push(it); it.p.matrixWorld.copy(it.src.matrixWorld); if (it.p.isInstancedMesh) { it.p.count = it.src.count; it.p.instanceMatrix = it.src.instanceMatrix; it.p.boundingSphere = it.src.boundingSphere; } }
    for (const c of todo) {
      const rad = splits[c] * 0.92, cam = this.cams[c], tx = 2 * rad / h; G.uShadowTexel.value.setComponent(c, tx);
      cam.left = cam.bottom = -rad; cam.right = cam.top = rad; cam.near = 1; cam.far = 2600; cam.updateProjectionMatrix();
      cam.position.copy(ctr[c]).addScaledVector(sun, 1300); cam.up.set(0, 0, 1); cam.lookAt(ctr[c]); cam.updateMatrixWorld();
      // snap to texels
      const ax = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), ay = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      const o = new THREE.Vector3(0, 0, 0).applyMatrix4(cam.matrixWorldInverse); cam.position.addScaledVector(ax, ((o.x / tx) % 1) * tx).addScaledVector(ay, ((o.y / tx) % 1) * tx); cam.updateMatrixWorld();
      for (const it of now) it.p.visible = c <= it.max;
      const X = (c & 1) * h, Y = (c >> 1) * h; this.rt.viewport.set(X, Y, h, h); this.rt.scissor.set(X, Y, h, h); this.rt.scissorTest = true; R.setRenderTarget(this.rt); R.clear(true, true, false); R.render(this.scene, cam);
      const M = G.uShadowMat.value[c]; M.set(0.25, 0, 0, 0.25 + (c & 1) * 0.5, 0, 0.25, 0, 0.25 + (c >> 1) * 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      this.last[c].p.copy(ctr[c]); this.last[c].f = this.frame; this.last[c].stale = false;
    }
    this.rt.viewport.set(0, 0, this.size, this.size); this.rt.scissorTest = false; R.autoClear = ac; R.setRenderTarget(old);
  }
}
