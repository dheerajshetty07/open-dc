// John Wesley A.M.E. Zion Church, 1615 14th Street NW (Murdock & Harding, 1894): the four brick turrets with green copper caps on the corners of the bell tower, and the cross on its roof.
// The church itself is the ordinary building b18018. Places and sizes from the 2025 city aerial (turrets 2.0 m square), heights from the 2024 surface model,
// shapes from "Buildings at the intersection of 14th and Q St., NW" LCCN2010641758 (2010) and "Washington DC 14th St 2" on Wikimedia Commons.
// Also hides three wooden dining decks that stood in the kerb lane during the pandemic: on the 2025 aerial they are there, on the city's January 2026 aerial they are gone.
export const meta = { name: 'John Wesley A.M.E. Zion Church', x: 312.7, z: -2452.1, y: 30, front: 180, glow: 0, lod: [180, 700], replaces: ['b3127', 'b30285', 'b25486'],
  info: 'Red brick church of 1894 by Murdock & Harding, with a square bell tower that rises over 14th Street.' };
export function build(k) {
  const BR = '#8e473a', CU = '#8fb5a8'; k.solid(false);
  for (const [x, z] of [[-4.4, -4.45], [4.4, -4.45], [-4.4, 4.45], [4.4, 4.45]]) k.at(x, 0, z, 0, () => {
    k.mat('brick', BR); k.box(1.75, 4.6, 1.75, 0, 18.8, 0, 'ud'); k.box(1.95, .3, 1.95, 0, 23.1);
    if (k.lod < 2) { k.mat('paint', '#3a2320'); k.sides(1.75, 1.75, () => k.both(.36, () => k.box(.34, 1.3, .03, 0, 21.3, .012))); }
    k.mat('copper', CU); k.box(2.1, .14, 2.1, 0, 23.4); k.push().move(0, 23.54, 0); k.hip(1.9, 1.9, 1.75, { over: .1 }); k.pop(); k.mat('copper', CU); k.at(0, 25.2, 0, 0, () => k.cylinder(.06, .5, { r2: .02, seg: 6 }));
  });
  k.mat('iron', '#3c3a37'); k.at(.1, 29.25, -1.07, 0, () => { k.box(.12, 1.5, .12); k.box(.12, .12, .9, 0, .9); k.box(.9, .12, .12, 0, .9); }); // on the tip of the tower roof (59.4 m)
}
