// Federal Trade Commission (Apex Building, 1938): limestone trapezoid with a rounded Ionic east end and Michael Lantz's "Man Controlling Trade". Survey frame of refs/ftc (footprint b2035).
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Federal Trade Commission', x: 1269.9, z: -378.3, front: 90, replaces: ['b2035'], glow: 0.5, lod: [220, 800],
  info: 'The Apex Building at the tip of Federal Triangle, opened in 1938, guarded by two statues called Man Controlling Trade.' };
const STONE = '#d2c8b0', BASE = '#c3b89f', TRIM = '#dbd2bc', TILE = '#a8553a', C = [-42.8, -6.4], R = 14.2;
const ARC = [[-56.1, -4.9], [-55.9, -3], [-54.5, .5], [-52.9, 3], [-49.3, 5.8], [-45.9, 7.4], [-43.7, 7.9], [-39.6, 7.5], [-35.8, 5.9], [-32.5, 3.5], [-29.6, -.5]];
const SIDES = [[[-28.3, -.1], [.8, -82.3]], [[.8, -82.3], [-6.2, -92]], [[-6.2, -92], [-57.7, -92]], [[-57.7, -92], [-57.7, -4.9]]];
const OUT = [...ARC, [-28.3, -.1], [.8, -82.3], [-6.2, -92], [-57.7, -92], [-57.7, -4.9]];
const COURT = [[-20.2, -70.8], [-43.4, -70.7], [-43.3, -38.1], [-30.5, -35.9], [-20.5, -64.2]];
/** wall with windows that simplify with distance */
function W(k, w, h, o = [], opt = {}, court = false) {
  if (k.lod === 2) { k.wall(w, h, [], opt); k.keep(() => { k.mat('paint', '#565a5c'); const rows = new Map(); for (const q of o) rows.set(q.y, q); for (const q of rows.values()) if (w > 6) k.quad([-w * .45, q.y, .04], [w * .45, q.y, .04], [w * .45, q.y + q.h * .5, .04], [-w * .45, q.y + q.h * .5, .04]); }); return; }
  for (const q of o) if (!q.fill || q.fill === 'glass') { if (court || k.lod === 1) { q.fill = 'dark'; q.tint = '#27313a'; q.reveal = .25; } else q.mull = q.mull || [2, 2]; }
  k.wall(w, h, o, opt);
}
const col = (k, o) => k.lod === 2 ? k.box(o.r * 1.6, o.h, o.r * 1.6, 0, 0, 0, 'ud') : k.column(o);

function edges(pts, fn) { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .3) continue; fn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), L, a, b); } }

