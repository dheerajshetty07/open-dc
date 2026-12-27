import { Kit } from '../src/kit/kit.mjs';
const FP = {"b12781":[[-110.3,14.8],[-103.4,20.1],[-106.1,24.5],[-103.5,26.5],[-100.1,22.6],[-93.1,28.1],[-92.8,27.7],[-92.4,28.0],[-78.3,9.6],[-74.2,5.0],[-69.1,0.8],[-63.7,-2.2],[-59.1,-4.1],[-54.3,-5.4],[-49.3,-5.9],[8.3,-5.6],[13.8,-4.7],[19.7,-2.9],[24.6,-0.5],[29.8,3.2],[33.8,6.7],[50.4,28.1],[58.2,22.1],[61.5,26.5],[64.3,24.4],[61.4,19.5],[68.7,14.0],[53.5,-5.8],[50.4,-10.8],[48.5,-15.0],[47.0,-20.1],[46.3,-24.6],[46.1,-29.4],[47.3,-37.6],[48.7,-41.9],[50.6,-46.0],[53.3,-50.3],[68.7,-70.2],[61.3,-76.1],[64.3,-80.5],[61.4,-82.6],[58.1,-78.9],[51.0,-84.2],[50.7,-84.0],[50.4,-84.3],[36.1,-65.7],[30.7,-59.9],[28.3,-57.7],[24.2,-55.0],[20.0,-53.0],[15.6,-51.5],[11.0,-50.6],[6.4,-50.2],[-46.9,-50.3],[-53.6,-50.9],[-60.9,-52.7],[-67.7,-55.9],[-71.3,-58.5],[-73.8,-60.7],[-78.3,-65.9],[-92.3,-84.1],[-92.8,-83.7],[-93.2,-84.1],[-100.1,-78.6],[-103.5,-82.5],[-106.1,-80.5],[-103.4,-76.2],[-110.4,-70.9],[-110.0,-70.4],[-110.5,-70.0],[-95.1,-49.7],[-91.8,-44.0],[-89.1,-37.1],[-88.4,-34.0],[-88.0,-27.7],[-89.1,-19.0],[-91.2,-13.2],[-93.1,-9.5],[-96.0,-5.1],[-110.7,14.1],[-110.1,14.5]]};
// ---- facade helpers
const frame = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1]; k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(Math.hypot(dx, dz))); };
/** split a closed outline into smooth runs at corners sharper than deg */
function runs(poly, deg = 30) { const p = Kit.ccw(poly), n = p.length, turn = i => { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n]; let t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; return Math.abs(t); };
  const cs = []; for (let i = 0; i < n; i++) if (turn(i) > deg * Math.PI / 180) cs.push(i); if (!cs.length) cs.push(0); return cs.map((s, j) => { const e = cs[(j + 1) % cs.length], out = [p[s]]; let i = s; do { i = (i + 1) % n; out.push(p[i]); } while (i !== e); return out; }); }
