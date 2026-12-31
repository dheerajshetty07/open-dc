import { STEEL, WHITE, CONC, lerp, dist, along, beam, rail, deck, gangway, piles } from './_ny.mjs';
// Yards Park (Paul Friedberg, 2010): the footbridge of rings, the walls and rails of the basin and the boardwalk, the lawn's ledges, the shade roof over the stage, the floating docks.
// Outlines are measured on the city's 2025 aerial at 5 to 8 cm, heights on the city's surveys, details taken from photographs of 2013 to 2024 (see the pull request). Local axes = the map's.
const O = [2960, 1830];
export const meta = { name: 'Yards Park', x: O[0], z: O[1], y: 0, front: 180, glow: .5, lod: [230, 800], replaces: ['b39819'],
  info: 'Riverside park opened in 2010 on former Navy Yard land, with a footbridge of white steel rings over a water basin.' };
const X = x => x - O[0], Z = z => z - O[1];

// ---- the bridge
const CX = 2888.9, HALF = 33.6, RINGS = [2855.3, 2861.5, 2867.9, 2873.5, 2878.9, 2883.9, 2888.7, 2893.4, 2898.3, 2903.3, 2909, 2915.6, 2922.5], CZ = 1826.8;
const flare = x => Math.abs((x - CX) / HALF) ** 1.7, top = x => { const p = [[2855.3, 3.56], [2858, 3.62], [2868, 4.2], [2880, 4.38], [2893, 4.55], [2906, 4.6], [2917, 4.2], [2922.5, 4.14]]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return 4.14; };
const half = x => 1.75 + .75 * flare(x), rise = x => 2.05 * Math.max(0, 1 - Math.abs((x - CX) / 31.8) ** 2.2);
/** one smooth tube along a curve that lies in a plane across the bridge */
function hoop(k, pts, r, seg) {
  const n = pts.length, T = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[1] - a[1], b[2] - a[2]); return [(b[1] - a[1]) / l, (b[2] - a[2]) / l]; });
  const N = (i, j) => { const f = -j / seg * Math.PI * 2; return [Math.sin(f), Math.cos(f) * T[i][1], -Math.cos(f) * T[i][0]]; }, P = (i, q) => [pts[i][0] + q[0] * r, pts[i][1] + q[1] * r, pts[i][2] + q[2] * r]; let v = 0;
  for (let i = 0; i < n - 1; i++) { const w = v + dist(pts[i].slice(1), pts[i + 1].slice(1)); for (let j = 0; j < seg; j++) { const m = [N(i, j), N(i, j + 1), N(i + 1, j + 1), N(i + 1, j)], u = [j, j + 1].map(q => q / seg * .88); k.quad(P(i, m[0]), P(i, m[1]), P(i + 1, m[2]), P(i + 1, m[3]), [[u[0], v], [u[1], v], [u[1], w], [u[0], w]], m); } v = w; }
  if (k.lod < 2) for (const [i, s] of [[0, 1], [n - 1, -1]]) k.poly(Array.from({ length: seg }, (_, j) => P(i, N(i, s * j))));
}
function bridge(k) {
  const a = 2857.2, b = 2920.4, n = [32, 12, 4][k.lod], xs = Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
  for (let i = 0; i < n; i++) { const [p, q] = [xs[i], xs[i + 1]], P = (x, s, y) => [X(x), top(x) + y, Z(CZ + s)], hp = half(p), hq = half(q);
    k.mat('concrete', '#cfc6b2').quad(P(p, hp, .02), P(q, hq, .02), P(q, -hq, .02), P(p, -hp, .02)); k.mat('paint', '#cfd1cf').quad(P(p, -hp - .4, -.42), P(q, -hq - .4, -.42), P(q, hq + .4, -.42), P(p, hp + .4, -.42));
    for (const s of [-1, 1]) { // white box girder outside the rail, rising from the deck's ends to above hand height in the middle
      const in0 = hp + .16, in1 = hq + .16, ou0 = in0 + .5, ou1 = in1 + .5, u0 = .1 + rise(p), u1 = .1 + rise(q), l0 = Math.max(-.42, u0 - .55), l1 = Math.max(-.42, u1 - .55); k.mat('paint', WHITE);
      const f = (A, B, C, D) => s > 0 ? k.quad(A, B, C, D) : k.quad(D, C, B, A); f(P(p, s * ou0, u0), P(q, s * ou1, u1), P(q, s * in1, u1), P(p, s * in0, u0)); f(P(p, s * ou0, l0), P(q, s * ou1, l1), P(q, s * ou1, u1), P(p, s * ou0, u0)); f(P(p, s * in0, u0), P(q, s * in1, u1), P(q, s * in1, l1), P(p, s * in0, l0)); f(P(p, s * in0, l0), P(q, s * in1, l1), P(q, s * ou1, l1), P(p, s * ou0, l0));
      k.mat('paint', '#c4c7c6'); f(P(p, s * in0, -.42), P(q, s * in1, -.42), P(q, s * in1, .06), P(p, s * in0, .06)); } }
  for (const x of [a, b]) { const s = x === a ? -1 : 1, h = half(x) + .6; k.mat('concrete', CONC).box(.4, 1.6, h * 2, X(x) + s * .1, top(x) - 1.6, Z(CZ)); }
  // rings: flattened circles, open below the deck; the outer ones are larger
  const ry = x => 1.82 + 1.62 * flare(x), rx = x => 2.62 + 1.63 * flare(x), cy = x => top(x) + .6 * ry(x) - (Math.abs(x - CX) > 32 ? .02 : .1);
  for (const x of k.lod === 2 ? RINGS.filter((_, i) => i % 2 === 0) : RINGS) { const e = Math.abs(x - CX) > 30, m = [56, 16, 6][k.lod], t0 = e ? -.66 : -.95, pts = Array.from({ length: m + 1 }, (_, i) => { const t = lerp(t0, Math.PI - t0, i / m); return [X(x), cy(x) + Math.sin(t) * ry(x), Z(CZ) + Math.cos(t) * rx(x)]; }); k.mat('paint', WHITE); hoop(k, pts, .14, [12, 7, 4][k.lod]);
    if (k.lod === 2) continue; for (const s of [-1.45, 1.45]) { const y = cy(x) + ry(x) * Math.sqrt(1 - (s / rx(x)) ** 2); k.box(.05, .42, .16, X(x), y - .45, Z(CZ + s * .98)); }
    if (!e) for (const s of [-1, 1]) { const g = half(x) + .66, u = rise(x); const A = [X(x), top(x) + .1 + u, Z(CZ + s * g)], B = [X(x), top(x) - .4 + Math.max(0, u - .5), Z(CZ + s * g)], w = y => rx(x) * Math.sqrt(Math.max(0, 1 - ((y - cy(x)) / ry(x)) ** 2)), yt = A[1] + .25, C2 = [X(x), yt, Z(CZ + s * w(yt))], D = [X(x), B[1], Z(CZ + s * w(B[1]))]; k.quad(A, B, D, C2); k.quad(C2, D, B, A); } }
  // two straight tubes hung under the crowns of the rings
  for (const s of [-1.42, 1.42]) { const pts = along(RINGS.map(x => [x, 0]), k.lod ? 12 : 4).map(([x]) => [X(x), cy(x) + ry(x) * Math.sqrt(1 - (s / rx(x)) ** 2) - .5, Z(CZ + s)]); k.mat('paint', WHITE).tube(pts, .15, [10, 6, 3][k.lod]); if (k.lod === 0) for (const [i, d] of [[0, -1], [pts.length - 1, 1]]) k.at(pts[i][0], pts[i][1], pts[i][2], () => { k.rotZ(-d * Math.PI / 2); k.cylinder(.16, .03, { seg: 12 }); }); }
  // rail: curved flat posts leaning out, wires and a hand rail
  if (k.lod < 2) for (const s of [-1, 1]) { const N = k.lod ? 12 : 40, q = Array.from({ length: N + 1 }, (_, i) => lerp(a + .3, b - .3, i / N)), at = (x, y, d) => [X(x), top(x) + y, Z(CZ + s * (half(x) + d))]; k.mat('paint', '#9a9da0'); if (k.lod === 0) for (const x of q) k.tube([at(x, 0, .05), at(x, .4, .12), at(x, .8, .08), at(x, 1.1, -.04)], .035, 4); k.mat('paint', STEEL).tube(q.map(x => at(x, 1.1, -.04)), .035, 5); if (k.lod === 0) for (const [y, d] of [[.2, .08], [.36, .11], [.52, .12], [.68, .1], [.84, .07]]) k.tube(q.filter((_, i) => i % 4 === 0).map(x => at(x, y, d)), .009, 3); else for (const y of [.4, .75]) k.tube(q.map(x => at(x, y, .08)), .03, 3); }
}

