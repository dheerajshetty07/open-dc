import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Robert A. Taft Memorial and Carillon', lon: -77.010970, lat: 38.892727, front: 270, glow: .5, replaces: ['b1860'], lod: [200, 900],
  clear: [[-12, -10], [-12, 14], [12, 14], [12, -10]], info: 'A 100-foot Tennessee marble bell tower with 27 bells and a bronze statue of Senator Robert A. Taft of Ohio, dedicated in 1959.' };
const M = '#d8d2c6', R = '#8d6158';
export function build(k) {
  const L = k.lod, W = 10, D = 3.6, H = 30.5, y0 = 1.9, yb = 24.4, yt = 29.4;
  k.push().move(0, 1.0, 0);
  // red granite base course
  k.mat('granite', R).box(W + .5, y0 + .5, D + .5, 0, -.5, 0);
  // recessed core, then fluted marble skins
  k.mat('marble', M).box(W - .04, yb - y0, D - .4, 0, y0, 0, 'd');
  const sw = .62, sp = 1.24, xs = [-3, -2, -1, 0, 1, 2, 3].map(i => i * sp);
  const face = front => {
    const o = [];
    if (L < 2) for (let i = 0; i < 7; i++) {
      const mid = front && i >= 2 && i <= 4, a = mid ? 11.2 - y0 : .7, b = yb - y0 - .5;
      o.push({ x: xs[i] - .19, y: a, w: .2, h: b - a, fill: 'void', reveal: .2 }, { x: xs[i] + .19, y: a, w: .2, h: b - a, fill: 'void', reveal: .2 });
    }
    if (front && L < 2) o.push({ x: 0, y: 1.3, w: 2.9, h: 7.4, fill: (k, q) => { k.mat('marble', '#d3cdc1').quad([-1.45, 0, .1], [1.45, 0, .1], [1.45, 7.4, .1], [-1.45, 7.4, .1]); }, reveal: .18 });
    k.mat('marble', M).wall(W, yb - y0, o, { t: .2, ends: true, top: true });
  };
  k.at(0, y0, D / 2, () => face(true));
  k.at(0, y0, -D / 2, Math.PI, () => face(false));
  // inscription
  if (L === 0) {
    const t = (s, y, z = .095) => k.at(0, y, D / 2 - z + .012, () => k.text(s, { size: z === 0 ? .2 : .13, color: '#6d665a', weight: 600, spacing: .02 }));
    k.at(0, 0, 0, () => { k.at(0, 8.75, D / 2 - .07, () => k.text('ROBERT ALPHONSO TAFT', { size: .13, color: '#6d665a' }));
      ['1889 — 1953', 'THIS MEMORIAL TO ROBERT A. TAFT', 'PRESENTED BY THE PEOPLE TO THE', 'CONGRESS OF THE UNITED STATES', 'STANDS AS A TRIBUTE TO THE HONESTY', 'INDOMITABLE COURAGE AND HIGH', 'PRINCIPLES OF FREE GOVERNMENT', 'SYMBOLIZED BY HIS LIFE'].forEach((s, i) => k.at(0, 8.25 - i * .29, D / 2 - .07, () => k.text(s, { size: .09, color: '#6d665a' }))); });
  }
  // belfry: open piers, floor and roof
  k.mat('marble', M).box(W, .35, D, 0, yb, 0);
  const edges = [-W / 2, ...xs.slice(0, 6).map(x => x + sp / 2), W / 2];
  for (let i = 0; i < 7; i++) for (const z of [D / 2 - .25, -D / 2 + .25]) {
    const a = i ? xs[i] - sw / 2 - (sp - sw) / 2 : -W / 2, b = i ? xs[i] - sw / 2 : xs[0] - sw / 2;
    k.box(b - a + (i ? 0 : 0), yt - yb - .35, .5, (a + b) / 2, yb + .35, z, 'ud');
  }
  for (const z of [D / 2 - .25, -D / 2 + .25]) { const a = xs[6] + sw / 2; k.box(W / 2 - a, yt - yb - .35, .5, (a + W / 2) / 2, yb + .35, z, 'ud'); }
  for (const x of [-W / 2 + .2, W / 2 - .2]) k.box(.4, yt - yb - .35, .7, x, yb + .35, 0, 'ud');
  k.box(W, H - yt, D, 0, yt, 0); k.box(W + .12, .22, D + .12, 0, H - .5, 0);
  // bells on their beams
  if (L < 2) {
    k.mat('iron'); k.box(W - .5, .14, .14, 0, 27.6, 0); k.box(W - .5, .14, .14, 0, 26.0, 0);
    k.mat('bronze', '#4d4632');
    for (let i = 0; i < 7; i++) for (const [y, s] of [[27.6, .75 - Math.abs(i - 3) * .06], [26.0, 1.0 - Math.abs(i - 3) * .07]]) k.at(xs[i], y - s * .9, 0, () => k.lathe([[s * .5, 0], [s * .44, s * .12], [s * .3, s * .35], [s * .26, s * .7], [s * .12, s * .85], [0, s * .9]], { seg: 14 }));
  }
  // Wheeler's bronze statue on its red granite pedestal
  k.mat('granite', R).box(1.25, 2.2, 1.0, 0, -.2, D / 2 + .75); k.box(1.45, .18, 1.2, 0, 2.0, D / 2 + .75);
  if (L < 2) k.at(0, 2.18, D / 2 + .75, () => {
    k.mat('bronze', '#2c2a22').scale(1.62);
    for (const s of [1, -1]) { k.limb([s * .11, .9, 0], [s * .13, .09, .02], .095, .068); k.limb([s * .13, .045, .0], [s * .15, .045, .18], .055, .048); }
    k.at(0, 0, 0, () => { k.scale(1, 1, .68); k.lathe([[.21, .72], [.205, .98], [.185, 1.1], [.235, 1.35], [.22, 1.45], [.08, 1.52], [0, 1.52]], { seg: 18 }); });
    for (const s of [1, -1]) { k.limb([s * .23, 1.42, 0], [s * .29, 1.13, -.01], .07, .058); k.limb([s * .29, 1.13, -.01], [s * .27, .86, .06], .056, .045); k.ellipsoid(.042, .06, .042, { x: s * .27, y: .8, z: .07, seg: 8 }); }
    k.limb([0, 1.5, 0], [0, 1.6, .01], .055, .052); k.ellipsoid(.092, .128, .108, { y: 1.69, z: .015, seg: 16 });
  });
  k.pop();
  // granite terrace, steps up from the west lawn and the two basins with their spouts
  k.mat('granite', '#aaa49a').box(14, 2.5, 8.4, 0, -1.5, .4);
  k.at(0, 0, 4.6, () => k.steps(4.6, 6, 1 / 6, .34));
  k.box(4.6, 1.5, 2.1, 0, -1.5, 5.6, 'u');
  for (const s of [1, -1]) {
    k.mat('granite', R).box(.55, 2.75, 2.5, s * 2.6, -1.5, 5.8);
    const cx = s * 6.0;
    k.box(6.3, 2.05, .4, cx, -1.5, 9.0); k.box(.4, 2.05, 4.4, s * 9.0, -1.5, 6.8); k.box(6.3, 2.05, .2, cx, -1.5, 4.7);
    k.box(6.6, .12, .55, cx, .55, 9.0); k.box(.55, .12, 4.4, s * 9.0, .55, 6.8);
    k.mat('water').box(5.93, .1, 4.0, s * 5.84, .3, 6.8, 'd');
    if (L === 0) { k.mat('paint', '#cfe0e4').solid(false); for (const x of [4.2, 7.2]) k.tube([[s * x, .84, 4.82], [s * x, .8, 5.1], [s * x, .62, 5.32], [s * x, .38, 5.44]], .045, 6); k.solid(true); }
  }
  k.light(0, 0, 6, { r: 16, color: '#ffe6c0' });
}
