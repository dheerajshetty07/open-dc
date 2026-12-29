// Every file in landmarks/ must build, and its baked files must be in public/data. Lowest detail only: all three take minutes.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Kit } from '../src/kit/kit.mjs'; import { XMAX, XMIN, ZMAX, ZMIN, ll } from '../src/core/frame.js'; import { DATA, readJSON } from './data.mjs';

const DIR = new URL('../landmarks/', import.meta.url), baked = new Set(readJSON('landmarks/index.json').map(m => m.id));
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.mjs') && f[0] !== '_')) test(f, async () => {
  const id = f.slice(0, -4), { meta: M, build } = await import(new URL(f, DIR)); assert.ok(M?.name, 'meta.name is missing');
  const [x, z] = M.x !== undefined ? [M.x, M.z] : ll(M.lon, M.lat); assert.ok(x > XMIN && x < XMAX && z > ZMIN && z < ZMAX, `outside the map: ${x}, ${z}`);
  const k = new Kit({ lod: 2 }); k.glow(M.glow ?? 0); await build(k);
  assert.ok(k.P.length, 'draws nothing'); assert.ok(k.P.every(Number.isFinite), 'NaN vertex'); assert.equal(k.st.length, 0, 'unbalanced push/pop');
  const fix = `run: node tools/bake.mjs ${id}`; assert.ok(baked.has(id), `not in index.json, ${fix}`); for (const e of ['0', '1', '2', 'c']) assert.ok(fs.existsSync(new URL(`landmarks/${id}.${e}.bin`, DATA)), `${id}.${e}.bin is missing, ${fix}`);
});
