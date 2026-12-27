// Renwick Gallery (James Renwick Jr., 1859-73), Pennsylvania Avenue at 17th Street. Front = south, +x east.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Renwick Gallery', x: -333, z: -1070, front: 180, replaces: ['b1688'], lod: [180, 700], glow: 0.45,
  info: 'Built as the first Corcoran Gallery and inscribed "Dedicated to Art", this Second Empire museum is now the Smithsonian American Art Museum\'s home for craft.' };
const BRICK = '#9c4c3a', STONE = '#946f61', SLATE = '#454b55', COPPER = '#6f9686';
const brick = k => k.mat('brick', BRICK), stone = k => k.mat('limestone', STONE), slate = k => k.mat('slate', SLATE), copper = k => k.mat('copper', COPPER);
const box4 = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const cornice = (k, path, y, s = 1, closed = true) => k.sweep([[0, y - .55 * s], [.1 * s, y - .5 * s], [.1 * s, y - .25 * s], [.45 * s, y - .16 * s], [.52 * s, y + .05 * s], [0, y + .1 * s]], path, { closed });
/** convex (or straight) mansard over the rectangle; prof = [[inset, y]...] */
function mansard(k, x0, x1, z0, z1, prof) {
  const R = ([d, y]) => [[x0 + d, y, z1 - d], [x1 - d, y, z1 - d], [x1 - d, y, z0 + d], [x0 + d, y, z0 + d]];
  slate(k); for (let i = 0; i < prof.length - 1; i++) { const A = R(prof[i]), B = R(prof[i + 1]); for (let j = 0; j < 4; j++) k.quad(A[j], A[(j + 1) % 4], B[(j + 1) % 4], B[j]); }
  const T = R(prof[prof.length - 1]); k.mat('roof', '#6d716f'); k.quad(...T);
  if (k.lod > 1) return; copper(k); for (let j = 0; j < 4; j++) for (let i = 0; i < prof.length - 1; i++) k.limb(R(prof[i])[j], R(prof[i + 1])[j], .13, .13, 6);
  const t = prof[prof.length - 1], y = t[1], rect = box4(x0 + t[0], x1 - t[0], z0 + t[0], z1 - t[0]); copper(k); k.sweep([[0, y - .25], [.25, y - .1], [.25, y + .15], [-.1, y + .2]], Kit.ccw(rect));
  rect.forEach((a, i) => { const b = rect[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); copper(k); k.limb([a[0], y + 1.0, a[1]], [b[0], y + 1.0, b[1]], .05, .05, 5); if (k.lod === 0) for (let s = .35; s < L; s += .35) { const x = a[0] + (b[0] - a[0]) * s / L, z = a[1] + (b[1] - a[1]) * s / L; k.box(.05, .9, .05, x, y + .2, z, 'ud'); k.ellipsoid(.07, .11, .07, { x, y: y + 1.18, z, seg: 5 }); }
    k.at(a[0], y + .15, a[1], () => { copper(k); k.lathe([[.28, 0], [.14, .3], [.24, .6], [.08, .9], [.06, 1.8], [.16, 1.95], [.03, 2.15], [0, 2.6]], { seg: 8 }); }); });
}
/** pilaster facing +z, base at y */
function pil(k, x, y, h, z = 0, w = .55) { stone(k); k.at(x, y, z, () => { k.box(w + .22, .4, .34, 0, 0, .12); k.box(w, h - 1.1, .24, 0, .4, .1); k.box(w + .12, .55, .34, 0, h - .7, .13); k.box(w + .3, .16, .42, 0, h - .16, .15); if (k.lod === 0) { for (const s of [-1, 0, 1]) k.ellipsoid(.09, .2, .08, { x: s * w * .32, y: h - .42, z: .31, seg: 6 }); k.box(w * .5, h - 2.4, .05, 0, 1.05, .24); } }); }
const niche = (k, o) => { stone(k); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); k.mat('marble', '#c9c2b4'); if (k.lod < 2) { k.box(.8, .5, .5, 0, 0, .25); k.at(0, .5, .25, () => k.figure(2.1, 'robe')); } };
function garland(k, x, y, w) { if (k.lod > 0) return; stone(k); const p = Array.from({ length: 9 }, (_, i) => [x - w / 2 + w * i / 8, y - Math.sin(Math.PI * i / 8) * .55, .12]); k.tube(p, .12, 6); for (const s of [-1, 1]) { k.ellipsoid(.22, .26, .12, { x: x + s * w / 2, y: y + .05, z: .12, seg: 8 }); k.limb([x + s * w / 2, y, .12], [x + s * w / 2, y - .9, .12], .1, .05, 6); } }
function pediment(k, w, h, seg) { // over the entablature; seg = segmental
  const W = w / 2; stone(k); k.box(w + .5, .3, .7, 0, 0, .2);
  if (!seg) { k.pediment(w, h, .55, { rake: .42 }); }
  else { const n = 12, f = i => { const a = -1 + 2 * i / n; return [a * W, h * (1 - a * a * .82) ]; }; for (let i = 0; i < n; i++) { const A = f(i), B = f(i + 1); stone(k); k.quad([A[0], .2, .3], [B[0], .2, .3], [B[0], B[1], .3], [A[0], A[1], .3]); k.quad([A[0], A[1], .6], [B[0], B[1], .6], [B[0], B[1], -.2], [A[0], A[1], -.2]); k.quad([A[0], A[1] - .35, .6], [B[0], B[1] - .35, .6], [B[0], B[1], .6], [A[0], A[1], .6]); k.quad([A[0], A[1] - .35, .3], [B[0], B[1] - .35, .3], [B[0], B[1] - .35, .6], [A[0], A[1] - .35, .6]); }
    for (const s of [1, -1]) { k.box(.2, f(0)[1], .8, s * W, 0, .2); } }
  if (k.lod === 0) { stone(k); k.ellipsoid(.5, .6, .2, { y: h * .45, z: .4, seg: 12 }); for (const s of [1, -1]) { k.limb([s * .5, h * .4, .42], [s * W * .55, h * .25, .42], .18, .08, 6); k.ellipsoid(.22, .22, .12, { x: s * W * .35, y: h * .36, z: .4, seg: 8 }); } } }
