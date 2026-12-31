// African American Civil War Memorial, Vermont Avenue and U Street: "Spirit of Freedom" by Ed Hamilton, 1998, and the walls of names.
// Sources: 2025 aerial (plan of base, two concentric walls and the straight wall), 2024 LiDAR (heights), Commons photos of 29 February and 16 April 2016 and
// 21 August 2018 (the whole group: 29 February 2016 from the north-east, how the walls are built, the soldiers on the north side). The south side of the bronze is only partly seen in a photo: kept plain.
// The rows on the plaques stand for the lists of names; they are lines, not lettering. Local x is east and z is south.
import { Sculpt, emit } from './_sculpt.mjs';
import { person } from './_figures.mjs';
export const meta = {
  name: 'African American Civil War Memorial', x: 805.1, z: -3001.6, front: 180, glow: 0.25, lod: [130, 420],
  info: "Ed Hamilton's bronze, Spirit of Freedom, was unveiled in 1998. The curved walls list the 209,145 people who served in the United States Colored Troops."
};
const GRAN = '#a8938d', CAP = '#97847f', STEEL = '#a5a8a2', DARK = '#6a6368', PI = Math.PI;
const BRONZE = { mat: 'bronze', base: '#6b5442', hollow: '#1c1712', rain: '#7d6f5e', amt: .3 };

/** wall face along a path of [x, z] points: strips [[y0, y1, out0, out1, material, tint], ...]; out is measured towards the reader's side */
function face(k, path, n, strips) {
  for (let i = 0; i < path.length - 1; i++) { const [a, b] = [path[i], path[i + 1]], [na, nb] = [n[i], n[i + 1]];
    for (const [y0, y1, o0, o1, m, c] of strips) { k.mat(m, c); const p = (q, w, o, y) => [q[0] + w[0] * o, y, q[1] + w[1] * o]; k.quad(p(b, nb, o0, y0), p(a, na, o0, y0), p(a, na, o1, y1), p(b, nb, o1, y1)); } }
}
const tier = (y, o) => [[y - (y ? 0 : .6), y + .14, o, o, 'granite', GRAN], [y + .14, y + .14, o, o - .05, 'granite', CAP], [y + .14, y + .62, o - .05, o - .09, 'paint', STEEL], [y + .62, y + .62, o - .09, o, 'granite', GRAN], [y + .62, y + .9, o, o, 'granite', GRAN]];
/** one wall: single tier .9 m high, or two tiers with a ledge, plain granite behind */
function wall(k, path, n, tiers) {
  const rev = path.slice().reverse(), nr = n.slice().reverse().map(q => [-q[0], -q[1]]), h = tiers === 2 ? 1.8 : .9, back = tiers === 2 ? .62 : .42;
  const s = tier(0, 0); if (tiers === 2) { s.push([.9, .9, 0, -.3, 'granite', CAP], ...tier(.9, -.3)); }
  s.push([h, h, tiers === 2 ? -.3 : 0, -back, 'granite', CAP]); face(k, path, n, s); face(k, rev, nr, [[-.6, h, back, back, 'granite', GRAN]]);
  for (const [i, f] of [[0, 1], [path.length - 1, -1]]) { const [x, z] = path[i], [u, v] = n[i], P = tiers === 2 ? [[0, -.6], [0, .9], [-.3, .9], [-.3, 1.8], [-back, 1.8], [-back, -.6]] : [[0, -.6], [0, .9], [-back, .9], [-back, -.6]], Q = P.map(([o, y]) => [x + u * o, y, z + v * o]); k.mat('granite', CAP); for (const T of tiers === 2 ? [[0, 1, 2], [0, 2, 5], [2, 3, 4], [2, 4, 5]] : [[0, 1, 2], [0, 2, 3]]) { const t = T.map(j => Q[j]); k.tri(...(f < 0 ? t : t.reverse())); } }
}
function rows(k, p, w, len, y, o) { // one plaque: joint and nine faint lines
  if (k.lod) return; const a = Math.atan2(w[0], w[1]); k.at(p[0] + w[0] * (o + .035), y, p[1] + w[1] * (o + .035), a, () => { k.mat('paint', '#5f6665').solid(false).box(.02, .46, .012, -len / 2, .15, 0, 'b'); k.mat('paint', '#7a8280'); for (let i = 0; i < 9; i++) k.box(len - .14, .014, .008, 0, .2 + i * .043, -.003 * i, 'budlr'); k.solid(true); });
}
const arc = (r, a0, a1, m) => { const p = [], n = []; for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; p.push([r * Math.cos(a), r * Math.sin(a)]); n.push([-Math.cos(a), -Math.sin(a)]); } return [p, n]; };

