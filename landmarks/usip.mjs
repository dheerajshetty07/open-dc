import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'United States Institute of Peace', x: -1350.0, z: -379.4, front: 180, glow: 0.25, replaces: ['b1484'], lod: [300, 900],
  info: 'Moshe Safdie\'s 2011 headquarters facing the Lincoln Memorial, its atria covered by white translucent glass roofs that evoke the wings of a dove.' };
// Plan from the 2025 orthophoto, roof heights from the 2024 surface model (DC GIS), facades from photographs. Local +z is south, y 0 is 9.8 m NAVD88.
const STONE = '#cdb99e', JOINT = '#9a8a74', WHITE = '#e9e8e2', FLOOR = -1.6, DECK = 17.8, TOP = 18.9, BASE = 2.65;
const PITCH = 3.1, ROWS = [6.7, 8.4, 10.1, 11.8], LOGGIA = [13.85, 3.55]; // loggia bays, bottoms of the small window rows, loggia sill and height
// The site falls 6 m from north to south. Ground height along the outer walls by local z, from the terrain model.
const GRADE = [[-8, 2.4], [-4, 2.2], [0, 1.7], [4, 1.05], [8, .25], [12, -.43], [16, -1.2]];
const grade = z => { if (z <= -8) return 2.4; for (let i = 1; i < GRADE.length; i++) { const [a, p] = GRADE[i - 1], [b, q] = GRADE[i]; if (z <= b) return p + (q - p) * (z - a) / (b - a); } return -1.2; };
// smooth curve through control points, sampled evenly in parameter
const curve = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, q = k => P[Math.max(0, Math.min(n, k))]; return P[0].map((_, c) => { const a = q(i - 1)[c], b = q(i)[c], d = q(i + 1)[c], e = q(i + 2)[c]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }); };
// Roof shells: two plan edges a and b, both run the same way, and heights h[across][along] between them.
const FRONT = { a: [[-6, -1.2], [-8.6, 1.5], [-10.2, 4.7], [-11.3, 9], [-11.8, 13], [-11.4, 17], [-10.2, 21], [-8.2, 25], [-5.9, 27.8], [-3.3, 29.4]], b: [[-5.4, -.8], [-4, 1.8], [-2.4, 3.6], [-.8, 5.4], [.8, 7], [2.5, 8.3], [4.6, 9.9], [7, 11.4], [9.5, 13], [12.5, 14.3], [16.3, 15]], nu: 24, nv: 14,
  h: [[20.2, 20.2, 20.6, 20.7, 20.1, 19, 17.5, 15.3, 12.8], [20.2, 21.1, 21.9, 22.5, 22.5, 22.2, 21.4, 20, 18.6], [20.7, 21.8, 22.8, 23.6, 24, 24.1, 23.6, 22.5, 21.1], [21.3, 22.2, 23.4, 24.3, 24.7, 24.8, 24.4, 23.2, 21.6], [22.1, 23, 23.9, 24.6, 24.8, 24.7, 24, 22.5, 21.4]] };
const REAR = { a: [[-2.8, -7.8], [-1.3, -9.6], [1.4, -12.6], [4.6, -15.2], [8.5, -17], [12.8, -17], [16.2, -15.4], [18.6, -13], [20.2, -10.3], [19.7, -6], [18.4, -2], [17.4, 2], [16.6, 6.5], [16, 11.2]], b: [[-2.8, -7.8], [-1, -5], [.7, -2.3], [2.2, -.3], [3.8, 1.2], [5.3, 2.8], [6.8, 4.3], [8.3, 5.7], [10, 7.2], [11.5, 8.6], [13.5, 9.9], [16, 11.2]], nu: 26, nv: 11,
  h: [[19.7, 19.8, 19.8, 19.9, 20.4, 21, 20.6, 20.2, 20], [19.9, 20.5, 21.6, 22.6, 23.4, 23.6, 23.2, 21.9, 20.4], [20.4, 21.2, 22.6, 23.9, 24.5, 24.5, 23.9, 22.5, 20.7], [21, 21.6, 23, 24, 24.4, 24.1, 23.2, 21.9, 20.9], [21.4, 22, 22.8, 23, 23.1, 22.8, 22.2, 21.6, 21]] };
