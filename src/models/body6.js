// 3000 and 6000 series from outside: sides, cab front, coupled ends, roof, lettering and surfaces. Sizes: T6 in traindims.js. Truth: docs/metro_truth_outside.md A1, A5, A6.
// The sides, the roof and the coupled end are drawn flat in shell6 and folded by bend(). The cab front is drawn in TRUE x in gear6, because its door posts are upright while the body leans.
// Front sizes were read from refs/tout_w5.jpg (6000, nearly head-on, mean of the left and the right half), +-.05: the truth document gives +-.06.
import { HW, HI, HL, SKIRT, EAVE, ROOF, FLOOR, T6, windowsOf, halfWidth, lean } from './traindims.js';
import { X, round, rect, inset, mirror, ccw, winRing, leafRing } from './trainkit.js';
import { uvs, fit, SANS } from './traindecals.js';
const { hypot, abs, max, min, cos, sin, PI } = Math, T = T6;
/** tip of the cab, and where its moulding meets the side: .28 m stay open between two coupled cabs */
const ZF6 = -11.29, ZC6 = -11.05, DW = .385;

/** this file's zone of the decal atlas, pixels [x, y, w, h] */
export const RECTS6 = { mOld: [1340, 4, 316, 400], red6: [1704, 216, 340, 92], louvre: [1704, 316, 340, 128], step: [1704, 452, 110, 136] };
const R = RECTS6, D = uvs(R);
export function paint6(x) {
  { // white outline, white M, "metro" below; everything else stays clear so that the band shows through
    const [a, b, W] = R.mOld, w = W - 26, h = w * 1.06, l = a + 13, t = b + 8, wh = '#eceae4', c = a + W / 2; x.strokeStyle = wh; x.lineWidth = w * .045; x.beginPath(); x.roundRect(l + w * .025, t + w * .025, w * .95, h - w * .05, w * .085); x.stroke();
    const p = c - w * .355, q = c + w * .355, y0 = t + h * .135, y1 = t + h * .865, k = w * .175; x.fillStyle = wh; x.beginPath(); for (const v of [[p, y1], [p, y0], [p + k * 1.3, y0], [c, y0 + h * .46], [q - k * 1.3, y0], [q, y0], [q, y1], [q - k, y1], [q - k, y0 + h * .27], [c + k * .42, y1], [c - k * .42, y1], [p + k, y0 + h * .27], [p + k, y1]]) x.lineTo(...v); x.closePath(); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; fit(x, 'metro', w * .96, `700 #px ${SANS}`, 110); x.fillText('metro', c, t + h + w * .235); }
  { const [a, b, w, h] = R.red6; x.fillStyle = '#b2303a'; x.fillRect(a, b, w, h); x.strokeStyle = '#f3e4e2'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(a + 4, b + 4, w - 8, h - 8, 7); x.stroke(); x.fillStyle = '#fbf3f1'; x.textAlign = 'center'; x.textBaseline = 'middle';
    ['EXTERIOR EMERGENCY', 'DOOR RELEASE LOCATED', 'AT CENTER DOORS'].forEach((t, i) => { fit(x, t, i === 1 ? w - 34 : w - 60, `800 #px ${SANS}`, 25); x.fillText(t, a + w / 2, b + 21 + i * 26); });
    for (const s of [-1, 1]) { const c = a + w / 2 + s * 134, y = b + 73; x.fillRect(c - 14, y - 3, 28, 6); x.beginPath(); x.moveTo(c + s * 22, y); x.lineTo(c + s * 8, y - 9); x.lineTo(c + s * 8, y + 9); x.fill(); } }
  { const [a, b, w, h] = R.louvre; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const u = a + 14 + i * 64, v = b + 10 + j * 23; x.fillStyle = 'rgba(16,16,17,.92)'; x.beginPath(); x.roundRect(u, v, 54, 11, 5); x.fill(); x.fillStyle = 'rgba(236,236,232,.85)'; x.fillRect(u + 3, v + 12, 48, 4); } }
  { const [a, b, w] = R.step; x.fillStyle = '#2a1a0c'; x.textAlign = 'center'; x.textBaseline = 'middle'; ['DO', 'NOT', 'STEP'].forEach((t, i) => { x.font = `700 34px ${SANS}`; x.fillText(t, a + w / 2, b + 28 + i * 40); }); }
}

const lerp = (a, b, t) => a + (b - a) * t;
/** surface between two rows of points with their normals */
function loft(g, A, NA, C, NC) { for (let i = 0; i < A.length - 1; i++) if (hypot(A[i][0] - A[i + 1][0], A[i][1] - A[i + 1][1], A[i][2] - A[i + 1][2]) > 1e-4) g.q(A[i], A[i + 1], C[i + 1], C[i], NA[i].map((v, k) => v + NA[i + 1][k] + NC[i][k] + NC[i + 1][k]), [NA[i], NA[i + 1], NC[i + 1], NC[i]]); }
const unit = v => { const l = hypot(...v) || 1; return v.map(q => q / l); };
/** black sleeved chain: a tube with small ridges */
function sleeve(g, P, r = .021, step = .036) { g.set(X.rubber, '#0b0b0c'); let c = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step)), up = abs(b[1] - a[1]) > hypot(b[0] - a[0], b[2] - a[2]); const ring = k => { const t = k / n, o = [0, 1, 2].map(j => lerp(a[j], b[j], t)), q = r * ((c + k) % 2 ? 1.12 : .86); return Array.from({ length: 6 }, (_, j) => { const w = j % 5 / 5 * 2 * PI, N = up ? [cos(w), 0, sin(w)] : [cos(w), sin(w), 0]; return [o.map((v, m) => v + N[m] * q), N]; }); }; let R0 = ring(0); for (let k = 1; k <= n; k++) { const R1 = ring(k); loft(g, R0.map(v => v[0]), R0.map(v => v[1]), R1.map(v => v[0]), R1.map(v => v[1])); R0 = R1; } c += n; } }

