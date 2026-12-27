// The Occidental, 1475 Pennsylvania Avenue NW: ground floor of the south-west pavilion of the Willard's 1986 office wing, plus its garden patio.
// Facade from the Willard Center's own photo (published 2023); canopy, patio and umbrellas per the 2024 design review and 2025-26 press after the March 2025 reopening. Wall above y 5.2 is in willard.mjs.
import { X0, Z0, Y0, STONE, STONE2, FRAME, BRASS, GREEN, gy, bars, room, globe, umbrella, clothTable, seat, planter, urn, shrub, handrail } from './_willard_kit.mjs';
const CX = -62.5, CZ = -13.65, B = 1.3, SILL = 1.5; // door axis, wall plane, paving at the wall, threshold
export const meta = { name: 'The Occidental', x: X0 + CX, z: Z0 + CZ, y: Y0, front: 180, glow: .3, lod: [85, 260], info: 'Politicians have eaten at the Occidental since 1906, and in 1962 a secret meeting here helped to end the Cuban missile crisis.' };
const STEEL = '#1d2723';
export function build(k) {
  const L = k.lod, W = 15, T = 5.2;
  // ---- the stone front: wide, narrow, door, narrow, wide
  const O = [{ x: -5.3, w: 2.9, y: .75, h: 2.05, r: 1 }, { x: -2.17, w: .84, y: .75, h: 2.05, r: 1 }, { x: 0, w: 2.2, y: SILL - B, h: 2.6, door: 1 }, { x: 2.17, w: .84, y: .75, h: 2.05, r: 1 }, { x: 5.3, w: 2.9, y: .75, h: 2.05, r: 1 }];
  k.at(0, B - .6, 0, () => {
    if (L === 2) { k.mat('limestone', STONE).wall(W, T - B + .6, []); k.mat('glass', '#2a3230'); for (const o of O) k.box(o.w, o.h, .04, o.x, o.y + .6, .03, 'bd'); return; }
    k.mat('limestone', STONE).wall(W, T - B + .6, O.map(o => ({ x: o.x, y: o.y + .6, w: o.w, h: o.h, fill: 'void', reveal: o.door ? .3 : .22 })));
  });
  if (L < 2) k.at(0, B, 0, () => {
    k.solid(false).mat('granite', '#9c968c').box(W, .5, .06, 0, -.4, .03, 'b'); // plinth, broken by the landing
    // drafted joints and string course under the first floor
    k.mat('limestone', '#8f8674'); if (!L) for (const y of [1.0, 1.72, 2.44]) for (const [a, b] of [[-7.5, -6.8], [-3.8, -2.65], [-1.7, -1.15], [1.15, 1.7], [2.65, 3.8], [6.8, 7.5]]) k.box(b - a, .035, .02, (a + b) / 2, y, .01, 'b');
    k.mat('limestone', STONE2); k.box(W, .16, .1, 0, 2.95, .05, 'b'); k.box(W + .1, .12, .22, 0, 3.36, .11, 'b'); k.box(W + .3, .2, .34, 0, 3.48, .17, 'b'); k.box(W + .16, .22, .16, 0, 3.68, .08, 'b');
    for (const o of O) if (!o.door) { // dining-room windows: green steel frame, velvet curtains, lamps on the tables
      const wide = o.w > 2; k.at(o.x, o.y, -.22, () => {
        room(k, o.w + .5, o.h + .1, 1.7, { wall: '#7d6a44', back: '#7d6234', ceil: '#b59f74', glow: .95 }); bars(k, o.w, o.h, 1, 1, { b: .08 }); if (L) return;
        k.glow(.75).mat('cloth', '#4d5c2c'); for (const s of [-1, 1]) for (let j = 0; j < (wide ? 4 : 2); j++) k.box(.09, o.h, .07 + .05 * (j % 2), s * (o.w / 2 - .1 - j * .085), 0, -.2, 'udb'); k.box(o.w, .2, .06, 0, o.h - .22, -.16, 'b');
        if (wide) { k.mat('cloth', '#59682f').box(o.w * .86, .78, .3, 0, 0, -1.3, 'b'); for (const x of [-.72, .72]) { k.glow(.9); k.mat('cloth', '#f1ece0').box(.62, .05, .5, x, .42, -.72); k.mat('emissive', '#d9a55c').at(x, .66, -.72, () => k.lathe([[.1, 0], [.055, .14]], { seg: 8 })); k.mat('gold', BRASS).box(.02, .2, .02, x, .47, -.72); }
          for (let i = 0; i < 6; i++) for (let j = 0; j < 1; j++) { const x = -1.1 + i * .44, y = .92 + j * .46; k.glow(.7).mat('wood', '#3a2413').box(.3, .38, .03, x, y, -1.66, 'b'); k.glow(1).mat('paint', '#d8cdb4').box(.22, .3, .02, x, y + .04, -1.635, 'b'); k.mat('paint', '#3b352c').box(.09, .15, .015, x, y + .1, -1.618, 'b'); } } // the wall of framed statesmen
        k.glow(.3); });
      if (!L && wide) k.at(o.x, o.y + 1.58, -.1, () => { k.at(0, .2, 0, () => k.text('The', { size: .13, color: '#d9b563', weight: 'italic 500', font: 'Georgia,"Times New Roman",serif', spacing: 0, emissive: .35 })); k.text('OCCIDENTAL', { size: .17, color: '#d9b563', weight: 500, spacing: .1, emissive: .35 }); });
    }
    // brass doors and the black and white foyer behind them
    k.at(0, SILL - B, -.3, () => {
      room(k, 2.7, 2.65, 2.4, { wall: '#a08a58', back: '#a87a3c', floor: '#d9d5ca', ceil: '#d8c393', glow: 1 });
      if (!L) { k.glow(.75); for (let i = 0; i < 12; i++) { const a = Math.PI * i / 12, b = Math.PI * (i + .5) / 12, p = t => [Math.cos(t) * 1.25, .02, -1.2 - Math.sin(t) * 1.1]; k.mat('paint', '#1b1a19').tri([0, .02, -1.2], p(a), p(b)); } k.glow(1).mat('emissive', '#e7bd78').ellipsoid(.2, .14, .2, { y: 2.32, z: -1.2, seg: 10 }); k.mat('wood', '#54351c').box(1.0, 1.0, .4, 0, 0, -2.1); k.glow(.9).mat('flowers', '#d6603a').ellipsoid(.34, .3, .25, { y: 1.35, z: -2.05, seg: 9 }); k.mat('hedge', '#5b7434').ellipsoid(.42, .2, .28, { y: 1.18, z: -2.08, seg: 9 }); k.glow(.3); }
      k.mat('gold', BRASS).glow(.35); k.box(.12, 2.6, .12, -1.04, 0, .05); k.box(.12, 2.6, .12, 1.04, 0, .05); k.box(1.96, .14, .12, 0, 2.46, .05, 'lr');
      for (const s of [-1, 1]) k.at(s * .49, 0, .04, () => { const w = .96, h = 2.45; for (const x of [-1, 1]) k.box(.1, h, .06, x * (w / 2 - .06), 0, 0, 'd'); k.box(w - .2, .3, .06, 0, .02, 0, 'lr'); k.box(w - .2, .12, .06, 0, 1.0, 0, 'lr'); k.box(w - .2, .12, .06, 0, h - .12, 0, 'lr'); if (!L) { k.box(.025, .34, .025, -s * .37, .93, .1); for (const y of [.95, 1.25]) k.box(.025, .025, .09, -s * .37, y, .06); } });
    });
    k.glow(.3).solid(true);
    // granite landing with one step
    k.mat('granite', '#b3afa8'); k.box(3.0, SILL - B, 1.7, 0, 0, .85, 'b'); k.box(3.7, .3, 2.0, 0, -.31, 1.0, 'b');
    for (const s of [-1, 1]) k.at(s * 1.42, SILL - B, .35, () => handrail(k, 1.35, .16));
    // four globe lanterns
    k.solid(false); for (const x of [-3.42, -1.42, 1.42, 3.42]) { k.at(x, 1.98, 0, () => globe(k)); k.light(x, 0, .9, { r: 6, color: '#ffd394', s: .8 }); }
    // steel canopy on two rods: dark fascia, raised brass letters, lit underside
    k.at(0, 2.86, 0, () => { const w = 5.7, d = 1.85, h = .76;
      k.mat('iron', STEEL).glow(.12); k.box(w, h, d, 0, 0, d / 2 + .02, 'bd'); k.box(w + .16, .07, d + .1, 0, h, d / 2 + .03); k.box(w + .1, .05, d + .06, 0, h - .09, d / 2 + .02, 'b'); k.box(w + .06, .05, d + .04, 0, 0, d / 2 + .02);
      k.mat('gold', BRASS).glow(.35).box(w + .115, .022, d + .075, 0, h - .115, d / 2 + .02, 'b'); k.box(w + .07, .02, d + .045, 0, .055, d / 2 + .02, 'b');
      k.mat('paint', '#d9cda8').glow(1).quad([-w / 2 + .15, -.012, .15], [w / 2 - .15, -.012, .15], [w / 2 - .15, -.012, d - .1], [-w / 2 + .15, -.012, d - .1]); k.mat('emissive', '#e9c88c'); if (!L) for (let i = 0; i < 5; i++) for (const z of [.55, 1.2]) k.box(.09, .02, .09, -2 + i * 1.0, -.04, z);
      k.mat('iron', STEEL).glow(.1); for (const s of [-1, 1]) { k.limb([s * 2.35, h, d - .35], [s * 2.35, h + 1.05, .06], .022, .022, 6); k.box(.14, .24, .05, s * 2.35, h + .95, .03); }
      k.at(-2.14, .4, d + .045, () => k.text('The', { size: .32, color: '#f0c766', weight: 'italic 600', font: 'Georgia,"Times New Roman",serif', spacing: 0, emissive: .55 }));
      k.at(.5, .37, d + .045, () => k.text('OCCIDENTAL', { size: .38, color: '#f0c766', weight: 600, spacing: .05, emissive: .55 }));
    });
    k.light(0, 0, 1.6, { r: 9, color: '#ffcf8c', s: 1.4 }); k.light(-5, 0, 1.4, { r: 6, color: '#ffc27a', s: .7 }); k.light(5, 0, 1.4, { r: 6, color: '#ffc27a', s: .7 });
  });
  // ---- patio, in Willard plan coordinates. Trees at -70.1,.9  -62,1.7  -56.4,1.8
  k.at(-CX, 0, -CZ, () => { const put = (x, z, a, fn) => k.at(x, gy(x, z), z, a || 0, fn);
    if (L === 2) { for (const [x, z] of [[-70.4, -8], [-66.4, -4.4], [-58.6, -4.4], [-55.6, -8.6]]) put(x, z, 0, () => umbrella(k, { r: 1.5 })); return; }
    // flowers by the door
    const FL = ['#d64f86', '#e9e4ea', '#8d4fa8'], y2 = (x, s) => put(x, -12.75, 0, () => urn(k, { seed: s, flowers: FL, r: .27, h: .6, tint: '#4d6f33' }));
    y2(-64.75, 3); y2(-60.25, 4); put(-64.75, -11.35, 0, () => urn(k, { seed: 7, r: .34, h: .5 })); put(-60.25, -11.35, 0, () => urn(k, { seed: 8, r: .34, h: .5 }));
    for (const x of [-69.2, -67.6, -57.4, -55.9]) put(x, -13.0, 0, () => planter(k, { w: 1.0, h: .4, d: .45, c: '#cdc5b4', plant: .5, tint: '#6b8a3a', seed: -x, flowers: ['#7e63b8'] }));
    // hedge planters round the garden, open on the door axis
    const H = (x, z, a, s, cone) => put(x, z, a, () => planter(k, { w: 1.75, h: .55, d: .5, c: '#26352d', plant: .6, seed: s, flowers: s % 3 ? undefined : ['#f1ece2'], cone }));
    for (let i = 0; i < 6; i++) { const x = -75.2 + i * 1.98; H(x, -.55, 0, i + 1); } for (let i = 0; i < 4; i++) H(-59.6 + i * 1.98, -.55, 0, i + 11); H(-64.35, -1.6, Math.PI / 2, 21, true); H(-60.65, -1.6, Math.PI / 2, 22, true);
    for (let i = 0; i < 5; i++) { H(-76.4, -2 - i * 1.98, Math.PI / 2, i + 30); if (i < 3) H(-52.6, -2 - i * 1.98, Math.PI / 2, i + 40); }
    // tables: loveseats against the edges, chairs opposite, green umbrellas with a cream fringe
    const table = (x, z, a, { love = false, um = true, r } = {}) => put(x, z, a, () => { clothTable(k, { r: r || .46 }); for (const s of [-1, 1]) if (love && s < 0) k.at(0, 0, -.86, () => seat(k, { w: 1.2 })); else k.at(s > 0 && love ? 0 : 0, 0, s * .82, s > 0 ? Math.PI : 0, () => seat(k, {})); if (!love) for (const s of [-1, 1]) if (!L) k.at(s * .82, 0, 0, -s * Math.PI / 2, () => seat(k, {})); if (um) k.at(love ? .95 : .72, 0, love ? -.3 : -.72, () => umbrella(k, { r: 1.5, fringe: '#e8dfc6' })); });
    for (const [x, z] of [[-73.6, -10.6], [-73.6, -6.9], [-73.6, -3.2]]) table(x, z, Math.PI / 2, { love: true });
    for (const [x, z] of [[-70, -9.4], [-70, -5.0], [-66.7, -7.9], [-66.7, -3.6]]) table(x, z, .3);
    for (const [x, z] of [[-58.4, -7.9], [-58.4, -3.6], [-55.3, -10.2]]) table(x, z, -.3); table(-54.6, -5.6, -Math.PI / 2, { love: true });
    for (const [x, z] of [[-72, -7], [-68.5, -5], [-57, -6]]) k.light(x, .7, z, { r: 7, color: '#ffc98a', s: .55 });
    // menu stand
    if (!L) put(-60.55, -3.0, .5, () => { k.solid(false).scale(.78).mat('iron', STEEL).box(.04, 1.25, .04); k.box(.36, .04, .3); k.at(0, 1.2, .02, () => { k.rotX(-.45); k.mat('gold', BRASS).box(.46, .6, .03, 0, 0, 0); k.mat('paint', '#f3eedf').glow(.6).box(.38, .52, .02, 0, .04, .025, 'b'); }); });
  });
}
