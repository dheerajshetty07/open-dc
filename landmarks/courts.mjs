import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'District of Columbia Court of Appeals (old City Hall)', lon: -77.01770, lat: 38.89560, front: 180, replaces: ['b5836', 'b18053'], glow: 0.55, lod: [180, 700],
  clear: [[-28, -23], [54, -23], [54, 55], [30, 55], [22, 68], [3, 68], [-4, 55], [-28, 55]],
  info: 'George Hadfield’s Greek Revival City Hall, begun in 1820 and now the D.C. Court of Appeals, with the city’s first public statue of Abraham Lincoln out front.' };
const ST = '#cbbfa6', TR = '#d6ccb5', BS = '#b9ae98', F = 2.6;
export function build(k) {
  const L = k.lod, C = 12.7; // centre line of the south front
  // wall between two points; outward is +z of the local frame when travelling from a to b with +x
  const face = (x0, z0, x1, z1, h, ops, o) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz); k.at((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-dz, dx), () => { k.mat('limestone', ST); const a = ops ? ops(l) : []; k.wall(l, h, a, o); if (ops && L < 2) k.trims(a.filter(q => q.arch), { mat: 'limestone', tint: TR, w: .28, d: .12 }); }); };
  const bays = (sp = 4.1, upper = false) => l => { const n = Math.max(0, Math.floor(l / sp)), a = []; if (L === 2 || !n) return a; const s = l / n; for (let i = 0; i < n; i++) { const x = -l / 2 + s * (i + .5); a.push({ x, y: .6, w: 1.4, h: 1.3, mull: [2, 2] }); a.push({ x, y: F + 1.1, w: 1.9, h: 4.3, arch: true, mull: [3, 5] }); if (upper) a.push({ x, y: F + 7.4, w: 1.5, h: 2.0, mull: [2, 2] }); } return a; };
  const trim = (pts, closed = true) => { k.mat('limestone', TR).sweep([[.15, F - .35], [.22, F - .15], [.22, F], [0, F + .05]], pts, { closed }); };
  const band = (pts, y, h) => { k.mat('limestone', TR).entablature(pts, h, { kind: 'ionic', out: 0, inn: .4, dentil: L === 0 }); };
  const at = (y, fn) => k.at(0, y, 0, fn);
  // ---- rear range and central block (walls to 12.6 + entablature + attic)
  const main = [[-9.7, 32.8], [35.4, 32.8], [35.4, -.8], [22, -.8], [22, -19.9], [3.3, -19.9], [3.3, -.8], [-9.7, -.8]];
  face(-9.7, 32.8, 4, 32.8, 12.4, bays(4.4)); face(4, 32.8, 21.4, 32.8, 12.4, l => L === 2 ? [] : [-6.4, -3.2, 0, 3.2, 6.4].map(x => ({ x, y: F, w: 1.7, h: 4.4, fill: 'door', reveal: .4 })).concat([-6.4, -3.2, 0, 3.2, 6.4].map(x => ({ x, y: F + 5.4, w: 1.6, h: 1.8, mull: [2, 2] })))); face(21.4, 32.8, 35.4, 32.8, 12.4, bays(4.4));
  face(3.3, -.8, -9.7, -.8, 12.4, bays(4, true)); face(3.3, -19.9, 3.3, -.8, 12.4, bays(4.4, true)); face(22, -19.9, 3.3, -19.9, 12.4, bays(4.4, true)); face(22, -.8, 22, -19.9, 12.4, bays(4.4, true)); face(35.4, -.8, 22, -.8, 12.4, bays(4, true));
  trim(main); at(12.4, () => band(main, 0, 1.5));
  k.mat('limestone', ST).sweep([[0, 13.9], [0, 14.9], [-.4, 14.9], [-.4, 13.9]], Kit.ccw(main));
  k.mat('seam', '#63676a').prism(main, 13.8, 14, { walls: false });
  k.at(12.7, 14, 14, 0, () => { k.mat('seam', '#6d7276').hip(34, 26, 2.2, { over: 0, run: 9 }); });
  // ---- the two projecting wings
  for (const [x0, x1, court] of [[-25.3, -9.8, 1], [35.3, 50.8, -1]]) {
    const xm = (x0 + x1) / 2, zF = 51.7, zB = -1.6;
    face(x0, zF, x0 + 3.6, zF, 14.2, bays(3.4, true)); face(x1 - 3.6, zF, x1, zF, 14.2, bays(3.4, true));
    // portico in antis: four Ionic columns before a recessed wall
    face(x0 + 3.6, zF - 3, x1 - 3.6, zF - 3, 14.2, l => L === 2 ? [] : [-2.6, 0, 2.6].flatMap(x => [{ x, y: F + .2, w: 1.5, h: 4, mull: [2, 4] }, { x, y: F + 5.2, w: 1.5, h: 2.2, mull: [2, 2] }]));
    face(x0 + 3.6, zF, x0 + 3.6, zF - 3, 14.2); face(x1 - 3.6, zF - 3, x1 - 3.6, zF, 14.2);
    k.mat('limestone', BS).box(x1 - x0 - 7.2, F, 3, xm, 0, zF - 1.5); k.mat('limestone', ST).box(x1 - x0 - 7.2, 3.6, 1.2, xm, F + 8.2, zF - .6);
    for (let i = 0; i < 4; i++) k.mat('limestone', TR).at(x0 + 4.45 + i * (x1 - x0 - 8.9) / 3, F, zF - .7, () => k.column({ h: 8.2, r: .48, order: 'ionic' }));
    face(x1, zB, x0, zB, 14.2, bays(4, true));
    if (court > 0) { face(x0, zB, x0, zF, 14.2, bays(4.3, true)); face(x1, zF, x1, 32.8, 14.2, bays(4.6, true)); face(x1, 32.8, x1, zB, 14.2); }
    else { face(x1, zF, x1, zB, 14.2, bays(4.3, true)); face(x0, 32.8, x0, zF, 14.2, bays(4.6, true)); face(x0, zB, x0, 32.8, 14.2); }
    const o = Kit.rect(x1 - x0, zF - zB, xm, (zF + zB) / 2); trim([[x0 + 3.6, zF], [x0, zF], [x0, zB], [x1, zB], [x1, zF], [x1 - 3.6, zF]].reverse(), false);
    at(11.8, () => band(o, 0, 1.4)); k.mat('limestone', ST).prism(o, 13.2, 14.2, { top: false, walls: false }); at(14.2, () => band(o, 0, .8));
    k.mat('limestone', ST).sweep([[0, 15], [0, 16.4], [.12, 16.5], [.12, 16.75], [-.45, 16.75], [-.45, 15]], Kit.ccw(o));
    k.mat('seam', '#63676a').prism(o, 15.4, 15.6, { walls: false });
    if (L < 2) { k.mat('seam', '#6d7276').at(xm, 15.6, 25, () => k.hip(12, 46, 1.6, { over: 0, run: 5 })); }
  }
  // ---- central portico: six Ionic columns, inscribed frieze and pediment
  k.mat('limestone', BS).box(17.6, F, 6.8, C, -.02, 36); k.box(17.6, 1.5, 6.8, C, -1.5, 36);
  for (let i = 0; i < 6; i++) k.mat('limestone', TR).at(C - 7.5 + i * 3, F, 38.5, () => k.column({ h: 8.4, r: .55, order: 'ionic' }));
  for (const x of [C - 7.5, C + 7.5]) k.mat('limestone', TR).at(x, F, 35.4, () => k.column({ h: 8.4, r: .55, order: 'ionic' }));
  k.mat('limestone', TR).box(16.4, 1.7, 7.1, C, 11, 35.8); k.box(17.2, .25, 7.6, C, 12.7, 35.9); k.box(16.8, .15, 7.35, C, 11.55, 35.85);
  k.at(C, 12.18, 39.4, () => k.text('DISTRICT OF COLUMBIA COURT OF APPEALS', { size: .52, color: '#3d372b', spacing: .06 }));
  k.mat('limestone', TR).at(C, 12.95, 32.4, () => { k.pediment(17.2, 3.2, 7.2); }); k.mat('seam', '#63676a').at(C, 13.0, 35.4, () => k.gable(16.4, 6.0, 2.9, 0));
  if (L < 2) { k.mat('iron'); for (const x of [-6, 0, 6]) { k.box(.04, 3, .04, C + x, 8, 36); k.keep(() => k.mat('glass', '#e8dcae').box(.45, .75, .45, C + x, 7.3, 36)); k.light(C + x, 7.3, 36.5, { r: 8 }); } }
  // ---- the great flight of granite steps, cheek walls and lamps
  k.mat('granite', '#b6b1a8').at(C, -.02, 39.4, () => k.steps(19, 17, F / 17, .36));
  k.mat('granite', '#aba69d'); for (const x of [C - 10.2, C + 10.2]) { k.box(1.4, F + .2, 2.4, x, -.2, 40.4); k.box(1.4, 1.5, 3.8, x, -.5, 43.4); if (L < 2) k.keep(() => { k.mat('iron').at(x, F, 40.4, () => { k.cylinder(.1, 3.4, { seg: 8 }); for (const s of [-1, 0, 1]) k.keep(() => k.mat('glass', '#eee8cf').ellipsoid(.24, .28, .24, { x: s * .5, y: s ? 3.3 : 3.75, seg: 8 })); k.box(1.1, .07, .07, 0, 3.0); k.light(0, 4, 0, { r: 11 }); }); }); }
  // ---- Lot Flannery's Lincoln (1868), marble, on his granite pedestal
  k.at(12.7, 0, 62.5, () => {
    k.mat('granite', '#8f8c87').box(6.4, 1.0, 3.6, 0, -.4, 0); k.mat('mulch').box(5.8, .05, 3.0, 0, .6, 0); if (L < 2) { k.mat('hedge', '#55693a'); for (let i = -4; i <= 4; i++) k.ellipsoid(.4, .35, .5, { x: i * .65, y: .65, z: .85, seg: 7 }); }
    k.mat('granite', '#cfccc3').box(2.3, .45, 2.3, 0, .55); k.box(1.75, 2.9, 1.75, 0, 1.0); k.box(2.05, .25, 2.05, 0, 3.9);
    k.at(0, 2.9, .9, () => k.text('LINCOLN', { size: .27, color: '#4c473d', spacing: .15 }));
    k.at(0, 4.15, 0, () => { k.mat('marble', '#e6e2d8'); k.figure(2.35, 'stand'); k.lathe([[.34, .55], [.27, 1.2], [.22, 1.5]], { seg: 12 }); k.at(.5, 0, .02, () => k.cylinder(.13, 1.2, { seg: 10 })); });
  });
  for (const x of [C - 15, C + 15]) k.at(x, 0, 47, () => k.flag(13, x < C ? {} : { kind: 'dc' }));
}
