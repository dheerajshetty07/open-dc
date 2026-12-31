// Lincoln Theatre (1215 U Street) and Ben's Chili Bowl (1213), with the Ben's sign and the painted side wall of 1211 next door.
// Sources: Commons photos of 2008 (east wall), 2010, 22 August 2020, 21 September 2024, 27 March 2025 and 1 May 2026 (fronts, start of the alley), city footprints, 2024 LiDAR heights, 2025 aerial.
// The rear and west walls are not in any photo we found, so they are plain brick. The alley mural is only blocks of colour, not a copy of the artwork.
export const meta = {
  name: "Lincoln Theatre and Ben's Chili Bowl", x: 543.5, z: -3067.4, front: 180, glow: 0.3, lod: [150, 600],
  replaces: ['b25715', 'b17356'],
  info: "The Lincoln Theatre opened in 1922 and Ben's Chili Bowl in 1958, in a former silent-movie house. Both stand on the stretch once called Black Broadway."
};
const TAN = '#bd9872', CREAM = '#d8cfbc', STONE = '#d9d5ca', MAROON = '#6b2c38', BLUE = '#7b8796', RED = '#b5302b', WHITE = '#e9e6de', GOLD = '#e2a52c', BROWN = '#7d6257';
const strips = (k, n, fn) => { for (let i = 0; i < n; i++) fn(i / n, (i + 1) / n); };

