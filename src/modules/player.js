// The visitor: walk, bike, car, drone, passenger. Movement, spring-arm camera, interaction prompt. Contract: docs/PLAYER.md
import * as THREE from 'three';
import { G } from '../core/shading.js';
import { Input } from '../core/input.js';
import { Physics } from '../core/physics.js';
import * as avatar from '../models/avatar.js';
import { makeCar, CAR } from '../models/playercar.js';
import { ll } from '../core/frame.js';
import { tagFade } from '../core/nearfade.js';
import { MASS, ticks } from '../core/crash.js';
import { TYRES, ashore, freshKnees, knees, lift, lock, pedals, rise, wheel } from '../core/feel.js';
const { makePerson, makeBike, BIKE } = avatar;
const { min, max, abs, hypot, sin, cos, PI, exp, atan2, tan, sign } = Math, V3 = THREE.Vector3;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, wrap = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; }, k = (r, dt) => 1 - exp(-r * dt);
const BOOST = { walk: [1, 2, 4], bike: [1, 2, 4], car: [1, 2, 3], fly: [1, 2, 4] };
const R = .29, HGT = 1.74, WALK = 2.0, RUN = 6.2, GRAV = 19, JUMP = 6.1, EYE = 1.655;
const LOOKS = [ // winter .. autumn
  { skin: 0xd9a47c, hair: 0x3a2618, top: 0x2b3a52, bottom: 0x3b3f46, shoes: 0x5a3c26, bag: 0xb5532f, inner: 0xb5532f, parts: ['hShort', 'coat', 'scarf', 'beanie', 'backpack'], build: -.1 },
  { skin: 0xd9a47c, hair: 0x3a2618, top: 0x4c6b7d, bottom: 0x8a7c62, shoes: 0xf2f0ea, bag: 0xb5532f, parts: ['hShort', 'hood', 'jacket', 'backpack'], build: -.1 },
  { skin: 0xd9a47c, hair: 0x3a2618, top: 0xe9e4d8, bottom: 0x4a5a6d, shoes: 0xf2f0ea, bag: 0xb5532f, parts: ['hShort', 'collar', 'backpack'], sleeves: 'short', shorts: true, build: -.1 },
  { skin: 0xd9a47c, hair: 0x3a2618, top: 0x7a3b2e, bottom: 0x2c3b55, shoes: 0x5a3c26, bag: 0x3d5a4a, parts: ['hShort', 'jacket', 'collar', 'backpack'], build: -.1 }];
const V9 = new V3(), T = { a: new V3(), b: new V3(), c: new V3(), d: new V3(), e: new V3() };

class Player {
  constructor(app) {
    this.app = app; this.pos = new V3(); this.vel = new V3(); this.yaw = PI / 2; this.pitch = -.08; this.heading = PI / 2; this.mode = 'walk'; this.first = false; this.dist = 3.4; this.arm = 3.4; this.grounded = true; this.air = 0; this.kn = freshKnees(); this.turn = 0; this.accel = 0; this.safe = []; this.safeT = 0; this.holdT = 0; this.cam = { p: new V3(), q: new THREE.Quaternion(), fov: 62 }; this.blend = 1; this.bp = new V3(); this.bq = new THREE.Quaternion(); this.bf = 62; this.kick = 0; this.lookX = 0; this.lookIdle = 9; this.stillT = 0; this.vehicle = null; this.bike = null; this.car = null; this.bikes = []; this.lampT = 0; this.side = 1; this.sideX = .5; this.bias = 0; this.rays = new Float32Array(6).fill(14); this.rayN = 0; this.piv = new V3(); this.lead = 0; this.water = 0;
    this.input = app.input = new Input(app); this.phys = app.physics = new Physics(app); this.person = makePerson(LOOKS[app.sky.season ?? 1], { app }); app.scene.add(this.person.root); this.season = app.sky.season;
  }
  /** how far the body is seen above (+) or below (-) where the feet are: steps and kerbs are taken up by the knees */
  get off() { return this.kn.x; }
  set off(x) { Object.assign(this.kn, freshKnees(), { x }); }
  get fwd() { return T.e.set(sin(this.yaw), 0, -cos(this.yaw)); }
  /** speed setting, kept apart for each way of getting around */
  get boost() { return this.boosts?.[this.mode] || 1; }
  cycleBoost() { const L = BOOST[this.mode]; if (!L) return; (this.boosts ||= {})[this.mode] = L[(L.indexOf(this.boost) + 1) % L.length]; this.app.emit('boost', this.boost); }
  /** the module that can fast forward right now: bus, train or platform */
  skipper() { const m = this.app.byName; return m.buses?.canSkip?.() ? m.buses : m.metro?.canSkip?.() ? m.metro : null; }
  /** what others read as the body's speed in m/s */
  get speed() { return this.mode === 'bike' ? abs(this.bike.v) : hypot(this.vel.x, this.vel.z); }

