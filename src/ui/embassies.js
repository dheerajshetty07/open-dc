// Embassies: a card at each one, marks on the big map, search, a passport page of flags to stamp, and the flags that fly outside.
import { flagURL, flagRatio } from './flags.js';
import { cloths, flagMeshes } from './flagmesh.js';
import { norm } from './search.js';
const { hypot, max } = Math, KEY = 'odc.embassies', NEAR = 18, FLAG_H = 13, MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), day = d => (d = new Date(d), `${MON[d.getMonth()]} ${d.getDate()} ${d.getFullYear()}`);
export const CSS = `.ef{display:block;height:44px;width:auto;margin:0 0 10px;box-shadow:0 0 0 1px #0003}.eg{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 8px;margin-top:14px}.eg button{display:grid;grid-template-rows:46px auto;gap:6px;justify-items:center;align-content:start;min-height:92px;padding:4px 2px!important;font-size:13px!important;line-height:1.2;text-align:center}.eg img{height:40px;max-width:84px;align-self:center;object-fit:contain;filter:grayscale(1);opacity:.28}.eg .v img{filter:none;opacity:1;filter:drop-shadow(0 0 1px #0008)}.eg button:not(.v){color:var(--m)}.eg .v{font-weight:700!important}.eg small{display:block;font-size:11px;font-weight:400;color:var(--m)}@media(max-width:720px),(max-height:480px){.cd .ef{height:32px;margin-bottom:7px}}`;
/** the short name on the flag page: Embassy of the Philippines -> Philippines */
export const country = n => n.replace(/^Embassy of (the )?/, '');
export const place = e => ({ id: 'emb-' + e.c, name: e.n, kind: 'embassy', x: e.x, z: e.z, sx: e.x, sz: e.z, yaw: e.yaw, info: e.a + '.' + (e.h ? ' ' + e.h : ''), emb: e });
/** what the search box finds */
export const entry = p => ({ t: norm(`${p.name} ${p.emb.k || ''} chancery`), n: p.name, k: 'Embassy', p, w: 1.8 });
export class Embassies {
  constructor(ui) { this.ui = ui; this.L = []; this.im = new Map(); this.hit = []; this.t = 0; try { this.seen = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { this.seen = {}; } }
  async load() {
    const r = await fetch('data/embassies.json'); if (!r.ok) throw new Error('embassies.json'); const U = this.ui, A = U.app; this.L = (await r.json()).items.map(place); const at = {}; for (const p of this.L) { U.D.byId[p.id] = p; const k = p.x + ',' + p.z; p.slot = at[k] = (at[k] ?? -1) + 1; U.search.items.push(entry(p)); }
    const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    const fly = () => flagMeshes(A.THREE, cloths(this.L.map(p => p.emb), (A.byName.landmarks?.list || []).map(q => q.m), (x, z) => A.terrainY(x, z))).then(g => { A.scene.add(this.g = g); }).catch(e => console.error('flags', e.message)); if (A.booting) A.on('ready', fly); else fly();
  }
  update(dt) { if (!this.g || (this.t -= dt) > 0) return; this.t = .5; const A = this.ui.app; this.g.visible = !A.underground && this.g.near(A.camera.position); }
  img(c, cls) { const i = document.createElement('img'); i.src = flagURL(c); i.alt = ''; if (cls) i.className = cls; return i; }
  /** the flag above the text of a card */
  dress(p, box) { if (p?.emb) box.prepend(this.img(p.emb.c, 'ef')); }
  /** the card to show beside an embassy; a short stay stamps its flag. Several at one address take turns. */
  sights(p, best, dt) {
    if (this.hold > 0) { this.hold -= dt; if (hypot(this.cur.x - p.x, this.cur.z - p.z) < NEAR + 6) return { q: this.cur, near: true }; this.hold = 0; } let b = null, s = 1e9; if (p.y - this.ui.app.terrainY(p.x, p.z) < 40) for (const q of this.L) { const d = hypot(q.x - p.x, q.z - p.z); if (d < NEAR) { const e = d + (this.seen[q.id.slice(4)] ? 8 : 0); if (e < s) { s = e; b = q; } } }
    if (b !== this.cur) { this.cur = b; this.dw = 0; } if (!b) return best; if (!this.seen[b.emb.c] && (this.dw += dt) > 1.4) this.give(b); return best?.near && best.q.walk ? best : { q: b, near: true };
  }
  give(p) { const U = this.ui; this.seen[p.emb.c] = new Date().toISOString(); try { localStorage.setItem(KEY, JSON.stringify(this.seen)); } catch { /* private window */ } this.hold = 5; U.stT = 5; U.stId = p.id; U.app.audio?.play?.('stamp'); }
  /** the stamp: the flag inside a dated ring */
  stamp(p) { const { c, n } = p.emb, t = country(n).toUpperCase(), r = flagRatio(c), w = Math.min(50, 30 * r), h = w / r, d = this.seen[c]; return `<svg viewBox="-54 -54 108 108" width="108" height="108" role="img" aria-label="${esc(n)}"><path id="est" fill="none" d="M-39.500 0A39.500 39.500 0 0 1 39.500 0"/><g fill="#1f4e79" font-family="Helvetica Neue,Helvetica,Arial,sans-serif" font-weight="700" text-anchor="middle"><circle r="51" fill="none" stroke="#1f4e79" stroke-width="2.600"/><text font-size="${t.length > 24 ? 6.4 : t.length > 16 ? 8.2 : 9.8}" letter-spacing=".5"><textPath href="#est" startOffset="50%">${esc(t)}</textPath></text><image href="${flagURL(c)}" x="${-w / 2}" y="${-3 - h / 2}" width="${w}" height="${h}"/><rect x="${-w / 2}" y="${-3 - h / 2}" width="${w}" height="${h}" fill="none" stroke="#0005" stroke-width=".7"/><text y="30" font-size="9.600">${day(d || Date.now())}</text></g></svg>`; }
  /** the passport page */
  page() {
    const U = this.ui, n = this.L.filter(p => this.seen[p.emb.c]).length, me = U.pos(), E = (t, ...c) => { const e = document.createElement(t); e.append(...c); return e; }, open = p => { U.toggle('map'); U.bm.v = { x: p.x, z: p.z, s: 1.3 }; U.select(p); }, S = E('section'), h = E('div', E('h3', 'Embassies'), E('span', `${n} of ${this.L.length}`)); h.className = 'rw';
    const near = this.L.filter(p => !this.seen[p.emb.c]).map(p => [hypot(p.x - me.x, p.z - me.z), p]).sort((a, b) => a[0] - b[0])[0], line = E('div', E('span', 'Stand at an embassy to stamp its flag.')); line.className = 'rw'; if (near) { const b = E('button', 'Nearest'); b.className = 'lk'; b.setAttribute('aria-label', 'Nearest embassy to stamp: ' + country(near[1].emb.n)); b.onclick = () => open(near[1]); line.append(b); }
    const g = E('div'); g.className = 'eg'; for (const p of this.L) { const d = this.seen[p.emb.c], t = country(p.name), i = this.img(p.emb.c), b = E('button', i, E('span', t, ...(d ? [E('small', day(d))] : []))); i.loading = 'lazy'; b.title = p.name; b.setAttribute('aria-label', t + (d ? ', stamped ' + day(d) : ', not stamped yet')); if (d) b.className = 'v'; b.onclick = () => open(p); g.append(b); } S.append(h, line, g); return [S];
  }
  /** small flags on the big map, once there is room; the ones that would overlap wait for a closer zoom */
  paint(g, v, w, h, sel) {
    this.hit = []; if (v.s < .8) return; const pad = v.s < 1.4 ? 5 : 2, L = sel ? [sel, ...this.L.filter(p => p !== sel)] : this.L; for (const p of L) {
      const W = FLAG_H * Math.min(2, flagRatio(p.emb.c)), X = (p.x - v.x) * v.s + w / 2 + (v.s > 1.4 ? p.slot * 27 : 0), Y = (p.z - v.z) * v.s + h / 2; if (X < -20 || Y < -20 || X > w + 20 || Y > h + 20 || this.hit.some(q => Math.abs(q[0] - X) < (q[2] + W) / 2 + pad && Math.abs(q[1] - Y) < FLAG_H + pad)) continue; this.hit.push([X, Y, W, p]);
      let i = this.im.get(p.emb.c); if (!i) { i = this.img(p.emb.c); i.onload = () => this.ui.bm.queue(); this.im.set(p.emb.c, i); } g.fillStyle = '#fff'; g.fillRect(X - W / 2 - 2, Y - FLAG_H / 2 - 2, W + 4, FLAG_H + 4); g.lineWidth = p === sel ? 5 : 1; g.strokeStyle = p === sel ? '#d0202e' : '#111'; g.strokeRect(X - W / 2 - 2.5, Y - FLAG_H / 2 - 2.5, W + 5, FLAG_H + 5); if (i.complete && i.naturalWidth) g.drawImage(i, X - W / 2, Y - FLAG_H / 2, W, FLAG_H);
    }
  }
  /** the embassy whose flag is under the pointer */
  pick(X, Y) { let b = null, d = 1e9; for (const [x, y, w, p] of this.hit) { const a = Math.abs(x - X) - w / 2, c = Math.abs(y - Y) - FLAG_H / 2, e = max(a, c); if (e < 6 && e < d) { d = e; b = p; } } return b; }
}