// ---- basin, stairs and river edge
function basin(k) {
  k.mat('granite', '#6d6a66').box(.85, 2, 5.7, X(2871.85), 2.8, Z(1770.6)); // wall at the head of the stair (photograph, 2013)
  if (k.lod < 2) for (const x of [2860.7, 2863.7, 2866.5, 2869.3, 2872.2, 2875.2, 2878, 2880.9, 2884]) k.mat('granite', '#5c5a58').at(X(x), 3.7, Z(1766.9), () => k.lathe([[0, 0], [.3, 0], [.42, .55], [0, .55]].slice(1), { seg: [18, 8, 5][k.lod] }));
  // the falling water at the head of the basin
  k.mat('water', '#9fb4b8'); const w = Z(1775.14); k.quad([X(2873.3), .95, w], [X(2881.9), .95, w], [X(2881.9), 3.72, w], [X(2873.3), 3.72, w]);
  if (k.lod < 2) for (const [x, z] of [[2875.3, 1776.6], [2881.3, 1776.6], [2875.3, 1782.1], [2878.6, 1782.1], [2881.9, 1782.1], [2875.3, 1787.3], [2883.4, 1787.3], [2875.3, 1794.7], [2885.5, 1794.7], [2875.3, 1801.9], [2887.6, 1801.9], [2875.3, 1809.2], [2889.7, 1809.3], [2875.3, 1816.2], [2891.7, 1816.2]]) k.mat('paint', '#e9ebe8').at(X(x), .9, Z(z), () => k.cylinder(.6, .1, { seg: [24, 12, 6][k.lod] }));
  rail(k, O, [[2883.4, 1775.2, 3.7], [2893, 1809.2, 3.7], [2899, 1809.2, 3.7]]); rail(k, O, [[2870.6, 1768.2, 1.5], [2861.4, 1768.2, 3.7]].reverse(), { wires: 0, h: .9, d: 3 });
  // canal: pale coping with a rail; the west bank and the landing beside the rock garden
  const E = [[2897.35, 1830, 1.2], [2904.9, 1855.1, 1.2], [2894.4, 1857.7, 1.2], [2896.7, 1865.6, 1.2], [2945, 1857.1, 1.4], [2967, 1852.8, 1.84], [3012.4, 1845, 2.5], [3028, 1843.4, 2.6], [3090, 1851.2, 2.6], [3132, 1856.3, 2.27], [3152.6, 1859, 2.1]];
  for (let i = 0; i < E.length - 1; i++) { k.mat('concrete', '#d9d8d2'); beam(k, O, [E[i][0], E[i][1], E[i][2] - .35], [E[i + 1][0], E[i + 1][1], E[i + 1][2] - .35], .4, .47); }
  // openings where the gangways leave the boardwalk
  const y = q => { for (let i = 1; i < E.length; i++) if (q <= E[i][0] && i > 3) return i; return E.length - 1; }, on = x => { const i = y(x), a = E[i - 1], b = E[i], t = (x - a[0]) / (b[0] - a[0]); return [x, lerp(a[1], b[1], t), lerp(a[2], b[2], t) + .1]; }, R = (x0, x1) => rail(k, O, [on(x0), ...E.slice(4).filter(e => e[0] > x0 && e[0] < x1).map(e => [e[0], e[1], e[2] + .1]), on(x1)]);
  rail(k, O, E.slice(0, 4).map(e => [e[0], e[1], e[2] + .1])); R(2896.75, 3014.5); R(3018.8, 3131.4); R(3133.4, 3138.4); R(3140.8, 3152.6);
  rail(k, O, [[2872.7, 1833.6, 1.7], [2872.7, 1863.4, 1.7]]); rail(k, O, [[2864.2, 1833.5, 1.6], [2872.6, 1833.5, 1.4]]);
  rail(k, O, [[2904.6, 1810.4, 3.9], [2907.5, 1820, 3.9], [2908.4, 1823.4, 3.95]]); rail(k, O, [[2909.9, 1830.4, 4.1], [2911.5, 1834, 4.1], [2913.5, 1837.8, 4.1], [2916.2, 1840.8, 4.1], [2919.1, 1842.8, 4.1], [2920.6, 1843.4, 4.1]]);
}
/** granite ledges that hold the lawn's terraces */
function ledges(k) {
  k.mat('granite', '#a59b90'); for (const [x0, x1, z, lo, hi] of [[2944.5, 2957.6, 1821.7, 2.4, 3.36], [2944, 2957, 1828.2, 1.9, 2.86], [2943, 2965.8, 1834.7, 1.6, 2.42], [2939.5, 2965.4, 1840.2, 1.2, 2.02], [2963, 2995.5, 1818.4, 2.3, 3.4], [2962, 2991.8, 1826.6, 1.9, 2.92], [2966, 2994, 1834.6, 1.7, 2.42], [2998, 3005.6, 1822.7, 2.3, 3.32], [2994.5, 3009.4, 1830.9, 2, 2.78]]) k.box(x1 - x0, hi - lo, 1.3, X((x0 + x1) / 2), lo, Z(z));
}
/** white panel roof over the stage: straight side to the park, round side to the river; height from the 2024 survey */
function shade(k) {
  const C = [[2939.7, 1820.8], [2936.4, 1824.8], [2933.1, 1828.7], [2929.9, 1832.6], [2926.6, 1836.5], [2923.5, 1840.3], [2920.2, 1844.6]], M = [[2940.7, 1824], [2940.2, 1828.2], [2937, 1832.1], [2933.9, 1836], [2930.6, 1839.7], [2927.4, 1843.6], [2923.4, 1845.4]], A = [[2941, 1821.4], [2942.7, 1828], [2941.9, 1835], [2938.6, 1840.9], [2934.3, 1844.2], [2929.4, 1845.8], [2921, 1845.2]];
  const p = (q, y) => [X(q[0]), y, Z(q[1])], both = (a, b, c) => { k.mat('paint', '#f3f3f0').tri(a, b, c); k.tri(c, b, a); }; for (let i = 0; i < 6; i++) { const [a, b, m, n, u, v] = [p(C[i], 8.25), p(C[i + 1], 8.25), p(M[i], 7.55), p(M[i + 1], 7.55), p(A[i], 8.05), p(A[i + 1], 8.05)]; both(a, b, m); both(b, n, m); both(m, n, u); both(n, v, u); if (k.lod < 2) { k.mat('paint', '#4c4f52'); for (const [s, t] of [[a, b], [a, m], [m, n], [b, m]]) k.tube([[s[0], s[1] - .09, s[2]], [t[0], t[1] - .09, t[2]]], .06, 4); } }
  k.mat('paint', '#c9cbca'); if (k.lod < 2) for (const q of [...C.slice(1, 6), ...M.slice(1, 6)]) k.tube([p(q, 1.4), p(q, C.includes(q) ? 8.2 : 7.5)], .11, [8, 5, 3][k.lod]);
}
function docks(k) {
  const f = .62, d = (l, w) => deck(k, O, l.map(q => [...q, f]), w, { mat: 'concrete', tint: '#cfc9b6', t: .6, edge: '#9c988c' });
  d([[2913, 1866.6], [2944.5, 1860.6], [2992.5, 1854.2]], 3); gangway(k, O, [3013, 1848.4, 2.4], [2988.5, 1853.6, f + .1], 1.5);
  d([[3044, 1852], [3064, 1853.6], [3098.5, 1857.4]], 2.3); gangway(k, O, [3021, 1848.4, 2.5], [3044.5, 1851.6, f + .1], 1.5); d([[3098.4, 1857], [3101.9, 1908]], 2.5);
  // landing between the two gangways
  k.mat('concrete', '#c4c0b4').prism([[3013, 1845.6], [3021.4, 1844.8], [3021.6, 1853.6], [3013.4, 1853.8]].map(q => [X(q[0]), Z(q[1])]), 2.2, 2.6, { bottom: true }); piles(k, O, [[3014, 1853], [3020.8, 1852.8], [3014, 1847.4], [3020.8, 1847.2]], 2.25);
  // the long float at the park's east end, two trussed gangways
  k.mat('concrete', '#cbc5b2').prism([[3135, 1865.2], [3144.6, 1865.2], [3148.1, 1913.3], [3135.4, 1914], [3133, 1873.4], [3134.9, 1873.2]].map(q => [X(q[0]), Z(q[1])]), 0, f + .1, { bottom: true });
  gangway(k, O, [3132.4, 1856.6, 2.35], [3134.6, 1878.6, f + .2], 1.5); gangway(k, O, [3139.6, 1857.6, 2.3], [3141.6, 1883, f + .2], 2.6); rail(k, O, [[3145, 1865.6, f + .1], [3148, 1913, f + .1], [3137.6, 1913.6, f + .1], [3135.6, 1873.4, f + .1]], { d: 2.4 });
}
function mast(k) { // the light tower on the corner of the boardwalk: a square shaft of steel mesh (photograph, 2020), 18 m high in the 2024 survey
  k.at(X(2904.9), 1.2, Z(1858.9), () => { const w = 1.3, h = 18; k.mat('paint', '#6f716f'); for (const s of [-1, 1]) for (const t of [-1, 1]) k.box(.09, h, .09, s * w / 2, 0, t * w / 2, 'd'); const n = [52, 13, 0][k.lod]; for (let i = 0; i <= n; i++) { const y = .1 + i * (h - .2) / Math.max(1, n), e = k.lod ? .5 : i < n * .62 ? .2 : .12; for (const s of [-1, 1]) { k.box(w, e, .03, 0, y, s * w / 2); k.box(.03, e, w, s * w / 2, y, 0); } } if (k.lod === 2) k.box(w, h, w, 0, 0, 0); k.light(0, 12, 0, { r: 20 }); });
}
export function build(k) { bridge(k); basin(k); ledges(k); shade(k); docks(k); mast(k); }
