import test from 'node:test'; import assert from 'node:assert/strict'; import { readJSON } from './data.mjs';
import { DCA, away, board, pickRows } from '../src/ui/airport.js'; import { inside } from '../src/ui/wide.js'; import { MapData } from '../src/ui/map.js';
const rows = board(readJSON('roam.json')), names = q => pickRows(rows, q).map(r => r.name);
test('the airport is in the built area and the map leads to the kerb of Terminal 2', () => {
  const { rings } = readJSON('../ui/built.json'), D = Object.assign(new MapData(), { outline: rings, street: (x, z) => ({ x, z }) }); assert.ok(inside(rings, DCA.x, DCA.z)); const t = D.target(DCA, 0); assert.ok(t && Math.hypot(t.x + 698.6, t.z - 4016.5) < 5 && t.y > 15);
});
test('distances are real', () => { for (const [la, lo, km] of [[42.3656, -71.0096, 642], [51.47, -.4543, 5915], [38.8512, -77.0402, 0]]) assert.ok(Math.abs(away(la, lo) / 1000 - km) <= km * .012, `${away(la, lo) / 1000} for ${km}`); });
test('every place in the list can be found and opens over https', () => {
  assert.ok(rows.length > 500); for (const r of rows) { assert.ok(r.url.startsWith('https://') && r.name && r.place && Number.isFinite(r.d), r.name); assert.ok(pickRows(rows, r.name).includes(r), r.name); }
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i].d >= rows[i - 1].d);
});
test('search by city, country and part of a name', () => { assert.ok(names('charlottesville').includes('Open Charlottesville')); assert.ok(names('charl united states').includes('Open Charlottesville')); assert.ok(names('japan').length > 10); assert.deepEqual(names('zzzz'), []); assert.equal(names(' ').length, rows.length); });
