// The stands of William H. Greene Stadium, Howard University: rows, heights and roofs from the city's outlines, LiDAR 2024 and the 2025 aerial.
// World metres directly: local +x is east, +z south; y = 0 is the football field (53.8 m above the sea). The backs and undersides are plain.
export const meta = { name: 'William H. Greene Stadium, Howard University', x: 1255.3, z: -4008.3, y: 53.8, front: 180, glow: 0.05, replaces: ['b42906', 'b43418'], lod: [200, 700],
  info: 'Howard University’s football stadium, home of the Bison.' };
const ALU = '#b9bcbe', DK = '#6f7376', FR = '#8d9194';
/** a stand with its middle at x,z in a frame turned ang whose +z faces the field: len along x, rows from y0 at the front to y1 at the back over depth d; foot = ground height */
export function stand(k, x, z, ang, len, d, y0, y1, foot, rail = true) {
  const L = k.lod; k.at(x, 0, z, ang, () => {
    const n = Math.max(2, Math.round(d / .76)), r = (y1 - y0) / (n - 1), t = d / n;
    if (L > 1) { k.mat('seam', ALU).poly([[-len / 2, y0, d / 2], [len / 2, y0, d / 2], [len / 2, y1, -d / 2], [-len / 2, y1, -d / 2]]); }
    else for (let i = 0; i < n; i++) { const y = y0 + i * r, zc = d / 2 - (i + .5) * t; k.mat('seam', DK).box(len, .1, t, 0, y - .1, zc, 'lr'); k.box(len, r, .03, 0, y - r, zc + t / 2 - .02, 'lrud'); if (!L) { k.mat('seam', ALU).solid(false); k.box(len, .05, .26, 0, y + .4, zc - t * .2); k.solid(true); } }
    k.mat('seam', DK); for (const s of [1, -1]) { const X = s * len / 2, p = [[X, foot, d / 2], [X, y0, d / 2], [X, y1, -d / 2], [X, foot, -d / 2]]; k.poly(s > 0 ? [p[0], p[3], p[2], p[1]] : p); } k.box(len, y1 - foot, .06, 0, foot, -d / 2, 'lrud'); k.box(len, y0 - foot, .05, 0, foot, d / 2, 'lrud');
    if (rail && L < 2) { k.solid(false).mat('iron', FR); const bar = (a, b) => k.limb(a, b, .025, .025, 5); for (const h of [.55, 1.1]) { bar([-len / 2, y1 + h, -d / 2], [len / 2, y1 + h, -d / 2]); for (const s of [1, -1]) bar([s * len / 2, y0 + h, d / 2], [s * len / 2, y1 + h, -d / 2]); if (y0 - foot > .7) bar([-len / 2, y0 + h, d / 2], [len / 2, y0 + h, d / 2]); } const m = Math.round(len / 2.4); if (!L) for (let i = 0; i <= m; i++) k.box(.05, 1.1, .05, -len / 2 + i * len / m, y1, -d / 2); k.solid(true); }
  });
}
export function build(k) {
  const L = k.lod;
  const E = -Math.PI / 2 + .1215;   // the east stand looks west
  stand(k, 1213 - 1255.3, -4001.3 + 4008.3, Math.PI / 2 + .1215, 102.6, 6.9, 1.4, 3.7, -.1);
  stand(k, 1300.2 - 1255.3, -4014 + 4008.3, E, 64.6, 12.6, 1.45, 6.0, -1.2);
  // press box over the back of the east stand: two glazed floors, the light grey stair shaft south of it
  k.at(1307.2 - 1255.3, 0, -4014 + 4008.3, E, () => { const g = (y, h, n) => Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * 13.4 / n, y, w: 13.4 / n - .12, h, reveal: .12, frame: { tint: '#dfe1e1', w: .05 }, mull: [1, 1] })), top = [...g(1, 1.7, L ? 4 : 9), ...g(4.9, 1.6, L ? 4 : 11)];
    k.mat('paint', '#5d6468'); k.at(-1.2, 6, 1.6, () => k.wall(14, 7.7, top)); k.box(14, 7.7, 5, -1.2, 6, -.9, 'f'); k.mat('concrete', '#9d9b96').box(14, .3, 5.2, -1.2, 5.7, -.9); k.mat('seam', '#c3c8ca').box(2.6, 9.2, 4.6, 12.2, 5, -.9); k.box(4.4, .3, 4.4, 8.1, 9.6, -.9); k.box(4.4, .3, 4.4, 8.1, 13.3, -.9); if (L < 2) { k.mat('iron', FR); for (const x of [6.2, 10.2]) for (const z of [1, -2.8]) k.box(.16, 9, .16, x, 4.6, z); for (const h of [.6, 1.1]) k.box(13.8, .05, .05, -1.2, 13.7 + h, 1.5); }
    k.mat('concrete', '#9d9b96'); for (const x of [-7, -1, 5, 12]) for (const z of [1, -2.8]) k.box(.35, 10, .35, x, -4.2, z); });
  // four light masts, 24 m
  for (const [x, z, w] of [[1293, -4047, -1], [1302, -3975.5, -1], [1204.5, -4034, 1], [1212.5, -3972, 1]]) k.at(x - 1255.3, -.4, z + 4008.3, w > 0 ? Math.PI / 2 + .1215 : E, () => { k.solid(true).mat('seam', '#7c8287').cylinder(.3, 23.6, { r2: .14, seg: 8 }); k.solid(false); if (L < 2) { k.box(4.6, .14, .14, 0, 22.4); k.box(4.6, .14, .14, 0, 23.5); k.mat('seam', '#4c5257'); for (const y of [22.55, 23.65]) for (let i = 0; i < 6; i++) k.box(.5, .5, .35, -2 + i * .8, y, .1); } k.solid(true); });
}