const len = r => r.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - r[i][0], q[1] - r[i][1]), 0);
/** n+1 points at equal arc length along a run */
function resample(r, n) { const L = len(r), out = [r[0]]; let i = 1, acc = 0; for (let k = 1; k < n; k++) { const t = L * k / n; while (i < r.length - 1 && acc + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) < t) { acc += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); i++; } const s = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) || 1, f = (t - acc) / s; out.push([r[i - 1][0] + (r[i][0] - r[i - 1][0]) * f, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * f]); } out.push(r[r.length - 1]); return out; }
// one light-switch per pane: every corner of a pane samples the same cell of the glass shader, so a window is wholly lit or wholly dark (same choice at each detail level)
let PN = 0; const pane = () => { const n = PN++ * 7, u = [(n % 180) * 2.4 + 1.2, (Math.floor(n / 180) % 120) * 3.2 + 1.6]; return [u, u, u, u]; };
/** one deep precast window unit w x h standing on y0: face at z=0, splayed cheeks, shadowed head and a long sloping sill running back to the glass */
function unit(k, w, y0, h, tint) {
  const W = w / 2, y1 = y0 + h, o = .17, a = -W + o, b = W - o, c = y0 + o, e = y1 - o - .06, A = -W + .6, B = W - .6, C = y0 + 1.22, E = y1 - .74, d = .98;
  k.mat('precast', tint);
  if (k.lod) { k.quad([-W, y0, 0], [W, y0, 0], [W, y1, 0], [-W, y1, 0]); k.mat('precast', '#8d8473').quad([a, E, .02], [b, E, .02], [b, e, .02], [a, e, .02]); k.mat('glass', GL).quad([A, C, .03], [B, C, .03], [B, E, .03], [A, E, .03], pane()); return; }
  k.quad([-W, y0, 0], [W, y0, 0], [W, c, 0], [-W, c, 0]); k.quad([-W, e, 0], [W, e, 0], [W, y1, 0], [-W, y1, 0]); k.quad([-W, c, 0], [a, c, 0], [a, e, 0], [-W, e, 0]); k.quad([b, c, 0], [W, c, 0], [W, e, 0], [b, e, 0]);
  k.quad([a, c, 0], [b, c, 0], [B, C, -d], [A, C, -d]); k.quad([A, E, -d], [B, E, -d], [b, e, 0], [a, e, 0]); k.quad([a, c, 0], [A, C, -d], [A, E, -d], [a, e, 0]); k.quad([B, C, -d], [b, c, 0], [b, e, 0], [B, E, -d]);
  k.mat('glass', GL).quad([A, C, -d], [B, C, -d], [B, E, -d], [A, E, -d], pane());
  k.mat('paint', '#2d2e2e'); const z = -d + .03, t = .06; k.quad([A, C, z], [B, C, z], [B, C + t, z], [A, C + t, z]); k.quad([A, E - t, z], [B, E - t, z], [B, E, z], [A, E, z]); k.quad([A, C, z], [A + t, C, z], [A + t, E, z], [A, E, z]); k.quad([B - t, C, z], [B, C, z], [B, E, z], [B - t, E, z]);
  k.mat('paint', '#6f685a'); k.quad([-W, y0 - .02, .006], [W, y0 - .02, .006], [W, y0 + .02, .006], [-W, y0 + .02, .006]); k.quad([-W - .018, y0, .006], [-W + .018, y0, .006], [-W + .018, y1, .006], [-W - .018, y1, .006]);
}
// ---- raised metal lettering: every stroke is a small bar standing off the wall, so it catches light and throws a shadow
const arc = (cx, cy, rx, ry, a0, a1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const F = { // [advance, ...polylines], cap height 1
  D: [.74, [[0, 0], [0, 1], [.24, 1], ...arc(.24, .5, .5, .5, 90, -90), [0, 0]]], E: [.52, [[.52, 0], [0, 0], [0, 1], [.52, 1]], [[0, .52], [.46, .52]]], P: [.56, [[0, 0], [0, 1], [.28, 1], ...arc(.28, .73, .28, .27, 90, -90, 7), [0, .46]]],
  A: [.82, [[0, 0], [.41, 1], [.82, 0]], [[.15, .34], [.67, .34]]], R: [.6, [[0, 0], [0, 1], [.29, 1], ...arc(.29, .74, .27, .26, 90, -90, 7), [0, .48]], [[.26, .48], [.6, 0]]], T: [.6, [[0, 1], [.6, 1]], [[.3, 0], [.3, 1]]],
  M: [.9, [[0, 0], [.12, 1], [.45, .12], [.78, 1], [.9, 0]]], N: [.72, [[0, 0], [0, 1], [.72, 0], [.72, 1]]], O: [.96, arc(.48, .5, .48, .5, 90, 450, 18)], F: [.5, [[0, 0], [0, 1], [.5, 1]], [[0, .52], [.44, .52]]],
  H: [.7, [[0, 0], [0, 1]], [[.7, 0], [.7, 1]], [[0, .52], [.7, .52]]], U: [.66, [[0, 1], [0, .33], ...arc(.33, .33, .33, .33, 180, 360, 8), [.66, 1]]], S: [.54, [...arc(.27, .75, .25, .25, 35, 270, 8), ...arc(.27, .25, .27, .25, 90, -145, 8)]],
  I: [.06, [[.03, 0], [.03, 1]]], G: [.92, [...arc(.48, .5, .48, .5, 42, 360, 14), [.54, .5]]], B: [.58, [[0, 0], [0, 1], [.28, 1], ...arc(.28, .76, .23, .24, 90, -90, 6), [0, .52]], [[.28, .52], ...arc(.3, .26, .28, .26, 90, -90, 6), [0, 0]]],
  V: [.76, [[0, 1], [.38, 0], [.76, 1]]], L: [.48, [[0, 1], [0, 0], [.48, 0]]], '.': [.08, [[.02, .0], [.02, .1]]], ' ': [.36] };
const GAP = .2, tw = s => [...s].reduce((a, c) => a + F[c][0] + GAP, -GAP);
/** str centred on x, baseline at y=0; h cap height, t stroke width, d depth of the letter, off = gap to the wall */
function metal(k, str, h, { t = .15, d = .16, off = .07, face = '#dfe3e6', side = '#9aa1a6' } = {}) {
  let x = -tw(str) * h / 2; const T = t * h / 2, z0 = off, z1 = off + d;
  for (const c of str) { for (const p of F[c].slice(1)) for (let i = 0; i < p.length - 1; i++) {
    let [ax, ay] = p[i], [bx, by] = p[i + 1]; ax = x + ax * h; bx = x + bx * h; ay *= h; by *= h; const l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l, nx = -uy * T, ny = ux * T, q = T * .8; ax -= ux * q; ay -= uy * q; bx += ux * q; by += uy * q;
    k.mat('paint', face).quad([ax - nx, ay - ny, z1], [bx - nx, by - ny, z1], [bx + nx, by + ny, z1], [ax + nx, ay + ny, z1]);
    if (!k.lod) { k.mat('paint', side); k.quad([ax - nx, ay - ny, z0], [bx - nx, by - ny, z0], [bx - nx, by - ny, z1], [ax - nx, ay - ny, z1]); k.quad([bx + nx, by + ny, z0], [ax + nx, ay + ny, z0], [ax + nx, ay + ny, z1], [bx + nx, by + ny, z1]); k.quad([bx - nx, by - ny, z0], [bx + nx, by + ny, z0], [bx + nx, by + ny, z1], [bx - nx, by - ny, z1]); k.quad([ax + nx, ay + ny, z0], [ax - nx, ay - ny, z0], [ax - nx, ay - ny, z1], [ax + nx, ay + ny, z1]); }
  } x += (F[c][0] + GAP) * h; }
}
/** board-marked concrete panel w wide between y0 and y1 in the plane z=0: narrow vertical boards of slightly different tone, tie holes */
function boards(k, w, y0, y1, seed = 1) {
  if (k.lod) { k.mat('concrete', '#aca18c').quad([-w / 2, y0, 0], [w / 2, y0, 0], [w / 2, y1, 0], [-w / 2, y1, 0]); return; }
  let r = seed * 7919 % 233280; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let x = -w / 2; x < w / 2 - .01;) { const b = Math.min(w / 2, x + .2 + rnd() * .22), v = Math.round((rnd() - .5) * 17), c = '#' + [172 + v, 161 + v, 140 + v].map(q => q.toString(16)).join(''); k.mat('concrete', c).quad([x, y0, 0], [b, y0, 0], [b, y1, 0], [x, y1, 0]); x = b; }
  k.mat('paint', '#4d4639'); for (let y = y0 + .9; y < y1 - .3; y += 1.8) for (let i = 0; i < Math.round(w / 2); i++) { const x = (i - (Math.round(w / 2) - 1) / 2) * 1.95; k.quad([x - .035, y - .035, .008], [x + .035, y - .035, .008], [x + .035, y + .035, .008], [x - .035, y + .035, .008]); }
}