  // ---------------------------------------------------------------- placement
  teleport(x, z, yaw, y) {
    // travel from the map or search: stand at the best open spot near the target instead of on the exact point
    if ((y === undefined || y === null) && this.app.ui?.busyGo && !this.arriving) { const q = this.placeAt(x, z); return this.arrive(x, z, { lookAt: q, yaw: q || !yaw ? undefined : yaw }); }
    if (this.mode === 'ride') this.leave(null, true); if (this.mode === 'car' || this.mode === 'bike') this.setMode('walk', { silent: true }); this.vel.set(0, 0, 0); if (yaw !== undefined && yaw !== null) { this.yaw = this.heading = yaw; this.pitch = -.045; } this.pos.set(x, y ?? this.app.groundY(x, z), z); if (this.mode === 'fly') { this.pos.y = y ?? this.pos.y + 30; this.blend = 1; return; } this.off = 0; this.grounded = true; this.phys.lastKind = y === undefined || y === null ? 0 : 1; this.dry = null; this.hold = { x, z, y: y ?? null, t: 0 }; this.holdT = 0; this.arm = this.dist; this.safe.length = 0; this.snapCam = true; this.app.emit('teleport', this.pos);
  }
  /** the place whose standing spot or centre is (x,z) */
  placeAt(x, z) { const L = this.app.places?.places; return L?.find(q => hypot((q.sx ?? q.x) - x, (q.sz ?? q.z) - z) < 1.5 || hypot(q.x - x, q.z - z) < 1.5) || null; }
  /** Arrive somewhere: settle on the open pavement or path near (x,z) with the best view. opts: lookAt {x, z, h?, r?} to face, yaw (bearing hint, radians), r (search radius, m).
   *  Without lookAt or yaw the visitor faces a landmark close by, otherwise down the street. */
  arrive(x, z, o = {}) { this.arriving = true; this.teleport(x, z, o.yaw ?? this.yaw); this.arriving = false; if (this.hold) this.hold.c = o; this.pitch = -.045; }
  /** size and centre of what should be looked at */
  subject(t, x, z) {
    const LM = this.app.byName.landmarks?.list || []; if (t) { let b = null, bd = 1e9; for (const L of LM) { const d = hypot(L.m.x - t.x, L.m.z - t.z); if (d < max(12, L.m.radius * .45) && d < bd) { bd = d; b = L.m; } } return { x: t.x, z: t.z, h: t.h ?? b?.height ?? 9, r: b ? t.r ?? min(b.radius, 130) : min(t.r ?? 9, 30) }; }
    let b = null, bs = 1; for (const L of LM) { const d = hypot(L.m.x - x, L.m.z - z) - L.m.radius * .7, s = d / (22 + L.m.height * 1.6); if (s < bs) { bs = s; b = L.m; } } return b && { x: b.x, z: b.z, h: b.height, r: min(b.radius, 130), soft: true };
  }
  compose(x, z, o) {
    const P = this.phys, A = this.app, S = o.yaw === undefined ? this.subject(o.lookAt, x, z) : null, sun = G.uSunDir.value, sl = hypot(sun.x, sun.z) || 1, sx = sun.x / sl, sz = sun.z / sl, sunW = sun.y > .02 ? .35 : 0, C = [], R = o.r ?? (S ? clamp(S.h * .9 + 14, 20, 48) : 26), eye = T.a, dv = T.b, q = T.c;
    const good = m => m === 15 || m === 16 || m === 35 || m === 37 ? 1 : m === 18 || m === 42 ? .95 : m === 17 ? .45 : m === -1 ? .3 : m === 14 ? -.9 : m === 19 ? -9 : -.3;
    for (let i = 0; i < 420; i++) { const a = i * 2.39996, d = R * Math.sqrt(i / 420), X = x + cos(a) * d, Z = z + sin(a) * d, g = good(P.matAt(X, Z)); if (g < -1 || P.wade(X, Z) > .04) continue; const y = A.groundY(X, Z); let onMesh = 0; const my = P.soups.size ? P.meshY(X, Z, y + 3, y - .4) : -1e9; if (my > y + .05) { if (P.ny < .9) continue; onMesh = 1; } const Y = onMesh ? my : y; q.set(X, Y, Z); if (P.push(q, .75, 1.7, .3, 1)) continue; let v = (onMesh ? .8 : g) - .9 * d / R - .7 * min(1.5, P.clutter(X, Z, 2.4)); if (S) { const D = hypot(S.x - X, S.z - Z), I = clamp(max(S.h * 1.55, S.r * 1.05), 13, 170); if (D < S.r * .35) continue; v -= .7 * abs(Math.log(max(D, 1) / I)); v += sunW * ((X - S.x) * sx + (Z - S.z) * sz) / max(1, D); } C.push([v, X, Y, Z]); }
    C.sort((a, b) => b[0] - a[0]); let best = null, bs = -1e9; const sees = (dx, dz, L) => { const c = P.cast(eye, dv.set(dx, 0, dz), L, .06), l = min(L, 26), t = P.trunks(eye.x, eye.z, dx, dz, l, eye.y, .12, .12); return t < l - .01 ? min(c, t) : c; };
    const room = (fx, fz) => { let b = 3.8; for (const g of [0, .9, -.9]) if (b > 1) { dv.set(-fz * g, 0, fx * g); if (g && P.cast(eye, dv.normalize(), 1.1, .1) < 1.05) { b -= .1; continue; } q.copy(eye); if (g) q.addScaledVector(dv, .9); b = min(b, P.cast(q, dv.set(-fx, 0, -fz), 3.8, .25)); } return b; }; // clear air behind, over either shoulder
    for (const [v, X, Y, Z] of C.slice(0, 44)) {
      if (Y - A.groundY(X, Z) < .5 && P.inside(X, Z, Y + 1)) continue; eye.set(X, Y + 1.65, Z); const at = (yaw, pitch, w) => { const fx = sin(yaw), fz = -cos(yaw), back = room(fx, fz), l = sees(fx * .82 + fz * .57, fz * .82 - fx * .57, 14), r2 = sees(fx * .82 - fz * .57, fz * .82 + fx * .57, 14); const s = v + w - .35 * min(2, P.clutter(X - fx * 2.2, Z - fz * 2.2, 2.6)) + (back >= 3.55 ? .5 : -1.4) + .35 * (min(l, 14) + min(r2, 14)) / 28 + .3 * min(l, r2, 6) / 6; if (s > bs) { bs = s; best = { x: X, y: Y, z: Z, yaw: wrap(yaw), pitch }; } };
      if (S) { const dx = S.x - X, dz = S.z - Z, D = hypot(dx, dz), f = sees(dx / D, dz / D, D), ok = f >= D - S.r * 1.15 - 1; let w = ok ? 1.6 : -1.2; if (ok) for (const e of [-.13, .13]) { const c = cos(e), n = sin(e), ux = dx / D, uz = dz / D; if (P.trunks(X, Z, ux * c - uz * n, uz * c + ux * n, min(D, 22), eye.y, .12, .1) < min(D, 22) - .1) w -= .35; } at(atan2(dx, -dz), clamp(atan2(S.h * .42 - 1.6, D) * .55, -.05, .24), w); }
      else for (let i = 0; i < 16; i++) { const yaw = i * PI / 8, fx = sin(yaw), fz = -cos(yaw); let f = min(P.cast(eye, dv.set(fx, 0, fz), 70, .06), 70); if (P.trunks(X, Z, fx, fz, 16, eye.y, .12, .25) < 16) f *= .5; at(yaw, -.03, 1.5 * f / 70 + sunW * -(fx * sx + fz * sz) + (o.yaw !== undefined ? 1.6 * cos(yaw - o.yaw) : 0)); }
    }
    return best;
  }
  /** wait for ground, walls and landmark meshes around a new place, then settle on the surface */
  settle(dt) {
    const h = this.hold, P = this.phys; h.t += dt; const near = (this.app.byName.landmarks?.list || []).some(L => hypot(h.x - L.m.x, h.z - L.m.z) < L.m.radius + (h.c ? 60 : 25) && ![2, 3].includes(P.lm.get(L.m.id))); const wait = !this.app.tiles.idle || this.app.byName.buildings?.busy || near || P.queue.length || this.app.booting; if (wait && h.t < (this.app.booting ? 30 : 6)) { if (h.y === null) this.pos.y = this.app.groundY(h.x, h.z); return; }
    this.hold = null; if (h.y !== null) { const s = P.support(h.x, h.z, h.y + .3, .2, .5, 3); if (s.y > -1e8) { this.pos.y = s.y; P.lastKind = s.kind; } return; }
    if (h.link && P.inside(h.x, h.z)) h.c = { yaw: this.yaw }; // a link that points into a building opens on the pavement outside it
    if (h.c) { let b = this.compose(h.x, h.z, h.c); if (!b && P.wade(h.x, h.z) > .04) { const l = P.land(h.x, h.z); b = this.compose(l.x, l.z, h.c); } if (b) { this.pos.set(b.x, b.y, b.z); this.yaw = this.heading = b.yaw; this.pitch = b.pitch; P.lastKind = b.y > this.app.groundY(b.x, b.z) + .03 ? 1 : 0; this.snapCam = true; this.app.emit('arrive', this.pos); return; } }
    if (P.wade(h.x, h.z) > .5) { const l = P.land(h.x, h.z); h.x = l.x; h.z = l.z; } let g = this.app.groundY(h.x, h.z), q = P.meshY(h.x, h.z, g + 9, g - .5); if (q > g + .02 && P.ny > .7) { this.pos.set(h.x, q, h.z); P.lastKind = 1; return; } const p = P.free(h.x, h.z, .4); this.pos.set(p.x, this.app.groundY(p.x, p.z), p.z); P.lastKind = 0;
  }
  respawn() { const s = this.safe.shift() || this.dry; this.dry = s; this.safe.length = 0; this.stun = .45; this.input.clear(); this.vel.set(0, 0, 0); this.water = 0; if (this.mode === 'bike' || this.mode === 'car') { const o = this[this.mode]; const l = s || this.phys.land(o.p.x, o.p.z); { o.p.set(l.x, l.y, l.z); o.v = 0; o.vel?.set(0, 0, 0); o.vy = 0; o.wy = null; this.pos.copy(o.p); } } else if (s) { this.pos.set(s.x, s.y, s.z); this.phys.lastKind = s.k; this.grounded = true; this.off = 0; } else { const l = this.phys.land(this.pos.x, this.pos.z); this.pos.copy(l); this.phys.lastKind = 0; this.grounded = true; this.off = 0; this.dry = { x: l.x, y: l.y, z: l.z, k: 0 }; } this.startBlend(); this.app.emit('respawn'); }
  /** out of the water: the nearest dry ground, towards where they came from if there is any, facing inland so that nobody runs straight in again */
  comeAshore() {
    const P = this.phys, m = this.mode, o = m === 'walk' ? null : this[m], at = o ? o.p : this.pos, from = this.safe[this.safe.length - 1] || this.dry, r = m === 'car' ? 3.2 : m === 'bike' ? 1.6 : 1.2, q = new V3();
    const l = ashore(at.x, at.z, from, r, (x, z) => P.wade(x, z) > .03, (x, z) => { const y = this.app.groundY(x, z); if (P.inside(x, z, y + 1)) return true; q.set(x, y, z); return P.push(q, m === 'car' ? 1.3 : .45, 1.6, .4, 1); }); if (!l) return this.respawn();
    const g = this.app.groundY(l.x, l.z), h = P.meshY(l.x, l.z, max(g, from?.y ?? g) + 1, g - .5), y = h > g && P.ny > .7 ? h : g; this.startBlend(); at.set(l.x, y, l.z); this.pos.copy(at); this.vel.set(0, 0, 0); this.heading = this.yaw = l.yaw; this.cy = undefined; this.lookX = 0; this.pitch = -.08; this.off = 0; this.grounded = true; this.water = 0; this.air = 0; this.stun = .45; this.input.clear(); this.safe.length = 0; this.dry = { x: l.x, y, z: l.z, k: h > g ? 1 : 0 }; P.lastKind = h > g ? 1 : 0;
    if (o) { o.h = l.yaw; o.v = 0; o.vy = 0; o.wy = null; o.air = false; o.s = 0; o.steer = 0; o.yr = 0; o.byv = undefined; o.bv = 0; o.vel?.set(0, 0, 0); } this.app.emit('respawn'); this.app.emit('ashore', m);
  }
  startBlend() { this.bp.copy(this.app.camera.position); this.bq.copy(this.app.camera.quaternion); this.bf = this.app.camera.fov; this.blend = 0; }

