// Sun position for DC, sky dome with clouds, image-based light, fog colours. setTime(hours) drives everything.
import * as THREE from 'three';
import { G } from './shading.js';
import { LAT0, LON0 } from './frame.js';
import { NA, NE, skyTable, rowAngle } from './atmosphere.js';
import STARS from './stars.json' with { type: 'json' };
const D2R = Math.PI / 180;
const summer = day => day > 67 && day < 305 ? 1 : 0; // daylight saving time
const since = (hour, day) => 9861 + day - 1 + (hour - summer(day) + 5) / 24 - 0.5; // days from noon on 1 January 2000 to this day in 2027; other years differ by less than a degree
/** turns directions on the star map (x to 0 h, y to 6 h, z to the pole) into the world. hour = Washington clock, day = day of the year */
export function starTurn(hour, day, m = new THREE.Matrix4()) {
  const t = (280.46062 + 360.98564737 * since(hour, day) + LON0) * D2R, s = Math.sin(t), c = Math.cos(t), a = Math.sin(LAT0 * D2R), b = Math.cos(LAT0 * D2R);
  return m.set(-s, c, 0, 0, b * c, b * s, a, 0, a * c, a * s, -b, 0, 0, 0, 0, 1);
}
/** direction to the sun, by the low-precision formulas of the Astronomical Almanac (good to a hundredth of a degree) */
export function sunDir(hour, day) {
  const n = since(hour, day), g = (357.528 + 0.9856003 * n) * D2R, l = (280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D2R, e = 23.439 * D2R;
  return new THREE.Vector3(Math.cos(l), Math.cos(e) * Math.sin(l), Math.sin(e) * Math.sin(l)).applyMatrix4(starTurn(hour, day));
}
const DAY = [20, 98, 190, 298]; // representative day per season (Apr 8 = peak bloom)
const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t)), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const lum = (r, g, b) => r * 0.2126 + g * 0.7152 + b * 0.0722;
const airTex = () => { const t = new THREE.DataTexture(new Uint16Array(NA * NE * 4), NA, NE, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; return t; };
/** the 438 stars down to magnitude 4 that rise over Washington, one draw. Fainter ones drown in the light of the city. */
function stars(u) {
  const n = STARS.length / 4, p = new Float32Array(n * 3), c = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const [ra, de, m, bv] = STARS.slice(i * 4, i * 4 + 4), a = ra * D2R, b = de * D2R, w = Math.min(1.4, Math.max(-0.1, bv)) - 0.4; p.set([Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)], i * 3); c.set([1 + w * 0.22, 1, 1 - w * 0.38, 10 ** (-0.26 * m)], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4));
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...u, uTurn: { value: new THREE.Matrix4() }, uPx: { value: 1 } },
    vertexShader: `attribute vec4 aC;varying vec3 vC;uniform mat4 uTurn;uniform float uTime,uNight,uCloud,uPx;uniform vec3 uSunDir;uniform sampler2D uNoise;
      void main(){vec3 d=mat3(uTurn)*position;vec2 q=d.xz/(max(d.y,0.)+.12)*.055+uTime*.00022;float n=textureLod(uNoise,q,2.).g*.75+.12;n=mix(n,n*n*1.55,.5);float cov=smoothstep(1.02-uCloud*.95,1.32-uCloud*.75,n*1.55);
        float b=aC.a*(.88+.12*sin(uTime*3.+position.x*900.))*smoothstep(.03,.40,d.y)*(1.-cov)*smoothstep(.55,1.,uNight)*(1.-smoothstep(.985,.9995,dot(d,uSunDir)));vC=aC.rgb*b*1.5;
        gl_Position=(projectionMatrix*mat4(mat3(viewMatrix))*vec4(d,1.)).xyww;gl_PointSize=uPx*(1.7+1.5*aC.a);if(b<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: 'varying vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;gl_FragColor=vec4(vC*exp(-dot(q,q)*2.2),1.);}' }));
  o.frustumCulled = false; o.renderOrder = 901; o.onBeforeRender = r => { o.material.uniforms.uPx.value = Math.max(1, r.getDrawingBufferSize(o._s ||= new THREE.Vector2()).y / 900); }; return o;
}
export class Sky {
  constructor(renderer, scene) {
    this.r = renderer; this.scene = scene; this.hour = 17.6; this.season = 1; this.cloud = 0.45; this.lastEnv = -99;
    this.sun = new THREE.DirectionalLight(0xffffff, 3); scene.add(this.sun, this.sun.target);
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: { ...G, uCloud: { value: 0.45 }, uEnv: { value: 0 }, uSky: { value: this.air = airTex() }, uSkySun: { value: new THREE.Vector2(1, 0) } },
      vertexShader: `varying vec3 vD;uniform vec3 uCamPos;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
      fragmentShader: `varying vec3 vD;uniform vec3 uSunDir,uSunColor,uZenith,uHorizon,uFogColor,uFogSun;uniform vec2 uSkySun;uniform float uTime,uNight,uCloud,uEnv;uniform sampler2D uNoise,uSky;
      float fbm(vec2 p){return texture(uNoise,p).g*.6+texture(uNoise,p*2.7+.3).g*.28+texture(uNoise,p*7.1+.7).g*.12;}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);float s=max(dot(d,uSunDir),0.);
        float az=sqrt(clamp(.5-.5*dot(d.xz,uSkySun)/max(length(d.xz),1e-4),0.,1.));vec3 c=texture(uSky,(vec2(az,sqrt(asin(min(y,1.))/1.5708))*vec2(${NA - 1}.,${NE - 1}.)+.5)/vec2(${NA}.,${NE}.)).rgb; /* clear sky: atmosphere.js */
        c=mix(c,mix(uFogColor,uFogSun,pow(s,6.)*.55),exp(-y*22.)*.85); /* the same haze as dcFog, so far banks and the foot of the sky meet */
        c+=uSunColor*(pow(s,60.)*.08+pow(s,600.)*.35)*(1.-uNight);
        float disk=smoothstep(.99993,.99997,dot(d,uSunDir)); if(uEnv<.5)c+=uSunColor*disk*18.*step(0.,d.y);
        if(d.y>.015){vec2 p=d.xz/(d.y+.12)*.055+uTime*.00022;float n=fbm(p),n2=fbm(p+normalize(uSunDir.xz+1e-4)*.012);n=mix(n,n*n*1.55,.5);float cov=smoothstep(1.02-uCloud*.95,1.32-uCloud*.75,n*1.55);
          float shade=clamp(.52+(n-n2)*6.5,0.,1.);vec3 lit=mix(mix(uZenith,uHorizon,.55)*.95,uSunColor*.62+uHorizon*.42,shade)+uSunColor*pow(s,10.)*.35*(1.-cov);lit=mix(lit,uZenith*.6+vec3(.012,.012,.018),uNight);
          c=mix(c,lit,cov*smoothstep(.015,.16,d.y)*.92);}
        if(d.y<0.)c=mix(c,uFogColor*.55,smoothstep(0.,-.25,d.y)*uEnv+0.);
        if(uEnv>.5){float l=dot(c,vec3(.3,.5,.2));c=mix(vec3(l)*vec3(1.04,1.,.96),c,.78);if(d.y<0.)c=mix(uFogColor*.42,vec3(.34,.30,.25)*(1.-uNight*.95),.6);}c*=1.+fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*vec3(.0115,.0115,.023);gl_FragColor=vec4(c,1.);}` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), this.mat); this.dome.frustumCulled = false; this.dome.renderOrder = 900; scene.add(this.dome); this.stars = stars(this.mat.uniforms); this.dome.add(this.stars);
    this.envScene = new THREE.Scene(); this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), this.mat)); this.pm = new THREE.PMREMGenerator(renderer); this.apply();
  }
  get dayOfYear() { return DAY[this.season]; }
  setTime(h) { this.hour = ((h % 24) + 24) % 24; this.apply(); }
  setSeason(s) { this.season = s; G.uSeason.value = s; this.apply(true); }
  setClouds(c) { this.cloud = c; this.apply(true); }
  apply(force) {
    const d = sunDir(this.hour, this.dayOfYear), e = d.y; const day = sm(-0.10, 0.16, e), gold = (1 - sm(0.05, 0.42, e)) * sm(-0.14, 0.02, e), night = 1 - sm(-0.13, 0.04, e);
    G.uNight.value = night; const moon = e < -0.06; const sd = moon ? d.clone().negate() /* a full moon stands opposite the sun */ : d.clone(); const lo = moon ? 0.12 : 0.015; if (sd.y < lo) { sd.y = lo; sd.normalize(); } G.uSunDir.value.copy(sd);
    const warm = new THREE.Color().setRGB(1, mix(0.52, 0.955, sm(0.0, 0.5, e)), mix(0.22, 0.88, sm(0.02, 0.6, e))); const k = moon ? 0.16 : mix(0, 1, sm(-0.05, 0.10, e)) * mix(0.75, 1, sm(0.05, 0.5, e)) * (1 - this.cloud * 0.18);
    const sc = moon ? new THREE.Color(0.45, 0.6, 1) : warm; G.uSunColor.value.copy(sc).multiplyScalar(moon ? 0.05 : Math.max(0.02, k)); this.sun.color.copy(sc); this.sun.intensity = moon ? 0.32 * night : 7.6 * k; this.sun.position.copy(sd).multiplyScalar(1000);
    const g = this.grey || 0; if (g) { G.uSunColor.value.multiplyScalar(1 - 0.9 * g); this.sun.intensity *= 1 - 0.93 * g; } this.mat.uniforms.uCloud.value = this.cloud; // overcast: weather sets 0..1
    this.mat.uniforms.uSkySun.value.set(d.x, d.z).normalize(); this.stars.visible = night > 0.55; if (this.stars.visible) starTurn(this.hour, this.dayOfYear, this.stars.material.uniforms.uTurn.value);
    if (force || !(Math.abs(e - this.airE) < 0.0015)) this.fill(e, gold, night, g);
    this.envWant = { h: this.hour, force: force || this.envWant?.force };
  }
  /** the clear-sky table for this height of the sun, at the brightness the exposure expects, then night and overcast on top. Haze and reflections take their colours from it. */
  fill(e, gold, night, grey) {
    if (!(Math.abs(e - this.rawE) < 0.0015)) { this.raw = skyTable(Math.max(e, -0.2), this.raw); this.rawE = e; } this.airE = e;
    const R = this.raw, D = this.air.image.data, W = 4 * NA, F = this.day ||= new Float32Array(NA * NE * 4); let m = 0, k = 0;
    for (let j = 9; j < 23; j++) for (let i = 0; i < NA; i++) { const o = (j * NA + i) * 3, w = Math.cos(rowAngle(j)) * j; m += Math.log(lum(R[o], R[o + 1], R[o + 2]) + 1e-12) * w; k += w; }
    const K = mix(0.315, 0.285, gold) / Math.exp(m / k) * (1 - night);
    for (let j = 0; j < NE; j++) { const el = rowAngle(j), y = Math.sin(el), t = Math.sqrt(sm(0, 0.62, y)); let row = 0;
      for (let i = 0; i < NA; i++) { const o = (j * NA + i) * 3, q = (j * NA + i) * 4, l = lum(R[o], R[o + 1], R[o + 2]) * K, f = K / (1 + Math.max(0, l - 0.35) * 0.75); for (let c = 0; c < 3; c++) F[q + c] = R[o + c] * f + mix([0.035, 0.036, 0.058][c], [0.006, 0.010, 0.026][c], t) * night; row += lum(F[q], F[q + 1], F[q + 2]) / NA; }
      if (grey) { const a = row * mix(0.86, 1.7, t); for (let i = 0; i < NA; i++) for (let c = 0; c < 3; c++) { const q = j * W + i * 4 + c; F[q] = mix(F[q], a * [0.97, 1, 1.06][c], grey); } } }
    for (let i = 0; i < D.length; i++) D[i] = THREE.DataUtils.toHalfFloat(i % 4 === 3 ? 1 : Math.min(F[i], 30)); this.air.needsUpdate = true;
    const at = (v, j, i0, i1) => { v.setRGB(0, 0, 0); for (let i = i0; i <= i1; i++) { const q = j * W + i * 4, n = i1 - i0 + 1; v.r += F[q] / n; v.g += F[q + 1] / n; v.b += F[q + 2] / n; } };
    at(G.uHorizon.value, 7, 9, NA - 1); at(G.uZenith.value, 23, 0, NA - 1); at(G.uFogColor.value, 3, 9, NA - 1); at(G.uFogSun.value, 3, 0, 4);
  }
  update(dt, cam) {
    if (this.envWant && (this.envWant.force || Math.abs(this.envWant.h - this.lastEnv) > 0.04)) { this.lastEnv = this.envWant.h; this.envWant = null; this.mat.uniforms.uEnv.value = 1; const old = this.env; this.env = this.pm.fromScene(this.envScene, 0, 0.1, 100); this.scene.environment = this.env.texture; this.scene.environmentIntensity = mix(0.95 * (1 + 0.35 * (this.grey || 0)), 1.7, G.uNight.value); old?.dispose(); this.mat.uniforms.uEnv.value = 0; }
  }
}
