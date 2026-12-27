import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'National Building Museum', lon: -77.017552, lat: 38.897754, front: 180, replaces: ['b29928'], glow: 0.35, lod: [220, 800],
  clear: [[-63.5, -33], [63.5, -33], [63.5, 33], [-63.5, 33]],
  info: 'Montgomery Meigs’s 1887 Pension Building, wrapped in a terracotta frieze of marching Civil War soldiers, now the National Building Museum.' };

const BRICK = '#8d4332', TERRA = '#a4573d', FRIEZE_BG = '#8a4a36', FIG = '#c08862', STONE = '#a8a299', METAL = '#8d9ea2';
const W = 62.1, D = 31.55, TOP = 23.6;           // outer block
const HX = 49.5, ZN = -20, ZS = 17.7, ZM = (ZN + ZS) / 2, CX = 20;   // great hall clerestory

const brick = (k, t = BRICK) => k.mat('brick', t);
const terra = (k, t = TERRA) => k.mat('brick', t);

function hood(k, x, y, w, kind) { // window head: flat shelf, triangle or segment above opening top y
  terra(k).solid(false);
  k.box(w + .5, .34, .14, x, y + .08, .07, 'b');
  k.box(w + .8, .16, .34, x, y + .42, .17, 'b');
  if (kind === 'tri') k.at(x, y + .58, 0, () => k.pediment(w + .8, .66, .3, { rake: .14 }));
  if (kind === 'seg') k.at(x, y + .58, 0, () => { const Wd = (w + .8) / 2, n = 6, f = t => [-Wd + 2 * Wd * t, .56 * (1 - (2 * t - 1) ** 2)]; for (let i = 0; i < n; i++) { const A = f(i / n), B = f((i + 1) / n); k.quad([A[0], 0, .16], [B[0], 0, .16], [B[0], B[1], .16], [A[0], A[1], .16]); k.quad([A[0], A[1], .3], [B[0], B[1], .3], [B[0], B[1] + .1, .3], [A[0], A[1] + .1, .3]); k.quad([A[0], A[1] + .1, .3], [B[0], B[1] + .1, .3], [B[0], B[1] + .1, 0], [A[0], A[1] + .1, 0]); k.quad([A[0], A[1], 0], [B[0], B[1], 0], [B[0], B[1], .3], [A[0], A[1], .3]); } });
}

