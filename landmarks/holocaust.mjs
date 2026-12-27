import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'United States Holocaust Memorial Museum', lon: -77.03260, lat: 38.88670, front: 90, replaces: ['b1222'], glow: 0.45, lod: [180, 700],
  clear: [[-36, 38], [22, 38], [22, -66], [-36, -66]], info: "James Ingo Freed's 1993 museum: a curved limestone screen on 14th Street, brick watchtowers and the six-sided Hall of Remembrance facing the Tidal Basin side." };

const LS = '#d3c6ac', LS2 = '#c4b59a', BR = '#98503a', GR = '#8f8780', STEEL = '#3d444a';

export function build(k) {
  const L = k.lod;
  const lime = () => k.mat('limestone', LS), brick = () => k.mat('brick', BR), steel = () => k.mat('iron', STEEL);
  const cap = (pts, y, tint = '#a39b8c') => { k.mat('roof', tint); k.prism(pts, y - .02, y, { walls: false }); };
  const R4 = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  // wall along segment a->b (outward = right of travel as for a front wall going +x)
  const face = (a, b, y0, h, openings = [], opt) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ang, () => { k.wall(l, h, L === 2 ? [] : openings, opt); if (openings.after) openings.after(l); }); };
  // square window filled with a steel grid
  const grid = (nx, ny, bar = .09, col = STEEL) => (kk, o) => { k.mat('glass').quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); if (L > 1) return; k.mat('iron', col).solid(false); for (let i = 0; i <= nx; i++) k.box(bar, o.h, .1, -o.w / 2 + o.w * i / nx, 0, .06, 'bud'); for (let j = 0; j <= ny; j++) k.box(o.w, bar, .1, 0, o.h * j / ny - bar / 2, .06, 'b'); k.solid(true); };

  // ------------------------------------------------ curved screen on 14th Street
  const cx = -4.5, cz = 16.9, R = 20.4, T = 1.1, S = R * .735, step = L ? 2.4 : 1.1;
  const P = (s, y, r = R) => [cx + r * Math.sin(s / R), y, cz + r * Math.cos(s / R)];
  const curved = (s0, s1, y0, y1, r0, r1) => { // solid curved slab between radii r0 (inner) and r1
    const n = Math.max(1, Math.ceil((s1 - s0) / (L === 2 ? 7 : step)));
    for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n;
      k.quad(P(a, y0, r1), P(b, y0, r1), P(b, y1, r1), P(a, y1, r1)); k.quad(P(b, y0, r0), P(a, y0, r0), P(a, y1, r0), P(b, y1, r0));
      k.quad(P(a, y1, r1), P(b, y1, r1), P(b, y1, r0), P(a, y1, r0)); if (y0 > 0.1) k.quad(P(a, y0, r0), P(b, y0, r0), P(b, y0, r1), P(a, y0, r1)); }
    k.quad(P(s0, y0, r0), P(s0, y0, r1), P(s0, y1, r1), P(s0, y1, r0)); k.quad(P(s1, y0, r1), P(s1, y0, r0), P(s1, y1, r0), P(s1, y1, r1));
  };
  // openings [s centre, width, y0, y1]
  const portals = [[-7.3, 3.6, 0, 8.2], [0, 5.3, 0, 8.2], [7.3, 3.6, 0, 8.2]], grids = [[-9.4, 1.8, 10.4, 14.8], [-3.9, 4.3, 10.4, 15.2], [3.9, 4.3, 10.4, 15.2], [9.4, 1.8, 10.4, 14.8]];
  const band = (y0, y1, ops) => { let s = -S; for (const [c, w] of ops) { curved(s, c - w / 2, y0, y1, R - T, R); s = c + w / 2; } curved(s, S, y0, y1, R - T, R); };
  lime(); band(-.4, 8.2, portals); curved(-S, S, 8.2, 10.4, R - T, R); band(10.4, 14.8, grids); band(14.8, 15.2, [grids[1], grids[2]]); curved(-S, S, 15.2, 16.2, R - T, R);
  k.mat('limestone', LS2); curved(-S, S, 16.2, 16.55, R - T, R + .3); curved(-S, S, 16.55, 17.0, R - T, R + .55);
  lime(); curved(-S, S, 17.0, 19.0, R - T - .1, R - .1); curved(-S, S, 19, 19.25, R - T - .2, R + .05);
  k.mat('granite', GR); { let s = -S; for (const [c, w] of portals) { curved(s, c - w / 2, -1.5, .9, R - T, R + .12); s = c + w / 2; } curved(s, S, -1.5, .9, R - T, R + .12); }
  k.mat('limestone', LS2); curved(-S, S, 8.35, 8.6, R - .05, R + .14);
  for (const [c, w, y0, y1] of L === 2 ? [] : grids) { const nx = w > 3 ? 5 : 2, ny = 5, a = c - w / 2; k.mat('glass'); curved(a, c + w / 2, y0, y1, R - .85, R - .8);
    if (L < 2) { k.solid(false); k.mat('limestone', LS2); for (let i = 0; i <= nx; i++) { const s = a + w * i / nx; curved(s - .09, s + .09, y0, y1, R - .8, R - .25); } for (let j = 0; j <= ny; j++) { const y = y0 + (y1 - y0) * j / ny; curved(a, c + w / 2, y - .09, y + .09, R - .8, R - .3); } k.solid(true); } }
  if (L < 2) for (const [c, w] of portals) { k.mat('iron', STEEL); curved(c - w / 2, c + w / 2, 7.75, 8.2, R - T + .1, R - T + .35); k.solid(false); for (const s of [c - w / 2 + .12, c + w / 2 - .12]) curved(s - .1, s + .1, 0, 7.8, R - T + .1, R - T + .35); k.solid(true); }
  // end piers with glass lanterns
  for (const s of [-1, 1]) { const x = cx + s * 13.9; lime(); k.box(3.1, 12.4, 3.6, x, -.3, 31.6); k.mat('limestone', LS2).box(3.4, .35, 3.9, x, 12.1, 31.6); lime(); k.box(2.4, .9, 2.4, x, 12.45, 31.6); k.mat('granite', GR).box(3.25, 2.4, 3.75, x, -1.5, 31.6);
    k.mat('emissive', '#d7dcd8').box(1.7, 1.7, 1.7, x, 13.35, 31.6); steel(); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(.14, 1.8, .14, x + dx * .86, 13.35, 31.6 + dz * .86);
    for (const y of L === 2 ? [] : [13.9, 14.5]) { k.box(1.82, .08, .06, x, y, 32.48); k.box(.06, .08, 1.82, x - .9, y, 31.6); k.box(.06, .08, 1.82, x + .9, y, 31.6); } for (const d of [-.3, .3]) k.box(.07, 1.7, .06, x + d, 13.35, 32.48); k.box(2.05, .15, 2.05, x, 15.1, 31.6); k.light(x, 0, 36, { r: 9 }); }
  // straight side wings with the inscription
  for (const [x0, x1] of [[-28.3, -19.9], [10.9, 20.8]]) { const w = x1 - x0, mx = (x0 + x1) / 2; lime(); face([x0, 31.3], [x1, 31.3], 0, 10, [{ x: x1 > 0 ? 2.2 : -2.2, y: 1.5, w: 1.3, h: 1.6, fill: 'dark' }]);
    k.box(w, 1.5, .1, mx, -1.5, 31.35); face([x0, 27], [x0, 31.3], -1.5, 11.5); face([x1, 31.3], [x1, 27], -1.5, 11.5); cap(R4(x0, x1, 27, 31.3), 10);
    k.mat('limestone', LS2).box(w + .3, .4, .5, mx, 9.8, 31.3); k.mat('granite', GR).box(w, 2.4, .2, mx, -1.5, 31.42);
    if (!L && x1 > 0) k.at(mx, 5.4, 31.34, () => k.text('UNITED STATES HOLOCAUST MEMORIAL MUSEUM', { size: .23, color: '#4b4438' })); }
  // main limestone block behind the forecourt
  lime(); const doors = [-7.3, 0, 7.3].map(s => ({ x: s + cx + 3, y: 0, w: 3.2, h: 4.6, fill: grid(4, 3), reveal: .5 }));
  face([-25.1, 28], [19.1, 28], 0, 23, [...doors, ...[-12, -4.5, 3, 10.5].map(x => ({ x, y: 18.9, w: 1.6, h: 1.6, fill: 'dark' }))]);
  face([19.1, 28], [19.1, 19], 0, 23); face([-25.1, 19], [-25.1, 28], 0, 23); face([19.1, 19], [-18, 19], 0, 23);
  cap(R4(-25.1, 19.1, 19, 28), 23); k.mat('limestone', LS2).box(44.6, .45, .6, -3, 22.7, 28);
  k.mat('granite', GR).box(44.2, 1.5, .2, -3, -1.5, 28.05);
  // forecourt paving and steps
  k.mat('granite', '#a39c92').prism([...Array.from({ length: 11 }, (_, i) => { const p = P(-S * .92 + S * 1.84 * i / 10, 0, R - T); return [p[0], p[2]]; }), [9.5, 28], [-18.5, 28]], -1.5, .05);
  // ------------------------------------------------ south limestone/brick flank
  brick(); const slit = (l, n, y, h, w = 1.1) => Array.from({ length: n }, (_, i) => ({ x: -l / 2 + l * (i + .5) / n, y, w, h, fill: grid(2, 3) }));
  face([-28.3, -38.4], [-28.3, 19], -1, 24.5, [...slit(57.4, 9, 5, 2.4), ...slit(57.4, 9, 10.5, 2.4), ...slit(57.4, 9, 16, 2.4)]);
  face([-28.3, 19], [-28.3, 27], -1, 24.5); face([-18, 19], [-28.3, 19], -1, 24); face([-28.3, -38.4], [-18, -38.4], -1, 24.5, [{ x: 0, y: 4, w: 4, h: 12, fill: grid(3, 9) }]);
  face([-18, -38.4], [-18, 19], 12, 11.5); cap(R4(-28.3, -18, -38.4, 27), 23.5, '#aa9c84');
  k.mat('limestone', LS2).box(.6, .5, 65.6, -28.3, 23.3, -5.7); k.box(10.3, .5, .6, -23.15, 23.3, -38.4);
  lime(); k.box(.25, 2.6, 57.4, -28.4, -1.5, -9.7);
  // low annex on the south side
  brick(); face([-35.3, -30], [-35.3, -8], -1, 11.6, slit(22, 4, 4.5, 2.4)); face([-35.3, -8], [-28.3, -8], -1, 11.6); face([-28.3, -30], [-35.3, -30], -1, 11.6); cap(R4(-35.3, -28.3, -30, -8), 10.6);
  k.mat('limestone', LS2).box(7.3, .4, 22.3, -31.8, 10.6, -19);
  // ------------------------------------------------ Hall of Witness: skylight, brick halls and watchtowers
  const zs = [-27.2, -13.4, -1, 10.9];
  brick(); face([-18, -36], [-18, -33], 18, 6);
  for (const z of zs) { // south row: brick halls with hipped glass roofs
    brick(); for (const [a, b] of [[[-17, z + 5], [-4, z + 5]], [[-4, z + 5], [-4, z - 5]], [[-4, z - 5], [-17, z - 5]], [[-17, z - 5], [-17, z + 5]]]) face(a, b, 12, 10.7, [{ x: 0, y: 6.3, w: Math.abs(a[0] - b[0]) > 1 ? 2.4 : 2, h: 2.4, fill: grid(3, 3) }]);
    lime(); k.box(13.5, .45, 10.5, -10.5, 22.6, z); k.at(-10.5, 23.05, z, () => { k.mat('seam', '#4e5a62'); k.hip(13, 10, 2.2, { over: 0, run: 4.2 }); steel(); if (!L) for (let x = -2; x <= 2; x += 1) k.limb([x, 2.24, -.8], [x, 2.24, .8], .05); }); }
  cap(R4(-18, -4, -36, 19), 21.5, '#8d8576');
  // central glazed atrium roof on steel trusses
  { brick(); face([-4, 19], [-4, -36], 0, 0); cap(R4(-4, 10, -36, 19), 10.6, '#4b4640');
    for (let z = -34; z < 18 && L < 2; z += 3.4) { k.mat('glass'); k.quad([-4, 11, z + 3.2], [3, 13.6, z + 3.2], [3, 13.6, z], [-4, 11, z]); k.quad([3, 13.6, z + 3.2], [10, 11, z + 3.2], [10, 11, z], [3, 13.6, z]); if (L < 2) { steel(); k.tube([[-4, 11.05, z], [3, 13.66, z], [10, 11.05, z]], .1, 6); k.tube([[-4, 11.1, z], [10, 11.1, z]], .07, 5); } }
    steel(); k.tube([[3, 13.7, -34], [3, 13.7, 19]], .14, 6); k.mat('glass'); k.tri([-4, 11, 17.4], [10, 11, 17.4], [3, 13.6, 17.4]); }
  // north wall on the court side: brick with arched windows
  brick(); face([20.8, 28], [20.8, -38.4], -1.5, 18.5, [...[...Array(8)].flatMap((_, i) => [{ x: -29 + i * 8.3, y: 4, w: 2.2, h: 3.4, arch: true, fill: grid(3, 4) }, { x: -29 + i * 8.3, y: 11.5, w: 2, h: 2, fill: grid(3, 3) }])]);
  lime(); k.box(.45, .6, 66.6, 20.85, 17, -5.2); k.box(.3, 2.6, 66.4, 20.86, -1.5, -5.2);
  face([10, -36], [10, 19], 10.6, 8.4); cap(R4(10, 20.8, -38.4, 28), 17, '#8f877a');
  for (const [i, z] of zs.entries()) { // watchtowers
    brick(); const w = 8.6, d = 7.4, mx = 15.6, hw = d / 2;
    face([mx - w / 2, z + hw], [mx + w / 2, z + hw], 14, 11); face([mx + w / 2, z - hw], [mx - w / 2, z - hw], 14, 11);
    face([mx + w / 2, z + hw], [mx + w / 2, z - hw], 14, 11, [{ x: 0, y: 5.5, w: 1.2, h: 3.6, arch: true, fill: grid(2, 5) }]);
    face([mx - w / 2, z - hw], [mx - w / 2, z + hw], 14, 11);
    lime(); k.box(w + .5, .5, d + .5, mx, 24.8, z); brick(); k.box(w - 1.6, .9, d - 1.6, mx, 25.3, z);
    k.mat('glass').box(w - 2.6, 1.5, d - 2.6, mx, 26.2, z); if (L < 2) { steel(); for (let j = 0; j <= 4; j++) { const x = mx - (w - 2.6) / 2 + (w - 2.6) * j / 4; k.box(.12, 1.5, .08, x, 26.2, z + (d - 2.6) / 2); k.box(.12, 1.5, .08, x, 26.2, z - (d - 2.6) / 2); } for (let j = 0; j <= 3; j++) { const zz = z - (d - 2.6) / 2 + (d - 2.6) * j / 3; k.box(.08, 1.5, .12, mx + (w - 2.6) / 2, 26.2, zz); k.box(.08, 1.5, .12, mx - (w - 2.6) / 2, 26.2, zz); } }
    lime(); k.box(w - 2.2, .25, d - 2.2, mx, 27.7, z); k.mat('seam', '#59636b').at(mx, 27.95, z, () => k.hip(w - 2.6, d - 2.6, 1, { over: 0 }));
    brick(); k.box(.9, 18.5, 1.6, 21, -1.5, z - 2.6); k.box(.9, 18.5, 1.6, 21, -1.5, z + 2.6); }
  // ------------------------------------------------ west front (Eisenhower Plaza)
  const z0 = -38.4;
  lime(); face([18, z0], [-18, z0], -1.5, 11, [{ x: -8, y: 1.5, w: 3.4, h: 4, fill: grid(3, 3) }, { x: -13.8, y: 1.5, w: 5, h: 4, fill: grid(4, 3, .1) }, { x: -11.2, y: 6.3, w: 3.2, h: 3, fill: grid(5, 5, .14, LS2), reveal: .4 }]);
  if (!L) k.at(11.4, 8.75, z0 - .06, Math.PI, () => k.text('UNITED STATES HOLOCAUST MEMORIAL MUSEUM', { size: .22, color: '#4b4438' }));
  k.mat('limestone', LS2).box(36.2, .35, .5, 0, 9.5, z0);
  brick(); face([18, z0 + .6], [-18, z0 + .6], 9.8, 6.4); face([20.8, z0 - .2], [18, z0 - .2], -1.5, 18.5); face([18, z0 - .2], [18, z0 + .6], -1.5, 18.5);
  lime(); k.box(36, .4, .6, 0, 16.2, z0 + .6);
  // sloped glass roof and glazed bridge above the west wall
  k.mat('glass'); k.quad([18, 16.5, z0 + .6], [-6, 16.5, z0 + .6], [-6, 19, z0 + 4], [18, 19, z0 + 4]); if (L < 2) { steel(); for (let x = -6; x <= 18.1; x += 1.6) k.limb([x, 16.56, z0 + .55], [x, 19.06, z0 + 4], .07); }
  face([10, z0 + 4], [-6, z0 + 4], 19, 3.6, Array.from({ length: 8 }, (_, i) => ({ x: -7 + i * 2, y: .4, w: 1.75, h: 2.7, fill: (kk, o) => { grid(1, 1, .1)(kk, o); if (L < 2) { steel(); k.limb([-o.w / 2, 0, .08], [o.w / 2, o.h, .08], .05); k.limb([o.w / 2, 0, .08], [-o.w / 2, o.h, .08], .05); } } })));
  face([-6, z0 + 4], [-6, z0 + 6], 16.5, 6.1); steel(); k.box(16.4, .3, 2.6, 2, 22.6, z0 + 5.2); cap(R4(-6, 10, z0 + 4, z0 + 9), 19, '#555e66');
  // brick stair tower beside the bridge
  brick(); for (const [a, b] of [[[11, z0 + 6], [20.8, z0 + 6]], [[20.8, z0 + 6], [20.8, z0]], [[20.8, z0 + .2], [11, z0 + .2]], [[11, z0 + .2], [11, z0 + 6]]]) face(a, b, 16.5, 9, [{ x: 0, y: 5, w: 1.6, h: 1.6, fill: grid(2, 2) }]);
  lime(); k.box(10.3, .45, 6.3, 15.9, 25.5, z0 + 3.1); k.mat('glass').box(7, 1.4, 3.8, 15.9, 25.95, z0 + 3.1); steel(); for (let x = 12.4; x <= 19.5; x += 1.75) { k.box(.12, 1.4, 3.9, x, 25.95, z0 + 3.1); } k.box(7.3, .2, 4.1, 15.9, 27.35, z0 + 3.1);
  // ------------------------------------------------ Hall of Remembrance (hexagon)
  const hc = [-10.5, -52], V = [[-3.3, -39.2], [4.6, -52], [-3.3, -64.6], [-17.8, -64.6], [-25.8, -52], [-17.8, -39.2]];
  const sc = s => V.map(p => [hc[0] + (p[0] - hc[0]) * s, hc[1] + (p[1] - hc[1]) * s]);
  lime(); V.forEach((a, i) => { const b = V[(i + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ops = i === 0 ? [{ x: 0, y: 1, w: 5, h: 5.6, fill: 'dark', reveal: .25 }, { x: 0, y: 7.8, w: 3.6, h: 3.6, fill: (kk, o) => { lime(); k.quad([-1.8, 0, 0], [1.8, 0, 0], [1.8, 3.6, 0], [-1.8, 3.6, 0]); k.box(1.9, 1.9, .12, 0, .85, .06); }, reveal: .25 }]
      : [{ x: 0, y: 5.6, w: 3.4, h: 3.4, reveal: .2, fill: (kk, o) => { lime(); k.quad([-1.7, 0, 0], [1.7, 0, 0], [1.7, 3.4, 0], [-1.7, 3.4, 0]); k.box(1.9, 1.9, .1, 0, .75, .05); } }];
    lime(); face(a, b, -1.5, 15.8, ops.map(o => ({ ...o, y: o.y + 1.5 })));
    if (i === 0 && !L) k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => { k.at(0, 4, -.2, () => { k.text('FOR THE DEAD AND THE LIVING', { size: .24, color: '#cfc4ad' }); k.at(0, -.6, 0, () => k.text('WE MUST BEAR WITNESS', { size: .24, color: '#cfc4ad' })); }); }); });
  k.mat('granite', GR).sweep([[.18, -1.5], [.18, 1], [0, 1.05]], V);
  k.mat('limestone', LS2).sweep([[0, 12.6], [.25, 12.7], [.25, 13], [.55, 13.1], [.55, 13.5], [0, 13.55]], V);
  k.sweep([[0, 14], [.18, 14.05], [.18, 14.35], [-.35, 14.4]], V);
  for (const p of V) { const dx = p[0] - hc[0], dz = p[1] - hc[1]; k.at(p[0], 0, p[1], Math.atan2(dx, dz), () => { lime(); k.box(1.5, 13.7, .9, 0, -1.5, -.2); steel(); k.box(.22, 7.5, .06, 0, 3.2, .27); }); }
  cap(V, 14.3); lime(); k.prism(sc(.86), 14.3, 17.2, { top: false }); cap(sc(.86), 17.2); k.mat('limestone', LS2).sweep([[0, 16.7], [.3, 16.85], [.3, 17.25], [-.2, 17.3]], sc(.86));
  lime(); k.prism(sc(.76), 17.2, 21.4, { top: false }); k.mat('limestone', LS2).sweep([[0, 20.8], [.35, 21], [.35, 21.5], [-.3, 21.55]], sc(.76)); cap(sc(.76), 21.4);
  if (L < 2) { const s = sc(.7); s.forEach((a, i) => { const b = s[(i + 1) % 6]; face(a, b, 18.6, 1.6, [], {}); }); }
  { const b = sc(.62); b.forEach((a, i) => { const c = b[(i + 1) % 6]; k.mat('glass').tri([a[0], 21.6, a[1]], [c[0], 21.6, c[1]], [hc[0], 25.2, hc[1]]); steel(); k.tube([[a[0], 21.6, a[1]], [hc[0], 25.22, hc[1]]], .12, 5); k.tube([[a[0], 21.62, a[1]], [c[0], 21.62, c[1]]], .12, 5); if (L < 2) for (const t of [.33, .66]) k.limb([a[0] + (c[0] - a[0]) * t, 21.62, a[1] + (c[1] - a[1]) * t], [hc[0], 25.2, hc[1]], .045); }); }
  // ------------------------------------------------ plaza: Joel Shapiro's "Loss and Regeneration" and bollards
  k.mat('bronze', '#2c2620'); const beam = (a, b, t = .75) => k.limb(a, b, t / 2, t / 2, 4);
  beam([12, 0, -47], [15.2, 3.4, -46.4]); beam([15.2, 3.4, -46.4], [13.8, 7.6, -46]); beam([15.2, 3.4, -46.4], [18.4, 4.6, -47.2]); beam([15.2, 3.4, -46.4], [17, .2, -45.6]);
  k.mat('granite', '#9b8e84'); for (let x = -2; x <= 18 && L < 2; x += 2.5) k.at(x, -.5, -43.6, () => k.cylinder(.22, 1.4, { seg: 10 }));
  k.mat('granite', GR); for (let x = -22; x <= 16 && L < 2; x += 3) k.at(x, -.5, 40, () => k.cylinder(.2, 1.3, { seg: 8 }));
  for (const x of [-22, 14]) k.light(x, 0, 39, { r: 12 }); k.light(-4, 0, -45, { r: 14 });
}
