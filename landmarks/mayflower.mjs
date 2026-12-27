import { Kit } from '../src/kit/kit.mjs';
// Mayflower Hotel (Warren & Wetmore, 1925). Origin = middle of the Connecticut Avenue front; +z faces the avenue; -x is DeSales Street.
export const meta = { name: 'The Mayflower Hotel', x: -418.8, z: -1640.2, front: 246, glow: 0.25, lod: [220, 800], replaces: ['b1063'],
  clear: [[-49, 4], [50, 4], [63, -33], [-48, -2]],
  info: 'Washington\'s grand 1925 hotel, famous for its bowed twin fronts on Connecticut Avenue.' };
const TAN = '#a97c55', LIME = '#cdc2aa', LIME2 = '#bfb29a', GL = '#27313a', SASH = '#e6e1d4';
export function build(k) {
  const L = k.lod, tan = () => k.mat('brick', TAN), lime = () => k.mat('limestone', LIME);
  if (L === 2) { const w0 = k.wall.bind(k); k.wall = (w, h, ops = [], o) => { w0(w, h, [], o); k.keep(() => { k.mat('glass', '#232a33'); for (const p of ops) k.quad([p.x - p.w / 2, p.y, 0.05], [p.x + p.w / 2, p.y, 0.05], [p.x + p.w / 2, p.y + p.h, 0.05], [p.x - p.w / 2, p.y + p.h, 0.05]); }); return k; }; }
  const floors = [10.2, 13.55, 16.9, 20.25, 23.6, 26.95, 31.1];
  // ---- one straight face from a to b (outward = left-to-right seen from outside)
  const face = (a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(l)); };
  // shaft face with real window openings
  const shaft = (l, n, { top = 36, deep = true } = {}) => {
    const sp = l / n, ops = [];
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * sp, w = Math.min(1.5, sp * 0.52); for (const y of floors) ops.push({ x, y: y - 9, w, h: 2.0, reveal: 0.28, tint: GL, mull: [1, 2], frame: { tint: SASH, w: 0.09 } }); ops.push({ x, y: 25.55, w: w * 0.92, h: 1.55, arch: true, reveal: 0.28, tint: GL, mull: [2, 1], frame: { tint: SASH, w: 0.08 } }); }
    tan(); k.at(0, 9, 0, () => { if (deep && L < 2) { k.wall(l, top - 9, ops); k.mat('limestone', LIME); k.solid(false); for (const o of ops) { k.box(o.w + 0.3, 0.16, 0.2, o.x, o.y - 0.16, 0.08, 'b'); if (!o.arch) k.box(o.w + 0.16, 0.24, 0.1, o.x, o.y + o.h, 0.05, 'b'); } k.solid(true); } else { k.wall(l, top - 9, []); if (L < 2) { k.mat('glass', GL); for (const o of ops) k.quad([o.x - o.w / 2, o.y, 0.03], [o.x + o.w / 2, o.y, 0.03], [o.x + o.w / 2, o.y + o.h, 0.03], [o.x - o.w / 2, o.y + o.h, 0.03]); k.mat('limestone', LIME); for (const o of ops) k.quad([o.x - o.w / 2 - 0.15, o.y - 0.16, 0.05], [o.x + o.w / 2 + 0.15, o.y - 0.16, 0.05], [o.x + o.w / 2 + 0.15, o.y, 0.05], [o.x - o.w / 2 - 0.15, o.y, 0.05]); } else { k.mat('glass', GL); for (const o of ops) if (o.y % 2 < 3) k.quad([o.x - o.w / 2, o.y, 0.03], [o.x + o.w / 2, o.y, 0.03], [o.x + o.w / 2, o.y + o.h, 0.03], [o.x - o.w / 2, o.y + o.h, 0.03]); } } });
  };
  // limestone base face with tall shop windows and mezzanine
  const base = (l, { door = false, n = Math.max(1, Math.round(l / 4.2)) } = {}) => {
    const sp = l / n, ops = [];
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * sp, w = Math.min(2.5, sp * 0.62); if (door && Math.abs(x) < sp * 0.6) ops.push({ x, y: 3, w, h: 3.6, fill: 'door', tint: '#8a6a2c', frame: { mat: 'gold', tint: '#b08d3c', w: 0.1 }, reveal: 0.6 }); else ops.push({ x, y: 3.7, w, h: 3.6, arch: true, reveal: 0.4, tint: '#2d3032', mull: [3, 3], frame: { tint: '#4a4032', w: 0.09 } }); ops.push({ x, y: 8.4, w: w * 0.8, h: 2.2, reveal: 0.3, tint: GL, mull: [2, 2], frame: { tint: SASH, w: 0.08 } }); }
    lime(); k.at(0, -3, 0, () => k.wall(l, 12, ops)); if (L < 2) { k.at(0, -3, 0, () => k.trims(ops.filter(o => o.arch), { mat: 'limestone', tint: LIME2, w: 0.22, d: 0.1, sill: false, key: true })); k.mat('granite', '#77726c').box(l, 3.55, 0.12, 0, -3, 0.06, 'b'); }
  };
  const cornices = (path, closed = false) => { k.mat('limestone', LIME); k.sweep([[0, 8.7], [0.3, 8.85], [0.3, 9.15], [0.55, 9.3], [0.55, 9.55], [0, 9.6]], path, { closed }); if (L < 2) { k.sweep([[0, 29.35], [0.22, 29.45], [0.22, 29.9], [0, 29.95]], path, { closed }); k.sweep([[0, 35.2], [0.25, 35.3], [0.25, 35.7], [0.8, 35.95], [0.8, 36.35], [0, 36.45]], path, { closed }); k.sweep([[0, 37.9], [0.2, 38], [0.2, 38.5], [-0.3, 38.6]], path, { closed }); } else k.sweep([[0, 35.4], [0.7, 36], [0, 36.4]], path, { closed }); };
  const quoins = (p, ang) => { if (L > 1) return; k.mat('limestone', LIME); for (let y = 9.6, i = 0; y < 35; y += 0.72, i++) k.at(p[0], y, p[1], ang, () => k.box(i % 2 ? 1.5 : 1.0, 0.66, 0.16, 0, 0, 0.02)); };
  const bow = (x0, x1, z, sag, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t, z + sag * (1 - (2 * t - 1) ** 2)]; });
  const urn = (x, y, z) => { if (L === 2) return; k.mat('limestone', LIME2); k.at(x, y, z, () => k.lathe([[0.32, 0], [0.34, 0.15], [0.14, 0.35], [0.5, 0.75], [0.55, 1.05], [0.3, 1.2], [0.36, 1.3], [0.08, 1.55], [0, 1.6]], { seg: 10 })); };

  // ---- the two bowed towers
  const lf = bow(-47.6, -29, -5.2, 4.3, 5), rf = bow(-13, 8, -5.2, 4.3, 5);
  for (const arc of [lf, rf]) { for (let i = 0; i < arc.length - 1; i++) face(arc[i], arc[i + 1], l => shaft(l + 0.02, 1)); cornices(arc); quoins(arc[0], -0.6); quoins(arc[arc.length - 1], 0.6); }
  // left tower: DeSales St side and court side
  face([-35, -36], lf[0], l => shaft(l, 9)); cornices([[-35, -36], lf[0]]);
  face(lf[5], [-19, -26], l => shaft(l, 5)); cornices([lf[5], [-19, -26]]);
  // court back wall and right tower's court side
  face([-19, -26], [-3, -26], l => shaft(l, 4)); cornices([[-19, -26], [-3, -26]]);
  face([-3, -26], rf[0], l => shaft(l, 5)); cornices([[-3, -26], rf[0]]);
  // long flat front east of the right bow, chamfer and 17th-side return
  face(rf[5], [47.6, -5.2], l => shaft(l, 11)); face([47.6, -5.2], [49.8, -6.5], l => shaft(l, 1, { deep: false })); face([49.8, -6.5], [62.8, -33], l => shaft(l, 8)); cornices([rf[5], [47.6, -5.2], [49.8, -6.5], [62.8, -33], [52, -37.3]]); quoins([47, -5.2], 0);
  // flat roofs behind the towers
  k.mat('roof', '#b9b2a2');
  k.prism([...lf, [-19, -26], [-19, -36], [-35, -36]], 36.3, 36.5, { walls: false });
  k.prism([...rf, [47.6, -5.2], [49.8, -6.5], [62.8, -33], [52, -37.3], [-3, -37], [-3, -26]], 36.3, 36.5, { walls: false });
  // attic walls hidden behind the cornice
  tan(); for (const path of [lf, rf]) k.sweep([[-0.25, 36], [-0.25, 38.2]], path, { closed: false });
  // penthouse over the east wing
  tan(); k.prism([[10, -10], [39, -10], [47, -28], [18, -28]], 36.4, 44.6); lime(); k.sweep([[0, 43.6], [0.4, 44], [0.4, 44.6], [0, 44.8]], [[10, -10], [39, -10], [47, -28], [18, -28]]); k.mat('roof').prism([[10, -10], [39, -10], [47, -28], [18, -28]], 44.5, 44.7, { walls: false });
  face([10, -9.9], [39, -9.9], l => { if (L < 2) for (let i = 0; i < 7; i++) { const x = (i - 3) * 3.8; k.mat('glass', GL).box(1.6, 2.6, 0.06, x, 39.2, 0.04); lime(); k.box(2.0, 0.25, 0.15, x, 41.8, 0.07); k.box(2.0, 0.18, 0.2, x, 39.0, 0.08); } });
  // arched loggia crowning the court
  face([-19, -25.9], [-3, -25.9], l => { const ops = [-4.6, 0, 4.6].map(x => ({ x, y: 0.5, w: 3.2, h: 3.9, arch: true, fill: 'dark', reveal: 0.7 })); lime(); k.at(0, 36, 0.05, () => { k.wall(l, 5.2, ops, { t: 0.8, back: true, ends: true, top: true }); k.trims(ops, { mat: 'limestone', tint: LIME, w: 0.3, d: 0.14, key: true }); k.box(l + 0.6, 0.45, 1.2, 0, 5.2, -0.35); }); for (const x of [-6, -2, 2, 6]) urn(x, 41.6, -0.35); });

  // ---- two-storey limestone podium along the avenue (forecourt entrance between the towers)
  face([-46.6, -0.7], [-29, -0.7], l => base(l)); face([-29, -0.7], [-13, -0.7], l => base(l, { door: true, n: 3 })); face([-13, -0.7], [47.8, -0.7], l => base(l, { door: false, n: 13 }));
  face([-48.7, -4], [-46.6, -0.7], l => base(l, { n: 1 })); face([47.8, -0.7], [49.8, -3], l => base(l, { n: 1 })); face([49.8, -3], [63.2, -32.8], l => base(l)); face([-35, -36], [-48.7, -4], l => base(l));
  const pod = [[-35, -36], [-48.7, -4], [-46.6, -0.7], [47.8, -0.7], [49.8, -3], [63.2, -32.8]];
  lime(); k.sweep([[0, 7.9], [0.25, 8], [0.25, 8.2], [0.6, 8.4], [0.6, 8.75], [0, 8.85]], pod, { closed: false }); k.sweep([[0, 9], [0.2, 9.1], [0.2, 9.9], [-0.2, 10]], pod, { closed: false });
  k.mat('roof').prism([[-46.6, -0.9], [47.8, -0.9], [47.8, -6], [-46.6, -6]], 8.7, 8.9, { walls: false }); k.prism([[-33, -4], [-9, -4], [-1, -26], [-20, -26]], 8.6, 8.8, { walls: false });
  // court infill below the court walls
  lime(); face([-31, -5], [-11, -5], l => k.at(0, 8.8, 0, () => k.wall(l, 1.1, [])));
  if (L < 2) for (let x = -44; x <= 45; x += (L ? 11 : 5.5)) urn(x, 10, -0.75);
  // gilded frieze and canopy at the door
  k.at(-21, 0, -0.7, () => {
    k.mat('gold', '#b9974a'); k.box(13, 0.16, 0.18, 0, 7.55, 0.08); if (L === 0) for (let i = -12; i <= 12; i++) k.ellipsoid(0.17, i % 4 ? 0.2 : 0.45, 0.08, { x: i * 0.52, y: 7.9, z: 0.08, seg: 7 });
    k.mat('bronze', '#3b3226'); k.box(6.4, 0.55, 4.4, 0, 3.9, 2.2); k.mat('gold', '#c2a050'); k.box(6.5, 0.1, 4.5, 0, 4.45, 2.2); k.box(6.5, 0.1, 4.5, 0, 3.85, 2.2);
    k.mat('paint', '#14161a').box(3.6, 0.5, 0.06, 0, 3.92, 4.45); k.at(0, 4.18, 4.5, () => k.text('The Mayflower', { size: 0.4, color: '#e2c473', font: 'cursive', emissive: 0.6 }));
    if (L < 2) { k.mat('bronze', '#3b3226').solid(false); for (const x of [-3, 3]) k.tube([[x, 4.4, 4.2], [x, 7.2, 0.15]], 0.04, 6); k.solid(true); }
    for (const x of [-4.6, 4.6]) { k.mat('iron').box(0.08, 0.08, 0.7, x, 4.4, 0.35); k.mat('emissive').ellipsoid(0.24, 0.38, 0.24, { x, y: 3.9, z: 0.7, seg: 10 }); k.mat('gold').ellipsoid(0.16, 0.1, 0.16, { x, y: 4.34, z: 0.7, seg: 8 }); }
    k.light(0, 3.5, 3.5, { r: 10 });
  });
  k.at(-21, 0, -5, () => { k.at(-5, 9, 2.5, () => k.flag(9)); k.at(5, 9, 2.5, () => k.flag(9)); });
  k.at(17, 0, -5, () => k.at(0, 9, 2.5, () => k.flag(8)));

  // ---- the long rear block (H-shaped guest wings running back to 17th Street)
  const rear = [[-35, -36], [-9.5, -99.4], [-13.3, -91.1], [-10.8, -90], [-7.1, -98.3], [5.9, -127.9], [17.7, -122.8], [19.5, -126.7], [33.4, -120.4], [31.6, -116.6], [44.3, -112.7], [41.6, -109.5], [16.8, -52.8], [26.4, -48.5], [22.7, -37], [52, -37.3]];
  for (let i = 0; i < rear.length - 1; i++) { const a = rear[i], b = rear[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i === 0) { face([-9.5, -99.4], [-35, -36], w => shaft(w, 18, { top: 34, deep: false })); face([-9.5, -99.4], [-35, -36], w => base(w)); continue; } face(b, a, w => { tan(); k.at(0, -3, 0, () => k.wall(w + 0.05, 37, [])); if (L < 2 && w > 3) { const n = Math.floor(w / 3.3); for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * (w / n); for (let y = 3.5; y < 31; y += 3.35) { k.mat('glass', GL).quad([x - 0.7, y, 0.04], [x + 0.7, y, 0.04], [x + 0.7, y + 2, 0.04], [x - 0.7, y + 2, 0.04]); if (L === 0) { k.mat('limestone', LIME); k.box(1.7, 0.14, 0.12, x, y - 0.14, 0.06, 'b'); } } } } }); }
  k.mat('roof', '#b9b2a2').prism([...rear, [-3, -37], [-3, -26], [-19, -26], [-19, -36]], 33.8, 34, { walls: false });
  lime(); k.sweep([[0, 32.8], [0.45, 33.2], [0.45, 33.8], [0, 34.4]], [...rear].reverse(), { closed: false });
  k.mat('concrete', '#9a938a'); for (const [x, z, w, h] of [[2, -60, 8, 3.5], [14, -105, 9, 4], [30, -42, 6, 3]]) k.box(w, h, w * 0.8, x, 34, z);
}
