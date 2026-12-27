// Cascaded sun shadows in one 2x2 depth atlas. Far cascades refresh rarely, so a static city costs almost nothing.
import * as THREE from 'three';
import { G, NC } from './shading.js';
export class Shadows {
  constructor(renderer, size = 4096) {
    this.r = renderer; this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.items = new Set(); this.frame = 0; this.dirty = true;
    this.rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType), generateMipmaps: false, format: THREE.RedFormat });
    this.rt.depthTexture.compareFunction = THREE.LessEqualCompare; this.rt.depthTexture.minFilter = this.rt.depthTexture.magFilter = THREE.LinearFilter;
    G.uShadowMap.value = this.rt.depthTexture;
    this.cams = Array.from({ length: NC }, () => new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 3000)); this.last = Array.from({ length: NC }, () => ({ p: new THREE.Vector3(1e9), f: -1e9 }));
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
    const todo = [];
    for (let c = 0; c < NC; c++) { const L = this.last[c], ctr = cp.clone().addScaledVector(dir, splits[c] * 0.42), moved = ctr.distanceTo(L.p) > splits[c] * 0.10; if (this.dirty || (c === 0) || (this.frame - L.f >= this.every[c] && (moved || sunMoved || c === 1)) || ctr.distanceTo(L.p) > splits[c] * 0.3) todo.push([c, ctr]); }
    if (sunMoved && this.frame % 4 === 0) this.sun.copy(sun);
    this.dirty = false; this.frame++;
    if (!todo.length) return;
    const R = this.r, old = R.getRenderTarget(), ac = R.autoClear; R.setRenderTarget(this.rt); R.autoClear = false; const h = this.size / 2;
    for (const [c, ctr] of todo) {
      const rad = splits[c] * 0.92, cam = this.cams[c], tx = 2 * rad / h; G.uShadowTexel.value.setComponent(c, tx);
      cam.left = cam.bottom = -rad; cam.right = cam.top = rad; cam.near = 1; cam.far = 2600; cam.updateProjectionMatrix();
      cam.position.copy(ctr).addScaledVector(sun, 1300); cam.up.set(0, 0, 1); cam.lookAt(ctr); cam.updateMatrixWorld();
      // snap to texels
      const v = ctr.clone().applyMatrix4(cam.matrixWorldInverse), ax = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), ay = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      const o = new THREE.Vector3(0, 0, 0).applyMatrix4(cam.matrixWorldInverse); cam.position.addScaledVector(ax, ((o.x / tx) % 1) * tx).addScaledVector(ay, ((o.y / tx) % 1) * tx); cam.updateMatrixWorld();
      for (const it of this.items) { let vis = it.src.visible && c <= it.max; for (let q = it.src.parent; vis && q; q = q.parent) if (!q.visible) vis = false; it.p.visible = vis; if (vis) { it.p.matrixWorld.copy(it.src.matrixWorld); if (it.p.isInstancedMesh) { it.p.count = it.src.count; it.p.instanceMatrix = it.src.instanceMatrix; it.p.boundingSphere = it.src.boundingSphere; } } }
      const X = (c & 1) * h, Y = (c >> 1) * h; this.rt.viewport.set(X, Y, h, h); this.rt.scissor.set(X, Y, h, h); this.rt.scissorTest = true; R.setRenderTarget(this.rt); R.clear(true, true, false); R.render(this.scene, cam);
      const M = G.uShadowMat.value[c]; M.set(0.25, 0, 0, 0.25 + (c & 1) * 0.5, 0, 0.25, 0, 0.25 + (c >> 1) * 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      this.last[c].p.copy(ctr); this.last[c].f = this.frame;
    }
    this.rt.viewport.set(0, 0, this.size, this.size); this.rt.scissorTest = false; R.autoClear = ac; R.setRenderTarget(old);
  }
}
