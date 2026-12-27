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

export const meta = { name: 'L’Enfant Plaza and the International Spy Museum', lon: -77.02400, lat: 38.88420, front: 0, glow: 0.1, lod: [260, 900], replaces: ['b12024', 'b15054', 'b12542', 'b8894', 'b13236', 'b3108'],
  clear: [[68, -46], [118, -46], [118, -22], [68, -22]],
  info: 'I. M. Pei’s plan of the 1960s: precast grid buildings round a raised plaza with a glass skylight, a hotel to the east and, since 2019, the angular International Spy Museum facing Tenth Street.' };
const CON = '#c9bfa9', CON2 = '#b8af9b';
const rect = (x0, x1, z0, z1) => Kit.rect(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2);
/** a Pei office block: open ground-floor piers, then a deep precast grid */
function pei(k, x0, x1, z0, z1, top, nf, holes) {
  const L = k.lod, o = rect(x0, x1, z0, z1), G = 6.4, fh = (top - 1.3 - G) / nf;
  if (L === 2) { k.mat('precast', CON).prism(o, G, top, { bottom: true }); for (let f = 0; f < nf; f++) k.mat('glass', '#4b5b66').sweep([[.05, G + f * fh + .8], [.05, G + (f + 1) * fh - .6]], o); k.mat('glass', '#2c3940').prism(rect(x0 + 4, x1 - 4, z0 + 4, z1 - 4), -1.5, G, { top: false }); return; }
  for (const r of runs(o)) { const l = len(r), n = Math.max(1, Math.round(l / 3.25)), p = resample(r, n);
    for (let i = 0; i < n; i++) frame(k, p[i], p[i + 1], w => { for (let f = 0; f < nf; f++) coffer(k, w, G + f * fh, fh, { o: [.13, .13, .13], i: [.5, .62, .42], d: .6, face: 'precast', tint: CON, mull: 1 }); k.mat('precast', CON2).quad([-w / 2, top - 1.3, 0], [w / 2, top - 1.3, 0], [w / 2, top, 0], [-w / 2, top, 0]); });
    const m = Math.max(1, Math.round(l / 9.75)), q = resample(r, m);
    for (let i = 0; i <= m; i++) frame(k, q[Math.min(i, m - 1)], q[Math.min(i, m - 1) + 1], w => k.mat('precast', CON2).box(1.2, G + 1.5, 1.1, i < m ? -w / 2 + (i ? 0 : .6) : w / 2 - .6, -1.5, -.55));
  }
  k.mat('precast', '#a8a08e').prism(o, G - .02, G, { top: false, bottom: true, walls: false }); k.mat('precast', CON2).sweep([[0, G - .5], [.2, G - .5], [.2, G], [0, G]], o);
  k.mat('precast', '#d3cab6').sweep([[0, top - .1], [.2, top - .1], [.2, top + .15], [-.4, top + .15], [-.4, top - .8]], o);
  k.mat('roof', '#b9b6ae').prism(o, top - .7, top - .6, { walls: false, holes: holes || [] });
  const lob = rect(x0 + 4.5, x1 - 4.5, z0 + 4.5, z1 - 4.5); k.mat('glass', '#33444e').prism(lob, -1.5, G, { top: false });
  if (!L) { k.mat('paint', '#57544d'); for (const r of runs(lob)) { for (const q of resample(r, Math.round(len(r) / 3.25))) k.box(.12, G, .12, q[0], 0, q[1]); } k.sweep([[.07, 3.4], [.07, 3.55]], lob); }
}
export function build(k) {
  const L = k.lod;
  // south and north office slabs (950 and 955 L'Enfant Plaza)
  pei(k, 25.4, 141.2, -123.9, -85, 27.8, 6);
  pei(k, 25.3, 141.2, 17.2, 56.3, 27.8, 6);
  k.mat('precast', CON2); k.box(94, 4.4, 18, 83.5, 27.1, -103.2); k.box(94, 4.4, 18, 83.5, 27.1, 36.7);
  k.mat('roof', '#8f918e'); if (L < 2) for (const z of [-103, 37]) { k.box(16, 1.6, 9, 92, 31.5, z); k.box(9, 1.2, 9, 60, 31.5, z); }
  // the east building and hotel round its roof court
  const court = rect(-27.4, 21.2, -52.7, -12.8);
  pei(k, -54.2, 41, -81.5, 13.1, 39, 9, [court]);
  if (L < 2) { const p = Kit.ccw(court).slice().reverse(); for (let i = 0; i < 4; i++) frame(k, p[i], p[(i + 1) % 4], w => { const n = Math.round(w / 3.25); for (let j = 0; j < n; j++) k.at(-w / 2 + (j + .5) * w / n, 0, 0, () => { for (let f = 0; f < 2; f++) coffer(k, w / n, 30.1 + f * 4.1, 4.1, { face: 'precast', tint: CON }); k.mat('precast', CON2).quad([-w / n / 2, 38.3, 0], [w / n / 2, 38.3, 0], [w / n / 2, 39, 0], [-w / n / 2, 39, 0]); }); }); }
  k.mat('roof', '#8e8c78').prism(court, 30, 30.1, { walls: false });
  k.mat('precast', CON2); k.box(9, 3.6, 40, -40, 38.3, -34); k.box(30, 3.6, 8, -6, 38.3, -67); k.box(8, 5, 12, 31, 38.3, -20);
  // the hotel's porte-cochere on the plaza side
  k.at(41, 0, -34, Math.PI / 2, () => { k.mat('precast', '#e0d9c8').box(18, .7, 7, 0, 4.6, 3.5); k.mat('bronze', '#6b5a3c'); for (const x of [-8, 8]) k.at(x, 0, 6.4, () => k.cylinder(.22, 4.6, { seg: 10 })); k.at(0, 5.95, 7.05, () => k.text('HILTON WASHINGTON DC NATIONAL MALL', { size: .42, color: '#2f3034', font: 'sans-serif' })); k.mat('precast', '#e0d9c8').box(17, 1, .3, 0, 5.3, 6.85); k.light(0, 4.4, 4, { r: 12 }); });
  plaza(k);
  spy(k);
}
function plaza(k) {
  const L = k.lod;
  k.mat('granite', '#c3bbac').prism(rect(41.2, 115.6, -83, 13), -1, .06); if (L === 2) { k.mat('glass', '#7fa6b5'); k.at(93, 0, -34, () => k.hip(36, 14, 6, { over: 0 })); return; }
  k.mat('paver', '#9b7b6b'); for (let x = 48; x < 112; x += 10.5) k.box(.6, .02, 96, x, .06, -35, 'd');
  // glass pyramid skylight over the shops below
  k.at(93, 0, -34, () => {
    k.mat('granite', '#8f8a81').box(38.5, .8, 16.5, 0, 0, 0);
    const W = 18.5, D = 7.5, X = 11.5, H = 5.6, y = .8;
    k.mat('glass', '#7fa9b8'); k.quad([-W, y, D], [W, y, D], [X, y + H, 0], [-X, y + H, 0]); k.quad([W, y, -D], [-W, y, -D], [-X, y + H, 0], [X, y + H, 0]); k.tri([W, y, D], [W, y, -D], [X, y + H, 0]); k.tri([-W, y, -D], [-W, y, D], [-X, y + H, 0]);
    if (!L) { k.mat('paint', '#e3e4e2').keep(() => { k.solid(false); for (let i = 0; i <= 12; i++) { const t = i / 12, a = -W + 2 * W * t, b = -X + 2 * X * t; for (const s of [1, -1]) k.limb([a, y, s * D], [b, y + H, 0], .07, .07, 5); } for (const s of [1, -1]) for (const f of [0, .5, 1]) k.limb([-(W + (X - W) * f), y + H * f, s * D * (1 - f)], [W + (X - W) * f, y + H * f, s * D * (1 - f)], .09, .09, 5); for (const s of [1, -1]) for (const z of [1, -1]) k.limb([s * W, y, z * D], [s * X, y + H, 0], .1, .1, 5); }); }
    k.light(0, 1, 0, { r: 22, color: '#cfe6ff' });
  });
  // planters, hedges, benches and lamps in two ranks
  for (const z of [-68, -55, -12, 1]) for (const x of [58, 72, 86, 100]) { k.mat('granite', '#aaa396').box(6, .6, 6, x, 0, z); k.mat('hedge').box(5.3, .45, 5.3, x, .6, z); if (!L) { k.mat('wood').box(4, .1, .55, x, .45, z + 3.4); k.mat('iron'); for (const s of [-1.7, 1.7]) k.box(.1, .45, .5, x + s, 0, z + 3.4); } }
  if (!L) for (const z of [-75, -48, -20, 8]) for (const x of [46, 79, 112]) { k.mat('iron', '#2b2e30'); k.at(x, 0, z, () => { k.cylinder(.08, 3.8, { seg: 8 }); }); k.mat('emissive').ellipsoid(.28, .28, .28, { x, y: 4, z, seg: 8 }); }
  k.light(65, 0, -34, { r: 18 }); k.light(95, 0, -5, { r: 18 }); k.light(95, 0, -62, { r: 18 });
  k.mat('granite', '#8d877c').box(7, 1.3, .8, 60, 0, 11); k.at(60, .75, 11.42, () => k.text('L’ENFANT PLAZA', { size: .55, color: '#efe9db' }));
}
// International Spy Museum (Rogers Stirk Harbour, 2019): a dark box leaning out on red steel
function spy(k) {
  const L = k.lod, Z0 = -58, Z1 = -6, X0 = 131, H = 44.5;
  // glazed spine against the plaza and the low base
  k.mat('glass', '#54737f').prism(rect(116, 131, -68.3, -5), -1.5, 30, { top: false }); k.mat('precast', '#cfc8b8').prism(rect(116, 131, -68.3, -5), 30, 30.6);
  k.mat('precast', '#c9c2b2').prism(rect(131, 152, -68.3, -58), -1.5, 31); k.mat('glass', '#3f545e').prism(rect(131, 146, Z0, -3.4), -1.5, 8.5);
  if (L < 2) { k.mat('paint', '#aeb8bb'); for (let z = -66; z <= -6; z += 3) k.box(.1, 31, .1, 115.95, -1, z); for (let y = 4.5; y < 30; y += 4.5) k.box(.08, .1, 63, 115.96, y, -36.6); for (let z = -56; z <= -6; z += 2.8) k.box(.1, 9.5, .1, 146.06, -1, z); k.box(.08, .12, 54, 146.07, 4, -30.7); for (let x = 118; x < 131; x += 3) k.box(.1, 31, .1, x, -1, -4.95); }
  // the leaning black gallery box: narrow at the foot, cantilevering over Tenth Street
  const xb = 140, xt = 151.5, y0 = 9, y1 = H, zz = [Z0, Z1];
  k.mat('paint', '#17191d');
  k.quad([xb, y0, Z1], [xb, y0, Z0], [xt, y1, Z0], [xt, y1, Z1]);
  k.quad([X0, y0, Z1], [xb, y0, Z1], [xt, y1, Z1], [X0, y1, Z1]); k.quad([xb, y0, Z0], [X0, y0, Z0], [X0, y1, Z0], [xt, y1, Z0]);
  k.quad([X0, y0, Z0], [X0, y0, Z1], [X0, y1, Z1], [X0, y1, Z0]);
  k.quad([X0, y0, Z0], [xb, y0, Z0], [xb, y0, Z1], [X0, y0, Z1]); k.quad([X0, y1, Z1], [xt, y1, Z1], [xt, y1, Z0], [X0, y1, Z0]);
  if (L < 2) {
    const fx = y => xb + (xt - xb) * (y - y0) / (y1 - y0) + .06;
    // panel joints on the leaning face
    k.mat('paint', '#34383f'); for (let y = y0 + 3.5; y < y1; y += 3.5) k.quad([fx(y), y, Z1], [fx(y), y, Z0], [fx(y + .09), y + .09, Z0], [fx(y + .09), y + .09, Z1]);
    // red sloping columns
    k.mat('paint', '#b5232b'); for (let i = 0; i < 6; i++) { const z = Z0 + 3 + i * 9.2; k.limb([150.5, -1, z], [fx(y1 - 2) + .75, y1 - 1, z], .48, .42, 10); for (let y = 13; y < y1 - 3; y += 8.5) { const t = (y + 1) / (y1 - 1 + 1 - 1); k.limb([150.5 + (fx(y1 - 2) + .75 - 150.5) * t, y, z], [fx(y), y, z], .18, .18, 6); } }
    k.mat('glass', '#8fb6c4'); k.quad([X0 + 2, 30, Z1 + .05], [xb + 0, 30, Z1 + .05], [xb + 2.5, 37, Z1 + .05], [X0 + 2, 37, Z1 + .05]);
    k.at(fx(33) + .14, 33, (Z0 + Z1) / 2, Math.PI / 2, () => { k.rotX(Math.atan2(xt - xb, y1 - y0)); k.text('SPY', { size: 6.4, color: '#f2f2f0', font: 'sans-serif', weight: 800, emissive: .8, spacing: .14 }); k.at(0, -4.3, 0, () => k.text('INTERNATIONAL SPY MUSEUM', { size: .9, color: '#e8e8e4', font: 'sans-serif', emissive: .5 })); });
    k.at(146.1, 5.4, -32, Math.PI / 2, () => k.text('INTERNATIONAL SPY MUSEUM', { size: .7, color: '#ffffff', font: 'sans-serif', emissive: .6 }));
    k.mat('paint', '#b5232b').box(.3, .3, 52, 146.3, 8.2, -30.7);
  }
  k.light(150, 0, -32, { r: 18, color: '#ff8a80' });
}