  // ---------------------------------------------------------------- modes
  setMode(m, o = {}) {
    if (m === this.mode) return; if (m === 'ride') return o.vehicle && this.ride(o.vehicle); const was = this.mode, app = this.app; if (!o.silent) this.startBlend(); if (was === 'ride') this.leave(null, true); if (was === 'bike') this.dropBike(o.keep !== false); if (was === 'car') this.leaveCar(); if (was === 'fly' && m !== 'fly') { const c = T.c.copy(this.pos), s = this.phys.support(c.x, c.z, c.y - 1.5, .2, .4, 1200); if (s.kind || !this.phys.inside(c.x, c.z)) { this.pos.y = s.y; this.phys.lastKind = s.kind; } else { this.pos.copy(this.phys.free(c.x, c.z)); this.phys.lastKind = 0; } this.heading = this.yaw; this.pitch = clamp(this.pitch, -.4, .3); }
    this.mode = m; this.vel.multiplyScalar(m === 'fly' ? 1 : 0); this.air = 0; this.grounded = true; this.off = 0; this.lookX = 0; this.vehicle = null;
    if (m === 'fly') { this.pos.copy(app.camera.position); this.pitch = clamp(this.pitch, -1.2, .6); if (was !== 'fly') this.vel.y = 5; }
    if (m === 'bike') { let b = o.bike; if (!b) { b = { model: makeBike(app), p: this.pos.clone(), h: this.heading, v: 0, s: 0, lean: 0, wheel: 0, crank: 0, pitch: 0 }; app.scene.add(b.model.root); } const i = this.bikes.indexOf(b); if (i >= 0) this.bikes.splice(i, 1); app.interact.remove('mybike'); app.colliders.remove('mybike'); this.bike = b; b.v = 0; this.pos.copy(b.p); this.heading = b.h; b.model.tilt.add(this.person.root); this.person.root.position.set(0, 0, 0); this.person.root.rotation.set(0, 0, 0); }
    if (m === 'car') { let c = o.car || this.car; if (!c || o.summon) c = this.summon(o); app.interact.remove('mycar'); app.colliders.remove('mycar'); this.car = c; c.v = 0; this.pos.copy(c.p); this.heading = c.h; c.model.seat.add(this.person.root); this.bag(false); this.person.root.position.set(0, 0, 0); this.person.root.rotation.set(0, 0, 0); this.yaw = c.h; this.pitch = -.12; }
    if (m === 'bike') { this.yaw = this.bike.h; this.pitch = -.14; } this.arm = this.dist3(); app.emit('mode', m);
  }
  dist3() { return this.mode === 'car' ? this.dist * 1.87 : this.mode === 'bike' ? this.dist * 1.2 : this.dist; }
  /** the backpack comes off while driving */
  bag(on) { const l = this.customLook || LOOKS[this.season] || LOOKS[1]; this.person.setLook(on ? l : { ...l, parts: l.parts.filter(q => q !== 'backpack') }); }
  /** dress the visitor: a look as in docs/PLAYER.md, or null for the seasonal default */
  dress(l) { this.customLook = l; this.bag(this.mode !== 'car'); }
  putOut() { this.app.scene.add(this.person.root); }
  /** step off the bike; keep leaves it standing here, otherwise it goes back into the dock */
  dropBike(keep) { const b = this.bike; this.bike = null; this.putOut(); const s = [cos(b.h), sin(b.h)]; const p = this.phys.free(b.p.x - s[0] * .75, b.p.z - s[1] * .75, .3, b.p.y); this.pos.set(p.x, b.p.y, p.z); this.heading = b.h; if (!keep) { b.model.dispose(); return; } for (const o of this.bikes) o.model.dispose(); this.bikes = [b]; b.model.update({ wheel: b.wheel, steer: .35, crank: b.crank, lean: .11 }); this.app.interact.add({ id: 'mybike', pos: b.p, r: 1.9, label: 'Ride', key: 'E', modes: ['walk'], action: () => this.setMode('bike', { bike: b }) }); this.app.colliders.add('mybike', { boxes: new Float32Array([b.p.x, b.p.z, .16, .8, b.h, b.p.y, b.p.y + 1]) }); }
  leaveCar() { const c = this.car; this.putOut(); this.bag(true); c.vel.set(0, 0, 0); c.v = 0; c.steer = 0; this.app.lamps.set('player', null); const y = c.p.y; let q = null; for (const sd of [-1, 1]) { for (const f of [.1, -1.6]) { const x = c.p.x + cos(c.h) * 1.5 * sd + sin(c.h) * f, z = c.p.z + sin(c.h) * 1.5 * sd - cos(c.h) * f, p = T.a.set(x, y, z); this.phys.push(p, .32, 1.7, .5, 3); if (hypot(p.x - x, p.z - z) < .3 && !this.phys.inside(p.x, p.z, y + 1)) { q = p.clone(); break; } } if (q) break; } this.pos.copy(q || this.phys.free(c.p.x - cos(c.h) * 1.5, c.p.z - sin(c.h) * 1.5, .32)); this.pos.y = max(this.pos.y, this.phys.support(this.pos.x, this.pos.z, y + .1).y); this.heading = c.h; c.model.update({ steer: 0, spin: c.spin, night: 0, on: false, blink: 0 }); this.app.interact.add({ id: 'mycar', pos: c.p, r: 2.9, label: 'Drive', key: 'E', modes: ['walk'], action: () => this.setMode('car') }); this.app.colliders.add('mycar', { boxes: new Float32Array([c.p.x, c.p.z, .92, 2.18, c.h, y, y + 1.4]) }); }
  summon(o = {}) { const old = this.car; if (old) old.model.dispose(); this.app.interact.remove('mycar'); this.app.colliders.remove('mycar'); const s = o.at || o.parked; let x, z, h; if (s) { x = s.x; z = s.z; h = s.yaw; } else { h = o.yaw ?? this.yaw; const p = this.roadSpot() || this.phys.free(this.pos.x + sin(h) * 2.5, this.pos.z - cos(h) * 2.5, 1.25); x = p.x; z = p.z; if (p.h !== undefined) h = p.h; } const model = makeCar(this.app, { color: s?.color ?? [0x2d6079, 0x7c2430, 0x2f4a3c, 0xb9bcc0][(this.carN = (this.carN ?? -1) + 1) % 4] }); this.app.scene.add(model.root); const y = this.phys.support(x, z, this.pos.y + .3, .2, .6, 6).y; return this.car = { model, p: new V3(x, y > -1e8 ? y : this.pos.y, z), h, v: 0, vel: new V3(), yr: 0, steer: 0, spin: 0, vy: 0, by: 0, bv: 0, skid: 0, pit: 0, rol: 0, pv: 0, rv: 0, gp: 0, gr: 0, t: 0, susp: [0, 0, 0, 0] }; }
  /** a lane near the player if the traffic module can offer one: { x, z, h } */
  roadSpot() { const r = this.app.traffic?.roadSpot?.(this.pos.x, this.pos.z, this.yaw); return r ? { x: r.x, z: r.z, h: r.yaw } : null; }
  ride(v) { if (this.mode !== 'ride') this.startBlend(); if (this.mode === 'bike') this.dropBike(true); if (this.mode === 'car') this.leaveCar(); this.mode = 'ride'; this.vehicle = v; this.vel.set(0, 0, 0); this.lookX = 0; this.app.emit('mode', 'ride'); }
  leave(p, silent) { if (this.mode !== 'ride') return; const v = this.vehicle; this.vehicle = null; this.mode = 'walk'; if (p) this.pos.copy(p); else { const s = v?.seat?.(); if (s) this.pos.copy(s.pos); } this.off = 0; this.grounded = true; this.phys.lastKind = 1; this.vel.set(0, 0, 0); const c = this.app.camera.getWorldDirection(T.a); this.yaw = this.heading = atan2(c.x, -c.z); this.pitch = clamp(Math.asin(c.y), -.4, .3); this.putOut(); if (!silent) { this.startBlend(); this.app.emit('mode', 'walk'); } }

