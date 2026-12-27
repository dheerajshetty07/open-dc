import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Library of Congress, John Adams Building', lon: -77.002776, lat: 38.888480, front: 270, glow: .35, replaces: ['b1295'], lod: [220, 900],
  clear: [[-64, -37], [-64, 41], [64, 41], [64, -37]], info: 'The 1939 Art Deco annex of the Library of Congress, faced in white Georgia marble, with sculpted bronze doors honouring those who gave humanity the art of writing.' };
const M = '#e4e0d5', M2 = '#d8d3c6', H = 21.6;
/** tall recessed bay: windows stacked over dark metal spandrels */
const stack = (k, o) => {
  const w = o.w, h = o.h; k.mat('glass', '#2b363c').quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]);
  if (k.lod === 2) return; k.solid(false);
  const fl = h / 3;
  for (let i = 0; i < 3; i++) {
    if (i) { k.mat('castiron', '#66706c').box(w, 1.05, .1, 0, i * fl - .55, .05, 'b'); if (k.lod === 0) { k.mat('castiron', '#8d968f'); for (const q of [-.3, 0, .3]) k.at(q * w, i * fl - .02, .11, () => { k.rotZ(Math.PI / 4); k.box(.32, .32, .04, 0, -.16, 0, 'b'); }); } }
    k.mat('paint', '#b7bab4'); for (const x of [-w / 2 + .04, 0, w / 2 - .04]) k.box(.08, fl - (i ? .5 : 0), .07, x, i * fl + (i ? .5 : 0), .06, 'b'); k.box(w, .08, .08, 0, i * fl + fl * .62, .065, 'b');
  }
};
/** one run of facade: n bays across width w */
function run(k, w, n, { ww = 2.3, door = false, z = 0 } = {}) {
  const L = k.lod, o = [], p = w / n;
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * p; if (!door) o.push({ x, y: 2.2, w: ww * .82, h: 2.7, mull: [2, 2] }, { x, y: 7.0, w: ww, h: 10.2, reveal: .4, fill: stack }); if (L < 2) o.push({ x, y: 18.35, w: ww * .68, h: 1.25, mull: [3, 1] }); }
  if (door) for (const x of [-6.4, 0, 6.4]) o.push({ x, y: 7.6, w: x ? 2.7 : 3.6, h: 9.6, reveal: .55, fill: stack });
  k.mat('marble', M).wall(w, H, o, { t: .6, ends: true, top: true });
  if (L < 2) { k.mat('marble', M2); if (!door) k.box(w, .32, .22, 0, 5.85, .11, 'b'); k.box(w, .22, .14, 0, 17.75, .07, 'b'); k.box(w, .3, .2, 0, 20.1, .1, 'b');
    if (L === 0) for (let i = 0; i <= n; i++) { const x = -w / 2 + i * p; if (!door && i > 0 && i < n) { for (const q of [-.28, 0, .28]) k.box(.12, 10.4, .07, x + q, 6.8, .035, 'b'); } } }
}
export function build(k) {
  const L = k.lod;
  // plan of the outer walls (front +z)
  const plan = [[-61.7, 34.8], [-47.2, 34.8], [-47.2, 33.4], [-11.7, 33.4], [-11.7, 34.7], [11.7, 34.7], [11.7, 33.4], [47.2, 33.4], [47.2, 34.8], [61.7, 34.8], [61.7, 20.2], [60.6, 20.2], [60.6, -19.4], [61.7, -19.4], [61.7, -33.9], [47.2, -33.9], [47.2, -33], [12, -33], [12, -34.3], [-12, -34.3], [-12, -33], [-47.2, -33], [-47.2, -33.9], [-61.7, -33.9], [-61.7, -19.4], [-60.6, -19.4], [-60.6, 20.2], [-61.7, 20.2]];
  for (const rear of [0, Math.PI]) k.at(0, 0, 0, rear, () => {
    const z = rear ? -1.1 : 0;
    for (const s of [-1, 1]) { k.at(s * 54.45, 0, 34.8 + z, () => run(k, 14.5, 2, { ww: 2.0 })); k.at(s * 29.45, 0, 33.4 + z * (rear ? .7 : 1), () => run(k, 35.5, 7)); }
    k.at(0, 0, 34.7 + (rear ? -.4 : 0), () => run(k, 23.4, 5, { door: !rear, ww: 2.3 }));
  });
  for (const s of [-1, 1]) k.at(0, 0, 0, s * Math.PI / 2, () => {
    // local x runs along the side; pavilions at both ends
    for (const q of [-1, 1]) { const c = (s > 0 ? -1 : 1) * q; k.at(c * (s > 0 ? 1 : 1) * 27.1 - (s > 0 ? .4 : -.4), 0, 61.7, () => run(k, 14.6, 2, { ww: 2.0 })); }
    k.at(s > 0 ? -.4 : .4, 0, 60.6, () => run(k, 39.6, 8));
  });
  // pink granite plinth, cornice and parapet
  k.mat('granite', '#c3a99c').sweep([[.35, -1.5], [.35, 1.0], [.25, 1.15], [0, 1.2]], plan);
  k.mat('marble', M2).sweep([[0, H - .7], [.18, H - .55], [.18, H - .3], [.42, H - .2], [.42, H + .1], [0, H + .15], [0, H + .55], [-.7, H + .55], [-.7, H - .9]], plan);
  // copper roof behind the parapet, then the set-back book stacks and their roof
  const R = (x, z0, z1) => [[-x, z1], [x, z1], [x, z0], [-x, z0]];
  const slope = (a, ya, b, yb) => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad([a[i][0], ya, a[i][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[i][0], yb, b[i][1]]); } };
  const inner = R(49.3, -22.4, 23.0);
  k.mat('copper', '#8fbcab'); slope(R(59.8, -32.4, 32.9), H - .5, inner, H + 1.3);
  k.mat('marble', M);
  const tier = (x, len, z, ry, n) => k.at(x, H + .4, z, ry, () => k.wall(len, 30.0 - H - .4, L < 2 ? Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * (len - 3) / n, y: 3.2, w: 1.5, h: 3.4, mull: [2, 2] })) : [], { t: .4 }));
  tier(0, 98.6, 23.0, 0, 21); tier(0, 98.6, -22.4, Math.PI, 21); tier(49.3, 45.4, .3, Math.PI / 2, 9); tier(-49.3, 45.4, .3, -Math.PI / 2, 9);
  k.mat('marble', M2).sweep([[0, 29.6], [.3, 29.85], [.3, 30.15], [0, 30.2], [0, 30.55], [-.5, 30.55], [-.5, 29.4]], inner);
  k.mat('copper', '#8fbcab'); slope(R(48.9, -22.0, 22.6), 30.1, R(40, -12, 13), 31.6);
  k.mat('marble', M2); slope(R(40, -12, 13), 31.6, R(39.9, -11.9, 12.9), 32.5);
  k.mat('copper', '#9cc7b6'); slope(R(39.9, -11.9, 12.9), 32.5, R(30, -4, 5), 34.4); k.quad([-30, 34.4, 5], [30, 34.4, 5], [30, 34.4, -4], [-30, 34.4, -4]);
  if (L === 0) { k.mat('copper', '#7aa897'); for (let x = -28; x <= 28; x += 4) k.box(.12, .14, 9, x, 34.4, .5); }
  // west entrance: granite steps, stepped Art Deco surround and bronze doors
  k.at(0, 0, 35.0, () => k.keep(() => { k.mat('granite', '#c3a99c'); k.steps(19, 8, .15, .38); }));
  k.mat('granite', '#c3a99c').box(19, 2.7, .4, 0, -1.5, 34.8);
  for (const [x, w, h] of [[-6.4, 2.7, 4.3], [0, 3.6, 4.9], [6.4, 2.7, 4.3]]) k.at(x, 1.2, 34.7, () => {
    k.mat('paint', '#241d16').box(w, h, .06, 0, 0, .03, 'b');
    k.mat('bronze', '#7a5f36');
    for (const s of [-1, 1]) { k.box(w / 2 - .1, h - .12, .1, s * w / 4, .04, .1, 'b'); if (L === 0) for (let j = 0; j < 3; j++) { const y = .3 + j * (h - .4) / 3; k.mat('bronze', '#59432a').box(w / 2 - .34, (h - .4) / 3 - .2, .05, s * w / 4, y, .17, 'b'); k.mat('bronze', '#a58448'); k.solid(false); k.at(s * w / 4, y + .1, .22, () => { k.scale(1, 1, .4); k.figure(Math.min(1.1, (h - .4) / 3 - .4), 'robe'); }); k.solid(true); } }
    k.mat('marble', M2);
    for (const [a, d] of [[.12, .34], [.42, .22], [.72, .1]]) { for (const s of [-1, 1]) k.box(.3, h + a, d, s * (w / 2 + a), 0, d / 2, 'b'); k.box(w + 2 * a + .3, .3, d, 0, h + a - .06, d / 2, 'b'); }
  });
  if (L === 0) { k.at(0, 7.32, 34.73, () => k.text('THE  LIBRARY  OF  CONGRESS', { size: .34, color: '#8a8477' })); k.at(0, 17.95, 34.86, () => k.text('JOHN  ADAMS  BUILDING', { size: .5, color: '#8a8477' })); }
  for (const s of [-1, 1]) { k.at(s * 10.6, -.3, 37.6, () => { k.mat('granite', '#c3a99c').box(1.6, 2.1, 1.6, 0, -1, 0); k.mat('bronze').cylinder(.1, 2.6, { y: 1.1, seg: 8 }); k.mat('emissive').ellipsoid(.32, .45, .32, { y: 3.95 }); k.mat('bronze').cylinder(.2, .12, { y: 3.6, seg: 8 }); }); k.light(s * 10.6, 0, 38, { r: 14 }); }
}
