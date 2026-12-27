import { Kit } from '../src/kit/kit.mjs';
// Union Market: the white-painted 1931/1967 market hall with its lettering, front dock and rooftop terrace.
export const meta = { name: 'Union Market', lon: -76.99722, lat: 38.90862, front: 209, glow: 0.35, lod: [180, 700], replaces: ['b6587', 'b24199'],
  clear: [[-55, -9], [32, -9], [32, 37], [-55, 37]],
  info: 'Union Market, a 1931 wholesale market turned food hall, with its rooftop terrace in the old Union Terminal Market district of Northeast.' };
const WHITE = '#e4e1d8', TRIM = '#cfccc2', BLACK = '#1d1e1f', ORANGE = '#d97a35';
const PIL = [-49.5, -42.1, -34.85, -27.3, -20.15, -12.9, -5.55, 1.7, 9.1, 16.4, 23.65, 30.6];
const DOCK = -1.0, TOP = 10.3, FZ = 25.7;

function glazing(x, w, y, h, door) { return { x, y, w, h, reveal: 0.35, fill: 'glass', frame: { mat: 'paint', tint: BLACK, w: 0.13 }, mull: door ? [4, 3] : [4, 3] }; }

function letters(k, str, size, w) {
  k.mat('paint', WHITE).box(w, size * 1.75, 0.16, 0, -size * 0.875, 0);
  k.mat('paint', BLACK).box(w + 0.2, 0.14, 0.24, 0, size * 0.875, 0.02).box(w + 0.2, 0.14, 0.24, 0, -size * 0.875 - 0.14, 0.02);
  k.at(0, 0, 0.13, () => k.text(str, { size, color: BLACK, font: 'Helvetica, Arial, sans-serif', weight: 800, spacing: 0.1, emissive: 0.25 }));
}

