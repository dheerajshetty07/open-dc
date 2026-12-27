import { Kit } from '../src/kit/kit.mjs';
// Local origin = centre of the obelisk. Front (+z) = east, the visitor entrance; +x = north.
export const meta = { name: 'Washington Monument', x: -0.5, z: 2.1, y: 12.41, front: 90, replaces: ['b1843', 'b1299'], glow: 0.9, lod: [260, 900], clear: Kit.circle(39, 24),
  info: 'The 555-foot obelisk was begun in 1848 and finished in 1884; the marble changes colour about 150 feet up, where building stopped for more than two decades.' };
const T = Math.PI * 2, D = Math.PI / 180;
const HB = 8.4, HT = 5.25, YS = 152.4, YT = 169.05, YC = 46;      // half widths, top of shaft, tip, colour change
const hw = y => y <= YS ? HB + (HT - HB) * y / YS : HT * (YT - y) / (YT - YS);
const PR = [[0, 0], [12, -.05], [18, -.17], [24, -.33], [30, -.5], [37.2, -.72]];
const gy = r => { for (let i = 1; i < PR.length; i++) if (r <= PR[i][0]) { const [a, b] = PR[i - 1], [c, d] = PR[i]; return b + (d - b) * (r - a) / (c - a); } return -.72 - (r - 37.2) * .05; };

