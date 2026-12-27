// Shared parts for the House and Senate office buildings. Plans are written in survey axes (+x east, +z south);
// buildings whose front faces north pass them through flip().
import { Kit } from '../src/kit/kit.mjs';

export const flip = p => p.map(([x, z]) => [-x, -z]);
/** edges of a plan: outer edges face out, courtyard edges face into the court. dir = compass side the face looks to */
export function edges(outline, { hole = false, front = 180 } = {}) {
  let p = Kit.ccw(outline); if (hole) p = p.slice().reverse();
  return p.map((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    let nx = -dz / L, nz = dx / L; if (front === 0) { nx = -nx; nz = -nz; }
    return { a, b, L, dir: Math.abs(nx) > Math.abs(nz) ? (nx > 0 ? 'e' : 'w') : (nz > 0 ? 's' : 'n'), diag: Math.min(Math.abs(nx), Math.abs(nz)) > 0.12, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ang: Math.atan2(-dz, dx) };
  });
}
/** frame on an edge: origin at its middle, +z outward, x along it */
export const on = (k, e, fn) => k.at(e.mid[0], 0, e.mid[1], e.ang, () => fn(e.L));

/** mitred offset of a plan (positive = outwards) */
export function offset(outline, d) {
  const p = Kit.ccw(outline), n = p.length;
  const nrm = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; };
  return p.map((b, i) => { const n0 = nrm(p[(i - 1 + n) % n], b), n1 = nrm(b, p[(i + 1) % n]), q = 1 + n0[0] * n1[0] + n0[1] * n1[1]; const m = q < 0.15 ? n1 : [(n0[0] + n1[0]) / q, (n0[1] + n1[1]) / q]; return [b[0] + m[0] * d, b[1] + m[1] * d]; });
}
/** profile for a courtyard face */
export const inner = pr => pr.map(([o, y]) => [-o, y]).reverse();
export const cornice = (y, h, out) => [[0, y], [out * .25, y + h * .12], [out * .3, y + h * .45], [out * .85, y + h * .55], [out * .9, y + h * .8], [out, y + h], [0, y + h + .03]];
export const band = (y, h, out) => [[0, y], [out, y], [out, y + h], [0, y + h]];
/** run a moulding round the outline and the courts */
export function ring(k, pr, outline, holes = []) { if (k.lod === 2) { pr = [pr[0], pr[pr.length - 2]]; holes = []; } k.sweep(pr, outline); for (const h of holes) k.sweep(inner(pr), h); }

export const baysOf = (x0, x1, pitch) => { const n = Math.max(1, Math.round((x1 - x0) / pitch)), s = (x1 - x0) / n; return { n, s, xs: Array.from({ length: n }, (_, i) => x0 + s * (i + .5)) }; };

/** plain glass for the middle distance */
const pane = (k, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); };
/** One stretch of wall from x0 to x1 (edge frame), at depth z, from y0 to y1.
 *  rows: [{ y, h, w, arch, fill, mull, reveal, sill, head, key, ped, surround }] repeated at each bay.
 *  rustic: [from, to, course] draws joints across the piers. */
export function face(k, x0, x1, y0, y1, { pitch = 4.2, rows = [], z = 0, rustic, xs, trimTint, trimMat = 'marble', ends = false, plain = false } = {}) {
  const w = x1 - x0, cx = (x0 + x1) / 2; if (w < .05) return;
  const B = xs || (w < pitch * .65 ? [] : baysOf(x0, x1, pitch).xs);
  const R = rows.filter(r => r.y >= y0 + .05 && r.y + r.h <= y1 - .05);
  if (k.lod === 2) { k.at(cx, y0, z, () => k.wall(w, y1 - y0, [], {})); if (B.length) k.keep(() => { k.mat('glass'); for (const r of R) k.quad([B[0] - r.w / 2, r.y, z + .06], [B.at(-1) + r.w / 2, r.y, z + .06], [B.at(-1) + r.w / 2, r.y + r.h * .8, z + .06], [B[0] - r.w / 2, r.y + r.h * .8, z + .06]); }); return; }
  const ops = []; for (const r of R) for (const x of B) ops.push({ reveal: .35, frame: k.lod ? undefined : { mat: 'paint', tint: '#cfcdc4', w: .07 }, mull: [2, 2], ...r, x: x - cx, y: r.y - y0, _r: r, ...((plain || k.lod === 1) && typeof r.fill !== 'function' && r.fill !== 'door' ? { fill: pane } : {}) });
  k.at(cx, y0, z, () => {
    k.wall(w, y1 - y0, ops, { ends });
    if (k.lod === 0) { for (const r of R) { if (!(r.head || r.ped || r.surround || r.sill || r.key)) continue; k.trims(ops.filter(o => o._r === r), { mat: trimMat, tint: trimTint, w: r.surround ?? .18, sill: !!r.sill, head: !!r.head, key: !!r.key, ped: r.ped }); } }
    if (rustic) k.keep(() => { // recessed-looking joints, broken at the openings
      k.mat('paint', '#b4b0a5').solid(false); const [a, b, c] = rustic;
      for (let y = a + c; y < b - .05; y += k.lod ? c * 2 : c) { const cut = ops.filter(o => y - y0 > o.y - .05 && y - y0 < o.y + o.h + (o.head ? .5 : .05)).map(o => [o.x - o.w / 2 - .04, o.x + o.w / 2 + .04]).sort((p, q) => p[0] - q[0]); let s = -w / 2; for (const [l, r] of [...cut, [w / 2, w / 2]]) { if (l - s > .08) k.quad([s, y - y0, .012], [l, y - y0, .012], [l, y - y0 + .055, .012], [s, y - y0 + .055, .012]); s = Math.max(s, r); } }
    });
  });
}

