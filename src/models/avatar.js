// People. Bodies, clothes, hair and bags are modelled as distance fields and baked by pipeline/people (public/data/people.bin); this file poses
// them with a JS rig (gait with planted feet, two-bone IK) that either drives the player live or is baked to a texture for the crowd, and shades
// them. Also the Bikeshare bike. Wardrobe: wardrobe.js.
import * as THREE from 'three';
import { patch, G } from '../core/shading.js';
import { loadDCB } from '../core/dcb.js';
import { MB, gearMaterial } from './meshb.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, PI2 = Math.PI * 2, { sin, cos, abs, max, min, PI, sqrt } = Math;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, fr = x => x - Math.floor(x);

const pw = (c, e) => Math.sign(c) * abs(c) ** e;

// ---------------------------------------------------------------- rig
// front +z, person's left +x. Bind pose: arms and legs hang straight down.
const B = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, uaL: 5, faL: 6, haL: 7, uaR: 8, faR: 9, haR: 10, thL: 11, shL: 12, ftL: 13, thR: 14, shR: 15, ftR: 16, toL: 17, toR: 18 }, NB = 19;
const SX = .180, HX = .092, JY = { hips: .95, spine: 1.05, chest: 1.22, neck: 1.475, head: 1.545, sh: 1.415, el: 1.13, wr: .885, hip: .92, kn: .495, an: .085 };
const BIND = [[0, JY.hips, 0], [0, JY.spine, 0], [0, JY.chest, 0], [0, JY.neck, -.012], [0, JY.head, 0], [SX, JY.sh, -.012], [SX, JY.el, -.012], [SX, JY.wr, -.012], [-SX, JY.sh, -.012], [-SX, JY.el, -.012], [-SX, JY.wr, -.012], [HX, JY.hip, 0], [HX, JY.kn, 0], [HX, JY.an, 0], [-HX, JY.hip, 0], [-HX, JY.kn, 0], [-HX, JY.an, 0], [HX + .006, .014, .112], [-HX - .006, .014, .112]].map(a => new V3(...a));
// the mesh was modelled with the arms 17 degrees out: its own rest pose
const TH = .30, REST = BIND.map(b => b.clone()), RQ = BIND.map(() => null); for (const s of [1, -1]) { const u = s > 0 ? 5 : 8, q = new Q4().setFromAxisAngle(new V3(0, 0, 1), s * TH); for (const i of [u, u + 1, u + 2]) { RQ[i] = q.clone().invert(); REST[i].copy(BIND[i]).sub(BIND[u]).applyQuaternion(q).add(BIND[u]); } }
const L1 = JY.hip - JY.kn, L2 = JY.kn - JY.an, A1 = JY.sh - JY.el, A2 = JY.el - JY.wr;
// pose channels
const CH = { hp: 0, hr: 3, sp: 6, ch: 9, ne: 12, he: 15, aL: 18, aR: 22, lL: 26, lR: 31, hL: 36, hR: 40, tL: 44, tR: 45 }, NC = 46; // arm: swing, out, twist, elbow. leg: ankle x,y,z, foot pitch (toe down +), knee out. hand: x,y,z,weight
const T = { v: Array.from({ length: 8 }, () => new V3()), q: Array.from({ length: 4 }, () => new Q4()), m: new THREE.Matrix4(), e: new THREE.Euler() };
class Rig {
  constructor() { this.p = BIND.map(b => b.clone()); this.q = BIND.map(() => new Q4()); }
  child(i, par, x, y, z, order = 'YXZ') { const v = T.v[0].copy(BIND[i]).sub(BIND[par]).applyQuaternion(this.q[par]); this.p[i].copy(this.p[par]).add(v); T.e.set(x, y, z, order); this.q[i].copy(this.q[par]).multiply(T.q[0].setFromEuler(T.e)); }
  /** two-bone chain a->b->c towards target; bend = direction the hinge's front (+z of the bind frame) should face */
  ik(a, b, c, tgt, l1, l2, bend, sg = 1) {
    const A = this.p[a], d = T.v[1].copy(tgt).sub(A); let L = d.length(); const mx = (l1 + l2) * .9985; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } L = max(L, abs(l1 - l2) + .02); d.normalize();
    const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sa = sqrt(1 - ca * ca), f = T.v[2].copy(bend).addScaledVector(d, -bend.dot(d)).normalize();
    const k = T.v[3].copy(d).multiplyScalar(ca).addScaledVector(f, sa * sg); this.p[b].copy(A).addScaledVector(k, l1); this.p[c].copy(A).addScaledVector(d, L);
    this.basis(this.q[a], k, f); this.basis(this.q[b], T.v[4].copy(this.p[c]).sub(this.p[b]).normalize(), f);
  }
  basis(q, down, front) { const y = T.v[5].copy(down).negate(), z = T.v[6].copy(front).addScaledVector(y, -front.dot(y)).normalize(), x = T.v[7].crossVectors(y, z); q.setFromRotationMatrix(T.m.makeBasis(x, y, z)); }
  solve(o) {
    const p = this.p, q = this.q; p[0].set(o[0], o[1], o[2]); T.e.set(o[3], o[4], o[5], 'YXZ'); q[0].setFromEuler(T.e);
    this.child(1, 0, o[6], o[7], o[8]); this.child(2, 1, o[9], o[10], o[11]); this.child(3, 2, o[12], o[13], o[14]); this.child(4, 3, o[15], o[16], o[17]);
    for (const s of [1, -1]) { const a = s > 0 ? CH.aL : CH.aR, u = s > 0 ? 5 : 8, h = s > 0 ? CH.hL : CH.hR; this.child(u, 2, -o[a], o[a + 2] * s, o[a + 1] * s, 'XZY'); this.child(u + 1, u, -o[a + 3], 0, 0); this.child(u + 2, u + 1, -.12, 0, 0);
      const w = o[h + 3]; if (w > .002) { const t = new V3(o[h], o[h + 1], o[h + 2]).lerp(p[u + 2], 1 - w), bend = new V3(-s * .50, .72, .38).applyQuaternion(q[2]); const q0 = q[u].clone(), q1 = q[u + 1].clone(); this.ik(u, u + 1, u + 2, t, A1, A2, bend, -1); q[u].slerp(q0, 1 - w); q[u + 1].slerp(q1, 1 - w); this.child(u + 1, u, 0, 0, 0); q[u + 1].copy(q0.copy(q[u]).invert().multiply(q[u + 1]).premultiply(q[u])); if (w > .98) { this.ik(u, u + 1, u + 2, t, A1, A2, bend, -1); } else { const d = T.v[1].set(0, -A2, 0).applyQuaternion(q[u + 1]); p[u + 2].copy(p[u + 1]).add(d); } q[u + 2].copy(q[u + 1]); } }
    for (const s of [1, -1]) { const l = s > 0 ? CH.lL : CH.lR, t = s > 0 ? 11 : 14; const v = T.v[0].copy(BIND[t]).sub(BIND[0]).applyQuaternion(q[0]); p[t].copy(p[0]).add(v); const bend = new V3(s * o[l + 4], 0, 1).applyAxisAngle(new V3(0, 1, 0), o[4] * .6), tg = new V3(o[l], o[l + 1], o[l + 2]); this.ik(t, t + 1, t + 2, tg, L1, L2, bend); T.e.set(o[l + 3], o[4] * .3 + s * (.06 + o[l + 4] * .5), 0, 'YXZ'); q[t + 2].setFromEuler(T.e); const b = s > 0 ? 17 : 18; this.child(b, t + 2, -o[s > 0 ? CH.tL : CH.tR], 0, 0); }
    return this;
  }
  /** write 19 x 3 rows (skin matrix = T(p) R(q) R(rest)^-1 T(-rest)) */
  write(a, o) { for (let i = 0; i < NB; i++) { const e = T.m.makeRotationFromQuaternion(RQ[i] ? T.q[1].copy(this.q[i]).multiply(RQ[i]) : this.q[i]).elements, b = REST[i], p = this.p[i]; for (let r = 0; r < 3; r++) { const x = e[r], y = e[r + 4], z = e[r + 8]; a[o++] = x; a[o++] = y; a[o++] = z; a[o++] = p.getComponent(r) - x * b.x - y * b.y - z * b.z; } } }
}

// ---------------------------------------------------------------- poses (write channels)
export const STRIDE = { walk: 1.32, run: 2.9, walkF: 1.24, walkBrisk: 1.52, walkOld: .96, walkPhone: 1.16, walkCup: 1.28 };
const WALK = { stride: 1.32, duty: .61, front: .315, heel: .86, toe: .30, lift: .028, kick: 0, bob: .021, hip: .894, lean: .03, yaw: .10, sway: .019, list: .045, width: .052, arm: .36, elbow: .26, elA: .16, out: .085, stoop: 0 },
  RUN = { stride: 2.9, duty: .3, front: .34, heel: 1.0, toe: .12, lift: .17, kick: .34, bob: .045, hip: .865, lean: .17, yaw: .2, sway: .012, list: .04, width: .04, arm: .74, elbow: 1.42, elA: .10, out: .15, stoop: 0 },
  WALKF = { ...WALK, stride: 1.24, front: .295, width: .030, list: .078, sway: .024, yaw: .135, arm: .33, out: .125, elbow: .30, bob: .019, hip: .899 }, BRISK = { ...WALK, stride: 1.52, front: .355, bob: .027, hip: .884, arm: .50, elbow: .42, elA: .26, lean: .06, yaw: .135, heel: .95 },
  OLD = { ...WALK, stride: .96, front: .235, heel: .55, toe: .16, lift: .018, bob: .010, hip: .892, width: .078, list: .03, sway: .030, arm: .17, elbow: .42, elA: .07, lean: .12, yaw: .05, stoop: .16 }, SLOW = { ...WALK, stride: 1.16, front: .28, bob: .016, hip: .901, arm: .22, yaw: .08 }, CUP = { ...WALK, stride: 1.28, front: .305, bob: .018, hip: .897 };
