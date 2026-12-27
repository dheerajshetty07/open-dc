// Cannon (1908) and Russell (1909), Carrere & Hastings' twins: rusticated base, giant paired Doric colonnades
// between end pavilions, balustrade, and a rotunda entrance cut across the corner nearest the Capitol.
import { edges, on, ring, cornice, band, face, baysOf, pilasters, columns, loggia, roof, stoop, offset } from './_congress.mjs';
const M = '#e3e0d6', M2 = '#d8d5cb', G = '#bdbab2';

export function twin(k, { outline, court, roofLine, front, base, top, low, colSides, gy, name, seed = 0 }) {
  const ent = top + 2.3, bal = ent + 1.25, H = top - base, lod = k.lod;
  const rowsBase = [{ y: base - 12.2, h: 1.7, w: 1.5 }, { y: base - 9.4, h: 2.0, w: 1.6 }, { y: base - 6.4, h: 2.7, w: 1.7, arch: false, key: true, surround: .16, sill: true }, { y: base - 3, h: 2.1, w: 1.6, mull: [2, 2], surround: .14 }];
  const rowsUp = [{ y: base + .5, h: H * .34, w: 1.9, mull: [2, 4], sill: true, head: true, surround: .22, ped: i => i % 2 ? 'seg' : 'tri' }, { y: base + H * .50, h: H * .22, w: 1.8, surround: .18, sill: true }, { y: base + H * .77, h: H * .17, w: 1.8, surround: .14, sill: true }];
  const E = edges(outline, { front }), isRot = e => e.diag && e.L < 17;
  for (const e of E) on(k, e, L => {
    const h = L / 2; k.mat('marble', M);
    face(k, -h, h, -10, low, { rows: [] });
    if (isRot(e)) return rotunda(k, L);
    const colon = L > 40 && colSides.includes(e.dir);
    face(k, -h, h, low, base, { pitch: colon ? undefined : 4.3, xs: colon ? baysOf(-h, h, 4.3).xs : undefined, rows: rowsBase, rustic: [low, base - .3, .62] });
    if (!colon) {
      face(k, -h, h, base, ent + .02, { pitch: 4.3, rows: rowsUp });
      if (L > 30) { const B = baysOf(-h, h, 4.3); pilasters(k, Array.from({ length: B.n + 1 }, (_, i) => Math.max(-h + .6, Math.min(h - .6, -h + i * B.s))), base, H, { w: .8, d: .22 }); }
      return;
    }
    const P = 13.5;
    for (const s of [-1, 1]) { const c = s * (h - P / 2);
      face(k, c - P / 2, c + P / 2, base, ent + .02, { xs: [c - 3.6, c, c + 3.6], rows: rowsUp });
      k.mat('marble', M); pilasters(k, [c - 5.9, c - 1.8, c + 1.8, c + 5.9], base, H, { w: .95, d: .42 });
    }
    const x0 = -h + P, x1 = h - P, n = Math.max(2, Math.round((x1 - x0) / 6.4)), s = (x1 - x0) / n;
    k.mat('marble', M2); loggia(k, x0, x1, base, top + .02, 2.1, rowsUp, { xs: Array.from({ length: n }, (_, i) => x0 + s * (i + .5)) });
    k.mat('marble', M);
    face(k, x0, x1, top, ent + .02, { rows: [] });
    const cx = []; for (let i = 0; i <= n; i++) { const x = x0 + i * s; if (i === 0) cx.push(x + .75); else if (i === n) cx.push(x - .75); else cx.push(x - .78, x + .78); }
    columns(k, cx, base, H, .6, 'doric', -.72, false);
  });
  // plinth, base cornice, entablature and parapet all the way round
  k.mat('granite', G); ring(k, band(low - .2, .5, .22), outline);
  k.mat('marble', M); ring(k, cornice(base - .55, .55, .45), outline, [court]);
  if (lod < 2) { ring(k, band(base - 3.75, .3, .12), outline); ring(k, band(top, .5, .1), outline); ring(k, band(top + .62, .12, .14), outline); }
  ring(k, cornice(ent - .85, .85, .95), outline, [court]);
  if (lod === 0) for (const e of E) on(k, e, L => { const n = Math.floor(L / .95); for (let i = 0; i < n; i++) k.box(.38, .2, .3, -L / 2 + (i + .5) * L / n, ent - .74, .24, 'bu'); if (L > 40) { const m = Math.floor(L / 2.15); for (let i = 0; i <= m; i++) for (const o of [-.19, 0, .19]) k.box(.09, .85, .07, -L / 2 + .5 + i * (L - 1) / m + o, top + .78 - .12, .02, 'bd'); } });
  k.solid(false); const P = offset(outline, -.05);
  k.at(0, ent, 0, () => { if (lod < 2) k.balustrade(P, { closed: true, h: 1.25, gap: .75, pier: 4.3, t: .3 }); else k.sweep(band(0, 1.1, 0), P); });
  k.solid(true);
  // court walls
  for (const e of edges(court, { hole: true, front })) on(k, e, L => { k.mat('limestone', '#cfc9ba'); face(k, -L / 2, L / 2, -10, ent + .02, { plain: true, pitch: 4.3, rows: [...rowsBase.map(r => ({ ...r, mull: [1, 2], sill: false, key: false })), { y: base + .6, h: 2.6, w: 1.7, mull: [1, 3] }, { y: base + H * .50, h: 2, w: 1.7, mull: [1, 2] }, { y: base + H * .77, h: 1.5, w: 1.7, mull: [1, 1] }] }); });
  // roofs: low flat terrace behind the parapet, then the copper hip
  k.mat('roof', '#9b9c97'); k.prism(outline, ent - .12, ent - .1, { walls: false, holes: [court] });
  roof(k, roofLine, [offset(court, 2)], ent - .1, ent + 4.4, 5.6, { seams: 1.8, tint: '#7fae9b' });
  if (lod < 2) { k.mat('marble', M2); for (const e of edges(roofLine)) on(k, e, L => { if (L < 30) return; for (let x = -L / 2 + 14; x < L / 2 - 12; x += 17) { k.box(2.2, 1.5, 1.6, x, ent, -2.4); k.keep(() => k.mat('copper').box(2.5, .2, 1.9, x, ent + 1.5, -2.4)); } }); }

  function rotunda(k, L) {
    const h = L / 2; k.glow(.45);
    k.mat('marble', M); const doors = [-3.4, 0, 3.4].map(x => ({ x, y: gy + 1.6 - low, w: 2.2, h: Math.min(4.4, base - 2.5 - gy - 1.6), arch: true, fill: 'door', reveal: .6 }));
    k.at(0, low, 0, () => { k.wall(L, base - low, [...doors, ...[-3.4, 0, 3.4].map(x => ({ x, y: base - 2.2 - low, w: 1.8, h: 1.6 }))]); k.trims(doors, { mat: 'marble', w: .3, sill: false, key: true }); });
    face(k, -h, h, base, ent + .02, { xs: [-3.4, 0, 3.4], rows: [{ y: base + .6, h: H * .55, w: 2, arch: true, surround: .22, sill: true }, { y: base + H * .72, h: H * .2, w: 1.8, surround: .14, sill: true }] });
    columns(k, [-5.1, -1.7, 1.7, 5.1], base, H, .58, 'doric', .62);
    k.box(L, .5, 1.5, 0, base - .5, .55); k.box(L, ent - top, 1.35, 0, top, .5);
    k.sweep(cornice(ent - .85, .85, .9), [[-h, 1.15], [h, 1.15]], { closed: false });
    k.mat('marble', M); k.at(0, ent, .2, () => { k.box(8, 1.5, .8); k.box(8.4, .25, 1, 0, 1.5); });
    k.at(0, ent + .55, .64, () => k.text(name, { size: .36 }));
    stoop(k, 0, gy + 1.6, gy, 11, { landing: 1.8 });
    k.glow(.3);
  }
}
/** shallow copper dome over the rotunda */
export function rotundaDome(k, x, z, y) {
  k.mat('marble', M2); k.at(x, y, z, () => { k.cylinder(8.6, 2.2, { seg: 40 }); k.lathe([[8.6, 2.2], [9, 2.3], [9, 2.6], [8, 2.7]], { seg: 40 }); k.mat('copper'); k.at(0, 2.65, 0, () => k.dome(7.9, 3.6, { seg: 40, ribs: 24, ribW: .2 })); k.mat('marble', M); k.lathe([[1.2, 6], [1.2, 6.9], [1.45, 7], [0, 7.5]], { seg: 16 }); });
}
