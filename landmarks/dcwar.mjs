import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'District of Columbia War Memorial', x: -716.7, z: 209.9, front: 180, glow: 0.45, replaces: ['b1834'], clear: Kit.circle(10.5, 16), lod: [120, 500],
  info: 'A circular Doric temple of Vermont marble, dedicated in 1931 to the 499 Washingtonians who died in the First World War, and built to double as a bandstand.' };
const TAU = Math.PI * 2;
// words placed one by one round a ring so lettering follows the curve
function ringText(k, str, r, y, size, a0 = 0, color = '#5d574c') {
  const adv = size * 0.74, len = str.length * adv; let s = -len / 2;
  for (const ch of str) { if (ch !== ' ') { const a = a0 + (s + adv / 2) / r; k.at(Math.sin(a) * r, y, Math.cos(a) * r, a, () => k.text(ch, { size, color })); } s += adv; }
}
export function build(k) {
  const L = k.lod, P = 1.22;
  k.mat('marble', '#e2ded3');
  // base drum: plinth, die carved with the names, cap moulding
  k.lathe([[6.95, -1.5], [6.95, .18], [6.8, .22], [6.8, .34], [6.62, .4], [6.6, .98], [6.78, 1.04], [6.86, 1.16], [6.86, P], [0, P]], { seg: 64 });
  // inlaid compass floor
  k.mat('granite', '#c3beb4').cylinder(3.4, .012, { y: P, seg: 48 }); k.mat('marble', '#e6e2d8').cylinder(3.0, .02, { y: P, seg: 48 });
  if (L === 0) for (let i = 0; i < 8; i++) k.at(0, P + .022, 0, i * TAU / 8, () => { k.mat('granite', '#8f8a84'); k.tri([-.22, 0, .5], [0, 0, 2.8], [.22, 0, .5]); });
  // names on the die
  if (L === 0) for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * TAU; if (Math.min(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI)))) < .35) continue; k.at(Math.sin(a) * 6.66, 0, Math.cos(a) * 6.66, a, () => { for (let j = 0; j < 4; j++) k.at(0, .86 - j * .12, 0, () => k.text(['JAMES E WALKER · PAUL F ADAMS', 'HARRY C DAVIS · JOHN R SMITH', 'WILLIAM T LEE · ROY M BROWN', 'FRANK A HALL · CARL J WEST'][(i + j) % 4], { size: .06, color: '#8a8478' })); }); }
  // steps north and south, cut in front of the drum
  k.mat('marble', '#ddd9ce');
  for (const a of [0, Math.PI]) k.at(0, 0, 0, a, () => { k.at(0, 0, 6.62, () => k.steps(3.4, 7, P / 7, .32, { cheeks: .45 })); });
  // twelve Doric columns
  k.mat('marble', '#e6e2d8'); const R = 5.35, H = 6.7;
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; k.at(Math.sin(a) * R, P, Math.cos(a) * R, a, () => k.column({ h: H, r: .55, order: 'doric', top: .8 })); }
  // entablature: architrave, plain inscribed frieze, dentilled cornice
  const y = P + H, seg = L === 2 ? 16 : 72;
  k.lathe([[4.75, y], [5.88, y], [5.88, y + .42], [5.96, y + .45], [5.96, y + .55], [5.86, y + .57], [5.86, y + 1.17], [5.98, y + 1.22], [6.02, y + 1.32], [6.38, y + 1.38], [6.4, y + 1.56], [6.52, y + 1.72], [6.0, y + 1.76]], { seg, crease: .99 });
  k.lathe([[4.75, y + 1.76], [4.75, y]], { seg });
  if (L === 0) { k.ring(96, 6.02, () => k.box(.2, .14, .16, 0, y + 1.19, 0, 'b'));
    ringText(k, 'A MEMORIAL TO THE ARMED FORCES FROM THE DISTRICT OF COLUMBIA', 5.89, y + .87, .27, 0);
    ringText(k, 'WHO SERVED THEIR COUNTRY IN THE WORLD WAR', 5.89, y + .87, .27, Math.PI); }
  // low stepped drum and dome
  k.mat('marble', '#dedad0');
  k.lathe([[6.0, y + 1.76], [5.7, y + 1.8], [5.7, y + 2.2], [5.45, y + 2.24], [5.45, y + 2.55], [5.2, y + 2.6]], { seg, crease: .99 });
  k.at(0, y + 2.58, 0, () => k.dome(5.22, 2.55, { seg: 64, rings: 14 }));
  k.lathe([[.55, y + 5.08], [.5, y + 5.25], [.25, y + 5.3], [.3, y + 5.45], [0, y + 5.6]], { seg: 20 });
  // coffered ceiling seen from inside
  k.mat('marble', '#cfcabd'); k.lathe([[4.75, y + 1.3], [3.6, y + 1.3], [3.6, y + 1.55], [2.2, y + 1.55], [2.2, y + 1.75], [0, y + 1.75]], { seg });
  k.light(0, P + 6, 0, { r: 14, color: '#ffe4bb', s: .8 });
}