// ---------- the frieze: infantry, cavalry, wagons, sailors
function soldier(k, x, i) {
  const s = i % 2 ? 1 : -1, b = (i * 7 % 5) * .012;
  k.box(.13, .44, .09, x - .07 * s, 0, .05, 'bd'); k.box(.12, .42, .08, x + .11 * s, 0, .045, 'bd');
  k.box(.27, .38, .13, x + .02, .42, .07, 'b'); k.box(.14, .15, .11, x + .04, .81 + b, .08, 'b');
  k.quad([x - .24, .55, .15], [x - .2, .54, .15], [x + .18, 1.02, .15], [x + .15, 1.04, .15]);
}
function horse(k, x, i) {
  k.box(.86, .34, .14, x, .34, .08, 'b');
  for (const [dx, lean] of [[-.34, -.08], [-.18, .05], [.22, -.04], [.36, .12]]) k.quad([x + dx + lean - .035, 0, .12], [x + dx + lean + .035, 0, .12], [x + dx + .05, .36, .12], [x + dx - .05, .36, .12]);
  k.quad([x + .28, .52, .15], [x + .46, .48, .15], [x + .62, .88, .15], [x + .48, .94, .15]); k.box(.26, .12, .1, x + .62, .83, .1, 'b');
  k.box(.2, .34, .12, x - .04, .66, .14, 'b'); k.box(.13, .13, .1, x - .02, .99, .15, 'b');
}
function wagon(k, x) {
  k.box(.95, .36, .12, x, .34, .06, 'b');
  k.quad([x - .46, .7, .13], [x + .46, .7, .13], [x + .34, 1.0, .13], [x - .34, 1.0, .13]);
  for (const dx of [-.3, .3]) for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2, b = (j + 1) / 8 * Math.PI * 2, r = .27, q = .19, c = [x + dx, .28]; k.quad([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, .17], [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, .17], [c[0] + Math.cos(b) * r, c[1] + Math.sin(b) * r, .17], [c[0] + Math.cos(b) * q, c[1] + Math.sin(b) * q, .17]); }
}
function frieze(k, len, seed, gap) {
  const y = 6.35, h = 1.15;
  terra(k, FRIEZE_BG).solid(false); k.box(len + .1, h, .08, 0, y, .04, 'b');
  terra(k); k.box(len + .3, .2, .3, 0, y - .2, .15, 'b'); k.box(len + .36, .14, .28, 0, y + h, .14, 'b'); k.box(len + .5, .1, .4, 0, y + h + .14, .2, 'b');
  if (k.lod > 0) return;
  k.keep(() => { k.mat('brick', FIG); k.at(0, y + .04, .06, () => {
    let x = -len / 2 + .5, i = seed;
    while (x < len / 2 - .5) {
      const m = i % 23;
      if ((m === 6 || m === 8) && x < len / 2 - 1.3) { horse(k, x + .3, i); x += 1.35; }
      else if (m === 17 && x < len / 2 - 1.3) { wagon(k, x + .25); x += 1.2; horse(k, x + .2, i); x += 1.2; }
      else { soldier(k, x, i); x += .46; }
      i++;
    }
  }); });
}

function quoins(k) { // rusticated corners, drawn in a face frame at local x = ±len/2
  return (len) => { terra(k).solid(false); for (const s of [-1, 1]) for (let j = 0, y = 1.35; y < 21.2; j++, y += .52) { if (y > 5.9 && y < 7.8) continue; const w = j % 2 ? .75 : 1.2; k.box(w, .4, .1, s * (len / 2 - w / 2 + .05), y, .05, 'b'); } };
}

