// Cafe du Parc, 1401 Pennsylvania Avenue NW: street front of the wing between the Willard hotel and the Willard Center portico, its terrace, and the furniture of the court behind.
// Look from the hotel's own photos (2026): dark metal marquee over wooden double doors, navy striped awning over folding doors, navy box awnings upstairs, navy umbrellas. The wall itself is in willard.mjs.
import { X0, Z0, Y0, NAVY, WHITE, STONE, STONE2, FRAME, BRASS, GREEN, gy, awning, bars, room, globe, umbrella, clothTable, seat, planter, urn, handrail } from './_willard_kit.mjs';
const CX = -32.36, CZ = -4.07, F = 1.55; // middle of the front, wall plane, cafe floor
export const meta = { name: 'Café du Parc', x: X0 + CX, z: Z0 + CZ, y: Y0, front: 180, glow: .35, lod: [85, 260], info: 'The Willard\'s French cafe puts its tables out on Pennsylvania Avenue, across from Pershing Park.' };
const BLUE = '#1d3f86', SCRIPT = '"Snell Roundhand","Apple Chancery","Brush Script MT",cursive', OAK = '#6b4528';
const rail = s => s;
export function build(k) {
  const L = k.lod;
  if (L === 2) { k.mat('cloth', NAVY); for (const x of [-4.6, -.4, 3.6]) k.at(x, gy(CX + x, 1), 3.2, () => umbrella(k, { r: 1.4, c: NAVY })); k.at(.95, 5.05, .04, () => awning(k, 4.3, { d: 1.2, h: 1 })); return; }
  // ---- wall dressing: piers, pilaster, roundels
  k.solid(false).mat('limestone', STONE2); for (const x of [-5.95, -1.7]) { k.box(.95, 9.4, .22, x, .8, .11, 'b'); k.box(1.1, .7, .32, x, .8, .16, 'b'); k.box(1.1, .3, .32, x, 9.9, .16, 'b'); }
  if (!L) for (const x of [-3.75, .95]) { for (const s of [-.9, 0, .9]) k.at(x + s * (x > 0 ? 1.5 : 1), 6.05, .02, () => { k.rotX(Math.PI / 2); k.lathe([[.26, 0], [.26, .07], [.19, .1], [.16, .05], [0, .07]], { seg: 14 }); }); }
  // engaged column on its plinth
  k.solid(true).at(3.95, .7, .5, () => { k.mat('limestone', STONE2).box(1.6, 1.3, 1.5); k.box(1.72, .14, 1.62, 0, 1.3, 0); k.at(0, 1.44, 0, () => k.column({ h: 7.9, r: .56, order: 'tuscan', flutes: 0 })); k.box(1.7, .5, 1.6, 0, 9.34, 0); }); k.solid(false);
  // ---- door bay: oak double doors with diagonal pulls, dark glass marquee
  k.at(-3.75, F, -.35, () => { room(k, 2.8, 3.05, 2.6, { wall: '#c7a974', back: '#9a7038', floor: '#8a6a48', ceil: '#e0cfa6', glow: .95 }); 
    if (!L) { k.glow(.8).mat('paint', '#2b3350').box(1.7, 1.0, .5, .2, 0, -2.2); k.mat('marble', '#e9e4da').box(1.8, .06, .6, .2, 1.0, -2.2); k.glow(1).mat('emissive', '#f0c98a'); for (const x of [-.5, .2, .9]) k.ellipsoid(.1, .13, .1, { x, y: 2.3, z: -1.7, seg: 8 }); for (let i = 0; i < 3; i++) k.mat('wood', '#5a3a20').box(2.0, .05, .22, .2, 1.45 + i * .4, -2.45), [...Array(8)].forEach((_, j) => k.mat('glass', ['#5f7a4a', '#8a5a2a', '#c9b27a'][(i + j) % 3]).box(.08, .24, .08, -.6 + j * .22, 1.5 + i * .4, -2.42)); }
    k.glow(.35).mat('wood', OAK); for (const s of [-1, 1]) k.box(.16, 3, .14, s * 1.17, 0, .03); k.box(2.2, .16, .14, 0, 2.42, .03, 'lr'); k.box(2.2, .12, .14, 0, 2.88, .03, 'lr');
    for (const s of [-1, 1]) k.at(s * .54, 0, .02, () => { bars(k, 1.05, 2.42, 1, 1, { mat: 'wood', tint: OAK, b: .15, d: .07 }); if (!L) { k.mat('gold', BRASS).tube([[-s * .38, .75, .1], [s * .1, 1.75, .1]], .024, 6); } }); });
  k.at(-3.75, 4.75, 0, () => { const w = 3.0, d = 1.5; k.mat('iron', '#20242a').box(w, .3, .07, 0, 0, d); for (const s of [-1, 1]) k.box(.07, .3, d, s * w / 2, 0, d / 2); k.mat('glass', '#c4d0d0').glow(.7).quad([-w / 2, .3, d], [w / 2, .3, d], [w / 2, .62, .03], [-w / 2, .62, .03]); k.quad([-w / 2, .59, .03], [w / 2, .59, .03], [w / 2, .27, d], [-w / 2, .27, d]); k.glow(.35).mat('iron', '#20242a'); for (let i = 0; i <= 4; i++) k.limb([-w / 2 + i * w / 4, .31, d], [-w / 2 + i * w / 4, .64, .04], .025, .025, 4); for (const s of [-1, 1]) k.limb([s * w / 2, .3, d - .1], [s * w / 2, 1.5, .05], .018, .018, 5);
    if (!L) for (let i = 0; i < 15; i++) k.mat('gold', BRASS).ellipsoid(.035, .035, .03, { x: -w / 2 + .1 + i * (w - .2) / 14, y: .15, z: d + .045, seg: 6 }); });
  // ---- folding doors under the striped awning
  k.at(.95, F, -.35, () => { room(k, 3.9, 3.05, 3.2, { wall: '#d0b27c', back: '#a07a42', floor: '#8a6a48', ceil: '#e4d4ac', glow: .95 });
    if (!L) { for (const x of [-1.2, 0, 1.2]) { k.at(x, .02, -1.5, () => { k.glow(.8); clothTable(k, { r: .36, lamp: true }); k.at(0, 0, .66, Math.PI, () => seat(k, { w: .42, iron: '#4a2f1b', c: BLUE })); }); k.glow(1).mat('emissive', '#f0c98a').ellipsoid(.12, .15, .12, { x, y: 2.35, z: -1.5, seg: 8 }); } k.glow(.7).mat('glass', '#c9c2a8').box(2.8, 1.2, .04, 0, 1.2, -3.14, 'b'); k.mat('wood', '#4b3018'); k.box(3.0, .08, .08, 0, 2.4, -3.12); k.box(3.0, .08, .08, 0, 1.14, -3.12); }
    k.glow(.35); for (let i = 0; i < 4; i++) k.at(-1.36 + i * .905, 0, .02, () => bars(k, .9, 2.95, 1, 2, { mat: 'wood', tint: OAK, b: .12, d: .07 })); });
  k.at(.95, 5.12, .05, () => awning(k, 4.3, { d: 1.35, h: 1.05, drop: .34, val: NAVY, scallop: false })); if (!L) k.at(.95, 5.12 - 1.05 - .18, 1.43, () => k.text('Café du Parc', { size: .25, color: '#f4f2ea', font: SCRIPT, weight: 600, spacing: 0, emissive: .35 }));
  // upstairs: navy box awnings
  for (const [x, w] of [[-3.75, 2.5], [.95, 3.7]]) k.at(x, 9.42, .04, () => { k.mat('cloth', NAVY); const h = .95, d = .75, a = w / 2; k.quad([-a, -h, d], [a, -h, d], [a, 0, .03], [-a, 0, .03]); k.quad([-a, -h - .32, d], [a, -h - .32, d], [a, -h, d], [-a, -h, d]); for (const s of [-1, 1]) { k.tri([s * a, -h, d], [s * a, 0, .03], [s * a, -h, .03]); k.quad([s * a, -h - .32, .03], [s * a, -h - .32, d], [s * a, -h, d], [s * a, -h, .03]); } if (!L) k.at(0, -h - .17, d + .03, () => k.text('Café du Parc', { size: .27, color: '#f4f2ea', font: SCRIPT, weight: 600, spacing: 0, emissive: .3 })); });
  for (const x of [-5.95, -1.7]) k.at(x, 3.55, .22, () => globe(k, { metal: 'iron' })); k.at(5.4, 3.55, 0, () => globe(k, { metal: 'iron' }));
  // menu case by the door
  if (!L) k.at(-5.95, 1.9, .24, () => { k.mat('gold', BRASS).box(.5, .7, .05, 0, 0, 0, 'b'); k.mat('paint', '#f3eedf').glow(.9).box(.4, .6, .02, 0, .05, .035, 'b'); k.glow(.35); });
  // three long steps, rails
  k.solid(true).mat('granite', '#bdb6aa'); for (let i = 0; i < 3; i++) k.box(8.8, .7, .45 + i * .36, -1.35, F - .7 - i * .17, (.45 + i * .36) / 2, 'b'); k.solid(false); for (const x of [-1.7, -5.55]) k.at(x, F, .3, () => handrail(k, 1.05, .5));
  k.light(-3.75, 0, 1.6, { r: 7, color: '#ffd08c', s: 1 }); k.light(.95, 0, 1.8, { r: 7, color: '#ffd08c', s: 1 });
  // ---- terrace: navy umbrellas, round white tables, black iron chairs, blue-grey planter boxes, festoon lights. Trees at -39.4,7.4 -30.9,11.3
  k.at(-CX, 0, -CZ, () => { const put = (x, z, a, fn) => k.at(x, gy(x, z), z, a || 0, fn);
    const cafe = (x, z, a, um) => put(x, z, a, () => { k.solid(true).mat('paint', '#efeee9').cylinder(.36, .035, { seg: 16, y: .72 }); k.mat('iron').cylinder(.03, .72, { seg: 6, cap: false }); k.cylinder(.22, .03, { seg: 12 }); k.solid(false); for (const s of [-1, 1]) k.at(0, 0, s * .72, s > 0 ? Math.PI : 0, () => seat(k, { w: .44, c: null })); if (!L) { k.at(s1(x) * .85, 0, .1, -s1(x) * Math.PI / 2, () => seat(k, { w: .44, c: null })); k.mat('glass', '#c9d6da').at(.12, .755, .1, () => k.cylinder(.03, .11, { seg: 7 })); k.mat('paint', '#fff').at(-.1, .757, -.1, () => k.cylinder(.09, .012, { seg: 10 })); } if (um) k.at(.62, 0, -.55, () => umbrella(k, { r: 1.45, c: NAVY })); });
    const s1 = x => Math.round(x * 7) % 2 ? 1 : -1;
    [[-37.4, 1.2], [-34.9, 2.9], [-32.6, .9], [-30.2, 3.1], [-37.0, 4.3], [-32.3, 5.2], [-28.4, 5.6], [-34.7, 6.7]].forEach(([x, z], i) => cafe(x, z, i * .7, i % 2 === 0 || i === 7));
    for (let i = 0; i < 6; i++) { if (i === 3) continue; const x = -38.6 + i * 2.15, z = 8.6 - i * .12; if (Math.hypot(x + 39.4, z - 7.4) > 1.1) put(x, z, .05, () => planter(k, { w: .85, h: .7, d: .85, c: '#4f6074', plant: .75, seed: i + 3, tint: '#3a5730' })); } for (let i = 0; i < 3; i++) put(-39.6, -.2 + i * 2.1, 0, () => planter(k, { w: .85, h: .7, d: .85, c: '#4f6074', plant: .75, seed: i + 13, tint: '#3a5730' })); for (let i = 0; i < 2; i++) put(-26.4 - i * .3, 5.2 + i * 2.2, 0, () => planter(k, { w: .85, h: .7, d: .85, c: '#4f6074', plant: .75, seed: i + 23, tint: '#3a5730' }));
    // festoon from the wall to the trees
    const fest = (a, b, sag, n) => { const q = [], P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let i = 0; i <= 10; i++) q.push(P(i / 10)); k.mat('iron').tube(q, .008, 3); k.mat('emissive', '#ffdf9f'); for (let i = 1; i < n; i++) { const p = P(i / n); k.ellipsoid(.045, .06, .045, { x: p[0], y: p[1] - .07, z: p[2], seg: 5 }); } };
    if (!L) { fest([-38.3, 5.7, -3.9], [-39.3, 5.0, 7.2], .5, 20); fest([-34.06, 5.9, -3.8], [-39.2, 5.0, 7.3], .6, 22); fest([-34.06, 5.9, -3.8], [-31, 5.1, 11.1], .7, 26); fest([-28.4, 5.7, -2.9], [-30.8, 5.1, 11.2], .6, 24); fest([-39.2, 5, 7.4], [-31, 5.1, 11.2], .5, 16); }
    k.light(-36, 0, 3, { r: 8, color: '#ffd596', s: .6 }); k.light(-30.5, 0, 4, { r: 8, color: '#ffd596', s: .6 });
    // ---- the court: striped loungers and green umbrellas round the fountain (paving heights traced from the survey)
    const court = (x, z, y, a, fn) => k.at(x, y, z, a, fn);
    for (const [x, z, y, a, u] of [[-51.6, -16.2, 2.45, 1.2, 1], [-51.8, -19.6, 2.5, 1.7, 0], [-42.2, -15.9, 2.72, -1.2, 1], [-41.7, -20.2, 3.1, -1.8, 0], [-49.2, -21.6, 2.8, 2.6, 1], [-43.6, -22.0, 3.1, -2.7, 1]]) court(x, z, y, a, () => { for (const s of [-1, 1]) k.at(s * .55, 0, 0, () => { seat(k, { w: .62, c: s > 0 ? '#c98a96' : '#e6dcc8' }); }); k.solid(true).mat('paint', '#ece7da').at(0, 0, 1.0, () => { k.cylinder(.3, .03, { seg: 12, y: .45 }); k.solid(false).mat('iron').cylinder(.03, .45, { seg: 6, cap: false }); }); if (u) k.at(0, 0, -.65, () => umbrella(k, { r: 1.4, c: GREEN, fringe: '#e8dfc6' })); });
    if (!L) for (const [x, z, y, i] of [[-53.9, -14.2, 1.85, 1], [-40.2, -13.6, 2.15, 2], [-53.8, -21.8, 2.25, 3], [-39.6, -21.6, 3.55, 4]]) court(x, z, y, 0, () => { planter(k, { w: .9, h: .7, d: .9, c: '#cdc5b4', cone: true, plant: .4, seed: i, flowers: ['#c94f7c', '#efe7ee'] }); });
  });
}
