// Cars as boxes on a flat street: contact, momentum, sliding tyres. No three.js and no game state, so it also runs in node (test/crash.test.mjs).
// Taking the car's momentum seriously, and letting both cars turn about the point of contact, is an idea from Open Cambridge (viewer/car-contact.mjs, MIT); this is our own version, without body damage.
// A body: { x, z, yaw, hx, hz, m, vx, vz, w, fixed? } in metres, kilograms, seconds. yaw is a bearing (0 north, clockwise) of the front, w its rate, hx half the width, hz half the length.
const { abs, min, max, hypot, sin, cos, sign, sqrt } = Math;
/** one physics step, s. 15, 20, 30, 60 and 120 pictures a second are whole numbers of these, so all of them drive the same way */
export const TICK = 1 / 120;
export const ticks = dt => max(1, Math.ceil(dt / TICK - 1e-6));
export const MASS = { hatch: 1300, sedan: 1550, ev: 1850, suv: 1750, cuv: 1650, taxi: 1750, police: 2000, bigsuv: 2550, pickup: 2400, van: 2400, truck: 6500, tour: 11000, city14: 950, sedan98: 1400, wagon15: 1650, coupe19: 1650, roadster95: 1000, minivan22: 2050, pickup94: 1700, bus: 13000, mine: 1550 };
const GRIP = 7.2; // m/s2, a car sliding with its wheels locked on dry asphalt
export const inertia = b => b.m * (b.hx * b.hx + b.hz * b.hz) / 3;
export const speed = b => hypot(b.vx, b.vz);