/** window in thick black rubber that stands proud of the wall, glass set back */
function rubberWin(g, gl, s, Q, rim, lod, x, door) {
  const at = d => (z, y) => [s * (x + d), y, z], o = [s, 0, 0];
  if (lod) { const I = inset(Q, rim); g.set(X.rubber, '#0e0e0f').band(Q, at(0), I, at(-.012), o); g.set(X.winfar, '#0c0e10').poly(I, [], at(-.012), o); return; }
  const a = inset(Q, rim * .22), b = inset(Q, rim * .72), G = inset(Q, rim), h = door ? .008 : .016; g.set(X.rubber, '#0b0b0c').band(Q, at(0), a, at(h), o).band(a, at(h), b, at(h), o).band(b, at(h), G, at(-.018), o); gl.set(door ? 1 : 0, '#ffffff').poly(G, [], at(-.018), o);
}
/** the driver's window: bright frame, one bar near the bottom, one upright above it */
function cabWin(g, gl, s, w, lod) {
  const Q = w.R, at = d => (z, y) => [s * (HW + d), y, z], o = [s, 0, 0], G = inset(Q, w.rim);
  if (lod) { g.set(X.frame6, '#c9cac8').band(Q, at(0), G, at(-.012), o); g.set(X.winfar, '#0c0e10').poly(G, [], at(-.012), o); return; }
  const a = inset(Q, .010), b = inset(Q, .052); g.set(X.frame6, '#cfcfcb').band(Q, at(0), a, at(.014), o, -1).band(a, at(.014), b, at(.014), o).band(b, at(.014), b, at(-.010), o); g.set(X.rubber, '#0b0b0c').band(b, at(-.010), G, at(-.018), o); gl.set(0, '#ffffff').poly(G, [], at(-.018), o);
  const y = w.y[0] + .27, c = (w.z0 + w.z1) / 2 - .02; g.set(X.frame6, '#c4c5c2').box(s * (HW - .016), y - .020, w.z0 + .055, s * (HW + .010), y + .020, w.z1 - .055).box(s * (HW - .016), y + .020, c - .013, s * (HW + .006), w.y[1] - .055, c + .013); g.set(X.rubber, '#0b0b0c').box(s * (HW - .016), y + .020, c - .035, s * (HW - .004), w.y[1] - .055, c - .013);
}
/** outline of a doorway from sill to sill, top corners rounded; returns points [z, y] and the outward direction at each */
function doorPath(a, b, lod) { const t = T.doorTop, r = .10, n = lod ? 1 : 4, L = [[b - r, 0], [a + r, PI / 2]], out = [[b, FLOOR - .035, 1, 0]]; for (const [c, w] of L) for (let k = 0; k <= n; k++) { const q = w + k / n * PI / 2; out.push([c + r * cos(q), t - r + r * sin(q), cos(q), sin(q)]); } out.push([a, FLOOR - .035, -1, 0]); return out; }

