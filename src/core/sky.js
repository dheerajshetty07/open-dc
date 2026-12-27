// Sun position for DC, sky dome with clouds, image-based light, fog colours. setTime(hours) drives everything.
import * as THREE from 'three';
import { G } from './shading.js';
import { LAT0 } from './frame.js';
const D2R = Math.PI / 180;
export function sunDir(hour, day) { // hour = local standard-ish clock (EDT in spring/summer), day of year
  const dst = day > 67 && day < 305 ? 1 : 0, B = (day - 81) * 360 / 364 * D2R, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const st = hour - dst + (4 * (-77.035 + 75) + eot) / 60, H = (st - 12) * 15 * D2R, dec = 23.45 * D2R * Math.sin((284 + day) * 360 / 365 * D2R), la = LAT0 * D2R;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)); const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(la) - Math.tan(dec) * Math.cos(la)) + Math.PI; // from north, clockwise
  return new THREE.Vector3(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt));
}
const DAY = [20, 98, 190, 298]; // representative day per season (Apr 8 = peak bloom)
const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t)), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export class Sky {
  constructor(renderer, scene) {
    this.r = renderer; this.scene = scene; this.hour = 17.6; this.season = 1; this.cloud = 0.45; this.lastEnv = -99;
    this.sun = new THREE.DirectionalLight(0xffffff, 3); scene.add(this.sun, this.sun.target);
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: { ...G, uCloud: { value: 0.45 }, uEnv: { value: 0 } },
      vertexShader: `varying vec3 vD;uniform vec3 uCamPos;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
      fragmentShader: `varying vec3 vD;uniform vec3 uSunDir,uSunColor,uZenith,uHorizon,uFogColor,uFogSun;uniform float uTime,uNight,uCloud,uEnv;uniform sampler2D uNoise;
      float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
      float fbm(vec2 p){return texture(uNoise,p).g*.6+texture(uNoise,p*2.7+.3).g*.28+texture(uNoise,p*7.1+.7).g*.12;}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);float s=max(dot(d,uSunDir),0.);
        vec3 c=mix(uHorizon,uZenith,pow(smoothstep(0.,.62,y),.5));
        c=mix(c,mix(uFogColor,uFogSun,pow(s,4.)*.7),exp(-y*13.)*.8);
        c+=uSunColor*(pow(s,6.)*.05+pow(s,60.)*.10+pow(s,600.)*.35)*(1.-uNight);
        float disk=smoothstep(.99993,.99997,dot(d,uSunDir)); if(uEnv<.5)c+=uSunColor*disk*18.*step(0.,d.y);
        if(uNight>.05&&uEnv<.5){vec3 g=floor(d*260.);float st=h13(g);float tw=.7+.3*sin(uTime*2.+st*90.);c+=vec3(.9,.95,1.)*smoothstep(.9975,1.,st)*uNight*tw*smoothstep(.02,.25,d.y)*.9;}
        if(d.y>.015){vec2 p=d.xz/(d.y+.12)*.055+uTime*.00022;float n=fbm(p),n2=fbm(p+normalize(uSunDir.xz+1e-4)*.012);n=mix(n,n*n*1.55,.5);float cov=smoothstep(1.02-uCloud*.95,1.32-uCloud*.75,n*1.55);
          float shade=clamp(.52+(n-n2)*6.5,0.,1.);vec3 lit=mix(mix(uZenith,uHorizon,.55)*.95,uSunColor*.62+uHorizon*.42,shade)+uSunColor*pow(s,10.)*.35*(1.-cov);lit=mix(lit,uZenith*.6+vec3(.012,.012,.018),uNight);
          c=mix(c,lit,cov*smoothstep(.015,.16,d.y)*.92);}
        if(d.y<0.)c=mix(c,uFogColor*.55,smoothstep(0.,-.25,d.y)*uEnv+0.);
        if(uEnv>.5){float l=dot(c,vec3(.3,.5,.2));c=mix(vec3(l)*vec3(1.04,1.,.96),c,.78);if(d.y<0.)c=mix(uFogColor*.42,vec3(.34,.30,.25)*(1.-uNight*.95),.6);}c*=1.+fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*vec3(.0115,.0115,.023);gl_FragColor=vec4(c,1.);}` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), this.mat); this.dome.frustumCulled = false; this.dome.renderOrder = 900; scene.add(this.dome);
    this.envScene = new THREE.Scene(); this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), this.mat)); this.pm = new THREE.PMREMGenerator(renderer); this.apply();
  }
  get dayOfYear() { return DAY[this.season]; }
  setTime(h) { this.hour = ((h % 24) + 24) % 24; this.apply(); }
  setSeason(s) { this.season = s; G.uSeason.value = s; this.apply(true); }
  setClouds(c) { this.cloud = c; this.apply(true); }
  apply(force) {
    const d = sunDir(this.hour, this.dayOfYear), e = d.y; const day = sm(-0.10, 0.16, e), gold = (1 - sm(0.05, 0.42, e)) * sm(-0.14, 0.02, e), night = 1 - sm(-0.13, 0.04, e);
    G.uNight.value = night; const moon = e < -0.06; const sd = moon ? new THREE.Vector3(-0.35, 0.62, -0.7).normalize() : d.clone(); if (!moon && sd.y < 0.015) { sd.y = 0.015; sd.normalize(); } G.uSunDir.value.copy(sd);
    const warm = new THREE.Color().setRGB(1, mix(0.52, 0.955, sm(0.0, 0.5, e)), mix(0.22, 0.88, sm(0.02, 0.6, e))); const k = moon ? 0.16 : mix(0, 1, sm(-0.05, 0.10, e)) * mix(0.75, 1, sm(0.05, 0.5, e)) * (1 - this.cloud * 0.18);
    const sc = moon ? new THREE.Color(0.45, 0.6, 1) : warm; G.uSunColor.value.copy(sc).multiplyScalar(moon ? 0.05 : Math.max(0.02, k)); this.sun.color.copy(sc); this.sun.intensity = moon ? 0.32 * night : 7.6 * k; this.sun.position.copy(sd).multiplyScalar(1000);
    const Z = G.uZenith.value, H = G.uHorizon.value; const zd = [0.060, 0.205, 0.62], zg = [0.085, 0.19, 0.50], zn = [0.006, 0.010, 0.026], hd = [0.58, 0.70, 0.84], hg = [0.98, 0.62, 0.38], hn = [0.035, 0.036, 0.058]; const f = (a, b, c) => a.map((v, i) => mix(mix(v, b[i], gold), c[i], night)); Z.setRGB(...f(zd, zg, zn)); H.setRGB(...f(hd, hg, hn));
    G.uFogColor.value.setRGB(...f([0.62, 0.72, 0.84], [0.66, 0.56, 0.50], [0.030, 0.033, 0.050])); G.uFogSun.value.setRGB(...f([0.92, 0.88, 0.78], [1.25, 0.62, 0.28], [0.04, 0.045, 0.06])); this.mat.uniforms.uCloud.value = this.cloud;
    if (this.grey) { // overcast: weather sets 0..1
      const g = this.grey; for (const [c, m] of [[Z, 1.7], [H, 0.86], [G.uFogColor.value, 0.84], [G.uFogSun.value, 0.6]]) { const l = (c.r * 0.3 + c.g * 0.5 + c.b * 0.2) * m; c.setRGB(mix(c.r, l * 0.97, g), mix(c.g, l, g), mix(c.b, l * 1.06, g)); } G.uSunColor.value.multiplyScalar(1 - 0.9 * g); this.sun.intensity *= 1 - 0.93 * g; }
    this.envWant = { h: this.hour, force: force || this.envWant?.force };
  }
  update(dt, cam) {
    if (this.envWant && (this.envWant.force || Math.abs(this.envWant.h - this.lastEnv) > 0.04)) { this.lastEnv = this.envWant.h; this.envWant = null; this.mat.uniforms.uEnv.value = 1; const old = this.env; this.env = this.pm.fromScene(this.envScene, 0, 0.1, 100); this.scene.environment = this.env.texture; this.scene.environmentIntensity = mix(0.95 * (1 + 0.35 * (this.grey || 0)), 1.15, G.uNight.value); old?.dispose(); this.mat.uniforms.uEnv.value = 0; }
  }
}
