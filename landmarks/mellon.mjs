// Andrew W. Mellon Auditorium and the two EPA wings on Constitution Avenue (survey frame of refs/mellon, footprint b2038 south range).
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Mellon Auditorium', x: 454.4, z: -334.2, front: 180, replaces: ['b2038'], glow: 0.55, lod: [320, 1000],
  clear: [[-150, 24], [142, 24], [142, -60], [-150, -60]], info: 'The Departmental Auditorium of 1935, now the Mellon Auditorium, with a six-column Doric portico between the two EPA wings of Federal Triangle.' };

const STONE = '#cfc6b2', BASE = '#c6bca7', TRIM = '#d8d0bd', TILE = '#a8553a', CX = -3.9;
const OUT = [[-147.9, 11.9], [-144.1, 11.9], [-144.1, 14.2], [-125, 14.2], [-125, 11.7], [-61, 11.7], [-58.9, 14.2], [-39.7, 14.2], [-39.7, 12.2], [-34.7, 10.7], [-34.5, 8], [-24.6, 8], [-24.6, 14.8], [-21.3, 15.7], [-21.3, 20], [13.5, 20], [13.5, 15.7], [16.5, 14.8], [16.5, 8], [26.8, 8], [26.8, 10.8], [31.8, 12.2], [31.9, 14.2], [51.1, 14.2], [53.4, 12], [114.9, 12], [117.2, 14.7], [136.4, 14.7], [136.4, 12.5], [140, 10], [140, -57.8], [-147.7, -57.8]];
const COURTS = [[[-126.6, -8.6], [-58.2, -8.9], [-57.9, -37.3], [-126.3, -38]], [[29.8, -8.4], [30.3, -36.5], [15.1, -36.7], [14.7, -8.4]], [[-37.6, -8], [-24.6, -8], [-24.6, -36.6], [-37.5, -36.6]], [[50.4, -36.9], [50.4, -8.2], [118, -8.1], [118.1, -37.1]], [[-17.3, -9], [9.7, -9], [9.7, -38.3], [-17.3, -38.3]]];
// front bays built by hand: [centre x, width]
const PAV = [[-134.55, 19.1], [-49.3, 19.2], [41.5, 19.2], [126.8, 19.2]];

/** wall with windows that simplify with distance */
function W(k, w, h, o = [], opt = {}, court = false) {
  if (k.lod === 2) { k.wall(w, h, [], opt); k.keep(() => { k.mat('paint', '#565a5c'); const rows = new Map(); for (const q of o) rows.set(q.y, q); for (const q of rows.values()) if (w > 6) k.quad([-w * .45, q.y, .04], [w * .45, q.y, .04], [w * .45, q.y + q.h * .5, .04], [-w * .45, q.y + q.h * .5, .04]); }); return; }
  for (const q of o) if (!q.fill || q.fill === 'glass') { if (court || k.lod === 1) { q.fill = 'dark'; q.tint = '#27313a'; q.reveal = .25; } else q.mull = q.mull || [2, 2]; }
  k.wall(w, h, o, opt);
}
const col = (k, o) => k.lod === 2 ? k.box(o.r * 1.6, o.h, o.r * 1.6, 0, 0, 0, 'ud') : k.column(o);