  // ---------------------------------------------------------------- walking
  walk(dt, I) {
    const B = this.boost, n = ticks(dt * B), h = dt / n, f = this.fwd, fx = f.x, fz = f.z; let wx = fx * I.move.y - fz * I.move.x, wz = fz * I.move.y + fx * I.move.x; const m = hypot(wx, wz), run = I.run || I.move.y > 0 && this.autorun; let sp = m > .02 ? (run ? RUN : WALK) * B * (m < .98 ? max(.35, m) : 1) : 0; if (m > .02) { wx /= m; wz /= m; } const s0 = hypot(this.vel.x, this.vel.z), h0 = this.heading; if (I.jump) this.jb = .13; else this.jb = max(0, (this.jb || 0) - dt); if (!I.jump) this.jr = true;
    for (let i = 0; i < n; i++) { this.walkStep(h, wx, wz, sp, m > .02); knees(this.kn, h, 20); }
    const s1 = hypot(this.vel.x, this.vel.z); this.accel = lerp(this.accel, (s1 - s0) / max(dt, 1e-3), k(10, dt));
    if (this.first) { const d = wrap(this.yaw - this.heading); this.heading += m > .02 || abs(d) > .9 ? d * k(10, dt) : 0; } else if (m > .02 && s1 > .15) { const d = wrap(atan2(wx, -wz) - this.heading); this.heading += d * k(run ? 9 : 11, dt); } this.heading = wrap(this.heading); this.turn = lerp(this.turn, clamp(wrap(this.heading - h0) / max(dt, 1e-3), -5, 5), k(8, dt)); this.stillT = m > .02 ? 0 : this.stillT + dt;
      }
  walkStep(h, wx, wz, sp, going) {
    const P = this.phys, p = this.pos, v = this.vel, a = this.grounded ? (going ? 10.5 : 13) : (going ? 2.6 : .4), e = k(a, h); v.x += (wx * sp - v.x) * e; v.z += (wz * sp - v.z) * e; if (!going && this.grounded && hypot(v.x, v.z) < .03) v.x = v.z = 0;
    const ox = p.x, oz = p.z, oy = p.y; p.x += v.x * h; p.z += v.z * h; const moving = v.x || v.z || P.dyn.length || !this.grounded;
    if (moving && P.push(p, R, HGT)) { const d = v.x * P.hx + v.z * P.hz; if (d < 0) { v.x -= P.hx * d; v.z -= P.hz * d; } if (P.ceil && v.y > 0) v.y = 0; }
    const st = this.grounded ? .45 : .22; let s = P.support(p.x, p.z, p.y, .17, st, this.grounded ? .55 : max(.25, -v.y * h + .1));
    if (s.y > p.y + st + .02 && s.y < 1e8) { // a bank or wall in the height field: try to slide along it
      const X = p.x, Z = p.z, y = p.y; let ok = false; for (const [x, z] of [[X, oz], [ox, Z]]) { const q = P.support(x, z, y, .17, st, .55); if (q.y <= y + st) { p.x = x; p.z = z; s = q; ok = true; break; } } if (!ok) { p.x = ox; p.z = oz; v.x = v.z = 0; s = P.support(ox, oz, y, .17, 1.0, .55); if (s.y > y + 1) s.y = this.grounded ? y : -Infinity; } else { v.x = (p.x - ox) / h; v.z = (p.z - oz) / h; } }
    if (this.grounded) { if (s.y >= p.y - .5) { const d = s.y - p.y; p.y = s.y; P.lastKind = s.kind; v.y = 0; this.air = 0; if (abs(d) > .012) lift(this.kn, d); } else { this.air += h; if (this.air > .08) { this.grounded = false; v.y = 0; } } if (this.jb > 0 && this.jr) { v.y = JUMP; this.grounded = false; this.air = .13; this.jb = 0; this.jr = false; this.app.emit('jump'); } }
    else { this.air += h; v.y = max(-48, v.y - GRAV * h); p.y += v.y * h; if (v.y <= 0 && s.y >= p.y && s.y <= oy + .3) { const d = s.y - p.y; p.y = s.y; this.kn.x = clamp(this.kn.x - d, -.6, .6); P.lastKind = s.kind; this.grounded = true; this.kn.v += max(-4, v.y * .45); /* the knees take the landing */ if (v.y < -4) this.app.emit('land', -v.y); v.y = 0; this.air = 0; } }
  }
  /** deep water or below the world: go back to where it was dry */
  guard(dt) {
    const p = this.pos, d = this.app.underground ? 0 : this.app.waterDepth?.(p.x, p.z, p.y) || 0; // fell: over a sea wall there is no way back up, however shallow the water is
    const w = this.safe[this.safe.length - 1], fell = d > .08 && w && w.y - p.y > .55; if (d > (this.mode === 'walk' ? 1.05 : .45) || fell) { this.water += dt; if (this.water > (fell && d < 1 ? .6 : .35)) return this.comeAshore(); } else this.water = 0;
    if (!(p.y === p.y) || (!this.app.underground && p.y < this.app.terrainY(p.x, p.z) - 45 && this.air > 1.2) || p.y < -120) { if (!(p.x === p.x)) this.pos.set(this.last?.x || 0, 0, this.last?.z || 0); return this.respawn(); }
    this.safeT += dt; if (this.safeT > .5 && this.grounded && d < .25 && !fell) { this.safeT = 0; const l = this.safe[this.safe.length - 1]; if (!l || hypot(l.x - p.x, l.z - p.z) > 1.2) { this.safe.push({ x: p.x, y: p.y, z: p.z, k: this.phys.lastKind }); if (this.safe.length > 5) this.safe.shift(); } }
  }

  // ---------------------------------------------------------------- bicycle
  ridebike(dt, I) {
    const b = this.bike, P = this.phys, n = ticks(dt), h = dt / n, B = this.boost, a = pedals(I.move.x, I.move.y), x = a.x, y = min(1, a.y + max(0, I.gas || 0)), fast = I.run, brake = I.jump; let ped = 0, bump = 0;
    for (let i = 0; i < n; i++) {
      const vm = fast ? 9.6 : 5.8; if (brake) b.v -= sign(b.v) * min(abs(b.v), 7.5 * h); else if (y > .05) { b.v += (b.v < 0 ? 5 : 2.9 * y * clamp(1 - b.v / vm, -.35, 1) + (b.v < 2 ? 1 : 0)) * h; ped = y; } else if (y < -.05) b.v = b.v > .1 ? max(0, b.v - 6.5 * h) : max(-1.3, b.v - 2 * h); else b.v -= sign(b.v) * min(abs(b.v), (.32 + .018 * b.v * b.v) * h);
      b.v -= clamp(b.pitch, -.2, .2) * 4.5 * h * clamp(abs(b.v)); // hills
      const lim = min(.75, .52 * 9.8 * 1.08 / max(1.2, b.v * b.v) + .01); b.s += (clamp(x * lim, -lim, lim) - b.s) * k((abs(x) > .05 ? 6 : 8) / B, h); const yr = b.v * tan(b.s) / 1.08; b.h = wrap(b.h + yr * h); b.lean += (clamp(atan2(b.v * yr, 9.8), -.62, .62) - b.lean) * k(8, h); b.yr = yr;
      const fx = sin(b.h), fz = -cos(b.h), ox = b.p.x, oz = b.p.z, oy = b.p.y; b.p.x += fx * b.v * h; b.p.z += fz * b.v * h; let hit = false; for (const o of [.45, -.35]) { const q = T.a.set(b.p.x + fx * o, b.p.y, b.p.z + fz * o); if (P.push(q, .3, 1.6, .35, 2)) { const nx = P.hx, nz = P.hz; b.p.x = q.x - fx * o; b.p.z = q.z - fz * o; const d = (fx * nx + fz * nz) * b.v; if (d < 0) { bump = max(bump, -d); b.v *= max(0, 1 - (d / b.v) ** 2 * 1.0); const side = sign(fx * nz - fz * nx) || 1; b.h = wrap(b.h + side * min(1.8, abs(d) * .55 + .5) * h * (o > 0 ? 3.5 : 0)); } hit = true; } }
      const w0 = b.wy && !b.air ? b.wy : [b.p.y, b.p.y], yf = this.wheelY(b.p.x + fx * BIKE.front, b.p.z + fz * BIKE.front, w0[0]), yr2 = this.wheelY(b.p.x + fx * BIKE.rear, b.p.z + fz * BIKE.rear, w0[1]); if (yf > w0[0] + .42 || yr2 > w0[1] + .42) { b.p.x = ox; b.p.z = oz; bump = max(bump, abs(b.v)); b.v *= -.12; continue; }
      b.wy = [yf, yr2]; const gy = (yf * -BIKE.rear + yr2 * BIKE.front) / (BIKE.front - BIKE.rear); if (gy > -1e8) { if (b.air) { b.vy -= 12 * h; b.p.y += b.vy * h; if (b.p.y <= gy) { this.kn.x = clamp(this.kn.x + (b.p.y - gy), -.3, .3); this.kn.v += max(-3, b.vy * .4); b.p.y = gy; b.air = false; } } else if (gy < b.p.y - .3) { b.air = true; b.vy = 0; } else { const d = gy - b.p.y; b.p.y = gy; if (abs(d) > 1e-4) lift(this.kn, d); } const tp = atan2(yf - yr2, BIKE.front - BIKE.rear); b.pitch += (clamp(tp, -.5, .5) - b.pitch) * k(14, h); }
      b.wheel += b.v / BIKE.r * h; knees(this.kn, h, 24);
    }
    b.cad = lerp(b.cad || 0, ped > .05 ? clamp(b.v / 5.8, .25, 1.35) * 1.15 : 0, k(5, dt)); b.crank = (b.crank + b.cad * dt) % 1; if (bump > 1.2) this.bump(bump);
    this.pos.copy(b.p); this.heading = b.h; this.vel.set(sin(b.h) * b.v, 0, -cos(b.h) * b.v).multiplyScalar(this.boost); this.grounded = !b.air; b.model.root.position.set(b.p.x, b.p.y + this.off, b.p.z); b.model.root.rotation.set(-b.pitch, PI - b.h, 0, 'YXZ'); b.model.update({ wheel: b.wheel, steer: -b.s * .9, crank: b.crank, lean: b.lean });
  }
  wheelY(x, z, y) { const P = this.phys, g = P.terrain(x, z, y); let b = g; if (P.soups.size) { const m = P.meshY(x, z, y + .5, y - 1.5); if (m > b && P.ny > .6) b = m; } if (y > g + 3.2) { const r = P.roofY(x, z, y + .5); if (r > b) b = r; } return b; }
  bump(v) { if ((this.bumpT || 0) > this.app.G.uTime.value) return; this.bumpT = this.app.G.uTime.value + .25; this.app.emit('bump', v); this.shake = min(1, v * .06); }