export const meta = { name: 'Robert C. Weaver Federal Building (HUD)', lon: -77.02240, lat: 38.88410, front: 90, glow: 0.08, lod: [220, 800],
  replaces: ['b12781', 'b3101', 'b3102', 'b3103', 'b3104', 'b3105', 'b3106', 'b3107'], clear: [[-72, 5], [-62, -4], [8, -4], [8, 29], [-62, 29], [-62, 17], [-72, 17]],
  info: 'Marcel Breuer’s 1968 headquarters of the Department of Housing and Urban Development: a curving X of precast concrete windows raised on faceted piers, with Martha Schwartz’s floating ring canopies out front.' };
const CON = '#bdb4a2', CON2 = '#b2a996';
// inner lobby (under the raised floors)
const LOBBY = [[32.9,-14],[34.1,-28],[33,-40],[28,-43],[14.6,-38],[-51,-37],[-64,-41],[-73,-47],[-72,-37],[-71,-27],[-73,-16],[-64,-13],[-51,-17],[9,-17],[22,-13]];
const GL = '#7f9fb6', LINES = ['DEPARTMENT', 'OF', 'HOUSING', 'AND', 'URBAN', 'DEVELOPMENT'];
export function build(k) {
  // ten storeys: an open ground floor 5.65 m high, nine rows of windows above it (counted from photographs), parapet from LiDAR
  PN = 0; const L = k.lod, G = 5.65, FH = 3.7, NF = 9, TOP = G + NF * FH, H = 39.4, fp = FP.b12781, X = -20.5;
  if (L === 2) {
    k.mat('precast', CON).prism(fp, G, H, { bottom: true }); for (let f = 0; f < NF; f++) k.mat('glass', '#4a5a66').sweep([[.04, G + f * FH + 1.2], [.04, G + f * FH + 2.6]], fp);
    k.mat('glass', '#20282e').prism(LOBBY, -1.5, G, { top: false }); for (const r of runs(fp)) { const n = Math.max(1, Math.round(len(r) / 12.6)), p = resample(r, n); if (len(r) > 8) for (let i = 0; i < n; i++) frame(k, p[i], p[i + 1], () => k.mat('precast', CON2).box(5, G, 1.2, 0, 0, -1)); }
    signSlab(k);
    k.mat('roof', '#d8d6d0').prism([[35,-8],[34,-28],[38,-48],[22,-43],[-51,-40],[-76,-50],[-74,-27],[-76,-13],[-51,-9],[9,-9],[30,-4]], H, 47.9);
    canopies(k); return;
  }
  for (const r of runs(fp)) { const l = len(r); if (l < 1) continue;
    if (l < 7.5) { for (let i = 0; i < r.length - 1; i++) frame(k, r[i], r[i + 1], s => k.mat('precast', CON2).quad([-s / 2, G - 1.5, 0], [s / 2, G - 1.5, 0], [s / 2, H, 0], [-s / 2, H, 0])); continue; }
    const n = Math.max(1, Math.round(l / 3.15)), p = resample(r, n);
    for (let i = 0; i < n; i++) frame(k, p[i], p[i + 1], w => { for (let f = 0; f < NF; f++) unit(k, w, G + f * FH, FH, (f * 3 + i * 5) % 7 < 3 ? CON : '#b9af9c'); k.mat('precast', CON).quad([-w / 2, TOP, 0], [w / 2, TOP, 0], [w / 2, H, 0], [-w / 2, H, 0]); });
    // pairs of splayed legs, one pair to every four windows, carrying a deep transfer beam
    const m = Math.max(1, Math.round(l / 12.6)), q = resample(r, m), y = G - 1.5, y0 = -1.5;
    for (let i = 0; i < m; i++) frame(k, q[i], q[i + 1], w => {
      const top = w * .295, foot = w * .165;
      for (const s of [-1, 1]) { // each leg: inner edge near the slit, a ridge down the front, outer edge splaying out to the beam
        const v = (x, y, z) => [s * x, y, z], Q = (a, b, c, d) => s > 0 ? k.quad(a, b, c, d) : k.quad(d, c, b, a), i0 = v(.22, y0, -.75), i1 = v(.5, y, -.55), r0 = v(foot * .52, y0, -.25), r1 = v(top * .5, y, .02), o0 = v(foot, y0, -.85), o1 = v(top, y, -.1), b = z => a => [a[0], a[1], z];
        k.mat('precast', CON2); Q(i0, r0, r1, i1); k.mat('precast', '#a89f8c'); Q(r0, o0, o1, r1); k.mat('precast', '#9d947f'); Q(o0, b(-2.3)(o0), b(-2.3)(o1), o1); Q(b(-2.3)(i0), i0, i1, b(-2.3)(i1)); Q(b(-2.3)(o0), b(-2.3)(i0), b(-2.3)(i1), b(-2.3)(o1)); }
      k.mat('precast', CON2); k.quad([-w / 2, y, 0], [w / 2, y, 0], [w / 2, G, 0], [-w / 2, G, 0]); k.quad([-w / 2, y, -2.3], [w / 2, y, -2.3], [w / 2, y, 0], [-w / 2, y, 0]); k.quad([w / 2, y, -2.3], [-w / 2, y, -2.3], [-w / 2, G, -2.3], [w / 2, G, -2.3]);
      if (!L) { k.mat('paint', '#4f493e').quad([-w / 2 - .03, y, .008], [-w / 2 + .03, y, .008], [-w / 2 + .03, G, .008], [-w / 2 - .03, G, .008]); }
    });
  }
  // soffit, lobby glass and mullions
  k.mat('precast', '#a79f8e').prism(fp, G - .02, G, { top: false, bottom: true, walls: false });
  k.mat('glass', '#27333b').prism(LOBBY, -1.5, G, { top: false });
  if (!L) for (const r of runs(LOBBY, 80)) { const l = len(r), n = Math.round(l / 2.4), p = resample(r, Math.max(1, n)); k.mat('paint', '#55524b'); for (const q of p) k.box(.14, G, .14, q[0], 0, q[1]); k.sweep([[.08, 3.4], [.08, 3.6]], r, { closed: false }); }
  // roof, parapet coping and rooftop plant
  k.mat('roof', '#d6d4ce').prism(fp, H - .9, H - .8, { walls: false });
  k.mat('precast', '#c4bcaa').sweep([[0, H - .1], [.18, H - .1], [.18, H + .12], [-.4, H + .12], [-.4, H - .9]], fp);
  const PH = [[32.9,-8.2],[36.5,-5.5],[38.4,-7.9],[35.4,-17.1],[34.1,-28.2],[35.1,-37.3],[38.4,-48.1],[36.4,-50.6],[28.8,-45.5],[14.6,-40.7],[8.8,-40.2],[-51.3,-40.3],[-66.4,-44.4],[-76.4,-50.5],[-78.3,-48.1],[-75,-37.2],[-74,-26.8],[-76.4,-13],[-66,-12],[-51,-14],[9,-13],[22,-9]];
  k.mat('precast', CON2).prism(PH, H - .9, 43.4, { top: false }); k.mat('roof', '#c9c7c0').prism(PH, 43.3, 43.4, { walls: false });
  k.mat('paint', '#8f918e'); k.box(26, 4.5, 14, -20, 43.4, -27); k.box(10, 2.6, 8, 10, 43.4, -27); k.box(8, 3, 9, -48, 43.4, -28);
  signSlab(k);
  // entrance doors
  for (const s of [-1, 1]) k.at(X + s * 8.5, 0, -16.9, () => { k.mat('paint', '#2b2c2c').box(5, 3.2, .2, 0, 0, 0); k.mat('glass', '#3b4c55'); for (let i = -1.5; i <= 1.5; i++) k.box(1.05, 2.8, .1, i * 1.2, .1, .14); });
  k.light(X, 0, 4, { r: 16 }); k.light(-48, 0, 4, { r: 14 }); k.light(2, 0, 4, { r: 14 });
  canopies(k);
}
// The sign stands apart from the building: a board-marked concrete slab in the plaza by the south wing, turned toward Seventh Street.
// Place, turn, width and height are read off the 2024 LiDAR (7.8 x 2.5 m, 23 m high); the flagpole from its shadow on the 2025 aerial.
function signSlab(k) {
  const D = 2.5, TT = 23.2, J = [-1.5, 5, 9.95, 14.9, 19.85, TT], h = .73 / tw('DEVELOPMENT');
  frame(k, [-69, 13.8], [-62.35, 9.75], w => {
    k.mat('concrete', '#a1967f').box(w - .02, TT + 1.5 - .02, D - .16, 0, -1.5, -D / 2);
    const side = (W, seed) => { for (let i = 0; i < J.length - 1; i++) boards(k, W, J[i] + (i ? .04 : 0), J[i + 1] - (i < 4 ? .04 : 0), seed + i); };
    side(w, 3); k.at(0, 0, -D, Math.PI, () => side(w, 11)); k.at(w / 2, 0, -D / 2, Math.PI / 2, () => side(D, 19)); k.at(-w / 2, 0, -D / 2, -Math.PI / 2, () => side(D, 27));
    if (k.lod < 2) LINES.forEach((s, i) => k.at(0, 19.1 - i * h * w * 1.38, 0, () => metal(k, s, h * w, { t: .19, d: .16, off: .08 })));
    // the small sign by the steps, on the narrow end with its battered foot
    if (!k.lod) k.at(-w / 2, 0, -D / 2, -Math.PI / 2, () => { k.mat('concrete', '#b1a893').box(D + .35, 2.05, .3, 0, -1.5, .0); [['U.S. DEPARTMENT OF HOUSING', 3.36], ['AND URBAN DEVELOPMENT', 3.08]].forEach(([s, y]) => k.at(0, y, .01, () => metal(k, s, .13, { t: .17, d: .04, off: .03, face: '#5d6266', side: '#3f4346' }))); });
  });
  k.at(-80, 0, 25.2, () => k.flag(20, { w: 2.6 }));
}
// Martha Schwartz's plaza, positions read off the 2025 aerial: floating ring canopies, round grass planters with seat rims, painted gold discs
function canopies(k) {
  const C = [[-45.4,10.8],[-21,10.8],[3.4,10.8],[-57.3,21.7],[-33.1,21.8],[-8.7,21.7],[15.8,21.7]];
  for (const [x, z] of C) k.at(x, 0, z, () => {
    k.mat('paint', '#e9e9e5').lathe([[2.35, 4.02], [2.62, 3.72], [3.2, 3.7], [5.2, 4.02], [6.5, 4.36], [6.52, 4.44], [5.6, 4.5], [3.1, 4.42], [2.5, 4.3], [2.35, 4.02]], { seg: 80 });
    if (k.lod < 2) { k.mat('paint', '#b9bcbd'); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .3, s = Math.sin(a) * 4.5, c = Math.cos(a) * 4.5; k.limb([s, -.3, c], [s, 3.92, c], .075, .075, 8); } }
    if (!k.lod) { k.mat('paint', '#8b8c88'); for (let i = 0; i < 20; i++) k.at(0, 0, 0, i * Math.PI / 10, () => { k.quad([-.013, 3.685, 3.2], [-.013, 4.01, 5.2], [.013, 4.01, 5.2], [.013, 3.685, 3.2]); k.quad([-.013, 4.01, 5.2], [-.013, 4.345, 6.5], [.013, 4.345, 6.5], [.013, 4.01, 5.2]); }); }
    k.mat('paint', '#c99a3f').lathe([[2.3, .035], [0, .045]], { seg: 24 });
  });
  if (k.lod === 2) return;
  const P = [[-33.1,11,3.9],[-8.7,11,3.9],[15.6,11,3.9],[28,21.3,3.9],[-69.5,21.5,3.6]];
  for (const [x, z, r] of P) k.at(x, 0, z, () => { k.mat('concrete', '#d3cdc0').lathe([[r + .55, -.6], [r + .55, .28], [r + .72, .34], [r + .72, .5], [r, .52], [r - .06, .36]], { seg: 40 }); k.mat('grass').lathe([[r, .38], [r * .5, .5], [0, .54]], { seg: 32 }); });
  for (const x of [-45.4, -21, 3.4]) if (x !== -21) k.at(x, 0, -.6, () => { k.mat('concrete', '#d3cdc0').lathe([[4.1, -.6], [4.1, .46], [3.5, .5], [3.5, .34]], { seg: 32 }); k.mat('mulch', '#5b4038').lathe([[3.55, .36], [0, .42]], { seg: 24 }); });
  k.mat('paint', '#c99a3f'); for (const [x, z] of [[-33.5, -.3], [-9.2, -.3], [15.2, -.3], [27.4, 10.7], [40, 21.6]]) k.at(x, 0, z, () => k.lathe([[2.4, .035], [0, .045]], { seg: 28 }));
  // steel bollards along the Seventh Street kerb
  k.mat('paint', '#a9adb0'); for (let x = -66; x <= 40; x += 2.65) k.at(x, 0, 28.2, () => k.cylinder(.13, 1.0, { seg: 10, y: -.5 }).cylinder(.13, .95, { seg: 10 }));
}