function lincoln(k) {
  const L = k.lod, W = 22.5, sash = (mull, extra) => ({ mull, reveal: .22, tint: '#39444b', frame: { mat: 'paint', tint: MAROON, w: .09 }, ...extra });
  // ---- body: hall, stage house, back dressing rooms (heights from LiDAR)
  k.mat('brick', '#8b5545').prism([[-11.35, -.4], [-3.75, -.4], [-3.75, -1.5], [3.95, -1.5], [3.95, -.4], [11.1, -.4], [11.1, -44.2], [-11.35, -44.2]], -1.5, 14.5, { top: false }); // set back behind the recessed entrance
  k.mat('roof', '#d3d2cd').quad([-11.3, 14.45, -.4], [0, 15, -.4], [0, 15, -44.2], [-11.3, 14.45, -44.2]).quad([0, 15, -.4], [11.05, 14.45, -.4], [11.05, 14.45, -44.2], [0, 15, -44.2]);
  k.mat('brick', '#8a5a4a').prism([[-11.4, -44.2], [11.1, -44.2], [11.1, -55], [-11.4, -55]], -1.5, 22.1);
  k.prism([[-3.6, -44.4], [3.6, -44.4], [3.6, -52], [-3.6, -52]], 22, 26.3); k.prism([[-10, -44.4], [-6.6, -44.4], [-6.6, -49.5], [-10, -49.5]], 22, 25);
  k.prism([[-11.4, -55], [11.1, -55], [11.1, -61.4], [-11.4, -61.4]], -1.5, 10.2);
  if (L < 2) k.mat('paint', '#8c3a34').solid(false).sweep([[.06, 14.4], [.06, 14.75], [-.35, 14.75]], [[-11.35, -44.2], [-11.35, -.4]], { closed: false }).sweep([[.06, 14.4], [.06, 14.75], [-.35, 14.75]], [[11.1, -.4], [11.1, -44.2]], { closed: false }).solid(true);
  // ---- ground floor: cream stone in deep courses over a blue-grey plinth
  const shop = s => ({ x: s * 8.17, y: .35, w: 3.45, h: 2.95, reveal: .3, fill: kk => {
    kk.mat('paint', MAROON).box(3.45, 2.95, .06, 0, 0, 0, 'b'); if (L === 2) return;
    kk.mat('paint', '#c9bfae'); for (const i of [-1, 0, 1]) kk.box(.98, .62, .05, i * 1.12, 2.2, .05, 'b'); // signs in the transom
    kk.mat('glass', '#2b3338').box(2.1, 1.65, .05, s * -.55, .35, .05, 'b'); kk.mat('paint', '#23262a').box(.85, 1.95, .05, s * 1.15, .1, .05, 'b'); // window, door
    if (!L) { kk.mat('paint', '#d6d8cf'); kk.box(.55, .75, .02, s * -.95, .7, .09, 'b'); kk.box(.6, .8, .02, s * -.2, .65, .09, 'b'); for (let i = 0; i < 7; i++) kk.box(.5, .07, .02, s * 1.15, .45 + i * .2, .09, 'b'); }
  } });
  const doors = { x: .1, y: .02, w: 7.5, h: 3.05, reveal: 1.3, fill: kk => { // recessed entrance: five pairs of doors under dark transoms
    kk.mat('bronze', '#2a1e1b').box(7.5, 3.05, .06, 0, 0, 0, 'b'); kk.mat('glass', '#38322c'); const n = 10; for (let i = 0; i < n; i++) kk.box(.5, 1.85, .05, (i - 4.5) * .72, .35, .05, 'b'); if (L < 2) { kk.box(6.9, .42, .05, 0, 2.45, .05, 'b'); kk.mat('gold', '#a88a50'); if (!L) for (let i = 0; i < n; i++) kk.box(.04, .5, .05, (i - 4.5) * .72 + (i % 2 ? -.26 : .26), 1.0, .1); }
  } };
  k.mat('limestone', CREAM).wall(W, 4.35, [shop(-1), doors, shop(1)]);
  k.mat('paint', BLUE); for (const [a, b] of [[-11.25, -9.9], [-6.44, -3.65], [3.85, 6.44], [9.9, 11.25]]) k.box(b - a, 1.95, .08, (a + b) / 2, -1.5, .04, 'b');
  k.mat('limestone', STONE).box(W + .16, .44, .16, 0, 4.35, .08, 'b');
  if (!L) { k.mat('paint', '#a79d8a').solid(false); for (let y = .95; y < 4.2; y += .5) for (const [a, b] of y < 3.2 ? [[-11.25, -9.95], [-6.4, -5.3], [5.3, 6.4], [9.95, 11.25]] : [[-11.25, 11.25]]) k.box(b - a, .035, .012, (a + b) / 2, y, .006, 'b'); k.solid(true); }
  if (L < 2) for (const s of [-1, 1]) k.at(s * 4.55 + .1, .4, .02, () => { k.mat('paint', '#1b1c1f').box(1.24, 2.56, .12, 0, 0, .04, 'b'); k.mat('paint', '#5a2c33').box(.86, 1.9, .03, 0, .32, .11, 'b'); if (!L) { k.mat('paint', '#cfcdc6').box(.6, .28, .02, 0, 1.75, .14, 'b'); for (let i = 0; i < 8; i++) k.box(.62, .06, .02, 0, .5 + i * .14, .14, 'b'); } });
  // ---- tan brick storey. Sunk panel with a window and a swag tablet on each side
  const by = 4.79, bh = 7.25;
  const wing = s => k.at(s * 8.32, by, 0, () => k.mat('brick', TAN).wall(5.86, bh, [{ x: s * -.18, y: 0, w: 3.42, h: 6.42, reveal: .13, fill: kk => {
    kk.mat('brick', TAN).wall(3.42, 6.42, [{ x: 0, y: .86, w: 1.5, h: 2.65, ...sash([4, 5]) }]);
    if (L < 2) { kk.mat('limestone', STONE).box(1.56, .87, .1, 0, 4.72, .03, 'b'); if (!L) { kk.mat('paint', '#bdb8ac').box(1.36, .67, .02, 0, 4.82, .085, 'b'); kk.mat('limestone', STONE); kk.tube([[-.45, 5.3, .1], [-.25, 5.1, .13], [0, 5.02, .14], [.25, 5.1, .13], [.45, 5.3, .1]], .055, 6); for (const q of [-.45, .45]) kk.ellipsoid(.09, .12, .05, { x: q, y: 5.32, z: .1, seg: 8 }); } }
  } }]));
  wing(-1); wing(1);
  // centre bay stands 12 cm proud. Three windows between thin columns, relief panels, shell lunette (all one opening)
  k.at(0, by, .12, () => {
    const R = 2.48, sp = 4.95, rise = 1.44, H = bh, cw = 5.39, ax = t => -R * Math.cos(Math.PI * t), ay = t => sp + rise * Math.sin(Math.PI * t), n = L ? 8 : 18, d = -.3;
    k.mat('brick', TAN); for (const s of [-1, 1]) { k.at(s * (cw + R) / 2, 0, 0, () => k.box(cw - R, H, .12, 0, 0, -.06, 'bdu')); k.quad([s * R, 0, 0], [s * R, 0, d], [s * R, sp, d], [s * R, sp, 0]); k.quad([s * R, 0, d], [s * R, 0, 0], [s * R, sp, 0], [s * R, sp, d]); }
    strips(k, n, (a, b) => { k.quad([ax(a), ay(a), 0], [ax(b), ay(b), 0], [ax(b), H, 0], [ax(a), H, 0]); k.quad([ax(a), ay(a), d], [ax(b), ay(b), d], [ax(b), ay(b), 0], [ax(a), ay(a), 0]); });
    if (!L) { k.mat('brick', '#cdb58c'); strips(k, n, (a, b) => { const q = (t, r) => [-(R + r) * Math.cos(Math.PI * t), sp + (rise + r) * Math.sin(Math.PI * t), .015]; k.quad(q(a, .03), q(b, .03), q(b, .3), q(a, .3)); }); } // ring of upright bricks
    k.at(0, 0, d, () => {
      k.mat('paint', MAROON).box(2 * R, sp, .06, 0, 0, -.03, 'b');
      for (const i of [-1, 0, 1]) { const x = i * 1.68; k.mat('glass', '#3b464d').box(1.36, 2.42, .03, x, .86, .03, 'b'); if (L === 2) continue;
        k.mat('paint', '#ded9cc'); if (i) for (const s of [-1, 1]) k.quad([x + s * .66 - .04, .9, .05], [x + s * .66 + .04, .9, .05], [x + s * .3, 2.55, .05], [x + s * .06 - .04, 2.55, .05]); else k.box(1.3, 1.55, .02, x, 1.45, .035, 'b'); // curtains, blind
        k.mat('paint', MAROON); if (!L) { for (const m of [-.34, 0, .34]) k.box(.035, 2.42, .03, x + m, .86, .06, 'b'); for (const y of [1.45, 2.06, 2.66]) k.box(1.36, .04, .03, x, y, .06, 'b'); }
        k.mat('paint', '#c9b4ae').box(1.0, .3, .03, x, .3, .03, 'b');
        k.mat('limestone', STONE).box(1.3, i ? .98 : 1.3, .08, x, 3.62, .04, 'b'); if (i === 0) k.at(0, 4.92, .04, () => { k.push().scale(1, .35, 1); strips(k, 8, (a, b) => k.tri([0, 0, .04], [.65 * Math.cos(Math.PI * a), .65 * Math.sin(Math.PI * a), .04], [.65 * Math.cos(Math.PI * b), .65 * Math.sin(Math.PI * b), .04])); k.pop(); });
        if (!L) { k.mat('limestone', '#c4beb0'); if (i) { for (const s of [-1, 1]) k.at(x + s * .33, 4.05, .1, () => { k.ring(5, 0, j => k.ellipsoid(.05, .2, .03, { y: .14, seg: 6 }), {}); k.limb([0, -.3, 0], [0, .22, 0], .05, .09, 6); k.limb([-.2, .1, 0], [.2, .1, 0], .04, .04, 6); }); k.limb([x, 3.75, .1], [x, 4.4, .1], .07, .04, 6); } else { k.limb([0, 3.8, .12], [0, 4.45, .12], .1, .11, 8); k.ellipsoid(.08, .1, .08, { y: 4.62, z: .12, seg: 8 }); for (const s of [-1, 1]) { k.limb([0, 4.4, .12], [s * .33, 4.62, .1], .05, .03, 6); k.limb([s * .42, 3.75, .1], [s * .42, 4.4, .1], .05, .04, 6); } } } }
      if (L < 2) { k.mat('limestone', STONE); for (const x of [-2.4, -.84, .84, 2.4]) { k.at(x, 0, .1, () => k.lathe([[.09, 0], [.075, 3.2], [.12, 3.3], [.12, 3.42]], { seg: 10 })); } k.mat('paint', MAROON).box(2 * R, .14, .22, 0, 3.42, .1, 'b'); for (const s of [-1, 1]) k.box(1.72, .13, .2, s * 1.62, 4.83, .1, 'b'); }
      // the shell: seventeen flutes
      const m = L ? 6 : 17, hub = [0, sp - .1]; for (let i = 0; i < m; i++) { const a = i / m, b = (i + 1) / m, c = (a + b) / 2; k.mat('limestone', i % 2 ? '#d3cec1' : '#dedacf'); const p = (t, z) => [ax(t), ay(t), z]; k.tri([hub[0], hub[1], .12], p(c, .02), p(a, .14)); k.tri([hub[0], hub[1], .12], p(b, .14), p(c, .02)); }
    });
    if (L < 2) { for (const s of [-1, 1]) { k.at(s * 3.95, 6.16, 0, () => { k.rotX(Math.PI / 2); k.mat('limestone', STONE).lathe([[.46, 0], [.46, .1], [.38, .14], [.3, .06], [.12, .06], [.1, .14], [0, .15]], { seg: 20 }); if (!L) k.ring(12, .24, () => k.ellipsoid(.045, .05, .13, { y: .09, seg: 6 })); }); k.mat('limestone', CREAM).box(cw - 2.65, .18, .05, s * (cw + 2.65) / 2, 4.83, .025, 'b'); } }
  });
  // ---- entablature, pediment, stepped parapet
  k.mat('limestone', '#cfd0cc').box(W + .1, .9, .3, 0, 12.04, -.05, 'b'); k.box(10.9, .9, .3, 0, 12.04, .1, 'b');
  k.at(0, 12.5, .27, () => k.text('LINCOLN  THEATRE', { size: .36, color: '#5a5c60', spacing: .22 }));
  k.mat('paint', '#d3d3ce').sweep([[.1, 12.9], [.14, 13.05], [.5, 13.12], [.62, 13.42], [-.2, 13.5]], [[-W / 2, 0], [W / 2, 0]], { closed: false });
  if (!L) { k.solid(false); for (let x = -W / 2 + .12; x < W / 2; x += .26) k.box(.13, .13, .16, x, 12.93, Math.abs(x) < 5.5 ? .26 : .16, 'bu'); k.solid(true); }
  k.mat('brick', TAN).box(W, 1.5, .35, 0, 13.42, -.2); k.box(10.9, 2.05, .4, 0, 13.42, -.14); // attic
  k.mat('paint', '#6f3a3c').box(W + .1, .08, .45, 0, 14.92, -.2); k.box(11, .08, .5, 0, 15.47, -.14);
  for (const s of [-1, 1]) { const o = [s * 5.75, 13.45], t = [0, 15.42], h = .42, f = .62, P = [[...o], [...t], [0, 15.42 - h], [s * (5.75 - 1.75), 13.45]]; k.mat('paint', '#d3d3ce'); const c = s < 0 ? [P[3], P[2], P[1], P[0]] : [P[0], P[1], P[2], P[3]]; k.quad(...c.map(p => [...p, f])); // raking cornice
    const under = [[...P[3], f], [...P[2], f], [...P[2], .06], [...P[3], .06]], over = [[...P[0], f], [...P[1], f], [...P[1], 0], [...P[0], 0]]; k.quad(...(s < 0 ? under.reverse() : under)); k.quad(...(s < 0 ? over : over.reverse())); }
  // ---- fan-shaped canopy, 9.9 m wide, hung on rods
  k.at(-.05, 0, .1, () => {
    const w = 9.9, d = 3.85, y0 = 3.62, y1 = 4.62; k.mat('paint', '#9a9c9f').box(w, y1 - y0 - .3, d, 0, y0 + .28, d / 2, 'b');
    k.mat('paint', MAROON); const rim = (len, fn) => fn(len); for (const [x, z, a, len] of [[0, d, 0, w], [w / 2, d / 2, Math.PI / 2, d], [-w / 2, d / 2, -Math.PI / 2, d]]) k.at(x, 0, z, a, () => { k.mat('paint', MAROON).box(len + .1, .1, .1, 0, y1, .05, 'b'); k.box(len, .34, .05, 0, y1 - .36, .03, 'b'); k.box(len + .1, .07, .1, 0, y1 - .42, .05, 'b');
      if (L < 2) { const c = Math.round(len / .42), s = len / c; for (let i = 0; i < c; i++) { const u = (i - (c - 1) / 2) * s; k.mat('paint', '#a5a7aa'); k.poly([[u - s / 2, y0 + .3, .06], [u - s / 2 + .05, y0 + .02, .06], [u + s / 2 - .05, y0 + .02, .06], [u + s / 2, y0 + .3, .06], [u + s / 2, y1 - .42, .06], [u - s / 2, y1 - .42, .06]]); k.mat('paint', MAROON).box(.05, .62, .06, u - s / 2, y0 - .02, .06, 'b'); if (!L) { k.mat('paint', '#8d4a55'); k.at(u, y1 - .19, .055, () => { k.rotX(Math.PI / 2); k.lathe([[.11, 0], [.11, .03], [.07, .03], [.07, 0]], { seg: 10 }); }); } } } });
    k.mat('emissive', '#ffe9c0'); if (!L) for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) k.box(.09, .05, .09, (i - 5.5) * .78, y0 + .23, .5 + j * .9);
    if (L < 2) { k.solid(false).mat('iron', '#6e6a68'); for (const s of [-1, 1]) for (const e of [-2.6, -.9, .75]) k.limb([s * 4.05, 8.3, .1], [s * 4.05 + s * e * .85, y1 + .08, d - .25], .018, .018, 4); k.solid(true); }
  });
  // ---- wedge-shaped blade sign: seven black boxes with lit letters on both faces, chrome bands between
  k.at(5.65, 5.35, .1, () => { const n = 7, hb = .86, a = .44, d = 1.26, T = [[-a, 0], [0, d], [a, 0]]; k.mat('paint', '#b9bdc0').prism(T.map(([x, z]) => [x * 1.12, z * 1.06]), -.12, 0); for (let i = 0; i < n; i++) { k.mat('paint', '#14161a').prism(T, i * hb, i * hb + hb - .14); k.mat('paint', '#c3c7ca').prism(T.map(([x, z]) => [x * 1.12, z * 1.06]), i * hb + hb - .14, i * hb + hb); }
    const th = Math.atan2(d, a); for (const s of [-1, 1]) for (let i = 0; i < n; i++) k.at(s * a / 2, (n - 1 - i) * hb + .36, d / 2, s * th, () => { k.move(0, 0, .03); k.text('LINCOLN'[i], { size: .5, color: '#f1f0ea', font: 'sans-serif', weight: 700, emissive: .7 }); }); });
  k.light(0, 3.3, 3, { r: 11, color: '#ffdfae' });
}

