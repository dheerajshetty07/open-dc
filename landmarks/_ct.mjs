// Shared parts for the Chinatown blocks (ct_ne, ct_nw, ct_sw, ct_h). Plans are written in world metres (x east, z south);
// each model starts with k.move(-anchorX, 0, -anchorZ), front 180. A wall runs a -> b with its face to the right of travel seen from outside:
// south front west->east, east front south->north, north front east->west, west front north->south.
import { Kit } from '../src/kit/kit.mjs';
export const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
export const on = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1]; k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(Math.hypot(dx, dz))); };
const R = rng(77);
export const FONT = 'Helvetica Neue, Arial, "PingFang TC", "Heiti TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif';
export const BRUSH = '"LiSong Pro", "STKaiti", "Kaiti TC", "BiauKai", "DFKai-SB", "PingFang TC", "Noto Serif CJK TC", serif';
export const NARROW = '"Avenir Next Condensed", "Arial Narrow", Arial, "PingFang TC", sans-serif';

/* ---------- lettering that always fits its board ---------- */
const ems = s => { let w = 0; for (const c of s) w += c.charCodeAt(0) > 0x2e7f ? 1.02 : c === ' ' ? .3 : /[WM@&]/.test(c) ? .98 : /[il.,'|:!1]/.test(c) ? .34 : /[A-Z0-9]/.test(c) ? .74 : .6; return w; };
/** text centred on x,y,z of the wall frame; size = cap height, shrunk so that it is never wider than max metres */
export function say(k, s, x, y, z, { size = .4, max = 99, color = '#f2efe6', font = FONT, w = 700, sp = .04, e = 0, bg } = {}) {
  if (k.lod) return; const E = ems(s) + [...s].length * sp + .15; const q = Math.min(size, max * .7 / E);
  k.at(x, y, z, 0, () => k.text(s, { size: q, color, font, weight: w, spacing: sp, emissive: e, bg })); return E * q / .7; }
/** one character under another, centred; returns nothing */
export const column = (k, s, x, yTop, z, pitch, o = {}) => [...s].forEach((c, i) => c !== ' ' && say(k, c, x, yTop - pitch * (i + .5), z, { size: pitch * .62, sp: 0, ...o }));

/* ---------- walls ---------- */
/** wall panel y0..y1 with openings given in heights of the building. Far level: flat wall with glass laid on it */
export function wall(k, L, y0, y1, ops = [], { x = 0, blinds = .4 } = {}) {
  if (k.lod === 2) { k.quad([x - L / 2, y0, 0], [x + L / 2, y0, 0], [x + L / 2, y1, 0], [x - L / 2, y1, 0]); k.keep(() => { k.mat('glass'); for (const o of ops) if (o.fill !== 'none') { const a = x + o.x - o.w / 2, b = a + o.w; k.quad([a, o.y, .09], [b, o.y, .09], [b, o.y + o.h, .09], [a, o.y + o.h, .09]); } }); return; }
  const Q = ops.map(o => ({ reveal: .16, ...o, y: o.y - y0 })); k.at(x, y0, 0, 0, () => { k.wall(L, y1 - y0, Q); });
  ops.forEach((o, i) => { o._ys = Q[i]._ys === undefined ? undefined : Q[i]._ys + y0; });
  if (k.lod === 0 && blinds) k.keep(() => { k.solid(false); for (const o of ops) { if (o.fill || o.w * o.h < .5) continue; const r = R(); if (r > blinds) continue; const lit = R() < .5, top = o._ys ?? o.y + o.h, h = (top - o.y) * (r < blinds * .45 ? 1 : .3 + R() * .4), w = o.w - .1, z = -(o.reveal ?? .16) + .022; k.glow(lit ? .85 : 0).mat('cloth', lit ? '#cbb994' : ['#b9b4a6', '#a9a69c', '#c4beae'][(R() * 3) | 0]); k.quad([x + o.x - w / 2, top - h, z], [x + o.x + w / 2, top - h, z], [x + o.x + w / 2, top, z], [x + o.x - w / 2, top, z]); } });
}
/** evenly described row of windows */
export const row = (xs, y, w, h, o = {}) => xs.map(x => ({ x, y, w, h, ...o }));
export const spread = (n, L, m = 0) => Array.from({ length: n }, (_, i) => -L / 2 + m + (L - 2 * m) * (i + .5) / n);
/** plain side or back wall */
export const side = (k, a, b, y0, y1) => on(k, a, b, L => k.quad([-L / 2, y0, 0], [L / 2, y0, 0], [L / 2, y1, 0], [-L / 2, y1, 0]));
/** flat roof below the parapet, with a coping strip */
export function roof(k, poly, y, tint = '#c9c8c4') { k.keep(() => { k.mat('roof', tint).prism(poly, y - .1, y, { walls: false }); }); }
export function units(k, list, y) { if (k.lod === 2) return; k.keep(() => { k.solid(false); for (const [x, z, w, d, h, t] of list) { k.mat('paint', t || '#9ea09c').box(w, h, d, x, y, z, 'd'); if (!k.lod) { k.mat('iron').box(w * .7, .12, d * .7, x, y + h, z, 'd'); k.mat('paint', '#7d807e').box(w + .04, .08, d + .04, x, y + h * .45, z, 'du'); } } }); }

/* ---------- mouldings ---------- */
/** moulding along a line [[x,z]..] of the wall frame or the plan */
export const run = (k, pr, path, closed = false) => k.sweep(k.lod === 2 ? [pr[0], pr[pr.length - 2], pr[pr.length - 1]] : pr, path, { closed });
export const crown = (y, h, o) => [[0, y], [.18 * o, y + .06 * h], [.24 * o, y + .3 * h], [.72 * o, y + .46 * h], [.78 * o, y + .7 * h], [.94 * o, y + .84 * h], [o, y + h], [0, y + h + .03]];
export const band = (y, h, o) => [[0, y], [o, y], [o, y + h], [0, y + h]];
/** row of brackets under a cornice: scroll-shaped from three blocks */
export function brackets(k, xs, y, h, d, w = .16) { if (k.lod) return; k.keep(() => { k.solid(false); for (const x of xs) { k.box(w, h * .42, d, x, y - h * .42, d / 2, 'b'); k.box(w, h * .34, d * .66, x, y - h * .76, d * .33, 'bu'); k.box(w * .8, h * .24, d * .34, x, y - h, d * .17, 'bu'); } }); }
export function dentils(k, L, y, h, d, pitch = .2) { if (k.lod) return; k.keep(() => { k.solid(false); const n = Math.floor(L / pitch); for (let i = 0; i < n; i++) k.box(pitch * .55, h, d, (i - (n - 1) / 2) * pitch, y, d / 2, 'b'); }); }
/** raised band between two lists of [x,y] points (same length), d proud of the wall */
export function strip(k, A, B, d, ends = true) { for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1], c = B[i + 1], e = B[i]; k.quad([...a, d], [...b, d], [...c, d], [...e, d]); k.quad([...e, d], [...c, d], [...c, 0], [...e, 0]); k.quad([...b, d], [...a, d], [...a, 0], [...b, 0]); } if (ends) { const a = A[0], e = B[0], b = A[A.length - 1], c = B[B.length - 1]; k.quad([...a, 0], [...a, d], [...e, d], [...e, 0]); k.quad([...b, d], [...b, 0], [...c, 0], [...c, d]); } }
const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
/** brick or stone ring over a round or segmental head, with label stops */
export function ringOver(k, o, { w = .22, d = .09, gap = 0, stop = 0 } = {}) { if (k.lod === 2) return; k.keep(() => { k.solid(false); const n = k.lod ? 5 : 9, seg = o.arch === 'seg', rise = seg ? o.w * .16 : o.w / 2, r = (o.w * o.w / 4 + rise * rise) / (2 * rise), yt = o.y + o.h, cy = yt - r, th = Math.asin(Math.min(1, o.w / 2 / r)), a0 = Math.PI / 2 + th, a1 = Math.PI / 2 - th; strip(k, arc(o.x, cy, r + gap, a0, a1, n), arc(o.x, cy, r + gap + w, a0, a1, n), d); if (stop) for (const s of [-1, 1]) { const p = [o.x + s * Math.sin(th) * (r + gap + w / 2), cy + Math.cos(th) * (r + gap)]; k.box(w, stop, d, p[0], p[1] - stop, d / 2, 'b'); k.box(w + .08, .1, d + .04, p[0], p[1] - stop - .1, (d + .04) / 2, 'b'); } }); }
/** cast-iron eared hood: curved cap on two scrolled ears (801 7th Street) */
export function eared(k, o, { up = .34, ear = .5, side = .2, d = .16, crest = false } = {}) { if (k.lod === 2) return; k.keep(() => { k.solid(false); const yt = o.y + o.h, W = o.w / 2 + side, n = k.lod ? 3 : 8, bow = crest ? .16 : .1; const f = (y, b, W2) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return [o.x + t * W2, y + b * (1 - t * t)]; });
  strip(k, f(yt - .02, bow * .7, W), f(yt + up * .62, bow, W), d); strip(k, f(yt + up * .62, bow, W + .06), f(yt + up, bow, W + .08), d + .1); if (crest) { k.box(.34, .16, .12, o.x, yt + up + bow, .1); k.box(.16, .12, .1, o.x, yt + up + bow + .16, .1); }
  if (!k.lod) for (const s of [-1, 1]) { const x = o.x + s * (W - side * .36); k.box(side * .72, ear, d * .8, x, yt - ear, d * .4, 'b'); k.box(side * .95, ear * .3, d * 1.15, x, yt - ear * .28, d * .57, 'b'); k.box(side * .9, .1, d, x, yt - ear - .06, d * .5, 'b'); k.box(side * .5, .1, d * .7, x, yt - ear - .15, d * .35, 'b'); } }); }
