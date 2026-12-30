import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'U.S. Department of Agriculture (Whitten and South Buildings)', lon: -77.03020, lat: 38.88750, front: 0, replaces: ['b1278', 'b2029', 'b1251', 'b1252'], glow: 0.4, lod: [260, 900],
  clear: [[-138, 93], [100, 93], [100, 20], [-138, 20]], info: "The white marble Whitten Building, the only cabinet headquarters on the National Mall, joined by two arched bridges over Independence Avenue to the vast South Building." };

const MB = '#ddd8cc', MB2 = '#cdc7b9', RUST = '#cfc8b8', TILE = '#8c4a3a', BUFF = '#b99a73', LS = '#d0c5ac';

export function build(k) {
  const L = k.lod;
  const face = (a, b, y0, h, openings = [], after) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ang, () => { k.wall(l, h, L === 2 ? [] : openings); if (L === 2 && openings.length) k.keep(() => { k.mat('glass'); for (const y of new Set(openings.map(o => Math.round(o.y * 2) / 2))) k.quad([-l / 2 + 2, y + .3, .06], [l / 2 - 2, y + .3, .06], [l / 2 - 2, y + 1.9, .06], [-l / 2 + 2, y + 1.9, .06]); }); if (after) after(l); }); };
  const win = (bars = 2) => (kk, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); if (L || !bars) return; k.mat('paint', '#d9d6cc').solid(false); k.box(.09, o.h, .04, 0, 0, .04, 'budlr'); for (let j = 1; j <= bars; j++) k.box(o.w, .08, .04, 0, o.h * j / (bars + 1), .04, 'budlr'); k.solid(true); };
  // openings spread over a wall: rows [[y from wall base, h, w, arch]]
  const rows = (l, pitch, spec, bars, margin = 1) => { const n = Math.max(1, Math.round((l - 2 * margin) / pitch)), s = (l - 2 * margin) / n, o = []; for (let i = 0; i < n; i++) for (const [y, h, w, arch] of spec) if (w < s - .5) o.push({ x: -(l - 2 * margin) / 2 + s * (i + .5), y, w, h, arch, reveal: .3, fill: win(bars) }); return o; };
  const R4 = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  const flat = (x0, x1, z0, z1, y, tint = '#9d9a92') => k.keep(() => { k.mat('roof', tint).prism(R4(x0, x1, z0, z1), y - .03, y, { walls: false }); });

  // =============================== Whitten Building: 1908 wings
  const CX = -18, yb = -4;
  const wingSpec = [[yb * -1 + 1.0, 2.9, 1.9, true], [4 + 6.6, 3.6, 1.6], [4 + 11.2, 2.0, 1.6], [4 + 14.4, 1.6, 1.4]];
  const wingWall = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    k.mat('marble', MB); face(a, b, yb, 4 + 17, rows(l, 4.6, wingSpec, 2), () => { k.mat('rusticated', RUST).box(l, 8.4, .14, 0, -.01, .02, 'budlr'.length ? 'bd' : ''); }); };
  const trims = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ang, () => { k.mat('marble', MB2); k.box(l + .3, .5, .45, 0, 5.3, .15); k.box(l + .4, .35, .5, 0, 15.6, .18); k.box(l + .8, .45, .9, 0, 16.7, .3); k.box(l + 1.1, .25, 1.1, 0, 17.15, .4); if (!L) for (let x = -l / 2 + .2; x < l / 2; x += .6) k.box(.3, .25, .4, x, 16.45, .35, 'bu'); }); };
  // the rustication is applied as a base course so the arched openings stay open
  const wwall = (a, b, windows = true) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!windows) { k.mat('marble', MB); face(a, b, yb, 21); trims(a, b); return; }
    const ops = rows(l, 4.6, wingSpec, 2);
    k.mat('rusticated', RUST); face(a, b, yb, 9.2, ops.filter(o => o.y < 8)); k.mat('marble', MB); face(a, b, 5.2, 11.8, ops.filter(o => o.y >= 8).map(o => ({ ...o, y: o.y - 9.2 }))); trims(a, b); };
  for (const s of [-1, 1]) { // s = -1 east wing (viewer's left), +1 west
    const X = d => CX + s * d, seg = (p, q, w) => s > 0 ? wwall(p, q, w) : wwall([q[0], q[1]], [p[0], p[1]], w);
    const P = (d, z) => [X(d), z];
    const zf = 76, zb = 56, zr = 22.5;
    seg(P(27.5, 70), P(36, 70)); seg(P(36, 70), P(36, zf), false);          // link
    seg(P(36, zf), P(98, zf));                                               // long front
    seg(P(98, zf), P(98, 78.5), false); seg(P(115.5, 78.5), P(115.5, zr));   // pavilion side and end
    seg(P(115.5, zr), P(96.5, zr)); seg(P(96.5, zr), P(96.5, zb));           // return wing
    seg(P(96.5, zb), P(27.5, zb));                                           // rear
    // end pavilion with engaged columns and sculptured pediment
    const px = X(106.75), pw = 17.5;
    k.mat('rusticated', RUST); face([px - pw / 2, 78.5], [px + pw / 2, 78.5], yb, 9.2, [-5.4, 0, 5.4].map(x => ({ x, y: 5, w: 2.2, h: 3.4, arch: true, fill: win(2) })));
    k.mat('marble', MB); face([px - pw / 2, 78.5], [px + pw / 2, 78.5], 5.2, 11.8, [-5.4, 0, 5.4].flatMap(x => [{ x, y: 1.4, w: 2, h: 3.8, fill: win(2) }, { x, y: 6, w: 2, h: 2, fill: win(1) }, { x, y: 9.2, w: 1.6, h: 1.5, fill: win(0) }])); trims([px - pw / 2, 78.5], [px + pw / 2, 78.5]);
    k.mat('marble', MB); for (const x of [-7.9, -2.7, 2.7, 7.9]) k.at(px + x, 5.55, 79.05, () => L === 2 ? k.box(1, 9, 1, 0, 0, 0, 'ud') : k.column({ h: 10.05, r: .48, order: 'ionic', flutes: false }));
    k.at(px, 17.4, 78.6, () => { k.pediment(pw + 1, 3.6, .7, { rake: .45, sculpt: kk => { if (L) return; k.mat('marble', MB2); k.ellipsoid(1.3, 1.3, .2, { y: 1.15, seg: 14 }); for (const [x, y, rx, ry] of [[-2.3, .65, .5, .75], [2.3, .65, .5, .75], [-3.6, .42, .8, .42], [3.6, .42, .8, .42], [-5, .25, .7, .25], [5, .25, .7, .25]]) k.ellipsoid(rx, ry, .25, { x, y, seg: 9 }); } }); k.mat('tile', TILE).at(0, 0, -5, () => k.gable(pw, 10, 3.5, .1)); });
    // parapet balustrade
    k.mat('marble', MB); const path = [P(36.5, zf), P(97.5, zf)]; if (L < 2) k.at(0, 17.4, 0, () => k.balustrade(s > 0 ? path : path.slice().reverse(), { h: 1.1, gap: .5, pier: 4.6 })); else k.box(61, 1.1, .4, X(67), 17.4, zf);
    // red tile hip roofs
    k.mat('tile', TILE); const x0 = Math.min(X(27.5), X(115.5)), x1 = Math.max(X(27.5), X(115.5));
    k.at((x0 + x1) / 2, 17.35, (zf + zb) / 2, () => { k.rotY(Math.PI / 2); k.hip(zf - zb - 1.4, x1 - x0 - 1, 4.3, { over: 0 }); });
    k.at(X(106), 17.35, (78 + zr) / 2, () => k.hip(17.6, 78 - zr - 1, 4.25, { over: 0 }));
    flat(x0, x1, zb, zf, 17.38, '#8f8a80'); flat(Math.min(X(96.5), X(115.5)), Math.max(X(96.5), X(115.5)), zr, zb, 17.38, '#8f8a80'); flat(Math.min(X(98), X(115.5)), Math.max(X(98), X(115.5)), zf, 78.4, 17.38, MB2);
    k.mat('marble', MB); if (L < 2) for (const d of [55, 80]) k.box(1.6, 3, 1.2, X(d), 19.5, 62);
  }
  // =============================== Whitten Building: the 1930 marble centre
  const xa = CX - 27.5, xc = CX + 27.5, zf = 86, zb = 33.5;
  // sides and back
  for (const [a, b] of [[[xc, zf], [xc, zb]], [[xc, zb], [xa, zb]], [[xa, zb], [xa, zf]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.mat('marble', MB); face(a, b, yb, 26.8, rows(l, 4.4, [[5, 2.8, 1.9, true], [12, 3.6, 1.7], [17, 3.4, 1.7], [22, 2.3, 1.6]], 2)); trims(a, b); k.mat('marble', MB2); const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ang, () => { k.box(l + .9, .55, .9, 0, 22.4, .3); k.box(l, 1, .35, 0, 22.95, 0); }); }
  flat(xa, xc, zb, zf, 23); flat(CX - 15, CX + 13, 45, 60, 23.06, '#4d4c49');
  k.mat('slate', '#3d4a58'); if (L < 2) for (let z = 36; z < 82; z += 3.4) for (const x of [-23, 21]) k.box(5, .25, 1.9, CX + x, 23.1, z);
  k.mat('marble', MB2).box(22, 2.6, 9, CX, 23, 68); flat(CX - 11.2, CX + 11.2, 63.3, 72.7, 25.65);
  // end bays flanking the colonnade
  for (const s of [-1, 1]) { const m = CX + s * 24.25; k.mat('rusticated', RUST); face([m - 3.25, zf], [m + 3.25, zf], yb, 11, [{ x: 0, y: 4.8, w: 2.1, h: 3.6, arch: true, fill: win(2) }]);
    k.mat('marble', MB); face([m - 3.25, zf], [m + 3.25, zf], 7, 15.8, [{ x: 0, y: 1.4, w: 1.9, h: 3.8, fill: win(2) }, { x: 0, y: 6.4, w: 1.9, h: 3.4, fill: win(2) }, { x: 0, y: 12.4, w: 1.6, h: 2.2, fill: win(1) }]);
    k.mat('marble', MB2); k.box(6.9, .6, .8, m, 6.6, zf + .2); k.box(6.9, .35, .5, m, 19.6, zf + .2); k.box(7.3, .55, 1.1, m, 22.3, zf + .35); k.box(6.5, 2, .6, m, 22.85, zf - .3); }
  k.mat('marble', MB); for (const s of [-1, 1]) k.box(.3, 16.4, .5, CX + s * 21, 6.4, 85.95);
  // rusticated arcaded ground floor under the columns
  const arches = [-15.9, -9.9, -5.9, 0, 5.9, 9.9, 15.9].map(x => ({ x, y: 4.6, w: x ? 2.4 : 2.9, h: x ? 3.9 : 4.6, arch: true, fill: x ? win(2) : 'door' }));
  arches[1].x = -11.2; arches[2].x = -5.6; arches[4].x = 5.6; arches[5].x = 11.2;
  k.mat('rusticated', RUST); face([CX - 21, 89.4], [CX + 21, 89.4], yb, 10.4, arches);
  for (const s of [-1, 1]) { face(s > 0 ? [CX + 21, 89.4] : [CX - 21, 86], s > 0 ? [CX + 21, 86] : [CX - 21, 89.4], yb, 10.4); }
  flat(CX - 21, CX + 21, 86, 89.4, 6.42, MB2);
  k.mat('marble', MB2); k.box(42.6, .6, .5, CX, 5.9, 89.45);
  // the twelve-column Corinthian colonnade
  k.mat('marble', MB); face([CX - 21, 86.2], [CX + 21, 86.2], 6.4, 13.2, [-15.9, -11.95, -7.95, -3.95, 0, 3.95, 7.95, 11.95, 15.9].flatMap(x => [{ x, y: 1, w: 2, h: 5.4, fill: win(3) }, { x, y: 8.2, w: 2, h: 3.4, fill: win(2) }]));
  const cols = [-19.9, -18, -13.9, -9.9, -5.95, -1.98, 1.98, 5.95, 9.9, 13.9, 18, 19.9];
  k.mat('marble', '#e2ddd1'); for (const x of cols) k.at(CX + x, 7.05, 88.3, () => L === 2 ? k.box(1.3, 12.4, 1.3, 0, 0, 0, 'ud') : k.column({ h: 12.45, r: .66, order: 'corinthian', flutes: false }));
  k.mat('marble', MB); if (L < 2) for (let i = 1; i < cols.length - 2; i++) if (cols[i + 1] - cols[i] > 3) k.at(0, 6.45, 0, () => k.balustrade([[CX + cols[i] + .9, 89], [CX + cols[i + 1] - .9, 89]], { h: 1.05, gap: .42, pier: 4 }));
  // entablature with inscription, carved attic
  k.mat('marble', MB); k.box(43, 3.1, 3.3, CX, 19.5, 87.5); k.mat('marble', MB2); k.box(43.3, .25, .2, CX, 20.3, 89.2, 'b'); k.box(44, .35, 1.1, CX, 22.0, 89.1); k.box(44.6, .45, 1.6, CX, 22.35, 89.2); if (!L) for (let x = -21.6; x < 21.7; x += .7) k.box(.34, .32, .5, CX + x, 21.68, 89.3, 'bu');
  if (!L) k.at(CX, 21.05, 89.19, () => k.text('UNITED STATES DEPARTMENT OF AGRICULTURE', { size: .72, color: '#8d877a', spacing: .22 }));
  k.mat('marble', MB); k.box(41.6, 4.3, 2.8, CX, 22.8, 87.4); k.mat('marble', MB2); k.box(42.2, .4, 3.3, CX, 27.1, 87.4); k.box(41.9, .3, 3.1, CX, 22.8, 87.45);
  if (L < 2) { for (const [x, w] of [[-17.5, 2.6], [-9, 8.6], [0, 8.6], [9, 8.6], [17.5, 2.6]]) { k.mat('marble', '#c6c0b1'); k.box(w, 2.5, .1, CX + x, 23.8, 88.82, 'b'); k.mat('marble', MB); for (const dy of [0, 2.38]) k.box(w, .12, .14, CX + x, 23.8 + dy, 88.9, 'b'); for (const dx of [-w / 2 + .06, w / 2 - .06]) k.box(.12, 2.5, .14, CX + x + dx, 23.8, 88.9, 'b'); if (!L) { const n = w > 3 ? 4 : 1; for (let i = 0; i < n; i++) k.at(CX + x + (i - (n - 1) / 2) * 2, 23.95, 88.9, () => { k.scale(1, 1, .35); k.figure(2.1, i % 2 ? 'walk' : 'robe'); }); } } }
  // entrance steps, flags, lamps, planting
  if (L < 2) { k.mat('granite', '#bdb8ae'); k.at(CX, -1.5, 89.4, () => k.steps(7, 11, .17, .3, { cheeks: .8 })); for (const x of [-27, 27]) k.at(CX + x, -.6, 94, () => k.flag(22, { w: 3.6 }));
    k.mat('hedge', '#2f4a2a'); for (const x of [-18, -12, -7, 7, 12, 18]) k.at(CX + x, -.7, 92, () => k.lathe([[.9, 0], [1, 1.2], [.6, 3.4], [0, 4.6]], { seg: 9 })); k.mat('hedge'); for (const s of [-1, 1]) k.box(17, .9, 1.4, CX + s * 13.5, -.9, 92.5);
    for (const x of [-4.6, 4.6]) { k.mat('iron').at(CX + x, -.6, 91.6, () => k.cylinder(.11, 3, { seg: 8 })); k.mat('emissive').ellipsoid(.3, .42, .3, { x: CX + x, y: 2.75, z: 91.6, seg: 9 }); k.light(CX + x, 0, 93, { r: 12 }); } }

  // =============================== South Building
  const base = -3.5, H = 26.5; // wall base and height (parapet 23 m above the avenue)
  const spec = [[4.4, 2.6, 1.8], [8.6, 2.6, 1.8], [12.8, 2.3, 1.7], [16.3, 2.3, 1.7], [19.8, 2.3, 1.7], [23.6, 1.9, 1.5]];
  const swall = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ops = rows(l, 4.3, spec, 1), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    k.mat('limestone', LS); face(a, b, base, 11.5, ops.filter(o => o.y < 11)); k.mat('brick', BUFF); face(a, b, base + 11.5, 11, ops.filter(o => o.y > 11 && o.y < 22).map(o => ({ ...o, y: o.y - 11.5 }))); k.mat('limestone', LS); face(a, b, base + 22.5, H - 22.5, ops.filter(o => o.y > 22).map(o => ({ ...o, y: o.y - 22.5 })));
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ang, () => { k.mat('limestone', LS); k.box(l + .2, .4, .4, 0, 7.8, .12); k.box(l + .7, .6, .8, 0, 18.8, .25); k.box(l + .4, .4, .5, 0, 22.9, .12);
      if (!L && l > 25) { const n = Math.round((l - 2) / 4.3), s = (l - 2) / n; for (let j = 1; j < n; j++) if (j % 9 === 0 || j % 9 === 8) k.box(1.1, 10.8, .25, -(l - 2) / 2 + s * j, 8, .12, 'bd'); } }); };
  const painted = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.mat('brick', '#a98d6b'); face(a, b, base, H - 1); if (L === 2) return;
    k.at((a[0] + b[0]) / 2, base, (a[1] + b[1]) / 2, ang, () => { k.mat('glass'); const n = Math.round((l - 2) / 4.3), s = (l - 2) / Math.max(1, n); for (let i = 0; i < n; i++) { const x = -(l - 2) / 2 + s * (i + .5); for (const [y, h, w] of spec.slice(0, 5)) k.quad([x - w / 2, y, .04], [x + w / 2, y, .04], [x + w / 2, y + h, .04], [x - w / 2, y + h, .04]); } }); };
  const zn = -11.6, zs = -152;
  // the setback over the Metro entrance: laser ground (2018) reaches z 241.2 to 241.8, so the wall stands at 241.3
  const outer = [[-162.8, zs], [-162.8, -20.9], [-133.7, -20.9], [-133.7, zn], [125.6, zn], [125.6, zs]];
  outer.forEach((a, i) => swall(a, outer[(i + 1) % outer.length]));
  const courts = [[-145.8, -120.2], [-104, -70], [-54, -27], [-11, 17], [39, 59], [83, 109]], c0 = -135, c1 = -29;
  for (const [x0, x1] of courts) { painted([x0, c0], [x1, c0]); painted([x1, c1], [x0, c1]); painted([x0, c1], [x0, c0]); painted([x1, c0], [x1, c1]); flat(x0, x1, c0, c1, x0 === -104 || x0 === 39 ? 4 : -.4, x0 === -104 ? '#d5d3cc' : '#77736b'); }
  k.mat('roof', '#8e8b84').prism(outer, 22.95, 23, { walls: false, holes: courts.map(([x0, x1]) => R4(x0, x1, c0, c1)) });
  // slate gable roofs on every range and wing
  const slate = () => k.mat('slate', '#5a5f66');
  for (const [x0, x1, z] of [[-161, 124, -20.4], [-161, 124, -143.6]]) { slate(); k.at((x0 + x1) / 2, 23, z, () => { k.rotY(Math.PI / 2); k.hip(12, x1 - x0, 4.2, { over: 0 }); }); }
  for (const [x0, x1] of [[-162, -146], [-119.5, -105], [-69, -55], [-26, -12], [18, 38], [60, 82], [110, 125]]) { slate(); k.at((x0 + x1) / 2, 23, -82, () => k.hip(Math.min(12, x1 - x0 - 2), 112, 4, { over: 0 })); }
  if (L < 2) { k.mat('limestone', LS); for (const x of [-154, -112, -62, -19, 28, 71, 117]) for (const z of [-20.4, -143.6]) k.box(5, 2.4, 3.4, x, 25, z); k.mat('paint', '#a8abad'); for (const [x, z] of [[-112, -70], [-62, -90], [28, -60], [28, -100], [71, -110]]) k.box(6, 1.8, 9, x, 24.6, z); }
  // central entrance on Independence Avenue
  k.mat('limestone', '#d8ceb6'); if (L < 2) { for (let i = 0; i < 7; i++) k.box(1.2, 11, .7, -36 + i * 5.2 + 2, 7.8, zn + .3); k.box(36, 1.4, 1.1, -18.4, 18.8, zn + .4); if (!L) k.at(-18.4, 19.2, zn + .98, () => k.text('DEPARTMENT OF AGRICULTURE', { size: .65, color: '#6d6455', spacing: .2 })); }

  // =============================== the two arched bridges over Independence Avenue
  for (const [x, z1] of [[-123.8, 21.5], [87.2, 23]]) {
    const z0 = zn, w = 5.6, len = z1 - z0, n = L ? 8 : 18, under = t => 5.4 + 2.3 * (1 - (2 * t - 1) ** 2);
    k.mat('limestone', '#dcd5c4');
    for (let i = 0; i < n; i++) { const ta = i / n, tb = (i + 1) / n, za = z0 + len * ta, zc = z0 + len * tb, ya = under(ta), yc = under(tb), a = x - w / 2, b = x + w / 2, T = 8.5;
      k.quad([b, ya, za], [b, T, za], [b, T, zc], [b, yc, zc]); k.quad([a, yc, zc], [a, T, zc], [a, T, za], [a, ya, za]); k.quad([a, ya, za], [b, ya, za], [b, yc, zc], [a, yc, zc]); }
    for (const s of [-1, 1]) { const fx = x + s * w / 2; face(s > 0 ? [fx, z1] : [fx, z0], s > 0 ? [fx, z0] : [fx, z1], 8.5, 3.7, Array.from({ length: 9 }, (_, i) => ({ x: -len / 2 + len * (i + .5) / 9, y: .7, w: 1.9, h: 2.1, reveal: .25, fill: win(1) })));
      k.mat('limestone', '#cfc7b4'); k.box(.35, .35, len, fx + s * .1, 8.45, (z0 + z1) / 2); k.box(.5, .4, len, fx + s * .15, 12.1, (z0 + z1) / 2); k.mat('limestone', '#dcd5c4'); }
    k.box(w + .4, .5, len, x, 12.45, (z0 + z1) / 2); flat(x - w / 2, x + w / 2, z0, z1, 12.97, '#8e8b84');
    k.mat('limestone', LS); k.box(w + .8, 8.6, 1, x, -1.5, z1 - .4); k.box(w + .8, 8.6, .5, x, -1.5, z0 + .2);
  }
  for (const x of [-100, -60, -20, 20, 60]) k.light(x, 0, -8, { r: 12 });
}
