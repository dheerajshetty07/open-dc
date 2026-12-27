import { Kit } from '../src/kit/kit.mjs';
const FP = {"b1241":[[-142.0,67.8],[-23.3,68.7],[-21.9,68.1],[-6.3,68.2],[-6.3,66.6],[-5.6,66.6],[-5.4,26.4],[-5.8,26.4],[-5.8,25.7],[-6.2,25.7],[-6.1,7.8],[-5.5,7.8],[-5.4,6.9],[-5.4,-32.2],[-5.6,-33.2],[-6.1,-33.3],[-6.1,-34.4],[-8.9,-34.5],[-8.9,-35.3],[-9.8,-35.5],[-18.3,-35.5],[-18.3,-35.1],[-21.7,-35.0],[-21.7,-34.6],[-22.0,-34.6],[-21.9,-35.3],[-36.1,-35.3],[-36.1,-34.8],[-38.7,-34.9],[-38.7,-35.4],[-78.9,-35.4],[-79.7,-35.2],[-79.7,-34.8],[-98.3,-34.9],[-99.1,-35.3],[-138.3,-35.5],[-138.3,-35.1],[-141.6,-34.9],[-141.6,-34.3],[-141.9,-34.3],[-142.0,-35.3],[-155.8,-35.3],[-155.9,-34.6],[-156.3,-34.6],[-156.3,-35.0],[-158.6,-34.9],[-158.6,-35.4],[-168.4,-35.4],[-169.3,-35.2],[-169.3,-34.8],[-172.1,-34.8],[-172.1,-33.1],[-172.6,-33.1],[-172.7,6.7],[-172.4,6.7],[-172.5,7.8],[-172.1,7.8],[-172.2,25.5],[-172.6,26.4],[-172.4,66.0],[-172.0,66.0],[-172.0,68.1],[-145.3,68.6]]};
// ---- facade helpers
const frame = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1]; k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(Math.hypot(dx, dz))); };
/** split a closed outline into smooth runs at corners sharper than deg */
function runs(poly, deg = 30) { const p = Kit.ccw(poly), n = p.length, turn = i => { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n]; let t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; return Math.abs(t); };
  const cs = []; for (let i = 0; i < n; i++) if (turn(i) > deg * Math.PI / 180) cs.push(i); if (!cs.length) cs.push(0); return cs.map((s, j) => { const e = cs[(j + 1) % cs.length], out = [p[s]]; let i = s; do { i = (i + 1) % n; out.push(p[i]); } while (i !== e); return out; }); }
const len = r => r.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - r[i][0], q[1] - r[i][1]), 0);
/** n+1 points at equal arc length along a run */
function resample(r, n) { const L = len(r), out = [r[0]]; let i = 1, acc = 0; for (let k = 1; k < n; k++) { const t = L * k / n; while (i < r.length - 1 && acc + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) < t) { acc += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); i++; } const s = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) || 1, f = (t - acc) / s; out.push([r[i - 1][0] + (r[i][0] - r[i - 1][0]) * f, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * f]); } out.push(r[r.length - 1]); return out; }
/** a precast bay w x h standing on y0: face at z=0, splayed reveals back to the glass at z=-d. o = outer margins [side,bottom,top], i = glass margins */
function coffer(k, w, y0, h, { o = [.2, .2, .2], i = [.55, .8, .4], d = .55, face, tint, glass = '#3b5161', mull = 0 } = {}) {
  const W = w / 2, y1 = y0 + h, a = -W + o[0], b = W - o[0], c = y0 + o[1], e = y1 - o[2], A = -W + i[0], B = W - i[0], C = y0 + i[1], E = y1 - i[2];
  k.mat(face, tint);
  if (k.lod) { k.quad([-W, y0, 0], [W, y0, 0], [W, y1, 0], [-W, y1, 0]); k.mat('glass', glass).quad([A, C, .03], [B, C, .03], [B, E, .03], [A, E, .03]); return; }
  k.quad([-W, y0, 0], [W, y0, 0], [W, c, 0], [-W, c, 0]); k.quad([-W, e, 0], [W, e, 0], [W, y1, 0], [-W, y1, 0]); k.quad([-W, c, 0], [a, c, 0], [a, e, 0], [-W, e, 0]); k.quad([b, c, 0], [W, c, 0], [W, e, 0], [b, e, 0]);
  k.quad([a, c, 0], [b, c, 0], [B, C, -d], [A, C, -d]); k.quad([A, E, -d], [B, E, -d], [b, e, 0], [a, e, 0]); k.quad([a, c, 0], [A, C, -d], [A, E, -d], [a, e, 0]); k.quad([B, C, -d], [b, c, 0], [b, e, 0], [B, E, -d]);
  k.mat('glass', glass).quad([A, C, -d], [B, C, -d], [B, E, -d], [A, E, -d]);
  k.mat('paint', '#3c3d3c'); for (let m = 1; m <= mull; m++) { const x = A + (B - A) * m / (mull + 1); k.quad([x - .035, C, -d + .03], [x + .035, C, -d + .03], [x + .035, E, -d + .03], [x - .035, E, -d + .03]); }
}

