// Shared lighting for every material: cascaded sun shadows, lamp-light map, aerial fog, wetness.
// Call patch(material, opts) on each material you create. Never write your own shadow, fog or lamp code.
import * as THREE from 'three';
import { SURFACES } from './surfaces.glsl.js';
import { TEX, TEXGLSL } from './textures.js';

export const NC = 4; // cascades in a 2x2 atlas
export const G = {
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.5).normalize() }, uSunColor: { value: new THREE.Color(1, 1, 1) },
  uNight: { value: 0 },            // 0 day .. 1 night
  uSeason: { value: 1 },           // 0 winter, 1 spring (cherry blossom), 2 summer, 3 autumn
  uWet: { value: 0 }, uSnow: { value: 0 },
  uCamPos: { value: new THREE.Vector3() },
  uShadowMap: { value: null }, uShadowMat: { value: Array.from({ length: NC }, () => new THREE.Matrix4()) },
  uShadowSplit: { value: new THREE.Vector4(28, 90, 280, 900) }, uShadowOn: { value: 1 }, uShadowTexel: { value: new THREE.Vector4(1, 1, 1, 1) },
  uLampMap: { value: null }, uLampRect: { value: new THREE.Vector4(0, 0, 1, 1) }, // x0,z0,size,1/size
  uFogColor: { value: new THREE.Color(0.7, 0.78, 0.88) }, uFogSun: { value: new THREE.Color(1, 0.9, 0.7) }, uFogDensity: { value: 0.00011 },
  uZenith: { value: new THREE.Color(0.25, 0.45, 0.85) }, uHorizon: { value: new THREE.Color(0.7, 0.8, 0.92) },
  uNoise: { value: null },         // 256² tiling RGBA: r value noise, g fbm, b cellular, a white
  ...TEX,                          // baked material texture arrays (textures.js)
};

function noiseTex() {
  const S = 256, d = new Uint8Array(S * S * 4); let s = 1234567;
  const R = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  const lat = n => { const g = new Float32Array(n * n).map(R); return (x, y) => { const fx = x * n / S, fy = y * n / S, i = fx | 0, j = fy | 0; let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = g[(j % n) * n + i % n], b = g[(j % n) * n + (i + 1) % n], c = g[((j + 1) % n) * n + i % n], e = g[((j + 1) % n) * n + (i + 1) % n]; return (a + (b - a) * u) * (1 - v) + (c + (e - c) * u) * v; }; };
  const L = [8, 16, 32, 64, 128].map(lat), pts = Array.from({ length: 180 }, () => [R() * S, R() * S]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const o = (y * S + x) * 4; let f = 0, a = 0.5; for (const l of L) { f += l(x, y) * a; a *= 0.5; }
    let m = 1e9; for (const [px, py] of pts) { let dx = Math.abs(px - x), dy = Math.abs(py - y); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); m = Math.min(m, dx * dx + dy * dy); }
    d[o] = L[2](x, y) * 255; d[o + 1] = f / 0.97 * 255; d[o + 2] = Math.min(1, Math.sqrt(m) / 18) * 255; d[o + 3] = R() * 255;
  }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
G.uNoise.value = noiseTex();

