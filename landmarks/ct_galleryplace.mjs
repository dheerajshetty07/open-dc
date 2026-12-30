// Gallery Place (2004), south-east corner of 7th and H Streets NW. Plan from the 2023 footprint and LiDAR, elevations measured on photographs.
// Local frame: +x runs south along 7th Street, +z faces 7th Street (west), -x faces H Street.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Gallery Place, Chinatown', x: 1222, z: -1083, front: 270, glow: 0, lod: [170, 620], replaces: ['b27823'], clear: [[-36, 52], [54.5, 52], [54.5, 56], [-36, 56]],
  info: 'The 2004 cinema, shop and apartment block over the Metro: a round red pavilion with a lotus crown and video screens holds the corner of 7th and H.' };

const { sqrt, sin, cos, PI, hypot, atan2, round, max, min } = Math, D2 = PI / 180;
const CREAM = ['#cdc3ae', '#c6bca7', '#d2c9b5', '#c9bfab'], BAND = '#d3cab7', GREY = '#77787a', SIDING = '#b4a68d', NAVY = '#3f5072', AQUA = '#6fa9a5', PATINA = '#789089', FIN = '#6a827a', SOFFIT = '#647a73', WHITE = '#dcdcd6', TAN = '#c9a274', TAN2 = '#ae885d', RED = '#6e2a2c', RED2 = '#5d2023', GRN = '#5d6b5c', STONE = '#b9b0a0', BLACK = '#2b2e31', DARK = '#17191b', DGREEN = '#1d2726', GOLDL = '#d6a93f';
const HR = [[-34.4, 25.5], [-34.4, 53.4], [45.8, 53.4], ...[20, 40, 60, 80, 100, 120].map(a => [45.8 + 6 * sin(a * D2), 47.4 + 6 * cos(a * D2)]), [48.2, 41.4], [48.2, 14.5], [47.4, 14.5], [47.4, -29.8], [52.3, -29.8], [52.3, -51.5], [50.5, -51.5], [50.5, -55.4], [-14.4, -55.4], [-14.4, -43.1], [-49.4, -43.1], [-49.6, -11.9], [-14.6, -11.8], [-14.5, 12.4], [-49.6, 12.4], [-49.6, 25.5]];
const COURT = [[-15.5, 15.4], [-15.5, 32.6], [26.6, 32.6], [26.6, 15.4]];

// ---- helpers
const face = (k, a, b, fn, y = 0) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz); k.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, atan2(-dz, dx), () => fn(l)); };
const fr = v => v - Math.floor(v), hash = (x, y) => { let a = fr(x * 123.34), b = fr(y * 456.21); const d = a * (a + 45.32) + b * (b + 45.32); return fr((a + d) * (b + d)); };
let PN = 0; const pane = on => { for (;;) { const n = PN++, i = n % 90, j = (n / 90 | 0) % 120, h = hash(i, j); if (on === undefined || (h > .66) === on) { const u = [i * 2.4 + 1.2, j * 3.2 + 1.6]; return [u, u, u, u]; } } };
const Q = (k, x0, x1, y0, y1, z = 0, uv) => k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], uv);
const glass = (k, x0, x1, y0, y1, z, on, tint = NAVY) => { k.mat('glass', tint); Q(k, x0, x1, y0, y1, z, pane(on)); };
/** walls of a rectangular recess running from the face back to depth d */
const reveal = (k, x0, x1, y0, y1, d) => { k.quad([x0, y0, 0], [x0, y0, -d], [x0, y1, -d], [x0, y1, 0]); k.quad([x1, y0, -d], [x1, y0, 0], [x1, y1, 0], [x1, y1, -d]); k.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, -d], [x0, y0, -d]); k.quad([x0, y1, -d], [x1, y1, -d], [x1, y1, 0], [x0, y1, 0]); };
/** glazed bars: outer frame plus nx, ny divisions, standing in front of a pane at z */
const bars = (k, x0, x1, y0, y1, z, nx, ny, w = .06, tint = WHITE, d = .05) => { if (k.lod) return; k.mat('paint', tint).solid(false); const W = x1 - x0, H = y1 - y0, zc = z + d / 2; for (let i = 0; i <= nx; i++) k.box(w, H, d, x0 + w / 2 + (W - w) * i / nx, y0, zc, 'bud'); for (let j = 0; j <= ny; j++) k.box(W, w, d, (x0 + x1) / 2, y0 + (H - w) * j / (ny || 1), zc + .004, 'blr'); k.solid(true); };
/** flat scroll cut from a plate: centre line [[z,y,half width],...], thickness w along x */
const scroll = (k, pts, w, tint, side) => { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], dz = b[0] - a[0], dy = b[1] - a[1], l = hypot(dz, dy) || 1, h = pts[i][2]; L.push([pts[i][0] - dy / l * h, pts[i][1] + dz / l * h]); R.push([pts[i][0] + dy / l * h, pts[i][1] - dz / l * h]); }
  const x = w / 2, p = (s, q) => [s * x, q[1], q[0]]; for (let i = 0; i < n - 1; i++) { k.mat('paint', side || tint); k.quad(p(1, R[i]), p(1, R[i + 1]), p(1, L[i + 1]), p(1, L[i])); k.quad(p(-1, R[i + 1]), p(-1, R[i]), p(-1, L[i]), p(-1, L[i + 1])); k.mat('paint', tint); k.quad(p(-1, L[i]), p(1, L[i]), p(1, L[i + 1]), p(-1, L[i + 1])); k.quad(p(1, R[i]), p(-1, R[i]), p(-1, R[i + 1]), p(1, R[i + 1])); } };
const BRACKET = [[.5, -1.42, .1], [.36, -1.56, .1], [.2, -1.46, .13], [.2, -1.2, .16], [.4, -.98, .16], [.72, -.8, .15], [.98, -.52, .15], [1.18, -.2, .15], [1.36, .12, .14], [1.56, .3, .13], [1.8, .3, .11], [1.94, .16, .09], [1.88, .02, .07]];
const BR1 = [[.2, -1.5, .2], [.3, -1.1, .16], [.75, -.8, .15], [1.15, -.2, .15], [1.8, .3, .13]];

// ---- the apartment block
const G0 = [9.35, 14.65, 19.95, 25.25], TOP = 36.4;
/** one elevation between two corners. bays: { x, w, strip, bal, lo, hi } along the wall from its left end */
function elev(k, a, b, bays, { y0 = 9.35, green = false } = {}) {
  face(k, a, b, W => {
    const L = k.lod, o = -W / 2, B = bays.map(q => ({ w: 2, lo: 0, hi: 99, ...q, c: q.x + o })), wall = (x0, x1, ya, yb) => { if (x1 - x0 < .02 || yb - ya < .02) return; if (L) { k.mat('precast', CREAM[0]); return Q(k, x0, x1, ya, yb); }
      const ny = max(1, round((yb - ya) / 1.33)), nx = max(1, round((x1 - x0) / 2.6)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { k.mat('precast', CREAM[(i * 5 + j * 3 + round(x0 * 7)) & 3]); Q(k, x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx, ya + (yb - ya) * j / ny, ya + (yb - ya) * (j + 1) / ny); }
      k.mat('paint', '#8d8473'); for (let j = 1; j < ny; j++) { const y = ya + (yb - ya) * j / ny; Q(k, x0, x1, y - .012, y + .012, .02); } for (let i = 1; i < nx; i++) { const x = x0 + (x1 - x0) * i / nx; Q(k, x - .012, x + .012, ya, yb, .021); } };
    const row = (g, h) => { const S = B.filter(q => g + .5 > q.lo && g + h <= q.hi + .5).sort((p, q) => p.c - q.c); let x = o; for (const q of S) { wall(x, q.c - q.w / 2, g, g + h); x = q.c + q.w / 2; } wall(x, W / 2, g, g + h); return S; };
    const strip = (q, ya, yb, n) => { const x0 = q.c - q.w / 2, x1 = q.c + q.w / 2, d = .12, e0 = q.l ? d : 0, e1 = q.r ? d : 0; k.mat('precast', CREAM[1]); reveal(k, x0, x1, ya, yb, d); const m = max(1, round(q.w / 1.6)), h = (yb - ya) / n;
      if (L) glass(k, x0 + e0, x1 - e1, ya, yb, -d); else for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) glass(k, x0 + e0 + (q.w - e0 - e1) * i / m, x0 + e0 + (q.w - e0 - e1) * (i + 1) / m, ya + (yb - ya) * j / 2, ya + (yb - ya) * (j + 1) / 2, -d);
      if (L > 1) return; k.mat('paint', WHITE); for (let j = L ? 1 : 0; j <= n; j++) k.box(q.w, .1, .16, q.c, ya + (yb - ya - .1) * j / n, -.05, 'lrb'); if (L) return; k.mat('paint', '#5f666d'); for (let i = 1; i < m; i++) k.box(.05, yb - ya, .06, x0 + q.w * i / m, ya, -d + .03, 'bud'); k.mat('paint', WHITE); if (q.l) k.box(.09, yb - ya, .09, x0 + .09, ya, -.09, 'ud'); if (q.r) k.box(.09, yb - ya, .09, x1 - .09, ya, -.09, 'ud'); };
    for (const g of G0) { if (g < y0 - .1) continue; const S = row(g, 4.7);
      for (const q of S) { if (q.strip) { strip(q, g, g + 4.7, 5); continue; } const x0 = q.c - q.w / 2, x1 = q.c + q.w / 2, d = .2; k.mat('precast', CREAM[1]); if (!L) reveal(k, x0, x1, g, g + 4.7, d); const Z = L ? .03 : -d;
        glass(k, x0, x1, g + .08, g + 1.95, Z); glass(k, x0, x1, g + 2.75, g + 4.62, Z); k.mat('paint', q.g || green ? AQUA : GREY); if (L) Q(k, x0, x1, g + 1.95, g + 2.75, Z + .02); else { k.box(q.w, .8, .1, q.c, g + 1.95, -d + .05, 'blr'); for (const y of [g + .08, g + 2.75]) { bars(k, x0, x1, y, y + 1.87, -d, 2, 1); k.mat('paint', WHITE).box(q.w - .06, .06, .05, q.c, y + .55, -d + .03, 'blr'); }
          k.mat('paint', '#7d6b57').box(q.w + .3, .09, .34, q.c, g - .11, .15, 'b'); } }
      // string course with its small bronze crosses
      k.mat('precast', BAND); if (L) Q(k, o, W / 2, g + 4.7, g + 5.3); else { k.box(W, .5, .12, 0, g + 4.76, .0, 'blr'); k.mat('paint', '#6f8078').solid(false); const xs = B.filter(q => q.lo < g).map(q => q.c).sort((p, q) => p - q); for (let i = 1; i < xs.length; i++) k.at((xs[i] + xs[i - 1]) / 2, g + 5.0, .08, () => { k.box(.34, .08, .05, 0, -.04, 0, 'b'); k.box(.08, .34, .055, 0, -.17, 0, 'b'); }); k.solid(true); } }
    if (!L) { k.mat('paint', '#5e584c').box(W, .07, .22, 0, 30.5, .06, 'blr'); }
    // the half storey under the balconies, then the sided top storey between green fins
    const S = row(30.55, 2.05); for (const q of S) { if (q.strip) continue; const x0 = q.c - q.w / 2, x1 = q.c + q.w / 2; k.mat('precast', CREAM[1]); if (!L) reveal(k, x0, x1, 30.55, 32.6, .2); glass(k, x0, x1, 30.7, 32.5, L ? .03 : -.2); bars(k, x0, x1, 30.7, 32.5, -.2, 2, 1); }
    const T = B.filter(q => q.hi > 33).sort((p, q) => p.c - q.c); { let x = o; const sid = (x0, x1) => { if (x1 - x0 < .02) return; k.mat('paint', SIDING); Q(k, x0, x1, 32.6, TOP); if (!L) { k.mat('paint', '#8f836d'); for (let y = 32.9; y < 36.3; y += .3) Q(k, x0, x1, y, y + .022, .02); } }; for (const q of T.filter(q => q.strip)) { sid(x, q.c - q.w / 2); x = q.c + q.w / 2; k.mat('paint', SIDING); Q(k, q.c - q.w / 2, x, 35, TOP); } sid(x, W / 2); }
    for (const q of T.filter(q => q.strip)) strip(q, 30.55, 35, 5);
    for (const b of B.filter(q => q.hiddenTop)) b;
    const bal = T.filter(q => !q.strip); for (const q of bal) { glass(k, q.c - .95, q.c + .95, 32.85, 34.95, .04); if (!L) { bars(k, q.c - 1, q.c + 1, 32.8, 35, .04, 2, 1, .09); k.mat('paint', WHITE).box(2.3, .12, .22, q.c, 35.02, .1, 'b'); }
      if (L < 2 && q.bal !== false) k.at(q.c, 0, 0, () => { k.mat('paint', '#7d6858').box(2.7, .2, 1.5, 0, 32.52, .75, 'b'); k.solid(false); if (L) { k.mat('paint', '#8f8c84').box(2.6, .9, 1.4, 0, 32.72, .75, 'bud'); } else { k.mat('paint', '#a5a49c'); for (const y of [32.78, 33.72]) { k.box(2.64, .055, .05, 0, y, 1.45); k.both(1.3, () => k.box(.05, .055, 1.45, 0, y, .73)); } const pk = (x, z) => k.box(.022, .95, .022, x, 32.78, z, 'ud'); for (let i = 0; i <= 18; i++) pk(-1.3 + 2.6 * i / 18, 1.45); for (let i = 1; i < 10; i++) { pk(-1.3, 1.45 * i / 10); pk(1.3, 1.45 * i / 10); } k.at(0, 33.27, 1.475, () => { k.rotX(PI / 2); k.lathe([[.14, 0], [.2, 0], [.2, .03], [.14, .03]], { seg: 14 }); }); } k.solid(true); }); }
    if (L < 2) { const gap = []; for (let i = 0; i < bal.length; i++) { const p = bal[i], n = bal[i + 1]; if (!i || p.c - bal[i - 1].c > 6.5) gap.push(p.c - 1.95); gap.push(n && n.c - p.c < 6.5 ? (n.c + p.c) / 2 : p.c + 1.95); } for (const x of gap) k.at(x, 0, 0, () => { const t = .11, P = [[.02, 32.3], [.42, 32.5], [1.75, TOP], [.02, TOP]]; k.mat('paint', FIN); for (const s of [1, -1]) { const v = P.map(q => [s * t, q[1], q[0]]); s > 0 ? k.quad(v[1], v[0], v[3], v[2]) : k.quad(v[0], v[1], v[2], v[3]); } k.quad([-t, P[0][1], P[0][0]], [t, P[0][1], P[0][0]], [t, P[1][1], P[1][0]], [-t, P[1][1], P[1][0]]); k.quad([-t, P[1][1], P[1][0]], [t, P[1][1], P[1][0]], [t, P[2][1], P[2][0]], [-t, P[2][1], P[2][0]]); }); }
  });
}
/** evenly spaced windows for the sides nobody photographs */
const even = (w, { m = 2.6, strips = true } = {}) => { const out = []; let a = 0, b = w; if (strips && w > 14) { out.push({ x: 2, w: 4, strip: 1, l: 1 }, { x: w - 2, w: 4, strip: 1, r: 1 }); a = 4; b = w - 4; } const n = max(1, Math.floor((b - a - .8) / 3.95)); for (let i = 0; i < n; i++) out.push({ x: a + (b - a) * (i + .5) / n }); return out; };

