// Shared parts for the Willard block (willard.mjs, occidental.mjs, cafeduparc.mjs). Plan coordinates everywhere are the Willard frame: x east, z south, origin 255,-778.3, y=0 at 6.17 m NAVD88.
import { Kit } from '../src/kit/kit.mjs';
export const NAVY = '#1b2450', WHITE = '#e8e4d8', FRAME = '#2b4438', STONE = '#d6cbb4', STONE2 = '#e0d6c2', PINK = '#d2ab94', SEAM = '#66717f', BRASS = '#d0a040', GREEN = '#1f4d35';
export const X0 = 255, Z0 = -778.3, Y0 = 6.17;
export const edges = (p, fn) => { const q = Kit.ccw(p); q.forEach((a, i) => { const b = q[(i + 1) % q.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l > .05) fn(l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), i); }); };
export const inset = (p, d) => { const q = Kit.ccw(p), n = q.length; return q.map((b, i) => { const a = q[(i - 1 + n) % n], c = q[(i + 1) % n]; const nr = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; }; const n0 = nr(a, b), n1 = nr(b, c), m = Math.max(.4, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [b[0] - (n0[0] + n1[0]) / m * d, b[1] - (n0[1] + n1[1]) / m * d]; }); };
// paving height in the game (props Ground surface), metres above Y0
const GX = [-76, -70, -66, -62.5, -59, -55, -50, -45, -40, -36, -32, -28, -24, -18, -12, -6, 0, 6], GZ = [-13.5, -11, -9.5, -8, -7, -5, -3, -1, 1, 3, 5, 7, 9, 12, 15], GY = [
  [1.33, 1.31, 1.31, 1.31, 1.32, 1.57, 2.36, 2.4, 2.1, 2.29, 2.52, 2.5, 2.17, 1.84, 1.51, 1.18, .85, .53], [1.26, 1.16, 1.13, 1.11, 1.12, 1.42, 2.01, 2.02, 1.97, 1.87, 2.09, 2.13, 1.83, 1.49, 1.16, .84, .53, .31], [1.22, 1.12, 1.08, 1.06, 1.04, 1.21, 1.78, 1.79, 1.79, 1.64, 1.83, 1.9, 1.62, 1.29, .96, .64, .39, .23], [1.17, 1.07, 1.04, 1.01, .98, 1.02, 1.3, 1.3, 1.44, 1.41, 1.57, 1.66, 1.41, 1.08, .76, .48, .31, .17],
  [1.14, 1.05, 1.01, .97, .96, .96, 1.04, 1.03, 1.19, 1.27, 1.42, 1.51, 1.28, .95, .64, .42, .27, .13], [1.09, 1.01, .95, .9, .9, .89, .87, .86, .87, .99, 1.13, 1.2, 1.0, .69, .48, .33, .19, .05], [1.04, .96, .89, .85, .84, .84, .8, .78, .76, .79, .87, .88, .75, .54, .39, .25, .11, 0], [.98, .9, .85, .82, .8, .78, .72, .71, .67, .63, .61, .59, .57, .45, .31, .17, .03, -.06], [.92, .84, .81, .77, .74, .71, .64, .62, .59, .55, .49, .44, .43, .37, .23, .09, -.03, -.12],
  [.89, .79, .76, .71, .68, .64, .58, .55, .52, .47, .41, .36, .31, .29, .16, .01, -.09, -.13], [.88, .78, .73, .67, .63, .57, .51, .48, .47, .38, .33, .27, .21, .19, .08, -.06, -.15, -.08], [.89, .79, .73, .67, .61, .54, .46, .41, .38, .32, .26, .21, .14, .07, -.01, -.12, -.18, -.01], [.91, .81, .74, .68, .61, .53, .44, .38, .29, .24, .17, .16, .09, -.01, -.09, -.18, -.16, -.02], [.94, .85, .78, .71, .64, .55, .45, .35, .26, .18, .1, .06, .01, -.05, -.16, -.22, -.16, -.18], [.94, .85, .78, .72, .65, .57, .47, .36, .26, .18, .09, .02, -.04, -.15, -.21, -.25, -.3, -.4]];