function facade(k, len, n, seed) {
  const bay = len / n, mid = (n - 1) / 2, o0 = [], o1 = [], o2 = [];
  for (let i = 0; i < n; i++) {
    const x = (i - mid) * bay, door = i === mid;
    if (door) o0.push({ x, y: 0.15, w: 3.3, h: 5.55, arch: true, reveal: 0.6, fill: 'door', tint: '#5a4228', frame: { tint: '#8a6a44', mat: 'bronze', w: 0.12 }, mull: [4, 3] });
    else o0.push({ x, y: 1.9, w: 1.7, h: 3.0, mull: [2, 3] });
    o1.push({ x, y: 9.2, w: 1.75, h: 3.7, mull: [2, 4] });
    o2.push({ x, y: 16.1, w: 1.65, h: 3.3, mull: [2, 3] });
  }
  brick(k); k.wall(len, TOP, [...o0, ...o1, ...o2].map(o => k.lod ? { ...o, mull: [1, 1] } : o));
  frieze(k, len, seed);
  if (k.lod < 2) {
    terra(k).solid(false);
    o0.forEach((o, i) => { if (i === mid) return; k.trims([o], { w: .2, d: .12, mat: 'brick', tint: TERRA }); if (k.lod === 0) { terra(k).solid(false); k.box(o.w + .7, .2, .28, o.x, o.y + o.h + .26, .14, 'b'); k.box(.16, .5, .2, o.x - o.w / 2 - .1, o.y - .64, .1, 'b'); k.box(.16, .5, .2, o.x + o.w / 2 + .1, o.y - .64, .1, 'b'); } });
    if (!k.lod) k.trims(o1, { w: .22, d: .14, mat: 'brick', tint: TERRA }); o1.forEach((o, i) => hood(k, o.x, o.y + o.h, o.w, k.lod ? null : i % 2 ? 'seg' : 'tri'));
    if (!k.lod) k.trims(o2, { w: .2, d: .12, mat: 'brick', tint: TERRA }); o2.forEach(o => hood(k, o.x, o.y + o.h, o.w, k.lod ? null : 'tri'));
    // string courses
    terra(k).solid(false); k.box(len + .3, .25, .2, 0, 8.55, .1, 'b'); k.box(len + .4, .18, .3, 0, 14.9, .15, 'b'); k.box(len + .3, .18, .2, 0, 15.45, .1, 'b');
    quoins(k)(len);
    // great cornice: frieze band, modillions, deep corona
    terra(k, '#8b4532'); k.box(len + .2, .9, .14, 0, 20.9, .07, 'b');
    if (k.lod === 0) { terra(k, '#b56a4b'); const c = Math.floor(len / 1.15); for (let j = 0; j < c; j++) { const x = (j - (c - 1) / 2) * 1.15; k.box(.34, .5, .12, x, 21.1, .17, 'b'); } const m = Math.floor(len / .62); for (let j = 0; j < m; j++) k.box(.2, .34, .42, (j - (m - 1) / 2) * .62, 22.2, .34, 'bu'); }
  }
  terra(k).solid(false);
  k.box(len + .5, .3, .3, 0, 21.85, .15, 'b'); k.box(len + 1.5, .34, .8, 0, 22.55, .4, 'b'); k.box(len + 1.9, .28, 1.0, 0, 22.89, .5, 'b'); k.box(len + .6, .5, .24, 0, 23.17, .12, 'b');
  // stone water table and ground footing, broken at the door
  k.mat('granite', STONE).solid(true);
  const seg = (a, b) => { k.box(b - a, 2.7, .28, (a + b) / 2, -1.5, .14, 'b'); k.box(b - a, .2, .4, (a + b) / 2, 1.2, .2, 'b'); };
  seg(-len / 2 - .28, -2.1); seg(2.1, len / 2 + .28);
}

function entrance(k, lettering) {
  terra(k).solid(false);
  // archivolt and piers around the doorway
  const r = 1.65, cy = .15 + 5.55 - r, n = k.lod ? 7 : 13;
  for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, z = i % 2 ? .3 : .24, p = (t, q) => [Math.cos(t) * q, cy + Math.sin(t) * q]; const A = p(a, r), B = p(a, r + .6), C = p(b, r + .6), E = p(b, r); k.quad([...A, z], [...B, z], [...C, z], [...E, z]); k.quad([...B, z], [...B, 0], [...C, 0], [...C, z]); k.quad([...A, 0], [...A, z], [...E, z], [...E, 0]); }
  k.both(r + .32, () => { k.box(.62, cy - .1, .3, 0, .1, .15, 'b'); k.box(.8, .3, .42, 0, cy - .3, .21, 'b'); });
  k.mat('granite', STONE).solid(true); k.box(5.2, .16, 1.6, 0, 0, .5, 'b'); k.box(5.2, 1.6, 1.6, 0, -1.6, .5, 'b');
  if (lettering && k.lod < 2) { terra(k, '#b9825f').solid(false); k.box(11.5, .72, .2, 0, 5.72, .34, 'b'); k.at(0, 6.08, .455, () => k.text('NATIONAL BUILDING MUSEUM', { size: .42, color: '#3a1f16', weight: 700 })); }
  k.mat('iron').solid(false); k.both(2.9, () => { k.box(.12, 2.6, .12, 0, 0, 1.0); k.keep(() => { k.mat('emissive'); k.box(.34, .46, .34, 0, 2.6, 1.0); }); k.box(.46, .08, .46, 0, 3.06, 1.0); });
  k.light(0, 0, 3, { r: 12 });
}