function block(k) {
  const L = k.lod;
  // west front on 7th Street: window columns read off the rectified photograph
  const X = v => v + 34.4, w = (x, q) => ({ x: X(x), ...q });
  elev(k, [-34.4, 53.4], [45.8, 53.4], [w(-32.4, { w: 4, strip: 1, l: 1 }), w(-28), w(-23.85), w(-19.7), w(-15.6), w(-11.3, { hi: 19.6 }), w(-4.8, { w: 5.7, strip: 1, hi: 19.6 }), w(1.6, { hi: 19.6 }), w(5.5), w(9.3), w(13.3), w(17.2), w(21.1), w(26.6, { w: 4.8, strip: 1 }), w(32.3), w(36.5), w(42.8, { w: 6, strip: 1 })]);
  elev(k, [-34.4, 25.5], [-34.4, 53.4], [{ x: 2.25, w: 4.5, strip: 1 }, ...[7.5, 11.3, 15.1, 18.9, 22.7].map(x => ({ x: x - .1, w: 1.95 })), { x: 26.45, w: 2.9, strip: 1, r: 1 }], { y0: 9.35 });
  elev(k, [-49.6, 25.5], [-34.4, 25.5], [{ x: 2, w: 4, strip: 1, l: 1 }, { x: 6.9 }, { x: 10.7 }, { x: 13.8, w: 2.8, strip: 1 }]);
  elev(k, [-49.6, 12.4], [-49.6, 25.5], [{ x: 2, w: 4, strip: 1, l: 1 }, { x: 6.55 }, { x: 11.1, w: 4, strip: 1, r: 1 }]);
  // the east wing on H Street (616): wide studio windows left, a glass and aqua strip over the arch, narrower windows right
  elev(k, [-49.4, -43.1], [-49.6, -11.9], [{ x: 2.6, w: 3 }, { x: 7.1, w: 3 }, { x: 11.4, w: 3 }, { x: 16.6, w: 5, strip: 1 }, { x: 21.6, w: 2.4 }, { x: 25.4, w: 2.4 }, { x: 29, w: 2.4 }]);
  const arc = HR.slice(2, 10); for (let i = 0; i < arc.length - 2; i++) face(k, arc[i], arc[i + 1], l => { for (const g of [...G0, 30.55]) { const h = g > 30 ? 4.45 : 4.7; glass(k, -l / 2, l / 2, g, g + h, -.08); k.mat('precast', BAND); Q(k, -l / 2, l / 2, g + h, g > 30 ? TOP : g + 5.3); if (L < 2) { k.mat('paint', WHITE); for (let j = 0; j <= 5; j++) k.box(l + .04, .1, .14, 0, g + (h - .1) * j / 5, -.02, 'lrb'); k.box(.08, h, .1, -l / 2, g, 0, 'udb'); } } });
  for (let i = 8; i < HR.length; i++) { const a = HR[i], b = HR[(i + 1) % HR.length], l = hypot(b[0] - a[0], b[1] - a[1]); if (i === HR.length - 1 || a[0] === -49.4 || (a[0] === -49.6 && b[0] === -49.6)) continue; if (l < 7) { face(k, a, b, W => { k.mat('precast', CREAM[1]); Q(k, -W / 2, W / 2, 9.35, TOP); }); continue; } elev(k, a, b, even(l, { strips: i < 20 ? false : true }), { green: i > 12 && i < 17 }); }
  // plain wall down to the ground wherever no shopfront stands in front
  k.mat('precast', '#a99f8c'); const lowWall = Kit.ccw(HR); for (let i = 0; i < lowWall.length; i++) { const a = lowWall[i], b = lowWall[(i + 1) % lowWall.length]; if ((a[1] === 53.4 && b[1] === 53.4) || (a[0] < -49 && b[0] < -49) || (a[0] === -34.4 && b[0] === -34.4)) continue; face(k, a, b, W => Q(k, -W / 2, W / 2, -1.5, 9.35, -.02)); }

  // green metal eave right round, light edge and dark soffit
  k.mat('paint', SOFFIT).sweep([[-.1, TOP], [1.95, TOP + .12]], HR); k.mat('paint', PATINA).sweep([[1.95, TOP + .12], [2.2, TOP + .2], [2.2, TOP + .62], [2.0, TOP + .82]], HR); k.mat('paint', '#8ea69f').sweep([[2.0, TOP + .82], [.4, TOP + 1.05], [-.8, TOP + 1.05]], HR);
  k.mat('roof', '#cfcdc6').prism(HR, TOP + .5, TOP + .9, { walls: false, holes: [COURT] });
  // rooftop plant
  const pent = (x0, z0, x1, z1, h, t = '#c9c4b8') => { k.mat('paint', t).box(x1 - x0, h - 37, z1 - z0, (x0 + x1) / 2, 37, (z0 + z1) / 2); if (!L) k.mat('paint', '#a7a296').sweep([[.02, h - .4], [.14, h - .4], [.14, h + .05], [-.2, h + .05]], Kit.rect(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2)); };
  pent(-9.5, -44.8, 34.3, 9.2, 42.3); pent(-28.5, -36.7, -9.6, -17.6, 42.2); pent(15.3, 38.5, 30.4, 45.3, 40.2); pent(-14.5, 38.6, .6, 45.3, 40.2); pent(-24.7, 33, -18.1, 39, 42.5); pent(33, 19.8, 39, 24.6, 42.5); pent(-38.8, -32.8, -28.6, -22.1, 39.8);
  if (L < 2) { k.mat('paint', '#8f9294'); for (let i = 0; i < 6; i++) k.box(3.4, 1.7, 5, -4 + i * 6.2, 42.3, -14 - (i % 2) * 14); }
  // courtyard over the cinemas
  const cw = COURT; for (let i = 0; i < 4; i++) { const a = cw[i], b = cw[(i + 1) % 4]; face(k, b, a, W => { k.mat('precast', CREAM[2]); Q(k, -W / 2, W / 2, 21.4, TOP + .9); if (L < 2) for (let f = 0; f < 5; f++) for (let j = 0, n = round(W / 3.9); j < n; j++) { const x = -W / 2 + W * (j + .5) / n; glass(k, x - 1, x + 1, 22.4 + f * 2.65, 24.2 + f * 2.65, .03); } }); }
  k.mat('paver').prism(COURT, 21.3, 21.5, { walls: false }); if (L < 2) { k.mat('hedge'); for (let i = 0; i < 7; i++) k.ellipsoid(2.1, 2.6, 2.1, { x: -12 + i * 6, y: 23, z: 20 + (i % 2) * 7, seg: 10 }); }
}

