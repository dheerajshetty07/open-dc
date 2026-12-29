import test from 'node:test'; import assert from 'node:assert/strict';
import { Timetable, clockText } from '../src/models/metrotime.js'; import { readData, readJSON } from './data.mjs';

const J = readJSON('metro.json'), { meta } = await readData('metro.bin');
const make = date => { const T = new Timetable(J.tt, J.services.map((s, i) => ({ ...s, i })), meta.step); T.set(date); return T; };

test('trains arrive in the minute WMATA publishes', () => {
  const T = make('2027-01-13'); let n = 0;
  for (const [v, K] of T.table(0)) for (const k of K) for (let i = v.first; i <= v.last; i++) { if (v.arr[i] < 0) continue; const at = k * 60 + v.arr[i], pub = (Math.floor(k + 1e-6) + v.m[i - v.a]) * 60; n++; if (at < pub || at >= pub + 60) assert.fail(`${v.line} to ${v.dest}, ${v.stops[i][1]}: ${clockText(pub)} published, ${(at - pub).toFixed(0)} s off`); }
  assert.ok(n > 1000, `${n} arrivals`);
});

test('the board lists the next trains, soonest first', () => {
  const t = 8 * 3600, q = make('2027-01-13').next('A01', t, 6); assert.equal(q.length, 6);
  assert.deepEqual(q.map(x => x.sec), q.map(x => x.sec).sort((a, b) => a - b)); for (const x of q) { assert.equal(x.line, 'RD'); assert.ok(x.sec < 1800); assert.equal(Math.floor((t + x.sec) / 60), x.at); }
});

test('holidays after the published dates use the right table', () => {
  const key = d => make(d).key(0), W = J.tt.week;
  assert.equal(key('2027-03-10'), W.mon); assert.equal(key('2027-03-12'), W.fri); assert.equal(key('2027-03-13'), W.sat); assert.equal(key('2027-03-14'), W.sun); assert.equal(key('2027-05-31'), W.sun); assert.equal(key('2027-11-25'), W.hol);
});

test('clock times', () => { for (const [s, x] of [[0, '12:00 AM'], [43200, '12:00 PM'], [86399, '11:59 PM'], [90060, '1:01 AM'], [-60, '11:59 PM']]) assert.equal(clockText(s), x); });
