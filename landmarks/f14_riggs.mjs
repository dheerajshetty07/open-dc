// 1718 14th Street NW (1893): the metal bay with its pointed slate roof. The house behind it is the ordinary building b8653.
// Shape from "Street scene on 14th St. near intersection with Riggs St., NW" LCCN2010641332 and LCCN2010642014 (Wikimedia Commons, 2010); place and height from the 2025 city aerial and the 2024 surface model.
// Dark paint from "Mexicue 14th Street Washington DC (50129262607)" (2020); the bay was green in 2010.
// The survey draws the house's wall where the bay's face stands, so here the bay sticks out .45 m further than it does in the street.
// Also hides two dining decks of the pandemic, gone on the city's January 2026 aerial.
import { spire } from './f14_t.mjs';
const Y = 30.6;
export const meta = { name: '1718 14th Street', x: 270.25, z: -2638.55, y: Y, front: 180, glow: 0, lod: [110, 450], replaces: ['b3116', 'b3121'],
  info: 'House of 1893 with a dark metal bay window and a pointed slate roof.' };
export function build(k) {
  const G = '#40363b', G2 = '#4a3f44', W = 1.62, D = .45, f = 1.0, path = [[-W, 0], [-f, D], [f, D], [W, 0]]; k.solid(false);
  k.at(0, 0, 0, Math.PI / 2, () => {
    const y0 = 4.7, y1 = 11.75; k.mat('paint', G); k.prism([...path].reverse(), y0, y1, { bottom: true });
    const face = (a, b, n) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => { for (const y of [y0 + .55, y0 + 4.05]) for (let i = 0; i < n; i++) { const w = l / n * .74, x = (i + .5) * l / n - l / 2;
      k.mat('paint', '#d9d8cf'); k.box(w, 2.0, .04, x, y, .02); k.mat('glass', '#2c383e'); for (const s of [.08, 1.04]) k.box(w - .14, .88, .02, x, y + s, .04); }
      k.mat('paint', G2); for (let i = 0; i < n; i++) k.box(l / n * .8, .75, .05, (i + .5) * l / n - l / 2, y0 + 2.85, .02); }); };
    if (k.lod < 2) { face(path[0], path[1], 1); face(path[1], path[2], 2); face(path[2], path[3], 1); }
    k.mat('paint', G2); for (const [y, o] of [[y0, .1], [y0 + 2.65, .06], [y0 + 3.75, .06], [y1 - .5, .12], [y1 - .2, .25]]) k.sweep([[0, 0], [o, .05], [o, .17], [0, .2]].map(([a, b]) => [a, b + y]), path, { closed: false });
    k.mat('paint', '#3a3235'); k.box(5.7, .75, .4, 1.25, 3.75, .15);
  });
  spire(k, -.75, 0, { r: 1.75, yb: 10.5, y0: 11.95, y1: 13.75, n: 8, tint: ['slate', '#5f594f'], neck: ['paint', G], cornice: ['paint', G2], flare: .3 });
}
