// The mixing desk. One plain class that runs on the audio thread (AudioWorklet), so the whole city costs three audio nodes and the main thread only
// sends short lists of numbers. The function is turned into text for the worklet, so it must not use anything from outside itself.
//
// Voices play buffers from src/audio/bank.js. Each has a gain, a direction (level, delay and shadow at the far ear), a low and a high cut, a speed and
// a reverb send. Everything glides, so nothing clicks. Then: room (8 delay lines), slow levelling, limiter that looks one block ahead, volume.
//
// Commands are rows of 12 numbers: [op, slot, buffer, gain, pan -1..1, lowcut Hz of the top, highpass Hz, speed, send, glide s, start time s (0 = now), offset 0..1]
//   op 1 start (loops start silent and glide in), 2 change, 3 fade out over `glide` and free, 4 room [,, seconds, damping Hz, level], 5 volume [,, volume], 6 everything off
export const ROW = 12, SLOTS = 48;
export function dsp() {
  const { min, max, abs, exp, sqrt, sin, cos, floor, PI } = Math, SLOTS = 48, ROW = 12, N = 128;
  class Mixer {
    constructor(sr) {
      this.sr = sr; this.bufs = []; this.t = 0; this.v = []; this.live = 0;
      for (let i = 0; i < SLOTS; i++) this.v.push({ on: false, buf: null, pos: 0, wait: 0, stop: false, loop: false, gl: 0, gr: 0, tl: 0, tr: 0, k: .1, rate: 1, tRate: 1, dl: 0, dr: 0, tdl: 0, tdr: 0, al: 1, ar: 1, tal: 1, tar: 1, hp: 0, send: 0, tSend: 0, l1: 0, l2: 0, r1: 0, r2: 0, hl: 0, hr: 0 });
      this.dL = new Float32Array(N); this.dR = new Float32Array(N); this.sL = new Float32Array(N); this.sR = new Float32Array(N); this.pL = new Float32Array(N); this.pR = new Float32Array(N);
      const k = sr / 48000, len = [1447, 1741, 2089, 2417, 2801, 3163, 3557, 3943]; this.D = len.map(n => new Float32Array(floor(n * k))); this.di = new Int32Array(8); this.dz = new Float32Array(8); this.fb = new Float32Array(8); this.o = new Float32Array(8);
      this.ap = [241, 383, 557, 173].map(n => new Float32Array(floor(n * k))); this.ai = new Int32Array(4); this.pre = new Float32Array(floor(.05 * sr)); this.pi = 0;
      this.room(.8, 3200, .5); this.wet = this.tWet; this.damp = this.tDamp; this.vol = 0; this.tVol = .5; this.g = 1; this.need0 = 1; this.env = 0; this.dcL = this.dcR = this.dxL = this.dxR = 0; this.peak = 0;
    }
    /** reverberation time, brightness of the tail, level */
    room(s, f, w) { this.D.forEach((d, i) => { this.fb[i] = 10 ** (-3 * d.length / this.sr / max(.1, s)); }); this.tDamp = 1 - exp(-2 * PI * f / this.sr); this.tWet = w; }
    add(i, ch, sr, loop) { this.bufs[i] = { L: ch[0], R: ch[1] || ch[0], n: ch[0].length, st: ch.length > 1, k: sr / this.sr, q: ch[0] instanceof Int16Array ? 1 / 32000 : 1, loop }; }
    cmd(a) {
      for (let q = 0; q + ROW <= a.length; q += ROW) { const op = a[q], v = this.v[a[q + 1]];
        if (op === 4) { this.room(a[q + 3], a[q + 4], a[q + 5]); continue; } if (op === 5) { this.tVol = a[q + 3]; continue; } if (op === 6) { for (const w of this.v) { w.tl = w.tr = 0; w.k = 1 - exp(-N / this.sr / .02); w.stop = true; } continue; } if (!v) continue;
        if (op === 3) { v.tl = v.tr = 0; v.k = 1 - exp(-N / this.sr / max(.004, a[q + 9])); v.stop = true; continue; }
        if (op === 1) { const b = this.bufs[a[q + 2]]; if (!b) { v.on = false; continue; } v.on = true; v.buf = b; v.loop = b.loop; v.stop = false; v.pos = (a[q + 11] || 0) * b.n; v.wait = a[q + 10] ? max(0, Math.round((a[q + 10] - this.t) * this.sr)) : 0; v.l1 = v.l2 = v.r1 = v.r2 = v.hl = v.hr = 0; }
        if (!v.on || v.stop) continue; const g = a[q + 3] * v.buf.q, p = max(-1, min(1, a[q + 4])), st = v.buf.st, th = (p + 1) * PI / 4; // stereo beds only lean a little
        if (st) { v.tl = g * min(1, 1 - p * .6); v.tr = g * min(1, 1 + p * .6); v.tdl = v.tdr = 0; } else { v.tl = g * (.22 + .78 * cos(th) * 1.18); v.tr = g * (.22 + .78 * sin(th) * 1.18); const d = .00062 * abs(p) * this.sr; v.tdl = p > 0 ? d : 0; v.tdr = p < 0 ? d : 0; }
        const f = min(a[q + 5] || 2e4, this.sr * .45), sh = st ? 1 : 1 - .62 * abs(p), c = F => F > this.sr * .42 ? 1 : 1 - exp(-2 * PI * F / this.sr); v.tal = c(p > 0 ? f * sh : f); v.tar = c(p < 0 ? f * sh : f); v.hp = a[q + 6] ? 1 - exp(-2 * PI * a[q + 6] / this.sr) : 0; v.tRate = a[q + 7] || 1; v.tSend = a[q + 8]; v.k = 1 - exp(-N / this.sr / max(.004, a[q + 9]));
        if (op === 1) { v.rate = v.tRate; v.dl = v.tdl; v.dr = v.tdr; v.al = v.tal; v.ar = v.tar; v.send = v.tSend; if (v.loop) v.gl = v.gr = 0; else { v.gl = v.tl; v.gr = v.tr; } }
      }
    }
    voice(v, dL, dR, sL, sR) {
      let i0 = 0; if (v.wait > 0) { if (v.wait >= N) { v.wait -= N; return; } i0 = v.wait; v.wait = 0; }
      const k = v.k, b = v.buf, n = b.n, L = b.L, R = b.R, loop = v.loop, gl1 = v.gl + (v.tl - v.gl) * k, gr1 = v.gr + (v.tr - v.gr) * k, k2 = min(.35, k * 1.5); v.rate += (v.tRate - v.rate) * k2; v.al += (v.tal - v.al) * k2; v.ar += (v.tar - v.ar) * k2; v.send += (v.tSend - v.send) * k2;
      const st = v.rate * b.k; const fl = 2e-5 * b.q; if (gl1 + gr1 < fl && v.gl + v.gr < fl) { v.gl = gl1; v.gr = gr1; if (v.stop) { v.on = false; return; } v.pos += st * N; if (v.pos >= n) { if (loop) v.pos %= n; else v.on = false; } return; }
      this.live++; const dl1 = v.dl + (v.tdl - v.dl) * .06, dr1 = v.dr + (v.tdr - v.dr) * .06, iN = 1 / N; let gl = v.gl, gr = v.gr, dl = v.dl * b.k, dr = v.dr * b.k; const sgl = (gl1 - gl) * iN, sgr = (gr1 - gr) * iN, sdl = (dl1 * b.k - dl) * iN, sdr = (dr1 * b.k - dr) * iN, al = v.al, ar = v.ar, hp = v.hp, snd = v.send; let { l1, l2, r1, r2, hl, hr, pos } = v;
      for (let i = i0; i < N; i++) {
        let p = pos - dl, x = 0, y = 0; if (loop && p < 0) p += n; if (p >= 0) { const j = p | 0, f = p - j, j1 = j + 1; x = L[j] * (1 - f) + (j1 < n ? L[j1] : loop ? L[0] : 0) * f; }
        p = pos - dr; if (loop && p < 0) p += n; if (p >= 0) { const j = p | 0, f = p - j, j1 = j + 1; y = R[j] * (1 - f) + (j1 < n ? R[j1] : loop ? R[0] : 0) * f; }
        l1 += (x - l1) * al; l2 += (l1 - l2) * al; r1 += (y - r1) * ar; r2 += (r1 - r2) * ar; let a = l2, c = r2; if (hp) { hl += (a - hl) * hp; hr += (c - hr) * hp; a -= hl; c -= hr; }
        gl += sgl; gr += sgr; dl += sdl; dr += sdr; a *= gl; c *= gr; dL[i] += a; dR[i] += c; sL[i] += a * snd; sR[i] += c * snd;
        pos += st; if (pos >= n) { if (loop) pos -= n; else { v.on = false; break; } }
      }
      v.l1 = l1; v.l2 = l2; v.r1 = r1; v.r2 = r2; v.hl = hl; v.hr = hr; v.pos = pos; v.gl = gl1; v.gr = gr1; v.dl = dl1; v.dr = dr1;
    }
    reverb(dL, dR, sL, sR) {
      const D = this.D, di = this.di, dz = this.dz, fb = this.fb, o = this.o, ap = this.ap, ai = this.ai, P = this.pre, pn = P.length; this.damp += (this.tDamp - this.damp) * .02; this.wet += (this.tWet - this.wet) * .02; const dm = this.damp, w = this.wet; let pi = this.pi;
      for (let i = 0; i < N; i++) {
        let x = P[pi]; P[pi] = (sL[i] + sR[i]) * .5 + 1e-18; if (++pi >= pn) pi = 0; const side = (sL[i] - sR[i]) * .35;
        for (let a = 0; a < 4; a++) { const b = ap[a], j = ai[a], z = b[j], y = z - x * .62; b[j] = x + y * .62; ai[a] = j + 1 >= b.length ? 0 : j + 1; x = y; }
        let s = 0; for (let a = 0; a < 8; a++) { const z = D[a][di[a]]; dz[a] += (z - dz[a]) * dm; o[a] = dz[a] * fb[a]; s += o[a]; } s *= .25;
        for (let a = 0; a < 8; a++) { const d = D[a]; d[di[a]] = o[a] - s + (a & 1 ? x + side : x - side); if (++di[a] >= d.length) di[a] = 0; }
        dL[i] += (o[0] + o[2] - o[4] + o[6]) * w; dR[i] += (o[1] - o[3] + o[5] + o[7]) * w;
      } this.pi = pi;
    }
    /** one block of 128 samples; inL, inR: what other modules send */
    process(L, R, inL, inR) {
      if (this.env !== this.env) { this.env = this.dcL = this.dcR = this.dxL = this.dxR = 0; this.g = this.need0 = 1; this.cg = 1; this.pL.fill(0); this.pR.fill(0); this.dz.fill(0); for (const d of [...this.D, ...this.ap, this.pre]) d.fill(0); for (const v of this.v) v.on = false; } // never stay silent after a bad number
      const { dL, dR, sL, sR, pL, pR } = this; dL.fill(0); dR.fill(0); sL.fill(0); sR.fill(0); this.live = 0; if (inL) for (let i = 0; i < N; i++) { dL[i] = inL[i]; dR[i] = (inR || inL)[i]; }
      for (let i = 0; i < SLOTS; i++) if (this.v[i].on) this.voice(this.v[i], dL, dR, sL, sR); this.reverb(dL, dR, sL, sR);
      // remove rumble below hearing, level slowly (2:1 above -20 dB), then never above the ceiling
      const hp = 1 - 2 * PI * 24 / this.sr; let e = 0; for (let i = 0; i < N; i++) { const a = dL[i] * 1.7, b = dR[i] * 1.7; this.dcL = a - this.dxL + hp * this.dcL; this.dxL = a; this.dcR = b - this.dxR + hp * this.dcR; this.dxR = b; dL[i] = this.dcL; dR[i] = this.dcR; e += this.dcL * this.dcL + this.dcR * this.dcR; }
      e /= 2 * N; this.env += (e - this.env) * (e > this.env ? .045 : .007); const lv = this.env > .01 ? sqrt(sqrt(.01 / this.env)) : 1; let pk = 0; const c0 = this.cg ?? lv, cs = (lv - c0) / N; this.cg = lv; for (let i = 0; i < N; i++) { const c = c0 + cs * i; dL[i] *= c; dR[i] *= c; const m = max(abs(dL[i]), abs(dR[i])); if (m > pk) pk = m; }
      const need = pk > .8 ? .8 / pk : 1, g0 = this.g, g1 = min(this.need0, need, g0 + (1 - g0) * .02 + 1e-5), gs = (g1 - g0) / N, v0 = this.vol, v1 = v0 + (this.tVol - v0) * .06, vs = (v1 - v0) / N; let out = 0;
      for (let i = 0; i < N; i++) { const g = (g0 + gs * (i + 1)) * (v0 + vs * i); const a = pL[i] * g, b = pR[i] * g; L[i] = a; if (R) R[i] = b; pL[i] = dL[i]; pR[i] = dR[i]; const m = max(abs(a), abs(b)); if (m > out) out = m; }
      this.g = g1; this.need0 = need; this.vol = v1; this.peak = max(this.peak * .9995, out); this.t += N / this.sr;
    }
  }
  return Mixer;
}
/** text of the worklet module */
export const workletSource = () => `const Mixer=(${dsp.toString()})();
class City extends AudioWorkletProcessor{constructor(){super();this.m=new Mixer(sampleRate);this.port.onmessage=e=>{const d=e.data;if(d.ch)this.m.add(d.i,d.ch,d.sr,d.loop);else if(d.ask)this.port.postMessage({live:this.m.live,peak:this.m.peak,on:this.m.v.filter(v=>v.on).length});else{this.m.t=currentTime;this.m.cmd(d);}};}
process(i,o){const a=o[0],b=i[0];this.m.t=currentTime;this.m.process(a[0],a[1],b&&b[0],b&&b[1]);return true;}}registerProcessor('city',City);`;