const ARCH = { a: [[-6.5, -7.5], [-6.3, -4], [-5.3, -.5], [-4, 1.8], [-2.4, 3.6], [-.8, 5.4], [.8, 7], [2.5, 8.3], [4.6, 9.9], [7, 11.4], [9.5, 13], [12.5, 14.3], [16.5, 14.8]], b: [[-2.8, -7.8], [-1, -5], [.7, -2.3], [2.2, -.3], [3.8, 1.2], [5.3, 2.8], [6.8, 4.3], [8.3, 5.7], [10, 7.2], [11.5, 8.6], [13.5, 9.9], [16.5, 11.6]], nu: 22, nv: 4,
  h: [[22.2, 22.2, 22.7, 23.9, 24.6, 24.7, 24.4, 23.2, 22.1], [22.9, 24, 24.8, 25.6, 25.7, 25.7, 25.4, 24.2, 22], [22.7, 25, 26, 26.7, 26.7, 26.6, 25.9, 24.8, 21.9], [21.8, 24.5, 25.8, 26.1, 26.3, 25.9, 25.1, 24, 21.7], [21.4, 23.3, 25, 24.9, 24.7, 24.4, 24.1, 23, 21.4]] };
const NORTH = { a: [[-25.3, -5.4], [-22, -10.6], [-19, -14.4], [-16, -16.8], [-13, -18.2], [-10, -19.5], [-7, -20.8], [-4, -22], [-1, -22.9], [2, -23.4], [5.5, -23.5], [9.6, -23.5]], b: [[-39.8, -19.6], [-34, -23], [-28.5, -26.2], [-24.5, -27.7], [-20.5, -29], [-16.5, -30], [-12.5, -30.8], [-8.5, -31.4], [-4, -31.7], [.5, -31.8], [5, -31.7], [9.6, -31.4]], nu: 34, nv: 9,
  h: [[20.1, 21.6, 22.2, 21.8, 21.3, 21.5, 21.5, 21.2, 21.2], [23.7, 24.7, 24.6, 24.3, 23.9, 23.9, 23.7, 23.3, 22.7], [24.1, 24.9, 25, 24.9, 24.7, 24.2, 23.5, 22.8, 21.9], [22.9, 23.1, 23.2, 23.1, 22.8, 22.4, 21.9, 21.2, 20.4], [19.3, 19.5, 19.4, 19.2, 19.2, 19.2, 19.2, 19.1, 19]] };