// window drawn proud of a flat brick surface (for the gable)
function arched(k, x, y, w, h) {
  k.keep(() => {
    const r = w / 2, ys = y + h - r, n = k.lod ? 4 : 8;
    k.mat('glass'); const pts = [[x - r, y, .03], [x + r, y, .03]]; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; pts.push([x + Math.cos(a) * r, ys + Math.sin(a) * r, .03]); } k.poly(pts);
    terra(k).solid(false); for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, p = (t, q) => [x + Math.cos(t) * q, ys + Math.sin(t) * q]; const A = p(a, r), B = p(a, r + .25), C = p(b, r + .25), E = p(b, r); k.quad([...A, .16], [...B, .16], [...C, .16], [...E, .16]); k.quad([...B, .16], [...B, 0], [...C, 0], [...C, .16]); k.quad([...A, 0], [...A, .16], [...E, .16], [...E, 0]); }
    k.box(.2, ys - y, .16, x - r - .1, y, .08, 'b'); k.box(.2, ys - y, .16, x + r + .1, y, .08, 'b'); k.box(w + .6, .18, .24, x, y - .18, .12, 'b');
    if (k.lod === 0) { k.mat('paint', '#d9d5cc'); k.box(.07, h - .05, .04, x, y, .06, 'b'); k.box(w, .07, .04, x, ys, .06, 'b'); k.box(w, .06, .04, x, y + (ys - y) * .5, .06, 'b'); }
  });
}

function gableEnd(k) { // central block end wall, face frame, y from 23.6
  const y0 = TOP, eave = 39.5, apex = 47, half = CX;
  // lower: arcade of small windows, then seven great arches
  const small = [], big = [];
  for (let i = 0; i < 14; i++) small.push({ x: (i - 6.5) * 2.75, y: 25.7 - y0, w: 1.35, h: 2.9, arch: true, mull: [2, 2] });
  for (let i = 0; i < 7; i++) big.push({ x: (i - 3) * 5.4, y: 30.3 - y0, w: 3.7, h: 7.7, arch: true, reveal: .6, mull: [4, 5] });
  brick(k); k.at(0, y0, 0, () => { k.wall(half * 2, eave - y0, [...small, ...big], { t: .5 }); if (k.lod < 2) { k.trims(small, { w: .2, d: .1, mat: 'brick', tint: TERRA, sill: false }); k.trims(big, { w: .42, d: .2, mat: 'brick', tint: TERRA }); } });
  terra(k).solid(false);
  if (k.lod < 2) for (let i = 0; i <= 7; i++) { const x = (i - 3.5) * 5.4; k.box(.8, 4.1, .24, x, 30.3, .12, 'b'); k.box(1.15, .35, .36, x, 34.4, .18, 'b'); }
  k.box(half * 2 + .4, .3, .34, 0, 29.3, .17, 'b'); k.box(half * 2 + .3, .5, .2, 0, 38.45, .1, 'b'); k.box(half * 2 + .9, .4, .6, 0, 39.1, .3, 'b');
  // the gable, with its stepped row of arched lights
  brick(k).solid(true); k.tri([-half, eave, 0], [half, eave, 0], [0, apex, 0]);
  for (let i = -5; i <= 5; i++) arched(k, i * 2.65, 40.2, 1.4, 5.0 - Math.abs(i) * .74);
  terra(k).solid(false);
  for (const s of [-1, 1]) { const a = [s * (half + .5), eave - .1], b = [0, apex + .1]; const q = (p0, p1, z) => s > 0 ? k.quad([p0[0], p0[1], z], [p1[0], p1[1], z], [p1[0], p1[1] + .65, z], [p0[0], p0[1] + .65, z]) : k.quad([p1[0], p1[1], z], [p0[0], p0[1], z], [p0[0], p0[1] + .65, z], [p1[0], p1[1] + .65, z]); q(b === null ? a : a, b, .5);
    const u = (p, y, z) => [p[0], p[1] + y, z]; if (s > 0) { k.quad(u(a, .65, .5), u(b, .65, .5), u(b, .65, -.3), u(a, .65, -.3)); k.quad(u(a, 0, -.3), u(b, 0, -.3), u(b, 0, .5), u(a, 0, .5)); } else { k.quad(u(b, .65, .5), u(a, .65, .5), u(a, .65, -.3), u(b, .65, -.3)); k.quad(u(b, 0, -.3), u(a, 0, -.3), u(a, 0, .5), u(b, 0, .5)); } }
}

