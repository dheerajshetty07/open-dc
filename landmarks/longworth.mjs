// Longworth House Office Building, 1933: granite and rusticated marble base, Ionic order above, and a pedimented
// eight-column portico on Independence Avenue. Trapezoidal plan against New Jersey Avenue. +z faces north.
import { flip, edges, on, ring, cornice, band, face, baysOf, pilasters, columns, roof, stoop, offset, plant } from './_congress.mjs';
const M = '#e1ded4', G = '#bab6ad';
const outline = flip([[-4, -68.7], [4.8, -68.7], [4.8, -72.4], [31, -72.4], [31, -68.7], [42, -68.7], [73, 50], [65, 61.2], [-3, 61.2], [-3, 51], [-6.2, 51], [-6.2, 31], [-3, 31], [-3, 1], [-9, 1], [-9, -10], [-3, -10], [-3, -35], [-6.5, -35], [-6.5, -56], [-4, -56]]);
const court = flip([[11, -6.7], [41.5, -7.5], [53.2, 33.5], [50.5, 38.2], [14.9, 38.2], [11, 33.6]]);
export const meta = { name: 'Longworth House Office Building', lon: -77.00880, lat: 38.88670, front: 0, glow: 0.35, replaces: ['b1985'], lod: [200, 750], info: 'A House office building (1933); the Ways and Means Committee meets here.' };
const BASE = 10.6, SH = 19.4, ENT = 21.8, TOP = 25;
export function build(k) {
  const low = [{ y: -2, h: 1.8, w: 1.6 }, { y: 1.4, h: 1.9, w: 1.6 }, { y: 4.6, h: 2.6, w: 1.7, key: true, surround: .15, sill: true }, { y: 8, h: 1.7, w: 1.6, surround: .12 }].map(r => ({ ...r, mull: [2, 2] }));
  const up = [{ y: BASE + .9, h: 3.1, w: 1.8, mull: [2, 4], sill: true, head: true, surround: .2, ped: i => i % 2 ? 'seg' : 'tri' }, { y: BASE + 5.4, h: 2.3, w: 1.7, sill: true, surround: .16 }];
  const attic = [{ y: ENT + .7, h: 1.7, w: 1.6, mull: [2, 2], surround: .12 }];
  for (const e of edges(outline, { front: 0 })) on(k, e, L => {
    const h = L / 2, porch = e.dir === 'n' && L > 22 && L < 30;
    k.mat('granite', G); face(k, -h, h, -10, -4, { rows: [] });
    face(k, -h, h, -4, 4, { pitch: 4.2, rows: low.slice(0, 2), rustic: [-4, 3.8, .9] });
    k.mat('marble', M); face(k, -h, h, 4, BASE, { pitch: 4.2, rows: low.slice(2), rustic: [4, BASE - .4, .6] });
    face(k, -h, h, ENT, TOP, { pitch: 4.2, rows: attic });
    if (porch) return portico(k, L);
    face(k, -h, h, BASE, ENT, { pitch: 4.4, rows: up });
    if (L > 8) { const B = baysOf(-h, h, 4.4), xs = Array.from({ length: B.n + 1 }, (_, i) => Math.max(-h + .55, Math.min(h - .55, -h + i * B.s)));
      if (L > 15 && L < 22) columns(k, xs.slice(1, -1), BASE, SH - BASE, .5, 'ionic', .25, false);
      else pilasters(k, xs, BASE, SH - BASE, { w: .85, d: .24 }); }
  });
  function portico(k, L) {
    const h = L / 2, xs = Array.from({ length: 8 }, (_, i) => -11.55 + i * 3.3);
    face(k, -h, h, BASE, SH + .02, { xs: xs.slice(1).map((x, i) => (x + xs[i]) / 2), rows: up, z: -1.4 });
    k.quad([-h, BASE, 0], [h, BASE, 0], [h, BASE, -1.4], [-h, BASE, -1.4]); k.quad([-h, SH, -1.4], [h, SH, -1.4], [h, SH, 0], [-h, SH, 0]);
    for (const s of [-1, 1]) k.box(.5, SH - BASE, 1.4, s * (h - .25), BASE, -.7, 'ud');
    k.box(L + .6, .7, 2.2, 0, BASE - .7, .2); columns(k, xs, BASE, SH - BASE, .62, 'ionic', .35);
    k.box(L + .2, ENT - SH, 2.1, 0, SH, -.05); k.sweep(cornice(ENT - .85, .85, .9), [[-h - .1, 1], [h + .1, 1]], { closed: false });
    k.at(0, ENT, -.2, () => k.pediment(L + 1.4, 4.6, 1.9, { rake: .65 }));
    k.at(0, SH + .9, 1.02, () => k.text('LONGWORTH HOUSE OFFICE BUILDING', { size: .55 }));
    const G0 = 5.3; const doors = [-6.6, -3.3, 0, 3.3, 6.6];
    for (const x of doors) { k.mat('bronze', '#3a3024'); k.box(2.1, 3.7, .14, x, G0 + .5, .07, 'b'); k.mat('glass'); k.box(1.4, 2.6, .05, x, G0 + .8, .17, 'b'); k.mat('marble', M); k.box(2.6, .4, .35, x, G0 + 4.2, .18, 'b'); }
    stoop(k, 0, G0 + .5, G0 - .2, 22, { landing: 2 });
  }
  k.mat('granite', G); ring(k, band(3.75, .5, .25), outline);
  k.mat('marble', M); ring(k, cornice(BASE - .6, .6, .45), outline); ring(k, cornice(ENT - .85, .85, .9), outline, [court]);
  ring(k, band(SH, .5, .1), outline); ring(k, band(SH + .65, .1, .15), outline); ring(k, cornice(TOP - .45, .45, .4), outline, [court]); ring(k, band(TOP - .02, .6, -.03), outline);
  if (k.lod === 0) for (const e of edges(outline, { front: 0 })) on(k, e, L => { const n = Math.floor(L / .75); for (let i = 0; i < n; i++) k.box(.3, .2, .3, -L / 2 + (i + .5) * L / n, ENT - .76, .22, 'bu'); });
  for (const e of edges(court, { hole: true, front: 0 })) on(k, e, L => { k.mat('limestone', '#cbc5b7'); face(k, -L / 2, L / 2, -5, TOP, { plain: true, pitch: 4.2, rows: [...low, ...up, ...attic].map(r => ({ ...r, mull: [1, 2], sill: false, head: false, key: false, ped: undefined, surround: 0 })) }); });
  k.mat('roof', '#a8a8a2'); k.prism(outline, TOP - .12, TOP - .1, { walls: false, holes: [court] });
  roof(k, flip([[-1.5, -65], [39.5, -65], [69, 49], [63.5, 57.5], [-1.5, 57.5]]), [offset(court, 1.5)], TOP - .1, TOP + 3.2, 4.2, { seams: 1.8, tint: '#719f90' });
  plant(k, TOP + 3.2, [[-20, 42, 14, 9, 1.4], [-18, -45, 10, 14, 1.6]]);
}
