import test from 'node:test'; import assert from 'node:assert/strict';
import { SPEC } from '../src/models/veh/spec.js'; import { MASS } from '../src/core/crash.js'; import { readData } from './data.mjs';
const d = await readData('cars.bin'), P = d.bufs.pos.array, T = d.bufs.tag.array, I = d.bufs.idx.array, K = Object.keys(SPEC).filter(k => SPEC[k].cabin);

test('every ready-made car has a body, a size and a weight', () => { assert.deepEqual(K.sort(), Object.keys(d.meta.kinds).sort()); for (const k of K) { const s = SPEC[k], q = d.meta.kinds[k]; assert.ok(MASS[k] > 800, k); for (const n of ['L', 'W', 'H', 'r', 'zf', 'zr']) assert.equal(s[n], q[n], `${k}.${n}: run pipeline/cars.mjs and copy its rows`); } });

test('no ready-made car costs more than the cars drawn in code', () => { for (const k of K) d.meta.kinds[k].lod.forEach(([, n], l) => assert.ok(n / 3 <= [10600, 2510, 645][l] && n > 0, `${k}, level ${l}: ${n / 3} triangles`)); });

test('they stand on the road, inside their size, on four wheels', () => {
  for (const k of K) for (const [o, n] of d.meta.kinds[k].lod) { const s = SPEC[k], lo = [9, 9, 9], hi = [-9, -9, -9], w = new Set(); for (let i = o; i < o + n; i++) { const v = I[i]; w.add(T[v * 4]); for (let c = 0; c < 3; c++) { const x = P[v * 3 + c] / 5000; lo[c] = Math.min(lo[c], x); hi[c] = Math.max(hi[c], x); } }
    assert.ok(Math.abs(lo[1]) < .05, `${k}: lowest point ${lo[1]}`); assert.ok(hi[1] < s.H + .08 && hi[1] > s.H - .25, `${k}: height ${hi[1]}`); assert.ok(Math.abs(hi[2] - lo[2] - s.L) < .15, `${k}: length ${hi[2] - lo[2]}`); assert.deepEqual([...w].sort(), [0, 1, 2, 3, 4]); }
});
