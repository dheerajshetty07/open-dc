import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'E. Barrett Prettyman United States Courthouse', lon: -77.01640, lat: 38.89270, front: 180, replaces: ['b2037'], glow: 0.35, lod: [200, 750],
  clear: [[-59, -86], [90, -86], [90, 50], [56, 50], [50, 12], [-59, 12]],
  info: 'The 1952 federal courthouse for the District of Columbia, with the Trylon of Freedom and the Meade Memorial on its plaza.' };
const LIME = '#cbc1ab', LIME2 = '#bfb6a2', BASE = '#c2bbab';
export function build(k) {
  const L = k.lod;
  const punched = (l, cols, rows, o = {}) => { const a = []; const sp = l / cols; for (let c = 0; c < cols; c++) for (const [y, h] of rows) a.push({ x: -l / 2 + sp * (c + .5), y, w: o.w || 1.3, h, reveal: .3, mull: [2, 2], frame: { tint: '#55585a' } }); return a; };
  // a straight face from (x0,z0) to (x1,z1), outward normal to the left of travel as seen from above (+z for +x travel)
  const face = (x0, z0, x1, z1, h, ops, fn) => { const l = Math.hypot(x1 - x0, z1 - z0); k.at((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), () => { k.mat('limestone', LIME).wall(l, h, ops(l), { t: .6 }); if (fn) fn(l); }); };
  const rows4 = [[1.3, 2.6], [6.0, 2.4], [10.6, 2.4], [15.0, 2.4]];
  const plain = (rows, sp = 4.2) => l => L === 2 ? [] : punched(l, Math.max(1, Math.round(l / sp)), rows);
  const cop = (pts, h) => { k.mat('limestone', LIME2).sweep([[0, h - .5], [.18, h - .45], [.18, h], [0, h + .05], [-.45, h + .05], [-.45, h - .6]], pts); k.mat('granite', BASE).sweep([[.12, -1.5], [.12, .9], [0, .95]], pts, { closed: true }); };
  // ---- central block: tall window strips
  k.mat('limestone', LIME);
  face(-37, 3.2, 26, 3.2, 24, l => { const a = []; const n = 17, sp = 3.3; for (let i = 0; i < n; i++) { const x = (i - 8) * sp; a.push({ x, y: 7.1, w: 1.55, h: 12.6, reveal: .55, mull: [2, 9], frame: { tint: '#3d4143', w: .09 } }); }
    for (let i = 0; i < n; i++) { const x = (i - 8) * sp; if (Math.abs(x) > 7) a.push({ x, y: 1.1, w: 1.8, h: 3.1, reveal: .35, mull: [2, 2], frame: { tint: '#3d4143' } }); }
    for (let i = -4; i <= 4; i++) a.push({ x: i * 3.3, y: 21.0, w: 1.3, h: 1.35, reveal: .3, mull: [1, 1], frame: { tint: '#55585a' } });
    if (L < 2) for (const x of [-4, 0, 4]) a.push({ x, y: .45, w: 2.6, h: 4.0, reveal: .55, fill: 'door', mull: [2, 3] });
    return a; }, l => {
    if (L === 2) return;
    k.mat('limestone', '#b9ae97').solid(false);
    for (let i = 0; i < 17; i++) { const x = (i - 8) * 3.3; if (L === 0) for (const y of [10.25, 13.4, 16.55]) k.box(1.55, .5, .1, x, y, -.45); k.box(1.9, .18, .2, x, 6.95, .05); }
    for (const x of [-6.05, -2, 2, 6.05]) k.box(.35, 4.3, .25, x, .45, .1);
    k.box(13, .35, .3, 0, 4.55, .1); k.solid(true);
    k.at(0, 5.9, .06, () => k.text('E. BARRETT PRETTYMAN', { size: .5, color: '#3a362d', spacing: .1 }));
    k.at(0, 5.15, .06, () => k.text('UNITED STATES COURT HOUSE', { size: .5, color: '#3a362d', spacing: .1 }));
  });
  face(-37, 9.8, -37, 3.2, 20.5, plain(rows4, 3.3)); face(26, 3.2, 26, 10.2, 20.5, plain(rows4, 3.5));
  // ---- projecting end pavilions
  face(-57.4, 9.8, -37, 9.8, 20.5, l => L === 2 ? [] : punched(l, 5, rows4));
  face(26, 10.2, 46.3, 10.2, 20.5, l => L === 2 ? [] : punched(l, 5, rows4));
  face(-57.4, -74.3, -57.4, 9.8, 20.8, plain(rows4)); face(46.3, 10.2, 46.3, 0, 20.5, plain(rows4, 3.3)); face(46.3, 0, 46.3, -74.1, 23.8, plain(rows4));
  // rear
  face(-39.1, -74.3, -57.4, -74.3, 20.8, plain(rows4)); face(-39.1, -64.7, -39.1, -74.3, 20.8, plain(rows4)); face(28.2, -64.7, -39.1, -64.7, 24, plain(rows4)); face(28.2, -74.2, 28.2, -64.7, 20.8, plain(rows4)); face(46.3, -74.1, 28.2, -74.2, 20.8, plain(rows4));
  // roofs of the lower ring
  k.mat('roof', '#8d8980');
  k.prism([[-57.4, 9.8], [-37, 9.8], [-37, -74.3], [-57.4, -74.3]], 20, 20.2, { walls: false });
  k.prism([[26, 10.2], [46.3, 10.2], [46.3, -74.1], [26, -74.1]], 20, 20.21, { walls: false });
  k.prism([[-37, 3.2], [26, 3.2], [26, -64.7], [-37, -64.7]], 23, 23.3, { walls: false });
  cop([[-57.4, 9.8], [-37, 9.8], [-37, 3.2], [26, 3.2], [26, 10.2], [46.3, 10.2], [46.3, -74.1], [28.2, -74.2], [28.2, -64.7], [-39.1, -64.7], [-39.1, -74.3], [-57.4, -74.3]], 20.5);
  k.mat('limestone', LIME); k.prism([[-37, 3.19], [26, 3.19], [26, 2.6], [-37, 2.6]], 20.5, 24, { top: true }); k.mat('limestone', LIME2).box(63.3, .4, .9, -5.5, 23.8, 2.9);
  // side setbacks
  k.mat('limestone', LIME); k.prism([[-51.4, .7], [-37, .7], [-37, -63.5], [-51.4, -63.5]], 20.2, 23.8); k.prism([[26, .7], [40.4, .7], [40.4, -63.5], [26, -63.5]], 20.2, 23.8);
  // upper storey block
  const up = Kit.rect(78, 50, -5.5, -34.5); k.prism(up, 23.3, 28.9, { top: false });
  if (L < 2) { k.at(-5.5, 24.6, -9.45, () => { for (let i = -11; i <= 11; i++) { k.mat('glass').box(1.3, 2.2, .06, i * 3.3, 0, 0); k.mat('limestone', LIME2).box(1.6, .15, .2, i * 3.3, -.15, .05); } }); }
  k.mat('roof', '#8a867c').prism(up, 28.8, 29.2, { walls: false }); k.mat('limestone', LIME2).sweep([[0, 28.6], [.25, 28.7], [.25, 29.7], [-.4, 29.7], [-.4, 29.2]], up);
  // penthouse and plant
  k.mat('limestone', LIME).box(19, 6, 18.5, -5.5, 29.2, -36.8); k.mat('limestone', LIME2).box(19.6, .35, 19.1, -5.5, 35.2, -36.8);
  if (L === 0) { k.mat('seam', '#3b4550'); for (let z = -56; z <= -14; z += 3.2) for (const x of [-30, 20]) k.at(x, 29.5, z, () => { k.rotX(-.18); k.box(17, .08, 1.9); }); }
  // ---- Bryant annex (2005): limestone, vaulted roofs and the south drum
  const annex = [[56, -68], [83.7, -68], [87.8, -48.7], [87.8, 19.8], [56, 19.8]];
  face(56, 19.8, 87.8, 19.8, 26, plain([[1.2, 3.2], [6.2, 2.6], [10.4, 2.6], [14.6, 2.6], [18.8, 2.6], [22.6, 2.2]], 3.6));
  face(87.8, 19.8, 87.8, -68, 26, plain([[1.2, 3.2], [6.2, 2.6], [10.4, 2.6], [14.6, 2.6], [18.8, 2.6], [22.6, 2.2]], 3.7));
  face(87.8, -68, 56, -68, 26, plain([[1.2, 3.2], [6.2, 2.6], [10.4, 2.6], [14.6, 2.6], [18.8, 2.6]], 4));
  face(56, -68, 56, 19.8, 26, plain([[6.2, 2.6], [10.4, 2.6], [14.6, 2.6], [18.8, 2.6]], 4));
  k.mat('roof', '#9a988f').prism(annex, 25.8, 26.1, { walls: false }); k.mat('limestone', LIME2).sweep([[0, 25.4], [.45, 25.6], [.45, 26.3], [-.4, 26.3]], annex);
  // barrel vaults across the roof
  for (const zc of [-60, -46, -32, -18, -4, 11]) { const R = 6.5, n = L ? 6 : 14, P = i => { const a = -Math.PI / 2 + Math.PI * i / n; return [zc + R * Math.sin(a), 26.1 + 3.8 * Math.cos(a)]; };
    for (let i = 0; i < n; i++) { const [z0, y0] = P(i), [z1, y1] = P(i + 1); k.mat('seam', '#b9bcbb').quad([57, y0, z0], [57, y1, z1], [87.6, y1, z1], [87.6, y0, z0]); k.quad([57, y0, z0], [87.6, y0, z0], [87.6, y1, z1], [57, y1, z1]);
      for (const x of [57.05, 87.55]) { k.mat('glass'); k.tri([x, 26.1, zc], [x, y0, z0], [x, y1, z1]); k.tri([x, 26.1, zc], [x, y1, z1], [x, y0, z0]); } } }
  // connector
  k.mat('limestone', LIME).box(10, 24.5, 47, 51.2, 0, -25);
  // drum
  k.at(72, 0, 34, () => { k.mat('limestone', LIME).cylinder(15, 27, { seg: 48, cap: false }); k.mat('limestone', LIME2).lathe([[15.1, 26], [15.6, 26.3], [15.6, 27.4], [14.6, 27.4]], { seg: 48 }); k.mat('seam', '#c4c6c4').lathe([[14.6, 27.4], [10, 29.4], [5, 30.6], [0, 31.2]], { seg: 48 });
    k.mat('granite', BASE).lathe([[15.15, -1.5], [15.15, 1], [15, 1.05]], { seg: 48 });
    if (L < 2) k.ring(30, 15.02, i => { for (const y of [2, 6.6, 11.2, 15.8, 20.4]) { k.mat('glass').box(1.7, 3.1, .12, 0, y, 0); k.mat('limestone', LIME2).box(2, .2, .25, 0, y - .2, .05); } }); });
  k.mat('limestone', LIME).box(12, 24, 6, 72, 0, 21);
  // ---- forecourt: steps, planters, lamps
  k.mat('granite', BASE).at(-5.5, -.75, 3.2, () => k.steps(16, 8, .15, .36));
  k.mat('granite', BASE).box(17, 1.5, .6, -5.5, -1.05, 3.4);
  if (L < 2) { k.mat('granite', '#b7b1a3'); for (const s of [-1, 1]) { k.box(9, 1.8, 3, -5.5 + s * 14, -1, 6); k.mat('hedge', '#3e5530').ellipsoid(1.5, 1.6, 1.3, { x: -5.5 + s * 14, y: 2, z: 6 }); k.mat('granite', '#b7b1a3'); }
    k.mat('bronze', '#8a7a4a').solid(false); for (const x of [-9.5, -1.5]) { k.tube([[x, .5, 3.5], [x, 1.4, 3.6], [x, .5, 6]], .05, 6); }
    for (const x of [-16, 5]) { k.mat('iron').at(x, -1, 9, () => { k.cylinder(.09, 4, { seg: 8 }); k.mat('glass', '#e8e2c8').ellipsoid(.25, .35, .25, { y: 4.3, seg: 8 }); k.light(0, 4, 0, { r: 10 }); }); } }
  // Trylon of Freedom: relief-carved granite pylon
  k.at(-15, -1.2, 17, () => { k.mat('granite', '#d6d2c8').box(2.6, .5, 1.9); k.box(1.9, 7.2, 1.15, 0, .5); if (L === 0) for (const [ry, off] of [[0, .6], [Math.PI, .6], [Math.PI / 2, .98], [-Math.PI / 2, .98]]) k.at(0, 0, 0, ry, () => { k.mat('granite', '#c9c4b8'); for (let j = 0; j < 4; j++) { k.at((j % 2 ? .28 : -.22), 1.0 + j * 1.55, off - .04, () => { k.scale(1, 1, .3); k.figure(1.25, j % 2 ? 'raise' : 'robe'); }); if (Math.abs(off - .6) < .01) k.at(j % 2 ? -.45 : .45, 1.0 + j * 1.55, off - .04, () => { k.scale(1, 1, .3); k.figure(.9, 'stand'); }); } }); });
  // Meade Memorial: white marble group round a shaft
  k.at(17, -1.6, 58, () => { k.mat('granite', '#c4bfb3').lathe([[5.2, -1], [5.2, .2], [4.4, .25], [4.4, .45], [3.4, .5], [3.4, .75], [0, .75]], { seg: 32 }); k.mat('marble', '#e4dfd2').lathe([[2.1, .7], [1.8, 1], [1.7, 1.9], [1.9, 2.1], [0, 2.1]], { seg: 24 }); k.cylinder(.75, 3.6, { y: 2.1, seg: 16 });
    if (L < 2) { k.ring(6, 1.15, i => k.at(0, 2.1, 0, () => k.figure(2.5 + (i === 0 ? .3 : 0), i % 3 === 2 ? 'raise' : 'robe'))); k.mat('gold').ellipsoid(.5, .28, .5, { y: 5.95, seg: 10 }); k.mat('marble', '#e4dfd2'); for (const s of [-1, 1]) k.limb([0, 4.8, 0], [s * 1.5, 5.6, -.2], .2, .05, 6); } });
}