export function build(k) {
  const L = k.lod;
  // ---- front wall: a tall glazed bay between each pair of pilasters, upper steel windows
  const bays = [];
  for (let i = 0; i < PIL.length - 1; i++) bays.push([(PIL[i] + PIL[i + 1]) / 2, PIL[i + 1] - PIL[i] - 1.3]);
  bays.unshift([-51.4, 2.2]);
  const x0 = -52.8, x1 = 31.3, W = x1 - x0, cx = (x0 + x1) / 2;
  const front = [];
  bays.forEach(([x, w], i) => { const bw = Math.min(5.2, w - 0.4); front.push(glazing(x - cx, bw, 0, 4.4 + DOCK * -1 - 1.0, i % 3 === 1)); front.push({ x: x - cx, y: 6.4 - DOCK, w: bw, h: 2.1, reveal: 0.25, frame: { mat: 'paint', tint: BLACK, w: 0.1 }, mull: [6, 2] }); });
  k.mat('paint', WHITE).at(cx, DOCK, FZ, () => { k.wall(W, TOP - DOCK, front); if (L === 0) { k.mat('paint', TRIM); for (const o of front) k.box(o.w + 0.4, 0.16, 0.2, o.x, o.y + o.h, 0.1, 'b'); } });
  // pilasters
  for (const x of PIL.slice(0, -1).concat([-52.2])) { k.mat('paint', WHITE).box(1.25, TOP + 0.5 - DOCK, 0.7, x, DOCK, FZ + 0.35); k.mat('paint', TRIM).box(1.45, 0.2, 0.9, x, TOP + 0.5, FZ + 0.35); }
  k.mat('paint', WHITE).box(1.0, TOP + 0.5 - DOCK, 1.6, 30.85, DOCK, FZ + 0.8);
  // ---- other walls
  const sideOps = (len, n, y) => { const ops = []; for (let i = 0; i < n; i++) ops.push({ x: -len / 2 + len * (i + 0.5) / n, y, w: Math.min(4, len / n - 1.6), h: 2.6, frame: { mat: 'paint', tint: BLACK, w: 0.1 }, mull: [4, 2] }); return ops; };
  const side = (len, n) => { const ops = [...sideOps(len, n, 1.3), ...sideOps(len, n, 6.4)]; k.mat('paint', WHITE).wall(len, TOP - DOCK, ops); if (L < 2) { k.mat('paint', TRIM); for (let i = 0; i <= n; i++) k.box(0.7, TOP - DOCK, 0.2, -len / 2 + len * i / n, 0, 0.1, 'b'); } };
  k.at(31.3, DOCK, 9.85, Math.PI / 2, () => side(31.7, 5));      // 5th Street end
  k.at(-52.8, DOCK, 8.85, -Math.PI / 2, () => side(33.7, 5));
  k.at(-10.8, DOCK, -6, Math.PI, () => { k.mat('paint', WHITE).wall(84, TOP - DOCK, sideOps(84, 11, 1.0)); });
  // parapet and coping
  const roofLine = [[x0, FZ], [x1, FZ], [x1, -6], [x0, -6]];
  k.mat('paint', TRIM).sweep([[0, TOP - 0.35], [0.25, TOP - 0.3], [0.25, TOP], [0.1, TOP + 0.45], [-0.3, TOP + 0.45], [-0.3, TOP]], roofLine);
  k.mat('roof', '#9b9a96').prism(roofLine, TOP - 0.4, TOP, { walls: false });
  // ---- lettering
  k.at(-9.2, 5.3, FZ + 0.82, () => letters(k, 'UNION MARKET', 1.75, 23.5));
  k.at(31.75, 5.3, 11, Math.PI / 2, () => letters(k, 'UNION MARKET', 1.5, 21));
  // ---- black canopy, lamps
  k.mat('paint', BLACK).box(W - 1.6, 0.22, 2.4, cx, 3.75, FZ + 1.5);
  k.mat('paint', ORANGE).box(W - 1.6, 0.14, 0.06, cx, 3.79, FZ + 2.73);
  for (const [x] of bays.slice(1)) { if (L < 2) { k.mat('iron').tube([[x - 2.4, 5.0, FZ + 0.1], [x - 2.4, 3.97, FZ + 2.4]], 0.03, 5).tube([[x + 2.4, 5.0, FZ + 0.1], [x + 2.4, 3.97, FZ + 2.4]], 0.03, 5); k.mat('emissive').glow(0.9).box(0.5, 0.08, 0.5, x, 3.66, FZ + 1.4); k.glow(0); } }
  for (const x of [-40, -20, 0, 20]) k.light(x, 3.4, FZ + 2, { r: 9 });
  // ---- loading dock with steps
  k.mat('concrete').box(W, 2.0, 2.8, cx, DOCK - 2.0, FZ + 1.4);
  k.mat('paint', ORANGE).box(W, 0.12, 0.06, cx, DOCK - 0.14, FZ + 2.83);
  for (const x of [-34, -9, 16]) k.at(x, DOCK - 1.05, FZ + 2.8, () => k.mat('concrete').steps(6, 7, 0.15, 0.3));
  if (L === 0) { k.mat('iron'); for (const [a, b] of [[x0 + 0.3, -37.4], [-30.6, -12.4], [-5.6, 12.6], [19.4, x1 - 0.3]]) k.at(0, DOCK, 0, () => k.fence([[a, FZ + 2.7], [b, FZ + 2.7]], { h: 1.0, gap: 0.3, post: 2 })); }
  // cafe tables and the blue market umbrellas on the forecourt
  if (L < 2) for (let i = 0; i < 17; i++) for (const z of [32, 34.8]) { const x = -46 + i * 4.4; if ((i + (z > 33 ? 1 : 0)) % 6 === 4) continue; k.mat('paint', '#888b8c').box(0.08, 4.2, 0.08, x, -2.9, z); k.mat('cloth', (i * 7 + (z > 33 ? 3 : 0)) % 5 < 3 ? '#2f5aa8' : '#8fb4d8').lathe([[1.35, 1.0], [0.05, 1.55]], { seg: 8, smooth: false }); k.at(x, 0, z, () => k.lathe([[1.35, 0.95], [0.02, 1.55]], { seg: 8, smooth: false })); k.mat('wood', '#8a6a48').box(1.6, 0.08, 0.8, x, -1.1, z); k.box(1.4, 0.06, 0.25, x, -1.45, z + 0.65).box(1.4, 0.06, 0.25, x, -1.45, z - 0.65); }
  // ---- rooftop
  const R = TOP;
  k.mat('grass', '#4f7a3a').box(24, 0.08, 20, -1, R, 11);
  k.mat('wood', '#9a7a58').box(62, 0.1, 4.6, -0.5, R, 22.6);
  // glass guard rail
  if (L < 2) { k.mat('glass', '#8fa6ad'); k.solid(true).box(52, 0.95, 0.04, 4.5, R + 0.15, FZ - 0.9); k.box(0.04, 0.95, 28, x1 - 0.8, R + 0.15, 11); k.mat('iron'); k.box(52, 0.07, 0.09, 4.5, R + 1.1, FZ - 0.9); for (let x = -21.5; x <= 30.5; x += 2) k.box(0.06, 1.15, 0.08, x, R, FZ - 0.9); }
  // winter bubble
  k.at(-11, R, 9.5, () => { k.mat('paint', '#eef0ef'); k.cylinder(8, 0.7, { cap: false, seg: 36 }); k.at(0, 0.7, 0, () => k.dome(8, 5.6, { seg: 36, rings: 10, ribs: 12, ribW: 0.18, ribD: 0.05 })); k.mat('paint', BLACK).box(2.4, 2.5, 0.7, 8, 0, 0); });
  // frame tent
  k.at(17.5, R, 10.5, () => { k.mat('paint', '#d9dcdc'); for (const x of [-7.3, 0, 7.3]) for (const z of [-9, -3, 3, 9]) if (x || Math.abs(z) > 5) k.box(0.14, 2.7, 0.14, x, 0, z); k.mat('paint', '#f1f1ee'); k.at(0, 2.7, 0, () => { k.gable(14.8, 18.4, 1.8, 0.2); k.quad([-7.6, -0.05, -9.4], [7.6, -0.05, -9.4], [7.6, -0.05, 9.4], [-7.6, -0.05, 9.4]); for (const z of [9.22, -9.22]) k.box(14.8, 0.35, 0.05, 0, -0.35, z); for (const x of [-7.42, 7.42]) k.box(0.05, 0.35, 18.4, x, -0.35, 0); }); });
  // umbrellas and tables
  if (L < 2) { const um = (x, z, i) => { k.mat('paint', '#c9c9c5').box(0.07, 2.2, 0.07, x, R, z); k.mat('cloth', ['#e8c14a', '#e58a8f', '#f1ead6'][i % 3]).at(x, R, z, () => k.lathe([[1.15, 2.0], [0.03, 2.5]], { seg: 8, smooth: false })); k.mat('wood').box(0.9, 0.07, 0.9, x, R + 0.75, z); k.box(0.5, 0.45, 0.5, x - 0.9, R, z).box(0.5, 0.45, 0.5, x + 0.9, R, z); }; let i = 0; for (const z of [8, 11.3, 14.6]) for (const x of [0, 3.6, 7.2]) um(x, z, i++); for (let x = -18; x <= 28; x += 4.6) um(x, 22.4, i++); }
  // plant and kitchens at the west end and along the back
  k.mat('paint', '#e6e6e2'); for (const [x, z, w, h, d] of [[-41, 19.5, 20, 2.6, 8], [-42, -1, 12, 2.2, 6], [-45, 8, 7, 1.6, 4], [-28, 4, 7, 3.0, 6], [-33, 12, 5, 1.2, 3], [23, -3, 8, 1.8, 3]]) k.box(w, h, d, x, R, z);
  if (L === 0) { k.mat('seam', '#9aa0a3'); for (let x = -18; x < 15; x += 3.2) k.box(2.2, 0.9, 1.4, x, R, -3.6); k.mat('wood').box(14, 0.05, 1.2, -2, R + 3.4, 1.5); for (let x = -9; x <= 5; x += 3.5) k.mat('wood').box(0.12, 3.4, 0.12, x, R, 1.5); k.mat('emissive').glow(0.8); for (let x = -18; x < 28; x += 1.3) k.box(0.1, 0.12, 0.1, x, R + 2.9, 19.5); k.glow(0); k.mat('iron').box(46, 0.02, 0.02, 5, R + 3.0, 19.5); for (const x of [-18, -3, 12, 28]) k.box(0.08, 3.0, 0.08, x, R, 19.5); }
  k.light(0, R + 3, 12, { r: 12 });
}