export const COMMON = /* glsl */`
#define DC_LIT
uniform float uTime,uNight,uSeason,uWet,uSnow,uShadowOn,uFogDensity; uniform vec3 uSunDir,uSunColor,uCamPos,uFogColor,uFogSun,uZenith,uHorizon;
uniform mediump sampler2DShadow uShadowMap; uniform mat4 uShadowMat[${NC}]; uniform vec4 uShadowSplit,uShadowTexel;
uniform sampler2D uLampMap,uNoise; uniform vec4 uLampRect;
varying vec3 vWp;
float dcHash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float dcHash1(float p){return fract(sin(p*127.1)*43758.5453);}
float dcIGN(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}
/* procedural sky radiance for cheap reflections */
vec3 dcSky(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uHorizon,uZenith,pow(h,.45));float s=max(dot(d,uSunDir),0.);return c+uSunColor*.06*(pow(s,8.)+4.*pow(s,120.));}
float dcCascade(int c,vec3 p,vec3 n,float ndl){
  float tx=c==0?uShadowTexel.x:c==1?uShadowTexel.y:c==2?uShadowTexel.z:uShadowTexel.w;
  vec4 q=uShadowMat[c]*vec4(p+n*tx*(1.2+2.2*(1.-ndl)),1.);
  vec2 o=vec2(float(c&1),float(c>>1))*.5; vec2 lo=o+.003,hi=o+.497;
  float a=dcIGN(gl_FragCoord.xy)*6.2832,r=c==0?1.6:1.15,s=0.; float ca=cos(a),sa=sin(a); mat2 R=mat2(ca,sa,-sa,ca); float px=${(1 / 4096).toFixed(8)};
  const vec2 K[6]=vec2[6](vec2(.35,.1),vec2(-.45,.42),vec2(.1,-.72),vec2(-.7,-.35),vec2(.8,-.5),vec2(.45,.85));
  for(int i=0;i<6;i++){vec2 t=clamp(q.xy+R*K[i]*r*px*1.5,lo,hi);s+=texture(uShadowMap,vec3(t,q.z));}
  return s/6.;}
float dcShadow(vec3 n){
  if(uShadowOn<.5||uSunDir.y<-.02)return uSunDir.y<-.02?0.:1.;
  float d=distance(vWp,uCamPos); if(d>uShadowSplit.w)return 1.;
  float ndl=max(dot(n,uSunDir),0.); int c=d<uShadowSplit.x?0:d<uShadowSplit.y?1:d<uShadowSplit.z?2:3;
  float e=c==0?uShadowSplit.x:c==1?uShadowSplit.y:c==2?uShadowSplit.z:uShadowSplit.w; float f=smoothstep(e*.88,e,d);
  float s=dcCascade(c,vWp,n,ndl); if(f>0.){s=mix(s,c<3?dcCascade(c+1,vWp,n,ndl):1.,f);} return s;}
/* light from street lamps: rgb map in xz around the camera, fades with height above ground */
vec3 dcLamp(vec3 p,vec3 n){ if(uNight<.01)return vec3(0.); vec2 t=(p.xz-uLampRect.xy)*uLampRect.w; if(min(t.x,t.y)<0.||max(t.x,t.y)>1.)return vec3(0.);
  vec4 l=texture(uLampMap,t); float h=max(p.y-l.a,0.); float up=.55+.45*n.y; return l.rgb*uNight*exp(-h*.16)*mix(1.,up,step(h,2.)); }
vec3 dcFog(vec3 c,vec3 p){vec3 v=p-uCamPos;float d=length(v);v/=max(d,1e-3);float hf=exp(-max(mix(uCamPos.y,p.y,.5),0.)*.0022);
  float f=1.-exp(-d*uFogDensity*hf*(1.+.6*d*uFogDensity));float s=pow(max(dot(v,uSunDir),0.),6.);return mix(c,mix(uFogColor,uFogSun,s*.55),clamp(f,0.,1.));}
/* bump from a height function value h (metres) */
vec3 dcBump(vec3 N,vec3 p,float h){vec3 dx=dFdx(p),dy=dFdy(p);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);return normalize(max(abs(det),1e-9)*N-g);}
struct Surf{vec3 albedo;float rough;float metal;float h;float ao;vec3 emit;float sun;vec3 n;vec3 dn;}; /* sun: extra sun visibility 0..1; n: non-zero replaces the shading normal (world); dn: added to the normal after bump (world), from textures */
${TEXGLSL}
${SURFACES}
`;
const L = THREE.ShaderChunk;
L.lights_fragment_begin = L.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#ifdef DC_LIT\nif( s.sun > .004 ) directLight.color *= s.sun * dcShadow( normalize( vWnrm ) ); else directLight.color = vec3( 0. );\n#endif\n');

