import test from 'node:test'; import assert from 'node:assert/strict';
import { ll, tileOf } from '../src/core/frame.js';

// x, z from ll() in pipeline/config.py, which uses the exact projection
const PLACES = { 'Washington Monument': [-77.035242, 38.889484, -.48, .47], Capitol: [-77.00905, 38.88989, 2271.86, -44.05], Georgetown: [-77.0719, 38.9076, -3179.22, -2012.42], 'Navy Yard': [-76.9973, 38.8730, 3291.30, 1830.90] };
for (const [name, [lon, lat, x, z]] of Object.entries(PLACES)) test(`${name} is within 1 m of the pipeline's position`, () => {
  const p = ll(lon, lat), d = Math.hypot(p[0] - x, p[1] - z); assert.ok(d < 1, `${d.toFixed(2)} m off`);
});

test('tiles west and north of the origin have negative numbers', () => {
  assert.deepEqual(tileOf(0, 0), [0, 0]); assert.deepEqual(tileOf(255.9, 256), [0, 1]); assert.deepEqual(tileOf(-.1, -256.1), [-1, -2]);
});
