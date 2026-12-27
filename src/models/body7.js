// 7000 series from outside: sides, cab front, coupled ends, roof, lettering and surfaces. Sizes: T7 in traindims.js. Truth: docs/metro_truth_outside.md A1, A2 to A4.
// The sides, roof and ends are drawn flat and folded by bend(); the cab front is drawn at its true size in gear7(), so every number there can be read against A3.
import { HW, HI, HL, ZC, ZF, SKIRT, EAVE, ROOF, FLOOR, T7, windowsOf, halfWidth, lean } from './traindims.js';
import { X, P, PN, on, round, rect, inset, mirror, ccw, glazing, winRing, leafRing } from './trainkit.js';
import { uvs, pixels, fit, SANS } from './traindecals.js';
const { hypot, abs, max, min, sign, cos, sin, PI, atan2, acos } = Math, T = T7;

/** this file's zone of the decal atlas, pixels [x, y, w, h] */
export const RECTS7 = { mFront: [1060, 4, 270, 346], red: [1060, 412, 640, 171], pixel: [4, 170, 720, 1022], flag: [732, 180, 160, 104], tri: [900, 180, 72, 84], step: [732, 300, 110, 240] };
const R = RECTS7, D = uvs(R), WHITE = '#e6e7e6';
/** the black M: heavy stems with a V between them that reaches the foot, in the box a..b, t..u (y down) */
function em(x, a, b, t, u) { const w = b - a, k = w * .235, c = (a + b) / 2, h = u - t; x.beginPath(); for (const [px, py] of [[a, u], [a, t], [a + k * 1.28, t], [c, t + h * .60], [b - k * 1.28, t], [b, t], [b, u], [b - k, u], [b - k, t + h * .36], [c + k * .40, u], [c - k * .40, u], [a + k, t + h * .36], [a + k, u]]) x.lineTo(px, py); x.closePath(); x.fill(); }
const word = (x, t, cx, y, w, px) => { x.textAlign = 'center'; x.textBaseline = 'alphabetic'; fit(x, t, w, `700 #px ${SANS}`, px); x.fillText(t, cx, y); };
export function paint7(x) {
  { const [a, b, w] = R.mFront, c = a + w / 2, k = 600; x.fillStyle = WHITE; x.beginPath(); x.roundRect(c - .21 * k, b + 6, .42 * k, .42 * k, 16); x.fill(); x.fillStyle = '#101419'; em(x, c - .165 * k, c + .165 * k, b + 6 + .045 * k, b + 6 + .375 * k); x.fillStyle = WHITE; word(x, 'metro', c, b + 6 + .548 * k, .42 * k, 140); }
  { const [a, b, w, h] = R.pixel, col = 'rgba(232,233,233,.95)', bx = [.31, .305, .69, .655]; pixels(x, R.pixel, 26, 56, (u, v) => max(0, min(1, 1.55 - 1.35 * hypot((u - .5) / .47, (v - .5) / .49))), col, [bx[0] - .01, bx[1] - .005, bx[2] + .01, bx[3] + .005]); x.fillStyle = col; x.fillRect(a + w * bx[0], b + h * bx[1], w * (bx[2] - bx[0]), h * (bx[3] - bx[1])); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; const c = a + w / 2, bw = w * (bx[2] - bx[0]); em(x, c - bw * .36, c + bw * .36, b + h * .325, b + h * .545); word(x, 'metro', c, b + h * .625, bw * .86, 110); x.globalCompositeOperation = 'source-over'; }
  { const [a, b, w, h] = R.red, L = ['EXTERIOR EMERGENCY', 'DOOR RELEASE LOCATED', 'AT CENTER DOORS']; x.fillStyle = '#c8402a'; x.fillRect(a, b, w, h); x.strokeStyle = '#f3dcd4'; x.lineWidth = 3; x.strokeRect(a + 6, b + 6, w - 12, h - 12); x.fillStyle = x.strokeStyle = '#fbf3ef'; L.forEach((t, i) => word(x, t, a + w / 2, b + 52 + i * 50, i < 2 ? w - 50 : 380, 45)); const y = b + 137; x.lineWidth = 8; for (const s of [-1, 1]) { const e = a + w / 2 + s * 292, q = a + w / 2 + s * 206; x.beginPath(); x.moveTo(q, y); x.lineTo(e - s * 14, y); x.stroke(); x.beginPath(); x.moveTo(e, y); x.lineTo(e - s * 26, y - 17); x.lineTo(e - s * 26, y + 17); x.fill(); } }
  { const [a, b, w, h] = R.flag, s = h / 13; for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#e9e6e2' : '#a8242f'; x.fillRect(a, b + i * s, w, s + .5); } x.fillStyle = '#28335f'; x.fillRect(a, b, w * .42, s * 7); x.fillStyle = '#eceae6'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) x.fillRect(a + 5 + i * 10.4, b + 5 + j * 10.4, 4, 4); }
  { const [a, b, w, h] = R.tri; x.fillStyle = '#c23a2c'; x.fillRect(a, b, w, h); x.fillStyle = '#f4ece8'; x.beginPath(); x.moveTo(a + w / 2, b + 12); x.lineTo(a + w - 12, b + 54); x.lineTo(a + 12, b + 54); x.fill(); x.fillRect(a + 10, b + 63, w - 20, 5); x.fillRect(a + 16, b + 72, w - 32, 4); }
  { const [a, b, w, h] = R.step; x.fillStyle = '#c8641c'; x.fillRect(a, b, w, h); x.fillStyle = '#e8b13c'; x.fillRect(a + 18, b + 18, w - 36, 84); x.fillRect(a + 12, b + 140, w - 24, 84); x.fillStyle = '#1b1712'; ['DO', 'NOT', 'STEP'].forEach((t, i) => word(x, t, a + w / 2, b + 42 + i * 25, w - 44, 24)); x.beginPath(); x.moveTo(a + w / 2, b + 148); x.lineTo(a + w - 22, b + 214); x.lineTo(a + 22, b + 214); x.fill(); x.fillStyle = '#e8b13c'; x.beginPath(); x.moveTo(a + w / 2, b + 160); x.lineTo(a + w - 33, b + 208); x.lineTo(a + 33, b + 208); x.fill(); x.fillStyle = '#1b1712'; x.beginPath(); for (const [p, q] of [[4, 168], [-8, 188], [0, 188], [-5, 204], [9, 183], [1, 183]]) x.lineTo(a + w / 2 + p, b + q); x.fill(); }
}

const SILL = .945; // foot of the door frame, a little below the floor
/** doorway: opening with rounded corners */
const doorRing = (d, lod) => lod ? rect(d - T.doorHalf, d + T.doorHalf, SILL, T.doorTop) : round(rect(d - T.doorHalf, d + T.doorHalf, SILL, T.doorTop), [.07, .07, .095, .095], 5);
/** window in a bolted aluminium frame: groove, satin frame that stands 1 cm proud, screws, black rubber, glass. at(depth) maps ring points; o = outward */
function framed(g, gl, R, at, o, lod, rim) {
  if (lod) { g.set(X.frame, '#c4c4c0'); const I = inset(R, .058); g.band(R, at(0), I, at(-.004), o); g.set(X.winfar, '#0c0e10').poly(I, [], at(-.004), o); return; }
  const a = inset(R, .008), b = inset(R, .016), c = inset(R, .050), e = inset(R, .060), G = inset(R, rim);
  g.set(X.rubber, '#4b463c').band(R, at(0), a, at(-.004), o); g.set(X.frame, '#cfd0ce').band(a, at(-.004), b, at(.009), o, -1).band(b, at(.009), c, at(.009), o).band(c, at(.009), e, at(-.002), o); g.set(X.rubber, '#0d0d0e').band(e, at(-.002), G, at(-.014), o); gl.set(0, '#ffffff').poly(G, [], at(-.014), o);
  // screws, one about every 25 cm
  const M = inset(R, .033), q = .0055; let l = .12; g.set(X.rubber, '#3b3a38'); for (let i = 0; i < M.length; i++) { const u = M[i], v = M[(i + 1) % M.length], s = hypot(v[0] - u[0], v[1] - u[1]); for (; l < s; l += .25) { const y = u[0] + (v[0] - u[0]) * l / s, w = u[1] + (v[1] - u[1]) * l / s, m = at(.0125); g.q(m(y - q, w), m(y, w - q), m(y + q, w), m(y, w + q), o); } l -= s; }
}

function side(g, gl, s, cab, lod) {
  const at = x => (z, y) => [s * x, y, z], out = [s, 0, 0], dep = d => at(HW + d), zf = cab ? ZC : -HL, col = '#b6b2aa';
  const W = windowsOf(T, cab).map(w => ({ ...w, R: winRing(w, lod) })), cuts = [], pics = [], doors = T.doors.map(d => ({ d, R: doorRing(d, lod) }));
  // set into the skin: car numbers, flag, and the cloud with the M by the cab
  const nums = lod ? [] : [[zf + (cab ? T.number.cab : T.number.end), T.number.y], [HL - T.number.end, T.number.y]]; for (const [z, y] of nums) cuts.push([z - .22, z + .22, y, y + T.number.h]);
  if (cab) pics.push([...T.cloud.z, ...T.cloud.y, D.pixel]); if (!lod) pics.push([-6.42, -6.22, 2.86, 2.99, D.flag]);
  const FL = .036, holes = doors.map(q => lod ? q.R : inset(q.R, -FL)); // the frame stands on the skin around each doorway
  g.set(X.steel, col).poly(rect(zf, HL, SKIRT, EAVE), [...holes, ...W.map(w => w.R), ...cuts.map(c => rect(...c)), ...pics.map(c => rect(...c))], at(HW), out); for (const p of pics) g.picX(s * HW, s, p[0], p[1], p[2], p[3], p[4]); for (const [z, y] of nums) g.number(s * HW, s, z, y, T.number.h, .11);
  for (const w of W) framed(g, gl, w.R, dep, out, lod, w.rim);
  // destination signs: black pill over the middle window of each group
  for (const c of T.sign.at) { const [y0, y1] = T.sign.y, [e0, e1] = T.sign.led.y, h = T.sign.led.half, x = HW + .020, Q = round(rect(c - T.sign.half, c + T.sign.half, y0, y1), (y1 - y0) / 2 - .001, lod ? 1 : 6), I = inset(Q, .010); g.set(X.rubber, '#0b0b0c').band(Q, at(HW - .002), I, at(x), out, -1).poly(I, [rect(c - h, c + h, e0, e1)], at(x), out); g.set(X.dest, '#ffffff').picX(s * x, s, c - h, c + h, e0, e1, [0, 0, 116 / 256, 1]); }
  for (const { d, R } of doors) {
    const a = d - T.doorHalf, b = d + T.doorHalf;
    // polished frame, bent in one piece, with its return into the car
    if (!lod) { const o = inset(R, -FL), p = inset(R, -FL + .010), q = inset(R, -.010); g.set(X.frame, '#c0c0bc').band(o, dep(0), p, dep(.012), out, -1).band(p, dep(.012), q, dep(.012), out).band(q, dep(.012), R, dep(0), out); }
    g.set(X.doorS, '#7d7468').band(R, dep(0), R, at(HI), [0, 0, 0]); if (!lod) { g.set(X.frame, '#8f8b84'); for (const m of [-1, 1]) { const r = .095, e = m < 0 ? a : b, C = [[e, T.doorTop], [e, T.doorTop - r], [e - m * r * .29, T.doorTop - r * .29], [e - m * r, T.doorTop]]; g.poly(C, [], at(HI + .003), [-s, 0, 0]); } }
    g.set(X.frame, '#a9a9a6').box(s * (HI - .10), FLOOR - .035, a, s * (HW + .024), FLOOR + .004, b); g.set(X.doorS, '#6f6a62').poly(rect(a, b, SILL, FLOOR - .034), [], at(HW - .030), out);
    for (const m of [-1, 1]) { const z0 = m < 0 ? a : d, z1 = m < 0 ? d : b, x = HW - T.leafBack, R = leafRing(T, d, m, lod); g.door = gl.door = s * (m > 0 ? 1 : 2); g.set(X.doorS, '#a39e95').poly(rect(z0, z1, FLOOR + .006, T.doorTop), [lod ? R : inset(R, .013)], at(x), out); if (lod) glazing(g, gl, s, R, lod, { x, door: 1 }); else { const I = inset(R, .013), G = inset(R, T.leaf.rim), d = q => at(x + q); g.set(X.rubber, '#0d0d0e').band(I, d(0), inset(R, .020), d(.005), out).band(inset(R, .020), d(.005), G, d(-.016), out); gl.set(1, '#ffffff').poly(G, [], d(-.016), out); } g.set(X.rubber, '#0c0c0d').poly(rect(m < 0 ? d - .012 : d + .001, m < 0 ? d - .001 : d + .012, FLOOR + .006, T.doorTop), [], at(x + .006), out); g.door = gl.door = 0; }
    // lamp over the doorway, lit while the doors are open; plate beside it
    { const L = Array.from({ length: lod ? 4 : 8 }, (_, i) => [d + .032 * cos(i / (lod ? 4 : 8) * 2 * PI), 3.045 + .026 * sin(i / (lod ? 4 : 8) * 2 * PI)]), I = inset(L, .008); g.set(X.lamp, '#4a1512').band(L, dep(0), I, dep(.022), out, -1).poly(I, [], dep(.022), out); }
    if (!lod) { const q = round(rect(b + .085, b + .185, 1.375, 1.535), .014, 2); g.set(X.rubber, '#33312e').band(q, dep(0), inset(q, .007), dep(.006), out, -1); g.set(X.frame, '#b4b3af').poly(inset(q, .007), [], dep(.006), out); }
  }
  // camera box near the coupled end
  if (!lod) { const q = rect(8.47, 8.62, 2.86, 3.02); g.set(X.frame, '#a5a39e').band(q, dep(0), inset(q, .008), dep(.012), out, -1).poly(inset(q, .008), [], dep(.012), out); g.set(X.rubber, '#141414').poly(round(rect(8.505, 8.585, 2.90, 2.98), .036, 2), [], dep(.016), out); }
}

/** end wall; e = 1 coupled end, -1 the other end of a car without a cab. Flat x */
function end(g, gl, e, lod) {
  const z = e * HL, at = d => (x, y) => [x, y, z + e * d], F = [0, 0, e], n = lod ? 1 : 5, out = [...mirror(ROOF), [-HW, SKIRT], [HW, SKIRT]], dw = round(rect(-.24, .24, 1.90, 2.76), .1, n), pw = lod ? [] : [-1, 1].map(s => round(rect(min(s * .62, s * 1.28), max(s * .62, s * 1.28), 1.86, 2.80), .13, n)), lp = lod ? [] : [-1, 1].map(s => round(rect(min(s * .92, s * 1.24), max(s * .92, s * 1.24), 1.26, 1.60), .13, n));
  g.set(X.steel, '#8b857b').poly(out, [dw, ...pw, ...lp], at(0), F);
  { const b = inset(dw, .035); g.set(X.rubber, '#0b0b0c').band(dw, at(0), b, at(.01), F); if (lod) g.set(X.winfar, '#0b0d0f').poly(b, [], at(.01), F); else gl.set(0, '#ffffff').poly(b, [], at(.008), F); }
  for (const R of pw) { const b = inset(R, .012), c = inset(R, .055), G = inset(R, .07); g.set(X.frame, '#b9b7b1').band(R, at(0), b, at(.009), F, -1).band(b, at(.009), c, at(.009), F); g.set(X.rubber, '#0d0d0e').band(c, at(.009), G, at(-.006), F); g.set(X.winfar, '#0b0d0f').poly(G, [], at(-.006), F); }
  for (const R of lp) { const c = inset(R, .05), m = R === lp[0] ? -1 : 1, C = [m * 1.08, 1.43], L = r => Array.from({ length: 12 }, (_, i) => [C[0] + r * cos(i * PI / 6), C[1] + r * sin(i * PI / 6)]); g.set(X.frame, '#aaa79f').band(R, at(0), c, at(-.055), F).poly(c, [], at(-.055), F); g.set(X.frame, '#c4c2bc').band(L(.085), at(-.05), L(.075), at(-.02), F, -1).band(L(.075), at(-.02), L(.062), at(-.02), F); g.set(X.rubber, '#1c1b1b').poly(L(.062), [], at(-.024), F); }
  g.set(X.rubber, '#1a1b1d').box(-.44, 1.0, z, -.415, 2.86, z + e * .025).box(.415, 1.0, z, .44, 2.86, z + e * .025).box(-.44, 2.86, z, .44, 2.885, z + e * .025);
  g.set(X.under, '#45474a').box(-.13, .34, z - e * .3, .13, .54, z + e * .21).box(-.42, .96, z, .42, 1.0, z + e * .20); if (lod) return;
  // spring barriers that close the gap between cars, tall rubber flaps, grab irons
  for (const s of [-1, 1]) { for (const y of [1.27, 1.87]) coil(g, [s * 1.43, y, z + e * .035], [s * 1.415, y - .028, z + e * .185], .028, [s * 1.435, y + .006, z], [s * 1.41, y - .034, z + e * .21]); g.set(X.rubber, '#141416').box(s * .50, 1.0, z + e * .02, s * .53, 2.15, z + e * .17); g.set(X.frame, '#b9b8b4').tube([[s * .56, 2.02, z], [s * .56, 2.03, z + e * .06], [s * .56, 2.60, z + e * .06], [s * .56, 2.61, z]], .013, 6); }
  g.set(X.under, '#1c1d1f'); for (const s of [-1, 1]) g.tube([[s * .5, .62, z], [s * .5, .40, z + e * .12], [s * .5, .36, z + e * .21]], .03, 5);
}
/** steel spring from a to b with black caps and thin links to its fixing points p and q */
function coil(g, a, b, r, p, q) { const m = (u, v, t) => u.map((k, i) => k + (v[i] - k) * t), l = hypot(...a.map((k, i) => b[i] - k)), c = .026 / l; g.set(X.coil, '#c9c7c0').tube([a, b], r, 8); g.set(X.rubber, '#0e0e0f').tube([m(a, b, -.004), m(a, b, c)], r * 1.16, 8).tube([m(a, b, 1 - c), m(a, b, 1.004)], r * 1.16, 8); g.set(X.frame, '#b5b3ad').tube([p, a], .006, 4).tube([b, q], .006, 4);
  for (const [t, d] of [[-.004, -1], [1.004, 1]]) { const o = m(a, b, t), n = a.map((k, i) => (b[i] - k) / l * d), u = abs(n[1]) > .7 ? [1, 0, 0] : [0, 1, 0], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], R = r * 1.16, k = (i, j) => o.map((w, h) => w + (u[h] * i + v[h] * j) * R); g.set(X.rubber, '#161617').q(k(1, 0), k(0, 1), k(-1, 0), k(0, -1), n); } }