function facade(k, L, { court = false, entry = false } = {}) {
  const n = Math.max(1, Math.round(L / 4.6)), s = L / n, w = Math.min(1.9, s * .46);
  const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * s), door = x => entry && Math.abs(x) < s * 1.1;
  const base = xs.flatMap(x => door(x) ? [{ x, y: .5, w: 2.4, h: 5.6, fill: 'door', reveal: .8 }] : [{ x, y: 1.6, w, h: 3.6 }, { x, y: 6.4, w, h: 2.3 }]);
  const up = xs.flatMap(x => [{ x, y: 1.4, w, h: 3.6 }, { x, y: 6.4, w, h: 3.4 }, { x, y: 11.2, w, h: 2.8 }]).filter(o => !(entry && Math.abs(o.x) < s * 1.1 && o.y < 5));
  k.mat('rusticated', BASE); W(k, L, 10, base, {}, court);
  k.mat('limestone', STONE).at(0, 10, 0, () => { W(k, L, 17.4, up, {}, court); if (!k.lod && !court) k.trims(up, { mat: 'limestone', tint: TRIM, w: .14 }); });
  k.mat('limestone', STONE).at(0, 27.4, 0, () => W(k, L, 4.6, xs.map(x => ({ x, y: 1.2, w: w * .85, h: 2 })), {}, court));
  if (court || k.lod === 2) return;
  k.mat('limestone', TRIM).solid(false); k.box(L, .5, .4, 0, 9.7, .1, 'b'); k.box(L, 1, .3, 0, 0, .05, 'bd'); k.mat('granite').box(L, 1.5, .3, 0, -1.5, .05, 'b');
  if (entry) { // relief panel, name and lamps over the doors
    k.mat('limestone', '#c9bfa6').box(s * 2.4, 4.4, .25, 0, 10.6, .12, 'b'); if (!k.lod) for (let i = -2; i <= 2; i++) k.at(i * 1.5, 11, .3, 0, () => k.figure(3 - Math.abs(i) * .25, i ? 'walk' : 'raise'));
    k.mat('limestone', TRIM).box(s * 2.8, 2.2, .5, 0, 7.4, .2, 'b'); k.at(0, 8.5, .47, () => k.text('FEDERAL TRADE COMMISSION', { size: .55, color: '#575040' }));
    for (const x of [-s * 1.4, s * 1.4]) { k.mat('iron').box(.5, .12, .6, x, 3.4, .3); k.mat('emissive').box(.4, .9, .4, x, 3.5, .4); k.light(x, 0, 2.5, { r: 9 }); }
    k.mat('granite').steps(s * 2.8, 4, .14, .34);
  }
  k.solid(true);
}
const cornice = (k, path, closed = true) => { k.mat('limestone', TRIM).sweep([[.05, 24.6], [.3, 24.7], [.3, 25.6], [.45, 25.7], [.35, 26.4], [1.05, 26.8], [1.1, 27.3], [.05, 27.6]], path, { closed }); k.sweep([[0, 31.6], [.55, 31.9], [.6, 32.4], [-.6, 32.5]], path, { closed }); };
/** Man Controlling Trade: a straining workman hauling on a rearing draught horse; the horse heads towards +x */
function horseGroup(k) {
  if (k.lod > 1) { k.mat('limestone', '#cfc7b4').box(4.6, 3.4, 1.6); return; }
  k.mat('limestone', '#d6cfbc').solid(false);
  k.box(6, .45, 2.3, 0, 0, 0);
  k.ellipsoid(1.05, .95, .8, { x: -1.25, y: 2.0, seg: 14 }); k.ellipsoid(.95, 1.15, .78, { x: .35, y: 2.35, seg: 14 }); k.limb([-1.3, 2.05, 0], [.3, 2.25, 0], .82, .8, 14);
  k.limb([.55, 2.8, 0], [1.25, 4.25, 0], .62, .38, 12); k.limb([1.25, 4.3, 0], [2.0, 4.05, 0], .4, .2, 10); k.limb([2.0, 4.05, 0], [2.2, 3.35, 0], .24, .17, 10);
  for (const z of [-.18, .18]) k.limb([1.25, 4.55, z], [1.3, 5.0, z * 1.2], .12, .02, 6);
  for (let i = 0; i < 6; i++) k.ellipsoid(.22, .3, .2, { x: .45 + i * .17, y: 3.35 + i * .25, seg: 8 });
  for (const z of [-.45, .45]) { k.limb([.8, 2.0, z], [2.0, 1.45, z], .36, .2); k.limb([2.0, 1.45, z], [2.55, .6, z], .19, .15); k.limb([-1.5, 1.8, z], [-.85, 1.1, z], .45, .22); k.limb([-.85, 1.1, z], [-1.6, .55, z], .21, .15); }
  k.limb([-2.15, 2.4, 0], [-2.75, .55, 0], .3, .42, 10);
  // the man, braced against the horse's shoulder on the viewer's side
  const z = 1.0;
  k.limb([.55, 1.9, z], [1.5, 1.35, z], .34, .25); k.limb([1.5, 1.35, z], [2.0, .55, z + .05], .24, .17);
  k.limb([.3, 1.85, z], [.05, .65, z + .1], .34, .25); k.limb([.05, .65, z + .1], [-.8, .55, z + .1], .22, .16);
  k.limb([.45, 2.0, z], [.2, 3.0, z - .1], .38, .52); k.ellipsoid(.3, .38, .32, { x: .0, y: 3.7, z: z - .1, seg: 12 });
  k.limb([.3, 3.2, z + .2], [1.1, 3.35, z], .24, .18); k.limb([1.1, 3.35, z], [1.85, 3.9, .35], .17, .12);
  k.limb([.3, 3.15, z - .55], [1.0, 3.95, z - .8], .22, .15); k.limb([1.0, 3.95, z - .8], [1.7, 4.05, .3], .15, .11);
  k.solid(true);
}
export function build(k) {
  const ring = Kit.ccw(OUT), onArc = p => ARC.some(v => Math.hypot(v[0] - p[0], v[1] - p[1]) < .3);
  SIDES.forEach(([p, q], i) => { const ri = ring.findIndex(v => v[0] === p[0] && v[1] === p[1]), rev = ring[(ri + 1) % ring.length][0] === q[0] && ring[(ri + 1) % ring.length][1] === q[1] ? 1 : -1, dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(-dz * rev / L, dx * rev / L), () => facade(k, L, { entry: i !== 1 })); });
  edges(Kit.ccw(COURT).slice().reverse(), (x, z, a, L) => k.at(x, 0, z, a, () => facade(k, L, { court: true })));
  // rounded east end: rusticated base on the footprint curve
  edges(ring, (x, z, a, L, p, q) => { if (!onArc(p) || !onArc(q)) return; k.at(x, 0, z, a, () => { const o = L > 2.6 ? [{ x: 0, y: 1.6, w: Math.min(1.8, L * .45), h: 3.6 }, { x: 0, y: 6.4, w: Math.min(1.8, L * .45), h: 2.3 }] : []; k.mat('rusticated', BASE); W(k, L + .04, 10, o); }); });
  k.mat('limestone', TRIM).sweep([[.05, 9.6], [.35, 9.7], [.35, 10.2], [-2.6, 10.25]], ARC.slice().reverse(), { closed: false });
  // recessed curved wall, then the free colonnade
  const deg = Math.PI / 180, at = (a, r) => [C[0] + Math.sin(a * deg) * r, C[1] + Math.cos(a * deg) * r];
  for (let i = 0; i < 9; i++) { const a = -80 + i * 20, r = R - 2.6, chord = 2 * r * Math.tan(10 * deg); const p = at(a, r); k.at(p[0], 10, p[1], a * deg, () => { const up = [{ x: 0, y: 1.2, w: 1.8, h: 4 }, { x: 0, y: 6.4, w: 1.8, h: 3.4 }, { x: 0, y: 11.2, w: 1.8, h: 2.4 }]; k.mat('limestone', STONE); W(k, chord + .05, 14.6, up); }); }
  for (const s of [-1, 1]) k.at(C[0] + s * (R - 2.15), 10, C[1] - .6, s * Math.PI / 2, () => k.mat('limestone', STONE).wall(1.4, 14.6, []));
  for (let i = 0; i < 10; i++) { const p = at(-85 + i * 170 / 9, R - .85); k.at(p[0], 10.2, p[1], (-85 + i * 170 / 9) * deg, () => { k.mat('limestone', TRIM); col(k, { h: 14.4, r: .7, order: 'ionic', flutes: true }); }); }
  const fr = Array.from({ length: 25 }, (_, i) => at(-90 + i * 7.5, R - .15));
  k.mat('limestone', STONE).prism([...fr, at(90, R - 3), at(-90, R - 3)], 24.6, 27.5, { bottom: true, top: false });
  for (let i = 0; i < 9; i++) { const a = -80 + i * 20, p = at(a, R - .5); k.at(p[0], 27.5, p[1], a * deg, () => { k.mat('limestone', STONE); W(k, 2 * (R - .5) * Math.tan(10 * deg) + .05, 4.5, [{ x: 0, y: 1.2, w: 1.5, h: 1.9 }]); }); }
  if (k.lod < 2) [['FEDERAL', -40], ['TRADE', 0], ['COMMISSION', 45]].forEach(([w, a]) => { const p = at(a, R + .28); k.at(p[0], 26, p[1], a * deg, () => k.text(w, { size: .75, color: '#575040' })); });
  const top = [...fr, [-28.3, -.1], [.8, -82.3], [-6.2, -92], [-57.7, -92], [-57.7, -6.4]];
  cornice(k, top);
  // roofs: tile slopes round the block, flat deck, glazed slope into the court
  k.mat('roof').prism(top, 31.8, 32.4, { walls: false, holes: [COURT] });
  k.mat('tile', TILE).sweep([[-.6, 32.4], [-4.4, 35.6], [-8.6, 32.4]], [[-43, 7], [-52, 3], [-56.6, -5], [-57.2, -90], [-7, -91.5], [.2, -82], [-28.6, -1], [-35, 5.5]]);
  k.mat('glass', '#8fc0bd').sweep([[2.6, 32.45], [.1, 34.4]], Kit.ccw(COURT), { closed: true });
  k.mat('limestone', STONE).sweep([[.1, 32.3], [.1, 34.4], [0, 34.4]], Kit.ccw(COURT));
  if (k.lod < 2) for (const [x, z] of [[-44, -20], [-38, -18], [-30, -80], [-42, -80]]) k.mat('precast').box(4, 2, 3, x, 32.4, z);
  // the two statues on their pedestals, flanking the rounded end
  for (const [x, z, ry] of [[-61, 7, -.12], [-23.5, 7, Math.PI + .5]]) k.at(x, 0, z, ry, () => { k.mat('granite', '#c2bcae').box(6.8, 2.1, 3, 0, -.3, 0); k.box(7.4, .35, 3.6, 0, -.4, 0); k.at(0, 1.8, 0, () => horseGroup(k)); k.light(0, 0, 3, { r: 8 }); });
  k.at(-42.8, 0, 17, () => k.flag(13, { w: 2.6 }));
}
