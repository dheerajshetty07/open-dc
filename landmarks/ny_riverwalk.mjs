import { WHITE, STEEL, lerp, dist, beam, rail, deck, gangway, piles, columns, along, lamp } from './_ny.mjs';
// Anacostia Riverwalk between Diamond Teague Park and Yards Park: the footbridge over the river's edge, its lookout, and the park's floating pier with three gangways.
// Outlines from the city's 2025 aerial (11 to 16 cm), heights from its 2024 surface survey. Local axes = the map's.
const O = [2690, 1925];
export const meta = { name: 'Anacostia Riverwalk at Diamond Teague Park', x: O[0], z: O[1], y: 0, front: 180, glow: .5, lod: [230, 800], replaces: [],
  info: 'The riverside path on a footbridge past the old pumping station, and the floating pier of Diamond Teague Park.' };
// the planks run on over the bank without a step (2025 aerial), so the deck starts 8 m inland, level with the promenade
const BANK = [2648.6, 1935.2, 1.74], LINE = [[2655.8, 1931.6, 1.92], [2669, 1925, 2.3], [2684, 1917.4, 2.85], [2700, 1909.3, 3.45], [2716, 1901.2, 3.95], [2732, 1893.1, 4.35], [2748, 1885, 4.8], [2764, 1880.6, 5.05], [2780, 1876.2, 5.15], [2796, 1871.8, 5.1], [2808, 1868.5, 4.7], [2818, 1865.7, 4.1], [2826.4, 1863.6, 3.68]];
export function build(k) {
  const L = [BANK, ...(k.lod === 2 ? LINE.filter((_, i) => i % 3 === 0) : LINE)], W = 6; deck(k, O, L, W, { t: .75 });
  const side = s => LINE.map((p, i) => { const a = LINE[Math.max(0, i - 1)], b = LINE[Math.min(LINE.length - 1, i + 1)], l = dist(a, b); return [p[0] - (b[1] - a[1]) / l * s, p[1] + (b[0] - a[0]) / l * s, p[2]]; });
  // the lookout widens the deck on both sides, so the rails follow its outline there
  const N = side(-2.9), S = side(2.9), nw = [[2768.8, 1874.9, 5.1], [2791.3, 1863.8, 5.1], [2794, 1869.2, 5.1]], sw = [[2773, 1881.4, 5.1], [2775.2, 1886.3, 5.1], [2796.8, 1876.6, 5.1], [2796.2, 1874.7, 5.1]];
  rail(k, O, [...N.slice(0, 8), nw[0], ...nw.slice(1), ...N.slice(10)]); rail(k, O, [...S.slice(0, 8), ...sw, ...S.slice(10)]);
  for (const [p, m] of [[[...nw, [2795, 1871.6], [2770, 1878.6]], 0], [[...sw, [2795.6, 1872.4], [2771.6, 1879]], 1]]) { k.mat('concrete', '#c9cac4'); const q = p.map(v => [v[0] - O[0], v[1] - O[1]]); k.prism(q, 4.3, m ? 5.035 : 5.03, { bottom: true }); }
  // square concrete columns in pairs under cross beams (photograph, September 2013); their spacing is read off the picture, not measured
  const C = along(LINE.slice(1, 12), 5.2), at = (i, s) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = dist(a, b); return [C[i][0] - (b[1] - a[1]) / l * s, C[i][1] + (b[0] - a[0]) / l * s, C[i][2] - 1]; };
  columns(k, O, C.filter((_, i) => k.lod < 2 || i % 3 === 0).flatMap(c => { const i = C.indexOf(c); return [at(i, -2.1), at(i, 2.1)]; }), .6); columns(k, O, [[2777, 1883.6, 4.3], [2794, 1876, 4.3], [2773, 1874.6, 4.3], [2790, 1866.4, 4.3]], .6);
  if (k.lod < 2) { k.mat('concrete', '#aaa598'); for (let i = 0; i < C.length; i++) { const a = at(i, -2.7), b = at(i, 2.7); beam(k, O, [a[0], a[1], a[2] - .1], [b[0], b[1], b[2] - .1], .55, .42); } }
  for (const [x, z, y] of [[2663.5, 1931.4, 2.1], [2685.3, 1919.9, 2.9], [2707.2, 1908.7, 3.65], [2728, 1898, 4.25], [2751.2, 1887.1, 4.85], [2793.9, 1875.2, 5.1], [2816.5, 1868.9, 4.2]]) lamp(k, O, x, z, y);
  // floating pier
  const f = .65, D = [[2603, 2003.6], [2606.4, 2008.6], [2657.4, 1975.9], [2654, 1970.9]].map(q => [q[0] - O[0], q[1] - O[1]]); k.mat('concrete', '#8d8a80').prism(D, -.1, f - .06, { top: false }); k.mat('wood', '#7a6e64').prism(D, f - .06, f);
  gangway(k, O, [2596.6, 1968, 2.85], [2621.2, 1992, f + .1], 1.3, { tint: WHITE }); gangway(k, O, [2624.7, 1953.6, 2.35], [2647.4, 1974.6, f + .1], 1.3, { tint: WHITE }); gangway(k, O, [2622.8, 1954.4, 2.35], [2622.8, 1990.2, f + .1], 1.5, { tint: STEEL });
  piles(k, O, [[2608.8, 2000], [2629.5, 1986.6], [2639, 1980.4], [2650.2, 1972.4]], 3.1, { r: .2, tint: '#6b655c' });
  // rails along the bank: Teague promenade above the river, and the bicycle path beside the marina
  const B = [[2562.4, 1985.6, 3.2], [2580, 1976.6, 3], [2595.6, 1968.6, 2.85]]; rail(k, O, B); rail(k, O, [[2598, 1967.2, 2.8], [2612, 1960.6, 2.5], [2621.6, 1955.6, 2.4]]); rail(k, O, [[2626.2, 1953, 2.3], [2640, 1945.6, 1.85], [2656.6, 1936, 1.95], [2657.1, 1934.2, 1.95]]); rail(k, O, [[2561.7, 1986.5, 3.35], [2561.7, 2030, 3.35]]); void lerp;
}