/** body shell in flat x (see traindims.js): bend() folds it afterwards. gl = glass, lod = simple far version */
export function shell7(g, gl, cab, lod) {
  const z0 = cab ? ZC : -HL; for (const s of [1, -1]) side(g, gl, s, cab, lod);
  g.set(X.roof, '#b7b8b7').sweep((lod ? mirror(ROOF.filter((_, i) => i !== 3)) : mirror(ROOF)).reverse(), z0, HL, true); g.set(X.under, '#1b1c1e').q([-HW, SKIRT, z0], [HW, SKIRT, z0], [HW, SKIRT, HL], [-HW, SKIRT, HL], [0, -1, 0]);
  // rain gutter along the eave, flush grilles near the ends, small aerials over the cab
  if (!lod) { g.set(X.roof, '#a8a8a4'); for (const s of [-1, 1]) g.box(s * (HW - .012), EAVE + .004, z0, s * (HW + .010), EAVE + .022, HL); }
  for (const c of [-8.9, 8.9]) { g.set(X.roof, '#a4a6a7').box(-.86, 3.27, c - 1.25, .86, 3.345, c + 1.25); if (!lod) { g.set(X.under, '#3c3e41'); for (const s of [-1, 1]) for (const k of [-.62, .62]) g.box(s * .12, 3.345, c + k - .5, s * .76, 3.372, c + k + .5); } } if (!lod) { g.set(X.roof, '#a9abac'); for (let z = -6.6; z < 7; z += 2.2) g.box(-1.12, 3.262, z - .02, 1.12, 3.33, z + .02); } if (cab) g.set(X.under, '#1c1d1f').box(-.05, 3.30, -10.5, .05, 3.42, -10.2).box(.55, 3.29, -10.7, .63, 3.36, -10.6);
  if (!cab) end(g, gl, -1, lod); else if (!lod) { // what shows through the cab glass: desk, wall behind the driver
    const WALL = T.inside.cabWall - .08; g.set(X.cabin, '#2a2c2f').box(-1.38, 1.0, -10.95, 1.38, 1.80, -10.68).box(.62, 1.78, -10.90, 1.2, 1.96, -10.74); g.set(X.cabin, '#b3b2ab').q([-HI, 1.0, WALL], [HI, 1.0, WALL], [HI, 2.95, WALL], [-HI, 2.95, WALL], [0, 0, -1]); g.set(X.cabin, '#77766f').poly(rect(-.34, .30, 1.05, 2.86), [], (x, y) => [x, y, WALL - .03], [0, 0, -1]); g.set(X.cabin, '#1d2126').poly(rect(-.24, .06, 1.95, 2.70), [], (x, y) => [x, y, WALL - .05], [0, 0, -1]).box(-1.05, 2.25, WALL - .12, -.62, 2.62, WALL).box(.70, 1.5, -10.2, 1.12, 2.30, -10.08); g.set(X.cabin, '#5c6066').q([-HI, 2.96, -11.05], [HI, 2.96, -11.05], [HI, 2.96, WALL], [-HI, 2.96, WALL], [0, -1, 0]).q([-HI, 1.05, -11.05], [HI, 1.05, -11.05], [HI, 1.05, WALL], [-HI, 1.05, WALL], [0, 1, 0]); }
  end(g, gl, 1, lod);
}