const mixG = (a, b, t) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); return o; };
const clear = o => { o.fill(0); o[1] = JY.hips; o[CH.lL] = HX; o[CH.lR] = -HX; o[CH.lL + 1] = o[CH.lR + 1] = JY.an; o[CH.lL + 4] = o[CH.lR + 4] = .16; o[CH.aL + 1] = o[CH.aR + 1] = .07; o[CH.aL + 3] = o[CH.aR + 3] = .16; return o; };
/** ankle position with the foot pitched (toe down +) about the ball or the heel; z of the flat ankle given */
const roll = (z, a) => { const pz = a > 0 ? .125 : -.05, dz = -pz, dy = JY.an, c = cos(a), s = sin(a); return [z + pz + dz * c + dy * s, dy * c - dz * s]; };
function gaitLeg(f, g, o, l, side) {
  const D = g.duty, tr = g.stride * D, z0 = g.front, z1 = z0 - tr, st = t => t < .16 ? -g.toe * (1 - ss(0, .16, t)) : g.heel * ss(.5, 1, t) ** 1.25; let y, z, a;
  if (f < D) { const t = f / D; a = st(t); [z, y] = roll(lerp(z0, z1, t), a); }
  else { const t = (f - D) / (1 - D), a0 = roll(z1, g.heel), a1 = roll(z0, -g.toe), m = -g.stride * (1 - D), t2 = t * t, t3 = t2 * t; z = (2 * t3 - 3 * t2 + 1) * a0[0] + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * a1[0] + (t3 - t2) * m; const up = sin(PI * t); y = lerp(a0[1], a1[1], ss(0, 1, t)) + g.lift * up * up + g.kick * sin(PI * t ** .72) ** 2 * (1 - t * .55); a = lerp(g.heel * (1 + g.kick), -g.toe, ss(.1, .85, t)); }
  o[l] = side * (g.width + .012 * sin(PI * clamp((f - D) / (1 - D)))); o[l + 1] = y; o[l + 2] = z; o[l + 3] = a; o[l + 4] = .10; o[side > 0 ? CH.tL : CH.tR] = f < D ? max(0, a) : max(0, a) * (1 - ss(0, .25, (f - D) / (1 - D))) - .12 * ss(.6, .95, (f - D) / (1 - D));
}
function gait(o, p, g) { clear(o); const a = p * PI2; gaitLeg(fr(p), g, o, CH.lL, 1); gaitLeg(fr(p + .5), g, o, CH.lR, -1); const run = g.kick > .1 ? 1 : 0;
  // hips lowest in the middle of double support when walking, at mid stance when running; the pelvis lists to the swinging side, shoulders counter it
  o[0] = sin(a + .35) * g.sway; o[1] = g.hip + .03 - g.bob * cos(2 * a - (run ? g.duty * PI2 : (2 * g.duty - 1) * PI2)); o[2] = 0; o[3] = g.lean * .5; o[4] = -cos(a) * g.yaw; o[5] = sin(a + .35) * g.list;
  o[6] = g.lean * .5 + g.stoop * .5; o[7] = cos(a - .1) * g.yaw * .8; o[8] = -sin(a + .35) * g.list * .75; o[9] = g.lean * .3 + g.stoop; o[10] = cos(a - .2) * g.yaw * 1.1; o[11] = -sin(a + .3) * g.list * .55; o[12] = -g.lean * .5 - g.stoop * .3; o[13] = -cos(a - .2) * g.yaw * .5; o[14] = sin(a + .3) * g.list * .2; o[15] = -g.lean * .5 - g.stoop * .7 + .012 * cos(2 * a); o[16] = -cos(a - .2) * g.yaw * .4;
  const sL = -cos(a - .22), sR = -sL; for (const [k, s] of [[CH.aL, sL], [CH.aR, sR]]) { o[k] = s * g.arm * (s > 0 ? 1.1 : .85) + (run ? .05 : .05); o[k + 1] = g.out + .02 * abs(s); o[k + 2] = -.30 + run * .06; o[k + 3] = g.elbow + g.elA * (s * .8 + .35 * s * abs(s)); } return o; }
const hand = (o, h, x, y, z, w = 1) => { o[h] = x; o[h + 1] = y; o[h + 2] = z; o[h + 3] = w; };
const stand = (o, t, w = 1, side = 1, fem = 0) => { clear(o); const b = sin(t * PI2 * 2), s = .75 + .25 * sin(t * PI2) * w, L = side > 0 ? CH.lL : CH.lR, F = side > 0 ? CH.lR : CH.lL; // weight on one leg, the other relaxed
  o[0] = side * .034 * s; o[1] = .938 + b * .0022; o[3] = .01; o[4] = side * .10; o[5] = side * (.050 + .03 * fem) * s; o[7] = -side * .05; o[8] = -side * (.045 + .02 * fem) * s; o[9] = -.03 - .012 * b; o[10] = -side * .04; o[11] = -side * .022 * s; o[13] = 0; o[14] = side * .02;
  o[L] = side * (.078 - .02 * fem); o[L + 2] = -.02; o[L + 4] = .16; o[F] = -side * (.125 - .03 * fem); o[F + 2] = .075; o[F + 4] = .30; o[F + 1] = JY.an; o[CH.aL] = .02 + .012 * b; o[CH.aR] = .05 + .012 * b; o[CH.aL + 1] = o[CH.aR + 1] = .085; o[CH.aL + 3] = .20; o[CH.aR + 3] = .27; o[CH.aL + 2] = o[CH.aR + 2] = -.35; return o; };
