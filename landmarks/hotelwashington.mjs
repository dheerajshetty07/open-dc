import { Kit } from '../src/kit/kit.mjs';
export const meta = {
  name: 'Hotel Washington', x: 177, z: -800.5, front: 270, glow: 0.4, lod: [190, 700],
  replaces: ['b1592'],
  info: 'The 1917 Hotel Washington by Carrere and Hastings (now the W), with a red-and-cream sgraffito frieze and a rooftop bar looking over the White House.'
};
const STONE = '#d2cab8', ST2 = '#ddd6c6', BRICK = '#a58a68', RED = '#9c5646', CREAM = '#e4dac6', AWN = '#a4453c';
const edges = (p, fn) => { const q = Kit.ccw(p); q.forEach((a, i) => { const b = q[(i + 1) % q.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); fn(l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx)); }); };

export function build(k) {
  const L = k.lod;
  const disc = (x, y, r, z, n = 10) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; k.tri([x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z]); } };
  // sgraffito panel: cream scrollwork scratched into red plaster
  const panel = (x, y, w, h) => {
    k.mat('paint', RED).box(w, h, .05, x, y, .025, 'b');
    if (L) return;
    k.mat('paint', CREAM); const cy = y + h / 2, r = Math.min(w, h) * .33;
    disc(x, cy, r, .056); k.mat('paint', RED); disc(x, cy, r * .66, .06); k.mat('paint', CREAM); disc(x, cy, r * .32, .064, 8);
    for (const s of [-1, 1]) { const e = x + s * (w / 2 - .08), m = x + s * (r + .05); if (w > h * .9) { const t = [[m, cy, .056], [(m + e) / 2, cy + h * .34, .056], [e, cy, .056], [(m + e) / 2, cy - h * .34, .056]]; if (s > 0) k.poly([t[0], t[3], t[2], t[1]]); else k.poly(t); disc((m + e) / 2, cy, h * .1, .062, 6); k.mat('paint', CREAM); } }
    k.box(w - .1, .07, .02, x, y + .08, .055, 'b'); k.box(w - .1, .07, .02, x, y + h - .15, .055, 'b');
  };
  const awning = (x, y, w, rise, out) => { // striped canvas hood over a window
    const n = L ? 3 : 8;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI, p = a => [x - Math.cos(a) * w / 2, y + Math.sin(a) * rise * .35, out], q = a => [x - Math.cos(a) * w / 2, y + .35 + Math.sin(a) * rise, .04];
      k.mat('cloth', i % 2 ? CREAM : AWN); k.quad(p(a0), p(a1), q(a1), q(a0)); k.quad(p(a0), q(a0), q(a1), p(a1));
      k.quad([p(a0)[0], p(a0)[1] - .28, out], [p(a1)[0], p(a1)[1] - .28, out], p(a1), p(a0));
    }
  };
  const facade = (l, { rich = true, door = false } = {}) => {
    const n = l < 2.6 ? 0 : Math.max(1, Math.round((l - 3.2) / 4.1)), s = (l - 3.2) / Math.max(1, n), X = i => (i - (n - 1) / 2) * s, mid = Math.round((n - 1) / 2);
    const base = [], up = [], mull = L ? [1, 2] : [2, 3], frame = { mat: 'paint', tint: '#2d2a26', w: .08 };
    for (let i = 0; i < n; i++) {
      const big = rich && (i - mid) % 2 === 0, isDoor = door && i === mid;
      base.push(isDoor ? { x: X(i), y: .1, w: 3.0, h: 7.2, arch: true, fill: 'door', reveal: .6 } : big ? { x: X(i), y: .9, w: 2.5, h: 4.9, arch: true, mull: L ? [2, 2] : [4, 4], frame, reveal: .45 } : { x: X(i), y: 1.0, w: 1.6, h: 2.9, mull, frame });
      for (const y of [6.7, 10.4]) if (!(isDoor && y < 8)) base.push({ x: X(i), y, w: 1.55, h: 2.35, mull, frame });
      for (let f = 0; f < 6; f++) up.push({ x: X(i), y: 1.0 + f * 3.6, w: 1.6, h: 2.25, mull, frame, reveal: .28 });
    }
    if (L === 2) { k.mat('limestone', STONE).wall(l, 13.6, []); k.at(0, 13.6, 0, () => k.mat('brick', BRICK).wall(l, 23.4, [])); for (let i = 0; i < n; i++) { k.mat('glass', '#46525a').box(1.5, 33, .04, X(i), 1.5, .03, 'bud'); } k.mat('paint', RED).box(l - 3, 3, .05, 0, 31.5, .03, 'bud'); return; }
    k.mat('rusticated', STONE).wall(l, 13.6, base);
    k.at(0, 13.6, 0, () => k.mat('brick', BRICK).wall(l, 23.4, up));
    // stone corner pavilions
    if (l > 7) for (const s2 of [-1, 1]) { k.mat('limestone', STONE).box(1.35, 23.0, .14, s2 * (l / 2 - .7), 13.9, .07, 'b'); }
    k.solid(false);
    for (let i = 0; i < n; i++) {
      const x = X(i), isDoor = door && i === mid;
      k.mat('limestone', ST2);
      if (!isDoor) { if ((i - mid) % 2 === 0 && rich) { k.box(.5, .7, .22, x, 5.55, .11, 'b'); awning(x, 3.6, 2.7, 1.9, 1.0); } else if (rich) { awning(x, 3.45, 1.9, .25, .8); } }
      for (let f = 0; f < 6; f++) {
        const y = 13.6 + 1.0 + f * 3.6; k.mat('limestone', ST2).box(1.95, .15, .22, x, y - .15, .11, 'b'); if (L === 0) k.box(1.9, .2, .09, x, y + 2.25, .045, 'b');
        if (!rich) continue;
        if (f === 5) { k.mat('paint', CREAM); for (const d of [-1, 1]) k.box(.14, 2.5, .05, x + d * .9, y - .12, .03, 'b'); }
        else if (f === 3 || f === 4) { panel(x, y + 2.47, 1.95, .9); if (L === 0 && f === 3) { k.mat('paint', RED); for (const d of [-1, 1]) k.box(.2, 2.25, .03, x + d * .92, y, .018, 'b'); } }
      }
      if (rich) { panel(x, 16.9 - .05, 1.8, .75); }
    }
    // the great frieze between the top-floor windows
    if (rich && n > 1) { const y = 13.6 + 1.0 + 5 * 3.6 - .2; for (let i = 0; i <= n; i++) { const a = i === 0 ? -l / 2 + 1.5 : X(i - 1) + .98, b = i === n ? l / 2 - 1.5 : X(i) - .98; if (b - a > .4) panel((a + b) / 2, y, b - a, 2.75); } k.mat('paint', RED).box(l - 3, .34, .06, 0, y + 2.75, .03, 'b'); }
    k.solid(true);
  };
  const O = [[-58.7, -18.6], [-58.7, 22.6], [-2.2, 22.6], [6.5, -.9], [-11.3, -6.8], [-15.1, 3.9], [-20.3, 3.6], [-20.3, -4], [-17.7, -9.3], [-33.5, -10], [-33.6, .6], [-40.9, -1.1], [-40.9, -18.6]];
  edges(O, (l, x, z, a) => {
    const front = z > 22, south = x > -2 && z > 0, north = x < -58;
    k.at(x, 0, z, a, () => facade(l, { rich: front || south || north, door: front }));
  });
  k.mat('limestone', ST2);
  k.sweep([[0, -1.5], [.25, -1.5], [.25, .9], [0, 1.0]], O);
  k.sweep([[0, 6.05], [.18, 6.1], [.18, 6.4], [0, 6.45]], O);
  k.sweep([[0, 13.3], [.2, 13.45], [.6, 13.75], [.6, 14.1], [0, 14.2]], O);
  k.sweep([[0, 24.9], [.16, 24.95], [.16, 25.2], [0, 25.25]], O);
  k.sweep([[0, 35.3], [.25, 35.5], [.45, 35.9], [1.35, 36.5], [1.4, 37.15], [.1, 37.4], [0, 37.4]], O);
  if (L === 0) edges(O, (l, x, z, a) => k.at(x, 0, z, a, () => { k.solid(false); const n = Math.floor(l / .95); for (let i = 0; i < n; i++) k.box(.28, .65, 1.0, (i - (n - 1) / 2) * l / n, 35.75, .6, 'b'); k.solid(true); }));
  // parapet storey, roof, lamps
  edges(O, (l, x, z, a) => k.at(x, 37, z, a, () => { const n = Math.floor((l - 2) / 4.1), o = []; if (L < 2) for (let i = 0; i < n; i++) o.push({ x: (i - (n - 1) / 2) * (l - 3.2) / n, y: .9, w: 1.5, h: 1.0, fill: 'dark', reveal: .25 }); k.mat('brick', '#b09673').wall(l, 2.9, o); }));
  k.mat('limestone', ST2).sweep([[0, 39.7], [.4, 39.9], [.4, 40.2], [-.3, 40.35]], O);
  k.mat('roof', '#b3aa99').prism(O, 39.8, 39.95, { walls: false });
  if (L < 2) { edges(O, (l, x, z, a) => k.at(x, 0, z, a, () => { const n = Math.round(l / 4.1); k.solid(false); for (let i = 0; i < n; i++) { const px = (i - (n - 1) / 2) * l / n; k.mat('iron').box(.07, .8, .07, px, 40.3, .1); k.mat('emissive', '#fff0cc').ellipsoid(.22, .26, .22, { x: px, y: 41.35, z: .1, seg: 8 }); } k.solid(true); })); }
  // glazed rooftop restaurant and terrace with striped awning
  const pent = (w, d, x, z) => k.at(x, 39.9, z, () => {
    k.sides(w, d, (i, l) => { const n = Math.max(1, Math.round(l / 2.6)), o = []; if (L < 2) for (let j = 0; j < n; j++) o.push({ x: (j - (n - 1) / 2) * l / n, y: .4, w: l / n - .5, h: 2.7, mull: [2, 2], reveal: .15, frame: { mat: 'paint', tint: '#3a3c3e', w: .08 } }); k.mat('limestone', STONE).wall(l, 4, o); });
    k.mat('limestone', ST2).sweep([[0, 3.6], [.45, 3.8], [.45, 4.15], [-.2, 4.25]], Kit.rect(w, d)); k.mat('roof').box(w - .2, .1, d - .2, 0, 3.98, 0, 'd');
  });
  pent(19, 14, -48, 4); pent(13, 15, -27.5, 3.5); pent(9, 12, -13, 9);
  if (L < 2) {
    for (let i = 0; i < 24; i++) { k.mat('cloth', i % 2 ? CREAM : AWN); const x = -36 + i; k.quad([x, 42.5, 20.6], [x + 1, 42.5, 20.6], [x + 1, 43.2, 16.5], [x, 43.2, 16.5]); k.quad([x, 43.2, 16.5], [x + 1, 43.2, 16.5], [x + 1, 42.5, 20.6], [x, 42.5, 20.6]); k.quad([x, 42.15, 20.6], [x + 1, 42.15, 20.6], [x + 1, 42.5, 20.6], [x, 42.5, 20.6]); }
    k.mat('iron'); for (let x = -36; x <= -12; x += 4) { k.box(.1, 2.6, .1, x, 39.9, 20.4); k.box(.1, 3.3, .1, x, 39.9, 16.6); }
    k.mat('paint', '#8c8d88'); for (const [x, z] of [[-52, -12], [-46, -10], [-50, 14]]) k.box(4, 1.8, 3, x, 39.9, z);
  }
  // 15th Street entrance: iron marquee, four columns, lion keystone, flags
  const bays = Math.round((56.5 - 3.2) / 4.1), dx = -30.45 + (bays % 2 ? 0 : (56.5 - 3.2) / bays / 2);
  k.at(dx, 0, 22.6, () => {
    k.mat('castiron', '#cfc9ba'); for (const x of [-2.4, -1.85, 1.85, 2.4]) k.at(x, 0, .9, () => k.column({ h: 3.9, r: .19, order: 'tuscan' }));
    k.mat('limestone', ST2).box(5.6, .45, 1.5, 0, 3.9, .75);
    k.mat('iron', '#1b1a18').box(8.4, .75, 2.9, 0, 4.4, 1.45); k.mat('gold').box(8.5, .1, 3.0, 0, 5.15, 1.45);
    if (L < 2) { k.at(0, 4.55, 2.93, () => k.text('HOTEL  WASHINGTON', { size: .4, color: '#e0b852' })); for (let i = 0; i <= 28; i++) k.mat('gold').ellipsoid(.06, .12, .06, { x: -4.2 + i * .3, y: 5.38, z: 2.9, seg: 6 });
      k.mat('iron'); for (const s of [-1, 1]) k.tube([[s * 3.8, 5.2, 2.6], [s * 2.6, 8.4, .1]], .035, 5);
      k.mat('limestone', ST2); k.ellipsoid(.42, .55, .3, { y: 8.1, z: .22, seg: 12 }); k.ellipsoid(.24, .18, .22, { y: 7.95, z: .5, seg: 8 });
      for (const x of [-12, 12]) { k.mat('iron').tube([[x, 13.4, .2], [x, 15.6, 2.4]], .05, 6); k.mat('cloth', '#b22234').quad([x, 15.5, 2.3], [x, 13.9, 1.5], [x, 12.6, 1.5], [x, 13.9, 2.3]); k.quad([x, 13.9, 2.3], [x, 12.6, 1.5], [x, 13.9, 1.5], [x, 15.5, 2.3]); }
      k.mat('iron').fence([[-29, 1.6], [-5, 1.6]], { h: 1.1 }); k.fence([[5, 1.6], [29, 1.6]], { h: 1.1 }); }
    k.light(0, 0, 4, { r: 14 });
  });
  for (const x of [-50, -12]) k.light(x, 0, 26, { r: 12, s: .6 });
}
