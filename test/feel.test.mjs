import test from 'node:test'; import assert from 'node:assert/strict';
import { TYRES, ashore, freshKnees, inland, knees, lift, lock, pedals, rise, wheel } from '../src/core/feel.js';
const near = (a, b, e, t = '') => assert.ok(Math.abs(a - b) <= e, `${t} ${a} is not ${b}`), HZ = [15, 20, 30, 60, 120];

test('keys, stick and thumb', () => {
  const d = Math.SQRT1_2; let p = pedals(d, d); near(p.x, 1, 1e-9); near(p.y, 1, 1e-9); assert.deepEqual(pedals(0, 0), { x: 0, y: 0 }); assert.deepEqual(pedals(0, 1), { x: 0, y: 1 }); near(pedals(0, -1).y, -1, 1e-9);
  p = pedals(.96, -.2); assert.ok(p.x > .9 && p.y === 0, 'a slipping thumb does not brake'); assert.ok(pedals(-.5, .3).x < 0 && pedals(.5, 0).x < .4);
  let q = 0; for (let y = 0; y <= 1; y += .05) { const v = pedals(.2, y).y; assert.ok(v >= q - 1e-9); q = v; }
});

test('the wheel never asks more than the tyres can give, wet or dry', () => {
  for (let v = 0; v < 70; v += .5) for (const g of [1, .7]) { const s = lock(v, 2.72, g); assert.ok(s > 0 && s <= TYRES.lock); if (v > 1) assert.ok(v * v * Math.tan(s) / 2.72 <= TYRES.turn * g + 1e-9); } assert.equal(lock(3, 2.72), TYRES.lock);
  for (const v of [4, 12, 25]) { const full = lock(v, 2.72); let t = 0, s = 0; while (s < full * .999 && t < 2) { s = wheel(s, 1, full, 1 / 120); t += 1 / 120; } assert.ok(t > .1 && t < .4, `${v} m/s: ${t} s`); let b = 0, r = 0; while (r < full * .999 && b < 9) { for (let i = 0; i < 3; i++) r = wheel(r, 1, full, 1 / 120, 3); b += 1 / 120; } near(b, t, .02, 'the same hands at 3x'); }
});

test('knees: a kerb and a stair without a jolt, the same at any picture rate', () => {
  // up a kerb, then 14 steps of .16 m at a run. kick: largest change of the body's speed between two pictures at 60 a second
  const run = (hz, steps) => { const o = freshKnees(), n = 120 / hz; let feet = 0, k = 0, y0, v0, over = 0, low = 0; for (let f = 0; f < hz * 2; f++) { for (let i = 0; i < n; i++) { const t = f * n + i; if (t % 7 === 0 && t / 7 < steps) { lift(o, .16); feet += .16; } knees(o, 1 / 120, 20); over = Math.max(over, o.x); low = Math.min(low, o.x); } const y = feet + o.x; if (y0 !== undefined) { const v = (y - y0) * hz; if (v0 !== undefined) k = Math.max(k, Math.abs(v - v0)); v0 = v; } y0 = y; } return { k, over, low, end: o.x }; };
  const a = run(60, 1), b = run(60, 14); assert.ok(a.k < .8 && a.over < .03, JSON.stringify(a)); assert.ok(b.k < 1 && b.low > -.36 && b.over < .1, JSON.stringify(b)); for (const hz of HZ) for (const n of [1, 14]) near(run(hz, n).end, run(120, n).end, 1e-12); near(a.end, 0, .002);
});

test('back ashore: near, dry, clear of walls and facing inland', () => {
  const river = (x, z) => x > 0 && x < 300, wall = (x, z) => x < -3 && x > -6 && z > -20 && z < 20;
  let l = ashore(4, 0, { x: -2, z: 1 }, 1.2, river, wall); assert.ok(l.x < -1.1 && l.x > -3 && !river(l.x, l.z)); l = ashore(4, 0, { x: -2, z: 1 }, 2.6, river, wall); assert.ok(l.x < -2.5 && !wall(l.x, l.z)); assert.ok(!river(l.x + 6 * Math.sin(l.yaw), l.z - 6 * Math.cos(l.yaw)));
  l = ashore(150, 0, null, 1.2, river, wall); assert.ok(l && !river(l.x, l.z)); assert.equal(ashore(0, 0, null, 1, () => true, () => false, 200), null);
  const b = inland(-1.5, 40, Math.PI / 2, river, wall); assert.ok(Math.sin(b) < .1, 'away from the river'); let d = 0; while (d < 24 && !river(-1.5 + Math.sin(b) * d, 40 - Math.cos(b) * d)) d++; assert.equal(d, 24);
});
test('a kerb does not throw a car into the air, a ramp does', () => {
  const run = (ground, v) => { const h = 1 / 120; let y = 0, vy = 0, top = 0, x = 0; for (let i = 0; i < 360; i++) { x += v * h; const py = y, g = ground(x); vy -= 11 * h; y += vy * h; if (y <= g) { vy = rise(vy, Math.min(5, Math.max(-8, (g - py) / h)), h); y = g; } top = Math.max(top, y - g); } return top; };
  for (const v of [5, 11, 20]) { const t = run(x => x > 4 ? .15 : x > 1.3 ? .075 : 0, v); assert.ok(t < .06, `${v} m/s: ${t} m`); }
  const t = run(x => x < 12 ? x * .25 : 0, 14); assert.ok(t > 2.9, `${t}`);
});