/** headlamp and tail lamp share a slanted recess: outline of two circles and their tangents */
function drop(A, ra, B, rb, n) { const dx = B[0] - A[0], dy = B[1] - A[1], l = hypot(dx, dy), t = atan2(dy, dx), q = acos((ra - rb) / l), out = []; for (let i = 0; i <= n; i++) { const a = t + q + (2 * PI - 2 * q) * i / n; out.push([A[0] + ra * cos(a), A[1] + ra * sin(a)]); } for (let i = 0; i <= n; i++) { const a = t - q + 2 * q * i / n; out.push([B[0] + rb * cos(a), B[1] + rb * sin(a)]); } return out; }
/** round lamp unit with its ring: a drum with one disc, whose picture (ring, screws, lens) is drawn in the shader; k = surface id, r = outer radius */
function lamp7(g, x, y, r, k, lod) { const N = lod ? 8 : 20, z = P(x, y) - .010, C = Array.from({ length: N }, (_, i) => [x + r * cos(i / N * 2 * PI), y + r * sin(i / N * 2 * PI)]); if (!lod) g.set(X.frame, '#77756f').band(C, (u, v) => [u, v, z + .06], C, (u, v) => [u, v, z], [0, 0, 0], -1); g.set(k, '#ffffff'); g.uvOn = true; const b = g.p.length / 3; g.v(x, y, z, 0, 0, -1, .5, .5); C.forEach(([u, v], i) => g.v(u, v, z, 0, 0, -1, .5 + .5 * cos(i / N * 2 * PI), .5 + .5 * sin(i / N * 2 * PI))); for (let i = 0; i < N; i++) g.i.push(b, b + 1 + (i + 1) % N, b + 1 + i); g.uvOn = false; }

