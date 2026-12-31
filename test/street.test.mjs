import test from 'node:test'; import assert from 'node:assert/strict';
import { Roads, Traffic } from '../src/workers/simtraffic.js'; import { MODE, People, Walks } from '../src/workers/simpeds.js'; import { TICK, out, street, touch } from '../src/core/crash.js'; import { readData } from './data.mjs';
const R = new Roads(await readData('roads.bin'), null), rng = s => () => (s = s * 16807 % 2147483647) / 2147483647, f = b => [Math.sin(b), -Math.cos(b)];
const geom = [{ L: 4.62, fo: .91, wb: 2.69, W: 1.87, m: 1750 }, { L: 1.75, fo: .30, wb: 1.08, W: .6, bike: 1 }]; const lanes = []; for (let l = 0; l < R.nRoad && lanes.length < 10; l++) if (R.kind[l] === 0 && R.len[l] > 90 && R.len[l] < 250 && !(R.flag[l] & 1)) lanes.push(l);

test('a car knocked off its lane slides, waits and drives back on to it without a jump', () => {
  for (const l of lanes) for (const [name, da, v, lat] of [['from behind', 0, 16, .6], ['from the side', Math.PI / 2, 13, 0], ['head on', Math.PI, 12, .7], ['spun round', .5, 20, -1.2]]) {
    const S = new Traffic(R, { geom, rand: rng(5) }), c = S.spawn(l, 40, 0); c.v = 8; c.age = 2; for (let i = 0; i < 30; i++) S.step(1 / 60, i / 60);
    const b = S.body(c), y = b.yaw + da, [sx, sz] = f(y), me = { yaw: y, hx: .92, hz: 2.18, m: 1550, vx: sx * v, vz: sz * v, w: 0, x: b.x - sx * 5.2 - sz * lat, z: b.z - sz * 5.2 + sx * lat }; let x = b.x, z = b.z, gap = 0; const jump = () => { const n = S.body(c); gap = Math.max(gap, Math.hypot(n.x - x, n.z - z)); x = n.x; z = n.z; };
    for (let i = 0; i < 600 && !(c.free && b.rest); i++) { me.x += me.vx * TICK; me.z += me.vz * TICK; me.vx *= .985; me.vz *= .985; street([b], TICK, { me, wake: q => S.knock(c, q) }); if (c.free) { S.drift(c, 0); jump(); } else { x = b.x; z = b.z; } }
    assert.ok(c.free, `${name}: was hit`); let t = 0; while (c.free && t < 40) { S.step(1 / 60, t); jump(); t += 1 / 60; } assert.ok(!c.free, `${name}, lane ${l}: back in ${t} s`); for (let i = 0; i < 300; i++) { S.step(1 / 60, t + i / 60); jump(); } assert.ok(gap < .3, `${name}: ${gap} m between two pictures`); assert.ok(Math.hypot(c.off?.x || 0, c.off?.z || 0) < .1); }
});

test('cars behind a crash stop for it', () => { const l = lanes[0], S = new Traffic(R, { geom, rand: rng(3) }), a = S.spawn(l, 60, 0), b = S.spawn(l, 25, 0); a.v = b.v = 9; a.age = b.age = 2; for (let i = 0; i < 20; i++) S.step(1 / 60, i / 60); const q = S.body(a); q.vx = q.vz = q.w = 0; q.rest = true; S.knock(a, q); q.rest = true; a.free.st = 1; a.free.t = 99; a.free.b.vx = 0; for (let i = 0; i < 900; i++) { S.step(1 / 60, 1 + i / 60); assert.equal(touch(S.body(a), S.body(b)), null); } assert.ok(b.v < .3 && a.s - a.L - b.s > .3 && a.s - a.L - b.s < 6); });

