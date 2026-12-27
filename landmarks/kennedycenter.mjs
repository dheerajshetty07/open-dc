import { Kit } from '../src/kit/kit.mjs';
// Local frame: +x north, +z east (the plaza entrance front), -z the Potomac. Heights are metres above the anchor ground (NAVD88 7.59); the plaza is at 4.6.
const P = 4.6, BASE = -8;
const WX0 = -78, WX1 = 125, WZ0 = -40, WZ1 = 62, CX = (WX0 + WX1) / 2;           // marble walls
const SX0 = -82, SX1 = 129, SZ0 = -44, SZ1 = 66, SY0 = 25.3, SY1 = 26.9;          // great overhanging roof slab
const AX0 = -67, AX1 = 111, AZ0 = -28, AZ1 = 49;                                  // roof terrace storey
const M = '#dedbd4', M2 = '#d3d0c9', GILT = '#dcc184', CON = '#e2dfd8';
const ENT = [-18.4, 64];                                                           // Hall of Nations, Hall of States

export const meta = { name: 'John F. Kennedy Center for the Performing Arts', lon: -77.05580, lat: 38.89570, y: 7.59, front: 90, replaces: ['b1591', 'b2049', 'b2050'], glow: .42, lod: [320, 900],
  clear: [[-126, -60], [172, -60], [172, 66], [94, 66], [94, 72], [-41, 72], [-95, 88], [-126, 62]],
  info: 'The national performing arts center, Edward Durell Stone\'s 1971 box of white Carrara marble ringed by slender gilded columns, with the white concrete REACH pavilions of 2019 to the south.' };

function column(k) { // paired gilded steel fins under the roof slab
  const h = SY0 - P; k.mat('gold', GILT);
  if (k.lod === 2) { k.box(.5, h, .5, 0, P, 0, 'ud'); return; }
  for (const s of [1, -1]) k.box(.17, h, .52, s * .2, P, 0, 'ud');
  if (k.lod === 0) { for (let y = 1.5; y < h - 1; y += 3.45) k.box(.25, .1, .2, 0, P + y, 0); k.box(.85, .3, .85, 0, P, 0); k.box(.75, .25, .75, 0, SY0 - .25, 0); }
}
function glassWall(k, o) { // fill for a great entrance bay: glass, bronze mullions, doors
  const { w, h } = o; k.mat('glass', '#2e3a40'); k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]);
  if (k.lod === 2) return; k.mat('bronze', '#8a744a').solid(false);
  const nx = 8; for (let i = 0; i <= nx; i++) k.box(.16, h, .22, -w / 2 + w * i / nx, 0, .11, 'b');
  for (const y of [3.1, 4.6, 8.6, 12.6, h - .14]) k.box(w, .14, .16, 0, y, .08, 'b');
  if (k.lod === 0) for (let i = 0; i < nx; i++) { const x = -w / 2 + w * (i + .5) / nx; for (const s of [1, -1]) { k.box(.07, 3.0, .08, x + s * (w / nx / 2 - .2), 0, .05, 'b'); k.box(.05, .9, .1, x + s * .14, .9, .1); } k.box(.06, 3.0, .09, x, 0, .05, 'b'); }
}