/** cab front at true size; x > 0 is the left side seen from the platform ahead of the train */
function front(g, gl, lod) {
  const F = [0, 0, -1], n = lod ? 1 : 6, k = lean(EAVE + .01), DW = .42, FOOT = .965, zd = ZF + .15;
  // moulding: from the skin round the corner to the face
  const S = [.60, .775, 1.02, 1.72, EAVE].map(y => [halfWidth(y), y]).concat(ROOF.slice(1).map(([x, y]) => [x * k, y])), SM = mirror(S);
  const nr = SM.map((p, i) => { const a = SM[max(0, i - 1)], b = SM[min(SM.length - 1, i + 1)], x = b[1] - a[1], y = a[0] - b[0], l = hypot(x, y) || 1; return [x / l, y / l]; });
  const ROW = lod ? [[0, 0, .1], [.45, .006, .4], [1, .056, .9]] : [[0, 0, .03], [.42, .002, .16], [.72, .012, .42], [.90, .030, .78], [1, .056, 1.15]], pt = (i, [t, d]) => { const x = SM[i][0] - nr[i][0] * d, y = SM[i][1] - nr[i][1] * d; return [x, y, ZC + (P(x, y) - ZC) * t]; }, nn = (i, [, , a]) => [nr[i][0] * cos(a), nr[i][1] * cos(a), -sin(a)];
  g.set(X.silver, '#bdbbb6'); for (let j = 0; j + 1 < ROW.length; j++) for (let i = 0; i + 1 < SM.length; i++) { const A = ROW[j], B = ROW[j + 1]; g.q(pt(i, A), pt(i + 1, A), pt(i + 1, B), pt(i, B), nn(i, A), [nn(i, A), nn(i + 1, A), nn(i + 1, B), nn(i, B)]); }
  const O = SM.map((_, i) => pt(i, ROW.at(-1)).slice(0, 2)), hw = (y, d) => halfWidth(y) - d;
  const MR = [[hw(1.21, .080), 1.21], [hw(1.72, .078), 1.72], [hw(2.86, .082), 2.86], [1.232, 2.99], [1.165, 3.085], [1.02, 3.145], [.75, 3.193], [.4, 3.226], [0, 3.236]], M = mirror(MR);
  g.poly([...O, [-1.17, .60], [-1.17, .775], [-1.05, .775], [-1.05, FOOT], ...M.slice().reverse(), [1.05, FOOT], [1.05, .775], [1.17, .775], [1.17, .60]], [], on(), PN);
  for (const s of [-1, 1]) g.q([s * 1.17, .60, P(1.17, .6)], [s * 1.17, .775, P(1.17, .7)], [s * 1.17, .775, ZC], [s * 1.17, .60, ZC], [-s, 0, 0]).q([s * 1.17, .60, ZC], [s * 1.335, .60, ZC], [s * 1.42, .775, ZC], [s * 1.17, .775, ZC], [0, 0, 1]).q([s * 1.17, .60, P(1.17, .6)], [s * 1.28, .60, P(1.28, .6)], [s * 1.335, .60, ZC], [s * 1.17, .60, ZC], [0, -1, 0]);
  // black mask, windshields in thick rubber, lamp recesses
  const glass = s => ccw(round([[s * .642, 1.94], [s * 1.264, 1.94], [s * 1.15, 2.79], [s * .650, 2.79]], .115, n)), W = [glass(1), glass(-1)], RB = W.map(w => inset(w, -.082)), HD = [.885, 1.232], TL = [1.162, 1.346], DR = [1, -1].map(s => ccw(drop(HD, .165, TL, .14, lod ? 4 : 9).map(([x, y]) => [s * x, y]))), lab = [.637, 1.223, 1.632, 1.789];
  g.set(X.mask, '#272423').poly([...M, [-1.05, FOOT], [-DW, FOOT], [-DW, 2.98], [DW, 2.98], [DW, FOOT], [1.05, FOOT]], [...RB, ...(lod ? [] : [...DR, rect(-lab[1], -lab[0], lab[2], lab[3])])], on(), PN);
  if (!lod) { for (const R of DR) { const I = inset(R, .012); g.set(X.mask, '#121213').band(R, on(), I, on(.032), F).poly(I, [], on(.032), PN); } const [u0, v0, u1, v1] = D.red, w = lab[1] - lab[0]; for (let i = 0; i < 4; i++) g.picZ(P, -1, -lab[1] + w * i / 4, -lab[1] + w * (i + 1) / 4, lab[2], lab[3], [u1 + (u0 - u1) * (i + 1) / 4, v0, u1 + (u0 - u1) * i / 4, v1]); }
  W.forEach((w, i) => { const R = RB[i], a = inset(R, .020), b = inset(R, .066); g.set(X.rubber, '#101012').band(R, on(), a, on(-.024), F, -1).band(a, on(-.024), b, on(-.024), F).band(b, on(-.024), w, on(-.004), F); if (lod) g.set(X.winfar, '#0c0e10').poly(w, [], on(-.004), PN); else { g.band(w, on(-.004), w, on(.05), [0, 0, 0]); gl.set(2, '#ffffff').poly(w, [], on(-.003), PN); } });
  // centre door in its recess, bright threshold
  const dz = d => (x, y) => [x, y, zd + d], dw = round(rect(-.222, .222, 1.955, 2.80), .10, n), dr = inset(dw, -.066), logo = [-.225, .225, 1.77 - 346 / 600, 1.77], tri = [.295, .355, 1.835, 1.905];
  g.set(X.mask, '#0f161d').poly(rect(-DW, DW, FOOT, 2.98), [dr, ...(lod ? [] : [rect(...logo), rect(...tri)])], dz(0), F); g.picZ(zd - (lod ? .02 : 0), -1, ...logo, D.mFront); if (!lod) g.picZ(zd, -1, ...tri, D.tri);
  { const a = inset(dr, .016), b = inset(dr, .052); g.set(X.rubber, '#0c0d0f').band(dr, dz(0), a, dz(-.018), F, -1).band(a, dz(-.018), b, dz(-.018), F).band(b, dz(-.018), dw, dz(-.003), F); if (lod) g.set(X.winfar, '#0c0e10').poly(dw, [], dz(-.003), F); else { g.band(dw, dz(-.003), dw, dz(.05), [0, 0, 0]); gl.set(2, '#ffffff').poly(dw, [], dz(-.002), F); } }
  g.set(X.mask, '#151518'); for (const x of [-DW, DW]) g.q([x, FOOT, P(x, FOOT)], [x, FOOT, zd], [x, 2.98, zd], [x, 2.98, P(x, 2.98)], [-sign(x), 0, 0]); g.q([-DW, 2.98, P(DW, 2.98)], [DW, 2.98, P(DW, 2.98)], [DW, 2.98, zd], [-DW, 2.98, zd], [0, -1, 0]); g.set(X.frame, '#c2c3c2').box(-DW, FOOT + .002, ZF - .045, DW, 1.03, zd - .001);
  // line sign over the door
  { const q = round(rect(-.48, .48, 3.035, 3.225), .085, n), z = P(.25, 3.13) - .036, I = inset(q, .012), zz = (x, y) => [x, y, z]; g.set(X.rubber, '#1a1b1c').band(q, on(.02), I, zz, F, -1).poly(I, [rect(-.38, .38, 3.07, 3.19)], zz, F); g.set(X.dest, '#ffffff').picZ(z, -1, -.38, .38, 3.07, 3.19, [.5, 0, .875, 1]); }
  for (const s of [-1, 1]) { lamp7(g, s * HD[0], HD[1], .136, X.head, lod); lamp7(g, s * TL[0], TL[1], .114, X.rear, lod); lamp7(g, s * .785, 3.06, .074, X.marker, lod); lamp7(g, s * 1.01, 3.03, .074, X.rear, lod); }
  if (lod) return;
  // wiper on the driver's side: box and double arm
  { const z = P(.92, 1.8), a = [.90, 1.80, z - .055], w = P(.70, 2.3) - .05; g.set(X.mask, '#1b1a1a').box(.80, 1.695, z - .022, 1.035, 1.855, z + .03); g.set(X.rubber, '#1d1c1b').tube([a, [.735, 2.30, w]], .010, 5).tube([[.935, 1.80, z - .055], [.765, 2.31, w]], .008, 5).box(.74, 2.28, w - .012, .775, 2.33, w + .012).tube([[.755, 2.02, P(.75, 2.0) - .034], [.700, 2.66, P(.7, 2.66) - .034]], .012, 4); }
  // grab irons, folded flaps beside the door, stowed barrier springs
  const bar = (x, y0, y1, r) => { const z = P(x, y0); g.set(X.frame, '#aba9a4').tube([[x, y0, z], [x, y0 + .01, z - .065], [x, y1 - .01, P(x, y1) - .065], [x, y1, P(x, y1)]], r, 6); g.set(X.mask, '#2a2828').box(x - .024, y0 - .045, z - .02, x + .024, y0 + .045, z + .02).box(x - .024, y1 - .045, P(x, y1) - .02, x + .024, y1 + .045, P(x, y1) + .02); };
  bar(.485, 2.22, 2.64, .010); bar(-.485, 2.22, 2.64, .010); bar(.52, 1.04, 1.46, .010);
  g.set(X.rubber, '#2b2826').box(.475, 1.54, P(.5, 1.7) - .055, .515, 1.84, P(.5, 1.7) + .01).box(-.515, 1.05, P(.5, 1.4) - .075, -.475, 1.82, P(.5, 1.7) + .02); g.set(X.frame, '#97928a').box(-.500, 1.07, P(.5, 1.4) - .082, -.486, 1.80, P(.5, 1.4) - .072);
  for (const s of [-1, 1]) { const q = (y, d = .042) => [s * 1.36, y, P(1.36, y) - d]; coil(g, q(1.92), q(1.62), .028, q(1.965, 0), q(1.58)); coil(g, q(1.54), q(1.24), .028, q(1.58), q(1.195, 0)); }
}
/** cab front, bumper and coupler, true x; gl = glass */
export function gear7(g, cab, lod, gl) {
  if (!cab) return; front(g, gl, lod); const F = [0, 0, -1];
  // bumper: three ribbed rubber sections
  for (const [a, b] of lod ? [[-1.05, 1.05]] : [[-1.047, -.408], [-.396, .396], [.408, 1.047]]) { const N = lod ? 4 : 4, xs = Array.from({ length: N + 1 }, (_, i) => a + (b - a) * i / N), K = lod ? 1 : 4, h = .19 / K; for (let i = 0; i < N; i++) { const u = xs[i], v = xs[i + 1], zu = P(u, .8), zv = P(v, .8); g.set(X.rubber, '#0d0f12').q([u, .775, zu - .03], [v, .775, zv - .03], [v, .963, zv - .03], [u, .963, zu - .03], F); if (!lod) for (let k = 0; k < K; k++) { const y0 = .775 + k * h + .006, y1 = y0 + h - .016, zf = d => z => z - d; g.set(X.rubber, '#1b1d20').q([u, y0, zu - .066], [v, y0, zv - .066], [v, y1, zv - .058], [u, y1, zu - .058], F).q([u, y1, zu - .058], [v, y1, zv - .058], [v, y1, zv - .03], [u, y1, zu - .03], [0, 1, 0]).q([u, y0, zu - .066], [v, y0, zv - .066], [v, y0, zv - .03], [u, y0, zu - .03], [0, -1, 0]); } } }
  g.set(X.under, '#121213').box(-1.17, .56, ZF + .42, 1.17, .775, ZF + .6).box(-1.05, .765, ZF, 1.05, .774, ZF + .3);
  // coupler: grey face plate, orange boxes with yellow stickers, hose
  const zc = ZF - .30; g.set(X.under, '#4b4d50').box(-.10, .34, zc + .05, .10, .54, ZF + .9); g.set(X.frame, '#8d8f8f').box(-.185, .30, zc, .185, .60, zc + .06); g.set(X.orange, '#c8641c'); for (const s of [-1, 1]) g.box(s * .235, .31, zc + .03, s * .365, .61, zc + .22, lod ? '' : 'z'); if (lod) return;
  for (const s of [-1, 1]) g.picZ(zc + .03, -1, min(s * .235, s * .365), max(s * .235, s * .365), .31, .61, D.step);
  g.set(X.rubber, '#17181a'); const C = Array.from({ length: 10 }, (_, i) => [-.055 + .062 * cos(i * PI / 5), .48 + .062 * sin(i * PI / 5)]); g.poly(C, [], (x, y) => [x, y, zc - .004], F).box(-.12, .32, zc - .02, .12, .36, zc); g.set(X.frame, '#6f7172').box(.05, .40, zc - .05, .13, .55, zc);
  g.set(X.orange, '#d9641a').tube([[.09, .36, zc - .03], [.10, .24, zc - .08], [.15, .12, zc - .06]], .021, 6); g.set(X.rubber, '#1a1a1b').tube([[.37, .55, zc + .1], [.62, .50, zc + .14], [.86, .60, ZF + .16]], .014, 5).tube([[-.37, .55, zc + .1], [-.60, .49, zc + .14], [-.88, .62, ZF + .16]], .014, 5); g.set(X.orange, '#b8551c').box(.98, .34, ZF + .10, 1.04, .56, ZF + .16);
}

