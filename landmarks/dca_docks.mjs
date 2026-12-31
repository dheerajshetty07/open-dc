// Gravelly Point boat ramp: the three timber docks beside and between its two lanes. The ramp itself is in the ground tiles.
// Outlines: 2025 city aerial. Deck heights: 2022 USGS survey (0.98 m over the water, the middle one climbing the ramp). The piles stand under the edge where the aerial shows their shadows; their depth is not known.
const X = -512, Z = 2862;
export const meta = { name: 'Gravelly Point boat ramp', x: X, z: Z, y: 0, front: 180, glow: 0, lod: [90, 300], info: 'A public boat ramp under the flight path, with two lanes and three docks.' };
// plan in world metres: x0, x1, then [z, deck height] along the dock
export const DOCKS = [[-527.1, -525.2, [[2855.2, .87], [2862, .97], [2877.5, .99]]], [-513.3, -511.3, [[2840.6, 1.76], [2844, 1.7], [2848, 1.52], [2852, 1.35], [2856, 1.18], [2860, .98], [2878.7, .97]]], [-499.4, -497.2, [[2855, .85], [2862, .97], [2879.1, 1]]], [-532.9, -527.1, [[2875.4, .99], [2877.5, .99]]], [-497.2, -486, [[2877.4, .98], [2879.7, .98]]]];
export function build(k) {
  const L = k.lod, T = .2; k.solid(true).mat('wood', '#a08d73');
  for (const [a, b, P] of DOCKS) {
    const A = a - X, B = b - X; for (let i = 0; i + 1 < P.length; i++) {
      const [z0, y0] = P[i], [z1, y1] = P[i + 1], c = z0 - Z, d = z1 - Z, last = i + 2 === P.length;
      k.quad([A, y1, d], [B, y1, d], [B, y0, c], [A, y0, c]); k.quad([A, y0 - T, c], [A, y1 - T, d], [A, y1, d], [A, y0, c]); k.quad([B, y1 - T, d], [B, y0 - T, c], [B, y0, c], [B, y1, d]); k.quad([A, y0 - T, c], [B, y0 - T, c], [B, y1 - T, d], [A, y1 - T, d]);
      if (!i) k.quad([B, y0 - T, c], [A, y0 - T, c], [A, y0, c], [B, y0, c]); if (last) k.quad([A, y1 - T, d], [B, y1 - T, d], [B, y1, d], [A, y1, d]);
    }
    if (L < 2) { k.solid(false); const e = P[P.length - 1][0], long = b - a > 3; for (let s = 1; s < (long ? b - a : e - Math.max(P[0][0], 2859)); s += 3) for (const o of long ? [P[0][0] + .15, e - .15] : [a + .15, b - .15]) k.at((long ? a + s : o) - X, -2.6, (long ? o : e - s) - Z, 0, () => k.cylinder(.14, 3.4, { seg: L ? 5 : 8, cap: false })); k.solid(true); }
  }
}
