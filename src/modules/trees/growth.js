// Tree growth, run offline by pipeline/trees_models.mjs (only the species list and the random generator are used at runtime).
// A skeleton is grown by space colonisation towards leaf masses that sit on the limbs of a species envelope; leaf sprays are then hung on the
// real branch ends, and every spray gets its sky visibility and mean open direction by marching rays through the finished crown.
import { SPECIES, rng } from './species.js';
export { SPECIES };
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const prof = pts => t => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i], u = (t - a) / (c - a); return b + (d - b) * u * u * (3 - 2 * u); } return pts[pts.length - 1][1]; };
// H,R design size (m); trunk = radius at breast height; base = lowest leaves / H; lead = how far one central trunk runs / H; m masses, rm their radius / R, sq their squash;
// L spray length (m); n sprays; up = how strongly shoots turn upward; hang = droop of the outer sprays; shell = inner limit of the masses; lay = how flat the sprays lie; p = envelope (height, radius)
const S = {
  elm: { H: 20, R: 9.6, trunk: .36, base: 0.29, lead: .17, m: 30, rm: .25, sq: .5, L: 1.05, n: 2700, up: .32, hang: .30, shell: .42, lay: 1, p: [[0, .60], [.18, .86], [.45, 1], [.72, .92], [.9, .62], [1, .2]], limbs: 6, arch: [.40, .72, .74, .93] },
  oak: { H: 18, R: 7.8, trunk: .35, base: 0.27, lead: .6, m: 26, rm: .29, sq: .62, L: 1.0, n: 2300, up: .12, hang: .10, shell: .42, lay: .6, p: [[0, .62], [.25, 1], [.6, .86], [.85, .55], [1, .16]] },
  willowoak: { H: 20, R: 8.2, trunk: .38, base: 0.27, lead: .55, m: 32, rm: .25, sq: .7, L: 1.0, n: 2600, up: .22, hang: .16, shell: .42, lay: .5, p: [[0, .56], [.3, 1], [.65, .92], [.88, .6], [1, .22]] },
  maple: { H: 14, R: 5.6, trunk: .22, base: 0.27, lead: .42, m: 24, rm: .3, sq: .8, L: 0.86, n: 1900, up: .4, hang: .06, shell: .4, lay: .6, p: [[0, .5], [.32, 1], [.65, .9], [.88, .56], [1, .18]] },
  honeylocust: { H: 13, R: 6.2, trunk: .17, base: 0.34, lead: .34, m: 22, rm: .3, sq: .34, L: 0.9, n: 1250, up: .2, hang: .16, shell: .3, lay: 1.2, p: [[0, .5], [.4, .96], [.7, 1], [.9, .7], [1, .35]] },
  ginkgo: { H: 15, R: 4.8, trunk: .23, base: 0.24, lead: .88, m: 26, rm: .3, sq: .7, L: 0.8, n: 1500, up: .42, hang: 0, shell: .28, lay: .3, p: [[0, .55], [.25, 1], [.5, .76], [.72, .66], [.9, .34], [1, .08]] },
  plane: { H: 20, R: 8.8, trunk: .38, base: 0.29, lead: .5, m: 26, rm: .29, sq: .72, L: 1.1, n: 2000, up: .3, hang: .12, shell: .38, lay: .6, p: [[0, .5], [.3, .95], [.6, 1], [.85, .7], [1, .28]] },
  linden: { H: 14, R: 5.0, trunk: .23, base: 0.23, lead: .62, m: 26, rm: .3, sq: .72, L: 0.82, n: 2000, up: .28, hang: .16, shell: .45, lay: .7, p: [[0, .7], [.2, 1], [.5, .86], [.8, .5], [1, .12]] },
  crape: { H: 5.4, R: 2.4, trunk: .05, base: .34, lead: .1, m: 14, rm: .34, sq: .8, L: 0.42, n: 800, up: .6, hang: .05, shell: .35, lay: .4, stems: 5, p: [[0, .42], [.5, 1], [.8, .85], [1, .35]] },
  cherry: { H: 6.4, R: 4.6, trunk: .18, base: 0.25, lead: .2, m: 34, rm: .21, sq: .62, L: 0.62, n: 2000, up: .12, hang: .2, shell: .42, lay: .5, limbs: 5, arch: [.42, .78, .55, .86], p: [[0, .76], [.3, 1], [.6, .9], [.85, .6], [1, .22]] },
  magnolia: { H: 12, R: 4.4, trunk: .24, base: .04, lead: .85, m: 30, rm: .3, sq: .8, L: 0.8, n: 1600, up: .2, hang: .1, shell: .58, lay: .5, p: [[0, .85], [.15, 1], [.5, .8], [.8, .42], [1, .06]] },
  holly: { H: 8, R: 2.4, trunk: .13, base: .03, lead: .92, m: 28, rm: .34, sq: .8, L: 0.5, n: 1200, up: .12, hang: .05, shell: .6, lay: .4, p: [[0, .9], [.12, 1], [.5, .68], [.8, .34], [1, .03]] },
  conifer: { H: 15, R: 3.7, trunk: .2, base: .07, lead: .985, m: 0, rm: .3, sq: .4, L: 0.85, n: 1500, up: -.05, hang: .22, shell: .5, lay: 1.3, tiers: 20, p: [[0, .92], [.08, 1], [.5, .62], [.8, .3], [1, .03]] },
  zelkova: { H: 14, R: 6.3, trunk: .24, base: 0.27, lead: .16, m: 26, rm: .27, sq: .75, L: 0.85, n: 2100, up: .5, hang: .12, shell: .42, lay: .6, limbs: 7, arch: [.34, .66, .78, .94], p: [[0, .30], [.3, .72], [.62, 1], [.86, .8], [1, .3]] },
  redbud: { H: 5.8, R: 3.2, trunk: .09, base: .26, lead: .2, m: 18, rm: .31, sq: .6, L: 0.55, n: 900, up: .25, hang: .08, shell: .35, lay: .9, limbs: 4, arch: [.35, .7, .6, .9], p: [[0, .6], [.35, 1], [.7, .85], [1, .3]] },
  forest: { H: 21, R: 7.2, trunk: .30, base: 0.3, lead: .62, m: 28, rm: .28, sq: .75, L: 1.05, n: 2300, up: .35, hang: .1, shell: .38, lay: .6, p: [[0, .5], [.33, 1], [.65, .9], [.88, .56], [1, .18]] },
  redwood: { H: 20, R: 3.8, trunk: .34, base: .09, lead: .985, m: 0, rm: .3, sq: .5, L: 0.9, n: 1600, up: .12, hang: .12, shell: .4, lay: 1, tiers: 26, p: [[0, .85], [.1, 1], [.5, .66], [.8, .34], [1, .04]] },
};
export const DESIGN = SPECIES.map(k => S[k]);
/** variant: 0 young, 1.. mature */
export function growTree(sp, variant) {
  const q = { ...S[SPECIES[sp]] }, R = rng(sp * 977 + variant * 131 + 17), young = variant === 0;
  if (young) { const k = q.H > 9 ? .5 : .6; q.H *= k; q.R *= k * .94; q.trunk *= .40; q.n = Math.round(q.n * .46); q.L *= .74; q.m = Math.round(q.m * .62); q.rm *= 1.12; q.base *= 1.1; if (q.tiers) q.tiers = Math.round(q.tiers * .62); if (q.limbs) q.limbs = 4; }
  const { H, R: W } = q, y0 = q.base * H, env = prof(q.p), wob = Array.from({ length: 8 }, () => R() * 6.28), D = H * .026;
  const lop = (a, y) => 1 + .13 * Math.sin(a * 2 + wob[0]) + .10 * Math.sin(a * 3 + wob[1] + y / H * 4) + .06 * Math.sin(a * 5 + wob[2] - y / H * 9), rad = (a, y) => Math.max(.02, env(cl((y - y0) / (H - y0), 0, 1)) * W * lop(a, y));
  // leaf masses: flattened clouds carried by the limbs, kept apart so sky shows between them
  const P = [], A = [];
  const place = () => { const t = Math.pow(R(), .85), a = R() * 6.283, rm = q.rm * W * (.62 + R() * .8), y = y0 + rm * q.sq * .5 + t * (H - y0 - rm * q.sq * 1.4), e = Math.max(0, rad(a, y) - rm * .8), k = Math.sqrt(lerp(q.shell * q.shell, 1, R())); return [Math.cos(a) * e * k, y, Math.sin(a) * e * k, rm]; };
  for (let i = 0; i < q.m; i++) { let best, bd = -1e9; for (let k = 0; k < 14; k++) { const c = place(); let d = 9e9; for (const o of P) d = Math.min(d, Math.hypot(c[0] - o[0], (c[1] - o[1]) * 1.5, c[2] - o[2]) - .5 * (c[3] + o[3])); if (d > bd) bd = d, best = c; } P.push(best); }
  const tot = P.reduce((s, c) => s + c[3] ** 2, 0), NA = young ? 420 : 1050;
  for (const c of P) { const n = Math.round(NA * c[3] ** 2 / tot); for (let k = 0; k < n; k++) { let u = R() * 2 - 1; if (u < 0 && R() < .62) u = -u; const a = R() * 6.283, s = Math.sqrt(1 - u * u), f = c[3] * Math.pow(R(), .4), sq = q.sq * (u < 0 ? .55 : 1); A.push([c[0] + Math.cos(a) * s * f, Math.max(y0 * .9, c[1] + u * f * sq), c[2] + Math.sin(a) * s * f, 0, 1e9]); } }
  if (q.tiers) for (let i = 0; i < q.tiers; i++) { const t = (i + R() * .5) / q.tiers, y = y0 + t * (H - y0) * .97, n = 5 + (R() * 3 | 0), a0 = R() * 6.28; for (let b = 0; b < n; b++) { const a = a0 + b / n * 6.283 + (R() - .5) * .5, e = rad(a, y) * (.72 + .34 * R()), hang = q.up < 0 ? .16 : -.22; for (let s = .25; s <= 1.001; s += .75 / Math.max(2, e / (D * 1.6))) for (let k = 0; k < 2; k++) { const w = (R() - .5) * e * .42 * s; A.push([Math.cos(a) * e * s - Math.sin(a) * w, y - hang * e * s * s + (R() - .5) * .12, Math.sin(a) * e * s + Math.cos(a) * w, 0, 1e9]); } } }
  // trunk, limbs
  const X = [], par = [], add = (x, y, z, p) => (X.push([x, y, z]), par.push(p), X.length - 1), roots = [];
  const stems = q.stems || 1, trunkEnd = q.lead * H, lx = (R() - .5) * .05, lz = (R() - .5) * .05; let split = 1e9;
  for (let s = 0; s < stems; s++) { const a = s / stems * 6.283 + R(), sp0 = stems > 1 ? .10 : 0, sl = stems > 1 ? .26 : 0, end = stems > 1 ? y0 * .8 : trunkEnd; let p = add(Math.cos(a) * sp0, 0, Math.sin(a) * sp0, -1); roots.push(p);
    for (let y = D * .5; y <= end; y += y < 2 ? D * .5 : D) p = add(Math.cos(a) * (sp0 + sl * y) + lx * y + .05 * W * Math.sin(y / H * 5 + wob[2]) * (y / H), y, Math.sin(a) * (sp0 + sl * y) + lz * y + .05 * W * Math.sin(y / H * 4.3 + wob[3]) * (y / H), p);
    if (q.limbs) { split = X.length; const [r0, r1, h0, h1] = q.arch, bx = X[p]; for (let l = 0; l < q.limbs; l++) { // limbs leave steeply, then arch outward
      const b = l / q.limbs * 6.283 + R() * .8, RL = W * lerp(r0, r1, R()), top = H * lerp(h0, h1, R()), tw = (R() - .5) * .9, n = Math.ceil(Math.hypot(RL, top - bx[1]) * 1.08 / D); let v = p; for (let i = 1; i <= n; i++) { const t = i / n, rr = RL * Math.pow(t, 1.4), y = bx[1] + (top - bx[1]) * (1 - Math.pow(1 - t, 1.45)), an = b + tw * t; v = add(bx[0] + Math.cos(an) * rr + (R() - .5) * D * .25, y, bx[2] + Math.sin(an) * rr + (R() - .5) * D * .25, v); } } } }
  let from = 0; const minBase = q.limbs ? trunkEnd * .98 : q.tiers ? y0 * .7 : y0 * .72;
  const scan = () => { for (const a of A) { if (a[4] < 0) continue; for (let i = from; i < X.length; i++) { const n = X[i]; if (n[1] < minBase) continue; const dy = a[1] - n[1], pen = dy < 0 ? 1.5 : 1, d = Math.hypot(a[0] - n[0], dy * pen, a[2] - n[2]); if (d < a[4]) a[4] = d, a[3] = i; } } from = X.length; }, MAXN = young ? 1300 : 3400;
  for (let it = 0; it < 140 && X.length < MAXN; it++) {
    scan(); const Gm = new Map(); for (const a of A) { if (a[4] < 0) continue; if (a[4] < D * 1.05) { a[4] = -1; continue; } const n = X[a[3]], l = 1 / a[4]; let g = Gm.get(a[3]); if (!g) Gm.set(a[3], g = [0, 0, 0]); g[0] += (a[0] - n[0]) * l; g[1] += (a[1] - n[1]) * l; g[2] += (a[2] - n[2]) * l; }
    if (!Gm.size) break; for (const [i, g] of Gm) { const pp = par[i] >= 0 ? X[par[i]] : [X[i][0], X[i][1] - D, X[i][2]], G = norm(g), k = .55, d = norm([G[0] + (X[i][0] - pp[0]) / D * k + (R() - .5) * .5, G[1] + (X[i][1] - pp[1]) / D * k + q.up * .3 + (R() - .5) * .35, G[2] + (X[i][2] - pp[2]) / D * k + (R() - .5) * .5]); add(X[i][0] + d[0] * D, X[i][1] + d[1] * D, X[i][2] + d[2] * D, i); if (X.length >= MAXN) break; }
  }
  const N = X.length, kids = Array.from({ length: N }, () => []); for (let i = 0; i < N; i++) if (par[i] >= 0) kids[par[i]].push(i);
  const e = 2.25, r = new Float64Array(N); for (let i = N - 1; i >= 0; i--) { let s = 0; for (const k of kids[i]) s += r[k] ** e; r[i] = (s ? s ** (1 / e) : .010) + .0004; }
  const rk = Math.max(...roots.map(i => r[i])); for (let i = 0; i < N; i++) r[i] = Math.max(.006 * H / 12, q.trunk * Math.pow(r[i] / rk, 1.06));
  if (q.limbs) for (let i = split; i < N; i++) { let p = i, d = 0; while (p >= split && d < 7) { p = par[p]; d++; } if (p < split && p >= 0 && r[i] > q.trunk * .2) r[i] = lerp(r[p] * .74, r[i], cl(d / 6, 0, 1)); } // limbs leave the fork thick and settle after a couple of metres
  for (let s = 0; s < 2; s++) { const Y = X.map(v => v.slice()); for (let i = 0; i < N; i++) if (par[i] >= 0 && kids[i].length) { const p = Y[par[i]]; let b = kids[i][0]; for (const k of kids[i]) if (r[k] > r[b]) b = k; const c = Y[b]; for (let a = 0; a < 3; a++) X[i][a] = Y[i][a] * .5 + (p[a] + c[a]) * .25; } }
  // leaf sprays on the thin wood
  const thin = q.trunk * (young ? .2 : .115), cand = []; for (let i = 0; i < N; i++) { if (r[i] > thin || par[i] < 0 || X[i][1] < y0 * .8) continue; const end = !kids[i].length; cand.push([i, end ? 3 : 1]); }
  const tw = cand.reduce((s, c) => s + c[1], 0), cards = []; let acc = 0; const yc = y0 + (H - y0) * .42;
  for (const [i, w] of cand) { acc += w / tw * q.n; let k = 0; while (acc >= 1) { acc--; const x = X[i], pp = X[par[i]], bd = norm([x[0] - pp[0], x[1] - pp[1], x[2] - pp[2]]), out = norm([x[0], (x[1] - yc) * .7, x[2]]), end = !kids[i].length && k === 0, side = norm(cross(bd, norm([R() - .5, R() * .6 + .4, R() - .5]))), sg = (k + i) & 1 ? 1 : -1, f = end ? .35 : .95, edge = cl(Math.hypot(x[0], x[2]) / Math.max(.4, rad(Math.atan2(x[2], x[0]), x[1])), 0, 1);
    const ax = norm([bd[0] * .7 + out[0] * .4 + side[0] * sg * f + (R() - .5) * .5, bd[1] * .7 + out[1] * .25 + side[1] * sg * f * .6 + (R() - .5) * .4 - q.hang * edge * 1.5 * (1.1 - (x[1] - y0) / (H - y0)), bd[2] * .7 + out[2] * .4 + side[2] * sg * f + (R() - .5) * .5]);
    let nn = [out[0] * .55 + (R() - .5) * 1.5, .75 * q.lay + (R() - .5) * 1.1, out[2] * .55 + (R() - .5) * 1.5]; const d = dot(nn, ax); nn = norm([nn[0] - ax[0] * d, nn[1] - ax[1] * d, nn[2] - ax[2] * d]); const L = q.L * (.72 + .56 * R()); if (nn[1] < -.2) nn = nn.map(v => -v);
    if (q.base > .15 && x[1] + ax[1] * L < y0 * .86) continue; const b = [x[0] - ax[0] * L * .18, x[1] - ax[1] * L * .18, x[2] - ax[2] * L * .18]; cards.push({ b, ax, n: nn, L, dr: L * (.05 + q.hang * .45 * R()), rnd: R() }); k++; } }
  shade(cards, q, .5 * H / 20, 1); // near sprays
  // mid level: four or five neighbouring sprays become one bough
  const K = Math.max(60, Math.round(cards.length / (young ? 3.6 : 4.3))), c3 = cards.map(c => [c.b[0] + c.ax[0] * c.L * .5, c.b[1] + c.ax[1] * c.L * .5, c.b[2] + c.ax[2] * c.L * .5]); let cen = Array.from({ length: K }, (_, i) => c3[Math.floor((i + .5) / K * cards.length)].slice()), own = new Int32Array(cards.length);
  for (let it = 0; it < 7; it++) { for (let i = 0; i < cards.length; i++) { let bd = 1e9; for (let k = 0; k < K; k++) { const a = c3[i], c = cen[k], d = (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2 + (a[2] - c[2]) ** 2; if (d < bd) bd = d, own[i] = k; } } const s = Array.from({ length: K }, () => [0, 0, 0, 0]); own.forEach((k, i) => { s[k][0] += c3[i][0]; s[k][1] += c3[i][1]; s[k][2] += c3[i][2]; s[k][3]++; }); cen = s.map((v, k) => v[3] ? [v[0] / v[3], v[1] / v[3], v[2] / v[3]] : cen[k]); }
  const boughs = []; for (let k = 0; k < K; k++) { const g = cards.filter((_, i) => own[i] === k); if (!g.length) continue; const c = cen[k], out = norm([c[0], (c[1] - yc) * .7, c[2]]), ax = norm(g.reduce((s, v) => [s[0] + v.ax[0], s[1] + v.ax[1], s[2] + v.ax[2]], [out[0] * 1.5, out[1] * .8, out[2] * 1.5])); let nn = [out[0] * .7 + (R() - .5) * 1.3, .6 * q.lay + (R() - .5) * 1.1, out[2] * .7 + (R() - .5) * 1.3]; const d = dot(nn, ax); nn = norm([nn[0] - ax[0] * d, nn[1] - ax[1] * d, nn[2] - ax[2] * d]); if (nn[1] < -.2) nn = nn.map(v => -v); const L = q.L * 2.15 * (.8 + .3 * R()) * Math.min(1.1, .72 + g.length * .085);
    boughs.push({ b: [c[0] - ax[0] * L * .5, c[1] - ax[1] * L * .5, c[2] - ax[2] * L * .5], ax, n: nn, L, dr: L * (.04 + q.hang * .3), rnd: R(), ao0: g.reduce((s, v) => s + v.ao0, 0) / g.length, ao1: g.reduce((s, v) => s + v.ao1, 0) / g.length, bn: norm(g.reduce((s, v) => [s[0] + v.bn[0], s[1] + v.bn[1], s[2] + v.bn[2]], [0, 0, 0])) }); }
  const far = c => -(Math.hypot(c.b[0] + c.ax[0] * c.L * .5, c.b[2] + c.ax[2] * c.L * .5) / W + (c.b[1] - yc) / H); cards.sort((a, b) => far(a) - far(b)); boughs.sort((a, b) => far(a) - far(b)); // outermost first, so the inner ones fail the depth test early
  return { q, X, par, r, H, W, y0, roots, cards, boughs, young };
}
/** sky visibility (ao0 at the base, ao1 at the tip) and mean open direction for each spray, from rays marched through the crown's leaf density */
function shade(cards, q, cs) {
  const { H, R: W } = q, X0 = -W * 1.5, nx = Math.ceil(W * 3 / cs), ny = Math.ceil(H * 1.2 / cs), g = new Float32Array(nx * nx * ny), at = (x, y, z) => { const i = Math.floor((x - X0) / cs), j = Math.floor(y / cs), k = Math.floor((z - X0) / cs); return i < 0 || k < 0 || j < 0 || i >= nx || k >= nx || j >= ny ? -1 : (j * nx + k) * nx + i; };
  for (const c of cards) { const a = c.L * c.L * .80 * .52 * .5 / (cs ** 3), s = norm(cross(c.ax, c.n)); for (let k = 0; k < 9; k++) { const t = ((k / 3 | 0) + .5) / 3, u = (k % 3 - 1) * .3 * c.L, o = at(c.b[0] + c.ax[0] * c.L * t + s[0] * u, c.b[1] + c.ax[1] * c.L * t - c.dr * t * t + s[1] * u, c.b[2] + c.ax[2] * c.L * t + s[2] * u); if (o >= 0) g[o] += a / 9; } }
  const dirs = []; for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, a = i * 2.39996, s = Math.sqrt(1 - y * y); dirs.push([Math.cos(a) * s, y, Math.sin(a) * s, y > 0 ? .4 + .6 * y : .14]); }
  const eye = (x, y, z) => { let s = 0, sw = 0; const b = [0, 0, 0]; for (const d of dirs) { let t = 0; for (let l = cs * .8; l < W * 2.2; l += cs) { const o = at(x + d[0] * l, y + d[1] * l, z + d[2] * l); if (o < 0) break; t += g[o]; } const T = Math.exp(-t * cs) * d[3]; s += T; sw += d[3]; b[0] += d[0] * T; b[1] += d[1] * T; b[2] += d[2] * T; } return [s / sw, norm(b)]; };
  for (const c of cards) { const [a0] = eye(c.b[0], c.b[1], c.b[2]), t = .85, [a1, n1] = eye(c.b[0] + c.ax[0] * c.L * t, c.b[1] + c.ax[1] * c.L * t - c.dr * t, c.b[2] + c.ax[2] * c.L * t); c.ao0 = a0; c.ao1 = a1; c.bn = n1; }
}
