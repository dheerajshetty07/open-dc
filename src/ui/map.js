// Map data and drawing: raster tiles from pipeline/minimap.py, street names, Metro, sights. One painter serves the corner map and the full map.
import { Wide, inside, measured, LAND } from './wide.js';
import { DCA, mark } from './airport.js';
import { TILE as T, built, I0, I1, J0, J1, XMIN as X0, XMAX, ZMIN as Z0, ZMAX } from '../core/frame.js';
export const LC = { RD: '#be1337', OR: '#ed8b00', SV: '#919d9d', BL: '#009cde', YL: '#ffd100', GR: '#00a94f' };
export const FONT = '"Helvetica Neue",Helvetica,"Nimbus Sans",Arimo,Arial,sans-serif';
const NOTILE = { ok: false }, BORDER = '#6b2fa0', W = XMAX - X0, H = ZMAX - Z0, dpr = () => Math.min(2, devicePixelRatio || 1);
const AB = { Street: 'St', Avenue: 'Ave', Place: 'Pl', Court: 'Ct', Road: 'Rd', Circle: 'Cir', Drive: 'Dr', Parkway: 'Pkwy', Terrace: 'Ter', Lane: 'Ln', Square: 'Sq', Boulevard: 'Blvd', Freeway: 'Fwy', Expressway: 'Expy', Alley: 'Aly' };
export const short = n => n.replace(/ (NW|NE|SW|SE)$/, '').replace(/ (\w+)$/, (m, a) => ' ' + (AB[a] || a));
const SURF = [['road', 255, 255, 255], ['road', 246, 241, 230], ['grass', 204, 214, 168], ['wood', 180, 197, 142], ['grass', 188, 205, 150], ['water', 163, 196, 214], ['walk', 243, 236, 220], ['road', 233, 228, 218], ['stone', 221, 210, 189], ['walk', 236, 229, 214], ['stone', 205, 193, 171], ['stone', 74, 64, 56], ['gravel', 181, 170, 152]];

