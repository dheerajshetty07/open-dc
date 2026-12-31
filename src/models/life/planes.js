// The planes of one real day at National Airport (public/data/flights.json, made by pipeline/flights.py): shapes by type, plain colours, and where each plane is at a time of day.
// Sizes are the makers' published length, span and height; the shapes are simple. One body colour and one tail colour per airline, no logos and no lettering.
import { draw, reg, oval, AN, Path } from './kit.js';
const { sin, cos, PI, min, max, abs, sqrt, hypot, floor } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// L length, S span, r half height and w half width of the body, ax height of its axis over the ground, H height of the fin's top, e engine: [half diameter, distance out, 1 = at the tail], tip: height of the wing tip device
const T3 = { S: 35.8, r: 2.07, w: 1.98, ax: 3.75, H: 11.8, e: [1.12, 5.75], tip: 2.4 }, T7 = { S: 35.8, r: 2.0, w: 1.88, ax: 3.3, H: 12.5, e: [1.0, 4.85], tip: 2.4 }, TC = { S: 24.9, r: 1.35, w: 1.35, ax: 2.35, H: 7.5, e: [.72, 2.35, 1], tip: 1.1 };
export const TYPE = { A319: { ...T3, L: 33.8 }, A320: { ...T3, L: 37.6 }, A321: { ...T3, L: 44.5 }, 'A220-100': { ...T3, L: 35, S: 35.1, r: 1.85, w: 1.75, ax: 3.4, H: 11.5, e: [1.05, 5.1], tip: 1.2 }, 'A220-300': { ...T3, L: 38.7, S: 35.1, r: 1.85, w: 1.75, ax: 3.4, H: 11.5, e: [1.05, 5.1], tip: 1.2 }, 'B737-700': { ...T7, L: 33.6 }, 'B737-800': { ...T7, L: 39.5 }, 'B737 MAX 8': { ...T7, L: 39.5, H: 12.3, e: [1.1, 4.85] }, 'B757-200': { ...T7, L: 47.3, S: 38, ax: 4.5, H: 13.6, e: [1.2, 6.5], tip: 0 },
  E170: { L: 29.9, S: 26, r: 1.68, w: 1.5, ax: 2.95, H: 9.8, e: [.85, 4], tip: 1.2 }, E175: { L: 31.7, S: 26, r: 1.68, w: 1.5, ax: 2.95, H: 9.8, e: [.85, 4], tip: 1.2 }, CRJ700: { ...TC, L: 32.3, S: 23.2 }, CRJ900: { ...TC, L: 36.4 }, '': { ...T3, L: 37.6 } };
