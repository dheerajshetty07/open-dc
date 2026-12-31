// The signs of the Neighborhood Heritage Trails, at their real places. Positions and names: pipeline/trails.mjs (data/trails.json). Walking a trail: src/ui/trails.js.
// Shape after a Commons photograph of the sign at Starburst Plaza: portrait board under a black bar with a round H, tapered bracket, square post. Sizes are read off that picture, with its camera at 1.55 m.
// The faces are our own plain design. The texts and pictures of the real boards belong to the trail organisation and are not used.
import * as THREE from 'three';
import { patch } from '../core/shading.js';
export const SIZE = { w: .70, h: 1.03, y: .97, top: 2.14 }, NEAR = 170; // metres; y = lower edge of the board
const W = 512, H = Math.round(W * SIZE.h / SIZE.w), INK = '#1b1a18', FONT = '"Helvetica Neue",Helvetica,"Nimbus Sans",Arimo,Arial,sans-serif';
/** words broken into lines that fit; the letters shrink until there are at most `max` lines */
export function fit(measure, text, width, px, max) {
  for (; ; px -= 2) { const L = []; let l = ''; for (const w of text.split(' ')) { const t = l ? l + ' ' + w : w; if (l && measure(t, px) > width) { L.push(l); l = w; } else l = t; } L.push(l); if (px <= 14 || L.length <= max && L.every(q => measure(q, px) <= width)) return { px, lines: L }; }
}
function face(t, s) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), m = (q, px) => { c.font = `700 ${px}px ${FONT}`; return c.measureText(q).width; }, put = (q, x, y, w, px, max, col) => { const f = fit(m, q, w, px, max); c.font = `700 ${f.px}px ${FONT}`; c.fillStyle = col; f.lines.forEach((l, i) => c.fillText(l, x, y + i * f.px * 1.1)); return y + f.lines.length * f.px * 1.1; };
  c.textBaseline = 'top'; c.fillStyle = '#ece4cd'; c.fillRect(0, 0, W, H); c.fillStyle = t.c; c.fillRect(0, 0, W, 214); put(t.name, 30, 46, W - 60, 60, 2, '#fff'); c.fillStyle = '#141414'; c.fillRect(0, 214, W, 46); put('Heritage Trail', 30, 223, W - 60, 28, 1, '#fff');
  c.font = `700 300px ${FONT}`; c.fillStyle = t.c; c.textAlign = 'center'; c.fillText(String(s.n), W / 2, 292); c.textAlign = 'left'; if (s.t) { c.fillStyle = t.c; c.fillRect(30, 590, 90, 6); put(s.t, 30, 614, W - 60, 38, 3, INK); }
  const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x;
}
function board() { // front = +z. The texture lies on the front only; every other face samples one point of it and is coloured by its corners
  const P = [], N = [], C = [], T = [], I = [], blk = [.012, .012, .013], v = (p, n, c, t) => { P.push(...p); N.push(...n); C.push(...c); T.push(...(t || [-1, -1])); return P.length / 3 - 1; };
  const quad = (a, b, c, d, col, uv) => { const e = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize().toArray(), q = [a, b, c, d].map((p, i) => v(p, e, col, uv?.[i])); I.push(q[0], q[1], q[2], q[0], q[2], q[3]); };
  const hull = (w0, w1, y0, y1, d, col, uv) => { const a = w0 / 2, b = w1 / 2, z = d / 2; quad([-a, y0, z], [a, y0, z], [b, y1, z], [-b, y1, z], uv ? [1, 1, 1] : col, uv); quad([a, y0, -z], [-a, y0, -z], [-b, y1, -z], [b, y1, -z], col); quad([a, y0, z], [a, y0, -z], [b, y1, -z], [b, y1, z], col); quad([-a, y0, -z], [-a, y0, z], [-b, y1, z], [-b, y1, -z], col); quad([-b, y1, z], [b, y1, z], [b, y1, -z], [-b, y1, -z], col); quad([-a, y0, -z], [a, y0, -z], [a, y0, z], [-a, y0, z], col); };
  const { w, h, y } = SIZE, top = y + h; hull(.26, .26, -.04, .012, .26, blk); hull(.1, .1, .012, y - .09, .1, blk); hull(.12, .53, y - .1, y + .015, .062, blk); hull(.53, .53, y + .015, y + .04, .062, blk); hull(w, w, y, top, .03, [.05, .048, .045], [[0, 0], [1, 0], [1, 1], [0, 1]]); hull(.555, .555, top - .022, top + .025, .062, blk); hull(.08, .05, top + .025, top + .045, .04, blk);
  const r = .054, cy = SIZE.top - r, k = 20, z = .012; for (const s of [1, -1]) { const o = v([0, cy, s * z], [0, 0, s], blk); for (let i = 0; i <= k; i++) { const a = i / k * 2 * Math.PI; v([Math.cos(a) * r * s, cy + Math.sin(a) * r, s * z], [0, 0, s], blk); if (i) I.push(o, o + i, o + i + 1); } const q = s * (z + .001), wh = [.8, .8, .78], b = (x0, x1, y0, y1) => quad([x0 * s, cy + y0, q], [x1 * s, cy + y0, q], [x1 * s, cy + y1, q], [x0 * s, cy + y1, q], wh); b(-.026, -.013, -.03, .03); b(.013, .026, -.03, .03); b(-.013, .013, -.006, .006); }
  for (let i = 0; i < k; i++) { const a = i / k * 2 * Math.PI, b = (i + 1) / k * 2 * Math.PI, p = (t, d) => [Math.cos(t) * r, cy + Math.sin(t) * r, d]; quad(p(a, z), p(a, -z), p(b, -z), p(b, z), blk); }
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', T, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); g.setIndex(I); return g;
}
export default { name: 'trails', busy: true, shown: true, near: new Map(),
  async init(app) {
    this.app = app; this.root = new THREE.Group(); this.root.name = 'trails'; app.scene.add(this.root); this.at = new THREE.Vector3(1e9, 0, 0);
    try {
      const r = await fetch('data/trails.json'); if (!r.ok) throw new Error(r.status); this.data = await r.json(); this.geo = board(); this.list = this.data.trails.flatMap(t => t.signs.map(s => ({ t, s, id: t.id + ':' + s.n }))); const box = [];
      for (const q of this.list) { const { s } = q, y = q.y = s.y, b = s.yaw * Math.PI / 180, pos = new THREE.Vector3(s.x, y, s.z); box.push(s.x, s.z, SIZE.w / 2, .05, b, y - .3, y + SIZE.top); app.interact.add({ id: 'trail:' + q.id, pos: () => app.underground ? null : pos, r: 2.6, label: 'Read the sign', key: 'E', modes: ['walk'], when: () => !app.ui?.trails?.reading(q.id), action: () => app.emit('trail:read', { trail: q.t.id, n: s.n }) }); }
      app.colliders.add('trails', { boxes: new Float32Array(box) });
    } catch (e) { console.warn('trails', e.message); } this.busy = false;
  },
  setSurface(v) { this.shown = v; this.root.visible = v; },
  drop(id) { const m = this.near.get(id); this.near.delete(id); this.app.shadow.remove(m); this.root.remove(m); m.material.map.dispose(); m.material.dispose(); },
  update(dt, app) {
    if (!this.list || !this.shown) return; const c = app.camera.position; if (this.at.distanceTo(c) < 5) return; this.at.copy(c); const R = NEAR * (app.quality.view || 1); let n = 0;
    for (const q of this.list) {
      const d = Math.hypot(q.s.x - c.x, q.s.z - c.z, q.y - c.y), m = this.near.get(q.id); if (m) { if (d > R + 15) this.drop(q.id); continue; } if (d > R) continue;
      if (n++ > 1) { this.at.x = 1e9; break; } // two new faces a frame at most
      const mat = patch(new THREE.MeshStandardMaterial({ map: face(q.t, q.s), vertexColors: true }), { key: 'trails', vertexPars: 'varying float vFace;', vertex: 'vFace=uv.x<-.5?0.:1.;', fragmentPars: 'varying float vFace;', surface: 's.albedo=mix(vColor.rgb,s.albedo,step(.5,vFace));s.rough=mix(.42,.5,vFace);' });
      const k = new THREE.Mesh(this.geo, mat); k.name = 'trail sign ' + q.id; k.position.set(q.s.x, q.y, q.s.z); k.rotation.y = Math.PI - q.s.yaw * Math.PI / 180; this.root.add(k); app.shadow.add(k, { max: 1 }); this.near.set(q.id, k);
    }
  } };
