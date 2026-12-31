// Search over sights, stations, shops and buildings, streets, intersections and 33,000 street addresses. Everything stays on the client.
const EXP = { st: 'street', str: 'street', ave: 'avenue', av: 'avenue', pl: 'place', ct: 'court', rd: 'road', cir: 'circle', dr: 'drive', pkwy: 'parkway', ter: 'terrace', ln: 'lane', sq: 'square', blvd: 'boulevard', fwy: 'freeway', penn: 'pennsylvania', mass: 'massachusetts', conn: 'connecticut', wisc: 'wisconsin', nat: 'national', natl: 'national', intl: 'international', dept: 'department' };
const ORD = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
export const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '').replace(/[^a-z0-9&/]+/g, ' ').trim();
import { DCA } from './airport.js';
const OLD = /^(Embassy of (?!Tribal)|Residence of)|Staff Apartment|Attache|Air Force/; // the embassies come from embassies.json, which is checked
export class Search {
  constructor(D) { this.D = D; this.names = D.names.map(n => norm(n)); this.items = [...D.places.map(p => ({ t: norm(p.name), n: p.name, k: p.kind[0].toUpperCase() + p.kind.slice(1), p, w: p.walk ? 3 : 1.6 })), ...D.metro.stations.map(s => ({ t: norm(s.n) + ' metro station', n: s.n, k: 'Metro', st: s, w: 2.4 })), { t: norm(DCA.name + ' DCA Reagan flights fly departures'), n: DCA.name, k: 'Airport', p: DCA, w: 2.4 }]; }
  async more() {
    return this.loading ||= Promise.all([fetch('data/pois.json').then(r => r.json()), fetch('data/addr.json').then(r => r.json()), fetch('data/addr.bin').then(r => r.arrayBuffer())]).then(([p, a, b]) => {
      for (const [n, k, x, z, y] of p.items) if (p.kinds[k] !== 'Embassy' || !OLD.test(n)) this.items.push({ t: norm(n), n, k: p.kinds[k], x, z, yaw: y, w: p.kinds[k] === 'Building' || p.kinds[k] === 'Hotel' ? .5 : .3 });
      const I = new Int16Array(b), n = I.length / 4; this.A = { num: I.subarray(0, n), x: I.subarray(n, 2 * n), z: I.subarray(2 * n, 3 * n), y: I.subarray(3 * n), st: new Map(a.map(q => [q[0], q])) };
    }).catch(e => console.warn('search', e.message));
  }
  streets(q, lim = 6) { // street names that begin with these words; numbered streets may be typed as 14 or 14th
    let w = norm(q).split(' ').filter(Boolean); if (!w.length) return []; w = w.map((s, i) => /^\d+$/.test(s) ? ORD(+s) : (i ? EXP[s] : { penn: 'pennsylvania', mass: 'massachusetts', conn: 'connecticut' }[s]) || s); const r = [];
    this.names.forEach((n, i) => { const t = n.split(' '); let k = 0, s = 0; for (const x of w) { const j = t.findIndex((y, a) => a >= k && (y === x || (y.startsWith(x) && (x.length > 1 || a === t.length - 1)))); if (j < 0) return; s += (t[j] === x ? 2 : 1) - (j - k) * .6 - (k === 0 && j ? 1.5 : 0); k = j + 1; } r.push([s - this.D.cls[i] * .05 + (/ nw$/.test(n) ? .2 : 0) - (/ alley| court/.test(n) ? .4 : 0), i]); });
    return r.sort((a, b) => b[0] - a[0]).slice(0, lim).map(q => q[1]);
  }
  run(q, from) {
    const D = this.D, out = [], n = norm(q); if (!n) return out; const d = (x, z) => from ? Math.hypot(x - from.x, z - from.z) : 0; let m;
    if ((m = /^(\d{1,5})\s+(.+)$/.exec(q.trim())) && this.A) { const num = +m[1]; for (const s of this.streets(m[2], 5)) { const a = this.A.st.get(s); if (!a) continue; let b = -1, e = 1e9; for (let i = a[1]; i < a[1] + a[2]; i++) { const v = Math.abs(this.A.num[i] - num) + ((this.A.num[i] ^ num) & 1 ? .5 : 0); if (v < e) { e = v; b = i; } } if (b >= 0 && e < 60) out.push({ n: `${this.A.num[b]} ${D.names[s]}`, k: 'Address', x: this.A.x[b] / 4, z: this.A.z[b] / 4, yaw: this.A.y[b], s: 30 - e * .2 }); } }
    if ((m = /^(.+?)\s*(?:&|\/|\band\b|\bat\b|,)\s*(.+)$/i.exec(q.trim()))) { const a = new Set(this.streets(m[1], 12)), b = new Set(this.streets(m[2], 12)); const r = []; for (const x of D.ix) if ((a.has(x[0]) && b.has(x[1])) || (a.has(x[1]) && b.has(x[0]))) { const f = a.has(x[0]) ? x : [x[1], x[0]]; r.push({ n: D.names[f[0]].replace(/ (NW|NE|SW|SE)$/, '') + ' and ' + D.names[f[1]], k: 'Corner', x: x[4], z: x[5], yaw: Math.atan2(x[2] - x[4], -(x[3] - x[5])) * 180 / Math.PI, s: 26 - d(x[2], x[3]) / 2500 - (D.cls[x[0]] + D.cls[x[1]]) * .1 }); } out.push(...r.sort((a, b) => b.s - a.s).slice(0, 6)); }
    const W = n.replace(/[&/]/g, ' ').split(' ').filter(Boolean); for (const it of this.items) { let s = 0, ok = true; const t = it.t; for (const w0 of W) { const w = w0.length > 2 && EXP[w0] && !t.includes(w0) ? EXP[w0] : w0, i = t.startsWith(w) ? 0 : t.indexOf(' ' + w); if (i < 0) { ok = false; break; } const e = (i ? i + 1 : 0) + w.length; s += (i === 0 ? 2 : 1) + (e === t.length || t[e] === ' ' ? .8 : 0); } if (!ok) continue; if (t.startsWith(n)) s += 3; if (t === n) s += 4; const x = it.p?.x ?? it.st?.x ?? it.x, z = it.p?.z ?? it.st?.z ?? it.z; out.push({ n: it.n, k: it.k, p: it.p, st: it.st, x, z, yaw: it.yaw, s: s + it.w * 2 - t.length * .02 - Math.min(2, d(x, z) / 2500) }); }
    if (!/^\d+\s/.test(q.trim()) && n.length > 1) for (const s of this.streets(q, 3)) { const c = (D.ixOf.get(s) || []).map(i => D.ix[i]).sort((a, b) => d(a[2], a[3]) - d(b[2], b[3]))[0]; if (c) out.push({ n: D.names[s], k: 'Street', x: c[4], z: c[5], yaw: 0, s: 4 }); }
    const seen = new Set(); return out.sort((a, b) => b.s - a.s).filter(r => { const k = r.n + '|' + r.k; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 9);
  }
}
