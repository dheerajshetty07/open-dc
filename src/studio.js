// Landmark studio: ?studio=<id>&view=front|back|left|right|q1|q2|top|eye|<az,el,dist-factor[,height]>
import * as THREE from 'three';
import { patch } from './core/shading.js';
import lm from './modules/landmarks.js';
export default { name: 'studio', get busy() { return this.app?.lmBusy > 0 || !this.ok; },
  async init(app) { this.app = app; app.lmBusy = 0; lm.app = app; const id = app.params.get('studio'); const all = await fetch('data/landmarks/index.json').then(r => r.json()); const m = { ...all.find(q => q.id === id) }; if (!m.id) throw new Error('no baked landmark ' + id); const f = m.front; m.x = m.z = 0; m.y = 0; m.front = 180; const L = this.L = lm.add(m);
    const g = new THREE.Mesh(new THREE.CircleGeometry(Math.max(300, m.radius * 5), 64).rotateX(-Math.PI / 2), patch(new THREE.MeshStandardMaterial({ color: 0x9a978e }), { surface: 'dcSurf(uTime<-1.?0:15,vWp.xz,vWp,N,V,s);' })); g.position.y = -.02; app.scene.add(g);
    const R = m.radius, H = m.height, v = app.params.get('view') || 'q1', P = { front: [0, 8, 1], back: [180, 8, 1], left: [-90, 8, 1], right: [90, 8, 1], q1: [35, 16, 1], q2: [-145, 22, 1], top: [0, 85, 1.1], eye: [12, 0, .8] }[v] || v.split(',').map(Number); const az = P[0] * Math.PI / 180, el = P[1] * Math.PI / 180, D = Math.max(R * 1.0, H * .9) * 2.05 * P[2], ty = P[3] ?? H * .45; app.fixedCam = true; app.camera.fov = +(app.params.get('fov') || 40); app.camera.updateProjectionMatrix(); const eye = P[1] === 0;
    app.camera.position.set(Math.sin(az) * Math.cos(el) * D, eye ? 1.7 : ty + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); app.camera.lookAt(0, ty, 0); const lod = app.params.get('lod'); L.m = { ...L.m, lod: lod === '1' ? [-1, 1e9] : lod === '2' ? [-1, -1] : [1e9, 1e9] }; if (!app.params.has('t')) app.sky.setTime(15.5); this.ok = true; },
  update(dt, app) { this.L?.update(app.camera.position); } };
