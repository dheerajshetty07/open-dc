import * as THREE from 'three';
import { App } from './core/app.js';
import { MODULES } from './modules/index.js';
import studio from './studio.js';
import { texState } from './core/textures.js';
const params = new URLSearchParams(location.search);
const app = window.app = new App(document.getElementById('c'), params);
window.THREE = THREE;
(async () => {
  await app.loadTerrain();
  const want = params.get('mods')?.split(',');
  if (params.has('studio')) await app.use([studio]);
  else await app.use(want ? MODULES.filter(m => want.includes(m.name)) : MODULES);
  // cam=x,y,z,tx,ty,tz : fixed camera for screenshots. y prefixed with 'g' = metres above ground (e.g. g1.7)
  if (params.has('cam')) { const v = params.get('cam').split(','); const Y = (s, x, z) => s[0] === 'g' ? app.groundY(x, z) + +s.slice(1) : +s; const [x, , z, tx, , tz] = v.map(s => +s.replace('g', '')); app.fixedCam = true; const set = () => { app.camera.position.set(x, Y(v[1], x, z), z); app.camera.lookAt(tx, Y(v[4], tx, tz), tz); if (params.has('fov')) { app.camera.fov = +params.get('fov'); app.camera.updateProjectionMatrix(); } }; set(); app.modules.push({ name: 'fixedcam', update: set }); }
  app.start();
  const t0 = performance.now(); let calm = 0;
  const poll = () => { const idle = texState.ready && app.tiles.idle && app.modules.every(m => m.busy !== true); app.settled = idle; calm = idle ? calm + 1 : 0; if (calm > 10 || performance.now() - t0 > 60000) { app.booting = false; app.emit('ready'); setTimeout(() => { window.__ready = true; }, app.shot ? 350 : 0); } else setTimeout(poll, 60); }; poll();
})();
