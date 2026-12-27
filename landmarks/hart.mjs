// Hart Senate Office Building, 1982: white marble grid of deep double-height bays with bronze glass, over an
// enclosed atrium. +z faces south to Constitution Avenue; the west side joins the Dirksen building.
import { edges, on, ring, band, face, baysOf, plant, stoop } from './_congress.mjs';
const M = '#e7e5de', D = '#2e2a24';
const outline = [[-50.6, -64.4], [-.2, -64.4], [-.2, -27.9], [27.3, -27.9], [27.3, 39.9], [0, 39.9], [0, 76.4], [-50.6, 76.4]];
export const meta = { name: 'Hart Senate Office Building', lon: -77.00410, lat: 38.89290, front: 180, glow: 0.3, lod: [200, 750], info: 'The newest Senate office building (1982); Calder’s “Mountains and Clouds” stands in its atrium.' };
const TOP = 26, ROOF = 28.5, F0 = 4.9;
/** double-height bay: bronze frame, two floors of glass and a dark spandrel between */
const bay = (k, o) => { k.mat('glass', '#2b2f30'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); k.solid(false); k.mat('paint', D); k.box(o.w, .75, .12, 0, o.h * .5 - .38, .06, 'b'); if (k.lod === 0) { for (const x of [-o.w / 6, o.w / 6]) k.box(.08, o.h, .08, x, 0, .05, 'b'); for (const y of [0, o.h * .25, o.h * .75, o.h - .1]) k.box(o.w, .09, .08, 0, y, .05, 'b'); k.mat('marble', M); k.box(o.w, .3, .55, 0, o.h * .5 - .12, .3, 'b'); } };
export function build(k) {
  const rows = [0, 1, 2].map(i => ({ y: F0 + .55 + i * 7.0, h: 6.1, w: 2.75, fill: bay, reveal: .95 }));
  for (const e of edges(outline)) on(k, e, L => {
    const h = L / 2, party = e.mid[0] < -50;
    k.mat('marble', M); face(k, -h, h, -10, -3, { rows: [] });
    if (party) { face(k, -h, h, -3, ROOF, { rows: [] }); return; }
    const end = 1.9;
    face(k, -h, h, -3, F0, { xs: L > 6 ? baysOf(-h + end, h - end, 3.7).xs : [], rows: [{ y: -2.6, h: 1.5, w: 2.4, mull: [2, 1], reveal: .5 }, { y: .5, h: 3.5, w: 2.75, mull: [3, 2], reveal: .9, frame: { mat: 'bronze', tint: D, w: .09 } }] });
    face(k, -h, h, F0, TOP, { xs: L > 6 ? baysOf(-h + end, h - end, 3.7).xs : [], rows });
    face(k, -h, h, TOP, ROOF, { xs: L > 6 ? baysOf(-h + end, h - end, 3.7).xs : [], rows: [{ y: TOP + .55, h: 1.35, w: 2.75, reveal: .8, mull: [3, 1], frame: { mat: 'bronze', tint: D, w: .07 } }] });
  });
  k.mat('granite', '#aaa9a5'); ring(k, band(-.5, .8, .22), outline);
  k.mat('marble', M); ring(k, band(F0 - .15, .35, .14), outline); ring(k, band(TOP - .05, .4, .2), outline); ring(k, band(ROOF - .1, .7, .04), outline);
  k.mat('roof', '#c4c4bf'); k.prism(outline, ROOF - .02, ROOF, { walls: false });
  k.mat('marble', M); k.box(35, 2.5, 26, -21.5, ROOF, 5, 'd'); k.mat('roof', '#b9bab5'); k.box(34, .1, 25, -21.5, ROOF + 2.5, 5, 'd');
  // atrium skylight grid and rooftop plant
  if (k.lod < 2) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { k.mat('paint', '#d9d9d4'); k.box(4.6, .45, 4.6, -35 + i * 5.6, ROOF + 2.6, -4 + j * 5.8, 'd'); k.mat('glass', '#7d929a'); k.box(4.1, .08, 4.1, -35 + i * 5.6, ROOF + 3.05, -4 + j * 5.8, 'd'); }
  plant(k, ROOF, [[-30, -45, 16, 18, 2.2], [-12, -40, 7, 22, 1.8], [-28, 52, 18, 20, 2.0], [12, 8, 12, 30, 1.6]]);
  // entrances on Second Street (east) and Constitution Avenue (south)
  const entry = (name, gy, w) => { k.mat('bronze', D); k.box(w, 4.3, .2, 0, .3, -.25, 'b'); k.mat('glass', '#222a2e'); for (let i = -1; i <= 1; i++) k.box(w / 3 - .35, 3.1, .05, i * w / 3, .5, -.13, 'b'); k.mat('marble', M); k.box(w + 1.6, .75, 1.6, 0, 4.6, .5); k.at(0, 4.98, 1.32, () => k.text(name, { size: .34 })); stoop(k, 0, .3, gy, w + 1, { landing: 1.2 }); };
  k.at(27.3, 0, 6, Math.PI / 2, () => entry('HART SENATE OFFICE BUILDING', -.4, 10.5));
  k.at(-25, 0, 76.4, () => entry('HART SENATE OFFICE BUILDING', .2, 10.5));
}