export function sills(k, ops, { over = .14, h = .12, d = .12, feet = false } = {}) { if (k.lod === 2) return; k.keep(() => { k.solid(false); for (const o of ops) { k.box(o.w + 2 * over, h, d, o.x, o.y - h, d / 2, 'b'); if (feet && !k.lod) for (const s of [-1, 1]) k.box(.11, .12, d * .7, o.x + s * (o.w / 2 + over - .12), o.y - h - .12, d * .35, 'b'); } }); }
export function lintels(k, ops, { over = .14, h = .26, d = .05 } = {}) { if (k.lod === 2) return; k.keep(() => { k.solid(false); for (const o of ops) k.box(o.w + 2 * over, h, d, o.x, o.y + o.h, d / 2, 'b'); }); }

/* ---------- shop fronts ---------- */
const GOODS = ['#8e5a43', '#6d7f8b', '#b89b5e', '#5c6f52', '#a8443a', '#d8cfb8', '#486a78', '#c7843f'];
/** glazed shop front between x0 and x1 of the wall frame, sill to head. Near level: a lit room 2 m deep behind real posts and bars.
 *  o: { frame, base, door:[x..], room:'shelves'|'cafe'|'bank'|'empty', in:'#wall colour', lit, bulk, transom, pitch, posters:[[x,y,w,h,'#']], out } */
