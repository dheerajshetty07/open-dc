// Small pure pieces of how moving feels: hands on the wheel, tyres, soft knees, and the way back out of the water. Tested in test/feel.test.mjs.
const { abs, min, max, hypot, sin, cos, tan, atan, atan2, exp, sign, sqrt, PI } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));

/** Stick or keys to wheel and pedals. A thumb pushing diagonally on a phone, or W and D together, means full gas AND full lock, so the round stick is stretched to a square.
 *  A thumb that slips a little below the middle while steering is not the brake. Half a push turns the wheel by a third, for a steady hand. */
export function pedals(x, y) {
  const m = min(1, hypot(x, y)), b = max(abs(x), abs(y)); if (!b) return { x: 0, y: 0 }; const X = x * m / b, Y = y * m / b, dead = .1 + .25 * abs(X);
  return { x: sign(X) * abs(X) ** 1.5, y: sign(Y) * clamp((abs(Y) - dead) / (1 - dead)) };
}
export const TYRES = { turn: 8.6, brake: 9.4, lock: .60 }; // m/s2 a car can turn and brake with on dry asphalt; the wheels turn .6 rad at most
/** full lock at speed v: no further than the tyres can follow (L wheelbase, m; grip 1 dry, .7 wet) */
export const lock = (v, L, grip = 1) => min(TYRES.lock, atan(L * TYRES.turn * grip / max(1, v * v)));
/** Turn the wheel towards what the hand asks for (-1..1). In fast forward the city runs faster but hands do not, so h is divided by the speed setting. */
export function wheel(steer, x, full, h, boost = 1) { const go = full * x, r = h / boost * max(full, .03) / (abs(x) > .05 && steer * x >= 0 ? .30 : .16); return steer + clamp(go - steer, -r, r); }

/** Soft knees (or a bicycle frame): the feet are at the true height, the body follows without a jolt. o = { x: body above the feet, v, a, b }.
 *  Call lift() when the feet step up or down by d, then knees() every tick; exact for any dt, w: how quick, 1/s. On a stair it learns the climb (a, then b), so the body keeps up better instead of sinking in. */
export const freshKnees = () => ({ x: 0, v: 0, a: 0, b: 0 });
export function lift(o, d) { o.x = clamp(o.x - d, -.6, .6); o.a += d * 4; }
export function knees(o, dt, w) { const q = exp(-4 * dt), e = exp(-w * dt); o.a *= q; o.b += (o.a - o.b) * (1 - q); const c = clamp(2 * o.b / w, -.1, .1), y = o.x - c, a = o.v + w * y; o.x = (y + a * dt) * e + c; o.v = (o.v - w * a * dt) * e; if (abs(o.x) < 1e-4 && abs(o.v) < 1e-3 && abs(o.a) < 1e-3 && abs(o.b) < 1e-3) o.x = o.v = o.a = o.b = 0; return o.x; }

/** The way back ashore. Look towards where they came from first, then all round, further out each time, for dry ground with r metres of dry ground about it; then as near to the water as that allows.
 *  Search order after Open Cambridge (viewer/water-recovery.mjs, MIT), written anew. wet(x, z), blocked(x, z). Returns { x, z, yaw } facing inland, or null. */
export function ashore(x, z, from, r, wet, blocked, far = 900) {
  const A = from && (from.x !== x || from.z !== z) ? atan2(from.x - x, -(from.z - z)) : 0, N = 12;
  const dry = (X, Z) => { if (wet(X, Z) || blocked(X, Z)) return false; for (let i = 0; i < 8; i++) if (wet(X + sin(i * PI / 4) * r, Z - cos(i * PI / 4) * r)) return false; return true; };
  for (let d = r; d < far; d *= 1.3) for (let i = 0; i <= 2 * N; i++) { const a = A + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * PI / N, s = sin(a), c = -cos(a); if (!dry(x + s * d, z + c * d)) continue;
    let lo = d / 1.3, hi = d; for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2; if (dry(x + s * m, z + c * m)) hi = m; else lo = m; } const X = x + s * hi, Z = z + c * hi; return { x: X, z: Z, yaw: inland(X, Z, a, wet, blocked) }; }
  return null;
}
/** bearing with the most open dry ground ahead, near a if that is as good: a car or bicycle that comes back must not roll straight in again */
export function inland(x, z, a, wet, blocked, L = 24) { let best = a, bs = -1; for (let i = 0; i < 16; i++) { const b = a + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * PI / 8; let d = 0; while (d < L && !wet(x + sin(b) * d, z - cos(b) * d) && !blocked(x + sin(b) * d, z - cos(b) * d)) d += 1.5; const s = d - i * .35; if (s > bs) { bs = s; best = b; } } return best; }
/** upward speed of a car that follows the ground. v now, d what the ground under the wheels did in this step (m/s): a kerb is over in one step and goes into the springs, only a real ramp carries the car up and over */
export function rise(v, d, h) { return d < 0 ? d : max(0, v) + (d - max(0, v)) * (1 - Math.exp(-8 * h)); }
