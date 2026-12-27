import { Kit } from '../src/kit/kit.mjs';
import { statue } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
const CX = -4.4, CZ = -16;
export const meta = { name: 'National Law Enforcement Officers Memorial', lon: -77.01750, lat: 38.89660, front: 180, replaces: ['b11937', 'b19076', 'b19702', 'b28481'], glow: 0.35, lod: [130, 550],
  clear: [[-23, -63], [14, -63], [14, -38], [14, 32], [-23, 32], [-23, -38]],
  info: 'Two curving marble walls in Judiciary Square carry the names of officers killed in the line of duty, watched over by bronze lions with their cubs.' };
const LIONS = { ...PATINA.brown, base: '#4a3f31', hollow: '#1f1a14', rain: '#5e5140' };
const MARBLE = '#c9c6bd', GR = '#8e8a86';
export function build(k) {
  const L = k.lod;
  const ell = (rx, rz, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [CX + rx * Math.cos(a), CZ + rz * Math.sin(a)]; });
  // ---- the two pairs of curving memorial walls, with engraved name panels
  for (const s of [0, Math.PI]) for (const [rx, rz, span] of [[29.5, 40, .93], [35.5, 46.5, .86]]) {
    const n = L === 0 ? 40 : 14, pts = ell(rx, rz, s - span, s + span, n);
    k.mat('granite', GR).sweep([[.55, -1.5], [.55, .22], [-.55, .22], [-.55, -1.5]], pts, { closed: false });
    k.mat('marble', MARBLE).sweep([[.3, .2], [.2, 1.1], [.3, 1.13], [.3, 1.27], [-.3, 1.27], [-.3, 1.13], [-.2, 1.1], [-.3, .2]], pts, { closed: false });
    // walkway between the pair
    if (rx < 30) { const a = ell(rx + .7, rz + .7, s - span, s + span, n), b = ell(rx + 5.2, rz + 5.6, s - span, s + span, n); k.mat('paver', '#8d8380').prism(a.concat(b.reverse()), -1.2, .1); }
    if (L === 0) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; for (const side of [1, -1]) { let ry = Math.atan2(-dz, dx); if (side < 0) ry += Math.PI; k.at(mx, 0, mz, ry, () => { k.mat('paint', '#8f8b82').solid(false); for (let j = 0; j < 7; j++) for (const c of [-1, 0, 1]) k.box(l * .24, .025, .012, c * l * .29, .42 + j * .095, .265 - j * .0094, 'udlrb'); k.solid(true); }); } }
  }
  // ---- central medallion: the police shield within a star of white granite lines
  const disc = (f, y0, y1) => k.prism(ell(17.6 * f, 22 * f, 0, Math.PI * 2 - Math.PI / 32, 63), y0, y1);
  k.mat('granite', '#aaa59f'); disc(1, -1.3, .12);
  k.mat('granite', '#706b69'); disc(.9, .05, .14);
  if (L < 2) { // white marble bands woven into a rosette of petals round the bronze seal
    k.mat('marble', '#cbc8c0').solid(false); const P = 14, m = L ? 10 : 22, band = pts => k.sweep([[.13, .1], [.13, .165], [-.13, .165], [-.13, .1]], pts, { closed: false }), el = (a, r) => [CX + 15.6 * r * Math.sin(a), CZ + 19.6 * r * Math.cos(a)];
    for (let i = 0; i < P; i++) for (const d of [1, -1]) band(Array.from({ length: m + 1 }, (_, q) => { const t = q / m; return el(i / P * Math.PI * 2 + d * 1.15 * t, .2 + .72 * Math.sin(t * Math.PI / 2)); }));
    band(Array.from({ length: 49 }, (_, q) => el(q / 48 * Math.PI * 2, .95))); k.solid(true);
    k.mat('bronze', '#6e5a36').at(CX, .14, CZ, () => k.lathe([[2.6, 0], [2.4, .08], [0, .1]], { seg: 32 }));
    k.at(CX, .27, CZ + .8, () => { k.rotX(-Math.PI / 2); k.text('IN VALOR THERE IS HOPE', { size: .26, color: '#e6dcc0' }); }); }
  // ---- lions guarding the four entrances: an adult watchful over two sleeping cubs
  // ---- white pergolas on round columns that curve round the plaza and shelter the Metro lifts and the visitor kiosk
  for (const [x, z] of [[4.7, -25.2], [-14.2, -4.3]]) { const a0 = Math.atan2(z - CZ, x - CX), R = Math.hypot(x - CX, z - CZ), W = '#dfe1dd', at = (a, r) => [CX + r * Math.cos(a), CZ + r * Math.sin(a)];
    k.at(x, .13, z, -a0, () => { k.mat('precast', '#b9b6ae').solid(true).box(3.0, 1.0, 3.7); k.box(3.0, .9, 3.7, 0, 2.5); k.mat('glass', '#26302f').box(2.86, 1.5, 3.56, 0, 1.0); k.mat('precast', '#c4c1b9').box(3.3, 1.5, 4.0, 0, 3.4); if (!L) { k.mat('iron', '#4a4e4f'); for (const q of [-1.2, 0, 1.2]) k.box(.08, 1.5, .08, -1.46, 1.0, q); } });
    for (const s of [1, -1]) { const A0 = a0 + s * .2, A1 = a0 + s * .86, n = L ? 3 : 6; k.solid(true);
      for (let i = 0; i <= n; i++) for (const r of [R - 1.7, R + 1.7]) { const [px, pz] = at(A0 + (A1 - A0) * i / n, r); k.mat('granite', '#8f8883').at(px, .13, pz, () => k.cylinder(.21, .75, { seg: L ? 6 : 10 })); k.mat('paint', W).at(px, .88, pz, () => k.cylinder(.18, 2.1, { seg: L ? 6 : 10 })); }
      for (const r of [R - 1.7, R + 1.7]) { const pts = Array.from({ length: 13 }, (_, i) => at(A0 + (A1 - A0) * i / 12, r)); k.mat('paint', W).sweep([[.12, 2.98], [.12, 3.38], [-.12, 3.38], [-.12, 2.98], [.12, 2.98]], s > 0 ? pts : pts.reverse(), { closed: false }); }
      const m = L ? 8 : 18; k.solid(false); for (let i = 0; i <= m; i++) { const a = A0 + (A1 - A0) * i / m, [px, pz] = at(a, R); k.at(px, 3.38, pz, -a, () => k.box(4.3, .16, .07)); } k.solid(true); } }
  /** lion lying at full length along +x, head up; mane for the males, two cubs tumbling in front */
  const cat = (S, { mane = false, r = 1, turn = .3, flat = false } = {}) => { S.k = .06; S.rope([[-1.0, .42, 0], [-.55, .5, 0], [.1, .46, 0], [.6, .56, 0]], [.3, .32, .31, .3], .1, 3); for (const s of [1, -1]) { S.ell(-.82, .36, s * .24, .36, .33, .16, .08); S.cap([-.62, .22, s * .34], [-.2, .1, s * .42], .13, .085, .05); S.cap([-.2, .1, s * .42], [.02, .07, s * .42], .085, .08, .03); S.ell(.62, .46, s * .22, .22, .32, .13, .08); S.cap([.55, .24, s * .27], [1.05, .1, s * .25], .12, .085, .05); S.cap([1.05, .1, s * .25], [1.28, .075, s * .24], .09, .085, .03); for (let i = 0; i < 4; i++) { S.ell(1.36, .055, s * .24 + (i - 1.5) * .042, .055, .045, .024, .012); S.ell(.08, .05, s * .42 + (i - 1.5) * .04, .05, .04, .022, .012); } }
    S.cap([.62, .68, 0], [.86, flat ? .5 : 1.0, 0], .27, .2, .1); S.at(.95, flat ? .42 : 1.12, 0, 0, turn, 0, () => { S.k = .03; S.ell(0, .04, 0, .2, .19, .175, .05); S.cap([.1, .0, 0], [.27, -.03, 0], .125, .1, .05); S.ell(.27, -.1, 0, .09, .05, .075, .03); S.cap([.08, .12, 0], [.32, .03, 0], .05, .04, .03); S.ell(.365, .03, 0, .025, .024, .042, .01); S.box(.33, -.065, 0, .06, .008, .07, .004, .008, true); for (const s of [1, -1]) { S.ell(.17, .08, s * .085, .022, .018, .026, .01, true); S.ell(.13, .13, s * .08, .06, .02, .035, .02); S.ell(-.06, .2, s * .135, .045, .065, .025, .02); S.ell(.29, -.045, s * .05, .07, .045, .04, .02); }
      if (mane) { S.k = .05; S.ell(-.14, -.02, 0, .22, .36, .31, .05); S.ell(-.02, -.22, 0, .2, .2, .2, .06); }
      if (mane) for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + j * .22, q = .2 + j * .03, w = .3 + .08 * j; if (Math.cos(a) < -.95 && j < 1) continue; const c = Math.cos(a), n = Math.sin(a); S.rope([[.02 - j * .09, .03 + c * q * .8, n * q * .85], [-.16 - j * .13, .0 + c * w * .95, n * w * .95], [-.3 - j * .15, -.1 + c * w * .95, n * w]], [.065, .07, .02], .025, 3); } });
    S.rope([[-1.15, .42, .0], [-1.45, .2, .1], [-1.3, .07, .45], [-.9, .06, .62]], [.07, .045, .035, .035], .03); S.ell(-.8, .07, .63, .1, .055, .06, .03); };
  const lion = i => { k.mat('granite', '#99938c').box(3.8, .5, 2.4, 0, -.1); k.box(3.4, .55, 2.0, 0, .4); k.at(-.05, .95, -.2, () => { k.scale(1.12); statue(k, S => cat(S, { mane: i % 2 === 0, turn: -.35 }), { tris: 4000, cell: .024, patina: LIONS }); });
    if (L < 2) k.at(.1, .95, .62, () => { k.scale(.42); statue(k, S => { cat(S, { turn: -.5, flat: true }); S.at(-1.6, 0, .5, 0, .8, 0, () => cat(S, { turn: .6 })); }, { tris: 1300, cell: .04, patina: LIONS }); }); };
  for (const [x, z, a, i] of [[-25, -52.5, 2.2, 0], [16, -52.5, .95, 1], [-25, 23.5, -2.2, 3], [16, 23.5, -.95, 2]]) k.at(x, 0, z, a, () => lion(i));
  // ---- south reflecting pool
  const pool = Kit.rect(8.4, 22, CX, 18.5);
  k.mat('granite', GR).sweep([[.55, -1.5], [.55, .5], [-.15, .5], [-.15, .1]], Kit.ccw(pool)); k.mat('water').prism(pool, -.3, .38, { walls: false });
  // ---- Judiciary Square Metro escalator opening, ringed by a granite parapet
  const well = [[-9.2, -41], [.4, -41], [.4, -62], [-9.2, -62]];
  k.mat('granite', GR).sweep([[.35, -1.5], [.35, 1.05], [-.25, 1.05], [-.25, -.2]], [well[3], well[0], well[1], well[2]], { closed: false });
  if (L < 2) { k.mat('paint', '#222527').prism(well, -.2, .08, { walls: false }); for (const x of [-7.3, -4.4, -1.5]) { k.mat('seam', '#8c9092').at(x, .1, -51, () => k.box(2.1, .06, 19)); k.mat('iron').box(.12, .9, 19, x - 1.15, .1, -51); } k.mat('paint', '#4a3526').box(.9, 3.2, .35, 2.4, -.2, -61); k.at(2.4, 2.5, -60.8, () => k.text('M', { size: .6, color: '#ffffff', font: 'sans-serif', weight: 800 })); }
  for (const [x, z] of [[-13, -40], [4, -40], [-13, 8], [4, 8], [-24, -16], [15, -16]]) { if (L < 2) { k.mat('iron').at(x, 0, z, () => { k.cylinder(.08, 3.2, { seg: 8 }); k.mat('glass', '#ebe4c6').ellipsoid(.22, .3, .22, { y: 3.4, seg: 8 }); }); } k.light(x, 3.3, z, { r: 9 }); }
  // ---- National Law Enforcement Museum: twin glass entrance pavilions across E Street
  for (const [x, w, z] of [[-31.4, 23.4, 73], [22.6, 23.4, 73]]) k.at(x, 0, z, () => {
    k.mat('glass', '#5f8589').box(w - .5, 7.4, 15.4, 0, -.3, 0, 'ud');
    k.mat('granite', '#aaa59d').box(w, 1.6, 15.9, 0, -1.3, 0);
    k.mat('paint', '#b8bfbf'); if (L < 2) k.sides(w - .5, 15.4, (i, l) => { const n = Math.round(l / 2.3); for (let j = 0; j <= n; j++) k.box(.1, 7.4, .14, -l / 2 + l * j / n, -.3, .03); for (const y of [2.6, 4.9]) k.box(l, .1, .1, 0, y, .03); });
    k.box(w + .6, .35, 16.4, 0, 7.1, 0); k.mat('glass', '#7ea9a3').at(0, 7.45, 0, () => k.hip(w - .6, 15, 1.1, { over: 0, run: 4 }));
    k.at(0, 5.8, -7.83, Math.PI, () => k.text('NATIONAL LAW ENFORCEMENT MUSEUM', { size: .5, color: '#f2efe6', font: 'sans-serif' }));
  });
}
