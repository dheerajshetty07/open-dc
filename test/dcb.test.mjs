import test from 'node:test'; import assert from 'node:assert/strict'; import { gzipSync } from 'node:zlib';
import { encodeDCB, gunzip, parseDCB } from '../src/core/dcb.js';
import { readData } from './data.mjs';

test('encode then parse gives the same arrays and meta', () => {
  const pos = Int16Array.from([1, -2, 32767, -32768, 5, 6]), idx = Uint32Array.from([0, 1, 70000]), nrm = Int8Array.from([127, -127, 0]);
  const { meta, bufs } = parseDCB(encodeDCB({ name: 'Café', scale: .5 }, { pos: [pos, 3], nrm: [nrm, 3, true], idx: [idx, 1] }).buffer);
  assert.deepEqual(meta, { name: 'Café', scale: .5 });
  assert.deepEqual(bufs.pos, { array: pos, itemSize: 3, count: 2, normalized: false });
  assert.deepEqual(bufs.nrm, { array: nrm, itemSize: 3, count: 1, normalized: true });
  assert.deepEqual(bufs.idx.array, idx);
});

test('gunzip unpacks gzip and passes plain data through', async () => {
  const plain = encodeDCB({}, { a: [Uint8Array.from([1, 2, 3]), 1] }), z = gzipSync(plain);
  const zipped = z.buffer.slice(z.byteOffset, z.byteOffset + z.byteLength);
  assert.deepEqual(new Uint8Array(await gunzip(zipped)), plain);
  assert.equal(await gunzip(plain.buffer), plain.buffer);
});

test('parse refuses a file that is not DCB', () => assert.throws(() => parseDCB(new ArrayBuffer(16)), /not DCB/));

test('reads a file written by pipeline/dcb.py', async () => {
  const { meta, bufs } = await readData('buses.bin');
  assert.equal(bufs.org.count, meta.runs);
  assert.equal(bufs.xy.itemSize, 2);
  assert.equal(bufs.y.count, bufs.xy.count);
});