const surface = S => { const rows = S.h.map(r => r.map(v => [v])); return (u, v, dy = 0) => { const p = curve(S.a, u), q = curve(S.b, u); return [p[0] + (q[0] - p[0]) * v, curve(rows.map(r => curve(r, u)), v)[0] + dy, p[1] + (q[1] - p[1]) * v]; }; };
// height just inside the underside of a shell above x, z: where glass and posts meet it
const under = (at, x, z) => { let y = 0, d = 1e9; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 24; j++) { const p = at(i / 60, j / 24), e = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (e < d) { d = e; y = p[1]; } } return y - .3; };
export function build(k) {
  const L = k.lod, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mid = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // ---- the lattice shells: white panels over a glowing underside, with the steel grid on both faces
  const shell = S => {
    const at = surface(S), nu = Math.max(6, Math.round(S.nu * [1, .6, .35][L])), nv = Math.max(2, Math.round(S.nv * [1, .6, .35][L]));
    const rises = (a, b, c) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0, face = (a, b, c, d, up, n) => (rises(a, b, c) === up ? k.quad(a, b, c, d, null, n) : k.quad(a, d, c, b, null, n && [n[0], n[3], n[2], n[1]]));
    const normal = (u, v) => { const e = .02, p = sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), q = sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1, s = n[1] < 0 ? -1 : 1; return Math.abs(n[1] / l) < .05 ? [0, 1, 0] : n.map(c => c * s / l); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([p, q]) => [p / nu, q / nv]);
      k.glow(.9); k.mat('paint', '#eceeec'); face(...c.map(p => at(...p)), true, c.map(p => normal(...p)));
      k.mat('emissive', '#aaa797'); face(...c.map(p => at(...p, -.35)), false);
    }
    if (L === 0) { k.solid(false); // grid
      const strip = (p, q, du, dv) => { for (const [dy, w, tint, up] of [[.03, .035, '#aeb6b8', true], [-.39, .055, '#6f6d61', false]]) { const o = (r, s) => { const a = at(...r, dy), t = sub(at(Math.min(1, r[0] + du), Math.min(1, r[1] + dv)), at(Math.max(0, r[0] - du), Math.max(0, r[1] - dv))), l = Math.hypot(...t) || 1; return a.map((c, i) => c + t[i] / l * w * s); }; k.glow(up ? .1 : 0); k.mat('paint', tint); face(o(p, -1), o(q, -1), o(q, 1), o(p, 1), up); } };
      for (let i = 1; i < nu; i++) for (let j = 0; j < nv; j++) strip([i / nu, j / nv], [i / nu, (j + 1) / nv], .01, 0);
      for (let j = 1; j < nv; j++) for (let i = 0; i < nu; i++) strip([i / nu, j / nv], [(i + 1) / nu, j / nv], 0, .01);
      k.solid(true); }
    // rim, one face per side wound to look away from the shell: two faces in one plane flicker
    k.glow(.25); k.mat('paint', '#f0f1ee');
    const rim = (p, q, [ix, , iz]) => { const [a, b, c, d] = [at(...p, -.42), at(...q, -.42), at(...q, .1), at(...p, .1)]; if ((b[0] - a[0]) * (iz - a[2]) - (b[2] - a[2]) * (ix - a[0]) < 0) k.quad(a, b, c, d); else k.quad(b, a, d, c); };
    for (let i = 0; i < nu; i++) for (const v of [0, 1]) rim([i / nu, v], [(i + 1) / nu, v], at((i + .5) / nu, .5));
    for (let j = 0; j < nv; j++) for (const u of [0, 1]) rim([u, j / nv], [u, (j + 1) / nv], at(.5, (j + .5) / nv));
    return at;
  };
  // ---- clear glazing between posts at pts, from y0 (number or function) up to top(x, z)
  const glazed = (pts, y0, top, { rows = 1.65, first = 2.4, bars = true } = {}) => {
    const lo = p => (typeof y0 === 'function' ? y0(...p) : y0), H = pts.map(p => top(...p)), slim = L === 0 && bars;
    for (let i = 0; i + 1 < pts.length; i++) { const p = pts[i], q = pts[i + 1], a = lo(p), b = lo(q), len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      k.glow(.8).mat('glass', '#4f6b76').pane([p[0], a, p[1]], [q[0], b, q[1]], [q[0], H[i + 1], q[1]], [p[0], H[i], p[1]]); k.glow(.25);
      if (L < 2 && bars) k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, Math.atan2(p[1] - q[1], q[0] - p[0]), () => { k.solid(false); k.mat('paint', '#e4e7e5'); const y1 = Math.max(H[i], H[i + 1]);
        for (let y = a + first; y < y1 - .2; y += rows) { const t0 = y > H[i] ? (y - H[i]) / (H[i + 1] - H[i]) : 0, t1 = y > H[i + 1] ? (H[i] - y) / (H[i] - H[i + 1]) : 1; if (t1 > t0) k.box(len * (t1 - t0), .08, .1, -len / 2 + len * (t0 + t1) / 2, y, .03, 'b'); }
        k.solid(true); }); }
    if (slim) { k.mat('paint', '#4a5052').solid(false); pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)]; k.at(p[0], lo(p), p[1], Math.atan2(r[1] - q[1], q[0] - r[0]), () => k.box(.09, H[i] - lo(p), .16)); }); k.solid(true); }
  };
  const door = (w = 1.9, h = 2.3) => { if (L < 2) { k.mat('paint', '#eceeec').solid(false); for (const x of [-w / 2, 0, w / 2]) k.box(x ? .12 : .16, h, .14, x, 0, 0); k.box(w + .12, .14, .14, 0, h, 0); k.solid(true); } };
  // ---- stone fronts: loggia over four rows of paired small windows, one low row, blank flared base. Outside lies to the right of travel.
  const along = (a, b, fn) => k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => fn(Math.hypot(b[0] - a[0], b[1] - a[1])));
  const pane = (tint, bar) => (q, o) => { const a = o.w / 2; q.mat('glass', tint); q.quad([-a, 0, 0], [a, 0, 0], [a, o.h, 0], [-a, o.h, 0]); if (L === 0 && bar) { q.mat('paint', '#59605e').solid(false); q.box(o.w, .06, .06, 0, bar, .03, 'b'); q.box(.05, o.h, .06, 0, 0, .03, 'b'); q.solid(true); } };
  const small = pane('#2c3d41'), tall = pane('#3c5354', 1.1);
  const stone = (a, b, { bays = 0, m, low = [], rows = ROWS, open = () => false, extra = [], slits = false, joints = true, gaps = [] } = {}) => along(a, b, len => {
    m ??= (len - bays * PITCH) / 2; const X = i => -len / 2 + m + PITCH * (i + .5), wz = x => a[1] + (b[1] - a[1]) * (x + len / 2) / len, o = [...extra], up = [];
    if (L === 2) { if (bays) for (const y of rows) o.push({ x: X((bays - 1) / 2), y: y - BASE, w: bays * PITCH - .5, h: 1.3, reveal: .3, fill: small }); }
    else for (let j = 0; j < bays * 2; j++) { const x = X(j / 2 - .25); for (const y of rows) if (y > grade(wz(x)) + .2) o.push({ x, y: y - BASE, w: 1.08, h: 1.3, reveal: .55, fill: small }); if (low.includes(j) && 3.3 > grade(wz(x)) + .2) o.push({ x, y: 3.3 - BASE, w: 1.08, h: 1.5, reveal: .55, fill: small }); }
    if (slits && L < 2) for (let i = 0, n = Math.floor((len - 2.4) / 1.75); i < n; i++) { const x = (i - (n - 1) / 2) * 1.75; if (gaps.some(([p, q]) => x > p && x < q)) continue; o.push({ x, y: 9.4 - BASE, w: .62, h: 7.8, reveal: .5, fill: small }, { x, y: 4.6 - BASE, w: .62, h: 3.6, reveal: .5, fill: small }); }
    for (let i = 0; i < bays; i++) { const v = open(i); up.push({ x: X(i), y: LOGGIA[0] - 13.6, w: 2.55, h: LOGGIA[1], reveal: v ? .9 : .75, fill: v ? 'void' : tall }); }
    const paint = () => k.glow(.25).mat('paint', STONE), any = up.some(q => q.fill === 'void'), split = bays ? 13.6 : TOP;
    paint(); k.at(0, BASE, 0, () => k.wall(len, split - BASE, o, { t: .45, top: !bays })); if (bays) { paint(); k.at(0, split, 0, () => k.wall(len, TOP - split, up, { t: any ? .9 : .45, back: any, top: true })); } if (!any) k.quad([len / 2, DECK, -.45], [-len / 2, DECK, -.45], [-len / 2, TOP, -.45], [len / 2, TOP, -.45]);
    if (L === 0 && joints) { k.glow(.2).mat('paint', JOINT).solid(false); const hl = (y, x0 = -len / 2, x1 = len / 2) => k.quad([x0, y - .018, .02], [x1, y - .018, .02], [x1, y + .018, .02], [x0, y + .018, .02]), vl = (x, y0, y1) => k.quad([x - .018, y0, .02], [x + .018, y0, .02], [x + .018, y1, .02], [x - .018, y1, .02]);
      if (!slits) { for (const y of [2.95, ...(extra.length ? [] : [4.98]), 6.5, ...(extra.length ? [] : [8.2, 9.9]), 11.6, 13.45, 17.6]) hl(y); for (let i = 0; i <= Math.round(len / PITCH); i++) { const x = bays ? X(i - .5) : -len / 2 + i * PITCH; if (Math.abs(x) > len / 2 - .3) continue; vl(x, 17.6, TOP); if (!extra.length) vl(x + PITCH / 4, 4.98, 6.5); } } else for (const y of [8.8, 17.6]) hl(y);
      k.solid(true); }
  });
  // flared base below the wall, leaning out .17 per metre; door: [x0, x1, top] in the wall's own frame
  const flare = (a, b, door) => along(a, b, len => { const y0 = -3, z = y => (BASE - y) * .17, q = (x0, x1, lo, hi) => { const e = y => (x0 === -len / 2 ? [x0 - z(y), x1 + (x1 === len / 2 ? z(y) : 0)] : [x0, x1 + (x1 === len / 2 ? z(y) : 0)]), p = e(lo), r = e(hi); k.quad([p[0], lo, z(lo)], [p[1], lo, z(lo)], [r[1], hi, z(hi)], [r[0], hi, z(hi)]); };
    k.glow(.25).mat('paint', STONE); if (!door) q(-len / 2, len / 2, y0, BASE); else { const [x0, x1, t] = door; q(-len / 2, x0, y0, BASE); q(x1, len / 2, y0, BASE); q(x0, x1, t, BASE);
      for (const x of [x0, x1]) k.quad([x, y0, z(y0)], [x, y0, -1], [x, t, -1], [x, t, z(t)]); k.quad([x0, t, z(t)], [x1, t, z(t)], [x1, t, -1], [x0, t, -1]); k.glow(.9).mat('glass', '#5d7372').quad([x0, y0, -.9], [x1, y0, -.9], [x1, t, -.9], [x0, t, -.9]); k.glow(.25); }
    if (L === 0) { k.glow(.2).mat('paint', JOINT).solid(false); for (let x = -len / 2 + PITCH; x < len / 2 - 1; x += PITCH) { if (door && x > door[0] - .2 && x < door[1] + .2) continue; k.quad([x - .018, y0, z(y0) + .02], [x + .018, y0, z(y0) + .02], [x + .018, BASE, .02], [x - .018, BASE, .02]); } k.solid(true); } });
  // office fronts lining the atria, seen through the glass: white frames, one wide opening per floor
  const lining = (pts, y0) => { for (let i = 0; i + 1 < pts.length; i++) along(pts[i], pts[i + 1], len => { const o = [], n = Math.max(1, Math.round(len / 3)), w = len / n; for (let j = 0; j < n; j++) for (let y = 14.2; y > y0; y -= 3.6) o.push({ x: -len / 2 + w * (j + .5), y: y - y0, w: w - .55, h: 2.5, reveal: .4, fill: pane('#7d8c8e') }); k.glow(1).mat('paint', '#d9dcd9'); k.at(0, y0, 0, () => k.wall(len, DECK - y0, o)); }); k.glow(.25); };
  const line = (P, n) => Array.from({ length: n + 1 }, (_, i) => curve(P, i / n));
  // dove and olive emblem reduced to a ring and a fan, flat in the xy plane, radius 1
  const emblem = (n = 5) => { k.solid(false); for (let i = 0; i < 48; i++) { const p = i / 48 * Math.PI * 2, q = (i + 1) / 48 * Math.PI * 2, c = (a, r) => [Math.cos(a) * r, Math.sin(a) * r, 0]; k.quad(c(p, .88), c(p, 1), c(q, 1), c(q, .88)); } for (let i = -n; i <= n; i++) { const a = i * .24, dx = Math.sin(a), dy = Math.cos(a), len = .66 * dy + Math.sqrt(.82 ** 2 - (.66 * dx) ** 2), c = (r, w) => [dx * r + dy * w, -.66 + dy * r - dx * w, 0]; k.quad(c(.14, -.012), c(.14, .012), c(len, .05), c(len, -.05)); } k.solid(true); };

  // ---- roofs
  const front = shell(FRONT), rear = shell(REAR), arch = shell(ARCH), north = shell(NORTH);
  const rearEdge = line(REAR.a, 20), frontEdge = line(FRONT.a, 20).filter(p => p[1] < 17), northS = line(NORTH.a, 20), northN = line(NORTH.b, 22).filter(p => p[0] > -36);
  k.glow(.25).mat('roof', '#cfcdc6').prism([[-25, 17.2], [-11.3, 17.2], ...frontEdge.slice().reverse(), [-6.5, -7.5], ...rearEdge.filter(p => p[1] < 1.5 || p[0] < 10), [17.5, 1.5], [29.8, 1.5], [29.8, -9.5], [26.3, -9.5], [26.3, -17], [29.8, -17], [29.8, -29.6], [9.6, -29.6], ...northS.slice().reverse(), [-25, -6]], DECK - .2, DECK, { walls: false });
  k.prism([[-36, -38.7], [-36, -22], ...northN, [9.6, -38.7]], DECK - .2, DECK, { walls: false });
  // clear strips between the roof decks and the shell edges, and beside the raised arch
  const skirt = (at, edge, y0, n) => glazed(Array.from({ length: n + 1 }, (_, i) => edge(i / n)).map(([u, v]) => { const p = at(u, v); return [p[0], p[2], p[1]]; }), y0, (x, z, y) => y - .3, { first: 9 });
  const deckY = (x, z) => (z > 1.5 && x > 12 ? 14 : DECK);
  skirt(front, t => [t * .52, .02], DECK, 14); skirt(rear, t => [t, .02], deckY, 24); skirt(arch, t => [.01, t], DECK, 3); skirt(arch, t => [.99, t], 14, 3); skirt(north, t => [t, .03], DECK, 22); skirt(north, t => [.08 + t * .92, .97], DECK, 22);
  for (let i = 0; i < 22; i++) { const p = arch(i / 22, .99, -.3), q = arch((i + 1) / 22, .99, -.3), r = [p[0], under(rear, p[0], p[2]), p[2]], s = [q[0], under(rear, q[0], q[2]), q[2]]; if (p[1] > r[1] && q[1] > s[1]) k.glow(.8).mat('glass', '#8fa3a8').quad(r, s, q, p); }
  // ---- the atria behind the glass
  if (L < 2) {
    lining([[-10.9, 17.2], [-10.9, 8], [-9.6, 4.4], [-7.4, .8], [-6.2, -3.5], [-3.6, -7.6], [-.6, -11], [3.4, -14.2], [8.2, -16.4], [12.8, -16.5], [16, -14.6], [18.4, -11.5], [19.4, -7], [18, -2], [16.4, 3], [14.5, 8], [14.5, 17.2]], FLOOR);
    lining([...northN.map(p => [p[0], p[1] + .3]).filter((_, i, l) => i % 2 === 0 || i === l.length - 1), [9.5, -23.7], ...northS.map(p => [p[0] - .2, p[1] - .2]).filter((_, i) => i % 2 === 0).reverse()], 6.4);
    k.mat('granite', '#c9c5ba').prism([[-36, -22], ...northN, [9.6, -23.5], ...northS.slice().reverse()], 6.2, 6.4, { walls: false });
  }
  // ---- stone blocks
  const A = [-25, 17.2], B = [-10.9, 17.2], C = [14.5, 17.2], D = [29.8, 17.2];
  stone(A, B, { bays: 4, low: [1, 2, 3, 4, 5, 6] }); flare(A, B, [1.6, 6.2, 1.05]);
  stone([-25, -6], A, { bays: 7, m: .5, low: [4, 5, 6, 7, 10, 11] }); flare([-25, -6], A);
  stone(C, D, { bays: 4, low: [1, 2, 3, 4, 5, 6], open: () => true }); flare(C, D);
  stone(D, [29.8, -9.5], { bays: 8, low: [1, 2, 3, 4], open: i => i < 5 }); flare(D, [29.8, -9.5]);
  stone([-36, -38.7], [-36, -22], { bays: 5 }); stone([9.6, -38.7], [-36, -38.7], { slits: true, gaps: [[-1, 9]] }); stone([9.6, -29.6], [9.6, -38.7], { slits: true });
  stone([29.8, -29.6], [9.6, -29.6], { slits: true }); stone([29.8, -9.5], [26.3, -9.5]); stone([26.3, -17], [29.8, -17]);
  for (const [p, q] of [[[-36, -38.7], [-36, -22]], [[9.6, -38.7], [-36, -38.7]], [[9.6, -29.6], [9.6, -38.7]], [[29.8, -29.6], [9.6, -29.6]], [[29.8, -9.5], [26.3, -9.5]], [[26.3, -17], [29.8, -17]], [[29.8, -17], [29.8, -29.6]]]) flare(p, q);
  // open roof terrace behind the east wing's loggia
  k.mat('granite', '#cbbfa8').prism([[14.6, 17], [16, 11], [17.4, 1.5], [29.4, 1.5], [29.4, 17]], 13.8, 14, { walls: false });
  k.glow(.5).mat('glass', '#54696c').quad([17.4, 14, 1.5], [29.8, 14, 1.5], [29.8, DECK, 1.5], [17.4, DECK, 1.5]); k.glow(.25);
  // recessed glass bay on 23rd Street, then the entrance block with its lettering
  if (L < 2) { k.mat('paint', '#e4e7e5'); for (let y = 4.2; y < DECK; y += 1.65) k.box(.1, .08, 7.5, 26.33, y, -13.25); for (let z = -16; z < -10; z += 1.5) k.box(.1, DECK, .08, 26.33, 0, z); } k.mat('glass', '#4f6b76').quad([26.3, 0, -9.5], [26.3, 0, -17], [26.3, TOP, -17], [26.3, TOP, -9.5]);
  stone([29.8, -17], [29.8, -29.6], { bays: 3, rows: [10.1, 11.8], extra: [{ x: .6, y: .02, w: 8.2, h: 2.75, reveal: 1.1, fill: pane('#4b6362') }] });
  k.at(29.8, 0, -23.3, Math.PI / 2, () => { k.at(0, 7.1, .03, () => k.text('UNITED STATES INSTITUTE OF PEACE', { size: .34, color: '#5c6068' })); k.at(5.5, 4.1, .03, () => k.text('2301', { size: .13, color: '#3c3a36' }));
    if (L < 2) { k.at(-2.1, 4.05, -1.05, () => { k.mat('paint', '#23539c').scale(1.28); emblem(); }); k.at(3.5, BASE, -1, () => door()); k.mat('iron').solid(false); for (const x of [-.7, .8, 2.2]) k.box(.12, 2.75, .1, x, BASE, -1.05); k.solid(true); } });
  // ---- great hall: clear glass on a shallow curve between the two blocks, under the front shell
  const bow = 1.25, R = (12.7 ** 2 + bow ** 2) / (2 * bow), hall = Array.from({ length: 8 }, (_, i) => { const x = B[0] + (C[0] - B[0]) * i / 7; return [x, 17.2 + Math.sqrt(R * R - (x - 1.8) ** 2) - (R - bow)]; });
  glazed(hall, FLOOR, (x, z) => under(front, x, z), { rows: 1.86 }); for (const i of [1, 5]) k.at((hall[i][0] + hall[i + 1][0]) / 2, FLOOR, (hall[i][1] + hall[i + 1][1]) / 2 + .08, Math.atan2(hall[i][1] - hall[i + 1][1], hall[i + 1][0] - hall[i][0]), () => door());
  // three parallel struts, straight out from a glazing bar on mullions 1 to 3 to the overhang; triangulated from three photographs
  if (L < 2) { k.mat('paint', WHITE).solid(false); for (const [x, z] of hall.slice(1, 4)) k.limb([x, FLOOR + 2.4 + 5 * 1.86, z + .1], [x - .3, under(front, x - .3, z + 6.5), z + 6.5], .11, .11, 8); k.solid(true); }
  // ---- west atrium: clear glass over a stone base, under the arched end of the north shell
  const w0 = [-36, -22], w1 = [-25, -6]; along(w0, w1, len => { const o = []; if (L < 2) for (let i = 0; i < 8; i++) o.push({ x: (i - 3.5) * 2.1, y: 6.3, w: 1.05, h: 1.4, reveal: .5, fill: small }); k.glow(.25).mat('paint', STONE); k.at(0, -3, 0, () => k.wall(len, 9.4, o, { t: 1, top: true })); });
  glazed(Array.from({ length: 9 }, (_, i) => [w0[0] + (w1[0] - w0[0]) * i / 8, w0[1] + (w1[1] - w0[1]) * i / 8]), 6.4, (x, z) => under(north, x, z), { first: 1.65 });
  // the thin link to the older buildings on Navy Hill
  k.mat('paint', STONE).box(4, 12.4, 16.2, 4, -1.5, -46.9);
  k.mat('paint', STONE).box(46, 7.5, 16, -10, -1.5, -47);
  // the old Navy Hill house that shares the survey outline
  const house = Kit.rect(28.8, 18.4, -28.6, -68.6);
  k.mat('brick', '#a5705a'); { const p = Kit.ccw(house); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, -1.5, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => { const o = [], n = L === 2 ? 0 : Math.floor(len / 3.4); for (let q = 0; q < n; q++) for (const y of [10.2, 13.8, 17.2]) o.push({ x: (q - (n - 1) / 2) * 3.4, y, w: 1.3, h: 2.1, reveal: .25, fill: pane('#2c3840', 1.05) }); k.mat('brick', '#a5705a'); k.wall(len, 21.6, o); if (L < 2) k.trims(o, { mat: 'paint', tint: '#e3ded2', w: .12, d: .06 }); }); } }
  k.mat('limestone', '#d8d1bf').at(0, 20.1, 0, () => k.sweep([[0, -.3], [.35, -.1], [.35, .1], [0, .1]], house));
  k.mat('slate', '#565b61').at(-28.6, 20.15, -68.6, () => k.hip(28.8, 18.4, 3.3, { over: .4 }));

  // ---- forecourt, 2 to 3.5 m below the anchor. A curved stone wall carries the name and holds a terrace in front of the hall.
  const wall = [...line([[-11.2, 17.6], [-10.4, 20], [-8.9, 23], [-7, 25.8], [-4.7, 28.3], [-2, 30.3], [1, 31.8], [4.5, 32.9], [8, 33.4], [12, 33], [15.7, 31.9], [19.2, 30.4]], [44, 33, 11][L]), [14.7, 17.4]], top = FLOOR + .75;
  k.glow(.25).mat('paint', STONE).sweep([[0, -4], [0, top], [-.45, top], [-.45, FLOOR]], wall, { closed: false, caps: false });
  k.mat('granite', '#c8bfae').prism([...wall, [14.5, 8], [16.4, 3], [18, -2], [18.4, -11.5], [12.8, -16.5], [3.4, -14.2], [-3.6, -7.6], [-9.6, 4.4], [-10.9, 8]], -4, FLOOR, { walls: false });
  // lettering is flat, so each word gets its own tangent to the curve; widths in units of cap height
  const words = [['UNITED', 6.07], ['STATES', 5.79], ['INSTITUTE', 8.56], ['OF', 2.16], ['PEACE', 5.27]], size = .32, gap = .55, run = wall.slice(0, -1).reverse(); let s = 2.2;
  const onWall = d => { for (let i = 0; i + 1 < run.length; i++) { const [p, q] = [run[i], run[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d <= l) return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; d -= l; } return run.at(-1); };
  for (const [word, w] of words.reverse()) { const l = w * size, p = onWall(s + l), q = onWall(s), c = onWall(s + l / 2), ry = Math.atan2(p[1] - q[1], q[0] - p[0]); k.at(c[0] + Math.sin(ry) * .03, top - .42, c[1] + Math.cos(ry) * .03, ry, () => k.text(word, { size, color: '#6a5b47' })); s += l + gap * size; }
  if (L === 0) { k.solid(false); for (let i = 0; i < 7; i++) { const x = 11.4 + i * 1.2, z = 34.5 + (i % 2) * .4 - (x - 11.4) * .22, r = .42 + (i * 7 % 5) * .04; k.mat('hedge', i % 3 ? '#4b6a34' : '#5b7a52').ellipsoid(r, r * .85, r, { x, y: -2.35 - .022 * (x - 4) - .1 * (z - 34.5) + r * .5, z, seg: 10 }); } k.solid(true); }
  // low planter wall and the medallion with its crescent bench, open to the south-east
  if (L < 2) { k.mat('paint', '#d8cbb4').sweep([[0, -3.6], [0, -2.32], [-.4, -2.32], [-.4, -3.6]], line([[20.7, 36.5], [23, 35.4], [25.5, 34.6], [28, 34.2], [30.8, 34.3]], 14), { closed: false });
    k.at(28, -3.37, 42, () => { k.rotX(.023).rotZ(-.011);
      k.mat('granite', '#8d8880').cylinder(2.25, .45, { y: -.4, seg: 48 });
      k.mat('granite', '#ddd8cb').at(0, .075, 0, Math.PI / 4, () => { k.rotX(-Math.PI / 2).scale(2.2); emblem(); });
      const a0 = 125 / 180 * Math.PI, a1 = 357 / 180 * Math.PI, ro = 3.4, ri = 2.9, y0 = -.6, y1 = .45;
      k.mat('paint', '#e2ded2').lathe([[ro, y0], [ro, y1], [ri, y1], [ri, y0]], { seg: 64, a0, a1 });
      k.at(0, 0, 0, a0, () => k.quad([0, y0, ri], [0, y0, ro], [0, y1, ro], [0, y1, ri])); k.at(0, 0, 0, a1, () => k.quad([0, y0, ro], [0, y0, ri], [0, y1, ri], [0, y1, ro])); }); }
  // glass canopy on two rods over the south-west door
  if (L < 2) k.at(-14.05, 0, 17.2, () => { k.solid(false).mat('iron', '#6f7676').box(5.6, .12, 3.1, 0, 1.12, 1.95); for (const x of [-1.6, 1.6]) k.limb([x, 1.2, 3.2], [x, 3, 0], .03, .03, 6); k.at(-1.1, FLOOR, -.8, () => door()); k.at(1.3, FLOOR, -.8, () => door()); k.solid(true); });
  if (L < 2) k.at(34, -2.6, 24, () => k.flag(15));
  for (const x of [-8, 1, 10]) k.light(x, 4, 27, { r: 13, color: '#fff0d8', s: .9 }); k.light(-14, 2, 21, { r: 9, s: .8 }); k.light(32, 5, -23, { r: 10, s: .8 });
}
