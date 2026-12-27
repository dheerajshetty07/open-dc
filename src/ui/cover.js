// The opening flight and the place where the visitor first stands.
import * as THREE from 'three';
export const START = { x: -1228, z: 23.3, yaw: 90, hour: 17.9, pitch: .02 };
const V = (...a) => new THREE.Vector3(...a);
/** returns step(dt) -> black 0..1. One slow pass up the Reflecting Pool, over the Monument grounds and down the Mall, then again. */
export function flight(app) {
  const P = new THREE.CatmullRomCurve3([V(-1190, 13, 34), V(-1010, 11, 29), V(-820, 16, 24), V(-620, 32, 12), V(-420, 48, -45), V(-190, 58, -118), V(60, 60, -128), V(330, 54, -40), V(640, 46, 12), V(980, 50, 8)], false, 'centripetal'), L = new THREE.CatmullRomCurve3([V(0, 62, 0), V(0, 60, 0), V(0, 58, 0), V(0, 62, 0), V(0, 60, 0), V(300, 46, -10), V(1000, 40, -20), V(2271, 52, -35), V(2271, 56, -35), V(2271, 56, -35)], false, 'centripetal');
  const T = 64, p = V(), l = V(), c = app.camera; let t = 0; c.fov = 46; c.updateProjectionMatrix();
  return dt => { if (!app.booting) t += dt; if (t > T) t = 0; const u = t / T, e = u * .86 + .14 * u * u; P.getPointAt(Math.min(.999, e), p); L.getPoint(Math.min(.999, P.getUtoTmapping(Math.min(.999, e))), l); const g = app.groundY(p.x, p.z); c.position.set(p.x, Math.max(p.y, g + 3), p.z); c.lookAt(l); return app.booting ? 1 : Math.max(1 - t / 1.6, (t - T + 1.6) / 1.6, 0); };
}