const seated = (o, h, back = 0) => { clear(o); o[1] = h + .095; o[2] = 0; o[3] = -.12 - back; o[6] = .1; o[9] = .06; o[CH.lL] = .12; o[CH.lR] = -.12; o[CH.lL + 2] = .44; o[CH.lR + 2] = .47; o[CH.lL + 4] = o[CH.lR + 4] = .12; return o; };
export const BIKE = { r: .335, rear: -.51, front: .57, bb: [.0, .30, -.07], crank: .165, saddle: [0, .925, -.29], grip: [.285, 1.085, .235], steer: [0, .9, .32] };
export const SEAT_WHEEL = { c: [0, .70, .44], r: .175, tilt: .42 }; // steering wheel relative to the driver's seat reference (cushion top minus 0.45 = y 0)
const P = {
  idle: (o, t) => { stand(o, t, 1, 1); o[13] = sin(t * PI2 * 1 + 1) * .22; o[16] = sin(t * PI2 + 1.2) * .2; o[15] = .02 + .03 * sin(t * PI2 * 2 + 2); return o; },
  walk: (o, t) => gait(o, t, WALK), run: (o, t) => gait(o, t, RUN),
  phone: (o, t) => { stand(o, t, .6); hand(o, CH.hR, -.075, 1.2 + .004 * sin(t * PI2 * 3), .30); hand(o, CH.hL, .05, 1.13, .24, .0); o[12] = .22; o[15] = .3; o[9] = .05; return o; },
  photo: (o, t) => { stand(o, t, .5); hand(o, CH.hR, -.075, 1.44, .30); hand(o, CH.hL, .085, 1.44, .30); o[15] = -.03; o[9] = -.05; o[16] = .08 * sin(t * PI2); o[10] = .1 * sin(t * PI2); return o; },
  look: (o, t) => { stand(o, t, .7); o[12] = -.18; o[15] = -.24; o[9] = -.07; o[16] = .35 * sin(t * PI2); hand(o, CH.hR, -.075, 1.66, .15, ss(.45, .55, t) * (1 - ss(.85, .95, t))); return o; },
  sit: (o, t) => { seated(o, .45); const b = sin(t * PI2 * 2) * .006; o[9] += b; hand(o, CH.hL, .11, .64, .27); hand(o, CH.hR, -.11, .64, .27); o[16] = .3 * sin(t * PI2); return o; },
  sitPhone: (o, t) => { seated(o, .45); hand(o, CH.hL, .06, .82, .30); hand(o, CH.hR, -.05, .84, .31); o[12] = .25; o[15] = .3 + .02 * sin(t * PI2); o[6] = .16; return o; },
  drive: (o, t, steer = 0) => { seated(o, .45, .16); o[CH.lL + 2] = .62; o[CH.lR + 2] = .68; o[CH.lL + 1] = o[CH.lR + 1] = .17; o[CH.lL + 3] = o[CH.lR + 3] = -.5; o[12] = .12; const W = SEAT_WHEEL; for (const [h, a] of [[CH.hL, .25], [CH.hR, PI - .25]]) { const q = a - clamp(steer, -1.1, 1.1); hand(o, h, cos(q) * W.r, W.c[1] + sin(q) * W.r * cos(W.tilt) + .02, W.c[2] - sin(q) * W.r * -sin(W.tilt) - .05); } o[16] = -steer * .25; return o; },
  cycle: (o, t, steer = 0, lean = 0) => { clear(o); const s = BIKE.saddle, a = t * PI2, C = BIKE.bb; o[0] = -sin(a) * .008; o[1] = s[1] + .085; o[2] = s[2] + .04; o[3] = .2; o[5] = sin(a) * .025; o[6] = .16; o[9] = .12; o[12] = -.2; o[15] = -.22;
    for (const [l, k, sd] of [[CH.lL, 0, 1], [CH.lR, PI, -1]]) { const q = a + k, py = C[1] + cos(q) * BIKE.crank, pz = C[2] + sin(q) * BIKE.crank, ft = .12 + .16 * sin(q); o[l] = sd * .115; o[l + 3] = ft; o[l + 1] = py + .02 + .085 * cos(ft) + .115 * sin(ft); o[l + 2] = pz - .115 * cos(ft) + .085 * sin(ft); o[l + 4] = .02; }
    const c = cos(steer), n = sin(steer), g = BIKE.grip, z0 = BIKE.steer[2]; for (const [h, sd] of [[CH.hL, 1], [CH.hR, -1]]) { const x = sd * g[0], z = g[2] - z0 - .035; hand(o, h, x * c + z * n, g[1] + .035, z0 - x * n + z * c); } return o; },
  talk: (o, t) => { stand(o, t, .8); const w = .5 + .5 * sin(t * PI2 * 2), u = .5 + .5 * sin(t * PI2 * 3 + 1); hand(o, CH.hR, -.18 - .05 * u, 1.06 + .1 * w, .27 + .04 * u); hand(o, CH.hL, .17 + .04 * w, 1.02 + .06 * u, .22, .85); o[15] = .05 * sin(t * PI2 * 3); o[16] = .12 * sin(t * PI2); return o; },
  wave: (o, t) => { stand(o, t, .5); hand(o, CH.hR, -.36 + .09 * sin(t * PI2 * 4), 1.72, .12); return o; },
  jump: (o, t) => { clear(o); o[1] = .97; o[3] = .06; o[6] = .06; o[CH.lL + 1] = .26; o[CH.lL + 2] = .16; o[CH.lL + 3] = .35; o[CH.lR + 1] = .2; o[CH.lR + 2] = -.18; o[CH.lR + 3] = .7; o[CH.aL] = .5; o[CH.aR] = -.35; o[CH.aL + 1] = o[CH.aR + 1] = .5; o[CH.aL + 3] = o[CH.aR + 3] = .8; return o; },
  walkF: (o, t) => gait(o, t, WALKF), walkBrisk: (o, t) => gait(o, t, BRISK), walkOld: (o, t) => gait(o, t, OLD),
  walkPhone: (o, t) => { gait(o, t, SLOW); hand(o, CH.hR, -.085, 1.17 + .008 * cos(t * PI2 * 2), .275); o[12] += .24; o[15] += .28; o[9] += .05; o[13] *= .4; o[16] *= .4; return o; },
  walkCup: (o, t) => { gait(o, t, CUP); hand(o, CH.hL, .165, 1.12 + .008 * cos(t * PI2 * 2), .255); return o; },
  idleF: (o, t) => { stand(o, t, 1, -1, 1); o[13] = -.15 + sin(t * PI2 + .4) * .2; o[16] = sin(t * PI2 + .6) * .2; o[15] = .02 + .02 * sin(t * PI2 * 2); return o; },
  pocket: (o, t) => { stand(o, t, .8, -1); hand(o, CH.hL, .225, .905, .030); hand(o, CH.hR, -.225, .905, .030); o[13] = sin(t * PI2 + 2) * .25; o[16] = sin(t * PI2 + 2.3) * .25; return o; },
  cross: (o, t) => { stand(o, t, .8, 1); hand(o, CH.hL, -.035, 1.205 + .003 * sin(t * PI2 * 2), .185); hand(o, CH.hR, .045, 1.150 + .003 * sin(t * PI2 * 2), .205); o[16] = .2 * sin(t * PI2); o[9] = -.05; return o; },
  standCup: (o, t) => { stand(o, t, .8, 1); const d = ss(.55, .62, t) * (1 - ss(.70, .78, t)); hand(o, CH.hL, lerp(.17, .055, d), lerp(1.12, 1.47, d), lerp(.25, .185, d)); o[15] = -.12 * d + .02; o[16] = .18 * sin(t * PI2) * (1 - d); o[13] = .12 * sin(t * PI2 + .5); return o; },
  listen: (o, t) => { stand(o, t, .8, -1); o[15] = .03 + .06 * max(0, sin(t * PI2 * 4)) * ss(.2, .4, t) * (1 - ss(.6, .8, t)); o[14] = -.05; o[16] = .10 * sin(t * PI2); hand(o, CH.hR, -.07, 1.0, .19, .9); hand(o, CH.hL, .07, .985, .20, .9); return o; },
  selfie: (o, t) => { stand(o, t, .5, -1); hand(o, CH.hR, -.17, 1.56, .45); o[15] = -.05; o[14] = .08; o[16] = -.15 + .06 * sin(t * PI2); return o; },
  straps: (o, t) => { stand(o, t, .9, 1); hand(o, CH.hL, .170, 1.215, .125); hand(o, CH.hR, -.170, 1.215, .125); o[13] = sin(t * PI2) * .25; o[16] = sin(t * PI2 + .3) * .25; return o; },
  point: (o, t) => { stand(o, t, .5, 1); const w = ss(.08, .16, t) * (1 - ss(.62, .72, t)); hand(o, CH.hR, -.26, 1.46, .50, w); o[16] = lerp(.15 * sin(t * PI2), -.2, w); o[15] = -.06 * w; o[10] = -.04 - .1 * w; return o; },
};
export const CLIPS = Object.fromEntries(Object.keys(P).map((k, i) => [k, i]));
export const PERIOD = Object.keys(P).map(k => ({ walk: .95, run: .62, cycle: .8, phone: 7, photo: 6, look: 9, sit: 9, sitPhone: 7, drive: 4, talk: 5, wave: 2.4, idle: 8, jump: 1, walkF: .93, walkBrisk: .9, walkOld: 1.1, walkPhone: 1, walkCup: .95, idleF: 9, pocket: 10, cross: 9, standCup: 11, listen: 8, selfie: 5, straps: 9, point: 7 }[k]));
const FRAMES = 48; let bakeT;
function boneTex(rows) { const t = new THREE.DataTexture(new Float32Array(NB * 3 * rows * 4), NB * 3, rows, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
function baked() { if (bakeT) return bakeT; const ks = Object.keys(P), t = boneTex(ks.length * FRAMES), r = new Rig(), o = new Float32Array(NC); ks.forEach((k, c) => { for (let f = 0; f < FRAMES; f++) r.solve(P[k](o, f / FRAMES)).write(t.image.data, (c * FRAMES + f) * NB * 12); }); bakeT = t; const s = t.image.data, w = NB * 12, d = new Uint16Array(w * ks.length * (FRAMES + 1)), hf = THREE.DataUtils.toHalfFloat; // the same with the first frame repeated, half floats so that it filters
  for (let c = 0; c < ks.length; c++) for (let f = 0; f <= FRAMES; f++) for (let k = 0, a = (c * FRAMES + f % FRAMES) * w, b = (c * (FRAMES + 1) + f) * w; k < w; k++) d[b + k] = hf(s[a + k]); const h = new THREE.DataTexture(d, NB * 3, ks.length * (FRAMES + 1), THREE.RGBAFormat, THREE.HalfFloatType); h.minFilter = h.magFilter = THREE.LinearFilter; h.generateMipmaps = false; h.needsUpdate = true; t.lerp = h; return t; }

// ---------------------------------------------------------------- data: public/data/people.bin, baked by pipeline/people/bake.mjs
// Every figure is four parts picked per instance (body with clothes and shoes, head, hair or hat, bag), three levels each. The vertex shader pulls
// them from textures by gl_VertexID, so a crowd of any mixture is one draw call per level. Parts are stored as triangle strips.
const SLOTS = ['body', 'head', 'hair', 'gear'], D = { meta: null, wait: [], u: { uPV: { value: null }, uPI: { value: null }, uFold: { value: null }, uFace: { value: null } } }, TW = 4096;
const uTex = (a, n, fmt, int) => { const w = TW, h = Math.ceil(a.length / n / w), b = new Uint32Array(w * h * n); b.set(a); const t = new THREE.DataTexture(b, w, h, fmt, THREE.UnsignedIntType); t.internalFormat = int; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 4; t.needsUpdate = true; return t; };
const iTex = (a, [w, h]) => { const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.UnsignedByteType); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
export const ready = typeof window === 'undefined' ? Promise.resolve() : loadDCB('data/people.bin').then(d => { if (!d) throw new Error('data/people.bin is missing: run node pipeline/people/bake.mjs'); const m = d.meta, nv = m.nv, P = d.bufs.v.array, v = new Uint8Array(nv * 16), I = d.bufs.i.array, ix = new Uint32Array(m.ni); for (let b = 0; b < 16; b++) for (let k = 0, o = b * nv; k < nv; k++) v[k * 16 + b] = P[o + k]; let p = 0; for (let k = 0; k < m.ni; k++) { if (I[k] === -0x7fffffff) ix[k] = 0xffffffff; else ix[k] = p += I[k]; }
  D.u.uPV.value = uTex(new Uint32Array(v.buffer), 4, THREE.RGBAIntegerFormat, 'RGBA32UI'); D.u.uPI.value = uTex(ix, 1, THREE.RedIntegerFormat, 'R32UI'); D.u.uFold.value = iTex(new Uint8Array(d.bufs.fold.array), m.fold); D.u.uFace.value = iTex(new Uint8Array(d.bufs.face.array), m.face); m.id = {}; for (const s of SLOTS) { m.id[s] = {}; m.sets[s].forEach((n, i) => { m.id[s][n] = i; }); } D.meta = m; for (const f of D.wait) f(m); D.wait.length = 0; }).catch(e => console.error('people', e));
const whenReady = f => D.meta ? f(D.meta) : D.wait.push(f);
/** vertex count and texture offsets of a level (0 near .. 2 far) */
const level = l => { const m = D.meta, n = SLOTS.map(s => m.len[s][l]); let c = 0; return { cut: new THREE.Vector4(...n.map(k => c += k)), len: new THREE.Vector4(...n), base: new THREE.Vector4(...SLOTS.map(s => m.base[s][l])), count: c }; };

// ---------------------------------------------------------------- shader
const VP = `precision highp usampler2D;attribute vec4 iPos,iAnim,iColA,iColB,iVar,iBody;attribute vec2 iFit;uniform highp usampler2D uPV,uPI;uniform vec4 uCut,uLen,uBase;uniform highp sampler2D uBones,uBonesL;uniform float uFrames,uLod;
varying vec3 vL;varying vec2 vAB;flat varying vec4 vI;flat varying vec3 vC,vHc,vF;
vec3 dcUnpack(float f){return pow(vec3(floor(f/65536.),floor(mod(f,65536.)/256.),mod(f,256.))/255.,vec3(2.2));}
void dcLerp(int b,float y,float w,inout vec4 a,inout vec4 c,inout vec4 e){vec2 s=1./vec2(textureSize(uBonesL,0));float x=float(b*3)+.5;a+=w*textureLod(uBonesL,vec2(x,y)*s,0.);c+=w*textureLod(uBonesL,vec2(x+1.,y)*s,0.);e+=w*textureLod(uBonesL,vec2(x+2.,y)*s,0.);}
void dcFetch(int b,int y0,int y1,float t,float w,inout vec4 a,inout vec4 c,inout vec4 e){int x=b*3;a+=w*mix(texelFetch(uBones,ivec2(x,y0),0),texelFetch(uBones,ivec2(x,y1),0),t);c+=w*mix(texelFetch(uBones,ivec2(x+1,y0),0),texelFetch(uBones,ivec2(x+1,y1),0),t);e+=w*mix(texelFetch(uBones,ivec2(x+2,y0),0),texelFetch(uBones,ivec2(x+2,y1),0),t);}
void dcClip(float clip,float ph,float w,ivec2 bn,float bw,inout vec4 a,inout vec4 c,inout vec4 e){float f=fract(ph)*uFrames;int i=int(f),n=int(uFrames),o=n==1?0:int(clip+.5)*n;i=min(i,n-1);
 if(uLod>1.5){int x=(bw>.5?bn.y:bn.x)*3,y=o+i;a+=w*texelFetch(uBones,ivec2(x,y),0);c+=w*texelFetch(uBones,ivec2(x+1,y),0);e+=w*texelFetch(uBones,ivec2(x+2,y),0);return;} // far: nearest frame, one bone
 if(uLod>.5){int y=o+i;if(bw<.98){int x=bn.x*3;float q=w*(1.-bw);a+=q*texelFetch(uBones,ivec2(x,y),0);c+=q*texelFetch(uBones,ivec2(x+1,y),0);e+=q*texelFetch(uBones,ivec2(x+2,y),0);}if(bw>.02){int x=bn.y*3;float q=bw<.98?w*bw:w;a+=q*texelFetch(uBones,ivec2(x,y),0);c+=q*texelFetch(uBones,ivec2(x+1,y),0);e+=q*texelFetch(uBones,ivec2(x+2,y),0);}return;}
 if(n>1){float y=float(int(clip+.5))*(uFrames+1.)+f+.5;if(bw<.98)dcLerp(bn.x,y,bw>.02?w*(1.-bw):w,a,c,e);if(bw>.02)dcLerp(bn.y,y,bw<.98?w*bw:w,a,c,e);return;} // filtered between frames by the sampler
 int j=(i+1)%n;float t=f-float(i);if(bw<.999)dcFetch(bn.x,o+i,o+j,t,w*(1.-bw),a,c,e);if(bw>.001)dcFetch(bn.y,o+i,o+j,t,w*bw,a,c,e);}`;
const CL = k => CLIPS[k], VS = `{int id=gl_VertexID,sl=float(id)<uCut.x?0:float(id)<uCut.y?1:float(id)<uCut.z?2:3;int lo=id-(sl==0?0:int(uCut[sl-1]+.5)),kk=int(uBase[sl]+.5)+int(iVar[sl]+.5)*int(uLen[sl]+.5)+lo;uint vi=texelFetch(uPI,ivec2(kk&${TW - 1},kk>>12),0).r;
 bool vis=vi!=0xffffffffu;uvec4 q=vis?texelFetch(uPV,ivec2(int(vi)&${TW - 1},int(vi)>>12),0):uvec4(0u);int tag=int((q.w>>20)&15u),fl=int(iBody.z+.5),cl=int(iAnim.x+.5);
 if(tag==1)vis=cl==${CL('phone')}||cl==${CL('photo')}||cl==${CL('sitPhone')}||cl==${CL('walkPhone')}||cl==${CL('selfie')};else if(tag==2)vis=cl==${CL('walkCup')}||cl==${CL('standCup')};else if(tag==3)vis=(fl&1)==1;else if(tag==4)vis=(fl&2)==2;else if(tag==5)vis=(fl&4)==4;
 if(!vis){transformed=iPos.xyz;objectNormal=vec3(0.,1.,0.);vL=vec3(0.);vAB=vec2(0.);vI=vec4(0.);vC=vHc=vF=vec3(0.);}
 else{vec3 p=vec3(float(q.x&65535u),float(q.x>>16),float(q.y&65535u))*(2.4/65535.)-vec3(1.2,.2,1.2),n0=normalize(vec3(float((q.y>>16)&255u),float(q.y>>24),float(q.z&255u))/127.5-1.);ivec2 bn=ivec2(int((q.z>>8)&31u),int((q.z>>13)&31u));float bw=float((q.z>>18)&63u)/63.;int mt=int((q.z>>24)&31u),rg=int(q.z>>29);
  #ifdef DEPTH_ONLY
  p-=n0*(rg==4||rg==5||rg==3?.007:.019);
  #endif
  float ax=abs(p.x);vL=rg==1?vec3(ax-${HX},p.y,p.z):rg==2?vec3((ax-${SX})*${cos(.3).toFixed(5)}+(p.y-${JY.sh})*${sin(.3).toFixed(5)},(ax-${SX})*${sin(.3).toFixed(5)}-(p.y-${JY.sh})*${cos(.3).toFixed(5)},p.z+.012):rg==3?p:vec3(p.x,p.y,p.z+.01);
  if(tag==1&&(cl==${CL('photo')}||cl==${CL('selfie')})){ // held up in front of the face, screen to the owner
   vec3 A=vec3(${(-cos(.3)).toFixed(5)},${sin(.3).toFixed(5)},0.),D=vec3(${(-sin(.3)).toFixed(5)},${(-cos(.3)).toFixed(5)},0.),C=vec3(${-SX},${JY.sh},-.006)-A*.03+D*.64,d=p-C;bool ld=cl==${CL('photo')};float a=dot(d,A),t=dot(d,D);p=C+D*(a+.03)+(ld?A*(t-.070)+vec3(0.,0.,d.z+.02):A*(d.z-.03)+vec3(0.,0.,t+.03));a=dot(n0,A);t=dot(n0,D);n0=D*a+(ld?A*t+vec3(0.,0.,n0.z):A*n0.z+vec3(0.,0.,t));}
  float sd=iBody.w,h=iBody.y;
  if(sl==0){float be=exp(-pow((p.y-1.06)/.13,2.)),hi=exp(-pow((p.y-.90)/.13,2.)),up=smoothstep(1.46,1.25,p.y),k=rg==4||rg==5?0.:(.35+be*(n0.z>0.?1.15:.45)+hi*.5)*up;if(rg==2)k=mix(k,.35,smoothstep(.02,.14,vL.y));p.xz+=n0.xz*h*.024*k;}
  else if(sl==3&&bn.y==2){float f=smoothstep(-.05,.05,p.z);float of=mix(iFit.y,iFit.x,f)+max(h,0.)*.013+.002;p.xz+=normalize(vec2(p.x*.35,p.z+.0001))*of;p.y+=of*1.05*smoothstep(1.36,1.46,p.y);}
  else if(sl==1||sl==2){float a=fract(sd*7.13)-.5,b=fract(sd*13.7)-.5,c=fract(sd*31.3)-.5;p.x*=1.+a*.07+h*.02;if(sl==1){float lw=smoothstep(1.62,1.555,p.y)*smoothstep(1.50,1.54,p.y);p.x*=1.+(b*.10+h*.07)*lw;p.y-=c*.008*lw;float ns=smoothstep(.019,.004,ax)*smoothstep(1.665,1.62,p.y)*smoothstep(1.596,1.606,p.y)*smoothstep(.07,.09,p.z);p.z+=(a+c)*.007*ns;p.x*=1.+b*.35*ns;}if(tag==6&&(fl&8192)==8192)p-=n0*.011;p.xyz+=n0*vF_beard(q.w,iBody.z)*step(float(sl),1.5);float hs=1.+max(0.,1.-iBody.x)*.62;float hk=smoothstep(1.46,1.56,p.y);p=mix(p,vec3(0.,1.52,0.)+(p-vec3(0.,1.52,0.))*hs,hk);}
  vec4 a=vec4(0.),c=vec4(0.),e=vec4(0.);dcClip(iAnim.x,iAnim.y,1.-iAnim.w,bn,bw,a,c,e);if(iAnim.w>.001)dcClip(iAnim.z,iAnim.y,iAnim.w,bn,bw,a,c,e);
  vec4 w=vec4(p,1.);vec3 r=vec3(dot(a,w),dot(c,w),dot(e,w))*iBody.x,n=vec3(dot(a.xyz,n0),dot(c.xyz,n0),dot(e.xyz,n0));
  float yw=3.14159265-iPos.w,cy=cos(yw),sy=sin(yw);transformed=vec3(cy*r.x+sy*r.z,r.y,-sy*r.x+cy*r.z)+iPos.xyz;objectNormal=normalize(vec3(cy*n.x+sy*n.z,n.y,-sy*n.x+cy*n.z));
  #ifndef DEPTH_ONLY
  vec3 sk=dcUnpack(iColA.x),k=mt==0||mt==18?sk:mt==1?dcUnpack(iColA.y):mt==2||mt==16?dcUnpack(iColA.z):mt==3?dcUnpack(iColA.w):mt==4?dcUnpack(iColB.x):mt==5?dcUnpack(iColB.y):mt==6?dcUnpack(iColB.z):mt==8?dcUnpack(iColB.w):mt==7?vec3(.016,.016,.018):mt==9?vec3(.72,.71,.68):mt==11?vec3(.55,.52,.46):mt==12?vec3(.10,.14,.20):mt==13?vec3(.52,.42,.27):mt==14?vec3(.75,.77,.78):mt==15?vec3(.52,.80,.04):mt==17?vec3(.055,.030,.018):mt==19?vec3(.70,.69,.67):mt==20?vec3(.018,.016,.016):vec3(.6);
  vC=k*(float((q.w>>8)&255u)/128.);vHc=dcUnpack(iColA.y);vAB=vec2(float(q.w&255u)/255.,float(q.w>>24)/255.);vI=vec4(float(mt),float(rg),float((q.w>>16)&15u),sd);vF=mt==18?vec3(float((fl>>3)&7),0.,float((fl>>8)&1)):vec3(float((fl>>9)&7),0.,float((fl>>12)&1));
  #endif
 }}`;
const FS = `{int m=int(vI.x+.5),rg=int(vI.y+.5),cl=int(vI.z+.5);float dist=distance(vWp,uCamPos),sd=vI.w,ao=vAB.x,nv=max(dot(N,V),0.),rim=pow(1.-nv,3.);vec3 al=vC,nn=N;float ro=.86;
 if(m==2||m==3||m==6||m==16||m==8&&rg!=3||m==15){ // cloth: folds, seams, weave
  float th=atan(vL.x,vL.z);
  if(cl<8&&cl!=3&&dist<36.){float k=smoothstep(36.,12.,dist)*smoothstep(.012,.034,length(vL.xz));int t=rg==2?1:rg==1?0:rg==6?5:cl==4?3:cl==5?4:cl==7?6:cl==6?5:cl==0?0:fract(sd*3.7)>.5?7:2;vec3 q=t==0?vec3(0.,1.02,.07):t==1?vec3(0.,.56,.05):t==4?vec3(.45,1.52,.16):t==5?vec3(.36,1.04,.17):vec3(.84,1.52,.15);
   float mir=rg==0&&fract(sd*5.3)>.5?-1.:1.,iv=1./max(dot(vL.xz,vL.xz),1e-5),s=1./(q.y-q.x);vec3 lx=dFdx(vL),ly=dFdy(vL);float tx=(vL.z*lx.x-vL.x*lx.z)*iv,ty=(vL.z*ly.x-vL.x*ly.z)*iv;vec2 uv=vec2(clamp(th*mir/6.28319+.5,.006,.994),clamp((vL.y-q.x)*s,.004,.996)),sz=vec2(.25,.5);
   vec3 f=textureGrad(uFold,(vec2(float(t&3),float(t>>2))+uv)*sz,vec2(tx*mir/6.28319,lx.y*s)*sz,vec2(ty*mir/6.28319,ly.y*s)*sz).rgb;float am=k*(t==4?.8:t==0?(cl==1?.8:1.):1.05);vec2 g=(f.rg-.5)*2.*am;g.x*=mir;float hx=g.x*tx*q.z+g.y*lx.y,hy=g.x*ty*q.z+g.y*ly.y;vec3 px=dFdx(vWp),py=dFdy(vWp),r1=cross(py,N),r2=cross(N,px);float dt=dot(px,r1);nn=normalize(max(abs(dt),1e-9)*N-sign(dt)*(hx*r1+hy*r2));
   ao*=mix(1.,.80+.34*f.b,k);al*=mix(1.,.90+.16*f.b,k);}
  if(rg==1&&m==3){bool dn=vF.z>.5;float r=.066,e=abs(abs(th)-1.62)*r,px=fwidth(vL.y)*1.2+.0006;al*=1.-.42*smoothstep(px+.0008,.0004,e)*smoothstep(14.,5.,dist);
   if(dn){al*=1.+.42*exp(-th*th*1.6)*exp(-pow((vL.y-.70)/.17,2.))+.28*exp(-pow((abs(th)-3.1)/.8,2.))*exp(-pow((vL.y-.80)/.12,2.))-.12;float wv=texture(uNoise,vec2(th*r*46.+vL.y*40.,vL.y*52.-th*r*30.)).a-.5;al*=1.+wv*.26*smoothstep(5.,1.5,dist);}}
  int pt=int(vF.x+.5);if(m==2&&pt>0&&rg!=6){float s=rg==2?th*.05:th*.155,v=vL.y;float w=max(fwidth(v),fwidth(vL.x)+fwidth(vL.z))*1.3;
   if(pt==1){float f=abs(fract(v/.036)-.5)*.036;al=mix(al,al*vec3(.14,.17,.26)+.004,smoothstep(.0055+w,.0055-w,f)*(1.-smoothstep(.012,.03,w)));}
   else if(pt==2){float f=.013,a=smoothstep(-w,w,abs(fract(s/f/2.)-.5)*f*2.-f*.5),b=smoothstep(-w,w,abs(fract(v/f/2.)-.5)*f*2.-f*.5);al=mix(al*mix(vec3(.30,.40,.62),vec3(1.),(a+b)*.5),al*vec3(.65,.70,.81),smoothstep(.006,.014,w));}
   else if(pt==3){float f=.0085,a=abs(fract(s/f)-.5)*f;al*=mix(mix(vec3(.45,.55,.75),vec3(1.),smoothstep(.0011-w*.5,.0011+w*.5,a)),vec3(.86,.89,.94),smoothstep(.002,.006,w));}
   else if(pt==4){vec2 c=vec2(vL.x,v-1.262);float r=length(c),a=smoothstep(w,-w,abs(r-.046)-.006),b=smoothstep(w,-w,max(abs(c.x)-.030,abs(abs(c.y)-.012)-.0045)),d=smoothstep(w,-w,max(abs(c.x)-.062,abs(c.y+.072)-.006));if(rg==0&&vL.z>0.)al=mix(al,vec3(.78,.77,.73),clamp(a+b+d,0.,1.)*.92);}}
  if(cl==7||cl==5){float wv=texture(uNoise,vec2(th*.15,vL.y)*(cl==7?34.:60.)).a-.5;al*=1.+wv*.16*smoothstep(4.,1.2,dist);}
  al*=1.+rim*(cl==5||cl==7?.35:.18);ro=cl==3?.55:.9;}
 else if(m==0||m==18){ // skin
  ro=.55;if(m==18&&vL.y>1.53&&vL.z>.012&&dist<45.){vec4 f=texture(uFace,vec2(abs(vL.x)/.08,(vL.y-1.53)/.24));bool fem=vF.z>.5;al*=mix(vec3(1.),vec3(1.07,.84,.80),f.a*.8);al*=mix(vec3(1.),fem?vec3(.90,.50,.50):vec3(.90,.66,.62),f.g*.9);ro=mix(ro,.38,f.g);al=mix(al,vHc*.9+al*.06,f.r*(fem?.68:.88));al*=1.-.86*f.b;}
  if(m==18&&vF.x>.5){float b=vAB.y*(vF.x>2.5?.94:vF.x>1.5?.62:.26),q=texture(uNoise,vec2(atan(vL.x,vL.z)*2.6,vL.y*3.)*4.).a;al=mix(al,vHc*(.7+.6*q)+al*.04,b*(.82+.18*q));ro=mix(ro,.75,b);}
  float nl=dot(N,uSunDir);al*=mix(vec3(1.),vec3(1.13,.95,.90),exp(-pow((nl-.10)/.20,2.))*.75);al*=1.+rim*vec3(.22,.12,.08);al*=mix(vec3(.90,.72,.66),vec3(1.),smoothstep(.15,.85,ao));if(m==18){ao=mix(ao,1.,.6);al*=.90;}}
 else if(m==1||m==8&&cl==9){ // hair: strands run down from the crown
  float a=atan(vL.x,vL.z+.02)/6.28319,b=vL.y+vL.z*.35;vec2 u=vec2(a*3.,b*.16);float s1=texture(uNoise,u).a,s2=texture(uNoise,u*vec2(2.,1.7)+.37).a,s=(s1*.6+s2*.4-.5)*smoothstep(14.,2.5,dist),w=texture(uNoise,vec2(a*2.,b*.5)).r-.5;vec3 T=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-4,0.,0.));nn=normalize(N+T*s*.85+T*w*.25);al*=1.+s*.95+w*.25;al+=vHc*rim*.5;ro=.46+.12*s1;}
 else if(m==10){vec2 e=vec2((abs(vL.x)-.0312)*1.,vL.y-1.6462);float gz=(fract(sd*17.)-.5)*.0022*sign(vL.x);e.x-=gz;float r=length(e),px=fwidth(vL.y)*.7+.0002;vec3 ir=mix(vec3(.055,.028,.014),fract(sd*9.1)>.8?vec3(.10,.17,.22):vec3(.12,.075,.03),step(.55,fract(sd*4.7)));ir=mix(ir,ir*2.,smoothstep(.0028,.005,r));al=mix(vec3(.43,.39,.36),ir,smoothstep(.0062+px,.0062-px,r));al*=mix(.35,1.,smoothstep(.0058,.0074,abs(r-.0062)+.0058));al=mix(al,vec3(.006),smoothstep(.0027+px,.0027-px,r));al*=.55+.45*smoothstep(.0055,.0005,e.y);ro=.12;s.emit+=vec3(.5)*(1.-uNight*.7)*smoothstep(.0012+px,.0012-px,length(e-vec2(.0016,.0024)*vec2(sign(vL.x),1.)))*smoothstep(9.,3.,dist)*max(uSunColor.g,.02)*.35;}
 else ro=m==4?.52:m==5?.68:m==7?.38:m==9?.6:m==11?.32:m==12?.12:m==17?.45:m==20?.08:m==13?.9:m==14?.3:.8;
 if(m==11)s.metal=.85;if(m==12)s.emit+=vec3(.22,.30,.42)*(.25+uNight*1.3);if(m==14)s.emit+=vec3(.25)*uNight;
 if(m==8&&rg==3&&cl!=9){ro=.88;if(cl==7){float r=sin(atan(vL.x,vL.z)*74.);al*=1.+.22*r*smoothstep(9.,2.5,dist);}}
 al*=mix(.70,1.,ao);s.sun*=smoothstep(.0,.24,dot(N,uSunDir));s.albedo=al;s.rough=ro;s.ao=ao;s.n=nn;}`;
const VSF = `float vF_beard(uint w,float f){int b=(int(f+.5)>>3)&7;return b>2?float(w>>24)/255.*.0085:b>1?float(w>>24)/255.*.0028:0.;}`;
/** one material per level (they differ only in uniforms) */
function personMaterial(tex, frames, l) { const u = { uBones: { value: tex }, uBonesL: { value: tex.lerp || tex }, uFrames: { value: frames }, uLod: { value: l }, uCut: { value: new THREE.Vector4() }, uLen: { value: new THREE.Vector4() }, uBase: { value: new THREE.Vector4() }, ...D.u }; whenReady(() => { const L = level(l); u.uCut.value.copy(L.cut); u.uLen.value.copy(L.len); u.uBase.value.copy(L.base); });
  const m = patch(new THREE.MeshStandardMaterial({ side: l < 1 ? THREE.DoubleSide : THREE.FrontSide }), { key: 'person2', vertexPars: VP + VSF, vertex: VS, fragmentPars: 'varying vec3 vL;varying vec2 vAB;flat varying vec4 vI;flat varying vec3 vC,vHc,vF;uniform sampler2D uFold,uFace;', surface: FS, uniforms: u });
  const d = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }); d.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#define DEPTH_ONLY\n' + VP + VSF).replace('#include <begin_vertex>', 'vec3 transformed=vec3(0.);vec3 objectNormal=vec3(0.,1.,0.);\n' + VS); }; d.customProgramCacheKey = () => 'person2-depth'; return { m, d, u }; }
const ATT = [['iPos', 4], ['iAnim', 4], ['iColA', 4], ['iColB', 4], ['iVar', 4], ['iBody', 4], ['iFit', 2]], NF = 26;
const pad = []; // the draw needs a position attribute only for its length
const idx = [], stripIndex = n => { const a = new Uint16Array((n - 2) * 3); for (let k = 0; k < n - 2; k++) { a[k * 3] = k + (k & 1); a[k * 3 + 1] = k + 1 - (k & 1); a[k * 3 + 2] = k + 2; } return new THREE.BufferAttribute(a, 1); }; // every part is a strip (pipeline/people/strip.mjs): the same index pattern serves all, and vertices are shared
function levelGeo(l, atts) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Uint8Array(12), 3)); for (const [k] of ATT) g.setAttribute(k, atts[k]); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new V3(), 1e9); whenReady(() => { const n = level(l).count; g.setAttribute('position', pad[l] ||= new THREE.BufferAttribute(new Uint8Array(n * 3), 3)); g.setIndex(idx[l] ||= stripIndex(n)); }); return g; }
const instAtts = n => Object.fromEntries(ATT.map(([k, z]) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * z), z); a.setUsage(THREE.DynamicDrawUsage); return [k, a]; }));

