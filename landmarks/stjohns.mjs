// St. John's Church, Lafayette Square (Latrobe 1816; portico and steeple 1820s) with its parish house.
// Local frame: front = west (16th Street), +x south, +z west.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: "St. John's Church", x: -72, z: -1216, front: 270, replaces: ['b1792'], lod: [180, 700], glow: 0.35, clear: [[-12, -40], [-12, 24], [14, 24], [14, -40]],
  info: 'The "Church of the Presidents": Latrobe\'s 1816 church across from the White House; every president since Madison has attended a service here.' };

const YEL = '#ead698', WHITE = '#e9e7de', ROOF = '#4a4f57', AX = 1.95;
const yellow = k => k.mat('paint', YEL), white = k => k.mat('paint', WHITE), slate = k => k.mat('slate', ROOF);
const face = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), () => fn(L)); };
const faces = (k, pts, fn) => { const p = Kit.ccw(pts); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; face(k, a, b, L => fn(i, L)); }); };
const box4 = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const cornice = (k, path, y, s = 1) => k.sweep([[0, y - .45 * s], [.08 * s, y - .42 * s], [.08 * s, y - .18 * s], [.34 * s, y - .12 * s], [.38 * s, y], [0, y + .02]], path);
/** gable roof whose gable end faces +z: ridge along z from z0 to z1 */
function roofZ(k, cx, w, z0, z1, ye, h, over = .4) { const W = w / 2 + over, y = ye - over * h / (w / 2); slate(k); k.quad([cx + W, y, z1], [cx + W, y, z0], [cx, ye + h, z0], [cx, ye + h, z1]); k.quad([cx - W, y, z0], [cx - W, y, z1], [cx, ye + h, z1], [cx, ye + h, z0]); }
/** pediment on the plane z (facing +z), base at y, centred on x=0 of the current frame */
function pediment(k, w, h, y) { const W = w / 2; yellow(k); k.tri([-W, y, 0], [W, y, 0], [0, y + h, 0]); white(k); k.box(w + .7, .16, .42, 0, y - .06, .2);
  const L = Math.hypot(W + .35, h * (W + .35) / W), a = Math.atan2(h, W);
  for (const s of [1, -1]) k.push().move(s * (W + .35) / 2, y + h * (W + .35) / W / 2 - .05, 0).rotZ(-s * a).keep(() => { k.box(L, .13, .46, 0, 0, .22); k.box(L, .14, .26, 0, -.14, .12); if (k.lod === 0) for (let i = 0; i < L / .42 - 1; i++) k.box(.18, .12, .16, -L / 2 + .4 + i * .42, -.26, .2); }).pop(); }
function louvres(k, o) { k.mat('paint', '#3b3f40'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); if (k.lod > 0) return; k.mat('paint', '#cfccc2').solid(false); for (let y = .12; y < o.h - .1; y += .17) { const r = o.w / 2, dy = y - (o.h - r), ww = dy > 0 ? 2 * Math.sqrt(Math.max(0, r * r - dy * dy)) : o.w; if (ww > .2) k.quad([-ww / 2, y, .03], [ww / 2, y, .03], [ww / 2, y + .1, .1], [-ww / 2, y + .1, .1]); } }
/** chamfered-square steeple stage with arched louvred openings on the four faces */
function stage(k, w, c, y0, h, ped) { const a = w / 2, b = a - c; const pts = [[-b, a], [b, a], [a, b], [a, -b], [b, -a], [-b, -a], [-a, -b], [-a, b]];
  k.at(0, y0, 0, () => { faces(k, pts, (i, L) => { white(k); if (L > c * 1.6) { const o = [{ x: 0, y: .55, w: L * .45, h: h - 1.15, arch: true, reveal: .2, fill: louvres }]; k.wall(L, h, o); white(k); k.trims(o, { w: .1, d: .07, sill: true, key: true }); if (k.lod < 2) { k.box(.2, h - .35, .09, -L / 2 + .12, 0, .045); k.box(.2, h - .35, .09, L / 2 - .12, 0, .045); if (ped) { const W = L / 2 + .12, H = .55; k.tri([-W, h + .05, .22], [W, h + .05, .22], [0, h + H, .22]); k.quad([-W, h + .05, .22], [0, h + H, .22], [0, h + H, -.3], [-W, h + .05, -.3]); k.quad([0, h + H, .22], [W, h + .05, .22], [W, h + .05, -.3], [0, h + H, -.3]); } } } else { k.wall(L, h); if (k.lod < 2) k.box(L * .5, h - 1.2, .04, 0, .5, .02); } });
    white(k); cornice(k, pts, h, .8); k.prism(pts, h - .02, h + .02, { walls: false }); k.sweep([[0, 0], [.14, 0], [.14, .3], [0, .34]], pts); }); }

