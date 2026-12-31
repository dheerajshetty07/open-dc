import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { DATA, readJSON, readData } from './data.mjs'; import { ll } from '../src/core/frame.js';
import { MapData } from '../src/ui/map.js'; import { Wide, inside } from '../src/ui/wide.js';

const { rings, extent } = readJSON('../ui/built.json'), metro = readJSON('../ui/metromap.json'), d = await readData('../ui/wide.bin'), W = new Wide(d.meta, d.bufs);
const D = Object.assign(new MapData(), { outline: rings, street: (x, z) => ({ x, z }) });

test('inside() follows an outline with a notch and a hole', () => {
  const r = [[0, 0, 4, 0, 4, 2, 2, 2, 2, 4, 0, 4], [.5, .5, 1.5, .5, 1.5, 1.5, .5, 1.5]];
  assert.deepEqual([[1, 3], [3, 1], [3, 3], [1, 1], [-1, 1]].map(p => inside(r, ...p)), [true, true, false, false, false]);
});
test('the outline is the edge of the ground tiles (after adding tiles run pipeline/widemap.py outline)', () => {
  const T = new Set(fs.readdirSync(new URL('ground/', DATA)).filter(f => /^-?\d+_-?\d+\.bin$/.test(f)).map(f => f.slice(0, -4))), wrong = [];
  for (let i = Math.floor(extent[0] / 256); i * 256 < extent[2]; i++) for (let j = Math.floor(extent[1] / 256); j * 256 < extent[3]; j++) if (inside(rings, i * 256 + 128, j * 256 + 128) !== T.has(i + '_' + j)) wrong.push(i + '_' + j);
  assert.deepEqual(wrong, []);
});
test('the map leads only to the built area', () => {
  const at = (lon, lat) => { const [x, z] = ll(lon, lat); return D.target({ x, z }, 90); };
  for (const [n, ...p] of [['Bethesda', -77.0947, 38.9847], ['Arlington', -77.1, 38.88], ['Alexandria', -77.055, 38.813], ['Anacostia', -76.995, 38.862]]) assert.equal(at(...p), null, n);
  assert.equal(at(-77.0091, 38.8899).yaw, 90); assert.ok(at(-77.0689, 38.8783), 'Arlington Cemetery is built, though it is in Virginia'); assert.ok(at(-77.0402, 38.8512), 'so is National Airport');
  for (const s of metro.more) if (s.n.startsWith('Ronald Reagan')) assert.ok(D.target(s), s.n); else assert.equal(D.target(s), null, s.n);
  for (const s of metro.stations) assert.ok(D.target(s), s.n);
  assert.equal(D.target({ x: 0, z: 0, sx: 9000, sz: 0, yaw: 0 }), null, 'a place inside with its viewpoint outside'); assert.equal(D.target({ name: 'shop', x: -3346, z: -2231 }), null);
});
test('places that are not built have their real names', () => {
  for (const [n, lon, lat] of [['Bethesda, Maryland', -77.0947, 38.9847], ['Silver Spring, Maryland', -77.03, 38.995], ['Arlington, Virginia', -77.107, 38.879], ['Alexandria, Virginia', -77.055, 38.813], ['Ronald Reagan Washington National Airport', -77.0402, 38.8512], ['Potomac River', -77.0335, 38.83], ['Rock Creek Park', -77.046, 38.957]]) assert.equal(W.place(...ll(lon, lat)), n);
  assert.match(W.place(...ll(-77.079, 38.947)), /, Washington, D\.C\.$/); // Tenleytown
});
test("names along DC's border are on their own side", () => {
  const seen = {}; for (const l of W.sides) for (const s of [.024, .08, .42, 1]) for (let k = 0; k + 3 < l.p.length; k += 2) { const x = (l.p[k] + l.p[k + 2]) / 2, z = (l.p[k + 1] + l.p[k + 3]) / 2, a = Math.atan2(l.p[k + 3] - l.p[k + 1], l.p[k + 2] - l.p[k]), m = 14 / s;
    for (const inner of [true, false]) for (const t of [a, a + Math.PI]) { const e = W.side(x, z, t, m, inner); if (!e) continue; seen[l.state + inner] = (seen[l.state + inner] || 0) + 1; assert.equal(inside(W.ring, x - Math.sin(t) * m * e, z + Math.cos(t) * m * e), inner); } }
  assert.ok(['Virginiatrue', 'Virginiafalse', 'Marylandtrue', 'Marylandfalse'].every(k => seen[k] >= 8), JSON.stringify(seen));
  assert.ok(!inside(W.ring, ...ll(-77.107, 38.879)) && inside(W.ring, ...ll(-77.079, 38.947)));
});
test('Metro lines run to their last stations', () => {
  const S = Object.fromEntries(metro.more.map(s => [s.n, s])), near = (c, n) => Math.min(...metro.lines.filter(l => l.c === c).flatMap(l => [0, l.p.length - 3].map(i => Math.hypot(l.p[i] - S[n].x, l.p[i + 1] - S[n].z))));
  for (const [c, ...ends] of [['RD', 'Shady Grove', 'Glenmont'], ['OR', 'Vienna/Fairfax-GMU', 'New Carrollton'], ['SV', 'Ashburn', 'Downtown Largo', 'New Carrollton'], ['BL', 'Franconia-Springfield', 'Downtown Largo'], ['YL', 'Huntington', 'Greenbelt'], ['GR', 'Greenbelt', 'Branch Avenue']]) for (const n of ends) assert.ok(near(c, n) < 400, `${c} ${n} ${near(c, n)}`);
  for (const l of metro.lines) for (let i = 3; i < l.p.length; i += 3) assert.ok(Math.hypot(l.p[i] - l.p[i - 3], l.p[i + 1] - l.p[i - 2]) < 700, l.c + ' has a gap');
});