export function build(k) {
  const L = k.lod;
  // ---- marble walls
  k.mat('paint', M2).prism([[WX0, WZ1], [WX1, WZ1], [WX1, WZ0], [WX0, WZ0]], BASE, P, { top: false });
  k.mat('paint', M);
  const H = SY0 - P + .2, bay = (SX1 - SX0 - 2.8) / 29, colX = Array.from({ length: 30 }, (_, i) => SX0 + 1.4 + i * bay);
  // east front: two towering glazed entrances
  const east = ENT.map(x => ({ x: x - CX, y: 0, w: 14, h: 17.5, reveal: 1.2, fill: glassWall }));
  k.at(CX, P, WZ1, () => k.wall(WX1 - WX0, H, east));
  // river front: the Grand Foyer's tall narrow windows, paired between the columns
  const west = []; for (let i = 0; i < 29; i++) { const x = colX[i] + bay / 2; if (x < -55 || x > 102) continue; for (const s of [1, -1]) west.push({ x: -(x + s * 1.5 - CX), y: .6, w: 1.9, h: 17.6, reveal: .5, mull: [1, 8], frame: { mat: 'bronze', tint: '#8a744a', w: .1 } }); }
  k.at(CX, P, WZ0, Math.PI, () => k.wall(WX1 - WX0, H, west));
  // ends: blank marble with a low row of doors
  const doors = [-24, -8, 8, 24].map(x => ({ x, y: 0, w: 4.2, h: 3.6, reveal: .6, fill: 'glass', mull: [3, 1], frame: { mat: 'bronze', tint: '#8a744a', w: .1 } }));
  k.at(WX1, P, (WZ0 + WZ1) / 2, Math.PI / 2, () => k.wall(WZ1 - WZ0, H, doors));
  k.at(WX0, P, (WZ0 + WZ1) / 2, -Math.PI / 2, () => k.wall(WZ1 - WZ0, H, doors.map(o => ({ ...o }))));
  if (L < 2) { // panel joints of the marble veneer
    k.mat('marble', '#c7c4bd').solid(false);
    for (let x = WX0 + bay / 2; x < WX1; x += bay) { if (ENT.every(e => Math.abs(x - e) > 7.2)) k.box(.07, H - .4, .03, x, P, WZ1 + .02, 'bud'); }
    for (let z = WZ0 + 6; z < WZ1; z += 6) for (const [x, s] of [[WX0, -1], [WX1, 1]]) k.box(.03, H - 4.2, .07, x + s * .02, P + 4, z, 'ud');
    k.solid(true);
  }
  // ---- gilded columns all round
  const nz = 15, colZ = Array.from({ length: nz + 1 }, (_, i) => SZ0 + 1.4 + i * (SZ1 - SZ0 - 2.8) / nz);
  for (const x of colX) { k.at(x, 0, SZ1 - 1.4, () => column(k)); k.at(x, 0, SZ0 + 1.4, () => column(k)); }
  for (const z of colZ.slice(1, -1)) { k.at(SX0 + 1.4, 0, z, Math.PI / 2, () => column(k)); k.at(SX1 - 1.4, 0, z, Math.PI / 2, () => column(k)); }
  // ---- the roof slab
  const slab = Kit.rect(SX1 - SX0, SZ1 - SZ0, (SX0 + SX1) / 2, (SZ0 + SZ1) / 2);
  k.mat('paint', '#e6e4de').prism(slab, SY0, SY1, { bottom: true });
  if (L < 2) {
    k.sweep([[0, SY1 - .42], [.22, SY1 - .36], [.22, SY1 + .06], [0, SY1 + .06]], slab);
    k.mat('gold', GILT).sweep([[0, SY0 + .05], [.08, SY0 + .1], [.08, SY0 + .32], [0, SY0 + .36]], slab);
    // coffered pergola openings round the terrace
    k.mat('paint', '#5d5a54').solid(false);
    const sq = (x, z) => k.box(1.9, .04, 1.9, x, SY1, z, 'd');
    for (let x = SX0 + 3; x <= SX1 - 3; x += 3.55) for (const r of [3, 6.6]) { sq(x, SZ1 - r); sq(x, SZ0 + r); }
    for (let z = SZ0 + 10.2; z <= SZ1 - 9.6; z += 3.55) for (const r of [3, 6.6]) { sq(SX0 + r, z); sq(SX1 - r, z); }
    // soffit ribs seen from below
    if (L === 0) { k.mat('marble', '#cfccc4'); for (const x of colX) { k.box(.4, .25, 3.6, x, SY0 - .25, SZ1 - 2.2, 'u'); k.box(.4, .25, 3.6, x, SY0 - .25, SZ0 + 2.2, 'u'); } for (const z of colZ) { k.box(3.6, .25, .4, SX0 + 2.2, SY0 - .25, z, 'u'); k.box(3.6, .25, .4, SX1 - 2.2, SY0 - .25, z, 'u'); } }
    k.solid(true);
  }
  // ---- roof terrace storey with its grouped windows
  k.mat('paint', M);
  const AH = 5.9, group = len => { const o = [], n = Math.floor((len - 6) / 14); for (let g = 0; g < n; g++) { const c = (g - (n - 1) / 2) * 14; for (let j = -1.5; j <= 1.5; j++) o.push({ x: c + j * 2.6, y: .5, w: 2.1, h: 3.7, reveal: .3, mull: [1, 2], frame: { mat: 'bronze', tint: '#3b3529', w: .1 } }); } return o; };
  k.at((AX0 + AX1) / 2, 0, (AZ0 + AZ1) / 2, () => k.sides(AX1 - AX0, AZ1 - AZ0, (i, l) => k.at(0, SY1, 0, () => k.wall(l, AH, group(l)))));
  const top = Kit.rect(AX1 - AX0 + 7, AZ1 - AZ0 + 6, (AX0 + AX1) / 2 + .5, (AZ0 + AZ1) / 2);
  k.mat('paint', '#e6e4de').prism(top, 32.6, 33.9, { bottom: true });
  if (L < 2) k.sweep([[0, 33.45], [.2, 33.5], [.2, 34.15], [-.35, 34.15], [-.35, 33.9]], top);
  k.mat('roof', '#a5937a').prism(Kit.rect(AX1 - AX0 + 1, AZ1 - AZ0, (AX0 + AX1) / 2, (AZ0 + AZ1) / 2), 33.9, 33.94, { walls: false });
  k.mat('paint', M2).box(37.4, 2.8, 21.4, 23.5, 33.9, 34.5);
  k.mat('paint', '#8d8a82'); for (const x of [-6, 48]) k.box(11, 1.1, 8, x, 33.9, 9);
  if (L === 0) { k.at(0, SY1, 0, () => k.mat('iron', '#4a4438').fence([[SX0 + .5, SZ1 - .5], [SX1 - .5, SZ1 - .5], [SX1 - .5, SZ0 + .5], [SX0 + .5, SZ0 + .5]], { closed: true, h: 1.0, gap: .5, post: 3.5 })); }
  // ---- entrance canopies and lettering
  ENT.forEach((x, i) => {
    k.mat('paint', '#e6e4de').box(17, .55, 5.4, x, P + 4.7, WZ1 + 2.6);
    if (L < 2) { k.mat('gold', GILT); k.box(17.1, .14, .06, x, P + 4.75, WZ1 + 5.32); k.mat('emissive', '#ffe6bd'); for (let j = -3; j <= 3; j++) k.box(.7, .05, .7, x + j * 2.2, P + 4.66, WZ1 + 3, 'u');
      k.at(x, P + 4.98, WZ1 + 5.34, () => k.text(i ? 'HALL OF STATES' : 'HALL OF NATIONS', { size: .4, color: '#3d3220', spacing: .12, weight: 700 })); }
    k.mat('cloth', '#8e2430'); k.box(4, .03, 9, x, P + .01, WZ1 + 5);
    k.light(x, P, WZ1 + 6, { r: 16, color: '#ffd9a0', s: 1.1 });
  });
  if (L < 2) k.at(23, P + 13.2, WZ1 + .09, () => k.text('THE JOHN F. KENNEDY CENTER', { size: 1.5, color: '#86703d', spacing: .14, weight: 600 }));
  if (L < 2) k.at(23, P + 10.6, WZ1 + .09, () => k.text('FOR THE PERFORMING ARTS', { size: 1.1, color: '#86703d', spacing: .16, weight: 600 }));
  // ---- plaza fountains and flags
  for (const [x, z] of [[-18.45, 78.35], [63.9, 78.6]]) {
    const r = Kit.rect(6.7, 6.6, x, z); k.mat('granite', '#b9b6af').sweep([[0, P - .6], [0, P + .55], [-.55, P + .55], [-.55, P - .6]], r);
    k.mat('water').prism(Kit.rect(5.6, 5.5, x, z), P, P + .38, { walls: false });
    if (L < 2) { k.mat('water', '#cfe2e6').solid(false); k.at(x, P + .38, z, () => { k.lathe([[.16, 0], [.07, 1.6], [0, 2.1]], { seg: 8 }); k.ring(6, 1.2, () => k.lathe([[.06, 0], [.02, .8], [0, 1]], { seg: 5 })); }); k.solid(true); }
  }
  for (const x of [8, 38]) k.at(x, P, 74, () => k.flag(14, { w: 3.4 }));
  // ---- river terrace, carried out over the parkway on a white fascia
  k.mat('paint', M).prism([[-84, WZ0 + .1], [130, WZ0 + .1], [130, -59.6], [-84, -59.6]], 1.6, P, { bottom: true });
  k.mat('concrete', '#8b877f').box(214, 9.6, 1, 23, BASE, -47);
  k.mat('paint', M2); for (let x = -82; x <= 129; x += 14.05) k.box(1.1, 9.7, 1.4, x, BASE, -58.4, 'ud');
  k.mat('paint', '#e6e4de').sweep([[0, P - .2], [.25, P - .1], [.25, P + 1.05], [-.3, P + 1.05], [-.3, P]], [[-84, WZ0], [-84, -59.6], [130, -59.6], [130, WZ0]], { closed: false });
  if (L < 2) { for (let x = -62; x <= 112; x += 29) { k.mat('granite', '#c9c5bc').box(13, .8, 4.4, x, P, -54); k.mat('hedge').box(12.3, .55, 3.7, x, P + .8, -54); }
    k.at(-6, 2.6, -59.64, Math.PI, () => k.text('THIS COUNTRY CANNOT AFFORD TO BE MATERIALLY RICH AND SPIRITUALLY POOR. \u2014 JOHN F. KENNEDY', { size: .55, color: '#8a7748' })); }
  // south forecourt and north deck
  k.mat('paver', '#bdb6a8').prism([[-124.8, 61.8], [WX0, 61.8], [WX0, -41.6], [-124.8, -41.6]], -2, 4.3);
  k.mat('plaza', '#c6c0b4').prism([[WX1 + .1, 54], [171, 54], [171, -40.7], [WX1 + .1, -40.7]], 3, 4.15, { bottom: true });
  k.mat('paint', M2); for (let x = 140; x <= 170; x += 10) for (let z = -38; z <= 52; z += 15) k.box(.8, 5.4, .8, x, -2.4, z, 'ud');
  if (L < 2) { k.mat('granite', '#cbc7be').sweep([[0, 4.15], [0, 5.15], [-.4, 5.15], [-.4, 4.15]], [[129, 54], [170.9, 54], [170.9, -40.7], [129, -40.7]], { closed: false });
    k.sweep([[0, 4.3], [0, 5.3], [-.4, 5.3], [-.4, 4.3]], [[-96, -41.6], [-124.8, -41.6], [-124.8, 61.8], [-96, 61.8]], { closed: false }); }
  reach(k);
}

