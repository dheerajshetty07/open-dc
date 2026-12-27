import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Library of Congress, James Madison Memorial Building', lon: -77.004695, lat: 38.886754, front: 0, glow: .35, replaces: ['b1242'], lod: [260, 1000],
  clear: [[-82, -67], [-82, 72], [82, 72], [82, -67]], info: "Opened in 1980, the Library of Congress's largest building is also the nation's official memorial to James Madison; the bronze Falling Books screen hangs over its Independence Avenue door." };
const M = '#e3dfd4', M2 = '#d6d1c4', Y0 = 5.4, Y1 = 20.6, TOP = 22.8;
/** window wall seen between the piers: five floors of dark glass with marble sill bands */
function glassRun(k, len) {
  const h = Y1 - Y0; k.mat('glass', '#2d3538').quad([-len / 2, Y0, 0], [len / 2, Y0, 0], [len / 2, Y1, 0], [-len / 2, Y1, 0]);
  if (k.lod === 2) return;
  k.mat('paint', '#4c463d'); for (let i = 1; i < 4; i++) k.box(len, .7, .12, 0, Y0 + i * h / 4 - .35, .06, 'b');
  if (k.lod === 0) { const n = Math.round(len / 1.27); for (let i = 0; i <= n; i++) k.box(.09, h, .18, -len / 2 + i * len / n, Y0, .09, 'b'); }
}
/** colonnade of square piers along a side of length len, facade plane at z=0 */
function colonnade(k, len, { skip = 0 } = {}) {
  const L = k.lod, n = Math.round(len / 5.1), p = len / n;
  for (const s of skip ? [-1, 1] : [0]) { const w = skip ? (len - skip) / 2 : len; k.at(s * (skip / 2 + w / 2), 0, -2.0, () => glassRun(k, w)); }
  k.mat('marble', M);
  for (let i = 0; i <= n; i++) { const x = -len / 2 + i * p; if (skip && Math.abs(x) < skip / 2 - .5) continue; k.box(1.45, Y1 - Y0, 2.0, x, Y0, -1.0, 'udb'); }
  // ground floor, set back under the piers
  const o = []; if (L < 2) for (let i = 0; i < n; i++) { const x = -len / 2 + (i + .5) * p; if (skip && Math.abs(x) < skip / 2) continue; o.push({ x, y: 1.1, w: p - 1.9, h: 3.2, mull: [3, 2], frame: { tint: '#453f36' } }); }
  if (skip) for (let i = -3; i <= 3; i++) o.push({ x: i * 3.1, y: .2, w: 2.5, h: 4.3, mull: [2, 3], frame: { mat: 'bronze', tint: '#5a4630' } });
  k.mat('marble', M2).at(0, 0, -.9, () => k.wall(len, Y0 - .5, o, { t: .5 }));
  k.mat('marble', M).box(len, .5, 2.2, 0, Y0 - .5, -1.0);
}
export function build(k) {
  const L = k.lod, XE = 78.6, ZF = 63.1, ZB = -63.1, PW = 27.2;
  // corner pavilions
  const corner = (sx, z0, z1) => {
    const a = sx > 0 ? XE - PW : -XE, b = a + PW, cx = (a + b) / 2, cz = (z0 + z1) / 2, d = z1 - z0;
    const face = (x, z, ry, len) => k.at(x, 0, z, ry, () => { const o = []; if (L < 2) for (let i = 0; i < 4; i++) { const px = (i - 1.5) * 5.2; o.push({ x: px, y: 1.1, w: 2.2, h: 3.2, frame: { tint: '#453f36' } }); for (let j = 0; j < 4; j++) o.push({ x: px, y: 6.2 + j * 3.7, w: 1.5, h: 2.7, reveal: .8, mull: [1, 2], frame: { tint: '#453f36' } }); } k.mat('marble', M).wall(len, Y1, o, { t: .9 }); });
    face(cx, z1, 0, PW); face(cx, z0, Math.PI, PW); face(b, cz, Math.PI / 2, d); face(a, cz, -Math.PI / 2, d);
  };
  for (const s of [-1, 1]) { corner(s, ZF - 3.8 - 23.5, ZF); corner(s, ZB, ZB + 27.2); }
  const inner = XE - PW;
  // recessed colonnades between the pavilions
  k.at(0, 0, 60.1, () => colonnade(k, 2 * inner, { skip: 20.4 }));
  k.at(0, 0, ZB, Math.PI, () => colonnade(k, 2 * inner));
  const zc = ((ZB + 27.2) + (ZF - 27.3)) / 2, zl = (ZF - 27.3) - (ZB + 27.2);
  for (const s of [-1, 1]) k.at(s * 76.0, 0, zc, s * Math.PI / 2, () => colonnade(k, zl));
  // the entrance: deep frame and Eliscu's "Falling Books"
  k.at(0, 0, 60.1, () => {
    k.mat('marble', M); for (const s of [-1, 1]) k.box(1.9, Y1 - Y0, 2.4, s * 10.2, Y0, -.9);
    k.mat('marble', M2).box(18.5, Y1 - Y0, .4, 0, Y0, -1.8, 'b');
    k.mat('bronze', '#6e5938').solid(false);
    if (L === 2) { k.box(13, 13, .2, 0, 6.4, -1.4); return; }
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let row = 0; row < 9; row++) for (let c = 0; c < 7; c++) {
      if (rnd() < .12) continue;
      k.at((c - 3) * 1.9 + (rnd() - .5) * .9, 7.1 + row * 1.45 + (rnd() - .5) * .6, -1.42 + rnd() * .5, () => {
        k.rotZ((rnd() - .5) * 1.9); k.rotY((rnd() - .5) * 1.1); k.rotX((rnd() - .5) * .8);
        const w = .85 + rnd() * .55, h = .2 + rnd() * .14;
        k.mat('bronze', ['#6e5938', '#8a7044', '#57472f'][(row + c) % 3]).box(w, h, .7, 0, -h / 2, 0);
        if (L === 0) { k.box(w + .08, .05, .78, 0, h / 2, 0); k.box(w + .08, .05, .78, 0, -h / 2 - .05, 0); }
      });
    }
    if (L === 0) for (let i = -3; i <= 3; i++) k.mat('bronze', '#3d3224').box(.06, 13.8, .06, i * 1.9, 6.2, -1.55);
  });
  // heavy entablature, attic storey and the set-back penthouses
  const plan = [[-XE, ZF], [-inner, ZF], [-inner, 60.1], [inner, 60.1], [inner, ZF], [XE, ZF], [XE, ZF - 27.3], [76, ZF - 27.3], [76, ZB + 27.2], [XE, ZB + 27.2], [XE, ZB], [inner, ZB], [-inner, ZB], [-XE, ZB], [-XE, ZB + 27.2], [-76, ZB + 27.2], [-76, ZF - 27.3], [-XE, ZF - 27.3]].filter((p, i) => i !== 11 && i !== 12);
  k.mat('marble', M2).sweep([[-.05, Y1], [.05, Y1 + .35], [.05, Y1 + .9], [.55, Y1 + 1.1], [.55, TOP], [-.3, TOP + .05]], plan);
  k.mat('marble', M).prism(plan, Y1 - .05, Y1, { walls: false, top: false, bottom: true });
  k.mat('roof').prism(plan, TOP - .1, TOP, { walls: false });
  k.mat('marble', M).box(145, 3.4, 114.2, 0, TOP, -.2, 'du'); k.mat('marble', M2).sweep([[0, 26.0], [.25, 26.1], [.25, 26.5], [-.4, 26.5], [-.4, 25.8]], Kit.rect(145, 114.2, 0, -.2));
  k.mat('roof').box(144.4, .1, 113.6, 0, 25.6, -.2, 'd');
  k.mat('precast', '#c9c3b4').box(108, 5.9, 69.5, 0, 25.6, -1.8, 'du'); k.mat('roof', '#8f8e8a').box(108, .1, 69.5, 0, 31.4, -1.8, 'd');
  k.mat('precast', '#bdb7a9').box(75, 2.5, 12.8, .5, 31.5, -1.1);
  if (L === 0) { k.mat('seam', '#9aa0a3'); for (let i = 0; i < 60; i++) k.box(1.1, .5, 1.1, -68 + (i % 20) * 7.2, 25.7, [-48, 44, 51][Math.floor(i / 20)]); }
  // lettering, podium, steps, flags
  if (L === 0) { k.at(0, Y1 + .63, 60.19, () => k.text('THE  JAMES  MADISON  MEMORIAL  BUILDING', { size: .36, color: '#6e685c' }));
    k.at(0, Y0 - .28, 60.23, () => k.text('LIBRARY  OF  CONGRESS', { size: .34, color: '#827c6f' })); }
  k.mat('granite', '#bcb6aa').sweep([[.3, -1.5], [.3, .2], [0, .25]], plan);
  k.box(32, 1.7, 5.4, 0, -1.5, 61.9);
  for (const s of [-1, 1]) { k.at(s * 24, 0, 66, () => k.flag(14)); k.mat('granite', '#bcb6aa').box(12, 1.9, 1.6, s * 36, -1.0, 66.5); k.light(s * 12, 0, 66, { r: 16 }); }
}
