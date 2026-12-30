import fs from 'node:fs';
import test from 'node:test'; import assert from 'node:assert/strict';
import { readJSON } from './data.mjs';

const R = readJSON('roam.json'), W = R.worlds, KEYS = ['n', 'p', 'c', 'k', 's', 'u', 'la', 'lo', 't'];

test('the list of other places names its source, commit and day', () => {
  assert.deepEqual(Object.keys(R), ['source', 'commit', 'date', 'worlds']); assert.equal(R.source, 'https://github.com/ivo/roamhere');
  assert.match(R.commit, /^[0-9a-f]{40}$/); assert.match(R.date, /^\d{4}-\d\d-\d\d$/); assert.ok(W.length > 500, `${W.length} places`);
});

test('every place has the agreed fields and nothing else, so no OpenStreetMap outlines', () => {
  for (const w of W) {
    assert.deepEqual(Object.keys(w), 'ad' in w ? [...KEYS, 'ad'] : KEYS, w.n); if ('ad' in w) assert.equal(w.ad, true, w.n);
    for (const k of ['n', 'p', 's']) { assert.equal(typeof w[k], 'string', w.n); assert.ok(w[k].trim(), `${w.n}: ${k} is empty`); assert.doesNotMatch(w[k], /[<>]/, w.n); }
    assert.ok(w.c.length && w.c.every(c => /^[A-Z]{2}$/.test(c)), w.n); assert.ok(['country', 'region', 'city', 'district', 'campus', 'site'].includes(w.k), w.n);
    assert.ok(Array.isArray(w.t) && w.t.every(t => /^[a-z]+$/.test(t)), w.n);
  }
});

test('coordinates are on the globe', () => { for (const w of W) assert.ok(Number.isFinite(w.la) && Number.isFinite(w.lo) && Math.abs(w.la) <= 90 && Math.abs(w.lo) <= 180, w.n); });

test('links are https, without a login, and each is listed once', () => {
  const seen = new Set();
  for (const w of W) { const u = new URL(w.u); assert.equal(u.protocol, 'https:', w.n); assert.equal(u.username + u.password, '', w.n); assert.ok(!seen.has(u.href), `${w.u} twice`); seen.add(u.href); }
});

test('Open DC is not a destination of its own airport', () => { for (const w of W) { assert.notEqual(w.n, 'Open DC'); assert.doesNotMatch(w.u, /\/open-dc(\/|$)/i); } });

test('places are sorted by name', () => { const by = new Intl.Collator('en'); for (let i = 1; i < W.length; i++) assert.ok(by.compare(W[i - 1].n, W[i].n) <= 0, `${W[i - 1].n} before ${W[i].n}`); });
test('places marked 18+ and projects that have not said yes are left out', () => {
  const W = JSON.parse(fs.readFileSync(new URL('../public/data/roam.json', import.meta.url))).worlds; assert.ok(!W.some(w => /18\+/.test(w.s)));
  for (const u of ['burhanazeem.github.io', 'openmedford.org', 'opennewton.org', 'citizenlee.github.io', 'open-3d-london.maxharrison.me']) assert.ok(!W.some(w => new URL(w.u).hostname === u), u);
});
