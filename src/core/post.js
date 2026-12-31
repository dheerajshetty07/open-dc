// HDR pipeline: scene -> (N8AO) -> bloom -> grade (ACES-like filmic, warm shadows, vignette, dither).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { N8AOPass } from 'n8ao';
import { G } from './shading.js';
import { clearPass } from './clearpass.js';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
class Bloom extends Pass {
  constructor(n = 5) { super(); this.n = n; this.rts = []; this.q = new FullScreenQuad();
    this.down = sm(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);float W=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 s=min(texture2D(t,vUv+vec2(x,y)*px).rgb,vec3(30.));float w=1./(1.+max(s.r,max(s.g,s.b))*step(.0,th));c+=s*w;W+=w;}c/=W;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.7,th*1.8,l);}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = sm(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+px*vec2(1,0)).rgb+texture2D(t,vUv-px*vec2(1,0)).rgb+texture2D(t,vUv+px*vec2(0,1)).rgb+texture2D(t,vUv-px*vec2(0,1)).rgb)*2.;c+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+px*vec2(1,-1)).rgb+texture2D(t,vUv+px*vec2(-1,1)).rgb;gl_FragColor=vec4(c/16.,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() } }); this.up.blending = THREE.AdditiveBlending; this.up.transparent = true; this.needsSwap = false; }
  setSize(w, h) { this.rts.forEach(r => r.dispose()); this.rts = []; for (let i = 0; i < this.n; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); this.rts.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false })); } }
  render(r, wb, rb) { let src = rb.texture, W = rb.width, H = rb.height; this.q.material = this.down; for (let i = 0; i < this.n; i++) { this.down.uniforms.t.value = src; this.down.uniforms.px.value.set(1 / W, 1 / H); this.down.uniforms.th.value = i ? 0 : 1.15; r.setRenderTarget(this.rts[i]); this.q.render(r); src = this.rts[i].texture; W = this.rts[i].width; H = this.rts[i].height; }
    this.q.material = this.up; const a = r.autoClear; r.autoClear = false; for (let i = this.n - 1; i > 0; i--) { this.up.uniforms.t.value = this.rts[i].texture; this.up.uniforms.px.value.set(1 / this.rts[i].width, 1 / this.rts[i].height); r.setRenderTarget(this.rts[i - 1]); this.q.render(r); } r.autoClear = a; this.texture = this.rts[0].texture; }
}
class Grade extends Pass {
  constructor(bloom) { super(); this.bloom = bloom; this.q = new FullScreenQuad(sm(`varying vec2 vUv;uniform sampler2D t,b;uniform float sharp;uniform float curve,bloom,exposure,uNight,vig,uTime,fade;
    vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
    float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    vec3 T(vec2 u){vec3 q=max(texture2D(t,u).rgb,0.);return q/(1.+max(q.r,max(q.g,q.b)));}
    vec3 up(vec2 u){ /* Catmull-Rom upscale plus contrast-limited sharpening, in compressed range so highlights do not ring */
      vec2 sz=vec2(textureSize(t,0)),p=u*sz-.5,f=fract(p),b0=floor(p)+.5;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2;
      vec2 a=(b0-1.)/sz,m=(b0+w2/w12)/sz,z=(b0+2.)/sz;vec3 M=T(m),N=T(vec2(m.x,a.y)),S=T(vec2(m.x,z.y)),W=T(vec2(a.x,m.y)),E=T(vec2(z.x,m.y));
      float k0=w12.x*w12.y,k1=w12.x*w0.y,k2=w12.x*w3.y,k3=w0.x*w12.y,k4=w3.x*w12.y;vec3 c=(M*k0+N*k1+S*k2+W*k3+E*k4)/(k0+k1+k2+k3+k4);
      vec2 px=1./sz;vec3 n=T(u-vec2(0.,px.y)),s=T(u+vec2(0.,px.y)),w=T(u-vec2(px.x,0.)),e=T(u+vec2(px.x,0.));vec3 lo=min(c,min(min(n,s),min(w,e))),hi=max(c,max(max(n,s),max(w,e)));
      c=clamp(c+sharp*(c-(n+s+w+e)*.25),lo,hi);return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
    void main(){vec3 c=up(vUv);c+=texture2D(b,vUv).rgb*bloom;c*=exposure;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=aces(c*1.45);
      c=mix(c,c*c*(3.-2.*c),curve);c+=vec3(.010,.004,-.006)*(1.-c)*smoothstep(.02,.30,dot(c,vec3(.3333)));vec2 q=vUv-.5;c*=1.-vig*dot(q,q)*1.1;
      c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c*(1.-fade),1.);}`, { t: { value: null }, b: { value: null }, bloom: { value: 0.11 }, exposure: { value: 1 }, curve: { value: 0.12 }, sharp: { value: 0.22 }, vig: { value: 0.42 }, fade: { value: 0 }, uNight: G.uNight, uTime: G.uTime })); this.u = this.q.material.uniforms; }
  render(r, wb, rb) { this.u.t.value = rb.texture; this.u.b.value = this.bloom.texture; r.setRenderTarget(this.renderToScreen ? null : wb); this.q.render(r); }
}
export class Post {
  constructor(renderer, scene, camera, q, scale) { this.scale = scale ?? renderer.getPixelRatio(); this.r = renderer; this.scene = scene; this.camera = camera; this.build(q); }
  build(q) {
    const s = this.r.getSize(new THREE.Vector2()); this.c?.dispose?.(); this.ao = this.flat = null; const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q.ao ? 0 : q.msaa }); this.c = new EffectComposer(this.r, rt);
    if (q.ao) { const a = this.ao = new N8AOPass(this.scene, this.camera, s.x, s.y); Object.assign(a.configuration, { aoRadius: 3.2, distanceFalloff: 1, intensity: 2.6, halfRes: q.aoHalf !== false, depthAwareUpsampling: true, gammaCorrection: false, aoSamples: 10, denoiseSamples: 6, denoiseRadius: 9 }); clearPass(a); a.configuration.color = new THREE.Color(0.02, 0.02, 0.04); try { a.beautyRenderTarget.samples = q.msaa; } catch {} this.c.addPass(a); this.c.addPass(this.flat = new RenderPass(this.scene, this.camera)); this.flat.enabled = false; } else this.c.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new Bloom(); this.grade = new Grade(this.bloom); this.c.addPass(this.bloom); this.c.addPass(this.grade); this.resize();
  }
  setAO(on) { if (!this.ao) return; this.ao.enabled = on; if (this.flat) this.flat.enabled = !on; }
  resize() { const s = this.r.getSize(new THREE.Vector2()); this.c.setPixelRatio(this.scale); this.grade.u.sharp.value = this.scale < this.r.getPixelRatio() - .01 ? .5 : .22; this.c.setSize(s.x, s.y); }
  render(dt) { this.grade.u.exposure.value = (this.ev ?? 0.74) + 0.85 * G.uNight.value; const S = this.scene; S.matrixWorldAutoUpdate = false; /* App.frame() has just placed everything */ this.c.render(dt); S.matrixWorldAutoUpdate = true; }
}
