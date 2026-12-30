// Dumbarton Bridge (1914-15), Glenn & Bedford Brown with Daniel B. Luten: Q Street over Rock Creek and the parkway on five arches, on a curve.
// Everything hangs on that curve: u = metres east of the middle along the centre line, o = metres out from it on side sg (1 south, -1 north); y is NAVD88.
import { cast, buffalo, warrior, feathers } from './_dumbarton.mjs';
export const meta = { name: 'Dumbarton Bridge', x: -1386.512, z: -2362.447, y: 0, front: 152.292, glow: 0.04, lod: [170, 700], replaces: ['b17715'],
  info: 'Q Street crosses Rock Creek on a curve here. Glenn Brown’s bridge of 1915 is guarded by four bronze buffalo by A. Phimister Proctor, and 56 stone heads modelled on a life mask of the Lakota leader Kicking Bear look down from its sides.' };

const { abs, sin, cos, sqrt, min, max, hypot, PI } = Math, R = 143.375;
const WALL = '#c8a878', WALL2 = '#bd9c6d', STONE = '#d0b88e', STONE2 = '#c4ab82', RING = '#cdb48a', TOP = '#a39a88', DARK = '#8b8271', SOFFIT = '#a88f6c', ASHLAR = '#c6ad86', RAIL = '#5b4a3c', GREEN = '#9fb39a', PLAQUE = '#2b2926', GROOVE = '#8d7d62', DIE = '#b8a68a', LEDGE = '#9d9079';
const MID = 3.8, HALF = 6.1, PITCH = 15.1, SPRING = 10.5, CROWN = 16.9, BELT = 18.6; // the great arches
const BAYS = 29, BAY = 2.572, A0 = MID - BAYS * BAY / 2, A1 = -A0 + 2 * MID, E0 = -37.4, E1 = 43.4; // the arcade under the pavement, and the ends of the bridge
const FACE = 5.6, OUT = 7.5, CROSS = 1.8; // arch wall, arcade wall, half width of the arches through the piers
const walk = u => 23.1 - 0.25 * ((u - 3) / 40) ** 2; // pavement