export function shop(k, x0, x1, y0, y1, o = {}) {
  const w = x1 - x0, cx = (x0 + x1) / 2, { frame = '#15171a', base = frame, door = [cx], room = 'shelves', bulk = .5, transom = y1 - y0 > 3 ? .75 : 0, pitch = 1.35, z = -.2, lit = .75, D = 2.1 } = o, yh = y1 - transom;
  k.keep(() => {
    if (k.lod === 2) { k.mat('glass').quad([x0, y0, .06], [x1, y0, .06], [x1, y1, .06], [x0, y1, .06]); return; }
    k.mat(o.baseMat || 'paint', base); const ds = door.map(d => [d - .55, d + .55]); let segs = [[x0, x1]]; for (const d of ds) segs = segs.flatMap(([a, b]) => d[0] > a && d[1] < b ? [[a, d[0]], [d[1], b]] : [[a, b]]);
    for (const [a, b] of segs) k.box(b - a, bulk + 1.2, .16, (a + b) / 2, y0 - 1.2, z, 'd');
    k.box(w, .14, .8, cx, y0 - .12, z - .3, 'd'); // threshold
    if (k.lod === 1) { k.mat('glass').quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); }
    else {
     if (room !== 'none') {
      const r = rng(Math.round(Math.abs(x0 * 71 + y1 * 37 + (o.seed || 0) * 13)) + 5), wc = o.in || (room === 'cafe' ? '#a88c68' : room === 'bank' ? '#d9d6cd' : room === 'empty' ? '#7d7a72' : '#cfc7b4'), zb = z - D;
      k.solid(false).glow(lit * (room === 'empty' ? .15 : .8)).mat('paint', wc).quad([x0, y0, zb], [x1, y0, zb], [x1, y1, zb], [x0, y1, zb]).quad([x0, y0, z], [x0, y0, zb], [x0, y1, zb], [x0, y1, z]); if (!o.openR) k.quad([x1, y0, zb], [x1, y0, z], [x1, y1, z], [x1, y1, zb]);
      k.glow(lit * .35).mat('wood', '#6d5a46').quad([x0, y0 + .03, z], [x1, y0 + .03, z], [x1, y0 + .03, zb], [x0, y0 + .03, zb]); k.mat('paint', '#8d8a82').quad([x0, y1 - .02, zb], [x1, y1 - .02, zb], [x1, y1 - .02, z], [x0, y1 - .02, z]);
      if (room !== 'empty') { k.mat('emissive', '#c9a877'); for (let x = x0 + .7; x < x1 - .3; x += 1.5) k.box(.9, .05, .14, x, yh - .02, z - 1.05, 'u'); }
      k.glow(lit * .7);
      if (room === 'shelves') for (let x = x0 + .15; x < x1 - .8; x += 1.02) for (let s = 0; s < 4; s++) { const y = y0 + .25 + s * .5; k.mat('paint', '#e2ddd0').box(.96, .04, .4, x + .48, y, zb + .22, 'b'); for (let q = 0; q < 4; q++) { const h = .18 + r() * .22; k.mat('paint', GOODS[(r() * 8) | 0]).box(.2, h, .24, x + .12 + q * .235, y + .04, zb + .22, 'bd'); } }
      if (room === 'cafe') { k.mat('wood', '#4b3626').box(w * .55, 1.05, .5, cx + w * .1, y0, zb + .5, 'db'); k.mat('paint', '#2a2c2c').box(w * .5, .9, .04, cx + w * .08, y0 + 1.7, zb + .06, 'b'); for (let x = x0 + .7; x < x1 - .4; x += 1.25) { k.mat('emissive', '#e8bd80').box(.16, .2, .16, x, y0 + 2.05, z - .7); k.mat('iron').box(.02, yh - y0 - 2.2, .02, x, y0 + 2.25, z - .7, 'ud'); k.mat('wood', '#7a5b3d').box(.6, .05, .6, x, y0 + .74, z - .75); k.mat('iron').box(.06, .7, .06, x, y0 + .04, z - .75, 'ud'); k.mat('wood', '#5c412c').box(.36, .46, .05, x + .52, y0 + .4, z - .75); } }
      if (room === 'bank') { k.mat('paint', '#b8332f').box(.9, 1.5, .05, x0 + .8, y0 + .6, zb + .1, 'b'); k.mat('paint', '#3a5f8c').box(1.6, .9, .05, cx, y0 + 1.1, zb + .1, 'b'); k.mat('wood', '#87684a').box(w * .4, 1, .55, x1 - w * .28, y0, zb + .6, 'db'); }
     }
      k.glow(0); if (o.posters) for (const [px, py, pw, ph, c, g] of o.posters) k.glow(g ?? .25).mat('paint', c).quad([cx + px - pw / 2, y0 + py, z + .05], [cx + px + pw / 2, y0 + py, z + .05], [cx + px + pw / 2, y0 + py + ph, z + .05], [cx + px - pw / 2, y0 + py + ph, z + .05]);
      k.glow(0).mat('glass', '#3b4a50'); if (transom) k.quad([x0, yh, z - .01], [x1, yh, z - .01], [x1, y1, z - .01], [x0, y1, z - .01]);
      for (const d of door) { k.quad([d - .42, y0 + .3, z - .02], [d + .42, y0 + .3, z - .02], [d + .42, y0 + 2.05, z - .02], [d - .42, y0 + 2.05, z - .02]); }
    }
    k.solid(true).mat('paint', frame); const bar = (x, y, bw, bh, bd = .12) => k.box(bw, bh, bd, x, y, z + .02, 'b'); bar(x0 + .05, y0, .1, y1 - y0); bar(x1 - .05, y0, .1, y1 - y0); bar(cx, y1 - .1, w, .1); if (transom) bar(cx, yh - .05, w, .1);
    for (const [a, b] of segs) { const n = Math.max(1, Math.round((b - a) / pitch)); for (let i = 0; i <= n; i++) bar(a + (b - a) * i / n, y0 + bulk, .07, y1 - y0 - bulk); bar((a + b) / 2, y0 + bulk, b - a, .08, .2); }
    for (const [a, b] of ds) { const m = (a + b) / 2; bar(a, y0, .09, yh - y0); bar(b, y0, .09, yh - y0); bar(m, y0 + 2.12, 1.1, .09); bar(m, y0, 1, .3, .07); bar(m - .46, y0, .09, 2.15, .07); bar(m + .46, y0, .09, 2.15, .07); if (!k.lod) k.keep(() => k.mat('gold', '#c9c9c4').solid(false).box(.03, .5, .05, m + .36, y0 + .85, z + .1)); }
  }); }
