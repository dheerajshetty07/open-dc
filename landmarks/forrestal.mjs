import { Kit } from '../src/kit/kit.mjs';
const FP = {};
// ---- facade helpers
const frame = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1]; k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(Math.hypot(dx, dz))); };
/** split a closed outline into smooth runs at corners sharper than deg */
function runs(poly, deg = 30) { const p = Kit.ccw(poly), n = p.length, turn = i => { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n]; let t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; return Math.abs(t); };
  const cs = []; for (let i = 0; i < n; i++) if (turn(i) > deg * Math.PI / 180) cs.push(i); if (!cs.length) cs.push(0); return cs.map((s, j) => { const e = cs[(j + 1) % cs.length], out = [p[s]]; let i = s; do { i = (i + 1) % n; out.push(p[i]); } while (i !== e); return out; }); }
const len = r => r.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - r[i][0], q[1] - r[i][1]), 0);
/** n+1 points at equal arc length along a run */
function resample(r, n) { const L = len(r), out = [r[0]]; let i = 1, acc = 0; for (let k = 1; k < n; k++) { const t = L * k / n; while (i < r.length - 1 && acc + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) < t) { acc += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); i++; } const s = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) || 1, f = (t - acc) / s; out.push([r[i - 1][0] + (r[i][0] - r[i - 1][0]) * f, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * f]); } out.push(r[r.length - 1]); return out; }
/** a precast bay w x h standing on y0: face at z=0, splayed reveals back to the glass at z=-d. o = outer margins [side,bottom,top], i = glass margins */
function coffer(k, w, y0, h, { o = [.2, .2, .2], i = [.55, .8, .4], d = .55, face, tint, glass = '#3b5161', mull = 0 } = {}) {
  const W = w / 2, y1 = y0 + h, a = -W + o[0], b = W - o[0], c = y0 + o[1], e = y1 - o[2], A = -W + i[0], B = W - i[0], C = y0 + i[1], E = y1 - i[2];
  k.mat(face, tint);
  if (k.lod) { k.quad([-W, y0, 0], [W, y0, 0], [W, y1, 0], [-W, y1, 0]); k.mat('glass', glass).quad([A, C, .03], [B, C, .03], [B, E, .03], [A, E, .03]); return; }
  k.quad([-W, y0, 0], [W, y0, 0], [W, c, 0], [-W, c, 0]); k.quad([-W, e, 0], [W, e, 0], [W, y1, 0], [-W, y1, 0]); k.quad([-W, c, 0], [a, c, 0], [a, e, 0], [-W, e, 0]); k.quad([b, c, 0], [W, c, 0], [W, e, 0], [b, e, 0]);
  k.quad([a, c, 0], [b, c, 0], [B, C, -d], [A, C, -d]); k.quad([A, E, -d], [B, E, -d], [b, e, 0], [a, e, 0]); k.quad([a, c, 0], [A, C, -d], [A, E, -d], [a, e, 0]); k.quad([B, C, -d], [b, c, 0], [b, e, 0], [B, E, -d]);
  k.mat('glass', glass).quad([A, C, -d], [B, C, -d], [B, E, -d], [A, E, -d]);
  k.mat('paint', '#3c3d3c'); for (let m = 1; m <= mull; m++) { const x = A + (B - A) * m / (mull + 1); k.quad([x - .035, C, -d + .03], [x + .035, C, -d + .03], [x + .035, E, -d + .03], [x - .035, E, -d + .03]); }
}

export const meta = { name: 'James V. Forrestal Building (Department of Energy)', lon: -77.02600, lat: 38.88670, front: 0, glow: 0.08, lod: [240, 850], replaces: ['b1984', 'b1213'],
  info: 'The 1969 Forrestal Building lifts a 200-metre precast slab on pilotis over Tenth Street, the gateway from the Smithsonian Castle to L’Enfant Plaza.' };
