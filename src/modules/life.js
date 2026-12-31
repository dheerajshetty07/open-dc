// Life that only Washington has: jets on the river approach, Marine helicopters, a motorcade, crews and the yellow boats on the Potomac, trains on the
// Long Bridge, geese, kickball on the Mall, school parties, kites, bucket drums, signs by Lafayette Square. Models: src/models/life/*.
// Everything runs on G.uTime. ?life=<event>[:seconds] moves the clock for checks: jet, dep, helo, river (helicopters along the river), motorcade[:route], geese, train, taxi.
import * as THREE from 'three';
import { G } from '../core/shading.js';
import { service } from '../core/service.js';
import { Glow, Wakes, Lines, draw } from '../models/life/kit.js';
import { atlas as aAir } from '../models/life/aircraft.js';
import { atlas as aPlane } from '../models/life/planes.js';
import { atlas as aBoat } from '../models/life/boats.js';
import { atlas as aTrain } from '../models/life/trains.js';
import { atlas as aSmall } from '../models/life/small.js';
import { Sky } from '../models/life/sky.js';
import { Railway } from '../models/life/railway.js';
import { River } from '../models/life/river.js';
import { Motorcade } from '../models/life/motorcade.js';
import { People } from '../models/life/people.js';
import { Birds } from '../models/life/birds.js';
const m4 = new THREE.Matrix4(), fr = new THREE.Frustum(), { min, max } = Math;
export default { name: 'life', busy: false, cost: 0, shown: true,
  setSurface(v) { this.shown = v; if (!v && this.sky) { this.people.hide(); for (const o of this.app.scene.children) if (o.name?.startsWith('life:')) o.visible = false; } },
  init(app) { this.app = app; if (app.params.has('veh') || app.params.get('life') === '0') return; [aAir, aPlane, aBoat, aTrain, aSmall].forEach(f => f()); this.glow = new Glow(app); this.wakes = new Wakes(app); this.lines = new Lines(app); this.sky = new Sky(app); this.river = new River(app, null); this.rail = new Railway(app); this.people = new People(app); this.people.lines = this.lines; this.birds = new Birds(app); this.dt0 = 0;
    const w = (app.params.get('life') || '').split(':'); this.motor = new Motorcade(app, w[0] === 'motorcade' ? { n: +w[1] || 0, lead: w[2] ? +w[2] : undefined } : null); if (w[0]) this.seek(w[0], +w[1] || 0);
    fetch('data/life.json').then(r => r.ok ? r.json() : null).then(d => { if (d) this.river.rails(d.rail); }).catch(() => {});
    this.F = { p: app.camera.position, see: (x, y, z, r) => { for (const p of fr.planes) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r) return false; return true; } }; },
  /** set the clock to `t` seconds into the next event of a kind */
  seek(kind, t) { const S = this.sky; let k = 3; if (kind === 'jet' || kind === 'dep') { S.seek = () => { const c = service(this.app).t, f = S.day.J.f.find(f => f[0] > c && f[1] === +(kind === 'jet')); if (f) S.shift = f[0] + t - c; }; if (S.day) S.seek(); } else if (kind === 'helo' || kind === 'river') { while (S.heloSlot(k).lawn !== (kind === 'helo')) k++; this.shift = S.heloSlot(k).t0 + t - G.uTime.value; } else if (kind === 'at') this.shift = t - G.uTime.value; },
  update(dt, app) { if (!this.sky || !this.shown) return; const t0 = performance.now(), T = this.T = G.uTime.value + (this.shift || 0), on = G.uNight.value, cam = app.camera, F = this.F; cam.updateMatrixWorld(); fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, m4.copy(cam.matrixWorld).invert())); F.p = cam.position;
    this.glow.begin(app.renderer.domElement.height); this.wakes.begin(); this.lines.begin(); this.sky.update(T, dt, F, this.glow, on); this.river.update(T, dt, F, this.glow, this.wakes, on, G.uSeason.value); this.rail.update(F); this.motor.update(T, dt, F, this.glow); this.birds.update(T, dt, F); this.people.update(T, dt, F, on, null, true); this.glow.end(); this.wakes.end(); this.lines.end();
    this.cost += (performance.now() - t0 - this.cost) * .03; } };
