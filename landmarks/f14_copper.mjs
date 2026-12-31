// 1314 and 1316 14th Street NW (1908 record, "The Copperstone"): the two round metal bays with cone roofs, one at each end of the front. The houses behind are the ordinary building b1162.
// Shape and colours of the north bay from "2020.06.02 Protesting the Murder of George Floyd, Washington, DC USA 154 57053" (Wikimedia Commons); the 2025 city aerial shows the same round roof at the south end.
// Places and roof width from that aerial, eaves height from the 2024 surface model. The survey's wall is .5 m too far out, so the bays are moved forward by .75 m to stand clear of it.
import { spire } from './f14_t.mjs';
export const meta = { name: '1314 and 1316 14th Street', x: 268.9, z: -2032.15, y: 28, front: 180, glow: 0, lod: [120, 480],
  info: 'Red brick houses with two round bay windows under pointed roofs.' };
export function build(k) {
  const M = '#4a3a45', M2 = '#594753', R = 1.3; k.solid(false);
  for (const z of [-5.05, 5.05]) { k.at(0, 0, z, Math.PI / 2, () => {
    k.mat('paint', M); k.lathe([[.5, 4.5], [R - .15, 4.95], [R, 5.1], [R, 12.6]], { seg: 28, a0: -Math.PI / 2, a1: Math.PI / 2 });
    k.mat('paint', M2); for (const [y, o] of [[5.1, .1], [7.75, .08], [8.95, .08], [11.5, .12], [12.35, .2]]) k.lathe([[R, y], [R + o, y + .05], [R + o, y + .16], [R, y + .22]], { seg: 28, a0: -Math.PI / 2, a1: Math.PI / 2 });
    if (k.lod < 2) for (const y of [5.5, 9.35]) for (const a of [-.78, 0, .78]) k.push().rotY(a).move(0, 0, R).keep(() => { k.mat('paint', '#d8d5cd'); k.box(.84, 2.05, .1, 0, y, -.02); k.mat('glass', '#2c383e'); k.box(.7, .92, .04, 0, y + .06, .05); k.box(.7, .92, .04, 0, y + 1.06, .05); }).pop();
  }); spire(k, 0, z, { r: 1.55, yb: 12.5, y0: 13.1, y1: 14.5, n: 24, tint: ['slate', '#55524e'], neck: ['paint', M], cornice: ['paint', M2] }); }
}