export class MapData {
  constructor() { this.tiles = new Map(); this.onload = new Set(); }
  async load() {
    const J = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }); const [s, p, m, b] = await Promise.all([J('data/streets.json'), J('data/places.json'), J('ui/metromap.json'), J('ui/built.json')]);
    fetch('data/cabi.json').then(r => r.json()).then(q => { this.cabi = q; }, () => {});
    this.names = s.names; this.cls = s.cls; this.ix = s.ix; this.parks = s.parks; this.places = p.places; this.walks = p.walks; this.fountains = p.fountains; this.metro = m; this.outline = b.rings; this.extent = b.extent; m.all = [...m.stations, ...m.more].map(q => ({ ...q, out: !this.built(q.x, q.z) })); this.byId = Object.fromEntries(p.places.map(q => [q.id, q]));
    this.lines = s.lines.map(l => ({ n: l[0], c: s.cls[l[0]], ...measured(Float32Array.from(l.slice(1))) })).sort((a, b) => a.c - b.c || b.a[b.a.length - 1] - a.a[a.a.length - 1]);
    // 64 m grid over the street segments
    this.grid = new Map(); this.lines.forEach((l, li) => { for (let i = 0; i + 3 < l.p.length; i += 2) { const [a, b, c, d] = [l.p[i], l.p[i + 1], l.p[i + 2], l.p[i + 3]], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 40)); let last; for (let k = 0; k <= n; k++) { const key = Math.floor((a + (c - a) * k / n) / 64) * 4096 + Math.floor((b + (d - b) * k / n) / 64); if (key === last) continue; last = key; let g = this.grid.get(key); if (!g) this.grid.set(key, g = []); g.push(li, i); } } });
    this.ixOf = new Map(); this.ix.forEach((q, i) => { for (const n of [q[0], q[1]]) { let g = this.ixOf.get(n); if (!g) this.ixOf.set(n, g = []); g.push(i); } });
    this.all = this.img('ui/map/all.webp'); this.ready = true; return this;
  }
  /** the country around the built area, for the full map only */
  loadWide() { return this.wideP ||= Wide.load().then(w => { this.wide = w; for (const f of this.onload) f(); }, e => { console.warn('wide map', e.message); this.wideP = null; }); }
  /** is this point in the built area? */
  built(x, z) { return inside(this.outline, x, z); }
  /** where "Go here" leads for something picked on the map; null if there is nowhere to go. Everything on the map that moves the player asks here. */
  target(h, yaw) { const s = h.l && !h.e ? this.street(h.x, h.z, 300) : null, t = h.l ? h.e ? { x: h.e[0], z: h.e[1], yaw: h.e[2] } : s && { x: s.x, z: s.z, yaw: 0 } : h.sx !== undefined ? { x: h.sx, z: h.sz, yaw: h.yaw, y: h.sy } : { x: h.x, z: h.z, yaw: h.yaw ?? yaw }; return t && this.built(t.x, t.z) && (!h.l || this.built(h.x, h.z)) ? t : null; }
  img(src) { const im = new Image(); im.decoding = 'async'; im.onload = () => { im.ok = true; for (const f of this.onload) f(); }; im.src = src; return im; }
  tile(i, j) { if (!built(i, j)) return NOTILE; const k = i + '_' + j; let t = this.tiles.get(k); if (!t) { if (this.tiles.size > 260) for (const q of [...this.tiles.keys()].slice(0, 90)) this.tiles.delete(q); this.tiles.set(k, t = this.img(`ui/map/${k}.webp`)); } return t; }
  /** what is underfoot, read from the flat colours of the map */
  surface(x, z) {
    const i = Math.floor(x / T), j = Math.floor(z / T); if (i < I0 || i >= I1 || j < J0 || j >= J1) return 'walk'; const t = this.tile(i, j); if (!t.ok) return 'walk'; const c = this.pc ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); c.drawImage(t, Math.floor((x - i * T) * 2), Math.floor((z - j * T) * 2), 1, 1, 0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; let b = 'walk', e = 1e9; for (const [n, r, g, h] of SURF) { const q = (d[0] - r) ** 2 + (d[1] - g) ** 2 + (d[2] - h) ** 2; if (q < e) { e = q; b = n; } } return b;
  }
  /** nearest named street to a point; dir (bearing) prefers the street you face along */
  street(x, z, R = 60, dir) {
    let best = null, bs = 1e9; const i0 = Math.floor((x - R) / 64), i1 = Math.floor((x + R) / 64), j0 = Math.floor((z - R) / 64), j1 = Math.floor((z + R) / 64), dx = dir === undefined ? 0 : Math.sin(dir), dz = dir === undefined ? 0 : -Math.cos(dir);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const g = this.grid.get(i * 4096 + j); if (g) for (let k = 0; k < g.length; k += 2) { const l = this.lines[g[k]], o = g[k + 1], ax = l.p[o], az = l.p[o + 1], ex = l.p[o + 2] - ax, ez = l.p[o + 3] - az, L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / L2)), px = ax + ex * t, pz = az + ez * t, d = Math.hypot(x - px, z - pz); if (d > R) continue; const s = d - 9 * Math.abs(ex * dx + ez * dz) / Math.sqrt(L2) + (l.c <= 12 ? 14 : 0); if (s < bs) { bs = s; best = { n: l.n, d, x: px, z: pz, ex, ez, c: l.c }; } } }
    return best;
  }
  cross(n, x, z, R = 520) { let b = null, d = R; for (const i of this.ixOf.get(n) || []) { const q = this.ix[i], e = Math.hypot(q[2] - x, q[3] - z); if (e < d) { d = e; b = q; } } return b && { n: b[0] === n ? b[1] : b[0], d, q: b }; }
  park(x, z) { for (const p of this.parks) { let c = false; for (let i = 2, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; if (c) return p[0]; } return null; }
  /** two lines that say where you are */
  where(x, z, dir) {
    let s = this.street(x, z, 90, dir); const pk = this.park(x, z); if (pk && (!s || s.d > 24)) return { a: pk, b: (s = s || this.street(x, z, 450)) ? 'near ' + this.names[s.n].replace(/ (NW|NE|SW|SE)$/, '') : '' }; if (!s) s = this.street(x, z, 420); if (!s) return { a: pk || 'Potomac River', b: '' };
    const c = this.cross(s.n, x, z); return { a: this.names[s.n], b: c ? (c.d < 26 ? 'at ' : 'near ') + this.names[c.n].replace(/ (NW|NE|SW|SE)$/, '') : pk || '' };
  }
}

