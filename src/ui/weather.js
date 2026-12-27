// Clear, cloud, rain, snow. One instanced draw for drops or flakes, one for splashes. Wetness, haze and snow cover go through the shared uniforms.
import * as THREE from 'three';
import { G } from '../core/shading.js';
const K = { clear: { c: .40, g: 0, wet: 0, fog: 1, p: 0 }, cloud: { c: .92, g: .55, wet: 0, fog: 1.35, p: 0 }, rain: { c: 1.0, g: .86, wet: 1, fog: 2.6, p: 1 }, snow: { c: 1.0, g: .72, wet: 0, fog: 3.2, p: 1, sn: 1 } };
const VS = `attribute vec3 aS;attribute float aR;uniform float uT,uKind,uFade;uniform vec3 uC,uW;varying vec2 vQ;varying float vA;
void main(){vec3 B=uKind>.5?vec3(34.,18.,34.):vec3(30.,20.,30.);vec3 v=uKind>.5?vec3(uW.x*.7,-1.35-.5*aR,uW.z*.7):vec3(uW.x,-11.-3.*aR,uW.z);vec3 q=aS*B+v*uT;if(uKind>.5)q+=vec3(sin(uT*.9+aR*40.),0.,cos(uT*.7+aR*70.))*.45;
 vec3 p=mod(q-uC,B)-B*.5+uC;vec3 e=normalize(p-uC+1e-4);vec3 d=normalize(v);vec3 s=normalize(cross(d,e));float dist=length(p-uC);
 vec3 w;if(uKind>.5){vec3 r=normalize(cross(vec3(0,1,0),e)),u=cross(e,r);float z=.012+.013*aR+dist*.0006;w=p+(r*position.x+u*position.y)*z*2.;}else{float L=.38+.22*aR;w=p+s*position.x*(.0035+dist*.00042)*2.+d*position.y*L;}
 vQ=position.xy*2.;vA=smoothstep(.5,2.,dist)*smoothstep(15.,9.,dist)*mix(step(uFade,dist),1.,step(uFade,.1));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const FS = `varying vec2 vQ;varying float vA;uniform float uKind,uNight;uniform vec3 uHorizon,uSunColor;void main(){float a=uKind>.5?smoothstep(1.,.2,length(vQ)):(1.-abs(vQ.x))*(1.-vQ.y*vQ.y);vec3 c=uKind>.5?mix(vec3(.92,.94,.98)*(.35+uHorizon*.7),vec3(.34,.34,.38),uNight):mix(uHorizon*1.05+.10,vec3(.30,.29,.30),uNight);gl_FragColor=vec4(c,a*vA*(uKind>.5?.9:.30));if(gl_FragColor.a<.004)discard;}`;
export class Weather {
  constructor(app) { this.app = app; this.kind = 'clear'; this.at = { c: app.sky.cloud, g: 0, wet: G.uWet.value, fog: 1, p: 0, sn: 0 }; this.fog0 = G.uFogDensity.value; this.still = true; this.T = 0; }
  get list() { return this.app.sky.season === 0 ? ['clear', 'cloud', 'rain', 'snow'] : ['clear', 'cloud', 'rain']; }
  set(k, now) { if (!K[k]) k = 'clear'; this.kind = k; this.still = false; if (now) this.step(1e3); this.app.emit('weather', k); }
  make() {
    const N = Math.round(5200 * Math.min(1, this.app.quality.density + .1)), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Float32Array(N * 3).map(Math.random), r = new Float32Array(N).map(Math.random); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 3)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(r, 1)); this.N = N;
    this.u = { uT: { value: 0 }, uKind: { value: 0 }, uFade: { value: 0 }, uC: G.uCamPos, uW: { value: new THREE.Vector3(1.2, 0, .6) }, uNight: G.uNight, uHorizon: G.uHorizon, uSunColor: G.uSunColor }; const m = this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 960; m.visible = false; this.app.scene.add(m);
    const SN = this.SN = 170, h = new THREE.InstancedBufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); h.setIndex([0, 2, 1, 0, 3, 2]); this.sp = new THREE.InstancedBufferAttribute(new Float32Array(SN * 4), 4); this.sp.setUsage(THREE.DynamicDrawUsage); h.setAttribute('aP', this.sp); this.si = 0;
    const q = this.spl = new THREE.Mesh(h, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec4 aP;uniform float uT;varying vec2 vQ;varying float vL;void main(){vL=clamp((uT-aP.w)/.42,0.,1.);vQ=position.xz;vec3 p=aP.xyz+position*vec3(.02+.085*vL,1.,.02+.085*vL);p.y+=.012;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 vQ;varying float vL;uniform float uNight;uniform vec3 uHorizon;void main(){float d=length(vQ),a=smoothstep(.62,.8,d)*smoothstep(1.,.86,d)*(1.-vL);gl_FragColor=vec4(mix(uHorizon*1.2+.12,vec3(.35),uNight),a*.55);if(a<.02)discard;}' })); q.frustumCulled = false; q.renderOrder = 950; q.visible = false; this.app.scene.add(q);
  }
  step(dt) {
    const a = this.at, k = K[this.kind], f = r => Math.min(1, dt * r); let m = 0; for (const n of ['c', 'g', 'fog', 'p']) { const d = k[n] - a[n]; a[n] += d * f(1.3); m = Math.max(m, Math.abs(d)); } const w = (k.wet || 0) - a.wet; a.wet += w * f(w > 0 ? .35 : .06); const s = (k.sn || 0) - a.sn; a.sn += s * f(s > 0 ? .16 : .3); this.settled = m < .01; const under = this.app.underground;
    G.uWet.value = under ? 0 : a.wet; if (G.uSnow) G.uSnow.value = under ? 0 : a.sn; G.uFogDensity.value = this.fog0 * a.fog;
    if ((this.ap = (this.ap || 0) - dt) <= 0 && (!this.settled || !this.still)) { this.ap = .12; this.app.sky.grey = a.g; this.app.sky.setClouds(a.c); this.still = this.settled; }
  }
  update(dt) {
    if (this.kind === 'snow' && this.app.sky.season !== 0) this.set('cloud'); if (!this.still || this.at.wet > .001 || this.at.sn > .001 || this.wasUnder !== this.app.underground) { this.wasUnder = this.app.underground; this.step(dt); }
    const on = this.at.p > .02 && !this.app.underground; if (on && !this.mesh) this.make(); if (!this.mesh) return; this.mesh.visible = on; const rain = this.kind !== 'snow' && this.at.sn < .5; this.spl.visible = on && rain; if (!on) return;
    const u = this.u, c = G.uCamPos.value; this.T += dt; u.uT.value = this.T; u.uKind.value = rain ? 0 : 1; this.mesh.geometry.instanceCount = Math.round(this.N * this.at.p * (rain ? 1 : .8));
    if ((this.ct = (this.ct || 0) - dt) < 0) { this.ct = .4; const P = this.app.physics; this.cover = P?.cast ? P.cast(this._o ||= new THREE.Vector3(), (this._d ||= new THREE.Vector3(0, 1, 0)), 16, .05) < 15.5 : false; } this._o?.copy(c); u.uFade.value += ((this.cover ? 7 : 0) - u.uFade.value) * Math.min(1, dt * 4);
    if (rain && !this.cover) { const A = this.sp.array, n = Math.min(12, Math.ceil(dt * 420 * this.at.p)); for (let i = 0; i < n; i++) { const j = this.si = (this.si + 1) % this.SN, a = Math.random() * 6.283, r = 1 + 13 * Math.sqrt(Math.random()), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; A[j * 4] = x; A[j * 4 + 1] = this.app.groundY(x, z, c.y); A[j * 4 + 2] = z; A[j * 4 + 3] = this.T - Math.random() * .05; } this.sp.needsUpdate = true; }
  }
}