const f = v => v.toFixed(4), R7 = T.ribs, H = R7.pitch, B0 = R7.y0 - H / 2;
/** shader branches of this file's surfaces; the variables are listed in trainmat.js. blur = 2 asks trainmat.js for brushed steel */
export const SURF7 = /* glsl */`
    if(m==${X.steel}||m==${X.doorS}||m==${X.roof}){
      s.metal=.82;s.rough=.4;gloss=.95;blur=2.;float br=dcFade(vec2(z*.05,y),.012);c*=1.+br*(.22*(dcN(vec2(z*.060,y*23.)).a-.5)+.12*(n3.a-.5));vec4 cl=dcN(vec2(z*.13+vI1.w*.7,y*.42));c*=.80+.44*cl.g;
      if(m==${X.steel}&&abs(Nl.x)>.7){
        /* six beads: a bright top edge, a dark line under it; they end just short of the doorways */
        float dz=min(min(abs(z-(${f(T.doors[0])})),abs(z)),abs(z-${f(T.doors[2])}))-${f(T.doorHalf)},en=smoothstep(.060,.075,dz)*smoothstep(${f(HL)},${f(HL - .03)},abs(z)),rf=1.-smoothstep(.10,.42,fw/${f(H)}),q=(y-${f(B0)})/${f(H)};
        if(q>0.&&q<${f(R7.n)}){float p=fract(q),hi=smoothstep(.62,.68,p)*smoothstep(.80,.72,p),lo=smoothstep(.22,.30,p)*smoothstep(.46,.36,p),bd=smoothstep(.34,.42,p)*smoothstep(.76,.66,p);
          s.dn.y+=en*rf*(hi*.75-lo*.9);c*=1.+en*mix(-.02,.55*hi-.62*lo+.06*bd,rf);}
        /* seams, spot welds */
        float sf=1.-smoothstep(.003,.012,fw);for(int k=0;k<3;k++){float sy=k==0?1.450:k==1?1.690:3.030,dl=abs(y-sy);c*=1.-(k==1?.30:.38)*smoothstep(.0040+fw,.001,dl)*clamp(.005/fw,.12,1.);if(sf>0.){vec2 w=vec2((fract(z/.105)-.5)*.105,y-sy-(k==0?.030:k==1?.075:-.028));float l=length(w);s.dn+=sf*(T*w.x+up*w.y)*60.*smoothstep(.008,.002,l);c*=1.-.16*sf*smoothstep(.0085,.006,l);}}
        /* light water marks, some road film low down */
        float dr=dcN(vec2(z*.62+vI1.w*.7,y*.020)).r;c*=mix(vec3(1.),vec3(.76,.68,.56),.40*smoothstep(1.0,.75,y)+.24*smoothstep(.45,.95,dr)*smoothstep(3.0,2.3,y));
        /* later cars carry white digits on a black plate */
        if(vUvT.x>1.5&&vI1.w>7199.5){c=mix(vec3(.010),vec3(.78),dc.a);dc=vec4(0.);s.metal=0.;gloss=.03;blur=.3;s.dn=vec3(0.);}
      }
      if(m==${X.roof}){s.metal=.35;s.rough=.5;gloss=.3;blur=1.;c*=mix(vec3(1.),vec3(.78,.66,.47),uUG);}}
    else if(m==${X.frame}){s.metal=.8;s.rough=.35;gloss=.92;blur=.8;}
    else if(m==${X.coil}){s.metal=.8;s.rough=.3;gloss=.95;blur=.7;float q=(vI1.x>=0.&&z<0.?y:z)/.0075,k=1.-smoothstep(.25,.6,fwidth(q));c*=1.-.6*k*smoothstep(.30,.10,abs(fract(q)-.5));}
    else if(m==${X.mask}){s.rough=.30;gloss=.10;blur=.25;shiny=.45;c*=.62+.45*dcN(vec2(vLo.x*1.3,y*.16)).g;}
    else if(m==${X.silver}){s.metal=.20;s.rough=.38;gloss=.18;blur=.6;c*=1.-.22*smoothstep(1.15,.62,y)*(.5+n2.g);}
`;