  // ---------------------------------------------------------------- car
  drive(dt, I) {
    const c = this.car, P = this.phys, n = ticks(dt), h = dt / n, B = this.boost, w = pedals(I.move.x, I.move.y), x = w.x, y = clamp(w.y + (I.gas || 0), -1, 1), hb = I.jump, grip = 1 - .3 * min(1, G.uWet.value), J = this.app.traffic.crash, near = J?.bodies ? J.bodies(c.p.x, c.p.z, 24 + abs(c.v) * dt, B) : []; P.noDyn = true; let bump = 0, brake = false, ax = 0, ay = 0; c.t += dt; const L = CAR.front - CAR.rear;
    for (let i = 0; i < n; i++) {
      let fx = sin(c.h), fz = -cos(c.h), v = c.vel.x * fx + c.vel.z * fz, lat = c.vel.x * -fz + c.vel.z * fx, v0 = v, vm = I.run ? 34 : 23;
      if (!c.air) { if (hb) { v -= sign(v) * min(abs(v), 7 * grip * h); brake = true; } else if (y > .04) { if (v < -.3) { v += 10 * h; brake = true; } else v += (I.run ? 7.6 : 5.6) * (c.lean > 0 ? .4 : 1) * y * max(-.25, 1 - (max(0, v) / vm) ** 1.6) * h; } else if (y < -.04) { if (v > .4) { v = max(0, v + TYRES.brake * grip * y * h); brake = true; } else v = max(-7.5, v - 3.8 * h); } else v -= sign(v) * min(abs(v), (.9 + .10 * abs(v) + .0035 * v * v) * h); v -= sin(clamp(c.gp, -.4, .4)) * 5 * h * (abs(v) > .15 || y ? 1 : 0); }
      if (!c.air) c.steer = wheel(c.steer, x, lock(v, L, grip), h, B); const hold = c.skid > 0 ? 1.6 : hb ? 2.1 : 9.5 * grip, ym = 9.2 * grip / max(3, abs(v)), yt = clamp(v * tan(c.steer) / L * (hb ? 1.35 : 1), -ym * 1.15, ym * 1.15); if (!c.air) { c.yr += (yt - c.yr) * k(c.skid > 0 ? 2.2 : hb ? 5 : 10, h); lat *= exp(-hold * h); } if (c.skid > 0) c.skid -= h; c.h = wrap(c.h + c.yr * h);
      ax = lerp(ax, (v - v0) / h, .3); ay = v * c.yr; c.vel.x = fx * v - fz * lat; c.vel.z = fz * v + fx * lat; const ox = c.p.x, oz = c.p.z; c.p.x += c.vel.x * h; c.p.z += c.vel.z * h; fx = sin(c.h); fz = -cos(c.h);
      for (const o of [1.32, 0, -1.32]) { const q = T.a.set(c.p.x + fx * o, c.p.y, c.p.z + fz * o); if (!P.push(q, .9, 1.35, .42, 2)) continue; const nx = P.hx, nz = P.hz; c.p.x = q.x - fx * o; c.p.z = q.z - fz * o; const d = c.vel.x * nx + c.vel.z * nz; if (d < 0) { bump = max(bump, -d); c.vel.x -= nx * d * 1.18; c.vel.z -= nz * d * 1.18; c.vel.multiplyScalar(1 - min(.5, -d * .012)); c.yr += clamp((fx * nz - fz * nx) * o * -d * .16, -1.6, 1.6); } }
      if (near.length) { // other cars: both take their share of the momentum, and for a moment the tyres have lost their hold
        const b = this.box ||= { hx: CAR.half[0], hz: CAR.half[1], m: MASS.mine }; b.x = c.p.x; b.y = c.p.y; b.z = c.p.z; b.yaw = c.h; b.vx = c.vel.x; b.vz = c.vel.z; b.w = c.yr; const q = J.tickStreet(near, h, b), ex = b.vx - c.vel.x, ez = b.vz - c.vel.z; c.p.x = b.x; c.p.z = b.z; c.vel.x = b.vx; c.vel.z = b.vz; c.yr = b.w; fx = sin(c.h); fz = -cos(c.h);
        c.lean = q > 0 ? .2 : max(0, (c.lean || 0) - h); /* shoving another car along costs most of the engine's strength */
        if (q > .4) { bump = max(bump, q); c.skid = max(c.skid || 0, min(.9, q * .06)); c.pv += clamp((ex * fx + ez * fz) * .12, -1, 1); c.rv += clamp((ex * -fz + ez * fx) * .12, -1, 1); } }
      // a wheel can climb a kerb, not a wall; how far another wheel hangs over an edge does not matter
      const cr = -fz, cz = fx, Y = this.wh ||= [0, 0, 0, 0], W0 = c.air ? null : c.wy; let hi = -1e9; [[1, CAR.front], [-1, CAR.front], [1, CAR.rear], [-1, CAR.rear]].forEach(([s, o], j) => { Y[j] = this.wheelY(c.p.x + fx * o - cr * CAR.track * s, c.p.z + fz * o - cz * CAR.track * s, W0 ? W0[j] : c.p.y); hi = max(hi, Y[j] - (W0 ? W0[j] : c.p.y)); }); // s +1 = car's left
      if (hi > .48 && !c.air) { c.p.x = ox; c.p.z = oz; const q = hypot(c.vel.x, c.vel.z); bump = max(bump, q); c.vel.multiplyScalar(-.15); continue; }
      c.wy = [Y[0], Y[1], Y[2], Y[3]]; const gy = (Y[0] + Y[1] + Y[2] + Y[3]) / 4; if (gy > -1e8) { const py = c.p.y; c.vy -= 11 * h; c.p.y += c.vy * h; if (c.p.y <= gy) { if (c.air && c.vy < -2.5) { bump = max(bump, -c.vy * .4); c.bv += c.vy * .35; } c.vy = c.air ? 0 : rise(c.vy, clamp((gy - py) / h, -8, 5), h); c.p.y = gy; c.air = false; c.gp += (clamp(atan2((Y[0] + Y[1] - Y[2] - Y[3]) / 2, L), -.5, .5) - c.gp) * k(12, h); c.gr += (clamp(atan2((Y[0] + Y[2] - Y[1] - Y[3]) / 2, CAR.track * 2), -.4, .4) - c.gr) * k(12, h); } else if (c.p.y > gy + .12) c.air = true; for (let j = 0; j < 4; j++) c.susp[j] = lerp(c.susp[j], clamp(Y[j] - gy - (j < 2 ? 1 : -1) * sin(c.gp) * L / 2 - (j % 2 ? -1 : 1) * sin(c.gr) * CAR.track, -.09, .09), k(25, h)); // body on springs
        const acc = (c.p.y - (c.byv ??= c.p.y)) * 150 - (c.bv - c.vy) * 15; c.bv += acc * h; c.byv += c.bv * h; const d = clamp(c.byv - c.p.y, -.085, .10); if (d !== c.byv - c.p.y) { c.byv = c.p.y + d; c.bv = c.vy; } }
      c.pv += ((clamp(ax * .0052, -.06, .05) - c.pit) * 90 - c.pv * 11) * h; c.pit += c.pv * h; c.rv += ((clamp(ay * .0062, -.07, .07) - c.rol) * 80 - c.rv * 10) * h; c.rol += c.rv * h; c.spin += (hb ? 0 : v) / CAR.r * h; c.v = v;
    }
    P.noDyn = false; if (bump > 1) this.bump(bump); this.pos.copy(c.p); this.heading = c.h; this.vel.copy(c.vel).multiplyScalar(this.boost); this.grounded = !c.air; const r = c.model.root; r.position.copy(c.p); r.rotation.set(-c.gp, PI - c.h, -c.gr * -1, 'YXZ'); c.model.body.position.y = c.byv - c.p.y; c.model.body.rotation.set(-c.pit, 0, c.rol, 'YXZ'); const night = G.uNight.value; c.model.update({ steer: c.steer, spin: c.spin, night, brake, reverse: c.v < -.2, blink: abs(x) > .5 && abs(c.v) < 9 ? -sign(x) * -1 : 0, t: c.t, on: true, susp: c.susp });
    this.lampT += dt; if (night > .03 && this.lampT > .045) { this.lampT = 0; const a = this.beam ||= new Float32Array(32), fx = sin(c.h), fz = -cos(c.h), y = c.p.y; [[5, 5.5, .7], [10.5, 9, .95], [19, 13, .8], [-3.4, 3, .22]].forEach(([d, rr, s], i) => a.set([c.p.x + fx * d, y, c.p.z + fz * d, rr, ...(d < 0 ? [1, .08, .05] : [1, .93, .78]), s * 1.5], i * 8)); this.app.lamps.set('player', a); }
  }

