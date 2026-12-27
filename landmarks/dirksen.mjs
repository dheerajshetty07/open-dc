// Dirksen Senate Office Building, 1958: stripped classical white marble, three-storey window strips with dark
// spandrels, pedimented centre on First Street, two attic floors and a green copper roof. +z faces south.
import { edges, on, ring, cornice, band, face, baysOf, pilasters, plant, roof, stoop, offset } from './_congress.mjs';
const M = '#e2dfd6', G = '#aaa9a5', SP = '#3c4640';
const outline = [[-47.5, -52], [36.2, -52], [36.2, 86], [-47.5, 86], [-47.5, 31], [-50.5, 31], [-50.5, 3.5], [-47.5, 3.5]];
const courts = [[[-23.8, -28.3], [12, -28.3], [12, 2], [-23.8, 2]], [[-23.8, 30.8], [12, 30.8], [12, 64], [-23.8, 64]]];
export const meta = { name: 'Dirksen Senate Office Building', lon: -77.00510, lat: 38.89300, front: 180, glow: 0.3, replaces: ['b2027'], lod: [200, 750], info: 'A 1958 Senate office building; many Senate committee hearings are held here.' };
const BASE = 6.6, SH = 18.4, COR = 20.9, ATT = 25;
/** tall opening: three floors of glass split by dark bronze spandrels */
const strip = (k, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); k.solid(false); k.mat('paint', SP); for (const f of [1 / 3, 2 / 3]) k.box(o.w, 1.05, .08, 0, o.h * f - .55, .05, 'b'); if (k.lod === 0) { k.mat('paint', '#b9bcb6'); k.box(.07, o.h, .05, 0, 0, .04, 'b'); for (const f of [.18, .51, .84]) k.box(o.w, .06, .05, 0, o.h * f, .04, 'b'); } };
export function build(k) {
  const lowRows = [{ y: -2.7, h: 1.6, w: 1.7, mull: [1, 2] }, { y: .8, h: 2.1, w: 1.8, mull: [2, 2], surround: .12, sill: true }, { y: 3.9, h: 1.9, w: 1.8, mull: [2, 2] }];
  const shaft = w => [{ y: BASE + .9, h: SH - BASE - 1.6, w, fill: strip, reveal: .5 }];
  const attic = [{ y: COR + .55, h: 1.35, w: 1.6, mull: [2, 1] }, { y: COR + 2.45, h: 1.0, w: 1.5, mull: [2, 1] }];
  for (const e of edges(outline)) on(k, e, L => {
    const h = L / 2, party = e.mid[0] > 36, porch = e.mid[0] < -49 && L > 20;
    k.mat('marble', M); face(k, -h, h, -10, -3, { rows: [] });
    if (party) { face(k, -h, h, -3, ATT, { rows: [] }); return; }
    face(k, -h, h, -3, BASE, { pitch: 4.4, rows: porch ? lowRows.slice(0, 1) : lowRows, rustic: [-.5, BASE - .3, .75] });
    face(k, -h, h, COR, ATT, { pitch: 3.9, rows: attic });
    if (porch) return portico(k, L);
    const end = L > 50 ? 9.5 : 0;
    if (end) for (const s of [-1, 1]) face(k, s > 0 ? h - end : -h, s > 0 ? h : -h + end, BASE, COR, { xs: [s * (h - end / 2) - 2, s * (h - end / 2) + 2], rows: [{ y: BASE + 1.2, h: 2.5, w: 1.5, mull: [2, 3], sill: true, head: true }, { y: BASE + 5.4, h: 2.3, w: 1.5, mull: [2, 3], sill: true }, { y: BASE + 9.4, h: 2.1, w: 1.5, mull: [2, 2], sill: true }] });
    face(k, -h + end, h - end, BASE, COR, { pitch: 4.4, rows: shaft(2.2) });
    if (L > 20) { const B = baysOf(-h + end, h - end, 4.4); k.mat('marble', M); pilasters(k, Array.from({ length: B.n + 1 }, (_, i) => -h + end + i * B.s), BASE, SH - BASE, { w: 1.25, d: .34 }); }
  });
  function portico(k, L) {
    const h = L / 2, xs = [-11.4, -6.9, -2.3, 2.3, 6.9, 11.4];
    face(k, -h, h, BASE, COR, { xs: xs.slice(1).map((x, i) => (x + xs[i]) / 2), rows: shaft(2.0) });
    k.mat('marble', M); k.box(L - .6, .8, 1.6, 0, BASE - .8, .5); pilasters(k, xs, BASE, SH - BASE, { w: 1.5, d: .85 });
    k.box(L - .2, COR - SH, 1.3, 0, SH, .3); k.sweep(cornice(COR - .75, .75, .8), [[-h, .95], [h, .95]], { closed: false });
    k.at(0, COR, 0, () => k.pediment(L + .6, 4.4, 1.7, { rake: .55, sculpt: k2 => { if (k2.lod) return; k2.keep(() => { k2.mat('marble', '#d4d0c5'); k2.ellipsoid(.75, 1.15, .3, { y: 1.3, z: .2, seg: 14 }); k2.ellipsoid(.38, .38, .3, { y: 2.55, z: .25, seg: 10 }); for (const s of [-1, 1]) { k2.limb([s * .5, 1.7, .2], [s * 3.6, 1.35, .2], .34, .1); k2.limb([s * .5, 1.1, .2], [s * 2.8, .6, .2], .24, .08); k2.ellipsoid(1.1, .45, .25, { x: s * 5.6, y: .5, z: .15, seg: 10 }); } }); } }));
    k.at(0, SH + .75, .98, () => k.text('EVERETT McKINLEY DIRKSEN', { size: .6 }));
    for (const x of [-4.6, 0, 4.6]) { k.mat('bronze', '#3a3024'); k.box(2.5, 4.4, .12, x, .2, .06, 'b'); k.mat('glass'); k.box(1.7, 3.2, .05, x, .5, .14, 'b'); k.mat('granite', G); k.box(3.2, .45, .5, x, 4.6, .25, 'b'); }
    stoop(k, 0, .2, -3.0, 19, { landing: 1.4 });
  }
  k.mat('granite', G); ring(k, band(-.6, 1.0, .25), outline);
  k.mat('marble', M); ring(k, band(BASE - .35, .55, .28), outline); ring(k, cornice(SH, .7, .3), outline); ring(k, cornice(COR - .7, .7, .85), outline); ring(k, cornice(ATT - .45, .45, .4), outline, courts);
  ring(k, band(ATT - .02, .7, -.02), outline);
  if (k.lod === 0) for (const e of edges(outline)) on(k, e, L => { const n = Math.floor(L / .9); for (let i = 0; i < n; i++) k.box(.34, .2, .3, -L / 2 + (i + .5) * L / n, COR - .62, .2, 'bu'); });
  // court walls
  for (const c of courts) for (const e of edges(c, { hole: true })) on(k, e, L => { k.mat('limestone', '#cdc8ba'); face(k, -L / 2, L / 2, -5, ATT, { plain: true, pitch: 4.2, rows: [...lowRows.slice(1), ...shaft(2), ...attic].map(r => ({ ...r, sill: false, surround: 0, fill: undefined, mull: [1, 3] })) }); });
  for (const c of courts) { k.mat('roof', '#8d8d88'); k.prism(c, 3.6, 3.8, { walls: false }); }
  k.mat('roof', '#9b9c97'); k.prism(outline, ATT - .12, ATT - .1, { walls: false, holes: courts });
  roof(k, [[-45.8, -50.3], [35.8, -50.3], [35.8, 84.3], [-45.8, 84.3]], courts.map(c => offset(c, 1.5)), ATT - .1, 28.5, 5.5, { seams: 2 });
  plant(k, 28.5, [[-33, 16, 7, 12, 2.2], [22, 16, 8, 20, 2.0], [-6, 16, 10, 9, 2.8], [-6, -38, 9, 5, 1.6], [-6, 74, 9, 5, 1.6]]);
}