export function build(k) {
  const L = k.lod;
  // plinth and floor
  k.mat('sandstone', '#8d6a55'); k.prism(box4(-10.4, 10.8, -14.2, 5.2), -1.5, .45); k.prism(box4(AX - 6, AX + 6, 5, 16.9), -1.5, .45);
  // ---- transepts and east arm (Greek cross), one tall storey with arched windows
  const win = (x, r) => ({ x, y: 2.2, w: r, h: 3.9, arch: true, reveal: .25, mull: [3, 5], frame: { mat: 'paint', tint: WHITE, w: .09 } });
  k.at(0, .45, 0, () => {
    for (const [pts, h] of [[box4(-10.2, 10.6, -9, 5.1), 7.9], [box4(-3.95, 7.85, -14, -8.9), 7.9]]) faces(k, pts, (i, len) => { yellow(k); const n = len > 18 ? 4 : len > 13 ? 3 : len > 9 ? 2 : 1; const o = i === 0 && len > 18 ? [-7.6, 8.1].map(x => win(x, 1.5)) : Array.from({ length: n }, (_, j) => win((j - (n - 1) / 2) * (len / (n + .35)), 1.5)); k.wall(len, h, o); white(k); k.trims(o, { w: .12, d: .06, key: true }); });
    white(k); cornice(k, box4(-10.2, 10.6, -9, 5.1), 7.9); cornice(k, box4(-3.95, 7.85, -14, -8.9), 7.9);
  });
  // transept roof: ridge running north-south with gables at both ends
  k.push().move(.2, 0, -1.95).rotY(Math.PI / 2); roofZ(k, 0, 14.1, -10.4, 10.4, 8.35, 2.6, .35);
  for (const s of [1, -1]) k.push().rotY(s > 0 ? 0 : Math.PI).move(0, 0, 10.4).keep(() => pediment(k, 14.1, 2.6, 8.35)).pop();
  k.pop();
  roofZ(k, AX, 11.8, -14, -2, 8.35, 2.7); k.at(AX, 0, -14, Math.PI, () => pediment(k, 11.8, 2.7, 8.35));
  // ---- west arm, front wall and portico
  k.at(0, .45, 0, () => {
    for (const s of [1, -1]) k.at(AX + s * 5.85, 0, 10.8, s * Math.PI / 2, () => { yellow(k); const o = [win(0, 1.5)]; k.wall(11.4, 7.9, o); white(k); k.trims(o, { w: .12, d: .06 }); });
    k.at(AX, 0, 16.5, () => { yellow(k); const o = [{ x: 0, y: 0, w: 2.1, h: 3.5, fill: 'door', tint: '#2f3a34', frame: { mat: 'paint', tint: '#dedbd0', w: .12 }, mull: [2, 1] }, { x: 0, y: 4.05, w: 3.5, h: 1.75, arch: true, fill: 'void', reveal: .2 }, ...[-4.3, 4.3].map(x => ({ x, y: 1.0, w: 1.15, h: 2.3 })), ...[-4.3, 4.3].map(x => ({ x, y: 4.6, w: 1.15, h: 1.6 }))];
      k.wall(11.7, 7.9, o); white(k); k.trims([o[0]], { w: .22, head: true }); k.trims(o.slice(2), { w: .12, d: .06 });
      // fanlight with radiating bars
      k.mat('glass'); const R = 1.75, cy = 4.05; for (let i = 0; i < 12; i++) { const a = Math.PI * i / 12, b = Math.PI * (i + 1) / 12; k.tri([0, cy, -.19], [Math.cos(a) * R, cy + Math.sin(a) * R, -.19], [Math.cos(b) * R, cy + Math.sin(b) * R, -.19]); }
      if (L < 2) { white(k); for (let i = 1; i < 9; i++) { const a = Math.PI * i / 9; k.push().move(0, cy, -.14).rotZ(a).keep(() => k.box(1.72, .05, .05, .88, -.025, 0)).pop(); } for (const r of [.6, 1.2, 1.76]) for (let i = 0; i < 16; i++) { const a = Math.PI * i / 16, b = Math.PI * (i + 1) / 16; k.limb([Math.cos(a) * r, cy + Math.sin(a) * r, -.13], [Math.cos(b) * r, cy + Math.sin(b) * r, -.13], .04, .04, 5); } k.box(3.7, .12, .2, 0, cy - .1, .02); } });
  });
  // portico: six Tuscan-Doric columns
  white(k); for (let i = 0; i < 6; i++) k.at(AX - 5.35 + i * 2.14, .45, 19, () => k.column({ h: 6.95, r: .44, order: 'doric', flutes: false, top: .84 }));
  for (const s of [1, -1]) k.at(AX + s * 5.55, .45, 16.62, () => k.box(.6, 6.95, .24));
  white(k); const ent = [[AX - 5.75, 16.4], [AX - 5.75, 19.4], [AX + 5.75, 19.4], [AX + 5.75, 16.4]];
  k.box(11.5, .5, .75, AX, 7.4, 19.02); k.box(11.5, .4, .7, AX, 7.9, 19.02); for (const s of [1, -1]) { k.box(.72, .9, 2.55, AX + s * 5.38, 7.4, 17.65); }
  cornice(k, box4(AX - 5.75, AX + 5.75, 5.1, 19.4), 8.75, .9); yellow(k); k.box(10.9, .08, 2.2, AX, 7.95, 17.6);
  white(k); k.quad([AX - 5.7, 7.95, 16.5], [AX + 5.7, 7.95, 16.5], [AX + 5.7, 7.95, 18.7], [AX - 5.7, 7.95, 18.7]);
  k.at(AX, 0, 19.4, () => pediment(k, 11.5, 2.65, 8.77)); roofZ(k, AX, 11.5, 2, 19.4, 8.77, 2.65, .42);
  // steps and rails
  k.mat('sandstone', '#8d5f4c'); k.at(AX, 0, 19.55, () => k.steps(12.6, 3, .15, .34));
  k.at(AX, .45, 19.6, () => { k.mat('iron'); if (L < 2) for (const x of [-3.2, -1.1, 1.1, 3.2]) { k.tube([[x, .5, 1], [x, 1.3, -.1]], .025, 6); k.box(.04, .55, .04, x, -.05, 1); k.box(.04, .9, .04, x, 0, -.1); } });
  // lanterns
  if (L < 2) { for (const x of [AX]) { k.mat('iron'); k.box(.04, 1.6, .04, x, 6.3, 17.6); k.box(.36, .1, .36, x, 6.3, 17.6); k.mat('emissive'); k.box(.26, .45, .26, x, 5.85, 17.6); } }
  k.light(AX, 3, 21, { r: 10 });
  // ---- one-storey wings flanking the portico
  for (const [x0, x1] of [[-7.7, -3.95], [7.85, 11.1]]) { const pts = box4(x0, x1, 5.1, 17); k.at(0, .2, 0, () => faces(k, pts, (i, len) => { yellow(k); const o = i === 0 ? [{ x: 0, y: .25, w: 1.35, h: 2.75, fill: 'door', tint: '#5d6b62', mull: [2, 1] }] : len > 8 ? [{ x: -2.6, y: 1.3, w: 1.1, h: 2.2 }, { x: 2.6, y: 1.3, w: 1.1, h: 2.2 }] : []; k.wall(len, 5.1, o); white(k); k.trims(o, { w: .14, head: i === 0, sill: i !== 0 }); if (i === 0 && L < 2) { k.mat('iron'); k.box(.06, .35, .2, 0, 3.55, .1); k.mat('emissive'); k.box(.26, .42, .22, 0, 3.6, .3); k.mat('iron'); k.box(.32, .08, .28, 0, 4.02, .3); } })); white(k); cornice(k, pts, 5.35, .85); k.mat('roof', '#8d8c88'); k.prism(pts, 5.3, 5.38, { walls: false }); }
  // ---- steeple over the west arm
  k.at(AX, 0, 14.2, () => {
    yellow(k); const q = box4(-2.15, 2.15, -2.15, 2.15);
    faces(k, q, (i, len) => { yellow(k); k.at(0, 8.4, 0, () => { k.wall(len, 6.1); if (L < 2) { white(k); for (const [x, y, w, h] of [[0, 3.55, 2.6, .09], [0, 5.0, 2.6, .09], [-1.3, 3.55, .09, 1.54], [1.3, 3.55, .09, 1.54]]) k.box(w, h, .07, x, y, .035); } }); });
    white(k); cornice(k, q, 14.75, 1.1); k.prism(q, 14.7, 14.78, { walls: false });
    stage(k, 3.5, .55, 14.78, 3.9, true); stage(k, 2.75, .5, 19.0, 3.0, false);
    white(k); k.lathe([[1.25, 22.0], [1.25, 22.25], [.98, 22.4], [.98, 22.55]], { seg: 16 });
    k.mat('gold'); k.lathe([[1.02, 22.55], [1.0, 22.85], [.86, 23.25], [.56, 23.56], [.2, 23.72], [.1, 23.85], [.09, 24.1], [0, 24.12]], { seg: 24 }); k.ellipsoid(.26, .26, .26, { y: 24.3, seg: 12 }); k.box(.06, 1.1, .06, 0, 24.45, 0); k.box(1.25, .06, .05, .1, 25.15, 0); k.tri([.7, 25.05, 0], [1.05, 25.18, 0], [.7, 25.33, 0]); k.tri([.7, 25.33, 0], [1.05, 25.18, 0], [.7, 25.05, 0]);
  });
  // ---- octagonal lantern over the crossing
  k.at(AX, 0, -1.95, () => {
    const oct = r => Array.from({ length: 8 }, (_, i) => [Math.sin((i + .5) * Math.PI / 4) * r, Math.cos((i + .5) * Math.PI / 4) * r]);
    white(k); k.prism(oct(2.6), 9.4, 12.1); cornice(k, oct(2.6), 12.2, .8); k.prism(oct(2.6), 12.1, 12.22, { walls: false });
    faces(k, oct(2.15), (i, len) => { white(k); k.at(0, 12.2, 0, () => { const o = [{ x: 0, y: .35, w: len * .6, h: 1.9, arch: true, reveal: .18, mull: [3, 3], frame: { mat: 'paint', tint: WHITE, w: .07 } }]; k.wall(len, 2.7, o); white(k); k.trims(o, { w: .08, d: .06 }); }); });
    white(k); cornice(k, oct(2.15), 15.1, .9); k.mat('seam', '#565c62'); k.lathe([[2.45, 15.1], [2.2, 15.45], [1.7, 16.05], [1.0, 16.5], [.35, 16.72], [.3, 17.0], [0, 17.05]], { seg: 16 });
    k.mat('gold'); k.ellipsoid(.3, .3, .3, { y: 17.3, seg: 10 }); k.box(.1, 1.0, .1, 0, 17.5, 0); k.box(.55, .1, .1, 0, 18.1, 0);
  });
  // ---- parish house (the former Ashburton House), facing H Street
  const PH = box4(-7.3, 8.2, -38.6, -19.5), link = box4(-.9, 8.0, -19.6, -13.9);
  k.mat('sandstone', '#8d6a55'); k.prism(PH, -1.5, .7); k.prism(link, -1.5, .7);
  faces(k, PH, (i, len) => { k.mat('paint', '#e4d5ab'); const n = len > 17 ? 5 : 4; const o = []; for (let f = 0; f < 3; f++) for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * (len / (n + .25)); o.push(i === 1 && f === 0 && j === 2 ? { x, y: 0, w: 1.6, h: 3.1, fill: 'door' } : { x, y: .8 + f * 3.45, w: 1.15, h: f === 2 ? 1.8 : 2.35, arch: f === 2 ? 'seg' : false }); } k.at(0, .7, 0, () => { k.wall(len, 10.4, o); white(k); k.trims(o, { w: .14, d: .08, head: false }); if (L < 2) { for (const y of [3.55, 7.0]) k.box(len, .2, .1, 0, y, .05); } }); });
  white(k); cornice(k, PH, 11.4, 1.2); slate(k); k.prism(box4(-5.9, 6.8, -37.2, -20.9), 13.7, 13.8, { walls: false }); k.at(0, 11.1, 0, () => k.mansard(PH, 2.7, 1.45, { cap: false }));
  if (L < 2) faces(k, PH, (i, len) => { const n = len > 17 ? 4 : 3; for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * (len / (n + .3)); white(k); k.box(1.25, 1.5, 1.1, x, 11.5, -.85); k.mat('glass'); k.quad([x - .42, 11.7, -.29], [x + .42, 11.7, -.29], [x + .42, 12.75, -.29], [x - .42, 12.75, -.29]); slate(k); k.box(1.45, .12, 1.3, x, 13.0, -.85); } });
  k.mat('paint', '#e4d5ab'); k.prism(link, .7, 4.0); white(k); cornice(k, link, 4.2, .7); k.mat('roof'); k.prism(link, 4.1, 4.22, { walls: false });
  // churchyard fence along 16th Street
  k.mat('iron'); k.fence([[-10.5, 22.3], [-5.5, 22.3]], { h: 1.1 }); k.fence([[9.6, 22.3], [13.2, 22.3]], { h: 1.1 });
  if (L < 2) { k.mat('paint', '#20303a'); k.box(1.3, 1.5, .12, 10.6, .8, 21.6); k.mat('iron'); k.box(.08, .9, .08, 10.1, -.1, 21.6); k.box(.08, .9, .08, 11.1, -.1, 21.6); k.at(10.6, 2.0, 21.67, () => k.text("ST. JOHN'S CHURCH", { size: .1, color: '#e9e3c8' })); }
}
