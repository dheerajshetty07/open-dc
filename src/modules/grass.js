// Standing grass round the camera, fallen leaves, petals, clover heads and dandelions. All geometry is placed in the vertex shader from the ground map
// (src/modules/ground.js: uGA what the ground is, uGH its height) and coloured by the same turf function as the lawn below, so blades melt into it.
import * as THREE from 'three';
import { patch, G } from '../core/shading.js';
import { GM, TURF } from './ground.js';
const CELL = 1.5, DMAX = 620, N0 = Math.round(DMAX * CELL * CELL); // blades per square metre next to the camera, per cell
const RND = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
const HEAD = /* glsl */`
attribute vec2 iC;attribute vec4 aB;uniform sampler2D uNoise;uniform float uSnow;uniform vec4 uGrass;/* reach, density, 1/tan pixel, wind */
varying vec3 vGc;varying vec3 vGn;
float gh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
${TURF}
/* true position of a scattered item: every cell shuffles the same list differently */
vec2 gPlace(float h){return iC+fract(aB.xy+vec2(h,fract(h*7.13)))*${CELL.toFixed(1)};}
const vec3 GONE=vec3(0.,-9e6,0.);
`;
const BLADE = /* glsl */`
  float ch=gh(iC+.37);vec2 q=gPlace(ch);vec3 o=vec3(q.x,uCamPos.y,q.y);float d=distance(q,uCamPos.xz),dn=min(1.,pow(5./max(d,5.),1.55))*(1.-smoothstep(uGrass.x*.72,uGrass.x,d))*uGrass.y;
  float r=aB.z,grow=smoothstep(dn,dn*.72-.0001,r);transformed=GONE;vGc=vec3(0.);vGn=vec3(0.,1.,0.);
  if(grow>.0){ vec2 gq=(q-uGR.xy)*uGR.z;vec4 e=textureLod(uGA,gq+gRag(q)*uGR.z*(1.-smoothstep(.38,.48,max(abs(gq.x-.5),abs(gq.y-.5)))),0.);
    if(e.r>.5&&min(gq.x,gq.y)>0.&&max(gq.x,gq.y)<1.){
      vec4 near=textureLod(uGA,gq,3.);float h1=aB.w,h2=fract(aB.w*37.7+ch),h3=fract(aB.w*91.3+ch*3.);vec3 can=gCan(q),mac=gMac(q);float bare,sh=clamp(max(can.r,can.g*.6),0.,1.);
      vec3 c=gTurf(q,mac,sh,0.,bare);float n5=gN(q*.51+.13).g,n4=gN(q*1.31).g;
      bare=max(bare,smoothstep(.30,.75,near.a*1.15+(n4-.5)*.8));c=mix(c,c*1.12+vec3(.012,.008,.002),smoothstep(.02,.22,near.g)*smoothstep(3.,12.,d));bare=max(bare,smoothstep(.20,.62,near.g+(n4-.5)*.45+(n5-.5)*.3)*.85);bare=max(bare,smoothstep(.62,.95,sh+(n5-.5)*.9)*.55);
      if(h3>bare*1.25&&fract(h3*17.7+h1)<.38+.75*gTuft(q)){
        float edge=smoothstep(.93,.6,near.r)*(1.-near.g*2.);                                        /* the mower misses the last hand's breadth beside kerbs and walls */
        float tuft=gTuft(q);
        float H=(.038+.034*h2)*(.62+.62*tuft+.8*max(edge,0.)*n4*(1.-smoothstep(6.,16.,d)))*(1.-.45*bare)*gSeason(vec3(.80),vec3(1.1),vec3(1.),vec3(.95)).x*grow; H*=1.-smoothstep(.15,.75,uSnow)*.85; H*=1.-.50*smoothstep(7.,uGrass.x*.6,d);
        float a=h1*6.2832+ch*9.,t=position.y;vec2 dir=vec2(cos(a),sin(a));vec3 view=normalize(vec3(uCamPos.x-q.x,0.,uCamPos.z-q.y));vec2 side=normalize(mix(vec2(-dir.y,dir.x),vec2(-view.z,view.x),.55));
        float gust=gN(q*.021+uTime*vec2(.035,.022)).g,sw=(sin(uTime*(2.3+h2)+h1*6.28+q.x*.8)*.35+.4)*smoothstep(.35,.75,gust);
        float lean=(.25+.75*h3)*H*.95;vec2 bend=dir*lean*t*t+vec2(.72,.35)*sw*.020*t*t*uGrass.w;
        float w=max(.0021+.0012*h2,d*uGrass.z*.62)*(1.-t*.55*step(t,.99))*step(t,.99);
        float y=textureLod(uGH,gq,0.).r;
        transformed=vec3(q.x+bend.x+side.x*position.x*w,y-.008+H*t*(1.-.18*h3),q.y+bend.y+side.y*position.x*w);
        float far=smoothstep(3.,uGrass.x*.8,d);vec3 dryc=vec3(.36,.29,.14);
        c*=mix(vec3(1.),mix(vec3(.72,.80,.70),vec3(1.32,1.22,1.05),h2),1.-.85*far); c=mix(c,dryc,step(.90-.16*mac.g,h3)*.75*(1.-.8*far));
        c*=mix(mix(.36,1.42,t),mix(.94,1.16,t),far);
        float back=pow(max(dot(-normalize(uCamPos-transformed),uSunG),0.),3.); c*=mix(vec3(1.),vec3(1.55,1.75,.9),back*t*.8);
        c*=1.+gMow(q,view.xz)*.15*smoothstep(4.,18.,d);
        vGc=mix(c,vec3(.70,.74,.80),smoothstep(.3,1.,uSnow)*t*.7);float tl=clamp(uSunG.y*1.5,.10,1.)*(1.-smoothstep(2.,uGrass.x*.45,d));vGn=normalize(vec3(dir.x*.42*tl,1.,dir.y*.42*tl)+vec3(side.x,0.,side.y)*position.x*.22*tl);
      }}}
  objectNormal=vGn;`;