// ---- the REACH: folded white board-formed concrete pavilions in a sloping garden
function reach(k) {
  const L = k.lod;
  const pav = (pts, roof, windows) => {
    k.mat('concrete', CON).prism(pts, -2, roof);
    if (L < 2) { const q = Kit.ccw(pts); for (const [i, t0, t1, y0, y1] of windows) { const a = q[i], b = q[(i + 1) % q.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
      const at = (t, y, o) => [a[0] + dx * t + nx * o, y, a[1] + dz * t + nz * o];
      k.mat('glass', '#34474f').quad(at(t0, y0, .06), at(t1, y0, .06), at(t1, y1, .06), at(t0, y1, .06));
      k.mat('iron', '#7d807f').solid(false); const n = Math.max(2, Math.round((t1 - t0) * l / 1.8));
      for (let j = 0; j <= n; j++) { const t = t0 + (t1 - t0) * j / n; k.tube([at(t, y0, .09), at(t, y1, .09)], .05, 5); }
      for (const y of [y0, (y0 + y1) / 2, y1]) k.tube([at(t0, y, .09), at(t1, y, .09)], .05, 5); k.solid(true); } }
  };
  // prism outlines below are wound so that edge normals face outwards after ccw()
  pav([[-176, 29], [-173, 30], [-161, 23], [-160, -11], [-175, -11]], (x, z) => 14.7 - (z + 11) * .032, facing([[-176, 29], [-173, 30], [-161, 23], [-160, -11], [-175, -11]], [[[-176, 29], [-175, -11], .12, .72, 4.2, 11], [[-161, 23], [-160, -11], .1, .45, 4.4, 9]]));
  pav([[-143, 30], [-134, 26], [-130, 34], [-131, 62], [-135.5, 62], [-138, 48]], (x, z) => 13.4 + (z - 26) * .026, facing([[-143, 30], [-134, 26], [-130, 34], [-131, 62], [-135.5, 62], [-138, 48]], [[[-143, 30], [-134, 26], .1, .9, 5.2, 11.5], [[-138, 48], [-143, 30], .15, .7, 5.4, 9.5]]));
  pav([[-244, 17], [-217, 4], [-213, 13], [-239, 28]], (x, z) => 10.2 - (x + 244) * .02, facing([[-244, 17], [-217, 4], [-213, 13], [-239, 28]], [[[-213, 13], [-239, 28], .08, .92, 1.6, 7]]));
  // reflecting pool, garden wall and footbridge to the river path
  k.mat('granite', '#aaa69d').prism([[-224, 33], [-191, 17], [-196, 8], [-229, 24]], -2, 2.7, { top: true });
  k.mat('water').prism([[-223, 31.5], [-192.5, 16.5], [-196.7, 9.7], [-227.3, 23.8]], 2.7, 2.73, { walls: false });
  k.mat('concrete', CON).sweep([[.45, -2], [.45, 5.6], [-.45, 5.6], [-.45, -2]], [[-156, -16], [-148, -21], [-117, -37], [-84, -38]], { closed: false });
  k.mat('concrete', CON).prism([[-214, -37], [-210.5, -39], [-183, -9], [-186.5, -6.5]], 2.6, 3.3, { bottom: true });
  if (L < 2) { k.box(.9, 7, .9, -203, -4, -27, 'ud'); k.box(.9, 7, .9, -191, -4, -14, 'ud'); k.mat('iron', '#8d9092').fence([[-214, -37], [-186.5, -6.5]], { h: 1.1, gap: .4 }); k.fence([[-210.5, -39], [-183, -9]], { h: 1.1, gap: .4 });
    for (const [x, z] of [[-168, 33], [-137, 66], [-226, 3]]) k.light(x, 4, z, { r: 13, color: '#fff0d8' }); }
}
// window spec given by edge endpoints -> edge index in the ccw outline, with t measured along that edge
function facing(pts, list) {
  const q = Kit.ccw(pts), same = (a, b) => a[0] === b[0] && a[1] === b[1];
  return list.map(([a, b, t0, t1, y0, y1]) => { let i = q.findIndex((p, j) => same(p, a) && same(q[(j + 1) % q.length], b)); if (i >= 0) return [i, t0, t1, y0, y1]; i = q.findIndex((p, j) => same(p, b) && same(q[(j + 1) % q.length], a)); return [i < 0 ? 0 : i, 1 - t1, 1 - t0, y0, y1]; });
}
