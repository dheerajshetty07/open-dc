// Triangle list -> one long strip (vertex k makes triangle k,k+1,k+2, odd ones reversed), joined by repeated vertices. The renderer draws every
// figure with the same fixed index pattern 0 1 2, 2 1 3, 2 3 4 ..., so a vertex is shaded about 1.6 times per triangle instead of 3.
export function strip(ix) {
  const n = ix.length / 3 | 0, E = new Map(), used = new Uint8Array(n), out = [], key = (a, b) => a * 1048576 + b; let left = n;
  for (let t = 0; t < n; t++) for (let e = 0; e < 3; e++) { const k = key(ix[t * 3 + e], ix[t * 3 + (e + 1) % 3]); E.has(k) ? E.get(k).push(t) : E.set(k, [t]); }
  const find = (a, b, mark) => { const l = E.get(key(a, b)); if (l) for (const t of l) if (!used[t] && !mark.has(t)) return t; return -1; }, third = (t, a, b) => { for (let e = 0; e < 3; e++) { const v = ix[t * 3 + e]; if (v !== a && v !== b) return v; } return a; };
  const deg = t => { let d = 0; for (let e = 0; e < 3; e++) if (find(ix[t * 3 + (e + 1) % 3], ix[t * 3 + e], NONE) >= 0) d++; return d; }, NONE = new Set();
  /** run from triangle t starting at corner r; odd = parity of the slot the first corner goes to */
  const run = (t, r, odd) => { const a = ix[t * 3 + r], b = ix[t * 3 + (r + 1) % 3], c = ix[t * 3 + (r + 2) % 3], s = odd ? [b, a, c] : [a, b, c], m = new Set([t]); for (;;) { const k = s.length, p = s[k - 2], q = s[k - 1], o = s[k - 3], ev = !((k - 2 + odd) & 1); let u = ev ? find(p, q, m) : find(q, p, m); if (u >= 0) { m.add(u); s.push(third(u, p, q)); continue; }
      u = ev ? find(q, o, m) : find(o, q, m); if (u < 0) break; s.pop(); s.push(o, q); m.add(u); s.push(third(u, o, q)); } return { s, m }; };
  const buckets = [[], [], [], []]; for (let t = 0; t < n; t++) buckets[deg(t)].push(t);
  while (left) { let t = -1; for (const b of buckets) { while (b.length && used[b[b.length - 1]]) b.pop(); if (b.length) { t = b[b.length - 1]; break; } } const pre = out.length ? 2 : 1, odd = (out.length + pre) & 1; let best = null; for (let r = 0; r < 3; r++) { const c = run(t, r, odd); if (!best || c.m.size / (c.s.length + 2) > best.m.size / (best.s.length + 2) + (best.m.size > c.m.size ? .02 : -.02)) best = c; }
    if (out.length) out.push(out[out.length - 1]); out.push(best.s[0], ...best.s); for (const u of best.m) { used[u] = 1; left--; } for (const u of best.m) for (let e = 0; e < 3; e++) { const w = find(ix[u * 3 + (e + 1) % 3], ix[u * 3 + e], NONE); if (w >= 0) buckets[deg(w)].push(w); } }
  return out; }
/** the triangles a strip draws, for checking */
export function unstrip(s) { const o = []; for (let k = 0; k + 2 < s.length; k++) { const a = s[k], b = s[k + 1], c = s[k + 2]; if (a !== b && b !== c && a !== c) k & 1 ? o.push(b, a, c) : o.push(a, b, c); } return o; }