const LITTER = /* glsl */`
  float ch=gh(iC+.71);vec2 q=gPlace(ch);float d=distance(q,uCamPos.xz);transformed=GONE;vGc=vec3(0.);vGn=vec3(0.,1.,0.);vQ=vec4(0.);float reach=uGrass.x*.72,fade=1.-smoothstep(reach*.6,reach,d);
  if(d<reach){ vec2 gq=(q-uGR.xy)*uGR.z;vec4 e=textureLod(uGA,gq,0.);vec3 can=gCan(q);float h1=aB.w,h2=fract(aB.w*37.7+ch),h3=fract(aB.w*91.3+ch*3.),y=textureLod(uGH,gq,0.).r;bool turf=e.r>.5,road=e.r+e.g+e.b<.3;
    float k=0.,size=.0,lift=.0,tilt=.0;vec3 c=vec3(0.);
    if(aB.z<1.){ /* leaves or petals */
      float cl=gN(q*.37+.2).g*.6+gN(q*1.7).g*.4,gut=smoothstep(.10,.5,textureLod(uGA,gq,3.4).b);
      if(uSeason>.5&&uSeason<1.5){ float s=can.g*smoothstep(.25,.75,cl+can.g*.3)*(road?.25:1.);k=step(aB.z,s*1.1)*2.;size=.060;lift=turf?.030:.004;tilt=turf?.5:.12;c=vec3(.84,.64,.67);}
      else { float au=uSeason>2.5?1.:uSeason<.5?.14:.02,s=can.r*au*(road?.06+.8*gut:turf?1.:.55);s*=smoothstep(.18,.72,cl+s*.35)*1.15;k=step(aB.z*aB.z,s*s*.85)*step(aB.z,s);size=.030+.034*h2;lift=turf?.022+.02*h3:.006;tilt=turf?.75:.42;
        vec3 yl=vec3(.52,.315,.050),rd=vec3(.40,.085,.026),br=vec3(.21,.115,.050);float m=clamp(can.b+(h3-.5)*.9,0.,1.);c=mix(yl,rd,m);c=mix(c,br,step(.68,fract(h1*13.7))*.85);if(uSeason<.5||(uSeason>1.5&&uSeason<2.5))c=br;c*=.7+.6*h2;}
    } else if(turf){ /* small flowers in patches */
      float pt=smoothstep(.56,.70,gN(q*.047+.61).g*.6+gN(q*.41).g*.4),dd=smoothstep(.50,.66,gN(q*.033+.17).g*.7+gN(q*.23+.5).g*.3)*(1.-can.r*.8);bool clov=aB.z>2.;
      float s=clov?pt*gSeason(vec3(0.),vec3(.12),vec3(.55),vec3(.08)).x:dd*gSeason(vec3(0.),vec3(.45),vec3(.10),vec3(.05)).x;k=step(fract(aB.z),s)*(clov?4.:3.);size=clov?.0065+.003*h2:.013+.006*h2;lift=.050+.026*h3;tilt=.25;c=clov?vec3(.74,.70,.64):vec3(.86,.60,.012);if(!clov&&h2>.86){c=vec3(.62,.62,.60);k=4.;size*=1.1;}
      size=max(size,d*uGrass.z*.6);
    }
    if(k>.5&&uSnow<.35){ size*=mix(.4,1.,fade); float a=h1*6.2832+ch*5.;vec2 u=position.xy;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 p=R*(u*size);vec2 ax=vec2(cos(a*3.1),sin(a*3.1));float tl=dot(p,ax)*tilt;
      float curl=k<1.5?abs(u.x)*size*.32*h2:0.;transformed=vec3(q.x+p.x,y+lift+tl+curl,q.y+p.y);vGn=normalize(vec3(-ax.x*tilt,1.,-ax.y*tilt)+vec3(R[0].x,0.,R[0].y)*u.x*-.35*float(k<1.5));vGc=c;vQ=vec4(u,k,h1);if(fade<=.02)transformed=GONE;}
  }
  objectNormal=vGn;`;