export function build(k) {
  const L = [W * 2, D * 2, W * 2, D * 2], faces = [[0, D, 0], [W, 0, Math.PI / 2], [0, -D, Math.PI], [-W, 0, -Math.PI / 2]];
  if (k.lod === 2) {
    brick(k); k.box(W * 2, TOP + 1.5, D * 2, 0, -1.5, 0, 'ud');
  } else faces.forEach(([x, z, a], i) => k.at(x, 0, z, a, () => { facade(k, L[i], i % 2 ? 13 : 27, i * 9); entrance(k, i === 0 || i === 2); }));

  // outer roof: shallow slope from the cornice up to the great hall walls
  const o = [[-W, D], [W, D], [W, -D], [-W, -D]], n = [[-HX, ZS], [HX, ZS], [HX, ZN], [-HX, ZN]];
  k.mat('roof', '#494b50').solid(true);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad([o[i][0], TOP, o[i][1]], [o[j][0], TOP, o[j][1]], [n[j][0], 24.9, n[j][1]], [n[i][0], 24.9, n[i][1]]); }
  // brick ventilator turrets with red caps ringing the roof
  if (k.lod < 2) { const spots = []; for (const x of [7, 15.7, 24.3, 33, 41.7, 50.3]) for (const s of [-1, 1]) spots.push([s * x, 24.8], [s * x, -26]); for (const z of [-25, -16.5, -8, 0, 8, 16.5, 25]) spots.push([55.8, z], [-55.8, z]);
    for (const [x, z] of spots) k.at(x, 24.0, z, () => { brick(k).box(1.5, 1.7, 1.5); terra(k, '#b4553a').box(1.9, .2, 1.9, 0, 1.7); k.at(0, 1.9, 0, () => k.hip(1.5, 1.5, .8)); }); }

  // ---------- great hall clerestory
  if (k.lod === 2) {
    brick(k); k.box(HX * 2, 30.1 - TOP, ZS - ZN, 0, TOP, ZM, 'ud'); k.box(CX * 2, 39.5 - 30.1, ZS - ZN, 0, 30.1, ZM, 'ud');
    k.tri([-CX, 39.5, ZS], [CX, 39.5, ZS], [0, 47, ZS]); k.tri([CX, 39.5, ZN], [-CX, 39.5, ZN], [0, 47, ZN]);
  } else {
    // long side walls of the lower wings
    for (const s of [-1, 1]) for (const [z, a] of [[ZS, 0], [ZN, Math.PI]]) k.at(s * (HX + CX) / 2, TOP, z, a, () => {
      const len = HX - CX, list = []; for (let i = 0; i < 10; i++) list.push({ x: (i - 4.5) * 2.85, y: 1.9, w: 1.4, h: 3.0, arch: true, mull: [2, 2] });
      brick(k).solid(true); k.wall(len, 30.1 - TOP, list, { t: .5 }); k.trims(list, { w: .22, d: .1, mat: 'brick', tint: TERRA });
      terra(k).solid(false); k.box(len + .1, .35, .3, 0, 5.55, .15, 'b'); k.box(len + .1, .3, .55, 0, 6.2, .27, 'b');
    });
    // end walls with gables (east and west)
    for (const s of [-1, 1]) k.at(s * HX, TOP, ZM, s * Math.PI / 2, () => {
      const len = ZS - ZN, list = []; for (let i = 0; i < 11; i++) list.push({ x: (i - 5) * 3.1, y: 1.9, w: 1.5, h: 3.2, arch: true });
      brick(k).solid(true); k.wall(len, 30.1 - TOP, list, { t: .5 }); k.trims(list, { w: .22, d: .1, mat: 'brick', tint: TERRA });
      k.tri([-len / 2, 30.1 - TOP, 0], [len / 2, 30.1 - TOP, 0], [0, 36.8 - TOP, 0]);
      for (let i = -3; i <= 3; i++) arched(k, i * 2.5, 6.9, 1.3, 4.4 - Math.abs(i) * .95);
      terra(k).solid(false); k.box(len + .4, .35, .4, 0, 6.3, .2, 'b');
    });
    // central block: side walls above the wing roofs
    for (const s of [-1, 1]) k.at(s * CX, 30.1, ZM, s * Math.PI / 2, () => {
      const len = ZS - ZN, list = []; for (let i = 0; i < 9; i++) list.push({ x: (i - 4) * 3.9, y: 6.9, w: 2.0, h: 2.1, arch: 'seg' });
      brick(k).solid(true); k.wall(len, 39.5 - 30.1, list, { t: .4 }); terra(k).solid(false); k.box(len + .2, .4, .5, 0, 9.0, .25, 'b');
    });
    k.at(0, 0, ZS, () => gableEnd(k)); k.at(0, 0, ZN, Math.PI, () => gableEnd(k));
  }
  // wing roofs (ridge east-west) and their glazed monitors
  k.solid(true);
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? CX : -HX - .4, x1 = s > 0 ? HX + .4 : -CX, e = 30.1, r = 36.8, za = ZN - .5, zb = ZS + .5;
    k.mat('seam', METAL); k.quad([x0, e, zb], [x1, e, zb], [x1, r, ZM], [x0, r, ZM]); k.quad([x1, e, za], [x0, e, za], [x0, r, ZM], [x1, r, ZM]);
    const mx = s * 33.9, len = 23;
    k.mat('paint', '#d8d8d2'); k.box(len, 4.4, 9.4, mx, 34.6, ZM, 'ud');
    if (k.lod < 2) { for (const [z, a] of [[ZM + 4.72, 0], [ZM - 4.72, Math.PI]]) k.at(mx, 0, z, a, () => { k.mat('glass'); for (let i = 0; i < 11; i++) k.quad([-11.3 + i * 2.06, 36.9, .02], [-9.6 + i * 2.06, 36.9, .02], [-9.6 + i * 2.06, 38.6, .02], [-11.3 + i * 2.06, 38.6, .02]); });
      for (const sx of [-1, 1]) k.at(mx + sx * (len / 2 + .02), 0, ZM, sx * Math.PI / 2, () => { k.mat('glass'); for (let i = -1; i <= 1; i++) k.quad([i * 2.8 - 1.1, 36.9, 0], [i * 2.8 + 1.1, 36.9, 0], [i * 2.8 + 1.1, 38.6, 0], [i * 2.8 - 1.1, 38.6, 0]); }); }
    k.mat('seam', METAL); k.at(mx, 39.0, ZM, Math.PI / 2, () => k.gable(9.4, len, .95, .45));
    k.mat('paint', '#d8d8d2'); k.box(len + .9, .14, 10.3, mx, 38.86, ZM);
  }
  // central roof (ridge north-south)
  k.mat('seam', METAL); const za = ZN - .3, zb = ZS + .3;
  k.quad([CX + .5, 39.5, zb], [CX + .5, 39.5, za], [0, 47.05, za], [0, 47.05, zb]); k.quad([-CX - .5, 39.5, za], [-CX - .5, 39.5, zb], [0, 47.05, zb], [0, 47.05, za]);
  if (k.lod < 2) { terra(k, '#8a5a48').box(.5, .35, ZS - ZN + .6, 0, 46.95, ZM); }
}