/** where two boxes overlap: { nx, nz (from a towards b), depth, x, z (middle of the shared area) } or null */
export function touch(a, b, o = {}) {
  const dx = b.x - a.x, dz = b.z - a.z, r = hypot(a.hx, a.hz) + hypot(b.hx, b.hz); if (dx * dx + dz * dz > r * r) return null;
  const as = sin(a.yaw), ac = cos(a.yaw), bs = sin(b.yaw), bc = cos(b.yaw), c = abs(as * bs + ac * bc), s = abs(as * bc - ac * bs); let D = 1e9;
  const axis = (x, z, ra, rb) => { const d = dx * x + dz * z, g = ra + rb - abs(d); if (g <= 0) return false; if (g < D - 1e-6) { D = g; const k = d < 0 ? -1 : 1; o.nx = x * k; o.nz = z * k; } return true; };
  if (!axis(as, -ac, a.hz, b.hz * c + b.hx * s) || !axis(ac, as, a.hx, b.hz * s + b.hx * c) || !axis(bs, -bc, a.hz * c + a.hx * s, b.hz) || !axis(bc, bs, a.hz * s + a.hx * c, b.hx)) return null;
  o.depth = D; middle(a, b, as, ac, bs, bc, o); return o;
}
/** centre of the area two overlapping boxes share: b's corners clipped by a's four sides */
function middle(a, b, as, ac, bs, bc, o) {
  let P = []; for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const x = b.x + bc * b.hx * u + bs * b.hz * v - a.x, z = b.z + bs * b.hx * u - bc * b.hz * v - a.z; P.push([x * ac + z * as, x * as - z * ac]); } // in a's frame: right, forward
  for (const [i, k, h] of [[0, 1, a.hx], [0, -1, a.hx], [1, 1, a.hz], [1, -1, a.hz]]) { const Q = []; for (let j = 0; j < P.length; j++) { const p = P[j], q = P[(j + 1) % P.length], d = h - p[i] * k, e = h - q[i] * k; if (d >= 0) Q.push(p); if (d >= 0 !== e >= 0) { const t = d / (d - e); Q.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } P = Q; }
  let A = 0, u = 0, v = 0; for (let j = 0; j < P.length; j++) { const p = P[j], q = P[(j + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; A += c; u += (p[0] + q[0]) * c; v += (p[1] + q[1]) * c; }
  if (abs(A) > 1e-7) { u /= 3 * A; v /= 3 * A; } else { u = v = 0; for (const p of P) { u += p[0] / P.length; v += p[1] / P.length; } }
  o.x = a.x + u * ac + v * as; o.z = a.z + u * as - v * ac;
}
const T = {};
/** Part two overlapping bodies and share out their momentum. Returns the closing speed in m/s, 0 if they were only leaning on each other, -1 without contact.
 *  bounce: how much of the closing speed comes back. Real cars crumple and hardly bounce; a little is left in because these do not crumple. */
export function collide(a, b, bounce = .16, mu = .45) {
  const t = touch(a, b, T); if (!t) return -1; const { nx, nz, x, z, depth } = t, ia = a.fixed ? 0 : 1 / a.m, ib = b.fixed ? 0 : 1 / b.m, im = ia + ib; if (!im) return -1;
  const s = (depth + 1e-4) / im; a.x -= nx * s * ia; a.z -= nz * s * ia; b.x += nx * s * ib; b.z += nz * s * ib;
  const ax = x - a.x, az = z - a.z, bx = x - b.x, bz = z - b.z, ja = a.fixed ? 0 : 1 / inertia(a), jb = b.fixed ? 0 : 1 / inertia(b);
  const vx = () => a.vx - a.w * az - b.vx + b.w * bz, vz = () => a.vz + a.w * ax - b.vz - b.w * bx; const vn = vx() * nx + vz() * nz; if (vn <= 0) return 0;
  const hit = (X, Z, j) => { a.vx -= X * j * ia; a.vz -= Z * j * ia; a.w -= (ax * Z - az * X) * j * ja; b.vx += X * j * ib; b.vz += Z * j * ib; b.w += (bx * Z - bz * X) * j * jb; };
  const soft = (X, Z) => { const p = ax * Z - az * X, q = bx * Z - bz * X; return im + p * p * ja + q * q * jb; };
  const J = (1 + (vn > 1 ? bounce : 0)) * vn / soft(nx, nz); hit(nx, nz, J);
  const u = vx() * -nz + vz() * nx, F = max(-mu * J, min(mu * J, u / soft(-nz, nx))); hit(-nz, nx, F); // the two sheets of metal rub
  a.w = max(-4, min(4, a.w)); b.w = max(-4, min(4, b.w)); return vn;
}
/** Slide on the tyres for h seconds. roll: share of the grip that works along the wheels (1 brakes on, .06 rolling free). Each axle rubs against its own movement, so a spinning car stops turning too. False once it stands still. */
export function slide(b, h, roll = 1, grip = GRIP) {
  const s = sin(b.yaw), c = cos(b.yaw), arm = b.hz * .6, I = inertia(b) / b.m; let X = 0, Z = 0, W = 0;
  for (const e of [arm, -arm]) { const px = s * e, pz = -c * e, vx = b.vx - b.w * pz, vz = b.vz + b.w * px, f = vx * s - vz * c, l = vx * c + vz * s, v = hypot(f, l); if (v < 1e-6) continue; const k = min(grip * .5, v / h * .45) / v, F = -f * k * roll, L = -l * k, ax = F * s + L * c, az = -F * c + L * s; X += ax; Z += az; W += (px * az - pz * ax) / I; }
  b.vx += X * h; b.vz += Z * h; b.w += W * h; b.x += b.vx * h; b.z += b.vz * h; b.yaw += b.w * h;
  if (speed(b) < .06 && abs(b.w) < .06) { b.vx = b.vz = b.w = 0; return false; } return true;
}
/** run into something that does not move at the point (px, pz) from the middle of the body; (nx, nz) points away from it */
export function wall(b, px, pz, nx, nz, bounce = .15, mu = .3) {
  const vx = b.vx - b.w * pz, vz = b.vz + b.w * px, vn = vx * nx + vz * nz; if (vn >= 0) return 0; const I = inertia(b), r = px * nz - pz * nx, J = -(1 + bounce) * vn / (1 / b.m + r * r / I), tx = -nz, tz = nx, q = px * tz - pz * tx, F = max(-mu * J, min(mu * J, -(vx * tx + vz * tz) / (1 / b.m + q * q / I)));
  b.vx += (nx * J + tx * F) / b.m; b.vz += (nz * J + tz * F) / b.m; b.w += (r * J + q * F) / I; return -vn;
}
const NUDGE = .25; // m/s: slower than this a standing car holds its place, so parking bumper to bumper moves nobody
/** One tick of a street. bodies: everything near. Loose ones slide and set loose what they touch; the others keep going at (vx, vz). me: the player's car, already moved this tick.
 *  solid(b) pushes b out of walls, wake(b, v) is told about a body that was knocked loose. Returns how hard the player was hit, m/s. */
export function street(bodies, h, { me = null, solid = null, wake = null } = {}) {
  let hardest = 0; for (const b of bodies) if (!b.loose) { b.x += b.vx * h; b.z += b.vz * h; } else if (!b.rest) { b.rest = !slide(b, h, b.roll); solid?.(b); }
  const pair = (a, b) => {
    if (b.y !== undefined && a.y !== undefined && abs(a.y - b.y) > 2.2) return; const t = touch(a, b, T); if (!t) return; let v;
    if (!b.fixed && (!b.loose || b.rest)) { const c = (a.vx - a.w * (t.z - a.z) - b.vx + b.w * (t.z - b.z)) * t.nx + (a.vz + a.w * (t.x - a.x) - b.vz - b.w * (t.x - b.x)) * t.nz; if (c < NUDGE) { b.fixed = true; v = collide(a, b); b.fixed = false; } else { v = collide(a, b); b.rest = false; if (!b.loose) { b.loose = true; b.roll ??= 1; wake?.(b, v); } } } else v = collide(a, b);
    if (a === me && v > hardest) hardest = v; };
  if (me) for (const b of bodies) pair(me, b);
  for (let i = 0; i < bodies.length; i++) { const a = bodies[i]; if (a.loose && !a.rest) for (let j = 0; j < bodies.length; j++) { const b = bodies[j]; if (j !== i && !(j < i && b.loose && !b.rest)) pair(a, b); } }
  return hardest;
}
/** Somebody at (x, z), r wide, and a body on the move: how far aside must they step to let it pass, and how soon? { x, z (unit vector aside), need (m), t (s), k (1 right, -1 left of the body's path) } or null while it is no danger.
 *  side: which way somebody straight ahead goes. keep: the side already chosen, kept unless it would mean crossing in front at the last moment.
 *  Nobody in the city is ever hit: people and riders step or jump clear, see People.clear() and Traffic.aside(). */
export function evade(x, z, r, b, look = 1.4, side = 1, keep = 0) {
  const v = speed(b); if (v < .7) return null; const ux = b.vx / v, uz = b.vz / v, dx = x - b.x, dz = z - b.z, u = dx * ux + dz * uz, l = dx * -uz + dz * ux, f = abs(sin(b.yaw) * ux - cos(b.yaw) * uz), s = sqrt(max(0, 1 - f * f)), A = b.hz * f + b.hx * s + r, B = b.hz * s + b.hx * f + r;
  if (u < -A || abs(l) >= B) return null; const t = max(0, (u - A) / v); if (t > look) return null; const k = keep && (t > .5 || keep * l > -.4) ? keep : abs(l) < .05 ? side : sign(l); return { x: -uz * k, z: ux * k, need: B - k * l, t, k };
}
/** the shortest way out of a body for somebody r wide who stands inside it: [dx, dz] or null */
export function out(x, z, r, b) { const s = sin(b.yaw), c = cos(b.yaw), dx = x - b.x, dz = z - b.z, u = dx * c + dz * s, v = dx * s - dz * c, a = b.hx + r - abs(u), e = b.hz + r - abs(v); if (a <= 0 || e <= 0) return null; if (a < e) { const k = u < 0 ? -a : a; return [c * k, s * k]; } const k = v < 0 ? -e : e; return [s * k, -c * k]; }
