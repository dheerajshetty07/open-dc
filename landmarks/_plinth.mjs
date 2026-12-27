// Shared stonework for the statues in the squares: stepped bases, pedestals, lettering, relief panels, figures on ledges.
import { stack } from './jackson.mjs';
import { statue, person, sheet } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
export const PI = Math.PI;
/** square stepped base, w wide, n steps of r; returns the height reached */
export function base(k, w, n = 3, r = .22, t = .55, d = w) { let y = 0; stack(k, [[w, d, -1.6], [w, d, r]]); y = r; for (let i = 1; i < n; i++) { stack(k, [[w - 2 * t * i, d - 2 * t * i, y], [w - 2 * t * i, d - 2 * t * i, y + r]]); y += r; } return y; }
/** pedestal: plinth, tapered die, cornice */
export function die(k, w, d, y0, h, tp = .92) { stack(k, [[w + .5, d + .5, y0], [w + .5, d + .5, y0 + .25], [w + .15, d + .15, y0 + .5], [w, d, y0 + .6], [w * tp, d * tp, y0 + h - .45], [w * tp + .12, d * tp + .12, y0 + h - .3], [w * tp + .45, d * tp + .45, y0 + h - .15], [w * tp + .45, d * tp + .45, y0 + h], [w * tp + .2, d * tp + .2, y0 + h + .05]]); return y0 + h + .05; }
export function name(k, s, y, z, { size = .3, color = '#5b564c', tilt = 0 } = {}) { if (!k.lod) k.at(0, y, z, () => { if (tilt) k.rotX(-tilt); k.text(s, { size, color }); }); }
/** bronze panel w x h with n figures in relief, facing +z */
export function relief(k, w, h, n, { tris = 2400, patina = PATINA.dark, hats = 'none', seed = 1, fn } = {}) {
  k.mat('bronze', patina.hollow).solid(false); k.box(w, h, .06, 0, 0, 0); k.mat('bronze', patina.base); for (const y of [0, h - .06]) k.box(w, .06, .14, 0, y, 0); for (const s of [1, -1]) k.box(.06, h, .14, s * (w / 2 - .03), 0, 0);
  if (k.lod < 2) k.at(0, .07, .05, () => { const q = (h - .2) / 1.85; k.scale(q); statue(k, S => { for (let i = 0; i < n; i++) S.at(((i + .5) / n - .5) * (w - .3) / q, 0, .02 * (i % 2), 0, .5 * Math.sin(i * 2.3 + seed), 0, () => person(S, { coat: i % 3 ? 'frock' : 'jacket', R: i % 2 ? [-.25, 1.15, .2] : [-.27, .85, .06], L: i % 3 ? [.26, .86, .06] : [.26, 1.1, .2], hd: { hat: i % 2 ? hats : 'none', beard: ['none', 'full', 'side'][(i + seed) % 3] }, seed: i + seed })); if (fn) fn(S); }, { tris, cell: .03, patina }); });
}
/** iron rail on a square round a monument */
export const rail = (k, h, H = .85, d = h) => { k.mat('iron').solid(true); k.fence([[-h, d], [h, d], [h, -d], [-h, -d]], { closed: true, h: H, gap: .2, post: 2.8 }); };
export const flagOn = (S, a, b, w = .5, h = .6) => { S.k = .01; S.cap(a, b, .016, .013, .005); const t = [b[0], b[1] - .06, b[2]]; sheet(S, [[t, [t[0], t[1] - h * .5, t[2]], [t[0], t[1] - h, t[2]]], [[t[0] + w * .5, t[1] - .08, t[2] - .08], [t[0] + w * .45, t[1] - h * .55, t[2] - .02], [t[0] + w * .3, t[1] - h * 1.05, t[2] - .06]], [[t[0] + w, t[1] - .2, t[2] - .02], [t[0] + w * .85, t[1] - h * .7, t[2] - .06], [t[0] + w * .5, t[1] - h * 1.25, t[2]]]], { n: Math.ceil(h / .05), r: .036, k: .045, fold: .01 }); };
