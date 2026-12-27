// The sound of the city. Nothing is recorded: src/audio/bank.js computes every sound in a worker, src/audio/mixer.js mixes them on the audio thread,
// src/audio/scene.js decides what is heard where. This file joins them to the app.
// app.audio = { ctx, play(name, opts), volume, setVolume(v), unlock() }. play returns { stop(), set({gain, rate}) }, useful for lasting sounds.
// Other modules may connect nodes to ctx.destination: they pass through the same limiter and follow the volume. Silent until the first click or key.
import { Scene } from '../audio/scene.js';
import { loadBank } from '../audio/bank.js';
import { dsp, workletSource, ROW } from '../audio/mixer.js';
const NONE = { stop() {}, set() {} };
// names other modules use, old and new: [sound, gain, extra]
const ALIAS = { tick: ['tick', .16], shutter: ['shutter', .4], stamp: ['stamp', .55], bikebell: ['bikebell', .16], horn: ['horn', .3], jet: ['jet', .25], bus: ['kneel', .3], bell: ['bellmid', .3], faregate: ['gate', .2, { send: .5 }], 'metro-door-open': ['chimeopen', .16, { send: .5 }], 'metro-door-close': ['chimeclose', .16, { send: .5 }], 'metro-tone': ['chimeopen', .12, { send: .6 }], 'metro-roll': ['roll', .35, { send: .4 }], 'metro-arrive': ['release', .2, { send: .5 }], 'metro-depart': ['slide', .25, { send: .5 }], siren: ['wail', .03, { send: .6 }], escalator: ['escalator', .25, { send: .3 }] };
class Audio {
  constructor(app) { this.app = app; this.volume = +(localStorage.getItem('odc.vol') ?? .7); this.on = false; this.live = false; this.sounds = []; this.queue = []; this.scene = new Scene(app, this); }
  /** shared context. Its destination is our input, so other modules that connect to it follow the volume too. */
  get ctx() { if (this.c) return this.c; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; return this.attach(new C({ latencyHint: 'interactive' })); }
  attach(c) { this.c = c; this.real = c.destination; this.master = c.createGain(); Object.defineProperty(c, 'destination', { value: this.master }); this.ready = this.build(c).catch(e => console.error('audio', e)); return c; }
  /** three nodes in all: input, mixer, output */
  async build(c) {
    const opt = { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] }; let add;
    if (c.audioWorklet) { const u = URL.createObjectURL(new Blob([workletSource()], { type: 'text/javascript' })); await c.audioWorklet.addModule(u); URL.revokeObjectURL(u); const n = this.node = new AudioWorkletNode(c, 'city', opt); n.onprocessorerror = () => console.error('audio mixer stopped'); this.post = m => n.port.postMessage(m); add = s => n.port.postMessage(s, s.ch.map(q => q.buffer)); }
    else { const M = new (dsp())(c.sampleRate), n = this.node = c.createScriptProcessor(1024, 2, 2); n.onaudioprocess = e => { const a = e.inputBuffer, b = e.outputBuffer, I = [a.getChannelData(0), a.getChannelData(1)], O = [b.getChannelData(0), b.getChannelData(1)]; for (let i = 0; i < 1024; i += 128) M.process(O[0].subarray(i, i + 128), O[1].subarray(i, i + 128), I[0].subarray(i, i + 128), I[1].subarray(i, i + 128)); }; this.post = m => { M.t = c.currentTime; M.cmd(m); }; add = s => M.add(s.i, s.ch, s.sr, s.loop); }
    this.master.connect(this.node).connect(this.real); this.add = add; for (const s of this.sounds) this.give(s); this.sounds.length = 0; for (const m of this.queue) this.post(m); this.queue.length = 0; this.live = true; this.setVolume(this.volume);
  }
  give(s) { const loop = s.loop; s.i = this.count = (this.count ?? -1) + 1; const name = s.name, dur = s.ch[0].length / s.sr; this.add(s); this.scene.has(name, s.i, loop, dur); }
  /** the sounds are made once, in a worker, before anybody needs them */
  prepare() { if (this.asked) return; this.asked = true; loadBank(s => { if (s.done) { this.bank = true; return; } this.live ? this.give(s) : this.sounds.push(s); }); }
  send(a) { this.live ? this.post(a) : this.queue.length < 40 && this.queue.push(a); }
  setVolume(v) { this.volume = v; localStorage.setItem('odc.vol', v); if (this.live) { const a = new Array(ROW).fill(0); a[0] = 5; a[3] = v ** 1.6; this.post(a); } }
  unlock() { const c = this.ctx; if (!c) return; if (c.state === 'suspended') c.resume?.(); this.on = true; this.prepare(); }
  play(name, o = {}) {
    const a = ALIAS[name] || [name, .3], S = this.scene; if (!this.on || !this.live || !S.c) return NONE; const N = S.names.get(S.pick(a[0])); if (!N) return NONE; const g = (o.gain ?? 1) * a[1]; if (!N.loop) { for (let i = 0; i < (o.n || 1); i++) S.shot(a[0], { g, ...a[2], delay: i * 2.2, pos: o.pos }); S.flush(); return NONE; }
    const key = 'play' + (this.pk = (this.pk || 0) + 1), h = { g, rate: 1 }; (this.held ||= new Map()).set(key, () => S.loop(key, a[0], h.g, { ...a[2], rate: h.rate })); return { stop: (k = .25) => { this.held.delete(key); const v = S.keys.get(key); if (v) S.drop(key, v, k); }, set: q => { if (q.gain !== undefined) h.g = q.gain * a[1]; if (q.rate !== undefined) h.rate = q.rate; } };
  }
  update(dt) { if (!this.on || !this.live || this.c.state !== 'running' && !this.offline) return; if (this.held) for (const f of this.held.values()) f(); this.scene.frame(dt, this.c.currentTime); }
}
export default {
  name: 'audio',
  init(app) {
    const a = this.a = app.audio = new Audio(app), M = app.byName.metro; if (M?.chime) { M.chime = () => {}; M.sound = () => {}; } // the trains are heard through src/audio/scene.js
    if (app.shot && !app.params.has('sound')) return; app.on('ready', () => setTimeout(() => a.prepare(), 400)); const EV = ['pointerdown', 'keydown', 'touchend'], go = () => { if (app.ui?.cvr && !app.ui.entering) return; a.unlock(); if (a.c?.state === 'running') for (const e of EV) removeEventListener(e, go, true); }; for (const e of EV) addEventListener(e, go, true);
    document.addEventListener('visibilitychange', () => { if (!a.c || !a.on) return; document.hidden ? a.c.suspend() : a.c.resume(); }); app.on('step', e => a.on && a.live && a.scene.step(e));
  },
  update(dt) { this.a?.update(dt); },
};
