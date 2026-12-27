// The sky over the river: a single-aisle jet (scaled for the other sizes) in four liveries, and the white-topped Marine helicopter.
import { LB, AN, oval, ring, draw, sides, reg, box, poly, word, ATL } from './kit.js';
const { sin, cos, PI, min, max, abs, sqrt } = Math, lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => min(b, max(a, x));

// ---- liveries. The fuselage side: 39.5 m by half the girth. American flies about half of everything at National.
export const LIV = ['aa', 'dl', 'wn', 'ua']; const FW = 1000, FH = 100;
const doors = c => { for (const u of [.135, .845]) { c.strokeStyle = 'rgba(40,46,54,.55)'; c.lineWidth = 1; c.strokeRect(u * FW - 9, 27, 18, 40); } for (const u of [.42, .46]) { c.strokeStyle = 'rgba(40,46,54,.35)'; c.strokeRect(u * FW - 5, 34, 10, 20); } };
const windows = c => { for (let x = .165 * FW; x < .82 * FW; x += 12.7) { box(c, '#20272f', x, 37.5, 5.4, 8.6, 2.6); } poly(c, '#12171d', [27, 38], [44, 24], [64, 22], [66, 34], [44, 42], [30, 44]); box(c, 'rgba(220,225,230,.7)', 45, 22, 1.4, 20); };
export function atlas() {
  const F = (k, art, text) => sides('fus_' + k, FW, FH, c => { art(c); doors(c); windows(c); }, text);
  F('aa', c => { box(c, '#c3c9ce', 0, 0, FW, FH); }, (c, w, h, x) => word(c, '#36495a', 'American', x(.245), 21, 25, { weight: 500 }));
  F('dl', c => { box(c, '#f0f1f1', 0, 0, FW, FH); c.fillStyle = '#12234a'; c.beginPath(); c.moveTo(0, FH); c.lineTo(0, 82); c.quadraticCurveTo(FW * .5, 80, FW * .8, 78); c.lineTo(FW, 40); c.lineTo(FW, FH); c.fill(); }, (c, w, h, x) => word(c, '#12234a', 'DELTA', x(.26), 21, 24, { weight: 800, space: 3 }));
  F('wn', c => { box(c, '#2b4aa8', 0, 0, FW, FH); poly(c, '#d5152e', [FW * .70, FH], [FW * .80, 0], [FW * .87, 0], [FW * .77, FH]); poly(c, '#f4b01e', [FW * .77, FH], [FW * .87, 0], [FW, 0], [FW, FH]); }, (c, w, h, x) => word(c, '#ffffff', 'Southwest', x(.27), 20, 25, { weight: 700 }));
  F('ua', c => { box(c, '#eef0f1', 0, 0, FW, FH); box(c, '#8c969e', 0, 70, FW, 30); c.fillStyle = '#1769b8'; c.beginPath(); c.moveTo(0, 70); c.bezierCurveTo(FW * .4, 90, FW * .7, 60, FW, 50); c.lineTo(FW, 58); c.bezierCurveTo(FW * .7, 68, FW * .4, 94, 0, 76); c.fill(); }, (c, w, h, x) => word(c, '#0b3a78', 'UNITED', x(.26), 21, 24, { weight: 800, space: 3 }));
  const T = (k, fn) => { for (const s of ['L', 'R']) draw('fin_' + k + s, 160, 160, (c, w, h) => { c.save(); if (s === 'R') { c.translate(w, 0); c.scale(-1, 1); } fn(c, w, h); c.restore(); }); }; // nose at the left
  T('aa', (c, w, h) => { box(c, '#c3c9ce', 0, 0, w, h); for (let i = 0; i < 9; i++) { const y = i * 18; const red = i > 4; poly(c, red ? '#b61f2d' : '#1f5c99', [0, y + 9], [w, y - 4], [w, y + 6], [0, y + 19]); } });
  T('dl', (c, w, h) => { box(c, '#12234a', 0, 0, w, h); poly(c, '#c8102e', [58, h], [110, 40], [112, h]); poly(c, '#e23b52', [112, h], [112, 40], [w, h]); poly(c, '#12234a', [80, h], [111, 112], [142, h]); });
  T('wn', (c, w, h) => { box(c, '#2b4aa8', 0, 0, w, h); poly(c, '#d5152e', [20, h], [90, 0], [130, 0], [64, h]); poly(c, '#f4b01e', [64, h], [130, 0], [w, 0], [w, h]); });
  T('ua', (c, w, h) => { box(c, '#0d2f6e', 0, 0, w, h); c.strokeStyle = '#4c8fd0'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(80, 120, 18 + i * 16, 90, 0, 0, 7); c.stroke(); } for (let i = 1; i < 6; i++) { c.beginPath(); c.ellipse(80, 120, 130, i * 24, 0, 0, 7); c.stroke(); } });
  // ---- helicopter: dark green below, white above, the words along the tail boom
  sides('vh', 760, 150, (c, w, h) => { box(c, '#24372a', 0, 0, w, h); c.fillStyle = '#eceee9'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, 30); c.lineTo(w * .72, 32); c.quadraticCurveTo(w * .62, 42, w * .54, 42); c.lineTo(w * .12, 42); c.quadraticCurveTo(w * .05, 44, w * .02, 62); c.lineTo(0, 62); c.fill();
    const win = (x, y, a, b) => { box(c, '#9aa39b', x - 2, y - 2, a + 4, b + 4, 7); box(c, '#070b0e', x, y, a, b, 6); poly(c, 'rgba(150,175,190,.35)', [x + 4, y + b - 4], [x + a * .6, y + 3], [x + a * .85, y + 3], [x + a * .3, y + b - 4]); }; for (const u of [.185, .235, .335, .385, .435]) win(u * w - 12, 50, 24, 25); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5; c.strokeRect(w * .262, 44, 40, 74); win(w * .262 + 9, 50, 22, 24); poly(c, '#9aa39b', [6, 72], [22, 27], [86, 25], [88, 72], [40, 74]); poly(c, '#070b0e', [9, 69], [24, 30], [46, 29], [46, 71], [38, 71]); poly(c, '#070b0e', [50, 29], [83, 28], [85, 69], [50, 71]); poly(c, 'rgba(150,175,190,.35)', [16, 66], [30, 33], [38, 33], [26, 68]); },
    (c, w, h, x) => { word(c, '#f2f3ee', 'UNITED STATES OF AMERICA', x(.595), 60, 17, { weight: 700, w: 205, space: 1 }); });
}
const side = (n, z0, z1, y0, y1) => { const L = reg(n + 'L'), Q = reg(n + 'R'); return p => { const u = cl((z1 - p[2]) / (z1 - z0)), v = cl((y1 - p[1]) / (y1 - y0)), r = p[0] >= 0 ? L : Q, k = p[0] >= 0 ? u : 1 - u; return [lerp(r[0], r[2], k), lerp(r[1], r[3], v)]; }; };
/** atlas shifts so that one geometry (built with aa) wears every livery */
export const shift = i => { const a = reg('fus_aaL'), b = reg('fus_' + LIV[i] + 'L'), c = reg('fin_aaL'), d = reg('fin_' + LIV[i] + 'L'); return { f: [b[0] - a[0], b[1] - a[1]], t: [d[0] - c[0], d[1] - c[1]] }; };