const W = new Walks(await readData('peds.bin'), null, null);
test('nobody is hit: a crowd steps clear of a car at any speed and picture rate, and of a car turning round among them', () => {
  for (const [hz, v, turn, hx, hz2] of [[15, 9, 0, .92, 2.18], [30, 23, 0, .92, 2.18], [60, 23, 0, .92, 2.18], [120, 23, 0, .92, 2.18], [15, 69, 0, .92, 2.18], [60, 6, 1.1, .92, 2.18], [60, 9.6, 0, .35, .9]]) {
    const P = new People(W, { max: 300, rand: rng(9) }), e = P.edgeNear(-20, 10); for (let i = 0; i < 160; i++) { const p = P.spawn(e, 0); p.x = -20 + (i % 8) * 1.1; p.z = -60 + Math.floor(i / 8) * 4; p.mode = i % 3 ? MODE.stand : MODE.walk; p.left = 60; p.clip = 'idle'; }
    const b = { x: -16.5, z: 30, yaw: 0, hx, hz: hz2, vx: 0, vz: 0 }; P.danger = [b]; let fled = 0, fast = 0; for (let i = 0; i < hz * (turn ? 12 : 100 / v); i++) { b.yaw += turn / hz; const [x, z] = f(b.yaw); b.vx = x * v; b.vz = z * v; b.x += b.vx / hz; b.z += b.vz / hz; const was = P.P.map(p => [p.x, p.z]); P.step(1 / hz, i / hz); for (const p of P.P) if (p.on) { assert.equal(out(p.x, p.z, .25, b), null, `${hz} Hz, ${v} m/s`); if (p.flee > 0) fled++; fast = Math.max(fast, Math.hypot(p.x - was[p.i][0], p.z - was[p.i][1]) * hz); } }
    assert.ok(fled > 0); if (!turn && v < 30) assert.ok(fast < 9, `${hz} Hz, ${v} m/s: somebody moved at ${fast} m/s`); P.danger = []; for (let i = 0; i < 180; i++) P.step(1 / 60, 50 + i / 60); assert.ok(P.P.every(p => !p.on || !(p.hop > 0) && !(p.flee > 0)), 'they calm down'); }
});
test('a group that steps to the same side does not end up standing inside one another', () => {
  for (const hz of [15, 60, 120]) {
    const P = new People(W, { max: 300, rand: rng(9) }), e = P.edgeNear(-20, 10), g = []; for (let i = 0; i < 4; i++) { const p = P.spawn(e, 0); p.x = -20 + (i - 1.5) * .45; p.z = 0; p.mode = MODE.stand; p.left = 60; p.clip = 'idle'; g.push(p); }
    const b = { x: -20, z: 20, yaw: 0, hx: .92, hz: 2.18, vx: 0, vz: -11 }; P.danger = [b]; for (let i = 0; i < hz * 3; i++) { b.z += b.vz / hz; P.step(1 / hz, i / hz); for (const p of g) assert.equal(out(p.x, p.z, .25, b), null); }
    let d = 9; for (const p of g) for (const q of g) if (p !== q) d = Math.min(d, Math.hypot(p.x - q.x, p.z - q.z)); assert.ok(d > .4, `${hz} Hz: ${d} m apart`);
  }
});
test('riders swing round a car that comes at them', () => { const l = lanes[1], S = new Traffic(R, { geom, rand: rng(4) }), c = S.spawn(l, 60, 1); c.v = 4; c.age = 2; S.step(1 / 60, 0); const y = Math.PI - c.yaw, [x, z] = f(y), b = { x: c.x - x * 40, z: c.z - z * 40, yaw: y, hx: .92, hz: 2.18, vx: x * 20, vz: z * 20 }; S.danger = [b]; let far = 0; for (let i = 0; i < 300; i++) { b.x += b.vx / 60; b.z += b.vz / 60; S.step(1 / 60, i / 60); assert.equal(out(c.x, c.z, .3, b), null, `at ${i}`); far = Math.max(far, Math.hypot(c.off?.x || 0, c.off?.z || 0)); } assert.ok(far > .8 && far < 4, `${far}`); S.danger = []; for (let i = 0; i < 900; i++) S.step(1 / 60, 9 + i / 60); assert.ok(Math.hypot(c.off?.x || 0, c.off?.z || 0) < .3); });