/** one facade, width W = len, pavilions at the ends and in the middle. entrance: true for the avenue front */
function facade(k, len, entrance) {
  const L = k.lod, end = 7.6, mid = 9.8, wing = (len - 2 * end - mid) / 2;
  const fr = { mat: 'paint', tint: '#3d342e', w: .09 };
  const segs = [{ x: -(len - end) / 2, w: end, t: 'end', z: .35 }, { x: -(mid + wing) / 2, w: wing, t: 'wing', z: 0 }, { x: 0, w: mid, t: 'mid', z: .75 }, { x: (mid + wing) / 2, w: wing, t: 'wing', z: 0 }, { x: (len - end) / 2, w: end, t: 'end', z: .35 }];
  for (const S of segs) k.at(S.x, 0, S.z, () => {
    const { w, t } = S;
    // ground storey: brick with stone bands, round-arched openings
    const lo = t === 'mid' ? [entrance ? { x: 0, y: 0, w: 3.0, h: 4.9, arch: true, fill: 'door', tint: '#3b2618', reveal: .9, mull: [2, 2] } : { x: 0, y: .9, w: 2.4, h: 4.0, arch: true, frame: fr }, { x: -3.2, y: 1.3, w: 1.2, h: 3.4, arch: true, frame: fr }, { x: 3.2, y: 1.3, w: 1.2, h: 3.4, arch: true, frame: fr }] : [{ x: 0, y: .9, w: t === 'wing' ? Math.min(1.9, w - 1.4) : 2.3, h: 3.8, arch: true, frame: fr }];
    k.at(0, 1.4, 0, () => { brick(k); k.wall(w, 5.6, lo, { ends: true, t: S.z + .4 }); stone(k); k.trims(lo, { w: .26, d: .14, sill: t !== 'mid', key: true });
      if (L < 2) { const q = t === 'end' ? [-w / 2 + .5, w / 2 - .5] : t === 'mid' ? [-w / 2 + .45, -1.95, 1.95, w / 2 - .45] : []; for (const x of q) for (let y = 0; y < 5.3; y += .55) k.box(.9, .44, .16, x, y, .06, 'b'); } });
    // second storey
    let up;
    if (t === 'mid') up = [{ x: 0, y: .9, w: 3.0, h: 5.2, arch: true, frame: fr, mull: [3, 3], reveal: .5 }];
    else if (t === 'end') up = [{ x: 0, y: .9, w: 1.9, h: 4.6, arch: true, frame: fr, reveal: .5, fill: niche }];
    else up = [{ x: 0, y: .9, w: Math.min(1.7, w - 1.6), h: 4.5, arch: true, frame: fr, reveal: .3 }];
    k.at(0, 7, 0, () => { brick(k); k.wall(w, 6.6, up, { ends: true, t: S.z + .4 }); stone(k); k.trims(up, { w: .24, d: .14, sill: true, key: true, ped: t === 'end' ? 'tri' : undefined });
      if (t === 'mid') { for (const x of [-1.0, 1.0]) { stone(k); k.at(x, .9, -.12, () => k.column({ h: 3.6, r: .16, order: 'corinthian' })); } for (const s of [1, -1]) for (const x of [2.35, 3.55]) { stone(k); k.box(.8, .9, .8, s * x, 0, .35); k.at(s * x, .9, .42, () => k.column({ h: 5.7, r: .3, order: 'corinthian' })); } if (L === 0) { stone(k); k.ellipsoid(.45, .55, .18, { y: 6.2, z: .2, seg: 12 }); } }
      else if (t === 'end') { for (const s of [1, -1]) { pil(k, s * 1.95, 0, 6.6); pil(k, s * 3.15, 0, 6.6); } if (L === 0) { stone(k); k.ellipsoid(.45, .45, .14, { y: 6.15, z: .12, seg: 12 }); } }
      else { pil(k, -w / 2 + .4, 0, 6.6, 0, .45); pil(k, w / 2 - .4, 0, 6.6, 0, .45); garland(k, 0, 6.3, Math.min(2.2, w - 1.4)); } });
    // belt, main entablature
    stone(k); const run = [[-w / 2, -S.z - .1], [-w / 2, 0], [w / 2, 0], [w / 2, -S.z - .1]];
    stone(k); cornice(k, run, 7.05, .85, false); k.box(w, .55, .2, 0, 6.3, .08); k.box(w, 1.0, .24, 0, 13.45, .1); cornice(k, run, 15.0, 1.2, false); cornice(k, run, 13.6, .5, false);
    k.box(w, .5, S.z + .4, 0, 14.5, -(S.z + .4) / 2, 'd');
    if (L === 0) for (let x = -w / 2 + .3; x < w / 2; x += .55) { stone(k); k.box(.2, .26, .3, x, 14.2, .26, 'bu'); }
    if (t === 'end') k.at(0, 15.1, .05, () => pediment(k, 5.6, 2.3, true));
    if (t === 'mid') { if (entrance) { stone(k); k.box(6.2, .72, .1, 0, 13.6, .25); k.at(0, 13.96, .31, () => k.text('DEDICATED TO ART', { size: .44, color: '#f0e6d4', weight: 700 })); } k.at(0, 15.1, .05, () => pediment(k, 7.8, 3.0, false)); if (L < 2) for (const s of [1, -1]) { copper(k); k.at(s * 4.3, 15.1, .3, () => k.lathe([[.4, 0], [.2, .3], [.42, .8], [.3, 1.1], [0, 1.3]], { seg: 10 })); } }
    if (t === 'wing') { stone(k); k.box(w, 1.0, .35, 0, 15.1, -.1); }
  });
  stone(k); if (entrance) { k.mat('granite'); k.at(0, 0, .95, () => k.steps(5.6, 9, .156, .32, { cheeks: .5 })); k.mat('iron'); for (const x of [-2.4, 2.4]) { k.box(.14, 2.2, .14, x, .7, 3.9); k.mat('emissive'); k.ellipsoid(.26, .36, .26, { x, y: 3.15, z: 3.9, seg: 10 }); k.mat('iron'); } k.light(0, 3, 4.5, { r: 10 }); }
}
export function build(k) {
  const X0 = -16.2, X1 = 15.8, Z0 = -18.9, Z1 = 19.3, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, W = X1 - X0, D = Z1 - Z0;
  const core = box4(X0, X1, Z0, Z1);
  k.mat('granite', '#8c8079'); k.sweep([[1.0, -1.5], [1.0, 1.2], [.85, 1.45], [0, 1.45]], Kit.ccw(box4(X0, X1, Z0, Z1 - .7)));
  k.at(cx, 0, Z1 - .7, () => facade(k, W, true));
  k.at(X0, 0, cz - .35, -Math.PI / 2, () => facade(k, D - .7, false));
  // party walls (east and north)
  for (const [x, z, a, l] of [[X1, cz - .35, Math.PI / 2, D - .7], [cx, Z0, Math.PI, W]]) k.at(x, 0, z, a, () => { brick(k); const o = []; const n = Math.floor(l / 4.5); for (let j = 0; j < n; j++) for (const [y, h] of [[2.6, 3], [8.4, 3.6]]) o.push({ x: (j - (n - 1) / 2) * 4.5, y, w: 1.5, h, arch: true, frame: { mat: 'paint', tint: '#3d342e', w: .09 } }); k.wall(l, 15, o); stone(k); k.trims(o, { w: .18, d: .08 }); cornice(k, [[-l / 2, 0], [l / 2, 0]], 15, 1.1, false); });
  k.mat('roof', '#73767a'); k.prism(box4(X0, X1, Z0, Z1 - .7), 14.95, 15.05, { walls: false });
  // mansards: convex domed roofs over the centre and corner pavilions, low straight ones between
  const dome = (x0, x1, z0, z1, H, r) => mansard(k, x0, x1, z0, z1, [[0, 15], [.12 * r, 15 + H * .28], [.34 * r, 15 + H * .55], [.62 * r, 15 + H * .78], [r, 15 + H * .93], [1.3 * r, 15 + H]]);
  const ew = 7.6, front = Z1 - .5;
  dome(X0 - .1, X0 + ew, front - ew, front, 7.0, 1.55); dome(X1 - ew, X1, front - ew, front, 7.0, 1.55);
  dome(X0 - .1, X0 + ew, Z0, Z0 + ew, 7.0, 1.55); dome(X1 - ew, X1, Z0, Z0 + ew, 7.0, 1.55);
  dome(cx - 4.9, cx + 4.9, Z1 - 9, Z1 - .1, 8.4, 2.1);
  const low = (x0, x1, z0, z1) => mansard(k, x0, x1, z0, z1, [[0, 15.2], [.5, 17.2], [1.4, 18.6]]);
  low(X0 + ew - .3, X1 - ew + .3, Z1 - 8, Z1 - 1.3); low(X0 + .5, X0 + 7, Z0 + ew - .3, front - ew + .3); low(X1 - 7, X1 - .5, Z0 + ew - .3, front - ew + .3); low(X0 + ew - .3, X1 - ew + .3, Z0 + .5, Z0 + 7);
  // round dormers on the pavilion roofs
  if (k.lod < 2) for (const [x, z] of [[X0 + ew / 2, front], [X1 - ew / 2, front], [cx, Z1 - .1]]) k.at(x, x === cx ? 18.6 : 18, z - .45, () => { stone(k); const n = 14; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; k.limb([Math.cos(a) * .7, Math.sin(a) * .85, 0], [Math.cos(b) * .7, Math.sin(b) * .85, 0], .18, .18, 6); k.mat('glass'); k.tri([0, 0, 0], [Math.cos(a) * .7, Math.sin(a) * .85, 0], [Math.cos(b) * .7, Math.sin(b) * .85, 0]); stone(k); } k.box(.5, .5, .8, 0, .9, -.4); copper(k); k.box(1.9, .25, 1.5, 0, -1.3, -.6); slate(k); k.box(1.5, 2.2, 1.0, 0, -1.1, -.75); });
  // chimneys
  brick(k); for (const [x, z] of [[X1 - .8, 6], [X1 - .8, -6], [-4, Z0 + .8], [4, Z0 + .8]]) { brick(k); k.box(1.2, 5, 1.6, x, 15, z); stone(k); k.box(1.4, .3, 1.8, x, 20, z); }
}