/** the bowed bay of patinated metal over 7th Street, six floors high */
function bay(k) {
  const x0 = -13.6, x1 = 3.6, s = 2.5, c = (x1 - x0) / 2, R = (c * c + s * s) / (2 * s), th = Math.asin(c / R), y0 = 19.3, y1 = 35.3, n = 8, cx = (x0 + x1) / 2, L = k.lod; const P = Array.from({ length: n + 1 }, (_, i) => { const a = -th + 2 * th * i / n; return [cx + R * sin(a), 53.4 + s - R + R * cos(a)]; });
  k.mat('paint', PATINA).prism(P, y0 - .35, y0 + .1, { bottom: true }); k.mat('paint', PATINA).prism(P, y1 - .3, TOP, { top: false });
  const fh = 2.65; for (let i = 0; i < n; i++) face(k, P[i], P[i + 1], W => { for (let f = 0; f < 6; f++) { const g = y0 + .1 + f * fh, wy0 = g + .62, wy1 = g + 2.4, e = W / 2, a = i % 7 ? .28 : e; k.mat('paint', PATINA);
    if (a === e) { Q(k, -e, e, g, g + fh); continue; } Q(k, -e, e, g, wy0); Q(k, -e, e, wy1, g + fh); Q(k, -e, -e + a, wy0, wy1); Q(k, e - a, e, wy0, wy1); if (!L) reveal(k, -e + a, e - a, wy0, wy1, .14); glass(k, -e + a, e - a, wy0, wy1, L ? .02 : -.14); bars(k, -e + a, e - a, wy0, wy1, -.14, 2, 1, .06, '#b4c8c2'); } });
  if (L < 2) for (let f = 0; f <= 6; f++) { const g = y0 + .14 + f * fh, pr = f % 6 ? .14 : .2; k.mat('paint', '#91a8a2').sweep([[0, g - .02], [pr, g + .03], [pr, g + .2], [0, g + .26]], P, { closed: false }); if (!L && f < 6) { k.mat('paint', '#a9c2bb').solid(false); for (let i = 0; i <= n; i++) k.ellipsoid(.2, .2, .2, { x: P[i][0], y: g + .36, z: P[i][1] + .1, seg: 8 }); k.solid(true); } }
}

// ---- the corner pavilion
const DX = -42.4, DZ = 46.9, C0 = -45, A = a => a * D2;
export const SCREENS = [-57, 0, 57].map(d => ({ x: DX, z: DZ, r: 7.86, a0: A(C0 + d - 25.3), a1: A(C0 + d + 25.3), y0: 3.8, y1: 6.35 }));
/** calm drifting colour bands, the same picture src/modules/led.js animates */
function led(k, S, i) { const nx = [40, 20, 10][k.lod], ny = [12, 8, 5][k.lod]; k.mat('paint', '#0d0e10'); const cyl = (r, y0, y1, a0 = S.a0, a1 = S.a1) => k.lathe([[r, y0], [r, y1]], { a0, a1, seg: 90 });
  k.lathe([[S.r - .32, S.y0 - .1], [S.r - .02, S.y0 - .1], [S.r - .02, S.y1 + .1], [S.r - .32, S.y1 + .1], [S.r - .32, S.y0 - .1]], { a0: S.a0 - .008, a1: S.a1 + .008, seg: 90 });
  for (const [a, s] of [[S.a0 - .008, 1], [S.a1 + .008, -1]]) { const p = r => [r * sin(a), r * cos(a)], u = p(S.r - .32), v = p(S.r - .02), q = [[u[0], S.y0 - .1, u[1]], [v[0], S.y0 - .1, v[1]], [v[0], S.y1 + .1, v[1]], [u[0], S.y1 + .1, u[1]]]; s > 0 ? k.quad(...q) : k.quad(q[1], q[0], q[3], q[2]); }
  k.solid(false); for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { const u = (x + .5) / nx, v = (y + .5) / ny, t = v * 3.1 + .5 * sin(u * 4 + i) + i * .4, m = .5 + .5 * sin(t * 2.6), g = .5 + .5 * sin(t * 2.6 + u * 2 + 1.7), h = q => ('0' + round(255 * min(1, max(0, q))).toString(16)).slice(-2); k.mat('emissive', '#' + h(.06 + .3 * g * g * u) + h(.14 + .74 * m) + h(.8 + .18 * g)); const a = S.a0 + (S.a1 - S.a0) * x / nx, b = S.a0 + (S.a1 - S.a0) * (x + 1) / nx, p = (q, yy) => [S.r * sin(q), S.y0 + (S.y1 - S.y0) * yy / ny, S.r * cos(q)]; k.quad(p(a, y), p(b, y), p(b, y + 1), p(a, y + 1)); } k.solid(true); }

function drum(k) {
  const L = k.lod, a0 = A(-139), a1 = A(49), full = { a0, a1, seg: 120 };
  k.at(DX, 0, DZ, () => {
    // ground floor: open on both streets, with the Metro escalators under a coffered plaster ceiling. Only the far model keeps a dark core
    if (L > 1) k.mat('glass', '#1b1d1f').lathe([[5.9, -1.2], [5.9, 4.1]], full); else {
      const y = 4.1; k.mat('concrete', '#cfc8b8').lathe([[6.1, y], [6.1, 3.7]], { seg: 60 }).lathe([[6.1, y], [0, y]], { seg: 60 }); k.solid(false);
      if (!L) { const ring = (r, R, h, c = '#d6cfbf') => k.mat('concrete', c).lathe([[R, y - h], [r, y - h]], { seg: 60 }).mat('concrete', '#a59d8c').lathe([[R, y - h], [R, y]], { seg: 60 }).lathe([[r, y], [r, y - h]], { seg: 60 }); ring(1.0, 1.45, .2); ring(2.2, 2.75, .26); ring(5.5, 6.1, .14);
        for (let i = 0; i < 12; i++) k.at(0, 0, 0, i * PI / 6, () => { k.mat('concrete', '#d6cfbf').box(.42, .14, 2.8, 0, y - .14, 4.12, 'u'); if (i % 2) k.box(.26, .2, .8, 0, y - .2, 1.82, 'u'); });
        for (let i = 0; i < 12; i++) k.at(0, 0, 0, (i + .5) * PI / 6, () => { k.mat('concrete', '#c0b8a7'); k.box(1.0, .05, 1.0, 0, y - .05, 3.5, 'u').box(1.6, .05, .95, 0, y - .05, 4.8, 'u'); k.mat('emissive', '#ffe9c4').box(.16, .02, .16, 0, y - .08, i % 2 ? 4.8 : 3.5, 'u'); }); }
      k.solid(true); }
    k.mat('paint', '#4a3a30').lathe([[6.1, 3.7], [7.5, 3.7]].reverse(), full); k.mat('paint', RED2).lathe([[7.42, 3.68], [7.42, 6.5], [6.9, 6.5]], full);
    // stone bench walls: the whole corner bay, half of the bay on 7th Street; the rest is the way in
    { const pr = [[7.05, -.6], [7.2, .02], [7.32, .35], [7.3, .75], [7.12, .95], [6.6, .97], [6.6, -.6]]; for (const [p, q] of [[-24.6, 24.6], [32.4, 57]]) k.mat('granite', '#aaa69e').lathe(pr, { a0: A(C0 + p), a1: A(C0 + q), seg: 120 }); const e = A(C0 + 57); k.poly(pr.map(([r, y]) => [r * sin(e), y, r * cos(e)]).reverse()); }
    // upper floor glass, green band, gilt lattice
    const bays = [-57, -14.25, 14.25, 57].map(d => [C0 + d, abs(d) < 20 ? 14.25 : 28.5]);
    for (const [c, h] of bays) { const p = A(c - h), q = A(c + h), r = 6.95, n = h > 20 ? 6 : 3; for (let i = 0; i < n; i++) { const u = p + (q - p) * i / n, v = p + (q - p) * (i + 1) / n, on = pane(true); k.mat('glass', '#7c94a4'); k.quad([r * sin(u), 6.4, r * cos(u)], [r * sin(v), 6.4, r * cos(v)], [r * sin(v), 8.35, r * cos(v)], [r * sin(u), 8.35, r * cos(u)], on); }
      k.mat('paint', '#cfc7a8'); if (!L) for (const t of h > 20 ? [.24, .76] : [.36]) k.at(0, 0, 0, p + (q - p) * t, () => k.box(.11, 2, .12, 0, 6.4, r + .02, 'b')); }
    k.mat('paint', GRN).lathe([[6.95, 8.33], [7.12, 8.33], [7.12, 9.18], [6.95, 9.18]], full); if (!L) k.mat('paint', '#46608c').lathe([[7.13, 8.34], [7.16, 8.34], [7.16, 8.42], [7.13, 8.42]], full);
    k.mat('paint', TAN).lathe([[7.0, 9.16], [7.0, 10.1]], full); if (!L) { k.mat('paint', '#7d5526').solid(false); const n = 118, da = (a1 - a0) / n, hh = da * 7.04; for (let i = 0; i < n; i++) for (const s of [1, -1]) for (let j = 0; j < 4; j++) { const y = 9.18 + j * .23, p = a0 + i * da, u = s > 0 ? p : p + da, v = s > 0 ? p + da : p, r = 7.03, t = .017, a = [r * sin(u), y, r * cos(u)], b = [r * sin(v), y + .23, r * cos(v)], q = [[a[0], a[1] - t, a[2]], [b[0], b[1] - t, b[2]], [b[0], b[1] + t, b[2]], [a[0], a[1] + t, a[2]]]; s > 0 ? k.quad(...q) : k.quad(q[1], q[0], q[3], q[2]); } k.solid(true); }
    // red ring beam, green frieze, flared tan cornice
    k.mat('paint', RED).lathe([[7.0, 10.02], [7.5, 10.02], [7.5, 10.72], [7.0, 10.72]], full); k.mat('paint', '#4d5a4d').lathe([[7.3, 10.7], [7.3, 11.12]], full);
    k.keep(() => { k.glow(.22); k.mat('paint', TAN2).lathe([[7.3, 10.98], [7.62, 10.98], [7.66, 11.1]], full); k.mat('paint', TAN).lathe([[7.66, 11.1], [8.62, 11.86], [8.74, 11.86], [8.74, 12.04], [8.5, 12.1], [7.2, 11.95]], full); });
    for (const [a, s] of [[a0, 1], [a1, -1]]) { const p = [[7.2, 10.98], [7.62, 10.98], [7.66, 11.1], [8.62, 11.86], [8.74, 11.86], [8.74, 12.04], [8.5, 12.1], [7.2, 11.95]].map(([r, y]) => [r * sin(a), y, r * cos(a)]); k.mat('paint', TAN2).poly(s > 0 ? p : p.reverse()); }
    k.mat('roof', '#a29d92').lathe([[7.3, 11.92], [2.6, 12.1], [0, 12.1]], { seg: 60 });
    // two yellow light lines under the cornice (night photograph)
    if (L < 2) k.keep(() => { k.solid(false); k.glow(1).mat('paint', '#e8b53c'); for (const [p, q] of [[7.98, 8.12], [8.42, 8.48]]) { const y = v => 11.1 + (v - 7.66) * .79; k.lathe([[p + .02, y(p) - .03], [q + .02, y(q) - .03]], full); } });
    // columns: four stand the full height on stone feet, one more divides the middle window
    for (const d of [-85.5, -28.5, 28.5, 85.5]) k.at(7.12 * sin(A(C0 + d)), 0, 7.12 * cos(A(C0 + d)), () => { k.mat('limestone', STONE).lathe([[.62, -1], [.62, .14], [.56, .2], [.56, 1.36], [.6, 1.4], [.6, 1.5], [.46, 1.54]], { seg: 24 }); k.mat('paint', RED).cylinder(.45, 8.6, { y: 1.5, seg: 28, cap: false }); if (!L) { k.mat('paint', RED2); for (const y of [3.55, 6.5, 8.3]) k.cylinder(.468, .05, { y, seg: 28, cap: false }); } });
    k.at(7.12 * sin(A(C0)), 0, 7.12 * cos(A(C0)), () => k.mat('paint', RED).cylinder(.43, 3.7, { y: 6.4, seg: 24, cap: false }));
    if (L < 2) { k.solid(false); for (let i = -3; i <= 3; i++) k.at(0, 0, 0, A(C0 + i * 28.5 + (i === 3 ? -4 : i === -3 ? 4 : 0)), () => k.at(0, 11.68, 7.42, () => { scroll(k, L ? BR1 : BRACKET, .34, '#d2ac7e', '#8d6b49'); if (!L) { k.mat('paint', RED2).box(.5, .6, .3, 0, -1.75, .02); k.mat('paint', TAN2); k.at(0, -1.46, .42, () => { k.rotZ(PI / 2); k.cylinder(.1, .42, { y: -.21, seg: 10 }); }); } }));
      // little scrolls and heart lanterns under the screens, lit tubes on the columns
      if (!L) for (const d of [-85.5, -28.5, 28.5, 85.5]) for (const s of [-1, 1]) k.at(0, 3.72, 0, A(C0 + d + s * 5.4), () => { k.mat('paint', TAN); k.at(0, 0, 7.5, () => k.box(.5, .34, .16, 0, -.34, 0)); k.mat('paint', RED2).box(.16, .16, .05, 0, -.25, 7.6); });
      if (!L) for (const d of [-57, -14, 14, 57]) k.at(0, 3.24, 0, A(C0 + d), () => { k.mat('emissive', '#8d5a2c').ellipsoid(.2, .24, .2, { z: 6.85, seg: 10 }); });
      for (const d of [-85.5, -28.5, 28.5, 85.5]) k.at(0, 0, 0, A(C0 + d), () => { k.mat('emissive', '#ffe39a').box(.16, 1.0, .1, 0, 2.3, 7.64); }); k.solid(true); }
    SCREENS.forEach((s, i) => { led(k, s, i); });
    // lotus crown
    k.keep(() => { k.glow(.5); k.at(-.6, 0, -.35, () => {
      k.mat('paint', '#d6a679').lathe([[2.62, 11.9], [2.62, 12.5], [2.5, 12.56], [2.5, 14.0], [2.62, 14.06], [2.7, 14.2], [2.66, 14.26], [2.94, 14.5], [3.06, 14.74], [2.98, 14.92], [2.66, 14.98], [0, 15.0]], { seg: 56 });
      if (!L) { k.mat('paint', '#7a4a26').solid(false); for (let i = 0; i < 48; i++) k.at(0, 0, 0, i * PI / 24, () => { for (const y of [12.84, 13.28, 13.72]) k.quad([0, y - .16, 2.53], [.12, y, 2.53], [0, y + .16, 2.53], [-.12, y, 2.53]); }); k.solid(true); }
      const n = 9; for (let i = 0; i < n; i++) k.at(0, 14.92, 0, i * 2 * PI / n + .2, () => { const S = [[0, .74, 1.8], [.5, 1.02, 2.25], [1.0, .9, 2.62], [1.45, .52, 2.88], [1.8, .02, 3.02]]; k.mat('paint', '#dcae7f'); for (let j = 0; j < 4; j++) { const [y, w, z] = S[j], [Y, W, Z] = S[j + 1], b = .3; for (const s of [1, -1]) { const p = [[0, y, z + b * w], [s * w, y, z], [s * W, Y, Z], [0, Y, Z + b * W]]; s > 0 ? k.quad(...p) : k.quad(p[1], p[0], p[3], p[2]); } } }); }); });
    // shop names on the green band
    for (const d of [-57, 57]) k.at(0, 8.76, 0, A(C0 + d), () => k.at(0, 0, 7.2, () => { k.at(.56, 0, 0, () => k.text('AT&T', { size: .5, color: '#f4f6f8', font: 'Arial, sans-serif', weight: 700, spacing: .02, emissive: .9 }));
      if (!L) k.keep(() => { k.solid(false).glow(.8).mat('paint', '#1b86cf'); const R = .52, X = -1.06, Y = -.06, n = 28; k.poly(Array.from({ length: n }, (_, i) => [X + cos(i / n * 2 * PI) * R, Y + sin(i / n * 2 * PI) * R, .03])); k.mat('paint', '#f1f5f8'); // white bands that swell to the right, bowed like latitudes
        for (const [v, w] of [[.62, .10], [.33, .15], [.02, .17], [-.29, .15], [-.58, .11], [-.82, .07]]) { const h = sqrt(1 - v * v) * .96, m = 8, P = t => { const x = -h + 2 * h * t, y = v - .16 * (1 - (x / h) ** 2) * (v < .3 ? 1 : .6); return [x, y, w * (.12 + .88 * t) * (t > .93 ? .7 : 1)]; }; for (let i = 0; i < m; i++) { const [a, b, c] = P(i / m), [d2, e, g] = P((i + 1) / m); k.quad([X + a * R, Y + (b - c / 2) * R, .055], [X + d2 * R, Y + (e - g / 2) * R, .055], [X + d2 * R, Y + (e + g / 2) * R, .055], [X + a * R, Y + (b + c / 2) * R, .055]); } } }); }));
  });
  k.light(DX - 5.6, 0, DZ + 5.6, { r: 13, color: '#8fb4ff', s: 1.1 }); k.light(DX + 1, 0, DZ + 8.5, { r: 10, color: '#a9c4ff' }); k.light(DX - 8, 0, DZ - 2, { r: 10, color: '#a9c4ff' });
}
const abs = Math.abs;