function bens(k) { // 6.05 m wide front of the 1909 Minnehaha picture house
  const L = k.lod, W = 6.05, fx = .25, R = 1.75, cy = 3.45; // fx: middle of the white field
  // hall behind, and its alley wall
  k.mat('brick', '#8d6c5a').prism([[-3, -.4], [3, -.4], [3.3, -44.9], [-2.95, -44.9]], -1.5, (x, z) => z < -29 ? 8.3 : 6.75, { top: false }); k.mat('roof', '#a9a49c').prism([[-3, -.4], [3, -.4], [3.1, -30], [-2.95, -30]], 6.5, 6.55, { walls: false }); k.mat('brick', '#8d6c5a').prism([[-2.95, -30], [3.1, -30], [3.3, -44.9], [-2.95, -44.9]], 6, 8.3);
  if (L < 2) { // alley wall painted from end to end: free patches in the colours seen in 2026, no portraits
    const C = ['#3f6f8f', '#5b8f8a', '#c98a35', '#31507a', '#8a3f3a', '#49745a', '#d0b48a', '#5a4a78', '#a85a3c', '#3c6a86']; k.solid(false); k.at(-3.0, 0, -.5, -Math.PI / 2, () => { let u = -28.3, i = 0; k.mat('brickpaint', '#46627c').quad([-28.6, .4, .03], [-.1, .4, .03], [-.1, 6.2, .03], [-28.6, 6.2, .03]);
      if (!L) while (u < -1) { const w = 1.5 + (i * 7 % 5) * .28, h = 3.2 + (i * 5 % 4) * .55, y = .6 + (i * 3 % 3) * .3; k.mat('brickpaint', C[i % 10]); const e = Math.min(-.3, u + w), z = .04 + (i % 3) * .008, p = []; for (let j = 0; j <= 10; j++) { const a = Math.PI * j / 10; p.push([(u + e) / 2 + Math.cos(a) * (e - u) * .5, y + h * .62 + Math.sin(a) * h * .38, z]); } k.poly([[u, y, z], [e, y, z], ...p]); u += w * .8; i++; } }); k.solid(true); }
  k.at(0, 0, .45, () => {
    // shopfront: grey door on the left, four canted panes over a red brick foot, yellow bands above and below the glass
    k.mat('paint', '#5a5f5c').box(W, 3.0, .1, 0, 0, -.75, 'b'); k.mat('brickpaint', WHITE).box(.34, 6.95, .9, -W / 2 + .17, 0, -.45, 'b'); k.mat('brickpaint', RED).box(.5, 2.6, .8, W / 2 - .25, 0, -.4, 'b'); k.box(.6, 2.6, .8, -2.38, 0, -.4, 'b');
    k.mat('paint', '#8f9896').box(1.05, 2.5, .06, -1.5, .05, -.66, 'b'); k.mat('glass', '#414b50').box(.8, 1.75, .05, -1.5, .3, -.62, 'b');
    k.mat('brickpaint', RED).box(3.55, .72, .5, .79, 0, -.3, 'b'); k.mat('paint', GOLD).box(3.55, .36, .5, .79, .72, -.29, 'b');
    k.at(.79, 1.08, 0, () => { const c = 3.55 / 2; k.mat('glass', '#414b50').quad([-c, 0, -.05], [c, 0, -.05], [c, .95, -.32], [-c, .95, -.32]); k.mat('paint', GOLD).quad([-c, .95, -.32], [c, .95, -.32], [c, 1.5, -.42], [-c, 1.5, -.42]);
      if (L < 2) { k.mat('paint', '#e9e7e0'); for (const x of [-.9, 0, .9]) k.limb([x, -.02, -.04], [x, 1.0, -.3], .025, .025, 4); k.at(.2, 1.2, -.33, () => k.text('Chili Bowl', { size: .3, color: '#a32a24', font: 'cursive', weight: 700 })); ['BOWL', 'DOGS', 'SMOKES', 'BURGERS'].forEach((t, i) => k.at((i - 1.5) * .88, -.25, -.02, () => { k.text(t, { size: .09, color: '#2a2622', font: 'sans-serif', weight: 700 }); k.move(0, .14, 0); k.text('Chili', { size: .1, color: '#a32a24', font: 'cursive', weight: 700 }); })); } });
    if (L < 2) k.at(-1.5, 2.36, -.62, () => k.text('1213 U', { size: .15, color: '#e6e3d8' }));
    // white field with the big arched window
    const n = L ? 8 : 20, P = (t, r) => [fx - r * Math.cos(Math.PI * t), cy + r * Math.sin(Math.PI * t)], top = 6.12, hw = 2.25; k.mat('paint', WHITE);
    strips(k, n, (a, b) => { const [x0, y0] = P(a, R), [x1, y1] = P(b, R); k.quad([x0, y0, 0], [x1, y1, 0], [x1, top, 0], [x0, top, 0]); k.quad([x0, y0, -.4], [x1, y1, -.4], [x1, y1, 0], [x0, y0, 0]); });
    for (const s of [-1, 1]) k.box(hw - R, top - 2.55, .4, fx + s * (R + hw) / 2, 2.55, -.2, 'b'); k.box(2 * hw, .5, .4, fx, 2.5, -.2, 'b');
    k.mat('glass', '#46545c'); strips(k, n, (a, b) => { const [x0, y0] = P(a, R), [x1, y1] = P(b, R); k.quad([x0, cy, -.38], [x1, cy, -.38], [x1, y1, -.38], [x0, y0, -.38]); }); k.box(2 * R, cy - 2.9, .05, fx, 2.9, -.4, 'b');
    if (L < 2) { k.mat('paint', WHITE); for (const u of [-1.18, 0, 1.18]) k.box(.09, Math.sqrt(R * R - u * u), .06, fx + u, cy, -.34, 'b');
      strips(k, n, (a, b) => { const o = .1, q = (t, r, z) => [...P(t, r), z]; k.quad(q(a, R + .3, o), q(b, R + .3, o), q(b, R + .4, o), q(a, R + .4, o)); k.quad(q(a, R + .4, o), q(b, R + .4, o), q(b, R + .4, 0), q(a, R + .4, 0)); k.quad(q(a, R + .3, 0), q(b, R + .3, 0), q(b, R + .3, o), q(a, R + .3, o)); }); // archivolt
      for (const s of [-1, 1]) k.at(fx + s * 1.9, 5.2, 0, () => { k.rotX(Math.PI / 2); k.lathe([[.31, 0], [.31, .06], [.25, .06], [.22, .03], [.12, .03], [.1, .07], [0, .07]], { seg: 18 }); }); k.box(.34, .42, .2, fx, 5.0, .1, 'b'); k.ellipsoid(.24, .2, .12, { x: fx, y: 5.3, z: .16, seg: 10 }); }
    if (!L) { k.mat('emissive', '#ffc24a').solid(false); for (let i = 1; i < 24; i++) { const [x, y] = P(i / 24, R + .12); k.ellipsoid(.035, .035, .05, { x, y, z: .05, seg: 6 }); } k.solid(true); }
    // pilasters, caps, cornice
    for (const [x, w] of [[-2.38, .66], [W / 2 - .3, .6]]) { k.mat('brickpaint', RED).box(w, 3.0, .5, x, 2.5, -.2, 'b'); k.mat('paint', WHITE).box(.2, 2.3, .04, x, 2.6, .07, 'b'); k.box(w + .06, .14, .6, x, 5.42, -.16, 'b'); k.box(w, .5, .52, x, 5.5, -.18, 'b'); k.box(w + .08, .14, .62, x, 5.98, -.15, 'b'); k.mat('brickpaint', RED).box(w, 1.2, .5, x, 6.1, -.2, 'b'); }
    k.mat('paint', WHITE).box(2 * hw, .5, .5, fx, 6.0, -.2, 'b'); k.sweep([[.06, 6.42], [.12, 6.5], [.42, 6.6], [.46, 6.82], [-.2, 6.88]], [[fx - hw - .1, 0], [fx + hw + .1, 0]], { closed: false }); if (!L) for (let x = -hw; x < hw; x += .2) k.box(.1, .1, .14, fx + x, 6.4, .1, 'bu');
    // curved red parapet with a row of yellow bulbs
    const prof = [[-2.72, 7.28], [-1.55, 7.28], [-1.3, 7.4], [-1.1, 7.58], [-.9, 7.62], [-.42, 7.62], [-.3, 7.8], [0, 7.9], [.3, 7.8], [.42, 7.62], [.9, 7.62], [1.1, 7.58], [1.3, 7.4], [1.55, 7.28], [2.7, 7.28]].map(([x, y]) => [x + fx, y]);
    for (let i = 0; i < prof.length - 1; i++) { const [a, ya] = prof[i], [b, yb] = prof[i + 1]; k.mat('brickpaint', RED).quad([a, 6.8, 0], [b, 6.8, 0], [b, yb, 0], [a, ya, 0]).quad([b, 6.8, -.35], [a, 6.8, -.35], [a, ya, -.35], [b, yb, -.35]); k.mat('paint', '#a52a26').quad([a, ya, .12], [b, yb, .12], [b, yb, -.4], [a, ya, -.4]).quad([a, ya - .12, .12], [b, yb - .12, .12], [b, yb, .12], [a, ya, .12]).quad([a, ya - .12, 0], [b, yb - .12, 0], [b, yb - .12, .12], [a, ya - .12, .12]); }
    if (!L) { k.mat('emissive', '#ffc24a').solid(false); for (let i = 0; i < prof.length - 1; i++) { const [a, ya] = prof[i], [b, yb] = prof[i + 1], m = Math.max(1, Math.round(Math.hypot(b - a, yb - ya) / .24)); for (let j = 0; j < m; j++) k.ellipsoid(.04, .04, .04, { x: a + (b - a) * j / m, y: ya + (yb - ya) * j / m - .06, z: .15, seg: 6 }); } k.solid(true); }
    // the signs, in plain lettering
    k.solid(false); k.at(.15, 3.02, .55, () => { const w = 4.6, h = 1.3; k.mat('paint', '#a02c2a').box(w, h, .5, 0, 0, -.25); if (L < 2) for (let i = 0; i < 5; i++) k.at(-w / 2 - .02, 1.1 - i * .23, -.25, -Math.PI / 2, () => k.text("BEN'S"[i], { size: .17, color: '#f1eee6', font: 'sans-serif', weight: 700 })); k.glow(.8); k.mat('paint', '#e4e4dc'); k.box(1.22, h - .1, .02, -1.64, .05, .01, 'b'); k.box(1.12, h - .1, .02, 1.69, .05, .01, 'b'); k.mat('paint', GOLD).box(2.1, h - .1, .02, .06, .05, .01, 'b'); k.glow(.3);
      if (L < 2) { const t = (s, x, y, o) => k.at(x, y, .035, () => k.text(s, o)); const g = { size: .2, color: '#1f5b43', font: 'sans-serif', weight: 700 }; t('CHILI', -1.64, 1.04, g); t('SMOKES', -1.64, .24, { ...g, size: .17 }); t('CHILI', 1.69, 1.04, g); t('BURGERS', 1.69, .24, { ...g, size: .15 }); t("Ben's", .02, .84, { size: .42, color: '#a82622', font: 'cursive', weight: 700 }); t('Chili Bowl', .06, .34, { size: .27, color: '#a82622', font: 'cursive', weight: 700 }); }
      if (!L) { const el = (c, x, y, rx, ry) => k.mat('paint', c).ellipsoid(rx, ry, .02, { x, y, z: .03, seg: 12 }); el('#c8863c', -1.64, .6, .3, .11); el('#8f3524', -1.64, .67, .33, .06); el('#c8863c', 1.69, .7, .2, .1); el('#6a3322', 1.69, .62, .2, .05); el('#c8863c', 1.69, .56, .19, .05); } });
    k.at(.05, 2.55, .5, () => { k.mat('paint', RED).box(1.6, .3, .9, -2.15, 0, -.45, 'b'); k.mat('paint', WHITE).box(4.4, .3, .9, .85, 0, -.45, 'b'); if (L < 2) { k.at(-2.15, .15, .02, () => k.text("SINCE 1958  BEN'S...", { size: .1, color: '#f1eee6', weight: 700 })); k.at(.2, .15, .02, () => k.text('A WASHINGTON LANDMARK', { size: .13, color: '#23635f', font: 'sans-serif', weight: 700 })); k.at(2.45, .15, .02, () => k.text('SINCE 1958', { size: .13, color: '#a82622', weight: 700 })); } });
    k.solid(true);
  });
  // what hangs on the taller house next door (1211, an ordinary building): blade sign, and pink blossoms painted on the wall above the roof
  if (L < 2) k.solid(false).at(3.42, 0, .1, () => { k.mat('paint', '#5d3a36').box(.36, 4.1, 1.15, 0, 6.1, .75); k.box(.36, 1.3, 1.55, 0, 4.85, .85); for (const s of [-1, 1]) k.at(s * .19, 0, .75, s * Math.PI / 2, () => { k.glow(.8).mat('paint', GOLD).box(1.0, 3.95, .02, 0, 6.18, 0, 'b'); k.box(1.4, 1.15, .02, s * -.1, 4.92, 0, 'b'); k.glow(.3); [...'BEN’S'].forEach((c, i) => k.at(0, 9.72 - i * .74, .03, () => k.text(c, { size: .52, color: '#9c2a26', weight: 700 }))); k.at(s * -.1, 5.72, .03, () => k.text('Chili', { size: .28, color: '#9c2a26', font: 'cursive', weight: 700 })); k.at(s * -.1, 5.25, .03, () => k.text('Bowl', { size: .28, color: '#9c2a26', font: 'cursive', weight: 700 })); }); }).solid(true);
  if (L < 2) k.solid(false).at(3.0, 0, -.7, -Math.PI / 2, () => { k.mat('brickpaint', '#b3a5ab').quad([-36, 7, .02], [-.05, 7, .02], [-.05, 11.2, .02], [-36, 11.2, .02]); if (!L) { let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 190; i++) { const u = -.5 - rnd() * 19, y = 7.3 + rnd() * 3.5, r = .3 + rnd() * .12, z = .03 + (i % 5) * .004; k.mat('brickpaint', ['#c98aa8', '#d7a3bb', '#bb7698'][i % 3]); k.poly(Array.from({ length: 8 }, (_, j) => [u + Math.cos(j * Math.PI / 4) * r, y + Math.sin(j * Math.PI / 4) * r, z])); if (i % 3 === 0) { k.mat('brickpaint', '#7f3350'); k.poly(Array.from({ length: 5 }, (_, j) => [u + Math.cos(j * 1.2566) * .09, y + Math.sin(j * 1.2566) * .09, z + .02])); } } } }).solid(true);
  k.light(0, 2.4, 1.8, { r: 9, color: '#ffcf8a' });
}

export function build(k) { lincoln(k); k.at(19, 0, .05, () => bens(k)); }
