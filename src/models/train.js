// Metro cars: instancing and levels of detail. Origin at top of rail, car centre, cab end towards -z.
// 7000 series: a cab car and a middle car. 3000/6000 series: every car has a cab. Each has a full model (interior, glass) and a cheap one for distance.
// Sizes: traindims.js (read its header first: it says who draws what). Shapes: body7.js, body6.js, traininside.js. Look: trainmat.js.
import * as THREE from 'three';
import { B, bend, trucks } from './trainkit.js';
import { shell7, gear7, paint7 } from './body7.js';
import { shell6, gear6, paint6 } from './body6.js';
import { shellIn, fitIn, paintInside, paintStrip, turnPage, STRIP } from './traininside.js';
import { trainMaterials } from './trainmat.js';
import { decalAtlas } from './traindecals.js';
import { T7 } from './traindims.js';
export { destAtlas } from './traindecals.js';
export { CAR, FLOOR, doorsOf, consist, seatRows, seatsOf, standsOf, typeOf } from './traindims.js';
/** door centres of the 7000 series; use doorsOf(old) for a given train */
export const DOORS = T7.doors;
/** metres to the camera from which the simple models are used */
export const LODD = 46;
/** metres to the middle of a car from which its inside is drawn with fewer points: the rider's own car is always full */
export const LODM = 13;

/** one car: g = body and interior, gl = glass */
export function car(cab, old, lod, lite = false) {
  const g = new B(), gl = new B(); gl.set(0, '#ffffff'); (old ? shell6 : shell7)(g, gl, cab, lod); if (!lod) shellIn(g, gl, old, cab, lite);
  bend(g); bend(gl); (old ? gear6 : gear7)(g, cab, lod, gl); trucks(g, lod); if (!lod) fitIn(g, gl, old, cab, lite);
  return { g, gl };
}
/** [has a cab, older]: 7000 cab, 7000 middle, older; then the same three for distance, then the same with a simpler inside */
const KINDS = [[true, false], [false, false], [true, true]];

export class Trains {
  constructor(app, uni, max = 128) {
    this.app = app; this.max = max; this.map = document.createElement('canvas'); [this.map.width, this.map.height] = STRIP; const mt = this.mapT = new THREE.CanvasTexture(this.map); mt.anisotropy = 8; const M = trainMaterials({ ...uni, uDec: { value: decalAtlas([paint7, paint6, paintInside]) }, uMap: { value: mt } }); this.strip([]);
    this.mats = M; this.sets = KINDS.concat(KINDS, KINDS).map(() => ({ m: [], n: 0, tris: 0 })); for (const i of [3, 4, 5]) this.make(i); // the simple cars, seen from afar on bridges and open track
  }
  /** builds a car when the first one comes near: most visits never do, and all nine models took longer than any other module at the start */
  make(i) {
    const { app, max, mats: M } = this, s = this.sets[i], k = car(...KINDS[i % 3], i > 2 && i < 6, i > 5), i0 = s.i0 = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), i1 = s.i1 = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); i0.setUsage(THREE.DynamicDrawUsage); i1.setUsage(THREE.DynamicDrawUsage);
    const out = s.m = [[k.g, M.mat], [k.gl, M.glass]].filter(([gb]) => gb.i.length).map(([gb, m]) => { const b = gb.build(true), g = new THREE.InstancedBufferGeometry(); g.index = b.index; for (const a of Object.keys(b.attributes)) g.setAttribute(a, b.attributes[a]); g.setAttribute('i0', i0); g.setAttribute('i1', i1); const me = new THREE.InstancedMesh(g, m, max); me.count = 0; me.visible = false; me.frustumCulled = false; me.instanceMatrix.setUsage(THREE.DynamicDrawUsage); app.scene.add(me); return me; });
    if (out[1]) { out[1].instanceMatrix = out[0].instanceMatrix; out[1].renderOrder = 5; } s.tris = k.g.tris + k.gl.tris; app.shadow.add(out[0], { dynamic: true, max: 1 });
  }
  /** builds what is still missing, while the screen is black on the way into a station */
  warm() { this.sets.forEach((s, i) => { if (!s.m.length) this.make(i); }); }
  begin() { for (const s of this.sets) s.n = 0; }
  /** type 0 cab car, 1 middle car (7000 only); a = [door right, door left, service, older], b = [0 leading cab | 1 rear cab | 2 cab coupled to another | -1 no cab, s, direction, number]; d = metres to the camera */
  add(type, mat, a, b, d = 0) { const i = (a[3] ? 2 : type) + (d > LODD ? 3 : d > LODM ? 6 : 0), s = this.sets[i]; if (!s.m.length) this.make(i); if (s.n >= this.max) return; s.m[0].setMatrixAt(s.n, mat); s.i0.array.set(a, s.n * 4); s.i1.array.set(b, s.n * 4); s.n++; }
  end() { for (const s of this.sets) { for (const m of s.m) { m.count = s.n; m.visible = s.n > 0; } if (!s.n) continue; s.m[0].instanceMatrix.needsUpdate = true; s.i0.needsUpdate = s.i1.needsUpdate = true; } }
  /** what the screens in the cars show: names of the stops to come, last one is the terminus; o = { line, colour, here, side } (paintStrip in traininside.js) */
  strip(names, o = {}) { const key = names.join('|') + '#' + [o.line, o.here, o.side]; if (key === this.mapKey) { if (turnPage(this.map, performance.now() / 1000)) this.mapT.needsUpdate = true; return; } this.mapKey = key; paintStrip(this.map, names, o); this.mapT.needsUpdate = true; }
}