const CON = '#cbc3b1', CON2 = '#bcb4a2', PIER = '#b3ab9a';
/** windows on every side of an outline between y0 and y1 */
function skin(k, outline, y0, nf, fh, top, bay = 3.65) {
  for (const r of runs(outline)) { const l = len(r), n = Math.max(1, Math.round(l / bay)), p = resample(r, n);
    for (let i = 0; i < n; i++) frame(k, p[i], p[i + 1], w => { if (l < 4) { k.mat('precast', CON2).quad([-w / 2, y0, 0], [w / 2, y0, 0], [w / 2, top, 0], [-w / 2, top, 0]); return; }
      for (let f = 0; f < nf; f++) coffer(k, w, y0 + f * fh, fh, { o: [.16, .2, .2], i: [.55, .9, .65], d: .7, face: 'precast', tint: CON, mull: 1 });
      k.mat('precast', CON2).quad([-w / 2, y0 + nf * fh, 0], [w / 2, y0 + nf * fh, 0], [w / 2, top, 0], [-w / 2, top, 0]); }); }
  k.mat('precast', '#d2cab8').sweep([[0, top - .1], [.22, top - .1], [.22, top + .15], [-.45, top + .15], [-.45, top - .8]], outline);
  k.mat('precast', CON2).sweep([[0, y0 - .7], [.25, y0 - .7], [.25, y0], [0, y0]], outline);
}
/** massive splayed pier */
function pier(k, x, z, h, w = 2.6, d = 2.6) { k.mat('precast', PIER); const b = .36, t = .5, y = h; const P = (sx, sz, yy, s) => [x + sx * w * s, yy, z + sz * d * s]; const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let i = 0; i < 4; i++) { const a = c[i], e = c[(i + 1) % 4]; k.quad(P(...a, -1.5, b), P(...e, -1.5, b), P(...e, y, t), P(...a, y, t)); } }
export function build(k) {
  const L = k.lod;
  const SLAB = Kit.rect(202, 37.4, -10.9, 34), WEST = Kit.rect(92.9, 86.2, -83.85, -45.5), COURT = Kit.rect(53.7, 29.2, -83.85, -48.4), LINK = Kit.rect(9.2, 17.6, -65.3, 6.45), EAST = Kit.rect(45.8, 85.4, 53.3, -43.9);
  if (L === 2) {
    for (const [o, y1, nf, hs] of [[SLAB, 26.7, 4], [WEST, 36, 6, [COURT]], [LINK, 26.7, 4]]) { k.mat('precast', CON).prism(o, 8, y1, { bottom: true, holes: hs || [] }); for (let f = 0; f < nf; f++) k.mat('glass', '#52626c').sweep([[.05, 9.2 + f * 4.3], [.05, 11.6 + f * 4.3]], o); }
    for (let x = -105; x <= 90; x += 22) if (Math.abs(x) > 18) k.mat('precast', PIER).box(3, 8, 30, x, 0, 34);
    k.mat('glass', '#27333a').prism(Kit.rect(70, 62, -84, -45), 0, 8, { top: false }); k.mat('precast', CON).prism(EAST, 0, 11); return;
  }
  // ---- the north slab over Tenth Street
  skin(k, SLAB, 8.5, 4, 4.25, 26.7);
  k.mat('precast', '#a9a291').prism(SLAB, 7.8, 7.81, { top: false, bottom: true, walls: false });
  k.mat('roof', '#dedcd6').prism(SLAB, 25.8, 25.9, { walls: false });
  // waffle soffit beams
  if (!L) { k.mat('precast', '#b8b09f'); for (let x = -108; x < 89; x += 3.65) k.box(.45, .55, 36.6, x, 7.3, 34, 'u'); for (let z = 19; z < 52; z += 7.5) k.box(200.5, .55, .45, -10.9, 7.3, z, 'u'); }
  for (const x of [-106, -90, -74, -58, -42, -27, 27, 42, 57, 72, 85]) for (const z of [21, 47]) pier(k, x, z, 7.85, 4.4, 4.4);
  for (const x of [-82, 58]) { k.mat('glass', '#2a3942').box(19, 7.8, 17, x, 0, 34, 'ud'); k.mat('paint', '#6c6a63'); if (!L) for (let i = -9.5; i <= 9.5; i += 1.9) for (const s of [-1, 1]) k.box(.1, 7.8, .1, x + i, 0, 34 + s * 8.52); }
  // roof plant and solar arrays
  k.mat('precast', CON2); k.box(90.8, 1.8, 12.3, -10.4, 25.9, 34.85); k.mat('precast', '#c2bba9'); for (const x of [-67, 44]) k.box(19, 4.2, 12, x, 25.9, 35);
  if (!L) { k.mat('slate', '#26303c'); for (let x = -100; x < 76; x += 4.2) if (Math.abs(x + 45) > 4) k.at(x, 26.5, 20.5, () => { k.rotX(-.2); k.box(3.6, .1, 4.4); }); }
  // ---- the link and the west block round its court
  skin(k, LINK, 8.5, 4, 4.25, 26.7); k.mat('roof').prism(LINK, 25.8, 25.9, { walls: false }); k.mat('precast', CON2).prism(LINK, 7.8, 7.81, { top: false, bottom: true, walls: false });
  skin(k, WEST, 8.5, 6, 4.3, 36);
  { const p = Kit.ccw(COURT).slice().reverse(); // inward-facing court walls
    for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; frame(k, a, b, w => { const n = Math.round(w / 3.65); for (let j = 0; j < n; j++) k.at(-w / 2 + (j + .5) * w / n, 0, 0, () => { for (let f = 0; f < 6; f++) coffer(k, w / n, 8.5 + f * 4.3, 4.3, { o: [.16, .2, .2], i: [.55, .9, .65], d: .6, face: 'precast', tint: CON }); k.mat('precast', CON2).quad([-w / n / 2, 34.3, 0], [w / n / 2, 34.3, 0], [w / n / 2, 36, 0], [-w / n / 2, 36, 0]); }); }); } }
  k.mat('precast', '#a9a291').prism(WEST, 7.8, 7.81, { top: false, bottom: true, walls: false, holes: [COURT] });
  k.mat('roof', '#dedcd6').prism(WEST, 35.1, 35.2, { walls: false, holes: [COURT] });
  k.mat('precast', CON2); k.box(30, 2.2, 8, -84, 35.1, -78); k.box(12, 3, 14, -121, 35.1, -45); k.box(10, 2.4, 10, -47, 35.1, -45); k.box(24, 2, 7, -84, 35.1, -14);
  for (const x of [-126, -111.5, -97, -83, -69, -55, -41.5]) for (const z of [-84, -7]) pier(k, x, z, 7.85, 3.8, 3.8);
  for (const x of [-126, -41.5]) for (const z of [-68.5, -53, -37.5, -22]) pier(k, x, z, 7.85, 3.8, 3.8);
  k.mat('glass', '#2a3942').box(72, 7.8, 58, -84, 0, -46, 'ud'); if (!L) { k.mat('paint', '#6c6a63'); for (let i = -36; i <= 36; i += 3.6) for (const s of [-1, 1]) k.box(.12, 7.8, .12, -84 + i, 0, -46 + s * 29.02); for (let i = -28.8; i <= 28.8; i += 3.6) for (const s of [-1, 1]) k.box(.12, 7.8, .12, -84 + s * 36.02, 0, -46 + i); }
  // low plaza terraces either side of the street
  for (const o of [Kit.rect(113, 100, -81.5, -49), [[24, 2], [106, 2], [76, -92], [24, -92]]]) { k.mat('granite', '#b0a89c').prism(o, -2.5, .35); k.mat('paver', '#a79383').prism(o, .35, .37, { walls: false }); }
  // ---- the low east pavilion with its ring of square piers
  k.mat('glass', '#2b3a43').box(40, 8, 79, 53.3, .3, -43.9, 'ud');
  k.mat('precast', CON); k.box(45.8, 2.6, 85.4, 53.3, 8.4, -43.9); k.mat('roof', '#dedcd6').prism(EAST, 11.01, 11.04, { walls: false });
  k.mat('precast', CON2); for (let i = 0; i <= 11; i++) for (const s of [-1, 1]) k.box(1.1, 8.1, 1.1, 53.3 + s * 22.2, .3, -86 + i * 7.66); for (let i = 1; i < 6; i++) for (const z of [-86, -1.75]) k.box(1.1, 8.1, 1.1, 31.1 + i * 7.4, .3, z);
  if (!L) { k.mat('paint', '#6c6a63'); for (let z = -82; z < -5; z += 2.6) for (const s of [-1, 1]) k.box(.1, 8, .1, 53.3 + s * 20.02, .3, z); k.mat('precast', CON2); for (let z = -83; z < -2; z += 2.4) for (const s of [-1, 1]) k.box(.3, 1.3, 1.1, 53.3 + s * 22.95, 9, z); }
  k.mat('glass', '#8fa3ab'); for (const z of [-55, -28]) k.box(12, .7, 9, 53, 11.04, z); k.mat('precast', CON2).box(20, 2.6, 5, 53, 11.04, -42);
  // name on the slab's Independence Avenue face
  k.mat('granite', '#8b857b').box(9, 1.9, .8, -6, -.2, 66); k.at(-6, 1.15, 66.42, () => k.text('JAMES FORRESTAL BUILDING', { size: .38, color: '#e8e4da', font: 'sans-serif' })); k.at(-6, .6, 66.42, () => k.text('1000 INDEPENDENCE AVENUE SW', { size: .24, color: '#e8e4da', font: 'sans-serif' }));
  for (const x of [-66, -27, 27, 70]) k.light(x, 0, 34, { r: 16 });
  k.at(8, 0, 66, () => k.flag(12));
}