function side(g, gl, s, cab, lod) {
  const at = x => (z, y) => [s * x, y, z], out = [s, 0, 0], zf = cab ? ZC6 : -HL, col = '#b4b4b0', body = cab ? X.aluCab : X.alu;
  const W = windowsOf(T, cab).map(w => ({ ...w, R: winRing(w, lod) })), cuts = [], pics = [], nums = [];
  // number plates: door side of the louvre at the cab, outer side of it at the coupled end; a second small number under the driver's window
  if (!lod) { if (cab) nums.push([T.number.cab, T.number.y, T.number.h, .098], [T.small.z, T.small.y, T.small.h, .042]); nums.push([T.number.end, T.number.y, T.number.h, .098]); } for (const [z, y, h, w] of nums) cuts.push([z - 2.25 * w, z + 2.25 * w, y, y + h]);
  for (const z of T.logo.at) pics.push([z - T.logo.half, z + T.logo.half, ...T.logo.y, D.mOld]);
  const sg = T.sign, zs = s * sg.z, sq = rect(zs - sg.half, zs + sg.half, ...sg.y);
  // outer skin: one sheet with the doors, windows and signs cut out. The brown band, the seams and the cab stripes are painted by the shader
  const line = [[zf, SKIRT]], DP = T.doors.map(d => doorPath(d - T.doorHalf, d + T.doorHalf, lod)); for (const P of DP) { const Q = P.slice().reverse(); line.push([Q[0][0], SKIRT], ...Q.slice(1, -1).map(q => [q[0], q[1]]), [Q.at(-1)[0], SKIRT]); } line.push([HL, SKIRT], [HL, EAVE], [zf, EAVE]);
  g.set(body, col).poly(line, [...W.map(w => w.R), ...cuts.map(c => rect(...c)), ...pics.map(c => rect(...c)), sq], at(HW), out); for (const p of pics) g.picX(s * HW, s, p[0], p[1], p[2], p[3], p[4]);
  for (const [z, y, h, w] of nums) { const e = .25 * w; g.set(body, col); g.number(s * HW, s, z, y, h, w); g.uvOn = true; for (const m of [-1, 1]) { const c = z + m * (2 * w + e / 2); g.quad([s * HW, y, c + s * e / 2], [s * HW, y, c - s * e / 2], [s * HW, y + h, c - s * e / 2], [s * HW, y + h, c + s * e / 2], [2.001, 0, 2.004, .01]); } g.uvOn = false; }
  for (const w of W) w.cab ? cabWin(g, gl, s, w, lod) : rubberWin(g, gl, s, w.R, w.rim, lod, HW, 0);
  // destination sign: one a side, a flat box in an aluminium frame over the window next to the centre door
  { const f = lod ? .02 : .024, I = inset(sq, f), xo = HW + .018; g.set(X.frame6, '#a9aba9').band(sq, at(HW), sq, at(xo), out, -1).band(sq, at(xo), I, at(xo), out); const m = .012, J = inset(I, m); g.set(X.rubber, '#1b1c1e').band(I, at(xo), I, at(HW - .004), out).band(I, at(HW - .004), J, at(HW - .004), out); g.set(X.dest, '#ffffff').picX(s * (HW - .004), s, zs - sg.half + f + m, zs + sg.half - f - m, sg.y[0] + f + m, sg.y[1] - f - m, [0, .03, .5, .97]); }
  // louvres on the upper band
  if (!lod) for (const c of [...(cab ? [T.louvre.cab] : []), T.louvre.end]) { const h = T.louvre.w / 2, [y0, y1] = T.louvre.y; g.set(body, '#b4b4b0').box(s * HW, y0, c - h, s * (HW + .014), y1, c + h, s > 0 ? 'xX' : 'xX').picX(s * (HW + .014), s, c - h, c + h, y0, y1, D.louvre); }
  T.doors.forEach((d, i) => {
    const a = d - T.doorHalf, b = d + T.doorHalf, P = DP[i], top = T.doorTop; g.set(X.alu, col).poly(rect(a, b, SKIRT, FLOOR - .035), [], at(HW - .012), out); g.set(X.frame6, '#8f9192').box(s * (HI - .10), FLOOR - .035, a, s * (HW + .012), FLOOR + .004, b);
    // bright bent frame round the doorway, then the reveal
    const pt = (q, o, x) => [s * x, q[1] + q[3] * o, q[0] + q[2] * o], nw = P.map(q => [0, -q[3], -q[2]]);
    if (!lod) { const F = [[b - .05, FLOOR - .105, .5, -.86], [b - .012, FLOOR - .088, .8, -.6], [b, FLOOR - .05, 1, 0], ...P, [a, FLOOR - .05, -1, 0], [a + .012, FLOOR - .088, -.8, -.6], [a + .05, FLOOR - .105, -.5, -.86]], w = .046, h = .016, n0 = F.map(q => unit([s, -q[3] * .6, -q[2] * .6])), n1 = F.map(q => unit([s, q[3] * .6, q[2] * .6])), nn = F.map(q => [0, -q[3], -q[2]]); g.set(X.frame6, '#b2b3b0'); loft(g, F.map(q => pt(q, 0, HW - .012)), nn, F.map(q => pt(q, 0, HW + h * .7)), nn); loft(g, F.map(q => pt(q, 0, HW + h * .7)), n0, F.map(q => pt(q, w * .5, HW + h)), F.map(() => out)); loft(g, F.map(q => pt(q, w * .5, HW + h)), F.map(() => out), F.map(q => pt(q, w, HW)), n1);
      g.set(X.rubber, '#141516'); for (const [c, m] of [[a, 1], [b, -1]]) { const K = P.filter(q => q[1] > top - .1001 && (q[0] - (a + b) / 2) * m < 0).map(q => [q[0], q[1]]); g.poly(ccw([[c, top], ...K]), [], at(HI + .003), [-s, 0, 0]); } }
    g.set(lod ? X.rubber : X.frame6, lod ? '#17181a' : '#8d8a84'); loft(g, P.map(q => pt(q, 0, HW - .012)), nw, P.map(q => pt(q, 0, HI)), nw);
    for (const m of [-1, 1]) { const z0 = m < 0 ? a : d, z1 = m < 0 ? d : b, x = HW - T.leafBack, Q = leafRing(T, d, m, lod); g.door = gl.door = s * (m > 0 ? 1 : 2); g.set(X.door6, '#b6b7b4').poly(rect(z0, z1, FLOOR + .006, top), [Q], at(x), out); rubberWin(g, gl, s, Q, T.leaf.rim, lod, x, 1); g.set(X.rubber, '#0c0c0d').poly(rect(m < 0 ? d - .017 : d + .001, m < 0 ? d - .001 : d + .017, FLOOR + .006, top), [], at(x + .008), out); g.door = gl.door = 0; }
    // lamp over the doorway, lit while the doors are open; small lock box beside the end doors, on the side of the windows
    g.set(X.lamp, '#4a1512').box(s * (HW + .001), 3.026, d - .032, s * (HW + .030), 3.066, d + .032); if (!lod && i !== 1) { const c = d - Math.sign(d) * (T.doorHalf + .33); g.set(X.frame6, '#8b8c89').box(s * HW, 1.50, c - .032, s * (HW + .024), 1.61, c + .032); }
  });
  if (cab && !lod) g.set(X.frame6, '#7e7f7c').box(s * HW, T.small.y - .135, T.small.z + .02, s * (HW + .030), T.small.y - .025, T.small.z + .09);
}