/** a furnished room behind an open ground-floor bay, so shops have depth by day and glow at night. The coarse levels keep a flat pane (and stop walkers) */
function room(k, x0, x1, y1, d, style, seed = 0) {
  const w = x1 - x0, c = (x0 + x1) / 2, S = { bar: ['#4a3422', '#3a2a1e', '#5a4636', '#2a211b'], shop: ['#8a8272', '#7b7365', '#9a958a', '#6a655c'], cafe: ['#776653', '#665747', '#6b5a48', '#4b4239'] }[style], rnd = i => hash(seed * 7 + i, i * 3 + 5);
  k.solid(false); k.mat('emissive', S[0]); Q(k, x0, x1, 0, y1, -d); k.mat('emissive', S[1]); k.quad([x0, 0, 0], [x0, 0, -d], [x0, y1, -d], [x0, y1, 0]); k.quad([x1, 0, -d], [x1, 0, 0], [x1, y1, 0], [x1, y1, -d]); k.mat('wood', S[2]).quad([x0, .04, 0], [x1, .04, 0], [x1, .04, -d], [x0, .04, -d]); k.mat('emissive', S[3]).quad([x0, y1, -d], [x1, y1, -d], [x1, y1, 0], [x0, y1, 0]);
  const lamp = '#ffe3b4'; if (style === 'shop') { k.mat('emissive', lamp); for (let i = 0; i < 2; i++) k.box(w * .7, .05, .12, c, y1 - .1, -.8 - i * 1.3); const cols = ['#8a5148', '#5b7484', '#a8946a', '#d5d1c6', '#6b7f70', '#3a3e46', '#b9b3a6']; for (let j = 0; j < 3; j++) { const y = .7 + j * .75; k.mat('wood', '#8c7a62').box(w * .86, .05, .4, c, y, -d + .25); let x = c - w * .42; for (let i = 0; x < c + w * .38; i++) { const b = .1 + .16 * rnd(i + j * 20), h = .14 + .3 * rnd(i * 2 + j * 31); k.mat('paint', cols[Math.floor(rnd(i * 5 + j) * 7)]).box(b, h, .28, x + b / 2, y + .05, -d + .25, 'db'); x += b + .05 + .1 * rnd(i + 3); } }
    k.mat('paint', '#c8c2b4').box(w * .4, .75, .7, c + w * .12, .04, -1.1); k.mat('paint', cols[seed % 7]).box(.4, .22, .4, c + w * .04, .79, -1.1).box(.34, .4, .3, c + w * .22, .79, -1.1); k.at(c - w * .3, .1, -.7, () => { k.mat('paint', '#d8d2c6').figure(1.78, 'stand'); }); }
  else { if (style === 'bar') { k.mat('emissive', '#7c5a34'); Q(k, x0 + .3, x1 - .3, 1.3, 2.5, -d + .03); for (let j = 0; j < 2; j++) for (let i = 0, n = Math.floor(w / .16); i < n; i++) { k.mat('emissive', ['#5a7a3a', '#a8662a', '#8a2f22', '#c9b98a', '#3a5a6a'][Math.floor(rnd(i + j * 40) * 5)]).box(.07, .26 + .1 * rnd(i * 3), .07, x0 + .4 + (w - .8) * i / n, 1.36 + j * .55, -d + .12, 'db'); } k.mat('wood', '#5b3a22').box(w - .2, 1.1, .5, c, .04, -d + 1.1); k.mat('paint', '#15171a').box(1.7, 1.0, .08, c, 2.85, -d + .25); k.mat('emissive', seed % 2 ? '#3f8f4a' : '#4a86c8'); Q(k, c - .8, c + .8, 2.9, 3.8, -d + .31); k.mat('emissive', '#e8ece8'); Q(k, c - .3 + rnd(3) * .4, c - .1 + rnd(3) * .4, 3.2, 3.5, -d + .33); }
    for (let i = 0, n = max(1, Math.floor(w / 1.7)); i < n; i++) { const x = x0 + w * (i + .5) / n; k.mat('wood', '#4c3322').box(.75, .05, .75, x, .76, -.85).box(.08, .74, .08, x, .04, -.85); for (const s of [-1, 1]) k.box(.38, .05, .38, x + s * .56, .46, -.85).box(.05, .5, .38, x + s * .74, .46, -.85).box(.05, .44, .3, x + s * .5, .03, -.85); k.mat('iron').box(.02, y1 - 2.5, .02, x, 2.5, -.85); k.mat('emissive', '#ffcf8a').ellipsoid(.1, .12, .1, { x, y: 2.42, z: -.85, seg: 12 }); }
    if (style === 'cafe') { k.mat('wood', '#5a4433').box(w - .04, 1.15, .06, c, .04, -d + .03); for (let i = 0; i < 3; i++) { const x = x0 + w * (i + .5) / 3; k.mat('paint', '#2b2622').box(.72, .9, .05, x, 1.65, -d + .03); k.mat('emissive', ['#7d8b86', '#a08a68', '#6d5a50'][(i + seed) % 3]); Q(k, x - .29, x + .29, 1.72, 2.48, -d + .08); } } }
  k.solid(true);
}
// ---- shopfront pieces
/** two storeys of glass between pilasters. n bays over width w, centred, base y=0 */
function shopfront(k, w, n, { h = 12, mid = 5.3, stone = '#a7a69e', trim = '#bdbbb2', arch = false, pair = false, awn, z = .55, glassT = '#5b7484', frame = '#33383b', mat = 'castiron', rooms } = {}) {
  const L = k.lod, s = w / n, pw = pair ? .95 : .7; k.mat(mat, stone);
  k.box(w, .55, z + .12, 0, mid, (z + .12) / 2, 'b'); k.box(w, h - 10.6, z, 0, 10.6, z / 2, 'b'); k.mat('granite', '#7f7d78').box(w, 1.05, .1, 0, -.6, .05, 'b');
  for (let i = 0; i < n; i++) { const c = -w / 2 + s * (i + .5), x0 = c - s / 2 + pw / 2, x1 = c + s / 2 - pw / 2, m = 3; for (let j = 0; j < m; j++) { const a = x0 + (x1 - x0) * j / m, b = x0 + (x1 - x0) * (j + 1) / m; if (L || !rooms) glass(k, a, b, .4, mid, .06, (i + j) % 4 !== 1, glassT); glass(k, a, b, mid + .55, 10.6, .06, (i * 3 + j) % 3 === 0, glassT); }
    if (!L && rooms) room(k, c - s / 2 + .05, c + s / 2 - .05, mid + .1, 3, rooms[i % rooms.length], i + round(w));
    if (!L) { bars(k, x0, x1, .4, mid, .06, 3, 1, .08, frame, .08); k.mat('paint', frame).box(x1 - x0, .1, .1, c, 3.3, .11, 'b'); bars(k, x0, x1, mid + .55, 10.6, .06, 3, 1, .07, frame, .08); k.mat('paint', frame).box(x1 - x0, .08, .1, c, 9.1, .11, 'b');
      if (arch) { k.mat(mat, stone); const R = (x1 - x0) / 2, yb = 10.6 - R * .52, N = 9; for (let q = 0; q < N; q++) for (const e of [0]) { const A0 = PI * q / N, A1 = PI * (q + 1) / N, p = [c - R * cos(A0), yb + R * .5 * sin(A0)], r = [c - R * cos(A1), yb + R * .5 * sin(A1)]; k.quad([p[0], p[1], .3], [r[0], r[1], .3], [r[0], 10.62, .3], [p[0], 10.62, .3]); k.quad([p[0], p[1], .06], [r[0], r[1], .06], [r[0], r[1], .3], [p[0], p[1], .3]); } } } }
  for (let i = 0; i <= n; i++) { const x = -w / 2 + s * i, e = i === 0 ? pw / 4 : i === n ? -pw / 4 : 0, W = e ? pw / 2 : pw; k.mat(mat, stone).box(W, h - .4, z * .55, x + e, 0, z * .275, 'b'); if (pair && !L) { k.mat(mat, trim); for (const [y0, y1] of [[.9, mid], [mid + .55, 10.55]]) for (const d of e ? [0] : [-.25, .25]) k.at(x + e + d, y0, z * .55 + .1, () => { k.box(.36, .22, .36); k.at(0, .22, 0, () => k.cylinder(.14, y1 - y0 - .6, { r2: .115, seg: 10, cap: false })); k.box(.38, .3, .38, 0, y1 - y0 - .38, 0); }); k.box(W + .1, .9, .62, x + e, 0, z * .55 + .06); } else k.mat(mat, trim).box(W * .7, 4.3, z * .75, x + e, mid + .7, z * .375, 'b').box(W * .7, mid - 1.5, z * .75, x + e, 1.2, z * .375, 'b').box(W * 1.1, .24, z, x + e, mid - .3, z / 2, 'b').box(W * 1.1, .24, z, x + e, 10.2, z / 2, 'b'); }
  const P = [[-w / 2, 0], [w / 2, 0]]; k.mat(mat, trim).sweep([[z, h - .9], [z + .1, h - .85], [z + .1, h - .6], [z + .3, h - .45], [z + .55, h - .3], [z + .6, h], [-.1, h + .06]], P, { closed: false }).sweep([[z + .1, mid - .05], [z + .28, mid + .08], [z + .28, mid + .2], [z + .1, mid + .3]], P, { closed: false });
  if (!L) { k.mat(mat, trim).solid(false); for (let i = 0, m = round(w / .55); i < m; i++) k.box(.2, .18, .26, -w / 2 + w * (i + .5) / m, h - .64, z + .2, 'b'); k.solid(true); }
  if (awn) for (const i of awn.at) { const c = -w / 2 + s * (i + .5), W = s - pw * .8; k.mat('cloth', awn.tint); k.quad([c - W / 2, 3.35, z + 1.5], [c + W / 2, 3.35, z + 1.5], [c + W / 2, 4.35, z + .05], [c - W / 2, 4.35, z + .05]); k.quad([c - W / 2, 3.08, z + 1.5], [c + W / 2, 3.08, z + 1.5], [c + W / 2, 3.35, z + 1.5], [c - W / 2, 3.35, z + 1.5]); for (const e of [-1, 1]) k.tri([c + e * W / 2, 3.35, z + 1.5], [c + e * W / 2, 3.35, z + .05], [c + e * W / 2, 4.35, z + .05]); }
}
/** tall square lantern built of stacked glass drums, on the stone piers */
const stack = (k, x, y, z, n = 4) => { if (k.lod) return; k.solid(false); for (let i = 0; i < n; i++) { k.mat('emissive', '#a39c84').box(.36, .5, .3, x, y + i * .62, z); k.mat('iron').box(.44, .1, .38, x, y - .11 + i * .62, z); } k.mat('iron').box(.44, .1, .38, x, y - .11 + n * .62, z).box(.2, n * .62, .14, x, y - .1, z - .2); k.solid(true); };
/** a hanging vertical banner with stacked characters, front and back */
function banner(k, x, y, z, str, { w = .62, size = .46, bg = '#22262c', color = '#e6e6e2' } = {}) { const n = [...str].length, p = size * 1.42, h = n * p + .5; k.at(x, y, z, () => { k.mat('paint', bg).box(w, h, .1, 0, -h, 0); if (k.lod < 2) k.mat('iron').box(.08, .08, .8, 0, -.2, -.4).box(.08, .08, .8, 0, .12 - h, -.4); [...str].forEach((c, i) => k.at(0, -.25 - p * (i + .5), .075, () => k.text(c, { size, color, font: '"PingFang SC","Noto Sans SC",sans-serif', weight: 600, spacing: 0 }))); }); }

