// Mahatma Gandhi Memorial (2000), Gautam Pal: an 8 ft 8 in bronze of the Salt March on a ruby granite boulder, in the triangle across Q Street from the Indian chancery.
import { statue } from './_figures.mjs';
import { spline, noise } from './_sculpt.mjs';
const PI = Math.PI, SIZE = 1.6, FACE = 257; // he walks west, a little south
export const meta = { name: 'Mahatma Gandhi Memorial', x: -1016.7, z: -2391.05, front: FACE, glow: 0.3, replaces: ['b25963'], lod: [60, 420],
  clear: Array.from({ length: 16 }, (_, i) => [Math.sin(i / 8 * PI) * 5.6, Math.cos(i / 8 * PI) * 5.6]),
  info: 'Gautam Pal’s bronze shows Gandhi on the 1930 Salt March. India gave it to the city in 2000; the boulder is 16 tons of ruby granite from Ilkal, Karnataka.' };
const FRONT = 1.52, SIDE = 0.86, BACK = 1.5; // planes of the boulder's three cut faces
const RUBY = '#b08d83', POLISH = '#754941', GILT = '#e2cfa2', GREY = '#a3a29d', BRONZE = { mat: 'bronze', base: '#6e5442', hollow: '#1f1712', rain: '#8c7462', amt: 0.35 };

