import test from 'node:test'; import assert from 'node:assert/strict';
import { advance, dayType, service } from '../src/core/service.js'; import { G } from '../src/core/shading.js';

const DAYS = [
  ['2027-01-13', 'wk', null], ['2027-01-09', 'sa', null], ['2027-01-10', 'su', null],
  ['2027-01-01', 'su', "New Year's Day"], ['2027-01-18', 'sa', 'Martin Luther King Jr. Day'], ['2027-05-31', 'su', 'Memorial Day'], ['2027-05-24', 'wk', null],
  ['2027-07-05', 'su', 'Independence Day'], // 4 July 2027 is a Sunday
  ['2026-07-03', 'su', 'Independence Day'], // 4 July 2026 is a Saturday
  ['2026-11-26', 'su', 'Thanksgiving Day'], ['2026-12-25', 'su', 'Christmas Day'],
];
for (const [date, day, hol] of DAYS) test(`${date} runs the ${day} timetable`, () => { const d = dayType(date); assert.equal(d.day, day); assert.equal(d.hol, hol); });

const app = (date, hour) => ({ timeSpeed: 0, params: new URLSearchParams({ date }), sky: { hour, setTime(h) { this.hour = h; } } });

test('the clock steps to the next date at midnight', () => {
  const a = app('2026-12-31', 23.5), c = service(a); assert.deepEqual([c.date, c.day, c.next], ['2026-12-31', 'wk', 'su']);
  G.uTime.value += 1810; service(a);
  assert.deepEqual([c.date, c.day, c.hol, c.prev], ['2027-01-01', 'su', "New Year's Day", 'wk']); assert.ok(Math.abs(c.t - 10) < 1e-6);
});

test('fast forward moves the clock and marks positions as out of date', () => {
  const a = app('2027-01-13', 8), c = service(a), e = c.epoch; advance(a, 90); assert.equal(c.t, 8 * 3600 + 90); assert.equal(c.epoch, e + 1);
  advance(a, 0); assert.equal(c.epoch, e + 1);
});