/** the tan stone frame with its bracketed roof next to the pavilion (Tom's Watch Bar) */
function toms(k) {
  const L = k.lod, w = 13.8, W = w / 2; k.at(-27.5, 0, 53.4, () => {
    const T1 = '#a3937e', T2 = '#b5a590'; for (const s of [-1, 1]) { k.mat('sandstone', '#83756a').box(2.3, 2.6, 1.05, s * (W - 1.15), -1, .52); k.mat('limestone', T1).box(2.1, 11, 1, s * (W - 1.15), 1.6, .5); if (s < 0) k.box(.5, 14, 2.4, -W + .25, -1, -.8); if (!L) { k.mat('limestone', T2); for (const y of [3.2, 6.4, 9.6]) k.box(2.24, .16, 1.12, s * (W - 1.15), y, .55); } stack(k, s * (W - 1.15), 7.2, 1.2, 4); }
    k.mat('limestone', T2).box(w, 1.6, .7, 0, 12.3, .35); const n = 8; for (let i = 0; i < n; i++) { const x = -W + w * (i + .5) / n; glass(k, x - .55, x + .55, 12.55, 13.6, .73); bars(k, x - .55, x + .55, 12.55, 13.6, .73, 2, 1); }
    // projecting dark bay
    const bw = w - 4.6, b = bw / 2; k.mat('paint', '#3a4040').box(bw + .3, .5, 2.1, 0, 11.75, .9); k.box(bw, .6, 1.8, 0, 11.2, .8); k.mat('paint', '#59605e').box(bw + .7, .16, 2.35, 0, 12.22, .95);
    k.mat('paint', BLACK).box(bw, 1.5, 1.7, 0, 5.1, .85); for (let i = 0; i < 6; i++) { const x0 = -b + bw * i / 6, x1 = -b + bw * (i + 1) / 6; glass(k, x0, x1, 6.6, 9.7, 1.6, i % 3 !== 1, '#54687a'); k.mat('emissive', '#a9b4b2'); Q(k, x0, x1, 9.75, 11.2, 1.58); } k.mat('paint', BLACK); bars(k, -b, b, 6.6, 11.2, 1.6, 6, 0, .12, BLACK, .1); k.mat('paint', BLACK).box(bw, .16, .14, 0, 9.68, 1.66).box(bw, .3, .2, 0, 6.6, 1.68); if (!L) { k.mat('paint', '#b9bdba'); for (let y = 9.95; y < 11.15; y += .22) k.box(bw - .1, .05, .05, 0, y, 1.62, 'blr'); }
    for (const s of [-1, 1]) k.at(s * b, 0, .8, s * PI / 2, () => glass(k, -.8, .8, 6.6, 11.2, .02, true, '#54687a'));
    k.mat('paint', '#101214').box(bw + .2, 1.35, .3, 0, 4.35, 1.75); k.at(0, 5.03, 1.93, () => k.text("TOM'S WATCH BAR", { size: .56, color: '#f2f2ee', font: 'Arial, sans-serif', weight: 800, spacing: .02, emissive: .9 }));
    // doors
    if (L) for (let i = 0; i < 6; i++) glass(k, -b + bw * i / 6, -b + bw * (i + 1) / 6, -.4, 4.4, .2, i !== 2, '#3f5058'); else for (const s of [0, 1]) room(k, s ? .02 : -b, s ? b : -.02, 4.4, 3.6, 'bar', s + 4); k.mat('paint', BLACK).box(bw, .9, .3, 0, 4.25, .15); bars(k, -b, b, 0, 4.3, .2, 6, 1, .1, BLACK, .1); k.mat('paint', BLACK).box(bw, .14, .16, 0, 2.75, .28);
    // blade sign
    k.at(W - 1.15, 0, 1.9, PI / 2, () => { k.mat('paint', '#a3262b').box(1.0, 5.3, .3, -.1, 5.6, 0); for (const s of [1, -1]) { k.mat('paint', '#15171a').box(.84, 5.1, .02, -.1, 5.7, s * .17); [...'TOMS'].forEach((c, i) => k.at(-.1, 10.1 - i * 1.22, s * .2, s > 0 ? 0 : PI, () => k.text(c, { size: .82, color: '#f3f3ef', font: 'Arial, sans-serif', weight: 800, spacing: 0, emissive: .9 }))); } });
    // bracketed roof, tilted up towards the street
    k.keep(() => { k.glow(.15); const rx = W + 1.9, z1 = 3.4, y0 = 14.0, yf = 14.55; k.mat('paint', '#a08a70'); const pr = [[-rx, -2.4], [rx, -2.4], [rx, z1], [-rx, z1]]; const Y = z => y0 + (yf - y0) * (z + 2.4) / 6, v = (p, d) => [p[0], Y(p[1]) + d, p[1]]; k.quad(v(pr[0], 0), v(pr[1], 0), v(pr[2], 0), v(pr[3], 0)); k.mat('paint', '#bfa88b'); k.quad(v(pr[3], 0), v(pr[2], 0), v(pr[2], .42), v(pr[3], .42)); k.quad(v(pr[2], 0), v(pr[1], 0), v(pr[1], .42), v(pr[2], .42)); k.quad(v(pr[0], 0), v(pr[3], 0), v(pr[3], .42), v(pr[0], .42)); k.quad(v(pr[1], 0), v(pr[0], 0), v(pr[0], .42), v(pr[1], .42)); k.mat('roof', '#b9a78f'); k.quad(v(pr[3], .42), v(pr[2], .42), v(pr[1], .42), v(pr[0], .42)); });
    if (L < 2) { k.solid(false); const R = [[.1, -.95, .15], [.16, -.6, .14], [.55, -.42, .13], [1.1, -.24, .13], [1.7, -.12, .12], [2.3, -.02, .11], [2.62, -.14, .08]]; for (let i = 0; i < 10; i++) k.at(-W - .3 + (w + .6) * i / 9, 14.38, .62, () => scroll(k, R, .2, '#bfa88b', '#80684f')); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.at(s * (W - .1), 14.2, -1.2 + i * 1.5, s * PI / 2, () => scroll(k, R.map(q => [q[0] * .75, q[1], q[2]]), .2, '#bfa88b', '#80684f'));
      // dragon crests at the corners
      if (!L) for (const s of [-1, 1]) k.at(s * (W + 1.5), 15.05, 3.2, s < 0 ? 0 : PI, () => { for (const [dx, h, n] of [[0, 1, 1], [.75, .75, 1], [1.45, .55, 1]]) k.at(dx, 0, 0, PI / 2, () => scroll(k, [[.5, -.05, .16], [.2, .16 * h, .16], [-.12, .42 * h, .13], [-.5, .5 * h, .09], [-.86, .36 * h, .03]], .09, '#c9974a', '#a9782f')); }); k.solid(true); }
  });
  k.light(-27.5, 0, 57, { r: 11, color: '#ffe0b0' });
}