const LFRAG = /* glsl */`varying vec3 vGc;varying vec3 vGn;varying vec4 vQ;
void lf(inout Surf s){ vec2 u=vQ.xy;float k=vQ.z,h=vQ.w,r=length(u),a=atan(u.x,u.y);vec3 c=vGc;float e;
  if(k<1.5){ float t=fract(h*17.3); if(t<.42)e=.50+.30*abs(cos(a*2.5))+.10*abs(cos(a*7.5))+.12*cos(a); /* maple */ else if(t<.70){e=.86-.42*abs(sin(a))-.08*cos(a*9.)*abs(sin(a));} /* oak */ else e=.92/(1.+1.35*abs(sin(a)));
    if(r>e&&!(abs(u.x)<.045&&u.y<0.&&r<.98))discard; float v=min(abs(u.x),abs(abs(u.x)-abs(fract(u.y*2.6-.0)-.5)*.9)); c*=.80+.34*smoothstep(.0,.07,v); c*=.86+.28*r; }
  else if(k<2.5){ float m=0.;for(int i=0;i<5;i++){float f=float(i)+h*9.;vec2 q=u-vec2(sin(f*2.4),cos(f*2.4))*(.22+.6*fract(f*.618));float b=f*4.1;q=mat2(cos(b),sin(b),-sin(b),cos(b))*q;m=max(m,step(length(q*vec2(1.,1.5)),.17)*(.82+.18*fract(f*.37)));}if(m<.1)discard;c*=m; }
  else if(k<3.5){ if(r>.86+.10*cos(a*17.))discard; c*=mix(vec3(.80,.55,.5),vec3(1.12),smoothstep(.05,.55,r))*(.86+.14*cos(a*17.+r*9.)); }
  else { if(r>.80+.12*cos(a*11.))discard; c*=.62+.5*fract(a*1.75+r*2.); c=mix(c,vec3(.45,.36,.30),(1.-smoothstep(.1,.45,r))*.5); }
  s.albedo=c;s.n=normalize(vGn);if(dot(s.n,vec3(0.,1.,0.))<0.)s.n=-s.n;s.rough=.72; }`;
