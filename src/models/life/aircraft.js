// The white-topped Marine helicopter. The jets are in planes.js.
import { LB, AN, oval, ring, draw, sides, reg, box, poly, word, ATL } from './kit.js';
const { sin, cos, PI, min, max, abs, sqrt } = Math, lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => min(b, max(a, x));

export function atlas() {
  // ---- helicopter: dark green below, white above, the words along the tail boom
  sides('vh', 760, 150, (c, w, h) => { box(c, '#24372a', 0, 0, w, h); c.fillStyle = '#eceee9'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, 30); c.lineTo(w * .72, 32); c.quadraticCurveTo(w * .62, 42, w * .54, 42); c.lineTo(w * .12, 42); c.quadraticCurveTo(w * .05, 44, w * .02, 62); c.lineTo(0, 62); c.fill();
    const win = (x, y, a, b) => { box(c, '#9aa39b', x - 2, y - 2, a + 4, b + 4, 7); box(c, '#070b0e', x, y, a, b, 6); poly(c, 'rgba(150,175,190,.35)', [x + 4, y + b - 4], [x + a * .6, y + 3], [x + a * .85, y + 3], [x + a * .3, y + b - 4]); }; for (const u of [.185, .235, .335, .385, .435]) win(u * w - 12, 50, 24, 25); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5; c.strokeRect(w * .262, 44, 40, 74); win(w * .262 + 9, 50, 22, 24); poly(c, '#9aa39b', [6, 72], [22, 27], [86, 25], [88, 72], [40, 74]); poly(c, '#070b0e', [9, 69], [24, 30], [46, 29], [46, 71], [38, 71]); poly(c, '#070b0e', [50, 29], [83, 28], [85, 69], [50, 71]); poly(c, 'rgba(150,175,190,.35)', [16, 66], [30, 33], [38, 33], [26, 68]); },
    (c, w, h, x) => { word(c, '#f2f3ee', 'UNITED STATES OF AMERICA', x(.595), 60, 17, { weight: 700, w: 205, space: 1 }); });
}
const side = (n, z0, z1, y0, y1) => { const L = reg(n + 'L'), Q = reg(n + 'R'); return p => { const u = cl((z1 - p[2]) / (z1 - z0)), v = cl((y1 - p[1]) / (y1 - y0)), r = p[0] >= 0 ? L : Q, k = p[0] >= 0 ? u : 1 - u; return [lerp(r[0], r[2], k), lerp(r[1], r[3], v)]; }; };
LB.prototype.pic4 = function (q) { const n = [q[0][0] > 0 ? 1 : -1, 0, 0], id = q.map(p => this.v(p, n)); this.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); };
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