/** black iron front on H Street beside the pavilion, with the Metro opening under it */
function hfront(k) {
  const L = k.lod, x = -49.2, z0 = 25.5, z1 = 41.6; face(k, [x, z0], [x, z1], W => { // along-wall coordinate u = z - 33.55
    const u = z => z - (z0 + z1) / 2, m0 = u(36.4), m1 = u(41.6), H = 10.4; const f = { mat: 'castiron', stone: '#34383c', trim: '#474c50', glassT: '#33424d', frame: '#1c1f22', h: H, mid: 4.4 };
    // three shop bays left of it
    const wL = m0 + W / 2; k.at(-W / 2 + wL / 2, 0, 0, () => hbay(k, wL, 3, f)); k.at((m0 + m1) / 2, 0, 0, () => { const w = m1 - m0; k.mat('castiron', '#34383c').box(w, .5, .5, 0, 4.1, .25); for (let i = 0; i < 3; i++) glass(k, -w / 2 + .4 + (w - .8) * i / 3, -w / 2 + .4 + (w - .8) * (i + 1) / 3, 4.6, 8.9, .06, i === 1, f.glassT); bars(k, -w / 2 + .4, w / 2 - .4, 4.6, 8.9, .06, 3, 2, .09, f.frame, .1); for (const s of [-1, 1]) k.mat('castiron', '#474c50').box(.5, 4.6, .4, s * (w / 2 - .25), 4.5, .2, 'b'); k.mat('castiron', '#34383c').box(w, 1.6, .45, 0, 8.8, .22, 'b'); });
    k.mat('castiron', '#4b5054').sweep([[.45, H - .9], [.6, H - .8], [.6, H - .55], [.95, H - .35], [1.0, H - .05], [.2, H]], [[-W / 2, 0], [W / 2, 0]], { closed: false }); if (!L) { k.solid(false); for (let i = 0; i < 26; i++) k.box(.22, .24, .3, -W / 2 + W * (i + .5) / 26, H - .62, .72, 'b'); k.solid(true); }
    // attic parapet with piers
    k.mat('castiron', '#54595c').box(W, .22, .3, 0, H + .95, .2); for (let i = 0; i <= 4; i++) k.box(.8, 1.3, .5, -W / 2 + .4 + (W - .8) * i / 4, H, .22); k.mat('castiron', '#3b4043').box(W, .95, .12, 0, H, .12);
    for (const v of [u(29.2), u(36.35)]) banner(k, v, 9.2, 1.0, '美國娛樂公司');
  });
  // return wall between the black front and the drum, and the podium roof
  face(k, [-49.2, 41.66], [-45.6, 41.66], W => { k.mat('castiron', '#34383c'); Q(k, -W / 2, W / 2, 3.7, 10.4); k.mat('paint', GRN).box(W, 1.0, .3, 0, 3.7, .15); glass(k, -W / 2 + .5, W / 2 - .3, 4.6, 8.8, .04, true, '#33424d'); bars(k, -W / 2 + .5, W / 2 - .3, 4.6, 8.8, .04, 2, 2, .1, '#1c1f22', .1); });
  k.mat('roof', '#b9b5ab').prism([[-49.2, 25.5], [-49.2, 41.6], [-46, 42], [-40, 47], [-34.4, 51.6], [-34.4, 25.5]], 10.2, 10.35, { walls: false });
  // the short red wall that ties the drum to the tan frame; under its green sign the way to the Metro is open
  face(k, [-38.2, 51.85], [-34.4, 51.85], W => { const e = W / 2; k.mat('paint', GRN).box(W, 1.7, .4, 0, 3.7, .2); if (!L) k.mat('paint', '#7d8a78').box(W, .12, .5, 0, 5.4, .25).box(W, .1, .5, 0, 3.64, .25); glass(k, -e, e, 5.4, 8.2, .02, true, '#5b7484'); bars(k, -e, e, 5.4, 8.2, .02, 2, 0, .12, '#cfc7a8', .1); k.mat('paint', GRN).box(W, .85, .16, 0, 8.2, .08); for (let i = 0; i < 3; i++) k.mat('paint', i % 2 ? RED2 : RED).box(W, .66, .2 + (i % 2) * .05, 0, 9.05 + i * .67, .1); k.mat('paint', TAN).box(W, .55, .9, 0, 11.06, .45); k.mat('paint', RED).box(.5, 11, .36, e - .25, 0, .2); });
}
/** the covered hall behind the pavilion where the escalators start. Its back walls stand on the edges of the podium; nobody has photographed them whole, so they are plain */
function hall(k) {
  const L = k.lod, x0 = -48.95, x1 = -34.6, z0 = 30.4, y1 = 4.12; k.mat('concrete', '#b9b1a0'); face(k, [x1, z0], [x1, 51.8], W => { Q(k, -W / 2, W / 2, -1.2, y1); if (!L) { for (const x of [-3, 5.2]) { k.mat('paint', '#4d3524').box(1.9, 2.7, .08, x, 0, .04, 'b'); k.mat('emissive', '#ffdca0').box(.22, .34, .16, x + 1.8, 2.1, .08); } } });
  k.mat('concrete', '#b9b1a0'); face(k, [x0, z0], [x1, z0], W => Q(k, -W / 2, W / 2, -1.2, y1)); face(k, [x0, 36.4], [x0, z0], W => Q(k, -W / 2, W / 2, -1.2, y1));
  k.mat('concrete', '#c9c2b2'); const c = (a, b, p, q, y) => k.quad([a, y, q], [a, y, p], [b, y, p], [b, y, q]); c(-49.2, x1, z0, 41.65, y1); c(-45.6, x1, 41.65, 51.8, y1 + .01);
  if (L < 2) { k.solid(false).mat('emissive', '#ffe9c4'); for (const z of [32, 35, 38]) for (const x of [-46, -41.5, -37]) k.box(.24, .02, .24, x, y1 - .03, z, 'u'); k.solid(true); }
  k.light(-42, 0, 33, { r: 9, color: '#ffe3b4' }); k.light(DX, 0, DZ, { r: 9, color: '#ffe3b4' });
}
/** black iron bays, two storeys, thin paired windows */
function hbay(k, w, n, f) { const L = k.lod, s = w / n; k.mat('castiron', f.stone).box(w, .6, .42, 0, 4.0, .21, 'b').box(w, 1.6, .45, 0, 8.8, .22, 'b'); for (let i = 0; i < n; i++) { const c = -w / 2 + s * (i + .5), a = c - s / 2 + .45, b = c + s / 2 - .45, m = (a + b) / 2; for (const [p, q] of [[a, m], [m, b]]) { glass(k, p, q, -.6, 4.0, .06, i !== 1, f.glassT); glass(k, p, q, 4.6, 8.8, .06, i === 0, f.glassT); } bars(k, a, b, .5, 4, .06, 2, 1, .1, f.frame, .1); bars(k, a, b, 4.6, 8.8, .06, 2, 2, .1, f.frame, .1); k.mat('castiron', f.stone).box(b - a, 1.1, .2, c, -.6, .1, 'b'); if (!L) { k.mat('castiron', f.trim).box(b - a - .3, .7, .05, c, 4.62, .11, 'b'); } }
  for (let i = 0; i <= n; i++) { const x = -w / 2 + s * i, e = i === 0 ? .22 : i === n ? -.22 : 0, W = e ? .45 : .9; k.mat('castiron', f.stone).box(W, 10, .36, x + e, 0, .18, 'b'); k.mat('castiron', f.trim).box(W * .62, 2.5, .48, x + e, 1.2, .24, 'b').box(W * .62, 3.4, .48, x + e, 4.9, .24, 'b').box(W + .06, .3, .56, x + e, 8.5, .28, 'b').box(W + .06, .24, .56, x + e, 3.8, .28, 'b').box(W + .06, 1.0, .52, x + e, -.2, .26, 'b'); } }

