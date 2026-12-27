import { Kit } from '../src/kit/kit.mjs';
export const meta = {
  name: 'National Gallery of Art, West Building', x: 1330.1, z: -201.4, front: 179.1, y: 4.14, glow: 0.28, lod: [220, 800],
  replaces: ['b1354', 'b1355', 'b1356', 'b1360', 'b1361', 'b1364', 'b1366', 'b1368', 'b1398', 'b1416', 'b1418', 'b1419', 'b1420', 'b1906', 'b1907'],
  clear: [[-121, 27.5], [-101, 28], [-101, 56], [-56, 56], [-35, 56], [-35, 29], [-23.5, 29], [-23.5, 58], [-33, 58], [-33, 69], [33, 69], [33, 58], [23.5, 58], [23.5, 29], [35, 29], [35, 56], [56, 56], [101, 56], [121, 45], [126, 9], [126, -9], [121, -28], [101, -28], [100, -48], [54, -48], [54, -28], [19, -28], [19, -41], [-19, -41], [-19, -28], [-54, -28], [-54, -48], [-100, -48], [-101, -28], [-121, -28], [-126, -9], [-126, 9]],
  info: 'John Russell Pope\'s marble gallery, given to the nation by Andrew Mellon and opened in 1941, was the largest marble building in the world when it was finished.',
};
const LO = '#cebfb1', M = '#d9ccbe', HI = '#e2d7ca', PINK = '#cbb1a4', GLASS = '#a3b5b0', FL = 5.0;