// ---- cab front, true x. Everything is drawn for x > 0 and mirrored by the map
/** z of the face: gently bowed in plan, slightly raked above the lamps */
const P6 = (x, y) => ZF6 + .10 * Math.pow(abs(x) / 1.47, 2.2) + max(0, y - 1.2) * .022, N6 = sg => (x, y) => unit([sg * .15 * Math.pow(abs(x) / 1.47, 1.2), y > 1.2 ? .022 : 0, -1]);
const RT = ROOF.map(([x, y]) => [x * lean(y), y]), roofY = x => { for (let i = 1; i < RT.length; i++) if (x >= RT[i][0]) { const [a, p] = RT[i - 1], [b, q] = RT[i]; return lerp(q, p, min(1, (x - b) / (a - b))); } return RT.at(-1)[1]; };
/** round disc with the lamp picture; k = surface */
function disc(g, k, x, y, z, r, N) { g.uvOn = true; g.set(k, '#ffffff'); const b = g.p.length / 3; g.v(x, y, z, 0, 0, -1, .5, .5); for (let i = 0; i < N; i++) { const c = cos(i / N * 2 * PI), s = sin(i / N * 2 * PI); g.v(x + r * c, y + r * s, z, 0, 0, -1, .5 + .5 * c, .5 + .5 * s); } for (let i = 0; i < N; i++) g.i.push(b, b + 1 + (i + 1) % N, b + 1 + i); g.uvOn = false; }
/** lamp in a wide steel ring */
function lamp6(g, x, y, ro, ri, k, lod) { const N = lod ? 7 : 18, z = P6(x, y) + .055, C = r => Array.from({ length: N }, (_, i) => [x + r * cos(i / N * 2 * PI), y + r * sin(i / N * 2 * PI)]), at = d => (u, v) => [u, v, z + d], F = [0, 0, -1]; g.set(X.frame6, '#b9bab8').band(C(ro), at(0), C(ro * .96), at(-.024), F, -1); g.band(C(ro * .96), at(-.024), C(ri * 1.10), at(-.018), F); g.set(X.rubber, '#1a1a1b').band(C(ri * 1.10), at(-.018), C(ri), at(-.006), F); disc(g, k, x, y, z - .006, ri, N); }