/** 616 H Street: tan brick shops with fret-carved frames either side of a great segmental arch and its patina canopy */
function east(k) {
  const L = k.lod; face(k, [-49.45, -43.1], [-49.6, -11.9], W => { k.at(0, 0, 0, () => {
    const o = -W / 2, BR = '#b3957b', ST = '#d6cfbf', FR = '#cfcac0'; const fret = (x0, x1, y0, y1, bottom = true, t = .34) => { k.mat('limestone', FR); const w = x1 - x0; k.box(t, y1 - y0 + 2 * t, .1, x0 - t / 2, y0 - t, .05, 'b').box(t, y1 - y0 + 2 * t, .1, x1 + t / 2, y0 - t, .05, 'b').box(w, t, .1, (x0 + x1) / 2, y1, .05, 'b'); if (bottom) k.box(w, t, .1, (x0 + x1) / 2, y0 - t, .05, 'b'); if (L) return; k.mat('paint', '#8d8778').solid(false); const key = (x, y) => { k.box(.17, .025, .012, x, y + .07, .108, 'b'); k.box(.025, .15, .012, x - .075, y - .06, .108, 'b'); k.box(.14, .025, .012, x + .01, y - .075, .108, 'b'); k.box(.025, .09, .012, x + .07, y - .06, .108, 'b'); }; const c = max(1, round((y1 - y0 + t) / .26)), q = max(1, round((w + 2 * t) / .26)); for (let i = 0; i <= c; i++) { const y = y0 - t / 2 + (y1 - y0 + t) * i / c; key(x0 - t / 2, y); key(x1 + t / 2, y); } for (let i = 1; i < q; i++) { const x = x0 - t / 2 + (w + t) * i / q; key(x, y1 + t / 2); if (bottom) key(x, y0 - t / 2); } k.solid(true); };
    const brick = (x0, x1, H, open, wins) => { k.at((x0 + x1) / 2, -1.5, 0, () => { const c = (x0 + x1) / 2; k.mat('brick', BR); k.wall(x1 - x0, H + 1.5, [{ x: (open[0] + open[1]) / 2 - c, y: 1.5, w: open[1] - open[0], h: open[2], reveal: .5, fill: 'void' }, ...wins.map(([a, b]) => ({ x: (a + b) / 2 - c, y: 7.1, w: b - a, h: 2, reveal: .25, tint: '#5c6f78', mull: [1, 2], frame: { mat: 'paint', tint: '#6d6a63', w: .08 } }))]); }); fret(open[0], open[1], 0, open[2], false, .42); for (const [a, b] of wins) fret(a, b, 5.6, 7.6); k.mat('limestone', ST).sweep([[.02, H - .75], [.12, H - .7], [.12, H - .4], [.4, H - .12], [.44, H + .1], [-.1, H + .16]], [[x0, 0], [x1, 0]], { closed: false }); };
    const a = o + 11.6, b = o + 24.8, H = 9.1; brick(o, a, H, [o + 1.4, a - 1.1, 5.0], [[o + 1.5, o + 3.1], [o + 5.1, o + 6.7], [o + 8.6, o + 10.1]]); brick(b, W / 2, H - .4, [b + .6, W / 2 - .7, 4.6], [[b + .7, b + 1.8], [b + 4.4, b + 5.5]]);
    // Kura's glass
    { const p = o + 1.4, q = a - 1.1; for (let i = 0; i < 5; i++) { const x0 = p + (q - p) * i / 5, x1 = p + (q - p) * (i + 1) / 5; glass(k, x0, x1, -.6, 3.1, -.5, i !== 3, '#5b6f78'); k.mat('paint', '#a8a690'); Q(k, x0, x1, 3.1, 5, -.5); } bars(k, p, q, 0, 3.1, -.5, 5, 1, .1, '#c7c8c4', .1); bars(k, p, q, 3.1, 5, -.5, 5, 0, .1, '#c7c8c4', .1); k.mat('paint', '#5a5f61').box(q - p, .62, .16, (p + q) / 2, 2.65, -.38); k.at((p + q) / 2 + .2, 2.96, -.27, () => k.text('KURA SUSHI', { size: .4, color: '#f4f4f0', font: 'Arial, sans-serif', weight: 800, spacing: .02, emissive: .8 })); }
    // loading dock behind a grille
    { const p = b + .6, q = W / 2 - .7; k.mat('paint', '#5f625f'); Q(k, p, q, -.6, 4.6, -.5); if (!L) { k.mat('paint', '#8f928d'); for (let i = 0; i <= 8; i++) k.box(.05, 4.6, .05, p + (q - p) * i / 8, 0, -.46, 'b'); for (let j = 1; j < 8; j++) k.box(q - p, .05, .05, (p + q) / 2, j * .57, -.45, 'b'); } }
    // the arch
    const c = (a + b) / 2, w = b - a, aw = w - 2.4, ys = 5.6, rise = 2.3, AH = 10.1; k.at(c, 0, 0, () => { k.mat('limestone', ST); const R = (aw * aw / 4 + rise * rise) / (2 * rise), cy = ys + rise - R, th = Math.asin(aw / 2 / R), n = L ? 6 : 13, zf = .5; const p = (t, r) => [r * sin(t), cy + r * cos(t)];
      for (const s of [-1, 1]) { k.box(1.2, ys + 1, zf, s * (w / 2 - .6), -1, zf / 2, 'b'); k.quad(s > 0 ? [aw / 2, -1, -.6] : [-aw / 2, -1, zf], s > 0 ? [aw / 2, -1, zf] : [-aw / 2, -1, -.6], s > 0 ? [aw / 2, ys, zf] : [-aw / 2, ys, -.6], s > 0 ? [aw / 2, ys, -.6] : [-aw / 2, ys, zf]); }
      for (let i = 0; i < n; i++) { const t0 = -th + 2 * th * i / n, t1 = -th + 2 * th * (i + 1) / n, A = p(t0, R), B = p(t1, R), x0 = i ? A[0] : -w / 2, x1 = i < n - 1 ? B[0] : w / 2; k.mat('limestone', i % 2 ? ST : '#cdc6b5'); if (!i) k.quad([-w / 2, ys, zf], [A[0], ys, zf], [A[0], AH, zf], [-w / 2, AH, zf]); if (i === n - 1) k.quad([B[0], ys, zf], [w / 2, ys, zf], [w / 2, AH, zf], [B[0], AH, zf]); k.quad([A[0], A[1], zf], [B[0], B[1], zf], [B[0] * 1.0, AH, zf], [A[0], AH, zf]); k.mat('limestone', '#b8b09f').quad([A[0], A[1], -.6], [B[0], B[1], -.6], [B[0], B[1], zf], [A[0], A[1], zf]); if (!L) { const C = p(t0, R + .35), D = p(t1, R + .35); k.mat('limestone', '#dfd9cb').quad([A[0], A[1], zf + .07], [B[0], B[1], zf + .07], [D[0], D[1], zf + .07], [C[0], C[1], zf + .07]); k.quad([C[0], C[1], zf + .07], [D[0], D[1], zf + .07], [D[0], D[1], zf], [C[0], C[1], zf]); if (i) { const E = p(t0 * 1.12, R + 2.1); k.mat('paint', '#8c8474'); k.quad([C[0] - .02, C[1], zf + .02], [C[0] + .02, C[1], zf + .02], [E[0] + .02, min(E[1], AH - .4), zf + .02], [E[0] - .02, min(E[1], AH - .4), zf + .02]); } }
        glass(k, A[0], B[0], ys, max(ys + .02, min(A[1], B[1])), -.58, i % 3 === 1, '#3e5262'); { const lo = min(A[1], B[1]), hi = max(A[1], B[1]); k.mat('glass', '#3e5262'); const left = A[1] > B[1]; k.tri([A[0], lo, -.58], [B[0], lo, -.58], left ? [A[0], hi, -.58] : [B[0], hi, -.58], pane(false).slice(0, 3)); } if (!L && i) k.mat('paint', '#d3d3cd').box(.08, max(.1, A[1] - ys), .1, A[0], ys, -.52, 'b'); }
      k.mat('paint', '#d3d3cd').box(aw, .12, .12, 0, ys, -.52).box(aw * .93, .08, .1, 0, ys + 1.0, -.52); k.mat('paint', '#8a8b88').box(aw, 1.5, .1, 0, 4.1, -.55);
      for (let i = 0; i < 6; i++) glass(k, -aw / 2 + aw * i / 6, -aw / 2 + aw * (i + 1) / 6, -.6, 3.3, -.58, i % 4 !== 0, '#3b4d55'); bars(k, -aw / 2, aw / 2, 0, 3.3, -.58, 8, 1, .09, '#2f3436', .1); for (const x of [-1.9, 1.9]) k.mat('granite', '#8b857b').at(x, -.5, .3, () => k.cylinder(.32, 3.9, { seg: 20 }));
      // bowed copper canopy with the number, two coin discs over it
      const N = 14, sg = 1.7, r = (aw * aw / 4 + sg * sg) / (2 * sg), t = Math.asin(aw / 2 / r), P = Array.from({ length: N + 1 }, (_, i) => { const q = -t + 2 * t * i / N; return [r * sin(q), .3 + sg - r + r * cos(q)]; }); k.mat('paint', '#6d918a').prism(P, 3.3, 4.15, { bottom: true }); k.mat('paint', '#8aaba3').sweep([[0, 3.3], [.12, 3.32], [.12, 3.46], [0, 3.5]], P, { closed: false }).sweep([[0, 3.98], [.1, 4.0], [.16, 4.2], [-.2, 4.22]], P, { closed: false }); if (!L) { k.mat('copper', '#5f8a80').solid(false); for (let i = 1; i < N; i++) k.box(.03, .5, .04, P[i][0], 3.49, P[i][1] + .02); for (const x of [-2.2, 2.2]) k.at(x, 4.95, -.42, () => { k.rotX(PI / 2); k.mat('copper', '#6f9c92').lathe([[.14, 0], [.14, .12], [.5, .14], [.58, .1], [.58, 0]].reverse(), { seg: 24 }); }); k.solid(true); }
      k.at(0, 3.74, .3 + sg + .1, () => k.text('616', { size: .5, color: '#d8c27a', weight: 700, spacing: .04, emissive: .4 }));
      k.mat('limestone', ST).box(w, .4, .5, 0, AH - .4, .25, 'b').sweep([[.5, AH - .4], [.62, AH - .34], [.62, AH - .1], [.95, AH + .2], [1.0, AH + .42], [-.1, AH + .5]], [[-w / 2 - .1, 0], [w / 2 + .1, 0]], { closed: false }); for (const s of [-1, 1]) stack(k, s * (w / 2 - .6), 3.4, .68, 5); });
    banner(k, b + 3.1, 8.0, 1.0, '美京中國文化中心', { w: .42, size: .2, bg: '#5a1c26', color: '#efe3c8' });
  }); });
  k.light(-53, 0, -25, { r: 12 }); k.light(-52, 0, -37, { r: 9 });
}