// ---------------------------------------------------------------- looks
const hex = c => typeof c === 'number' ? c : parseInt(c.slice(1), 16);
/** looks written for the first version named parts; dress them from today's wardrobe */
function modern(k) { if (k.body) return k; const p = k.parts || [], has = q => p.includes(q), f = (k.build ?? 0) > .4, short = k.sleeves === 'short'; const body = has('coat') ? (f ? 'f_puffer' : 'm_puffer') : has('suit') ? 'm_suit' : has('hood') ? (f ? 'f_cardigan' : 'm_hoodie') : has('jacket') ? (f ? 'f_blazer' : 'm_blazer') : has('skirt') ? 'f_tdress' : k.shorts ? (f ? 'f_tee_shorts' : 'm_tee_shorts') : has('collar') ? (f ? 'f_blouse_trouser' : short ? 'm_polo_chino' : 'm_shirt_chino') : f ? 'f_tee_jeans' : 'm_tee_jeans';
  const hs = has('beanie') ? (f ? 'beanie_long' : 'beanie_m') : has('cap') ? (f ? 'cap_pony' : 'cap_m') : has('sunhat') ? 'sunhat' : has('hLong') ? 'longwave' : has('hBob') ? 'bob' : has('hBun') ? 'bun' : has('hPony') ? 'pony' : has('hAfro') ? 'afro' : has('hShort') ? (f ? 'bob' : 'm_side') : 'm_crop';
  return { ...k, body, head: k.head || (f ? 'f1' : 'm2'), hairStyle: k.hairStyle || hs, gear: has('backpack') ? 'daypack' : has('crossbody') ? 'crossbody' : has('brief') ? 'brief' : has('camera') ? 'camera' : 'none', glasses: has('glasses'), beard: has('beard') ? 2 : 0, scarf: has('scarf'), accent: k.accent ?? (has('beanie') || has('scarf') ? 0x8a3f33 : k.inner ?? 0x8a3f33), denim: k.denim ?? (!k.shorts && !has('suit')), seed: k.seed ?? .37 }; }
