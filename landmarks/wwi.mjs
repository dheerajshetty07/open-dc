import { Kit } from '../src/kit/kit.mjs';
import { statue, person } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
import { flagOn } from './_plinth.mjs';
export const meta = { name: 'National World War I Memorial', lon: -77.03250, lat: 38.89600, front: 180, replaces: ['b1936', 'b1872'], glow: 0.35, lod: [80, 460],
  clear: [[-60, -14], [-21, -14], [-21, 17], [-60, 17]],
  info: 'Pershing Park: Sabin Howard’s 58-foot bronze “A Soldier’s Journey”, with 38 figures, above a reflecting pool, and the statue of General Pershing.' };
const BR = '#52422d', BR2 = '#463a29', GR = '#8f8c88';
const rnd = i => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
export function build(k) {
  const L = k.lod;
  // ---- the pool with its granite coping and the viewing walk across it
  const pool = [[-55, -9], [-25, -9], [-25, 13], [-55, 13]];
  k.mat('granite', GR).sweep([[.9, -1.5], [.9, .45], [0, .45], [0, .05]], Kit.ccw(pool));
  k.mat('water', '#20292b').prism(pool, -.4, .26, { walls: false });
  k.mat('granite', '#8b8a87').box(15.4, .5, 15.6, -32.6, -.08, .9); k.box(8.6, .5, 5.2, -44.6, -.08, -4.3); k.box(1.5, .5, 13.2, -48.15, -.08, 2);
  k.mat('granite', '#a5a29c').at(-24.1, -.1, 2, Math.PI / 2, () => k.steps(6, 3, .18, .34));
  // ---- the sculpture wall
  k.at(-50.5, 0, 2, Math.PI / 2, () => { // +z of this frame faces east; +x runs north
    k.mat('granite', '#5f5e5f').box(19.4, 1.25, 2.1, 0, -.5, -.1);
    k.mat('granite', '#777573').box(19.8, .22, 2.5, 0, .75, -.1);
    k.mat('bronze', '#3d382f').box(17.7, 2.3, .3, 0, .97, -.62); k.mat('granite', '#8b8784'); for (const q of [1, -1]) k.box(.95, 2.55, 1.9, q * 9.35, .97, -.1);
    if (!L) k.at(0, .42, .97, () => k.text('A SOLDIER’S JOURNEY', { size: .2, color: '#d8cfb8', spacing: .2 }));
    // 38 figures, read from the left: leave-taking, departure, battle, the shell-shocked man, the wounded, the march home, the return
    const BZ = { mat: 'bronze', base: '#7a7060', hollow: '#2a261f', rain: '#92866f', amt: .35 }, R9 = Math.PI / 2, U = { coat: 'jacket', boots: true, cravat: false }, H = { hat: 'helmet' };
    const gun = (S, a, b) => { S.k = .01; const m = a.map((v, i) => v + (b[i] - v) * .45); S.cap(a, m, .032, .022, .006); S.cap(m, b, .016, .01, .004); };
    const F = (S, x, z, ry, o, h = 1, y = 0) => S.at(x, y, z, 0, ry, 0, () => S.scaled(h, () => person(S, { seed: x * 7 | 0, ...o })));
    const down = (S, x, z, ry, y, pitch, o) => S.at(x, y, z, pitch, ry, 0, () => S.at(0, -.95, 0, () => person(S, { seed: 3, ...o })));
    const march = (S, x, z, i, o = {}) => { F(S, x, z, R9 - .35 + .2 * Math.sin(i * 3), { ...U, footL: [.11, 0, .3], footR: [-.11, .06, -.32], bend: .08, R: [-.1, 1.22, .28], L: [.2, 1.0, .3], hd: { ...H, yaw: -.3 + .4 * Math.sin(i * 2) }, prop: S => { gun(S, [-.02, 1.0, .26], [-.24, 1.78, -.1]); S.box(0, 1.25, -.2, .14, .17, .07, .03, .02); }, ...o }); };
    const charge = (S, x, z, i, o = {}) => { F(S, x, z, R9 - .5 + .25 * Math.sin(i * 2.4), { ...U, hips: .84, bend: .42, footL: [.14, 0, .5], footR: [-.12, .05, -.55], R: [-.08, 1.0, .32], L: [.14, 1.08, .6], hd: { ...H, pitch: -.3 }, prop: S => gun(S, [-.1, .98, .1], [.2, 1.18, 1.05]), ...o }); };
    const nurse = { coat: 'robe', woman: true, bareArms: true, R: [-.2, 1.1, .34], L: [.22, 1.12, .34] };
    const G = [ // each scene is sculpted as one piece: [centre x, figures]
      [-7.1, S => { F(S, -1.35, .26, .7, { coat: 'robe', woman: true, collar: false, R: [-.1, 1.3, .3], L: [.12, 1.3, .32], hd: { hair: 'long', pitch: -.35 } }, .68); F(S, -.75, .1, -1.0, { ...U, hips: .72, bend: .3, footR: [-.12, 0, .3], footL: [.14, .02, -.35], R: [-.2, .98, .4], L: [.2, .98, .4], hd: { pitch: .15 } }); F(S, -.05, -.12, -.9, { ...nurse, R: [-.2, 1.3, .3], hd: { hair: 'woman', pitch: .1 } }); F(S, .5, .16, .7, { ...U, R: [-.34, 1.3, .22], L: [.36, 1.3, .3], hd: { yaw: -.8 } }); march(S, 1.0, -.1, 1); march(S, 1.5, .2, 2); }],
      [-4.0, S => { march(S, -1.4, .05, 3); march(S, -.95, .28, 4, { R: [-.3, 1.75, .2], Rp: [-1, 0, .2] }); march(S, -.5, -.12, 5); charge(S, .05, .24, 1); charge(S, .55, -.1, 2); charge(S, 1.15, .22, 3); }],
      [-.9, S => { charge(S, -1.35, .16, 4, { R: [-.3, 1.95, .25], Rp: [-1, .2, .2], prop: undefined }); charge(S, -.85, -.12, 5); down(S, -.45, .42, R9, .2, 1.35, { ...U, hd: H, R: [-.4, 1.4, .3], L: [.4, 1.5, .2] }); charge(S, .15, .02, 6); down(S, .75, .38, -R9 + .3, .52, -.75, { ...U, hd: { pitch: -.4 }, R: [-.5, 1.3, .15], L: [.4, 1.0, .3], footR: [-.14, .2, .3], footL: [.14, .1, .5] }); F(S, 1.05, -.05, -.5, { ...U, hips: .7, bend: .45, footR: [-.13, 0, .3], footL: [.14, .02, -.35], R: [-.15, .9, .5], L: [.2, .9, .45], hd: H }); }],
      [2.1, S => { F(S, -1.25, .34, .05, { ...U, R: [-.24, 1.02, .28], L: [.24, 1.0, .28], hd: { hat: 'none', pitch: -.05 } }, 1.04); S.k = .02; F(S, -.55, -.1, .9, { ...U, bend: .12, R: [-.3, 1.3, .3], L: [.42, 1.36, .16], hd: { ...H, pitch: .3 } }); F(S, -.12, .2, .2, { ...U, bend: .3, twist: .2, hips: .88, R: [-.42, 1.42, .0], L: [.4, 1.42, .04], hd: { pitch: .6 } }); F(S, .32, -.1, -.7, nurse); down(S, .85, .32, -R9, .42, -1.2, { ...U, hd: { pitch: .1 }, R: [-.3, 1.0, .2], L: [.2, 1.1, .25] }); F(S, 1.35, .1, -.9, { ...nurse, bend: .35 }); }],
      [5.0, S => { for (const [x, z, i] of [[-1.35, -.1, 1], [-.95, .22, 2], [-.5, -.05, 3], [-.1, .26, 4], [.35, -.12, 5], [.8, .2, 6], [1.25, -.05, 7]]) march(S, x, z, i, i === 4 ? { R: [-.05, 1.3, .3], L: [.06, 1.1, .32], prop: undefined } : {}); flagOn(S, [.05, .9, .5], [-.12, 2.65, .3], .75, .62); }],
      [7.75, S => { march(S, -1.0, -.05, 2); march(S, -.55, .24, 5); F(S, -.05, -.02, .35, { ...U, R: [-.26, .95, .2], L: [.3, 1.0, .3], hd: { yaw: .3, hat: 'none' }, prop: S => gun(S, [-.3, .8, .1], [-.24, 1.0, .75]) }, 1.03); F(S, .62, .2, -1.1, { coat: 'robe', woman: true, collar: false, R: [-.12, 1.2, .3], L: [.14, 1.2, .3], hd: { hair: 'woman', pitch: -.15, yaw: .3 } }, .84); S.k = .01; }]];
    for (const [x, f] of G) k.at(x, .99, -.12, () => { k.scale(1.14); statue(k, f, { tris: 4850, cell: .021, patina: BZ }); });
    for (let x = -8; x <= 8; x += 4) k.light(x, .6, 2.4, { r: 6 });
  });
  // water sheeting down the back of the wall
  k.mat('water').box(.08, 1.3, 17, -51.75, .1, 2);
  k.mat('granite', '#5f5e5f').box(.9, 1.9, 18, -52.4, -.5, 2);
  // ---- Pershing: bronze figure on a granite base between walls carved with the campaign maps
  k.at(6.3, 0, 14.4, () => {
    k.mat('granite', '#a89c90').box(13, .3, 9, 0, -.12, 0);
    k.mat('granite', '#8d7d72').box(2.0, .3, 2.0, 0, .18); k.box(1.55, 1.5, 1.55, 0, .48); k.box(1.85, .2, 1.85, 0, 1.98);
    k.at(0, 1.45, .79, () => k.text('PERSHING', { size: .22, color: '#2f2822', spacing: .1 }));
    k.at(0, 2.18, 0, Math.PI, () => { k.scale(1.55); statue(k, { coat: 'jacket', boots: true, cravat: false, R: [-.14, 1.12, .28], Rp: [-1, -.4, -.1], L: [.27, .9, .06], hd: { hat: 'peaked', beard: 'mous' }, prop: (S, w) => { for (const q of [-.03, .03]) S.cap([w[0] + q, w[1] + .03, w[2] + .01], [w[0] + q, w[1] + .03, w[2] + .13], .024, .032, .006); } }, { tris: 6000, patina: PATINA.dark }); });
    for (const [x, z, ry, w] of [[0, 4.3, Math.PI, 11], [-6.2, .5, Math.PI / 2, 7]]) k.at(x, .15, z, ry, () => {
      k.mat('granite', '#9b8b7f').box(w, 2.9, .6); k.mat('granite', '#7c6e65').box(w + .2, .2, .8, 0, 2.9);
      if (L === 0) { for (let i = -1; i <= 1; i++) { k.mat('granite', '#c2b5a6').box(w * .26, 1.5, .03, i * w * .31, .9, .31); k.at(i * w * .31, 2.6, .34, () => k.text(['THE WESTERN FRONT', 'JOHN J. PERSHING', 'MEUSE ARGONNE'][i + 1], { size: .14, color: '#2f2822' })); } } });
    k.light(0, .4, -3, { r: 8 });
  });
  // ---- planted terraces around the park
  for (const [x, z, w, d] of [[-40, 25, 30, 6], [-5, 27, 22, 5], [27, 2, 10, 30], [-40, -20, 22, 6], [-60, 2, 4, 26]]) {
    k.mat('granite', '#aaa196').box(w, 1.9, d, x, -1.4, z); k.mat('grass', '#5d6b36').box(w - .7, .06, d - .7, x, .49, z);
    if (L < 2) { k.mat('hedge', '#55683c').solid(false); const n = Math.round(w * d / (L ? 14 : 9)); for (let i = 0; i < n; i++) k.ellipsoid(.7, .4, .7, { x: x + (rnd(i + x) - .5) * (w - 2), y: .6, z: z + (rnd(i + z + 50) - .5) * (d - 2), seg: 7 }); k.solid(true); }
  }
  k.at(-20, 0, -13, () => k.flag(12));
}
