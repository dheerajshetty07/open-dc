import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
const src = (function all(d) { return fs.readdirSync(new URL(d, root), { withFileTypes: true }).map(f => f.isDirectory() ? all(d + f.name + '/') : /\.m?js$/.test(f.name) ? read(d + f.name) : '').join('\n'); })('src/');

test('every file fetched ahead exists and is one the game asks for', () => {
  const L = [...read('index.html').matchAll(/<link rel="preload" as="(\w+)" href="([^"]+)" crossorigin/g)]; assert.ok(L.length > 20); assert.equal(new Set(L.map(l => l[2])).size, L.length);
  for (const [, as, f] of L) {
    assert.ok(fs.existsSync(new URL('public/' + f, root)), f); assert.equal(as, f.endsWith('.webp') ? 'image' : 'fetch', f);
    const dir = f.match(/^data\/(\w+)\/index\.json$/)?.[1], base = f.split('/').pop(), stem = base.replace(/\.\w+$/, '');
    assert.ok(src.includes(f) || src.includes(`'${base}'`) || src.includes(stem) && f === 'data/bldrec.bin' || dir && src.includes(`dir: '${dir}'`) || f === 'data/bld/index.json' && src.includes("dir: 'bld' + sfx"), 'nothing in src/ loads ' + f);
  }
});
