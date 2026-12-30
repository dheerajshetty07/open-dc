import test from 'node:test'; import assert from 'node:assert/strict';
import { bearing, placeName, reportUrl, photoUrl, noPhoto } from '../src/ui/spot.js';

const D2R = Math.PI / 180, HASH = '#@38.90990,-77.04340,150,14.00,spring,clear,fly,120';

test('a bearing is a whole number from 0 to 359', () => {
  for (const [deg, want] of [[0, 0], [359.4, 359], [359.6, 0], [360, 0], [-.4, 0], [-90, 270], [-359.6, 0], [725, 5], [-725, 355]]) assert.equal(String(bearing(deg * D2R)), String(want), `${deg} degrees`);
});

test('a report keeps the whole link and the place, and points at the public site from any copy', () => {
  for (const from of ['https://gregmiller00.github.io/open-dc/', 'http://127.0.0.1:8080/', 'https://someone.github.io/fork/index.html']) {
    const u = new URL(reportUrl('F & G Streets #1', from + HASH)); assert.equal(u.hash, ''); assert.deepEqual([...u.searchParams.keys()], ['title', 'body']);
    assert.equal(u.searchParams.get('title'), 'Mistake near F & G Streets #1'); assert.equal(u.searchParams.get('body').split('\n')[0], 'Where: https://gregmiller00.github.io/open-dc/' + HASH);
  }
});

test('a street photo has the position and a heading Google accepts', () => {
  const q = new URL(photoUrl(38.9099, -77.0434, -.3 * D2R)).searchParams; assert.equal(q.get('viewpoint'), '38.90990,-77.04340'); assert.equal(q.get('heading'), '0'); assert.equal(q.get('map_action'), 'pano');
});

test('a street photo is offered at street level only, and otherwise the reason says what to do', () => {
  const at = o => noPhoto({ mode: 'walk', metro: false, indoors: () => false, water: 0, y: 10, top: 10, street: { d: 8, y: 10, road: true }, ...o }), deck = { d: 4, y: 13, road: true };
  assert.equal(at({}), '', 'on a street'); assert.equal(at({ mode: 'car' }), '', 'in a car'); assert.equal(at({ y: 13, top: 13, street: deck }), '', 'on a bridge deck');
  for (const [name, o] of Object.entries({
    'in the water under the deck': { y: .2, top: 13, water: 2.6, street: deck }, 'on land under the deck': { y: 4, top: 13, street: deck }, 'beside the deck': { y: .2, top: .2, street: deck },
    'far from any street': { street: null }, 'in the middle of the Mall': { street: { d: 80, y: 10, road: true } }, 'above a road tunnel': { street: { d: 5, y: 10, road: false } },
  })) assert.match(at(o), /^Move closer/, name);
  assert.match(at({ metro: true, street: null }), /^Go outside/, 'in a station'); assert.match(at({ indoors: () => true }), /^Go outside/, 'in a building'); assert.match(at({ mode: 'fly' }), /^Land near/, 'in the drone');
  let casts = 0; const indoors = () => { casts++; return false; }; at({ indoors, street: null }); at({ indoors, mode: 'fly' }); at({ indoors, metro: true }); assert.equal(casts, 0, 'no rays when a cheap test already says no');
});

test('a place reads as one name', () => {
  assert.equal(placeName({ a: '18th Street NW', b: 'near Q Street' }), '18th Street NW and Q Street'); assert.equal(placeName({ a: 'M Street NW', b: 'at Nearby Alley' }), 'M Street NW and Nearby Alley'); assert.equal(placeName({ a: 'E Street SW', b: 'near E Street' }), 'E Street SW'); assert.equal(placeName({ a: 'Potomac River', b: '' }), 'Potomac River');
});