export function build(k) {
  const l = k.lod, hi = !l, SEG = [120, 72, 32][l];
  const band = (r0, r1, dy = 0) => { for (let i = 0; i < SEG; i++) { const a = T * i / SEG, b = T * (i + 1) / SEG, p = (r, t) => [r * Math.sin(t), gy(r) + dy, r * Math.cos(t)]; if (r0 < .01) k.tri(p(r1, a), p(r1, b), p(0, 0)); else k.quad(p(r1, a), p(r1, b), p(r0, b), p(r0, a)); } };
  // ------------------------------------------------ circular plaza
  k.glow(.12); const G = '#b3b2ae', DK = '#5e6064';
  const rings = [[0, 12, G], [12, 15.4, G], [15.4, 16.3, DK], [16.3, 18, G], [18, 22.4, G], [22.4, 23.4, DK], [23.4, 24, G], [24, 30, G], [30, 35.9, G], [35.9, 37.2, DK]]; for (const [a, b, c] of rings) { k.mat('granite', c); band(a, b); }
  k.mat('granite', DK).lathe([[37.2, -2.2], [37.2, gy(37.2)]], { seg: SEG });
  // eight curved white marble benches: one long each to the north and south, three to the east and to the west
  k.glow(.3); for (const [c, h] of [[90, 21.5], [-90, 21.5], [0, 10.4], [27, 9.6], [-27, 9.6], [180, 10.4], [153, 9.6], [-153, 9.6]]) { const a0 = (c - h) * D, a1 = (c + h) * D, y = gy(31.8), P = [[31.5, y - .1], [31.5, y + .1], [31.44, y + .12], [31.44, y + .48], [32.06, y + .48], [32.06, y + .12], [32.0, y + .1], [32.0, y - .1]].map(([r, q]) => [63.5 - r, q]);
    k.mat('marble', '#efece4').lathe(P, { seg: SEG * 2, a0, a1, crease: .99 }); for (const [a, s] of [[a0, -1], [a1, 1]]) k.at(0, 0, 0, a, () => { const v = [[0, y - .1, 31.44], [0, y - .1, 32.06], [0, y + .48, 32.06], [0, y + .48, 31.44]]; s > 0 ? k.quad(v[1], v[0], v[3], v[2]) : k.quad(...v); }); }
  // ------------------------------------------------ obelisk
  // flood-lighting: strong at the foot, soft on the older grey marble, full on the newer marble, fading towards the top
  const LT = [[-2, .85], [5, .8], [16, .5], [44, .48], [48, .8], [80, .92], [150, .7], [170, .8]], lit = y => { for (let i = 1; i < LT.length; i++) if (y <= LT[i][0]) { const [a, b] = LT[i - 1], [c, d] = LT[i]; return b + (d - b) * Math.max(0, (y - a) / (c - a)); } return .8; };
  k.glow(meta.glow); const face = (y0, y1, mat, tint, n = 1) => { k.mat(mat, tint); for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => { for (let j = 0; j < n; j++) { const a = y0 + (y1 - y0) * j / n, b = y0 + (y1 - y0) * (j + 1) / n, p = hw(a), q = hw(b); const v0 = k.S.length * 3; k.quad([-p, a, p], [p, a, p], [q, b, q], [-q, b, q]); [a, a, b, a, b, b].forEach((y, v) => { k.X[(v0 + v) * 4] = Math.round(255 * lit(y)); }); } }); };
  face(-2, 5, 'marble', '#d9d8d3'); face(5, 16, 'marble', '#d9d8d3', 2); face(16, YC - 1.2, 'marble', '#d9d8d3', 4); face(YC - 1.2, YC + 1.2, 'marble', '#d6d1c6'); face(YC + 1.2, YS, 'marble', '#d3c9b9', 8); face(YS, YT - .23, 'marble', '#d8cfc0', 2);
  k.mat('iron', '#c9ccd0'); { const p = hw(YT - .23) + .012; for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => k.tri([-p, YT - .23, p], [p, YT - .23, p], [0, YT, 0])); }
  // observation windows and aircraft warning lights just above the base of the pyramidion
  if (l < 2) { k.solid(false); const tilt = Math.atan(HT / (YT - YS)); for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => k.both(1.1, () => k.at(0, 153.75, hw(153.75), () => { k.rotX(-tilt); k.mat('marble', '#cfc7b7'); k.both(.5, () => k.box(.1, .72, .07, 0, -.06, .02)); k.box(1.1, .1, .07, 0, .6, .02); k.box(1.1, .08, .09, 0, -.12, .03); k.glow(0).mat('paint', '#101214').box(.9, .62, .05, 0, -.02, .005); k.mat('emissive', '#ff2412').box(.2, .2, .16, 0, .84, .08); k.glow(meta.glow); })));
    k.mat('iron', '#b9bcc0'); for (let i = 0; i < 8; i++) { const y = YT - 1.3, a = i * T / 8, r = hw(y) * (i % 2 ? 1.36 : .98); k.limb([Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(a) * (r + .06), y + .7, Math.cos(a) * (r + .06)], .012, .008, 5); } k.solid(true); }
  // entrance doorway in the east face, seen through the glass
  k.mat('marble', '#d8d2c5').box(3.4, 4.6, .5, 0, -.3, hw(0) + .05); k.glow(.2).mat('bronze', '#4a3b2b').box(1.9, 3.2, .1, 0, -.05, hw(0) + .32);
  // ------------------------------------------------ glass and steel screening pavilion
  const X0 = -4.95, X1 = 4.45, Z0 = 8.75, Z1 = 19.6, PW = X1 - X0, PD = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, PH = 5.35, ST = '#33373b'; k.at(cx, 0, cz, () => {
    k.glow(.25).mat('granite', '#8d8e8e').box(PW + .3, 1.4, PD + .3, 0, -1.45, 0, 'd');
    k.mat('glass', '#5b6e76').box(PW - .1, PH - .7, PD - .1, 0, -.05, 0, 'ud');
    k.mat('iron', ST).box(PW + .24, .62, PD + .24, 0, PH - .7, 0); k.box(PW - .5, .14, PD - .5, 0, PH - .08, 0, 'd'); k.mat('iron', '#50565b').box(PW + .34, .1, PD + .34, 0, PH - .1, 0);
    if (l < 2) { k.sides(PW - .1, PD - .1, (s, L) => { if (s === 2) return; const n = s === 0 ? 6 : 7, d = L / n; k.mat('iron', ST); for (let i = 0; i <= n; i++) k.box(i % n ? .09 : .22, PH - .7, i % n ? .2 : .22, -L / 2 + i * d, -.05, .02, 'ud'); for (const y of [.02, 2.55]) k.box(L, .12, .16, 0, y, .02, 'lr'); if (hi) for (const y of [3.4, 4.05]) k.box(L, .045, .1, 0, y, .02, 'lr');
        if (s === 0) { k.box(3.3, .16, .9, 0, 2.62, .42); for (const x of [-1.52, -.78, 0, .78, 1.52]) k.box(.08, 2.6, .16, x, -.04, .1, 'ud'); k.mat('iron', '#b9bdc0'); if (hi) for (const x of [-.95, -.62, .62, .95]) k.box(.03, .9, .05, x, .7, .22); } });
      // roof grid
      k.mat('iron', '#5d6469'); for (let i = 1; i < 6; i++) k.box(.08, .06, PD - .6, -PW / 2 + PW * i / 6, PH + .05, 0, 'd'); for (let i = 1; i < 7; i++) k.box(PW - .6, .055, .08, 0, PH + .05, -PD / 2 + PD * i / 7, 'd'); }
  });
  k.glow(.3).mat('paint', '#dcdad4').box(5.4, .3, 1.1, cx, 3.75, 8.55, ''); k.mat('glass', '#5b6e76').both(2.6, s => k.box(.08, 3.9, .7, cx, -.1, 8.5, 'ud'));
  // ------------------------------------------------ fifty flags, one for each state, and the post-and-chain line behind them
  k.glow(.4); k.ring(50, 36.55, i => { if (l === 2) { k.solid(false).mat('paint', '#c9ccce').box(.12, 7.6, .12, 0, gy(36.5), 0, 'ud'); k.solid(true); return; } k.at(0, gy(36.5) - .02, 0, () => { k.mat('iron', '#b8bbbd'); k.cylinder(.16, .06, { seg: 12 }); k.cylinder(.09, 2.2, { seg: 8, cap: false }); }); k.push().move(0, gy(36.5), 0).rotY(-(i * T / 50) + .35); k.flag(7.6, { w: 2.35 }); k.pop(); }, { start: T / 100 });
  if (l < 2) { const n = 108, gap = a => [62, 118, 242, 298].some(q => Math.abs(((a / D) % 360 + 360) % 360 - q) < 5.5), R = 38.1, y = -.85; k.mat('iron', '#202326'); for (let i = 0; i < n; i++) { const a = T * i / n, b = T * (i + 1) / n; if (gap(a)) continue; k.at(R * Math.sin(a), y, R * Math.cos(a), () => { k.box(.05, 1.0, .05, 0, -.4 + .4, 0, 'd'); k.box(.08, .05, .08, 0, 1.0, 0); k.box(.06, .5, .06, 0, -.5, 0, 'ud'); }); if (gap(b) || l) continue; k.solid(false); const c = (t, h) => [R * Math.sin(a + (b - a) * t), y + h, R * Math.cos(a + (b - a) * t)]; k.tube([c(0, .92), c(.25, .74), c(.5, .68), c(.75, .74), c(1, .92)], .014, 5); k.solid(true); } }
  for (let i = 0; i < 8; i++) k.light(Math.sin((i + .5) * T / 8) * 25, 0, Math.cos((i + .5) * T / 8) * 25, { r: 15, s: .6 });
}
