// Walking the Neighborhood Heritage Trails: the list in the passport, line and signs on the maps, the next sign, the card of a sign, and which signs have been read.
// The signs themselves stand in src/modules/trails.js, which sends 'trail:read' when a visitor presses E at one. Kept apart from the walks: own storage keys, 'odc.stamps' is never touched.
import { SHORT } from './stamp.js';
const { PI, hypot, sin, cos, round } = Math, CSS = `
.tn{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px;margin-top:12px}.tn button{height:44px;font-weight:700;font-size:16px;font-variant-numeric:tabular-nums;border:2px solid var(--c)!important;color:var(--c)}.tn button.r{background:var(--c)!important;color:#fff}.tn button.n{outline:3px solid var(--r);outline-offset:1px}
.sh section p.tf{margin:4px 0 0;font-size:14px;color:var(--m)}.sh section h3 i{display:inline-block;width:12px;height:12px;margin-right:8px;background:var(--c)}
#ui.tr .cd:not(.tc){visibility:hidden}.tc .hd{background:var(--c)!important;grid-template-columns:1fr auto auto!important;align-items:start}.tc .cl{width:44px;height:44px;margin:-10px -14px -11px 0;display:grid;place-items:center}.tc .cl svg{width:18px;height:18px;stroke:currentColor;stroke-width:3}.tc .bd p{margin:0 0 9px}.tc .bd p.tf{font-size:14px;color:var(--m)}.tc .bd b{font-size:18px;line-height:1.2}.tc .rw{flex-wrap:wrap;gap:0 18px;margin-top:4px}.tc a,.tc .lk{display:inline-flex;align-items:center;min-height:44px}.tc a{color:inherit;font-weight:700;text-underline-offset:3px}`;
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem('odc.' + k); localStorage.setItem('odc.' + k, v); } catch { return null; } };
/** the sign to go to: after the one read last, in the order of the numbers and round to the start again; before the first, the nearest. null when all are read */
export function nextSign(t, read, p) {
  const S = t.signs; let k = -1, w = ''; S.forEach((s, i) => { const d = read[t.id + ':' + s.n]; if (d && d >= w) { w = d; k = i; } });
  if (k < 0) { let e = 1e9; S.forEach((s, i) => { const d = hypot(s.x - p.x, s.z - p.z); if (d < e) { e = d; k = i - 1; } }); }
  for (let i = 1; i <= S.length; i++) { const s = S[(k + i + S.length) % S.length]; if (!read[t.id + ':' + s.n]) return s; } return null;
}
/** what the count leaves out, in words; '' when every sign of the trail stands here */
export function leftOut(t) {
  const m = t.missing || [], out = t.of - t.signs.length - m.length, L = []; if (out) L.push(`${out} of the trail’s ${t.of} signs ${out > 1 ? 'are' : 'is'} outside the map`); if (m.length) L.push(`sign${m.length > 1 ? 's' : ''} ${m.join(' and ')} reported missing`); return L.join(', ').replace(/^s/, 'S');
}
export class Trails {
  constructor(ui, data, { el, dist, icon }) { this.ui = ui; this.el = el; this.dist = dist; this.x = icon; this.link = data.link; this.outside = data.outside; this.list = data.trails; this.read = {}; try { this.read = JSON.parse(store('trailsigns') || '{}') || {}; } catch { /* unreadable: start empty */ } this.on = this.list.find(t => t.id === store('trail')) || null; }
  /** hangs itself on the interface: wraps the functions that say what the maps show, and adds a page to the passport */
  attach() {
    const U = this.ui, { marks, routes, next, setWalk, passUI } = U, pick = U.bm.pick, el = this.el; document.head.append(el('style', { html: CSS }));
    U.marks = () => { const L = marks.call(U); return this.on ? [...L, ...this.places()] : L; }; U.routes = () => this.on ? this.on.line.map(p => ({ p, c: this.on.c, w: 4 })) : routes.call(U);
    U.next = () => { if (!this.on) return next.call(U); const s = nextSign(this.on, this.read, U.pos()); return s && this.place(this.on, s); }; U.setWalk = w => { if (w) this.follow(null); setWalk.call(U, w); };
    U.bm.pick = (X, Y) => { const B = U.bm, v = B.v; let b = null, d = 15; if (this.on && v.s >= .05) for (const q of this.places()) { const e = hypot((q.x - v.x) * v.s + B.w / 2 - X, (q.z - v.z) * v.s + B.h / 2 - Y); if (e < d) { d = e; b = q; } } return b || pick.call(B, X, Y); };
    U.pages = [['walks', 'Walks', () => passUI.call(U)], ['trails', 'Heritage trails', () => this.page()]]; U.passUI = () => { const c = U.pages.find(p => p[0] === U.passAt) || U.pages[this.on ? 1 : 0], g = U.seg(U.pages.map(([k, n]) => [k, n]), c[0], k => { U.passAt = k; U.sheet('pass', true); U.sb_.scrollTop = 0; U.sb_.querySelector('.sg [aria-pressed=true]').focus({ preventScroll: true }); }); g.style.margin = '0 0 20px'; return [g, ...c[2]()]; };
    this.box = el('div.cd.tc', { role: 'region', 'aria-label': 'Trail sign' }); U.cd.after(this.box); U.app.on('trail:read', q => this.open(q.trail, q.n)); addEventListener('keydown', e => { if (e.key === 'Escape' && this.cur && !U.open) this.shut(); });
    if (this.on) U.walk = null; return this;
  }
  /** a sign as the maps, the search panel and "Go here" want it: seen from in front of the board */
  place(t, s) { const a = s.yaw * PI / 180, w = this.ui.D.where(s.x, s.z); return { id: `trail:${t.id}:${s.n}`, kind: 'sign', name: `Sign ${s.n}${s.t ? ': ' + s.t : ''}`, info: `${t.name} Heritage Trail. ${w.a} ${w.b}`.trim(), x: s.x, z: s.z, sx: s.x + sin(a) * 1.9, sz: s.z - cos(a) * 1.9, yaw: (s.yaw + 180) % 360, s: '\u00a0', walk: 'trail', num: String(s.n), R: 9 }; }
  places() { const t = this.on, n = nextSign(t, this.read, this.ui.pos()); if (this.pl?.t !== t || this.pl.n !== n) this.pl = { t, n, L: t.signs.map(s => ({ ...this.place(t, s), on: s === n })) }; return this.pl.L; }
  got(t) { return t.signs.filter(s => this.read[t.id + ':' + s.n]).length; }
  reading(id) { return this.cur === id; }
  follow(t) { const U = this.ui; this.on = t; store('trail', t ? t.id : 'none'); if (t && U.walk) { U.walk = null; store('walk', 'none'); } U.mini.dirty = true; U.mini.at = null; U.mk = null; U.nk = null; }
  show(t, s) { const U = this.ui; if (this.on !== t) this.follow(t); U.toggle('map', U.open === 'map'); const p = this.place(t, s); U.select(p); U.bm.v = { x: p.x, z: p.z, s: .6 }; U.bm.queue(); }
  open(id, n) {
    const { el, ui: U } = this, t = this.list.find(q => q.id === id), s = t?.signs.find(q => q.n === n); if (!s) return; const k = id + ':' + n, first = !this.read[k];
    if (first) { this.read[k] = new Date().toISOString(); store('trailsigns', JSON.stringify(this.read)); U.app.audio?.play?.('stamp'); U.mini.at = null; }
    const w = U.D.where(s.x, s.z), x = this.on === t || !this.on ? nextSign(t, this.read, U.pos()) : null, lk = (a, f) => el('button.lk', { onclick: f }, a); this.cur = k; this.at = s; this.box.style.setProperty('--c', t.c);
    this.box.replaceChildren(el('div.hd', {}, el('b', {}, t.name), el('span', {}, `Sign ${n} of ${t.of}`), el('button.cl', { 'aria-label': 'Close', html: this.x, onclick: () => this.shut() })), el('div.bd', {}, s.t ? el('p', {}, el('b', {}, s.t)) : null, el('p', {}, `${w.a} ${w.b}`.trim()), s.fact ? el('p', {}, s.fact) : null, s.src ? el('p.tf', {}, `Source: ${s.src}`) : null, s.gone ? el('p.tf', {}, `The Historical Marker Database lists the real sign as ${s.gone}.`) : null,
      el('p.tf', {}, `${this.got(t)} of ${t.signs.length} read`), el('div.rw', {}, x ? lk(`Next: sign ${x.n}, ${this.dist(hypot(x.x - s.x, x.z - s.z))}`, () => this.show(t, x)) : null, this.on === t ? null : lk('Follow this trail', e => { this.follow(t); e.currentTarget.remove(); }), el('a', { href: this.link, target: '_blank', rel: 'noopener noreferrer' }, 'About the trail\u00a0', el('span', { 'aria-hidden': 'true' }, '\u2197\ufe0e')))));
    this.box.classList.add('v', 'x'); U.root.classList.add('tr'); if (first && this.got(t) === t.signs.length) U.toast(`${t.name}: all ${t.signs.length} signs read`);
  }
  shut() { if (!this.cur) return; this.cur = null; const h = this.box.contains(document.activeElement); this.box.classList.remove('v'); this.ui.root.classList.remove('tr'); if (h) this.ui.app.renderer.domElement.focus({ preventScroll: true }); }
  /** a few times a second: the card goes when the visitor walks on */
  tick(p) { if (this.on) { const U = this.ui, L = this.places(); if (U.mk?.trail !== L) { U.mk = [...U.D.places.filter(q => q.walk).map(q => ({ ...q, s: SHORT[q.id] })), ...L]; U.mk.trail = L; U.mini.dirty = true; } }
    if (this.cur && (hypot(this.at.x - p.x, this.at.z - p.z) > 7 || this.ui.app.underground)) this.shut(); }
  page() {
    const { el, ui: U } = this, p = U.pos(), n = this.on && nextSign(this.on, this.read, p), far = t => Math.min(...t.signs.map(s => hypot(s.x - p.x, s.z - p.z)));
    const L = this.list.map(t => [t === this.on ? -1 : far(t), t]).sort((a, b) => a[0] - b[0]).map(([, t]) => { const no = leftOut(t), act = t === this.on; return el('section', { style: `--c:${t.c}` }, el('div.rw', {}, el('h3', {}, el('i'), t.name), el('span', {}, `${this.got(t)} of ${t.signs.length}`)), no ? el('p.tf', {}, no) : null, el('div.rw', {}, el('span', {}, `${this.dist(round(far(t)))} away`), el('button.lk', { onclick: () => { this.follow(act ? null : t); U.sheet('pass', true); U.sb_.scrollTop = 0; } }, act ? 'Stop following' : 'Follow this trail')),
      el('div.tn', {}, t.signs.map(s => { const r = this.read[t.id + ':' + s.n]; return el('button' + (r ? '.r' : '') + (act && s === n ? '.n' : ''), { 'aria-label': `Sign ${s.n}${s.t ? ', ' + s.t : ''}${r ? ', read' : ''}`, title: s.t, onclick: () => this.show(t, s) }, String(s.n)); }))); });
    L.push(el('section', {}, el('h3', {}, 'Outside the map'), el('p.tf', {}, this.outside.join(', ')))); return L;
  }
}
/** the trails, or null if their file did not load: the rest of the interface works without them */
export async function trails(ui, tools) { try { const r = await fetch('data/trails.json'); if (!r.ok) throw new Error(r.status); return new Trails(ui, await r.json(), tools).attach(); } catch (e) { console.warn('trails', e.message); return null; } }
