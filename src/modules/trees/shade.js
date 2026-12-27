// Tree colours and shaders: leaves (single shoots and boughs), bark, impostors and their shadow passes. All lighting still goes through core/shading patch().
import * as THREE from 'three';
import { patch, G, COMMON } from '../../core/shading.js';
import { SPECIES } from './species.js';
import { CELL, CELLGLSL } from './atlas.js';
import { POSK } from './mesh.js';
export const NS = SPECIES.length;
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// four seasons of [three colours, share of leaves out, atlas cell], then bark [colour, kind]. Every tree sits somewhere along its three colours, single shoots stray around that.
// Autumn is late October in Washington: part of every row is still green, most are yellow-brown, a few have peaked.
const PAL = {
  elm: [[0, 0, 'ovate'], ['#8fa545 #9db04c #a9b358', .74, 'ovate'], ['#55762f #5f8033 #6b8a38', 1, 'ovate'], ['#5f7a34 #7f8439 #ad9444', .92, 'ovate'], ['#8d8273', 0]],
  oak: [['#7d5f40 #86653f #8a6a48', .04, 'oak'], ['#9aa44c #a8a552 #b0a05a', .70, 'oak'], ['#48692c #52732f #5e7c35', 1, 'oak'], ['#506c2f #6f6c36 #8a5533', .97, 'oak'], ['#7f766a', 0]],
  willowoak: [['#80683f #86703f #8a7446', .02, 'willow'], ['#93a848 #a0ae50 #aeb45c', .74, 'willow'], ['#4d702f #567833 #638339', 1, 'willow'], ['#557331 #78783a #9c8040', .95, 'willow'], ['#877d70', 0]],
  maple: [[0, 0, 'maple'], ['#a3834c #9d9a4c #93a94c', .70, 'maple'], ['#4b6e2e #557731 #628338', 1, 'maple'], ['#5c7833 #94803a #ab5230', .92, 'maple'], ['#7e776e', 0]],
  honeylocust: [[0, 0, 'leaflet'], ['#a9bb54 #b5c35e #c0c96c', .58, 'leaflet'], ['#64893a #6e9440 #7b9e48', 1, 'leaflet'], ['#7a913c #a89c40 #c6a344', .78, 'leaflet'], ['#74695d', 0]],
  ginkgo: [[0, 0, 'ginkgo'], ['#9bb650 #a8bf5a #b4c666', .74, 'ginkgo'], ['#5b8338 #668c3d #729644', 1, 'ginkgo'], ['#76903b #aea33e #d6b23f', .95, 'ginkgo'], ['#80776a', 0]],
  plane: [[0, 0, 'maple'], ['#9dab54 #a9b45e #b5bb6c', .62, 'maple'], ['#577a36 #61833b #6e8d43', 1, 'maple'], ['#647c39 #82803f #8a6a3e', .86, 'maple'], ['#cbc4b0', 1]],
  linden: [[0, 0, 'ovate'], ['#8aaa44 #97b24d #a4b957', .80, 'ovate'], ['#4a6f2e #547832 #618339', 1, 'ovate'], ['#5a7833 #85863a #af9242', .92, 'ovate'], ['#857d72', 0]],
  crape: [[0, 0, 'ovate'], ['#9a8648 #a0905a #a5965c', .5, 'ovate'], ['#cf4680 #de86ae #ecc0d4', 1, 'panicle'], ['#7a7a36 #b57234 #ae462e', .88, 'ovate'], ['#b8a28b', 2]],
  cherry: [[0, 0, 'ovate'], ['#f3cfda #f8dfe7 #fbecf0', 1, 'blossom'], ['#4f7434 #597d39 #668742', 1, 'ovate'], ['#6c7638 #a07a40 #a65436', .84, 'ovate'], ['#93857a', 3]],
  magnolia: [0, 0, 0, 0].map(() => ['#33552a #3a5d2e #446735', 1, 'glossy']).concat([['#807a70', 2]]),
  holly: [0, 0, 0, 0].map(() => ['#2f4d29 #36552c #3f5f33', 1, 'holly']).concat([['#8c877c', 2]]),
  conifer: [0, 0, 0, 0].map(() => ['#3a5537 #435f3e #4e6a47', 1, 'needle']).concat([['#7a6250', 4]]),
  zelkova: [[0, 0, 'ovate'], ['#8fa948 #9bb051 #a8b75c', .78, 'ovate'], ['#4c7030 #567934 #63843b', 1, 'ovate'], ['#617a35 #8a7f3b #9d5a36', .92, 'ovate'], ['#837c72', 2]],
  redbud: [[0, 0, 'ovate'], ['#b672a0 #c489ae #cf9cbc', .97, 'blossom'], ['#587f38 #62883e #6f9347', 1, 'ovate'], ['#788939 #b1993c #a6763b', .85, 'ovate'], ['#655a53', 0]],
  forest: [[0, 0, 'ovate'], ['#8fa64a #9aae52 #a8b65e', .76, 'ovate'], ['#466a2d #517431 #5d7e38', 1, 'ovate'], ['#527431 #787b39 #9a6d3e', .92, 'ovate'], ['#877f74', 0]],
  redwood: [[0, 0, 'needle'], ['#89a94e #94b058 #a0b964', .80, 'needle'], ['#4e7639 #587f3f #648948', 1, 'needle'], ['#587939 #7d793d #96613a', .93, 'needle'], ['#7d5a44', 4]],
};
const v4 = () => ({ value: Array.from({ length: NS }, () => new THREE.Vector4()) });
export const U = { uLeaf: { value: null }, uLeafN: { value: null }, uPalA: v4(), uPalB: v4(), uPalC: v4(), uBark: { value: SPECIES.map(k => { const b = PAL[k][4]; return new THREE.Vector4(...lin(b[0]), b[1]); }) }, uTwig: { value: .2 }, uBare: { value: 0 }, uHard: { value: 0 }, uLodA: { value: new THREE.Vector4(-2, -1, 36, 43) }, uLodM: { value: new THREE.Vector4(36, 43, 130, 150) }, uImpA: { value: null }, uImpN: { value: null }, uFarCut: { value: new THREE.Vector4(1, 9999, 0, 0) }, uSunDirT: G.uSunDir, uImpSun: G.uSunDir };
export function setSeason(s) { s = Math.round(s); U.uBare.value = s === 0 ? 1 : 0; U.uTwig.value = s === 0 ? .62 : .22; SPECIES.forEach((k, i) => { const [c, n, cell] = PAL[k][s], q = c ? c.split(' ') : ['#777777', '#777777', '#777777']; U.uPalA.value[i].set(...lin(q[0]), CELL[cell]); U.uPalB.value[i].set(...lin(q[1]), n); U.uPalC.value[i].set(...lin(q[2]), s === 3 ? .42 : .5); }); }
export const WIND = /* glsl */`
vec3 treeWind(vec3 p,float flex,float rnd,float leaf,vec2 at,float t){float ph=dot(at,vec2(.13,.17)),g=.55+.45*sin(t*.31+at.x*.021+at.y*.013);
 vec3 s=vec3(sin(t*1.1+ph)+.5*sin(t*2.3+ph*1.7),0.,cos(t*.9+ph*1.3)+.4*sin(t*2.0+ph))*flex*flex*.11*g;
 return p+s+leaf*vec3(sin(t*3.7+rnd*43.+p.y),.7*sin(t*4.3+rnd*71.+p.x),cos(t*3.1+rnd*29.+p.z))*.032*(.35+g)*flex;}`;
