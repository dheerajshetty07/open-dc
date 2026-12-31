// The embassies: every flag is there and drawn whole, every embassy inside the map has a building, and visits are kept apart from the walk stamps.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { DATA, readJSON, readData } from './data.mjs'; import { FLAGS, flagRatio, flagSVG } from '../src/ui/flags.js';
import { Embassies, country, entry, place } from '../src/ui/embassies.js'; import { cloths } from '../src/ui/flagmesh.js'; import { Search } from '../src/ui/search.js'; import { inside } from '../src/ui/wide.js';
const { items, checked } = readJSON('embassies.json'), src = JSON.parse(fs.readFileSync(new URL('../pipeline/embassies.json', import.meta.url))), lm = readJSON('landmarks/index.json'), { rings } = readJSON('../ui/built.json');
// widths over heights fixed by law, where they are easy to get wrong
const RATIO = { be: 15 / 13, dk: 37 / 28, qa: 28 / 11, tg: 1.618, ca: 2, au: 2, ua: 1.5, il: 0, dc: 2, mc: 1.25, lv: 2, ee: 11 / 7 };

test('every embassy has a flag, and every flag is one whole drawing', () => {
  for (const e of items) assert.ok(FLAGS.includes(e.c), e.n); assert.equal(new Set(items.map(e => e.c)).size, items.length);
  for (const c of FLAGS) { const s = flagSVG(c), r = flagRatio(c); assert.ok(r > .99 && r < 2.6, `${c} ratio ${r}`); assert.doesNotMatch(s, /NaN|undefined/, c); assert.equal((s.match(/<g\b/g) || []).length, (s.match(/<\/g>/g) || []).length, c); assert.ok(s.length < 40000, c); }
  for (const [c, r] of Object.entries(RATIO)) if (FLAGS.includes(c)) assert.ok(Math.abs(flagRatio(c) - r) < .02, `${c} ${flagRatio(c)}`);
});
test('every embassy inside the map has its building or landmark, close by', async () => {
  const L = new Map(lm.map(m => [m.id, m])), tiles = new Map(), tile = async k => { if (!tiles.has(k)) tiles.set(k, fs.existsSync(new URL(`bld/${k}.bin`, DATA)) ? await readData(`bld/${k}.bin`) : null); return tiles.get(k); };
  assert.ok(items.length > 120); for (const e of items) {
    assert.ok(inside(rings, e.x, e.z), e.n + ' is outside the map'); assert.match(e.a, /^\d+ .+ (NW|NE|SW|SE)$/); if (e.m) { const m = L.get(e.m); assert.ok(m && Math.hypot(m.x - e.x, m.z - e.z) < m.radius + 40, e.n); if (e.b === undefined) continue; assert.ok((m.replaces || []).includes('b' + e.b), e.n); continue; }
    let d = 1e9; const I = Math.floor(e.x / 256), J = Math.floor(e.z / 256); for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) { const t = await tile(i + '_' + j); if (!t) continue; const p = t.bufs.pos.array, b = t.bufs.bid.array, n = p.length / b.length, s = t.meta.scale; for (let q = 0; q < b.length; q++) if (b[q] === e.b) d = Math.min(d, Math.hypot(p[q * n] * s + t.meta.x0 - e.x, p[q * n + 2] * s + t.meta.z0 - e.z)); }
    assert.ok(d < 60, `${e.n}: building ${e.b} is ${d.toFixed(0)} m away`);
  }
});
test('each city record was checked, with a date and a reason', () => {
  assert.match(checked, /^\d{4}-\d\d-\d\d$/); for (const r of src.records) { assert.match(r.checked, /^\d{4}-\d\d-\d\d$/, r.name); assert.ok(['open', 'duplicate', 'not an embassy', 'outside the map', 'moved'].includes(r.status), r.name + ' ' + r.status); if (r.status === 'open') assert.ok(r.by.length, r.name + ' has no second source'); }
  assert.deepEqual(new Set(items.map(e => e.c)), new Set(src.records.filter(r => r.status === 'open').map(r => r.code)));
});
test('a flag flies only where a source shows a pole or a bracket', () => {
  const fly = items.filter(e => e.f).map(e => e.c); assert.deepEqual(fly.sort(), Object.keys(src.flags).sort()); for (const [c, f] of Object.entries(src.flags)) assert.match(f.src, /aerial 202[56]|Commons photo/, c);
  const C = cloths(items, lm, () => 10); assert.ok(C.some(q => q.c === 'ca') && C.some(q => q.c === 'ua'), 'the landmark models fly their own flags'); for (const q of C) assert.ok([...q.p, ...q.up, ...q.out].every(Number.isFinite), q.c);
  for (const m of lm) for (const f of m.flags || []) assert.ok(f[4] === 'us' || FLAGS.includes(f[4]), `${m.id} ${f[4]}`);
});
test('embassies are found by country, by other names and by the word embassy', () => {
  const S = new Search({ names: [], cls: [], ix: [], places: [], metro: { stations: [] }, ixOf: new Map() }); const P = items.map(place); S.items = P.map(entry); const top = q => S.run(q)[0]?.p.emb.c;
  for (const [q, c] of [['peru', 'pe'], ['embassy of peru', 'pe'], ['Ivory Coast', 'ci'], ["cote d'ivoire", 'ci'], ['burma', 'mm'], ['turkey', 'tr'], ['turkiye', 'tr'], ['south korea', 'kr'], ['house of sweden', 'se']]) assert.equal(top(q), c, q); assert.equal(S.run('embassy').length, 9);
  assert.equal(country(P.find(p => p.emb.c === 'ph').name), 'Philippines'); assert.ok(P.every(p => p.info.startsWith(p.emb.a)));
});
test('a short stay stamps the flag once and leaves the walk stamps alone', () => {
  const kept = {}; globalThis.localStorage = { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } }; kept['odc.stamps'] = '{"capitol":"2026-01-01T00:00:00Z"}';
  const U = { app: { terrainY: () => 0 }, stamps: JSON.parse(kept['odc.stamps']) }, E = new Embassies(U); E.L = items.map(place); const a = E.L.find(p => p.emb.c === 'pe'), at = { x: a.x, y: 0, z: a.z }; for (let i = 0; i < 4; i++) E.sights(at, null, .2); assert.deepEqual(E.seen, {}); for (let i = 0; i < 8; i++) assert.equal(E.sights(at, null, .2).q, a);
  assert.deepEqual(Object.keys(JSON.parse(kept['odc.embassies'])), ['pe']); assert.equal(kept['odc.stamps'], '{"capitol":"2026-01-01T00:00:00Z"}'); assert.equal(E.sights({ x: 0, y: 0, z: 3000 }, null, 6), null); assert.deepEqual(Object.keys(new Embassies(U).seen), ['pe']); delete globalThis.localStorage;
});