const loc = (A, v) => { let i = 0; while (i < A.length - 2 && v > A[i + 1]) i++; return [i, Math.max(0, Math.min(1, (v - A[i]) / (A[i + 1] - A[i])))]; };
export const gy = (x, z) => { const [i, a] = loc(GX, x), [j, b] = loc(GZ, z); return (GY[j][i] * (1 - a) + GY[j][i + 1] * a) * (1 - b) + (GY[j + 1][i] * (1 - a) + GY[j + 1][i + 1] * a) * b; };

/** striped shed awning, hung from the origin (top edge on the wall), w wide, d out, h down. val: plain valance colour, else the stripes run on */
export function awning(k, w, { d = .95, h = .8, drop = .24, c1 = NAVY, c2 = WHITE, val, scallop = true, stripe = .2 } = {}) {
  k.keep(() => { k.solid(false); const n = k.lod ? 5 : Math.max(5, Math.round(w / stripe) | 1), s = w / n;
    for (let i = 0; i < n; i++) { const a = -w / 2 + i * s, b = a + s, c = i % 2 ? c2 : c1; k.mat('cloth', c); k.quad([a, -h, d], [b, -h, d], [b, 0, .02], [a, 0, .02]);
      if (val) k.mat('cloth', val); k.quad([a, -h - drop, d], [b, -h - drop, d], [b, -h, d], [a, -h, d]);
      if (scallop && !k.lod) { const y = -h - drop, m = (a + b) / 2, q = s * .32; k.tri([a, y, d], [m - s * .25, y - q * .8, d], [m, y, d]); k.tri([m - s * .25, y - q * .8, d], [m + s * .25, y - q * .8, d], [m, y, d]); k.tri([m + s * .25, y - q * .8, d], [b, y, d], [m, y, d]); } }
    k.mat('cloth', c1); for (const x of [-w / 2, w / 2]) { k.tri([x, -h, d], [x, 0, .02], [x, -h, .02]); k.quad([x, -h - drop * .7, .04], [x, -h - drop, d], [x, -h, d], [x, -h, .04]); } });
}
/** bars of a window or door leaf in the z=0 plane, base centre at the origin */
export function bars(k, w, h, nx = 1, ny = 1, { mat = 'paint', tint = FRAME, b = .07, d = .06 } = {}) {
  k.keep(() => { k.mat(mat, tint).solid(false); k.box(b, h, d, -w / 2 + b / 2, 0, 0); k.box(b, h, d, w / 2 - b / 2, 0, 0); k.box(w - 2 * b, b, d, 0, 0, 0, 'lr'); k.box(w - 2 * b, b, d, 0, h - b, 0, 'lr'); for (let i = 1; i < nx; i++) k.box(b * .7, h - 2 * b, d, -w / 2 + w * i / nx, b, 0, 'ud'); for (let i = 1; i < ny; i++) k.box(w - 2 * b, b * .7, d, 0, h * i / ny - b * .35, 0, 'lr'); });
}
/** shallow lit room seen through an opening: z from 0 back to -d, base centre at the origin */
export function room(k, w, h, d, { wall = '#8d7650', floor = '#5b4632', ceil = '#c9bb9c', glow = .8, back } = {}) {
  k.keep(() => { k.solid(false).glow(glow); const a = w / 2; k.mat('emissive', back || wall).quad([-a, 0, -d], [a, 0, -d], [a, h, -d], [-a, h, -d]); k.mat('paint', wall).quad([-a, 0, 0], [-a, 0, -d], [-a, h, -d], [-a, h, 0]); k.quad([a, 0, -d], [a, 0, 0], [a, h, 0], [a, h, -d]); k.mat('wood', floor).glow(glow * .5).quad([-a, 0, 0], [a, 0, 0], [a, 0, -d], [-a, 0, -d]); k.mat('paint', ceil).glow(glow).quad([-a, h, -d], [a, h, -d], [a, h, 0], [-a, h, 0]); });
}
/** globe lantern on a scrolled wall bracket; origin on the wall at the backplate */
export function globe(k, { r = .17, metal = 'bronze', tint = '#3a3026', cup = BRASS } = {}) {
  k.keep(() => { k.solid(false).mat(metal, tint).box(.2, .4, .05, 0, -.2, .025); if (!k.lod) k.tube([[0, -.12, .04], [0, -.2, .16], [0, -.14, .28]], .025, 6); k.mat('gold', cup).at(0, -.14, .3, () => k.lathe([[.03, -.1], [.05, -.02], [.1, .06], [.09, .1]], { seg: 10 })); k.mat('emissive', '#e9dcbc').ellipsoid(r, r, r, { y: .1, z: .3, seg: 14 }); });
}
/** garden umbrella on its base at the origin */
export function umbrella(k, { r = 1.35, h = 2.75, c = GREEN, fringe, n = 8, shut = false } = {}) {
  k.keep(() => { k.solid(false).mat('iron').cylinder(.028, h - .05, { seg: 6, cap: false }); k.cylinder(.3, .07, { seg: 12 });
    if (shut) { k.mat('cloth', c).lathe([[.1, 1.15], [.2, 1.25], [.17, 1.8], [.1, 2.4], [.02, h]], { seg: 8, smooth: false }); return; }
    const y = h - .55; k.mat('cloth', c).at(0, 0, 0, Math.PI / n, () => { k.lathe([[r, y], [r * .5, y + .33], [.03, h]], { seg: n, smooth: false }); k.lathe([[r + .01, y - .15], [r, y]], { seg: n, smooth: false }); if (fringe && k.lod < 2) { k.mat('cloth', fringe); k.lathe([[r + .02, y - .235], [r + .02, y - .15]], { seg: n, smooth: false }); if (!k.lod) k.lathe([[r + .012, y - .02], [r + .014, y + .015]], { seg: n, smooth: false }); } }); k.mat('gold', BRASS).ellipsoid(.05, .08, .05, { y: h + .04, seg: 6 }); });
}
/** dining table with a white cloth, two place settings, optional little brass lamp */
export function clothTable(k, { r = .42, lamp = true } = {}) {
  k.keep(() => { k.mat('cloth', '#efece4').lathe([[r + .05, .3], [r + .01, .7], [r, .74], [0, .745]], { seg: 14, crease: .5 }); k.solid(false); if (k.lod) return; for (const s of [-1, 1]) { k.at(s * r * .55, .748, 0, () => k.mat('paint', '#fbfaf6').lathe([[.1, 0], [.115, .012], [0, .008]], { seg: 10 })); k.at(s * r * .4, .748, .17, () => k.mat('glass', '#b9c6cc').lathe([[.03, 0], [.006, .01], [.006, .07], [.032, .1], [.03, .16]], { seg: 6 })); }
    if (lamp) { k.mat('gold', BRASS).at(0, .748, 0, () => k.lathe([[.045, 0], [.008, .015], [.008, .17]], { seg: 8 })); k.mat('emissive', '#e2b878').at(0, .9, 0, () => k.lathe([[.075, 0], [.04, .1]], { seg: 10 })); } });
}
/** wrought-iron chair or loveseat (w wide) with cushions; sitter faces +z */
export function seat(k, { w = .5, iron = '#1b1f1e', c = GREEN, pipe = '#e9e2cf', back = true } = {}) {
  k.keep(() => { k.solid(false); if (k.lod) { k.mat('cloth', c || iron).box(w, .12, .48, 0, .4, 0); k.box(w, .4, .06, 0, .5, -.24); return; } k.mat('iron', iron); for (const s of [-1, 1]) { const x = s * (w / 2 - .02); k.box(.025, .42, .025, x, 0, .22, 'ud'); k.box(.025, .92, .025, x, 0, -.24, 'd'); k.box(.03, .025, .46, x, .64, -.01); k.box(.025, .22, .025, x, .42, .2, 'ud'); }
    k.box(w, .03, .48, 0, .4, -.01); k.box(w, .03, .03, 0, .9, -.24); const n = Math.max(3, Math.round(w / .1)); if (!c || !back) for (let i = 1; i < n; i++) k.box(.014, .46, .014, -w / 2 + w * i / n, .44, -.24, 'ud'); k.tube([[-w * .4, .52, -.23], [-w * .15, .78, -.23], [w * .15, .78, -.23], [w * .4, .52, -.23]], .012, 4);
    if (c) { k.mat('cloth', c).box(w - .05, .09, .44, 0, .43, 0); if (back) { k.box(w - .08, .34, .08, 0, .54, -.19); k.mat('cloth', pipe).box(w - .07, .015, .085, 0, .875, -.19); } } });
}
const rnd = s => { const v = Math.sin(s * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
/** clipped or loose shrub out of a few blobs; kind 'hedge' | 'flowers' */
export function shrub(k, w, h, d, { seed = 1, flowers, tint = '#3c5a2c', n } = {}) {
  k.keep(() => { k.solid(false); const m = k.lod ? 1 : n || Math.max(2, Math.round(w / .32)); for (let i = 0; i < m; i++) { const x = (i - (m - 1) / 2) * w / m, q = rnd(seed + i); k.mat('hedge', tint).ellipsoid(w / m * (.62 + .12 * q), h * (.5 + .1 * q), d * .55, { x, y: h * .46, z: (q - .5) * .06, seg: 8 }); if (flowers && !k.lod) for (let j = 0; j < 4; j++) { const a = rnd(seed * 3 + i * 7 + j) * 6.28, b = rnd(seed + i + j * 5); k.mat('flowers', flowers[(i + j) % flowers.length]).ellipsoid(.07, .055, .07, { x: x + Math.cos(a) * w / m * .4, y: h * (.72 + .22 * b), z: Math.sin(a) * d * .4, seg: 5 }); } } });
}
/** panelled planter box with planting; base centre at the origin */
export function planter(k, { w = 1.1, h = .55, d = .5, c = '#5d646b', plant = .55, flowers, seed = 1, tint, cone = false } = {}) {
  k.keep(() => { k.mat('paint', c).box(w, h, d); k.solid(false); if (!k.lod) { k.box(w + .06, .05, d + .06, 0, h - .05); k.box(w + .05, .06, d + .05, 0, 0); k.box(w - .22, h - .24, .02, 0, .12, d / 2 + .02, 'b'); } k.mat('mulch').box(w - .06, .02, d - .06, 0, h, 0); if (cone) { k.mat('hedge', tint || '#36532c').at(0, h, 0, () => k.lathe([[.3, 0], [.34, .18], [.2, .8], [.05, 1.35], [0, 1.45]], { seg: 10 })); } k.at(0, h, 0, () => shrub(k, w * .98, plant, d, { seed, flowers, tint })); });
}
/** iron urn with trailing planting */
export function urn(k, { r = .3, h = .55, c = '#1c1f20', flowers, seed = 1, tint = '#6f8f35' } = {}) { k.keep(() => { k.mat('iron', c).lathe([[r * .7, 0], [r * .7, .05], [r * .32, .12], [r * .4, h * .45], [r, h * .85], [r * 1.1, h]], { seg: 14 }); k.at(0, h - .06, 0, () => shrub(k, r * 2.7, .48, r * 2.5, { seed, flowers, tint, n: 3 })); }); }
/** handrail on two posts running out along +z and down by drop */
export function handrail(k, len, drop, { h = .92, top = BRASS } = {}) { k.keep(() => { k.solid(false).mat('iron'); for (const t of k.lod ? [1] : [.04, .96]) k.box(.035, h, .035, 0, -drop * t, len * t, 'ud'); k.mat('gold', top).tube([[0, h - .1, 0], [0, h, .05], [0, h - drop, len], [0, h - drop - .14, len + .12]], .028, 6); }); }