const HAIRV = (id, n) => id[n] ?? id[n + '@m1'] ?? id[n + '@f1'];
/** look: { body, head, hairStyle, gear (names in people.bin), skin, hair, top, bottom, shoes, bag, inner, accent (hex), scale, heft -1..1.5, glasses, shades, scarf, beard 0..3, pattern 0..4, denim, seed } or the older { parts: [...] } */
export function packLook(k0) { const k = modern(k0), M = D.meta, id = M?.id, b = id?.body[k.body] ?? 0, g = M ? M.gf[M.sets.body[b]] : [0, 0], fem = (k.head || '')[0] === 'f', face = k.beard || 0;
  const fl = (k.glasses || k.shades ? 1 : 0) + (k.shades ? 2 : 0) + (k.scarf ? 4 : 0) + (face & 7) * 8 + (fem ? 256 : 0) + (k.pattern || 0) * 512 + (k.denim ? 4096 : 0) + (/crop|bald|none|cap_m|ranger|helmet|m_short/.test(k.hairStyle || 'm_short') ? 0 : 8192);
  return [hex(k.skin ?? 0xc68a62), hex(k.hair ?? 0x2b1d14), hex(k.top ?? 0x34435c), hex(k.bottom ?? 0x3b3f46), hex(k.shoes ?? 0x2a2724), hex(k.bag ?? 0x6a4a30), hex(k.inner ?? 0xe9e6df), hex(k.accent ?? 0x7a2f3a), b, id?.head[k.head] ?? 0, id ? HAIRV(id.hair, (k.head || 'm')[0] === 'm' && k.hairStyle === 'afro' ? 'afro@m1' : k.hairStyle || 'm_short') ?? 0 : 0, id?.gear[k.gear || 'none'] ?? 0, k.scale ?? 1, k.heft ?? 0, fl, k.seed ?? .5, g?.[0] ?? 0, g?.[1] ?? 0]; }
