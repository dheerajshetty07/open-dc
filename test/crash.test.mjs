import test from 'node:test'; import assert from 'node:assert/strict';
import { MASS, TICK, collide, inertia, slide, speed, street, ticks, touch, wall } from '../src/core/crash.js';
const car = (o = {}) => ({ x: 0, z: 0, yaw: 0, hx: .92, hz: 2.3, m: 1500, vx: 0, vz: 0, w: 0, ...o }), near = (a, b, e, t) => assert.ok(Math.abs(a - b) <= e, `${t || ''} ${a} is not ${b}`);
const px = L => L.reduce((s, b) => s + b.m * b.vx, 0), pz = L => L.reduce((s, b) => s + b.m * b.vz, 0), spin = L => L.reduce((s, b) => s + inertia(b) * b.w + b.m * (b.x * b.vz - b.z * b.vx), 0), energy = L => L.reduce((s, b) => s + b.m * speed(b) ** 2 / 2 + inertia(b) * b.w ** 2 / 2, 0);

test('boxes touch where they overlap and nowhere else', () => {
  assert.equal(touch(car(), car({ z: -4.7 })), null); const t = touch(car(), car({ z: -4.5 })); near(t.nz, -1, 1e-9); near(t.depth, .1, 1e-9); near(t.x, 0, 1e-9); near(t.z, -2.25, 1e-9);
  assert.equal(touch(car(), car({ x: 1.9 })), null); assert.ok(touch(car(), car({ x: 1.9, yaw: .3 }))); assert.equal(touch(car(), car({ x: 3.3, yaw: Math.PI / 2 })), null); assert.ok(touch(car(), car({ x: 3.1, yaw: Math.PI / 2 })));
});

test('momentum and turning momentum are kept, energy never grows', () => {
  let r = 7; const R = (a, b) => { r = r * 16807 % 2147483647; return a + (b - a) * r / 2147483647; }; let hits = 0;
  for (let i = 0; i < 3000; i++) { const a = car({ yaw: R(0, 6.3), vx: R(-20, 20), vz: R(-20, 20), m: R(1200, 3000) }), b = car({ x: R(-4, 4), z: R(-4, 4), yaw: R(0, 6.3), vx: R(-20, 20), vz: R(-20, 20), m: R(1200, 13000) }), L = [a, b], t = touch(a, b), P = [px(L), pz(L), energy(L)]; if (!t || t.depth > .3) continue; const sh = t.depth; const v = collide(a, b); if (v > 0) hits++;
    near(px(L), P[0], 1, 'x'); near(pz(L), P[1], 1, 'z'); assert.ok(energy(L) <= P[2] * 1.0001 + 1, 'energy'); near(touch(a, b)?.depth ?? 0, 0, sh * .6 + .01, 'parted'); }
  assert.ok(hits > 100);
  const a = car({ vz: -10, x: .8 }), b = car({ z: -4.6 }), L = [a, b]; const s0 = spin(L); collide(a, b); near(spin(L), s0, Math.abs(s0) * .02 + 60, 'spin');
});

test('the lighter car gives way: a car hits its equal, a truck, a bus and a wall', () => {
  const run = o => { const a = car({ vz: -15 }), b = car({ z: -4.59, ...o }); collide(a, b); return [-a.vz, 0 - b.vz]; };
  const [a, b] = run({}); near(a + b, 15, .01); assert.ok(b > a && a > 5 && b < 9.5); const [c, d] = run({ m: MASS.truck, hz: 3.5, z: -5.79 }); assert.ok(d < 3.5 && c < 1, `${c} ${d}`); const [e, f] = run({ m: MASS.bus, fixed: true }); assert.ok(e < 0 && e > -4); assert.equal(f, 0);
  const w = car({ vz: -15 }); assert.ok(wall(w, 0, -2.3, 0, 1) === 15); near(w.vz, 2.25, 1e-6); assert.equal(wall(w, 0, -2.3, 0, 1), 0);
});

test('a hit off centre turns both cars', () => { const a = car({ vz: -12, x: 1.1 }), b = car({ z: -4.55 }); collide(a, b); assert.ok(Math.abs(a.w) > .2 && Math.abs(b.w) > .2); const s = car({ yaw: Math.PI / 2, z: -3.2, x: 1.4 }), c = car({ vz: -12 }); collide(c, s); assert.ok(s.vz < -4 && Math.abs(s.w) > .5); });

test('a sliding car stops where asphalt would stop it, and stops turning', () => {
  const b = car({ vx: 10, w: 2 }); let t = 0; while (slide(b, TICK) && t < 9) t += TICK; assert.ok(t < 2.5 && b.x > 5 && b.x < 11, `${t} ${b.x}`); assert.equal(b.w, 0);
  const s = car({ vz: -10 }); while (slide(s, TICK)); near(-s.z, 100 / 14.4, .25); const r = car({ vz: -10 }); for (let i = 0; i < 120; i++) slide(r, TICK, .06); assert.ok(-r.vz > 9 && -r.vz < 10);
});

/** the player rolls into a row of parked cars; the same street at any picture rate */
const pile = (hz, v, sec = 4) => { const me = car({ z: 9, vz: -v, m: MASS.mine }), row = [0, 1, 2].map(i => car({ z: -i * 5.4, m: MASS.suv })); let hard = 0, over = 0, n = 0; for (let f = 0; f < sec * hz; f++) { const k = ticks(1 / hz); for (let i = 0; i < k; i++) { slide(me, 1 / hz / k, 1); hard = Math.max(hard, street(row, 1 / hz / k, { me, wake: () => n++ })); for (const b of row) over = Math.max(over, touch(me, b)?.depth ?? 0); } } return { me, row, hard, over, n }; };
test('the same crash at 15, 20, 30, 60 and 120 pictures a second', () => {
  assert.deepEqual([15, 20, 30, 60, 120].map(h => ticks(1 / h)), [8, 6, 4, 2, 1]); const A = pile(120, 18); assert.ok(A.hard > 14 && A.row[0].z < -.5 && A.n >= 2, JSON.stringify(A));
  for (const hz of [15, 20, 30, 60]) { const B = pile(hz, 18); near(B.me.z, A.me.z, 1e-6); near(B.hard, A.hard, 1e-6); A.row.forEach((b, i) => { near(B.row[i].z, b.z, 1e-6); near(B.row[i].yaw, b.yaw, 1e-6); }); }
});
test('nothing passes through at any speed, and everything comes to rest', () => { for (const v of [5, 18, 34, 60]) { const A = pile(60, v, 9); assert.ok(A.over < .1, `overlap ${A.over}`); assert.ok(A.me.z > A.row[0].z + 4.5 && A.row[0].z > A.row[1].z + 4.5 && A.row[1].z > A.row[2].z + 4.5, 'order kept'); assert.ok(speed(A.me) < .01 && A.row.every(b => speed(b) < .01)); } });
test('a nudge does not move a parked car', () => { const me = car({ z: 4.61, vz: -.2 }), b = car(); for (let i = 0; i < 120; i++) { me.z += me.vz * TICK; street([b], TICK, { me }); } assert.equal(b.z, 0); assert.ok(!b.loose && me.z >= 4.6); });