const SPOT = [[0, [700, 15], '#3d3a34'], [0, [600, 13], '#4d4a43'], [.055, [600, 12], '#6b675f'], [.12, [500, 12], '#6b675f'], [.075, [500, 11.5], '#54702e'], [0, [600, 12], '#6b6353']]; // names by rank: smallest scale, font, colour
const TOWN = [[0, 0], [0, -1], [0, 1]], CITY = [...TOWN, [0, -1.8], [0, 1.8], ...[-.6, .6].flatMap(a => [0, -1, 1, -1.8, 1.8].map(b => [a, b]))]; // where a name may go if its place is taken: widths and lines away
/** paint(ctx, {x, z, s}, w, h, opts) : x,z centre in metres, s CSS px per metre, w,h CSS px. ctx is already scaled by the pixel ratio. */
export function paint(g, D, v, w, h, o = {}) {
  const px = x => (x - v.x) * v.s + w / 2, pz = z => (z - v.z) * v.s + h / 2, x0 = v.x - w / 2 / v.s, x1 = v.x + w / 2 / v.s, z0 = v.z - h / 2 / v.s, z1 = v.z + h / 2 / v.s, k = o.k || 1;
  g.fillStyle = o.wide ? LAND : '#ece5d6'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; const metres = () => { g.save(); g.translate(px(0), pz(0)); g.scale(v.s, v.s); }; let built;
  if (o.wide) { if (D.wide) { metres(); D.wide.paint(g, v.s, x0, z0, x1, z1); g.restore(); } built = new Path2D(); for (const p of D.outline) { for (let i = 0; i < p.length; i += 2) i ? built.lineTo(px(p[i]), pz(p[i + 1])) : built.moveTo(px(p[0]), pz(p[1])); built.closePath(); } g.save(); g.clip(built, 'evenodd'); }
  if (D.all?.ok) g.drawImage(D.all, px(X0), pz(Z0), W * v.s, H * v.s);
  if (v.s > .5) { const S = T * v.s; for (let i = Math.max(I0, Math.floor(x0 / T)); i <= Math.min(I1 - 1, Math.floor(x1 / T)); i++) for (let j = Math.max(J0, Math.floor(z0 / T)); j <= Math.min(J1 - 1, Math.floor(z1 / T)); j++) { const t = D.tile(i, j); if (t.ok) { const a = Math.round(px(i * T) * 2) / 2, b = Math.round(pz(j * T) * 2) / 2; g.drawImage(t, a, b, Math.round((px(i * T) + S) * 2) / 2 - a, Math.round((pz(j * T) + S) * 2) / 2 - b); } } }
  if (o.wide) g.restore();
  const taken = [], hit = (cx, cy, hw, hh, a, dry, me) => { const n = Math.max(1, Math.ceil(hw / hh)), c = Math.cos(a), s = Math.sin(a), q = []; for (let i = 0; i <= n; i++) { const t = (i / n * 2 - 1) * (hw - hh * .6); q.push([cx + c * t, cy + s * t, hh, 0]); } for (const p of q) for (const r of taken) { const x = p[0] - r[0], y = p[1] - r[1], d = p[2] + r[2]; if (x * x + y * y < d * d && r[3] !== me) return true; } if (!dry) taken.push(...q); return false; };
  g.lineJoin = g.lineCap = 'round';
  // DC's border is a broad solid line, the edge of the built area a thin dashed one
  if (o.wide) { if (D.wide) for (const [c, l] of [['rgba(255,255,255,.8)', 6.5], [BORDER, 3.6]]) { g.beginPath(); for (const { p } of D.wide.border) for (let i = 0; i < p.length; i += 2) i ? g.lineTo(px(p[i]), pz(p[i + 1])) : g.moveTo(px(p[0]), pz(p[1])); g.strokeStyle = c; g.lineWidth = l; g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4.5; g.stroke(built); g.setLineDash([8, 6]); g.lineCap = 'butt'; g.strokeStyle = '#111'; g.lineWidth = 2; g.stroke(built); g.setLineDash([]); g.lineCap = 'round'; }
  // Metro: solid in the built area, thin stripes across the line outside it
  if (o.metro) {
    const lw = Math.max(3, Math.min(8, 2.4 + v.s * 6)), dash = [lw * .55, lw * .32], runs = [];
    for (const l of D.metro.lines) { const p = l.p, n = p.length / 3, a = l.a ||= measured(p.filter((_, i) => i % 3 < 2)).a; let r = null, X0, Y0; for (let i = 0; i < n; i++) { const b = Math.max(0, i - 1), c = Math.min(n - 1, i + 1), dx = p[c * 3] - p[b * 3], dz = p[c * 3 + 1] - p[b * 3 + 1], f = p[i * 3 + 2] * lw / (Math.hypot(dx, dz) || 1), X = px(p[i * 3]) - dz * f, Y = pz(p[i * 3 + 1]) + dx * f; if (i && Math.max(X, X0) > -9 && Math.min(X, X0) < w + 9 && Math.max(Y, Y0) > -9 && Math.min(Y, Y0) < h + 9) { if (!r) { runs.push(r = { c: LC[l.c], d: a[i - 1] * v.s, p: new Path2D() }); r.p.moveTo(X0, Y0); } r.p.lineTo(X, Y); } else r = null; X0 = X; Y0 = Y; } }
    const all = (c, l) => { g.lineWidth = l; for (const r of runs) { g.strokeStyle = c || r.c; g.lineDashOffset = r.d; g.stroke(r.p); } };
    all('#fff', lw + 2.5); if (o.wide) { g.lineCap = 'butt'; g.setLineDash(dash); all(null, lw); g.setLineDash([]); g.lineDashOffset = 0; g.lineCap = 'round'; g.save(); g.clip(built, 'evenodd'); } all(null, lw); if (o.wide) g.restore();
  }
  // walks
  for (const r of o.routes || []) { g.setLineDash(r.dash || []); g.beginPath(); for (let i = 0; i < r.p.length; i += 2) i ? g.lineTo(px(r.p[i]), pz(r.p[i + 1])) : g.moveTo(px(r.p[i]), pz(r.p[i + 1])); g.strokeStyle = '#fff'; g.lineWidth = (r.w || 3) + 2.5; g.setLineDash([]); g.stroke(); g.setLineDash(r.dash || []); g.strokeStyle = r.c || '#d0202e'; g.lineWidth = r.w || 3; g.stroke(); g.setLineDash([]); }
  // stations and sights are placed first so street names keep clear of them
  const stops = o.wide ? D.metro.all : D.metro.stations, dot = o.wide && v.s < .07 ? Math.max(.42, v.s / .07) : 1, tiny = o.wide && v.s < .05, marks = [], F = (s, z) => `${s} ${z * k}px ${FONT}`; g.textBaseline = 'middle';
  const text = (t, X, Y, col = '#111', halo = 'rgba(255,255,255,.92)') => { g.lineWidth = 3.4; g.strokeStyle = halo; g.strokeText(t, X, Y); g.fillStyle = col; g.fillText(t, X, Y); };
  if (o.wide && DCA.x > x0 && DCA.x < x1 && DCA.z > z0 && DCA.z < z1) { const X = px(DCA.x), Y = pz(DCA.z), r = 12; taken.push([X, Y, r + 5, DCA.id]); g.font = F(700, 13); const tw = g.measureText(DCA.code).width, cx = X + r + 6 + tw / 2; hit(cx, Y, tw / 2 + 2, 8, 0, false, DCA.id); marks.push(() => { mark(g, X, Y, r); g.font = F(700, 13); g.textAlign = 'center'; text(DCA.code, cx, Y); }); }
  for (const p of o.places || []) if ((!tiny || p.on) && p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1 && (p.walk || v.s >= (o.minor || .7))) taken.push([px(p.x), pz(p.z), (p.R || (p.walk ? 5 : 3.5)) + 2, p.id]);
  if (o.stations !== false) for (const s of stops) if (s.x > x0 && s.x < x1 && s.z > z0 && s.z < z1) taken.push([px(s.x), pz(s.z), 9 * dot, s.n]);
  if (o.stations !== false) for (const s of stops) { if (s.x < x0 - 50 || s.x > x1 + 50 || s.z < z0 - 50 || s.z > z1 + 50) continue; const X = px(s.x), Y = pz(s.z), R = o.metro ? 6.5 * dot : 8; marks.push(() => { if (o.metro) { g.beginPath(); g.arc(X, Y, R + (s.out ? 1.2 * dot : 0), 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = s.out ? 1.2 : 3 * dot; g.strokeStyle = s.out ? '#77726a' : '#111'; g.stroke(); } else { g.fillStyle = '#4a2f1d'; g.fillRect(X - R, Y - R, 2 * R, 2 * R); g.fillStyle = '#fff'; g.font = F(700, 12); g.textAlign = 'center'; g.fillText('M', X, Y + .5); } });
    if (o.metro && !s.out && v.s > .13) { g.font = F(700, 12.5); const tw = g.measureText(s.n).width; for (const side of [1, -1]) { const cx = X + side * (R + 6 + tw / 2); if (!hit(cx, Y, tw / 2 + 2, 8, 0, false, s.n)) { marks.push(() => { g.font = F(700, 12.5); g.textAlign = 'center'; text(s.n, cx, Y); }); break; } } } }
  for (const p of o.places || []) { if ((tiny && !p.on) || p.x < x0 || p.x > x1 || p.z < z0 || p.z > z1) continue; const X = px(p.x), Y = pz(p.z), big = !!p.walk, R = p.R || (big ? 5 : 3.5); if (!big && v.s < (o.minor || .7)) continue; marks.push(() => { g.beginPath(); g.arc(X, Y, R + 1.6, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = p.on ? '#d0202e' : '#111'; g.fill(); if (p.num) { g.fillStyle = '#fff'; g.font = F(700, 11); g.textAlign = 'center'; g.fillText(p.num, X, Y + .5); } });
    if (v.s > (big ? .15 : .9)) { g.font = F(big ? 700 : 500, big ? 13 : 12); const nm = p.s || p.name, ws = nm.split(' '), rows = []; for (const q of ws) { if (rows.length && g.measureText(rows[rows.length - 1] + ' ' + q).width < 118 * k) rows[rows.length - 1] += ' ' + q; else rows.push(q); } const tw = Math.max(...rows.map(r => g.measureText(r).width)), lh = 14 * k, hh = rows.length * lh / 2; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cx = X + ax * (R + 6 + tw / 2), cy = Y + ay * (R + 4 + hh); if ((cx + tw / 2 > w || cx - tw / 2 < 0) && !p.on) continue; const Q = dry => { for (let r = 0; r < rows.length; r++) if (hit(cx, cy + (r - (rows.length - 1) / 2) * lh, tw / 2 + 2, lh * .5, 0, dry, p.id)) return true; return false; }, bad = Q(true); if (!bad || p.on) { rows.forEach((_, r) => { for (let e = -1; e <= 1; e += .25) taken.push([cx + e * tw / 2, cy + (r - (rows.length - 1) / 2) * lh, lh * .5]); }); marks.push(() => { g.font = F(big ? 700 : 500, big ? 13 : 12); g.textAlign = ax ? (ax > 0 ? 'left' : 'right') : 'center'; rows.forEach((r, i) => text(r, ax ? cx - ax * tw / 2 : cx, cy + (i - (rows.length - 1) / 2) * lh)); }); break; } } } }
  // names outside the built area: towns, the two states along the border, stations, then smaller places
  const along = (l, nm, tw, size, used, col = '#3d3a34', side = null, bend = .992, apart = 420) => {
    const need = (tw + 14) / v.s, A = l.a, n = A.length, tot = A[n - 1]; if (tot < need) return; const step = Math.max(30 / v.s, need * .4), cand = []; let i = 0; const at = s => { while (i < n - 2 && A[i + 1] < s) i++; while (i > 0 && A[i] > s) i--; const t = (s - A[i]) / (A[i + 1] - A[i] || 1); return [l.p[i * 2] + (l.p[i * 2 + 2] - l.p[i * 2]) * t, l.p[i * 2 + 1] + (l.p[i * 2 + 3] - l.p[i * 2 + 1]) * t]; };
      for (let s = 0; s + need <= tot; s += step) { const a = at(s), b = at(s + need), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, X = px(cx), Y = pz(cz); if (X < 12 || X > w - 12 || Y < 8 || Y > h - 8) continue; const ch = Math.hypot(b[0] - a[0], b[1] - a[1]); if (ch < need * bend) continue; const m = at(s + need / 2); const t = Math.atan2(b[1] - a[1], b[0] - a[0]); cand.push([Math.hypot(X - w / 2, Y - h / 2), px(m[0]) * .5 + X * .5, pz(m[1]) * .5 + Y * .5, t]); }
      cand.sort((a, b) => a[0] - b[0]); for (const c of cand) { if (side) { const e = side(c[1], c[2], c[3]); if (!e) continue; c[1] -= Math.sin(c[3]) * e; c[2] += Math.cos(c[3]) * e; } if (used.some(u => Math.hypot(u[0] - c[1], u[1] - c[2]) < apart)) continue; let a = c[3]; if (a > Math.PI / 2 + .02) a -= Math.PI; if (a < -Math.PI / 2 + .02) a += Math.PI; if (hit(c[1], c[2], tw / 2 + 4, size * .62, a)) continue; used.push([c[1], c[2]]); g.save(); g.translate(c[1], c[2]); g.rotate(a); text(nm, 0, .5, col); g.restore(); if (used.length > 3) break; }
  };
  if (o.wide && D.wide) {
    const shown = new Set(), name = (t, X, Y, f, col) => { g.font = F(...f); const tw = g.measureText(t).width; if (shown.has(t) || X + tw / 2 < 0 || X - tw / 2 > w || Y < -9 || Y > h + 9) return; for (const [a, b] of f[1] > 14 ? CITY : TOWN) { const x = X + a * tw, y = Y + b * (f[1] + 3); if (hit(x, y, tw / 2 + 3, f[1] * .62, 0)) continue; shown.add(t); marks.push(() => { g.font = F(...f); g.textAlign = 'center'; text(t, x, y, col, 'rgba(255,255,255,.8)'); }); break; } };
    const spots = (lo, hi) => { for (const [n, x, z, r] of D.wide.points) if (r >= lo && r <= hi && v.s > SPOT[r][0]) name(n, px(x), pz(z), SPOT[r][1], SPOT[r][2]); };
    spots(5, 5); for (const inner of [0, 1]) { if (inner) spots(0, 0); g.font = F(700, 13); g.textAlign = 'center'; for (const l of D.wide.sides) { const t = inner ? 'Washington, D.C.' : l.state; along(l, t, g.measureText(t).width, 13, [], BORDER, (X, Y, a) => 14 * D.wide.side(v.x + (X - w / 2) / v.s, v.z + (Y - h / 2) / v.s, a, 14 / v.s, !!inner), .94, 600); } } spots(1, 1);
    if (v.s > .06) for (const s of stops) { if (!s.out || shown.has(s.n) || s.x < x0 - 50 || s.x > x1 + 50 || s.z < z0 - 50 || s.z > z1 + 50) continue; g.font = F(500, 12); const X = px(s.x), Y = pz(s.z), tw = g.measureText(s.n).width; for (const e of [1, -1]) { const cx = X + e * (6.5 * dot + 5 + tw / 2); if (hit(cx, Y, tw / 2 + 2, 7.5, 0, false, s.n)) continue; if (cx + tw / 2 > 0 && cx - tw / 2 < w) shown.add(s.n); marks.push(() => { g.font = F(500, 12); g.textAlign = 'center'; text(s.n, cx, Y, '#5d5a54'); }); break; } }
    spots(2, 4); g.font = F(500, 11.5); g.textAlign = 'center'; const seen = new Map(); for (const l of D.wide.along) { if (v.s < l.min || l.x1 < x0 || l.x0 > x1 || l.z1 < z0 || l.z0 > z1) continue; const t = l.t ||= short(l.nm), u = seen.get(l.nm) || []; if (u.length > 2) continue; seen.set(l.nm, u); along(l, t, l.w ||= g.measureText(t).width, 11.5, u, l.water ? '#3f7391' : '#77726a', null, l.water ? .95 : .985, 520); }
  }
  // Capital Bikeshare stations: a red dot with a bicycle
  if (v.s > .34) for (const s of D.cabi || []) { const x = s[0], z = s[1]; if (x < x0 || x > x1 || z < z0 || z > z1) continue; const X = px(x), Y = pz(z), R = v.s > .8 ? 7 : 5; if (hit(X, Y, R, R, 0)) continue; marks.push(() => { g.beginPath(); g.arc(X, Y, R + 1.2, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = '#c8102e'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = R * .15; const u = R * .3; g.beginPath(); g.moveTo(X - u * .5, Y + u * .8); g.arc(X - u * 1.3, Y + u * .8, u * .8, 0, 7); g.moveTo(X + u * 2.1, Y + u * .8); g.arc(X + u * 1.3, Y + u * .8, u * .8, 0, 7); g.moveTo(X - u * 1.3, Y + u * .8); g.lineTo(X - u * .5, Y - u * .7); g.lineTo(X + u * .8, Y - u * .7); g.lineTo(X, Y + u * .8); g.lineTo(X - u * .6, Y - u); g.moveTo(X + u * 1.3, Y + u * .8); g.lineTo(X + u * .7, Y - u * 1.4); g.lineTo(X + u * 1.3, Y - u * 1.4); g.stroke(); }); }
  // street names
  if (o.streets !== false && v.s > .1) { const lim = v.s > .55 ? 99 : v.s > .3 ? 17 : v.s > .17 ? 16 : 14, size = v.s > 1.2 ? 12.5 : 11, seen = new Map(); g.textAlign = 'center'; g.font = F(600, size);
    for (const l of D.lines) { if (l.c > lim || l.x1 < x0 || l.x0 > x1 || l.z1 < z0 || l.z0 > z1) continue; const nm = l.t ||= short(D.names[l.n]), tw = (l['w' + size * k] ||= g.measureText(nm).width), used = seen.get(l.n) || []; along(l, nm, tw, size, used); seen.set(l.n, used); } }
  for (const m of marks) m();
}
export function you(g, X, Y, yaw, r = 9) { // position and view cone
  g.save(); g.translate(X, Y); g.rotate(yaw); const gr = g.createRadialGradient(0, 0, r, 0, 0, r * 5); gr.addColorStop(0, 'rgba(208,32,46,.42)'); gr.addColorStop(1, 'rgba(208,32,46,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 5, -Math.PI / 2 - .5, -Math.PI / 2 + .5); g.fill();
  g.beginPath(); g.moveTo(0, -r * 1.15); g.lineTo(r * .8, r * .85); g.lineTo(0, r * .42); g.lineTo(-r * .8, r * .85); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#d0202e'; g.fill(); g.restore();
}
export const size = (c, w, h) => { const r = dpr(), W_ = Math.round(w * r), H_ = Math.round(h * r); if (c.width !== W_ || c.height !== H_) { c.width = W_; c.height = H_; c.style.width = w + 'px'; c.style.height = h + 'px'; } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return g; };

/** The corner map: a cached sheet around the player, moved under a fixed marker. */
export class MiniMap {
  constructor(D, c) { this.D = D; this.c = c; this.sheet = document.createElement('canvas'); this.s = .62; this.dirty = true; D.onload.add(() => { this.dirty = true; }); this.t = 0; }
  draw(p, dt, o) {
    const w = this.w = this.c.clientWidth || this.w0 || 232, h = this.h = this.c.clientHeight || this.h0 || 188, want = o.scale; if (Math.abs(want - this.s) > .01) { this.s = want; this.dirty = true; } this.t -= dt; const M = 110, S = this.sheet, moved = !this.at || Math.abs(p.x - this.at.x) * this.s > M - 12 || Math.abs(p.z - this.at.z) * this.s > M - 12;
    if (moved || (this.dirty && this.t <= 0) || this.at.w !== w) { this.at = { x: p.x, z: p.z, w }; this.dirty = false; this.t = .35; const g = size(S, w + 2 * M, h + 2 * M); paint(g, this.D, { x: p.x, z: p.z, s: this.s }, w + 2 * M, h + 2 * M, { places: o.places, routes: o.routes, minor: 1e9, stations: true }); }
    const g = size(this.c, w, h); g.drawImage(S, -M - (p.x - this.at.x) * this.s, -M - (p.z - this.at.z) * this.s, w + 2 * M, h + 2 * M); you(g, w / 2, h / 2, p.yaw, 8);
    if (o.next) { let X = (o.next.x - p.x) * this.s, Y = (o.next.z - p.z) * this.s; const f = Math.min(1, (w / 2 - 12) / Math.max(1, Math.abs(X)), (h / 2 - 12) / Math.max(1, Math.abs(Y))); X = w / 2 + X * f; Y = h / 2 + Y * f; g.beginPath(); g.arc(X, Y, f < 1 ? 6 : 7, 0, 7); g.fillStyle = '#d0202e'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); }
  }
}

const NEAR = .5; // px per metre
/** The full map: pan, zoom, pick. */
export class BigMap {
  constructor(D, c, cb) {
    this.D = D; this.c = c; this.cb = cb; this.v = { x: 0, z: 0, s: .3 }; this.o = {}; D.onload.add(() => this.queue()); const P = new Map(); let moved = 0, pinch = 0;
    const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, at(e)); moved = 0; pinch = 0; });
    c.addEventListener('pointermove', e => { const q = P.get(e.pointerId), n = at(e); if (!q) { const h = this.pick(...n); c.style.cursor = h ? 'pointer' : 'grab'; return; } if (P.size === 1) { this.v.x -= (n[0] - q[0]) / this.v.s; this.v.z -= (n[1] - q[1]) / this.v.s; moved += Math.abs(n[0] - q[0]) + Math.abs(n[1] - q[1]); } P.set(e.pointerId, n); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; moved = 99; } this.clamp(); this.queue(); });
    for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, e => { const q = P.get(e.pointerId); P.delete(e.pointerId); pinch = 0; if (t === 'pointerup' && q && moved < 6) { const h = this.pick(...q); cb(h || { x: this.v.x + (q[0] - this.w / 2) / this.v.s, z: this.v.z + (q[1] - this.h / 2) / this.v.s }); } });
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : e.ctrlKey ? .01 : .0022)), ...at(e)); }, { passive: false });
  }
  /** Closer than NEAR the map stays around the built area, as there is little to see elsewhere. How far its centre may leave it, in metres, shrinks to nothing at twice NEAR. */
  slack(s) { return s <= NEAR ? 1e9 : this.w / 2 / s * Math.max(0, 2 - s / NEAR); }
  within(x, z, m) { const [a, b, c, d] = this.box ||= this.D.outline.reduce((q, p) => { for (let i = 0; i < p.length; i += 2) q = [Math.min(q[0], p[i]), Math.min(q[1], p[i + 1]), Math.max(q[2], p[i]), Math.max(q[3], p[i + 1])]; return q; }, [1e9, 1e9, -1e9, -1e9]); return [Math.max(a - m, Math.min(c + m, x)), Math.max(b - m, Math.min(d + m, z))]; }
  zoom(f, X = this.w / 2, Y = this.h / 2) { const v = this.v, wx = v.x + (X - this.w / 2) / v.s, wz = v.z + (Y - this.h / 2) / v.s, at = s => [wx - (X - this.w / 2) / s, wz - (Y - this.h / 2) / s], held = (x, z, m) => { const q = this.within(x, z, m); return q[0] !== x || q[1] !== z; }; let s = Math.min(3.2, v.s * f); if (s > NEAR && held(wx, wz, 0) && held(...at(s), this.slack(s))) s = Math.max(NEAR, Math.min(s, v.s)); [v.x, v.z] = at(s); v.s = s; this.clamp(); this.queue(); }
  /** the view never shows more than the map has */
  clamp() { const v = this.v, [a, b, c, d] = this.D.extent; v.s = Math.max(v.s, this.w / (c - a), this.h / (d - b)); const X = this.w / 2 / v.s, Z = this.h / 2 / v.s; [v.x, v.z] = this.within(v.x, v.z, this.slack(v.s)); v.x = Math.max(a + X, Math.min(c - X, v.x)); v.z = Math.max(b + Z, Math.min(d - Z, v.z)); }
  pick(X, Y) { const v = this.v; let b = null, d = v.s < .07 ? 7 : 15; const f = (x, z) => Math.hypot((x - v.x) * v.s + this.w / 2 - X, (z - v.z) * v.s + this.h / 2 - Y); for (const p of this.D.places) { if ((!p.walk && v.s < .7) || v.s < .05) continue; const e = f(p.x, p.z); if (e < d) { d = e; b = p; } } for (const s of this.D.metro.all) { const e = f(s.x, s.z) - 1; if (e < d) { d = e; b = s; } } if (f(DCA.x, DCA.z) < Math.max(16, d)) b = DCA; return this.x?.pick(X, Y) || b; }
  queue() { if (this.q || !this.on) return; this.q = requestAnimationFrame(() => { this.q = 0; this.draw(); }); }
  draw() { const w = this.w = this.c.parentElement.clientWidth, h = this.h = this.c.parentElement.clientHeight, g = size(this.c, w, h), o = this.o; this.clamp(); paint(g, this.D, this.v, w, h, { metro: true, wide: true, places: o.places, routes: o.routes }); this.x?.paint(g, this.v, w, h, o.emb); const p = o.you; if (p) you(g, (p.x - this.v.x) * this.v.s + w / 2, (p.z - this.v.z) * this.v.s + h / 2, p.yaw, 10); if (o.pin) { const X = (o.pin.x - this.v.x) * this.v.s + w / 2, Y = (o.pin.z - this.v.z) * this.v.s + h / 2; g.beginPath(); g.arc(X, Y, 9, 0, 7); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#d0202e'; g.stroke(); } }
}