export const meta = { name: 'Wilbur J. Cohen Federal Building (Voice of America)', x: 1636.4, z: 294, front: 0, glow: 0.12, lod: [220, 800], replaces: ['b1241'],
  info: 'Built in 1940 for the Social Security Board, this stripped-classical block of limestone and buff brick was long the headquarters of the Voice of America.' };
const STONE = '#cfc6b0', BRICK = '#bfa47c', DARK = '#4a3b38';
const H = 23.6, B = 8.2;
const COURTS = [[-125.9, -96.8, 32.8, 52.8], [-81, -51.4, 32.8, 52.8], [-36.1, -21.6, 32.8, 64], [-125.9, -96.8, -17.7, 2.4], [-81, -51.4, -17.7, 2.4], [-36.1, -21.6, -31, 2.4]].map(([a, b, c, d]) => Kit.rect(b - a, d - c, (a + b) / 2, (c + d) / 2));
/** the brick middle of a facade: windows stacked in strips between brick piers */
function brickRun(k, w) {
  const L = k.lod, n = Math.max(1, Math.round(w / 4.1)), s = w / n;
  k.mat('limestone', STONE); const lo = []; for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * s; lo.push({ x, y: 1.3, w: 1.7, h: 2.5, reveal: .45, mull: [2, 2] }, { x, y: 5, w: 1.7, h: 2.2, reveal: .45, mull: [2, 2] }); }
  k.wall(w, B, lo, { t: .6 });
  k.mat('brick', BRICK); for (let i = 0; i <= n; i++) { const x = -w / 2 + i * s, pw = i === 0 || i === n ? (s - 2.2) / 2 : s - 2.2, cx = i === 0 ? x + pw / 2 : i === n ? x - pw / 2 : x; k.box(pw, 20.4 - B, .5, cx, B, -.25, 'bd'); }
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * s; for (let f = 0; f < 3; f++) { const y = B + f * 4.05;
    k.mat('paint', '#6a675c').quad([x - 1.1, y, -.5], [x + 1.1, y, -.5], [x + 1.1, y + 1.15, -.5], [x - 1.1, y + 1.15, -.5]);
    k.mat('glass', '#33495a').quad([x - 1.1, y + 1.15, -.55], [x + 1.1, y + 1.15, -.55], [x + 1.1, y + 4.05, -.55], [x - 1.1, y + 4.05, -.55]);
    if (!L) { k.mat('paint', '#3d3f3d'); for (const dx of [-.37, .37]) k.box(.07, 2.9, .06, x + dx, y + 1.15, -.51, 'b'); k.box(2.2, .09, .06, x, y + 2.7, -.51, 'b'); k.mat('limestone', STONE).box(2.2, .16, .2, x, y + 1.08, -.42, 'b'); } } }
  k.mat('limestone', STONE); const top = []; for (let i = 0; i < n; i++) top.push({ x: -w / 2 + (i + .5) * s, y: .9, w: 1.6, h: 1.7, reveal: .35, mull: [2, 1] });
  k.at(0, 20.4, 0, () => k.wall(w, H - 20.4, top, { t: .6 }));
  k.box(w, .35, .3, 0, B - .1, .12, 'b'); k.box(w, .3, .25, 0, 20.3, .1, 'b');
}
/** limestone end pavilion: two doorways' worth of base and a tall central slot */
function pavilion(k, w, entry, name) {
  const hh = 27.4; k.mat('limestone', STONE);
  const ops = [{ x: 0, y: 11.5, w: Math.min(6.4, w * .3), h: 12, reveal: .9, mull: [3, 9] }];
  for (const s of [-1, 1]) { const x = s * w * .33; for (let f = 0; f < 5; f++) ops.push({ x, y: (f < 2 ? 1.3 + f * 3.7 : 9.6 + (f - 2) * 4.3), w: 1.6, h: f < 2 ? 2.3 : 2.6, reveal: .4, mull: [2, 2] }); }
  if (entry) ops.push({ x: 0, y: .9, w: 3.6, h: 7.6, reveal: .9, fill: 'void' }); else ops.push({ x: 0, y: 1.3, w: 2, h: 2.4, reveal: .4 });
  k.wall(w, hh, ops, { t: .9, ends: true, top: true });
  for (const s of [-1, 1]) { k.box(.9, hh - B, .35, s * w * .2, B, .12, 'b'); k.box(1.4, hh - B, .2, s * (w / 2 - .7), B, .1, 'b'); }
  k.box(w + .3, .5, .35, 0, hh - .9, .1, 'b');
  if (entry) {
    k.mat('granite', DARK); for (const s of [-1, 1]) k.box(.9, 9.2, .35, s * 2.25, .9, .1, 'b'); k.box(5.4, 1.1, .35, 0, 8.5, .1, 'b');
    k.quad([-1.8, .9, -.9], [1.8, .9, -.9], [1.8, 8.5, -.9], [-1.8, 8.5, -.9]);
    k.mat('paint', '#23262a').box(3, 3.2, .15, 0, .9, -.82); k.mat('glass', '#48606c'); for (const s of [-1, 1]) k.box(1.3, 2.8, .1, s * .72, 1, -.72);
    if (!k.lod) { k.mat('marble', '#c9c5ba').keep(() => { k.solid(false); k.at(-.7, 4.6, -.82, () => { k.scale(1, 1, .22); k.figure(2.9, 'stand'); }); k.at(.75, 4.6, -.82, () => { k.scale(1, 1, .22); k.figure(2.5, 'raise'); }); }); k.mat('bronze', '#b59245'); k.at(-3.5, 3, .12, () => k.box(1.6, 1.3, .1)); }
    k.at(-3.5, 3.6, .2, () => k.text(name === 'VOICE OF AMERICA' ? name : 'H H S', { size: .12, color: '#2e2718', font: 'sans-serif' }));
    k.at(0, 10.85, .03, () => k.text('WILBUR J. COHEN', { size: .33, color: '#57503f', font: 'sans-serif' })); k.at(0, 10.2, .03, () => k.text('FEDERAL BUILDING', { size: .33, color: '#57503f', font: 'sans-serif' }));
    k.mat('granite', '#aaa69d').at(0, -1.5, 0, () => k.steps(7.6, 16, .15, .32)); k.mat('iron'); for (const x of [-2.4, 2.4]) { k.limb([x, 1.8, .2], [x, .2, 4.9], .05, .05, 6); for (let i = 0; i < 3; i++) k.box(.08, 1.1, .08, x, .75 - i * .65, .4 + i * 2); }
    k.light(0, 0, 3, { r: 12 });
  }
}
export function build(k) { k.at(89, 0, -16, () => draw(k)); }
function draw(k) {
  const L = k.lod, fp = FP.b1241, spine = Kit.rect(159.2, 30.4, -89.1, 17.6);
  if (L === 2) {
    k.mat('limestone', STONE).prism(fp, -1.5, 5.5); k.prism(fp, 5.5, H, { holes: COURTS }); k.prism(spine, H - .1, 26.9);
    for (const y of [2, 10, 14, 18]) k.mat('glass', '#4a5a66').sweep([[.05, y], [.05, y + 2.2]], fp); k.mat('roof').prism(fp, H + .02, H + .04, { walls: false, holes: COURTS }); return;
  }
  // street fronts, each given as [x or z from, to] pieces
  const face = (x0, x1, z, ry, fn) => { const w = Math.abs(x1 - x0); k.at((x0 + x1) / 2, 0, z, ry, () => fn(w)); };
  face(-172, -142, 68.2, 0, w => pavilion(k, w, true, 'HEALTH AND HUMAN SERVICES'));
  face(-22, -5.6, 68.3, 0, w => pavilion(k, w, true, 'VOICE OF AMERICA'));
  face(-142, -22, 67.9, 0, w => brickRun(k, w));
  face(-142, -172, -35.3, Math.PI, w => pavilion(k, w, false));
  face(-5.6, -22, -35.3, Math.PI, w => pavilion(k, w, true, 'VOICE OF AMERICA'));
  face(-22, -142, -35, Math.PI, w => brickRun(k, w));
  for (const [x, ry] of [[-5.6, Math.PI / 2], [-172.4, -Math.PI / 2]]) {
    const at = (z0, z1, fn) => k.at(x, 0, (z0 + z1) / 2, ry, () => fn(Math.abs(z1 - z0)));
    at(68.2, 48, w => pavilion(k, w, false)); at(48, -15, w => brickRun(k, w)); at(-15, -35.3, w => pavilion(k, w, false));
  }
  k.mat('limestone', STONE).sweep([[0, -1.5], [.3, -1.5], [.3, .9], [0, .9]], [[-142, 67.9], [-22, 67.9]], { closed: false });
  // light courts
  k.mat('roof', '#8f8c86'); for (const c of COURTS) k.prism(c, 5.4, 5.5, { walls: false });
  for (const c of COURTS) { const p = Kit.ccw(c).slice().reverse(); for (let i = 0; i < 4; i++) frame(k, p[i], p[(i + 1) % 4], w => { const n = Math.max(1, Math.round(w / 3.6)); const ops = []; if (!L) for (let j = 0; j < n; j++) for (let f = 0; f < 4; f++) ops.push({ x: -w / 2 + (j + .5) * w / n, y: 1 + f * 4.2, w: 1.7, h: 2.6, reveal: .25, mull: [2, 1] }); k.mat('brick', '#bba98b'); k.at(0, 5.5, 0, () => k.wall(w, H - 5.5, ops)); }); }
  // roofs, parapets and plant
  k.mat('roof', '#8d8a85').prism(Kit.rect(166.4, 103, -89, 16.4), H - .7, H - .6, { walls: false, holes: COURTS });
  k.mat('limestone', '#d6cdb8').sweep([[.1, H - .1], [.3, H], [.3, H + .25], [-.6, H + .25], [-.6, H - .7]], Kit.rect(166.6, 103.2, -89, 16.4));
  k.mat('brick', BRICK).prism(spine, H - .7, 26.7, { top: false }); k.mat('limestone', STONE).sweep([[0, 26.5], [.25, 26.6], [.25, 26.9], [-.4, 26.9], [-.4, 26.5]], spine); k.mat('roof', '#85827d').prism(spine, 26.5, 26.6, { walls: false });
  k.mat('precast', '#aaa79f'); for (const x of [-132, -89, -44]) k.box(12, 3.6, 10, x, 26.6, 17.6); k.mat('paint', '#9a9c9a'); for (let x = -150; x < -20; x += 7) if (Math.abs(x + 89) > 9 && Math.abs(x + 132) > 9 && Math.abs(x + 44) > 9) k.box(4, 1.2, 8, x, 26.6, 17.6);
  if (!L) { k.mat('slate', '#2d3a48'); for (const x of [-111, -66]) for (let z = -28; z < -18; z += 3.5) k.box(26, .15, 2.4, x, H - .2, z); for (let x = -160; x < -20; x += 16) k.box(12, .15, 7, x, H - .2, 60); }
  k.at(-60, 26.6, 5, () => k.flag(7));
}