function front(g, gl, lod) {
  const F = [0, 0, -1], n = lod ? 1 : 5, W = n + 1;
  const O = round([[DW, .955], [1.45, .955], [1.472, 1.72], [1.235, 3.19], [DW, 3.275]], [.012, .17, .05, .15, .03], n), I1 = inset(O, .036);
  const I2 = round([[.495, 1.105], [1.365, 1.105], [1.32, 1.72], [1.145, 3.06], [.495, 3.135]], [.09, .11, .05, .13, .09], n);
  const wo = round([[.525, 1.80], [1.25, 1.80], [1.105, 2.965], [.525, 2.965]], [.13, .15, .15, .13], n);
  // outer edge of the frame and the points of the body it runs to
  const path = [], body = [], arc = (L, t) => { const d = L.slice(1).map((p, i) => hypot(p[0] - L[i][0], p[1] - L[i][1])); let r = t * d.reduce((a, b) => a + b, 0); for (let i = 0; i < d.length; i++) { if (r <= d[i] || i === d.length - 1) return [0, 1].map(j => lerp(L[i][j], L[i + 1][j], min(1, r / d[i]))); r -= d[i]; } };
  for (let k = 0; k < W; k++) { const p = O[W + k], y = lerp(.945, O[2 * W - 1][1], k / n); path.push(p); body.push([halfWidth(y), y]); } for (let k = 0; k < W; k++) { const p = O[2 * W + k]; path.push(p); body.push([halfWidth(p[1]), p[1]]); }
  { const s = O[3 * W], e = O[4 * W - 1], L = [[halfWidth(s[1]), s[1]], ...RT.filter(p => p[1] > s[1] && p[0] > e[0]), [e[0], roofY(e[0])]]; for (let k = 0; k < W; k++) { path.push(O[3 * W + k]); body.push(arc(L, k / n)); } const q = O[4 * W]; for (const x of [RT[3][0], RT[4][0]]) if (x < e[0] && x > q[0]) { path.push([x, lerp(q[1], e[1], (x - q[0]) / (e[0] - q[0]))]); body.push([x, roofY(x)]); } path.push(q); body.push([q[0], roofY(q[0])]); }
  /** rounded skin from a front edge back to the body */
  const wrap = (sg, A, C) => { const nr = A.map((_, i) => { const a = A[max(0, i - 1)], b = A[min(A.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), N = (a, b) => nr.map(v => unit([sg * v[0] * a, v[1] * a, b])), r0 = A.map(p => [sg * p[0], p[1], P6(...p)]), r1 = A.map((p, i) => { const x = lerp(p[0], C[i][0], .74), y = lerp(p[1], C[i][1], .74); return [sg * x, y, lerp(P6(...p), ZC6, .22)]; }), r2 = C.map(p => [sg * p[0], p[1], ZC6]); loft(g, r0, N(.62, -.78), r1, N(.95, -.32)); loft(g, r1, N(.95, -.32), r2, N(1, -.04)); };
  const label = rect(.61, 1.19, 1.575, 1.735), zd = ZF6 + .17, zh = ZF6 + .105, hd = 2.955;
  // skirt under the frames
  const AP = [[O[W][0], .955], [1.405, .90], [1.405, .78], [1.35, .675], [1.24, .605]], AB = [[halfWidth(.945), .945], [halfWidth(.9), .90], [halfWidth(.78), .78], [1.365, .68], [1.255, .61]];
  for (const sg of [1, -1]) {
    const on = d => (x, y) => [sg * x, y, P6(x, y) + d], PN = N6(sg), red = sg < 0 && !lod;
    g.set(X.silver6, '#a3a4a2').band(O, on(0), I1, on(0), F); g.set(X.silver6, '#878886').band(I1, on(0), I2, on(.055), F); g.set(X.silver6, '#a3a4a2'); wrap(sg, path, body);
    g.set(X.silver6, '#93948f'); wrap(sg, AP, AB); { const i = 2; for (let k = i; k < AB.length - 1; k++) g.q([sg * AB[k][0], AB[k][1], ZC6], [sg * AB[k + 1][0], AB[k + 1][1], ZC6], [sg * AB[k + 1][0], AB[k + 1][1], -10.35], [sg * AB[k][0], AB[k][1], -10.35], [sg, -.7, 0]); }
    g.set(X.brown, '#50362f').poly(I2, [wo, ...(red ? [label] : [])], on(.055), PN); if (red) g.picZ((x, y) => P6(x, y) + .055, -1, -1.19, -.61, 1.575, 1.735, D.red6);
    // windshield in thick raised rubber
    const a = inset(wo, .018), b = inset(wo, .058), c = inset(wo, .076); g.set(X.rubber, '#0b0b0c').band(wo, on(.055), a, on(.032), F, -1).band(a, on(.032), b, on(.032), F).band(b, on(.032), c, on(.060), F); if (lod) g.set(X.winfar, '#0c0e10').poly(c, [], on(.060), PN); else gl.set(2, '#ffffff').poly(c, [], on(.060), PN);
    // inner side of the frame, down to the door
    g.set(X.silver6, '#8d8e8b'); for (const [p, q] of [[.80, 1.2], [1.2, 3.262]]) g.q([sg * DW, p, P6(DW, p)], [sg * DW, p, zd + .03], [sg * DW, q, zd + .03], [sg * DW, q, P6(DW, q)], [-sg, 0, 0]);
    lamp6(g, sg * .745, 1.325, .113, .088, X.head, lod); lamp6(g, sg * 1.105, 1.325, .113, .066, X.rear, lod);
    // marker lamps on top of the frame: two white lenses towards the middle, two red ones outside
    { const z = P6(.8, 3.2) - .014; g.set(X.rubber, '#151516').box(sg * .69, 3.186, z, sg * .905, 3.258, z + .10); for (const [x, k] of [[.722, X.marker], [.772, X.marker], [.832, X.rear], [.876, X.rear]]) if (!lod || k === X.marker) disc(g, k, sg * x, 3.222, z - .003, .019, lod ? 5 : 10); }
  }
  // front of the skirt, cut out for the coupler
  { const half = [[1.06, .76], [1.09, .595], [1.24, .605], [1.35, .675], [1.405, .78], [1.405, .90], [O[W][0], .955]], pl = [...half, ...half.slice().reverse().map(([x, y]) => [-x, y])]; g.set(X.silver6, '#93948f').poly(ccw(pl), [], (x, y) => [x, y, P6(x, y)], (x, y) => N6(x < 0 ? -1 : 1)(x, y)); g.set(X.under, '#0c0c0d').q([-1.07, .50, ZF6 + .34], [1.07, .50, ZF6 + .34], [1.07, .80, ZF6 + .34], [-1.07, .80, ZF6 + .34], F).q([-1.08, .765, P6(1, .8)], [1.08, .765, P6(1, .8)], [1.08, .765, ZF6 + .3], [-1.08, .765, ZF6 + .3], [0, -1, 0]); }
  // door between the frames, header with the sign, brown cap back to the roof
  const dw = round(rect(-.232, .232, 1.825, 2.82), .10, n), at = d => (x, y) => [x, y, zd + d]; 
  g.set(X.rubber, '#0a0a0b').poly(rect(-DW, DW, 1.0, 3.0), [rect(-.35, .35, 1.06, 2.90)], at(.025), F);
  g.set(X.brown, '#46312d').poly(rect(-.371, .371, 1.032, 2.94), [dw], at(0), F); { const a = inset(dw, .010), b = inset(dw, .032), c = inset(dw, .042); g.set(X.rubber, '#0a0a0b').band(dw, at(0), a, at(-.012), F, -1).band(a, at(-.012), b, at(-.012), F).band(b, at(-.012), c, at(.004), F); if (lod) g.set(X.winfar, '#0c0e10').poly(c, [], at(.004), F); else gl.set(2, '#ffffff').poly(c, [], at(.004), F); }
  g.set(X.brown, '#46312d').q([-DW, hd, zh], [DW, hd, zh], [DW, 3.235, zh], [-DW, 3.235, zh], F).q([-DW, hd, zh], [DW, hd, zh], [DW, hd, zd + .03], [-DW, hd, zd + .03], [0, -1, 0]); { const L = [[3.235, zh, 0, -1], [3.272, zh + .022, .7, -.7], [3.290, zh + .07, .97, -.2], [roofY(.41), ZC6, 1, 0]]; for (let i = 0; i < 3; i++) { const [y, z, p, q] = L[i], [v, w, r, t] = L[i + 1], e = i ? .42 : DW; g.q([-e, y, z], [e, y, z], [e, v, w], [-e, v, w], [0, p + r, q + t], [unit([0, p, q]), unit([0, p, q]), unit([0, r, t]), unit([0, r, t])]); } }
  { const q = round(rect(-.338, .338, 3.004, 3.166), .035, n), z = d => (x, y) => [x, y, zh + d]; g.set(X.rubber, '#101112').band(q, z(0), inset(q, .008), z(-.022), F, -1).poly(inset(q, .008), [rect(-.306, .306, 3.034, 3.136)], z(-.022), F); g.set(X.dest, '#ffffff').picZ(zh - .022, -1, -.306, .306, 3.034, 3.136, [.5, 0, .875, 1]); }
  g.set(X.frame6, '#c3c4c1').box(-DW, .985, ZF6 - .012, DW, 1.030, zd + .02);
  // bumper: three sections with four ribs, bare aluminium
  for (const [x0, x1, o] of [[-.79, -.405, .050], [-.392, .392, .085], [.405, .79, .050]]) { const xs = lod ? [x0, x1] : x1 - x0 > .5 ? [x0, -.13, .13, x1] : [x0, x1], z = x => P6(x, .9) - o; g.set(X.under, '#1a1a1b'); for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1]; g.q([a, .75, z(a) + .022], [b, .75, z(b) + .022], [b, .972, z(b) + .022], [a, .972, z(a) + .022], F); }
    for (let k = 0; k < 4; k++) { const y0 = .752 + k * .056, y1 = y0 + .043; for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1]; g.set(X.frame6, '#a8a8a3').q([a, y0, z(a)], [b, y0, z(b)], [b, y1, z(b)], [a, y1, z(a)], F); if (!lod || k === 3) g.q([a, y1, z(a)], [b, y1, z(b)], [b, y1 + .004, k === 3 ? ZF6 + .10 : z(b) + .022], [a, y1 + .004, k === 3 ? ZF6 + .10 : z(a) + .022], [0, 1, 0]); } } g.set(X.frame6, '#8b8b87'); for (const [x, d] of [[x0, -1], [x1, 1]]) g.q([x, .75, z(x)], [x, .972, z(x)], [x, .972, z(x) + .12], [x, .75, z(x) + .12], [d, 0, 0]); }
  // coupler: orange covers and hose. The covers end short of the middle of the joint, so those of two coupled cabs never meet
  { const z = ZF6 - .132; g.set(X.under, '#55585a').box(-.09, .30, z + .03, .17, .585, z + .30); g.set(X.under, '#2c2e30').box(-.03, .36, z - .012, .11, .50, z + .03); g.set(X.orange, '#cf6d1c').box(.20, .29, z, .385, .575, z + .10).box(-.305, .29, z, -.12, .575, z + .10); if (!lod) { for (const [a, b] of [[.20, .385], [-.305, -.12]]) g.set(X.orange, '#cf6d1c').picZ(z - .0008, -1, a + .02, b - .02, .335, .515, D.step); g.set(X.orange, '#cf6d1c').box(.385, .40, z + .03, .47, .425, z + .055).box(-.39, .40, z + .03, -.305, .425, z + .055).tube([[.03, .33, z - .02], [.06, .25, z - .06], [.10, .17, z - .07], [.13, .10, z - .06]], .021, 6); g.set(X.under, '#232425').tube([[.62, .60, ZF6 + .25], [.62, .20, ZF6 + .2], [.55, .14, ZF6 + .18], [-.6, .14, ZF6 + .18], [-.64, .30, ZF6 + .25]], .026, 5); } }
  if (lod) return;
  const p = (x, y, d) => [x, y, P6(x, y) + d];
  // wiper on the driver's side (left as you face the train)
  g.set(X.brown, '#3c2a27').box(.77, 1.60, P6(.85, 1.65) + .035, .955, 1.735, P6(.85, 1.65) + .06); g.set(X.rubber, '#111112').box(.845, 1.655, P6(.87, 1.68) - .005, .90, 1.70, P6(.87, 1.68) + .036).tube([p(.872, 1.68, .010), p(.79, 1.98, .010), p(.725, 2.24, .020)], .013, 5).tube([p(.775, 1.96, .038), p(.665, 2.60, .038)], .014, 4);
  // hinges, latch, sticker and grab irons
  for (const y of [1.36, 2.64]) { g.set(X.frame6, '#cfd0cd').box(.30, y - .037, zd - .018, .362, y + .037, zd).box(.175, y - .012, zd - .034, .33, y + .016, zd - .014); }
  g.set(X.frame6, '#c6c7c4').box(.285, 2.0, zd - .014, .34, 2.085, zd).tube([[.312, 2.06, zd - .012], [.316, 2.07, zd - .05], [.316, 2.20, zd - .05], [.312, 2.21, zd]], .009, 5); g.set(X.brown, '#a8323a').box(.285, 1.90, zd - .020, .335, 1.955, zd);
  const iron = (x, y0, y1, r) => g.tube([p(x, y0, .02), p(x, y0 + .012, -.052), p(x, y1 - .012, -.052), p(x, y1, .02)], r, 5); g.set(X.frame6, '#c6c7c4'); iron(.408, 2.12, 2.52, .0105); iron(.408, 1.48, 1.86, .0105); g.tube([[-DW, 1.64, ZF6 + .06], [-.335, 1.645, ZF6 + .05], [-.335, 1.795, ZF6 + .05], [-DW, 1.80, ZF6 + .06]], .009, 5);
  // stowed chains in black sleeves: both inner posts and the outer corner on the platform side of the sign panel
  for (const s of [1, -1]) sleeve(g, [p(s * .452, 2.0, -.026), p(s * .458, 1.55, -.026)]); sleeve(g, [[-1.462, 2.26, ZF6 + .115], [-1.497, 1.78, ZF6 + .115], [-1.500, 1.50, ZF6 + .115]], .023); g.set(X.frame6, '#8a8b88'); for (const s of [1, -1]) for (const y of [1.44, 2.28]) { const x = halfWidth(y) - .055; g.box(s * (x - .03), y - .035, ZF6 + .075, s * (x + .03), y + .035, ZF6 + .125); } for (const s of [1, -1]) for (const y of [1.28, 2.03, 2.32]) g.box(s * .438, y - .022, P6(.45, y) - .014, s * .466, y + .022, P6(.45, y) + .004);
  // what shows through the glass: desk, side walls, wall behind the driver
  const WALL = T.inside.cabWall - .08, w = y => halfWidth(y) - .095; g.set(X.cabin, '#3a3d40').box(-1.36, 1.0, -11.0, 1.36, 1.74, -10.74); g.set(X.cabin, '#9aa1a7').box(-1.30, 1.74, -11.02, 1.24, 1.90, -10.93); g.set(X.cabin, '#24272a').box(.60, 1.74, -10.92, 1.15, 1.98, -10.78);
  g.set(X.cabin, '#565b5f').poly([[-w(1.0), 1.0], [w(1.0), 1.0], [w(1.72), 1.72], [w(2.95), 2.95], [-w(2.95), 2.95], [-w(1.72), 1.72]], [], (x, y) => [x, y, WALL], F); g.set(X.cabin, '#8f9296'); for (const s of [1, -1]) for (const [a, b] of [[1.0, 1.72], [1.72, 2.96]]) g.q([s * w(a), a, -10.81], [s * w(a), a, ZC6], [s * w(b), b, ZC6], [s * w(b), b, -10.81], [-s, 0, 0]);
  g.set(X.cabin, '#5c6066').q([-w(2.96), 2.96, -11.05], [w(2.96), 2.96, -11.05], [w(2.96), 2.96, WALL], [-w(2.96), 2.96, WALL], [0, -1, 0]).q([-1.42, 1.05, -11.05], [1.42, 1.05, -11.05], [1.42, 1.05, WALL], [-1.42, 1.05, WALL], [0, 1, 0]); g.set(X.cabin, '#c9ced1').box(-.62, 1.05, -10.2, -.56, 2.45, -9.5);
}

