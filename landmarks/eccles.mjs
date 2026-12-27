// Marriner S. Eccles Federal Reserve Board Building (Paul Cret, 1937) with the renovation's courtyard infills. Survey frame of refs/eccles (footprint b1494).
import { Kit } from '../src/kit/kit.mjs';
// ---- local helpers
/** wall with openings that simplify with distance */
function wall(k, w, h, o = [], opt = {}) {
  if (k.lod === 2) { k.wall(w, h, [], opt); k.keep(() => { k.mat('paint', '#5a5f62'); for (const q of o) k.quad([q.x - q.w / 2, q.y, .05], [q.x + q.w / 2, q.y, .05], [q.x + q.w / 2, q.y + q.h, .05], [q.x - q.w / 2, q.y + q.h, .05]); }); return; }
  if (k.lod === 1) for (const q of o) if (!q.fill || q.fill === 'glass') { q.fill = 'dark'; q.tint = '#2a333a'; q.reveal = .25; }
  k.wall(w, h, o, opt);
}
/** frame on the facade running a -> b (left to right as seen from outside); fn(length), +z faces out */
function face(k, a, b, fn) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(L)); }
/** n positions spaced p apart, centred on c */
const xs = (n, p, c = 0) => Array.from({ length: n }, (_, i) => c + (i - (n - 1) / 2) * p);
const flat = (k, outline, y) => k.prism(outline, y - .1, y, { walls: false });
const R = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const col = (k, o) => k.lod === 2 ? k.box(o.r * 1.6, o.h, o.r * 1.6, 0, 0, 0, 'd') : k.column(o);
export const meta = { name: 'Federal Reserve (Eccles Building)', x: -924.9, z: -368.0, front: 180, replaces: ['b1494'], glow: 0.55, lod: [220, 800],
  info: 'The Marriner S. Eccles Building, designed by Paul Cret and opened in 1937, is where the Federal Reserve Board sets interest rates.' };
