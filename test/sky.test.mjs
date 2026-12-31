import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { sunDir, starTurn } from '../src/core/sky.js'; import { skyAt, skyTable, NA, NE } from '../src/core/atmosphere.js'; import { breeze } from '../src/core/reflect.js';
const D = Math.PI / 180, up = v => Math.asin(v.y) / D, bearing = v => (Math.atan2(v.x, -v.z) / D + 360) % 360, near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a.toFixed(2)}, expected ${b}`);

test('the sun stands where an almanac puts it over Washington', () => { // heights from the low-precision formulas of the Astronomical Almanac, 2027, clock time
  for (const [day, h, alt] of [[20, 7.5, .3], [20, 13, 30.06], [98, 7.5, 8.1], [98, 13, 57.95], [98, 19.6, -.57], [190, 7.5, 17.01], [190, 13, 73.31], [190, 19.6, 9.68], [298, 13, 39.24], [298, 17, 13.24]]) near(up(sunDir(h, day)), alt, .05, `day ${day}, ${h} h`);
});

test('the stars turn with the clock: Polaris stays, Vega is high in the east on a July evening', () => {
  const at = (ra, de, h, day) => new THREE.Vector3(Math.cos(de * D) * Math.cos(ra * D), Math.cos(de * D) * Math.sin(ra * D), Math.sin(de * D)).applyMatrix4(starTurn(h, day));
  for (const h of [1, 9, 21]) { const p = at(37.95, 89.26, h, 190); near(up(p), 38.89, .8, 'height of Polaris'); assert.ok(Math.min(bearing(p), 360 - bearing(p)) < 1.2, 'Polaris is north'); }
  const v = at(279.23, 38.78, 22, 190); assert.ok(up(v) > 55 && up(v) < 80, `Vega at ${up(v)}`); assert.ok(bearing(v) > 45 && bearing(v) < 110, `Vega bears ${bearing(v)}`);
  // the sun's own place among the stars on 9 July gives the same direction as sunDir
  const s = at(108.6, 22.35, 13, 190), t = sunDir(13, 190); near(s.angleTo(t) / D, 0, 1.2, 'sun among the stars');
});

test('the star list is sorted, on the sphere, and stops at magnitude 4', () => {
  const s = JSON.parse(readFileSync(new URL('../src/core/stars.json', import.meta.url))); assert.equal(s.length, 438 * 4);
  for (let i = 0; i < s.length; i += 4) { assert.ok(s[i] >= 0 && s[i] < 360 && Math.abs(s[i + 1]) <= 90 && s[i + 2] <= 4); if (i) assert.ok(s[i + 2] >= s[i - 2]); }
  assert.deepEqual(s.slice(0, 3), [101.29, -16.72, -1.44], 'Sirius first');
});

test('a clear sky is blue overhead, pale at the horizon and warm round a low sun only', () => {
  const day = skyAt(80 * D, 90 * D, Math.sin(60 * D)), hor = skyAt(1 * D, 90 * D, Math.sin(60 * D)); assert.ok(day[2] > day[0] * 2.5); assert.ok(hor[2] / hor[0] < day[2] / day[0] / 2); assert.ok(hor[1] > day[1] * 2);
  const low = Math.sin(3 * D), to = skyAt(2 * D, 0, low), away = skyAt(40 * D, Math.PI, low); assert.ok(to[0] > to[2] * 2, 'warm towards the sun'); assert.ok(away[2] > away[0], 'still blue away from it');
  for (const alt of [70, 10, 0, -5, -11]) { const t = skyTable(Math.sin(alt * D)); assert.equal(t.length, NA * NE * 3); assert.ok(t.every(v => Number.isFinite(v) && v >= 0), `sun at ${alt} degrees`); }
});

test('wind on the water is least at dawn, most after noon, and rain roughens it', () => { assert.ok(breeze(5) < breeze(9) && breeze(9) < breeze(14) && breeze(21) < breeze(17)); assert.ok(breeze(5, 1) > .7); for (let h = 0; h < 24; h += .5) assert.ok(breeze(h) > 0 && breeze(h) <= 1); });
