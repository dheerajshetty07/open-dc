// Dwight D. Eisenhower Memorial (Frank Gehry, 2020). Frame: +x west, +z north (towards Independence Avenue).
import { Kit } from '../src/kit/kit.mjs';
import { E, C, B, person, stand, noise } from './mlk.mjs';
const { sin, cos, PI, atan2, hypot, max, min } = Math;
export const meta = { name: 'Dwight D. Eisenhower Memorial', x: 1438, z: 277, y: 4.8, front: 0, glow: 0.45, replaces: ['b39817'], lod: [200, 800],
  clear: [[-64, -22], [76, -22], [76, -15], [34, -12], [30, 7], [-22, 9], [-34, 14], [-24, -14], [-64, -16]],
  info: 'Frank Gehry\'s park for the 34th president: a 447-foot stainless steel tapestry of the Normandy coast on giant limestone columns, with bronzes of Eisenhower as boy, general and president.' };
const LIME = '#d8d0bd', PAVE = '#d3ccbc', BRONZE = '#6a583c', STEEL = '#aeb5ba', DRAW = '#e6eaec';
const COLS = [-60, -34, -7.4, 19.2, 45.8, 72];
function column(k, x, z, h) { k.mat('limestone', LIME); k.at(x, 0, z, () => { const r = 1.52, seg = k.lod === 2 ? 10 : 40; if (k.lod === 2) { k.cylinder(r, h, { seg }); return; } k.lathe([[r + .12, -1.5], [r + .12, .25], [r, .3]], { seg }); const n = 14, dh = (h - .3) / n; for (let i = 0; i < n; i++) { const y = .3 + i * dh; k.lathe([[r - .05, y], [r, y + .06], [r, y + dh - .02], [r - .05, y + dh]], { seg }); } k.lathe([[r - .05, h], [0, h]], { seg }); }); }
function stroke(k, pts, w, z) { w *= 1.5; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = hypot(bx - ax, by - ay); k.at((ax + bx) / 2, (ay + by) / 2, z, () => { k.rotZ(atan2(by - ay, bx - ax)); k.box(L + w * .6, w, .03, 0, -w / 2, 0); }); } }
function tapestry(k) {
  const x0 = -60, x1 = 72, y0 = 6.2, y1 = 22.6, z = -17.5, lod = k.lod;
  k.solid(false).mat('seam', STEEL);
  for (let i = 0; i < COLS.length - 1; i++) { const a = COLS[i], b = COLS[i + 1]; k.box(b - a, .35, .3, (a + b) / 2, y1, z); k.box(b - a, .12, .12, (a + b) / 2, y0, z); }
  for (const x of COLS) { k.box(.25, y1 - y0 + .4, .25, x, y0, z); k.box(.3, .3, 1.9, x, y1 + .02, z - .9); }
  if (lod === 2) { k.mat('seam', '#8f979d'); for (let y = y0 + 1.4; y < y1; y += 2.2) k.box(x1 - x0, .25, .05, (x0 + x1) / 2, y, z); return; }
  // the open weave: fine stainless cable, so the sky and the building show through
  const dx = lod ? 2.4 : .62, dy = lod ? 2.2 : .75;
  for (let x = x0 + dx; x < x1; x += dx) k.box(.022, y1 - y0, .022, x, y0, z - .03, 'udb');
  for (let y = y0 + dy; y < y1; y += dy) k.box(x1 - x0, .02, .02, (x0 + x1) / 2, y, z - .055, 'lrb');
  // the drawing: the headlands of Pointe du Hoc, the sea and sky, in bright welded strokes
  k.mat('paint', DRAW); const Z = z + .02;
  const run = (xa, xb, n, f) => Array.from({ length: n + 1 }, (_, i) => { const x = xa + (xb - xa) * i / n; return [x, f(x, i)]; });
  const crest = run(x0 + 1, 18, lod ? 30 : 76, (x, i) => 15.6 + 2.4 * sin((x + 60) * .07) + 1.2 * sin(x * .23) + (noise(i, 1) - .5) * 1.1 - max(0, x - 2) * .34);
  stroke(k, crest, .2, Z);
  const crest2 = run(38, x1 - 1, lod ? 14 : 36, (x, i) => 9.5 + min(1, (x - 38) / 12) * 4.6 + sin(x * .19) + (noise(i, 2) - .5) * .9); stroke(k, crest2, .18, Z);
  for (const [line, base, seed] of [[crest, 9.4, 3], [crest2, 9.0, 4]]) line.forEach(([x, y], i) => { if (lod && i % 2) return; const foot = base + noise(i, seed) * 1.1, m = y - foot; if (m < 1) return; const pts = [[x, y]]; for (let j = 1; j <= 3; j++) pts.push([x + (noise(i, j, seed) - .5) * 1.4 + j * .35, y - m * j / 3]); stroke(k, pts, .07 + noise(i, seed + 1) * .08, Z); if (i % 3 === 0) stroke(k, [[x - .4, y - m * .45], [x + 1.6, y - m * .6 - noise(i, 6)], [x + 2.6, y - m * .55]], .09, Z); });
  for (let j = 0; j < 5; j++) for (let i = 0; i < (lod ? 8 : 26); i++) { const x = x0 + 3 + noise(i, j, 11) * (x1 - x0 - 14), y = 7 + j * .55 + noise(j, i) * .3, L = 2 + noise(i, j, 5) * 6; stroke(k, run(x, min(x1 - .5, x + L), 4, (u, q) => y + (q % 2) * .14), .07, Z); }
  stroke(k, [[x0 + .5, 10.4], [-20, 10.1], [14, 10.5], [x1 - .5, 10.2]], .09, Z);
  for (let i = 0; i < (lod ? 8 : 24); i++) { const x = x0 + 2 + noise(i, 21) * 118, y = 17.6 + noise(i, 22) * 4.4; if (x < 4 && y < 19.6) continue; const L = 4 + noise(i, 23) * 9; stroke(k, run(x, min(x1 - .5, x + L), 5, (u, q) => y + sin(q * 1.2 + i) * .3), .06, Z); }
}
const uniform = (k, seed, o = {}) => { const s = noise(seed) - .5; person(k, stand({ eL: [.27, 1.16, .02], eR: [-.27, 1.16, .02], hL: [.2, .98, .2 + s * .1], hR: [-.24, .9, .1], fL: [.15, .06, .1 + s * .2], fR: [-.15, .06, -.1 - s * .2], kL: [.13, .5, .06 + s * .1], kR: [-.13, .5, -.05], ...o.pose }), { lapel: false, bulk: o.bulk || 1, turn: o.turn || s * .6, extra: o.extra, head: { hair: o.hair || 'short' } }, .028);
  if (o.helmet) { k.at(0, 1.73, .01, o.turn || s * .6, () => { k.ellipsoid(.135, .1, .15, { seg: 16 }); }); }
  if (o.pack && k.lod < 2) { k.box(.32, .36, .18, 0, 1.08, -.24); k.box(.3, .2, .16, 0, .88, -.22); for (const x of [.13, -.13]) k.box(.1, .14, .08, x, .9, .15); k.limb([.25, .75, .12], [-.05, 1.5, -.2], .028, .02, 7); }
};
/** carved block with a shallow relief, inscriptions beneath; group stands in front on a plinth */
function core(k, a, b, title, lines, general) {
  const ang = atan2(-(b[1] - a[1]), b[0] - a[0]), L = hypot(b[0] - a[0], b[1] - a[1]);
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ang, () => {
    k.mat('limestone', LIME); k.box(L, 6.2, 1.5, 0, -1, -.75); k.box(L + .15, .22, 1.65, 0, 5.2, -.75);
    k.mat('limestone', '#c6bda9').box(L - 1.2, 2.2, .06, 0, 1.95, .03, 'b');
    if (k.lod < 2) { k.keep(() => { k.mat('limestone', '#a89c84').solid(false);
        if (general) { for (let i = 0; i < 9; i++) { const x = -L / 2 + 1.4 + i * (L - 2.8) / 8, y = 1.9 + noise(i, 4) * .9, s = .25 + noise(i, 5) * .3; k.box(s * 2.2, s * .6, .05, x, y, .08); k.box(s * .5, s * .7, .05, x - s * .3, y + s * .6, .08); k.limb([x + s, y + s * .6, .08], [x + s, y + s * 2.4, .08], .02); } for (let i = 0; i < 30; i++) k.box(.6, .035, .04, -L / 2 + 1.2 + noise(i, 8) * (L - 2.4), 1.5 + noise(i, 9) * .35, .08); }
        else { const ring = (rx, ry) => k.tube(Array.from({ length: 33 }, (_, i) => [cos(i / 32 * 2 * PI) * rx, 2.45 + sin(i / 32 * 2 * PI) * ry, .09]), .025, 5); ring(2.4, 1.0); ring(1.5, 1.0); ring(.6, 1.0); for (const y of [2.0, 2.45, 2.9]) k.limb([-2.2, y, .09], [2.2, y, .09], .018); for (let i = 0; i < 40; i++) k.ellipsoid(.14 + noise(i, 1) * .25, .07 + noise(i, 2) * .14, .04, { x: (noise(i, 3) - .5) * 3.6, y: 2.45 + (noise(i, 4) - .5) * 1.5, z: .08, seg: 6 }); } });
      k.at(0, 4.72, .09, () => k.text(title, { size: .3 })); lines.forEach((s, i) => k.at(0, 4.3 - i * .27, .09, () => k.text(s, { size: .15 }))); }
    k.mat('granite', '#b7ac97').box(L - .6, .55, 2.6, 0, -.15, 1.5);
    k.mat('bronze', BRONZE);
    if (general) {
      // the General among the paratroopers of the 101st Airborne on the eve of D-Day
      k.at(.3, .4, 2.1, -.5, () => { k.scale(1.45); uniform(k, 2, { pose: { eR: [-.25, 1.22, .15], hR: [-.1, 1.32, .38], hL: [.27, .87, .05] }, turn: .2 }); });
      [[-1.2, 1.35, 1.1], [-2.5, 1.7, 1.35], [-3.8, 1.2, .8], [1.9, 1.5, -1.2], [3.3, 1.25, -.8]].forEach(([x, z, ry], i) => k.at(x, .4, z, ry, () => { k.scale(1.38 + noise(i, 3) * .05); uniform(k, 10 + i, { helmet: true, pack: true, bulk: 1.1 }); }));
    } else {
      // the President with a general, an adviser and a civil-rights leader, the world behind him
      k.at(0, .4, 1.7, 0, () => { k.scale(1.48); uniform(k, 31, { hair: 'none', turn: .05, pose: { hL: [.12, 1.0, .2], hR: [-.26, .87, .06] } }); });
      [[-2.0, 1.3, .45, 'short'], [-3.4, 1.6, .7, 'thin'], [2.1, 1.4, -.55, 'bun']].forEach(([x, z, ry, hair], i) => k.at(x, .4, z, ry, () => { k.scale(1.4); uniform(k, 40 + i, { hair }); }));
    }
    k.light(0, .5, 4, { r: 9 });
  });
}
export function build(k) {
  const lod = k.lod;
  // plaza: pale stone terrace in front of the tapestry, stepping east and west towards the avenue
  k.mat('plaza', PAVE);
  k.prism([[-21, 7], [-21, -13], [32, -13], [32, 7]], -1.2, .14);
  for (const [x, z, w, d] of [[-27, 7, 12, 9], [-38, 11, 10, 9], [-48, 17, 10, 10], [38, 9, 12, 10], [49, 16, 10, 10], [60, 23, 12, 11]]) k.box(w, 1.3, d, x, -1.2 + (noise(x, 1) * .01), z, 'd');
  k.mat('limestone', LIME); for (const [x, z, w] of [[-27, 2.8, 7], [-38, 6.8, 6], [-48, 12.3, 6], [38, 4.3, 7], [49, 11.3, 6], [60, 17.8, 7], [-12, 6.2, 7], [14, 6.2, 7]]) { k.box(w, .45, .75, x, .1, z); k.box(w + .1, .09, .85, x, .55, z); }
  // the eight 80-foot columns
  for (const x of COLS) column(k, x, -19.5, 24);
  column(k, -60, 29, 24); column(k, 72, 29, 24);
  k.keep(() => tapestry(k));
  core(k, [-16, 1.5], [-4, -7], 'PRESIDENT OF THE UNITED STATES', ['"THE PEACE WE SEEK... IS THE ONLY WAY OF LIFE', 'THAT CAN BE CALLED LIFE AT ALL."', '1953 · 1961'], false);
  core(k, [14, -7], [26, 1.5], 'SUPREME ALLIED COMMANDER', ['"SOLDIERS, SAILORS AND AIRMEN OF THE ALLIED', 'EXPEDITIONARY FORCE! YOU ARE ABOUT TO EMBARK', 'UPON THE GREAT CRUSADE."'], true);
  // the boy from Abilene, sitting on a low wall and looking towards the man he will become
  k.at(-30, .1, 9.5, 2.1, () => {
    k.mat('limestone', LIME).box(3.4, .9, 1.0, 0, -.2, 0);
    k.mat('bronze', BRONZE).at(.3, .7 - .58 * 1.05, .22, () => { k.scale(1.05); person(k, stand({ hip: [0, .66, -.1], chest: [0, 1.0, -.08], neck: [0, 1.22, -.04], sL: [.17, 1.13, -.07], sR: [-.17, 1.13, -.07], eL: [.3, .86, -.18], eR: [-.25, .9, .03], hL: [.34, .65, -.14], hR: [-.1, .78, .25], kL: [.12, .66, .32], kR: [-.12, .66, .34], fL: [.15, .2, .42], fR: [-.14, .26, .48] }), { lapel: false, bulk: .9, head: { hair: 'short' } }, .026); });
    k.light(0, .4, 2, { r: 6 });
  });
  k.at(-20.4, 0, 3, PI / 2 - .0, () => { k.mat('limestone', LIME).box(5, 1.5, .7, 0, -.1, 0); if (lod < 2) { k.at(0, .95, -.38, PI, () => k.text('DWIGHT D. EISENHOWER', { size: .28 })); k.at(0, .95, .38, () => k.text('MEMORIAL', { size: .28 })); } });
  for (const x of COLS) { k.light(x, .3, -16, { r: 12, color: '#ffe6bc' }); }
}