  // ---------------------------------------------------------------- drone
  fly(dt, I) {
    const p = this.pos, v = this.vel, P = this.phys, cp = cos(this.pitch), f = T.a.set(sin(this.yaw) * cp, sin(this.pitch), -cos(this.yaw) * cp), g = this.app.groundY(p.x, p.z), alt = max(0, p.y - g), sp = (I.run ? 62 : 15) * this.boost * (1 + min(3, alt / 160)); const tx = (f.x * I.move.y + cos(this.yaw) * I.move.x) * sp, tz = (f.z * I.move.y + sin(this.yaw) * I.move.x) * sp, ty = f.y * I.move.y * sp + clamp(I.up, -1, 1) * sp * .6, e = k(I.move.x || I.move.y || I.up ? 2.6 : 2.0, dt); v.x += (tx - v.x) * e; v.y += (ty - v.y) * e; v.z += (tz - v.z) * e; const n = max(1, Math.ceil(v.length() * dt / .35)), h = dt / n;
    for (let i = 0; i < n; i++) { p.addScaledVector(v, h); if (alt < 120 || P.soups.size) { const q = T.b.set(p.x, p.y - .45, p.z); if (P.push(q, .45, .9, 0, 2)) { p.x = q.x; p.z = q.z; const d = v.x * P.hx + v.z * P.hz; if (d < 0) { v.x -= P.hx * d; v.z -= P.hz * d; } } const s = P.support(p.x, p.z, p.y - .5, .3, .5, 1.2); if (s.y > p.y - .7 && s.y < p.y + 1) { p.y = s.y + .7; v.y = max(0, v.y); } } }
    p.y = clamp(p.y, max(g + .5, -5), 2600); const B = 4300; p.x = clamp(p.x, -B, B); p.z = clamp(p.z, -B, B * .8); this.heading = this.yaw; this.bank = lerp(this.bank || 0, clamp(-I.move.x * .06 - I.look.x * .6, -.14, .14) * clamp(v.length() / 15), k(4, dt)); this.grounded = false;
  }