export { randomLook } from './wardrobe.js';

// ---------------------------------------------------------------- crowd
const FR = new THREE.Frustum(), FM = new THREE.Matrix4(), FP = new V3(), SP = new THREE.Sphere(FP, 1.15);
/** Instanced people. See docs/PLAYER.md. Up to three draw calls (one per level of detail) plus their shadows. near and far are kept from the first version: near scales the closest level, far caps the furthest. */
export function makeCrowd(app, maxN = 400, { near = 20, far = 260, shadow = true } = {}) {
  const bt = baked(), S = new Float32Array(maxN * NF), mats = [0, 1, 2].map(l => personMaterial(bt, FRAMES, l)), at = [0, 1, 2].map(() => instAtts(maxN)), gs = at.map((a, l) => levelGeo(l, a)), sg = at.map((a, l) => levelGeo(min(2, l + 1), a)), looks = new Array(maxN); const ms = gs.map((g, i) => { const o = new THREE.Mesh(g, mats[i].m); o.frustumCulled = false; o.name = 'crowd' + i; o.matrixAutoUpdate = false; o.visible = false; app.scene.add(o); if (shadow) app.shadow.add(o, { material: mats[min(2, i + 1)].d, max: 1, dynamic: true, geometry: sg[i] }); return o; });
  const lists = [new Int32Array(maxN), new Int32Array(maxN), new Int32Array(maxN)], C = { meshes: ms, material: mats[0].m, count: 0, max: maxN, near, far, visible: true, drawn: [0, 0, 0],
    look(i, k) { looks[i] = k; const v = packLook(k), o = i * NF; for (let q = 0; q < 18; q++) S[o + 8 + q] = v[q]; return C; },
    scale: i => S[i * NF + 20],
    set(i, x, y, z, yaw, clip = 0, phase = 0, clip2 = 0, blend = 0) { const o = i * NF; S[o] = x; S[o + 1] = y; S[o + 2] = z; S[o + 3] = yaw; S[o + 4] = clip; S[o + 5] = phase - Math.floor(phase); S[o + 6] = clip2; S[o + 7] = blend; },
    hide(i) { S[i * NF + 1] = -1e5; },
    commit(cam0) { const cam = cam0 || app.camera, p = cam.position, n = C.drawn, vw = app.quality.view || 1, N0 = (C.near * .34) ** 2 * vw, N1 = (C.near * 1.45) ** 2 * vw, F2 = min(C.far, 150) ** 2 * vw, sh2 = 60 * 60; n[0] = n[1] = n[2] = 0; let ns = 0; if (!D.meta) return; FR.setFromProjectionMatrix(FM.multiplyMatrices(cam.projectionMatrix, FM.copy(cam.matrixWorld).invert()));
      const far2 = [], L2 = lists[2]; for (let i = 0; i < C.count; i++) { const o = i * NF; if (S[o + 1] < -9e4) continue; const dx = S[o] - p.x, dy = S[o + 1] + 1 - p.y, dz = S[o + 2] - p.z, q = dx * dx + dy * dy + dz * dz; if (q > F2) continue; FP.set(S[o], S[o + 1] + .9, S[o + 2]); const vis = q < 9 || FR.intersectsSphere(SP); if (!vis && q > 900) continue; const g = !vis ? 2 : q < N0 ? 0 : q < N1 ? 1 : 2; if (g === 2 && q > sh2) far2.push(i); else lists[g][n[g]++] = i; }
      ns = n[2]; for (const i of far2) L2[n[2]++] = i; // shadow casters come first
      for (let g = 0; g < 3; g++) { const A = at[g], c = n[g], L = lists[g]; let z0 = 0; for (const [a, z] of ATT) { const t = A[a].array; for (let k = 0; k < c; k++) { const o = L[k] * NF + z0, q = k * z; for (let j = 0; j < z; j++) t[q + j] = S[o + j]; } z0 += z; if (c) { A[a].clearUpdateRanges(); A[a].addUpdateRange(0, c * z); A[a].needsUpdate = true; } } gs[g].instanceCount = c; sg[g].instanceCount = g === 2 ? ns : c; ms[g].visible = C.visible && c > 0; } },
    dispose() { ms.forEach(o => { app.shadow.remove(o); app.scene.remove(o); }); [...gs, ...sg].forEach(g => g.dispose()); mats.forEach(m => { m.m.dispose(); m.d.dispose(); }); } };
  whenReady(() => looks.forEach((k, i) => k && C.look(i, k))); return C;
}

