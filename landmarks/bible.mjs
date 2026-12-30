import { Kit } from '../src/kit/kit.mjs';
const FP = {};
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

export const meta = { name: 'Museum of the Bible', lon: -77.01700, lat: 38.88470, front: 0, glow: 0.12, lod: [220, 800], replaces: ['b27466'],
  info: 'A 1920s brick refrigerated warehouse on D Street SW reborn in 2017 as a museum, crowned by a billowing glass roof and entered through 12-metre bronze Gutenberg Gates on Fourth Street.' };
const BRICK = '#96503a', STONE = '#d8cfbc', H = 26.4;
const EAST = [[-55,-29.2],[-13.5,-14.6],[-12.4,-17.6],[-.2,-13.2],[-1.3,-10.2],[31.8,1.4],[31.8,27.3],[-55,27.8]];
const MID = [[-75,-36.2],[-55,-29.2],[-55,27.8],[-75,27]];
// the wall over the Metro entrance runs straight north and south at x 1719.4 (2025 aerial, laser ground 2018 up to 1719.5)
const WEST = [[-137.5,-58.2],[-75,-36.2],[-75,27],[-136.9,26.6],[-136.9,11],[-141.6,11],[-141.6,-43.6]];
const south = x => x < -13.5 ? -29.2 + (x + 55) * .352 : -14.6 + (x + 13.5) * .353;
/** warehouse brick front: stone base, tall brick bays under arches, attic */
function brickFace(k, w, gap) {
  const n = Math.max(1, Math.round(w / 5.2)), s = w / n, X = i => -w / 2 + (i + .5) * s, L = k.lod;
  k.mat('limestone', STONE); const b = []; for (let i = 0; i < n; i++) b.push({ x: X(i), y: .7, w: Math.min(3.2, s - 1.2), h: 3.8, reveal: .45, mull: [3, 2], frame: { tint: '#2b2a28' } }); k.wall(w, 5.2, b, { t: .6 });
  const ops = []; for (let i = 0; i < n; i++) { for (let f = 0; f < 4; f++) if (!L || f < 4) ops.push({ x: X(i), y: 1 + f * 4, w: Math.min(2.5, s - 1.6), h: f === 3 ? 3.2 : 2.5, arch: f === 3 && !L ? 'seg' : false, reveal: .4, mull: [2, 2], frame: { tint: '#2b2a28' } }); ops.push({ x: X(i), y: 17.6, w: Math.min(2.5, s - 1.6), h: 2.2, reveal: L ? .15 : .3, mull: [3, 1], frame: { tint: '#2b2a28' } }); }
  k.mat('brick', BRICK).at(0, 5.2, 0, () => k.wall(w, H - 5.2, ops, { t: .6 }));
  k.mat('brick', '#8a4633'); for (let i = 0; i <= n; i++) k.box(i && i < n ? .8 : .5, 16.3, .25, Math.max(-w / 2 + .25, Math.min(w / 2 - .25, -w / 2 + i * s)), 5.2, .12, 'bd');
  k.mat('limestone', STONE); k.box(w, .5, .4, 0, 5.1, .15, 'b'); k.box(w, .35, .35, 0, 21.6, .15, 'b'); k.box(w, .7, .6, 0, H - .7, .25, 'b'); k.box(w, .18, .8, 0, H, .1);
  if (!L) { k.mat('limestone', STONE); for (let i = 0; i < n; i++) for (let f = 0; f < 3; f++) k.box(Math.min(2.5, s - 1.6) + .3, .16, .2, X(i), 6.04 + f * 4, .08, 'b'); k.mat('brick', '#8a4633'); for (let x = -w / 2 + .3; x < w / 2; x += .6) k.box(.3, .4, .3, x, H - 1.15, .12, 'bu'); }
}
/** run brickFace along each edge of an outline, skipping edges the filter rejects */
function walls(k, poly, keep = () => true) { const p = Kit.ccw(poly); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (keep(a, b)) frame(k, a, b, w => brickFace(k, w)); } }
export function build(k) {
  const L = k.lod;
  if (L === 2) {
    k.mat('brick', BRICK).prism(EAST, -1.5, H); k.prism(WEST, -1.5, 35); k.prism(MID, -1.5, 44);
    for (let y = 7; y < 24; y += 4) for (const p of [EAST, WEST]) k.mat('glass', '#3c4a54').sweep([[.05, y], [.05, y + 1.8]], p);
    crown(k); return;
  }
  const shared = (a, b) => !((a[0] === -55 && b[0] === -55) || (a[0] === -75 && b[0] === -75));
  walls(k, EAST, (a, b) => shared(a, b) && !(a[0] === 31.8 && b[0] === 31.8));
  walls(k, WEST, shared); walls(k, MID, shared);
  k.mat('roof', '#77756f').prism(EAST, H - .4, H - .3, { walls: false }); k.mat('roof', '#8d8b86').prism(WEST, H - .4, H - .3, { walls: false }); k.prism(MID, H - .4, H - .3, { walls: false });
  // ---- Fourth Street front with the portal (+x)
  k.at(31.8, 0, 14.35, Math.PI / 2, () => {
    const W = 25.9; // local +x runs south
    for (const s of [-1, 1]) k.at(s * 9.2, 0, 0, () => brickFace(k, 7.5));
    k.mat('limestone', '#e2dac8'); k.box(3.2, H, 1.6, -4.1, 0, .2); k.box(3.2, H, 1.6, 4.1, 0, .2); k.box(5, H - 13.4, 1.6, 0, 13.4, .2);
    k.mat('limestone', STONE).box(11.8, .7, 2, 0, H - .5, .2); k.box(11.6, .4, 1.9, 0, 14.2, .2);
    // the Gutenberg Gates: two bronze leaves of Latin type, standing open
    k.mat('glass', '#54707c').quad([-2.5, 0, -.45], [2.5, 0, -.45], [2.5, 13.4, -.45], [-2.5, 13.4, -.45]);
    k.mat('paint', '#3b332a'); for (let y = 3.6; y < 13; y += 2.4) k.box(5, .1, .08, 0, y, -.4); for (const x of [-.8, .8]) k.box(.1, 13.4, .08, x, 0, -.4);
    for (const s of [-1, 1]) { k.mat('bronze', '#9c7440').box(1.7, 12.6, .28, s * 1.55, 0, .72);
      if (!L) { k.mat('bronze', '#bd975a'); for (let y = .5; y < 12.2; y += .42) k.box(1.4, .17, .05, s * 1.55, y, .885, 'b');
        ['IN PRINCIPIO', 'CREAVIT DEUS', 'CAELUM ET', 'TERRAM', 'TERRA AUTEM', 'ERAT INANIS'].forEach((t, i) => k.at(s * 1.55, 11.4 - i * 1.9, .93, () => k.text(t, { size: .15, color: '#f0d999', weight: 700, emissive: .3 }))); } }
    k.at(0, 17.4, 1.04, () => k.text('museum of the', { size: .75, color: '#5a4d3c' })); k.at(0, 15.8, 1.04, () => k.text('Bible', { size: 1.35, color: '#5a4d3c' }));
    k.mat('glass', '#48606c'); for (const y of [19.4, 22.2]) { k.box(4.2, 2.1, .1, 0, y, .98); }
    k.mat('granite', '#b5b0a5').box(12, .3, 4, 0, -.2, 2.4); if (!L) { k.mat('iron', '#2a2a2a'); for (let x = -6; x <= 6; x += 1.5) k.at(x, 0, 4.6, () => k.cylinder(.16, .9, { seg: 10 })); }
    k.light(0, 0, 3, { r: 16, color: '#ffd08a' });
  });
  // ---- the added storeys and the billowing glass roof
  crown(k);
  // ---- corner stair tower and the office block's upper floors
  k.mat('precast', '#d5cfc2').prism(MID, H - .4, 45.5, { top: false }); k.mat('roof', '#c9c7c0').prism(MID, 45.4, 45.5, { walls: false }); k.mat('precast', '#bdb8ac').box(12, 2, 30, -65, 45.5, -6);
  { const up = [[-135,-52],[-77,-31.5],[-77,23],[-135,23]]; k.mat('glass', '#3f5968').prism(up, H - .4, 35, { top: false }); k.mat('precast', '#cfc9bb'); for (const y of [29.6, 33, 35]) k.sweep([[0, y - .5], [.35, y - .5], [.35, y], [-.2, y]], up); k.mat('roof', '#a9a7a0').prism(up, 34.9, 35, { walls: false });
    if (!L) { k.mat('paint', '#cfc9bb'); for (const r of runs(up)) { const p = resample(r, Math.round(len(r) / 3)); for (const q of p) k.box(.16, 8.8, .16, q[0], H - .4, q[1]); } }
    k.mat('paint', '#8f918e'); for (let x = -125; x < -85; x += 13) k.box(8, 2.6, 12, x, 35, -5); }
}
function crown(k) {
  const x0 = -55, x1 = 29, N = k.lod === 2 ? 3 : k.lod ? 8 : 24, M = k.lod === 2 ? 4 : k.lod ? 7 : 14, ZN = 23, Y0 = 31;
  const P = (i, j) => { const x = x0 + (x1 - x0) * i / N, t = j / M, zs = south(x) + 1.2, z = ZN + (zs - ZN) * t; return [x, Y0 + 2.2 + 8.2 * Math.sin(Math.PI * (.04 + .76 * t)) + .9 * Math.sin(i / N * Math.PI * 2.2) * Math.sin(Math.PI * t), z]; };
  const base = [[x0, south(x0) + 1.2], [-13.5, south(-13.5) + 1.2], [x1, south(x1) + 1.2], [x1, ZN], [x0, ZN]];
  k.mat('glass', '#5d7d8c').prism(base, H - .4, Y0, { top: false });
  k.mat('paint', '#d9d9d4').sweep([[0, Y0 - .3], [.9, Y0 - .3], [.9, Y0], [0, Y0]], base);
  if (k.lod < 2) { k.mat('paint', '#cfd0cc'); for (const r of runs(base)) { const p = resample(r, Math.max(1, Math.round(len(r) / 2.8))); for (const q of p) k.box(.13, Y0 - H + .2, .13, q[0], H - .4, q[1]); } }
  k.mat('glass', '#8fb0bd'); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) k.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1));
  // gable ends and eaves close the shell
  k.mat('glass', '#5d7d8c'); for (let j = 0; j < M; j++) for (const [i, f] of [[0, 1], [N, 0]]) { const a = P(i, j), b = P(i, j + 1), A = [a[0], Y0, a[2]], B = [b[0], Y0, b[2]]; if (f) k.quad(A, a, b, B); else k.quad(B, b, a, A); }
  for (let i = 0; i < N; i++) for (const [j, f] of [[0, 0], [M, 1]]) { const a = P(i, j), b = P(i + 1, j), A = [a[0], Y0, a[2]], B = [b[0], Y0, b[2]]; if (f) k.quad(B, A, a, b); else k.quad(A, B, b, a); }
  if (k.lod < 2) { k.mat('paint', '#eceae4').keep(() => { k.solid(false); for (let i = 0; i <= N; i += k.lod ? 2 : 1) for (let j = 0; j < M; j++) { const a = P(i, j), b = P(i, j + 1); k.limb([a[0], a[1] + .06, a[2]], [b[0], b[1] + .06, b[2]], .13, .13, 5); } for (const j of [0, M / 2, M]) for (let i = 0; i < N; i++) { const a = P(i, j), b = P(i + 1, j); k.limb([a[0], a[1] + .06, a[2]], [b[0], b[1] + .06, b[2]], .2, .2, 5); } }); }
}