/** end wall; e = 1 coupled end, -1 the other end of a car without a cab. No close photo of it was found: plain wall, door, two windows */
function end(g, gl, e, lod) {
  const z = e * HL, at = d => (x, y) => [x, y, z + e * d], F = [0, 0, e], n = lod ? 1 : 4, out = [...mirror(ROOF), [-HW, SKIRT], [HW, SKIRT]], dw = round(rect(-.24, .24, 1.72, 2.68), .09, n), pw = lod ? [] : [-1, 1].map(s => round(rect(min(s * .62, s * 1.2), max(s * .62, s * 1.2), 1.84, 2.68), .1, n)); g.set(X.alu, '#6b6a66').poly(out, [dw, ...pw], at(0), F);
  for (const R of [dw, ...pw]) { const b = inset(R, .035); g.set(X.rubber, '#0b0b0c').band(R, at(0), b, at(.01), F); if (lod || R !== dw) g.set(X.winfar, '#0b0d0f').poly(b, [], at(.01), F); else gl.set(0, '#ffffff').poly(b, [], at(.008), F); } g.set(X.rubber, '#1a1b1d').box(-.44, 1.0, z, -.415, 2.86, z + e * .025).box(.415, 1.0, z, .44, 2.86, z + e * .025).box(-.44, 2.86, z, .44, 2.885, z + e * .025);
  g.set(X.under, '#45474a').box(-.13, .34, z - e * .3, .13, .54, z + e * .21).box(-.42, .96, z, .42, 1.0, z + e * .20); if (lod) return;
  // black sleeved chains across the gap, each car holds one half
  for (const s of [-1, 1]) for (const y of [1.42, 2.20]) sleeve(g, [[s * 1.47, y, z], [s * 1.475, y - .055, z + e * .10], [s * 1.475, y - .075, z + e * .209]], .021, .04);
}

