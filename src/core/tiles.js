// Generic tile streaming. Layers register once; the manager loads by distance, builds within a frame budget and unloads.
import * as THREE from 'three';
import { TILE, I0, I1, J0, J1, tkey } from './frame.js';
import { loadDCB } from './dcb.js';
export class Tiles {
  constructor(app) { this.app = app; this.layers = []; this.active = 0; this.max = 5; /* downloads at once; more while loading, when nobody can notice a busy moment */ this.ready = []; this.t = 0; }
  /** layer: { name, dir: 'data/<dir>', radius: metres (scaled by quality), hyst: extra metres before unload, build(data,i,j,group)=>any, unload?(rec), index?: Set of 'i_j' that exist } */
  register(l) { l.recs = new Map(); l.hyst ??= 120; l.group = new THREE.Group(); l.group.name = l.name; this.app.scene.add(l.group); this.layers.push(l); return l; }
  async loadIndex(l) { try { const r = await fetch(`data/${l.dir}/index.json`); if (r.ok) { const j = await r.json(); l.index = new Set(j.tiles || j); } } catch {} }
  dist(i, j, p) { const dx = Math.max(i * TILE - p.x, 0, p.x - (i + 1) * TILE), dz = Math.max(j * TILE - p.z, 0, p.z - (j + 1) * TILE); return Math.hypot(dx, dz, Math.max(0, p.y - 120) * 0.8); }
  get(layer, i, j) { return layer.recs.get(tkey(i, j)); }
  update(p) {
    if (this.ready.length) { this.ready.sort((a, b) => a.d - b.d); const t0 = performance.now(); do { const q = this.ready.shift(); if (q.rec.dead) continue; const g = new THREE.Group(); try { q.rec.out = q.l.build(q.data, q.i, q.j, g); } catch (e) { console.error('tile build', q.l.name, q.i, q.j, e); } q.rec.group = g; g.updateMatrixWorld(true); g.traverse(o => { o.matrixAutoUpdate = false; }); q.l.group.add(g); q.rec.state = 2; this.app.shadow.invalidate(); } while (this.ready.length && performance.now() - t0 < (this.app.booting ? 200 : 4)); }
    if (++this.t % 6 && !this.app.booting) return;
    const want = [];
    for (const l of this.layers) {
      const R = l.radius * (l.fixed ? 1 : this.app.quality.view), i0 = Math.max(I0, Math.floor((p.x - R) / TILE)), i1 = Math.min(I1 - 1, Math.floor((p.x + R) / TILE)), j0 = Math.max(J0, Math.floor((p.z - R) / TILE)), j1 = Math.min(J1 - 1, Math.floor((p.z + R) / TILE));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = tkey(i, j); if (l.recs.has(k) || (l.index && !l.index.has(k))) continue; const d = this.dist(i, j, p); if (d <= R) want.push({ l, i, j, d, k }); }
      for (const [k, r] of l.recs) if (this.dist(r.i, r.j, p) > R + l.hyst) { r.dead = true; r.ac?.abort(); if (r.group) { l.unload?.(r); r.group.traverse(o => { if (o.isMesh) { this.app.shadow.remove(o); if (!o.userData.sharedGeo) o.geometry.dispose(); o.isInstancedMesh && o.dispose(); } }); l.group.remove(r.group); } l.recs.delete(k); }
    }
    want.sort((a, b) => a.d - b.d); this.pending = want.length;
    for (const w of want) { if (this.active >= (this.app.booting ? 16 : this.max)) break; const rec = { i: w.i, j: w.j, state: 1, ac: new AbortController() }; w.l.recs.set(w.k, rec); this.active++;
      loadDCB(`data/${w.l.dir}/${w.k}.bin`, rec.ac.signal).then(data => { if (data && !rec.dead) this.ready.push({ l: w.l, i: w.i, j: w.j, d: w.d, rec, data }); }).catch(e => { if (e.name !== 'AbortError') console.warn(w.l.name, w.k, e.message); }).finally(() => { this.active--; }); }
  }
  get idle() { return !this.active && !this.ready.length && !this.pending; }
}