/**
 * patch(material, { vertexPars, vertex, fragmentPars, surface, uniforms, key, instancedColor })
 *  vertexPars   GLSL declarations for the vertex stage
 *  vertex       GLSL run after `transformed` and `objectNormal` exist (local space). You may modify both.
 *  fragmentPars GLSL declarations for the fragment stage
 *  surface      GLSL that edits `Surf s` (albedo/rough/metal/h/ao/emit). In scope: vWp world pos, N geometric world normal, V view dir (towards camera).
 *               Final colour, bump from s.h, shadows, lamps, fog and wetness are applied for you.
 */
export function patch(mat, o = {}) {
  mat.fog = false;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, G, o.uniforms || {});
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWp;varying vec3 vWnrm;uniform float uTime,uNight,uSeason;uniform vec3 uCamPos;\n${o.vertexPars || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvec3 transformed=vec3(position);\n${o.vertex || ''}`)
      .replace('#include <begin_vertex>', '')
      .replace('#include <project_vertex>', `#include <project_vertex>
        {vec4 w=vec4(transformed,1.);vec3 nn=objectNormal;
        #ifdef USE_INSTANCING
          w=instanceMatrix*w;nn=mat3(instanceMatrix)*nn;
        #endif
        vWp=(modelMatrix*w).xyz;vWnrm=normalize(mat3(modelMatrix)*nn);}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWnrm;\n${COMMON}\n${o.fragmentPars || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 N=normalize(vWnrm); if(!gl_FrontFacing)N=-N; vec3 V=normalize(uCamPos-vWp);
        Surf s; s.albedo=diffuseColor.rgb; s.rough=roughnessFactor; s.metal=metalnessFactor; s.h=0.; s.ao=1.; s.emit=vec3(0.); s.sun=1.; s.n=vec3(0.); s.dn=vec3(0.);
        ${o.surface || ''}
        if(uWet>.01){ float w=uWet*smoothstep(.5,.95,N.y),q=w*smoothstep(.985,1.,N.y)*step(s.albedo.g,s.albedo.r*1.12)*smoothstep(.54,.62,texture(uNoise,vWp.xz*.037).g*.7+texture(uNoise,vWp.xz*.31).g*.3); s.albedo*=1.-.35*w-.2*q; s.rough=mix(s.rough,.12,w*.8); s.rough=mix(s.rough,.045,q); s.h*=1.-q; }
        if(uSnow>.01){ float n=texture(uNoise,vWp.xz*.021).g*.6+texture(uNoise,vWp.xz*.17).g*.4,w=smoothstep(.62,.93,N.y)*smoothstep(1.02-uSnow,1.32-uSnow,n+.42); s.albedo=mix(s.albedo,vec3(.70,.74,.80),w); s.rough=mix(s.rough,.85,w); s.metal*=1.-w; }
        {float al=max(s.albedo.r,max(s.albedo.g,s.albedo.b));s.albedo/=1.+.55*max(al-.42,0.);} diffuseColor.rgb=s.albedo; roughnessFactor=clamp(s.rough,.04,1.); metalnessFactor=s.metal;
        vec3 Nb=dot(s.n,s.n)>.25?normalize(s.n):dcBump(N,vWp,s.h); Nb=normalize(Nb+s.dn); normal=normalize((viewMatrix*vec4(Nb,0.)).xyz);
        totalEmissiveRadiance+=s.emit+s.albedo*dcLamp(vWp,Nb);`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(uNight>.01)reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(mix(40.,.3,uNight)));/* the moon must not blaze in windows and water as the sun does */')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=s.ao;reflectedLight.indirectSpecular*=s.ao;')
      .replace('#include <opaque_fragment>', 'outgoingLight=dcFog(outgoingLight,vWp);outgoingLight*=1.+dcIGN(gl_FragCoord.xy)*vec3(.0115,.0115,.023);/* hides the steps of the 11-bit float target */\n#include <opaque_fragment>');
  };
  const k = o.key || 'dc' + (patch.n = (patch.n || 0) + 1);
  mat.customProgramCacheKey = () => k;
  return mat;
}