/** flat sign board */
export const board = (k, x, y, w, h, tint, d = .1, z = 0, mat = 'paint') => k.keep(() => k.mat(mat, tint).solid(false).box(w, h, d, x, y, z + d / 2, 'b'));
/** sloping cloth awning with a valance */
export function awning(k, x0, x1, y, drop, out, tint, val = .25) { k.keep(() => { k.mat('cloth', tint).solid(false); k.quad([x0, y - drop, out], [x1, y - drop, out], [x1, y, .03], [x0, y, .03]); k.quad([x0, y - drop - val, out], [x1, y - drop - val, out], [x1, y - drop, out], [x0, y - drop, out]); k.tri([x0, y - drop, .03], [x0, y - drop, out], [x0, y, .03]); k.tri([x1, y - drop, out], [x1, y - drop, .03], [x1, y, .03]); }); }
/** iron balcony: plate, posts and pickets round a line of the wall frame [[x,z]..] */
export const railing = (k, path, y, h = .95, tint = '#1b1d1f') => { if (k.lod === 2) return; k.keep(() => { k.mat('iron', tint).solid(false); k.at(0, y, 0, 0, () => k.fence(path, { h, gap: .13, post: 2, r: .009 })); }); };
export const pipe = (k, x, y0, y1, tint = '#3a3d40', z = .09) => { if (k.lod) return; k.keep(() => k.mat('paint', tint).solid(false).at(x, y0, z, 0, () => k.cylinder(.055, y1 - y0, { seg: 7, cap: false }))); };
/** projecting two-sided sign: panel in the plane across the wall, its middle at height y */
export function blade(k, x, y, w, h, tint, fn, { t = .22, gap = .25, rim } = {}) { k.keep(() => { k.solid(false); if (!k.lod) { k.mat('iron').box(.05, .05, gap + w, x, y + h * .42, (gap + w) / 2); k.box(.05, .05, gap + .1, x, y - h * .42, gap / 2); } k.mat('paint', tint).box(t, h, w, x, y - h / 2, gap + w / 2); if (rim) { k.mat('paint', rim).box(t + .06, .1, w + .08, x, y + h / 2, gap + w / 2); k.box(t + .06, .1, w + .08, x, y - h / 2 - .1, gap + w / 2); } if (!k.lod) for (const s of [1, -1]) k.at(x + s * (t / 2 + .025), y, gap + w / 2, s * Math.PI / 2, () => fn(s)); }); }
export { Kit };