  // ---------------------------------------------------------------- camera
  look(dt, I) {
    const z = I.look.zoom; if (z && this.mode !== 'fly' && this.mode !== 'ride') { if (this.first) { if (z > 0) this.setFirst(false, 1.6); } else { this.dist = clamp(this.dist * exp(z * .16), 1.1, 11); if (this.dist < 1.25 && z < 0) this.setFirst(true); } }
    if (this.mode === 'bike' || this.mode === 'car') { const o = this[this.mode], v = abs(o.v); if (I.look.x || I.look.y) this.lookIdle = 0; else this.lookIdle += dt; this.lookX = clamp(this.lookX + I.look.x, -PI, PI); if (this.lookIdle > 1.3 && v > 1.2) this.lookX *= exp(-dt * 2.2); this.cy = this.cy === undefined || this.camMode !== this.mode ? o.h : wrap(this.cy + wrap(o.h - this.cy) * k(this.first ? 30 : lerp(2.2, 5.2, clamp(v / 9)), dt * this.boost)); this.yaw = wrap(this.cy + this.lookX); if (this.lookIdle > 1.6 && v > 1.2) this.pitch += ((this.mode === 'car' ? -.13 : -.12) - this.pitch) * k(1.6, dt); this.pitch = clamp(this.pitch - I.look.y, this.first ? -1 : -1.1, .7); this.camMode = this.mode; }
    else { this.camMode = this.mode; this.cy = undefined; if (I.look.x || I.look.y) this.lookIdle = 0; else this.lookIdle += dt; if (this.mode === 'walk' && !this.first && this.lookIdle > 1.2 && this.speed > .8 && I.move.y > -.3) { const d = wrap(this.heading - this.yaw); this.yaw += sin(d) * .55 * ss(1.2, 2.2, this.lookIdle) * dt; } this.yaw = wrap(this.yaw + I.look.x); this.pitch = clamp(this.pitch - I.look.y, this.first || this.mode === 'fly' ? -1.5 : -1.25, this.first || this.mode === 'fly' ? 1.5 : 1.05); }
  }
  setFirst(f, d) { if (f === this.first) return; this.first = f; if (!f) { this.dist = d ?? max(this.dist, 2.6); this.arm = .4; } this.app.emit('view', f ? 'first' : 'third'); }
  camera(dt, I) {
    const c = this.cam, P = this.phys, cp = cos(this.pitch), f = T.a.set(sin(this.yaw) * cp, sin(this.pitch), -cos(this.yaw) * cp), rx = cos(this.yaw), rz = sin(this.yaw), sp = this.speed; let fov = 62, show = true, roll = 0; const base = this.app.camera, fA = G.uFadeA.value, fB = G.uFadeB.value; fA.w = 0; if (this.first && this.mode === 'walk') fB.set(.35, .8, .15, .4); else fB.set(-2, -1, -2, -1); this.shake = max(0, (this.shake || 0) - dt * 2.6);
    if (this.mode === 'ride') { const v = this.vehicle, r = v?.camera?.(dt, I.look); if (r) { c.p.copy(r.pos); this.aim(c.q, T.b.copy(r.target).sub(r.pos)); fov = r.fov || 60; } show = !v?.hideAvatar; }
    else if (this.mode === 'fly') { c.p.copy(this.pos); this.dir(c.q, this.yaw, this.pitch, this.bank); fov = 60 + 14 * ss(10, 90, this.vel.length()); show = false; }
    else if (this.first) {
      show = false; if (this.mode === 'car') { const s = this.car.model.seat, e = s.localToWorld(T.b.set(0, 1.185, -.06)); c.p.copy(e); this.dir(c.q, this.yaw, this.pitch + this.car.gp, -this.car.rol * .5); fov = 62 + 8 * ss(8, 28, sp); show = 'fp'; } else if (this.mode === 'bike') { const b = this.bike, e = b.model.tilt.localToWorld(T.b.set(0, 1.68, .02)); c.p.copy(e); this.dir(c.q, this.yaw, this.pitch, -b.lean * .45); fov = 64 + 8 * ss(4, 10, sp); show = 'fp'; }
      else { const a = this.person.phase * 4 * PI, w = clamp(sp / 2) * (this.grounded ? 1 : 0), r = ss(3, 6, sp); this.bobW = lerp(this.bobW || 0, w, k(6, dt)); c.p.set(this.pos.x, this.pos.y + this.off + EYE * (this.person.look.scale ?? 1) + -cos(a) * (.011 + .014 * r) * this.bobW, this.pos.z); const l = cos(a / 2) * .009 * this.bobW; c.p.x += rx * l + sin(this.yaw) * .07; c.p.z += rz * l - cos(this.yaw) * .07; this.dir(c.q, this.yaw, this.pitch, 0); fov = 66 + 6 * r; }
    } else {
      const m = this.mode, o = T.c, walk = m === 'walk', D = this.dist3() * (1 + (walk ? .10 * ss(3.4, 6.2, sp) : .16 * ss(4, 26, sp))), up = m === 'car' ? 1.32 : m === 'bike' ? 1.52 : 1.6 + .06 * ss(3, 9, D), snap = this.snapCam, v = this.piv; P.ignore = null;
      // the camera hangs on a pivot that trails the body a little; sideways it leads instead, so more of what lies ahead is in view
      o.set(this.pos.x, this.pos.y + (m === 'car' ? this.car.byv - this.car.p.y : this.off), this.pos.z); if (snap || v.distanceToSquared(o) > 9 || !walk) { v.copy(o); if (snap) this.lead = 0; } else { const e = k(15, dt); v.x += (o.x - v.x) * e; v.z += (o.z - v.z) * e; v.y += (o.y - v.y) * k(18, dt); }
      const lat = this.vel.x * rx + this.vel.z * rz; this.lead = lerp(this.lead, walk ? clamp(lat * .17, -.7, .7) : 0, k(2.4, dt)); o.copy(v); o.y += up;
      const side = walk ? this.shoulder(dt, snap) * clamp(D / 2.4, .4, 1) * (1 - ss(5.5, 10, D)) + this.lead : 0, bias = walk ? this.bias * (1 - ss(5.5, 10, D)) : 0;
      { const g = sign(side) || 1, w = abs(side), s = w > .02 ? clamp(P.cast(o, T.d.set(rx * g, 0, rz * g), w + .26, .1) - .26, 0, w) * g : side; o.x += rx * s; o.z += rz * s; }
      const back = T.d.copy(f).negate(); if (!walk) { back.y += m === 'car' ? .07 : .05; back.normalize(); }
      // two probes: a wide one eases the camera in before a corner arrives, a tight one is the hard limit
      const hard = P.cast(o, back, D, .21), soft = hard < D ? hard : min(D, max(1.6, P.cast(o, back, D, .5))); this.arm = snap ? min(hard, soft) : lerp(this.arm, min(soft, D), k(soft < this.arm ? 9 : 2.8, dt)); if (this.arm > hard) this.arm = hard; const L = max(.12, this.arm);
      c.p.copy(o).addScaledVector(back, L); if (!this.app.underground) { const g = P.terrain(c.p.x, c.p.z, max(this.pos.y, c.p.y)) + .24; if (c.p.y < g && g < c.p.y + 2) c.p.y = g; } this.dir(c.q, this.yaw + bias, this.pitch, 0); show = L > .5; fov = m === 'car' ? 60 + 14 * ss(6, 32, sp) : m === 'bike' ? 62 + 8 * ss(4, 10, sp) : 62 + 5 * ss(3.2, 6.2, sp);
      fA.set(this.pos.x, this.pos.y + 1.1, this.pos.z, m === 'car' ? 0 : ss(.8, 1.5, L)); fB.set(.75, 1.35, .25, .6);
    }
    this.kick += (fov - this.kick) * k(this.snapCam ? 1e3 : 4.5, dt); if (this.shake > 0) { const t = G.uTime.value * 47, s = this.shake * this.shake * .05; c.p.x += sin(t) * s; c.p.y += sin(t * 1.31) * s; }
    base.position.copy(c.p); base.quaternion.copy(c.q); let F = this.kick; if (this.snapCam) { this.blend = 1; this.snapCam = false; } if (this.blend < 1) { this.blend = min(1, this.blend + dt / clamp(this.bp.distanceTo(c.p) / 60, .42, 1.3)); const e = ss(0, 1, this.blend); base.position.lerpVectors(this.bp, c.p, e); base.quaternion.slerpQuaternions(this.bq, c.q, e); F = lerp(this.bf, F, e); } if (this.app.photoFov) F = this.app.photoFov; if (abs(base.fov - F) > .01) { base.fov = F; base.updateProjectionMatrix(); }
    this.show(show);
  }
  /** Which shoulder the camera looks over, and how far it leans away from a wall. Six level rays (one per frame) measure how open each side is. Returns metres to the right. */
  shoulder(dt, all) {
    const P = this.phys, A = [-1.5, -.9, -.42, .42, .9, 1.5], r = this.rays, o = T.b.set(this.pos.x, this.pos.y + 1.5, this.pos.z), d = V9; for (let i = all ? 0 : this.rayN, n = all ? 6 : 1; n--; i = (i + 1) % 6) { const a = this.yaw + A[i]; d.set(sin(a), 0, -cos(a)); const v = min(P.cast(o, d, 12, .05), 4 + P.trunks(o.x, o.z, d.x, d.z, 8, o.y, .14, .2)); r[i] = all ? v : lerp(r[i], v, .6); } this.rayN = (this.rayN + 1) % 6;
    const op = (a, b, c) => .30 * min(1, a / 5) + .35 * b / 12 + .35 * c / 12, R = op(r[5], r[4], r[3]), L = op(r[0], r[1], r[2]), x = R - L; if (abs(x) > .09) this.side = sign(x); const pull = clamp((abs(x) - .12) / .45), want = this.side * (.5 + .55 * pull), b = this.side * pull * .13; if (all) { this.sideX = want; this.bias = b; } else { this.sideX = lerp(this.sideX, want, k(1.7, dt)); this.bias = lerp(this.bias, b, k(1.5, dt)); } return this.sideX;
  }
  /** true visible, false only its shadow, 'fp' body visible without the head is not modelled: treat as shadow only */
  show(s) { const m = this.person.mesh, on = s === true; m.visible = !(this.mode === 'fly' || (this.mode === 'ride' && !s)); m.layers.set(on ? 0 : 9); }
  dir(q, yaw, pitch, roll) { q.setFromEuler((this._e ||= new THREE.Euler()).set(pitch, -yaw, roll || 0, 'YXZ')); }
  aim(q, d) { const l = hypot(d.x, d.z); this.dir(q, atan2(d.x, -d.z), atan2(d.y, l), 0); }

  // ---------------------------------------------------------------- avatar
  animate(dt) {
    const A = this.person, r = A.root, I = this.input, w = this._w ||= {}; if (this.mode === 'walk') { r.position.set(this.pos.x, this.pos.y + this.off, this.pos.z); r.rotation.set(0, PI - this.heading, 0); w.speed = this.hold ? 0 : min(this.speed, 7.5); w.grounded = this.grounded; w.air = this.air; w.turn = this.turn; w.accel = this.accel; w.mode = this.stillT > 16 && this.stillT % 26 < 9 ? 'look' : 'walk'; w.lookYaw = clamp(wrap(this.heading - this.yaw), -1.1, 1.1) * (abs(wrap(this.heading - this.yaw)) < 2 ? 1 : 0); w.lookPitch = clamp(this.pitch, -.6, .6); if (this.grounded && this.phys.lastKind !== undefined) { const c = cos(this.heading), s = sin(this.heading); w.footY = (lx, lz) => { const x = this.pos.x - lx * c + lz * s, z = this.pos.z - lx * s - lz * c, P = this.phys; let g = P.terrain(x, z, this.pos.y); if (g > this.pos.y + .5) g = -Infinity; if (P.lastKind === 1) g = max(g, P.meshY(x, z, this.pos.y + .45, this.pos.y - .5)); if (P.lastKind > 1) g = this.pos.y; return g < this.pos.y - .5 ? 0 : g - this.pos.y - this.off; }; } else w.footY = null; }
    else if (this.mode === 'bike') { w.mode = 'cycle'; w.crank = this.bike.crank; w.steer = -this.bike.s * .9; w.speed = 0; } else if (this.mode === 'car') { w.mode = 'drive'; w.steer = this.car.steer * 2.2; w.speed = 0; } else if (this.mode === 'ride') { const s = this.vehicle?.seat?.(); if (s) { const st = s.pose === 'stand'; r.position.copy(s.pos); if (!st) r.position.y -= .45; r.rotation.set(0, PI - (s.yaw || 0), 0); this.pos.copy(s.pos); this.heading = s.yaw || 0; w.mode = st ? 'idle' : 'sit'; w.speed = 0; } } else return;
    A.update(dt, w); if (A.stepped && this.mode === 'walk' && this.grounded) this.app.emit('step', { foot: A.stepped, speed: this.speed, x: this.pos.x, y: this.pos.y, z: this.pos.z, kind: this.phys.lastKind });
  }