/** flat pilasters at the given x positions, standing on y0 */
export function pilasters(k, xs, y0, h, { w = .9, d = .28, z = 0 } = {}) {
  if (k.lod === 2) return;
  for (const x of xs) { k.box(w, h, d, x, y0, z + d / 2, 'bd'); k.box(w + .3, .35, d + .15, x, y0, z + (d + .15) / 2, 'b'); if (k.lod === 0) { k.box(w + .12, .12, d + .06, x, y0 + h - .62, z + (d + .06) / 2, 'b'); } k.box(w + .34, .38, d + .17, x, y0 + h - .38, z + (d + .17) / 2, 'b'); }
}

/** free columns at the given x positions at depth z */
export function columns(k, xs, y0, h, r, order, z, flutes = true) {
  for (const x of xs) k.at(x, y0, z, () => { if (k.lod === 2) k.box(r * 1.7, h, r * 1.7, 0, 0, 0, 'ud'); else k.column({ h, r, order, flutes: flutes && k.lod === 0 }); });
}

/** recessed gallery behind giant columns: floor, back wall, side returns, soffit */
export function loggia(k, x0, x1, y0, y1, depth, rows, { pitch, xs }) {
  face(k, x0, x1, y0, y1, { pitch, xs, rows, z: -depth });
  k.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, -depth], [x0, y0, -depth]);
  k.quad([x0, y1, -depth], [x1, y1, -depth], [x1, y1, 0], [x0, y1, 0]);
  k.quad([x0, y0, -depth], [x0, y0, 0], [x0, y1, 0], [x0, y1, -depth]);
  k.quad([x1, y0, 0], [x1, y0, -depth], [x1, y1, -depth], [x1, y1, 0]);
}

/** copper (or other) pitched roof round a court, with a flat top */
export function roof(k, outline, holes, y0, y1, run, { mat = 'copper', tint, top = 'roof', topTint = '#8f938f', seams = 0 } = {}) {
  k.mat(mat, tint); const pr = [[0, y0], [-run, y1]];
  k.sweep(pr, outline); for (const h of holes) k.sweep(inner(pr), h);
  k.mat(top, topTint); k.prism(offset(outline, -run), y1 - .02, y1, { walls: false, holes: holes.map(h => offset(h, run)) });
  if (seams && k.lod === 0) k.keep(() => { k.mat(mat, '#6f9a89').solid(false); for (const e of edges(outline)) on(k, e, L => { const n = Math.floor((L - 2 * run) / seams); for (let i = 0; i <= n; i++) { const x = -L / 2 + run + i * (L - 2 * run) / Math.max(1, n); k.quad([x - .05, y0 + .04, .03], [x + .05, y0 + .04, .03], [x + .05, y1 + .04, -run + .03], [x - .05, y1 + .04, -run + .03]); } }); });
}

/** skylights and plant on a flat roof: list of [x, z, w, d, h] */
export function plant(k, y, list) { if (k.lod === 2) return; for (const [x, z, w, d, h] of list) { k.mat('paint', '#a8a7a2').box(w, h, d, x, y, z, 'd'); k.mat('paint', '#77797a').box(w * .8, .15, d * .8, x, y + h, z, 'd'); } }

/** entrance: steps down to the ground at gy, landing at floor level y, lamps and doors in the wall behind. Call in an edge frame. */
export function stoop(k, x, y, gy, w, { z = 0, landing = 1.6, lamps = true } = {}) {
  const n = Math.max(1, Math.ceil((y - gy) / .16)), rise = (y - gy) / n;
  k.keep(() => {
    k.mat('granite', '#cbc8c1'); k.box(w, y - gy + 1.5, landing, x, gy - 1.5, z + landing / 2, 'b');
    k.at(x, gy, z + landing + .001, () => k.steps(w, n, rise, .33));
    k.box(w, 1.6, n * .33, x, gy - 1.6, z + landing + n * .165, 'ub');
    if (!lamps || k.lod === 2) return;
    for (const s of [-1, 1]) k.at(x + s * (w / 2 + .55), gy, z + landing + .4, () => { k.mat('granite', '#b7b4ae').box(.9, y - gy + .7, 1.2, 0, -1, 0); k.mat('bronze', '#2c2a22').cylinder(.09, 2.2, { y: y - gy - .3, seg: 8 }); k.mat('emissive').ellipsoid(.24, .3, .24, { y: y - gy + 2.15, seg: 10 }); k.light(0, y - gy + 2.1, .4, { r: 11 }); });
  });
}

/** bronze doors with a fanlight, as an opening fill */
export const door = { fill: 'door', mull: [2, 3], reveal: .45 };