// ---------------------------------------------------------------- single live-posed person
/** makePerson(look, { app, detail = 2 }) -> { root, mesh, setLook, pose(name, t, w, a, b), update(dt, state) }. state: { speed, grounded, mode, phase?, turn, footY?(x,z)->dy } */
export function makePerson(look = {}, { app, detail = 2 } = {}) {
  const tex = boneTex(1), lv = detail > 1 ? 0 : 1, at = instAtts(1), { m } = personMaterial(tex, 1, lv), sh = personMaterial(tex, 1, 1), g = levelGeo(lv, at), sg = levelGeo(1, at), d = sh.d; g.instanceCount = sg.instanceCount = 1; at.iPos.array.set([0, 0, 0, PI]); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.name = 'person'; const root = new THREE.Group(); root.add(mesh); if (app) app.shadow.add(mesh, { material: d, max: 1, dynamic: true, geometry: sg });
  const rig = new Rig(), cur = new Float32Array(NC), tgt = new Float32Array(NC), from = new Float32Array(NC); clear(cur); const clip = n => { const c = CLIPS[n] ?? 0; if (at.iAnim.array[0] !== c) { at.iAnim.array[0] = c; at.iAnim.needsUpdate = true; } }; let mode = 'idle', fade = 1, phase = 0, t = 0, lastFoot = 0, run = 0, amt = 0, fy = [0, 0], drop = 0, lean = 0, tilt = 0, blink = 0;
  const me = { root, mesh, rig, look, phase: 0, stepped: 0,
    setLook(k) { me.look = look = k; const v = packLook(k); at.iColA.array.set(v.slice(0, 4)); at.iColB.array.set(v.slice(4, 8)); at.iVar.array.set(v.slice(8, 12)); at.iBody.array.set(v.slice(12, 16)); at.iFit.array.set(v.slice(16, 18)); for (const a in at) at[a].needsUpdate = true; },
    /** sample a named clip directly (studio, photo mode) */
    pose(name, u, a, b) { P[name](cur, u, a, b); clip(name); me.write(); },
    show(name) { clip(name); },
    write() { rig.solve(cur).write(tex.image.data, 0); tex.needsUpdate = true; },
    update(dt, s) {
      t += dt; const md = s.mode || 'walk', sp = abs(s.speed || 0), k = look.scale ?? 1; me.stepped = 0; let name = md;
      if (md === 'walk') { name = s.grounded === false && s.air > .12 ? 'jump' : 'loco'; }
      if (name !== mode) { clip(name === 'loco' ? 'walk' : name); from.set(cur); mode = name; fade = 0; } fade = min(1, fade + dt / (name === 'jump' ? .14 : .24));
      if (name === 'loco') {
        run += (clamp((sp - 2.6) / 2.2) - run) * (1 - Math.exp(-dt * 9)); amt += (clamp(sp / 1.15) - amt) * (1 - Math.exp(-dt * (sp > .1 ? 12 : 8))); const gg = mixG(WALK, RUN, ss(0, 1, run)); gg.stride = lerp(clamp(.95 + sp * .27, 1.0, 1.55), clamp(1.5 + sp * .26, 2.0, 3.3), run) * 1; const amp = lerp(.0, 1, amt); gg.front *= lerp(1, clamp(gg.stride / WALK.stride, .8, 1.12), 1 - run); phase = fr(phase + dt * sp / (gg.stride * k));
        gait(tgt, phase, gg); if (amp < .995) { P.idle(T.idle ||= new Float32Array(NC), fr(t / 8)); for (let i = 0; i < NC; i++) tgt[i] = lerp(T.idle[i], tgt[i], amp); }
        lean += (clamp((s.accel || 0) * .018, -.16, .2) - lean) * (1 - Math.exp(-dt * 7)); tilt += (clamp((s.turn || 0) * sp * .016, -.2, .2) - tilt) * (1 - Math.exp(-dt * 7)); tgt[3] += lean; tgt[5] -= tilt; tgt[16] += clamp((s.turn || 0) * .12, -.4, .4) * -1;
        const f = phase < .5 ? 0 : 1; if (f !== lastFoot && sp > .5) { lastFoot = f; me.stepped = f + 1; }
        if (s.footY) { let lo = 0; for (const [i, l] of [[0, CH.lL], [1, CH.lR]]) { const h = clamp(s.footY(tgt[l] * k, tgt[l + 2] * k) / k, -.42, .42), w = 1; fy[i] += (h - fy[i]) * (1 - Math.exp(-dt * 20)); lo = min(lo, fy[i]); } drop += (lo * .9 - drop) * (1 - Math.exp(-dt * 14)); tgt[CH.lL + 1] += fy[0]; tgt[CH.lR + 1] += fy[1]; tgt[1] += drop; }
      } else if (name === 'cycle') P.cycle(tgt, s.crank || 0, s.steer || 0); else if (name === 'drive') P.drive(tgt, 0, s.steer || 0); else if (name === 'stand') P.idle(tgt, fr(t / 8)); else P[name]?.(tgt, fr(t / PERIOD[CLIPS[name]]));
      if (s.lookYaw !== undefined && name === 'loco') { tgt[13] += s.lookYaw * .35; tgt[16] += s.lookYaw * .45; tgt[15] -= (s.lookPitch || 0) * .5; }
      if (fade < 1) { const e = ss(0, 1, fade); for (let i = 0; i < NC; i++) cur[i] = lerp(from[i], tgt[i], e); } else cur.set(tgt); me.phase = phase; me.write();
    },
    dispose() { app?.shadow.remove(mesh); root.parent?.remove(root); g.dispose(); m.dispose(); d.dispose(); tex.dispose(); } };
  me.setLook(look); whenReady(() => me.setLook(me.look)); me.write(); return me;
}

