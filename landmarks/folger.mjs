import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Folger Shakespeare Library', lon: -77.002775, lat: 38.889387, front: 0, glow: .4, replaces: ['b1300'], lod: [160, 700],
  clear: [[-37, -19], [-37, 25], [37, 25], [37, -19]], info: "Paul Cret's 1932 marble library holds the world's largest Shakespeare collection; nine bas-reliefs below its windows show scenes from the plays, and garden entrances opened in 2024." };
const M = '#e2ddd0', M2 = '#d6d0c2', INK = '#7d776a';
const HW = 34.05, ZF = 16.7, ZC = 16.2, ZB = -16.8, H = 14.7;
function grille(k, o) {
  const w = o.w, h = o.h;
  k.mat('glass', '#31403f').quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]);
  if (k.lod === 2) return;
  k.mat('paint', '#7c968c').solid(false);
  for (const x of [-w / 2 + .05, -w * .22, 0, w * .22, w / 2 - .05]) k.box(.07, h, .07, x, 0, .08, 'b');
  const n = Math.round(h / .62);
  for (let i = 0; i <= n; i++) k.box(w, .055, .06, 0, Math.min(h - .055, i * h / n), .075, 'b');
  if (k.lod === 0) for (let i = 0; i < n; i += 2) for (const s of [-1, 1]) { const y = i * h / n + .17; k.box(.3, .045, .05, s * w * .36, y, .075, 'b'); k.box(.3, .045, .05, s * w * .36, y + .28, .075, 'b'); }
}
/** a bas-relief: two or three small figures against a sunk panel */
const relief = seed => (k, o) => {
  k.mat('marble', '#c9c3b5').quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]);
  if (k.lod) return;
  k.mat('marble', '#e8e4d9').solid(false);
  const n = 2 + seed % 3;
  for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * (o.w - .5) / n, .06, .03, ((seed + i) % 3 - 1) * .5, () => { k.scale(1, 1, .45); k.figure(1.5 + ((seed * 7 + i * 3) % 4) * .08, ['robe', 'stand', 'raise', 'robe', 'walk'][(seed + i * 2) % 5]); });
  k.box(o.w - .2, .09, .1, 0, 0, .05);
};
export function build(k) {
  const L = k.lod;
  // granite water table and the terrace the building stands on
  k.mat('granite', '#c2bcae').box(2 * HW + .6, 2.2, ZF + 1.6, 0, -1.5, (ZF + 1.3) / 2 - .1);
  // body: front block, two rear wings and the lower back court
  k.mat('marble', M);
  k.prism([[-HW, ZC - .6], [HW, ZC - .6], [HW, ZB], [18.2, ZB], [18.2, -1.3], [-17.8, -1.3], [-17.8, ZB], [-HW, ZB]], -1.5, H - .4, { top: false, walls: false });
  k.mat('roof').prism([[-HW + .4, ZC - .7], [HW - .4, ZC - .7], [HW - .4, ZB + .4], [18.6, ZB + .4], [18.6, -1.7], [-18.2, -1.7], [-18.2, ZB + .4], [-HW + .4, ZB + .4]], H - .9, H - .7, { walls: false });
  k.mat('limestone', '#cfc8b8').box(36, 8.6, 15.2, .2, -1.5, -9.0, 'f'); k.mat('roof').box(33, 3, 10.5, .2, 7.1, -12.2);
  if (L < 2) { k.mat('seam', '#8c9296'); for (let i = 0; i < 4; i++) k.box(4.6, 1.6, 4, -12 + i * 8.2, 10.1, -12); }
  // central front: nine windows between fluted piers, a relief under each
  const sp = 4.4, win = [];
  for (let i = 0; i < 9; i++) { const x = (i - 4) * sp; win.push({ x, y: 6.1, w: 2.2, h: 5.6, reveal: .45, fill: grille }); if (L < 2) win.push({ x, y: 3.2, w: 2.7, h: 2.05, reveal: .16, fill: relief(i) }); }
  k.mat('marble', M).at(0, 0, ZC, () => k.wall(41, H, win, { t: .6, ends: true, top: true }));
  if (L < 2) for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * sp; k.mat('marble', M);
    k.box(1.7, 8.6, .22, x, 3.2, ZC + .1, 'b');
    for (let j = -2; j <= 2; j++) k.box(.17, 8.3, .12, x + j * .32, 3.35, ZC + .27, 'b');
    k.box(1.9, .28, .5, x, 11.8, ZC + .2); k.box(1.9, .3, .5, x, 2.9, ZC + .2);
  }
  k.mat('marble', M2).box(41, .28, .5, 0, 12.1, ZC + .12, 'b'); k.box(41, .18, .34, 0, 1.55, ZC + .1, 'b');
  // end pavilions with their tall doorways
  for (const s of [-1, 1]) {
    const w = HW - 20.5, cx = s * (20.5 + w / 2);
    const door = { x: 0, y: .9, w: 3.3, h: 9.0, reveal: .7, fill: (k, o) => {
      k.mat('glass', '#27303a').quad([-1.65, 0, 0], [1.65, 0, 0], [1.65, 9, 0], [-1.65, 9, 0]); if (k.lod === 2) return;
      k.mat('paint', '#a9aca6').solid(false); for (let i = 0; i <= 10; i++) k.box(.06, 9, .06, -1.6 + i * .32, 0, .07, 'b'); for (const y of [0, 3.5, 3.8, 6.4, 8.9]) k.box(3.3, .09, .08, 0, y, .08, 'b');
      for (let i = 0; i < 6; i++) k.box(.55, .05, .06, ((i % 2) - .5) * 2.2, 4.4 + Math.floor(i / 2) * .9, .09, 'b');
    } };
    k.mat('marble', M).at(cx, 0, ZF, () => { k.wall(w, H + .3, [door], { t: 1.1, ends: true, top: true }); if (L < 2) { for (const [a, d] of [[.25, .14], [.55, .07]]) { for (const q of [-1, 1]) k.box(.22, 9.0 + a, d, q * (1.65 + a), .9, d / 2, 'b'); k.box(3.3 + 2 * a + .22, .22, d, 0, 9.9 + a, d / 2, 'b'); } k.box(4.6, .35, .3, 0, 10.9, .15, 'b'); k.ellipsoid(.38, .48, .2, { y: 11.75, z: .08 }); } });
    k.at(cx, 0, ZF, () => { if (L < 2) { k.mat('marble', M2); for (const q of [-1, 1]) for (let j = 0; j < 3; j++) k.box(.16, H - 2.4, .08, q * (4.6 + j * .5), 1.6, .04, 'b'); } });
  }
  // cornice and attic coping round the whole block
  const roofline = [[-HW, ZF], [-20.5, ZF], [-20.5, ZC], [20.5, ZC], [20.5, ZF], [HW, ZF], [HW, ZB], [18.2, ZB], [18.2, -1.3], [-17.8, -1.3], [-17.8, ZB], [-HW, ZB]];
  k.mat('marble', M2).sweep([[0, H - .5], [.16, H - .35], [.16, H - .1], [.05, H], [.05, H + .35], [-.45, H + .35], [-.45, H - .9]], roofline);
  // side and rear walls
  k.mat('marble', M);
  const flank = (x, z, ry, len, n) => k.at(x, 0, z, ry, () => { const o = []; for (let i = 0; i < n; i++) { const px = (i - (n - 1) / 2) * (len / n); o.push({ x: px, y: 2.2, w: 1.5, h: 2.6 }, { x: px, y: 6.4, w: 1.5, h: 5.0, fill: grille, reveal: .35 }); } k.wall(len, H - .3, o, { t: .5 }); });
  flank(HW, -.3, Math.PI / 2, ZF + .3 - ZB - .3 - .0, 6); flank(-HW, -.3, -Math.PI / 2, ZF + .3 - ZB - .3, 6);
  for (const s of [-1, 1]) flank(s * (18 + HW) / 2, ZB, Math.PI, HW - 18, 3);
  k.mat('limestone', '#cfc8b8'); for (const [x, ry] of [[18.2, -Math.PI / 2], [-17.8, Math.PI / 2]]) k.at(x, 0, (ZB - 1.3) / 2, ry, () => k.wall(15.5, H - .3, L < 2 ? [{ x: -3.5, y: 8.5, w: 1.4, h: 3 }, { x: 3.5, y: 8.5, w: 1.4, h: 3 }] : []));
  k.at(.2, 0, -1.3, Math.PI, () => k.wall(36, H - .3, L < 2 ? [-3, -2, -1, 0, 1, 2, 3].map(i => ({ x: i * 4.6, y: 8.8, w: 1.6, h: 3.2 })) : []));
  // lettering
  if (L === 0) {
    k.at(0, 2.15, ZC + .03, () => k.text('FOLGER    SHAKESPEARE    LIBRARY', { size: .5, color: INK, spacing: .16 }));
    const q = (x, lines) => lines.forEach((t, i) => k.at(x, 13.55 - i * .42, ZC + .03, () => k.text(t, { size: .23, color: INK })));
    q(-13.6, ['THIS THEREFORE IS THE PRAISE OF', 'SHAKESPEARE THAT HIS DRAMA', 'IS THE MIRROUR OF LIFE']);
    q(0, ['THOU ART A MOVNIMENT WITHOVT A TOMBE', 'AND ART ALIVE STILL WHILE THY BOOKE DOTH LIVE', 'AND WE HAVE WITS TO READ AND PRAISE TO GIVE']);
    q(13.6, ['HIS WIT CAN NO MORE LIE HID', 'THEN IT COVLD BE LOST. READE HIM,', 'THEREFORE, AND AGAINE AND AGAINE']);
  }
  // 2024 garden entrances: marble-walled beds, steps and sloping walks at both ends
  for (const s of [-1, 1]) {
    k.at(s * 27.3, -.1, ZF + 1.45, () => k.steps(4.2, 5, .2, .34));
    k.mat('marble', M);
    for (const q of [-1, 1]) { const x = s * 27.3 + q * 3.3; k.box(2.2, 2.6, 2.4, x, -1.5, ZF + 2.6); k.keep(() => k.mat('hedge').box(1.8, .5, 2.0, x, 1.1, ZF + 2.6)); }
    k.box(10, 2.0, .35, s * 15, -1.5, ZF + 5.6); k.keep(() => k.mat('mulch').box(10, 1.7, 2.6, s * 15, -1.5, ZF + 4.1)); k.keep(() => { k.mat('hedge'); if (L < 2) for (let i = 0; i < 9; i++) k.ellipsoid(.55, .45, .55, { x: s * (10.8 + i * 1.05), y: .45, z: ZF + 3.6 + (i % 3) * .55, seg: 10 }); });
    if (L === 0) { k.mat('iron').solid(false); for (const q of [-1, 1]) { const x = s * 27.3 + q * 1.9; k.tube([[x, .9, ZF + 1.6], [x, 1.85, ZF + 1.6], [x, .95, ZF + 3.1], [x, .1, ZF + 3.1]], .035, 6); } k.solid(true); }
    k.light(s * 27, 0, ZF + 5, { r: 12 });
  }
  if (L === 0) k.at(0, .2, ZF + .34, () => k.text('201', { size: .28, color: INK }));
}