export default {
  name: 'grass',
  init(app) {
    this.app = app; const U = this.U = { ...GM, uGrass: { value: new THREE.Vector4(36, 1, .001, 1) }, uSunG: G.uSunDir };
    const root = this.root = new THREE.Group(); root.name = 'grass'; app.scene.add(root);
    // one list of blades, sorted by rank: the far levels are shorter prefixes of the near one, so a level change moves nothing
    const R = RND(77), list = new Float32Array(N0 * 4); for (let i = 0; i < N0; i++) { list[i * 4] = R(); list[i * 4 + 1] = R(); list[i * 4 + 2] = (i + .5) / N0; list[i * 4 + 3] = R(); }
    const blade = (n, seg) => { const V = seg === 2 ? [[-1, 0], [1, 0], [-1, .55], [1, .55], [0, 1]] : [[-1, 0], [1, 0], [0, 1]], I = seg === 2 ? [0, 1, 2, 2, 1, 3, 2, 3, 4] : [0, 1, 2], nv = V.length, p = new Float32Array(n * nv * 3), b = new Float32Array(n * nv * 4), ix = new Uint32Array(n * I.length);
      for (let i = 0; i < n; i++) { for (let v = 0; v < nv; v++) { const o = i * nv + v; p[o * 3] = V[v][0]; p[o * 3 + 1] = V[v][1]; b.set(list.subarray(i * 4, i * 4 + 4), o * 4); } for (let k = 0; k < I.length; k++) ix[i * I.length + k] = i * nv + I[k]; } return this.geo(p, b, ix); };
    const D = d => Math.min(1, Math.pow(5 / Math.max(d, 5), 1.55)), sun = 'uniform vec3 uSunG;';
    this.bm = patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, depthWrite: false }), { key: 'grassblade', uniforms: U, vertexPars: sun + HEAD, vertex: BLADE, fragmentPars: 'varying vec3 vGc;varying vec3 vGn;', surface: 's.albedo=vGc;s.n=normalize(vGn);s.rough=.80;if(uWet>.01){s.albedo.g=max(s.albedo.g,s.albedo.r*1.13);N.y=min(N.y,.66);}' });
    this.lods = [[0, 6.5, 2], [6.5, 11, 1], [11, 18, 1], [18, 99, 1]].map(([a, b, seg]) => ({ a, b, m: this.mesh(blade(Math.ceil(N0 * Math.min(1, D(Math.max(a - 1.1, 0)) + .004)), seg), this.bm) }));
    // leaves, petals and flowers
    const nl = 150, nf = 20, L = RND(5), n = nl + nf, p = new Float32Array(n * 12), b = new Float32Array(n * 16), ix = new Uint32Array(n * 6);
    for (let i = 0; i < n; i++) { const h = [L(), L(), i < nl ? (i + .5) / nl : (i & 1 ? 2 : 1) + (i - nl + .5) / nf * .98 + .01, L()]; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], v) => { p[(i * 4 + v) * 3] = x; p[(i * 4 + v) * 3 + 1] = y; b.set(h, (i * 4 + v) * 4); }); ix.set([0, 1, 2, 0, 2, 3].map(k => k + i * 4), i * 6); }
    this.lm = patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, depthWrite: false }), { key: 'groundlitter', uniforms: U, vertexPars: HEAD + 'varying vec4 vQ;', vertex: LITTER, fragmentPars: LFRAG, surface: 'lf(s);' }); this.litter = this.mesh(this.geo(p, b, ix), this.lm);
    // blades are drawn last and leave no depth, so the ambient occlusion pass sees the lawn under them instead of blackening every blade; far levels first
    this.lods.forEach((l, k) => { l.m.renderOrder = 990 - k; }); this.litter.renderOrder = 995; this.fr = new THREE.Frustum(); this.mx = new THREE.Matrix4(); this.sp = new THREE.Sphere(new THREE.Vector3(), 1.35);
  },
  geo(p, b, ix) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.length), 3)); g.setAttribute('aB', new THREE.BufferAttribute(b, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1)); const c = new THREE.InstancedBufferAttribute(new Float32Array(4000), 2); c.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iC', c); g.instanceCount = 0; return g; },
  mesh(g, m) { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; this.root.add(o); return o; },
  setSurface(v) { this.hide = !v; if (!v) this.root.visible = false; },
  update(dt, app) {
    if (this.hide || !app.byName.ground?.map || this.app.params.has('nograss')) { this.root.visible = false; return; }
    const cam = app.camera, p = this.p ||= new THREE.Vector3(); cam.getWorldPosition(p); const q = app.quality, y0 = app.terrainY(p.x, p.z), up = p.y - y0; if (up > 34) { this.root.visible = false; G_on(0); return; }
    this.root.visible = true; const tier = q.name, reach = (tier === 'low' ? 17 : tier === 'medium' ? 27 : tier === 'ultra' ? 40 : 35), px = 2 * Math.tan(cam.fov * Math.PI / 360) / app.renderer.domElement.height; this.U.uGrass.value.set(reach, tier === 'low' ? .4 : tier === 'medium' ? .7 : 1, px, 1); G_on(1);
    cam.updateMatrixWorld(); this.fr.setFromProjectionMatrix(this.mx.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const occ = app.byName.ground.map.occD, cn = this.lods.map(() => 0), arr = this.lods.map(l => l.m.geometry.attributes.iC.array), la = this.litter.geometry.attributes.iC.array; let ln = 0; const s = G.uSeason.value, leafy = s < .5 || s > 1.5 ? 1 : 2, i0 = Math.floor((p.x - reach) / CELL), i1 = Math.floor((p.x + reach) / CELL), j0 = Math.floor((p.z - reach) / CELL), j1 = Math.floor((p.z + reach) / CELL), flowers = s > .5;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i * CELL, z = j * CELL, cx = x + CELL / 2, cz = z + CELL / 2, d = Math.hypot(cx - p.x, cz - p.z); if (d > reach + 1) continue; let g = 255, lf = 255;
      if (occ) { const a = Math.floor((cx - occ.x) / CELL), b = Math.floor((cz - occ.z) / CELL); if (a >= 0 && b >= 0 && a < 64 && b < 64) { const o = (b * 64 + a) * 4; g = occ.d[o]; lf = occ.d[o + leafy]; } } if (g < 3 && lf < 6) continue;
      this.sp.center.set(cx, d < 12 ? app.terrainY(cx, cz) : y0 + (p.y - y0 > 3 ? 0 : 0) + (app.terrainY(cx, cz) - y0), cz); if (!this.fr.intersectsSphere(this.sp)) continue;
      if (g >= 3) for (let k = 0; k < this.lods.length; k++) if (d >= this.lods[k].a && d < this.lods[k].b && cn[k] < 1990) { arr[k][cn[k] * 2] = x; arr[k][cn[k]++ * 2 + 1] = z; break; }
      if (d < reach * .72 + 1 && (lf >= 6 || (flowers && g >= 3)) && ln < 1990) { la[ln * 2] = x; la[ln++ * 2 + 1] = z; } }
    this.lods.forEach((l, k) => set(l.m, cn[k])); set(this.litter, ln);
  },
};
const G_on = v => { GM.uGR.value.w = v; };
const set = (m, n) => { const a = m.geometry.attributes.iC; m.geometry.instanceCount = n; m.visible = n > 0; if (n) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 2); a.needsUpdate = true; } };
