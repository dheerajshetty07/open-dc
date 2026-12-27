// The Willard block, Pennsylvania Avenue NW between 14th and 15th: the 1904 hotel, the 1986 office wing in pink brick, the Willard Center portico and court.
// Eye-level detail that is only needed close by lives in occidental.mjs and cafeduparc.mjs. Heights from DC LiDAR (dsm.tif), plan from DC footprints and curbs.
import { Kit } from '../src/kit/kit.mjs';
import { NAVY, WHITE, FRAME, PINK, SEAM, BRASS, STONE, STONE2, edges, inset, awning, bars, room, globe, handrail, planter, gy } from './_willard_kit.mjs';
export const meta = {
  name: 'Willard InterContinental', x: 255, z: -778.3, front: 180, glow: 0.28, lod: [200, 750],
  replaces: ['b1579', 'b1937', 'b1938'],
  info: 'The Beaux-Arts Willard of 1904, where presidents-elect have stayed and Martin Luther King Jr. finished his "I Have a Dream" speech.'
};
const ST = '#d6ccb7', ST2 = '#e5dece', BASE = '#d2c8b4', SL = '#5d6773';

export function build(k) {
  const L = k.lod;
  const floors = [ // y, h, window height, sill y within floor
    [0, 6, 4.3], [6, 3.9, 2.4], [9.9, 3.9, 2.5], // base
    [13.8, 3.65, 2.25], [17.45, 3.6, 2.2], [21.05, 3.6, 2.2], [24.65, 3.6, 2.2], [28.25, 3.6, 2.2], [31.85, 3.65, 2.2], // shaft
    [36.3, 3.4, 2.1]];
  // one straight stretch of the stone facade, y 0..40
  const facade = (l, { rich = true, bay = 3.3, doors = false, awn = false, odd = false } = {}) => {
    const n = l < 2.2 ? 0 : Math.max(1, Math.round((l - .8) / bay)) | (odd ? 1 : 0), s = (l - .8) / Math.max(1, n), X = i => (i - (n - 1) / 2) * s, w = Math.min(1.5, s * .55);
    const base = [], up = [];
    for (let i = 0; i < n; i++) floors.forEach(([y, h, wh], f) => {
      const o = { x: X(i), y: y + (f === 0 ? .9 : .8), w: f < 2 ? w * 1.2 : w, h: wh, reveal: .35, mull: L ? [1, 2] : rich ? [2, 3] : [1, 2], frame: { mat: 'paint', tint: FRAME, w: .09 } };
      if (doors && f === 0 && Math.abs(X(i)) < 4) { o.w = 2.1; o.h = 4.5; o.y = .86; o.fill = 'void'; o.mull = undefined; }
      if (f === 0 && rich) o.arch = 'seg';
      if (f < 2) base.push(o); else up.push({ ...o, y: o.y - 9.9 });
    });
    if (L === 1 && !rich) { k.mat('limestone', ST).wall(l, 40, []); k.mat('glass', '#45505a'); for (let i = 0; i < n; i++) for (const [y, , wh] of floors) k.box(w, wh, .04, X(i), y + .8, .03, 'budlr'); return; }
    if (L === 2) { k.mat('limestone', ST).wall(l, 40, []); for (let i = 0; i < n; i++) k.mat('glass', '#45505a').box(w, 33, .04, X(i), 4, .03, 'bud'); return; }
    k.mat('rusticated', BASE).wall(l, 9.9, base);
    k.at(0, 9.9, 0, () => k.mat('limestone', ST).wall(l, 30.1, up));
    k.mat('limestone', ST2).solid(false);
    // banded stonework between windows
    if (rich && L === 0) for (let y = 14.6; y < 35; y += 1.2) { let a = -l / 2; for (let i = 0; i < n; i++) { const b = X(i) - w / 2 - .25; if (b - a > .15) k.box(b - a, .1, .05, (a + b) / 2, y, .025, 'b'); a = X(i) + w / 2 + .25; } if (l / 2 - a > .15) k.box(l / 2 - a, .1, .05, (a + l / 2) / 2, y, .025, 'b'); }
    if (rich) for (let i = 0; i < n; i++) floors.forEach(([y, h, wh], f) => {
      const x = X(i), top = y + (f === 0 ? .9 : .8) + wh;
      if (f === 0) { const dr = doors && Math.abs(x) < 4; if (!dr) k.box(.36, .55, .18, x, top - .28, .09, 'b'); if (awn && !dr && Math.abs(x) > (doors ? 7 : 0)) k.at(x, top + .06, .03, () => awning(k, w * 1.2 + .5, { d: 1.05, h: .95, val: NAVY })); return; }
      k.box(w + .36, .16, .24, x, y + .64, .12, 'b'); // sill
      if (L === 0) { k.box(w + .3, .24, .1, x, top, .05, 'b'); k.box(.24, .4, .14, x, top, .07, 'b'); }
      if (f === 3 || (f === 2 && i % 2 === 0)) { k.box(w + .5, .18, .3, x, top + .3, .15, 'b'); if (i % 2 === 0) { const a = w / 2 + .3, yy = top + .48; k.tri([x - a, yy, .22], [x + a, yy, .22], [x, yy + .55, .22]); k.quad([x - a, yy, .02], [x - a, yy, .22], [x, yy + .55, .22], [x, yy + .55, .02]); k.quad([x, yy + .55, .02], [x, yy + .55, .22], [x + a, yy, .22], [x + a, yy, .02]); } }
      if ((f === 3 || f === 2) && i % 2 === 0 && L === 0) { // little iron balconies
        k.box(w + .8, .16, .7, x, y + .48, .35); k.mat('iron', '#2f5a48').box(w + .76, .06, .04, x, y + 1.55, .66); for (let j = 0; j <= 10; j++) k.box(.035, .95, .035, x - w / 2 - .36 + j * (w + .72) / 10, y + .62, .66, 'ud'); k.mat('limestone', ST2); }
    });
    k.solid(true);
  };
  // horizontal courses that wrap a whole outline
  const courses = (ring) => {
    k.mat('limestone', ST2);
    k.sweep([[0, 5.7], [.25, 5.75], [.25, 6.15], [0, 6.2]], ring);
    k.sweep([[0, 13.1], [.2, 13.3], [.9, 13.55], [.9, 13.95], [0, 14.05]], ring);
    k.sweep([[0, 35.2], [.3, 35.45], [1.1, 35.75], [1.15, 36.3], [0, 36.4]], ring);
    k.sweep([[0, 39.2], [.3, 39.5], [1.2, 39.9], [1.25, 40.5], [-.4, 40.7]], ring);
    if (L < 2) { k.sweep([[.18, -1.3], [.18, .9], [0, 1.0]], ring);
      if (L === 0) { k.sweep([[0, 17.3], [.1, 17.35], [.1, 17.55], [0, 17.6]], ring); edges(ring, (l, x, z, a) => k.at(x, 0, z, a, () => { const n = Math.floor(l / .95); k.solid(false); for (let i = 0; i < n; i++) { const px = (i - (n - 1) / 2) * (l / n); k.box(.24, .34, .7, px, 39.45, .5, 'bu'); } k.mat('iron', '#2f5a48'); k.box(l, .06, .05, 0, 37.35, 1.02); for (let i = 0; i < Math.floor(l / .7); i++) k.box(.04, .98, .04, -l / 2 + .35 + i * .7, 36.38, 1.02, 'ud'); k.mat('limestone', ST2); k.solid(true); })); }
    }
  };
  // mansard dormers
  const smallDormer = () => { const w = 1.9; k.mat('limestone', ST2).box(w, 2.5, 1.9, 0, 0, -.95, 'b'); k.mat('glass', '#2c3740').box(1.05, 1.55, .04, 0, .45, .02, 'b'); k.mat('paint', '#e8e4da').box(.07, 1.55, .05, 0, .45, .05, 'b'); k.mat('limestone', ST2).box(w + .3, .2, .4, 0, 2.5, -.1); const a = w / 2 + .1; k.tri([-a, 2.7, .08], [a, 2.7, .08], [0, 3.45, .08]); k.mat('seam', SL).quad([-a, 2.7, -1.6], [-a, 2.7, .08], [0, 3.45, .08], [0, 3.45, -1.6]); k.quad([0, 3.45, -1.6], [0, 3.45, .08], [a, 2.7, .08], [a, 2.7, -1.6]); };
  const oculus = (r = .6) => { k.mat('seam', SL).box(r * 2.3, r * 2.2, 1.5, 0, -r * 1.1, -.9, 'b'); k.mat('limestone', ST2); k.at(0, 0, -.2, () => { k.rotX(Math.PI / 2); k.lathe([[r * 1.35, 0], [r * 1.35, .34], [r, .42], [r * .8, .3], [r * .8, 0]], { seg: 16 }); }); k.mat('glass', '#2c3740').at(0, 0, .0, () => { k.rotX(Math.PI / 2); k.lathe([[r * .82, 0], [0, 0.001]], { seg: 16 }); }); k.mat('limestone', ST2).box(.22, .4, .2, 0, r * 1.2, .05); };
  // the tall ornamental gable that crowns each pavilion
  const crown = (w) => {
    k.mat('limestone', ST2).box(w, 4.4, 1.6, 0, 40.5, -1.1, 'b');
    for (const s of [-1, 1]) { k.mat('glass', '#2c3740').box(1.1, 2.4, .04, s * 1.1, 41.4, -.29, 'b'); k.mat('paint', '#e8e4da').box(.08, 2.4, .05, s * 1.1, 41.4, -.26, 'b'); k.mat('limestone', ST2).box(.5, 4.4, .25, s * (w / 2 - .3), 40.5, -.2, 'b'); if (L < 2) k.at(s * (w / 2 - .3), 45.25, -.6, () => k.lathe([[.34, 0], [.2, .3], [.38, .75], [.12, 1.1], [0, 1.45]], { seg: 10 })); }
    k.box(.3, 3.6, .25, 0, 40.9, -.22, 'b'); k.box(w + .6, .35, 2.0, 0, 44.9, -1.1);
    k.box(3.4, 2.6, 1.2, 0, 45.25, -1.1, 'b'); k.at(0, 46.7, -.42, () => oculus(.75));
    k.mat('limestone', ST2); if (L < 2) for (const s of [-1, 1]) { k.tri([s * 1.7, 45.25, -.55], [s * (w / 2 - .7), 45.25, -.55], [s * 1.7, 47.2, -.55]); if (s < 0) k.tri([s * 1.7, 45.25, -.55], [s * 1.7, 47.2, -.55], [s * (w / 2 - .7), 45.25, -.55]); }
    k.box(4.0, .3, 1.6, 0, 47.85, -1.1); k.at(0, 48.15, -.5, () => k.pediment(4.0, 1.1, .15, { rake: .22 }));
  };

  // ---- the 1904 hotel
  const P0 = [-27, 1.5], P1 = [9.3, 14.3];
  const corner = [[11.6, 14.1], [13.4, 13], [14.5, 11.4], [14.9, 9.4]];
  const H = [P0, P1, ...corner, [14.6, -2], [14.2, -2.4], [14.2, -30], [15.1, -30], [15.1, -42], [14.2, -42], [14.2, -67], [15.1, -67], [15.1, -80.4], [2, -80.4], [2, -79.6], [-47, -79.6], [-47, -80.5], [-59.8, -80.5], [-59.4, -50], [-9, -49.5], [-8, -12.5], [-21.8, -17]];
  edges(H, (l, x, z, a) => {
    const court = (x < -7 && z < -10 && z > -60) || (x > -23 && x < -15 && z < 0);
    const penn = z > 3 && x < 5; k.at(x, 0, z, a, () => facade(l, { rich: !court && x > -58, bay: court ? 3.8 : 3.25, doors: penn, odd: penn, awn: !court && (z > -45 && z < 13 && l > 6) }));
  });
  courses(H);
  // curved mansard and flat roof
  k.mat('seam', SL).sweep([[-.35, 40.6], [-.55, 43], [-1.1, 45.5], [-2.1, 47.8], [-3.2, 49.4], [-3.6, 49.9]], H);
  k.mat('roof', '#8f9092').prism(inset(H, 3.55), 49.6, 49.85, { walls: false });
  k.mat('limestone', ST2).sweep([[-3.35, 49.6], [-3.3, 50.1], [-3.8, 50.15]], H);
  // dormers along the street faces
  edges(H, (l, x, z, a) => {
    const street = z > 0 || x > 13 || z < -78; if (!street || l < 8) return;
    const pav = (x > 14.8) || (x < -50 && z < -78);
    k.at(x, 0, z, a, () => {
      if (pav) { crown(Math.min(9.5, l - 2)); for (const s of [-1, 1]) if (l > 11) k.at(s * (l / 2 - 1.2), 45.6, -1.0, () => oculus(.5)); return; }
      if (z > 3 && l > 20) { for (const g of [-12.6, 0, 12.6]) k.at(g, 0, .1, () => crown(5.6)); for (const px of [-16.8, -8.4, -4.4, 4.4, 8.4, 16.8]) { k.at(px, 41, -.35, () => smallDormer()); if (L < 2) k.at(px, 46.3, -1.12, () => oculus(.6)); } return; }
      const n = Math.max(1, Math.round(l / 4.2));
      for (let i = 0; i < n; i++) { const px = -l / 2 + l * (i + .5) / n; if (Math.abs(px) < 4 && z > 0) continue;
        k.at(px, 41, -.35, () => smallDormer()); if (L < 2) k.at(px, 46.3, -1.12, () => oculus(.6)); }
    });
  });
  // ---- rounded corner turret with slate dome and flag
  k.at(10.2, 0, 9.4, .7, () => {
    k.mat('limestone', ST).at(0, 40.4, 0, () => k.lathe([[4.3, 0], [4.3, 3.8], [4.75, 4.1], [4.75, 4.6], [4.2, 4.7]], { seg: 24 }));
    for (let i = -3; i <= 3; i++) k.push().rotY(i * .55).move(0, 0, 4.28), k.mat('glass', '#2c3740').box(1.0, 2.2, .06, 0, 41.3, .03, 'b'), k.mat('limestone', ST2).box(1.3, .25, .3, 0, 43.5, .1), k.box(.3, 3.6, .25, .85, 40.6, .05), k.pop();
    k.mat('seam', SL).at(0, 45.1, 0, () => { k.lathe([[4.15, 0], [4.0, 1.8], [3.3, 3.6], [2.0, 4.9], [1.2, 5.3]], { seg: 24 }); });
    for (let i = -2; i <= 2; i++) if (L < 2) k.push().rotY(i * .8).move(0, 0, 3.98), k.at(0, 47.0, 0, () => oculus(.55)), k.pop();
    k.mat('limestone', ST2).at(0, 50.3, 0, () => k.lathe([[1.5, 0], [1.5, .4], [1.0, .5], [1.0, 2.0], [1.35, 2.2], [1.35, 2.5], [0, 2.6]], { seg: 16 }));
    k.mat('seam', SL).at(0, 52.8, 0, () => k.dome(1.1, 1.5, { seg: 16 }));
    k.at(0, 54, 0, () => k.flag(8, { w: 2.6 }));
  });
  // ---- Pennsylvania Avenue entrance: four giant Tuscan columns, brass doors, navy and glass marquee out to the kerb
  const ang = Math.atan2(-(P1[1] - P0[1]), P1[0] - P0[0]), mx = (P0[0] + P1[0]) / 2, mz = (P0[1] + P1[1]) / 2, F0 = .86;
  k.at(mx, 0, mz, ang, () => {
    const bay = 37.7 / 11;
    k.mat('granite', '#b9b3a6').box(13.6, F0 + .7, 2.7, 0, -.7, 1.35, 'b'); k.at(0, F0 - .96, 2.7, () => k.steps(9.6, 6, .16, .32, {}));
    // columns on pedestals, porch entablature and balustrade
    for (const x of [-1.5, -.5, .5, 1.5]) k.at(x * bay, F0, 1.75, () => { k.mat('limestone', ST2).box(1.55, 1.05, 1.55); k.box(1.7, .16, 1.7, 0, 1.05, 0); k.at(0, 1.21, 0, () => k.column({ h: 8.75, r: .6, order: 'tuscan', flutes: 0 })); });
    k.mat('limestone', ST2).box(12.6, 1.1, 2.7, 0, 10.82, 1.35, 'b'); k.box(13.1, .2, 3.0, 0, 11.92, 1.5, 'b'); k.box(13.5, .28, 3.25, 0, 12.12, 1.62, 'b');
    if (L < 2) { k.at(0, 12.4, 0, () => k.balustrade([[-6.4, .2], [-6.4, 2.75], [6.4, 2.75], [6.4, .2]], { h: 1.05 })); if (!L) { k.solid(false); for (let i = 0; i < 34; i++) k.box(.18, .18, .16, -6.1 + i * .37, 11.74, 2.76, 'b'); k.solid(true); } }
    // brass doors with transoms, stone hoods over them
    if (L < 2) for (const i of [-1, 0, 1]) k.at(i * bay, F0, -.35, () => {
      room(k, 2.7, 4.5, 2.6, { wall: '#b79a62', back: '#a27a40', floor: '#c9b48c', ceil: '#dcc798', glow: 1 });
      if (!L) { k.glow(1).mat('emissive', '#edc98a').at(0, 3.3, -1.4, () => k.lathe([[.05, .7], [.12, .5], [.42, .3], [.36, .05], [0, -.12]], { seg: 12 })); k.glow(.8).mat('marble', '#c39a5c'); for (const s of [-1, 1]) k.at(s * .95, 0, -1.5, () => k.column({ h: 4.4, r: .22, order: 'corinthian', flutes: 0 })); }
      k.solid(false).mat('gold', BRASS).glow(.4); for (const s of [-1, 1]) k.box(.12, 4.5, .16, s * .99, 0, .03); k.box(1.86, .16, .14, 0, 2.62, .03, 'lr'); k.box(1.86, .12, .14, 0, 4.38, .03, 'lr'); if (!L) for (const x of [-.5, 0, .5]) k.box(.05, 1.6, .06, x, 2.78, .03, 'ud');
      for (const s of [-1, 1]) k.at(s * .47, 0, .02, () => { const w = .92; for (const q of [-1, 1]) k.box(.09, 2.6, .06, q * (w / 2 - .045), 0, 0); k.box(w - .18, .34, .06, 0, 0, 0, 'lr'); k.box(w - .18, .1, .06, 0, 1.05, 0, 'lr'); k.box(w - .18, .1, .06, 0, 2.5, 0, 'lr'); if (!L) k.tube([[-s * .33, .85, .1], [-s * .33, 1.45, .1]], .022, 6); });
      k.glow(.45).solid(true); });
    k.solid(false).mat('limestone', ST2); if (L < 2) for (const i of [-1, 0, 1]) { k.box(2.9, .3, .36, i * bay, F0 + 4.72, .18, 'b'); k.box(3.1, .14, .5, i * bay, F0 + 5.02, .25, 'b'); for (const s of [-1, 1]) k.box(.3, 4.7, .16, i * bay + s * 1.22, F0, .08, 'b'); }
    if (L < 2) for (const x of [-2, 2]) k.at(x * bay - Math.sign(x) * 1.6, F0 + 2.6, .02, () => globe(k, { r: .2 }));
    // marquee: z 3.4 to 10.6, centre bay raised, scalloped valance with a lamp in every scallop
    const zA = 3.3, zB = 10.7, W = 9.6, D = zB - zA, Y = 3.25, wh = '#e9e7df';
    k.mat('paint', NAVY).glow(.35); k.box(W, .3, D, 0, Y, (zA + zB) / 2); k.mat('paint', wh); k.box(W + .1, .07, D + .1, 0, Y + .3, (zA + zB) / 2); k.box(W + .06, .05, D + .06, 0, Y - .02, (zA + zB) / 2);
    k.mat('paint', '#d9cba8').glow(.55).quad([-W / 2 + .2, Y - .035, zA + .2], [W / 2 - .2, Y - .035, zA + .2], [W / 2 - .2, Y - .035, zB - .2], [-W / 2 + .2, Y - .035, zB - .2]); k.glow(.35);
    if (!L) { k.mat('paint', NAVY); for (const x of [-2.6, 0, 2.6]) k.box(.09, .1, D - .4, x, Y - .13, (zA + zB) / 2, 'u'); for (let i = 1; i < 5; i++) k.box(W - .4, .08, .07, 0, Y - .11, zA + i * D / 5, 'u'); k.mat('emissive', '#f0d6a0'); for (const x of [-3.7, -1.3, 1.3, 3.7]) for (const i of [.5, 1.5, 2.5, 3.5, 4.5]) k.ellipsoid(.08, .05, .08, { x, y: Y - .06, z: zA + i * D / 5, seg: 7 }); }
    k.mat('paint', NAVY).box(6.3, .62, .22, 0, Y + .37, zB - .1); k.mat('paint', wh).box(6.45, .07, .3, 0, Y + .99, zB - .1); 
    if (!L) k.at(0, Y + .68, zB + .03, () => k.text('THE · WILLARD · INTER · CONTINENTAL', { size: .2, color: '#eef0f2', spacing: .03, emissive: .5 }));
    // glazed roofs: pyramid in the middle, low hips on the wings
    const hipG = (x, w, y, h, d0, d1) => { const a = w / 2, zc = (d0 + d1) / 2, r = Math.max(0, (d1 - d0) / 2 - a), P = [[x - a, y, d1], [x + a, y, d1], [x + a, y, d0], [x - a, y, d0]], R1 = [x, y + h, zc + r], R0 = [x, y + h, zc - r]; k.mat('glass', '#dfe6e6').glow(.9); k.tri(P[0], P[1], R1); k.quad(P[1], P[2], R0, R1); k.tri(P[2], P[3], R0); k.quad(P[3], P[0], R1, R0); if (L) return; k.mat('paint', NAVY).glow(.3); for (const [u, v] of [[P[0], R1], [P[1], R1], [P[2], R0], [P[3], R0], [R0, R1]]) k.limb(u, v, .045, .045, 5); const lrp = (u, v, t) => u.map((q, i) => q + (v[i] - q) * t); for (let i = 1; i < 4; i++) k.limb(lrp(P[0], P[1], i / 4), R1, .025, .025, 4); for (let i = 1; i < 6; i++) { const t = i / 6; k.limb(lrp(P[1], P[2], t), lrp(R1, R0, t), .025, .025, 4); k.limb(lrp(P[0], P[3], t), lrp(R1, R0, t), .025, .025, 4); } };
    hipG(0, 6.2, Y + 1.02, 1.55, zA + .8, zB - .05); for (const s of [-1, 1]) hipG(s * 3.95, 1.6, Y + .38, .62, zA + .1, zB - .1); k.mat('paint', NAVY).glow(.3).box(6.2, .65, D - .9, 0, Y + .37, (zA + zB) / 2 + .2, 'udf');
    if (!L) { k.mat('iron', '#1c2030').at(0, Y + 2.55, zB - 2.75, () => k.lathe([[.1, 0], [.04, .15], [.12, .3], [.03, .45], [0, .85]], { seg: 8 })); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const c = [s * (3.45 + i * .5), Y + .52, zB + .02], r = .17 - i * .03, q = []; for (let j = 0; j <= 12; j++) { const t = j / 12 * 5.2, R = r * (1 - j / 16); q.push([c[0] + s * R * Math.cos(t), c[1] + R * Math.sin(t), c[2]]); } k.tube(q, .018, 4); } }
    // scallops
    const scal = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / (L ? 1.2 : .4)), a = Math.atan2(-(z1 - z0), x1 - x0); k.at((x0 + x1) / 2, Y - .02, (z0 + z1) / 2, a, () => { for (let i = 0; i < n; i++) { const x = -l / 2 + (i + .5) * l / n, w = l / n; k.mat('paint', wh).glow(.6); for (const f of [1, -1]) { const A = [x - w / 2, 0, 0], B = [x + w / 2, 0, 0], C = [x + w * .3, -.2, 0], E = [x - w * .3, -.2, 0], G = [x, -.27, 0]; f > 0 ? (k.quad(E, C, B, A), k.tri(E, G, C)) : (k.quad(A, B, C, E), k.tri(C, G, E)); } if (!L) k.mat('emissive', '#f3dfae').ellipsoid(.055, .055, .055, { x, y: -.13, z: .05, seg: 6 }); } }); };
    scal(-W / 2, zB, W / 2, zB); scal(W / 2, zB, W / 2, zA); scal(-W / 2, zA, -W / 2, zB);
    k.solid(true).glow(.35); for (const x of [-4.6, -2.65, 2.65, 4.6]) for (const z of [zB - .25, zB - 3.6]) { k.mat('iron', '#1b1d22').box(.16, 1.1, .16, x, -.45, z); k.mat('paint', wh).box(.12, 2.62, .12, x, .62, z); }
    // carpet, bell carts, topiary boxes, rails
    const G = (u, v) => gy(mx + u * Math.cos(ang) + v * Math.sin(ang), mz - u * Math.sin(ang) + v * Math.cos(ang)), Q = (u, v, d) => [u, G(u, v) + d, v];
    k.solid(false); if (L < 2) for (let i = 0; i < 6; i++) for (const [a, b, c, d] of [[-2.3, 2.3, '#33353b', .03], [-2.15, 2.15, '#75777d', .055]]) k.mat('cloth', c).quad(Q(a, 5.7 + i * .8, d), Q(b, 5.7 + i * .8, d), Q(b, 4.9 + i * .8, d), Q(a, 4.9 + i * .8, d));
    if (L < 2) { for (const s of [-1, 1]) { k.at(s * 4.75, F0, 2.75, () => handrail(k, 1.9, .95)); k.at(s * 1.55, F0, 2.75, () => handrail(k, 1.9, .95)); k.at(s * 5.7, G(s * 5.7, 4.7) - .02, 4.7, () => planter(k, { w: .8, h: .75, d: .8, c: NAVY, cone: true, plant: .3, seed: 5 + s })); k.at(s * 5.7, G(s * 5.7, 9.6) - .02, 9.6, () => planter(k, { w: .8, h: .75, d: .8, c: NAVY, cone: true, plant: .3, seed: 8 + s, flowers: ['#d84a4a', '#f0ece4'] })); }
      const cart = () => { k.mat('gold', BRASS).glow(.3); k.box(1.15, .07, .62, 0, .2, 0); k.mat('cloth', '#8c2230').box(1.05, .03, .54, 0, .27, 0, 'b'); k.mat('gold', BRASS); for (const s of [-1, 1]) { const q = []; for (let i = 0; i <= 8; i++) { const t = Math.PI * i / 8; q.push([Math.cos(t) * .53, 1.35 + Math.sin(t) * .45, s * .26]); } k.tube([[.53, .25, s * .26], ...q, [-.53, .25, s * .26]], .022, 6); } k.tube([[0, 1.8, -.26], [0, 1.86, 0], [0, 1.8, .26]], .022, 5); k.mat('iron'); for (const x of [-.45, .45]) for (const z of [-.22, .22]) k.box(.05, .18, .16, x, 0, z); };
      if (!L) { k.at(-3.55, G(-3.55, 6.6) + .01, 6.6, .25, cart); k.at(3.6, G(3.6, 7.7) + .01, 7.7, -.4, () => { cart(); k.mat('cloth', '#3a3f4c').box(.62, .42, .4, -.1, .3, 0); k.mat('cloth', '#5e3b26').box(.45, .55, .26, .12, .72, 0); }); } }
    k.solid(true).glow(.45);
    // flags lean out from the porch balustrade
    if (L < 2) for (const x of [-5.15, -1.72, 1.72, 5.15]) k.at(x, 12.5, 2.9, () => { k.rotX(.72); k.flag(3.6, { w: 1.9 }); });
    for (const x of [-3, 3]) k.light(x, 0, 7, { r: 10, s: 1.3 }); k.light(0, 0, 3.4, { r: 9, color: '#ffd28e', s: 1.4 });
  });
  for (let z = -70; z < 0; z += 17) k.light(17, 0, z, { r: 12, s: .7 });

  // ---- the 1986 office wing: four pink-brick pavilions stepping up to the north-east, each with its own seamed mansard, oculi and gable
  const CR = '#ddd0b4', win = (o, w, h, y, x) => o.push({ x, y, w, h, reveal: .2, mull: L ? undefined : [1, 2], frame: { mat: 'paint', tint: FRAME, w: .07 } });
  // one brick face: l long, from y0 up to eave e; top: gable on it
  const bay5 = l => { const c = l / 2; if (l < 3) return []; if (l > 13 && l < 16) return [[-5.3, 1.75], [-2.17, .84], [0, 1.95], [2.17, .84], [5.3, 1.75]]; const n = Math.max(3, Math.round(l / 2.45) | 1), s = (l - .9) / n; return Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * s, i % 2 ? .82 : Math.min(1.65, s * .78)]); };
  const brick2 = (l, y0, e, { base = 0 } = {}) => {
    const B = bay5(l), up = [], lo = [], T = base ? 9.3 : y0, ys = []; for (let y = e - 5.25; y > T + .3; y -= 3.55) ys.push(y); const lev = [e - 5.25 + 0, ...ys.slice(1)];
    if (L < 2) for (const [x, w] of B) { for (const y of lev) if (y > T + .3) win(up, w, y === lev[0] ? 2.25 : 2.05, y - T, x); if (base) { win(lo, w + .3, 2.5, 5.9 - base, x); if (base < 1.4) win(lo, w + .3, 2.3, 2.55 - base, x); } }
    if (base) k.at(0, base, 0, () => k.mat('limestone', STONE).wall(l, T - base, lo, { t: .4 }));
    k.at(0, T, 0, () => k.mat('brickpaint', PINK).wall(l, e - T - .6, up, { t: .4 }));
    k.solid(false);
    if (L === 2) for (const [x, w] of B) for (const y of lev) k.mat('glass', '#3b4650').box(w, 2.1, .04, x, y, .03, 'bud');
    if (L < 2 && l > 3) { k.mat('limestone', CR);
      const yb = e - 5.8; if (yb > T) { // balcony on scrolled consoles
        k.box(l + .1, .16, .95, 0, yb - .1, .47, 'b'); k.box(l + .3, .2, 1.15, 0, yb + .06, .57, 'b'); if (!L) for (const i in B) for (const s of [-1, 1]) { const x = B[i][0] + s * (B[i][1] / 2 + .38); if (Math.abs(x) > l / 2 - .2 || (s > 0 && +i < B.length - 1 && B[+i + 1][0] - B[+i + 1][1] / 2 - x < .7)) continue; k.box(.36, .45, .8, x, yb - .55, .4, 'b'); k.box(.34, .5, .56, x, yb - 1.05, .28, 'b'); k.box(.32, .75, .3, x, yb - 1.8, .15, 'b'); k.box(.38, .16, .42, x, yb - 1.92, .21, 'b'); }
        k.mat('iron', '#1e2422'); k.box(l + .2, .05, .05, 0, yb + 1.2, 1.06); k.box(l + .2, .04, .04, 0, yb + .4, 1.06); if (!L) for (let i = 0; i <= l / .26; i++) k.box(.02, .8, .02, -l / 2 + i * .26, yb + .4, 1.06, 'udlr'), i % 6 || k.box(.05, 1.0, .05, -l / 2 + i * .26, yb + .22, 1.06, 'ud'); }
      k.mat('limestone', CR); k.box(l + .1, .1, .1, 0, e - 2.55, .05, 'b'); k.box(l + .2, .22, .28, 0, e - 2.4, .14, 'b'); k.box(l + .1, .16, .12, 0, e - .6, .06);
      if (!L) for (const o of up) { const y = T + o.y; k.box(o.w + .3, .13, .14, o.x, y - .13, .07, 'b'); if (y < yb) { k.mat('brickpaint', '#dcbba6'); for (const s of [-1, 1]) k.box(.05, o.h + .3, .04, o.x + s * (o.w / 2 + .3), y - .02, .02, 'b'); k.mat('limestone', CR); } } }
    k.solid(true);
  };
  const brickAt = (l, y, e, o) => k.at(0, -y, 0, () => brick2(l, y, e, o));
  const bullseye = r => { k.mat('limestone', CR); k.at(0, 0, -.5, () => { k.rotX(Math.PI / 2); k.lathe([[r * 1.32, 0], [r * 1.32, .62], [r * 1.22, .7], [r * 1.02, .62], [r * .98, .3]], { seg: 20 }); }); k.mat('glass', '#aeb9b8').at(0, 0, -.12, () => { k.rotX(Math.PI / 2); k.lathe([[r, 0], [0, .001]], { seg: 20 }); }); if (!L) k.mat('paint', FRAME).box(.05, r * 1.9, .05, 0, -r * .95, -.08), k.box(r * 1.9, .05, .05, 0, -.025, -.08); };
  const pdorm = (w = 1.25, h = 1.7) => { k.mat('limestone', CR).box(w + .65, h + .3, 2.0, 0, 0, -1.0, 'b'); k.mat('glass', '#54606a').box(w, h, .03, 0, .18, .03, 'b'); if (!L) k.at(0, .18, .06, () => bars(k, w, h, 1, 2, { b: .06, d: .05 })); k.mat('limestone', CR).box(w + 1.0, .16, 2.2, 0, h + .3, -.9); const a = w / 2 + .5, y = h + .46; k.tri([-a, y, .2], [a, y, .2], [0, y + .62, .2]); k.mat('seam', SEAM); k.quad([-a, y, -2], [-a, y, .22], [0, y + .64, .22], [0, y + .64, -2]); k.quad([0, y + .64, -2], [0, y + .64, .22], [a, y, .22], [a, y, -2]); };
  const gable = (e, r, big) => { const w = big ? 4.9 : 3.8; k.mat('brickpaint', PINK).box(w, 2.6, 1.6, 0, e - .6, -.62, 'b'); k.mat('glass', '#54606a').box(1.35, 1.75, .03, 0, e - .35, .2, 'b'); if (!L) { k.at(0, e - .35, .22, () => bars(k, 1.35, 1.75, 2, 2, { b: .06, d: .05 })); k.mat('brickpaint', '#dcbba6'); for (const s of [-1, 1]) k.box(.5, 1.9, .05, s * 1.45, e - .4, .2, 'b'); }
    k.mat('limestone', CR).box(w + .5, .16, 2.0, 0, e + 1.9, -.6); k.box(w + .8, .22, 2.3, 0, e + 2.06, -.6);
    const a = big ? 1.75 : 1.45, y = e + 2.28; k.box(a * 2, 1.7, 1.3, 0, y, -.55); for (const s of [-1, 1]) { k.box(.5, 1.35, 1.0, s * (a + .3), y, -.55); k.box(.75, .2, 1.3, s * (a + .3), y + 1.35, -.55); }
    k.at(0, y + 1.65, -1.2, () => { k.rotX(Math.PI / 2); k.lathe([[0, 0], [a + .1, 0], [a + .1, 1.3], [a - .15, 1.42], [a - .3, 1.3], [0, 1.3]], { seg: 22, a0: Math.PI / 2, a1: Math.PI * 1.5 }); }); k.at(0, y + 1.35, .12, () => bullseye(big ? .88 : .72)); k.mat('limestone', CR).box(.34, .6, .4, 0, y + 1.6 + a, .05); };
  const PV = [
    { e: 25.6, r: 30.3, y: 1, p: [[-76.5, -17.3], [-70.1, -17.3], [-70.05, -13.65], [-55, -13.65], [-54.75, -24.7], [-74, -24.7]], f: [[-62.52, -13.65, 15, 1]] },
    { e: 32.6, r: 37, y: 2, p: [[-74, -24.5], [-54.7, -24.5], [-54.6, -22.8], [-45.7, -22.8], [-46.2, -33.3], [-71.4, -33.3]], f: [[-50.15, -22.8, 8.9], [-64.3, -24.5, 0]] },
    { e: 39.6, r: 43.8, y: 3.5, p: [[-71.4, -33.1], [-46.3, -33.1], [-46.3, -31.8], [-36.6, -31.8], [-36.45, -41.9], [-60, -41.9], [-60, -50.4], [-68.3, -50.4], [-68.1, -41.8]], f: [[-41.5, -31.8, 9.7], [-58.8, -33.1, 0]] },
    { e: 44.2, r: 49.9, y: 4, p: [[-60, -41.7], [-36.5, -41.7], [-36.4, -41], [-27.5, -41.1], [-27.6, -49.6], [-60, -49.6]], f: [[-32, -41.05, 8.9], [-48.2, -41.7, 0]] }];
  k.glow(.16);
  PV.forEach((V, vi) => { const { e, r, p } = V, prev = vi ? PV[vi - 1] : null;
    edges(p, (l, x, z, a) => { const nx = Math.sin(a), nz = Math.cos(a); if (nz < -.5) return; // north sides are buried
      const over = prev && nz > .5 && Math.abs(z - (prev.p[4][1] + .2)) < .3 && l > 10, side = Math.abs(nx) > .7, west = nx < -.5, y0 = over ? prev.r - .3 : V.y - 1.5, occ = vi === 0 && l > 14;
      k.at(x, 0, z, a, () => { if (over) { k.at(0, y0, 0, () => k.mat('brickpaint', PINK).wall(l, e - y0 - .5, [])); return; }
        if (occ) k.at(0, 5.2, 0, () => brickAt(l, 5.2, e, { base: 5.2 })); else k.at(0, V.y - 1.5, 0, () => brickAt(l, V.y - 1.5, e, { base: west ? 0 : V.y - 1.5 }));
        if (L < 2 && !west && l > 5 && !side) { k.solid(false).mat('limestone', STONE2); k.box(l + .1, .22, .2, 0, 9.2, .1, 'b'); if (!occ && y0 < 6) k.box(l + .1, .3, .24, 0, 5.1, .12, 'b'); for (const [bx, bw] of bay5(l)) if (!L || bw > 1) { k.at(bx, 8.5, .04, () => awning(k, bw + .5, { d: .9, h: .75, val: NAVY })); if (!occ) k.at(bx, 5.05, .04, () => awning(k, bw + .5, { d: .8, h: .6, val: NAVY })); } k.solid(true); }
        if (L < 2 && l > 5) for (const [bx, bw] of bay5(l)) if (bw > 1 && Math.abs(bx) > .5 && !(west && Math.abs(bx) > 5)) { k.at(bx, e - .45, -.15, () => pdorm(1.15, 1.6)); if (!L || !side) k.at(bx, e + 3.05, -.72, () => bullseye(.8)); } }); });
    k.mat('seam', SEAM).sweep([[0, e - .5], [-.12, e + .9], [-.55, e + 2.4], [-1.35, r - 1.0], [-2.3, r - .15], [-2.6, r]], p);
    if (L < 2) edges(p, (l, x, z, a) => { if (Math.cos(a) < -.5 || Math.sin(a) < -.5 && l > 12) return; k.at(x, 0, z, a, () => { k.solid(false).mat('seam', '#59636f'); const q = [[0, e - .5], [-.12, e + .9], [-.55, e + 2.4], [-1.35, r - 1.0], [-2.3, r - .15]], n = Math.floor(l / .55); if (!L) for (let i = 1; i < n; i++) { const X = -l / 2 + i * l / n; if (l / 2 - Math.abs(X) < 1.2) continue; for (let j = 0; j < 4; j++) { const [z0, y0] = q[j], [z1, y1] = q[j + 1]; k.quad([X - .025, y0, z0 + .05], [X + .025, y0, z0 + .05], [X + .025, y1, z1 + .05], [X - .025, y1, z1 + .05]); } } k.box(l - 3.6 > 0 ? l - 3.6 : l * .5, .22, .26, 0, r - .16, -2.35); k.solid(true); }); });
    k.mat('roof', '#8f9092').prism(inset(p, 2.5), r - .3, r + .02, { walls: false });
    if (L < 2) for (const [fx, fz, fw, big] of V.f) k.at(fx, 0, fz, () => { if (!fw && L) return; gable(fw ? e : e, r, big); });
  });
  // flags on the front pavilion's crest: US, and still cloths in the colours of DC, Maryland and the navy house flag
  if (L < 2) { k.at(-50.15, 39.4, -23.6, () => k.flag(6, { w: 2.2 })); [[-56.6, 34.2, -18.8, ['#eceae6', '#b8202e', '#eceae6']], [-59.4, 33.4, -16.6, ['#c99a1f', '#1b1a1a', '#b3202a']], [-62.52, 31.8, -14.1, ['#1b2447', '#1b2447', '#141b36']]].forEach(([x, y, z, c]) => k.at(x, y, z, () => { k.solid(false).mat('paint', '#d9d9d6').cylinder(.06, 6.4, { r2: .04, seg: 6 }); k.mat('gold').ellipsoid(.12, .12, .12, { y: 6.45, seg: 8 }); c.forEach((q, i) => { k.mat('cloth', q); const f = .12 + i * .24; k.quad([f - .06, 4.0 - i * .25, .05], [f + .2, 3.75 - i * .25, .12 - .1 * (i % 2)], [f + .18, 6.2 - i * .4, .1], [f - .1, 6.3 - i * .35, .03]); k.quad([f - .1, 6.3 - i * .35, .02], [f + .18, 6.2 - i * .4, .09], [f + .2, 3.75 - i * .25, .11 - .1 * (i % 2)], [f - .06, 4.0 - i * .25, .04]); }); k.solid(true); })); }

  k.glow(.3);
  // ---- cafe wing between the court and the hotel, 11.9 m with a stone balustrade; its street front is in cafeduparc.mjs
  const C = [[-38.8, -4.15], [-38.75, -23.2], [-14.3, -23.2], [-14.3, -15], [-21.4, -15.2], [-25.6, -4.05]];
  edges(C, (l, x, z, a) => { const front = z > -5, court = x < -38; k.at(x, 0, z, a, () => { const o = []; if (L < 2 && front) { for (const [bx, w, h] of [[-3.75, 2.5, 3.0], [.95, 3.7, 3.0]]) o.push({ x: bx, y: 1.55, w, h, fill: 'void', reveal: .35 }), o.push({ x: bx, y: 6.9, w: w - .3, h: 2.5, reveal: .3, mull: [3, 2], frame: { mat: 'paint', tint: FRAME, w: .08 } }); o.push({ x: 5.35, y: 6.9, w: .7, h: 2.5, reveal: .3, mull: [1, 2], frame: { mat: 'paint', tint: FRAME, w: .08 } }); }
      if (L < 2 && court) for (let i = 0; i < 4; i++) o.push({ x: 7.1 - i * 3.6 - 2.2, y: 3.6, w: 1.9, h: 2.7, reveal: .25, mull: [2, 2], frame: { mat: 'paint', tint: FRAME, w: .08 } }), o.push({ x: 7.1 - i * 3.6 - 2.2, y: 7.3, w: 1.9, h: 2.1, reveal: .25, mull: [2, 2], frame: { mat: 'paint', tint: FRAME, w: .08 } });
      k.mat('limestone', STONE).wall(l, 11.9, o); if (L === 2 && front) k.mat('glass', '#3b4650').box(8, 7, .04, -1, 1.6, .03, 'b'); if (L < 2 && court) for (let i = 0; i < 4; i++) k.at(4.9 - i * 3.6, 6.45, .03, () => awning(k, 2.4, { d: 1.0, h: .8, val: NAVY })); }); });
  k.mat('limestone', STONE2); k.sweep([[0, 5.05], [.1, 5.1], [.16, 5.4], [0, 5.5]], C); k.sweep([[0, 10.2], [.12, 10.25], [.12, 10.5], [0, 10.55]], C); k.sweep([[0, 11.1], [.2, 11.25], [.55, 11.5], [.6, 11.85], [0, 11.95]], C); k.mat('roof', '#9a958b').prism(C, 11.7, 11.9, { walls: false });
  if (L < 2) k.at(0, 11.95, 0, () => k.mat('limestone', STONE2).balustrade([[-38.5, -9.8], [-38.5, -4.45], [-25.9, -4.35]], { h: 1.1 }));
  k.mat('limestone', STONE).prism([[-27.6, -36.2], [-14.2, -36.2], [-14.2, -23], [-27.6, -23]], 2, 9.3); k.mat('roof', '#9a958b').prism([[-27.5, -36.1], [-14.3, -36.1], [-14.3, -23.1], [-27.5, -23.1]], 9.25, 9.36, { walls: false });
  // ---- WILLARD CENTER: open portico over the steps into the court
  { const y0 = 2.0, x0 = -57.3, x1 = -38.75, n = 5, s = (x1 - x0 - 1.0) / n, zF = -10.45, zR = -12.0, H = 8.2, X = i => x0 + .5 + i * s;
    k.mat('paver', '#a89684').box(x1 - x0, 2.4, 2.75, (x0 + x1) / 2, y0 - 2.4, -11.2, 'b'); k.mat('granite', '#b5aea2').at((x0 + x1) / 2 - .02, y0 - .9, -9.85, () => k.steps(18.3, 6, .15, .33, {}));
    for (let i = 0; i <= n; i++) { const end = i === 0 || i === n; k.mat('limestone', STONE2); k.at(X(i), y0, zF, () => { if (end) { k.box(1.0, H, 1.0); k.box(1.12, .5, 1.12); k.box(1.14, .3, 1.14, 0, H - .3, 0); } else { k.box(1.24, .62, 1.24); k.at(0, .62, 0, () => k.column({ h: H - .62, r: .47, order: 'tuscan', flutes: 0 })); } }); k.at(X(i), y0, zR, () => { k.box(.85, H, .85); k.box(1.0, .5, 1.0); k.box(1.0, .28, 1.0, 0, H - .28, 0); }); }
    const yE = y0 + H, xc = (x0 + x1) / 2, w = x1 - x0; k.mat('limestone', STONE).box(w, 1.05, 2.7, xc, yE, -11.2); k.mat('limestone', STONE2); k.box(w + .1, .1, 2.82, xc, yE + .3, -11.2); k.box(w + .3, .2, 3.1, xc, yE + 1.05, -11.2); k.box(w + .7, .3, 3.5, xc, yE + 1.25, -11.2);
    if (L < 2) { k.at(0, yE + 1.55, 0, () => k.balustrade([[x0 + .1, -9.75], [x1 - .1, -9.75]], { h: 1.1, pier: s })); k.solid(false); for (const i of [0, 1, n - 1, n]) k.at(X(i), yE + .68, -9.84, () => { k.rotX(Math.PI / 2); k.mat('limestone', STONE2).lathe([[.27, 0], [.27, .06], [.2, .09], [.17, .04], [0, .06]], { seg: 14 }); });
      k.at(xc, yE + .69, -9.82, () => k.text('WILLARD CENTER', { size: .52, color: '#3a332a', weight: 500, spacing: .16 })); k.mat('emissive', '#e6c88e'); for (let i = 0; i < n; i++) k.at(X(i) + s / 2, yE - .03, -11.2, () => { k.box(.34, .05, .34); }); k.solid(true); }
    for (let i = 0; i < n; i++) k.light(X(i) + s / 2, y0, -10.8, { r: 6, color: '#ffd9a0', s: .8 });
    // navy banners on the columns; the first names the restaurant and is legible from across the avenue
    const ban = (x, txt) => k.at(x, y0 + 2.3, zF + .78, () => { k.solid(false).mat('iron', '#1a1c20'); for (const y of [0, 5.0]) k.box(.05, .05, .5, 0, y, -.2); k.box(.95, .04, .04, 0, 5.02, 0); k.box(.95, .04, .04, 0, -.03, 0); k.mat('cloth', '#1f2a5c').glow(.5).box(.88, 5.0, .03, 0, 0, 0); k.solid(true); if (txt) for (const q of [0, 1]) if (!q) k.at(.02, 2.5, .03, () => { k.rotZ(-Math.PI / 2); k.text(txt, { size: .325, color: '#f4f1e8', weight: 600, spacing: .06, emissive: .4 }); }); });
    if (L < 2) { ban(X(1), 'THE OCCIDENTAL'); } }
  // ---- courtyard: round fountain with a cascade, and the inner court's twin
  const fountain = (x, z, y, r) => k.at(x, y - .15, z, () => { k.mat('granite', '#3d3b3a').lathe([[r, 0], [r + .05, .5], [r + .12, .55], [r + .12, .65], [r - .22, .65], [r - .24, .4]], { seg: 32 }); k.solid(false).mat('water', '#6f8c92').at(0, .5, 0, () => k.lathe([[r - .23, 0], [0, .001]], { seg: 32 })); if (L < 2) { k.solid(true).mat('bronze', '#4a4438').lathe([[.42, .4], [.3, .55], [.2, .9], [.34, 1.2], [r * .55, 1.42], [r * .55, 1.5], [0, 1.44]], { seg: 24 }); k.lathe([[.16, 1.4], [.12, 1.9], [r * .3, 2.12], [r * .3, 2.18], [0, 2.14]], { seg: 20 }); k.solid(false).mat('water', '#d7e4e6'); for (const [q, a, b] of [[r * .56, 1.47, .5], [r * .305, 2.15, 1.48]]) k.lathe([[q + .22, b], [q + .13, (a + b) / 2 + .1], [q, a]], { seg: 24 }); k.lathe([[.05, 2.15], [.03, 2.6], [0, 2.75]], { seg: 6 }); } k.solid(true); });
  fountain(-46.8, -18.6, 2.95, 2); fountain(-19.8, -42.8, 4.8, 2.2); k.light(-46.8, 2.9, -16, { r: 9, color: '#ffe2b0', s: .9 }); k.light(-42, 3.6, -26, { r: 9, s: .8 });
}
