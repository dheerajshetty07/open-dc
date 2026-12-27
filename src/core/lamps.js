// Thousands of street lamps as one additive top-down light map around the camera. Every patched material samples it.
import * as THREE from 'three';
import { G } from './shading.js';
export class Lamps {
  constructor(renderer, size = 384, px = 512) {
    this.r = renderer; this.S = size; this.sets = new Map(); this.max = 3000; this.n = 0; this.dirty = true; this.c = new THREE.Vector3(1e9);
    this.rt = new THREE.WebGLRenderTarget(px, px, { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }); G.uLampMap.value = this.rt.texture;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); this.a = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 4), 4); g.setAttribute('a', this.a); g.setAttribute('b', this.b); this.g = g;
    const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.MaxEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uLampRect: G.uLampRect },
      vertexShader: `attribute vec4 a,b;uniform vec4 uLampRect;varying vec2 q;varying vec4 vb;varying float y;void main(){q=position.xz;vb=b;y=a.y;vec2 w=a.xz+position.xz*a.w;vec2 t=(w-uLampRect.xy)*uLampRect.w;gl_Position=vec4(t*2.-1.,0.,1.);}`,
      fragmentShader: `varying vec2 q;varying vec4 vb;varying float y;void main(){float d=length(q);float f=1./(1.+d*d*14.)-1./15.;f*=smoothstep(1.,.6,d);if(d>1.)discard;gl_FragColor=vec4(vb.rgb*max(f,0.)*vb.a,y);}` });
    this.scene = new THREE.Scene(); const me = new THREE.Mesh(g, m); me.frustumCulled = false; this.scene.add(me); this.cam = new THREE.Camera();
  }
  /** arr: Float32Array of [x, groundY, z, radius, r, g, b, strength] * n */
  set(key, arr) { if (arr) this.sets.set(key, arr); else this.sets.delete(key); this.dirty = true; }
  update(p) {
    if (G.uNight.value < 0.01) return; if (!this.dirty && Math.hypot(p.x - this.c.x, p.z - this.c.z) < 24) return; this.dirty = false; this.c.copy(p); const S = this.S, x0 = Math.round(p.x) - S / 2, z0 = Math.round(p.z) - S / 2; G.uLampRect.value.set(x0, z0, S, 1 / S);
    let n = 0; for (const a of this.sets.values()) for (let o = 0; o < a.length && n < this.max; o += 8) { const R = a[o + 3]; if (a[o] < x0 - R || a[o] > x0 + S + R || a[o + 2] < z0 - R || a[o + 2] > z0 + S + R) continue; this.a.array.set(a.subarray(o, o + 4), n * 4); this.b.array.set(a.subarray(o + 4, o + 8), n * 4); n++; }
    this.a.needsUpdate = this.b.needsUpdate = true; this.g.instanceCount = n; const old = this.r.getRenderTarget(), cc = this.r.getClearColor(new THREE.Color()), ca = this.r.getClearAlpha(); this.r.setRenderTarget(this.rt); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(this.scene, this.cam); this.r.setClearColor(cc, ca); this.r.setRenderTarget(old);
  }
}
