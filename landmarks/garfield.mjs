import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'James A. Garfield Monument', lon: -77.012325, lat: 38.888986, front: 240, glow: .5, replaces: ['b1947'], lod: [120, 500],
  clear: Kit.circle(13, 20), info: "John Quincy Adams Ward's 1887 bronze of President Garfield stands on a granite pedestal by Richard Morris Hunt, ringed by figures of the Student, the Warrior and the Statesman." };
const G = '#b3b0a8', B = '#34322a', TAU = Math.PI * 2;
/** three-lobed plan: a drum of radius r0 with square-ended arms of length R and half width w at 60, 180 and 300 degrees */
function lobes(r0, R, w, n) {
  const p = [];
  for (let i = 0; i < n; i++) { const t = i / n * TAU; let r = r0; for (const a of [TAU / 6, TAU / 2, TAU * 5 / 6]) { const d = Math.atan2(Math.sin(t - a), Math.cos(t - a)); if (Math.cos(d) > 0) r = Math.max(r, Math.min(R / Math.cos(d), w / Math.max(1e-6, Math.abs(Math.sin(d))))); } p.push([Math.sin(t) * r, Math.cos(t) * r]); }
  return p;
}
const folds = t => 1 + .09 * Math.sin(t * 9) + .05 * Math.sin(t * 17 + 1);
export function build(k) {
  const L = k.lod, n = L ? 36 : 120;
  k.mat('granite', G);
  k.prism(lobes(2.1, 3.15, .95, n), -1.5, .32);
  k.prism(lobes(1.95, 2.95, .85, n), .32, .72);
  k.prism(lobes(1.62, 2.7, .72, n), .72, 1.62);
  k.sweep([[0, 1.62], [.12, 1.7], [.12, 1.86], [0, 1.9]], lobes(1.62, 2.7, .72, n)); k.prism(lobes(1.62, 2.7, .72, n), 1.86, 1.9, { walls: false });
  k.lathe([[1.5, 1.9], [1.5, 2.05], [1.34, 2.15], [1.32, 3.5], [1.4, 3.56], [1.4, 3.7], [1.2, 3.78], [1.1, 3.9], [1.08, 5.25], [1.16, 5.32], [1.34, 5.45], [1.36, 5.62], [1.2, 5.68], [.98, 5.72], [.98, 5.9], [0, 5.9]], { seg: 48 });
  if (L === 2) { k.mat('bronze', B).cylinder(.45, 2.9, { r2: .28, y: 5.9 }); return; }
  k.mat('bronze', '#2f3027').solid(false);
  // bronze garland round the drum
  for (let i = 0; i < 12; i++) { const P = j => { const t = (i + j / 6) / 12 * TAU, r = 1.4; return [Math.sin(t) * r, 3.5 - .14 * Math.sin(Math.PI * j / 6), Math.cos(t) * r]; }; for (let j = 0; j < 6; j++) k.limb(P(j), P(j + 1), .045 + .05 * Math.sin(Math.PI * j / 6), .045 + .05 * Math.sin(Math.PI * (j + 1) / 6), 6); k.ellipsoid(.1, .12, .08, { x: P(0)[0], y: 3.5, z: P(0)[2], seg: 8 }); }
  // three bronze emblem panels on the upper drum
  for (const a of [TAU * .215, TAU * .785, TAU / 2]) k.at(0, 0, 0, a, () => { k.box(.42, 1.15, .1, 0, 3.98, 1.08); k.ellipsoid(.17, .3, .09, { y: 4.62, z: 1.14, seg: 10 }); k.ellipsoid(.12, .16, .08, { y: 4.22, z: 1.14, seg: 8 }); });
  // lettering bent round the front of the drum
  if (L === 0) for (const [str, y, s] of [['JAMES A. GARFIELD', 4.72, .128], ['1831 – 1881', 4.32, .12]]) {
    const step = s * .82 / 1.09;
    [...str].forEach((c, i) => { if (c !== ' ') k.at(0, y, 0, (i - (str.length - 1) / 2) * step, () => { k.move(0, 0, 1.105); k.text(c, { size: s, color: '#4c4a44' }); }); });
  }
  // the three seated figures
  [TAU / 6, TAU * 5 / 6, TAU / 2].forEach((a, i) => k.at(0, 1.9, 0, a, () => {
    const s = i === 1 ? -1 : 1;
    k.mat('bronze', B).solid(false);
    k.move(0, 0, 1.72); k.scale(1.12);
    k.ellipsoid(.3, .2, .28, { y: .18, z: .05 });
    k.limb([0, .22, 0], [-.05 * s, .72, -.14], .19, .235, 12); k.limb([-.05 * s, .72, -.14], [-.06 * s, .98, -.09], .235, .15, 12);
    k.limb([-.06 * s, 1.0, -.08], [-.02 * s, 1.16, .02], .075, .07);
    k.ellipsoid(.125, .16, .14, { x: -.01 * s, y: 1.3, z: .06, seg: 14 });
    if (i !== 0) k.ellipsoid(.13, .1, .12, { x: -.01 * s, y: 1.18, z: .14, seg: 8 });
    // one knee raised, the other leg trailing over the step
    k.limb([.14 * s, .2, .08], [.34 * s, .48, .6], .14, .1); k.limb([.34 * s, .48, .6], [.38 * s, -.12, .86], .095, .06); k.limb([.38 * s, -.14, .88], [.4 * s, -.18, 1.1], .06, .045);
    k.limb([-.16 * s, .18, .1], [-.5 * s, .16, .62], .14, .1); k.limb([-.5 * s, .16, .62], [-.74 * s, -.2, .98], .095, .06); k.limb([-.74 * s, -.22, 1.0], [-.84 * s, -.26, 1.16], .06, .045);
    // arms: one propping the chin, one across the lap
    k.limb([.26 * s, .9, -.08], [.4 * s, .56, .22], .09, .065); k.limb([.4 * s, .56, .22], [.1 * s, 1.08, .24], .065, .045);
    k.limb([-.28 * s, .9, -.08], [-.4 * s, .5, .08], .09, .065); k.limb([-.4 * s, .5, .08], [-.1 * s, .4, .46], .065, .045);
    k.box(.3, .05, .24, -.04 * s, .42, .5);
    k.lathe([[.46, -.04], [.36, .12], [.27, .3], [.2, .42]], { seg: 40, rFn: folds, a0: -Math.PI * .9, a1: Math.PI * .9 });
  }));
  // Garfield, standing, a cloth-draped stand at his right side
  k.at(0, 5.9, 0, () => {
    k.mat('bronze', B).solid(false); k.scale(1.6);
    for (const [x, z] of [[.11, .1], [-.11, -.02]]) { k.limb([x, .9, 0], [x * 1.3, .09, z], .09, .068); k.limb([x * 1.3, .045, z], [x * 1.5, .045, z + .18], .055, .048); }
    k.at(0, 0, 0, () => { k.scale(1, 1, .7); k.lathe([[.27, .42], [.235, .75], [.19, 1.08], [.245, 1.34], [.235, 1.44], [.09, 1.52], [0, 1.52]], { seg: 40, rFn: t => 1 + .045 * Math.sin(t * 11) }); });
    k.limb([-.23, 1.42, 0], [-.33, 1.12, .02], .075, .062); k.limb([-.33, 1.12, .02], [-.36, .9, .14], .058, .046);
    k.limb([.23, 1.42, 0], [.31, 1.14, .08], .075, .062); k.limb([.31, 1.14, .08], [-.04, 1.24, .2], .058, .046); k.ellipsoid(.05, .06, .045, { x: -.08, y: 1.25, z: .2, seg: 8 });
    k.limb([-.02, 1.2, .23], [-.14, 1.33, .23], .028, .028, 8);
    k.limb([0, 1.5, 0], [0, 1.6, .01], .06, .055); k.ellipsoid(.098, .132, .115, { y: 1.7, z: .015, seg: 18 }); k.ellipsoid(.082, .085, .07, { y: 1.61, z: .075, seg: 12 });
    k.at(-.4, 0, -.04, () => k.lathe([[.21, 0], [.14, .3], [.09, .62], [.12, .85], [.15, .9], [.06, .98], [0, .98]], { seg: 40, rFn: folds }));
  });
  k.light(0, 0, 4, { r: 10 });
}
