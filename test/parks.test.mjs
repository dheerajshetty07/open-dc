// Parks and schools: the tile files, what stops people in them, and the models.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import { NAMES, SIZE, SOLID, blocks, buildKit } from '../src/models/parks/kit.js';
import { DATA, readData, readJSON } from './data.mjs';
const types = JSON.parse(fs.readFileSync(new URL('../src/models/parks/types.json', import.meta.url)));
const tiles = await Promise.all(readJSON('parks/index.json').tiles.map(async k => { const [i, j] = k.split('_').map(Number); return { k, X: i * 256, Z: j * 256, d: await readData(`parks/${k}.bin`) }; }));
const all = { segs: [], boxes: [], cyl: [] };
/** a coarse grid of things given as [x0,z0,x1,z1,item] */
const grid = (L, s = 8) => { const G = new Map(); for (const q of L) for (let i = Math.floor(Math.min(q[0], q[2]) / s); i <= Math.floor(Math.max(q[0], q[2]) / s); i++) for (let j = Math.floor(Math.min(q[1], q[3]) / s); j <= Math.floor(Math.max(q[1], q[3]) / s); j++) { const k = i + '_' + j; if (!G.has(k)) G.set(k, []); G.get(k).push(q); } return (x, z) => G.get(Math.floor(x / s) + '_' + Math.floor(z / s)) || []; };
const dist = (x, z, [a, b, c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(a + t * u - x, b + t * v - z); };
const cross = ([a, b, c, d], [e, f, g, h]) => { const o = (x, y, z, w, p, q) => (z - x) * (q - y) - (w - y) * (p - x); return o(a, b, c, d, e, f) * o(a, b, c, d, g, h) < 0 && o(e, f, g, h, a, b) * o(e, f, g, h, c, d) < 0; };
const lines = []; for (const t of tiles) { const c = blocks({ ...t.d.bufs, ip: undefined }, t.X, t.Z); for (const k in all) for (const v of c[k]) all[k].push(v); } // fences, walls and nets only
 for (let i = 0; i < all.segs.length; i += 6) lines.push([...all.segs.slice(i, i + 4), 0]); for (let i = 0; i < all.boxes.length; i += 7) { const [x, z, hx, , yaw] = all.boxes.slice(i, i + 5), c = Math.cos(yaw) * hx, s = Math.sin(yaw) * hx; lines.push([x - c, z - s, x + c, z + s, all.boxes[i + 3]]); }

test('the list of models is the one the pipeline numbers them by, and each has two finite shapes', () => {
  assert.deepEqual(NAMES, types); const K = buildKit();
  for (const n of NAMES) { assert.equal(SIZE[n].length, 6); assert.equal(K[n].solid.length, 2); for (const g of [...K[n].solid, K[n].net].filter(Boolean)) { assert.ok(g.index.count > 0, n); assert.ok([...g.attributes.position.array, ...g.attributes.normal.array].every(Number.isFinite), n); } assert.ok(K[n].solid[1].index.count <= K[n].solid[0].index.count, n + ': the far model is the lighter one'); g: for (const v of [SOLID[n]].flat(2)) if (v !== undefined && !Number.isFinite(v)) { assert.fail(n); break g; } }
});
test('tile files are whole: numbers inside the tile, known types, triangles that exist', () => {
  assert.ok(tiles.length > 20); assert.deepEqual(fs.readdirSync(new URL('parks/', DATA)).filter(f => /_.*bin$/.test(f)).length, tiles.length);
  for (const { k, X, Z, d: { meta: m, bufs: b } } of tiles) {
    assert.deepEqual([m.x, m.z], [X + 128, Z + 128], k); if (b.ip) for (let i = 0; i < b.ip.count; i++) { assert.ok(b.it.array[i * 2] < types.length, k); for (const a of [0, 2]) assert.ok(b.ip.array[i * 3 + a] >= -1 && b.ip.array[i * 3 + a] <= 256 * 64 + 1, k); }
    if (b.midx) { let n = 0; for (const v of b.midx.array) n = Math.max(n, v); assert.ok(n < b.mpos.count, k); } if (b.sp) for (const n of ['sy', 'sa', 'sc']) assert.equal(b[n].count, b.sp.count, k);
  }
});
test('the tiles were built from the survey as it stands: after a change run `python pipeline/parks.py build`', () => {
  const dir = new URL('../parks/', import.meta.url), now = {}; for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) now[f] = createHash('sha1').update(fs.readFileSync(new URL(f, dir))).digest('hex').slice(0, 12);
  assert.deepEqual(readJSON('parks/index.json').survey, now);
});
test('every open gate lets a person through', () => {
  const at = grid(lines.map(l => [Math.min(l[0], l[2]) - 1, Math.min(l[1], l[3]) - 1, Math.max(l[0], l[2]) + 1, Math.max(l[1], l[3]) + 1, l])), shut = []; let n = 0;
  for (const { X, Z, d: { bufs: b } } of tiles) if (b.sp) for (let i = 0; i < b.sp.count; i++) {
    if (!(b.sa.array[i * 4 + 2] & 8) || (b.sa.array[i * 4] & 31) >= 16) continue; n++; const [a, c, e, f] = b.sp.array.slice(i * 4, i * 4 + 4), x = X + a / 64, z = Z + c / 64, u = (e - a) / 64, v = (f - c) / 64;
    // the leaf stands at 97 degrees to the opening: turn it back, to one side or the other, and walk through the middle
    const ok = [97, -97].some(w => { const t = w * Math.PI / 180, p = u * Math.cos(t) - v * Math.sin(t), q = u * Math.sin(t) + v * Math.cos(t), L = Math.hypot(p, q); for (let s = -.8; s <= .8; s += .1) { const px = x + p / 2 - q / L * s, pz = z + q / 2 + p / L * s; if (at(px, pz).some(l => dist(px, pz, l[4]) < .28 + l[4][4])) return false; } return true; }); if (!ok) shut.push([x.toFixed(1), z.toFixed(1)].join());
  }
  assert.ok(n > 20); assert.deepEqual(shut, []);
});
test('no fence, wall or net stands across a path people walk or a lane cars drive', async () => {
  const P = await readData('peds.bin'), R = await readData('roads.bin'), at = grid(lines.map(l => l)), bad = new Set(), run = (a, b, c, d) => { const n = Math.ceil(Math.hypot(c - a, d - b) / 6) || 1; for (let i = 0; i <= n; i++) for (const l of at(a + (c - a) * i / n, b + (d - b) * i / n)) if (cross([a, b, c, d], l)) bad.add([(l[0] + l[2]) / 2, (l[1] + l[3]) / 2].map(v => v.toFixed(0)).join()); };
  const p = P.bufs.pts.array, o = P.bufs.po.array; for (let e = 0; e < P.meta.edges; e++) for (let i = o[e]; i < o[e + 1] - 1; i++) run(p[i * 2] / 32, p[i * 2 + 1] / 32, p[i * 2 + 2] / 32, p[i * 2 + 3] / 32);
  const r = R.bufs.pts.array, ro = R.bufs.po.array, g = R.bufs.org.array, s = R.meta.scale; for (let e = 0; e < R.meta.roadLanes; e++) for (let i = ro[e]; i < ro[e + 1] - 1; i++) run(...[0, 1, 2, 3].map(k => r[i * 2 + k] * s + g[e * 2 + (k & 1)]));
  assert.deepEqual([...bad], []);
});
test('nobody is shut in: from both sides of every open gate a way leads to a footway', async () => {
  const S = [], C = .25, R = .28, add = (a, b, c, d, w, house) => S.push([Math.min(a, c) - w - R, Math.min(b, d) - w - R, Math.max(a, c) + w + R, Math.max(b, d) + w + R, [a, b, c, d], w + R, house]);
  for (const t of tiles) { const c = blocks(t.d.bufs, t.X, t.Z), q = c.segs; for (let i = 0; i < q.length; i += 6) if (q[i + 5] - q[i + 4] > .8) add(q[i], q[i + 1], q[i + 2], q[i + 3], 0); for (let i = 0; i < c.boxes.length; i += 7) { const [x, z, hx, hz, a, y0, y1] = c.boxes.slice(i, i + 7), [L, w, b] = hx > hz ? [hx, hz, a] : [hz, hx, a + Math.PI / 2], u = Math.cos(b) * (L - w), v = Math.sin(b) * (L - w); if (y1 - y0 > .8) add(x - u, z - v, x + u, z + v, w); } }
  const near = new Set(), gates = []; for (const { X, Z, k, d: { bufs: b } } of tiles) { near.add(k); if (b.sp) for (let i = 0; i < b.sp.count; i++) if (b.sa.array[i * 4 + 2] & 8 && (b.sa.array[i * 4] & 31) < 16) gates.push([X + b.sp.array[i * 4] / 64, Z + b.sp.array[i * 4 + 1] / 64, X + b.sp.array[i * 4 + 2] / 64, Z + b.sp.array[i * 4 + 3] / 64]); }
  for (const k of readJSON('bldseg/index.json').tiles) if (near.has(k)) { const { meta: m, bufs: b } = await readData(`bldseg/${k}.bin`), q = b.seg.array; for (let i = 0; i < q.length; i += 4) add(q[i] * m.scale + m.x0, q[i + 1] * m.scale + m.z0, q[i + 2] * m.scale + m.x0, q[i + 3] * m.scale + m.z0, 0, true); }
  const at = grid(S, 4), P = await readData('peds.bin'), foot = new Set(), p = P.bufs.pts.array, o = P.bufs.po.array; for (let e = 0; e < P.meta.edges; e++) for (let i = o[e]; i < o[e + 1] - 1; i++) { const [a, b, c, d] = Array.from(p.slice(i * 2, i * 2 + 4), v => v / 32), n = Math.ceil(Math.hypot(c - a, d - b) / C) || 1; for (let s = 0; s <= n; s++) foot.add(Math.floor((a + (c - a) * s / n) / C) * 65536 + Math.floor((b + (d - b) * s / n) / C)); }
  const memo = new Map(), shut = (i, j) => { const k = i * 65536 + j; let v = memo.get(k); if (v === undefined) { const x = (i + .5) * C, z = (j + .5) * C; memo.set(k, v = at(x, z).some(s => dist(x, z, s[4]) < s[5])); } return v; }, free = new Set(), bad = [];
  for (const [x, z, a, b] of gates) for (const t of [97, -97]) for (const s of [-.7, .7]) {
    // the leaf may have swung either way: only where the middle is clear is the opening
    const w = t * Math.PI / 180, u = a - x, v = b - z, e = u * Math.cos(w) - v * Math.sin(w), f = u * Math.sin(w) + v * Math.cos(w), L = Math.hypot(e, f), mx = x + e / 2, mz = z + f / 2, i0 = Math.floor((mx - f / L * s) / C), j0 = Math.floor((mz + e / L * s) / C); if (shut(Math.floor(mx / C), Math.floor(mz / C)) || shut(i0, j0) || at(mx, mz).some(q => q[6] && cross(q[4], [mx, mz, (i0 + .5) * C, (j0 + .5) * C]))) continue; // the last: a house stands there, the survey and the city's outline disagree by a step. The same if the start lies inside its outline
    const x0 = (i0 + .5) * C, z0 = (j0 + .5) * C, Q = [[i0, j0]], seen = new Set([i0 * 65536 + j0]); let ok = false; while (Q.length && seen.size < 1e6) { const [i, j] = Q.pop(), k = i * 65536 + j; if (foot.has(k) || free.has(k)) { ok = true; break; } for (const [g, h] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { const q = g * 65536 + h; if (!seen.has(q) && !shut(g, h)) { seen.add(q); Q.push([g, h]); } } } if (ok) for (const k of seen) free.add(k); else if (!S.reduce((n, [, , , , [a, b, c, d], , h]) => n ^ (h && (b > z0) !== (d > z0) && x0 < (c - a) * (z0 - b) / (d - b) + a), 0)) bad.push(`${mx.toFixed(0)},${mz.toFixed(0)} (${(seen.size * C * C).toFixed(0)} m2)`);
  }
  assert.ok(gates.length > 20); assert.deepEqual([...new Set(bad)], []);
});
