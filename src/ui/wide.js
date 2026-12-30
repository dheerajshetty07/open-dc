// The country around the built area on the full map, from pipeline/widemap.py: land, water, roads, DC's border and names. Loaded when the full map is first opened.
import { loadDCB } from '../core/dcb.js';
/** is a point inside rings of [x0,z0,x1,z1,...]? Holes are rings too. */
export const inside = (rings, x, z) => { let c = false; for (const p of rings) for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
/** a line with its running length and box, as the name painter needs it */
export const measured = p => { const n = p.length / 2, q = { p, a: new Float32Array(n), x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; for (let i = 0; i < n; i++) { const x = p[i * 2], z = p[i * 2 + 1]; if (i) q.a[i] = q.a[i - 1] + Math.hypot(x - p[i * 2 - 2], z - p[i * 2 - 1]); q.x0 = Math.min(q.x0, x); q.x1 = Math.max(q.x1, x); q.z0 = Math.min(q.z0, z); q.z1 = Math.max(q.z1, z); } return q; };
export const LAND = '#f6f2ea';
// in the order of KIND in widemap.py: colour, and for roads the width in metres, least width in px, smallest scale it is drawn at
const KIND = [['#e3e9cf'], ['#d8e1c3'], ['#e6e1d6'], ['#c5dbe6'], ['#fff', 50, 1, 0], ['#fff', 9, .8, .13], ['#fff', 13, 1, .045], ['#fff', 11, 1, .045], ['#fff', 15, 1.2, 0], ['#fff', 18, 1.6, 0], ['#fff', 22, 2.2, 0], ['#fff', 24, 2.6, 0]], EDGE = '#ddd3bf', WATER = 3, MOTORWAY = 11, FAR = .045;

export class Wide {
  static async load() { const f = await loadDCB('ui/wide.bin'); if (!f) throw new Error('wide map'); return new Wide(f.meta, f.bufs); }
  constructor(m, b) {
    this.m = m; this.n = b.n.array; this.dx = b.x.array; this.dz = b.z.array; let r = 0, o = 0; this.groups = m.groups.map(([lod, kind, i, j, n]) => { const x0 = m.origin[0] + i * m.cell, z0 = m.origin[1] + j * m.cell, q = { lod, kind, r, o, n, x0, z0, x1: lod ? 1e9 : x0 + m.cell, z1: lod ? 1e9 : z0 + m.cell, p: null }; for (const e = r + n; r < e; r++) o += this.n[r]; return q; });
    this.border = m.border.map(([state, p]) => ({ state, p })); this.sides = m.border.map(([state, p]) => ({ state, ...measured(thin(p, 60)) })); this.ring = [[...m.border[0][1], ...m.border[1][1]]]; this.points = m.points; this.areas = m.areas.map(([n, s, rings]) => ({ n, s, rings })); this.along = m.along.map(([nm, kind, p]) => ({ nm, kind, water: kind === WATER, min: kind === WATER ? .02 : kind === MOTORWAY ? .05 : .2, ...measured(p) }));
  }
  path(q) { if (q.p) return q.p; const p = q.p = new Path2D(), { q: u, origin: [X, Z] } = this.m; let o = q.o; for (let r = q.r; r < q.r + q.n; r++) { let x = 0, z = 0; for (let k = 0; k < this.n[r]; k++, o++) { x += this.dx[o]; z += this.dz[o]; k ? p.lineTo(X + x * u, Z + z * u) : p.moveTo(X + x * u, Z + z * u); } if (q.kind < 4) p.closePath(); } return p; }
  /** g is scaled to metres; x0..z1 is the part in view, s px per metre */
  paint(g, s, x0, z0, x1, z1) {
    const lod = s < FAR ? 1 : 0, L = this.groups.filter(q => q.lod === lod && q.x0 < x1 && q.x1 > x0 && q.z0 < z1 && q.z1 > z0 && s >= (KIND[q.kind][3] || 0)); g.lineJoin = g.lineCap = 'round';
    for (const q of L) if (q.kind < 4) { g.fillStyle = KIND[q.kind][0]; g.fill(this.path(q), 'evenodd'); }
    for (const edge of [1, 0]) for (const q of L) { const [c, m, px] = KIND[q.kind]; if (q.kind < 4 || (edge && q.kind < 8)) continue; g.strokeStyle = edge ? EDGE : c; g.lineWidth = Math.max(px / s, m) + (edge ? 1.6 / s : 0); g.stroke(this.path(q)); }
  }
  /** Which way to move a name from the border line at x,z (metres; line angle t) so that it lands in DC (inner) or outside it: 1 or -1 times the line's normal, d metres away. 0 where neither side is right, as in a narrow bay. */
  side(x, z, t, d, inner) { for (const e of [1, -1]) if (inside(this.ring, x - Math.sin(t) * d * e, z + Math.cos(t) * d * e) === inner && inside(this.ring, x + Math.sin(t) * d * e, z - Math.cos(t) * d * e) !== inner) return e; return 0; }
  /** the name of a place that is not built: airport, river or big park, else the town; in DC the nearest neighbourhood */
  place(x, z) {
    const dc = inside(this.ring, x, z); let a = null, state = 'Washington, D.C.'; for (const q of this.areas) if ((!dc || !q.s) && inside(q.rings, x, z)) { if (q.s) state = q.s; a = q; } if (a && !a.s) return a.n;
    if (dc) { let b = null, e = 1500; for (const [n, X, Z] of this.m.hoods) { const d = Math.hypot(X - x, Z - z); if (d < e) { e = d; b = n; } } return b ? `${b}, ${state}` : state; } return a ? `${a.n}, ${state}` : '';
  }
}
const thin = (p, d) => { const r = [p[0], p[1]]; for (let i = 2; i < p.length - 2; i += 2) if (Math.hypot(p[i] - r[r.length - 2], p[i + 1] - r[r.length - 1]) > d) r.push(p[i], p[i + 1]); r.push(p[p.length - 2], p[p.length - 1]); return r; };