function rifle(S, a, b) { S.k = .004; const at = t => a.map((v, i) => v + (b[i] - v) * t); S.cap(at(0), at(.24), .034, .022, .01); S.cap(at(.22), at(.72), .019, .016, .006); S.cap(at(.55), b, .011, .009, .003); }
function bronze(k) {
  const S = new Sculpt();
  // the curved sheet behind the soldiers, rising into a flag that is highest at the east side
  S.k = .03; S.prim((x, y, z) => { const q = Math.hypot(x, z), a = Math.atan2(x, z), R = .52 + .05 * Math.max(0, y - 1.4) + .022 * Math.sin(a * 11 + y * 2.6) + .014 * Math.sin(a * 23 - y * 4) + (y > 1.45 ? .035 * Math.min(1, (y - 1.45) * 3) * Math.sin(y * 13 + a * 5) : 0), u = Math.min(1, Math.max(0, (a + 1.95) / .7)), v = Math.min(1, Math.max(0, (a - .55) / .5)), top = 1.9 + .3 * u * u * (3 - 2 * u) * (1 - .1 * (a + 1.2)) - .2 * v * v * (3 - 2 * v) + .03 * Math.sin(a * 9); return Math.max(Math.abs(q - R) - .055, (Math.abs(a) - 2.05) * q, y - top, -y) * .62; }, [0, 1.4, 0], 1.75);
  // the flag: a flat ragged cloth above the soldiers, highest at its left corner as seen from the north
  S.k = .05; S.prim((x, y, z) => { const top = 2.62 - .16 * x + .04 * Math.sin(x * 9), w = .07 * Math.sin(x * 5 + y * 4) + .02 * Math.sin(y * 17 + x * 6); return Math.max(Math.abs(z - .34 - w) - .055, x - .82 - .05 * Math.sin(y * 9), -.98 - x - .04 * Math.sin(y * 11), y - top, .9 - y) * .6; }, [0, 1.8, .34], 1.45);
  const men = [[-1.2, .76, 1], [-.42, .75, 2], [.36, .75, 3], [1.12, .76, 4]];
  for (const [a, r, seed] of men) S.at(Math.sin(a) * r, 0, Math.cos(a) * r, 0, a * .75, 0, () => S.scaled(1.02, () => {
    const up = seed !== 4; person(S, { coat: 'jacket', seed, footR: [-.13, 0, .02], footL: [.12, 0, .1], R: up ? [-.12, 1.08, .24] : [-.3, .9, .12], L: up ? [.14, 1.3, .27] : [.12, 1.12, .24], hd: { hat: seed === 4 ? 'sailor' : 'kepi', beard: seed === 2 ? 'mous' : 'none', yaw: (seed - 2.5) * .12 }, prop: up ? T => rifle(T, [-.24, .86, .22], [.36, 1.86, .24]) : undefined }); S.mind([0, 1.65, .05], .2);
  }));
  // the sailor's wheel (photo of 16 April 2016 from the west)
  S.at(Math.sin(1.12) * 1.12, 0, Math.cos(1.12) * 1.12, 0, .84, 0, () => { S.k = .006; const c = [0, .98, 0], q = (r, a) => [r * Math.sin(a), c[1] + r * Math.cos(a), 0]; S.rope(Array.from({ length: 17 }, (_, i) => q(.3, i * PI / 8)), .022, .01, 1); for (let i = 0; i < 8; i++) S.cap(c, q(.42, i * PI / 4), .016, .014, .008); S.ball(c, .06); S.cap([0, 0, 0], [0, .92, 0], .05, .04, .02); });
  // inside the curve, near its east edge: a soldier with his rifle grounded
  S.at(-.36, 0, -.42, 0, PI + .5, 0, () => S.scaled(1.02, () => person(S, { coat: 'jacket', seed: 6, R: [-.27, 1.05, .22], L: [.26, .86, .08], hd: { hat: 'kepi' }, prop: T => rifle(T, [-.29, .03, .24], [-.27, 1.42, .23]) })));
  emit(k, S, { tris: 26000, cell: .017, patina: BRONZE });
}
export function build(k) {
  const L = k.lod;
  // dark polished granite cone under the bronze
  k.mat('granite', DARK).lathe([[1.55, -.5], [1.55, .03], [1.02, .5], [0, .5]], { seg: 40, smooth: false });
  if (!L) { k.mat('paint', '#3a373b').solid(false); k.ring(8, 0, () => k.quad([-.008, .035, 1.553], [.008, .035, 1.553], [.008, .5, 1.03], [-.008, .5, 1.03])); k.solid(true); }
  k.at(0, .5, 0, PI, () => { k.scale(1.02); bronze(k); });
    // inner wall, 5.4 m out: a half circle open to the north
  const [p, n] = arc(4.98, PI, 0, L === 2 ? 7 : 14); wall(k, p, n, 1); for (let i = 0; i < 14; i++) { const [q, w] = arc(4.98, PI - (i + .5) / 14 * PI, 0, 1); rows(k, q[0], w[0], 1.08, 0, -.05); }
  // outer wall, 9.05 m out: one tier at the ends, two in the middle; then straight along Vermont Avenue
  const R = 8.43, a1 = .54, up0 = 2.55, up1 = .95;
  for (const [a, b, t] of [[PI, up0, 1], [up0, up1, 2], [up1, a1, 1]]) { const r = t === 2 ? R - .02 : R, c = Math.round((a - b) * r / 1.2), [P, N] = arc(r, a, b, L === 2 ? Math.ceil(c / 2) : c); wall(k, P, N, t); for (let i = 0; i < c; i++) { const [q, w] = arc(r, a - (i + .5) / c * (a - b), 0, 1); rows(k, q[0], w[0], (a - b) * r / c, 0, -.05); if (t === 2) rows(k, q[0], w[0], (a - b) * r / c * .98, .9, -.35); } }
  const A = [R * Math.cos(a1), R * Math.sin(a1)], B = [11.8, -6.1], d = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / d, (B[1] - A[1]) / d], nn = [u[1], -u[0]]; wall(k, [A, B], [nn, nn], 1);
  const c = Math.round(d / 1.2); for (let i = 0; i < c; i++) { const t = (i + .5) / c * d; rows(k, [A[0] + u[0] * t, A[1] + u[1] * t], nn, d / c, 0, -.05); }
  // name wall in the planted corner at U Street (photo of 21 September 2024, place and size from the aerial): dark granite courses round one grey slab
  k.at(26.65, .35, -37, 1.195, () => { k.mat('granite', '#625a5c').box(4.7, 1.22, .4, 0, -.4, 0); k.mat('granite', '#6d6466').box(4.76, .24, .5, 0, .82, 0); if (L < 2) { k.mat('concrete', '#a8aaa4').box(3.5, .56, .03, -.35, .24, .2, 'b'); k.at(-.35, .54, .235, () => k.text('AFRICAN AMERICAN CIVIL WAR MEMORIAL', { size: .15, color: '#5b5e5b', spacing: .04 })); } });
  k.light(0, .6, -2.4, { r: 7, s: .7 }); k.light(0, 1.2, 6.5, { r: 9, s: .6 });
}