/** airline code in the file: [name, body, tail]. PSA and Envoy belong to American and fly in its colours; Republic flies for several airlines and the file does not say for which, so it stays white */
export const LINE = { AA: ['American', 0xc3c9ce, '#2a4f86'], OH: ['PSA', 0xc3c9ce, '#2a4f86'], MQ: ['Envoy', 0xc3c9ce, '#2a4f86'], YX: ['Republic', 0xeceeee, '#eceeee'], WN: ['Southwest', 0x2b4aa8, '#2b4aa8'], DL: ['Delta', 0xf0f1f1, '#14254c'], UA: ['United', 0xeef0f1, '#0d3f8c'], B6: ['JetBlue', 0xeef0f1, '#1f3f94'], AS: ['Alaska', 0xeef0f1, '#12355b'], F9: ['Frontier', 0xeef0f1, '#eef0f1'] };
export const CODES = Object.keys(LINE), CELL = 16;
export function atlas() { draw('tails', CODES.length * CELL, CELL, c => CODES.forEach((k, i) => { c.fillStyle = LINE[k][2]; c.fillRect(i * CELL, 0, CELL, CELL); })); }
/** origin: on the ground under the main wheels, front +z, left +x */
export function plane(m, t) {
  const { L, S, r, w, ax, H, e } = t, rear = !!e[2], nose = L * (rear ? .52 : .455), tail = nose - L, U = q => nose - q * r; // U: metres back from the nose, in body radii
  // body: tint of the airline (channel 20)
  const N = 16, P = [[U(0), .03, -.28], [U(.12), .2, -.27], [U(.45), .45, -.2], [U(.95), .66, -.12], [U(1.6), .83, -.04], [U(2.4), .95, 0], [U(3.3), 1, 0], [nose - L * .62, 1, 0], [tail + r * 5.6, .96, .03], [tail + r * 3.8, .74, .22], [tail + r * 2, .46, .44], [tail + r * .7, .24, .6], [tail, .07, .66]];
  m.col(0xffffff, .3, 0, 20); for (const s of [1, -1]) m.grid(N / 2, P.length - 1, (u, v) => { const [z, k, c] = P[Math.round(v * (P.length - 1))], a = -PI / 2 + u * PI; return [s * max(1e-4, cos(a) * k * w), ax + c * r + sin(a) * k * r, z]; }, { flip: s > 0 });
  // windows, windscreen, doors
  const half = (z, y) => { let i = 0; while (i < P.length - 2 && P[i + 1][0] > z) i++; const [a, b] = [P[i], P[i + 1]], q = (a[0] - z) / (a[0] - b[0]), k = a[1] + (b[1] - a[1]) * q, c = a[2] + (b[2] - a[2]) * q; return w * k * sqrt(max(0, 1 - ((y - ax - c * r) / (k * r)) ** 2)); };
  const pane = (z0, z1, y0, y1, o = .012) => { for (const s of [1, -1]) { const q = [[z0, y0], [z1, y0], [z1, y1], [z0, y1]].map(([z, y]) => [s * (half(z, y) + o), y, z]), i = q.map(p => m.v(p, [s, .15, 0])); m.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); } };
  const wy = ax + r * .22; m.col(0x20272f, .2); for (let z = nose - r * 3.6; z > tail + r * 5; z -= .53) pane(z, z - .27, wy, wy + r * .175); pane(U(.62), U(1.15), ax + r * .2, ax + r * .5); pane(U(1.2), U(1.65), ax + r * .24, ax + r * .5); m.col(0x7f868c, .4); for (const z of [nose - r * 2.75, tail + r * 5.2]) for (const d of [0, .84]) pane(z - d, z - d - .05, ax - r * .38, ax + r * .5);
  // wings, tailplane
  const wing = (s, a, b) => { const sec = q => { const o = [], K = 5; for (let i = 0; i <= K; i++) { const u = i / K; o.push([q.x, q.y + q.t * 3.4 * sqrt(u) * (1 - u), q.z - u * q.c]); } for (let i = K - 1; i > 0; i--) { const u = i / K; o.push([q.x, q.y - q.t * sqrt(u) * (1 - u), q.z - u * q.c]); } return o.map(p => [p[0] * s, p[1], p[2]]); }, R = [sec(a), sec(b)]; if (s > 0) R.forEach(q => q.reverse()); m.loft(R, { capA: false }); };
  const c0 = S * .205, z0 = c0 * .72, hx = S / 2 - .15, kx = S * .165, sw = .50, y0 = ax - r * .58, dy = rear ? .045 : .09, W = x => ({ x, y: y0 + (x - w * .6) * dy, z: z0 - (x - w * .6) * sw, c: x < kx ? c0 + (c0 * .56 - c0) * (x - w * .6) / (kx - w * .6) : c0 * .56 + (S * .04 - c0 * .56) * (x - kx) / (hx - kx), t: x < kx ? c0 * .066 : .42 - .26 * (x - kx) / (hx - kx) });
  for (const s of [1, -1]) {
    m.col(0xaeb4b9, .38, .1); wing(s, W(w * .6), W(kx)); wing(s, W(kx), W(hx)); const T = W(hx);
    if (t.tip) { m.col(0xc9ced2, .35); const q = [[hx, T.y, T.z], [hx, T.y, T.z - T.c], [hx + .55, T.y + t.tip, T.z - T.c - t.tip * .55], [hx + .55, T.y + t.tip, T.z - T.c * .6 - t.tip * .5]], i = q.map(p => m.v([p[0] * s, p[1], p[2]], [s, .3, 0])); m.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); }
    m.col(0x9aa1a7, .45); for (const f of [.24, .42, .6]) { const x = hx * f + w * .3, q = W(x); m.blob([s * x, q.y - .28, q.z - q.c + .25], [.13, .2, 1.2], 2, 6, 4); }
    const tx = S * (rear ? .17 : .18), ty = rear ? ax + H - ax - .35 : ax + r * .5, tz = rear ? tail - .2 : tail + r * 2.9, tc = S * (rear ? .105 : .115); m.col(0xb4babf, .4); wing(s, { x: rear ? .1 : r * .3, y: ty, z: tz + (rear ? tc : 0), c: tc, t: .26 }, { x: tx, y: ty + (rear ? 0 : tx * .1), z: tz + (rear ? tc : 0) - tx * .55, c: tc * .42, t: .12 });
    // engines
    const [er, ex, at] = e, ey = at ? ax + r * .32 : max(er + .5, W(ex).y - er * 1.12), ez = at ? tail + r * 7.6 : W(ex).z + er * 1.5, el = er * (at ? 4.6 : 3.4), O = (z, k) => oval(er * k, er * k * .97, ey, z, 14).map(p => [p[0] + ex * s, p[1], p[2]]); m.col(at ? 0xdfe2e3 : 0xc3c9ce, .3); m.loft([[ez, .9], [ez - er * .3, 1], [ez - er * 1.4, 1.02], [ez - el * .75, .86], [ez - el, .66]].map(q => O(...q)).reverse(), { capB: false }); m.col(0x8f969c, .3, .8); m.loft([[ez - .02, .905], [ez + .1, .84], [ez - .15, .77]].map(q => O(...q)), { capA: false, capB: false }); m.col(0x14171a, .6); m.loft([[ez - er * .7, .3], [ez - er * .5, .78]].map(q => O(...q)), { capA: false }); m.col(0x777d82, .4, .6); m.loft([[ez - el, .5], [ez - el - er * .7, .2]].map(q => O(...q)).reverse(), {});
    m.col(0xb4babf, .4); at ? m.box([s * (w + ex - er) / 2, ey, ez - el * .5], [max(.1, (ex - er - w) / 2 + .35), .09, el * .28]) : m.box([ex * s, (ey + er + W(ex).y) / 2, ez - el * .62], [.1, max(.1, (W(ex).y - ey - er) / 2 + .22), el * .3]);
    // main wheels
    const gx = rear ? 2 : S * .094, wr = rear ? .42 : .56; m.an(AN.gear, gx * s, ax - r * .5, 0); m.col(0x7c8186, .5, .3); m.box([gx * s, (ax - r * .5 + wr) / 2, 0], [.09, (ax - r * .5 - wr) / 2 + .1, .09]); m.col(0x16181a, .9); for (const q of [-.3, .3]) m.at(m.T(gx * s + q, wr, 0), () => m.wheel([[-.16, .2], [-.16, wr], [.16, wr], [.16, .2]], 10)); m.an();
  }
  const nz = nose - r * 2.4; m.an(AN.gear, 0, ax - r * .7, nz); m.col(0x7c8186, .5, .3); m.box([0, (ax - r * .7) / 2 + .15, nz], [.07, (ax - r * .7) / 2 - .1, .07]); m.col(0x16181a, .9); for (const q of [-.18, .18]) m.at(m.T(q, .36, nz), () => m.wheel([[-.1, .1], [-.1, .36], [.1, .36], [.1, .1]], 9)); m.an();
  // fin: the airline's tail colour, a cell of the atlas shifted per plane
  const R = reg('tails'), cu = R[0] + CELL / 2 / 2048, cv = (R[1] + R[3]) / 2, fb = ax + r * .92, ft = H, fc = r * (rear ? 3.1 : 3.5), top = rear ? 1.9 : r * 1.15, z1 = tail + r * 1.3 + fc, back = rear ? tail + .1 : tail + r * .5; m.map(() => [cu, cv]); m.col(0xffffff, .35);
  const F = [[z1, fb - .1], [tail + r * 1.1, fb - .25], [back - top * .1 - (rear ? .3 : r * .55), ft], [back - top * .1 - (rear ? .3 : r * .55) + top, ft]]; for (const s of [1, -1]) { const i = F.map(([z, y]) => m.v([s * .13, y, z], [s, 0, 0])); m.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); } for (const [a, b] of [[0, 3], [3, 2], [2, 1]]) { const i = [[.13, a], [-.13, a], [-.13, b], [.13, b]].map(([x, k]) => m.v([x, F[k][1], F[k][0]], [0, .5, a ? -.8 : .8])); m.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); } m.map(null);
  t.lamp = { tip: [hx, W(hx).y, W(hx).z - .5], tail: [0, ax + r * .7, tail - .2], land: [w * .9, y0 + .1, z0 + .1], top: [0, ax + r + .15, 0], low: [0, ax - r - .1, -1], nose: [0, 1.6, nz + .2] };
}