const PALGLSL = /* glsl */`uniform vec4 uPalA[${NS}],uPalB[${NS}],uPalC[${NS}],uBark[${NS}];
vec3 treePal(int sp,float h){h=clamp(h,0.,1.)*2.;return h<1.?mix(uPalA[sp].rgb,uPalB[sp].rgb,h):mix(uPalB[sp].rgb,uPalC[sp].rgb,h-1.);}
/* hue 0..1 along the three colours, tint 1 = white flowers, 2 = deep pink */
vec3 treeTone(int sp,float hue,float tint,float d){vec3 c=treePal(sp,hue+d);if(uPalA[sp].a==7.){if(tint==1.)c=vec3(.84,.84,.78);if(tint==2.)c=mix(c,vec3(.80,.36,.50),.7);}return c*(.88+.24*fract(hue*7.7+.13));}`;
const VPAR = /* glsl */`
attribute vec4 aUv;attribute vec4 aA;uniform float uTwig;${PALGLSL}${CELLGLSL.split('/* cutout')[0]}
/* returns kind: 0 bark, 1 leaf, .5 bare twigs, -1 hidden */
float treeKind(int sp,out vec2 uv){vec2 u=aUv.xy/1024.;if(aA.x<.5){uv=u;return 0.;}float r=aA.y,b=aA.w>.5?16.:0.;if(r<uPalB[sp].a){uv=leafCell(uPalA[sp].a+b,u);return 1.;}uv=leafCell(10.+b,u);return fract(r*7.13)<uTwig?.5:-1.;}
/* wood keeps the surveyed girth whatever the crown was scaled to */
vec3 treeWood(vec3 p,vec3 n,float k){float r=aUv.w*${POSK.toFixed(8)};return p+n*r*(k-1.)*(.45+.55*smoothstep(.03,.16,r));}
${WIND}`;
const LEAFPARS = /* glsl */`uniform sampler2D uLeaf,uLeafN;${'float' + CELLGLSL.split('float leafCut')[1].replace(/^/, ' leafCut')}
/* albedo of a leaf, petal or twig texel. lo/hi = the shoot's colour range, cell = atlas cell */
vec3 leafAlbedo(vec4 t,vec4 m,vec3 lo,vec3 hi,vec3 wood,float cell,float nat){vec3 q=t.rgb/max(t.a,.02);float pet=m.z/max(m.a,.02);vec3 c=mix(lo,hi,q.g);if(cell==7.||cell==11.)c=mix(nat<.5?vec3(.16,.13,.05):vec3(.075,.14,.032),c,smoothstep(.3,.9,pet));if(cell==7.)c=mix(c,vec3(.60,.27,.27),(1.-smoothstep(.0,.30,abs(pet-.5)))*step(q.g,.05)*.6);return mix(wood*.55,c,smoothstep(.2,.8,q.b))*q.r*1.62;}`;
const fadeGLSL = /* glsl */`{float ig=dcIGN(gl_FragCoord.xy);if(ig<vFade.x||ig>=vFade.y)discard;}`;
const LIGHTPARS = /* glsl */`float gSh=1.;
float treeTap(int c,vec3 p,int n){vec4 q=uShadowMat[c]*vec4(p,1.);vec2 o=vec2(float(c&1),float(c>>1))*.5,lo=o+.003,hi=o+.497;float a=dcIGN(gl_FragCoord.xy)*6.2832,s=0.;vec2 d=vec2(cos(a),sin(a))*${(1.5 / 4096).toFixed(7)};if(n==1)return texture(uShadowMap,vec3(clamp(q.xy,lo,hi),q.z));s=texture(uShadowMap,vec3(clamp(q.xy+d,lo,hi),q.z))+texture(uShadowMap,vec3(clamp(q.xy-d,lo,hi),q.z))+texture(uShadowMap,vec3(clamp(q.xy+vec2(-d.y,d.x)*.5,lo,hi),q.z));return s*.3333;}
/* sun visibility for foliage: a few taps, dithered between cascades */
float treeShadow(vec3 p){if(uShadowOn<.5||uSunDir.y<-.02)return uSunDir.y<-.02?0.:1.;float d=distance(p,uCamPos)*(1.+.12*dcIGN(gl_FragCoord.yx+11.));if(d>uShadowSplit.w)return 1.;return treeTap(d<uShadowSplit.x?0:d<uShadowSplit.y?1:d<uShadowSplit.z?2:3,p,3);}
/* sunlight that comes through a leaf seen from its shaded side: warmer and more saturated than the reflected light */
/* daylight that has bounced between leaves: greener and softer than the open sky */
vec3 leafSky(vec3 alb,float ao){return alb*(vec3(.80,.78,.62)+2.4*alb)*dot(uHorizon,vec3(.3,.5,.2))*(.22+.95*ao)*.95;}
vec3 leafGlow(vec3 alb,float through){return alb*(alb*2.0+vec3(.36,.34,.10))*directionalLights[0].color*gSh*through*.36;}`;
/** share the tree light model: one shadow lookup, no normal flip on cards, soft light through the leaves */
export function treePatch(mat, o) {
  patch(mat, { ...o, uniforms: { ...U, ...(o.uniforms || {}) }, fragmentPars: '//TREEPARS' }); const f = mat.onBeforeCompile, P = LIGHTPARS + o.fragmentPars; // our helpers need the light uniforms, so they are declared after them
  mat.onBeforeCompile = (sh, r) => { f(sh, r); sh.fragmentShader = sh.fragmentShader.replace('//TREEPARS', '').replace('if(!gl_FrontFacing)N=-N;', o.flip || '').replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('dcShadow( normalize( vWnrm ) )', 'gSh')).replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + P); };
  return mat;
}
const TEX = COMMON.includes('void dcTex('), DN = COMMON.includes('vec3 dn');
const BARK = /* glsl */`
/* bark by kind: 0 furrowed, 1 plane tree, 2 smooth, 3 cherry, 4 stringy conifer. u = metres around and along the limb */
vec3 barkAlbedo(vec4 bk,vec2 u,vec3 wp,out float h,out vec4 nn){vec3 c=bk.rgb;h=0.;nn=vec4(0.,0.,0.,1.);float k=bk.a,big=texture(uNoise,u*vec2(.21,.13)).g,mid=texture(uNoise,u*vec2(.8,.37)+.31).g;vec4 C=vec4(1.,1.,1.,.5);
 ${TEX ? 'if(k<.5||k>3.5)dcTex1(13,k<.5?u:u*vec2(1.3,.62),C,nn);else dcTex1(14,k<1.5?u*.8:k<2.5?u*vec2(.45,.6):u.yx*vec2(.5,1.),C,nn);' : ''}
 if(k<.5||k>3.5){${TEX ? 'c*=mix(vec3(1.),C.rgb,.72)*1.18;h=C.a*.02;' : 'float a=texture(uNoise,vec2(u.x*1.25,u.y*.22)).r,b=texture(uNoise,vec2(u.x*2.5,u.y*.6)+.3).g,r=smoothstep(.34,.66,a*.6+b*.5);c*=mix(.5,1.18,r);h=r*.02;'}c*=.80+.42*big;c=mix(c,c*vec3(.82,1.02,.74),smoothstep(.48,.74,mid)*.45);}
 else if(k<1.5){float a=texture(uNoise,u*vec2(.20,.12)).g,b=texture(uNoise,u*vec2(.52,.33)+.41).g,p=a*.55+b*.45;vec3 ol=vec3(.36,.36,.25),gr=vec3(.44,.40,.33);c=mix(ol,c,smoothstep(.41,.44,p));c=mix(c,gr,smoothstep(.565,.58,p));c*=.9+.2*texture(uNoise,u*3.).g;h=(smoothstep(.40,.43,p)+smoothstep(.585,.60,p))*.005;float lo=smoothstep(3.4,.3,u.y+b*1.5);c=mix(c,vec3(.24,.21,.165)*C.rgb,lo*.85);nn.xy*=lo;nn.w=mix(1.,nn.w,lo);}
 else if(k<2.5){c*=mix(vec3(1.),C.rgb,.35)*(.82+.36*big);c=mix(c,c*vec3(.80,.78,.68),smoothstep(.5,.62,mid)*.6);nn.xy*=.35;nn.w=mix(1.,nn.w,.4);h=mid*.004;}
 else{float l=smoothstep(.62,.72,texture(uNoise,vec2(u.x*.35,u.y*2.6)).r);c*=mix(vec3(1.),C.rgb,.7)*(.8+.4*big);c=mix(c,vec3(.34,.27,.22),l*.5);h=l*.005;}
 return c;}`;