/** one bay-rhythm wall in a frame whose +z faces out */
function facade(k, L, { rich = false, pil = false, court = false } = {}) {
  const n = Math.max(1, Math.round(L / 4.7)), s = L / n;
  if (L < 1.6) { k.mat('limestone', BASE).wall(L, 11, []); k.mat('limestone', STONE).at(0, 11, 0, () => k.wall(L, 16.2, [])); return; }
  const w = Math.min(2.1, s * .5), xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * s);
  const base = [], up = [];
  for (const x of xs) {
    base.push({ x, y: 1.5, w, h: 3.9, arch: rich, mull: [2, 3] }, { x, y: 7.0, w, h: 2.6, mull: [2, 2] });
    up.push({ x, y: 1.4, w, h: 3.6 }, { x, y: 6.4, w, h: 3.4 }, { x, y: 11.4, w: w * .92, h: 2.6, mull: [2, 2] });
  }
  k.mat('rusticated', BASE); W(k, L, 11, base, {}, court);
  k.mat('limestone', STONE).at(0, 11, 0, () => { W(k, L, 16.2, up, {}, court); if (court || k.lod) return; k.trims(up.filter((_, i) => i % 3 === 0), { mat: 'limestone', tint: TRIM, ped: rich ? (i => i % 2 ? 'seg' : 'tri') : 'flat' }); k.trims(up.filter((_, i) => i % 3), { mat: 'limestone', tint: TRIM, w: .16 }); });
  if (court || k.lod === 2) return;
  k.mat('limestone', TRIM).solid(false);
  k.box(L, .55, .45, 0, 10.75, .12, 'b');
  k.box(L, 1.0, .35, 0, -.0, .05, 'bd'); k.box(L, 1.5, .35, 0, -1.5, .05, 'b');
  if (pil && k.lod < 2) for (let i = 0; i <= n; i++) { const x = Math.max(-L / 2 + .5, Math.min(L / 2 - .5, -L / 2 + i * s)); k.box(.95, 15.2, .28, x, 11.3, .14, 'b'); k.box(1.25, .55, .42, x, 26.5, .2, 'b'); k.box(1.2, .4, .4, x, 11.3, .2, 'b'); }
  k.solid(true);
}
function edges(pts, fn) { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .3) continue; fn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), L, a, b); } }
function cornice(k, path, closed = true) {
  k.mat('limestone', TRIM).sweep([[.05, 27.1], [.3, 27.2], [.3, 28], [.5, 28.1], [.35, 28.2], [.35, 29.2], [.65, 29.35], [.7, 29.6], [1.25, 29.75], [1.3, 30.15], [.1, 30.5]], path, { closed });
}
function hipRect(k, x0, x1, z0, z1, y, h) { const w = x1 - x0, d = z1 - z0; k.mat('tile', TILE).at((x0 + x1) / 2, y, (z0 + z1) / 2, 0, () => k.hip(w, d, h, { over: 0, run: Math.min(w, d) / 2 - .15 })); }
function tympanum(k, w, h, big) {
  if (k.lod > 1) return;
  k.mat('limestone', '#d9d2c0').solid(false);
  const n = big ? 11 : 7;
  for (let i = 0; i < n; i++) {
    const t = (i - (n - 1) / 2) / ((n - 1) / 2), x = t * w * .37, room = h * (1 - Math.abs(x) / (w / 2)) - .5, a = Math.abs(t);
    const pose = a < .05 ? 'robe' : a < .45 ? 'stand' : a < .75 ? 'seated' : 'seated';
    const fh = Math.min(room * (pose === 'seated' ? 1.15 : .95), h * .72);
    k.at(x, .12, .35, a < .05 ? 0 : -Math.sign(t) * (a > .8 ? 1.25 : .45), () => k.figure(Math.max(.7, fh), k.lod ? 'robe' : pose));
    k.box(w * .06, fh * .22, .35, x, 0, .18, 'b');
  }
  k.solid(true);
}
function portico(k, cx, w, big) { // wing pavilion: rusticated base, six engaged Doric columns, pediment
  const zf = 14.2;
  const base = [-2, -1, 0, 1, 2].flatMap(i => [{ x: i * 3.5, y: 1.4, w: 1.9, h: 4.2, arch: true }, { x: i * 3.5, y: 7.1, w: 1.8, h: 2.5 }]);
  k.at(cx, 0, zf, () => { k.mat('rusticated', BASE).wall(w, 11, base, { ends: true }); k.mat('limestone', TRIM); k.box(w + .3, .6, .7, 0, 10.8, -.1); k.box(w, 2.5, .35, 0, -1.5, .05, 'b'); k.box(w, .2, 2.6, 0, 11.2, -1.3, 'd'); });
  k.at(cx, 11.4, zf - 2.3, () => { const up = [-2, -1, 0, 1, 2].flatMap(i => [{ x: i * 3.4, y: 1.2, w: 1.6, h: 3.8 }, { x: i * 3.4, y: 6.4, w: 1.6, h: 3.4 }, { x: i * 3.4, y: 11.2, w: 1.5, h: 2.4 }]); k.mat('limestone', STONE); W(k, w, 15.8, up, { ends: true, t: 2.3 }); if (!k.lod) k.trims(up, { mat: 'limestone', tint: TRIM, w: .14 }); });
  k.mat('limestone', TRIM); for (let i = 0; i < 6; i++) k.at(cx + (i - 2.5) * 3.4, 11.4, zf - .95, () => col(k, { h: 15.8, r: .8, order: 'doric', flutes: true }));
  if (k.lod < 2) for (let i = 0; i < 5; i++) { k.at(cx + (i - 2) * 3.4, 11.4, zf - .5, () => k.balustrade([[-.9, 0], [.9, 0]], { h: 1.05, pier: 2 })); }
  k.mat('limestone', STONE).box(w, 2.9, 1.6, cx, 27.2, zf - .95);
  cornice(k, [[cx - w / 2, zf - 2.3], [cx - w / 2, zf - .1], [cx + w / 2, zf - .1], [cx + w / 2, zf - 2.3]], false);
  if (k.lod < 2) { k.mat('limestone', TRIM).solid(false); for (let i = 0; i <= 14; i++) for (const o of [-.22, 0, .22]) k.box(.13, .95, .12, cx - w / 2 + .4 + i * (w - .8) / 14 + o, 28.25, zf - .1 + .39, 'bd'); k.solid(true); }
  k.mat('limestone', STONE).at(cx, 30.2, zf - 3, () => k.pediment(w + 1.6, 4.6, 3.9, { rake: .65, sculpt: q => tympanum(q, w, 3.6, false) }));
  k.mat('tile', TILE).at(cx, 30.2, zf - 10, () => k.gable(w + .6, 14, 4.5, 0));
  k.mat('limestone', TRIM).box(w, 3, .6, cx, 27.4, zf - 2.5);
}

