import test from 'node:test'; import assert from 'node:assert/strict'; import { Kit } from '../src/kit/kit.mjs';

// Signed volume of a closed mesh. Positive only when the triangles face out.
const volume = ({ P }) => { let v = 0; for (let i = 0; i < P.length; i += 9) { const [a, b, c, d, e, f, g, h, j] = P.slice(i, i + 9); v += a * (e * j - f * h) - b * (d * j - f * g) + c * (d * h - e * g); } return v / 6; };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test('a box is closed, faces out and stands on y', () => {
  const k = new Kit(); k.box(2, 3, 4, 10, 1, 0); near(volume(k), 24); const y = k.P.filter((_, i) => i % 3 === 1); assert.equal(Math.min(...y), 1); assert.equal(Math.max(...y), 4);
});
test('a mirrored box still faces out', () => { const k = new Kit(); k.push().scale(-1, 1, 1).box(2, 3, 4).pop(); near(volume(k), 24); });
test('a prism leaves its hole open', () => {
  for (const ring of [Kit.rect(10, 10), Kit.rect(10, 10).reverse()]) { const k = new Kit(); k.prism(ring, 0, 3, { bottom: true, holes: [Kit.rect(4, 4)] }); near(volume(k), (100 - 16) * 3); }
});
test('at() moves, turns and puts the frame back', () => {
  const k = new Kit(); k.at(5, 0, 0, Math.PI / 2, () => k.tri([0, 0, 1], [1, 0, 1], [0, 1, 1])); near(k.P[0], 6); near(k.P[2], 0); assert.equal(k.st.length, 0); near(k.m.elements[12], 0);
});
test('an unknown material is an error', () => assert.throws(() => new Kit().mat('marbel'), /unknown material marbel/));