export function build(k) {
  const L = k.lod;
  const P = (sg, u, o, y) => { const a = u / R, r = R + sg * o; return [r * sin(a), y, r * cos(a) - R]; };
  /** quad on side sg from points [u, o, y] given counter-clockwise as seen from outside the south side; the north side is its mirror */
  const Q = (sg, a, b, c, d) => { const p = [a, b, c, d], w = p.map(q => P(sg, ...q)), flat = Math.abs(a[2] - c[2]) < Math.abs(a[1] - d[1]) * 0.6, t = p.map(q => flat ? [q[0], q[1]] : Math.abs(a[0] - b[0]) + Math.abs(b[0] - c[0]) < 0.01 ? [q[1], q[2]] : [q[0], q[2]]); sg > 0 ? k.quad(...w, t) : k.quad(w[3], w[2], w[1], w[0], [t[3], t[2], t[1], t[0]]); };
  const sides = fn => { fn(1); fn(-1); };
  /** box in curve space */
  const B = (sg, u0, u1, o0, o1, y0, y1, skip = '') => { const s = f => !skip.includes(f);
    if (s('f')) Q(sg, [u0, o1, y0], [u1, o1, y0], [u1, o1, y1], [u0, o1, y1]); if (s('b')) Q(sg, [u1, o0, y0], [u0, o0, y0], [u0, o0, y1], [u1, o0, y1]);
    if (s('r')) Q(sg, [u1, o1, y0], [u1, o0, y0], [u1, o0, y1], [u1, o1, y1]); if (s('l')) Q(sg, [u0, o0, y0], [u0, o1, y0], [u0, o1, y1], [u0, o0, y1]);
    if (s('u')) Q(sg, [u0, o1, y1], [u1, o1, y1], [u1, o0, y1], [u0, o0, y1]); if (s('d')) Q(sg, [u0, o0, y0], [u1, o0, y0], [u1, o1, y0], [u0, o1, y0]); };
  /** band along the curve: profile [[o, y]...] from the foot of its outside, over the top and down the inside */
  const band = (sg, u0, u1, prof, step = L === 2 ? 20 : L ? 5.2 : 2.6, lift = false) => { const n = Math.max(1, Math.round((u1 - u0) / step)); for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, ya = lift ? walk(a) : 0, yb = lift ? walk(b) : 0; for (let j = 0; j < prof.length - 1; j++) { const [p, q] = [prof[j], prof[j + 1]]; Q(sg, [a, p[0], p[1] + ya], [b, p[0], p[1] + yb], [b, q[0], q[1] + yb], [a, q[0], q[1] + ya]); } } };

  // ---- the five arches
  const arcs = Array.from({ length: 5 }, (_, i) => MID + (i - 2) * PITCH), RISE = CROWN - SPRING, T = 0.62; // T = depth of the ring
  const hc = CROSS / RISE, N = [18, 8, 5][L], ang = []; // angles from the west springing over the top, with a stop at the crown of the cross arches
  { const t = Math.asin(hc), m = L ? 1 : 3; for (let i = 0; i <= m; i++) ang.push(t * i / m); for (let i = 1; i < N; i++) ang.push(t + (PI - 2 * t) * i / N); for (let i = m; i >= 0; i--) ang.push(PI - t * i / m); }
  const cross = y => { const h = (y - SPRING) / CROSS; return h >= 1 ? 0 : CROSS * sqrt(1 - h * h); };
  arcs.forEach((c, n) => {
    const at = (t, e = 0) => [c - (HALF + e) * cos(t), SPRING + (RISE + e) * sin(t)];
    for (let i = 0; i < ang.length - 1; i++) {
      const [ua, ya] = at(ang[i]), [ub, yb] = at(ang[i + 1]), [va, za] = at(ang[i], T), [vb, zb] = at(ang[i + 1], T);
      // vault, open to the cross arches near the springing
      k.mat('concrete', SOFFIT); const wa = cross(ya), wb = cross(yb), solidEnd = (n === 0 && i < ang.length / 2) || (n === 4 && i >= ang.length / 2), w0 = solidEnd ? 0 : wa, w1 = solidEnd ? 0 : wb;
      sides(sg => Q(sg, [ub, w1, yb], [ua, w0, ya], [ua, FACE, ya], [ub, FACE, yb]));
      sides(sg => {
        k.mat('precast', i % 2 ? RING : STONE); Q(sg, [ua, FACE + 0.02, ya], [ub, FACE + 0.02, yb], [vb, FACE + 0.02, zb], [va, FACE + 0.02, za]);
        // wall from the ring up to the belt
        k.mat('concrete', WALL); const mid = [min(za + 2.4, BELT), min(zb + 2.4, BELT)]; if (vb > va) Q(sg, [va, FACE, za], [vb, FACE, zb], [vb, FACE, BELT], [va, FACE, BELT]);
      });
    }
    // over the piers: between the rings of neighbours, down to the springing
    const r = c + HALF + T, r2 = n < 4 ? arcs[n + 1] - HALF - T : A1; k.mat('concrete', WALL); if (r2 > r) sides(sg => Q(sg, [r, FACE, SPRING], [r2, FACE, SPRING], [r2, FACE, BELT], [r, FACE, BELT]));
    if (!n) sides(sg => Q(sg, [A0, FACE, SPRING], [c - HALF - T, FACE, SPRING], [c - HALF - T, FACE, BELT], [A0, FACE, BELT]));
  });
  // piers, each in two halves with an arch between them
  const FOOT = [6.5, -0.5, 0, 5.8];
  for (let n = 0; n < 4; n++) {
    const a = arcs[n] + HALF, b = arcs[n + 1] - HALF, y0 = FOOT[n];
    sides(sg => { k.mat('concrete', WALL2); B(sg, a, b, CROSS, FACE, y0, SPRING - 0.4, 'ud');
      if (L < 2) { k.mat('precast', STONE2); for (const [u0, u1] of [[a - 0.03, a + 0.5], [b - 0.5, b + 0.03]]) for (let j = 0, y = max(y0, 1.2 + (n === 0 || n === 3 ? 5.5 : 0)); y < SPRING - 0.45 && !L; j++, y += 0.52) B(sg, u0 + (j % 2 && u0 > a ? 0.18 : 0), u1 - (j % 2 && u0 < a ? 0.18 : 0), FACE - 0.4, FACE + 0.03, y, min(y + 0.5, SPRING - 0.42), 'udb'); }
      // impost: a square band with a sloping foot
      k.mat('precast', STONE); const y = SPRING - 0.42, e = 0.14, ring = (e0, ya, e1, yb) => { const p = (e, y) => [[a - e, CROSS - e, y], [a - e, FACE + e, y], [b + e, FACE + e, y], [b + e, CROSS - e, y]], A = p(e0, ya), C = p(e1, yb); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; Q(sg, A[i], A[j], C[j], C[i]); } };
      if (L === 2) ring(0, y, 0, SPRING); else { ring(0, y, e, y + 0.12); ring(e, y + 0.12, e, SPRING - 0.03); ring(e, SPRING - 0.03, 0, SPRING); }
      // the arch between the halves
      k.mat('concrete', SOFFIT); const t = Math.asin(1), m = L ? 3 : 7, rise = ang.filter(q => q <= Math.asin(hc) + 1e-6).map(q => SPRING + RISE * sin(q)); if (L < 2) for (let i = 0; i < rise.length - 1; i++) { const y0 = rise[i], y1 = rise[i + 1], f = y => HALF * (1 - sqrt(1 - ((y - SPRING) / RISE) ** 2)), s = L ? 1 : 3; for (let j = 0; j < s; j++) { const ya = y0 + (y1 - y0) * j / s, yb = y0 + (y1 - y0) * (j + 1) / s; Q(sg, [b + f(yb), cross(yb), yb], [a - f(yb), cross(yb), yb], [a - f(ya), cross(ya), ya], [b + f(ya), cross(ya), ya]); } }
    });
    if (L < 2) { k.mat('concrete', WALL2); sides(sg => B(sg, a + 0.5, b - 0.5, 0, CROSS, y0, (n === 0 || n === 3 ? 8.7 : 7.2), 'lrd')); }
  }
  // the outer springings stand against the banks
  sides(sg => { for (const [u, d] of [[arcs[0] - HALF, 1], [arcs[4] + HALF, -1]]) { k.mat('concrete', WALL2); const p = [[u, FACE, 6], [u, 0, 6], [u, 0, SPRING], [u, FACE, SPRING]]; d > 0 ? Q(sg, ...p) : Q(sg, p[1], p[0], p[3], p[2]); if (d > 0) Q(sg, [A0, FACE, 6], [u, FACE, 6], [u, FACE, SPRING], [A0, FACE, SPRING]); else Q(sg, [u, FACE, 6], [A1, FACE, 6], [A1, FACE, SPRING], [u, FACE, SPRING]); } });

  // ---- belt course, brackets and the arcade that carries the pavement
  const bays = Array.from({ length: BAYS }, (_, i) => A0 + (i + 0.5) * BAY), IMP = 21.05, RAD = 0.785, HEAD = 22.6;
  const head = L < 2 && cast(k, t => warrior(t), 0);
  const drop = u => walk(u) - 23.1;
  sides(sg => {
    k.mat('precast', STONE); band(sg, A0, A1, L === 2 ? [[FACE, BELT], [FACE + 0.2, BELT + 0.1], [FACE + 0.2, BELT + 0.5], [FACE, BELT + 0.55]] : [[FACE, BELT], [FACE + 0.1, BELT + 0.04], [FACE + 0.1, BELT + 0.16], [FACE + 0.2, BELT + 0.24], [FACE + 0.2, BELT + 0.46], [FACE, BELT + 0.55]]);
    k.mat('concrete', '#a98d66'); band(sg, A0, A1, [[FACE, BELT + 0.55], [FACE, HEAD]]);
    bays.forEach((c, i) => {
      const a = c - BAY / 2, b = c + BAY / 2, dy = drop(c), w = BAY / 2 - RAD, n = L === 2 ? 3 : L ? 5 : 9, top = [HEAD + drop(a), HEAD + drop(b)], imp = IMP + dy;
      const arc = (t, r) => [c - r * cos(t), imp + r * sin(t)], hi = u => top[0] + (top[1] - top[0]) * (u - a) / BAY;
      for (let j = 0; j < n; j++) { const t0 = PI * j / n, t1 = PI * (j + 1) / n, [ua, ya] = arc(t0, RAD), [ub, yb] = arc(t1, RAD), [va, za] = arc(t0, RAD + 0.46), [vb, zb] = arc(t1, RAD + 0.46);
        if (L < 2) { k.mat('precast', j % 2 ? RING : STONE); Q(sg, [ua, OUT + 0.03, ya], [ub, OUT + 0.03, yb], [vb, OUT + 0.03, zb], [va, OUT + 0.03, za]); }
        k.mat('concrete', WALL); const [xa, wa] = L < 2 ? [va, za] : [ua, ya], [xb, wb] = L < 2 ? [vb, zb] : [ub, yb]; Q(sg, [xa, OUT, wa], [xb, OUT, wb], [xb, OUT, hi(xb)], [xa, OUT, hi(xa)]);
        k.mat('concrete', '#927a59'); Q(sg, [ub, FACE, yb], [ua, FACE, ya], [ua, OUT, ya], [ub, OUT, yb]); }
      const e = L < 2 ? RAD + 0.46 : RAD; k.mat('concrete', WALL); Q(sg, [a, OUT, imp], [c - e, OUT, imp], [c - e, OUT, hi(c - e)], [a, OUT, hi(a)]); Q(sg, [c + e, OUT, imp], [b, OUT, imp], [b, OUT, hi(b)], [c + e, OUT, hi(c + e)]);
      // capital on the bay line, its ledge running back to the wall, and the sloping bracket below
      const cap = (u0, u1) => { k.mat('precast', STONE); if (L === 2) { B(sg, u0, u1, FACE, OUT, imp - 0.32, imp, 'ub'); return; } const y = imp - 0.34; B(sg, u0 - 0.04, u1 + 0.04, FACE, OUT + 0.08, y + 0.17, imp, 'b'); B(sg, u0, u1, FACE, OUT + 0.02, y, y + 0.17, 'bu'); };
      if (i) cap(a - w, a + w); else cap(a, a + w); if (i === BAYS - 1) cap(b - w, b);
      if (i) { const h = 0.23, y0 = BELT + 0.6, y1 = imp - 0.34, q = 0.42; k.mat('concrete', WALL2); // foot at the wall, head under the capital
        const F = [[FACE, y0], [FACE + 0.28, y0], [OUT - 0.05, y1 - 0.12], [OUT - 0.05, y1], [OUT - 0.55, y1]]; const p = (u, j) => [u, F[j][0], F[j][1]];
        Q(sg, p(a - h, 1), p(a + h, 1), p(a + h, 2), p(a - h, 2)); if (L < 2) { Q(sg, p(a - h, 2), p(a + h, 2), p(a + h, 3), p(a - h, 3)); Q(sg, p(a + h, 0), p(a - h, 0), p(a - h, 4), p(a + h, 4)); for (const s of [1, -1]) { const v = a + s * h, t = [p(v, 1), p(v, 0), p(v, 4), p(v, 2)], z = [p(v, 2), p(v, 4), p(v, 3), p(v, 3)]; s > 0 ? (Q(sg, ...t), Q(sg, ...z)) : (Q(sg, ...t.reverse()), Q(sg, ...z.reverse())); } } }
    });
    if (L < 2) for (let i = 1; i < BAYS; i++) { const u = A0 + i * BAY, q = P(sg, u, FACE + 0.02, 0); k.at(q[0], BELT, q[2], u / R + (sg < 0 ? PI : 0), head); }
    // closing faces at both ends of the arcade
    k.mat('limestone', ASHLAR); for (const [a, b] of [[E0, A0], [A1, E1]]) { const y0 = 8; Q(sg, [a, OUT, y0], [b, OUT, y0], [b, OUT, HEAD + drop(b)], [a, OUT, HEAD + drop(a)]); }
    Q(sg, [A0, OUT, 8], [A0, FACE, 8], [A0, FACE, HEAD], [A0, OUT, HEAD]); Q(sg, [A1, FACE, 8], [A1, OUT, 8], [A1, OUT, HEAD], [A1, FACE, HEAD]);
  });

  // ---- carved tablets above the piers: a frame with rounded corners round interlaced bands
  if (L < 2) for (let n = 0; n < 4; n++) sides(sg => { const c = MID + (n - 1.5) * PITCH, y = 15.25, W2 = 0.41, H2 = 1.45, o = FACE; const b = (x0, x1, y0, y1, e) => B(sg, c + sg * x0 < c + sg * x1 ? c + sg * x0 : c + sg * x1, c + sg * x0 < c + sg * x1 ? c + sg * x1 : c + sg * x0, o, o + e, y + y0, y + y1, 'b');
    k.mat('paint', STONE); b(-W2, -W2 + 0.09, 0, H2, 0.09); b(W2 - 0.09, W2, 0, H2, 0.09); b(-W2 + 0.09, W2 - 0.09, 0, 0.09, 0.09); b(-W2 + 0.09, W2 - 0.09, H2 - 0.09, H2, 0.09); k.mat('paint', '#6f5d42'); b(-W2 + 0.09, W2 - 0.09, 0.09, H2 - 0.09, 0.01); if (L) return;
    k.mat('paint', STONE2); for (const r of [[-0.26, -0.18, 0.16, 1.3], [-0.18, 0.1, 1.22, 1.3], [0.02, 0.1, 0.42, 1.22], [-0.1, 0.02, 0.42, 0.5], [-0.1, -0.02, 0.5, 0.86], [-0.02, 0.26, 0.98, 1.06], [0.18, 0.26, 0.24, 0.98], [-0.06, 0.18, 0.24, 0.32], [-0.18, 0.1, 0.13, 0.19], [0.14, 0.26, 1.14, 1.3], [-0.18, -0.1, 0.6, 0.68]]) b(...r, 0.055); });

  // ---- parapet: one section carried along the bridge, round the kinks and out to the pedestals
  // e = metres out from the line of the parapet, h = metres above the pavement
  const S1 = [[0.2, -0.5], [0.4, -0.42], [0.4, -0.24]], S2 = [[0.4, -0.24], [0.33, -0.22], [0.33, 0.02], [0.27, 0.13], [0.16, 0.21], [0.06, 0.25]], S3 = [[0.06, 0.25], [0.06, 0.31], [0.02, 0.38], [0, 0.38]], S4 = [[0, 0.93], [0.06, 0.95], [0.15, 0.97], [0.15, 1.14]], S5 = [[0.15, 1.14], [0.11, 1.18], [-0.2, 1.21], [-0.53, 1.18], [-0.57, 1.14]], S6 = [[-0.57, 1.14], [-0.57, 0.97], [-0.48, 0.95], [-0.42, 0.93]], S7 = [[-0.42, 0.38], [-0.44, 0.38], [-0.48, 0.31], [-0.54, 0.25], [-0.56, 0.2], [-0.56, -1.4]];
  const LINE = OUT - 0.2; // the parapet's outer face
  /** station on the parapet line: a point and its outward direction in plan, the pavement height there and the distance along */
  const strip = (st, prof) => { for (let i = 0; i < st.length - 1; i++) { const A = st[i], C = st[i + 1]; for (let j = 0; j < prof.length - 1; j++) { const p = prof[j], q = prof[j + 1], v = (s, [e, h]) => [s.x + s.nx * e, s.y + h, s.z + s.nz * e], flat = Math.abs(p[1] - q[1]) < Math.abs(p[0] - q[0]) * 0.6, t = (s, [e, h]) => flat ? [s.d, e] : [s.d, s.y + h]; k.quad(v(A, p), v(C, p), v(C, q), v(A, q), [t(A, p), t(C, p), t(C, q), t(A, q)]); } } };
  const curve = (sg, u) => { const p = P(sg, u, LINE), a = u / R; return { x: p[0], z: p[2], nx: sg * sin(a), nz: sg * cos(a), y: walk(u), d: u }; };
  /** frieze between plinth and coping, with long sunken panels and a small fret between them. s: +1 outside, -1 inside */
  const frieze = (A, C, s, margin = 0.32) => { const E = s > 0 ? 0 : -0.42, v = (t, h, e) => { const x = A.x + (C.x - A.x) * t, z = A.z + (C.z - A.z) * t, nx = A.nx + (C.nx - A.nx) * t, nz = A.nz + (C.nz - A.nz) * t; return [x + nx * (E + s * e), A.y + (C.y - A.y) * t + h, z + nz * (E + s * e)]; }, U = (t, h) => [A.d + (C.d - A.d) * t, h];
    const q = (t0, h0, t1, h1, e00, e10, e11, e01) => { const p = [v(t0, h0, e00), v(t1, h0, e10), v(t1, h1, e11), v(t0, h1, e01)], w = [U(t0, h0), U(t1, h0), U(t1, h1), U(t0, h1)]; s > 0 ? k.quad(...p, w) : k.quad(p[3], p[2], p[1], p[0], w.reverse()); };
    if (L) return q(0, 0.38, 1, 0.93, 0, 0, 0, 0); const len = hypot(C.x - A.x, C.z - A.z), m = v => v / len, F = [m(margin), 1 - m(margin), 0.45, 0.86];
    const ring = (o, i, e0, e1) => { const [a, b, c, d] = o, [A2, B2, C2, D2] = i; q2([a, c, e0], [b, c, e0], [B2, C2, e1], [A2, C2, e1]); q2([b, c, e0], [b, d, e0], [B2, D2, e1], [B2, C2, e1]); q2([b, d, e0], [a, d, e0], [A2, D2, e1], [B2, D2, e1]); q2([a, d, e0], [a, c, e0], [A2, C2, e1], [A2, D2, e1]); };
    const q2 = (...p) => { const w = p.map(([t, h, e]) => v(t, h, e)), z = p.map(([t, h]) => U(t, h)); s > 0 ? k.quad(...w, z) : k.quad(w[3], w[2], w[1], w[0], z.reverse()); };
    const inn = (f, d) => [f[0] + m(d), f[1] - m(d), f[2] + d, f[3] - d]; ring([0, 1, 0.38, 0.93], F, 0, 0); const f1 = inn(F, 0.02), f2 = inn(f1, 0.05), f3 = inn(f2, 0.02); const c0 = [k._mat, k._col]; k.mat('paint', GROOVE); ring(F, f1, 0, -0.03); ring(f1, f2, -0.03, -0.03); [k._mat, k._col] = c0; ring(f2, f3, -0.03, -0.008); q2([f3[0], f3[2], -0.008], [f3[1], f3[2], -0.008], [f3[1], f3[3], -0.008], [f3[0], f3[3], -0.008]);
  };
  /** the small carved key between two panels: a tablet in outline with a notched slot, and a half diamond on each side */
  const fret = (c, s) => { const tx = c.nz, tz = -c.nx, e = s > 0 ? 0.007 : -0.427, v = ([t, h]) => [c.x + c.nx * e + tx * t, c.y + h, c.z + c.nz * e + tz * t], q = (...p) => { const w = p.map(v); s > 0 ? k.poly(w) : k.poly(w.reverse()); }, bar = (a, b, h0, h1) => q([a, h0], [b, h0], [b, h1], [a, h1]);
    bar(-0.13, -0.115, 0.46, 0.85); bar(0.115, 0.13, 0.46, 0.85); bar(-0.115, 0.115, 0.46, 0.475); bar(-0.115, 0.115, 0.835, 0.85); bar(-0.015, 0.015, 0.54, 0.77); bar(-0.05, -0.015, 0.74, 0.77); bar(0.015, 0.05, 0.54, 0.57);
    for (const g of [1, -1]) { const d = p => g > 0 ? p : p.reverse(); q(...d([[g * 0.17, 0.655], [g * 0.215, 0.595], [g * 0.235, 0.595], [g * 0.19, 0.655]])); q(...d([[g * 0.17, 0.655], [g * 0.19, 0.655], [g * 0.235, 0.715], [g * 0.215, 0.715]])); bar(...(g > 0 ? [0.215, 0.235] : [-0.235, -0.215]), 0.46, 0.595); bar(...(g > 0 ? [0.215, 0.235] : [-0.235, -0.215]), 0.715, 0.85); } };
  const parapet = st => { if (L === 2) { k.mat('precast', STONE2); strip(st, [[0.2, -0.5], [0.4, -0.3], [0.05, 0.25], [0, 0.95]]); k.mat('precast', TOP); strip(st, [[0, 0.95], [0.15, 1], [0.15, 1.2], [-0.57, 1.2], [-0.57, 1]]); k.mat('precast', STONE2); strip(st, [[-0.57, 1], [-0.5, -0.4]]); return; }
    k.mat('precast', DARK); strip(st, S1); k.mat('precast', '#a99c80'); strip(st, S2); k.mat('precast', STONE2); strip(st, S3); k.mat('precast', TOP); strip(st, S4); strip(st, S5); strip(st, S6); k.mat('precast', STONE2); strip(st, S7);
    k.mat('precast', STONE); for (let i = 0; i < st.length - 1; i++) { frieze(st[i], st[i + 1], 1); k.mat('precast', STONE); frieze(st[i], st[i + 1], -1); }
    if (!L) { k.mat('paint', '#8a7a5d'); for (let i = 1; i < st.length - 1; i++) for (const s of [1, -1]) fret(st[i], s); } };
  // pedestals: middle and half size in curve space, which way the street front looks (1 east, -1 west), the wing's own corner beside the pedestal, how deep its foot goes
  const PED = [
    { sg: 1, u: 48.7, o: 15.2, wing: [48.1, 13.7], east: 1, foot: 13 }, { sg: -1, u: 49.3, o: 14.9, wing: [48.7, 13.4], east: 1, foot: 14 },
    { sg: 1, u: -40.7, o: 11.8, wing: [-40.1, 10.3], east: -1, foot: 13 }, { sg: -1, u: -40.9, o: 11.5, wing: [-40.3, 10], east: -1, foot: 12 }];
  sides(sg => {
    const [e, w] = [PED.find(p => p.sg === sg && p.east > 0), PED.find(p => p.sg === sg && p.east < 0)], line = [];
    const n = [31, 14, 5][L]; for (let i = 0; i <= n; i++) line.push(curve(sg, E0 + (E1 - E0) * i / n));
    const end = (p, u) => { const q = P(sg, p.wing[0], p.wing[1]); return { x: q[0], z: q[2], y: walk(u), d: 0 }; }, W = end(w, E0), E = end(e, E1);
    const nrm = (a, b) => { const x = b.x - a.x, z = b.z - a.z, l = hypot(x, z); return [-z / l * sg, x / l * sg]; }; // walking east with the south side on the right
    const join = (s, n0) => { const kf = 1 + s.nx * n0[0] + s.nz * n0[1]; [s.nx, s.nz] = [(s.nx + n0[0]) / kf, (s.nz + n0[1]) / kf]; };
    const nw = nrm(W, line[0]), ne = nrm(line[line.length - 1], E); [W.nx, W.nz] = nw; [E.nx, E.nz] = ne; join(line[0], nw); join(line[line.length - 1], ne); const lw = hypot(W.x - line[0].x, W.z - line[0].z), le = hypot(E.x - line[line.length - 1].x, E.z - line[line.length - 1].z); W.d = E0 - lw; E.d = E1 + le;
    const st = [W, ...line, E]; if (sg < 0) st.reverse().forEach(s => { s.d = -s.d; }); parapet(st);
    // stone walls under the wings
    if (L < 2) [[W, line[0]], [line[line.length - 1], E]].forEach(([a, b]) => { const S = sg > 0 ? [a, b] : [b, a], len = abs(S[1].d - S[0].d), v = (t, h, e) => [0, 1, 2].map(i => i === 1 ? S[0].y + (S[1].y - S[0].y) * t + h : S[0][i ? 'z' : 'x'] + (S[1][i ? 'z' : 'x'] - S[0][i ? 'z' : 'x']) * t + (S[0][i ? 'nz' : 'nx'] + (S[1][i ? 'nz' : 'nx'] - S[0][i ? 'nz' : 'nx']) * t) * e);
      k.mat('paint', STONE2); strip(S, [[0.2, -1.0], [0.27, -0.98], [0.27, -0.52], [0.2, -0.5]]); if (L) return; k.mat('paint', '#7d6c50'); const n = Math.floor((len - 0.3) / 0.34), q = (...p) => k.poly(p.map(([x, h]) => v(x / len, h, 0.277)));
      for (let i = 0; i < n; i++) { const x = len / 2 + (i - (n - 1) / 2) * 0.34; q([x - 0.16, -0.9], [x + 0.02, -0.9], [x + 0.02, -0.87], [x - 0.16, -0.87]); q([x - 0.01, -0.88], [x + 0.03, -0.88], [x + 0.09, -0.63], [x + 0.05, -0.63]); q([x + 0.05, -0.64], [x + 0.16, -0.64], [x + 0.16, -0.61], [x + 0.05, -0.61]); } });
    const foot = [w.foot, e.foot]; [[W, line[0], foot[0]], [line[line.length - 1], E, foot[1]]].forEach(([a, b, f]) => { const s = sg > 0 ? [a, b] : [b, a]; k.mat('limestone', ASHLAR); const v = (q, e, y) => [q.x + q.nx * e, y, q.z + q.nz * e]; k.quad(v(s[0], 0.2, f), v(s[1], 0.2, f), v(s[1], 0.2, s[1].y - 0.5), v(s[0], 0.2, s[0].y - 0.5), [[s[0].d, f], [s[1].d, f], [s[1].d, s[1].y - 0.5], [s[0].d, s[0].y - 0.5]]); });
  });

  // ---- the four pedestals. Local frame of each: +z the street front, x along it
  const beast = cast(k, t => buffalo(t)), plume = L ? () => {} : cast(k, t => feathers(t), 0);
  const HX = 1.7, HZ = 0.88; // half size of the base at its panelled part
  for (const p of PED) { const c = P(p.sg, p.u, p.o), a = p.u / R, y = walk(p.east > 0 ? E1 : E0);
    k.at(c[0], y, c[2], a + p.east * PI / 2, () => {
      const oct = (e, cut) => { const x = HX + e, z = HZ + e, q = cut; return [[-x, z - q], [-x + q, z], [x - q, z], [x, z - q], [x, -z + q], [x - q, -z], [-x + q, -z], [-x, -z + q]]; };
      const base = oct(0, 0.36), up = oct(-0.2, 0.28); k.mat('limestone', ASHLAR); k.prism(oct(0.16, 0.4), p.foot - y, 0.02, { top: false });
      k.mat('paint', STONE2); if (L < 2) k.sweep([[0.16, 0.02], [0.12, 0.13], [0.05, 0.26], [0.05, 0.31], [0, 0.38]], base); else k.sweep([[0.16, 0.02], [0, 0.38]], base);
      base.forEach((q, i) => { const b = base[(i + 1) % 8], x = b[0] - q[0], z = b[1] - q[1], l = hypot(x, z), n = { nx: -z / l, nz: x / l, y: 0 }; k.mat('paint', STONE); frieze({ x: q[0], z: q[1], d: i * 3, ...n }, { x: b[0], z: b[1], d: i * 3 + l, ...n }, 1, 0.09); }); k.mat('precast', TOP); k.sweep(L < 2 ? [[0, 0.93], [0.06, 0.95], [0.15, 0.97], [0.15, 1.14], [0.1, 1.19], [-0.4, 1.24]] : [[0, 0.93], [0.15, 1], [0.15, 1.19], [-0.4, 1.24]], base);
      // stepped plinth, roll, hollow die, cap
      k.mat('paint', DIE); k.sweep(L < 2 ? [[0.12, 1.2], [0.12, 1.36], [0.09, 1.39], [0.1, 1.44], [0.07, 1.49], [0, 1.51], [-0.02, 1.54], [-0.12, 1.6], [-0.19, 1.7], [-0.22, 1.8], [-0.19, 1.88], [-0.12, 1.94], [0, 1.95], [0.02, 2.02], [0.02, 2.08], [-0.03, 2.12], [-0.25, 2.12]] : [[0.12, 1.2], [0.12, 1.5], [-0.2, 1.7], [-0.15, 1.92], [0.02, 1.95], [0.02, 2.12], [-0.25, 2.12]], up);
      k.mat('paint', LEDGE); if (L < 2) k.sweep([[0.026, 1.96], [0.03, 2.02], [0.03, 2.08], [-0.02, 2.125], [-0.25, 2.125]], up); k.prism(oct(-0.36, 0.2), 2.05, 2.12, { walls: false });
      k.mat('iron', '#2f2d2b'); k.prism(oct(-0.34, 0.12), 2.12, 2.23);
      // the head end is the end beside the parapet: +x on the south-east and north-west corners
      const h = p.sg * p.east; k.at(h * 0.5, 2.22, 0, h > 0 ? PI / 2 : -PI / 2, () => { if (h < 0) k.scale(-1, 1, 1); beast(); });
      if (L === 2) return; const Z = HZ - 0.4; for (const s of [1, -1]) k.at(s * 0.84, 1.55, Z + 0.02, 0, () => { k.scale(s > 0 ? -0.74 : 0.74, 0.86, 0.9); plume(); });
      k.mat('paint', DIE).box(1.24, 0.39, 0.16, 0, 1.55, Z - 0.02, 'b'); if (p !== PED[1]) return;
      k.mat('iron', PLAQUE).box(1.18, 0.29, 0.025, 0, 1.6, Z + 0.07, 'b'); if (L) return;
      const T = (s, x, y, z) => k.at(x, y, Z + 0.087, 0, () => k.text(s, { size: z, color: '#8b8780', font: 'sans', weight: 600, spacing: 0.03 })), rows = (x, y, d, z, S) => S.forEach((s, i) => T(s, x, y - i * d, z));
      rows(-0.435, 1.81, 0.072, 0.027, ['DUMBARTON', 'BRIDGE', '1912-1915']); rows(-0.14, 1.835, 0.058, 0.0195, ['C. H. RUDOLPH', 'J. A. JOHNSTON', 'W. V. JUDSON', 'CHESTER HARDING']); rows(0.165, 1.835, 0.058, 0.0195, ['O. P. NEWMAN', 'F. L. SIDDONS', 'LOUIS BROWNLOW', 'CHAS. W. KUTZ']); T('GLENN BROWN', 0.45, 1.82, 0.019); T('ARCHITECT', 0.45, 1.785, 0.011); T('D. E. McCOMB', 0.45, 1.74, 0.019); T('ENGINEER OF BRIDGES', 0.45, 1.705, 0.011);
    });
  }

  // ---- pale green pipe railing on a low kerb, from the two east pedestals along the top of the bank
  if (L < 2) for (const [sg, line] of [[1, [[48.4, 16.9], [47.8, 22], [47.5, 26.5]]], [-1, [[49.9, 16.6], [49.7, 21.1], [49.6, 26.6]]]]) { const Y = 22.32, p = line.map(([u, o]) => P(sg, u, o, 0));
    for (let i = 0; i < 2; i++) { const [a, b] = [p[i], p[i + 1]], x = b[0] - a[0], z = b[2] - a[2], l = hypot(x, z), at = (t, y) => [a[0] + x * t, y, a[2] + z * t];
      k.at((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, -Math.atan2(z, x), () => k.mat('precast', TOP).box(l, 1.7, 0.3, 0, Y - 1.7, 0, 'b')); k.mat('paint', GREEN); for (const h of [0.42, 0.8]) k.tube([at(0, Y + h), at(1, Y + h)], 0.034, L ? 4 : 6);
      if (!L) for (let t = i ? 0 : 0.03; t < 1.01; t += 0.485) { k.limb(at(t, Y), at(t, Y + 0.9), 0.048, 0.042, 6); const c = at(t, Y + 0.94); k.ellipsoid(0.07, 0.07, 0.07, { x: c[0], y: c[1], z: c[2], seg: 6 }); } } }

  // ---- pavement at the two north corners, where the city's own stops short of the walls. Rows of [metres north, u and height at the west end, u and height at the east end], a hair under the city's pavement where they overlap
  if (L < 2) for (const rows of [
    [[4.95, 43, 22.8, 47.5, 22.66], [7, 43.5, 22.78, 49, 22.66], [9, 45, 22.72, 50, 22.56], [11, 46.6, 22.58, 50.4, 22.46], [13, 48.2, 22.42, 50.9, 22.28], [17, 49.8, 22.2, 50.9, 22.14]],
    [[4.95, -43.4, 22.62, -37, 22.8], [6, -43.4, 22.7, -37, 22.84], [7.5, -43.4, 22.54, -37.4, 22.82], [9, -43.2, 22.36, -39, 22.66], [10.5, -43, 22.3, -40.6, 22.5], [13, -42.8, 22.2, -41, 22.3]]]) {
    const v = rows.map(([o, a, ya, b, yb]) => [P(-1, a, o, ya), P(-1, b, o, yb)]), uv = p => [p[0], p[2]], down = p => [p[0], p[1] - 6, p[2]], side = (a, b) => k.quad(down(a), down(b), b, a);
    k.mat('sidewalk', '#98938a'); for (let i = 0; i < 5; i++) { const [a, b, c, d] = [...v[i], ...v[i + 1]]; k.quad(a, b, d, c, [a, b, d, c].map(uv)); }
    k.mat('precast', TOP); side(v[0][0], v[0][1]); side(v[5][1], v[5][0]); for (let i = 0; i < 5; i++) { side(v[i + 1][0], v[i][0]); side(v[i][1], v[i + 1][1]); } }

  // ---- brown box rail at both kerbs
  if (L < 2) sides(sg => { k.mat('paint', RAIL); const o = sg > 0 ? 5.3 : 5.26; for (let u = E0 + 1; u < E1 - 1; u += 4) { const v = min(u + 4, E1 - 1), y = (walk(u) + walk(v)) / 2; B(sg, u, v, o - 0.07, o + 0.07, y + 0.36, y + 0.56); } if (!L) for (let u = E0 + 1.5; u < E1 - 1; u += 2) B(sg, u - 0.05, u + 0.05, o - 0.05, o + 0.05, walk(u) - 0.05, walk(u) + 0.38, 'ud'); });
}
