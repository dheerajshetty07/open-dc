import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Peace Monument', lon: -77.012327, lat: 38.890638, front: 289, glow: .55, replaces: ['b1849'], lod: [160, 600],
  clear: Kit.circle(14, 20), info: 'The white marble Peace Monument of 1878 honours the Navy dead of the Civil War: at the top Grief weeps on the shoulder of History.' };
const W = '#e6e3da', S = '#dedbd2', TAU = Math.PI * 2;
/** a draped standing figure of height h facing +z */
function robed(k, h, { seed = 0, head = 0, lean = 0, tilt = 0 } = {}) {
  const s = h / 1.8, f = t => 1 + .085 * Math.sin(t * 10 + seed) + .05 * Math.sin(t * 19 + seed * 3);
  k.at(0, 0, 0, () => {
    k.scale(s); k.mat('marble', S).solid(false);
    k.at(0, 0, 0, () => { k.scale(1, 1, .74); k.lathe([[.3, 0], [.26, .3], [.21, .75], [.185, 1.05], [.2, 1.2]], { seg: 48, rFn: f }); k.lathe([[.2, 1.18], [.235, 1.34], [.21, 1.45], [.08, 1.52], [0, 1.52]], { seg: 24 }); });
    k.limb([0, 1.5, 0], [lean * .6, 1.6, tilt * .5], .058, .055);
    k.ellipsoid(.095, .125, .108, { x: lean, y: 1.69 + head, z: tilt, seg: 16 }); k.ellipsoid(.11, .1, .115, { x: lean, y: 1.73 + head, z: tilt - .03, seg: 12 });
    // mantle falling from the shoulder down the back
    k.at(0, 0, -.07, () => { k.scale(1.05, 1, .7); k.lathe([[.33, .15], [.27, .7], [.23, 1.3], [.12, 1.48]], { seg: 40, rFn: f, a0: Math.PI * .55, a1: Math.PI * 1.45 }); });
  });
}
const arm = (k, a, b, c) => { k.limb(a, b, .11, .08); k.limb(b, c, .08, .05); k.ellipsoid(.06, .075, .05, { x: c[0], y: c[1], z: c[2], seg: 8 }); };
function cherub(k, s) {
  k.mat('marble', S).solid(false); k.ellipsoid(.22, .26, .19, { y: .42 }); k.ellipsoid(.16, .17, .16, { y: .84 });
  for (const x of [1, -1]) { k.limb([x * .1, .28, .02], [x * .17, .22, .38], .11, .08); k.limb([x * .17, .22, .38], [x * .19, -.08, .46], .08, .05); }
  k.limb([s * .2, .56, 0], [s * .38, .7, .18], .065, .045); k.limb([-s * .2, .56, 0], [-s * .3, .34, .24], .065, .045);
}
export function build(k) {
  const L = k.lod;
  // quatrefoil fountain basin
  const n = L ? 48 : 128, out = (R) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, r = R + 1.5 * Math.pow(Math.max(0, Math.cos(2 * t) ** 2), 3); return [Math.sin(t) * r, Math.cos(t) * r]; });
  k.mat('granite', '#b7b2a8');
  k.sweep([[0, -1.2], [.14, .3], [.16, .34], [.16, .48], [-.22, .48], [-.22, .34], [-.2, -.2]], out(5.4));
  k.mat('water').prism(out(5.22), -.6, .26, { walls: false });
  k.mat('marble', W);
  for (let i = 0; i < 3; i++) k.box(6.5 - i * .75, .34, 6.5 - i * .75, 0, i * .34 + (i ? 0 : -.0), 0);
  k.box(6.52, 1.2, 6.52, 0, -1.2, 0, 'u');
  // lower pedestal: waisted block with consoles at the corners
  const sq = a => Kit.rect(a, a);
  k.sweep([[.28, 1.02], [.28, 1.34], [.12, 1.44], [0, 1.6], [0, 2.9], [.12, 3.0], [.3, 3.12], [.3, 3.34], [0, 3.4]], sq(3.1)); k.prism(sq(3.1), 3.34, 3.4, { walls: false });
  if (L < 2) for (let i = 0; i < 4; i++) k.at(0, 0, 0, Math.PI / 4 + i * Math.PI / 2, () => {
    k.mat('marble', W); k.box(.62, 1.6, .62, 0, 1.02, 2.25);
    k.at(0, 2.82, 2.3, () => { k.rotZ(Math.PI / 2); k.at(0, -.34, 0, () => k.cylinder(.3, .68, { seg: 16 })); });
    k.at(0, 1.35, 2.55, () => { k.rotZ(Math.PI / 2); k.at(0, -.34, 0, () => k.cylinder(.24, .68, { seg: 14 })); });
    k.limb([0, 2.7, 2.45], [0, 1.5, 2.68], .14, .11);
    k.box(.8, .18, .8, 0, 3.12, 2.25);
    k.ellipsoid(.36, .36, .36, { y: 3.72, z: 2.2, seg: 18 }); k.cylinder(.18, .14, { y: 3.28, seg: 10 });
  });
  k.mat('marble', W).sweep([[.14, 3.4], [.14, 3.62], [0, 3.7], [0, 4.14], [.12, 4.2]], sq(2.7)); k.prism(sq(2.7), 4.14, 4.2, { walls: false });
  // shaft, its cornice and the top plinth
  k.sweep([[.16, 4.2], [.16, 4.48], [0, 4.62], [-.06, 8.3], [.06, 8.42], [.08, 8.6], [.36, 8.82], [.38, 9.02], [.1, 9.12], [-.1, 9.2], [-.1, 9.52], [-.02, 9.58], [-.02, 9.72]], sq(2.3));
  k.prism(sq(2.26), 9.64, 9.72, { walls: false });
  if (L < 2) for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => {
    k.mat('marble', '#d9d6cd').solid(false);
    for (const x of [-.82, .82]) k.box(.07, 3.2, .06, x, 4.85, 1.14);
    k.box(1.71, .07, .06, 0, 8.02, 1.14);
    // carved wreath and ribbon in the frieze
    for (let j = 0; j < 14; j++) { const a = j / 14 * TAU; k.ellipsoid(.075, .075, .05, { x: Math.cos(a) * .24, y: 8.28 - 0.0 + Math.sin(a) * .17 - .02, z: 1.15, seg: 8 }); }
    for (const s of [1, -1]) k.limb([s * .28, 8.24, 1.14], [s * .72, 8.3, 1.14], .05, .025);
  });
  if (L === 0) k.at(0, 2.55, 1.565, () => { k.text('IN MEMORY OF THE OFFICERS', { size: .085, color: '#77736a' }); k.at(0, -.26, 0, () => k.text('SEAMEN AND MARINES OF THE', { size: .085, color: '#77736a' })); k.at(0, -.52, 0, () => k.text('UNITED STATES NAVY', { size: .085, color: '#77736a' })); k.at(0, -.78, 0, () => k.text('WHO FELL IN DEFENCE OF THE UNION', { size: .07, color: '#77736a' })); });
  if (L === 2) { k.mat('marble', S); for (const x of [-.42, .42]) k.at(x, 9.72, 0, () => k.cylinder(.55, 3.4, { r2: .25, seg: 8 })); return; }
  // Grief hides her face on History's shoulder
  k.at(-.45, 9.72, .05, .35, () => { robed(k, 3.15, { seed: 2, lean: .17, head: -.11, tilt: .02 }); k.mat('marble', S); arm(k, [-.38, 2.45, 0], [-.46, 2.05, .26], [.02, 2.62, .24]); arm(k, [.36, 2.45, 0], [.55, 2.25, .2], [.62, 2.5, .05]); });
  k.at(.42, 9.72, 0, -.12, () => { robed(k, 3.45, { seed: 5, lean: -.04 }); k.mat('marble', S); arm(k, [.42, 2.66, 0], [.54, 2.1, .14], [.34, 2.02, .4]); arm(k, [-.4, 2.66, 0], [-.5, 2.2, .2], [-.12, 2.2, .42]); k.box(.55, .75, .08, .4, 1.92, .42); });
  // Victory with her laurel wreath, facing down Pennsylvania Avenue; Peace with an olive branch behind
  k.at(0, 4.2, 1.5, () => { robed(k, 2.75, { seed: 1 }); k.mat('marble', S); arm(k, [-.3, 2.12, 0], [-.55, 2.35, .12], [-.5, 2.86, .16]); arm(k, [.3, 2.12, 0], [.45, 1.66, .12], [.3, 1.42, .36]);
    for (let j = 0; j < 14; j++) { const a = j / 14 * TAU; k.ellipsoid(.06, .06, .045, { x: -.5 + Math.cos(a) * .2, y: 3.04 + Math.sin(a) * .2, z: .16, seg: 6 }); }
    for (let j = 0; j < 6; j++) k.ellipsoid(.05, .12, .03, { x: .34 + j * .04, y: 1.3 - j * .13, z: .4, seg: 6 }); });
  k.at(0, 4.2, -1.5, Math.PI, () => { robed(k, 2.7, { seed: 7 }); k.mat('marble', S); arm(k, [-.3, 2.08, 0], [-.46, 1.62, .1], [-.3, 1.42, .36]); arm(k, [.3, 2.08, 0], [.5, 1.82, .18], [.52, 2.22, .26]); k.limb([.52, 2.2, .26], [.66, 2.9, .28], .02, .012, 6); for (let j = 0; j < 8; j++) k.ellipsoid(.07, .035, .03, { x: .57 + j * .012 + (j % 2 ? .07 : -.07), y: 2.38 + j * .07, z: .27, seg: 6 }); });
  // the infants Mars and Neptune at Victory's feet
  for (const s of [1, -1]) k.at(s * .95, 3.72, 1.6, s * .35, () => { cherub(k, s); if (s > 0) k.limb([.34, .1, .2], [.5, 1.1, .2], .035, .03, 6); else { k.limb([-.34, .1, .2], [-.55, .9, .2], .035, .03, 6); k.ellipsoid(.13, .13, .08, { x: -.35, y: .25, z: .3, seg: 8 }); } });
  k.light(0, 0, 6, { r: 13, color: '#fff0d8' });
}
