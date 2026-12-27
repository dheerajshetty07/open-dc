import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Bureau of Engraving and Printing', lon: -77.03230, lat: 38.88550, front: 270, replaces: ['b22352'], glow: 0.45, lod: [220, 800],
  clear: [[-96, 97], [64, 97], [64, -14], [-96, -14]], info: 'The 1914 limestone home of the Bureau of Engraving and Printing, its long colonnade facing the Tidal Basin, where generations of paper money were printed.' };

const LS = '#cdbfa3', LS2 = '#c1b297', BASE = '#aea491', TOP = 29.6;

export function build(k) {
  const L = k.lod;
  const lime = (t = LS) => k.mat('limestone', t);
  const face = (a, b, y0, h, openings = []) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ang, () => { if (L < 2) return k.wall(l, h, openings); k.wall(l, h); if (openings.length) k.keep(() => { k.mat('glass'); const xs = openings.map(o => o.x), lo = Math.min(...xs) - 1, hi = Math.max(...xs) + 1; for (const y of new Set(openings.filter((o, i) => i % 2 === 0).map(o => o.y))) k.quad([lo, y + .4, .05], [hi, y + .4, .05], [hi, y + 2.4, .05], [lo, y + 2.4, .05]); }); }); };
  // cheap divided window
  const win = (nx = 2, ny = 3) => (kk, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); if (L) return; k.mat('paint', '#3c4346').solid(false); for (let i = 0; i <= nx; i++) k.box(.08, o.h, .04, -o.w / 2 + o.w * i / nx, 0, .04, 'budlr'); for (let j = 0; j <= ny; j++) k.box(o.w, .09, .05, 0, Math.min(o.h - .09, o.h * j / ny), .05, 'blr'); k.solid(true); };

  // clean comb plan (surveyed): front range and six wings running back toward 14th Street
  const plan = [[-93.8, 88.6], [-70.7, 88.6], [-70.7, 85], [38.9, 85], [38.9, 88.8], [62, 88.8], [62, -3], [40, -3], [40, 58], [16, 58], [16, 0], [-3, 0], [-3, 58], [-12, 58], [-12, -12], [-20, -12], [-20, 58], [-29, 58], [-29, 0], [-48, 0], [-48, 62], [-72, 62], [-72, -3], [-93.8, -3]];
  // ---------------- side, court and rear walls (the front range is built separately)
  for (let i = 0; i < plan.length; i++) {
    const a = plan[i], b = plan[(i + 1) % plan.length]; if (a[1] > 84 && b[1] > 84) continue;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), court = !(Math.abs(a[0] - b[0]) < .1 && (a[0] > 61 || a[0] < -93)) && !(a[1] < 1 && b[1] < 1);
    const n = Math.max(1, Math.round((l - 2) / 4.6)), s = (l - 1.6) / n, ops = [];
    for (let j = 0; j < n; j++) { const x = -(l - 1.6) / 2 + s * (j + .5), w = Math.min(2.6, s - 1.2); if (w < .8) continue;
      for (const [y, h] of [[2.6, 2.8], [7.6, 4], [13.6, 4], [19.4, 3.2], [27, 2.1]]) ops.push({ x, y, w: y > 26 ? w * .7 : w, h, reveal: .3, fill: court || y > 26 ? win(1, 2) : win(2, 3) }); }
    lime(court ? '#c3b69c' : LS); face(a, b, -1.5, TOP + 1.5, ops.map(o => ({ ...o, y: o.y + 1.5 })));
    if (!court && L < 2) { const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); lime(LS2); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ang, () => { if (!L) for (let j = 0; j <= n; j++) k.box(.9, 19, .22, -(l - 1.6) / 2 + s * j, 6, .11, 'bd'); }); }
  }
  // continuous bands, cornices, parapet and roofs
  const open = [[62, 88.8], [62, -3], [40, -3], [40, 58], [16, 58], [16, 0], [-3, 0], [-3, 58], [-12, 58], [-12, -12], [-20, -12], [-20, 58], [-29, 58], [-29, 0], [-48, 0], [-48, 62], [-72, 62], [-72, -3], [-93.8, -3], [-93.8, 88.6]].slice().reverse();
  const band = prof => k.sweep(prof, open, { closed: false });
  lime(BASE); band([[.2, -1.5], [.2, 5.4], [.45, 5.6], [.45, 6], [0, 6.05]]);
  lime(LS2); band([[0, 23.4], [.2, 23.5], [.2, 24], [.75, 24.3], [.85, 24.8], [0, 24.9]]); band([[0, TOP - .6], [.3, TOP - .4], [.45, TOP + .1], [.1, TOP + .25], [.1, TOP + .7], [-.5, TOP + .7]]);
  k.mat('roof', '#a7acae').prism(plan, TOP - .05, TOP + .05, { walls: false });
  const ridge = (x0, x1, z0, z1) => { const w = x1 - x0 - 3, d = z1 - z0 - 3; k.mat('seam', '#9aa3a8').at((x0 + x1) / 2, TOP + .06, (z0 + z1) / 2, () => { if (w > d) { k.rotY(Math.PI / 2); k.hip(d, w, 2.6, { over: 0, run: d / 2 - .5 }); } else k.hip(w, d, 2.6, { over: 0, run: w / 2 - .5 }); }); };
  ridge(-93.8, 62, 59, 88); ridge(-93.8, -72, -3, 62); ridge(40, 62, -3, 62); ridge(-48, -29, 0, 62); ridge(-3, 16, 0, 62);
  // low link in the eastern court and roof plant
  k.mat('concrete', '#a9a294').box(20, 9.5, 30, 28, -1.5, 40); k.mat('paint', '#8d9092'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) k.box(4, 2, 4, 24 + j * 8, 8, 30 + i * 9);
  k.mat('paint', '#e2e3e1').box(5, 1.2, 60, -16, TOP, 20);
  for (const [x, z] of [[-60, 72], [-22, 70], [8, 70], [50, 72]]) { lime(LS2).box(7, 4.2, 6, x, TOP, z); k.mat('roof').box(7.3, .2, 6.3, x, TOP + 4.2, z); }

  // ---------------- west front: colonnade of 24 giant Doric columns
  const x0 = -70.7, x1 = 38.9, W = x1 - x0, cx = (x0 + x1) / 2, N = 24, sp = (W - 2.6) / (N - 1), back = 85, colZ = 87.9, floor = 4, ch = 17;
  const ops = [];
  for (let i = 0; i < N - 1; i++) { const x = -W / 2 + 1.3 + sp * (i + .5), mid = Math.abs(i - 11) <= 2;
    ops.push(mid && Math.abs(i - 11) !== 2 ? { x, y: floor + 1.5, w: 2.3, h: 4.6, fill: 'door' } : { x, y: floor + 2.2, w: 2.4, h: 3.7, fill: win(3, 4) });
    ops.push({ x, y: floor + 8.3, w: 2.5, h: 4.3, fill: win(3, 4) }, { x, y: floor + 14.1, w: 2.5, h: 3.3, fill: win(3, 3) }); }
  lime(); face([x0, back], [x1, back], -1.5, 26, ops.map(o => ({ ...o, y: o.y + 1.5 })));
  if (L < 2) { lime(LS2); for (const y of [floor + 7.2, floor + 13.2]) k.box(W, .5, .18, cx, y, back + .09, 'b'); for (const s of [-2, 2]) k.at(cx + s * sp, floor + 4.9, back + .05, () => k.pediment(3.4, .9, .35, { rake: .18 })); }
  // podium floor and base wall
  lime(BASE); k.box(W, floor + 1.5, 89.2 - back, cx, -1.5, (89.2 + back) / 2);
  lime(LS2).box(W, .3, .25, cx, floor - .3, 89.3, 'b');
  k.mat('marble', '#cfc3a8'); for (let i = 0; i < N; i++) k.at(x0 + 1.3 + sp * i, floor, colZ, () => L === 2 ? k.box(1.6, ch, 1.6, 0, 0, 0, 'ud') : k.column({ h: ch, r: .95, order: 'tuscan', top: .82, flutes: false }));
  if (!L) { k.mat('limestone', '#b9ab90').solid(false); for (let i = 0; i < N; i++) k.at(x0 + 1.3 + sp * i, floor + 1.0, colZ, () => k.ring(18, 0, (j, a) => k.quad([-.035, 0, .958], [.035, 0, .958], [.03, ch - 1.95, .79], [-.03, ch - 1.95, .79]))); k.solid(true); }
  // entablature with the name, then the attic storey
  lime(); k.box(W, 3.6, colZ + .8 - back, cx, floor + ch, (colZ + .8 + back) / 2);
  lime(LS2); const ent = (y, d, h) => k.box(W + .4, h, d, cx, y, colZ + .8 + d / 2 - .02, 'b'); ent(floor + ch + .75, .14, .22); ent(floor + ch + 2.75, .3, .25); ent(floor + ch + 3.0, .7, .3); ent(floor + ch + 3.3, .95, .3);
  if (!L) for (let x = x0 + .3; x < x1; x += .55) k.box(.3, .24, .34, x, floor + ch + 2.51, colZ + .97, 'bu');
  if (!L) k.at(cx, floor + ch + 1.75, colZ + .84, () => k.text('BUREAU OF ENGRAVING AND PRINTING', { size: .95, color: '#3d372c', spacing: .1 }));
  lime(); face([x0, 87.4], [x1, 87.4], floor + ch + 3.6, TOP - floor - ch - 3.6, Array.from({ length: N - 1 }, (_, i) => ({ x: -W / 2 + 1.3 + sp * (i + .5), y: 1.5, w: 1.8, h: 2.3, fill: win(2, 2) })));
  lime(LS2); k.box(W + .4, .35, .7, cx, TOP - .5, 87.6); k.box(W + .4, .25, 1.0, cx, TOP - .15, 87.7); k.box(W, .7, .4, cx, TOP + .1, 87.2);
  // ---------------- end pavilions
  for (const [a, b, z] of [[-93.8, -70.7, 88.6], [38.9, 62, 88.8]]) {
    const w = b - a, m = (a + b) / 2, po = [];
    for (const x of [-7.2, -2.4, 2.4, 7.2]) po.push({ x, y: floor + 2.2, w: 2.2, h: 3.7, fill: win(3, 4) }, { x, y: floor + 8.3, w: 2.2, h: 4.3, fill: win(3, 4) }, { x, y: floor + 14.1, w: 2.2, h: 3.3, fill: win(3, 3) }, { x, y: 26, w: 1.6, h: 2.1, fill: win(2, 2) });
    lime(); face([a, z], [b, z], -1.5, TOP + 1.5, po.map(o => ({ ...o, y: o.y + 1.5 })));
    lime(LS2); for (const x of [-10.3, -4.8, 0, 4.8, 10.3]) { k.box(1.5, ch - 1, .4, m + x, floor, z + .2, 'bd'); k.box(2, .5, .6, m + x, floor + ch - 1, z + .3); k.box(2, .5, .6, m + x, floor, z + .3); }
    k.box(w + .3, .5, .7, m, floor + ch - .5, z + .2); ent(floor, 0, 0); for (const [y, d, h] of [[floor + ch + .7, .35, .25], [floor + ch + 2.7, .55, .25], [floor + ch + 2.95, .95, .3], [floor + ch + 3.25, 1.15, .3], [TOP - .5, .6, .35], [TOP - .15, .85, .25]]) k.box(w + .2, h, d, m, y, z + d / 2 - .02, 'b');
    lime(BASE); k.box(w, floor + 1.5, .4, m, -1.5, z + .2); k.box(w, .7, .4, m, TOP + .1, z - .2);
    for (const x of [a, b]) { lime(); face(x === a ? [x, 85] : [x, z], x === a ? [x, z] : [x, 85], -1.5, TOP + 1.5); }
  }
  // ---------------- front steps, rails, lamps and flags
  if (L === 2) { lime(BASE); k.box(27, floor + 1.5, 5, cx, -1.5, 91.7); return; }
  k.mat('granite', '#b3ada3'); k.at(cx, floor - 14 * .17, 89.2, () => k.steps(27, 14, .17, .36, { cheeks: 1.4 })); k.box(29.8, 3.2, 5.4, cx, -1.5, 91.9, 'u');
  if (L < 2) { k.mat('iron'); for (const x of [-7, -2.4, 2.4, 7]) { k.tube([[cx + x, floor + .9, 89.3], [cx + x, floor - 2.38 + 1.0, 94.2]], .05, 6); for (let i = 0; i <= 3; i++) { const t = i / 3; k.limb([cx + x, floor - 2.38 * t, 89.3 + 4.9 * t], [cx + x, floor - 2.38 * t + .95, 89.3 + 4.9 * t], .035); } } }
  for (const s of [-1, 1]) {
    k.at(cx + s * 22, 1.2, 94, () => { k.mat('granite', '#a9a39a').box(1.6, 1.2, 1.6); k.mat('iron').at(0, 1.2, 0, () => { k.cylinder(.14, 3.6, { r2: .09, seg: 10 }); for (const d of [-.6, .6]) { k.mat('iron'); k.tube([[0, 3, 0], [d, 3.3, 0], [d, 3.6, 0]], .06, 6); k.mat('emissive').ellipsoid(.28, .36, .28, { x: d, y: 3.95, seg: 10 }); } }); k.light(0, 0, 0, { r: 13 }); });
    k.at(cx + s * 33, 1.0, 93.5, () => k.flag(19, { w: 3.2 }));
  }
  k.mat('hedge'); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k.box(14, 1.1, 1.4, cx + s * (32 + i * 18), .9, 91.5);
}