// ---------------------------------------------------------------- where they are
const ROLL = 34, ACC = 2.3, TAXI = 9, VA = 69, V0 = 66, V1 = 12, TD = 330, GS = Math.tan(3 * PI / 180);
export class Day {
  /** river: the way down the Potomac, [x, z] points ending on the runway's line */
  constructor(J, river) {
    this.J = J; this.T = J.f.map(f => f[0]); const [ax, az] = J.th, [bx, bz] = J.end, l = hypot(bx - ax, bz - az), d = [(bx - ax) / l, (bz - az) / l], on = s => [ax + d[0] * s, 0, az + d[1] * s];
    const A = this.A = new Path([...river.map(([x, z]) => [x, 0, z]), on(-900), on(-450), on(0), on(1150), ...J.back.map(([x, z]) => [x, 0, z])], 6); const near = (P, x, z) => { let b = 1e9, k = 0; for (let i = 0; i <= P.n; i++) { const q = hypot(P.X[i] - x, P.Z[i] - z); if (q < b) { b = q; k = i; } } return k * P.step; };
    this.th = near(A, ax, az); this.off = near(A, ...J.back[0]); this.dec = (V0 * V0 - V1 * V1) / 2 / (this.off - this.th - TD); this.tr = (V0 - V1) / this.dec; this.in = (A.L - this.off) / TAXI; this.lead = (this.th + TD) / VA;
    const D = this.D = new Path([...J.out.map(([x, z]) => [x, 0, z]), on(110), on(300), on(900), on(l), on(l + 3000), on(l + 9500)], 6); this.go = near(D, ...J.out.at(-1)) + 25; this.taxi = this.go / TAXI; this.span = this.taxi + ROLL;
  }
  /** flights that may be drawn at t: index range */
  range(t) { const T = this.T, f = v => { let a = 0, b = T.length; while (a < b) { const m = (a + b) >> 1; T[m] < v ? a = m + 1 : b = m; } return a; }; return [f(t - this.tr - this.in), f(t + max(this.lead, this.span))]; }
  /** flight i at t -> o = [x, y, z, yaw, pitch, roll, gear, loud, state], or null. state 0 taxi, 1 coming in, 2 on the runway, 3 climbing. y: metres over the runway */
  at(i, t, o) {
    const f = this.J.f[i], u = t - f[0], q = this.q ||= [0, 0, 0, 0, 0, 0]; let P, s, y = 0, pitch = 0, gear = 1, loud = 1, st, v, w = 10;
    if (f[1]) { P = this.A;
      if (u < 0) { s = this.th + TD + VA * u; if (s < 40) return null; const x = -VA * u; y = min(900, x > 200 ? GS * (x - 100) : GS * x * x / 400); pitch = .045 + .03 * (1 - ss(0, 320, x)); gear = x < 5200 ? 1 : 0; loud = .8; st = 1; v = VA; w = 30; }
      else if (u < this.tr) { s = this.th + TD + V0 * u - this.dec * u * u / 2; pitch = .075 * (1 - ss(1, 5, u)); loud = 1.15 - .7 * ss(9, 20, u); st = 2; v = 0; }
      else { const k = u - this.tr; if (k > this.in) return null; s = this.off + TAXI * k; st = 0; loud = .22; v = 0; w = 8; } }
    else { P = this.D; const k = u + ROLL; if (k < 0) { if (k < -this.taxi) return null; s = this.go + TAXI * k; st = 0; loud = .25; v = 0; w = 8; } else if (k < ROLL) { s = this.go + ACC * k * k / 2; st = 2; loud = 1.3; v = 0; pitch = .13 * ss(ROLL - 4, ROLL, k); } else { const x = ACC * ROLL * ROLL / 2, d = 80 * u + min(12, u / 2) * u * .5; s = this.go + x + d; if (s > P.L - 30) return null; y = min(1500, d < 300 ? d * d * .00025 : 22.5 + (d - 300) * .15); pitch = .13 + .06 * ss(0, 200, d) - .05 * ss(1500, 4000, d); gear = d < 420 ? 1 : 0; loud = 1.25; st = 3; v = 85; w = 30; } }
    P.at(s, q, w); o[0] = q[0]; o[1] = y; o[2] = q[2]; o[3] = q[3]; o[4] = pitch; o[5] = v ? max(-.45, min(.45, -q[5] * v * v / 9.81)) : 0; o[6] = gear; o[7] = loud; o[8] = st; return o;
  }
  /** a line of text about flight i */
  text(i, st) { const [, a, k, c, n, city] = this.J.f[i], J = this.J, t = J.kinds[k]; return `${LINE[c][0]} ${n} ${a ? 'from' : 'to'} ${J.city[city]}${t ? ', ' + t.replace(/^B/, 'Boeing ').replace(/^A/, 'Airbus A').replace(/^E1/, 'Embraer E1') : ''}, ${['taxiing', 'landing', a ? 'landed' : 'taking off', 'climbing'][st]}`; }
  get date() { return new Date(this.J.date + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }); }
}