  // ---------------------------------------------------------------- interaction
  scan() {
    let best = null, bd = 1e9; const p = this.pos, m = this.mode; if (m !== 'fly' && !this.hold) for (const o of this.app.interact.items.values()) { if (o.modes ? !o.modes.includes(m) : m !== 'walk' && m !== 'ride') continue; const q = typeof o.pos === 'function' ? o.pos() : o.pos; if (!q) continue; const dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz); if (d > (o.r || 2.5) || abs(q.y - p.y) > (o.ry || 3.5)) continue; const face = d > .3 ? (dx * sin(this.yaw) - dz * cos(this.yaw)) / d : 1, s = d * (1.25 - .35 * face) - (o.priority || 0); if (s < bd && (!o.when || o.when())) { bd = s; best = o; } }
    if (best !== this.near || best?.label !== this.nearL) { this.near = best; this.nearL = best?.label; const l = best && (typeof best.label === 'function' ? best.label() : best.label); this.app.emit('prompt', best ? { id: best.id, label: l, key: best.key || 'E' } : null); this.prompt(best ? { label: l, key: best.key || 'E' } : null); }
  }
  prompt(p) { if (this.app.byName.ui) return; let e = this.el; if (!e) { if (!p) return; e = this.el = document.createElement('div'); e.style.cssText = 'position:fixed;left:50%;bottom:15%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;background:#000;color:#fff;font:500 16px/1.2 "Helvetica Neue",Helvetica,Arial,sans-serif;pointer-events:none;z-index:15'; document.body.append(e); } e.style.display = p ? 'flex' : 'none'; if (p) { e.replaceChildren(); const b = document.createElement('b'); b.textContent = p.key; b.style.cssText = 'display:inline-block;min-width:26px;padding:5px 0;text-align:center;background:#fff;color:#000;font-weight:700'; e.append(b, document.createTextNode(p.label)); } }
  keys(I) {
    const m = this.mode; if (I.pressed('E') || (this.near && I.pressed(this.near.key || 'E'))) { if (this.near) { const o = this.near; this.near = undefined; this.nearL = undefined; try { o.action(); } catch (e) { console.error('interact', o.id, e); } this.scan(); return; } if (m === 'ride') { const p = this.vehicle?.exit?.(); if (p) this.leave(p); return; } if (m === 'car' && abs(this.car.v) < 4) return this.setMode('walk'); if (m === 'bike' && abs(this.bike.v) < 3.5) return this.setMode('walk'); }
    if (I.pressed('N')) this.skipper()?.skip(); if (I.pressed('G')) this.cycleBoost();
    if (m === 'ride') return; if (I.pressed('V')) this.setFirst(!this.first); if (I.pressed('F')) this.setMode(m === 'fly' ? 'walk' : 'fly'); if (I.pressed('C')) { if (m === 'car') this.setMode('walk'); else { if (m === 'fly') this.setMode('walk', { silent: true }); const near = this.car && hypot(this.car.p.x - this.pos.x, this.car.p.z - this.pos.z) < 12; this.setMode('car', { summon: !near }); } } if (I.pressed('B')) this.setMode(m === 'bike' ? 'walk' : 'bike'); if (I.pressed('R') && m !== 'fly') this.respawn();
  }
  async docks() { const d = await fetch('data/cabi.json').then(r => r.ok ? r.json() : []).catch(() => []); this.dockList = d; d.forEach(([x, z, name], i) => { const p = new V3(x, 0, z), pos = () => { this.app.byName.props?.cabi?.spot(i, this.pos, p); p.y = this.pos.y; return p; }; this.app.interact.add({ id: 'dock' + i, pos, r: 5, label: 'Take a bike', key: 'E', modes: ['walk'], action: () => { const h = this.heading; this.setMode('bike'); this.app.emit('dock', { name, take: true }); } }); this.app.interact.add({ id: 'dockr' + i, pos, r: 6, label: 'Return the bike', key: 'E', modes: ['bike'], when: () => abs(this.bike?.v || 0) < 3.5, action: () => { this.setMode('walk', { keep: false }); this.app.emit('dock', { name, take: false }); } }); });
    this.app.interact.add({ id: 'parked', pos: () => this.pk, r: 3, label: 'Drive', key: 'E', modes: ['walk'], when: () => !!this.pk, action: () => { const s = this.app.traffic.takeParked?.(this.pk.x, this.pk.z, 1.5); if (s) this.setMode('car', { summon: true, parked: s }); } }); }

  update(dt) {
    const I = this.input, app = this.app; if (!this.tagged) { this.tagged = true; const o = app.scene.onBeforeRender; let n = 0; app.scene.onBeforeRender = (...q) => { if (app.booting || --n <= 0) { n = 60; tagFade(app.scene); } o?.(...q); }; } I.update(dt); if (app.sky.season !== this.season) { this.season = app.sky.season; if (!this.customLook) this.bag(this.mode !== 'car'); }
    if (app.fixedCam) { G.uFadeA.value.w = 0; G.uFadeB.value.set(.9, 1.7, .3, .7); if (!this.staged) { const p = app.camera.position; this.pos.set(p.x, app.groundY(p.x, p.z), p.z); this.person.mesh.visible = false; this.phys.update(this.pos); app.focus.copy(this.pos); return; } this.phys.update(this.pos); if (this.hold) this.settle(dt); this.sim(dt, I); this.animate(dt); this.show(true); return; }
    this.phys.update(this.pos); if (this.hold) this.settle(dt); this.look(dt, I); if (this.stun > 0) this.stun -= dt; if (app.photo || this.stun > 0) { I.move.x = I.move.y = 0; I.jump = false; } if (!this.hold || this.mode !== 'walk') this.sim(dt, I); this.keys(I); this.animate(dt); this.camera(dt, I); app.focus.copy(this.pos); this.last = { x: this.pos.x, z: this.pos.z };
    if ((this.tick = (this.tick || 0) + 1) % 6 === 0) { if (this.mode === 'walk' && app.traffic?.nearParked) this.pk = app.traffic.nearParked(this.pos.x, this.pos.z, 3.2) || null; else this.pk = null; if (this.pk && !this.pk.isVector3) this.pk = Object.assign(new V3(this.pk.x, this.pos.y, this.pk.z), { yaw: this.pk.yaw }); this.scan(); }
  }
  sim(dt, I) { const m = this.mode; if (m === 'walk') this.walk(dt, I); else if (m === 'bike') this.ridebike(dt * this.boost, I); else if (m === 'car') this.drive(dt * this.boost, I); else if (m === 'fly') this.fly(dt, I); else if (m === 'ride') { if (this.vehicle?.driven) this.vehicle.control?.(dt, I); } if (m !== 'fly' && m !== 'ride') this.guard(dt); }
}

export default { name: 'player', avatar, get busy() { const P = this.p?.phys; return !!P && (P.queue.length > 0 || [...P.lm.values()].includes(1)); },
  async init(app) {
    const p = this.p = app.player = new Player(app), q = app.params; const [x, z] = ll(-77.03805, 38.88945); p.teleport(x, z, PI / 2); p.docks();
    // p=x,z[,bearing in degrees, empty = best view[,mode[,distance[,pitch degrees]]]] : start here (tests, share links). With cam= the figure is shown from the fixed camera.
    if (q.has('p')) { const v = q.get('p').split(','); if (v[2] === undefined || v[2] === '') p.arrive(+v[0], +v[1]); else { p.teleport(+v[0], +v[1], +v[2] * PI / 180); if (p.hold) p.hold.link = 1; } if (v[4]) p.dist = p.arm = +v[4]; if (v[3] === 'first') p.first = true; else if (v[3] && v[3] !== 'walk') app.on('ready', () => { p.setMode(v[3], v[3] === 'car' ? { at: { x: +v[0], z: +v[1], yaw: (+v[2] || 0) * PI / 180 }, summon: true } : {}); }); if (v[5]) p.pitch = +v[5] * PI / 180; if (q.has('cam')) p.staged = true; }
  },
  setSurface() {}, update(dt) { this.p.update(dt); } };
