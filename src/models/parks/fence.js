// Fences, gates, court nets and walls. A fence is a row of spans from post to post. Each span is one see-through panel whose pattern is worked out in the shader as the share of every
// pixel that wire covers: fine mesh stays mesh close up and turns to an even haze far away, without shimmer. Near the camera real posts, rails and pickets stand in it.
import * as THREE from 'three';
import { patch } from '../../core/shading.js';
/** span kinds, as pipeline/parks.py writes them. +32: chain link hung with a windscreen */
export const F = { chainlink: 0, iron: 1, picket: 2, post_rail: 3, wire: 4, boards: 5, cable: 6, tennis: 7, volley: 8, stone: 16, brick: 17, concrete: 18, screen: 32 };
export const PICKETS = 20, SLATS = 16; // per span, in the panel and in the solid parts alike
/** parts keep their thickness however long and high a span is: position = place on the unit panel, off = metres added to it */
class Parts {
  constructor() { this.P = []; this.O = []; this.N = []; this.I = []; }
  v(p, o, n) { this.P.push(...p); this.O.push(...o); this.N.push(...n); return this.P.length / 3 - 1; }
  quad(q, n) { const a = q.map(([p, o]) => this.v(p, o, n)); this.I.push(a[0], a[1], a[2], a[0], a[2], a[3]); return this; }
  /** box from u0 to u1 along, v0 to v1 up, each [share, metres], z0..z1 deep */
  box(u0, u1, v0, v1, z0, z1, skip = '') {
    const c = (u, v, z) => [[u[0], v[0], 0], [u[1], v[1], z]], s = f => !skip.includes(f);
    if (s('f')) this.quad([c(u0, v0, z1), c(u1, v0, z1), c(u1, v1, z1), c(u0, v1, z1)], [0, 0, 1]); if (s('b')) this.quad([c(u1, v0, z0), c(u0, v0, z0), c(u0, v1, z0), c(u1, v1, z0)], [0, 0, -1]);
    if (s('u')) this.quad([c(u0, v1, z1), c(u1, v1, z1), c(u1, v1, z0), c(u0, v1, z0)], [0, 1, 0]); if (s('l')) this.quad([c(u0, v0, z0), c(u0, v0, z1), c(u0, v1, z1), c(u0, v1, z0)], [-1, 0, 0]); if (s('r')) this.quad([c(u1, v0, z1), c(u1, v0, z0), c(u1, v1, z0), c(u1, v1, z1)], [1, 0, 0]); return this;
  }
  /** round post at u, or round rail at v along the whole span */
  tube(at, r, n, a, b, rail) {
    const row = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); row.push(rail ? [this.v([a[0], at[0], 0], [a[1], at[1] + s * r, c * r], [0, s, c]), this.v([b[0], at[0], 0], [b[1], at[1] + s * r, c * r], [0, s, c])] : [this.v([at[0], a[0], 0], [at[1] + s * r, a[1], c * r], [s, 0, c]), this.v([at[0], b[0], 0], [at[1] + s * r, b[1], c * r], [s, 0, c])]); }
    for (let i = 0; i < n; i++) { const [p, q] = row[i], [r2, s2] = row[i + 1]; if (rail) this.I.push(p, q, s2, p, s2, r2); else this.I.push(p, r2, s2, p, s2, q); } if (!rail) { const t = this.v([at[0], b[0], 0], [at[1], b[1] + r * .5, 0], [0, 1, 0]); for (let i = 0; i < n; i++) this.I.push(row[i][1], row[i + 1][1], t); } return this;
  }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('off', new THREE.Float32BufferAttribute(this.O, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setIndex(this.I); return g; }
}
const S0 = [0, 0], S1 = [1, 0];
/** the solid parts drawn near the camera: a panel per kind (without posts), posts and gate frames */
export function solids() {
  const g = {}, mk = (n, f) => { const p = new Parts(); f(p); g[n] = p.done(); };
  mk('chainlink', p => p.tube([1, -.02], .021, 5, S0, S1, true)); mk('wire', p => p.tube([1, -.02], .021, 5, S0, S1, true).tube([0, .08], .012, 4, S0, S1, true)); mk('cable', p => p.box(S0, S1, [1, -.05], [1, 0], -.03, .03, 'lr'));
  mk('iron', p => { for (const v of [[[0, .1], [0, .135]], [[1, -.165], [1, -.13]]]) p.box(S0, S1, ...v, -.018, .018, 'lr'); for (let i = 0; i < PICKETS; i++) { const u = (i + .5) / PICKETS; p.box([u, -.0095], [u, .0095], [0, .05], [1, -.03], -.0095, .0095, 'u'); const a = p.v([u, 1, 0], [0, .015, 0], [0, 1, 0]), q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, z]) => p.v([u, 1, 0], [x * .014, -.03, z * .014], [x, .4, z])); for (let k = 0; k < 4; k++) p.I.push(q[k], q[(k + 1) % 4], a); } });
  mk('picket', p => { for (const v of [.22, .78]) p.box(S0, S1, [v, -.04], [v, .04], -.045, -.01, 'lr'); for (let i = 0; i < SLATS; i++) { const u = (i + .5) / SLATS; p.box([u, -.044], [u, .044], [0, .05], [1, 0], -.01, .012); } });
  mk('post_rail', p => { for (const v of [.3, .62, .92]) p.box(S0, S1, [v, -.06], [v, .06], -.022, .022, 'lr'); });
  mk('boards', p => { for (let i = 0; i < SLATS; i++) p.box([i / SLATS, .004], [(i + 1) / SLATS, -.004], [0, .04], [1, 0], i % 2 ? -.012 : -.02, i % 2 ? .02 : .012, 'lr'); });
  mk('postR', p => p.tube([0, 0], .032, 7, [0, -.4], [1, .03])); mk('postS', p => p.box([0, -.032], [0, .032], [0, -.4], [1, .04], -.032, .032).box([0, -.042], [0, .042], [1, .04], [1, .06], -.042, .042)); mk('postW', p => p.box([0, -.055], [0, .055], [0, -.4], [1, .05], -.055, .055));
  mk('frame', p => { p.box(S0, [0, .04], S0, S1, -.02, .02).box([1, -.04], S1, S0, S1, -.02, .02).box([0, .04], [1, -.04], S0, [0, .04], -.02, .02, 'lr').box([0, .04], [1, -.04], [1, -.04], S1, -.02, .02, 'lr').box([1, -.16], [1, -.05], [0, 1.0], [0, 1.05], -.05, .05); });
  mk('wall', p => { p.box([0, -.1], [1, .1], [0, -.6], [1, -.07], -.5, .5, 'u'); p.box([0, -.13], [1, .13], [1, -.07], [1, 0], -.53, .53); }); g.wall.attributes.off.array.forEach((v, i, a) => { if (i % 3 === 2 && Math.abs(v) >= .5) { g.wall.attributes.position.array[i] = Math.sign(v) * .5; a[i] = Math.abs(v) > .51 ? Math.sign(v) * .035 : 0; } }); return g;
}
// L = length, height and depth of the span out of its matrix: works in the picture and in the shadow alike
const FIT = 'vec3 dcL=vec3(length(instanceMatrix[0].xyz),instanceMatrix[1].y,length(instanceMatrix[2].xyz));transformed=position+off/max(dcL,vec3(.001));';
export const shadowMat = () => new THREE.ShaderMaterial({ vertexShader: `attribute vec3 off;void main(){vec3 transformed;${FIT}gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(transformed,1.);}`, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
export function fenceMaterials() {
  const solid = patch(new THREE.MeshStandardMaterial({ roughness: .55 }), { key: 'parkfence', vertexPars: 'attribute vec3 off;attribute vec4 iB;varying vec4 vB;varying float vHt;', vertex: `${FIT}objectNormal/=max(dcL,vec3(.001));vB=vec4(pow(iB.rgb,vec3(2.2)),iB.a);vHt=transformed.y*dcL.y;`, fragmentPars: 'varying vec4 vB;varying float vHt;',
    surface: 'float n=dcN(vWp.xz*1.3+vWp.y*.7).g;s.albedo=vB.rgb*(.82+.36*n);s.metal=vB.a;s.rough=mix(.75,.5,vB.a)+.2*(n-.5);s.albedo=mix(s.albedo,vec3(.13,.11,.09),.45*smoothstep(.25,.0,vHt+.2*(n-.5)));s.ao=.65+.35*smoothstep(0.,.15,vHt);' });
  const wall = patch(new THREE.MeshStandardMaterial({ roughness: .9 }), { key: 'parkwall', vertexPars: 'attribute vec3 off;attribute vec4 iB;varying vec4 vB;varying float vHt;varying vec2 vT;', vertex: `${FIT}objectNormal/=max(dcL,vec3(.001));vB=vec4(pow(iB.rgb,vec3(2.2)),iB.a);vHt=transformed.y*dcL.y;vT=normalize(instanceMatrix[0].xz);`, fragmentPars: 'varying vec4 vB;varying float vHt;varying vec2 vT;',
    surface: 'int id=vB.a>.5?4:vB.a>.25?6:2;s.albedo=vB.rgb;vec2 uv=N.y>.6?vec2(dot(vWp.xz,vT),dot(vWp.xz,vec2(-vT.y,vT.x))):abs(dot(N.xz,vT))>.7?vec2(dot(vWp.xz,vec2(-vT.y,vT.x)),vHt):vec2(dot(vWp.xz,vT),vHt);dcSurf(id==4&&N.y>.6?6:id,uv,vWp,N,V,s);' });
  const net = patch(new THREE.MeshStandardMaterial({ roughness: .6, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { key: 'parknet', uniforms: { uFenceR: net_R }, vertexPars: 'attribute vec4 iA;attribute vec4 iB;varying vec2 vQ;flat varying vec4 vA;varying vec4 vB;', vertex: 'vQ=position.xy;vA=iA;vB=vec4(pow(iB.rgb,vec3(2.2)),iB.a);', fragmentPars: PATTERN + 'flat varying vec4 vA;varying vec4 vB;varying vec2 vQ;uniform float uFenceR;', surface: PANEL });
  return { solid, wall, net };
}
export const net_R = { value: 420 };
/** ln: share of a pixel p wide covered by a line w wide at distance d. rep: the same for lines repeated every t metres, fading to their mean when a pixel spans several */
export const PATTERN = /* glsl */`
float ln(float d,float w,float p){float m=max(w,p);return clamp((m*.5-abs(d))/p+.5,0.,1.)*w/m;}
float rep(float x,float t,float w,float p){float d=abs(fract(x/t+.5)-.5)*t;return mix(ln(d,w,p),w/t,smoothstep(.30,.75,p/t));}
float both(float a,float b){return a+b-a*b;}
`;
const PANEL = /* glsl */`
float L=vA.x,h=vA.y,u=vQ.x*L,v=vQ.y*h,pu=max(fwidth(u),1e-5),pv=max(fwidth(v),1e-5),a=0.;int kd=int(vA.z+.5),fl=int(vA.w+.5);bool scr=kd>=32;if(scr)kd-=32;vec3 c=vB.rgb;s.metal=.55;s.rough=.5;
float post=0.;if((fl&4)==0){post=ln(u,.064,pu);if((fl&2)!=0)post=max(post,ln(u-L,.064,pu));}else post=max(max(ln(u-.02,.04,pu),ln(u-L+.02,.04,pu)),max(ln(v-.02,.04,pv),ln(v-h+.02,.04,pv)));
if(kd==0){vec2 q=vec2(u+v,u-v)*.70711;vec2 pq=max(fwidth(q),vec2(1e-5));a=both(rep(q.x,.0381,.0032,pq.x),rep(q.y,.0381,.0032,pq.y));
  if(scr){float in_=step(.08,v)*step(v,h-.10);a=mix(a,.95,in_);c=mix(vec3(.36,.38,.38),c*(.85+.3*dcN(vWp.xz*.7+v*.6).g),in_);s.metal*=1.-in_;s.rough=mix(s.rough,.95,in_);}
  a=max(a,max(ln(v-h+.02,.042,pv),ln(v-.05,.004,pv)));}
else if(kd==1){float t=L/20.;a=rep(u-t*.5,t,.019,pu)*step(.05,v);a=max(a,max(ln(v-.117,.035,pv),ln(v-h+.147,.035,pv)));s.metal=.25;}
else if(kd==2){float t=L/16.;a=rep(u-t*.5,t,.088,pu)*step(.05,v);a=max(a,max(ln(v-h*.22,.08,pv),ln(v-h*.78,.08,pv)));s.metal=0.;s.rough=.8;}
else if(kd==3){a=max(max(ln(v-h*.3,.12,pv),ln(v-h*.62,.12,pv)),ln(v-h*.92,.12,pv));s.metal=0.;s.rough=.9;}
else if(kd==4){a=both(rep(u,.0508,.003,pu),rep(v,.1016,.003,pv));a=max(a,max(ln(v-h+.02,.042,pv),ln(v-.08,.024,pv)));}
else if(kd==5){float t=L/16.;a=1.;float g=rep(u,t,.010,pu);c*=(1.-.8*g)*(.8+.4*dcHash1(floor(u/t)+floor(vWp.x)));s.metal=0.;s.rough=.9;a=step(.04,v);}
else if(kd==6){a=rep(v-.1,.11,.006,pv)*step(.05,v);a=max(a,ln(v-h+.025,.05,pv));}
else if(kd==7){float e=abs(vQ.x*2.-1.),top=h-.085*(1.-e*e);a=both(rep(u,.045,.0032,pu),rep(v,.045,.0032,pv));float b=clamp((v-(top-.065))/pv+.5,0.,1.);c=mix(c,vec3(.78),b);a=mix(a,1.,b);float st=ln(u-L*.5,.05,pu);a=max(a,st);c=mix(c,vec3(.78),st);a*=clamp((top-v)/pv+.5,0.,1.)*smoothstep(.0,.05,v);post=0.;s.metal=0.;s.rough=.9;}
else {float lo=h-1.;a=both(rep(u,.10,.0035,pu),rep(v-lo,.10,.0035,pv));float b=max(ln(v-h+.035,.07,pv),ln(v-lo-.03,.05,pv));c=mix(c,vec3(.8),b);a=max(a,b)*clamp((v-lo)/pv+.5,0.,1.);post=0.;s.metal=0.;s.rough=.9;}
a=max(a,post);if(scr&&post>.5)c=vec3(.36,.38,.38);float d=length(uCamPos-vWp);a*=1.-smoothstep(uFenceR*.75,uFenceR,d);if(a<.004)discard;s.albedo=c;diffuseColor.a=a;`;
