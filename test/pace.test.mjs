import test from 'node:test'; import assert from 'node:assert/strict';
const on = {}; globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } }; globalThis.addEventListener = (e, f) => { on[e] = f; }; globalThis.document = { hasFocus: () => focus }; let focus = true;
const { Pace, slow } = await import('../src/core/pace.js');
const play = { saver: false, focus: true, open: null, mode: 'walk', idle: 0 };

test('slow only when nobody is looking closely', () => {
  for (const [o, want] of [[{}, false], [{ focus: false }, true], [{ open: 'map' }, true], [{ open: 'pass' }, true], [{ open: 'set' }, true], [{ open: 'day' }, false], [{ open: 'photo' }, false], [{ idle: 29 }, false], [{ idle: 31 }, true], [{ idle: 999, mode: 'ride' }, false], [{ focus: false, mode: 'ride' }, true], [{ saver: true }, true]]) assert.equal(slow({ ...play, ...o }), want, JSON.stringify(o));
});
test('30 frames a second on any screen, never under 20', () => {
  const app = { input: { move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, keys: new Set() }, player: { mode: 'walk' } }, P = new Pace(app);
  const count = (hz, from = 1e6) => { let n = 0; for (let k = 0; k < hz * 10; k++) n += P.due(from + k * 1000 / hz + (k % 3 - 1) * .8); return n / 10; };
  P.touched = 1e6; focus = true; assert.equal(count(60), 60);
  focus = false; for (const hz of [30, 50, 60, 75, 90, 120, 144, 240]) { const n = count(hz, 2e6 + hz * 1e5); assert.ok(n > 24 && n < 33.5, `${hz} Hz: ${n}`); } focus = true;
  P.touched = 0; assert.ok(count(60, 9e7) < 31, 'idle'); app.input.keys.add('KeyW'); assert.equal(count(60, 9.1e7), 60, 'a held key counts as playing'); app.input.keys.clear();
  P.touched = 0; P.due(9.14e7); assert.equal(P.due(9.14e7 + 17), false); P.last = -1e9; assert.equal(P.due(9.14e7 + 18), true, 'App.resize() asks for the next refresh');
  P.touched = 9.15e7; P.saver = true; assert.ok(count(60, 9.15e7) < 31); assert.ok(P.slow && P.held, 'playing with Save battery'); app.ui = { open: 'map' }; count(60, 9.16e7); assert.ok(P.slow && !P.held, 'map over the game'); app.ui = null; P.saver = false;
  P.touched = 0; app.booting = true; assert.equal(count(60, 9.2e7), 60, 'loading'); app.booting = false;
});
