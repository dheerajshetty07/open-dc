import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { DATA, readJSON, readData } from './data.mjs'; import { inside } from '../src/ui/wide.js'; import { fit } from '../src/modules/trails.js'; import { nextSign, leftOut } from '../src/ui/trails.js';
const d = readJSON('trails.json'), { rings } = readJSON('../ui/built.json'), all = d.trails.flatMap(t => t.signs.map(s => ({ t, s, id: t.id + ':' + s.n })));

test('every sign of the heritage trails stands in the built city, and every trail says what it leaves out', () => {
  assert.equal(d.trails.length, 10); assert.equal(new Set(all.map(q => q.id)).size, all.length); assert.ok(all.length > 110);
  for (const { t, s, id } of all) { assert.ok(inside(rings, s.x, s.z), id); assert.ok(s.n >= 1 && s.n <= t.of, id); assert.ok((s.off || 0) <= 4.1, id + ' was moved ' + s.off + ' m'); if (s.fact) assert.ok(s.src, id + ' has a fact without a source'); if (s.gone) assert.match(s.gone, /^(missing|removed)$/); }
  for (const t of d.trails) { const has = new Set(t.signs.map(s => s.n)); for (const n of t.missing || []) assert.ok(!has.has(n), t.id + n); assert.equal(leftOut(t) === '', has.size === t.of, t.id); assert.ok(t.line.flat().every(Number.isFinite) && t.line.length); assert.match(t.c, /^#[0-9a-f]{6}$/); }
  assert.equal(leftOut({ of: 18, signs: Array(5) }), '13 of the trail’s 18 signs are outside the map'); assert.equal(leftOut({ of: 16, signs: Array(15), missing: [8] }), 'Sign 8 reported missing'); assert.equal(leftOut({ of: 17, signs: Array(15), missing: [6, 11] }), 'Signs 6 and 11 reported missing');
});
test('no bus shelter stands where the city means a trail sign', async () => {
  const types = JSON.parse(fs.readFileSync(new URL('../src/models/props/types.json', import.meta.url))), SH = types.indexOf('shelter'), bad = []; assert.ok(SH >= 0);
  for (const f of fs.readdirSync(new URL('props/', DATA)).filter(q => /^-?\d+_-?\d+\.bin$/.test(q))) { const [i, j] = f.slice(0, -4).split('_').map(Number), { bufs } = await readData('props/' + f), P = bufs.p.array, T = bufs.t.array; for (let k = 0; k < T.length; k++) if (T[k] === SH) { const x = i * 256 + P[k * 2] / 64, z = j * 256 + P[k * 2 + 1] / 64; for (const { s, id } of all) if (Math.hypot(s.x - x, s.z - z) < 1) bad.push(id); } }
  assert.deepEqual(bad, []);
});
test('a trail leads on from the sign read last, in the order of the numbers', () => {
  const t = { id: 'a', signs: [1, 2, 4, 5].map(n => ({ n, x: n * 100, z: 0 })) }, at = (r, x = 0) => nextSign(t, r, { x, z: 0 })?.n;
  assert.equal(at({}, 390), 4, 'the nearest first'); assert.equal(at({ 'a:2': '2026-01-02' }), 4); assert.equal(at({ 'a:2': '2026-01-02', 'a:5': '2026-01-03' }), 1, 'round to the start'); assert.equal(at({ 'a:1': '1', 'a:2': '1', 'a:4': '1', 'a:5': '1' }), undefined); assert.equal(at({ 'b:1': '9' }, 90), 1, 'other trails do not count');
});
test('words on a board are broken and shrunk until they fit', () => {
  const m = (t, px) => t.length * px * .55;
  for (const { t, s } of all) for (const [w, px, n] of [[t.name, 60, 2], [s.t || 'x', 38, 3]]) { const f = fit(m, w, 452, px, n); assert.ok(f.lines.length <= n && f.lines.every(l => m(l, f.px) <= 452), w); assert.equal(f.lines.join(' '), w); assert.ok(f.px >= 22, `${w}: ${f.px}`); }
});