/** body shell in flat x (see traindims.js): bend() folds it afterwards. gl = glass, lod = simple far version */
export function shell6(g, gl, cab, lod) {
  const z0 = cab ? ZC6 : -HL, z1 = cab ? T.stripes.z1 : z0, rf = (lod ? mirror(ROOF.filter((_, i) => i !== 3)) : mirror(ROOF)).reverse(); for (const s of [1, -1]) side(g, gl, s, cab, lod);
  g.set(X.alu, '#b9b9b5').sweep(rf, z1, HL, true); if (cab) g.set(X.aluCab, '#b9b9b5').sweep(rf, z0, z1, true); g.set(X.under, '#1b1c1e').q([-HW, SKIRT, z0], [HW, SKIRT, z0], [HW, SKIRT, HL], [-HW, SKIRT, HL], [0, -1, 0]);
  // roof units: flush grilles near the ends, small aerials over the cab
  for (const c of [-8.9, 8.9]) { g.set(X.roof, '#a4a6a7').box(-.86, 3.27, c - 1.25, .86, 3.345, c + 1.25); if (!lod) { g.set(X.under, '#3c3e41'); for (const s of [-1, 1]) for (const k of [-.62, .62]) g.box(s * .12, 3.345, c + k - .5, s * .76, 3.372, c + k + .5); } } if (!lod) { g.set(X.roof, '#a9abac'); for (let z = -6.6; z < 7; z += 2.2) g.box(-1.12, 3.262, z - .02, 1.12, 3.33, z + .02); } if (cab) g.set(X.under, '#1c1d1f').box(-.05, 3.30, -10.5, .05, 3.42, -10.2);
  if (!cab) end(g, gl, -1, lod); end(g, gl, 1, lod);
}
/** cab front in true x, not folded; gl = glass */
export function gear6(g, cab, lod, gl) { if (cab) front(g, gl, lod); }

