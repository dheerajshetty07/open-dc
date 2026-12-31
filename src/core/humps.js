// Speed humps (pipeline/humps.py). The road surface itself is lifted when a tile loads: its triangles are cut along the hump and raised, with the paint that lies on them, so wheels, feet and cars feel exactly what is seen.
const { abs, min, max, floor, cos, hypot, round, PI } = Math;
const ROAD = new Set([6, 14, 28]), EDGE = .6, STEPS = 6, WHITE = [205, 204, 197, 0]; // concrete, asphalt; the sides fall off over 60 cm to let the gutter through
/** h = [x, z, ux, uz, length, ramp, left, right, height, arrowheads]. Height of the hump at s along the road from its middle, w to the right */
export function lift(h, s, w) { const e = h[4] / 2 - abs(s), k = min(w + h[6], h[7] - w), f = t => t >= 1 ? 1 : .5 - .5 * cos(PI * t); return e <= 0 || k <= 0 ? 0 : h[8] * f(e / h[5]) * f(k / EDGE); }
/** White arrowhead as triangles [s, w]. Shape: mean of 46 in the aerial, 1.8 m long and 1.85 m wide, a wedge between the legs. size 0 is the older thin outline without it */
export function arrow([size, dir, s, w]) {
  const a = size || 1, t = size ? .36 : .16, T = []; for (const m of [-1, 1]) { const A = [-.9, .92 * m], B = [.9, 0], C = [.9 - t * 1.96, 0], D = [-.9, (.92 - t) * m]; T.push(A, B, C, A, C, D); } if (size) T.push([-.9, -.26], [-.35, 0], [-.9, .26]);
  return T.map(p => [s + dir * p[0] * a, w + p[1] * a]);
}
/** splits a polygon (rows start with s, w) at every value of C in column i: one more piece than cuts, in order */
function bands(P, i, C) {
  const o = []; for (const v of C) { const A = [], B = []; P.forEach((p, k) => { const q = P[(k + 1) % P.length], a = p[i] - v, b = q[i] - v; if (a <= 0) A.push(p); if (a >= 0) B.push(p); if (a * b < 0) { const r = p.map((x, j) => x + (q[j] - x) * a / (a - b)); r[i] = v; A.push(r); B.push(r); } }); o.push(A); P = B; }
  o.push(P); return o;
}
/** gives the side at s = v the corners that the strips of the hump have there, and starts the row off that side, so that no crack shows between */
function seam(P, v, C) {
  const o = []; P.forEach((p, k) => { const q = P[(k + 1) % P.length]; o.push(p); if (p[0] === v && q[0] === v) o.push(...C.filter(w => (w - p[1]) * (w - q[1]) < 0).sort((a, b) => (a - b) * (q[1] - p[1])).map(w => { const r = p.map((x, j) => x + (q[j] - x) * (w - p[1]) / (q[1] - p[1])); r[1] = w; return r; })); });
  const f = o.findIndex(p => p[0] !== v); return f > 0 ? [...o.slice(f), ...o.slice(0, f)] : o;
}
function cuts(h) { const L = h[4] / 2, S = [], W = []; for (let k = 0; k <= STEPS; k++) S.push(-L + h[5] * k / STEPS); for (let k = STEPS; k >= 0; k--) if (L - h[5] * k / STEPS > S.at(-1) + .01) S.push(L - h[5] * k / STEPS); for (const f of [0, .5, 1]) W.push(-h[6] + EDGE * f); for (const f of [1, .5, 0]) W.push(h[7] - EDGE * f); return [S, W]; }
/** one triangle (rows: s, w, y, then colour and normal), cut and lifted; gives triangles */
function shape(T, h, cut, nr) {
  const o = [], E = .02; bands(T, 0, cut[0]).forEach((A, i) => { const on = i && i < cut[0].length; if (A.length > 2) (on ? bands(A, 1, cut[1]) : [seam(A, cut[0][i ? i - 1 : 0], cut[1])]).forEach((B, j) => { if (B.length < 3) return; // pieces before and behind the hump stay whole: extra corners at their far side would open hairline cracks
    if (on && j && j < cut[1].length) B = B.map(r => { r = r.slice(); const a = (lift(h, r[0] + E, r[1]) - lift(h, r[0] - E, r[1])) / (2 * E), b = (lift(h, r[0], r[1] + E) - lift(h, r[0], r[1] - E)) / (2 * E); if (nr) { r[7] -= (h[2] * a - h[3] * b) * r[8]; r[9] -= (h[3] * a + h[2] * b) * r[8]; } r[2] += lift(h, r[0], r[1]); return r; });
    for (let k = 2; k < B.length; k++) o.push([B[0], B[k - 1], B[k]]); }); }); return o;
}
/** d: parsed ground tile, H: the humps that reach into it, y(x, z): height of the surface as it was. Changes d.bufs. The arrowheads go into the paint of the tile that holds the middle of the hump */
export function raise(d, H, y) {
  const { x: X, z: Z, q: Q } = d.meta, b = d.bufs, S0 = H.map(h => y(h[0], h[1]));
  for (const pre of ['', 'd', 'm']) {
    const has = !!b[pre + 'idx'], paint = pre === 'm'; if (!has && !paint) continue; const g = k => b[pre + k]?.array, P = g('pos') || new Int16Array(0), C = g('col') || new Uint8Array(0), N = g('nrm'), I = g('idx') || [], gone = new Set(); let soft = []; // soft: triangles that were touched, [material, rows x z y ...]
    H.forEach((h, q) => { const [hx, hz, ux, uz, L, , wl, wr] = h, cut = cuts(h), next = [], loc = r => { const x = r[0] - hx, z = r[1] - hz; return [x * ux + z * uz, z * ux - x * uz, ...r.slice(2)]; }, back = r => [hx + ux * r[0] - uz * r[1], hz + uz * r[0] + ux * r[1], ...r.slice(2)];
      const out = (A, B, D) => max(A[0], B[0], D[0]) < -L / 2 || min(A[0], B[0], D[0]) > L / 2 || max(A[1], B[1], D[1]) < -wl || min(A[1], B[1], D[1]) > wr || abs(A[2] - S0[q]) > 3;
      const take = (T, m) => { const R = T.map(loc); if (out(...R)) return false; for (const t of shape(R, h, cut, !!N)) next.push([m, t.map(back)]); return true; };
      for (const s of soft) if (!take(s[1], s[0])) next.push(s);
      const r = hypot(L / 2, max(wl, wr)) / Q, cx = (hx - X) / Q, cz = (hz - Z) / Q; for (let t = 0; t < I.length; t += 3) { const u = I[t] * 4, v = I[t + 1] * 4, w = I[t + 2] * 4; if (max(P[u], P[v], P[w]) < cx - r || min(P[u], P[v], P[w]) > cx + r || max(P[u + 2], P[v + 2], P[w + 2]) < cz - r || min(P[u + 2], P[v + 2], P[w + 2]) > cz + r || gone.has(t) || !paint && !ROAD.has(P[w + 3] & 63)) continue;
        if (take([u, v, w].map(k => [P[k] * Q + X, P[k + 2] * Q + Z, P[k + 1] * Q, C[k], C[k + 1], C[k + 2], C[k + 3], ...N ? N.subarray(k, k + 4) : []]), P[w + 3])) gone.add(t); }
      if (paint && abs(hx - X) <= 128 && abs(hz - Z) <= 128) for (const a of h[9]) { const T = arrow(a); for (let k = 0; k < T.length; k += 3) { const R = T.slice(k, k + 3).map(([s, w]) => [s, w, y(hx + ux * s - uz * w, hz + uz * s + ux * w), ...WHITE]), [A, B, D] = R; if ((B[1] - A[1]) * (D[0] - A[0]) < (B[0] - A[0]) * (D[1] - A[1])) R.reverse(); for (const t of shape(R, h, cut, false)) next.push([31, t.map(back)]); } }
      soft = next; });
    if (!soft.length) continue; const v0 = P.length / 4, n = v0 + soft.length * 3, p = new Int16Array(n * 4), c = new Uint8Array(n * 4), m = N && new Int8Array(n * 4), ix = []; p.set(P); c.set(C); m?.set(N); for (let t = 0; t < I.length; t += 3) if (!gone.has(t)) ix.push(I[t], I[t + 1], I[t + 2]);
    let v = v0; for (const [mat, T] of soft) for (const r of T) { const o = v * 4; p[o] = round((r[0] - X) / Q); p[o + 1] = round(r[2] / Q); p[o + 2] = round((r[1] - Z) / Q); p[o + 3] = mat; for (let k = 0; k < 4; k++) c[o + k] = round(r[3 + k]); if (m) { const l = 127 / (hypot(r[7], r[8], r[9]) || 1); m[o] = round(r[7] * l); m[o + 1] = round(r[8] * l); m[o + 2] = round(r[9] * l); m[o + 3] = round(r[10]); } ix.push(v++); }
    const set = (k, a, w) => { b[pre + k] = { ...b[pre + k], array: a, itemSize: w, count: a.length / w }; }; set('pos', p, 4); set('col', c, 4); if (m) set('nrm', m, 4); set('idx', n > 65535 ? new Uint32Array(ix) : new Uint16Array(ix), 1);
  }
  return d;
}
/** the humps by tile name, each in every tile it reaches into */
export function byTile(H, size = 256) { const m = new Map(); for (const h of H) { const r = hypot(h[4] / 2, max(h[6], h[7])) + .1, f = v => floor(v / size); for (let i = f(h[0] - r); i <= f(h[0] + r); i++) for (let j = f(h[1] - r); j <= f(h[1] + r); j++) { const k = i + '_' + j; if (!m.has(k)) m.set(k, []); m.get(k).push(h); } } return m; }
