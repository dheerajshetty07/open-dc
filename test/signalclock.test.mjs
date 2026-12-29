import test from 'node:test'; import assert from 'node:assert/strict';
import { legFor, remaining, state, walk } from '../src/core/signalclock.js'; import { readJSON } from './data.mjs';

const { signals } = readJSON('signals.json');
// 80 s cycle: north-south green from 24 for 39 s, east-west green from 69 for 29 s. Q Street is one way: nobody arrives on its east leg.
const s = { cycle: 80, phases: [[24, 39], [69, 29]], legs: [{ b: 90, p: 1, wp: 0, clr: 8, out: 1 }, { b: 164, p: 0, wp: 1, clr: 13, in: 1, out: 1 }, { b: 271, p: 1, wp: 0, clr: 8, in: 1 }, { b: 344, p: 0, wp: 1, clr: 13, in: 1, out: 1 }] };

test('a leg goes green, yellow, red and starts again', () => {
  for (const [t, c, left] of [[24, 'g', 39], [62, 'g', 1], [63, 'y', 4], [67, 'r', 37], [104, 'g', 39], [-56, 'g', 39]]) { assert.equal(state(s, 1, t), c, `state at ${t}`); assert.equal(remaining(s, 1, t), left, `time left at ${t}`); }
});

test('the walk sign counts down before the green ends', () => {
  assert.deepEqual(walk(s, 0, 24), { s: 'walk', left: 0 }); assert.deepEqual(walk(s, 0, 55), { s: 'flash', left: 8 }); assert.deepEqual(walk(s, 0, 62.5), { s: 'flash', left: 1 }); assert.deepEqual(walk(s, 0, 63), { s: 'dont', left: 0 });
});

test('a vehicle is matched to the leg it arrives on', () => {
  assert.equal(legFor(s, 90), 2); assert.equal(legFor(s, 0), 1); assert.equal(legFor(s, 359), 1); assert.equal(legFor(s, 165), 3); assert.notEqual(legFor(s, 270), 0);
});

test('no signal in the city lets two phases go at once', () => {
  const bad = signals.filter(s => { const legs = s.phases.map((_, p) => ({ p })); for (let t = 0; t < s.cycle; t++) if (legs.filter((_, i) => state({ ...s, legs }, i, t) !== 'r').length > 1) return true; return false; });
  assert.ok(signals.length > 0); assert.deepEqual(bad.map(s => s.name), []);
});
