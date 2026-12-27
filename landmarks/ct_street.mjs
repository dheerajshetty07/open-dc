// Chinatown's own street furniture: maroon lamp posts on green feet with green pagoda lanterns, red litter bins, red banners.
// Modelled from photographs of 603, 618, 714 and 719 (H and 7th Streets, 2023). Positions: city lamp inventory, written by pipeline/props_chinatown.py (run that first).
import fs from 'fs';
const AX = 1190, AZ = -1147, AY = 13.4, F = JSON.parse(fs.readFileSync(new URL('./_ct_street.json', import.meta.url)));
export const meta = { name: 'H Street, Chinatown', x: AX, z: AZ, y: AY, front: 180, glow: 0, lod: [60, 420], replaces: [], info: 'Lantern posts in red and green mark the few blocks around 7th and H Streets that have been Washington’s Chinatown since the 1930s.' };
const POST = '#6e2028', FOOT = '#4d8070', LAMP = '#526e66', ROOF = '#435f57', BIN = '#8e1f22', GOLD = '#d2a546';
const sq = (r, y) => [[-r, y, r], [r, y, r], [r, y, -r], [-r, y, -r]];
/** four-sided frustum from half-width a at y0 to b at y1 */
const frus = (k, a, y0, b, y1) => { const p = sq(a, y0), q = sq(b, y1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (b < .005) k.tri(p[i], p[j], [0, y1, 0]); else k.quad(p[i], p[j], q[j], q[i]); } };
function lamp(k, flag) {
  k.solid(true).mat('paint', FOOT); frus(k, .27, -.3, .25, .06); frus(k, .235, .06, .17, .86); k.solid(false); frus(k, .17, .86, .08, .9);
  k.solid(true).mat('paint', POST); k.lathe([[.115, .88], [.115, .98], [.082, 1.02], [.066, 3.86]], { seg: 14 }); k.solid(false);
  if (!k.lod) { k.lathe([[.095, 2.42], [.095, 2.48], [.07, 2.48]], { seg: 12 }); k.mat('paint', '#1f4d40'); for (const s of [0, 1]) k.at(0, 0, 0, s * Math.PI, () => k.quad([-.075, .3, .222], [.075, .3, .222], [.075, .62, .196], [-.075, .62, .196])); }
  // lantern: neck, tray, four frosted panes that lean outwards behind corner posts, bars with a stepped corner, flared roof and finial
  k.mat('paint', LAMP); frus(k, .075, 3.84, .075, 4.02); frus(k, .1, 4.02, .2, 4.1); frus(k, .2, 4.1, .215, 4.15); k.poly(sq(.215, 4.15));
  k.glow(1).mat('paint', '#e9dcb8'); frus(k, .185, 4.15, .245, 4.64); k.glow(0).mat('paint', LAMP);
  for (let f = 0; f < 4; f++) k.at(0, 0, 0, f * Math.PI / 2, () => { const w = y => .185 + (y - 4.15) / .49 * .06 + .012, bar = (x0, y0, x1, y1, t) => { const dx = x1 === x0; dx ? k.quad([x0 - t, y0, w(y0)], [x0 + t, y0, w(y0)], [x1 + t, y1, w(y1)], [x1 - t, y1, w(y1)]) : k.quad([x0, y0 - t, w(y0 - t)], [x1, y0 - t, w(y0 - t)], [x1, y0 + t, w(y0 + t)], [x0, y0 + t, w(y0 + t)]); };
    k.quad([-.2, 4.15, w(4.15)], [-.155, 4.15, w(4.15)], [-.212, 4.64, w(4.64)], [-.262, 4.64, w(4.64)]); k.quad([.155, 4.15, w(4.15)], [.2, 4.15, w(4.15)], [.262, 4.64, w(4.64)], [.212, 4.64, w(4.64)]); bar(-.18, 4.17, .18, 4.17, .02); bar(-.235, 4.61, .235, 4.61, .03);
    if (!k.lod) { for (const s of [-1, 1]) { bar(s * .115, 4.48, s * .115, 4.6, .009); bar(Math.min(s * .115, s * .22), 4.48, Math.max(s * .115, s * .22), 4.48, .009); bar(s * .1, 4.18, s * .1, 4.28, .009); bar(Math.min(s * .1, s * .19), 4.28, Math.max(s * .1, s * .19), 4.28, .009); } } });
  k.mat('paint', ROOF); k.poly(sq(.37, 4.655).reverse()); frus(k, .37, 4.655, .37, 4.69); frus(k, .37, 4.69, .19, 4.83); frus(k, .19, 4.83, .05, 4.99); frus(k, .05, 4.99, .05, 5.03); frus(k, .05, 5.03, 0, 5.13);
  // red banner on some of the posts that carry no traffic sign
  if (flag) k.at(.36, 0, 0, 0, () => { k.mat('iron'); k.box(.64, .03, .03, -.03, 3.6, 0); k.box(.64, .03, .03, -.03, 2.36, 0); k.mat('cloth', '#a51d25').box(.5, 1.18, .018, .03, 2.4, 0); if (k.lod < 2) { k.mat('paint', GOLD); for (const s of [0, 1]) k.at(.03, 3.02, 0, s * Math.PI, () => { const ring = (r0, r1, n = 20) => { for (let a = 0; a < n; a++) { const t = a / n * 6.2832, u = (a + 1) / n * 6.2832; k.quad([Math.cos(t) * r1, Math.sin(t) * r1, .03], [Math.cos(u) * r1, Math.sin(u) * r1, .03], [Math.cos(u) * r0, Math.sin(u) * r0, .03], [Math.cos(t) * r0, Math.sin(t) * r0, .03]); } }; ring(.17, .19);
    const b = (x, y, w, h) => k.quad([x - w / 2, y - h / 2, .03], [x + w / 2, y - h / 2, .03], [x + w / 2, y + h / 2, .03], [x - w / 2, y + h / 2, .03]); // round longevity sign
    for (const y of [-.09, -.045, 0, .045, .09]) b(0, y, Math.abs(y) > .08 ? .12 : .22, .014); b(0, 0, .014, .27); for (const s2 of [-1, 1]) { b(s2 * .105, .0675, .014, .045); b(s2 * .105, -.0675, .014, .045); } for (const y of [-.5, .5]) b(0, y, .42, .02); }); } });
}
function bin(k) { // slatted steel litter bin with a flared rim and a dragon plaque
  k.solid(true).mat('paint', '#1c1d1e').cylinder(.24, .78, { seg: 14 }); k.solid(false).mat('paint', BIN); const n = 26; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; k.at(Math.sin(a) * .285, 0, Math.cos(a) * .285, a, () => { k.quad([-.022, .05, 0], [.022, .05, 0], [.022, .8, .012], [-.022, .8, .012]); k.quad([-.026, .8, .012], [.026, .8, .012], [.03, .92, .06], [-.03, .92, .06]); }); }
  for (const [y, r] of [[.05, .29], [.42, .294], [.78, .3], [.9, .345]]) k.lathe([[r, y], [r + .015, y + .015], [r, y + .04]], { seg: 18 }); k.lathe([[.34, .93], [.2, .97], [.2, .93]], { seg: 16 });
  for (const s of [-1, 1]) k.limb([s * .2, .95, 0], [s * .12, 1.1, 0], .014, .014, 5); k.lathe([[.17, 1.09], [.15, 1.13], [0, 1.15]], { seg: 14 });
  if (!k.lod) k.at(0, .5, .315, 0, () => { k.mat('paint', '#d8dcd6').box(.27, .3, .014, 0, -.15, 0); k.mat('paint', '#23479a').quad([-.115, -.13, .012], [.115, -.13, .012], [.115, .13, .012], [-.115, .13, .012]); k.mat('paint', GOLD); for (let q = 0; q < 10; q++) { const t = q / 10 * 5, u = (q + 1) / 10 * 5, r = .05 + q * .004; k.quad([Math.cos(t) * r, Math.sin(t) * r, .024], [Math.cos(u) * r, Math.sin(u) * r, .024], [Math.cos(u) * (r + .03), Math.sin(u) * (r + .03), .024], [Math.cos(t) * (r + .03), Math.sin(t) * (r + .03), .024]); } });
}
export function build(k) {
  if (k.lod === 2) { k.mat('paint', POST); for (const [x, z, y] of F.lamps) k.at(x - AX, y - AY, z - AZ, 0, () => { frus(k, .1, 0, .07, 4); k.mat('paint', LAMP); frus(k, .2, 4, .25, 4.65); frus(k, .37, 4.65, 0, 5.05); k.mat('paint', POST); }); return; }
  let free = 0; F.lamps.forEach(([x, z, y, yaw, taken]) => { const flag = !taken && free++ % 2 === 0; k.at(x - AX, y - AY, z - AZ, yaw + Math.PI, () => lamp(k, flag)); k.light(x - AX, 0, z - AZ, { r: 13, color: '#ffdca8', s: 1.1 }); });
  for (const [x, z, y, yaw] of F.bins) k.at(x - AX, y - AY, z - AZ, yaw, () => bin(k));
}
