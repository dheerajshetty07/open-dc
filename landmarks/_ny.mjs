// Shared parts of the Navy Yard waterfront (ny_*.mjs). Everything is written in world metres; o = [x, z] of the landmark's origin.
export const STEEL = '#aeb3b5', WHITE = '#eceeec', PLANK = '#75665c', CONC = '#b9b4a7';
export const lerp = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** points every d metres along a path of [x, z] or [x, z, y], ends included */
export function along(path, d) {
  const out = []; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], n = Math.max(1, Math.round(dist(a, b) / d)); for (let j = 0; j < n; j++) out.push(a.map((v, c) => lerp(v, b[c], j / n))); } out.push(path[path.length - 1]); return out;
}
/** box from a to b ([x, z, y] of its base), w wide, h high; offset sideways by s */
export function beam(k, o, a, b, w, h, s = 0) {
  const L = dist(a, b), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, px = -uz, pz = ux, P = (q, t, y) => [q[0] - o[0] + px * t, q[2] + y, q[1] - o[1] + pz * t], l = s - w / 2, r = s + w / 2;
  const A = [P(a, l, 0), P(a, r, 0), P(a, r, h), P(a, l, h)], B = [P(b, l, 0), P(b, r, 0), P(b, r, h), P(b, l, h)];
  k.quad(A[3], A[2], B[2], B[3]); k.quad(A[0], B[0], B[1], A[1]); k.quad(A[1], B[1], B[2], A[2]); k.quad(A[0], A[3], B[3], B[0]); k.quad(A[0], A[1], A[2], A[3]); k.quad(B[1], B[0], B[3], B[2]);
}
/** metal guard rail with wires on a path of [x, z, y]; posts every d metres */
export function rail(k, o, path, { h = 1.07, d = 1.8, wires = 5, tint = STEEL, cap = tint } = {}) {
  if (k.lod === 2) return; const P = along(path, k.lod ? d * 3 : d); k.mat('paint', tint); if (k.lod === 0) for (const p of P) k.box(.045, h, .13, p[0] - o[0], p[2], p[1] - o[1], 'd');
  for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1]; k.mat('paint', cap); beam(k, o, [a[0], a[1], a[2] + h], [b[0], b[1], b[2] + h], .07, .05); if (k.lod === 0) { k.mat('paint', tint); for (let w = 1; w <= wires; w++) { const y = h * w / (wires + 1); k.tube([[a[0] - o[0], a[2] + y, a[1] - o[1]], [b[0] - o[0], b[2] + y, b[1] - o[1]]], .009, 3); } } }
  // one flat sheet that only the collision mesh needs would be invisible, so the lower wire of the coarse model is thick instead
  if (k.lod === 1) for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1]; for (const y of [.3, .7]) beam(k, o, [a[0], a[1], a[2] + y], [b[0], b[1], b[2] + y], .03, .03); }
}
/** deck of planks or concrete along a centre line of [x, z, y] (y = walking level), w wide, t thick */
export function deck(k, o, line, w, { t = .35, mat = 'wood', tint = PLANK, edge = CONC } = {}) {
  for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], low = q => [q[0], q[1], q[2] - .06], lw = q => [q[0], q[1], q[2] - t]; k.mat(mat, tint); beam(k, o, low(a), low(b), w, .06); k.mat('concrete', edge); beam(k, o, lw(a), lw(b), w - .1, t - .06); }
}
/** aluminium gangway with trussed sides from the bank a to a float b, both [x, z, y] */
export function gangway(k, o, a, b, w = 1.5, { tint = '#dfe2e2', h = 1.1 } = {}) {
  k.mat('paint', '#c9cbc8'); const f = q => [q[0], q[1], q[2] - .1]; beam(k, o, f(a), f(b), w, .1); if (k.lod === 2) return; const L = dist(a, b), n = Math.max(2, Math.round(L / 1.5)), px = -(b[1] - a[1]) / L, pz = (b[0] - a[0]) / L; k.mat('paint', tint);
  for (const s of [-w / 2, w / 2]) { const up = q => [q[0], q[1], q[2] + h]; beam(k, o, up(a), up(b), .07, .07, s); beam(k, o, a, b, .06, .06, s); if (k.lod) continue;
    for (let i = 0; i <= n; i++) { const p = a.map((v, c) => lerp(v, b[c], i / n)), q = a.map((v, c) => lerp(v, b[c], Math.min(n, i + 1) / n)), X = r => [r[0] - o[0] + px * s, r[2], r[1] - o[1] + pz * s], [u, v] = [X(p), X(q)]; k.tube([u, [u[0], u[1] + h, u[2]]], .025, 4); if (i < n) k.tube(i % 2 ? [u, [v[0], v[1] + h, v[2]]] : [[u[0], u[1] + h, u[2]], v], .02, 4); } }
}
/** round piles */
export function piles(k, o, pts, top, { r = .2, bottom = -2.5, tint = '#8c8a84' } = {}) { k.mat('concrete', tint); for (const p of pts) k.at(p[0] - o[0], 0, p[1] - o[1], () => k.cylinder(r, (p[2] ?? top) - bottom, { y: bottom, seg: [10, 6, 4][k.lod] })); }
/** square concrete columns; pts [x, z, top] */
export function columns(k, o, pts, w, bottom = -2.5) { k.mat('concrete', '#8f8b82'); for (const p of pts) k.box(w, p[2] - bottom, w, p[0] - o[0], bottom, p[1] - o[1]); }
/** slender lamp post */
export function lamp(k, o, x, z, y, h = 4.6) { if (k.lod === 2) return; k.at(x - o[0], y, z - o[1], () => { k.mat('paint', '#8f9496').cylinder(.06, h, { seg: 6 }); k.box(.42, .08, .2, 0, h, 0); k.mat('emissive', '#fff1d6').box(.36, .03, .16, 0, h - .03, 0); if (k.lod === 0) k.light(0, h - .2, 0, { r: 8 }); }); }