const f = v => v.toFixed(4), B = T.band, Z = T.stripes;
/** shader branches of this file's surfaces; the variables are listed in trainmat.js */
export const SURF6 = /* glsl */`
    if(m==${X.alu}||m==${X.aluCab}){ /* painted and bare aluminium: soft, no brushing, dirt that ran down */
      float run=dcN(vec2(z*1.35+vI1.w*.23,y*.045)).g,rn2=dcN(vec2(z*.42+vI1.w*.11,y*.02+.4)).r;c*=.93+.10*n1.g;s.metal=.42;s.rough=.45;gloss=.40;blur=.8;s.dn+=T*(n2.g-.5)*.03;
      if(abs(Nl.x)>.7){float a=.003+fw*.5,wrap=step(.975,fract(floor(vI1.w*.5)*.7548777+.40)),b=smoothstep(${f(B[0])}-a,${f(B[0])}+a,y)*smoothstep(${f(B[1])}+a,${f(B[1])}-a,y);c*=mix(vec3(1.),y<${f(B[0])}?vec3(.70,.77,.84):vec3(1.04,1.12,1.18),uUG);if(m==${X.aluCab}&&z<${f(Z.z1)})b=0.;
        float low=smoothstep(1.74,1.70,y);c*=1.-low*(.10+.30*smoothstep(.50,.78,run)*smoothstep(.75,1.25,2.35-y)+.16*smoothstep(1.35,.80,y)*(.4+rn2));c*=1.-(1.-low)*.12*smoothstep(.55,.8,run);
        c*=1.-.34*smoothstep(.004+fw,.001,min(abs(y-${f(T.seam)}),abs(y-${f(T.seam + .05)})))*clamp(.006/fw,.2,1.);c*=1.+.45*smoothstep(.005+fw,.001,abs(y-${f(B[0] - .007)}))*clamp(.008/fw,.15,1.);
        vec3 br=mix(vec3(.076,.040,.033),vec3(.155,.092,.090),(vI1.w<5000.?.45:.0)*(1.-uUG))*(.92+.16*n1.g);br*=mix(vec3(1.),vec3(.62,.78,.86),uUG);br=mix(br,vec3(.20,.215,.20),wrap);c=mix(c,br,b);s.metal*=1.-b;s.rough=mix(s.rough,.24,b);blur=mix(blur,.14,b);gloss=mix(gloss,.17,b);}
      if(m==${X.aluCab}&&z<${f(Z.z1)}&&z>${f(Z.z0)}&&(abs(Nl.x)>.5||abs(vLo.x)>.9)){float q=(z-(${f(Z.z0)}))/${f(Z.w)};vec3 k=q<1.?vec3(.36,.035,.040):q<2.?vec3(.60,.60,.58):vec3(.036,.105,.27);c=k*(.92+.12*n1.g);s.metal=0.;s.rough=.4;gloss=.16;blur=.6;}
      if(vUvT.x>1.5){if(m==${X.aluCab}&&y<1.72)dc.a*=vI1.w>5999.?.85:0.;else{c=vec3(.010);s.metal=0.;gloss=.08;blur=.4;dc.rgb=vec3(.93);}}}
    else if(m==${X.brown}){c*=mix(vec3(1.),vec3(.76,.88,.94),uUG);s.rough=.26;gloss=.13;blur=.18;shiny=1.;c*=.94+.12*n1.g;}
    else if(m==${X.frame6}){s.metal=.8;s.rough=.28;gloss=.9;blur=.6;}
    else if(m==${X.silver6}){c*=mix(vec3(1.),vec3(.80,.85,.91),uUG);s.metal=.22;s.rough=.36;gloss=.20;blur=.6;c*=(.92+.16*n2.g)*(1.-.18*smoothstep(1.15,.7,y)*(.5+n1.g));}
    else if((m==${X.head}||m==${X.rear})&&vI0.w>.5){ /* sealed beam: hot middle, faceted reflector round it; the tail lens is red glass, dark grey on some 3000s */
      vec2 q=vUvT*2.-1.;float r=length(q),R=vI1.x>.5?1.:0.,on=vI1.x>1.5?0.:m==${X.rear}?R:1.-R,fc=.78+.14*sin(atan(q.y,q.x)*12.)*smoothstep(.25,.7,r)-.30*smoothstep(.30,.0,r);if(m==${X.head}){c=vec3(.34,.33,.30)*fc;s.emit+=vec3(1.,.78,.46)*(3.6*exp(-r*r*8.)+.34*fc)*on;}else{c=vI1.w<5000.?vec3(.055,.045,.043):vec3(.20,.012,.014);s.emit+=vec3(2.5,.018,.022)*(.55+.45*step(.4,length(fract(q*4.)-.5)))*on;}s.rough=.1;gloss=.25;blur=.1;m=0;} // m=0: the shared lamp branch in trainmat.js must not run on top
    else if(m==${X.door6}){c*=mix(vec3(1.),vec3(.72,.78,.85),uUG);float run=dcN(vec2(z*1.6+vI1.w*.31,y*.05)).g;c*=(.95+.08*n1.g)*(1.-.14*smoothstep(.5,.8,run));s.metal=.5;s.rough=.40;gloss=.5;blur=.8;s.dn+=T*(n2.g-.5)*.05;}
`;