const { sin, cos, abs, hypot, min, max } = Math, HEAD = [0, 1.415, 0.215], PITCH = 0.3; // top of the neck, and how far he looks down
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sub = (a, b) => a.map((v, i) => v - b[i]), unit = a => { const l = hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** draped cloth: rows of points along its length, folds running with it. fold(t across, s along) lifts the cloth towards `out` */
function cloth(S, rows, { n, r, out, k = 0.012, fold }) {
  const C = rows.map(w => spline(w, 8)), w = C[0].length - 1, cut = Array.from({ length: n }, (_, i) => { const q = i / (n - 1) * w, a = min(w - 1, Math.floor(q)); return spline(C.map(c => lerp(c[a], c[a + 1], q - a)), 4); }), m = cut[0].length;
  const at = (i, j) => { const d = unit(cross(sub(cut[min(n - 1, i + 1)][j], cut[max(0, i - 1)][j]), sub(cut[i][min(m - 1, j + 1)], cut[i][max(0, j - 1)]))), o = out(cut[i][j]), g = d[0] * o[0] + d[1] * o[1] + d[2] * o[2] < 0 ? -1 : 1, f = fold(i / (n - 1), j / (m - 1)) * g; return cut[i][j].map((v, c) => v + d[c] * f); };
  for (let i = 0; i < n; i++) S.rope(Array.from({ length: m }, (_, j) => at(i, j)), r, k, 1);
}
const ridge = x => 1 - 2 * Math.pow(abs(sin(x * PI)), 0.75); // a narrow crest and a wide hollow, once per unit of x
/** thigh of the dhoti: a cone with creases winding round it */
const wrap = (S, a, b, r0, r1, ph) => { const d = sub(b, a), l = hypot(...d), u = d.map(v => v / l), p = unit(cross(u, [1, 0, 0])), q = cross(u, p);
  S.prim((x, y, z) => { const w = [x - a[0], y - a[1], z - a[2]], h = w[0] * u[0] + w[1] * u[1] + w[2] * u[2], e = w[0] * p[0] + w[1] * p[1] + w[2] * p[2], f = w[0] * q[0] + w[1] * q[1] + w[2] * q[2], g = Math.atan2(f, e), s = max(0, min(1, h / l)), R = r0 + (r1 - r0) * s + 0.0055 * s ** 0.5 * ridge(h / 0.075 + 0.9 * sin(g + ph) + 0.25 * sin(2 * g + 1)); return max(hypot(e, f) - R, h - l - 0.012 * sin(g * 2 + ph), -h) * 0.75; }, lerp(a, b, 0.5), l / 2 + r0 + 0.02, 0.02); };

const carve = (S, P, r, k) => { const q = spline(P, 4); for (let i = 0; i < q.length - 1; i++) S.cap(q[i], q[i + 1], r, r, k, true); };

const RH = [-0.255, 1.06, 0.568], STAFF = [[-0.235, -0.02, 0.655], [-0.262, 1.35, 0.535]], WL = [0.3, 0.985, -0.06];
/** Gandhi in life size, bent over his staff: feet at y 0, walking to +z on his right leg, his left at +x. Read off photographs of both sides and the front. */
function body(S) {
  const V = (...a) => a, NB = [0, 1.36, 0.13];
  // trunk: thin and long, with the ribs showing
  S.k = 0.05; S.ell(0, 0.86, -0.02, 0.145, 0.1, 0.115); S.ell(0, 1.0, 0.0, 0.118, 0.13, 0.092); S.at(0, 1.2, 0.045, 0.4, 0, 0, () => { S.ell(0, 0, 0, 0.148, 0.185, 0.1, 0.05); S.ell(0, 0.13, -0.02, 0.165, 0.06, 0.075, 0.05);
    for (const q of [-1, 1]) { S.ell(q * 0.07, 0.06, 0.066, 0.07, 0.05, 0.03, 0.04); S.ball([q * 0.084, 0.04, 0.0955], 0.005, 0.005); for (let i = 0; i < 5; i++) S.rope([[q * 0.03, -0.02 - i * 0.031, 0.099 - i * 0.004], [q * 0.095, -0.036 - i * 0.031, 0.08 - i * 0.003], [q * 0.143, -0.02 - i * 0.031, 0.02]], 0.0065, 0.012, 3); S.rope([[q * 0.014, 0.142, 0.068], [q * 0.08, 0.158, 0.064], [q * 0.165, 0.165, 0.01]], [0.013, 0.01, 0.012], 0.012, 3); }
    S.cap([0, 0.1, 0.1], [0, -0.03, 0.108], 0.008, 0.008, 0.02, true); S.ball([0, 0.142, 0.085], 0.014, 0.02, true); });
  // neck, with the two cords that meet at the breastbone
  S.cap(NB, [0, 1.462, 0.216], 0.059, 0.05, 0.035); for (const q of [-1, 1]) S.cap([q * 0.03, 1.43, 0.15], [q * 0.165, 1.372, 0.065], 0.034, 0.038, 0.04); for (const q of [-1, 1]) S.cap([q * 0.05, 1.45, 0.205], [q * 0.014, 1.345, 0.2], 0.013, 0.01, 0.014);
  // arms
  const arm = (sh, el, wr) => { S.ball(sh, 0.056, 0.04); S.cap(sh, el, 0.045, 0.034, 0.02); S.ell(...lerp(sh, el, 0.45), 0.042, 0.075, 0.046, 0.03); S.ball(el, 0.036, 0.015); S.cap(lerp(el, wr, 0.1), lerp(el, wr, 0.45), 0.038, 0.034, 0.02); S.cap(el, wr, 0.032, 0.023, 0.02); };
  arm(V(-0.185, 1.345, 0.09), V(-0.285, 1.075, 0.2), V(-0.258, 1.02, 0.465)); arm(V(0.185, 1.35, 0.06), V(0.285, 1.09, -0.135), WL);
  // legs
  for (const [q, hip, kn, an, f] of [[-1, V(-0.08, 0.83, 0.02), V(-0.085, 0.465, 0.225), V(-0.08, 0.095, 0.295), 0.34], [1, V(0.085, 0.83, -0.03), V(0.095, 0.455, -0.175), V(0.095, 0.105, -0.335), -0.285]]) {
    S.k = 0.02; const sh = unit(sub(an, kn)), fw = unit(cross([1, 0, 0], sh)).map(v => -v), P = (t, d, x = 0) => lerp(kn, an, t).map((v, i) => v + fw[i] * d + (i ? 0 : x));
    S.cap(hip, kn, 0.075, 0.047, 0.03); S.ball(P(0, 0.018), 0.036, 0.02); S.ell(...P(0.02, 0.044), 0.026, 0.03, 0.017, 0.012); S.cap(P(0.06, 0), an, 0.044, 0.027, 0.02); for (const x of [-0.016, 0.018]) S.cap(P(0.12, -0.02, x), P(0.42, -0.026, x), 0.026, 0.027, 0.02); S.cap(P(0.42, -0.026), P(0.98, -0.026), 0.02, 0.011, 0.02); S.cap(P(0.1, 0.034), P(0.75, 0.018), 0.01, 0.008, 0.014); for (const x of [-0.029, 0.029]) S.ball([an[0] + x, an[1] - 0.012, an[2]], 0.013, 0.012);
    wrap(S, lerp(hip, kn, -0.1), lerp(hip, kn, 0.76), 0.106, 0.085, q); const hem = lerp(hip, kn, 0.74), dv = unit(sub(kn, hip)), e = unit(cross(dv, [1, 0, 0])), g = cross(dv, e); S.rope(Array.from({ length: 13 }, (_, i) => hem.map((v, c) => v + (e[c] * cos(i * PI / 6) + g[c] * sin(i * PI / 6)) * 0.083)), 0.0055, 0.006, 2);
    // foot in a two-strap sandal
    const x0 = an[0] + q * 0.006; S.k = 0.014; S.ball([an[0], 0.045, f - 0.075], 0.032); S.cap(an, [x0, 0.05, f + 0.015], 0.03, 0.026, 0.03); S.cap([x0, 0.052, f], [x0 + q * 0.004, 0.036, f + 0.085], 0.032, 0.022, 0.02); S.cap([x0 - 0.026, 0.034, f + 0.06], [x0 + 0.026, 0.034, f + 0.055], 0.017, 0.017, 0.015);
    for (let i = 0; i < 5; i++) { const x = x0 - q * (0.03 - i * 0.0155), z = f + 0.085 - i * i * 0.0022, r = i ? 0.0095 : 0.0135; S.cap([x, 0.034, z], [x, 0.031, z + (i ? 0.034 : 0.042)], r, r * 0.95, 0.005); }
    S.box(x0, 0.009, f + 0.018, 0.05, 0.009, 0.128, 0.008, 0.002); for (const [z0, z1, y] of [[0.02, 0.075, 0.07], [0.055, 0.0, 0.088]]) S.rope([[x0 - 0.05, 0.016, f + z0], [x0 - 0.034, y - 0.012, f + (z0 + z1) / 2], [x0 + 0.004, y, f + (z0 + z1) / 2 + 0.004], [x0 + 0.036, y - 0.016, f + (z0 + z1) / 2], [x0 + 0.05, 0.016, f + z1]], 0.0068, 0.003, 4); S.rope([[x0 - 0.036, 0.055, f - 0.02], [an[0] - 0.026, 0.075, f - 0.085], [an[0], 0.078, f - 0.105], [an[0] + 0.026, 0.075, f - 0.085], [x0 + 0.036, 0.055, f - 0.02]], 0.005, 0.003, 4);
  }
  S.ell(0, 0.86, -0.03, 0.155, 0.1, 0.125, 0.03); S.rope([[0, 0.9, 0.09], [0.012, 0.8, 0.1], [0, 0.7, 0.06]], [0.03, 0.034, 0.02], 0.03); // the cloth gathered at the waist
}
/** the shawl: over the left shoulder, round the back, and in deep folds across the belly to the staff arm, where its end hangs free */
function shawl(S) {
  S.k = 0.012; const mid = p => [p[0], 0.12, p[2] - 0.06];
  cloth(S, [
    [[0.058, 1.425, 0.1], [0.12, 1.43, 0.085], [0.19, 1.425, 0.06], [0.24, 1.35, 0.03]],
    [[0.055, 1.35, 0.205], [0.125, 1.335, 0.2], [0.215, 1.3, 0.16], [0.282, 1.22, 0.06]],
    [[0.035, 1.215, 0.21], [0.125, 1.17, 0.215], [0.225, 1.11, 0.16], [0.292, 1.04, 0.04]],
    [[-0.045, 1.085, 0.215], [0.055, 1.0, 0.245], [0.16, 0.92, 0.215], [0.225, 0.865, 0.1]],
    [[-0.15, 1.03, 0.275], [-0.09, 0.93, 0.305], [0.0, 0.835, 0.27], [0.06, 0.775, 0.17]],
    [[-0.235, 1.045, 0.33], [-0.225, 0.985, 0.36], [-0.19, 0.895, 0.33], [-0.15, 0.82, 0.25]],
    [[-0.285, 1.06, 0.31], [-0.29, 1.055, 0.36], [-0.29, 1.045, 0.4], [-0.285, 1.03, 0.43]]],
  { n: 46, r: 0.0125, out: mid, fold: (t, s) => 0.0125 * sin(PI * min(1, s * 1.05 + 0.2)) ** 0.7 * ridge(t * 6.5 + 0.35 * sin(s * 5) + 0.2) + 0.004 * sin(t * 41 + s * 6) });
  // round the back and over the upper arm; the hem lifts over the left elbow
  cloth(S, [
    [[0.232, 1.365, 0.07], [0.2, 1.405, 0.025], [0.12, 1.425, 0.0], [0.0, 1.4, 0.0], [-0.11, 1.35, 0.0], [-0.165, 1.27, 0.03]],
    [[0.29, 1.25, 0.075], [0.285, 1.28, -0.04], [0.155, 1.3, -0.085], [0.0, 1.29, -0.09], [-0.14, 1.22, -0.05], [-0.18, 1.17, 0.045]],
    [[0.315, 1.13, 0.055], [0.335, 1.15, -0.1], [0.185, 1.15, -0.185], [0.0, 1.13, -0.16], [-0.145, 1.08, -0.095], [-0.185, 1.06, 0.04]],
    [[0.3, 1.045, 0.045], [0.35, 1.06, -0.12], [0.215, 0.99, -0.225], [0.01, 0.97, -0.195], [-0.145, 0.95, -0.13], [-0.19, 0.96, 0.03]],
    [[0.275, 0.985, 0.05], [0.348, 1.035, -0.125], [0.23, 0.885, -0.22], [0.02, 0.805, -0.19], [-0.145, 0.8, -0.135], [-0.195, 0.88, 0.02]]],
  { n: 62, r: 0.0125, out: p => [p[0], 0.1, p[2] - 0.02], fold: (t, s) => (0.008 + 0.006 * s) * ridge(t * 9 + s * 1.6 + 0.3 * sin(s * 4)) + 0.004 * sin(t * 30 - s * 7) });
  // the free end
  cloth(S, [
    [[-0.225, 1.045, 0.43], [-0.26, 1.062, 0.4], [-0.29, 1.062, 0.35], [-0.315, 1.045, 0.29]],
    [[-0.215, 0.94, 0.44], [-0.275, 0.965, 0.42], [-0.32, 0.965, 0.35], [-0.34, 0.94, 0.27]],
    [[-0.205, 0.7, 0.455], [-0.28, 0.7, 0.44], [-0.335, 0.7, 0.36], [-0.36, 0.7, 0.265]],
    [[-0.2, 0.42, 0.475], [-0.28, 0.39, 0.46], [-0.34, 0.34, 0.375], [-0.37, 0.29, 0.27]]],
  { n: 42, r: 0.0115, out: p => [-1, 0, 0.6], fold: (t, s) => 0.02 * min(1, s * 2.2) * ridge(t * 5 + 0.25 * sin(s * 4)) + 0.004 * sin(t * 37 + s * 5) });
}
/** his right hand round the bamboo staff, and the left hanging half open */
function hands(S) {
  const [a, b] = STAFF, at = t => lerp(a, b, t), u = unit(sub(b, a)); S.k = 0.004; S.cap(a, b, 0.0155, 0.0135, 0.004); for (const t of [0.1, 0.24, 0.38, 0.51, 0.64, 0.9]) { S.ball(at(t), 0.019, 0.007); S.cap(at(t - 0.006), at(t - 0.002), 0.0195, 0.0165, 0.003); }
  const w = [-0.258, 1.02, 0.455], out = unit([RH[0] - w[0], 0, RH[2] - w[2]]), side = unit(cross(out, u)), P = (o, h, s) => RH.map((v, i) => v + out[i] * o + u[i] * h + side[i] * s);
  S.cap(w, P(-0.055, -0.012, 0), 0.0225, 0.026, 0.02); S.cap(P(-0.045, 0.024, 0.016), P(-0.04, -0.03, 0.016), 0.021, 0.02, 0.016); S.cap(P(-0.02, 0.026, 0.024), P(-0.018, -0.032, 0.024), 0.014, 0.013, 0.012);
  for (let i = 0; i < 4; i++) { const h = 0.036 - i * 0.0205, r = 0.0098 - (i === 3 ? 0.0012 : 0); S.rope([P(-0.02, h, 0.028), P(0.012, h + 0.001, 0.027), P(0.029, h, 0.006), P(0.02, h - 0.002, -0.019), P(-0.011, h - 0.003, -0.025)], [r * 1.12, r * 1.1, r * 1.12, r, r * 0.9], 0.003, 4); }
  S.rope([P(-0.052, 0.006, -0.012), P(-0.032, 0.034, -0.024), P(-0.004, 0.048, -0.021), P(0.016, 0.05, -0.012)], [0.014, 0.012, 0.0105, 0.009], 0.005, 4);
  const c = [0.316, 0.93, 0.0], Q = (d, s, n) => [c[0] + n, c[1] - d, c[2] + d * 0.45 + s]; S.cap(WL, c, 0.0225, 0.025, 0.02); S.cap(Q(-0.005, -0.017, 0), Q(0.03, -0.02, 0), 0.017, 0.016, 0.014); S.cap(Q(-0.005, 0.014, 0), Q(0.028, 0.02, 0), 0.017, 0.015, 0.014);
  for (let i = 0; i < 4; i++) { const s = -0.03 + i * 0.0195, l = [0.8, 0.95, 1, 0.92][i]; S.rope([Q(0.026, s, 0.004), Q(0.026 + 0.034 * l, s, 0.008), Q(0.026 + 0.056 * l, s, -0.006), Q(0.026 + 0.062 * l, s, -0.026)], [0.0108, 0.01, 0.0092, 0.0078], 0.003, 4); } S.rope([Q(-0.005, 0.026, -0.004), Q(0.022, 0.044, -0.016), Q(0.048, 0.04, -0.028)], [0.0135, 0.011, 0.0085], 0.005, 4);
}
/** his head: one smooth oval, bald and high in the skull, with soft lean cheeks, a full mouth under a clipped moustache, a long drooping nose and wide ears */
function face(S) {
  S.at(...HEAD, PITCH, 0, 0, () => {
    S.k = 0.02; S.mind([0, 0.08, 0.075], 0.075, 8); S.cap([0, 0.01, -0.016], [0, 0.06, -0.018], 0.046, 0.052, 0.02); S.ell(0, 0.149, -0.013, 0.075, 0.087, 0.097, 0.02); S.ell(0, 0.157, 0.02, 0.064, 0.056, 0.065, 0.03);
    S.ell(0, 0.087, 0.018, 0.063, 0.072, 0.069, 0.03); S.ell(0, 0.046, 0.034, 0.045, 0.042, 0.056, 0.03); S.ell(0, 0.013, 0.066, 0.022, 0.016, 0.021, 0.02);
    for (const q of [-1, 1]) S.cap([q * 0.049, 0.056, 0.0], [q * 0.018, 0.016, 0.058], 0.0125, 0.0125, 0.03);
    for (const q of [-1, 1]) S.ell(q * 0.043, 0.092, 0.054, 0.022, 0.015, 0.022, 0.03);
    for (const q of [-1, 1]) { S.ell(q * 0.071, 0.056, 0.05, 0.013, 0.024, 0.028, 0.04, true); S.ell(q * 0.031, 0.114, 0.093, 0.018, 0.0115, 0.0215, 0.01, true); }
    S.ell(0, 0.031, 0.101, 0.017, 0.005, 0.012, 0.012, true);
    for (const q of [-1, 1]) {
      S.ball([q * 0.031, 0.1135, 0.0625], 0.013, 0.002); S.rope([[q * 0.0155, 0.1115, 0.0755], [q * 0.024, 0.117, 0.0775], [q * 0.036, 0.1165, 0.0765], [q * 0.047, 0.1095, 0.069]], 0.0036, 0.0025, 4); S.rope([[q * 0.0165, 0.1095, 0.0755], [q * 0.031, 0.1045, 0.077], [q * 0.0455, 0.108, 0.069]], 0.0028, 0.003, 4);
      S.rope([[q * 0.011, 0.1275, 0.0855], [q * 0.03, 0.1325, 0.0835], [q * 0.053, 0.125, 0.0655]], [0.005, 0.006, 0.004], 0.01, 4);
      S.ell(q * 0.0135, 0.0795, 0.099, 0.009, 0.0082, 0.0115, 0.005); carve(S, [[q * 0.022, 0.083, 0.094], [q * 0.035, 0.068, 0.086], [q * 0.0405, 0.047, 0.076]], 0.0022, 0.009);
      S.cap([q * 0.062, 0.112, -0.018], [q * 0.08, 0.113, -0.02], 0.02, 0.014, 0.012); S.at(q * 0.076, 0.108, -0.012, 0, q * 0.5, 0, () => { S.ell(q * 0.003, 0.002, -0.002, 0.007, 0.03, 0.019, 0.008); S.rope([[0, 0.004, 0.017], [q * 0.006, 0.026, 0.014], [q * 0.009, 0.036, -0.003], [q * 0.011, 0.024, -0.021], [q * 0.009, 0.0, -0.02], [q * 0.004, -0.021, -0.007], [0, -0.03, 0.005]], [0.004, 0.005, 0.0055, 0.0055, 0.005, 0.0055, 0.007], 0.004, 4); S.rope([[q * 0.008, 0.02, -0.007], [q * 0.0095, 0.004, -0.01], [q * 0.007, -0.012, -0.001]], 0.0032, 0.004, 4); S.ell(q * 0.011, 0, 0.004, 0.005, 0.01, 0.006, 0.004, true); });
    }
    S.cap([0, 0.122, 0.0815], [0, 0.089, 0.1025], 0.0075, 0.0105, 0.009); S.ell(0, 0.0815, 0.109, 0.0118, 0.0105, 0.0115, 0.008);
    carve(S, [[-0.024, 0.0495, 0.089], [0, 0.0515, 0.0985], [0.024, 0.0495, 0.089]], 0.0024, 0.003); S.rope([[-0.017, 0.0455, 0.0895], [0, 0.0435, 0.0945], [0.017, 0.0455, 0.0895]], [0.0025, 0.0042, 0.0025], 0.005, 4);
  });
}
/** the moustache, brushed down and out in tufts, a shade lighter than the rest */
function moustache(S) { S.at(...HEAD, PITCH, 0, 0, () => { S.k = 0.003; for (const q of [-1, 1]) { S.rope([[0, 0.0665, 0.096], [q * 0.016, 0.0635, 0.093], [q * 0.031, 0.056, 0.0825]], [0.0078, 0.0082, 0.004], 0.003, 4);
  for (let i = 0; i < 7; i++) { const u = i / 6, x = 0.002 + u * 0.025, z = 0.1025 - u * u * 0.0125; S.rope([[q * x, 0.073 - u * 0.005, z - 0.001], [q * (x + 0.003 + u * 0.002), 0.0655 - u * 0.005, z + 0.0015], [q * (x + 0.005 + u * 0.005), 0.0565 - u * 0.004, z - 0.002 - u * 0.002]], [0.0024, 0.0031, 0.0017], 0.0012, 3); } } }); }

/** the rough-hewn boulder, 3 m long and 1.06 m high: broken faces all round, flat on top under the figure */
function boulder(k) {
  const L = k.lod, n = [96, 32, 12][L], prof = [[1, -0.2], [1.0, 0.0], [1.02, 0.12], [1.03, 0.25], [1.02, 0.38], [1.0, 0.51], [0.975, 0.64], [0.945, 0.76], [0.905, 0.87], [0.85, 0.96], [0.78, 1.02], [0.6, 1.05], [0.3, 1.06], [0, 1.06]].filter((_, j) => !L || [1, 3, 6, 9, 11, 13].includes(j));
  const flat = (v, s) => Math.round(v * s) / s, chip = (x, y, z, f) => { const h = noise(x * f + 5, y * f + 3, z * f + 7); return h * 0.65 + flat(h, 4) * 0.35 - 0.5; }; // broken, stepped faces
  const P = (i, j) => { const a = (i % n) / n * PI * 2, [r, y] = prof[j], sx = sin(a), cz = cos(a), e = 0.58; let x = Math.sign(sx) * abs(sx) ** e * 0.84 * r, z = Math.sign(cz) * abs(cz) ** e * 1.46 * r; const w = min(1, max(0, (r - 0.55) / 0.3)), o = L > 1 ? 0 : (chip(x, y, z, 2.1) * 0.15 + chip(x, y, z, 4.7) * 0.13 + (L ? 0 : chip(x, y, z, 9) * 0.07)) * w; x += sx * o; z += cz * o;
    // cut back behind the three panels
    const cut = (u, w, h) => abs(u) < w && y > 0.42 - h && y < 0.46 + h ? 0.03 : -0.04; z = min(z, FRONT - y * 0.3 - cut(x, 0.66, 0.36)); x = max(x, -(SIDE - y * 0.1 - cut(z, 0.74, 0.3))); z = max(z, -(BACK - y * 0.12 - cut(x, 0.55, 0.24))); return [x, y + (y > 0.6 ? o * 0.4 - 0.02 * w : 0), z]; };
  k.mat('gravel', RUBY).solid(true); for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); if (j === prof.length - 2) k.tri(a, b, c); else k.quad(a, b, c, d); }
}
/** a polished panel let into the stone: rounded corners, a pale cut edge, then its lettering */
function panel(k, w, h, lines) { const L = k.lod, c = 0.05, sh = d => { const x = w / 2 + d, y = h / 2 + d; return L ? [[-x, -y], [x, -y], [x, y], [-x, y]] : [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]]; };
  const plate = (P, z0, z1) => k.at(0, 0, 0, () => { k.rotX(PI / 2); k.prism(P.map(([x, y]) => [x, -y]).reverse(), z0, z1); });
  k.solid(false); k.mat('gravel', '#c0a59c'); plate(sh(0.025), -0.2, 0.0); k.mat('paint', POLISH); plate(sh(0), -0.1, 0.022); if (!L) lines(); }

