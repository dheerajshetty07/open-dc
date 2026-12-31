// The planes at National Airport follow public/data/flights.json, one real day of the on-time file (pipeline/flights.py)
import test from 'node:test'; import assert from 'node:assert/strict'; import { readJSON } from './data.mjs';
import { Day, TYPE, LINE } from '../src/models/life/planes.js';
const J = readJSON('flights.json'), RIVER = [[-11800, -8600], [-3300, -1250], [-1290, 820], [-870, 1410], [-570, 1880]], D = new Day(J, RIVER), { hypot } = Math;
test('the file holds a whole day, in order, with known airlines and shapes', () => {
  assert.equal(J.f.length, 820); assert.match(J.date, /^\d{4}-\d\d-\d\d$/); const arr = J.f.filter(f => f[1]).length; assert.ok(Math.abs(arr - 410) < 12); let p = 0;
  for (const [t, a, k, c, n, city] of J.f) { assert.ok(t >= p && t < 86400 + 120); p = t; assert.ok(a === 0 || a === 1); assert.ok(TYPE[J.kinds[k]], 'kind ' + J.kinds[k]); assert.ok(LINE[c], c); assert.ok(n > 0 && J.city[city]); }
});
test('landings touch down past the threshold and cross Gravelly Point low', () => {
  const i = J.f.findIndex(f => f[1] && f[0] > 40000), t = J.f[i][0], o = []; D.at(i, t, o); const s = (o[2] - J.th[1]) / (J.end[1] - J.th[1]) * hypot(J.end[0] - J.th[0], J.end[1] - J.th[1]); assert.ok(o[1] === 0 && Math.abs(s - 330) < 25, 'touchdown at ' + s);
  let low = null; for (let u = -20; u < 0; u += .1) { D.at(i, t + u, o); if (Math.abs(o[2] - 2750) < 5) low = [o[0], o[1]]; } assert.ok(low && low[1] > 15 && low[1] < 45, 'height over Gravelly Point ' + low); assert.ok(Math.abs(low[0] + 335) < 25);
});
test('planes move without jumps from first to last sight', () => {
  for (const a of [1, 0]) { const i = J.f.findIndex(f => f[1] === a && f[0] > 50000), t = J.f[i][0], o = []; let q = null, n = 0; for (let u = -400; u < 400; u += .1) { if (!D.at(i, t + u, o)) { q = null; continue; } n++; if (q) assert.ok(hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < 11, `jump at ${u} of ${a}: ${hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2])}`); q = [...o]; } assert.ok(n > 2000); }
});
test('no two planes are on top of each other', () => {
  let worst = 1e9, w = ''; const A = []; for (let t = 5 * 3600; t < 24 * 3600; t += 2) { const [a, b] = D.range(t), P = []; for (let i = a; i < b; i++) { const o = A[i % 64] ||= []; if (D.at(i, t, o)) P.push([i, o]); } for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const [p, q] = [P[i][1], P[j][1]], d = hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < worst) { worst = d; w = `${t} ${P[i][0]} ${P[j][0]} states ${p[8]} ${q[8]} at ${p[0] | 0},${p[2] | 0}`; } } } assert.ok(worst > 45, `${worst} m: ${w}`);
});