const M = '#efece3', M2 = '#e4e0d4', TR = '#f3f0e8', BR = '#2a2a26', CX = 8.65;
const win = (x, y, w, h, extra = {}) => ({ x, y, w, h, reveal: .45, frame: { mat: 'iron', tint: BR, w: .1 }, ...extra });
export function build(k) {
  const L = k.lod;
  // parapet coping and cornice round a flat-roofed block
  const cap = (outline, y) => { k.mat('marble', TR).sweep([[.02, y - .9], [.32, y - .75], [.34, y - .45], [.14, y - .4], [.14, y + .15], [-.45, y + .15], [-.45, y - .4]], outline); k.mat('roof'); flat(k, outline, y - .45); };
  // ---- a wing facade: tall two-storey windows below, small square windows above
  const wing = (len, n, pitch) => {
    const o = xs(n, pitch).flatMap(x => [win(x, 3.4, 1.7, 9.8, { mull: [2, 6] }), win(x, 16, 1.45, 1.55, { mull: [2, 2] }), win(x, .6, 1.5, 1.4, { mull: [2, 1] })]);
    k.mat('marble', M); wall(k, len, 19.2, o);
    if (L === 2) return;
    k.mat('marble', TR).solid(false); k.box(len, .28, .34, 0, 14.25, .17, 'b'); k.box(len, .2, .22, 0, 13.6, .11, 'b'); k.box(len, .25, .26, 0, 2.55, .13, 'b'); k.box(len, .3, .2, 0, 17.85, .1, 'b');
    if (!L) k.trims(o.filter(q => q.h > 5), { mat: 'marble', tint: TR, w: .12, d: .07 });
    k.solid(true);
  };
  const plain = (len, h, n, rows) => { const p = len / (n + .4); const o = xs(n, p).flatMap(x => rows.map(([y, hh]) => win(x, y, 1.6, hh, { mull: [2, hh > 4 ? 5 : 2] }))); k.mat('marble', M); wall(k, len, h, o); };
  // ---- front wings (x -44.4..-3.4 and 20.7..61.8)
  for (const [x0, x1] of [[-44.4, -3.4], [20.7, 61.8]]) {
    const west = x0 < 0;
    face(k, [x0, 4.8], [x1, 4.8], l => wing(l, 9, 4.15));
    if (west) face(k, [x0, -17.3], [x0, 4.8], l => wing(l, 5, 4.1)); else face(k, [x1, 4.8], [x1, -17.3], l => wing(l, 5, 4.1));
    face(k, [x1, -17.3], [x0, -17.3], l => plain(l, 19.2, 9, [[4, 8.6], [16, 1.6]]));
    cap(R(x0, x1, -17.3, 4.8), 19.6);
  }
  // ---- rear wings along C Street
  face(k, [62.1, -62], [-44.3, -62], l => plain(l, 19.2, 25, [[1, 2.2], [4.2, 8.6], [16, 1.6]]));
  for (const [x0, x1] of [[-44.3, -6.8], [24.2, 62.1]]) {
    if (x0 < 0) face(k, [x0, -62], [x0, -39.6], l => plain(l, 19.2, 5, [[4.2, 8.6], [16, 1.6]])); else face(k, [x1, -39.6], [x1, -62], l => plain(l, 19.2, 5, [[4.2, 8.6], [16, 1.6]]));
    face(k, [x0, -41.5], [x1, -41.5], l => plain(l, 19.2, 7, [[4.2, 8.6], [16, 1.6]]));
    cap(R(x0, x1, -62, -41.5), 19.6);
  }
  k.mat('marble', M); face(k, [-6.8, -62], [-6.8, -41.5], l => wall(k, l, 19.2)); face(k, [24.2, -41.5], [24.2, -62], l => wall(k, l, 19.2));
  cap(R(-6.8, 24.2, -62, -48), 19.6);
  // ---- central spine (taller) running back from the portico block
  for (const [a, b] of [[[-3.6, -42], [-3.6, -15]], [[20.8, -15], [20.8, -42]]]) face(k, a, b, l => { k.mat('marble', M); wall(k, l, 26, xs(6, 4.1).map(x => win(x, 21.2, 1.5, 2.6))); });
  k.mat('marble', M); face(k, [20.8, -42], [-3.6, -42], l => wall(k, l, 26, xs(5, 4.4).map(x => win(x, 21.2, 1.5, 2.6))));
  face(k, [-6.8, -48], [24.2, -48], l => { k.mat('marble', M); wall(k, l, 19.2); });
  face(k, [-3.6, -15], [20.8, -15], l => { k.mat('marble', M); wall(k, l, 26); });
  cap(R(-3.6, 20.8, -42, -15), 26.5); cap(R(-6.8, 24.2, -48, -42), 19.6);
  // ---- renovation: glazed courtyard additions, set back inside the H
  for (const [x0, x1, z0, z1, side] of [[-41, -3.6, -41.5, -17.3, -1], [20.8, 58, -41.5, -17.3, 1]]) {
    const xe = side < 0 ? x0 : x1;
    const glaze = l => { const n = Math.round(l / 2.4), p = l / n; k.mat('glass', '#5b7079'); wall(k, l, 17); if (L === 2) return; k.mat('paint', '#c9c8c2').solid(false); for (let i = 0; i <= n; i++) k.box(.12, 17, .18, -l / 2 + i * p, 0, .05, 'bd'); for (let y = 4.2; y < 17; y += 4.2) k.box(l, .45, .14, 0, y, .04, 'b'); k.solid(true); };
    face(k, side < 0 ? [xe, z0] : [xe, z1], side < 0 ? [xe, z1] : [xe, z0], glaze);
    k.mat('glass', '#8ba3ab'); const mz = (z0 + z1) / 2; k.quad([x0, 17, z1], [x1, 17, z1], [x1, 18.6, mz], [x0, 18.6, mz]); k.quad([x0, 18.6, mz], [x1, 18.6, mz], [x1, 17, z0], [x0, 17, z0]); k.tri([x0, 17, z0], [x0, 17, z1], [x0, 18.6, mz]); k.tri([x1, 17, z1], [x1, 17, z0], [x1, 18.6, mz]);
    if (L < 2) { k.mat('paint', '#c9c8c2').solid(false); for (let x = x0 + .1; x <= x1; x += 2.4) { k.tube([[x, 17.02, z1], [x, 18.65, mz], [x, 17.02, z0]], .06, 5); } k.solid(true); }
  }
  // roof penthouses (set back)
  for (const [x, z, w, d] of [[-22, -52, 26, 12], [42, -52, 28, 12], [-24, -6, 30, 12], [41, -6, 30, 12]]) { k.mat('paint', '#b9bcbc').box(w, 1.6, d, x, 19.1, z, 'd'); k.mat('roof', '#8e9294').box(w + .4, .18, d + .4, x, 20.7, z); }
  // ---- central pavilion: attic block, three tall windows behind four square piers
  const FZ = 7;
  face(k, [-3.4, FZ], [20.7, FZ], l => {
    const o = [-6, 0, 6].map(x => win(x, x ? 3.6 : 9, 2.7, x ? 13.6 : 8.2, { mull: [3, x ? 9 : 5], reveal: .6 }));
    o.push({ x: 0, y: 2.6, w: 2.5, h: 4.4, fill: 'door', reveal: .7, mull: [2, 3] });
    k.mat('marble', M); wall(k, l, 28, o);
    if (L < 2) {
      k.mat('marble', TR).solid(false); k.trims(o.slice(0, 3), { mat: 'marble', tint: TR, w: .18, d: .12 });
      k.box(3.4, .35, .5, 0, 7.15, .25, 'b'); k.at(0, 7.5, 0, () => k.pediment(3.6, .85, .55, { rake: .16 }));
      k.box(.18, 4.5, .25, -1.45, 2.6, .12, 'b'); k.box(.18, 4.5, .25, 1.45, 2.6, .12, 'b');
      k.mat('iron'); if (!L) for (const x of [-6, 6]) for (let i = -2; i <= 2; i++) k.box(.07, 13.6, .08, x + i * .44, 3.6, -.42, 'b');
      k.solid(true);
    }
  });
  face(k, [-3.4, -15], [-3.4, FZ], l => { k.mat('marble', M); wall(k, l, 28, [win(8, 21.6, 1.5, 2.6)]); });
  face(k, [20.7, FZ], [20.7, -15], l => { k.mat('marble', M); wall(k, l, 28, [win(-8, 21.6, 1.5, 2.6)]); });
  face(k, [20.7, -15], [-3.4, -15], l => { k.mat('marble', M); wall(k, l, 28); });
  k.mat('marble', TR).sweep([[.02, 27.5], [.35, 27.7], [.35, 28.2], [.15, 28.25], [.15, 28.7], [-.5, 28.7], [-.5, 27.5]], R(-3.4, 20.7, -15, FZ)); k.mat('roof'); flat(k, R(-3.4, 20.7, -15, FZ), 28.1);
  k.mat('marble', M).box(17, .9, 8, CX, 28.1, 1, 'd'); k.mat('marble', TR).box(17.5, .2, 8.5, CX, 29, 1);
  // ---- the frontispiece: four piers, entablature, shallow cornice
  k.mat('marble', TR);
  for (const x of [-9, -3, 3, 9]) { const px = CX + x; k.box(2.3, .5, 2.2, px, 2.5, FZ + 1); k.box(1.75, 14.6, 1.6, px, 3, FZ + .85); if (!L) { k.solid(false); for (const dx of [-.55, -.18, .19, .56]) k.box(.2, 13.6, .06, px + dx, 3.3, FZ + 1.67, 'bd'); k.solid(true); } k.box(2.05, .35, 1.9, px, 17.6, FZ + .9); k.box(2.3, .4, 2.1, px, 17.95, FZ + .95); }
  k.box(20.4, 1.5, 2.1, CX, 18.35, FZ + 1); k.box(20.2, 1.5, 1.95, CX, 19.85, FZ + .95); k.box(21, .3, 2.45, CX, 21.35, FZ + 1.1); k.box(21.5, .25, 2.7, CX, 21.65, FZ + 1.2);
  // eagle on the attic (carved marble, wings spread and drooping)
  if (L < 2) k.at(CX, 22.8, FZ + .15, () => { k.scale(1.4); k.mat('marble', '#c9c3b2').solid(false); k.box(1.1, .35, .5, 0, 0, .2); k.limb([0, .6, .25], [0, 1.7, .3], .42, .34); k.ellipsoid(.22, .26, .3, { y: 2.2, z: .34, seg: 10 }); k.limb([0, 2.15, .5], [.3, 2.05, .62], .09, .04, 6); for (const s of [1, -1]) { k.limb([s * .2, 1.7, .2], [s * 1.0, 2.25, .2], .24, .17, 8); k.limb([s * 1.0, 2.25, .2], [s * 1.45, 1.75, .18], .18, .08, 8); for (let i = 0; i < 4; i++) k.limb([s * (.35 + i * .27), 1.75 + i * .1, .18], [s * (.45 + i * .3), .7 + i * .2, .16], .14, .05, 6); k.limb([s * .2, .7, .3], [s * .34, .35, .4], .14, .09, 6); } k.solid(true); });
  // ---- terrace, steps and base
  k.mat('granite', '#b9b6ad'); for (const [a, b] of [[[-44.4, 5], [-3.4, 5]], [[20.7, 5], [61.8, 5]]]) face(k, a, b, l => k.box(l, 2.1, .3, 0, -1.5, 0, 'bd'));
  k.mat('marble', M2).box(24.1, 4, 1.9, CX, -1.5, FZ + .9, 'd');
  k.at(CX, 0, FZ + 1.9, () => k.steps(15, 15, .167, .32));
  for (const s of [1, -1]) { k.mat('marble', M2).box(4.4, 3.2, 4.4, CX + s * 9.8, -1.5, FZ + 4); k.mat('marble', TR).box(4.7, .25, 4.7, CX + s * 9.8, 1.7, FZ + 4); if (L < 2) { k.at(CX + s * 8, 2.5, FZ + 2.6, () => { k.mat('iron').cylinder(.09, 2, { seg: 8 }); k.mat('emissive').box(.4, .55, .4, 0, 2, 0); }); k.light(CX + s * 8, 0, FZ + 8, { r: 12 }); } }
  
  k.at(CX, 29.2, 1, () => k.flag(10, { w: 3 }));
}
