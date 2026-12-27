// George Mason Memorial (2002): Wendy Ross's bronze of Mason at ease on a bench under a long trellis, facing a circular pool.
import { Kit } from '../src/kit/kit.mjs';
import { E, C, B, sculpt, head, stand, bodyPrims, blockWall, noise } from './mlk.mjs';
const { sin, cos, PI, atan2, hypot } = Math;
export const meta = { name: 'George Mason Memorial', x: -321.3, z: 1113.3, y: 2.9, front: 301, glow: 0.3, replaces: ['b10345'], lod: [120, 450],
  clear: [[-18, -7], [18, -7], [18, 14], [16, 30], [10, 40], [-10, 40], [-16, 30], [-18, 14]],
  info: 'George Mason, author of the Virginia Declaration of Rights, sits with a book beneath a trellis that faces a round pool near the Tidal Basin.' };
const STONE = '#d6cfc0', PINK = '#bfae9f', BRONZE = '#6a6048', FZ = 26, FY = -.65;
function mason(k) {
  // seated, legs crossed, left arm along the bench back, a book open on a finger in his right hand
  const J = stand({ hip: [0, .6, -.04], chest: [0, .96, -.1], neck: [0, 1.19, -.08], sL: [.2, 1.11, -.1], sR: [-.2, 1.11, -.1], eL: [.47, .99, -.19], eR: [-.29, .82, .03], hL: [.68, .93, -.18], hR: [-.12, .77, .28],
    kL: [.05, .72, .42], kR: [-.15, .57, .42], fL: [-.22, .38, .66], fR: [-.17, .07, .47] });
  const folds = (x, y, z) => .007 * sin(x * 40 + y * 9) * sin(z * 27);
  sculpt(k, [...bodyPrims(J, { lapel: true }),
    // long eighteenth-century coat falling to either side, waistcoat buttons, breeches gathered at the knee
    C([.18, .68, -.12], [.27, .3, .02], .09, .045, { f: folds }), C([-.18, .68, -.12], [-.26, .32, .05], .09, .045, { f: folds }), B([0, .57, -.07], [.24, .1, .15], .08, { k: .04 }),
    E([.055, .71, .415], [.078, .078, .078], { k: .008 }), E([-.155, .56, .42], [.078, .078, .078], { k: .008 }),
    ...[0, 1, 2, 3, 4].map(i => E([0, .74 + i * .07, .055 - i * .018 + (i < 2 ? .02 : 0)], [.014, .014, .014], { k: .002 })), C([0, 1.14, .02], [0, 1.02, .045], .035, .018, { k: .01 }),
    E([-.19, .1, .52], [.05, .04, .04], { k: .004 }), E([-.24, .41, .71], [.05, .04, .04], { k: .004 })], .0165);
  head(k, [0, 1.33, -.055], 1.05, .28, { hair: 'long' }, .0068);
  if (k.lod < 2) k.keep(() => { k.at(-.1, .8, .33, .5, () => { k.rotX(-.5); for (const s of [1, -1]) k.at(s * .075, 0, 0, () => { k.rotZ(s * .22); k.box(.15, .035, .22); }); }); });
}
function bench(k, w) { k.box(w, .07, .62, 0, .44, -.04); for (const x of [-w / 2 + .15, -w / 6, w / 6, w / 2 - .15]) { k.box(.09, .44, .09, x, 0, .2); k.box(.09, 1.02, .09, x, 0, -.33); } for (const y of [.66, .84, 1.0]) k.box(w, .09, .05, 0, y, -.35); k.both(w / 2 - .06, () => { k.box(.08, .28, .08, 0, .46, .22); k.box(.1, .07, .6, 0, .72, -.05); }); }
export function build(k) {
  const lod = k.lod;
  // ---- terrace
  k.mat('paver', '#b3a596'); k.prism(Kit.rect(28, 9, 0, .2), -1.5, .08);
  k.mat('granite', PINK); k.sweep([[.45, -1.5], [.45, -.1], [0, -.1]], Kit.rect(28, 9, 0, .2));
  // ---- trellis: two rows of eight stone columns carrying timber beams; the middle bay is wide, for Mason
  const xs = [-11, -8.2, -5.4, -2.5, 2.5, 5.4, 8.2, 11];
  for (const x of xs) for (const z of [-1.9, 1.05]) { const zz = z > 0 && Math.abs(x) < 3 ? 1.25 : z; k.mat('limestone', STONE); k.at(x, .08, zz, () => { if (lod === 2) { k.box(.36, 3.3, .36); return; } k.box(.58, .28, .58); k.lathe([[.21, .28], [.2, 1.4], [.17, 3.05]], { seg: 18 }); k.lathe([[.17, 3.05], [.24, 3.14], [.25, 3.2]], { seg: 18 }); k.box(.56, .14, .56, 0, 3.2); }); }
  k.mat('wood', '#cfc8b8'); for (const z of [-1.9, 1.1]) k.box(23.6, .3, .24, 0, 3.42, z);
  if (lod < 2) { const n = lod ? 17 : 41; for (let i = 0; i < n; i++) k.box(.09, .19, 4.1, -11.6 + 23.2 * i / (n - 1), 3.72, -.4); for (const z of [-2.1, -1.0, .2, 1.3]) k.box(23.6, .07, .09, 0, 3.91, z); } else k.box(23.6, .12, 4, 0, 3.72, -.4);
  // wisteria trained over the ends
  if (lod < 2) { k.keep(() => { k.solid(false); k.mat('hedge', '#5b6f3d'); for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, x = s * (4 + noise(i, 1) * 7.4); k.ellipsoid(.3 + noise(i, 2) * .35, .09 + noise(i, 3) * .08, .3 + noise(i, 4) * .3, { x, y: 3.98, z: -1.9 + noise(i, 5) * 3, seg: 7 }); } k.mat('wood', '#4f3d2c'); for (const x of [-11, -5.4, 5.4, 11]) k.tube([[x + .24, .1, -1.9], [x + .08, 1.1, -1.66], [x - .2, 2.2, -1.86], [x + .12, 3.4, -1.75], [x + .6, 3.9, -1.2]], .045, 6); }); }
  // ---- the statue on his bench, with books, tricorn hat and walking stick beside him
  k.at(0, .08, .1, () => {
    k.mat('wood', '#8a7357'); bench(k, 4.2);
    k.mat('bronze', BRONZE).at(.05, 0, 0, () => { k.scale(1.22); mason(k); });
    if (lod < 2) { k.mat('bronze', BRONZE); for (let i = 0; i < 3; i++) k.at(-1.05, .51 + i * .075, .02, .2 - i * .25, () => k.box(.36 - i * .04, .07, .27 - i * .02));
      k.at(1.35, .53, .02, .4, () => { k.lathe([[.14, 0], [.13, .1], [0, .15]], { seg: 16 }); for (let j = 0; j < 3; j++) k.at(0, 0, 0, j * PI * 2 / 3, () => k.limb([-.2, .03, .12], [.2, .03, .12], .035, .035, 6)); });
      k.limb([1.0, .02, .42], [.86, .98, .12], .022, .022, 7); k.ellipsoid(.045, .045, .045, { x: .855, y: 1.0, z: .115, seg: 8 }); }
  });
  // ---- inscription walls at each end, turned in towards the pool
  for (const s of [-1, 1]) { const p = s < 0 ? [[-15.4, -.6], [-12.4, 3.2]] : [[12.4, 3.2], [15.4, -.6]]; k.mat('granite', PINK); blockWall(k, p, 2.35, .65, { course: .5, len: 1.4, jit: .008, gap: .01, base: -1.5, cap: .18 });
    if (lod < 2) { const a = p[0], b = p[1], ang = atan2(-(b[1] - a[1]), b[0] - a[0]); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ang, () => { k.keep(() => k.mat('granite', '#cdbfae').box(4.1, 1.6, .08, 0, .45, .37, 'b')); (s < 0 ? ['ALL MEN ARE BY NATURE', 'EQUALLY FREE AND INDEPENDENT', 'AND HAVE CERTAIN INHERENT RIGHTS', '', 'GEORGE MASON'] : ['THE FREEDOM OF THE PRESS', 'IS ONE OF THE GREAT BULWARKS', 'OF LIBERTY, AND CAN NEVER', 'BE RESTRAINED BUT BY', 'DESPOTIC GOVERNMENTS']).forEach((t, i) => { if (t) k.at(0, 1.8 - i * .27, .42, () => k.text(t, { size: .16 })); }); }); } }
  if (lod < 2) k.at(0, 3.57, 1.24, () => k.text('GEORGE MASON  1725 · 1792', { size: .17 }));
  // ---- the circular pool and fountain
  k.at(0, FY, FZ, () => {
    k.mat('paver', '#c3b8a8'); if (lod < 2) k.sweep([[3.9, .04], [0, .06]], Kit.circle(11.4, 64)); else k.sweep([[3.9, .04], [0, .06]], Kit.circle(11.4, 16));
    k.mat('granite', STONE); k.lathe([[8.85, -1], [8.85, .42], [8.7, .5], [8.2, .5], [8.1, .42], [8.1, -.2]], { seg: 72, crease: .9 });
    k.keep(() => { k.mat('water', '#2f4c53').solid(false); k.lathe([[8.1, .34], [0, .341]], { seg: 72 }); });
    k.mat('granite', PINK); k.lathe([[.9, 0], [.9, .4], [.45, .55], [.35, .95], [1.15, 1.1], [1.2, 1.22], [.2, 1.24], [0, 1.3]], { seg: 28 });
    if (lod < 2) { k.keep(() => { k.solid(false); k.mat('paint', '#d9e6e8'); const jet = (pts, r) => k.tube(pts, r, 5); jet([[0, 1.3, 0], [0, 2.3, 0]], .05); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; jet([0, 1, 2, 3, 4, 5].map(j => { const t = j / 5; return [sin(a) * t * 1.6, 2.3 + .2 * sin(t * PI) - t * t * 2, cos(a) * t * 1.6]; }), .022); } for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; jet([0, 1, 2, 3, 4, 5, 6].map(j => { const t = j / 6, r = 7.6 - t * 2.6; return [sin(a) * r, .36 + 4 * t * (1 - t) * 1.1, cos(a) * r]; }), .018); } }); }
    k.light(0, .6, 0, { r: 12, color: '#cfe6ff' });
  });
  // planting beds around the pool
  if (lod < 2) { k.keep(() => { k.solid(false); for (let i = 0; i < 110; i++) { const a = i / 110 * PI * 2; if (Math.abs(Math.atan2(sin(a - PI), cos(a - PI))) < .45 || Math.abs(sin(a)) > .985) continue; const r = 12.4 + noise(i, 9) * .9; k.mat(i % 7 < 4 ? 'hedge' : 'flowers', i % 7 < 4 ? '#3f5a2c' : i % 2 ? '#e3c23c' : '#8b5ea6'); k.ellipsoid(.5, .22 + noise(i, 2) * .14, .5, { x: sin(a) * r, y: FY + .08, z: FZ + cos(a) * r, seg: 7 }); } }); }
  for (const x of [-9, -3, 3, 9]) k.light(x, .2, 2.6, { r: 6 });
}
