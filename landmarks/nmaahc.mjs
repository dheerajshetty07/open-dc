import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'National Museum of African American History and Culture', x: 218.3, z: -176.1, y: 4.9, front: 178.94, replaces: ['b1392'], glow: 0.12, lod: [170, 700],
  clear: [[-34, -34], [-34, 44], [-28, 54], [-28, 62], [30, 62], [33, 47], [34, 34], [34, -34], [10, -36], [10, -52], [-6, -52], [-6, -36]],
  info: 'David Adjaye wrapped the museum, opened in 2016, in a three-tiered bronze-coloured corona inspired by Yoruba crowns, its 3,600 panels echoing ironwork made by enslaved craftsmen.' };
// ---------- corona: three outward-leaning tiers of cast lattice panels
const CZ = 0.5, TOP = 32.5, TAN = Math.tan(17.5 * Math.PI / 180), RH = 1.575, NP = 64, IN = 28.2, Y0 = 5.95;
const TIERS = [{ y: Y0, n: 4 }, { y: Y0 + 4 * RH + .06, n: 5 }, { y: Y0 + 9 * RH + .12, n: 5 }];   // bottom to top
const YTOP = TIERS[2].y + 5 * RH;
/* openings per face (0 south, 1 east, 2 north, 3 west): [tier, row0, rows, panel0, panels] */
const OPEN = [
  [[2, 0, 2, 31, 3], [1, 0, 2, 21, 6]],
  [[1, 1, 3, 20, 1], [2, 3, 1, 38, 5], [2, 1, 1, 12, 2]],
  [[2, 1, 1, 22, 9], [1, 2, 1, 44, 3], [2, 3, 1, 48, 2]],
  [[2, 0, 1, 15, 44], [1, 1, 4, 40, 1]]];
