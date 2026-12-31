// Founders Library, Howard University (Albert I. Cassell, opened 1939): red brick and limestone, five parts, the clock tower over the north door.
// From: photos of 2026-05-01 and 2025-10-16 (north front), 2008 (north west), the Historic American Buildings Survey set DC,WASH,236-A (north, west, south, east), 2024-09-21 (south front with the garden stair), LiDAR 2024 and the 2005-13 roof planes.
// The front faces north to the Yard; local +x is west. y = 0 is the ground at the north door. East of it stands the low terrace of the Undergraduate Library, a plain plaza from the aerial.
export const meta = { name: 'Founders Library, Howard University', x: 1350.1, z: -3643.1, y: 54.3, front: 353.3, glow: 0.22, replaces: ['b42318'], lod: [260, 900],
  info: 'Howard University’s main library, by Albert Cassell. Its clock tower has stood over the Yard since 1939.' };
const BR = '#874437', LS = '#cdc5b5', PALE = '#d8d2c4', SL = '#85827f', WH = '#e9e8e4', FR = { w: .06, tint: '#eceae4' }, B0 = -4, EAVE = 16.4, RIDGE = 20.5;
export function build(k) {
  const L = k.lod, red = () => k.mat('brick', BR), st = (c = LS) => k.mat('limestone', c), deco = f => k.keep(() => { k.solid(false); f(); });
  const line = (n, s) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * s);
  // openings: sash windows of the four heights
  const low = x => ({ x, y: 1.55, w: 1.6, h: 2.6, frame: FR, mull: [4, 4], reveal: .22 }), arch = x => ({ x, y: 5.95, w: 1.75, h: 4.4, arch: true, frame: FR, mull: [5, 5], reveal: .25 });
  const sq = x => ({ x, y: 6.3, w: 1.6, h: 3.3, frame: FR, mull: [4, 5], reveal: .22 }), top = x => ({ x, y: 12.95, w: 1.35, h: 1.95, frame: FR, mull: [3, 4], reveal: .18 });
  /** a brick wall of width w whose foot is far below the ground; ops in local heights */
  const wall = (w, h, ops, trim) => { red(); k.at(0, B0, 0, () => { const O = ops.map(o => ({ ...o, y: o.y - B0 })); k.wall(w, h - B0, O); if (L < 2) { const A = O.filter(o => o.arch), S = O.filter(o => !o.arch); st(); k.trims(A, { w: .26, d: .09, key: true }); k.trims(S.filter(o => o.h > 3), { w: .2, d: .09, head: true, key: !L }); k.trims(S.filter(o => o.h <= 3), { w: .12, d: .06 }); } }); trim?.(); };
  /** limestone corner strip with drawn joints */
  const strip = (x, w, y0, y1, d = .14) => { st(); if (L) { k.box(w, y1 - y0, d, x, y0, d / 2, 'b'); return; } st('#a79f8f').box(w, y1 - y0, d - .05, x, y0, (d - .05) / 2, 'b'); st(); const n = Math.round((y1 - y0) / .72), s = (y1 - y0) / n; for (let i = 0; i < n; i++) k.box(w, s - .045, d, x, y0 + i * s, d / 2, 'b'); };
  const band = (w, y, h, d, c) => { st(c).box(w, h, d, 0, y, d / 2, 'b'); };
  const cornice = (w, y, h, out, mod = .78) => deco(() => { st(); k.box(w, h * .42, .14, 0, y, .07, 'b'); k.box(w + .3, h * .16, out * .45, 0, y + h * .42, out * .225, 'b'); k.box(w + 2 * out * .8, h * .26, out, 0, y + h * .74, out / 2, 'b'); if (!L) { const n = Math.floor(w / mod); k.row(n, w / n, () => k.box(.26, h * .17, out * .78, 0, y + h * .575, out * .39, 'b')); } });
  const floors = w => { band(w, B0, 1.3 - B0, .1); band(w, 4.9, .5, .07); };

  /** the gable of a pavilion: pediment, round window with a scrolled stone ring */
  const gableEnd = () => { red(); k.tri([-5.7, 12.4, -.05], [5.7, 12.4, -.05], [0, 16, -.05]); if (L < 2) deco(() => { st(); k.at(0, 12.4, 0, () => k.pediment(12.9, 4, .75, { rake: .5 })); red(); k.poly([[-4.6, 12.8, .25], [4.6, 12.8, .25], [0, 15.35, .25]]);
        k.at(0, 13.75, .27, () => { k.rotX(Math.PI / 2); k.mat('glass').cylinder(.42, .04, { seg: 20 }); st(PALE); k.lathe([[.72, 0], [.72, .12], [.42, .12]], { seg: 24, smooth: false }); }); st(PALE); for (const e of [1, -1]) { k.box(.9, .22, .1, e * 1.15, 13.4, .3); k.limb([e * 1.6, 13.5, .3], [e * 2.15, 13.05, .3], .16, .13, 8); k.limb([e * .6, 14.2, .3], [e * 1.25, 13.62, .3], .13, .13, 8); } }); };

  // ---- main block, north side: five bays each side of the tower
  for (const s of [1, -1]) k.at(s * 13.75, 0, 15, () => { const X = line(5, 3.2).map(x => x - s * .35); wall(17.2, EAVE, [...X.map(low), ...X.map(arch), ...X.map(top)], () => { floors(17.2); cornice(17.2, 11, 1.4, .75); cornice(17.2, 15.4, 1, .45, 99); strip(s * 7.95, 1.1, 1.3, 15.4); }); });
  // roof of the north range with its stone gable ends and the chimneys in pairs
  for (const s of [1, -1]) { k.mat('slate', SL); const a = s * 5, b = s * 21.2, q = (y0, z0, y1, z1) => s > 0 ? k.quad([a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1]) : k.quad([b, y0, z0], [a, y0, z0], [a, y1, z1], [b, y1, z1]); q(EAVE, 15.4, RIDGE, 10.2); q(RIDGE, 10.2, 15.9, 5);
    k.at(s * 21.75, 0, 0, () => { red(); k.box(1.1, 4, 10.2, 0, 12.4, 10); st(); const p = [[15.35, 16.3], [15.35, 17.6], [13.1, 18.6], [12.4, 19.1], [8, 19.1], [7.2, 18.6], [5, 17], [5, 16.3]]; for (const x of [.56, -.56]) k.poly((x > 0 ? p : p.slice().reverse()).map(([z, y]) => [x, y, z])); for (let i = 1; i < p.length - 2; i++) k.quad([-.56, p[i][1], p[i][0]], [.56, p[i][1], p[i][0]], [.56, p[i + 1][1], p[i + 1][0]], [-.56, p[i + 1][1], p[i + 1][0]]); k.quad([-.56, 16.3, 15.35], [.56, 16.3, 15.35], [.56, 17.6, 15.35], [-.56, 17.6, 15.35]);
      red(); for (const z of [12, 7.6]) { k.box(1.25, 3.2, 1.6, 0, 19, z); if (L < 2) { st('#7a4338').box(1.45, .22, 1.8, 0, 21.7, z); red(); } } }); }

  // ---- pavilions with a pediment to the north
  for (const s of [1, -1]) k.at(s * 28, 0, 0, () => {
    k.at(0, 0, 16.6, () => { const X = [-1.97, 1.97]; wall(11.4, 12.4, [...X.map(low), ...X.map(sq)], () => { floors(11.4); strip(-5.15, 1.1, 1.3, 11); strip(5.15, 1.1, 1.3, 11); cornice(11.4, 11, 1.4, .75); });
      gableEnd(); });
    // the return walls towards the main front, in stone
    st().box(.16, 15.6, 1.75, -s * 5.68, B0, 15.75, 'd');
    k.mat('slate', SL); k.quad([5.9, 12.3, 16.6], [5.9, 12.3, -17.3], [0, 16, -17.3], [0, 16, 16.6]); k.quad([-5.9, 12.3, -17.3], [-5.9, 12.3, 16.6], [0, 16, 16.6], [0, 16, -17.3]); });

  // ---- tower
  k.at(0, 0, 10.4, () => {
    k.at(0, 0, 4.9, () => { const D = [{ x: 0, y: .75, w: 2.0, h: 3.9, arch: true, reveal: .9, fill: 'door', tint: '#a9b0b1', frame: { mat: 'paint', tint: '#b9bfbf', w: .08 }, mull: [2, 2] }], P = [{ x: 0, y: 6.1, w: 2.1, h: 4.6, arch: true, frame: FR, mull: [6, 6], reveal: .3 }], T = [-1.55, 0, 1.55].map((x, i) => ({ x, y: 12.95, w: i === 1 ? 1.45 : .85, h: 2.15, frame: FR, mull: i === 1 ? [4, 4] : [2, 4], reveal: .18 }));
      red(); k.at(0, B0, 0, () => k.wall(10.4, EAVE - B0, [...D, ...P, ...T].map(o => ({ ...o, y: o.y - B0 })))); if (L < 2) { st(); k.trims(T, { w: .12, d: .06 }); k.trims(P, { w: .5, d: .22, key: true, sill: false }); }
      st().box(3.6, .75 - B0, .1, -3.4, B0, .05, 'b').box(3.6, .75 - B0, .1, 3.4, B0, .05, 'b'); strip(-4.7, .95, 1.3, 11); strip(4.7, .95, 1.3, 11); strip(-4.7, .95, 12.4, 15.4); strip(4.7, .95, 12.4, 15.4); cornice(10.4, 11, 1.4, .8); cornice(10.4, 15.4, 1, .4, 99);
      // stone door case: two pairs of columns, the name in the frieze, and above it the arched window between two narrow lights
      st(PALE); for (const e of [1, -1]) { k.box(1.35, 5.1 - B0, .28, e * 1.75, B0, .14, 'b'); if (L < 2) for (const q of [1.45, 2.15]) k.at(e * q, .5, .5, () => k.column({ h: 4.6, r: .24, order: 'corinthian', flutes: false })); k.box(1.5, .5 - B0, .95, e * 1.8, B0, .47, 'b'); }
      k.box(5, .95, .9, 0, 5.1, .45, 'b'); k.box(5.6, .22, 1.25, 0, 5.98, .62, 'b'); k.box(1.5, .75, .28, 0, 4.4, .14, 'b'); if (!L) { k.at(0, 5.55, .91, () => k.text('The Founders Library', { size: .23, color: '#5a5f56', spacing: .03 })); for (const e of [1, -1]) k.box(.55, .4, .04, e * 2, 5.38, .92, 'b'); }
      if (L < 2) for (const e of [1, -1]) { st(PALE); k.box(.35, 3.2, .26, e * 1.3, 6.2, .13, 'b'); k.box(.35, 3.2, .26, e * 2.3, 6.2, .13, 'b'); k.box(1.5, .35, .42, e * 1.8, 9.4, .21, 'b'); k.box(.7, .3, .24, e * 1.8, 6.2, .12, 'b'); k.mat('glass').box(.66, 2.9, .06, e * 1.8, 6.5, .03, 'b'); if (!L) { k.mat('paint', WH); for (const y of [7.2, 7.9, 8.6]) k.box(.66, .05, .09, e * 1.8, y, .04, 'b'); } }
      st('#b9b4aa'); k.steps(3.6, 5, .15, .34); k.box(3.6, .78 - B0, .1, 0, B0, -.02); });
    // brick stage
    k.sides(9.8, 10, (i, w) => { red(); k.at(0, EAVE, 0, () => k.wall(w, 7.6, i % 2 ? [{ x: 0, y: 2.7, w: 1.3, h: 2.8, frame: FR, mull: [4, 5], reveal: .2 }] : [{ x: 0, y: 2.7, w: 1.3, h: 2.8, frame: FR, mull: [4, 5], reveal: .2 }])); if (L < 2) { for (const x of [-w / 2 + .3, -2.3, 2.3, w / 2 - .3]) { red(); k.box(.6, 6, .12, x, EAVE, .06, 'b'); } st(); k.trims([{ x: 0, y: EAVE + 2.7, w: 1.3, h: 2.8 }], { w: .32, d: .12 }); k.box(1.94, .75, .1, 0, EAVE + 1.95, .05, 'b'); } band(w + .3, 18.1, .5, .15); band(w + .3, EAVE - .02, .3, .2); band(w + .24, 22.4, .75, .16); band(w + .7, 23.15, .85, .4); });
    st().box(9.7, .1, 9.9, 0, 23.9); deco(() => { if (L < 2) for (const x of [-1, 1]) for (const z of [-1, 1]) k.at(x * 4.5, 24, z * 4.6, () => { st(); k.box(.5, .35, .5); k.lathe([[.12, .35], [.3, .7], [.3, .95], [.12, 1.1], [.16, 1.25], [0, 1.55]], { seg: 10 }); }); });
    // stone clock stage
    k.sides(6, 6.1, (i, w) => { st(); k.box(w, 7.3, .3, 0, 24, -.15, 'b'); band(w + .5, 24, .7, .25); band(w + .24, 24.7, .3, .12); if (L < 2) { for (const e of [1, -1]) { st().box(.62, 5, .14, e * (w / 2 - .31), 25, .07, 'b'); k.box(.42, 5, .1, e * (w / 2 - 1.05), 25, .05, 'b'); } }
      band(w + .2, 30, .35, .18); deco(() => { if (!L) { st(); k.row(12, w / 12, () => k.box(.2, .2, .34, 0, 30.35, .17, 'b')); } }); band(w + 1, 30.55, .5, .5);
      deco(() => k.at(0, 27.4, .02, () => { k.rotX(Math.PI / 2); st(PALE); k.lathe([[1.75, 0], [1.75, .08], [1.42, .12]], { seg: 36, smooth: false }); k.mat('paint', '#e6ecef'); k.lathe([[1.42, .06], [0, .06]], { seg: 36 }); k.rotX(-Math.PI / 2); k.mat('paint', '#1c2226'); if (!L) for (let h = 0; h < 12; h++) { k.push().rotZ(-h * Math.PI / 6); const n = [3, 1, 2, 3, 3, 2, 3, 4, 5, 3, 2, 3][h]; for (let q = 0; q < Math.min(3, n); q++) k.box(.06, .34, .02, (q - (Math.min(3, n) - 1) / 2) * .11, .9, .08, 'b'); k.pop(); }
        if (L < 2) { k.push().rotZ(Math.PI * .5 + .13); k.box(.09, .95, .03, 0, 0, .1, 'b'); k.pop(); k.push().rotZ(.06); k.box(.13, .75, .03, 0, 0, .11, 'b'); k.pop(); } })); });
    st().box(6.6, .12, 6.7, 0, 30.98); k.at(0, 31.05, 0, () => { st(); if (L < 2) k.balustrade([[-3.1, -3.15], [3.1, -3.15], [3.1, 3.15], [-3.1, 3.15]], { h: 1.05, closed: true, pier: 3.1, gap: .26, t: .2 }); else k.sides(6.2, 6.3, (i, w) => k.box(w, 1.05, .2)); if (L < 2) for (const x of [-1, 1]) for (const z of [-1, 1]) k.at(x * 3.1, 1.05, z * 3.15, () => k.lathe([[.1, 0], [.24, .3], [.24, .5], [.1, .62], [0, .95]], { seg: 10 })); });
    // white octagonal lantern, green copper cap, cupola and spire
    const oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [Math.sin(a) * r / Math.cos(Math.PI / 8), Math.cos(a) * r / Math.cos(Math.PI / 8)]; });
    k.mat('paint', WH); k.prism(oct(2.2), 31, 32.6); if (L > 1) k.prism(oct(1.95), 32.6, 38); else { k.at(0, 32.6, 0, () => k.ring(8, 1.95, () => k.wall(1.62, 5, [{ x: 0, y: .6, w: .86, h: 3.5, arch: true, reveal: .25, fill: 'dark', tint: '#8d9596' }]), { start: 0 })); }
    k.at(0, 0, 0, () => { k.mat('paint', WH); if (L < 2) { const O = oct(1.95); if (L) k.prism(O, 32.6, 32.7); k.push().move(0, 32.6, 0); k.sweep([[.02, 4.55], [.12, 4.6], [.12, 4.85], [.34, 5.05], [.34, 5.25], [.05, 5.4]], O); k.prism(O, 5.2, 5.38, { walls: false }); k.pop(); } });
    k.mat('copper', '#5f8f7c'); k.lathe([[1.8, 37.9], [1.72, 38.5], [1.4, 39.3], [.95, 39.9], [.75, 40.2]], { seg: 24 }); k.mat('paint', WH); k.lathe([[.85, 40.1], [.85, 40.45], [.62, 40.5]], { seg: 16 }); if (L < 2) { k.mat('paint', '#7f8a8c').cylinder(.4, 1.6, { y: 40.4, seg: 10 }); k.mat('paint', WH); k.ring(8, .55, () => k.box(.16, 1.5, .16, 0, 40.45)); } else k.cylinder(.55, 1.6, { y: 40.4, seg: 8 }); k.lathe([[.78, 41.9], [.78, 42.1], [.55, 42.5], [.24, 43], [.1, 43.2]], { seg: 16 });
    k.mat('bronze', '#6d6552').solid(false); k.lathe([[.17, 43], [.05, 48.2], [0, 49.2]], { seg: 8 }); if (L < 2) { k.ellipsoid(.22, .22, .22, { y: 45.6, seg: 10 }); k.box(1.1, .05, .05, 0, 47.4); k.box(.05, .3, .3, .5, 47.3); } k.solid(true);
  });

  // ---- west and east sides: nine windows on two floors, in the west a door with columns in the fourth bay from the north
  for (const s of [1, -1]) k.at(s * 33.75, 0, -.35, s * Math.PI / 2, () => { const D = 33.9, X = line(9, 3.55), door = s > 0 ? 3 : -1, lo = X.map((x, i) => i === door ? { x, y: .55, w: 1.75, h: 3.1, fill: 'door', tint: '#d6d6d0', frame: { mat: 'paint', tint: '#c2c3be', w: .08 }, reveal: .3 } : low(x));
    wall(D, 12.4, [...lo.filter((_, i) => i !== door), ...X.map(sq)], () => { strip(-D / 2 + .55, 1.1, 1.3, 11); strip(D / 2 - .55, 1.1, 1.3, 11); band(D, 4.9, .5, .07); cornice(D, 11, 1.4, .75);
      if (s < 0) band(D, B0, 1.3 - B0, .1); else { st(); for (const [a, b] of [[-D / 2, X[3] - 1.9], [X[3] + 1.9, D / 2]]) k.box(b - a, 1.3 - B0, .1, (a + b) / 2, B0, .05, 'b'); } });
    if (s > 0) k.at(X[3], 0, 0, () => { st(PALE).box(4.3, 4.35 - B0, .16, 0, B0, .08, 'b'); k.mat('paint', '#e2e1db').box(1.75, 3.1, .06, 0, .55, .18, 'b'); if (L < 2) { k.mat('paint', '#b9bab4'); for (const y of [.75, 1.75]) for (const e of [1, -1]) k.box(.62, .8, .03, e * .42, y, .215, 'b'); k.mat('glass').box(1.4, .35, .04, 0, 3.15, .22, 'b'); for (const e of [1, -1]) { st(PALE); k.at(e * 1.5, .5, .95, () => k.column({ h: 3.75, r: .24, order: 'ionic', flutes: false })); } }
      st(PALE).box(4.3, .65, 1.4, 0, 4.25, .7, 'b'); k.at(0, 4.9, 0, () => k.pediment(4.7, 1.1, 1.5, { rake: .22 })); k.mat('slate', SL); k.quad([-2.35, 4.9, 0], [-2.35, 4.9, 1.5], [0, 6, 1.5], [0, 6, 0]); k.quad([2.35, 4.9, 1.5], [2.35, 4.9, 0], [0, 6, 0], [0, 6, 1.5]); st('#b9b4aa').box(4.6, .55 - B0, 1.7, 0, B0, .85, 'b'); k.at(0, -.35, 1.7, () => k.steps(4.6, 6, .15, .34)); }); });

  // ---- south side: a five bay centre with a pediment, six bays and dormers on each side, pavilions as on the north
  k.at(-.5, 0, 0, () => {
    k.at(0, 0, -19.45, Math.PI, () => { const X = line(5, 2.8), W = 15.8; wall(W, 12.4, [...X.filter((_, i) => i !== 2).map(low), ...X.map(sq)], () => { band(W, B0, 1.3 - B0, .1); band(W, 4.9, .5, .07); strip(-W / 2 + .55, 1.1, 1.3, 11); strip(W / 2 - .55, 1.1, 1.3, 11); cornice(W, 11, 1.4, .8); });
      st(PALE).box(3.1, 4.9 - B0, .22, 0, B0, .11, 'b'); k.mat('paint', '#dcdbd4').box(1.9, 2.9, .06, 0, .9, .24, 'b'); st(PALE); if (L < 2) { k.box(3.5, .3, .6, 0, 4.7, .3, 'b'); k.at(0, 5, 0, () => { for (let i = 0; i < 8; i++) { const f = t => [-1.75 + 3.5 * t, .85 * (1 - (2 * t - 1) ** 2)], a = f(i / 8), b = f((i + 1) / 8); k.quad([a[0], 0, .4], [b[0], 0, .4], [b[0], b[1], .4], [a[0], a[1], .4]); k.quad([a[0], a[1], .4], [b[0], b[1], .4], [b[0], b[1], 0], [a[0], a[1], 0]); } }); }
      st(); k.at(0, 12.4, -.1, () => k.pediment(17.2, 4.4, .95, { rake: .55 })); if (L < 2) { st(PALE); k.at(0, 13.1, .3, () => { k.ellipsoid(.75, .95, .2, { y: .95, seg: 14 }); for (const e of [1, -1]) { k.limb([e * .9, .5, 0], [e * 2.4, .35, 0], .2, .14, 8); k.limb([e * 1, 1.2, 0], [e * 2, .8, 0], .16, .12, 8); } }); }
      k.mat('slate', SL); k.quad([-8.6, 12.45, .85], [0, 16.8, .85], [0, 16.8, -.5], [-8.6, 12.45, -.5]); k.quad([0, 16.8, .85], [8.6, 12.45, .85], [8.6, 12.45, -.5], [0, 16.8, -.5]); });
    // the brick block behind the pediment
    red(); k.box(15.7, 4.6, 9, 0, 12.4, -14.6, 'd'); st(); k.box(16, .3, 9.3, 0, 17, -14.6); for (const e of [1, -1]) k.box(1, 4.6, .16, e * 7.4, 12.4, -19.15); });
  for (const s of [1, -1]) k.at(s > 0 ? 14.85 : -15.35, 0, -16.3, Math.PI, () => { const W = s > 0 ? 14.9 : 13.9, X = line(6, 2.42); wall(W, 12.4, [...X.map(low), ...X.map(sq)], () => { band(W, B0, 1.3 - B0, .1); band(W, 4.9, .5, .07); cornice(W, 11, 1.4, .75); });
    // slate slope up to the flat roof
    k.mat('slate', SL); k.quad([-W / 2, 12.4, .2], [W / 2, 12.4, .2], [W / 2, 16, -5.2], [-W / 2, 16, -5.2]);
    if (L < 2) for (const x of X) k.at(x, 12.9, -.75, () => { k.mat('paint', WH).box(1.25, 1.75, 1.9, 0, 0, -.95, 'd'); k.mat('glass').box(.85, 1.25, .04, 0, .3, .02, 'b'); k.mat('paint', WH); if (!L) { k.box(.05, 1.25, .05, 0, .3, .04, 'b'); k.box(.85, .05, .05, 0, .9, .04, 'b'); } k.mat('slate', SL); k.quad([-.75, 1.72, .12], [0, 2.2, .12], [0, 2.2, -2.7], [-.75, 1.72, -2.1]); k.quad([0, 2.2, .12], [.75, 1.72, .12], [.75, 1.72, -2.1], [0, 2.2, -2.7]); k.mat('paint', WH).poly([[-.7, 1.72, .08], [.7, 1.72, .08], [0, 2.15, .08]]); }); });
  for (const s of [1, -1]) k.at(s * 28, 0, -17.3, Math.PI, () => { const X = [-1.97, 1.97]; wall(11.4, 12.4, [...X.map(low), ...X.map(sq)], () => { floors(11.4); strip(-5.15, 1.1, 1.3, 11); strip(5.15, 1.1, 1.3, 11); cornice(11.4, 11, 1.4, .75); }); gableEnd(); });
  for (const s of [1, -1]) { st(); k.box(.16, 15, 1.1, s * 22.25, B0, -16.85, 'd'); }

  // ---- roof: a flat deck with two light wells, the lift house, a fan
  k.mat('roof', '#cfccc4'); k.prism([[-28, 11.2], [28, 11.2], [28, -11.6], [-28, -11.6]], 12, 15.98, { walls: false, holes: [[[-18.9, -2.6], [-7, -2.6], [-7, -6.6], [-18.9, -6.6]], [[7, -2.6], [18.9, -2.6], [18.9, -6.6], [7, -6.6]]] });
  for (const s of [1, -1]) k.at(s * 12.95, 0, -4.6, () => { red(); for (const [w, z, a] of [[11.9, -2, 0], [11.9, 2, Math.PI]]) k.at(0, 9, z, a, () => k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, 7, 0], [-w / 2, 7, 0])); for (const e of [1, -1]) k.at(e * 5.95, 9, 0, -e * Math.PI / 2, () => k.quad([-2, 0, 0], [2, 0, 0], [2, 7, 0], [-2, 7, 0])); k.mat('roof', '#5c5a57'); k.quad([-5.95, 11, 2], [5.95, 11, 2], [5.95, 11, -2], [-5.95, 11, -2]); });
  if (L < 2) { k.mat('seam', '#8b8f90'); k.box(3, 2.6, 3, .3, 16, -2.6); red(); k.box(6.2, 3.6, 3, -1, 16, -9.6); }

  // ---- garden stair and fountain on the south slope (photo of 2024-09-21 and the 2025 aerial): brick walls, limestone copings, an arched niche over a pool
  k.at(0, .12, 0, Math.PI, () => { const RB = '#7d4236', bk = () => k.mat('brick', RB), cope = (x, y0, z0, y1, z1, w = .55) => { const a = Math.atan2(y0 - y1, z1 - z0), l = Math.hypot(y0 - y1, z1 - z0); k.push().move(x, y0, z0).rotX(a); st().box(w, .22, l, 0, .3, l / 2); bk().box(w * .7, 1.7, l, 0, -1.4, l / 2, 'u'); k.pop(); };
    k.mat('paver', '#7c4f44'); k.box(5.6, 5, 3.4, 0, -6.55, 22.2, 'd'); k.at(0, -4.8, 24, () => k.steps(5.2, 22, .148, .43)); for (const e of [1, -1]) cope(e * 2.85, -1.4, 23.8, -4.65, 33.6);
    k.mat('paver', '#875a4e').box(15.2, 4.2, 4, 0, -9, 35.4, 'd'); bk(); k.at(0, -8.6, 37.42, () => k.wall(8.6, 3.8, [{ x: 0, y: 1.75, w: 3.1, h: 1.75, arch: true, reveal: .7, fill: 'dark', tint: '#a9adad' }])); if (L < 2) { st(); k.box(.42, .75, .1, 0, -5.12, 37.47, 'b'); k.box(8.6, .16, .1, 0, -4.8, 37.47, 'b'); }
    bk(); for (const e of [1, -1]) k.box(1.9, 1, .4, e * 3.35, -4.8, 37.2); st(); for (const e of [1, -1]) k.box(2, .18, .55, e * 3.35, -3.8, 37.2); if (L < 2) { k.at(0, -4.8, 37.2, () => k.balustrade([[-2.4, 0], [2.4, 0]], { h: 1, pier: 4.8, gap: .42, t: .26 })); for (const x of [-4.2, 4.2, -2.6, 2.6]) k.at(x, -3.62, 37.2, () => k.lathe([[.14, 0], [.12, .12], [.38, .42], [.46, .5], [.4, .52], [0, .45]], { seg: 12 })); }
    for (const e of [1, -1]) { k.mat('paver', '#7c4f44'); k.at(e * 6, -7.86, 37.4, () => k.steps(3, 20, .153, .33)); bk().box(3, 1.6, 5.6, e * 6, -9, 40.2, 'ud'); for (const x of [4.4, 7.65]) cope(e * x, -4.7, 37.4, -7.7, 44); }
    st('#d3cfc6'); const pool = [[-3.7, 37.6], [3.7, 37.6], [3.7, 40.2], [2.6, 41], [-2.6, 41], [-3.7, 40.2]]; k.sweep([[0, -8.4], [0, -6.6], [-.4, -6.6], [-.4, -8.4]], pool); k.mat('water', '#4d6a68'); k.prism(pool, -8, -6.85, { walls: false }); st('#c9ccca'); if (L < 2) k.at(0, -7, 38.1, () => { k.box(3, .75, 1.1); k.mat('copper', '#6fa391').ellipsoid(.55, .16, .4, { y: .85, seg: 14 }); k.limb([0, .9, 0], [.05, 1.45, 0], .1, .05, 8); }); });

  // ---- the terrace over the Undergraduate Library: a brick plaza a metre above the front, its walls without detail
  const T = [[-35.6, 16.2], [-89.2, 16.2], [-89.2, -44.1], [-70.9, -44.1], [-70.9, -35.7], [-36.1, -35.7], [-36.1, -17.2], [-34, -17.2], [-34, 16.2]];
  k.mat('brick', '#7c4b40'); k.prism(T, -10, .98, { top: false }); k.mat('paver', '#875a4e'); k.prism(T, .9, .98, { walls: false }); if (L < 2) { k.mat('brick', '#7c4b40'); k.sweep([[0, .9], [0, 2], [-.35, 2], [-.35, .98]], T.slice(0, 7), { closed: false }); st(); k.sweep([[.06, 2], [.06, 2.12], [-.41, 2.12], [-.41, 2]], T.slice(0, 7), { closed: false }); k.mat('concrete', '#c9c7c0').box(3.3, 3.4, 8.7, -69.2, .98, 2.8); }
}
