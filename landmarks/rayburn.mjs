// Rayburn House Office Building, 1965: an H-shaped white marble block on a granite base, tall window strips between
// flat piers, a set-back top floor and hipped central roof. +z faces north to Independence Avenue.
import { flip, edges, on, ring, cornice, band, face, baysOf, pilasters, columns, plant, roof, stoop, offset } from './_congress.mjs';
const M = '#dfdcd3', G = '#b9b4ab', SP = '#77756c';
const outline = flip([[-117, -55.4], [-29.5, -55.4], [-29.5, -37], [-18, -37], [-18, -43.5], [10, -43.5], [10, -36.8], [21.5, -36.8], [21.5, -55.4], [109.2, -55.4], [109.2, -16.4], [92.6, -16.4], [92.6, -29.5], [48, -29.5], [48, -21.6], [53, -21.6], [53, 1.2], [57.8, 1.2], [57.8, 28], [53, 28], [53, 50.8], [48, 50.8], [48, 59], [93.6, 59], [93.6, 41.4], [114.5, 41.4], [114.5, 84.5], [-117, 84.5], [-117, 45.3], [-100.6, 45.3], [-100.6, 58.5], [-56, 58.5], [-56, 50.7], [-61, 50.7], [-61, -21.7], [-55.7, -21.7], [-55.7, -29.7], [-100.6, -29.7], [-100.6, -16.4], [-117, -16.4]]);
const court = flip([[-30.6, -11.6], [22.8, -11.6], [22.8, 0], [17.2, 0], [17.2, 29], [22.8, 29], [22.8, 40.6], [-30.6, 40.6], [-30.6, 29], [-25.4, 29], [-25.4, 0], [-30.6, 0]]);
export const meta = { name: 'Rayburn House Office Building', lon: -77.01050, lat: 38.88690, front: 0, glow: 0.3, replaces: ['b2019'], lod: [220, 850], info: 'The largest House office building (1965), with its own subway to the Capitol.' };
const BASE = 7, COR = 19.2, ATT = 23.3, UP = 28.3;
const strip = (k, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); k.solid(false); k.mat('paint', SP); for (const f of [1 / 3, 2 / 3]) k.box(o.w, .9, .07, 0, o.h * f - .5, .04, 'b'); if (k.lod === 0) { k.mat('paint', '#d8d6cd'); k.box(.08, o.h, .05, 0, 0, .04, 'b'); for (const f of [.2, .53, .86]) k.box(o.w, .06, .05, 0, o.h * f, .04, 'b'); } };
export function build(k) {
  const low = [{ y: -7.2, h: 2, w: 1.7 }, { y: -3.6, h: 2, w: 1.7 }, { y: .4, h: 2.4, w: 1.8 }, { y: 4, h: 2.1, w: 1.8 }].map(r => ({ ...r, mull: [2, 2] }));
  const shaft = [{ y: BASE + 1, h: COR - BASE - 1.9, w: 2.3, fill: strip, reveal: .6 }];
  const attic = [{ y: COR + 1.2, h: 1.9, w: 1.7, mull: [2, 1] }];
  for (const e of edges(outline, { front: 0 })) on(k, e, L => {
    const h = L / 2, porch = e.dir === 'n' && e.mid[1] > 40 && L > 24 && L < 32, wingEnd = L > 36 && L < 45 && (e.dir === 'e' || e.dir === 'w');
    k.mat('limestone', G); face(k, -h, h, -11, -8, { rows: [] });
    face(k, -h, h, -8, BASE, { pitch: 4.6, rows: low, rustic: [-7, BASE - .2, 1.1] });
    k.mat('marble', M); face(k, -h, h, COR, ATT, { pitch: 4.6, rows: attic });
    if (porch) return portico(k, L);
    if (L < 9) return face(k, -h, h, BASE, COR, { rows: [] });
    const end = L > 60 ? 12 : 1.6;
    for (const s of [-1, 1]) face(k, s > 0 ? h - end : -h, s > 0 ? h : -h + end, BASE, COR, { xs: end > 5 ? [s * (h - end / 2) - 2.4, s * (h - end / 2) + 2.4] : [], rows: [0, 1, 2].map(i => ({ y: BASE + 1 + i * 3.7, h: 2.3, w: 1.6, mull: [2, 2], sill: true, head: i === 0, surround: .18 })) });
    face(k, -h + end, h - end, BASE, COR, { pitch: 4.9, rows: shaft });
    const B = baysOf(-h + end, h - end, 4.9), xs = Array.from({ length: B.n + 1 }, (_, i) => -h + end + i * B.s);
    k.mat('marble', M);
    if (wingEnd) { columns(k, xs.slice(1, -1), BASE, COR - BASE - .9, .65, 'doric', .5, false); k.box(L - 2, .9, 1.4, 0, COR - .9, .2); pilasters(k, [-h + 1.2, h - 1.2], BASE, COR - BASE, { w: 1.6, d: .5 }); }
    else pilasters(k, xs, BASE, COR - BASE, { w: 1.3, d: .3 });
  });
  function portico(k, L) {
    // the Independence Avenue entrance: a colonnade above the doors, a broad flight of steps and two marble figures
    const h = L / 2, xs = [-11.5, -6.9, -2.3, 2.3, 6.9, 11.5];
    face(k, -h, h, BASE, COR, { xs: [-9.2, -4.6, 0, 4.6, 9.2], rows: shaft });
    k.mat('marble', M); k.box(L - .4, .8, 2.4, 0, BASE - .8, .8); columns(k, xs, BASE, COR - BASE - 1.2, .72, 'doric', 1.2);
    k.box(L, 1.3, 2.4, 0, COR - 1.2, .8); k.sweep(cornice(COR - .3, .8, .8), [[-h, 2], [h, 2]], { closed: false });
    k.glow(.55); k.at(0, COR - .65, 2.05, () => k.text('RAYBURN HOUSE OFFICE BUILDING', { size: .62 }));
    for (const x of [-5.6, 0, 5.6]) { k.mat('bronze', '#3a3024'); k.box(3, 4.6, .12, x, 1.2, .06, 'b'); k.mat('glass'); k.box(2.2, 3.4, .05, x, 1.5, .14, 'b'); }
    stoop(k, 0, 1.2, -1.2, 24, { landing: 3, lamps: false });
    for (const s of [-1, 1]) k.at(s * 15.5, -2, 5.2, () => { k.mat('granite', G).box(4.4, 4.2, 4.4); k.box(4.9, .4, 4.9, 0, 4.2); k.mat('marble', '#e8e5dc'); k.box(2.6, 1.2, 2.4, 0, 4.6, -.3); k.at(0, 4.6, .3, () => k.figure(4.3, 'seated')); k.light(0, 4.5, 3, { r: 12 }); });
    k.glow(.3);
  }
  k.mat('marble', M); ring(k, band(BASE - .4, .65, .4), outline); ring(k, cornice(COR - .2, 1.0, 1.0), outline, [court]); ring(k, cornice(ATT - .4, .4, .3), outline, [court]); ring(k, band(ATT - .02, .9, -.03), outline);
  if (k.lod === 0) for (const e of edges(outline, { front: 0 })) on(k, e, L => { const n = Math.floor(L / 1.2); for (let i = 0; i < n; i++) k.box(.45, .26, .4, -L / 2 + (i + .5) * L / n, COR - .12, .26, 'bu'); });
  k.mat('roof', '#cfcec8'); k.prism(outline, ATT - .12, ATT - .1, { walls: false, holes: [court] });
  for (const e of edges(court, { hole: true, front: 0 })) on(k, e, L => { k.mat('limestone', '#cbc5b7'); face(k, -L / 2, L / 2, -8, ATT, { plain: true, pitch: 4.4, rows: [...low.slice(2), { y: BASE + 1.5, h: 2.4, w: 1.8 }, { y: BASE + 5.5, h: 2.4, w: 1.8 }, { y: BASE + 9.5, h: 2.4, w: 1.8 }, ...attic].map(r => ({ ...r, mull: [1, 2] })) }); });
  // set-back top storey, stepped around the light court
  const top = offset(outline, -2.1);
  for (const e of edges(top, { front: 0 })) on(k, e, L => { k.mat('marble', M); face(k, -L / 2, L / 2, ATT - .1, UP, { pitch: 4.6, rows: [{ y: ATT + 1.5, h: 2.2, w: 1.8, mull: [2, 2] }] }); });
  ring(k, cornice(UP - .35, .45, .35), top);
  k.mat('roof', '#dcdbd6'); k.prism(top, UP - .02, UP, { walls: false, holes: [court] });
  for (const e of edges(court, { hole: true, front: 0 })) on(k, e, L => { k.mat('limestone', '#cbc5b7'); face(k, -L / 2, L / 2, ATT, UP, { plain: true, pitch: 4.4, rows: [{ y: ATT + 1.5, h: 2, w: 1.7, mull: [1, 2] }] }); });
  // central raised block with its hipped roof
  const mid = flip([[-45.4, -34.9], [36.6, -34.9], [36.6, 61.9], [-45.4, 61.9]]), well = flip([[-31.1, -12.8], [22.6, -12.8], [22.6, 39.8], [-31.1, 39.8]]);
  for (const e of edges(mid, { front: 0 })) on(k, e, L => { k.mat('marble', M); face(k, -L / 2, L / 2, UP, 32.3, { pitch: 4.6, rows: [{ y: UP + 1.1, h: 2, w: 1.8, mull: [2, 1] }] }); });
  ring(k, cornice(31.9, .5, .45), mid);
  k.mat('roof', '#b9bbb6'); { const pr = [[0, 32.4], [-4.2, 35.2]]; k.sweep(pr, mid); const a = offset(mid, -4.2); k.sweep([[0, 31.5], [-.05, 35.2]].map(([o, y]) => [-o, y]).reverse(), well); k.prism(a, 35.18, 35.2, { walls: false, holes: [offset(well, .05)] }); k.prism(well, 31.48, 31.5, { walls: false }); }
  plant(k, UP, [[-84, 38, 22, 9, 1.6], [76, 36, 20, 9, 1.6], [-84, -71, 30, 10, 1.6], [70, -71, 30, 10, 1.6], [-77, -15, 7, 30, 1.4]]);
  plant(k, 31.5, [[3, -13, 20, 14, 2.6]]);
}