export function build(k) {
  const L = k.lod;
  k.mat('paint', GREY); k.lathe([[1.86, -0.6], [1.86, 0.24], [1.82, 0.28], [0, 0.28]], { seg: L ? 24 : 56 });
  k.at(0, 0.28, 0, () => { boulder(k);
    k.at(0, 1.04, 0.16, () => k.mat('bronze', '#7d6350').box(0.62, 0.045, 1.95, 0.02, 0, 0)); // the bronze plate he walks on
    k.at(0, 1.085, 0.02, () => { k.scale(SIZE); // 2.64 m to the crown
      for (const [fn, tris, cell] of [[body, 9000, 0.0075], [shawl, 7900, 0.0075], [hands, 4200, 0.0045], [face, 7600, 0.003], [moustache, 1100, 0.0016]]) if (L < 2 || fn !== moustache) statue(k, fn, { tris, cell, patina: fn === moustache ? { ...BRONZE, base: '#7a6350', rain: '#8c7462' } : BRONZE });
      if (!L) k.at(...HEAD, 0, () => { k.rotX(PITCH).mat('bronze', '#4a382b').solid(false); // round spectacles
        for (const q of [-1, 1]) { k.tube(Array.from({ length: 17 }, (_, i) => [q * 0.032 + cos(i * PI / 8) * 0.021, 0.108 + sin(i * PI / 8) * 0.0195, 0.106 - 0.004 * q * cos(i * PI / 8)]), 0.0015, 5); k.tube([[q * 0.053, 0.112, 0.102], [q * 0.071, 0.122, 0.055], [q * 0.083, 0.137, -0.008]], 0.0015, 5); } k.tube([[-0.011, 0.111, 0.11], [0, 0.1145, 0.1125], [0.011, 0.111, 0.11]], 0.0015, 5); }); });
    if (L < 2) { const say = (s, y, size, x = 0) => k.at(x, y - size * 0.35, 0.044, () => k.text(s, { size, color: GILT, spacing: 0.03 })), rule = (y, w, x = 0) => { k.mat('paint', '#b79a78'); k.quad([x - w, y - 0.007, 0.043], [x + w, y - 0.007, 0.043], [x + w, y + 0.007, 0.043], [x - w, y + 0.007, 0.043]); };
      k.at(0.0, 0.46, FRONT - 0.46 * 0.3, () => { k.rotX(-Math.atan(0.3)); panel(k, 1.18, 0.6, () => { say('महात्मा गांधी', 0.17, 0.056, 0.2); say('MAHATMA GANDHI', 0.065, 0.042, 0.2); say('1869–1948', -0.04, 0.038, 0.2); say('“MY LIFE IS MY MESSAGE”', -0.15, 0.036, 0.2); }); });
      k.at(-SIDE + 0.042, 0.42, 0, -PI / 2, () => { k.rotX(-0.1); panel(k, 1.35, 0.5, () => { for (let i = 0; i < 9; i++) rule(0.19 - i * 0.048, 0.42 + 0.12 * abs(sin(i * 2.1))); }); });
      k.at(0, 0.42, -BACK + 0.05, PI, () => { k.rotX(-0.12); panel(k, 0.95, 0.34, () => { say('A GIFT FROM THE PEOPLE OF INDIA', 0.09, 0.036); say('AND', 0, 0.036); say('THE INDIAN-AMERICAN COMMUNITY', -0.09, 0.036); }); }); } });
  // the round court, drawn on the map's axes: pale paving in rings, and planted beds with granite kerbs on two sides
  k.at(0, 0, 0, (FACE - 180) * PI / 180, () => {
    const seg = [48, 24, 12][L], ring = (r0, r1, y) => { for (let i = 0; i < seg; i++) { const a = i / seg * PI * 2, b = (i + 1) / seg * PI * 2; k.quad([sin(a) * r1, y, cos(a) * r1], [sin(b) * r1, y, cos(b) * r1], [sin(b) * r0, y, cos(b) * r0], [sin(a) * r0, y, cos(a) * r0]); } };
    k.mat('paint', L ? '#b9b8b2' : '#86857f').solid(false); ring(1.8, 3.8, L ? 0.04 : 0.018); // the joints show between the pavers
    if (!L) { k.mat('paint', '#b9b8b2'); for (let j = 0; j < 4; j++) for (let n = 20 + j * 4, i = 0; i < n * 2; i++) { const r0 = 1.8 + j * 0.5, r1 = r0 + 0.48, w = PI / n, m = (i + j) * w, g = i % 2 ? [0, 0.01] : [0.01, 0], q = (r, e, s) => [sin(m + e + s / r) * r, 0.042, cos(m + e + s / r) * r]; k.quad(q(r1, 0, g[0]), q(r1, w, -g[1]), q(r0, w, -g[1]), q(r0, 0, g[0])); } }
    const bed = (a0, a1, r0, r1) => { const n = [18, 8, 4][L], p = (r, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [sin(a) * r, cos(a) * r]; }, area = (r0, r1) => [...Array.from({ length: n + 1 }, (_, i) => p(r1, i)), ...Array.from({ length: n + 1 }, (_, i) => p(r0, n - i))];
      k.mat('paint', GREY).solid(true); k.prism(area(r0, r0 + 0.22), -0.5, 0.3); k.mat('mulch'); k.prism(area(r0 + 0.22, r1), -0.5, 0.2);
      if (L > 1) return; k.solid(false); for (let i = 1; i < n * (L ? 1 : 3); i++) { const u = i / (L ? 1 : 3), v = noise(i * 1.7, a0, 3), w = noise(i * 2.3, 8, a0), [x, z] = p(r0 + 0.5 + v * (r1 - r0 - 0.75), u), h = 0.2 + w * 0.26; k.mat('hedge', ['#3f5a2f', '#36502a', '#4a6335'][i % 3]); k.ellipsoid(0.24 + v * 0.13, h, 0.24 + w * 0.12, { x, y: 0.2 + h * 0.75, z, seg: 7 }); } };
    bed(28, 152, 3.75, 5.0); bed(-150, -62, 3.75, 5.0);
    // three red granite tablets on grey stands behind him, tilted to be read, and a stone seat before him
    for (const a of [62, 90, 118]) k.at(sin(a * PI / 180) * 3.2, 0, cos(a * PI / 180) * 3.2, (a + 180) * PI / 180, () => { const T = 0.44, H = 0.72; // tilt, and height of the middle
      k.mat('granite', GREY).solid(true); const x = 0.47, f = 0.2, y0 = H - 0.05 - f * Math.tan(T), y1 = H - 0.05 + f * Math.tan(T), A = [[-x, f], [x, f], [x, -f], [-x, -f]]; for (let i = 0; i < 4; i++) { const p = A[i], q = A[(i + 1) % 4], y = v => v[1] > 0 ? y0 : y1; k.quad([p[0], -0.4, p[1]], [q[0], -0.4, q[1]], [q[0], y(q), q[1]], [p[0], y(p), p[1]]); }
      k.at(0, H, 0, () => { k.rotX(T).mat('gravel', RUBY).box(1.2, 0.07, 0.78, 0, -0.06, 0); if (L > 1) return; k.solid(false).mat('paint', POLISH).box(1.17, 0.03, 0.75, 0, 0, 0); if (!L) { k.mat('paint', '#b8977a'); for (let i = 0; i < 9; i++) { const z = -0.27 + i * 0.066, w = i === 8 ? 0.2 : 0.4 + 0.1 * abs(sin(i * 1.9 + a)); k.quad([-w, 0.051, z + 0.006], [w, 0.051, z + 0.006], [w, 0.051, z - 0.006], [-w, 0.051, z - 0.006]); } } }); });
    k.mat('gravel', RUBY).solid(true);
    k.at(-3.3, 0, 0.75, PI / 2, () => k.box(1.5, 0.95, 0.45, 0, -0.5, 0)); });
  k.light(0, 0.4, 3.2, { r: 7 });
}
