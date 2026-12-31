// The pointed roofs over the corner towers at 14th and T Streets NW, which the block models leave flat: 1847 (Cafe Saint-Ex), 1900 and the bay of 1830.
// Also hides a dining deck of the pandemic in the kerb lane of T Street, there on the 2025 aerial and gone on the city's January 2026 aerial.
// Only the roofs: the walls below are the ordinary buildings b21840, b3947 and b15179. World metres, y = metres above 29.2 m.
// Centres, widths and heights from the city aerial and surface model (2024/2025), shapes from photographs on Wikimedia Commons:
// "Historic buildings, 14th St., NW, Washington, D.C" LCCN2010642249, LCCN2010641849 and "Street scene and mural ... Swann St." LCCN2010641334, all 2010, and one of February 2019.
const X = 285, Z = -2875, Y = 29.2;
export const meta = { name: '14th and T Streets corner towers', x: X, z: Z, y: Y, front: 180, glow: 0, lod: [150, 600], replaces: ['b21458'],
  info: 'Pointed roofs on the 1880s and 1890s corner houses of 14th Street, around the crossing with T Street.' };
/** pointed roof with n sides (32 = round) at world x, z: eaves radius r at height y0, tip at y1; a neck of wall reaches down to yb */
export function spire(k, x, z, { r, y0, y1, yb, n = 32, tint, neck, cornice, turn = 0, flare = 0 }) {
  k.at(x, 0, z, turn, () => {
    const ring = R => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * Math.PI * 2; return [Math.sin(a) * R, Math.cos(a) * R]; }), cone = (R0, a, R1, b) => { const A = ring(R0), B = ring(R1); for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (R1) k.quad([A[i][0], a, A[i][1]], [A[j][0], a, A[j][1]], [B[j][0], b, B[j][1]], [B[i][0], b, B[i][1]]); else k.tri([A[i][0], a, A[i][1]], [A[j][0], a, A[j][1]], [0, b, 0]); } };
    k.solid(false); k.mat(...neck); k.prism(ring(r - .3), yb, y0, { top: false }); k.mat(...cornice); cone(r - .3, y0 - .55, r - .12, y0 - .3); cone(r - .12, y0 - .3, r, y0 - .1); cone(r, y0 - .1, r, y0);
    k.mat(...tint); if (flare) { cone(r, y0, r * .8, y0 + flare); cone(r * .8, y0 + flare, 0, y1); } else cone(r, y0, 0, y1);
    k.mat('iron', '#2b2a29'); k.at(0, y1 - .15, 0, 0, () => k.cylinder(.07, .75, { r2: .02, seg: 6 })); if (k.lod < 2) k.ellipsoid(.14, .18, .14, { y: y1 + .15, seg: 8 });
  });
}
export function build(k) {
  const at = (x, z, o) => spire(k, x - X, z - Z, o);
  at(303.75, -2880.75, { r: 2.4, yb: 11.6, y0: 12.6, y1: 15.3, tint: ['slate', '#57544f'], neck: ['brick', '#8d453e'], cornice: ['brick', '#8d453e'] });
  at(268.75, -2909.9, { r: 2.2, yb: 7.0, y0: 8.5, y1: 12.5, n: 8, tint: ['slate', '#565c64'], neck: ['brick', '#9c7c6a'], cornice: ['brick', '#8f7262'], flare: .35 });
  at(268.6, -2845.9, { r: 1.75, yb: 8.4, y0: 9.1, y1: 10.7, n: 8, tint: ['paint', '#a3a6a7'], neck: ['paint', '#777d84'], cornice: ['paint', '#777d84'], flare: .4 });
}
