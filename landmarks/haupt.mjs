import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Enid A. Haupt Garden', lon: -77.02600, lat: 38.88790, front: 0, replaces: ['b1268', 'b1269', 'b1290'], glow: 0.3, lod: [160, 600],
  clear: [[-60, -16], [60, -16], [60, 19], [13, 19], [13, 53], [-16, 53], [-16, 19], [-60, 19]], info: "A rooftop garden over two underground Smithsonian museums, entered through the domed African Art pavilion and the pyramid-roofed Sackler pavilion." };

export function build(k) {
  const L = k.lod;
  const face = (a, b, y0, h, openings = []) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ang, () => k.wall(l, h, openings)); };
  const G = .7; // garden deck level
  const R4 = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  const slab = (x0, x1, z0, z1, y, mat, tint) => k.mat(mat, tint).box(x1 - x0, y + 1.5, z1 - z0, (x0 + x1) / 2, -1.5, (z0 + z1) / 2, 'd');
  const panes = (nx, ny, col = '#3a3d40') => (kk, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); if (L) return; k.mat('iron', col).solid(false); for (let i = 1; i < nx; i++) k.box(.07, o.h, .05, -o.w / 2 + o.w * i / nx, 0, .04, 'budlr'); for (let j = 1; j < ny; j++) k.box(o.w, .07, .05, 0, o.h * j / ny, .04, 'budlr'); k.solid(true); };
  const ringFlat = (r0, r1, d, n = 28) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, p = (t, r, z) => [Math.cos(t) * r, Math.sin(t) * r, z]; k.quad(p(a, r0, d), p(a, r1, d), p(b, r1, d), p(b, r0, d)); k.quad(p(a, r1, d), p(a, r1, 0), p(b, r1, 0), p(b, r1, d)); k.quad(p(a, r0, 0), p(a, r0, d), p(b, r0, d), p(b, r0, 0)); } };

  // =============================== the two pavilions (entrances face the Castle, +z)
  const pavilion = (x0, x1, african) => {
    const mx = (x0 + x1) / 2, w = x1 - x0, z0 = -2.9, z1 = 16.1, d = z1 - z0, mz = (z0 + z1) / 2, H = 9.6;
    const stone = african ? '#c4a292' : '#bdb3a7', dark = african ? '#a88577' : '#9e948a', gr = () => k.mat('granite', stone);
    const arch = (x, wd, y = .9, h = 6.4) => ({ x, y: y + 1.5, w: wd, h, arch: african ? true : undefined, fill: panes(4, 6), reveal: .5 });
    const bay = x => african ? arch(x, 3.6) : { x, y: 2.6 + 1.5, w: 3.4, h: 3.4, reveal: .45, fill: (kk, o) => { gr(); k.quad([-1.7, 0, 0], [1.7, 0, 0], [1.7, 3.4, 0], [-1.7, 3.4, 0]); k.mat('glass').quad([0, .15, .03], [1.55, 1.7, .03], [0, 3.25, .03], [-1.55, 1.7, .03]); if (!L) { k.mat('iron'); for (const s of [[[0, .15], [0, 3.25]], [[-1.55, 1.7], [1.55, 1.7]]]) k.limb([s[0][0], s[0][1], .07], [s[1][0], s[1][1], .07], .05); } } };
    // north (entrance) front
    gr(); face([x0, z1], [x1, z1], -1.5, H + 1.5, [bay(-9.3), { x: 0, y: G + 1.5, w: 6.4, h: african ? 7.4 : 6.2, fill: panes(5, 4), reveal: 1.1 }, bay(9.3)]);
    // south front toward Independence Avenue, and the flanks
    gr(); face([x1, z0], [x0, z0], -1.5, H + 1.5, [bay(-9.3), african ? arch(0, 4.6, .9, 7) : { ...bay(0), w: 4.4, h: 4.4 }, bay(9.3)]);
    face([x1, z1], [x1, z0], -1.5, H + 1.5, [bay(-4.7), bay(4.7)]); face([x0, z0], [x0, z1], -1.5, H + 1.5, [bay(-4.7), bay(4.7)]);
    const out = R4(x0, x1, z0, z1);
    k.mat('granite', dark); k.sweep([[.18, -1.5], [.18, 1.3], [0, 1.4]], out); k.sweep([[0, H - 1.7], [.2, H - 1.6], [.2, H - 1.3], [0, H - 1.25]], out); k.sweep([[0, H - .1], [.3, H + .05], [.3, H + .45], [-.4, H + .5]], out);
    k.mat('roof', '#77736d').prism(out, H + .2, H + .25, { walls: false });
    if (L < 2) { k.mat('granite', dark); for (const x of [-13.6, -4.6, 4.6, 13.6]) for (const z of [z0, z1]) k.box(.9, H - 1.4, .24, mx + x * (w / 28), 1.3, z + (z > 0 ? .11 : -.11)); }
    // entrance motif
    if (african) { k.mat('granite', stone); k.at(mx, 6.1, z1 - .55, () => { ringFlat(1.75, 2.35, .45); }); k.box(.55, 3.2, .45, mx - 2.05, G, z1 - .32); k.box(.55, 3.2, .45, mx + 2.05, G, z1 - .32); k.box(6.4, .45, .5, mx, 3.75, z1 - .32); }
    else { k.mat('granite', stone); k.at(mx, G + 6.2, z1 - .5, () => { k.tri([-3.2, 0, .3], [0, -2.1, .3], [-3.2, -2.1, .3]); k.tri([0, -2.1, .3], [3.2, 0, .3], [3.2, -2.1, .3]); }); k.box(.45, 4.1, .4, mx - 1.3, G, z1 - .5); k.box(.45, 4.1, .4, mx + 1.3, G, z1 - .5); }
    if (!L) k.at(mx, H - .7, z1 + .04, () => k.text(african ? 'NATIONAL MUSEUM OF AFRICAN ART' : 'ARTHUR M. SACKLER GALLERY', { size: .32, color: '#5a4a42', spacing: .08 }));
    // six roofs: copper domes or granite-trimmed pyramids
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const px = mx + (i - 1) * (w - 2.2) / 3, pz = mz + (j - .5) * (d - 2) / 2;
      k.mat('granite', dark).box(8.3, .6, 8.1, px, H + .2, pz);
      if (african) { k.mat('copper', '#6f9d90').at(px, H + .8, pz, () => { k.lathe([[3.95, 0], [3.95, .45], [3.7, .55]], { seg: 28 }); k.at(0, .55, 0, () => k.dome(3.65, 2.9, { seg: 32, ribs: 16, ribW: .14, ribD: .07 })); k.ellipsoid(.28, .4, .28, { y: 3.65, seg: 8 }); }); }
      else { k.mat('slate', '#6d8a8e'); k.at(px, H + .8, pz, () => { k.hip(8, 7.8, 3.6, { over: 0 }); if (L < 2) { k.mat('granite', stone); for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.limb([sx * 4, .02, sz * 3.9], [sx * .1, 3.65, 0], .13); k.ellipsoid(.3, .3, .3, { y: 3.75, seg: 8 }); } }); } }
    if (L < 2) { k.mat('granite', stone); for (const x of [x0 + .4, x1 - .4]) for (const z of [z0 + .4, z1 - .4]) { k.box(.8, .9, .8, x, H + .4, z); k.ellipsoid(.45, .45, .45, { x, y: H + 1.75, z, seg: 10 }); } }
    slab(x0 - 1, x1 + 1, z1, z1 + 3.4, G, 'paver'); k.light(mx, G, z1 + 3, { r: 14 });
  };
  pavilion(-56.7, -28.6, true); pavilion(25.6, 53.9, false);

  // =============================== garden: brick walks and the parterre
  slab(-22, 19, -2.9, 9, G, 'paver'); slab(-22, -11.5, 9, 52, G, 'paver'); slab(8.5, 19, 9, 52, G, 'paver'); slab(-22, 19, 52, 60, G, 'paver'); slab(-4.5, 1.5, 60, 72, G, 'paver'); slab(-5, 2, -24, -2.9, .45, 'paver');
  slab(-28.6, -22, 8, 14, G, 'paver'); slab(19, 25.6, 8, 14, G, 'paver');
  const cx = -1.5; slab(cx - 10, cx + 10, 9, 52, G + .06, 'grass');
  k.mat('granite', '#aaa49a').sweep([[.28, 0], [.28, G + .2], [0, G + .2]], R4(cx - 10, cx + 10, 9, 52));
  const hedge = (pts, w = .32, h = .3, tint = '#31502a') => { k.mat('hedge', tint); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, G + .05, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => k.box(len + w * .5, h, w, 0, 0, 0, 'd')); } };
  if (L < 2) {
    k.solid(false);
    hedge([[cx - 9, 10], [cx + 9, 10], [cx + 9, 51], [cx - 9, 51], [cx - 9, 10]], .5, .35);
    for (let z = 10.5; z < 50; z += 8) { hedge([[cx - 6, z], [cx, z + 4], [cx + 6, z + 8]], .22, .2, '#4f7040'); hedge([[cx + 6, z], [cx, z + 4], [cx - 6, z + 8]], .22, .2, '#4f7040'); }
    for (const [dx, z] of [[-5.3, 18.5], [5.3, 18.5], [-5.3, 30.5], [5.3, 30.5], [-5.3, 42.5], [5.3, 42.5], [0, 14.5], [0, 26.5], [0, 34.5], [0, 46.5]]) { const x = cx + dx; hedge([[x - 2, z], [x, z - 2], [x + 2, z], [x, z + 2], [x - 2, z]], .3, .28); k.mat('flowers', '#8d4a6a').at(x, G + .02, z, () => k.lathe([[1, 0], [.8, .25], [0, .34]], { seg: 10 })); }
    k.solid(true);
  }
  // planting beds between the walks, the pavilions and the small gardens
  if (L < 2) { k.solid(false); for (const [x, z, rx, rz] of [[-26, 22, 2.4, 5], [-26, 42, 2.4, 7], [23, 22, 2.4, 5], [23, 42, 2.4, 7], [-55, 22, 2, 4], [55, 22, 2, 4], [-42, 46, 9, 2.5], [40, 46, 9, 2.5], [-15, -8, 5, 3], [12, -8, 5, 3]]) { k.mat('mulch').at(x, .2, z, () => { k.scale(rx, 1, rz); k.lathe([[1, 0], [.98, .56], [0, .6]], { seg: 16 }); }); for (let i = 0; i < 11; i++) { k.mat(i % 2 ? 'hedge' : 'flowers', i % 2 ? '#2f4c2c' : '#7d5a78'); k.ellipsoid(Math.min(.6, rx * .22), .3 + (i % 3) * .08, Math.min(.6, rz * .2), { x: x + rx * .72 * Math.sin(i * 2.4) * Math.sqrt((i + 1) / 11), y: .82, z: z + rz * .72 * Math.cos(i * 2.4) * Math.sqrt((i + 1) / 11), seg: 7 }); } } k.solid(true); }
  // benches, lamp posts and urns along the walks
  if (L < 2) for (let i = 0; i < 4; i++) { const z = 14 + i * 11;
    for (const s of [-1, 1]) { const x = cx + s * 14.6; k.at(x, G, z, -s * Math.PI / 2, () => { k.mat('castiron', '#2c3a30'); k.box(2, .08, .55, 0, .42, 0); k.box(2, .5, .07, 0, .55, -.27); for (const e of [-.92, .92]) k.box(.08, .66, .55, e, 0, 0); });
      k.at(x + s * 1.2, G, z + 5.5, () => { k.mat('iron', '#1c2a22').lathe([[.22, 0], [.1, .45], [.07, 3.1], [.16, 3.2]], { seg: 8 }); k.mat('emissive').ellipsoid(.24, .3, .24, { y: 3.48, seg: 9 }); k.mat('iron').lathe([[.28, 3.72], [0, 3.98]], { seg: 8 }); }); if (i % 2 === 0) k.light(x + s * 1.2, G, z + 5.5, { r: 10 });
      k.at(cx + s * 10.9, G, z + 2, () => { k.mat('castiron', '#3a463c').lathe([[.3, 0], [.18, .25], [.16, .6], [.55, 1.05], [.6, 1.2], [.45, 1.22]], { seg: 10 }); k.mat('flowers', '#a23a52').ellipsoid(.45, .28, .45, { y: 1.3, seg: 8 }); }); } }
  // =============================== the two small gardens beside the parterre
  // Moongate garden (west, beside the Sackler): square pool, round island, two pink granite moon gates
  slab(30, 50, 22, 40, G, 'granite', '#b9a398'); k.mat('water').box(12, .06, 12, 40, G, 31); k.mat('granite', '#c2a596').at(40, G, 31, () => { k.cylinder(3, .22, { seg: 28 }); });
  k.sweep([[.35, G], [.35, G + .4], [0, G + .4]], R4(34, 46, 25, 37));
  for (const x of [31.4, 48.6]) k.at(x, G, 31, Math.PI / 2, () => { k.mat('granite', '#c59c8e'); k.at(0, 1.75, -.25, () => ringFlat(1.35, 1.95, .5)); for (const s of [-2.3, 2.3]) k.box(.65, 3, .65, s, 0, 0); k.box(1.4, .25, .6, 0, 0, 0); });
  // Fountain garden (east, beside African Art): channels and a central jet
  slab(-52, -32, 22, 40, G, 'granite', '#b3aca2'); k.mat('water'); k.box(14, .06, .8, -42, G, 31); k.box(.8, .06, 14, -42, G, 31);
  k.mat('granite', '#c2bcb0').at(-42, G, 31, () => { k.lathe([[1.7, 0], [1.9, .45], [1.6, .45], [1.6, .2], [0, .2]], { seg: 24 }); k.mat('water').lathe([[1.55, .34], [0, .34]], { seg: 24 }); });
  if (L < 2) { k.mat('castiron', '#dfe8ea').at(-42, G + .3, 31, () => k.lathe([[.08, 0], [.03, 1.2], [0, 1.3]], { seg: 6 })); for (const [x, z] of [[-49, 24], [-35, 24], [-49, 38], [-35, 38]]) hedge([[x - 2.4, z], [x + 2.4, z]], 1.2, .5); }
  // =============================== Renwick-style gates on Independence Avenue and perimeter rail
  for (const x of L === 2 ? [] : [-7.4, -4.6, 1.6, 4.4]) { k.mat('sandstone', '#8e4f3d'); k.at(x, -.5, -21, () => { k.box(1, 3.6, 1); k.box(1.3, .3, 1.3, 0, 3.6, 0); k.mat('sandstone', '#9a5a46').lathe([[.55, 3.9], [.3, 4.3], [.36, 4.55], [0, 4.9]], { seg: 8 }); }); }
  k.mat('iron', '#1b1d1c'); if (L < 2) { for (const [a, b] of [[-6.9, -5.1], [2.1, 3.9]]) k.fence([[a, -21], [b, -21]], { h: 2.2, gap: .18 }); for (const x of [-3.9, .9]) k.at(x, 0, -21.6, x < 0 ? 1.9 : -1.9, () => k.fence([[-.1, 0], [x < 0 ? 2.6 : 2.6, 0]], { h: 2.5, gap: .18 })); }
  k.mat('iron'); for (const [a, b] of [[-58, -7.9], [4.9, 55]]) k.fence([[a, -21], [b, -21]], { h: 1.4, gap: .22 });
  // long glazed skylights over the galleries below
  for (const [x0, x1] of [[-60, -27], [20, 55]]) { k.mat('granite', '#a8a29a').box(x1 - x0, 1.3, 3.4, (x0 + x1) / 2, -.5, -10); k.at((x0 + x1) / 2, .8, -10, Math.PI / 2, () => { k.mat('glass', '#5d7b80').hip(2.8, x1 - x0 - .6, .8, { over: 0 }); }); if (!L) { k.mat('iron'); for (let x = x0 + 1.5; x < x1 - 1; x += 1.5) { k.limb([x, .83, -8.6], [x, 1.62, -10], .04); k.limb([x, 1.62, -10], [x, .83, -11.4], .04); } } }
  // copper stair skylights near the Castle
  for (const x of [-34, 30]) { k.mat('granite').box(7.6, 1.2, 3.6, x, -.3, 67); k.mat('copper', '#6fa99a').at(x, .9, 67, () => k.hip(7.4, 3.4, 1.2, { over: .1 })); }
  // S. Dillon Ripley Center kiosk: the little copper-domed pavilion at the north-west corner
  k.at(75.6, 0, 73.5, () => { k.mat('copper', '#5f9b8c'); const oct = Kit.circle(5.2, 8); k.mat('granite', '#b9a79a').prism(oct, -1.5, 1.1, { top: true });
    for (let i = 0; i < 8; i++) { const a = oct[i], b = oct[(i + 1) % 8], len = Math.hypot(b[0] - a[0], b[1] - a[1]); let p = a, q = b; if ((p[0] + q[0]) * (-(q[1] - p[1])) + (p[1] + q[1]) * (q[0] - p[0]) < 0) [p, q] = [q, p]; k.mat('copper', '#5f9b8c'); face(p, q, 1.1, 3.2, [{ x: 0, y: .1, w: len - .9, h: 2.8, arch: 'seg', fill: panes(3, 3, '#4d7a6e') }]); }
    k.mat('copper', '#548a7c').lathe([[6.3, 4.1], [6.3, 4.4], [4.8, 5], [3.4, 5.2], [3.4, 5.6]], { seg: 16 }); k.at(0, 5.6, 0, () => k.dome(3.4, 2.5, { seg: 24, ribs: 8 })); k.ellipsoid(.3, .6, .3, { y: 8.4, seg: 8 }); k.light(0, 0, 6, { r: 10 }); });
}