export function build(k) {
  const ring = Kit.ccw(OUT);
  const skip = (x, z) => (x > -24.8 && x < 16.7 && z > 7.5) || (z > 11.8 && PAV.some(p => Math.abs(x - p[0]) < p[1] / 2 + .5)) || (z > 7 && z < 9 && (Math.abs(x - CX + 25.6) < 8 || Math.abs(x - CX - 25.6) < 8));
  edges(ring, (x, z, a, L) => { if (skip(x, z)) return; k.at(x, 0, z, a, () => facade(k, L, { rich: z > 9, pil: z > 9 || Math.abs(x) > 135 })); });
  for (const c of COURTS) edges(Kit.ccw(c).slice().reverse(), (x, z, a, L) => k.at(x, 0, z, a, () => facade(k, L, { court: true })));
  cornice(k, ring);
  // attic storey, coping and roof terrace
  edges(ring, (x, z, a, L) => { if (x > -24.8 && x < 16.7 && z > 7.5) return; if (z > 11.8 && PAV.some(p => Math.abs(x - p[0]) < p[1] / 2 + .5)) return; k.at(x, 30.4, z, a, () => { if (L < 2) { k.mat('limestone', STONE).wall(L, 2.6, []); return; } const n = Math.max(1, Math.round(L / 4.7)); k.mat('limestone', STONE); W(k, L, 2.6, Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * L / n, y: .55, w: Math.min(1.5, L / n * .4), h: 1.35, mull: [2, 1], reveal: .25 }))); k.mat('limestone', TRIM).box(L, .3, .55, 0, 2.6, -.05); if (z > 9 && !k.lod) k.at(0, 2.9, -.1, () => k.balustrade([[-L / 2, 0], [L / 2, 0]], { h: .95, gap: .5, pier: 4.7 })); }); });
  for (const c of COURTS) edges(Kit.ccw(c).slice().reverse(), (x, z, a, L) => k.at(x, 30.4, z, a, () => k.mat('limestone', STONE).wall(L, 2.6, [])));
  k.mat('roof').prism(OUT.filter(p => !(p[1] > 15.7)), 29.9, 30.3, { walls: false, holes: COURTS });
  // red tile roofs over each range
  for (const [x0, x1, z0, z1, h] of [[-146.6, -127, -57, 10, 4.6], [-128, -57, -9, 9.5, 4.3], [-146, 139, -57, -38, 4.6], [-58.5, -38, -57, 10, 4.3], [-58, -37.6, -9, 7, 3.8], [30.3, 50.4, -57, 10, 4.3], [50, 119, -8.3, 9.5, 4.3], [118.2, 139, -57, 10, 4.6]]) hipRect(k, x0, x1, z0, z1, 32.6, h);
  k.mat('tile', TILE).at(CX + .1, 21, -23.6, () => k.gable(27, 29.2, 4.4, 0)); k.mat('roof').box(27, 21.2, 29.3, CX + .1, 0, -23.6, 'fblrd');
  for (const s of [-1, 1]) { k.mat('limestone', STONE).at(CX + s * 17.4, 30.2, -16, () => k.box(7.5, 2.4, 44, 0, 0, 0, 'd')); }
  if (k.lod < 2) for (const x of [-100, -80, 68, 92]) for (const z of [-47.5]) { k.mat('limestone', BASE).box(2.2, 2.2, 1.4, x, 35, z); }

  wingFronts(k);
  auditorium(k);
}
function wingFronts(k) {
  for (const [x, w] of PAV) portico(k, x, w - .3, false);
  // hyphens: carriage arch below, open colonnade above
  for (const s of [-1, 1]) {
    const cx = CX + s * 25.75, w = 16.4;
    k.at(cx, 0, 9.6, () => { const arch = [{ x: -s * .4, y: 0, w: 7.2, h: 8.6, arch: true, fill: 'dark', reveal: 1.6 }]; k.mat('rusticated', BASE).wall(w, 11, arch, { ends: true, t: 1.6 }); k.trims(arch, { mat: 'limestone', tint: TRIM, w: .6, key: true, sill: false }); k.mat('limestone', TRIM).box(w, .6, .7, 0, 10.8, -.1); k.box(w, .2, 1.8, 0, 11.2, -.9, 'd');
      if (k.lod < 2) { k.mat('iron'); for (let i = -6; i <= 6; i++) k.box(.09, 5, .09, -s * .4 + i * .52, 0, -1.3); k.box(6.8, .14, .14, -s * .4, 4.6, -1.3); } });
    k.at(cx, 11.4, 6.2, () => { const up = [-1, 0, 1].flatMap(i => [{ x: i * 4.6, y: 1.2, w: 1.9, h: 4.2, arch: true }, { x: i * 4.6, y: 7.6, w: 1.9, h: 3 }, { x: i * 4.6, y: 12.2, w: 1.7, h: 2 }]); k.mat('limestone', STONE); W(k, w, 15.8, up); if (!k.lod) k.trims(up, { mat: 'limestone', tint: TRIM, w: .18 }); });
    k.mat('limestone', TRIM); for (let i = 0; i < 4; i++) k.at(cx + (i - 1.5) * 4, 11.4, 8.9, () => col(k, { h: 15.8, r: .75, order: 'doric' }));
    if (k.lod < 2) k.at(cx, 11.4, 9.3, () => k.balustrade([[-w / 2, 0], [w / 2, 0]], { h: 1.05, pier: 4 }));
    k.mat('limestone', STONE).box(w, 2.9, 3.6, cx, 27.2, 7.8);
    cornice(k, [[cx - w / 2, 9.6], [cx + w / 2, 9.6]], false);
    k.mat('limestone', TRIM).box(w, 2, .6, cx, 30.4, 8.4); if (k.lod < 2) k.at(cx, 32.4, 8.4, () => k.balustrade([[-w / 2, 0], [w / 2, 0]], { h: .95, gap: .5 }));
    k.mat('roof').box(w, .3, 14, cx, 30, 1.5);
    // flagpole on a bronze base at the kerb side
    k.at(CX + s * 21.8, 0, 23.5, () => { k.mat('granite').box(1.7, .8, 1.7, 0, -.1); k.mat('copper', '#5f8d7a').lathe([[.75, .7], [.55, 1.2], [.32, 1.5], [.42, 2.3], [.18, 3]], { seg: 16 }); k.flag(24, { w: 3.6 }); });
  }
}
function auditorium(k) {
  const W = 34.8;
  // rusticated basement with three bronze doors and two windows
  const doors = [-5.9, 0, 5.9].map(x => ({ x, y: .75, w: 3.1, h: 6.4, fill: 'door', reveal: .9 })), win = [-12.6, 12.6].map(x => ({ x, y: 2, w: 1.8, h: 3.4 }));
  k.at(CX, 0, 20, () => { k.mat('rusticated', BASE).wall(W, 11.2, [...doors, ...win], { ends: true, t: 1 }); k.mat('limestone', TRIM); k.trims(doors, { mat: 'limestone', tint: TRIM, w: .35, sill: false, head: true, key: true }); k.trims(win, { mat: 'limestone', tint: TRIM }); k.box(W + .5, .7, .9, 0, 10.8, -.15); k.box(W + .3, .35, .6, 0, 9, .05);
    if (k.lod < 2) { for (const x of [-9.1, -2.95, 2.95, 9.1]) { k.mat('iron').box(.12, .5, .45, x, 4.4, .22); k.box(.55, .1, .55, x, 4.9, .5); k.box(.55, .12, .55, x, 6, .5); k.mat('emissive').box(.4, .95, .4, x, 5, .5); k.light(x, 0, 2, { r: 9 }); }
      for (const d of doors) { k.mat('iron').solid(false); for (let i = -5; i <= 5; i++) k.box(.07, 6, .07, d.x + i * .26, .75, -.5); k.box(3.1, .1, .1, d.x, 3.4, -.5); k.solid(true); }
      for (const x of [-12.6, -2.95, 2.95, 12.6]) { k.mat('limestone', '#dcd5c3'); k.ellipsoid(.55, .75, .28, { x, y: 8, z: .1, seg: 10 }); } }
    k.mat('granite').at(0, 0, 0, () => k.steps(20, 5, .15, .34)); });
  for (const s of [-1, 1]) k.at(CX + s * W / 2, 0, 14, s * Math.PI / 2, () => { const o = [{ x: 0, y: 1.8, w: 2.4, h: 4.6, arch: true }]; k.mat('rusticated', BASE).wall(12, 11.2, o); k.mat('limestone', TRIM).box(12, .7, .9, 0, 10.8, -.15); });
  k.mat('limestone', TRIM).box(W, .3, 12, CX, 10.95, 14);
  // rear wall of the loggia
  const back = [{ x: 0, y: .2, w: 4.4, h: 9.6, arch: true, fill: 'dark' }, ...[-11.8, -5.9, 5.9, 11.8].map(x => ({ x, y: .4, w: 2.2, h: 4.8 }))];
  k.at(CX, 11.2, 10.2, () => { k.mat('limestone', '#c9bfaa').wall(W - 1, 18.7, back); k.trims(back, { mat: 'limestone', tint: TRIM, w: .4, ped: i => i ? 'flat' : null, key: true });
    if (k.lod < 2) { k.mat('limestone', '#dbd3c0').solid(false); for (const x of [-11.8, -5.9, 0, 5.9, 11.8]) { const y = x ? 8.2 : 11; k.box(3.4, 4.2, .12, x, y, .07, 'b'); for (let j = -1; j <= 1; j++) k.at(x + j * .9, y + .2, .25, () => k.figure(2.6 - Math.abs(j) * .5, 'robe')); k.box(3.9, .3, .35, x, y + 4.2, .2); } k.solid(true); k.mat('iron').box(.06, 3, .06, 0, 6.3, .2); k.mat('emissive').box(.6, .9, .6, 0, 5.4, .3); k.light(0, 0, 2, { r: 10 }); } });
  // six giant Doric columns, two returns, antae
  k.mat('limestone', TRIM);
  for (let i = 0; i < 6; i++) k.at(CX + (i - 2.5) * 5.9, 11.2, 18.2, () => col(k, { h: 18.7, r: 1.18, order: 'doric' }));
  for (const s of [-1, 1]) { k.at(CX + s * 14.75, 11.2, 13.4, () => col(k, { h: 18.7, r: 1.18, order: 'doric' })); k.box(2.2, 18.7, 1, CX + s * 14.75, 11.2, 10.5);
    k.box(.9, 1.3, 9.5, CX + s * 16.6, 11.2, 14.4); }
  if (k.lod < 2) for (let i = 0; i < 5; i++) k.at(CX + (i - 2) * 5.9, 11.2, 19.4, () => k.balustrade([[-1.55, 0], [1.55, 0]], { h: 1.25, pier: 3.1 }));
  // Doric entablature, ceiling and sculptured pediment
  const ep = Kit.rect(31.8, 9.4, CX, 14.45);
  k.mat('limestone', STONE).prism(ep, 29.9, 33.7, { bottom: true, top: false, walls: false }); k.prism(ep, 29.9, 33.7, { top: false });
  k.at(0, 29.9, 0, () => k.mat('limestone', TRIM).entablature(ep, 3.8, { kind: 'doric', out: .95 }));
  if (k.lod < 2) { k.mat('limestone', '#ddd6c4').solid(false); for (let i = 0; i < 15; i++) k.ellipsoid(.36, .5, .18, { x: CX - 14.75 + (i + .5) * 29.5 / 15, y: 32.1, z: 20.15, seg: 8 }); k.solid(true); }
  k.mat('limestone', STONE).at(CX, 33.7, 9, () => k.pediment(35.6, 7.9, 11.6, { rake: 1.05, sculpt: q => tympanum(q, 35, 6.3, true) }));
  k.mat('tile', TILE).at(CX, 33.75, 3.5, () => k.gable(35, 28, 7.7, 0));
  k.mat('limestone', STONE).box(36, 3.7, 1, CX, 30.1, 8.4);
  k.mat('limestone', TRIM); for (const [x, y] of [[-17.3, 34.2], [0, 41.55], [17.3, 34.2]]) if (k.lod < 2) k.at(CX + x, y, 20.2, () => k.lathe([[.55, 0], [.6, .3], [.3, .5], [.5, 1], [0, 1.5]], { seg: 10 }));
}