/** Clyde's: a dark green round pavilion at the south end, wood windows, gilt letters, cinema signs on its roof */
function clydes(k) {
  const L = k.lod, X = 45.8, Z = 47.4, a0 = A(-60), a1 = A(150), F = { a0, a1, seg: 120 }; k.at(X, 0, Z, () => {
    k.mat('paint', DGREEN).lathe([[7.3, -1], [7.3, .9], [7.1, .95], [7.1, 9.4]], F); const n = 12; for (let i = 0; i < n; i++) { const c = a0 + (a1 - a0) * (i + .5) / n; k.at(0, 0, 0, c, () => { const z = 7.13, hw = .82; glass(k, -hw, hw, 1.05, 3.6, z, i % 4 !== 2, '#4a5558'); glass(k, -hw, hw, 5.7, 8.7, z, i % 3 === 0, '#566a7a'); bars(k, -hw - .1, hw + .1, .98, 3.7, z, 2, 2, .13, '#7b4820', .1); bars(k, -hw - .1, hw + .1, 5.6, 8.8, z, 2, 2, .13, '#8a5426', .1); }); if (L < 2) k.at(0, 0, 0, a0 + (a1 - a0) * i / n, () => k.mat('paint', '#2a3634').box(.42, 9.2, .3, 0, 0, 7.2)); }
    // wide black cornice
    k.mat('paint', '#1a2120').lathe([[7.1, 9.0], [7.6, 9.05], [9.0, 9.5]], F); k.mat('paint', '#3a4442').lathe([[9.0, 9.5], [9.3, 9.6], [9.35, 10.0], [9.55, 10.15], [9.55, 10.5], [9.3, 10.6], [6, 10.85]], F); if (L < 2) { k.solid(false); for (let i = 0; i <= n; i += 1) k.at(0, 9.35, 7.0, a0 + (a1 - a0) * i / n, () => {}); for (let i = 0; i <= n; i++) k.at(0, 0, 0, a0 + (a1 - a0) * i / n, () => k.at(0, 9.35, 7.2, () => scroll(k, [[.1, -1.3, .14], [.25, -.8, .12], [.7, -.35, .12], [1.5, 0, .1]], .2, '#2d3836'))); k.solid(true); }
    // iron balcony and glazed canopy
    k.mat('paint', '#1f2827').lathe([[7.2, 5.0], [8.0, 5.0], [8.0, 5.2], [7.2, 5.2]], F); if (!L) { k.mat('iron').solid(false); k.lathe([[7.92, 6.1], [7.98, 6.1], [7.98, 6.17], [7.92, 6.17]], F); for (let i = 0; i <= 150; i++) k.at(0, 0, 0, a0 + (a1 - a0) * i / 150, () => k.box(.03, .95, .03, 0, 5.2, 7.95, 'ud')); k.solid(true); }
    k.mat('paint', '#252e2d').lathe([[7.2, 3.95], [9.4, 3.75], [9.5, 3.75], [9.5, 4.0], [7.2, 4.25]], F); if (!L) for (let i = 0; i <= 24; i++) k.at(0, 0, 0, a0 + (a1 - a0) * i / 24, () => k.mat('iron').box(.08, .1, 2.2, 0, 3.66, 8.4));
    const T = "CLYDE'S"; [...T].forEach((c, i) => k.at(0, 4.5, 0, A(18 + (i - 3) * 9.5 + (i > 5 ? -4 : 0)), () => k.at(0, 0, 9.42, () => k.text(c, { size: .85, color: GOLDL, weight: 700, spacing: 0, emissive: .7 }))));
    k.mat('roof', '#8f8b82').lathe([[6, 10.84], [5.6, 10.86]], F);
    // cinema signs: a board over the street and a stepped vertical blade
    for (const [ang, s] of [[-28, 1], [62, 1]]) k.at(0, 10.7, 0, A(ang), () => k.at(0, 0, 8.3, () => { k.mat('iron'); for (const x of [-1.7, 1.7]) k.box(.14, 1.2, .14, x, 0, -.1).limb([x, 0, -1.6], [x, 2.6, -.1], .05, .05, 6); k.mat('paint', '#c9ccd0').box(4.2, .95, .34, 0, .7, 0); k.mat('paint', '#17191c').box(4.2, 2.3, .4, 0, 1.65, 0); k.mat('emissive', '#24408f'); Q(k, -1.95, 1.95, 1.8, 3.8, .23); k.mat('emissive', '#3b7fc4'); Q(k, -1.95, 1.95, 2.3, 2.9, .25); k.mat('paint', '#d5d7da').box(4.4, 1.7, .36, 0, 3.95, 0); k.at(0, 1.18, .19, () => k.text('皇家電影院', { size: .5, color: '#2a3140', font: '"PingFang TC","Noto Sans TC",sans-serif', weight: 500 })); k.at(0, 5.12, .2, () => k.text('REGAL', { size: .5, color: '#c4202b', font: 'Arial, sans-serif', weight: 800, spacing: .04, emissive: 1.2 })); k.at(0, 4.42, .2, () => k.text('CINEMAS', { size: .42, color: '#c4202b', font: 'Arial, sans-serif', weight: 800, spacing: .04, emissive: 1.2 })); k.mat('paint', '#a81f29').at(0, 6.1, -.15, () => { k.rotX(PI / 2); k.cylinder(.62, .3, { seg: 24 }); }); k.at(0, 6.1, .18, () => k.text('14', { size: .5, color: '#f4f2ea', font: 'Arial, sans-serif', weight: 800, spacing: 0, emissive: 1 })); }));
    k.at(0, 10.9, 0, A(12), () => k.at(0, 0, 8.6, () => { k.mat('iron').box(.18, 6.6, .18, 0, -.2, -.3); [...'REGAL'].forEach((c, i) => k.at(0, 5.7 - i * 1.2, i * -.06, () => { k.mat('paint', i % 2 ? '#dfe1e3' : '#e8e9ea').box(1.15, 1.12, .46, 0, -.56, 0); k.mat('paint', '#2c4d92').box(.1, 1.12, .5, .6, -.56, 0); for (const s of [1, -1]) k.at(0, 0, s * .27, s > 0 ? 0 : PI, () => k.text(c, { size: .8, color: '#c4202b', font: 'Arial, sans-serif', weight: 800, spacing: 0, emissive: 1.3 })); })); }));
  });
  k.light(X + 4, 0, Z + 9, { r: 13, color: '#ffd9a0' }); k.light(X + 9.5, 0, Z - 3, { r: 11 });
}

function retail(k) {
  // pale iron-front arcade, plainer grey bays, then limestone shops down to Clyde's
  k.at(-7.05, 0, 53.4, () => shopfront(k, 27.1, 6, { arch: true, pair: true, stone: '#aeaea6', trim: '#c6c6bd', glassT: '#6f8894', h: 12.2, rooms: ['shop', 'shop', 'cafe', 'shop', 'cafe', 'shop'] }));
  k.at(13.5, 0, 53.4, () => shopfront(k, 14, 3, { stone: '#73777a', trim: '#8b8f91', glassT: '#4b606e', h: 12, rooms: ['cafe', 'shop', 'cafe'], awn: { at: [0, 2], tint: '#2b3b3a' } }));
  k.at(30.6, 0, 53.4, () => shopfront(k, 20.2, 4, { stone: '#aca08b', trim: '#bdb29e', mat: 'limestone', glassT: '#56686f', h: 11.6, rooms: ['shop', 'cafe', 'bar', 'bar'], awn: { at: [0, 1, 2], tint: '#6d2128' } }));
  if (k.lod < 2) { k.mat('paint', '#2b3030').box(6, .16, 2.4, -17.3, 4.6, 1.7); if (!k.lod) for (const x of [-19.9, -14.7]) k.mat('iron').limb([x, 5.9, .7], [x, 4.76, 2.7], .03, .03, 6); }
  for (const x of [-13, -3, 9, 18, 28, 36]) k.light(x, 0, 56.5, { r: 9, color: '#ffdcaa', s: .9 });
  // the passage to the arena: cinema doors under a small marquee, plain glass beyond
  face(k, [48.2, 40.2], [48.2, 14.6], W => { shopfront(k, W, 6, { stone: '#8e867a', trim: '#a59c8e', mat: 'limestone', glassT: '#4b606e', h: 9.35, mid: 4.6, z: .4 }); k.mat('paint', '#24282b').box(9.4, .9, 1.9, -4.2, 3.9, 1.2); k.mat('emissive', '#d9c08a').box(9, .05, 1.6, -4.2, 3.84, 1.2, 'u'); k.at(-4.2, 4.36, 2.18, () => k.text('REGAL CINEMAS', { size: .5, color: '#e8e4da', font: 'Arial, sans-serif', weight: 800, emissive: .9 })); });
  k.light(51, 0, 32, { r: 10 });
  // ground floor of the middle wing on H Street
  face(k, [-49.6, 12.4], [-49.6, 25.5], W => shopfront(k, W, 3, { stone: '#8e867a', trim: '#a59c8e', mat: 'limestone', glassT: '#4b606e', h: 9.35, mid: 4.4, z: .4, rooms: ['cafe', 'shop', 'cafe'] }));
  k.light(-53, 0, 19, { r: 10 }); k.light(-53, 0, 31, { r: 10 });
}

export function build(k) {
  PN = 0; const L = k.lod;
  if (L === 2) { // far away: massing, window grid and the coloured parts
    k.mat('precast', CREAM[1]).prism(HR, -1.5, TOP, { top: false }); for (const g of [...G0, 30.55]) k.mat('glass', '#41557c').sweep([[.05, g + .4], [.05, g + 4.2]], HR);
    const P = [[-32, 53.4], [22, 53.4]]; k.mat('precast', CREAM[2]); for (let x = -30.3; x < 42; x += 4.1) k.box(2.1, 22, .2, x, 14.6, 53.42, 'udb'); for (let z = 31.5; z < 52; z += 3.8) k.box(.2, 22, 1.9, -34.45, 10.6, z, 'udr'); for (let z = -40; z < -13; z += 4) k.box(.2, 22, 1.9, -49.6, 10, z, 'udr');
    k.mat('paint', PATINA).sweep([[0, TOP], [2.1, TOP + .15], [2.2, TOP + .7], [0, TOP + 1.05]], HR); k.mat('roof', '#cfcdc6').prism(HR, TOP + .5, TOP + .9, { walls: false, holes: [COURT] }); k.mat('precast', CREAM[2]).prism(COURT, 21, TOP + .9, { top: false }); k.mat('hedge').prism(COURT, 21, 21.5, { walls: false });
    k.mat('paint', '#c9c4b8').box(43.8, 5.3, 54, 12.4, 37, -17.8).box(18.9, 5.2, 19, -19, 37, -27).box(15, 3.2, 6.8, 22.8, 37, 41.9).box(15, 3.2, 6.8, -7, 37, 41.9);
    bay(k); drum(k); k.mat('castiron', '#34383c').prism([[-49.2, 25.5], [-49.2, 41.6], [-34.4, 51.8], [-34.4, 25.5]], 4.1, 10.4); k.mat('paint', TAN).box(17.6, .5, 5, -27.5, 14.1, 54.2); k.mat('paint', '#8f8f89').box(47, 12, .8, .5, 0, 53.6); k.mat('paint', DGREEN).at(45.8, 0, 47.4, () => k.lathe([[7.2, -1], [7.2, 9.2], [9.4, 9.8], [9.4, 10.5], [5, 10.9]], { a0: A(-60), a1: A(150), seg: 60 })); k.mat('brick', '#c09a74').box(.5, 9.4, 31, -49.7, 0, -27.5);
    return; }
  block(k); bay(k); drum(k); hall(k); hfront(k); toms(k); retail(k); east(k); clydes(k);
}