const TINTS = ['#bda084', '#ad9074', '#c9ad90', '#b59a80', '#a08468'];
const rnd = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
function corona(k) {
  const L = k.lod;
  for (let f = 0; f < 4; f++) k.at(0, 0, CZ, f * Math.PI / 2, () => {
    TIERS.forEach((T, t) => {
      const hT = T.n * RH, half = y => TOP - (hT - y) * TAN;                    // half width = distance out at height y in the tier
      const P = (u, y, d = 0) => { const h = half(y); return [u * h, T.y + y - d * .3, h + d * .954]; };  // u -1..1, d = depth out of the plane
      const isOpen = (r, c) => OPEN[f].some(o => o[0] === t && r >= o[1] && r < o[1] + o[2] && c >= o[3] && c < o[3] + o[4]);
      if (L === 2) { k.mat('bronze', '#83725f').glow(.2); k.quad(P(-1, 0), P(1, 0), P(1, hT), P(-1, hT)); k.glow(.12); return; }
      k.solid(true);
      for (let r = 0; r < T.n; r++) {
        const y0 = r * RH, y1 = y0 + RH;
        if (L === 1) { k.glow(.22); const S = 32, w = NP / S; for (let s = 0; s < S; s++) { let a = s * w, b = a + w; if (isOpen(r, a) && isOpen(r, b - 1)) { k.mat('paint', '#141312'); k.quad(P(a / 32 - 1, y0, -.3), P(b / 32 - 1, y0, -.3), P(b / 32 - 1, y1, -.3), P(a / 32 - 1, y1, -.3)); continue; } k.mat('bronze', ['#887968', '#7f7060', '#8f806f'][(rnd(s, r + t * 7, f) * 3) | 0]); k.quad(P(a / 32 - 1, y0), P(b / 32 - 1, y0), P(b / 32 - 1, y1), P(a / 32 - 1, y1)); } k.glow(.12); }
        // rails between rows (double line with a dark gap), and thin mid line
        const rail = (y, h, d, tint) => { k.mat('bronze', tint); k.quad(P(-1, y - h, d), P(1, y - h, d), P(1, y + h, d), P(-1, y + h, d)); };
        if (L < 2) rail(y0 + .03, .022, .08, '#b59a7c');
        if (L === 0) { rail(y1 - .035, .018, .08, '#a08669'); }
        if (r === T.n - 1) { k.mat('bronze', '#c4ae8d'); k.quad(P(-1, y1 - .05, .09), P(1, y1 - .05, .09), P(1, y1 + .05, .09), P(-1, y1 + .05, .09)); k.quad(P(-1, y1 + .05, .09), P(1, y1 + .05, .09), P(1, y1 + .05, -.12), P(-1, y1 + .05, -.12)); }
        if (L) continue;
        for (let c = 0; c < NP; c++) {
          const open = isOpen(r, c), prev = c && isOpen(r, c - 1); k.solid(false);
          const Q = (u, v, d) => P((c + u) / 32 - 1, y0 + .08 + v * (RH - .16), d);
          if (!open || !prev) { k.mat('bronze', '#c0aa8a'); k.quad(Q(-.028, 0, .07), Q(.028, 0, .07), Q(.028, 1, .07), Q(-.028, 1, .07)); }
          if (open) continue;
          const j = rnd(c, r + t * 9, f), j2 = rnd(r * 3 + t, c, f + 5); k.mat('bronze', TINTS[(j * 5) | 0]);
          // cast motif: a star of twelve folded blades with leaves in the corners, dark openings between them
          const hw = .16 + .085 * j2;
          for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + .001, D = i % 2 ? .03 : .12, pt = (a, f, d) => { const ca = Math.cos(a), sa = Math.sin(a), t = Math.min(.46 / Math.abs(ca), .5 / Math.abs(sa)) * f; return Q(.5 + ca * t, .5 + sa * t, d); };
            const b0 = pt(an, .1, D), tip = pt(an, 1, D), s = i % 3 ? .66 : .56; k.tri(b0, pt(an - hw, s, D - .09), tip); k.tri(b0, tip, pt(an + hw, s, D - .07)); }
          for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const sx = x ? -1 : 1, sy = y ? -1 : 1, A = Q(x + sx * .04, y, .02), B = Q(x + sx * .27, y + sy * .03, .1), C = Q(x + sx * .17, y + sy * .2, .0), D = Q(x + sx * .05, y + sy * .27, .1); if (sx * sy > 0) k.quad(A, B, C, D); else k.quad(A, D, C, B); }
        }
      }
      if (L === 0) for (const o of OPEN[f]) if (o[0] === t && o[4] > 1) { const u0 = o[3] / 32 - 1, w = o[4] / 32, y0 = o[1] * RH + .1, y1 = (o[1] + o[2]) * RH - .1; k.solid(false); // steel seen through the picture windows
        if (o[4] > 9) { k.mat('paint', '#8d8780'); for (let i = 0; i < o[4] / 5.5; i++) k.limb(P(u0 + (i * 5.5 + 1) / 32, y0, -.5), P(u0 + (i * 5.5 + 3.4) / 32, y1, -.5), .09, .09, 5); } else if (o[4] > 3) { k.mat('bronze', '#c0aa8a'); k.quad(P(u0 + w / 2 - .003, y0, .07), P(u0 + w / 2 + .003, y0, .07), P(u0 + w / 2 + .003, y1, .07), P(u0 + w / 2 - .003, y1, .07)); } }
      if (L === 0) { k.mat('bronze', '#c0aa8a'); for (const s of [1, -1]) k.quad(P(s - s * .003 - .003, 0, .1), P(s - s * .003 + .003, 0, .1), P(s - s * .003 + .003, hT, .1), P(s - s * .003 - .003, hT, .1)); k.keep(() => { // invisible-from-outside steel outriggers carrying the screen
        k.mat('paint', '#2b2723').solid(false); for (let i = -4; i <= 4; i++) { const u = i / 4.35; k.limb([u * half(hT * .5), T.y + hT * .45, IN - .1], [u * half(hT * .5), T.y + hT * .55, half(hT * .55) - .05], .07, .07, 6); } }); }
    }); });
  // ledges closing the space between glass box and screen at every tier
  k.solid(true); const ring = (y, o, t = .16) => { k.mat('paint', '#3a332b'); k.prism(Kit.rect(2 * o, 2 * o, 0, CZ), y - t, y, { bottom: true, holes: [Kit.rect(2 * IN - .4, 2 * IN - .4, 0, CZ)] }); };
  ring(Y0 + .02, TOP - 4 * RH * TAN - .04, .3); if (k.lod < 2) { ring(TIERS[1].y + .02, TOP - 5 * RH * TAN - .05); ring(TIERS[2].y + .02, TOP - 5 * RH * TAN - .05); } ring(YTOP - .75, TOP - .75 * TAN - .12);
}
const LIT = [2.4 * 2.5, 3.2 * 3.5], UNLIT = [2.4 * 3.5, 3.2 * 5.5]; // uv cells the glass surface keeps lit and dark at night
// curtain wall behind the screen and the lobby below it
function core(k) {
  k.at(0, 0, CZ, () => k.sides(2 * IN, 2 * IN, (i, l) => {
    // each pane carries one constant uv so that whole bays, not arbitrary squares, are lit at night
    const pane = (x0, x1, y0, y1, on) => { const u = on ? LIT : UNLIT; k.quad([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [u, u, u, u]); }, nb = k.lod === 2 ? 1 : 15, ys = k.lod === 2 ? [Y0, YTOP - .7] : [Y0, 10, 14, 18, 22, 25.5, YTOP - .7];
    k.mat('glass', '#2b3a40'); for (let j = 0; j < nb; j++) { const a = -l / 2 + l * j / nb, b = a + l / nb; pane(a, b, 0, Y0, nb === 1 || rnd(j, i, 3) < .85); k.mat('glass', '#1f2626'); for (let r = 0; r < ys.length - 1; r++) { const y0 = ys[r], y1 = ys[r + 1], ym = y0 + (y1 - y0) * (.42 + .22 * rnd(j, r, i + 9)); if (r === ys.length - 2 || rnd(j, r, i + 4) > .93) pane(a, b, y0, y1, false); else { pane(a, b, y0, ym, true); pane(a, b, ym, y1, false); } } k.mat('glass', '#2b3a40'); }
    if (k.lod === 2) return; k.solid(false);
    // lobby framing: slim fins, transom, base and head
    k.mat('paint', '#2e2a26'); k.box(l, .18, .16, 0, 0, .06); k.box(l, .12, .14, 0, 3.05, .05); k.box(l, .3, .2, 0, Y0 - .6, .08);
    const n = k.lod ? 12 : 30; for (let j = 0; j <= n; j++) k.box(.07, Y0 - .3, .2, -l / 2 + l * j / n, 0, .08, 'ud');
    if (!k.lod) { k.mat('paint', '#3a3631'); for (let j = 0; j <= 15; j++) k.box(.09, YTOP - Y0 - 1, .12, -l / 2 + l * j / 15, Y0, .05, 'ud'); for (const y of [10, 14, 18, 22, 25.5]) k.box(l, .14, .12, 0, y, .05, 'lr'); }
  }));
  // solid bronze-clad blocks at the ground floor corners and doors
  if (k.lod < 2) { k.solid(true); k.mat('bronze', '#5d5042'); for (const [x, z] of [[-1, -1], [1, -1]]) k.box(7, Y0 - .3, .5, x * 21, 0, CZ + z * IN - .1);
    const doors = (z, ry, n) => k.at(0, 0, z, ry, () => { k.mat('paint', '#24211e'); k.box(n * 1.9 + .5, .22, .5, 0, 2.75, .25); for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * 1.9; k.mat('glass', '#3b4c52'); k.quad([x - .85, .05, .3], [x + .85, .05, .3], [x + .85, 2.75, .3], [x - .85, 2.75, .3]); k.mat('paint', '#5a544c'); for (const q of [-.9, 0, .9]) k.box(.07, 2.75, .1, x + q, 0, .32, 'ud'); if (!k.lod) { k.mat('paint', '#b9b4aa'); for (const q of [-.12, .12]) k.box(.03, .9, .05, x + q, .7, .4); } } }); doors(CZ + IN, 0, 8); doors(CZ - IN, Math.PI, 5); }
}
function roof(k) {
  k.solid(true).mat('roof', '#8b8880'); const yr = YTOP - .72; k.prism(Kit.rect(2 * IN, 2 * IN, 0, CZ), yr - .3, yr, { walls: false });
  k.at(0, 0, 1, () => { const H = 31.7; k.mat('seam', '#6f6a62'); k.sweep([[0, yr], [0, 29.8]], Kit.rect(54.4, 54.4)); k.mat('roof', '#86827a'); k.sweep([[0, 29.8], [-1.7, H]], Kit.rect(54.4, 54.4)); k.mat('roof', '#dcdad3'); k.prism(Kit.rect(51, 51), H - .01, H, { walls: false, holes: [Kit.rect(41, 41)] }); k.mat('seam', '#c9c7c1'); k.prism(Kit.rect(41, 41), H - 1.4, H, { top: false }); k.mat('roof', '#99a09c'); k.prism(Kit.rect(41, 41), H - 1.4, H - 1.4, { walls: false });
    if (k.lod === 2) return; k.at(0, H - 1.4, 0, () => { // cross of solar panels and skylights, plant in the corners
      const pv = (x, z, w, d) => { k.mat('paint', '#c9c8c2'); k.box(w, .7, d, x, 0, z); k.mat('paint', '#1b2434'); const nx = Math.max(1, Math.round(w / 2.2)), nz = Math.max(1, Math.round(d / 2.2)); if (k.lod) k.box(w - .4, .06, d - .4, x, .72, z, 'd'); else for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.box(w / nx - .25, .06, d / nz - .25, x + (i + .5 - nx / 2) * w / nx, .72, z + (j + .5 - nz / 2) * d / nz, 'd'); };
      pv(0, 0, 13.4, 15.5); pv(0, -14, 7, 11.5); pv(0, 14.2, 13.4, 11); for (const s of [1, -1]) { pv(s * 14, -4, 12, 5); pv(s * 14, 4.2, 12, 6); }
      k.mat('seam', '#7f8786'); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i < 3; i++) k.box(3.1, 1.3, 9, x * (10.2 + i * 3.7), 0, z * 14.4); }); });
}
function porch(k) { // 60 m canopy over the Mall entrance: thin edges, deeper belly, on two raked end walls
  const X = 30, Z0 = 34.3, Z1 = 46.7, yt = 6.95, m = [[-X, Z1], [X, Z1], [X, Z0], [-X, Z0]], xb = 22, za = 38.2, zb = 42.6, ye = 6.45, yb = 5.35;
  k.solid(true).mat('bronze', '#6f675c'); const q = (a, b, c, d) => k.quad(a, b, c, d);
  k.sweep([[0, ye], [0, yt]], m);
  const o = [[-X, ye, Z1], [X, ye, Z1], [X, ye, Z0], [-X, ye, Z0]], i = [[-xb, yb, zb], [xb, yb, zb], [xb, yb, za], [-xb, yb, za]];
  k.mat('bronze', '#7d7468'); for (let a = 0; a < 4; a++) { const b = (a + 1) % 4; q(o[b], o[a], i[a], i[b]); } q(i[3], i[2], i[1], i[0]);
  if (k.lod === 0) { k.mat('paint', '#4d4740').solid(false); for (let x = -28; x <= 28; x += 4) if (Math.abs(x) <= 22) { const e = .015; q([x + .03, ye - e, Z1], [x - .03, ye - e, Z1], [x - .03, yb - e, zb], [x + .03, yb - e, zb]); } for (let x = -29; x <= 29; x += 2) k.box(.03, yt - ye, .03, x, ye, Z1 + .005, 'udb'); k.solid(true); }
  // roof: pale stone margin with a sedum bed
  k.mat('precast', '#d2c5b8'); const bed = [[-28.6, 44], [28.6, 44], [26, 35.2], [-26, 35.2]]; k.prism(m, yt, yt + .02, { walls: false, holes: [bed] }); k.mat('grass', '#37492c'); k.prism(bed, yt - .1, yt, { walls: false }); if (k.lod < 2) { k.mat('precast', '#d2c5b8'); k.sweep([[.02, yt - .02], [.02, yt + .14], [-.25, yt + .14], [-.25, yt]], m); }
  for (const s of [1, -1]) k.at(s * 24.2, 0, 0, () => { k.mat('precast', '#a9a096'); const b = .55, w0 = [38, 42.4], w1 = [36.4, 44.4], r = s * 2.6; // raked supporting walls
    const B = [[-b, -1.5, w0[1]], [b, -1.5, w0[1]], [b, -1.5, w0[0]], [-b, -1.5, w0[0]]], T = [[r - b, 6.1, w1[1]], [r + b, 6.1, w1[1]], [r + b, 6.1, w1[0]], [r - b, 6.1, w1[0]]]; for (let a = 0; a < 4; a++) { const c = (a + 1) % 4; q(B[a], B[c], T[c], T[a]); } });
  if (k.lod < 2) for (let x = -20; x <= 20; x += 8) k.light(x, 5, 41, { r: 9 });
}
function grounds(k) {
  const L = k.lod; k.solid(true).mat('granite', '#6b6c6c'); k.prism(Kit.rect(65, 65, 0, CZ), -7, .05);      // base slab; its east side is the wall of the service ramp
  k.mat('granite', '#8b8f8f'); k.prism([[-31, 33], [31, 33], [31, 51], [-31, 51]], -1.5, .04);
  // still water beyond the porch, held by a black granite wall
  k.mat('granite', '#3a3c3e'); const P = Kit.rect(52, 6.4, 0, 54.6); k.prism(P, -1.5, .42, { holes: [Kit.rect(50.6, 5.2, 0, 54.7)] }); k.mat('water', '#26343a'); k.prism(Kit.rect(50.6, 5.2, 0, 54.7), .2, .28, { walls: false }); if (L < 2) { k.mat('granite', '#303234'); k.box(50.6, .1, .5, 0, .24, 53.4); k.box(50.6, .06, .5, 0, .24, 55.6); }
  if (L < 2) { k.mat('granite', '#444648'); k.sweep([[.25, -1.2], [.25, .5], [-.25, .5], [-.25, -1.2]], [[-37, 43], [-29.2, 54], [-29.2, 65]], { closed: false }); }
  // oculus over the Contemplative Court
  k.at(2, 0, -44, () => { // low glazed drum under a wide thin roof disc with a skylight, standing in a ring of water
    k.mat('granite', '#4c4e50'); k.lathe([[8.2, -1.2], [8.2, .3], [7.7, .3], [7.7, .12]], { seg: 56 }); k.mat('water', '#2b3f45'); k.lathe([[7.75, .14], [6.2, .15]], { seg: 56 }); k.mat('granite', '#4c4e50'); k.lathe([[6.3, -.2], [6.3, .4], [6, .42]], { seg: 56 });
    k.mat('glass', '#33464a'); k.ring(L === 2 ? 8 : 24, 0, i => { const h = Math.PI / (L === 2 ? 8 : 24), S = Math.sin(h) * 6.05, C = Math.cos(h) * 6.05, u = LIT; k.quad([-S, .4, C], [S, .4, C], [S, 1.5, C], [-S, 1.5, C], [u, u, u, u]); });
    k.mat('bronze', '#5a4e40'); k.lathe([[5.9, 1.42], [7.15, 1.5], [7.2, 1.54], [7.2, 1.84], [5.1, 1.92], [5.1, 2.02], [4.9, 2.03]], { seg: 56 }); k.mat('glass', '#3d5a60'); k.ring(L === 2 ? 8 : 24, 0, () => { const h = Math.PI / (L === 2 ? 8 : 24), S = Math.sin(h) * 4.95, C = Math.cos(h) * 4.95; k.tri([-S, 1.98, C], [S, 1.98, C], [0, 2.2, 0], [LIT, LIT, LIT]); });
    if (!L) { k.mat('bronze', '#5a4e40').solid(false); k.ring(24, 0, () => { k.quad([-.035, 2.02, 4.93], [.035, 2.02, 4.93], [.015, 2.24, .3], [-.015, 2.24, .3]); k.box(.08, 1.1, .1, 0, .4, 6.08, 'ud'); }); k.solid(true); k.light(0, 0, -7, { r: 12, s: .8 }); } });
  if (L < 2) { k.mat('granite', '#55585a').solid(true); k.at(33.2, 0, 0, () => { k.mat('paint', '#33302c'); k.fence([[-.9, -31], [-.9, 33]], { h: 1.1, gap: .3 }); }); 
    for (const [x, z] of [[-9, 49.6], [9, 49.6], [-22, 49.6], [22, 49.6]]) k.at(x, .04, z, () => { k.mat('granite', '#595b5c'); k.box(3.2, .42, .6); }); }
}
export function build(k) {
  grounds(k); core(k); roof(k); porch(k); corona(k);
}