const FLATV = 'varying vec2 vUv2;varying vec3 vLo,vHi;varying vec4 vK;flat varying vec4 vBk;flat varying float vCell;varying vec2 vFade;';
export function meshMaterial(lod) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }); m.alphaToCoverage = true;
  return treePatch(m, { key: 'tree' + lod, uniforms: { uLod: lod ? U.uLodM : U.uLodA },
    vertexPars: VPAR + 'attribute vec4 aInst;uniform vec4 uLod;' + FLATV,
    vertex: /* glsl */`transformed*=${POSK.toFixed(8)};int sp=int(aInst.w+.5);vec2 uv2;float kd=treeKind(sp,uv2),hue=fract(aInst.x),tint=floor(aInst.x);vUv2=uv2;vK=vec4(kd,aUv.z/32767.,aA.y,aA.w);vBk=uBark[sp];vCell=uPalA[sp].a;
      float sd=uPalC[sp].a,o=(aA.y-.5)*sd;vLo=treeTone(sp,hue,tint,o-sd*.4)*(.93+.14*fract(aA.y*17.3));vHi=treeTone(sp,hue,tint,o+sd*.4)*(.93+.14*fract(aA.y*17.3));if(kd<.25)transformed=treeWood(transformed,objectNormal,aInst.y);
      vec2 at=instanceMatrix[3].xz;float dd=distance(uCamPos,instanceMatrix[3].xyz)*aInst.z;float u0=clamp((dd-uLod.x)/(uLod.y-uLod.x),0.,1.),u1=clamp((dd-uLod.z)/(uLod.w-uLod.z),0.,1.),fr=fract(aA.y*31.7)*.6;vFade=vec2(1.-smoothstep(0.,.6,u0),1.-smoothstep(.4,1.,u1));if(kd>.25&&(u0<fr||u1>fr+.4))kd=-1.; /* shoots swap one by one, so a tree changes level without a pop */
      transformed=treeWind(transformed,aA.z,aA.y,step(.5,kd),at,uTime);if(kd<0.)transformed=vec3(0.,-1.,0.);`,
    fragmentPars: 'uniform float uHard,uBare;' + LEAFPARS + FLATV + BARK, flip: 'if(vK.x<.25&&!gl_FrontFacing)N=-N;',
    surface: /* glsl */`float vd=distance(vWp,uCamPos);
      if(vK.x<.25){${fadeGLSL}float bh;vec4 bn;s.albedo=barkAlbedo(vBk,vUv2,vWp,bh,bn);s.ao=mix(vK.y,1.,uBare*.7)*bn.w;s.rough=.92;gSh=treeShadow(vWp+N*.03);${DN ? 's.dn+=dcTexDn(N,vWp,vUv2,bn.xy*smoothstep(40.,12.,vd));' : 's.h=bh*smoothstep(26.,6.,vd);'}}
      else{if(dcIGN(gl_FragCoord.xy+7.)>smoothstep(.3,.95,vd))discard;vec4 t=texture(uLeaf,vUv2,vK.x<.75?-1.9:-1.);vec3 dx=dFdx(vWp),dy=dFdy(vWp),gn=normalize(cross(dx,dy));vec2 ux=dFdx(vUv2),uy=dFdy(vUv2);
        float a=vK.x<.75?clamp((t.a-mix(.22,.04,vK.w))*mix(2.,3.2,vK.w),0.,1.):leafCut(t.a,vUv2);a*=smoothstep(.06,.22,abs(dot(gn,V)));if(a<mix(.12,.5,uHard))discard;diffuseColor.a=a;
        vec4 m=texture(uLeafN,vUv2,-1.);if(vK.x<.75){s.albedo=vBk.rgb*t.r/t.a*1.3;s.ao=mix(vK.y,1.,uBare*.6);s.rough=.9;gSh=treeShadow(vWp+uSunDir*.1);}
        else{float dt=ux.x*uy.y-ux.y*uy.x,sg=gl_FrontFacing?1.:-1.;vec3 T=normalize(dx*uy.y-dy*ux.y)*sign(dt),B=normalize(dy*ux.x-dx*uy.x)*sign(dt);vec2 nn=(m.xy/m.a*2.-1.)*sg;vec3 Ln=normalize(T*nn.x+B*nn.y+gn*.5);
          s.albedo=leafAlbedo(t,m,vLo,vHi,vBk.rgb,vCell,uSeason-1.);if(!gl_FrontFacing&&vCell<6.5)s.albedo=mix(s.albedo,vec3(dot(s.albedo,vec3(.3,.6,.1)))*vec3(1.1,1.14,.9),.22)*1.12;
          float ao=vK.y;s.rough=mix(1.,mix(.66,.95,smoothstep(4.,28.,vd)),smoothstep(.1,.5,ao));s.ao=.12+.75*ao;gSh=treeShadow(vWp+uSunDir*.22+gn*.04);float nl=dot(Ln,uSunDir);N=normalize(N+Ln*.8);s.albedo*=mix(.72,1.,smoothstep(.05,.45,ao));
          bool pt=vCell==7.;if(pt){ao=.45+.55*ao;s.ao=max(s.ao,.5);}s.emit=leafGlow(s.albedo,smoothstep(.12,-.75,nl)*(pt?.8:1.)+.9*pow(max(dot(-V,uSunDir),0.),4.)*ao)+leafSky(s.albedo,ao)*(pt?vec3(.95,.84,.92):vec3(1.));}}` });
}
export const depthMat = () => new THREE.ShaderMaterial({ uniforms: { ...U, uTime: G.uTime }, vertexShader: /* glsl */`uniform float uTime;${VPAR}attribute vec4 aInst;varying vec2 vUv2;varying float vKind;void main(){int sp=int(aInst.w+.5);vec2 uv2;float kd=treeKind(sp,uv2);vUv2=uv2;vKind=kd;vec3 p=position*${POSK.toFixed(8)};if(kd<.25)p=treeWood(p,normal,aInst.y);p=treeWind(p,aA.z,aA.y,step(.5,kd),instanceMatrix[3].xz,uTime);if(kd<0.)p=vec3(0.,-1.,0.);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}`,
  fragmentShader: LEAFPARS.split('/* albedo')[0].replace('uLeaf,uLeafN', 'uLeaf') + 'varying vec2 vUv2;varying float vKind;void main(){if(vKind>.25&&leafCut(texture(uLeaf,vUv2).a,vUv2)<.5)discard;gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
// ---- impostors: every shape photographed from 8 sides (4 at eye level, 3 from above, 1 from the top) with colour, normal and depth
export const IEL = [3, 36, 74].map(d => d * Math.PI / 180), IAZ = [4, 3, 1], IVIEWS = 8, IX = 1.3; // IX: how far the frame reaches beyond the crown radius
const IMPV = /* glsl */`
attribute vec4 iA;attribute vec4 iB;/* xyz, k | h, r, species + shape/4, tint + hue */ attribute float iY; uniform vec4 uFarCut;uniform vec3 uImpSun;flat varying vec3 vSn;varying vec2 vPd;flat varying vec2 vKd;
const float EL[3]=float[3](${IEL.map(v => v.toFixed(5)).join(',')});const float AZ[3]=float[3](${IAZ.map(v => v.toFixed(1)).join(',')});const float C0[3]=float[3](0.,4.,7.);
vec3 impDir(float row,float col){int k=int(row);float a=col/AZ[k]*6.2831853;return vec3(sin(a)*cos(EL[k]),sin(EL[k]),cos(a)*cos(EL[k]));}
varying vec4 vQ;flat varying vec4 vS,vC;flat varying vec2 vYw;
/* one stored view: q = quad point and v = view direction in the tree's own frame. returns uv.xy, parallax per unit depth .zw */
vec4 impView(float row,float col,vec3 q,vec3 v){int k=int(row);float a=col/AZ[k]*6.2831853,ca=cos(a),sa=sin(a),ce=cos(EL[k]),se=sin(EL[k]);vec3 r=vec3(ca,0.,-sa),u=vec3(-se*sa,ce,-se*ca);vec2 e=vec2(iB.y*${IX},iB.x*.5*ce+iB.y*${IX}*se);return vec4(vec2(dot(q,r),dot(q,u))/e,vec2(dot(v,r),dot(v,u))*iB.y*${IX}/e);}
vec3 impostor(vec3 v,vec2 q,out vec3 rt,out vec3 up){float h=iB.x,r=iB.y;rt=normalize(vec3(v.z,0.,-v.x)+vec3(1e-5,0.,0.));up=cross(v,rt);
 float c=cos(iY),s=sin(iY);vYw=vec2(c,s);vec3 vt=vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);
 float el=clamp(asin(clamp(vt.y,-1.,1.)),EL[0],EL[2]),k=el<EL[1]?0.:1.,we=(el-EL[int(k)])/(EL[int(k)+1]-EL[int(k)]);we=smoothstep(.25,.75,we);float az=fract(atan(vt.x,vt.z)/6.2831853+1.);
 vec4 w;vec4 cc;for(int i=0;i<2;i++){float kk=k+float(i),n=AZ[int(kk)],f=az*n,b=floor(f),t=n<1.5?0.:smoothstep(.28,.72,f-b),z=i==0?1.-we:we;if(i==0){w.x=z*(1.-t);w.y=z*t;cc.x=b;cc.y=mod(b+1.,n);}else{w.z=z*(1.-t);w.w=z*t;cc.z=mod(b,n);cc.w=mod(b+1.,n);}}
 int a=0,d=-1;for(int i=1;i<4;i++)if(w[i]>w[a])a=i;for(int i=0;i<4;i++)if(i!=a&&(d<0||w[i]>w[d]))d=i;float th=0.;for(int i=0;i<4;i++)if(i!=a&&i!=d)th=max(th,w[i]);float wa=w[a]-th,wd=w[d]-th,bl=wd/max(wa+wd,1e-4);
 float ra=k+(a>1?1.:0.),rd=k+(d>1?1.:0.),m=0.,ex=r*${IX};for(int i=0;i<2;i++)m=max(m,h*.5*cos(EL[int(k)+i])+ex*sin(EL[int(k)+i]));
 vec3 P=rt*q.x*ex+up*q.y*m,pt=vec3(P.x*c-P.z*s,P.y,P.x*s+P.z*c);vec4 A=impView(ra,cc[a],pt,vt),B=impView(rd,cc[d],pt,vt);vec3 S=uImpSun,st=vec3(S.x*c-S.z*s,S.y,S.x*s+S.z*c);vec3 dA=impDir(ra,cc[a]),dB=impDir(rd,cc[d]);vPd=vec2(dot(pt,dA),dot(pt,dB))/ex;vKd=max(vec2(dot(vt,dA),dot(vt,dB)),.45);vSn=vec3(impView(ra,cc[a],vec3(0.),st).zw,dot(st,dA));vQ=vec4(A.xy,B.xy);vS=vec4(A.zw,B.zw);
 float sp=floor(iB.z+.01),sh=floor(fract(iB.z+.001)*4.);vC=vec4(sh*8.+C0[int(ra)]+cc[a],sh*8.+C0[int(rd)]+cc[d],bl,sp);return iA.xyz+vec3(0.,h*.5,0.)+P;}`;
const IMPF = /* glsl */`uniform sampler2D uImpA,uImpN;varying vec4 vQ;flat varying vec3 vSn;varying vec2 vPd;flat varying vec2 vKd;flat varying vec4 vS,vC;flat varying vec2 vYw;
vec2 impUv(float c,vec2 q){return (vec2(c,vC.w)+clamp(q,-1.,1.)*.492+.5)/vec2(24.,${NS}.);}
/* step along the view ray to the stored surface, so a view turns with the camera instead of sliding */
float impDep(float c,vec2 q,float b){vec2 u=impUv(c,q);float e=texture(uImpA,u,b).a;return e>.12?texture(uImpN,u,b).z/e*2.-1.:-2.;}
vec4 impAt(float c,vec2 q,vec2 s,float w,float k){s/=k;vec2 p=q-s*w;float d=0.;for(int i=0;i<2;i++){float e=impDep(c,p,1.5-float(i));if(e>-1.)d=mix(d,e,i==0?1.:.7);p=q+s*(d-w);}return vec4(impUv(c,p),p);}
/* does the photographed crown shade itself? walk from the surface towards the sun and compare with the stored depth */
float impSelf(vec2 q,float j){float d=impDep(vC.x,q,0.);if(d<-1.)d=0.;float s=1.;for(int i=0;i<3;i++){float t=(.10+.17*float(i))*(.7+.6*j);float e=impDep(vC.x,q+vSn.xy*t,0.);s*=1.-.72*smoothstep(.015,.10,e-(d+vSn.z*t))*smoothstep(1.3,.5,e-(d+vSn.z*t));}return s;}`;
export function impostorMaterial() {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .85 }); m.alphaToCoverage = true;
  return treePatch(m, { key: 'treeimp', uniforms: { uLod: U.uLodM },
    vertexPars: PALGLSL + IMPV + 'uniform vec4 uLod;varying vec3 vTone;varying vec2 vFade;',
    vertex: /* glsl */`vec3 cc=iA.xyz+vec3(0.,iB.x*.5,0.),vv=uCamPos-cc,rt,up;float dl=length(vv);vv/=dl;float dd=distance(uCamPos,iA.xyz)*iA.w;transformed=impostor(vv,position.xy,rt,up);transformed=uCamPos+(transformed-uCamPos)*(1.-min(iB.y*.9,dl*.5)/dl);objectNormal=vv;
      int sp=int(iB.z+.01);float hue=fract(iB.w),tint=floor(iB.w);vTone=clamp(treeTone(sp,hue,tint,0.)/max(treePal(sp,.5),vec3(.01)),.4,1.4);vFade=vec2(1.-smoothstep(uLod.z,mix(uLod.z,uLod.w,.5),dd),1.);
      if(dd<uLod.z||(dl>uFarCut.y&&fract(iB.w*91.7)>uFarCut.x))transformed=iA.xyz-vec3(0.,50.,0.);`,
    fragmentPars: 'uniform float uBare,uHard;varying vec3 vTone;varying vec2 vFade;' + IMPF,
    surface: /* glsl */`${fadeGLSL}vec4 ha=impAt(vC.x,vQ.xy,vS.xy,vPd.x,vKd.x);vec2 ua=ha.xy;vec4 a=texture(uImpA,ua),n=texture(uImpN,ua);if(vC.z>.004){vec2 ub=impAt(vC.y,vQ.zw,vS.zw,vPd.y,vKd.y).xy;a=mix(a,texture(uImpA,ub),vC.z);n=mix(n,texture(uImpN,ub),vC.z);}
      vec2 sz=vec2(textureSize(uImpA,0)),dx=dFdx(ua)*sz,dy=dFdy(ua)*sz;float l=.5*log2(max(min(max(dot(dx,dx),dot(dy,dy)),4096.),1.)),al=a.a*(1.+.16*l);al=uBare>.5?clamp(al*1.35-.08,0.,.8):clamp((al-.42)/max(min(fwidth(al),.6),.10)+.5,0.,1.);if(max(abs(vQ.x),abs(vQ.y))>1.02)al=0.;if(al<mix(.10,.5,uHard))discard;diffuseColor.a=al;
      n/=max(a.a,.03);a.rgb/=max(a.a,.03);vec2 h=n.xy*2.-1.;vec3 t=vec3(h.x,sqrt(max(1.-dot(h,h),.02)),h.y);N=normalize(vec3(t.x*vYw.x+t.z*vYw.y,t.y,-t.x*vYw.y+t.z*vYw.x));float mx=max(a.r,max(a.g,a.b)),lf=smoothstep(.12,.30,1.-min(a.r,min(a.g,a.b))/max(mx,.01));s.albedo=a.rgb*a.rgb*mix(vec3(1.),vTone,lf);float ao=mix(n.a,1.,uBare*.6);s.ao=.12+.75*ao;s.rough=1.;
      gSh=treeShadow(vWp+uSunDir*2.2)*(uBare>.5?1.:mix(.12,1.,smoothstep(.10,.52,ao))*impSelf(ha.zw,dcIGN(gl_FragCoord.xy)));float th=smoothstep(.25,-.7,dot(N,uSunDir))+.9*pow(max(dot(-V,uSunDir),0.),4.)*ao;s.emit=uBare>.5?vec3(0.):leafGlow(s.albedo,th*.7*lf)+leafSky(s.albedo,ao)*(.15+.6*lf);` });
}
export const impDepth = () => new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: IMPV + /* glsl */`uniform vec3 uSunDirT;void main(){vec3 rt,up;vec3 p=impostor(uSunDirT,position.xy,rt,up);if(projectionMatrix[0][0]>.0100)p=vec3(0.,-9999.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader: IMPF + 'void main(){vec2 u=impAt(vC.x,vQ.xy,vS.xy,vPd.x,vKd.x).xy;if(texture(uImpA,u).a<.42)discard;gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
/** photograph all shapes into the impostor atlas with the current season's leaves. geos[sp*3+v] = { a: near geometry, H, W } */
export function bakeImpostors(r, geos, PX, st) {
  const NVW = 24, W = NVW * PX, H = NS * PX, RT = (w, h, o) => new THREE.WebGLRenderTarget(w, h, { count: 2, magFilter: THREE.LinearFilter, ...o });
  const out = st.rt ||= RT(W, H, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 2 }), tmp = RT(PX * 16, PX * 2, { samples: 4, minFilter: THREE.LinearFilter });
  const M = st.mat ||= new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...U, uNoise: G.uNoise, uSp: { value: 0 }, uR: { value: new THREE.Vector2(1, 1) }, uSeason: G.uSeason },
    vertexShader: VPAR.replace(/attribute/g, 'in') + `uniform float uSp;uniform vec2 uR;out vec2 vUv2;out vec3 vN,vLo,vHi;out vec4 vK;out float vD;void main(){int sp=int(uSp);vec2 u;float k=treeKind(sp,u);vUv2=u;vK=vec4(k,aUv.z/32767.,aA.y,0.);float sd=uPalC[sp].a,o=(aA.y-.5)*sd;vLo=treePal(sp,.5+o-sd*.4)*(.93+.14*fract(aA.y*17.3));vHi=treePal(sp,.5+o+sd*.4)*(.93+.14*fract(aA.y*17.3));vN=normal;vec3 p=position*${POSK.toFixed(8)};if(k<0.)p=vec3(0.,-9.,0.);vec4 e=viewMatrix*vec4(p,1.);vD=(e.z+90.)/uR.x;gl_Position=projectionMatrix*e;}`,
    fragmentShader: `precision highp float;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec2 vUv2;in vec3 vN,vLo,vHi;in vec4 vK;in float vD;uniform float uSp,uSeason,uBare;uniform sampler2D uNoise;uniform vec4 uPalA[${NS}],uBark[${NS}];${LEAFPARS}${BARK.replace(TEX ? /\bif\(k<\.5\|\|k>3\.5\)dcTex1[^;]*;else dcTex1[^;]*;/ : /$^/, '')}
      void main(){int sp=int(uSp);vec3 c,n=normalize(vN);if(vK.x<.25){float h;vec4 q;c=barkAlbedo(uBark[sp],vUv2,vec3(0.),h,q)*mix(.35+.65*vK.y,1.,uBare*.7);if(!gl_FrontFacing)n=-n;}else{vec4 t=texture(uLeaf,vUv2);if((vK.x<.75?t.a*1.3:leafCut(t.a,vUv2))<.5)discard;vec4 m=texture(uLeafN,vUv2);vec2 q=m.xy/m.a*2.-1.;if(vK.x<.75)c=uBark[sp].rgb*.8*t.r/t.a*1.5*mix(.4+.6*vK.y,1.,uBare*.7);else c=leafAlbedo(t,m,vLo,vHi,uBark[sp].rgb,uPalA[sp].a,uSeason-1.)*mix(.72,1.05,smoothstep(.05,.45,vK.y));n=normalize(n+vec3(q.x,.3,q.y)*.25);}
        n.y=max(n.y,.05);n=normalize(n);o0=vec4(sqrt(clamp(c,0.,1.)),1.);o1=vec4(n.x*.5+.5,n.z*.5+.5,clamp(vD*.5+.5,0.,1.),vK.x<.25?.35+.65*vK.y:vK.y);}` });
  const D = st.down ||= new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { a: { value: null }, b: { value: null } }, vertexShader: 'out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec2 u;uniform sampler2D a,b;void main(){o0=texture(a,u);o1=texture(b,u);}' });
  const cam = new THREE.OrthographicCamera(), sc = new THREE.Scene(), qs = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), D), mesh = new THREE.Mesh(undefined, M); quad.frustumCulled = mesh.frustumCulled = false; qs.add(quad); sc.add(mesh);
  const old = r.getRenderTarget(), ac = r.autoClear, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); r.autoClear = false; r.setClearColor(0, 0); D.uniforms.a.value = tmp.textures[0]; D.uniforms.b.value = tmp.textures[1]; const S = PX * 2, mip = out.texture.generateMipmaps;
  geos.forEach((g, gi) => { const sp = Math.floor(gi / 3), v = gi % 3; mesh.geometry = g.a; M.uniforms.uSp.value = sp; M.uniforms.uR.value.set(g.W * IX, 1); tmp.scissorTest = false; tmp.viewport.set(0, 0, S * 8, S); r.setRenderTarget(tmp); r.clear(); let c = 0;
    IEL.forEach((e, k) => { for (let j = 0; j < IAZ[k]; j++, c++) { const a = j / IAZ[k] * Math.PI * 2, w = g.W * IX, h = g.H * .5 * Math.cos(e) + w * Math.sin(e), f = .5 / .492; cam.left = -w * f; cam.right = w * f; cam.top = h * f; cam.bottom = -h * f; cam.near = 1; cam.far = 200; cam.updateProjectionMatrix(); const sa = Math.sin(a), co = Math.cos(a), ce = Math.cos(e), se = Math.sin(e); cam.position.set(sa * ce * 90, g.H * .5 + se * 90, co * ce * 90); cam.up.set(0, 1, 0); cam.lookAt(0, g.H * .5, 0); cam.updateMatrixWorld(); tmp.viewport.set(c * S, 0, S, S); tmp.scissor.set(c * S, 0, S, S); tmp.scissorTest = true; r.setRenderTarget(tmp); r.render(sc, cam); } });
    out.viewport.set(v * 8 * PX, sp * PX, PX * 8, PX); out.scissor.copy(out.viewport); out.scissorTest = true; for (const t of out.textures) t.generateMipmaps = mip && gi === geos.length - 1; r.setRenderTarget(out); r.render(qs, cam); });
  for (const t of out.textures) t.generateMipmaps = mip; out.scissorTest = false; r.setRenderTarget(old); r.autoClear = ac; r.setClearColor(cc, ca); tmp.dispose(); U.uImpA.value = out.textures[0]; U.uImpN.value = out.textures[1];
}