export function build(k) {
  const L = k.lod, G = -1.0;
  const seg = (p, q, fn) => k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), () => fn(Math.hypot(q[0] - p[0], q[1] - p[1])));
  // wing outlines, walked with the outside on the right hand of travel so that sweeps face outwards
  const half = [[17.2, 26.4], [54.9, 26.4], [54.9, 46.8], [99.5, 46.8], [99.5, 26.4], [119.9, 26.4], [119.9, -26.6], [99.4, -26.6], [99.4, -46.6], [54.8, -46.6], [54.8, -26.6], [17.2, -26.6]], west = half.map(p => [-p[0], p[1]]).reverse();
  const kinds = ['wing', 'ret', 'pav', 'ret', 'short', 'end', 'short', 'ret', 'pav', 'ret', 'wing'];
  const full = [...half.slice(0, 12), ...west.slice(0, 12)];

  if (L === 2) { k.mat('marble', M); k.prism(full, -3, 19.3, { top: false }); k.sweep([[0, 17.0], [.8, 18.0], [.8, 18.3], [0, 18.4]], full); }
  else for (const [P, K] of [[half, kinds], [west, [...kinds].reverse()]]) {
    // continuous courses: plinth, double belt, architrave, main cornice, attic coping
    k.mat('marble', LO).sweep([[.42, -3], [.42, -.1], [.3, .05], [.16, .15]], P, { closed: false });
    k.mat('marble', HI).sweep([[.16, 5.1], [.30, 5.2], [.34, 5.5], [.2, 5.58], [.1, 5.62], [.1, 6.15], [.24, 6.22], [.24, 6.42], [0, 6.52]], P, { closed: false });
    k.sweep([[0, 15.1], [.22, 15.2], [.22, 15.75], [.28, 15.78], [.28, 16.05], [.4, 16.15], [.4, 16.28], [.12, 16.34], [.12, 17.1], [.3, 17.2], [.3, 17.4], [.86, 17.5], [.88, 17.85], [1.05, 18.15], [1.05, 18.26], [.02, 18.36]], P, { closed: false });
    k.sweep([[-.02, 18.3], [-.02, 19.0], [.14, 19.08], [.14, 19.32], [-.6, 19.36], [-.6, 16.5]], P, { closed: false });
    if (!L) k.keep(() => { k.solid(false).mat('marble', HI); for (let i = 0; i < P.length - 1; i++) seg(P[i], P[i + 1], l => { const n = Math.floor(l / .42); for (let j = 0; j < n; j++) k.box(.22, .17, .22, (j - (n - 1) / 2) * .42, 17.23, .4, 'bu'); }); });
    for (let i = 0; i < P.length - 1; i++) seg(P[i], P[i + 1], l => face(l, K[i], i));
  }
  function sunk(d = .12, tint = M) { return { reveal: d, fill: (kk, o) => k.mat('marble', tint).quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]) }; }
  function rosettes(kk, o) { // blind window: moulded slab with a column of five pierced rosettes
    k.mat('marble', LO).quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); if (L) return; const q = .42, y0 = (o.h - 5 * q) / 2 + .08; k.solid(false);
    for (const [w, h, d] of [[1.26, 2.9, .05], [.78, 2.5, .09]]) { k.mat('marble', M).both(w / 2 - .035, () => k.box(.07, h, d, 0, (o.h - h) / 2 + .02, d / 2, 'bud')); for (const y of [(o.h - h) / 2 + .02, (o.h + h) / 2 - .05]) k.box(w, .07, d, 0, y, d / 2, 'blr'); }
    k.mat('paint', '#2b2825').quad([-q / 2, y0, .02], [q / 2, y0, .02], [q / 2, y0 + 5 * q, .02], [-q / 2, y0 + 5 * q, .02]); k.mat('marble', M); for (let i = 0; i <= 5; i++) k.box(q, .05, .06, 0, y0 + i * q - .025, .05, 'blr');
    for (let i = 0; i < 5; i++) k.at(0, y0 + (i + .5) * q, .05, () => { for (const a of [0, 1, -1]) k.at(0, 0, 0, () => { k.rotZ(a * Math.PI / 4); k.box(.055, q * (a ? 1.32 : 1), .05, 0, -q * (a ? .66 : .5), 0, 'bud'); }); k.rotX(Math.PI / 2); k.lathe([[.085, 0], [.085, .05], [0, .06]], { seg: 8 }); }); k.solid(true); }
  function grille(kk, o) { k.mat('paint', '#26221f').quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); if (L) return; k.mat('marble', LO).solid(false); const n = 3, s = o.w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const a of [1, -1]) k.at((i + .5) * s - o.w / 2, (j + .5) * s * o.h / o.w, .06, () => { k.rotZ(a * Math.PI / 4); k.box(s * 1.41, .07, .08, 0, -.035, 0, 'b'); }); k.solid(true); }
  function bronze(kk, o) { // pierced bronze screen with the door frame below
    const w = o.w, h = o.h, dh = Math.min(3.9, h * .5), dw = Math.min(2.5, w * .62); k.mat('paint', '#15161a').quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]); k.mat('bronze', '#4a3b2f'); k.both(w / 2 - .09, () => k.box(.18, h, .16, 0, 0, .08, 'b')); k.box(w, .2, .16, 0, h - .2, .08, 'b'); k.solid(false);
    if (!L) { const nx = Math.round(w / .62), ny = Math.round((h - dh) / .3); for (let i = 1; i < nx; i++) k.box(.05, h - dh, .1, -w / 2 + w * i / nx, dh, .07, 'b'); for (let j = 1; j < ny; j++) { k.box(w, .06, .06, 0, dh + (h - dh) * j / ny, .05, 'b'); if (j < ny - 1) for (let i = 0; i < nx * 2; i++) k.box(.045, .16, .05, -w / 2 + w * (i + (j % 2 ? .5 : 0)) / (nx * 2), dh + (h - dh) * j / ny + .06, .05, 'bud'); } }
    k.solid(true); k.both((w + dw) / 4 + .1, () => { k.box((w - dw) / 2, dh, .12, 0, 0, .06, 'b'); if (!L) k.keep(() => k.mat('bronze', '#2f251d').box((w - dw) / 2 - .35, dh - 1.0, .02, 0, .4, .13, 'b')); }); k.mat('bronze', '#5f4739').box(dw + .1, dh + .12, .22, 0, 0, .11, 'b'); k.box(dw + .5, .24, .4, 0, dh + .1, .2, 'b'); k.mat('bronze', '#7f5d4b').box(dw - .56, dh - .4, .02, 0, .02, .235, 'b'); if (!L) { k.mat('bronze', '#4a3428').solid(false).box(.03, dh - 1.25, .03, 0, .02, .25, 'b'); k.box(dw - .56, .04, .03, 0, dh - 1.25, .25, 'b'); k.mat('gold').both(.12, () => k.box(.04, .4, .06, 0, 1.0, .28)); k.solid(true); } }
  function hood(x, y, w, s = 1) { k.mat('marble', HI).solid(false); k.box(w, .16 * s, .34 * s, x, y, .17 * s, 'b'); k.box(w + .24 * s, .2 * s, .5 * s, x, y + .16 * s, .25 * s, 'b'); k.box(w + .06, .5 * s, .06, x, y - .5 * s, .03, 'b'); k.solid(true); }
  function face(l, kind, idx) {
    const w0 = -3, base = [], up = [], hoods = [], strips = [];
    const niche = x => { up.push({ x, y: 7.0 - 6.4, w: 1.5, h: 3.2, reveal: .38, fill: rosettes }); up.push({ x, y: 12.7 - 6.4, w: 2.6, h: 1.8, ...sunk(.1) }); hoods.push([x, 10.75, 2.5]); }, panel = (x, w, y = 12.9, h = 1.5) => up.push({ x, y: y - 6.4, w, h, ...sunk(.1) }), gr = x => base.push({ x, y: 1.3 - w0, w: 1.4, h: 1.4, reveal: .3, fill: grille });
    let door = null;
    if (kind === 'wing') { const s = l / 4; for (let i = 0; i < 4; i++) { const x = (i - 1.5) * s; niche(x); gr(x); } for (let i = 0; i <= 4; i++) strips.push([Math.max(-l / 2 + .75, Math.min(l / 2 - .75, (i - 2) * s)), 1.3]); }
    else if (kind === 'pav') { for (const s of [1, -1]) { niche(s * (l / 2 - 4.3)); gr(s * (l / 2 - 4.3)); strips.push([s * (l / 2 - .85), 1.7], [s * (l / 2 - 7.75), 1.7]); } panel(0, 21, 13.0, 1.3); for (const x of [-9, 0, 9]) { up.push({ x, y: .7, w: 6.6, h: 5.2, ...sunk(.1) }); gr(x); } }
    else if (kind === 'ret') { niche(0); gr(0); for (const s of [1, -1]) { strips.push([s * (l / 2 - .85), 1.7]); panel(s * 6, 4.4); up.push({ x: s * 6, y: .7, w: 4.4, h: 5.0, ...sunk(.1) }); } }
    else if (kind === 'short') { niche(0); for (const s of [1, -1]) strips.push([s * (l / 2 - .85), 1.7], [s * 3.4, 1.4]); gr(0); }
    else { for (const s of [1, -1]) { niche(s * 22.2); strips.push([s * 25.6, 1.7], [s * 18.8, 1.7]); gr(s * 8.7); } panel(0, 23, 13.3, 1.3); door = { x: 0, w: 4.1, b: .55, t: 9.4 }; }
    k.mat('marble', LO).at(0, w0, .16, 0, () => k.wall(l + .32, 5.1 - w0, door ? [...base, { x: 0, y: door.b - w0, w: door.w, h: 5.1 - door.b - .01, fill: 'void', reveal: .9 }] : base));
    k.mat('marble', M).at(0, 6.4, 0, 0, () => k.wall(l, 15.2 - 6.4, door ? [...up, { x: 0, y: .01, w: door.w, h: door.t - 6.4, fill: 'void', reveal: .74 }] : up)); k.quad([-l / 2, 5.0, 0], [l / 2, 5.0, 0], [l / 2, 6.45, 0], [-l / 2, 6.45, 0]);
    k.solid(false); for (const [x, w] of strips) { k.mat('marble', HI).box(w, 8.75, .16, x, 6.4, .08, 'bud'); k.box(w + .16, .3, .24, x, 14.85, .12, 'b'); k.box(w + .16, .3, .24, x, 6.42, .12, 'b'); } for (const h of hoods) hood(...h); for (const [x] of hoods) { k.mat('marble', HI).both(0, s => k.box(.24, 3.4, .1, x + s * .9, 6.95, .05, 'b')); k.box(2.3, .18, .2, x, 6.78, .1, 'b'); } k.solid(true);
    if (door) { // 4th and 7th Street doors
      k.mat('marble', HI); k.both(2.7, () => k.box(1.3, 9.6, .78, 0, .5, .39, 'b')); k.box(6.7, 1.1, .78, 0, door.t, .39, 'b'); k.box(7.4, .3, 1.15, 0, 11.3, .57, 'b'); k.box(7.8, .28, 1.4, 0, 11.6, .7, 'b'); k.box(6.7, .8, .3, 0, 10.5, .15, 'b'); k.both(3.35, () => { k.box(.42, 1.5, .4, 0, 9.8, .94); k.box(.36, .5, .2, 0, 9.3, .86); });
      k.at(0, door.b, .4, () => bronze(k, { w: door.w, h: door.t - door.b })); k.mat('marble', LO).box(6.7, .3, 1.1, 0, door.b - .3, .55);
      k.mat('marble', PINK).at(0, G - .3, 1.3, () => { k.box(9.6, .92, 1.6, 0, 0, -.8); k.move(0, .02, 0).steps(9.6, 5, .18, .38); }); k.mat('granite', '#b6aa9e').at(0, G - .3, 1.3, () => k.at(0, -.1, 6.3, () => { k.box(18, .3, 8.6, 0, 0, -4.2); }));
      k.mat('bronze', '#39352c'); k.both(6.2, () => { k.at(0, G, 1.6, () => { k.lathe([[.42, 0], [.42, .18], [.2, .3], [.09, .5], [.07, 2.7], [.16, 2.8], [.2, 2.9]], { seg: 10 }); k.keep(() => { k.mat('emissive', '#ffe9c4').ellipsoid(.27, .2, .27, { y: 3.02, seg: 10 }); }); k.lathe([[.1, 2.95], [.34, 3.12], [.36, 3.22]], { seg: 10 }); }); k.light(0, 3, 2.6, { r: 10 }); });
      for (const s of [1, -1]) k.tube([[s * 4.6, .95, 1.2], [s * 4.6, .1, 3.2], [s * 4.6, -.9, 3.2]], .035, 6);
      k.mat('marble', HI).box(33, .55, .5, 0, 19.3, -.35); k.box(33.3, .18, .74, 0, 19.8, -.35); // raised centre of the attic
      if (!L) k.at(-14.6, .9, .19, () => k.text('NATIONAL GALLERY OF ART', { size: .3, color: '#7c6c62' }));
    }
  }

  // ------------------------------------------------ roofs of the wings: glazed monitors stepping up behind the parapets
  const rib = (a, b, c, d, n) => { if (L) return; k.keep(() => { k.mat('paint', '#d6dcd8').solid(false); for (let i = 1; i < n; i++) { const t = i / n, p = a.map((v, j) => v + (b[j] - v) * t), q = d.map((v, j) => v + (c[j] - v) * t); k.limb(p, q, .05, .05, 3); } }); };
  const G4 = (a, b, c, d, n = 0) => { k.mat('glass', GLASS).quad(a, b, c, d); if (n) rib(a, b, c, d, n); };
  if (L === 2) { k.mat('glass', GLASS).prism(full, 0, 18.6, { walls: false }); for (const s of [1, -1]) { k.mat('marble', M).box(46, 6, 31, s * 41, 18, 0, 'u'); k.box(26, 7.4, 33, s * 77.5, 18, 0, 'u'); k.mat('glass', GLASS).box(46, .01, 31, s * 41, 23.6, 0, 'dfblr'); k.box(26, .01, 33, s * 77.5, 25, 0, 'dfblr'); } }
  else for (const s of [1, -1]) k.at(0, 0, 0, () => {
    const X = (x) => s * x, q = (a, b, c, d, n) => s > 0 ? G4(a, b, c, d, n) : G4(b, a, d, c, n); // keep faces outward on the mirrored side
    const v = (x, y, z) => [X(x), y, z];
    k.mat('roof', '#b3a894').prism(half.map(p => [s * p[0], p[1]]), 0, 16.9, { walls: false });
    for (const f of [1, -1]) { const F = (x0, x1, za, ya, zb, yb, n) => f > 0 ? q(v(x0, ya, za), v(x1, ya, za), v(x1, yb, zb), v(x0, yb, zb), n) : q(v(x1, ya, -za), v(x0, ya, -za), v(x0, yb, -zb), v(x1, yb, -zb), n);
      F(20.6, 64.5, 25.2, 17.1, 15.8, 18.7, 18); F(64.5, 97.2, 25.2, 17.1, 17, 18.6, 13); // outer skylights
      F(20.6, 64.5, 15.1, 24.0, 5.7, 20.5, 18); F(20.6, 64.5, 5.7, 20.5, 0, 23.1, 18);
      k.mat('marble', M); { const a = v(20.6, 16.9, f * 15.5), b = v(64.5, 16.9, f * 15.5), c = v(64.5, 24.2, f * 15.5), d = v(20.6, 24.2, f * 15.5); (s * f > 0) ? k.quad(a, b, c, d) : k.quad(b, a, d, c); } k.mat('marble', HI).box(43.9, .3, .9, X(42.55), 24.0, f * 15.3);
      // end pavilion halls
      F(56.4, 97.9, 45.2, 17.1, 36, 18.9, 16); F(56.4, 97.9, 36, 18.9, 26.6, 17.1, 16); k.mat('marble', M); for (const x of [56.4, 97.9]) { const t = [v(x, 16.9, f * 45.2), v(x, 16.9, f * 26.6), v(x, 18.9, f * 36)]; (x > 60) === (s * f > 0) ? k.tri(...t) : k.tri(t[1], t[0], t[2]); }
    }
    // tall central hall of each pavilion
    k.mat('marble', M).at(X(77.5), 0, 0, () => { k.prism(Kit.rect(26, 33.4), 16.8, 24.2, { top: false }); k.sweep([[0, 23.4], [.4, 23.6], [.4, 24], [.5, 24.2], [-3, 24.2]], Kit.rect(26, 33.4)); k.prism(Kit.rect(20.4, 29), 24.1, 25.8, { top: false }); k.sweep([[0, 25.4], [.18, 25.5], [.18, 25.8], [-.6, 25.8], [-.6, 23.6]], Kit.rect(20.4, 29)); k.prism(Kit.rect(19.2, 27.8), 0, 23.6, { walls: false });
      for (const e of [1, -1]) { const a = [e * 9.2, 23.7, e * 13.6], b = [e * 9.2, 23.7, -e * 13.6], c = [0, 25.6, -e * 13.6], d = [0, 25.6, e * 13.6]; G4(a, b, c, d, 14); } k.mat('marble', M).tri([-9.2, 23.7, 13.6], [9.2, 23.7, 13.6], [0, 25.6, 13.6]); k.tri([9.2, 23.7, -13.6], [-9.2, 23.7, -13.6], [0, 25.6, -13.6]); });
    q(v(97.4, 17.1, 25), v(97.4, 17.1, -25), v(90.6, 18.5, -17), v(90.6, 18.5, 17), 16);
    for (const [z0, z1] of [[-25.8, -7.4], [-7.4, 25.6]]) { const metal = s > 0 && z0 < -20; for (const p of [[v(118.9, 17.0, z1), v(118.9, 17.0, z0), v(109, 18.4, z0), v(109, 18.4, z1)], [v(99.4, 17.0, z0), v(99.4, 17.0, z1), v(109, 18.4, z1), v(109, 18.4, z0)]]) if (metal) { k.mat('seam', '#8d8480').quad(...p); } else q(...p, z1 > 20 ? 20 : 11); } // standing-seam metal only at the north-east k.mat('marble', M).box(10.4, 1.6, 12.6, X(110.6), 16.8, 0);
  });

  // ------------------------------------------------ central block, stepped base and Pantheon dome
  k.glow(.4);
  k.mat('marble', M); const cross = [[-16.4, 19.6], [16.4, 19.6], [16.4, 16.5], [20.6, 16.5], [20.6, -16.5], [16.4, -16.5], [16.4, -19.6], [-16.4, -19.6], [-16.4, -16.5], [-20.6, -16.5], [-20.6, 16.5], [-16.4, 16.5]];
  k.prism(cross, 16, 28.2, { top: false }); if (L < 2) { k.mat('marble', HI).sweep([[0, 23.7], [.16, 23.8], [.16, 24.5], [.3, 24.6], [.3, 24.8], [0, 24.95]], cross); k.sweep([[0, 27.2], [.2, 27.35], [.2, 27.6], [.55, 27.75], [.62, 28.2], [.1, 28.3], [.1, 28.95], [-.5, 28.95], [-.5, 28]], cross); }
  k.mat('roof', '#c2b28c').prism(cross, 0, 28.3, { walls: false });
  const dome = [[13.55, 31.95], [13.1, 32.75], [12.4, 33.7], [11.5, 34.75], [10.5, 35.7], [9.4, 36.6], [8.2, 37.45], [6.9, 38.25], [5.6, 38.9], [4.5, 39.35]].map(([r, y]) => [r * 1.09, y + .0]);
  k.mat('marble', '#c9bfb6').lathe([[17.3, 28.2], [17.3, 29.5], [17.45, 29.6], [17.45, 29.95], [16.95, 30.0], [16.95, 30.55], [16.3, 30.6], [16.3, 31.1], [15.65, 31.15], [15.65, 31.6], [15.05, 31.65], [15.05, 31.95], [14.77, 31.95]], { seg: 72, crease: .9 });
  k.mat('limestone', '#c8bfb7').lathe(dome, { seg: 72, crease: .5 }); const rt = dome.at(-1)[0];
  k.mat('marble', HI).lathe([[rt + .15, 39.3], [rt + .15, 39.9], [rt - .05, 40.1], [rt - .5, 40.1], [rt - .5, 39.9]], { seg: 48 }); k.mat('glass', '#6f8f88').lathe([[rt - .4, 39.95], [rt * .55, 40.35], [0, 40.6]], { seg: 32 }); if (!L) k.ring(12, 0, () => k.mat('paint', '#8f9a94').limb([0, 40.02, rt - .5], [0, 40.63, 0], .06, .05, 4));
  if (!L) { k.mat('slate', '#6b6a66'); for (const x of [-12.2, 12.2]) for (const z of [-16.8, 16.8]) k.box(3.2, .12, 3.2, x, 28.3, z); }

  k.glow(.28); portico(1); k.at(0, 0, 0, Math.PI, () => portico(-1));
  function portico(f) { // drawn facing +z; south at z 40, north (turned) at 38.8
    const zf = f > 0 ? 38.75 : 37.4, S = 4.65, h = 15.4, w = 3.5 * S, zb = f > 0 ? 29.2 : 29.8, za = f > 0 ? 31.4 : zf - 3.1, ty = FL + h;
    // cella walls carry back over the wing roofs to the central block
    k.mat('marble', M); k.both(16.35, s => k.box(1.3, ty + 3, za - 18, 0, -2, (za + 18) / 2, 'ud')); 
    const D = [{ x: 0, y: .02, w: 3.4, h: 8.6, reveal: .5, fill: bronze }, ...[1, -1].map(s => ({ x: s * 2 * S + s * .2, y: .02, w: 2.2, h: 4.9, reveal: .5, fill: bronze }))]; 
    k.glow(.55); k.at(0, FL, zb, () => { k.mat('marble', M).wall(32, h + 1.3, D); if (L < 2) { k.mat('marble', HI).solid(false); for (const d of D) { k.both(0, s => k.box(.42, d.h, .16, d.x + s * (d.w / 2 + .21), 0, .08, 'b')); k.box(d.w + .84, .5, .16, d.x, d.h + .02, .08, 'b'); hood(d.x, d.h + .85, d.w + 1.0, 1.2); } k.box(32, .3, .14, 0, .02, .07, 'b'); k.mat('marble', HI).box(32, .22, .12, 0, 10.6, .06, 'b'); for (const s of [1, -1]) k.box(1.5, h - .1, .12, s * 14.9, 0, .06, 'b'); k.solid(true); } });
    k.glow(.28); // floor / podium
    k.mat('marble', f > 0 ? PINK : '#bfb0a6').box(35.6, .3, zf + 1.45 - zb + .6, 0, FL - .3, (zf + 1.45 + zb - .6) / 2);
    if (f > 0) k.mat('marble', LO).box(35.0, FL + 2.6, zf + 1.2 - 24, 0, -2.9, (zf + 1.2 + 24) / 2, 'u');
    else { k.mat('marble', LO); const doors = [-1, 0, 1].map(i => ({ x: i * S, y: 2, w: 1.75, h: 3.5, reveal: .7, fill: (kk, o) => { k.mat('glass', '#22282a').quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); k.mat('bronze', '#3b3027').solid(false); if (L < 2) { for (const x of [-.82, 0, .82]) k.box(.1, 3.5, .1, x, 0, .06); k.box(1.75, .12, .1, 0, 2.5, .06); k.box(1.75, .3, .1, 0, 0, .06); } k.solid(true); } }));
      k.at(0, G - 2, zf + 1.2, () => k.wall(35.0, FL - G + 1.75, doors)); k.both(17.5, s => k.at(0, G - 2, 0, () => { const a = [0, 0, 24], b = [0, 0, zf + 1.2], c = [0, 7.8, zf + 1.2], d = [0, 7.8, 24]; s > 0 ? k.quad(b, a, d, c) : k.quad(a, b, c, d); }));
      if (L < 2) { k.mat('marble', HI).solid(false); for (const i of [-1, 0, 1]) { k.at(i * S, G, zf + 1.2, () => { k.both(1.02, () => k.box(.28, 3.5, .1, 0, 0, .05, 'b')); k.box(2.32, .3, .1, 0, 3.5, .05, 'b'); hood(0, 3.95, 2.5, .8); }); } k.solid(true); k.sweep([[0, 4.4], [.14, 4.5], [.14, 4.7]], [[-17.5, 26.8], [-17.5, zf + 1.2], [17.5, zf + 1.2], [17.5, 26.8]], { closed: false }); k.mat('granite', '#b6aa9e').box(20, .5, 7, 0, G - .55, zf + 4.7);
        // the hanging banners between the middle columns
        k.solid(false); [['#d9573c', '#33358c'], ['#3f9fb2', '#31357f'], ['#e2b22f', '#c8452f']].forEach(([c, t], i) => k.at((1 - i) * -S, 9.6, zf + .1, () => { k.mat('cloth', c).box(2.3, 9.8, .06); k.mat('bronze', '#3a332b').box(2.6, .1, .1, 0, 9.8); k.at(.1, 5.6, .06, () => { k.rotZ(-Math.PI / 2); k.move(0, .32, 0).text('National', { size: .72, color: t, font: 'sans', weight: 700 }); k.move(.9, -.95, 0).text('Gallery of Art', { size: .72, color: '#f3efe6', font: 'sans', weight: 700 }); }); })); k.solid(true); } }
    // eight Ionic columns, unfluted, plus one more on each flank of the south front
    k.mat('paint', '#d8ccc1'); const col = () => { if (L === 2) k.box(1.6, h, 1.6, 0, 0, 0, 'ud'); else ionic(h, .86); };
    k.at(0, FL, zf, () => k.row(8, S, col)); if (f > 0) k.both(w, () => k.at(0, FL, zf - S, col));
    k.mat('marble', HI); if (L < 2) k.both(w, s => { k.box(1.55, h, 1.55, 0, FL, za - .3); k.box(1.8, .35, 1.8, 0, FL, za - .3); k.box(1.75, .7, 1.75, 0, ty - .72, za - .3); });
    // entablature, soffit, pediment, metal roof
    const E = [[-w, 18], [-w, zf], [w, zf], [w, 18]], pr = [[-.72, 1.3], [-.72, 0], [.74, 0], [.74, .52], [.8, .54], [.8, 1.08], [.92, 1.14], [.92, 1.26], [.74, 1.32], [.74, 2.4], [.86, 2.46], [.86, 2.72], [1.3, 2.8], [1.32, 3.16], [1.52, 3.5], [1.52, 3.7], [0, 3.72]];
    k.mat('marble', HI).at(0, ty, 0, () => { k.sweep(pr, E, { closed: false, caps: false }); if (!L) k.keep(() => { k.solid(false); for (let i = 0; i < 3; i++) seg(E[i], E[i + 1], l => { const n = Math.floor((l + (i === 1 ? 1.5 : .6)) / .36); for (let j = 0; j < n; j++) k.box(.2, .2, .2, (j - (n - 1) / 2) * .36, 2.5, .95, 'bu'); }); for (const s of [-3.5, -2.5, 2.5, 3.5]) k.at(s * S, 1.86, zf + .74, () => { k.rotX(Math.PI / 2); k.lathe([[.42, 0], [.42, .08], [.3, .14], [.24, .05], [0, .1]], { seg: 16 }); }); }); });
    k.glow(.5).mat('marble', LO).box(2 * w, .2, zf - zb, 0, ty + 1.3, (zf + zb) / 2, 'u'); if (!L) { k.mat('marble', HI).solid(false); for (let i = 0; i < 9; i++) k.box(.34, .28, zf - zb - .3, (i - 4) * 4.1, ty + 1.03, (zf + zb) / 2, 'u'); for (let j = 1; j < (f > 0 ? 4 : 3); j++) k.box(2 * w - 1.4, .28, .34, 0, ty + 1.03, zb + (zf - zb) * j / (f > 0 ? 4 : 3), 'u'); k.solid(true); }
    k.glow(.28); const W = 2 * (w + 1.52), y = ty + 3.7; k.mat('marble', HI).at(0, y, zf + .6, () => k.pediment(W, 4.1, .92, { rake: .62 })); k.at(0, y, (zf + .55 + 19.4) / 2, () => { k.mat('seam', '#8f8580').gable(W - .1, zf + .55 - 19.4, 4.02, 0); });
    if (L < 2) { const n = Math.hypot(W / 2, 4.1); k.mat('marble', '#9f958c').solid(false); for (const s of [1, -1]) k.at(0, y + 4.1, zf + 1.1, () => { k.rotZ(-s * Math.atan2(4.1, W / 2)); k.box(n + .1, .16, 1.3, s * n / 2, 0, 0); }); k.solid(true); }
    if (f > 0) stairs(zf + 1.45);
    else { k.at(-34, G - .2, 57.5, () => k.flag(16)); k.at(34, G - .2, 57.5, () => k.flag(16, { kind: 'us' })); }
    k.light(0, FL + 3, zf - 3, { r: 16 }); for (const s of [1, -1]) k.light(s * 11, FL + 3, zf - 3, { r: 14 });
  }
  function ionic(h, r) { // Ionic with a proper scroll capital: volutes on the front and back faces
    const rt = r * .85; k.box(r * 2.65, .3, r * 2.65); k.lathe([[r * 1.32, .3], [r * 1.36, .42], [r * 1.32, .56], [r * 1.16, .62], [r * 1.12, .72], [r * 1.18, .8], [r * 1.18, .92], [r * 1.05, .98], [r, 1.06]], { seg: 28 }); const p = []; for (let i = 0; i <= 6; i++) { const t = i / 6; p.push([r + (rt - r) * t ** 1.7, 1.06 + (h - 2.05) * t]); } k.lathe(p, { seg: 28 });
    const y = h - .99; k.lathe([[rt, y], [rt * 1.07, y + .05], [rt * 1.07, y + .13], [rt, y + .16], [rt * 1.02, y + .28], [rt * 1.26, y + .5], [rt * 1.26, y + .58]], { seg: 24 }); k.box(rt * 2.5, .3, rt * 2.05, 0, y + .52); k.box(rt * 2.62, .17, rt * 2.62, 0, h - .17);
    for (const s of [1, -1]) k.at(s * rt * 1.2, y + .38, 0, () => { k.rotX(Math.PI / 2); k.move(0, -rt * 1.1, 0); const R = rt * .52, q = rt * 2.2; k.lathe([[0, .05], [R * .22, .05], [R * .22, 0], [R * .34, 0], [R * .34, .07], [R * .62, .07], [R * .62, 0], [R, 0], [R, .12], [R * .72, q * .3], [R * .66, q * .5], [R * .72, q * .7], [R, q - .12], [R, q], [R * .62, q], [R * .62, q - .07], [R * .34, q - .07], [R * .34, q], [R * .22, q], [R * .22, q - .05], [0, q - .05]], { seg: 18, crease: .8 }); });
  }
  function stairs(z0) { // Madison Drive steps: three flights with landings, widening towards the street
    k.mat('marble', PINK); const fl = (w, y1, n, rise, run, z) => k.at(0, y1 - n * rise, z, () => { k.steps(w, n, rise, run); k.box(w, y1 - n * rise + 3, .02, 0, -(y1 - n * rise) - 3, 0); });
    const block = (w, y, a, b) => k.box(w, y + 3, b - a, 0, -3, (a + b) / 2, 'd');
    fl(35.2, FL, 8, .155, .46, z0); const z1 = z0 + 8 * .46, y1 = FL - 8 * .155; fl(43.4, y1, 10, .155, .6, z1); const z2 = z1 + 6, y2 = y1 - 1.55; block(43.4, y2, z2 - .1, z2 + 2.7); fl(43.4, y2, 8, .145, .5, z2 + 2.7); const z3 = z2 + 6.7, y3 = y2 - 1.16; block(43.4, y3, z3 - .1, z3 + 4.6); fl(52, y3, 9, .155, .48, z3 + 4.6); const z4 = z3 + 4.6 + 9 * .48, y4 = y3 - 9 * .155;
    k.mat('sidewalk', '#c6b3a4').prism([[-24, z4 - .4], [-31, z4 - .4], [-33, z4 + 1.4], [-33, z4 + 3], [33, z4 + 3], [33, z4 + 1.4], [31, z4 - .4], [24, z4 - .4]], -3, (x, z) => y4 + .02 - Math.max(0, z - z4) * .13);
    k.mat('marble', PINK); k.box(35.2, 3, z1 - z0, 0, -3, (z0 + z1) / 2, 'udfb');
    for (const s of [1, -1]) { k.mat('marble', '#cdb9ab'); k.box(4.1, 8.4, 5.2, s * 19.65, -3, z0 - 1.6); k.box(4.35, .24, 5.45, s * 19.65, 5.4, z0 - 1.6); k.box(4.5, 6.9, 4.6, s * 19.85, -3, z0 + 2.9); k.box(4.75, .22, 4.8, s * 19.85, 3.9, z0 + 2.95);
      k.mat('marble', '#c9b3a5'); k.box(33, 3.0, .55, s * 38.4, -2, 58.4); k.box(33.2, .16, .8, s * 38.4, 1.0, 58.4); k.box(1.4, 3.5, 6.2, s * 22.6, -2, 56.6); k.box(1.6, .16, 6.4, s * 22.6, 1.5, 56.6);
      if (L === 2) continue; k.mat('bronze', '#3a342c').solid(false); const rail = (x, za, ya, zb, yb) => { for (const e of [-.55, .55]) { k.tube([[x + e, ya - .5, za - .25], [x + e, ya + .92, za - .25], [x + e, yb + .92, zb + .25], [x + e, yb - .1, zb + .25]], .035, 6); if (!L) for (let i = 1; i < 4; i++) { const t = i / 4; k.limb([x + e, ya + (yb - ya) * t, za + (zb - za) * t], [x + e, ya + (yb - ya) * t + .92, za + (zb - za) * t], .025, .025, 5); } } };
      rail(s * 9.1, z0, FL, z2, y2); rail(s * 9.1, z2 + 2.7, y2, z3, y3); rail(s * 14.7, z3 + 4.6, y3, z4, y4); k.solid(true);
      // garden-court fountain: a wide marble bowl on a low foot in a round pool
      k.at(s * 42.2, .35, 41.4, () => { k.mat('sidewalk', '#c9beb0').cylinder(6.3, .5, { seg: 40, y: -.3 }); k.mat('marble', '#c2aea0'); k.lathe([[4.75, .1], [4.75, .62], [4.6, .72], [4.25, .72], [4.2, .4]], { seg: 40 }); k.mat('water', '#5b5a48').cylinder(4.25, .5, { seg: 32 }); k.mat('marble', '#b89a80'); k.lathe([[1.5, .3], [1.3, .7], [.95, 1.05], [1.4, 1.3], [2.8, 1.62], [3.35, 1.95], [3.45, 2.15], [3.3, 2.2], [3.1, 2.05]], { seg: 40, crease: .5 }); k.mat('water', '#5b5a48').cylinder(3.15, .05, { seg: 32, y: 2.04 }); k.mat('marble', '#b89a80').lathe([[.7, 2.0], [.4, 2.35], [.85, 2.6], [.8, 2.68], [0, 2.6]], { seg: 20 }); k.solid(false).mat('paint', '#eaf1f3').lathe([[.05, 2.6], [.09, 3.3], [.2, 3.7], [0, 3.95]], { seg: 8 }); k.solid(true); }); }
  }
  // ------------------------------------------------ low garden-level structures in front of the pavilions, area walls
  if (L < 2) for (const s of [1, -1]) {
    k.mat('marble', LO); k.box(44.2, 5.4, 8, s * 77.5, -3, 51); k.mat('marble', HI).sweep([[.02, 2.1], [.16, 2.2], [.16, 2.5], [-.5, 2.5], [-.5, 2.38]], Kit.rect(44.2, 8, s * 77.5, 51)); k.mat('glass', '#b9cbc8').quad([s * 77.5 - 21.4, 2.55, 54.4], [s * 77.5 + 21.4, 2.55, 54.4], [s * 77.5 + 21.4, 3.1, 47.0], [s * 77.5 - 21.4, 3.1, 47.0]); k.mat('marble', LO); for (const e of [1, -1]) { const x = s * 77.5 + e * 21.4, t = [[x, 2.4, 54.4], [x, 2.4, 47], [x, 3.1, 47]]; e > 0 ? k.tri(...t) : k.tri(t[1], t[0], t[2]); } if (!L) rib([s * 77.5 - 21.4, 2.57, 54.4], [s * 77.5 + 21.4, 2.57, 54.4], [s * 77.5 + 21.4, 3.12, 47], [s * 77.5 - 21.4, 3.12, 47], 22);
    { const [w, d, x, z] = s > 0 ? [15.2, 18, 110.2, 36] : [5.4, 27, -102.9, 40]; // low roofs of the basement studios: a square court to the east, a narrow strip to the west
      k.mat('marble', LO).box(w, 5.2, d, x, -3, z, 'ud'); k.mat('marble', HI).sweep([[.02, 1.95], [.14, 2.05], [.14, 2.4], [-.4, 2.4], [-.4, 2.15]], Kit.rect(w, d, x, z)); k.mat('roof', '#bcb4a8').prism(Kit.rect(w - .7, d - .7, x, z), 0, 2.18, { walls: false });
      if (s > 0) for (const i of [-1, 1]) { k.mat('marble', M).box(4.4, .4, 10, x + i * 3.6, 2.16, z, 'd'); k.mat('glass', GLASS).box(3.9, .06, 9.5, x + i * 3.6, 2.56, z, 'd'); } }
    k.mat('marble', LO); k.box(48, 2.9, .5, s * 82, -3 + 1, -57.5); k.box(.5, 2.9, 10.5, s * 106, -2, -52.4); k.box(.5, 2.9, 10.5, s * 58.2, -2, -52.4);
    k.mat('hedge'); if (!L) for (let i = 0; i < 9; i++) k.box(3.0, 1.0, 1.3, s * (24 + i * 3.4), G + .1, -29.5);
  }
}
