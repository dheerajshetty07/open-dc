import { Kit } from '../src/kit/kit.mjs';
import { statue, person } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const CX = 4.8, CZ = 0, R = 35.6, D = Math.PI / 180;
export const meta = { name: 'United States Navy Memorial and Market Square', lon: -77.02300, lat: 38.89410, front: 180, replaces: ['b6812', 'b6186', 'b15751'], glow: 0.45, lod: [220, 800],
  clear: [[-74, -70], [-8, -70], [-8, -36], [17, -36], [17, -70], [85, -70], [85, 3], [32, 6], [32, 26], [-23, 26], [-23, 6], [-74, 3]],
  info: 'The granite “Granite Sea” map of the world and the Lone Sailor, framed by the twin curved colonnades of Market Square across from the National Archives.' };
const STONE = '#d3c6ad', TRIM = '#dbd0ba', BASE = '#b7a58f';
export function build(k) {
  const L = k.lod;
  const arc = (a0, a1, r, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D; return [CX + r * Math.cos(a), CZ + r * Math.sin(a)]; });
  // wall along a->b, outward given by the side away from `inside`
  const face = (a, b, inside, fn) => { let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz); const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let ry = Math.atan2(-dz, dx); if (Math.sin(ry) * (mx - inside[0]) + Math.cos(ry) * (mz - inside[1]) < 0) ry += Math.PI; k.at(mx, 0, mz, ry, () => fn(l)); };
  const floorsOps = (l, rows, sp, w) => { const n = Math.max(1, Math.round(l / sp)), s = l / n, a = []; if (L === 2) return a; for (let i = 0; i < n; i++) for (const [y, h, arch] of rows) a.push({ x: -l / 2 + s * (i + .5), y, w: Math.min(w, s - .6), h, arch, reveal: .35, mull: [2, 2], frame: { tint: '#54605c' } }); return a; };
  const block = (outer, inner, a0, a1) => {
    const inside = [(outer * 2 + inner) / 3, -48];
    const curve = arc(a0, a1, R, 1);
    const pA = curve[0], pB = curve[1]; // south end, north end of the arc
    const pts = [[outer, 1.2], [outer, -68.2], [inner, -68.2], [inner, pB[1] - 1], pB, pA];
    // straight elevations
    const rows = [[10, 2.6], [13.8, 2.6], [17.6, 2.6], [21.4, 2.6], [25.2, 2.4, true], [30, 2.4], [33.4, 2.4]];
    const straight = [[pA, [outer, 1.2]], [[outer, 1.2], [outer, -68.2]], [[outer, -68.2], [inner, -68.2]], [[inner, -68.2], [inner, pB[1] - 1]], [[inner, pB[1] - 1], pB]];
    for (const [a, b] of straight) face(a, b, inside, l => {
      if (l < 2.2) { k.mat('limestone', STONE).wall(l, 37, []); return; }
      k.mat('limestone', STONE).wall(l, 37, floorsOps(l, rows, 4.1, 2.2).concat(floorsOps(l, [[.5, 6.6, true]], 6.2, 3.6)), { t: .5 });
      if (L < 2) { k.mat('limestone', TRIM); for (const y of [8.4, 28.3]) k.box(l, .6, .5, 0, y, .1); k.box(l, .9, 1.0, 0, 36.4, .25); k.mat('granite', BASE); const n = Math.max(1, Math.round(l / 6.2)); for (let i = 0; i <= n; i++) k.box(.9, 8.4, .25, Math.max(-l / 2 + .45, Math.min(l / 2 - .45, -l / 2 + l * i / n)), -1.5, .06); }
    });
    // curved elevation: arcaded base, giant colonnade, recessed gallery wall
    const n = 13, dA = (a1 - a0) / n;
    for (let i = 0; i < n; i++) {
      const [s, e] = [arc(a0 + i * dA, a0 + (i + 1) * dA, R, 1)[0], arc(a0 + i * dA, a0 + (i + 1) * dA, R, 1)[1]];
      face(s, e, inside, l => { k.mat('limestone', STONE).wall(l, 9, L === 2 ? [] : [{ x: 0, y: .3, w: l - 1.3, h: 7.6, arch: true, reveal: .7, mull: [3, 3], frame: { tint: '#2f3a36' } }]); });
      const [s2, e2] = [arc(a0 + i * dA, a0 + (i + 1) * dA, R + 2.6, 1)[0], arc(a0 + i * dA, a0 + (i + 1) * dA, R + 2.6, 1)[1]];
      face(s2, e2, inside, l => { k.at(0, 9, 0, () => { k.mat('limestone', TRIM).wall(l, 18.4, floorsOps(l, [[1, 3], [5.4, 3], [9.8, 3], [14.2, 3, true]], l, 2.6), { t: .4 }); }); });
      const [s3, e3] = [arc(a0 + i * dA, a0 + (i + 1) * dA, R + 1.2, 1)[0], arc(a0 + i * dA, a0 + (i + 1) * dA, R + 1.2, 1)[1]];
      face(s3, e3, inside, l => { k.at(0, 29.6, 0, () => k.mat('limestone', STONE).wall(l, 7.4, floorsOps(l, [[.6, 2.4], [4, 2.4]], l / 1.9, 1.3))); });
    }
    if (L < 2) for (let i = 0; i <= n; i++) { const a = (a0 + i * dA) * D; k.mat('limestone', TRIM).at(CX + (R + .55) * Math.cos(a), 9, CZ + (R + .55) * Math.sin(a), Math.PI / 2 - a + Math.PI, () => k.column({ h: 18.4, r: .72, order: 'doric' })); }
    const ring = (r0, r1, y0, y1, m, tint) => { k.mat(m, tint).prism(arc(a0, a1, r0, n).concat(arc(a0, a1, r1, n).reverse()), y0, y1, { bottom: true }); };
    ring(R - .3, R + 3, 8.3, 9.02, 'limestone', TRIM); ring(R - .35, R + 3, 27.4, 29.6, 'limestone', TRIM); ring(R - .8, R + 3, 29.6, 30.0, 'limestone', TRIM); ring(R + .6, R + 3.4, 36.6, 37.4, 'limestone', TRIM);
    // roof, parapet and setback top storey
    k.mat('roof', outer < 0 ? '#b9b7b0' : '#b39b78'); const roofPts = [[outer, 1.2], [outer, -68.2], [inner, -68.2], [inner, pB[1] - 1]].concat(arc(a1, a0, R + 3, 8)); k.prism(roofPts, 36.7, 37, { walls: false });
    const s = outer < 0 ? 1 : -1; const top = [[outer + s * 4, -4], [outer + s * 4, -64], [inner - s * 4, -64], [inner - s * 4, -42], [inner - s * 16, -30], [outer + s * 25, -4]];
    k.mat('glass', '#31464a').prism(top, 37, 40, { top: false }); k.mat('limestone', TRIM).prism(top, 40, 41, { bottom: true }); if (L < 2) { const p = Kit.ccw(top); for (let i = 0; i < p.length; i++) face(p[i], p[(i + 1) % p.length], inside, l => { const m = Math.round(l / 4); for (let j = 0; j <= m; j++) k.mat('limestone', STONE).box(.5, 3, .3, -l / 2 + l * j / Math.max(1, m), 37, 0); }); }
    k.mat('paint', '#a5a6a2').box(14, 3.4, 18, (outer + inner) / 2 + s * -4, 41, -44);
  };
  block(-72.3, -7.8, 174, 250);
  block(83, 14.8, 6, -70);
  // ---- memorial plaza
  k.at(CX, .06, -.5, () => { k.rotX(-.022); // the plaza rises to the south with the ground
    k.mat('granite', '#9b9a98').lathe([[19.5, -1.5], [19.5, .06], [18.9, .1], [0, .1]], { seg: 64 });
    // the Granite Sea: dark ocean with lighter continents
    k.mat('granite', '#63666a').lathe([[15.5, .115], [0, .12]], { seg: 64 });
    k.mat('granite', '#c9c6bd').lathe([[16.2, .1], [15.6, .13], [15.5, .1]], { seg: 64 });
    const land = (pts, y = .14) => k.mat('granite', '#d0cbbd').prism(pts.map(p => [p[0] * .98, p[1] * .98]), .1, y, { walls: false });
    land([[-13, -6], [-10, -9], [-5, -10], [-2, -8], [-4, -5], [-5, -3], [-6, -1], [-7, -2.5], [-9, -2], [-10, 0], [-8, 1.5], [-9.5, 1], [-12, -2]]); // North America
    land([[-7.5, 1.8], [-5, 2], [-2.5, 4], [-3.5, 7], [-5, 10], [-6, 12.5], [-6.8, 9], [-8.3, 5], [-8.8, 3]], .141); // South America
    land([[0, -2], [3, -3], [6, -2.5], [8, 1], [9.5, 1.5], [7.5, 5], [6, 9], [4.5, 9.5], [3.5, 5], [1.5, 2.5], [-.8, 1.5]], .142); // Africa
    land([[.3, -3.5], [1, -6], [3, -8], [5, -9.5], [10, -10.5], [13.5, -7], [12, -4], [11, -1], [9.5, -2.5], [8, 0], [6.5, -3], [3, -4]], .143); // Eurasia
    land([[10, 5.5], [13, 4.8], [14, 7.5], [12, 9], [10.2, 8]], .144); land([[-2, -11], [1, -12.5], [1.5, -10.5], [-.5, -9.5]], .145); land([[-8, 13.2], [-2, 14.3], [4, 14.3], [8, 13], [3, 12.8], [-3, 12.6]], .146);
    // granite seating walls with bronze relief panels along the south
    if (L < 2) for (const [a0, a1] of [[18, 70], [110, 162]]) { const m = 13; for (let i = 0; i < m; i++) { const a = (a0 + (a1 - a0) * (i + .5) / m) * D; k.at(17.8 * Math.cos(a), 0, 17.8 * Math.sin(a), -Math.PI / 2 - a, () => { k.mat('granite', '#b5b0a6').box(1.3, 1.25, .55, 0, 0, 0); k.mat('bronze', '#4c4030').box(.95, .7, .04, 0, .35, .29); if (L === 0) { // a scene in relief on each: ships of the fleet under sail or steam, waves below
        k.mat('bronze', '#8a7650').solid(false); for (const y of [.35, 1.01]) k.box(.95, .04, .07, 0, y, .3); for (const q of [1, -1]) k.box(.04, .7, .07, q * .455, .35, .3); k.at(0, .42, .335, () => { const P = pts => k.at(0, 0, 0, () => { k.rotX(Math.PI / 2); k.prism(pts.map(([x, y]) => [x, -y]), -.03, .0); }), v = i % 3; for (let q = 0; q < 6; q++) k.ellipsoid(.09, .035, .02, { x: -.36 + q * .145, y: .05 + .012 * (q % 2), seg: 6 });
          if (v === 0) { P([[-.3, .16], [-.24, .09], [.22, .09], [.34, .18]]); for (const [x, h] of [[-.14, .32], [.02, .38], [.17, .3]]) { P([[x - .005, .16], [x + .008, .16], [x + .006, .16 + h], [x - .004, .16 + h]]); P([[x - .07, .2], [x + .07, .2], [x + .05, .16 + h * .5], [x - .05, .16 + h * .5]]); P([[x - .05, .18 + h * .52], [x + .05, .18 + h * .52], [x + .03, .14 + h * .94], [x - .03, .14 + h * .94]]); } }
          else if (v === 1) { P([[-.36, .17], [-.3, .09], [.3, .09], [.38, .19], [.2, .17]]); P([[-.12, .17], [.12, .17], [.09, .28], [-.08, .28]]); P([[-.05, .28], [.03, .28], [.02, .44], [-.03, .44]]); P([[-.3, .2], [-.16, .2], [-.16, .235], [-.4, .25]]); P([[.16, .2], [.26, .2], [.38, .26], [.16, .235]]); }
          else { P([[-.38, .19], [-.32, .09], [.3, .09], [.4, .2]]); P([[.02, .2], [.14, .2], [.13, .36], [.04, .36]]); P([[.07, .36], [.09, .36], [.085, .47], [.075, .47]]); for (const [x, y] of [[-.28, .38], [-.12, .45], [.28, .43]]) P([[x - .06, y], [x, y - .015], [x + .06, y + .02], [x, y + .015]]); } }); } }); } }
    // the Lone Sailor, peacoat collar up, seabag at his side
    k.at(-9, .14, 6.5, .5, () => { k.scale(1.2); // the Lone Sailor: peacoat collar up, hands in his pockets, seabag at his side
      statue(k, S => { person(S, { coat: 'jacket', boots: false, belt: false, cravat: false, collar: false, footR: [-.13, 0, .02], footL: [.14, 0, .06], R: [-.2, .93, .1], Rp: [-1, -.1, -.5], L: [.2, .93, .1], Lp: [1, -.1, -.5], hd: { hat: 'sailor', yaw: .15 }, seed: 3 }); S.k = .05; S.ell(0, 1.3, -.01, .205, .17, .14, .06); S.skirt([[.225, .77], [.205, 1.0], [.195, 1.15], [.2, 1.3], [.17, 1.44]], { n: 5, a: .006, ez: .76, k: .05, ph: 1 }); S.k = .015; for (const s of [1, -1]) { S.rope([[s * .015, 1.3, .16], [s * .07, 1.42, .13], [s * .1, 1.55, .06], [s * .085, 1.6, -.04], [0, 1.61, -.09]], [.012, .03, .034, .03, .03], .03); for (let q = 0; q < 4; q++) S.ball([s * .06, 1.3 - q * .11, .158], .014, .004); S.drum(s * .125, .02, .02, .34, .105, .082, .04, 1.1); } S.cap([.46, .2, -.05], [.46, .8, -.08], .17, .155, .02); S.drum(.46, -.08, .84, .93, .1, .13, .03); S.rope([[.46, .92, -.08], [.4, .7, .1], [.44, .35, .12]], .014, .006); }, { tris: 8000, patina: PATINA.dark }); });
    k.light(-9, 3, 7, { r: 7 });
  });
  // curved fountain pools on the Pennsylvania Avenue side
  for (const s of [-1, 1]) { const pool = [[CX + s * 4.5, 19.5], [CX + s * 19.5, 8.5], [CX + s * 19.5, 23], [CX + s * 4.5, 23]];
    k.mat('granite', '#aaa7a0').sweep([[.45, -1.5], [.45, .55], [-.1, .55], [-.1, .2]], Kit.ccw(pool)); k.mat('water').prism(pool, 0, .42, { walls: false });
    if (L === 0) { k.mat('paint', '#cfe0e4').solid(false); for (let i = 0; i < 7; i++) { const x = CX + s * (6 + i * 2), z = 21 - i * .55; k.tube([0, 1, 2, 3, 4, 5, 6].map(j => [x, .4 + j * (6 - j) * .11, z - j * .22]), .025, 4); } k.solid(true); } }
  // two ship masts flying signal flags
  for (const x of [CX - 12, CX + 12]) k.at(x, 0, 13, () => { k.flag(22); k.mat('paint', '#e8e6df'); k.box(9, .18, .18, 0, 16); k.box(5, .14, .14, 0, 19);
    if (L < 2) { k.solid(false); const col = ['#c8102e', '#f2d04a', '#1f4e9b', '#f2efe8']; for (const s of [-1, 1]) { k.mat('paint', '#66696b').limb([s * 4.4, 16, 0], [s * 1.0, .8, 0], .015, .015, 5); for (let i = 1; i < 9; i++) { const t = i / 10; k.mat('cloth', col[(i + (s > 0 ? 2 : 0)) % 4]).box(.55, .42, .03, s * (4.4 - 3.4 * t), 16 - 15.2 * t - .42, 0); } } k.solid(true); } });
  for (const x of [-22, -12, 22, 32]) k.light(x, 4, 8, { r: 10 });
}