// ---- jet. Origin: under the wing on the fuselage axis; wheels down at y = -3.55
export const JET = { L: 39.5, gear: -3.55, wingtip: [17.6, .1, -5.4], tail: [0, 1.2, -20.6], nose: 17.6 };
const wing = (m, s, root, tip, n = 1) => { // root, tip: { x, y, z (leading edge), c (chord), t (thickness) }
  const sec = q => { const o = [], N = 5; for (let i = 0; i <= N; i++) { const u = i / N; o.push([q.x, q.y + q.t * 2.6 * sqrt(u) * (1 - u) * 1.3, q.z - u * q.c]); } for (let i = N - 1; i > 0; i--) { const u = i / N; o.push([q.x, q.y - q.t * 1.0 * sqrt(u) * (1 - u), q.z - u * q.c]); } return o.map(p => [p[0] * s, p[1], p[2]]); }; const R = [sec(root), sec(tip)]; if (s > 0) R.forEach(r => r.reverse()); m.loft(R, { capA: false }); };
const vane = (m, uv, pts, th) => { for (const s of [1, -1]) { m.map(uv && (p => uv(p, s))); const q = pts.map(([y, z]) => [s * th, y, z]); s > 0 ? m.pic4(q) : m.pic4(q.slice().reverse()); } m.map(null); };
LB.prototype.pic4 = function (q) { const n = [q[0][0] > 0 ? 1 : -1, 0, 0], id = q.map(p => this.v(p, n)); this.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); };
/** part 'body' takes the fuselage shift, part 'fin' the fin shift */
export function jet(m, part) {
  if (part === 'fin') { const U = (p, s) => { const r = reg(s > 0 ? 'fin_aaL' : 'fin_aaR'), u = cl((-11.6 - p[2]) / 10.2), v = cl((8.6 - p[1]) / 7.4); return [lerp(r[0], r[2], s > 0 ? u : 1 - u), lerp(r[1], r[3], v)]; }; m.col(0xc3c9ce, .35); vane(m, U, [[1.3, -11.6], [2.0, -20.6], [8.5, -21.6], [8.5, -19.3]], .14); m.col(0xc3c9ce, .35); for (const [a, b] of [[[1.3, -11.6], [8.5, -19.3]], [[8.5, -19.3], [8.5, -21.6]], [[8.5, -21.6], [2.0, -20.6]]]) { const i = [[.14, ...a], [-.14, ...a], [-.14, ...b], [.14, ...b]].map(p => m.v(p, [0, .8, .6])); m.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); } return; }
  const N = 20, P = [[17.62, .05, .05, -.55], [17.35, .42, .40, -.50], [16.7, .86, .80, -.38], [15.8, 1.24, 1.18, -.22], [14.6, 1.58, 1.58, -.06], [13.2, 1.80, 1.84, 0], [11.4, 1.88, 1.96, 0], [6, 1.88, 1.98, 0], [0, 1.88, 1.98, 0], [-6.5, 1.88, 1.98, 0], [-10, 1.82, 1.88, .10], [-14, 1.48, 1.45, .42], [-18, .86, .86, .82], [-20.8, .38, .42, 1.12], [-21.9, .14, .18, 1.22]];
  const L = side('fus_aa', -21.9, 17.62, -1.98, 1.98); m.col(0xc3c9ce, .30, .0); m.map(p => { const a = Math.atan2(p[1], abs(p[0]) + 1e-3), v = .5 - a / PI, z = p[2]; const r = reg(p[0] >= 0 ? 'fus_aaL' : 'fus_aaR'), u = cl((17.62 - z) / 39.52); return [lerp(r[0], r[2], p[0] >= 0 ? u : 1 - u), lerp(r[1], r[3], cl(v, .01, .99))]; });
  // two halves so the atlas seam runs along the keel and the crown
  for (const s of [1, -1]) m.grid(N / 2, P.length - 1, (u, v) => { const [z, rx, ry, cy] = P[Math.round(v * (P.length - 1))], a = -PI / 2 + u * PI; return [s * max(1e-4, cos(a) * rx), cy + sin(a) * ry, z]; }, { flip: s > 0 }); m.map(null);
  for (const s of [1, -1]) { m.col(0xaeb4b9, .38, .1); wing(m, s, { x: 1.2, y: -1.15, z: 4.6, c: 8.6, t: .62 }, { x: 5.6, y: -.75, z: 2.35, c: 4.9, t: .42 }); wing(m, s, { x: 5.6, y: -.75, z: 2.35, c: 4.9, t: .42 }, { x: 16.9, y: .28, z: -4.1, c: 1.75, t: .16 }); m.col(0xc9ced2, .35); { const q = [[16.9, .28, -4.1], [16.9, .28, -5.85], [17.75, 2.6, -7.25], [17.75, 2.6, -6.55]]; const n = [s, .3, 0], i = q.map(p => m.v([p[0] * s, p[1], p[2]], n)); m.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); }
    m.col(0xaeb4b9, .4); wing(m, s, { x: .6, y: 1.0, z: -16.2, c: 4.2, t: .3 }, { x: 7.1, y: 1.65, z: -20.1, c: 1.5, t: .12 });
    // flap track fairings and flaps a little down
    m.col(0x9aa1a7, .45); for (const x of [4.0, 7.4, 10.6]) m.blob([s * x, -1.05 + (x - 4) * .09, -2.4 - (x - 4) * .33], [.14, .2, 1.3], 2, 6, 4);
    // engine
    const ex = 4.85 * s, ey = -2.02; m.col(0xc3c9ce, .3); m.loft([[4.9, .98], [4.6, 1.10], [3.4, 1.14], [1.9, 1.02], [.9, .80]].map(([z, r]) => oval(r, r * .97, ey, z, 14).map(p => [p[0] + ex, p[1], p[2]])).reverse(), { capB: false }); m.col(0x8f969c, .3, .8); m.loft([[4.88, .985], [5.0, .92], [4.75, .84]].map(([z, r]) => oval(r, r * .97, ey, z, 14).map(p => [p[0] + ex, p[1], p[2]])), { capA: false, capB: false }); m.col(0x14171a, .6); m.loft([[4.2, .3], [4.35, .84]].map(([z, r]) => oval(r, r, ey, z, 14).map(p => [p[0] + ex, p[1], p[2]])), { capA: true, capB: false }); m.col(0x5a5d60, .5, .6); m.loft([[-.2, .30], [.95, .60]].map(([z, r]) => oval(r, r, ey, z, 10).map(p => [p[0] + ex, p[1], p[2]])), { capB: false });
    m.col(0xb4babf, .4); m.box([ex, -1.22, 2.6], [.12, .35, 1.9]);
    m.an(AN.gear, 2.6 * s, -1.2, -1.2); m.col(0x7c8186, .5, .3); m.box([2.6 * s, -2.1, -1.2], [.09, .85, .09]); m.col(0x16181a, .9); for (const q of [-.32, .32]) m.at(m.T(2.6 * s + q, -2.98, -1.2), () => m.wheel([[-.17, .2], [-.17, .56], [.17, .56], [.17, .2]], 10)); m.an();
    m.col(0xffffff, .3, 0, 1); m.blob([s * 1.95, -.95, 4.0], [.16, .12, .12], 2, 6, 4); m.col(0xff2020, .4, 0, s > 0 ? 2 : 3); m.blob([s * 17.0, .3, -4.3], [.10, .08, .22], 2, 6, 4); m.col(0xffffff, .4, 0, 4); m.blob([s * 17.0, .3, -5.9], [.09, .08, .12], 2, 6, 4); }
  m.an(AN.gear, 0, -1.3, 12.6); m.col(0x7c8186, .5, .3); m.box([0, -2.2, 12.6], [.07, .8, .07]); m.col(0x16181a, .9); for (const q of [-.18, .18]) m.at(m.T(q, -3.18, 12.6), () => m.wheel([[-.1, .1], [-.1, .36], [.1, .36], [.1, .1]], 9)); m.an();
  m.col(0xff3020, .5, 0, 5); m.blob([0, 2.02, 1], [.12, .12, .2], 2, 6, 4); m.blob([0, -2.02, .5], [.12, .12, .2], 2, 6, 4);
}
import * as THREE from 'three'; LB.prototype.T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

