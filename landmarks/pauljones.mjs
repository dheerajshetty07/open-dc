import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'John Paul Jones Memorial', x: -368.4, z: 137.9, front: 0, glow: 0.4, replaces: ['b1836'], clear: Kit.rect(14, 11), lod: [120, 500],
  info: 'A 1912 bronze of the Revolutionary War naval hero by Charles Niehaus, standing before a marble pylon with dolphin fountains at the head of 17th Street.' };
export function build(k) {
  const L = k.lod;
  k.mat('granite', '#bdb9b0'); k.stepsAround(Kit.rect(7.6, 6.4, 0, 0), 3, .16, .34);
  k.mat('granite', '#b4b0a8').sweep([[.25, -1.5], [.25, 0], [-.3, 0]], Kit.rect(8.9, 7.6));
  const F = .48;
  // pylon
  k.mat('marble', '#dcd8cd').at(0, F, -.8, () => {
    k.box(3.9, .55, 1.9); k.box(3.6, .25, 1.65, 0, .55);
    k.box(3.1, 3.6, 1.25, 0, .8);
    k.sweep([[0, 4.4], [.08, 4.46], [.1, 4.62], [.3, 4.7], [.32, 4.9], [.38, 5.05], [0, 5.08]], Kit.rect(3.1, 1.25));
    k.box(3.1, .68, 1.25, 0, 4.4);
    k.box(2.6, .3, .95, 0, 5.08);
    if (L < 2) { // acroteria and crest
      for (const s of [1, -1]) k.at(s * 1.25, 5.38, 0, () => k.ellipsoid(.16, .3, .3, { seg: 10 }));
      k.at(0, 5.5, 0, () => k.ellipsoid(.55, .22, .25, { seg: 12 })); }
    // front panel frame
    for (const s of [1, -1]) k.box(.14, 3.0, .08, s * 1.22, 1.1, .66); k.box(2.58, .14, .08, 0, 4.1, .66);
    // rear relief: raising the flag aboard the Ranger
    if (L < 2) k.at(0, 1.3, -.66, Math.PI, () => { k.mat('marble', '#d4cfc3'); k.box(2.4, 2.6, .05, 0, 0, 0); for (const [x, h] of [[-.6, 1.8], [.1, 2.0], [.7, 1.7]]) k.at(x, 0, .08, () => { k.scale(1, 1, .4); k.figure(h, x === .1 ? 'raise' : 'stand'); }); k.limb([.45, .9, .08], [.45, 2.55, .08], .03, .03, 6); k.box(.6, .4, .06, .78, 2.1, .08); });
  });
  // statue pedestal and figure
  k.mat('marble', '#e0dcd2').at(0, F, .75, () => { k.box(1.6, .3, 1.5); k.sweep([[.06, .3], [0, .42]], Kit.rect(1.36, 1.26)); k.box(1.36, 1.35, 1.26, 0, .3); k.box(1.56, .16, 1.46, 0, 1.65); });
  k.mat('bronze', '#3f4a3f').at(0, F + 1.81, .8, () => { k.figure(3.0, 'stand'); if (L < 2) {
    k.lathe([[.55, .55], [.42, 1.2], [.36, 1.7]], { seg: 14, a0: Math.PI * .5, a1: Math.PI * 1.5 }); // coat skirts
    k.at(0, 2.9, .02, () => { k.box(.62, .07, .24); k.ellipsoid(.2, .13, .14, { y: .07, seg: 10 }); }); // cocked hat
    k.limb([.38, 1.5, .2], [.55, .12, .35], .03, .02, 6); k.limb([-.34, 1.45, .2], [-.3, 1.5, .5], .06, .05, 8); } });
  k.at(0, F + 1.15, 1.4, () => k.text('JOHN PAUL JONES', { size: .1, color: '#4a453c' }));
  k.at(0, F + .88, 1.4, () => k.text('1747 – 1792', { size: .09, color: '#4a453c' }));
  k.at(0, F + 4.74, -.16, () => k.text('FIRST TO GIVE THE NEW FLAG DISTINCTION', { size: .085, color: '#4a453c' }));
  // dolphin fountain basins on the flanks
  for (const s of [1, -1]) k.at(s * 1.55, F, -.8, s * Math.PI / 2, () => {
    k.mat('marble', '#d8d3c7').lathe([[1.5, 0], [1.55, .5], [1.66, .55], [1.66, .68], [1.38, .68], [1.34, .42], [0, .42]], { seg: 32, a0: -Math.PI / 2, a1: Math.PI / 2, crease: .99 });
    k.mat('water').solid(false).lathe([[1.36, .6], [0, .6]], { seg: 32, a0: -Math.PI / 2, a1: Math.PI / 2 }); k.solid(true);
    k.mat('marble', '#d8d3c7').box(.8, 2.1, .14, 0, .4, .04);
    if (L < 2) { k.mat('bronze', '#3f4a3f'); k.ellipsoid(.26, .24, .26, { y: 1.75, z: .22, seg: 12 }); k.limb([0, 1.75, .3], [0, 1.5, .62], .16, .07, 10); k.limb([0, 1.9, .2], [.16, 2.25, .16], .1, .03, 8); k.limb([0, 1.9, .2], [-.16, 2.25, .16], .1, .03, 8);
      k.mat('water', '#a8c4c8').solid(false).tube([[0, 1.48, .64], [0, 1.28, .82], [0, .98, .92], [0, .62, .97]], .025, 6); k.solid(true); }
  });
  k.light(0, F + 2, 3, { r: 10, s: .7 });
}