// ---------------------------------------------------------------- Capital Bikeshare bike
const RED = 0xc8202c, BLK = 0x17181b, STEEL = 0xb9bcc0, RUB = 0x141416;
const wheelB = (mb, seg) => { const r = BIKE.r; mb.col(RUB, .9).wheel([[-.019, r - .035], [-.022, r - .018], [-.012, r - .002], [0, r], [.012, r - .002], [.022, r - .018], [.019, r - .035]], seg); mb.col(0x9a9da1, .35, .8).wheel([[-.014, r - .05], [-.017, r - .034], [.017, r - .034], [.014, r - .05], [-.014, r - .05]], seg); mb.col(0x2a2b2e, .5, .5).wheel([[-.045, .001], [-.045, .03], [.045, .03], [.045, .001]], 10); if (seg > 10) { mb.col(0xa9acb0, .4, .8); for (let i = 0; i < 18; i++) { const a = i / 18 * PI2, b = a + (i % 2 ? .22 : -.22), s = i % 4 < 2 ? 1 : -1; mb.tube([[s * .03, cos(a) * .028, sin(a) * .028], [0, cos(b) * (r - .045), sin(b) * (r - .045)]], .0016, 3, false); } } };
const fender = (mb, z, a0, a1, w, seg) => mb.grid(2, seg, (u, v) => { const a = lerp(a0, a1, v), r = BIKE.r + .022 - abs(u - .5) * .016; return [(u - .5) * w, BIKE.r + sin(a) * r, z + cos(a) * r]; }, { flip: true });
function bikeFrame(mb, d) { const s = d ? 10 : 5, H = [0, .88, .385]; mb.col(RED, .32).tube([[0, .80, .415], [0, .66, .40], [0, .5, .31], [0, .38, .16], [0, .315, .0], [0, .3, -.08]], .038, s); mb.tube([[0, .30, -.08], [0, .5, -.165], [0, .72, -.235]], .027, s); mb.tube([[0, .93, .372], [0, .72, .445]], .03, s); for (const x of [1, -1]) { mb.tube([[x * .03, .3, -.1], [x * .062, .315, -.3], [x * .066, BIKE.r, BIKE.rear]], .013, 6); mb.tube([[x * .026, .6, -.2], [x * .062, .52, -.33], [x * .066, BIKE.r, BIKE.rear]], .011, 6); }
  mb.col(BLK, .5).grid(1, 6, (u, v) => { const a = lerp(.75, 2.45, v), r = BIKE.r + .03; return [(u - .5) * .1, BIKE.r + sin(a) * r, BIKE.rear + cos(a) * r]; }, { flip: true }); mb.grid(1, 6, (u, v) => { const a = lerp(.75, 2.45, v), r = BIKE.r + .02; return [(u - .5) * .1, BIKE.r + sin(a) * r, BIKE.rear + cos(a) * r]; }); mb.col(RED, .35); for (const x of [1, -1]) mb.grid(8, 1, (u, v) => { const a = lerp(.35, 2.75, u), r = lerp(.21, BIKE.r + .03, v); return [x * .05, BIKE.r + sin(a) * r, BIKE.rear + cos(a) * r]; }, { flip: x < 0 }); for (const x of [1, -1]) mb.grid(8, 1, (u, v) => { const a = lerp(.35, 2.75, u), r = lerp(.21, BIKE.r + .03, v); return [x * .048, BIKE.r + sin(a) * r, BIKE.rear + cos(a) * r]; }, { flip: x > 0 });
  mb.col(STEEL, .3, .9).tube([[0, .7, -.23], [0, .9, -.285]], .014, 8); mb.col(BLK, .6).grid(d ? 12 : 8, 6, (u, v) => { const a = u * PI2, z = cos(a), w = lerp(.105, .032, ss(-.6, .5, z)), t = (v - .5) * PI, q = pw(cos(t), .5); return [sin(a) * w * q, BIKE.saddle[1] - .035 + sin(t) * .032 + (z < -.4 ? .01 : 0), BIKE.saddle[2] + .01 + z * .135 * q]; }, { closeU: true }); mb.col(BLK, .5).grid(10, 1, (u, v) => { const z = lerp(-.12, -.47, u), y = .31 + .005 * sin(u * PI); return [-.075, y + (v - .5) * .11 * (1 - .3 * u), z]; }, { flip: true }); mb.col(0xd8202c, .4, 0, 2).box([0, .60, BIKE.rear - BIKE.r * .72 - .03], [.03, .018, .012]); mb.col(0xf2c21a, .5).box([0, .47, .287], [.0385, .05, .012]); }
function bikeFront(mb, d) { const z0 = 0, F = BIKE.front, ax = [0, BIKE.r, F]; mb.col(RED, .32); for (const x of [1, -1]) mb.tube([[x * .055, .70, .452], [x * .06, .52, .5], [x * .062, BIKE.r, F]], .014, 6); mb.box([0, .705, .45], [.072, .018, .022]); fender(mb, F, .55, 2.75, .075, 8); mb.col(BLK, .5); mb.grid(2, 8, (u, v) => { const a = lerp(.55, 2.75, v), r = BIKE.r + .012; return [(u - .5) * .075, BIKE.r + sin(a) * r, F + cos(a) * r]; });
  const G1 = BIKE.grip; mb.col(BLK, .45).tube([[0, .9, .38], [0, 1.02, .345]], .017, 8); mb.tube([[-G1[0], G1[1], G1[2]], [-.17, 1.075, .27], [-.05, 1.03, .34], [.05, 1.03, .34], [.17, 1.075, .27], [G1[0], G1[1], G1[2]]], .0125, 8); mb.col(0x2a2b2e, .85); for (const s of [1, -1]) mb.tube([[s * .19, 1.077, .262], [s * (G1[0] + .015), G1[1], G1[2] - .004]], .017, 8); mb.col(RED, .35).blob([0, 1.04, .355], [.075, .032, .05], 3, 10, 6);
  // front rack with raised sides and bungee
  mb.col(BLK, .5); mb.box([0, .755, .565], [.145, .012, .12]); mb.grid(1, 6, (u, v) => { const a = lerp(-1.35, 1.35, v); return [sin(a) * .165, lerp(.75, .95 - .05 * cos(a), u), .52 + cos(a) * .185]; }); mb.grid(1, 6, (u, v) => { const a = lerp(-1.35, 1.35, v); return [sin(a) * .16, lerp(.75, .95 - .05 * cos(a), u), .52 + cos(a) * .18]; }, { flip: true }); mb.col(0xf4f1e6, .2, 0, 1).blob([0, .80, .715], [.028, .022, .014], 2, 8, 4); mb.col(0xf2c21a, .5).box([0, .85, .7085], [.055, .022, .003]); }
function crankB(mb) { const [, y, z] = BIKE.bb, c = BIKE.crank; mb.col(0x2a2b2e, .4, .6).at(new THREE.Matrix4().makeTranslation(-.06, 0, 0), () => mb.wheel([[-.006, .001], [-.006, .085], [.006, .085], [.006, .001]], 16)); for (const s of [1, -1]) { mb.col(0x3a3b3f, .4, .6).tube([[s * .075, 0, 0], [s * .085, s * c, 0]], .012, 6); mb.col(0x1c1d20, .8).box([s * .125, s * c, 0], [.042, .010, .036]); } }
let bikeM; const bikeMat = () => bikeM ||= gearMaterial({ uLit: { value: new Float32Array([0, 2.5, 1.6, 0, 0, 0, 0, 0]) } }, { side: THREE.DoubleSide });
/** one merged static mesh for docks and traffic (origin on the ground midway, front +z). detail 0 or 1 */
export function makeBikeGeometry(detail = 1) { const mb = new MB(), t = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z); bikeFrame(mb, detail); bikeFront(mb, detail); for (const z of [BIKE.rear, BIKE.front]) mb.at(t(0, BIKE.r, z), () => wheelB(mb, detail ? 22 : 10)); mb.at(t(...BIKE.bb), () => crankB(mb)); return mb.geo(); }
export const bodyTriangles = () => D.meta ? [0, 1, 2].map(l => SLOTS.reduce((s, k) => s + D.meta.target[k][l], 0)) : [0, 0, 0];
export const bikeMaterial = bikeMat;
/** live bike: { root, update({ wheel, steer, crank, lean }) }, angles in radians, crank in turns (matches the cycle pose) */
export function makeBike(app) { const root = new THREE.Group(), tilt = new THREE.Group(), front = new THREE.Group(), mk = fn => { const mb = new MB(); fn(mb); const m = new THREE.Mesh(mb.geo(), bikeMat()); app?.shadow.add(m, { max: 1, dynamic: true }); return m; }; const fr1 = mk(b => bikeFrame(b, 1)), fo = mk(b => bikeFront(b, 1)), w0 = mk(b => wheelB(b, 26)), w1 = mk(b => wheelB(b, 26)), cr = mk(crankB); root.add(tilt); front.position.set(...BIKE.steer); fo.position.set(-BIKE.steer[0], -BIKE.steer[1], -BIKE.steer[2]); w1.position.set(0, BIKE.r - BIKE.steer[1], BIKE.front - BIKE.steer[2]); front.add(fo, w1); w0.position.set(0, BIKE.r, BIKE.rear); cr.position.set(...BIKE.bb); tilt.add(fr1, front, w0, cr); front.rotation.order = 'YXZ';
  return { root, tilt, update({ wheel = 0, steer = 0, crank = 0, lean = 0 }) { w0.rotation.x = w1.rotation.x = wheel; front.rotation.y = steer; cr.rotation.x = crank * PI2; tilt.rotation.z = lean; }, dispose() { root.traverse(o => { if (o.isMesh) { app?.shadow.remove(o); o.geometry.dispose(); } }); root.parent?.remove(root); } }; }
