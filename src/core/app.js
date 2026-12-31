// App shell: renderer, quality, loop, modules. Modules are plain objects { name, init(app), update(dt, app), post?(app) }.
import * as THREE from 'three';
import { G } from './shading.js';
import { Shadows } from './shadow.js';
import { Sky } from './sky.js';
import { Post } from './post.js';
import { Tiles } from './tiles.js';
import { Lamps } from './lamps.js';
import { Pace } from './pace.js';
import { remember } from './glmemory.js';
import { loadDCB } from './dcb.js';
import { XMIN, ZMIN } from './frame.js';
export const TIERS = {
  low: { name: 'low', dpr: 0.85, ao: false, msaa: 0, shadow: 2048, view: 0.7, density: 0.45, crowd: 0.4 },
  medium: { name: 'medium', dpr: 1, ao: false, msaa: 4, shadow: 4096, view: 1, density: 0.75, crowd: 0.7 },
  high: { name: 'high', dpr: 1.35, ao: true, aoHalf: true, msaa: 4, shadow: 4096, view: 1.2, density: 1, crowd: 1 },
  ultra: { name: 'ultra', dpr: 2, ao: true, aoHalf: false, msaa: 4, shadow: 4096, view: 1.6, density: 1, crowd: 1.3 },
};
// Registries exist before any module so load order never matters. Consumers read .items (Map) and may set .onadd / .onremove.
const registry = idOf => { const items = new Map(); const R = { items, onadd: null, onremove: null, add(k, v) { if (idOf) { v = k; k = idOf(v); } if (items.has(k)) R.remove(k); items.set(k, v); R.onadd?.(k, v); return k; }, remove(k) { const v = items.get(k); if (v) { items.delete(k); R.onremove?.(k, v); } } }; return R; };
export class App {
  constructor(canvas, params) {
    this.params = params; this.events = new EventTarget(); this.modules = []; this.byName = {}; this.booting = true; this.shot = params.has('shot');
    const saved = params.get('q') || localStorage.getItem('odc.q') || 'high'; this.quality = { ...(TIERS[saved] || TIERS.high) };
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: this.shot }); remember(r.getContext()); r.setPixelRatio(this.shot ? 1 : Math.min(devicePixelRatio, 2)); /* canvas stays at screen resolution; the 3D passes render at this.scale and are upscaled with sharpening */ this.scale = this.shot ? 1 : Math.min(devicePixelRatio, this.quality.dpr); r.setSize(innerWidth, innerHeight, false); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.12, 9000); this.camera.position.set(0, 60, 300); this.scene.add(this.camera); this.G = G; this.THREE = THREE;
    this.shadow = new Shadows(r, this.quality.shadow); this.shadow.all = this.shot; this.sky = new Sky(r, this.scene); this.lamps = new Lamps(r); this.tiles = new Tiles(this); this.post = new Post(r, this.scene, this.camera, this.quality, this.scale); this.clock = new THREE.Clock(); this.pace = new Pace(this); this.focus = new THREE.Vector3(); this.fps = 60; this.acc = 0; this.timeSpeed = this.shot ? 0 : 1; this.underground = false;
    this.colliders = registry(); this.interact = registry(o => o.id); this.traffic = { near: () => [] };
    if (params.has('t')) this.sky.setTime(+params.get('t')); if (params.has('season')) this.sky.setSeason(+params.get('season')); if (params.has('clouds')) this.sky.setClouds(+params.get('clouds')); if (params.has('wet')) G.uWet.value = +params.get('wet');
    addEventListener('resize', () => this.resize());
  }
  /** hide or show the surface world while the player is in a station. Modules may expose setSurface(visible); tile layers are hidden here. */
  setUnderground(v) { if (this.underground === v) return; this.underground = v; for (const l of this.tiles.layers) l.group.visible = !v; for (const m of this.modules) m.setSurface?.(!v); this.sky.dome.visible = !v; this.sky.sun.visible = !v; this.shadow.invalidate(); this.emit('underground', v); }
  emit(type, detail) { this.events.dispatchEvent(new CustomEvent(type, { detail })); }
  on(type, fn) { this.events.addEventListener(type, e => fn(e.detail)); }
  setQuality(name) { this.quality = { ...TIERS[name] }; localStorage.setItem('odc.q', name); this.scale = this.post.scale = Math.min(devicePixelRatio, this.quality.dpr); this.eco = 0; this.post.build(this.quality); this.emit('quality', this.quality); }
  resize() { this.pace.last = -1e9; /* a new size empties the canvas: draw at the next refresh even when slowed down */ this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); this.renderer.setSize(innerWidth, innerHeight, false); this.post.resize(); this.emit('resize'); }
  async loadTerrain() { const d = await loadDCB('data/terrain.bin').catch(() => null); if (d) this.terrain = { ...d.meta, h: d.bufs.h.array }; }
  /** bare terrain height; the ground module overrides groundY with curb-accurate heights near the player */
  terrainY(x, z) { const t = this.terrain; if (!t) return 10; const fx = Math.min(t.w - 1.001, Math.max(0, (x - XMIN) / t.step)), fz = Math.min(t.h_ - 1.001, Math.max(0, (z - ZMIN) / t.step)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, h = t.h, w = t.w, o = j * w + i; return ((h[o] * (1 - u) + h[o + 1] * u) * (1 - v) + (h[o + w] * (1 - u) + h[o + w + 1] * u) * v) * t.scale; }
  groundY(x, z) { return this.terrainY(x, z); }
  async use(mods) { for (const m of mods) { this.modules.push(m); this.byName[m.name] = m; } for (const m of mods) { try { await m.init?.(this); } catch (e) { console.error('module init', m.name, e); } } }
  start() {
    const loop = t => { requestAnimationFrame(loop); if (!this.pace.due(t ?? performance.now())) return; const dt = Math.min(0.05, this.clock.getDelta()); this.frame(dt); }; loop();
  }
  /** true for most frames while the game loads behind a black screen: drawing the city there held up the loading. Four a second still go to the graphics card, and all of them once everything has arrived, so that nothing is left to prepare after Start. */
  unseen() { if (!this.booting || this.shot || this.settled || !(this.post.grade.u.fade.value >= 1)) return false; return performance.now() - (this.drawn ?? -1e9) < 250; }
  frame(dt) {
    this.renderer.info.reset(); G.uTime.value += dt; if (this.timeSpeed) this.sky.setTime(this.sky.hour + dt * this.timeSpeed / 3600);
    for (const m of this.modules) if (m.update) { try { m.update(dt, this); } catch (e) { if (!m._err) { m._err = 1; console.error('module update', m.name, e); } } }
    this.camera.updateMatrixWorld(); const p = this.camera.getWorldPosition(this._p ||= new THREE.Vector3()); G.uCamPos.value.copy(p); this.tiles.update(p); this.sky.update(dt, p); this.lamps.update(p); this.scene.updateMatrixWorld(); if (this.unseen()) return; this.shadow.update(this.camera, this.focus); this.post.render(dt); if (this.booting) this.drawn = performance.now();
    if (this.pace.held) { this.fps30 = (this.fps30 ?? 30) + (1 / Math.max(dt, 1e-3) - (this.fps30 ?? 30)) * 0.04; if (!this.shot) this.adapt(dt, this.fps30, 21, Infinity); return; } // Save battery: 22 to 33 is normal, depending on the screen
    if (this.pace.slow) { this.acc = 0; return; } // slowed down on purpose: says nothing about what the computer can do
    this.fps += (1 / Math.max(dt, 1e-3) - this.fps) * 0.04; if (!this.shot) this.adapt(dt);
  }
  /** keep the frame rate: give up a little resolution first, then half-size ambient occlusion, then occlusion. Never blurry: 1.0 is the floor (0.8 on low). */
  adapt(dt, fps = this.fps, lo = 42, hi = 57) { this.acc += dt; if (this.acc < 2.5 || this.booting || document.hidden) return; this.acc = 0; const max = Math.min(devicePixelRatio, this.quality.dpr), min = Math.min(max, this.quality.name === 'low' ? 0.8 : 1), cur = this.scale; let n = cur;
    if (fps < lo) { if (cur > min + .01) n = Math.max(min, cur - 0.12); else if (!this.eco && this.post.ao) { this.eco = 1; this.post.setAO(false); } } else if (fps > hi && cur < max) n = Math.min(max, cur + 0.05);
    if (Math.abs(n - cur) > 0.01) { this.scale = this.post.scale = n; this.post.resize(); } }
}