// ---- Sea King of the Marine squadron: boat hull, sponsons, five blades, raked tail pylon. Origin on the ground under the rotor head
export const HEL = { rotor: 4.75, tail: [0, 5.0, -10.9] };
export function helo(m) {
  const S = [[6.55, .10, .10, 1.95], [6.35, .62, .55, 1.95], [5.7, .98, .92, 2.02], [4.7, 1.08, 1.16, 2.12], [3.2, 1.09, 1.22, 2.16], [0, 1.09, 1.22, 2.16], [-3.6, 1.09, 1.20, 2.18], [-4.9, .92, .96, 2.42], [-6.4, .62, .66, 2.70], [-9.6, .36, .40, 2.98], [-10.6, .26, .32, 3.08]];
  m.col(0x26382b, .32); const f = side('vh', -10.6, 6.55, .95, 3.4); m.map(p => f(p)); for (const s of [1, -1]) m.grid(12, S.length - 1, (u, v) => { const [z, rx, ry, cy] = S[Math.round(v * (S.length - 1))], a = -PI / 2 + u * PI, g = c => Math.sign(c) * abs(c) ** .72; return [s * max(1e-4, g(cos(a)) * rx), cy + g(sin(a)) * ry, z]; }, { flip: s > 0 }); m.map(null);
  m.col(0xeceee9, .32); m.loft([[-4.6, .05, .1, 3.35], [-4.0, .42, .34, 3.42], [-2.6, .74, .50, 3.52], [0, .80, .62, 3.62], [1.7, .76, .56, 3.60], [2.5, .60, .40, 3.55]].map(([z, a, b, y]) => oval(a, b, y, z, 12, 3))); // engine housing
  m.col(0x1c1f20, .6); for (const s of [1, -1]) { m.loft([[2.5, .30], [2.85, .27]].map(([z, r]) => oval(r, r, 3.62, z, 10).map(p => [p[0] + s * .36, p[1], p[2]]))); m.at(m.T(s * .8, 3.6, -1.6), () => m.box([0, 0, 0], [.18, .16, .3])); }
  // sponsons with wheels
  for (const s of [1, -1]) { m.col(0x26382b, .35); m.blob([s * 1.72, 1.30, .9], [.40, .40, 1.45], 2.6, 10, 8); m.box([s * 1.25, 1.62, .9], [.35, .06, .5]); m.col(0x151719, .9); for (const q of [-.17, .17]) m.at(m.T(s * 1.75 + q, .33, .9), () => m.wheel([[-.1, .1], [-.1, .33], [.1, .33], [.1, .1]], 12)); m.col(0x90979a, .4, .5); m.box([s * 1.75, .72, .9], [.06, .35, .06]); }
  m.col(0x151719, .9); m.at(m.T(0, .22, -6.7), () => m.wheel([[-.09, .1], [-.09, .22], [.09, .22], [.09, .1]], 10)); m.col(0x90979a, .4, .5); m.tube([[0, .3, -6.7], [0, 2.2, -6.2]], .06, 6);
  // tail pylon leaning back, stabiliser on the right side
  m.col(0xeceee9, .32); const py = [[[2.75, -9.6], [2.95, -11.2]], [[5.15, -11.1], [5.15, -11.9]]]; for (const s of [1, -1]) { const q = [[s * .16, ...py[0][0]], [s * .16, ...py[0][1]], [s * .11, ...py[1][1]], [s * .11, ...py[1][0]]]; m.pic4(s > 0 ? q : q.slice().reverse()); } m.box([0, 4.0, -10.42], [.13, .05, .3]); { const i = [[-.16, 2.75, -9.6], [.16, 2.75, -9.6], [.11, 5.15, -11.1], [-.11, 5.15, -11.1]].map(p => m.v(p, [0, .5, .86])); m.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); }
  m.col(0x26382b, .4); m.box([-.95, 4.6, -11.2], [.85, .05, .42]);
  // rotors
  m.col(0x34383a, .5, .3); m.tube([[0, 4.1, 0], [0, 4.85, 0]], .16, 8); m.an(AN.rotorY, 0, 4.75, 0); m.blob([0, 4.78, 0], [.42, .16, .42], 2, 10, 5); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; m.at(new THREE.Matrix4().makeRotationY(a), () => { m.col(0x2c2f31, .6); m.box([4.6, 4.83, 0], [4.2, .025, .23]); m.col(0xd9b23a, .6); m.box([9.0, 4.835, 0], [.22, .026, .23]); }); }
  m.an(AN.spinX, .42, 5.0, -11.45); m.col(0x2c2f31, .6); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; m.at(new THREE.Matrix4().makeTranslation(.42, 5.0, -11.45).multiply(new THREE.Matrix4().makeRotationX(a)), () => m.box([0, .78, 0], [.02, .74, .09])); } m.an();
  m.col(0xff2020, .4, 0, 5); m.blob([0, 5.24, -11.5], [.09, .08, .12], 2, 6, 4); m.blob([0, .93, .4], [.1, .07, .14], 2, 6, 4); m.col(0xff2020, .4, 0, 2); m.blob([2.12, 1.3, 1.2], [.06, .06, .1], 2, 6, 4); m.col(0x20ff40, .4, 0, 3); m.blob([-2.12, 1.3, 1.2], [.06, .06, .1], 2, 6, 4); m.col(0xffffff, .3, 0, 1); m.blob([0, 1.12, 5.4], [.17, .14, .14], 2, 8, 5);
}
