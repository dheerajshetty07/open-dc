// Harry Weese's Metro stations, generated from a spec. Local frame of one level: x across the tracks (right of track 1 travel), y up from the
// platform top, z = -s along the tracks. The vault is one coffered ring baked with the trackbed uplights and instanced along the platform.
import * as THREE from 'three';
import { G, COMMON, patch } from '../core/shading.js';
import { GB } from './gb.js';
export const HP = 91.4, HV = 93, RAIL = -1.02, BED = -1.24, MEZ = 4.0, T30 = Math.tan(Math.PI / 6), LOW = 6;
export const M = { paint: 0, hex: 1, edge: 2, tact: 3, bronze: 4, steel: 5, glass: 6, emit: 7, sign: 8, conc: 9, bed: 10, rail: 11, pids: 12, day: 13, rubber: 14, ad: 15, gran: 16 };
export const CUT = 64, CONC = '#a29a8c', BRONZE = '#3d2a1c', GRAN = '#a8a49d', HEXC = '#8d6050';

// ---------------------------------------------------------------- shared GLSL
export const LIGHT = /* glsl */`
uniform vec4 uL[3]; uniform vec2 uOcc[3]; uniform vec4 uVa; uniform vec4 uVb; /* cx,a,y0,b | n,halfLen,low,ext */ uniform vec4 uMzA,uMzB; /* z0,z1,half width,cx */ uniform float uEx,uDay,uRise[2]; uniform vec2 uFlash,uTrain;
const vec3 WARM=vec3(1.,.875,.70);
float vEll(vec2 q){return pow(abs(q.x-uVa.x)/uVa.y,uVb.x)+pow(max(q.y-uVa.z,0.)/uVa.w,uVb.x);}
float inMz(vec3 p,vec4 m){return m.z<=0.?0.:smoothstep(-.9,.9,p.z-m.x)*smoothstep(-.9,.9,m.y-p.z)*smoothstep(m.z+1.2,m.z-.4,abs(p.x-m.w));}
float lineL(vec3 p,vec3 n,int i){vec4 L=uL[i];if(L.z<=0.)return 0.;vec2 l=L.xy-p.xy;float d=max(length(l),.12);l/=d;float ex=L.x==0.?uOcc[i].x*sign(p.x):uOcc[i].x;float vis=1.;
  if((p.x-ex)*(L.x-ex)<0.){float yy=mix(p.y,L.y,(ex-p.x)/(L.x-p.x));vis=smoothstep(uOcc[i].y-.12,uOcc[i].y+.2,yy);}
  return .5*L.z*max(dot(n.xy,l)+.04,0.)/d*vis;}
/* irradiance (as radiance of a white surface) inside the station */
vec3 stE(vec3 p,vec3 n){
  float az=abs(p.z);
  if(az>uVb.y+.35){float r=uRise[p.z>0.?0:1];float zt=uVb.y+8.+r*1.7320508;float d=max(zt-az,0.);vec3 e=WARM*(.30+.16*n.y+.20*(1.-smoothstep(uVb.y+6.,uVb.y+13.,az)));
    float fy=p.y-4.6-max(min(az-uVb.y-9.2,r*1.7320508),0.)*.57735;float hz=fract((az-uVb.y-10.7)/3.)-.2;vec2 fd=vec2(hz*3.,fy);e+=WARM*.55*smoothstep(1.6,3.4,abs(p.x-uVa.x))*exp(-max(fy,0.)*.55)*(.35+.65/(1.+fd.x*fd.x*1.4))*step(az,uVb.y+9.+r*1.7320508+3.)*step(uVb.y+8.5,az);e+=vec3(.95,.98,1.05)*uDay*exp(-d*.13)*(.55+.45*max(n.y,0.));return e;}
  vec3 q=p;if(uVb.z>0.&&q.y<-1.7)q.y+=uVb.z;
  float mz=max(inMz(p,uMzA),inMz(p,uMzB));float under=mz*step(q.y,3.95),over=mz*step(3.95,q.y);
  vec3 e=mix(vec3(.165,.130,.098),vec3(.46,.405,.335),n.y*.5+.5);
  float dl=0.;for(int i=0;i<3;i++)dl+=lineL(q,n,i);
  e*=1.-.45*under;e+=WARM*dl*(1.-.75*over);
  float cell=.5+.5*cos(p.z*2.0944);e+=WARM*under*(.13+.36*max(n.y,0.)+.06*(1.-abs(n.y)))*(.7+.3*cell);e+=WARM*over*(.10+.05*n.y);
  if(uVb.z>0.&&p.y<-1.7)e=e*.62+WARM*(.06+.20*max(n.y,0.)+.06*(1.-abs(n.y)));
  return e;}
/* what a ray sees: the lit vault, used for reflections in tile, steel and glass */
vec3 stRefl(vec3 p,vec3 r){ if(abs(p.z)>uVb.y+.35)return WARM*(.10+.14*max(r.y,0.));
  float t=0.,s=1.2;vec2 x=p.xy;x.y=max(x.y,uVa.z);for(int i=0;i<5;i++){vec3 q=p+r*(t+s);if(vEll(q.xy)<1.)t+=s;s*=1.55;if(vEll((p+r*(t+s)).xy)>1.)s*=.45;}
  vec3 h=p+r*(t+s*.5);if(abs(h.z)>uVb.y)return WARM*.10;if(h.y<0.4)return vec3(.05,.035,.028);
  float e=.10;for(int i=0;i<3;i++){vec4 L=uL[i];vec2 l=L.xy-h.xy;e+=L.z*.42/max(length(l),1.);}
  float w=abs(fract(h.z/1.9)-.5),v=abs(fract((h.y+h.x*.6)/2.)-.5);float rib=smoothstep(.34,.44,max(w,v));return vec3(.46,.42,.36)*WARM*e*mix(.62,1.25,rib);}
vec3 stTone(vec3 c,vec3 wp){float d=length(uCamPos-wp);c=mix(c,vec3(.050,.040,.031),1.-exp(-d*.0021));return c*uEx*1.28;}
`;
const MATS = /* glsl */`
uniform sampler2D uAtlas,uPids;
float hexT(vec2 p,float s,out vec2 id){p/=s;vec2 r=vec2(1.,1.7320508),h=r*.5;vec2 a=mod(p,r)-h,b=mod(p-h,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;id=p-g;vec2 q=abs(g);return .5-max(q.x,dot(q,vec2(.5,.8660254)));}
/* s in, material id m, metre uv, local position */
void stMat(int m,vec2 uv,vec2 tuv,vec3 lp,vec3 N,vec3 V,inout Surf s,inout float gloss){
  vec3 c=s.albedo;gloss=0.;s.rough=.8;
  if(m==1){vec2 id;float e=hexT(uv,.205,id);vec2 fw=fwidth(uv);float a=max(fw.x,fw.y)/.205;float f=clamp(1.3-a*2.2,0.,1.);float g=1.-smoothstep(.018-a*.5,.030+a,e);float r=dcHash(floor(id*7.13)+.5);
    c*=mix(1.,.80+.42*r,f);c=mix(c,c*vec3(.80,.86,.96),step(.80,r)*f*.7);c*=.90+.24*dcN(uv*.047).g;c=mix(c,vec3(.155,.130,.112),g*mix(.35,.85,f));gloss=mix(.16,.30,dcN(uv*.09).g)*(1.-g);s.rough=.42;s.h=-.0025*g*f;}
  else if(m==2){float sp=dcN(uv*3.7).a,f=dcFade(uv,.03);c*=1.+(sp-.5)*.34*f;float q=fract(uv.y/.915)-.5;c*=1.-.35*smoothstep(.494,.498,abs(q));float jz=fract(uv.y/.915);vec2 k=vec2(fract(uv.x),0.);gloss=.18;s.rough=.45;
    vec2 lq=vec2(abs(lp.x)-tuv.x,(jz-.5)*.915);float d=length(lq);float bz=smoothstep(.112,.104,d);float ln=smoothstep(.088,.078,d);c=mix(c,vec3(.05,.045,.04),bz);float fl=(uVb.z>0.?(lp.y<-1.7?uFlash.y:uFlash.x):(lp.x<0.?uFlash.x:uFlash.y));float pulse=.5+.5*sin(uTime*6.2832*.92);
    c=mix(c,vec3(.55,.52,.46),ln);s.emit+=vec3(1.,.90,.72)*ln*mix(1.7,1.1+2.9*pulse,fl)*(.6+.4*smoothstep(.08,.0,d));s.emit+=vec3(1.,.86,.62)*fl*pulse*.10*exp(-d*9.);}
  else if(m==3){vec2 q=fract(uv/.061)-.5;float f=dcFade(uv,.05);float b=smoothstep(.30,.18,length(q));c*=1.+(b-.35)*.55*f;s.h=.004*b*f;c*=.92+.2*dcN(uv*.11).g;s.rough=.75;}
  else if(m==4){c*=.86+.34*dcN(uv*.31).g;gloss=.26;s.rough=.38;}
  else if(m==5){float g=dcN(vec2(uv.x*.13,uv.y*9.)).a;c*=.90+.12*g;gloss=.85;s.rough=.25;}
  else if(m==6){gloss=.55;s.rough=.08;s.emit+=c*vec3(1.1,1.0,.85)*.55;}
  else if(m==7){s.emit+=c*3.4;}
  else if(m==8){vec4 t=texture(uAtlas,tuv);c=t.rgb*t.rgb;s.emit+=c*.16;gloss=.10;s.rough=.4;}
  else if(m==9||m==73){float b=dcN(uv*.041).g,f=dcN(uv*.27+.3).g;c*=.80+.30*b+.14*f;float st=dcN(vec2(uv.x*.32,uv.y*.018)).g;c*=.90+.18*st;float j=min(abs(fract(uv.x/2.44)-.5)*2.44,abs(fract(uv.y/1.22)-.5)*1.22);c*=1.-.22*(1.-smoothstep(.004,.012,j))*dcFade(uv,.2);vec2 th=(fract(uv/vec2(1.22,.61))-.5)*vec2(1.22,.61);c*=1.-.35*smoothstep(.022,.014,length(th))*dcFade(uv,.05);s.h=(f-.5)*.003;}
  else if(m==10){float k=dcN(uv*2.9).a,b=dcN(uv*.09).g;c*=.55+.6*b+.2*(k-.5)*dcFade(uv,.04);float oil=smoothstep(.9,.2,abs(abs(tuv.x)-.0));s.rough=.95;s.h=(k-.5)*.004;}
  else if(m==11){gloss=.7*step(.5,N.y);c*=mix(vec3(.42,.30,.22),vec3(1.),step(.5,N.y));}
  else if(m==12){vec4 t=texture(uPids,tuv);c=vec3(.012);s.emit+=t.rgb*t.rgb*2.6;gloss=.22;}
  else if(m==13){vec3 sky=mix(vec3(.02,.025,.05),mix(vec3(.75,.88,1.05),vec3(1.05,1.1,1.15),smoothstep(0.,1.,tuv.y)),uDay);s.emit+=sky*(1.6+1.5*uDay);c=vec3(0.);}
  else if(m==14){c*=.8;gloss=.12;s.rough=.55;}
  else if(m==15){vec4 t=texture(uAtlas,tuv);c=t.rgb*t.rgb;s.emit+=c*.95;gloss=.18;}
  else if(m==16){float sp=dcN(uv*3.3).a,f=dcFade(uv,.03);c*=1.+(sp-.5)*.36*f;c*=.94+.12*dcN(uv*.05).g;gloss=.14;s.rough=.5;}
  else {c*=.93+.14*dcN(uv*.2).g;}
  s.albedo=c;}
`;
const HEAD = `${COMMON}\n${LIGHT}\nuniform mat4 uOM; uniform vec4 uOA,uOB; varying vec3 vLp,vLn;
void cutOther(vec3 p){if(uOB.y<=0.)return;vec3 q=(uOM*vec4(p,1.)).xyz;if(abs(q.z)<uOB.y&&q.y>-1.95&&pow(abs(q.x-uOA.x)/uOA.y,uOB.x)+pow(max(q.y-uOA.z,0.)/uOA.w,uOB.x)<1.)discard;}`;
const matStatic = u => new THREE.ShaderMaterial({ uniforms: u, vertexShader: `attribute vec4 cm;varying vec3 vWp,vLp,vLn,vC;varying vec2 vUv2;flat varying float vM;void main(){vLp=position;vLn=normal;vC=cm.rgb/255.;vC*=vC;vM=cm.a;vUv2=uv;vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `${HEAD}
  varying vec3 vC;varying vec2 vUv2;flat varying float vM;uniform vec3 uCamL;${MATS}
  void main(){int m=int(vM+.5);if(m>=64){cutOther(vLp);m-=64;}vec3 n=normalize(vLn);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCamL-vLp);Surf s;s.albedo=vC;s.rough=.8;s.metal=0.;s.h=0.;s.ao=1.;s.emit=vec3(0.);float gl;
    vec2 muv=abs(n.y)>.7?vLp.xz:abs(n.x)>abs(n.z)?vLp.zy:vLp.xy;if(m==2)muv=vec2(vLp.x,vLp.z);stMat(m,muv,vUv2,vLp,n,v,s,gl);
    vec3 nb=dcBump(n,vLp,s.h);vec3 E=stE(vLp,nb);vec3 c=s.albedo*E;
    if(gl>0.){vec3 r=reflect(-v,nb);if(m==5)r=normalize(r+(dcN(muv*vec2(.5,4.)).rgb-.5)*.05);vec3 R=m==5?WARM*mix(vec3(.075,.05,.04),vec3(.40,.37,.33)*(.55+.45*E),smoothstep(-.25,.22,r.y)):stRefl(vLp,r);if(m==5)c=mix(c,s.albedo*R*2.1,gl);else c+=R*gl*(.12+.88*pow(1.-max(dot(nb,v),0.),5.));}
    c+=s.emit;gl_FragColor=vec4(stTone(c,vWp),1.);}` });
const matVault = u => new THREE.ShaderMaterial({ uniforms: u, vertexShader: `attribute vec2 lit;attribute vec3 cell;varying vec3 vWp,vLp,vLn,vCell;varying vec2 vLit;void main(){vec4 l=instanceMatrix*vec4(position,1.);vLp=l.xyz;vLn=normal;vLit=lit;vCell=cell;vec4 w=modelMatrix*l;vWp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `${HEAD}\nvarying vec2 vLit;varying vec3 vCell;
  void main(){cutOther(vLp);vec3 n=normalize(vLn);vec2 uv=vec2(vLp.z,vCell.x);float b=dcN(uv*.037).g,f=dcN(uv*.31).g,g=dcN(uv*2.1).a;vec3 c=vec3(.375,.335,.280);c*=.80+.28*b+.16*f+.08*(g-.5)*dcFade(uv,.05);
    float cr=dcHash(vec2(floor(vCell.y+.5),floor(vLp.z/PITCH)));c*=.955+.09*cr;c*=1.-.16*smoothstep(.62,.9,dcN(vec2(uv.x*.21,uv.y*.012)).g);
    vec3 d=vLit.x*WARM*1.;float mz=max(inMz(vec3(vLp.x*0.+uMzA.w,vLp.yz),uMzA),inMz(vec3(uMzB.w,vLp.yz),uMzB));float up=smoothstep(3.3,5.2,vLp.y)*mz;d*=1.-.42*up;
    float tr=vLp.x<uVa.x?uTrain.x:uTrain.y;d*=1.-.28*tr*smoothstep(4.,1.,vLp.y);
    vec3 a=mix(vec3(.19,.148,.108),vec3(.235,.20,.158),smoothstep(0.,8.,vLp.y))*(1.+.5*up)*vLit.y;gl_FragColor=vec4(stTone(c*(d*2.2+a*1.35),vWp),1.);}` });
const matSteps = u => new THREE.ShaderMaterial({ uniforms: u, vertexShader: `attribute vec4 e0,e1;attribute vec4 cm;varying vec3 vWp,vLp,vLn,vC;varying vec2 vS;uniform float uTime;
  void main(){float run=e1.z,L=run+3.2;float u=mod(e1.w*.4+uTime*.75*e0.w,L);float a=1.6;float h=u,y=clamp((u-a)/run,0.,1.)*run*.57735;float ty=smoothstep(a-.45,a+.35,u)*(1.-smoothstep(a+run-.35,a+run+.45,u));
    vec3 q=position;float rise=q.y;q.y*=1.;vec3 d=vec3(e1.x,0.,e1.y),s=vec3(-e1.y,0.,e1.x);y=u<a?0.:u>a+run?run*.57735:(u-a)*.57735;vec3 p=e0.xyz+d*(h+q.z)+s*q.x+vec3(0.,y+q.y-.02,0.);vLp=p;vLn=d*normal.z+s*normal.x+vec3(0.,normal.y,0.);vC=cm.rgb/255.;vC*=vC;vS=vec2(q.x,q.z+q.y);vec4 w=modelMatrix*vec4(p,1.);vWp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `${HEAD}\nvarying vec3 vC;varying vec2 vS;void main(){vec3 n=normalize(vLn);if(!gl_FrontFacing)n=-n;float g=abs(fract(vS.x/.018)-.5);float f=dcFade(vS,.018);vec3 c=vC*(1.-.55*smoothstep(.2,.35,g)*f*.8);vec3 E=stE(vLp,n);gl_FragColor=vec4(stTone(c*E*1.15,vWp),1.);}`, side: THREE.DoubleSide });

// ---------------------------------------------------------------- vault ring with baked light
export function vaultOf(kind, side, crown, style) {
  if (kind === 'single') return { cx: side * 2.7, a: 6.5, y0: -1.0, b: crown + 1.0, n: 2.35, ext: LOW + .3 };
  return { cx: 0, a: 9.3, y0: -1.3, b: crown + 1.3, n: 2.16, ext: 0 };
}
export function lightsOf(kind, side) {
  if (kind === 'center') return [[-8.5, -.8, 1.25], [8.5, -.8, 1.25], [0, 0, 0]].map((l, i) => ({ x: l[0], y: l[1], I: l[2], ex: i ? 6.9 : -6.9, ey: -1.2 }));
  if (kind === 'side') return [{ x: -8.35, y: -.3, I: 1.15, ex: -7.82, ey: 1.06 }, { x: 8.35, y: -.3, I: 1.15, ex: 7.82, ey: 1.06 }, { x: 0, y: -1.0, I: 1.05, ex: 3.82, ey: 0 }];
  return [{ x: side * 8.35, y: -.3, I: 1.0, ex: side * 7.6, ey: 1.06 }, { x: -side * 2.75, y: -.8, I: 1.0, ex: -side * 1.6, ey: -1.2 }, { x: 0, y: 0, I: 0, ex: 0, ey: 0 }];
}
const vP = (V, phi) => { const c = Math.cos(phi), s = Math.sin(phi); return [V.cx - V.a * Math.sign(c) * Math.pow(Math.abs(c), 2 / V.n), V.y0 + V.b * Math.pow(Math.max(s, 0), 2 / V.n)]; };
/** profile sampled by arc length: f(u) -> [x,y, inward nx,ny], u from left foot to right foot */
function profile(V) {
  const P = []; if (V.ext) P.push([V.cx - V.a, V.y0 - V.ext]); for (let k = 0; k <= 400; k++) P.push(vP(V, k / 400 * Math.PI)); if (V.ext) P.push([V.cx + V.a, V.y0 - V.ext]);
  const L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1])); const T = L[L.length - 1];
  const at = u => { u = Math.min(T, Math.max(0, u)); let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m] > u ? b = m : a = m; } const f = (u - L[a]) / (L[b] - L[a] || 1); return [P[a][0] + (P[b][0] - P[a][0]) * f, P[a][1] + (P[b][1] - P[a][1]) * f]; };
  return { T, at: u => { const p = at(u), q = at(u + .05), r = at(u - .05), dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1; return [p[0], p[1], dy / l, -dx / l]; } };
}
function vaultRing(V, LS, style, low) {
  const pr = profile(V), wf = style === 'arch', K = wf ? 7 : V.ext ? 13 : 13, P = wf ? 3.1 : 1.9, rw = wf ? .26 : .155, dep = wf ? .42 : .50, ins = wf ? .30 : .19, foot = V.ext ? .2 : .55; // foot: plain curb below the first coffer
  const cu = (pr.T - 2 * foot) / K, pos = [], nor = [], lit = [], cell = [], idx = [];
  const at3 = (u, v, d) => { const [x, y, nx, ny] = pr.at(u); return [x - nx * d, y - ny * d, v]; };
  const zs = []; for (let k = -16; k <= 16; k++) zs.push(Math.sign(k) * Math.pow(Math.abs(k) / 16, 1.8) * 30); const wz = zs.map((z, k) => ((zs[k + 1] ?? 34) - (zs[k - 1] ?? -34)) / 2);
  const hemi = []; for (let k = 0; k < 40; k++) { const r = Math.sqrt((k + .5) / 40), a = k * 2.39996; hemi.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]); }
  const levels = low ? [0, -low] : [0];
  const bake = (p, n, u, v, d, u0, u1) => { // p local, n normal; coffer opening [u0,u1]x[rw,P-rw] at depth 0
    const [, , nx, ny] = pr.at(u), tx = -ny * -1, ty = nx * -1; // tangent of increasing u = rotate inward normal
    const TX = ny, TY = -nx; const tsign = (() => { const a = pr.at(u + .1), b = pr.at(u - .1); return Math.sign((a[0] - b[0]) * TX + (a[1] - b[1]) * TY) || 1; })(); const ux = TX * tsign, uy = TY * tsign;
    const open = (dx, dy, dz) => { const dn = dx * nx + dy * ny; if (d < .004) return dn > 0 ? 1 : 0; if (dn <= .001) return 0; const t = d / dn, uu = u + (dx * ux + dy * uy) * t, vv = v + dz * t; const e = .05; return Math.min(1, Math.max(0, (Math.min(uu - u0, u1 - uu, vv - rw, P - rw - vv) + e) / (2 * e))); };
    let E = 0; for (const l of LS) { if (!l.I) continue; for (const ly of levels) { const Ly = l.y + ly; if (low && ((p[1] < -1.6) !== (ly < 0))) continue; let ex = l.x === 0 ? l.ex * Math.sign(p[0]) : l.ex, ey = l.ey + ly; const gx = l.x - p[0], gy = Ly - p[1];
      let vis = 1; if ((p[0] - ex) * (l.x - ex) < 0) { const yy = p[1] + gy * (ex - p[0]) / gx; vis = Math.min(1, Math.max(0, (yy - ey + .15) / .4)); } if (!vis) continue;
      let s = 0; for (let k = 0; k < zs.length; k++) { const gz = zs[k], r = Math.sqrt(gx * gx + gy * gy + gz * gz), c = (gx * n[0] + gy * n[1] + gz * n[2]) / r; if (c <= 0) continue; s += c / (r * r + .05) * wz[k] * open(gx / r, gy / r, gz / r); } E += s * .5 * l.I * vis; } }
    let ao = 0; const a = Math.abs(n[2]) > .9 ? [1, 0, 0] : [0, 0, 1], t1 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], tl = Math.hypot(...t1), t2 = []; for (let k = 0; k < 3; k++) t1[k] /= tl; t2[0] = n[1] * t1[2] - n[2] * t1[1]; t2[1] = n[2] * t1[0] - n[0] * t1[2]; t2[2] = n[0] * t1[1] - n[1] * t1[0];
    for (const h of hemi) ao += open(t1[0] * h[0] + t2[0] * h[1] + n[0] * h[2], t1[1] * h[0] + t2[1] * h[1] + n[1] * h[2], t1[2] * h[0] + t2[2] * h[1] + n[2] * h[2]); return [E, .18 + .82 * ao / hemi.length]; };
  const patchG = (f, nu, nv, k, u0, u1) => { const b = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const s = i / nu, t = j / nv, q = f(s, t), p = at3(...q), e = .02, A = at3(...f(Math.min(1, s + e), t)), B = at3(...f(Math.max(0, s - e), t)), C = at3(...f(s, Math.min(1, t + e))), D = at3(...f(s, Math.max(0, t - e)));
      const a = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], c = [C[0] - D[0], C[1] - D[1], C[2] - D[2]]; let n = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); const [, , ix, iy] = pr.at(q[0]); if (q[2] < .004 ? n[0] * ix + n[1] * iy < 0 : 0) n = n.map(v => -v);
      const L = bake(p, n, q[0], q[1], q[2], u0, u1); pos.push(...p); nor.push(...n); lit.push(...L); cell.push(q[0], k, q[2]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); } };
  // patch orientation: (s along +u, t along +z) gives the inward normal for this profile direction; verified by the sign test on rib faces
  for (let k = 0; k < K; k++) { const U0 = foot + k * cu, U1 = U0 + cu, a = U0 + rw, b = U1 - rw, v0 = rw, v1 = P - rw, bi = ins, D = dep; const lerp = (x, y, t) => x + (y - x) * t;
    patchG((s, t) => [lerp(U0, U1, s), lerp(0, v0, t), 0], 4, 1, k, a, b); patchG((s, t) => [lerp(U0, U1, s), lerp(v1, P, t), 0], 4, 1, k, a, b); patchG((s, t) => [lerp(U0, a, s), lerp(v0, v1, t), 0], 1, 3, k, a, b); patchG((s, t) => [lerp(b, U1, s), lerp(v0, v1, t), 0], 1, 3, k, a, b);
    patchG((s, t) => { const i = bi * s; return [a + i, lerp(v0 + i, v1 - i, t), D * s]; }, 3, 5, k, a, b); patchG((s, t) => { const i = bi * (1 - s); return [b - i, lerp(v0 + i, v1 - i, t), D * (1 - s)]; }, 3, 5, k, a, b);
    patchG((s, t) => { const i = bi * t; return [lerp(a + i, b - i, s), v0 + i, D * t]; }, 5, 3, k, a, b); patchG((s, t) => { const i = bi * (1 - t); return [lerp(a + i, b - i, s), v1 - i, D * (1 - t)]; }, 5, 3, k, a, b);
    patchG((s, t) => [lerp(a + bi, b - bi, s), lerp(v0 + bi, v1 - bi, t), D], 5, 5, k, a, b); }
  if (foot) { patchG((s, t) => [foot * s, P * t, 0], 1, 1, -1, -9, 99); patchG((s, t) => [pr.T - foot + foot * s, P * t, 0], 1, 1, K, -9, 99); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('lit', new THREE.Float32BufferAttribute(lit, 2)); g.setAttribute('cell', new THREE.Float32BufferAttribute(cell, 3)); g.setIndex(idx); return { g, P, n: Math.floor(2 * HV / P) };
}

/** fare gate lanes across a mezzanine of half width w, leaving room for the kiosk */
export const gatesOf = w => Math.floor((w + Math.min(w - 1.5, 4.0) - 1.7) / 1.02);
export function furniture(g, S) {
  const benchAt = (x, z, fy, along) => { g.set(M.gran, '#b7b1a6').box(x - .24, fy + .36, z - 1.2, x + .24, fy + .46, z + 1.2); g.set(M.conc, '#8f877a'); for (const o of [-.8, .8]) g.box(x - .17, fy, z + o - .14, x + .17, fy + .36, z + o + .14, 'yY'); };
  const pylon = (x, z, fy) => { const w = .31, h = 2.75; g.set(M.bronze, BRONZE).box(x - w, fy, z - w, x + w, fy + h, z + w, 'y'); g.set(M.sign, '#ffffff'); const e = .004, r = S.pylon, y0 = fy + .28, y1 = fy + h - .10, i = .02; const f = (a, b, c, d) => g.quad(a, b, c, d, r); f([x - w + i, y0, z + w + e], [x + w - i, y0, z + w + e], [x + w - i, y1, z + w + e], [x - w + i, y1, z + w + e]); f([x + w - i, y0, z - w - e], [x - w + i, y0, z - w - e], [x - w + i, y1, z - w - e], [x + w - i, y1, z - w - e]); f([x + w + e, y0, z + w - i], [x + w + e, y0, z - w + i], [x + w + e, y1, z - w + i], [x + w + e, y1, z + w - i]); f([x - w - e, y0, z - w + i], [x - w - e, y0, z + w - i], [x - w - e, y1, z + w - i], [x - w - e, y1, z - w + i]);
    g.set(M.emit, '#ffe6bd').box(x - w + .05, fy + h, z - w + .05, x + w - .05, fy + h + .03, z + w - .05, 'y'); };
  const pids = (x, z, fy, along) => { g.set(M.bronze, BRONZE).box(x - .06, fy, z - .06, x + .06, fy + 3.0, z + .06, 'y'); g.box(x - .16, fy + 2.42, z - .98, x + .16, fy + 3.06, z + .98); g.set(M.pids, '#000000'); g.quad([x + .165, fy + 2.46, z + .94], [x + .165, fy + 2.46, z - .94], [x + .165, fy + 3.02, z - .94], [x + .165, fy + 3.02, z + .94], [0, 0, 1, 1]); g.quad([x - .165, fy + 2.46, z - .94], [x - .165, fy + 2.46, z + .94], [x - .165, fy + 3.02, z + .94], [x - .165, fy + 3.02, z - .94], [0, 0, 1, 1]); };
  const pidsX = (x, z, fy) => { g.set(M.bronze, BRONZE).box(x - .05, fy, z - .05, x + .05, fy + 2.5, z + .05, 'y'); g.box(x - .98, fy + 2.42, z - .13, x + .98, fy + 3.06, z + .13); g.set(M.pids, '#000000'); g.quad([x - .94, fy + 2.46, z + .135], [x + .94, fy + 2.46, z + .135], [x + .94, fy + 3.02, z + .135], [x - .94, fy + 3.02, z + .135], [0, 0, 1, 1]); g.quad([x + .94, fy + 2.46, z - .135], [x - .94, fy + 2.46, z - .135], [x - .94, fy + 3.02, z - .135], [x + .94, fy + 3.02, z - .135], [0, 0, 1, 1]); };
  const mapcase = (x, z, fy, r) => { g.set(M.bronze, BRONZE).box(x - .09, fy + .55, z - .95, x + .09, fy + 2.15, z + .95); g.box(x - .05, fy, z - .85, x + .05, fy + .55, z - .75).box(x - .05, fy, z + .75, x + .05, fy + .55, z + .85); g.set(M.ad, '#ffffff'); g.quad([x + .095, fy + .62, z + .88], [x + .095, fy + .62, z - .88], [x + .095, fy + 2.08, z - .88], [x + .095, fy + 2.08, z + .88], r); g.quad([x - .095, fy + .62, z - .88], [x - .095, fy + .62, z + .88], [x - .095, fy + 2.08, z + .88], [x - .095, fy + 2.08, z - .88], S.ads[(z > 0) + 0]); };
  const bin = (x, z, fy) => { g.set(M.steel, '#8d8a86').cyl(x, fy, fy + .92, z, .27, 14); g.set(M.rubber, '#1c1b1a').cyl(x, fy + .92, fy + .98, z, .28, 14, .22); };
  return { benchAt, pylon, pids, pidsX, mapcase, bin };
}
/** the same surfaces under the open sky, lit by the shared sun, sky and lamps */
export function outdoorMat(u) { return patch(new THREE.MeshStandardMaterial({ color: 0xffffff }), { key: 'metroopen', uniforms: u, vertexPars: 'attribute vec4 cm;varying vec3 vLp,vC;varying vec2 vUv2;flat varying float vM;', vertex: 'vLp=position;vC=cm.rgb/255.;vC*=vC;vM=cm.a;vUv2=uv;', fragmentPars: `${LIGHT.replace('uniform vec4 uMzA', 'uniform vec4 uMzA')}
varying vec3 vLp,vC;varying vec2 vUv2;flat varying float vM;${MATS}`, surface: `int m=int(vM+.5);if(m>=64)m-=64;s.albedo=vC;float gl;vec2 muv=abs(N.y)>.7?vLp.xz:abs(N.x)>abs(N.z)?vWp.zy:vWp.xy;stMat(m,muv,vUv2,vLp,N,V,s,gl);if(m==5)s.metal=.6;if(m==7)s.emit*=mix(.25,1.,uNight);if(m==8||m==15)s.emit*=.35+.65*uNight;` }); }

// ---------------------------------------------------------------- one level
/** spec: { id, name, sub, kind, vault, side, crown, mez:{'1':{rise,names},'-1':{...}}, signs:{...uv rects}, low:bool, cross:{z,x}|null, dn:{z}|null } */
export function buildLevel(spec, tex) {
  const { kind, side } = spec, V = vaultOf(kind, side, spec.crown, spec.vault), LS = lightsOf(kind, side), g = new GB(), low = kind === 'single' ? LOW : 0; g.set(M.conc, CONC);
  const group = new THREE.Group(); group.name = 'station ' + spec.id; const steps = [], conv = [], col = [], edges = []; const S = spec.signs;
  const plat = kind === 'center' ? [[-4.08, 4.08]] : kind === 'side' ? [[-7.7, -3.82], [3.82, 7.7]] : [side > 0 ? [1.62, 7.5] : [-7.5, -1.62]]; const tracks = kind === 'center' ? [-5.7, 5.7] : kind === 'side' ? [-2.2, 2.2] : [0];
  const vx = y => V.a * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, y - V.y0) / V.b, V.n)), 1 / V.n); // half width at height y
  const mz = {}; for (const e of [1, -1]) if (spec.mez?.[e]) mz[e] = spec.mez[e];
  const mhw = kind === 'side' ? 7.35 : kind === 'center' ? 5.3 : 4.9, mcx = kind === 'single' ? V.cx : 0;
  const floors = low ? [0, -low] : [0];
  // --- floors, edges, trackbed
  const holeZ = low ? [-6.5, 6.5] : null, ho = side > 0 ? [5.1, 6.6] : [-6.6, -5.1];
  for (const fy of floors) {
    const hz = 91.4 + 1.6;
    for (const [x0, x1] of plat) {
      const eds = kind === 'center' ? [x0, x1] : [Math.abs(x0) < Math.abs(x1) ? x0 : x1]; const top = (a, b, z0, z1, m, c) => { g.set(m, c); g.quad([a, fy, z1], [b, fy, z1], [b, fy, z0], [a, fy, z0]); };
      let i0 = x0, i1 = x1;
      for (const e of eds) { const s = Math.sign(e) * (kind === 'center' ? -1 : 1), a = e, b = e + s * .46, c = e + s * 1.07; g.set(M.edge, GRAN); const lx = Math.abs(e + s * .23); const A = Math.min(a, b), B = Math.max(a, b); g.quad([A, fy, hz], [B, fy, hz], [B, fy, -hz], [A, fy, -hz], [lx, 0, lx, 0]);
        top(Math.min(b, c), Math.max(b, c), -hz, hz, M.tact, '#6b5147'); if (s > 0) i0 = c; else i1 = c;
        g.set(M.gran, GRAN); const o = -s; // nosing + recessed face
        g.sweep(o > 0 ? [[e, fy - .22], [e, fy]] .reverse() : [[e, fy - .22], [e, fy]], -hz, hz); g.set(M.conc, '#6d675e'); const r = e + s * .28; g.quad([Math.min(e, r), fy - .22, -hz], [Math.max(e, r), fy - .22, -hz], [Math.max(e, r), fy - .22, hz], [Math.min(e, r), fy - .22, hz]); g.sweep(o > 0 ? [[r, fy - .22], [r, fy + BED]] : [[r, fy + BED], [r, fy - .22]], -hz, hz); }
      if (holeZ && fy === 0) { top(i0, i1, -hz, holeZ[0], M.hex, HEXC); top(i0, i1, holeZ[1], hz, M.hex, HEXC); top(i0, Math.min(...ho), ...holeZ, M.hex, HEXC); top(Math.max(...ho), i1, ...holeZ, M.hex, HEXC); } else top(i0, i1, -hz, hz, M.hex, HEXC);
      col.push([x0, fy, -hz, x1, fy, hz]);
    }
    // bed, plinths, rails, third rail with cover board
    const bx = kind === 'center' ? [[-8.9, -3.7], [3.7, 8.9]] : kind === 'side' ? [[-4.2, 4.2]] : [side > 0 ? [-3.2, 1.95] : [-1.95, 3.2]]; g.set(M.bed + CUT * 0, '#4c4640'); for (const [a, b] of bx) g.quad([a, fy + BED, HV + 1], [b, fy + BED, HV + 1], [b, fy + BED, -HV - 1], [a, fy + BED, -HV - 1]);
    for (const tx of tracks) { for (const s of [-1, 1]) { g.set(M.conc, '#77716a').box(tx + s * .72 - .24, fy + BED, -HV - 1, tx + s * .72 + .24, fy + BED + .09, HV + 1, 'yzZ'); g.set(M.rail, '#b9b6b0').box(tx + s * .7175 - .035, fy + BED + .09, -HV - 1, tx + s * .7175 + .035, fy + RAIL, HV + 1, 'yzZ'); }
      const o = kind === 'center' ? Math.sign(tx) : kind === 'side' ? -Math.sign(tx) : -side; const rx = tx + o * 1.42; g.set(M.rail, '#8b8680').box(rx - .05, fy + BED + .12, -HV, rx + .05, fy + BED + .30, HV, 'yzZ'); g.set(M.paint, '#cfc8b4').box(rx - .13, fy + BED + .40, -HV, rx + .13, fy + BED + .44, HV); g.box(rx + o * .13, fy + BED + .16, -HV, rx + o * .10, fy + BED + .44, HV, 'zZ'); }
  }
  if (low) { // slab carrying the upper level over the lower one
    const sx = side > 0 ? [-3.3, 7.6] : [-7.6, 3.3]; g.set(M.conc, CONC); const q = (a, b, z0, z1) => g.quad([a, -1.75, z0], [b, -1.75, z0], [b, -1.75, z1], [a, -1.75, z1]); const h0 = Math.min(...ho), h1 = Math.max(...ho); q(sx[0], sx[1], -HV, holeZ[0]); q(sx[0], sx[1], holeZ[1], HV); q(sx[0], h0, ...holeZ); q(h1, sx[1], ...holeZ);
    g.box(h0 - .02, -1.75, holeZ[0], h0, 0, holeZ[1], 'x'); g.box(h1, -1.75, holeZ[0], h1 + .02, 0, holeZ[1], 'X'); g.box(h0, -1.75, holeZ[0] - .02, h1, 0, holeZ[0], 'z'); g.box(h0, -1.75, holeZ[1], h1, 0, holeZ[1] + .02, 'Z'); const e = side > 0 ? 7.6 : -7.6; g.box(e - .01, -1.75, -HV, e + .01, 0, HV);
    for (let z = -88; z <= 88; z += 6) { g.set(M.emit, '#ffd9a0').box(side * 3 - .06, -1.79, z - 1.1, side * 3 + .06, -1.75, z + 1.1, 'Y'); }
  }
  // --- trough lights at the vault foot, parapets, benches
  g.set(M.emit, '#ffe0ae'); for (const fy of floors) for (const l of LS) if (l.I) for (let z = -HV + 1.2; z < HV - 1; z += 2.44) g.box(l.x - .07, fy + l.y - .10, z, l.x + .07, fy + l.y - .02, z + 2.1);
  g.set(M.conc, '#8f877a'); for (const fy of floors) for (const l of LS) if (l.I && kind !== 'center' && l.x) g.box(l.x - .5, fy + l.y - .34, -HV, l.x + .55, fy + l.y - .24, HV, 'yzZ'); if (kind === 'side') g.set(M.conc, '#6d675e').box(-.16, BED, -HV, .16, -1.12, HV, 'yzZ');
  const gap = spec.dn ? [[spec.dn.z - 1.75, spec.dn.z + 1.75]] : []; const parapets = kind === 'side' ? [-1, 1] : kind === 'single' ? [side] : [];
  for (const s of parapets) for (const fy of floors) { let zz = [-HV]; for (const [a, b] of gap) zz.push(a, b); zz.push(HV); const x = s * (kind === 'single' ? 7.5 : 7.7); for (let k = 0; k < zz.length; k += 2) { g.set(M.conc, '#aaa294').box(x, fy, zz[k], x + s * .16, fy + 1.0, zz[k + 1], 'y'); g.set(M.gran, GRAN).box(x - s * .03, fy + 1.0, zz[k], x + s * .19, fy + 1.06, zz[k + 1]); } }
  const { benchAt, pylon, pids, pidsX, mapcase, bin } = furniture(g, S);
  const clear = (z, x) => { for (const e of [1, -1]) if (mz[e] && z * e > 55 && z * e < 68) return false; if (spec.up && Math.abs(Math.abs(z - spec.up.z) - 14.4) < 5.4) return false; if (holeZ && Math.abs(z) < 9 && Math.abs(x) > 4) return false; return true; };
  for (const fy of floors) for (const [x0, x1] of plat) { const c = (x0 + x1) / 2, back = kind === 'center' ? 0 : Math.abs(x0) > Math.abs(x1) ? x0 + .5 : x1 - .5;
    for (let k = 0, z = -84; z <= 84; z += 12, k++) { if (!clear(z, back)) continue; if (k % 3 === 0) pylon(back, z, fy); else if (k % 3 === 1) benchAt(back, z, fy); else if (k % 6 === 2) pids(back, z, fy); else mapcase(back, z, fy, S.map); if (k % 4 === 1 && clear(z + 3, back)) bin(back, z + 2.4, fy); if (k % 3 === 2 && clear(z + 4.5, back)) benchAt(back, z + 4.6, fy); } }
  // --- station names along the vault wall
  { const y0 = 1.55, h = .52, L = 3.9; for (const fy of floors) for (const s of kind === 'single' ? [-side] : [-1, 1]) for (let z = -72; z <= 72; z += 24) { const x = low && fy < 0 ? V.cx + s * (V.a - .42) : V.cx + s * (vx(fy + y0 + h) - .32); if (spec.cross && Math.abs(z - spec.cross.z) < 12) continue; g.set(M.bronze + CUT, BRONZE).box(x, fy + y0, z - L / 2, x + s * .09, fy + y0 + h, z + L / 2); g.box(x + s * .09, fy + y0 + .1, z - 1.3, x + s * .5, fy + y0 + .2, z - 1.2).box(x + s * .09, fy + y0 + .1, z + 1.2, x + s * .5, fy + y0 + .2, z + 1.3); g.set(M.sign, '#fff'); const e = x - s * .004; s > 0 ? g.quad([e, fy + y0 + .02, z - L / 2 + .02], [e, fy + y0 + .02, z + L / 2 - .02], [e, fy + y0 + h - .02, z + L / 2 - .02], [e, fy + y0 + h - .02, z - L / 2 + .02], S.name) : g.quad([e, fy + y0 + .02, z + L / 2 - .02], [e, fy + y0 + .02, z - L / 2 + .02], [e, fy + y0 + h - .02, z - L / 2 + .02], [e, fy + y0 + h - .02, z + L / 2 - .02], S.name); } }
  // --- end walls with portals and the way out
  const vO = { ...V, a: V.a + .62, b: V.b + .62 };
  const outline = []; if (V.ext) outline.push([V.cx - vO.a, V.y0 - V.ext - .3]); else outline.push([V.cx - vO.a, V.y0 - .3]); for (let k = 0; k <= 48; k++) outline.push(vP(vO, k / 48 * Math.PI)); outline.push(V.ext ? [V.cx + vO.a, V.y0 - V.ext - .3] : [V.cx + vO.a, V.y0 - .3]);
  for (const e of [1, -1]) { const holes = []; for (const fy of floors) for (const tx of tracks) { const hw = kind === 'side' ? 2.06 : 2.2, o = kind === 'side' ? Math.sign(tx) * .02 : 0, H = []; H.push([tx + o - hw, fy + BED + .02], [tx + o + hw, fy + BED + .02]); for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI; H.push([tx + o + hw * Math.cos(a), fy + 1.7 + (low && fy < 0 ? .9 : 1.35) * Math.sin(a)]); } holes.push(H); }
    if (mz[e]) { const w = kind === 'side' ? 3.6 : 3.4; holes.push([[mcx - w, MEZ], [mcx + w, MEZ], [mcx + w, MEZ + 2.5], [mcx + w - .5, MEZ + 2.95], [mcx - w + .5, MEZ + 2.95], [mcx - w, MEZ + 2.5]]); }
    g.set(M.conc, CONC).plate(outline, holes, e * HV, -e); }
  // --- escalator: from (x,y,z) low end, direction (dx,dz), rise, dirs [+1 up,-1 down]
  const esc = (x, y, z, dx, dz, rise, units, sx = 1.0) => { const run = rise / T30, L = run + 3.2, w = 1.02, pitch = 1.42; const lat = [-dz, dx]; const P = (o, u, h) => [x + dx * u + lat[0] * o, y + h, z + dz * u + lat[1] * o];
    units.forEach((dir, k) => { const o = (k - (units.length - 1) / 2) * pitch; const hgt = u => u < 1.6 ? 0 : u > 1.6 + run ? rise : (u - 1.6) * T30;
      if (dir) { const n = Math.floor(L / .4); for (let j = 0; j < n; j++) steps.push([...P(o, 0, 0), dir, dx, dz, run, j]); conv.push({ a: P(o, 0, 0), b: P(o, L, rise), dir, w: .62, run, rise }); }
      else { conv.push({ a: P(o, 0, 0), b: P(o, L, rise), dir: 0, w: .62, run, rise }); const n = Math.round(rise / .167), sr = rise / n, st = run / n; g.set(M.gran, '#9a948a'); for (let j = 0; j < n; j++) { const u = 1.6 + j * st, h = (j + 1) * sr; const a = P(o - .55, u, h), b = P(o + .55, u, h), c = P(o + .55, u + st, h), d = P(o - .55, u + st, h); g.quad(a, b, c, d); g.quad(P(o - .55, u, h - sr), P(o + .55, u, h - sr), b, a); } }
      g.set(M.steel, '#a39d94'); for (const s of [-1, 1]) { const q = o + s * (w / 2 + .06), pts = [0, .5, 1.6, 1.6 + run, L - .5, L]; for (let j = 0; j < pts.length - 1; j++) { const u0 = pts[j], u1 = pts[j + 1], h0 = hgt(u0), h1 = hgt(u1), t = .07; const lo = dir ? .30 : .25, a0 = P(q - t, u0, h0 - lo), a1 = P(q - t, u1, h1 - lo), b0 = P(q - t, u0, h0 + .86), b1 = P(q - t, u1, h1 + .86), c0 = P(q + t, u0, h0 - lo), c1 = P(q + t, u1, h1 - lo), d0 = P(q + t, u0, h0 + .86), d1 = P(q + t, u1, h1 + .86); g.set(M.steel, '#a39d94'); g.quad(c0, c1, d1, d0); g.quad(a1, a0, b0, b1); g.set(M.rubber, dir ? '#171514' : BRONZE); g.beam(P(q, u0, h0 + .90), P(q, u1, h1 + .90), .11, .07); } g.set(M.steel, '#a39d94'); for (const u of [0, L]) { const c = P(q, u, hgt(u) + .3); g.box(c[0] - .08, c[1] - .32, c[2] - .08, c[0] + .08, c[1] + .58, c[2] + .08); } }
      if (dir) { g.set(M.steel, '#8f8b85'); for (const [u, h] of [[-.55, 0], [L - .5, rise]]) { const a = P(o - .56, u, h + .012), b = P(o + .56, u, h + .012), c = P(o + .56, u + 1.05, h + .012), d = P(o - .56, u + 1.05, h + .012); g.quad(a, b, c, d); } } });
    // underside truss
    const W = (units.length * pitch) / 2 + .1; g.set(M.conc, '#9b9385'); if (rise < 12) { g.quad(P(W, .8, -.02), P(-W, .8, -.02), P(-W, 1.6 + run, rise - .75), P(W, 1.6 + run, rise - .75)); g.quad(P(-W, 1.6 + run, rise - .75), P(-W, L, rise - .55), P(W, L, rise - .55), P(W, 1.6 + run, rise - .75)); for (const s of [-1, 1]) { const a = P(s * W, .8, -.02), b = P(s * W, 1.6 + run, rise - .75), c = P(s * W, 1.6 + run, rise - .02), d = P(s * W, 1.6, 0); s > 0 ? g.quad(a, b, c, d) : g.quad(b, a, d, c); } }
    return run + 3.2; };
  // --- mezzanines
  for (const e of [1, -1]) { const Mz = mz[e]; if (!Mz) continue; const z0 = e * 66, z1 = e * HV, w = mhw, th = .5; const lo = Math.min(z0, z1), hi = Math.max(z0, z1), x0 = mcx - w, x1 = mcx + w;
    g.set(M.hex, HEXC).quad([x0, MEZ, hi], [x1, MEZ, hi], [x1, MEZ, lo], [x0, MEZ, lo]); g.set(M.conc, '#b0a797').quad([x0 + .3, MEZ - th, lo], [x1 - .3, MEZ - th, lo], [x1 - .3, MEZ - th, hi], [x0 + .3, MEZ - th, hi]);
    for (const s of [-1, 1]) { const x = mcx + s * w; const P = [[x - s * .3, MEZ - th], [x - s * .06, MEZ - th + .12], [x, MEZ - th + .36], [x, MEZ + .82], [x - s * .05, MEZ + .90], [x - s * .20, MEZ + .90], [x - s * .22, MEZ]]; g.set(M.conc, '#b0a797').sweep(s > 0 ? P.slice().reverse() : P, lo, hi); g.set(M.bronze, '#5a3f28').beam([x - s * .13, MEZ + 1.02, lo], [x - s * .13, MEZ + 1.02, hi], .09, .05); for (let z = lo + 1; z < hi; z += 2.4) g.box(x - s * .16, MEZ + .9, z - .02, x - s * .10, MEZ + 1.0, z + .02); }
    // banks down to the platforms
    const banks = kind === 'center' ? [[0, [-1, 1]]] : kind === 'side' ? [[-6.15, [e]], [6.15, [e]]] : [[mcx + side * 1.8, [1]]]; const run = MEZ / T30 + 3.2; // centre: both ways; side: one per platform
    const zb = z0 - e * (run - 1.6); let cuts = [];
    for (const [bx, u] of banks) { const un = kind === 'center' ? (e > 0 ? [1, -1] : [1, -1]) : [bx * e > 0 || kind === 'single' ? 1 : -1]; if (kind !== 'center') un.push(0); esc(bx, 0, zb, 0, e, MEZ, un); const bw = un.length * .71 + .12; cuts.push([bx - bw, bx + bw]); }
    cuts.sort((a, b) => a[0] - b[0]); let xs = x0; g.set(M.conc, '#b0a797'); const front = (a, b) => { if (b - a < .1) return; g.set(M.conc, '#b0a797').box(a, MEZ - th, z0 - e * .16, b, MEZ + .9, z0 + e * .02); g.set(M.bronze, '#5a3f28').beam([a, MEZ + 1.02, z0 - e * .07], [b, MEZ + 1.02, z0 - e * .07], .09, .05); }; for (const [a, b] of cuts) { front(xs, a); xs = b; } front(xs, x1); // parapet with openings
    for (const [a, b] of cuts) g.set(M.conc, '#b0a797').box(a, MEZ - th, z0 - e * .02, b, MEZ - .02, z0 + e * .3);
    // hanging direction sign over the bank, coffer lights below the slab
    const sg = (x, y, z, wd, h, r, f) => { g.set(M.bronze, BRONZE).box(x - wd / 2, y, z - .07, x + wd / 2, y + h, z + .07); g.set(M.sign, '#fff'); if (f >= 0) g.quad([x - wd / 2 + .02, y + .02, z + .075], [x + wd / 2 - .02, y + .02, z + .075], [x + wd / 2 - .02, y + h - .02, z + .075], [x - wd / 2 + .02, y + h - .02, z + .075], r); if (f <= 0) g.quad([x + wd / 2 - .02, y + .02, z - .075], [x - wd / 2 + .02, y + .02, z - .075], [x - wd / 2 + .02, y + h - .02, z - .075], [x + wd / 2 - .02, y + h - .02, z - .075], r); };
    for (const s of [-1, 1]) { const x = mcx + s * w * .52; sg(x, MEZ - th - .62, e * 70, 2.6, .5, S.exit[e], -e); g.set(M.bronze, BRONZE).box(x - 1, MEZ - th - .12, e * 70 - .02, x - .96, MEZ - th, e * 70 + .02).box(x + .96, MEZ - th - .12, e * 70 - .02, x + 1, MEZ - th, e * 70 + .02); }
    g.set(M.emit, '#ffd9a0'); for (let z = 68; z < 92; z += 3) for (const s of [-1, 1]) g.box(mcx + s * w * .45 - .28, MEZ - th - .03, e * z - .28, mcx + s * w * .45 + .28, MEZ - th, e * z + .28, 'Y');
    // fare gates, kiosk, machines
    const zg = e * 82.5; const kx = mcx + Math.min(w - 1.5, 4.0), gx0 = mcx - w + .35, nG = gatesOf(w); for (let k = 0; k <= nG; k++) { const x = gx0 + k * 1.02; g.set(M.steel, '#b8b4ad').box(x - .14, MEZ, zg - .95, x + .14, MEZ + .98, zg + .95, 'y'); g.set(M.rubber, '#202020').box(x - .145, MEZ + .98, zg - .96, x + .145, MEZ + 1.01, zg + .96, 'y'); g.set(M.emit, k % 2 ? '#1d8f46' : '#1d8f46').box(x - .06, MEZ + .80, zg - .955, x + .06, MEZ + .90, zg - .945).box(x - .06, MEZ + .80, zg + .945, x + .06, MEZ + .90, zg + .955); if (k < nG) { g.set(M.glass, '#5d6a6c'); g.box(x + .15, MEZ + .25, zg - .012, x + .30, MEZ + 1.35, zg + .012).box(x + .72, MEZ + .25, zg - .012, x + .87, MEZ + 1.35, zg + .012); } }
    { const kz = e * 82.5, hx = 1.05, hz = 1.5; if (mcx + w - kx > 1.7) { g.set(M.steel, '#b8b4ad').box(kx + hx, MEZ, kz - .04, mcx + w - .1, MEZ + .08, kz + .04); g.set(M.glass, '#5b6f70').box(kx + hx, MEZ + .1, kz - .015, mcx + w - .15, MEZ + 1.15, kz + .015); } g.set(M.bronze, BRONZE).box(kx - hx, MEZ, kz - hz, kx + hx, MEZ + 1.0, kz + hz, 'y').box(kx - hx - .1, MEZ + 2.25, kz - hz - .1, kx + hx + .1, MEZ + 2.5, kz + hz + .1); g.set(M.glass, '#3d4a4c').box(kx - hx + .03, MEZ + 1.0, kz - hz + .03, kx + hx - .03, MEZ + 2.25, kz + hz - .03, 'yY'); g.set(M.bronze, BRONZE); for (const a of [-1, 1]) for (const b of [-1, 0, 1]) g.box(kx + a * hx - .04, MEZ + 1, kz + b * (hz - .04) - .04, kx + a * hx + .04, MEZ + 2.25, kz + b * (hz - .04) + .04, 'yY'); g.set(M.emit, '#ffe2b8').box(kx - .6, MEZ + 2.2, kz - 1, kx + .6, MEZ + 2.24, kz + 1); }
    for (let k = 0; k < 4; k++) { const x = mcx - w + .9 + k * 1.15, z = e * (HV - .42); if (x > mcx - 3.7 - .55) break; g.set(M.bronze, '#4a3322').box(x - .5, MEZ, z - .36, x + .5, MEZ + 2.05, z + .36, 'y'); g.set(M.ad, '#fff'); const f = z - e * .366, r = S.tvm; e > 0 ? g.quad([x + .45, MEZ + .5, f], [x - .45, MEZ + .5, f], [x - .45, MEZ + 2, f], [x + .45, MEZ + 2, f], r) : g.quad([x - .45, MEZ + .5, f], [x + .45, MEZ + .5, f], [x + .45, MEZ + 2, f], [x - .45, MEZ + 2, f], r); }
    for (const x of [-mhw * .3, mhw * .35]) pidsX(mcx + x, e * 77.5, MEZ);
    // hall and the long escalators to the street
    const W = 3.6, zH = HV + 8, Zz = v => e * v; const rise = Mz.rise; g.set(M.hex, HEXC).quad([mcx - W, MEZ, Math.max(Zz(HV), Zz(zH + 1))], [mcx + W, MEZ, Math.max(Zz(HV), Zz(zH + 1))], [mcx + W, MEZ, Math.min(Zz(HV), Zz(zH + 1))], [mcx - W, MEZ, Math.min(Zz(HV), Zz(zH + 1))]);
    g.set(M.conc, CONC); for (const s of [-1, 1]) { const x = mcx + s * W; g.box(x, MEZ, Zz(HV), x + s * .1, MEZ + 3.0, Zz(zH + 1), 'zZ'); } g.quad([mcx - W, MEZ + 3.0, Math.min(Zz(HV), Zz(zH))], [mcx + W, MEZ + 3.0, Math.min(Zz(HV), Zz(zH))], [mcx + W, MEZ + 3.0, Math.max(Zz(HV), Zz(zH))], [mcx - W, MEZ + 3.0, Math.max(Zz(HV), Zz(zH))]);
    g.set(M.emit, '#ffdca8'); for (const x of [-1.8, 1.8]) for (let z = HV + 1; z < zH - 1; z += 2.4) g.box(mcx + x - .07, MEZ + 2.96, Zz(z), mcx + x + .07, MEZ + 3.0, Zz(z + 1.6), 'Y'); sg(mcx, MEZ + 2.3, Zz(HV + 2.2), 3.4, .46, S.exit[e], -e);
    for (const s of [-1, 1]) { const x = mcx + s * (W - .02); g.set(M.ad, '#fff'); for (let k = 0; k < 2; k++) { const za = Zz(HV + 1.6 + k * 3.2), zb2 = Zz(HV + 3.9 + k * 3.2), r = S.ads[(k + (s > 0) * 2) % S.ads.length]; const fl = s * e > 0; g.quad([x, MEZ + .7, fl ? za : zb2], [x, MEZ + .7, fl ? zb2 : za], [x, MEZ + 2.4, fl ? zb2 : za], [x, MEZ + 2.4, fl ? za : zb2], r); } }
    { // inclined tube
      const run2 = rise / T30, R = 3.55, N = 20, seg = 2.0, zS = zH - 1.2, n = Math.ceil((run2 + 5) / seg); const ringAt = d => { const y = MEZ + Math.min(rise, Math.max(0, d - 2.2) * T30); return { y, z: zS + d }; }; const pt = (r, k) => { const a = -.32 + k / N * (Math.PI + .64); return [mcx - R * Math.cos(a), r.y + .95 + R * Math.sin(a) * .98, Zz(r.z)]; };
      const q4 = (a, b, c, d) => e > 0 ? g.quad(b, a, d, c) : g.quad(a, b, c, d), sh = (p, r) => [mcx + (p[0] - mcx) * .975, p[1] - (p[1] - r.y - .95) * .025, p[2]];
      for (let j = 0; j < n; j++) { const a = ringAt(j * seg), b = ringAt((j + 1) * seg), m0 = ringAt(j * seg + .01), m1 = ringAt(j * seg + .22); for (let k = 0; k < N; k++) { g.set(M.conc, CONC); q4(pt(a, k), pt(b, k), pt(b, k + 1), pt(a, k + 1)); g.set(M.paint, '#aaa294'); const p0 = sh(pt(m0, k), m0), p1 = sh(pt(m1, k), m1), p2 = sh(pt(m1, k + 1), m1), p3 = sh(pt(m0, k + 1), m0); q4(p0, p1, p2, p3); q4(pt(m0, k), p0, p3, pt(m0, k + 1)); q4(p1, pt(m1, k), pt(m1, k + 1), p2); } }
      const L = esc(mcx, MEZ, Zz(zH), 0, e, rise, rise > 6 ? [1, 0, -1].map(v => v) : [1, 0, -1]); // up, stair, down
      const end = zH + L; g.set(M.hex, HEXC).quad([mcx - W, MEZ + rise, Math.max(Zz(end - 1), Zz(end + 4))], [mcx + W, MEZ + rise, Math.max(Zz(end - 1), Zz(end + 4))], [mcx + W, MEZ + rise, Math.min(Zz(end - 1), Zz(end + 4))], [mcx - W, MEZ + rise, Math.min(Zz(end - 1), Zz(end + 4))]);
      g.set(M.day, '#fff'); const zd = Zz(zS + n * seg + .1), y0 = MEZ + rise - .5, y1 = y0 + 6.2; e > 0 ? g.quad([mcx + 4, y0, zd], [mcx - 4, y0, zd], [mcx - 4, y1, zd], [mcx + 4, y1, zd], [0, 0, 1, 1]) : g.quad([mcx - 4, y0, zd], [mcx + 4, y0, zd], [mcx + 4, y1, zd], [mcx - 4, y1, zd], [0, 0, 1, 1]);
      // sloping infill beside the balustrades with uplights
      for (const s of [-1, 1]) { const xa = mcx + s * 2.2, xb = mcx + s * 3.6; g.set(M.conc, '#8f877a'); const a = [xa, MEZ + .55, Zz(zH + 1.2)], b = [xb, MEZ + .55, Zz(zH + 1.2)], c = [xb, MEZ + rise + .55, Zz(zH + 1.2 + run2)], d = [xa, MEZ + rise + .55, Zz(zH + 1.2 + run2)]; (s * e > 0) ? g.quad(b, a, d, c) : g.quad(a, b, c, d); g.set(M.emit, '#ffd8a0'); for (let q = 1.5; q < run2; q += 3) { const y = MEZ + .6 + q * T30; g.beam([mcx + s * 3.0, y, Zz(zH + 1.2 + q)], [mcx + s * 3.0, y + 1.2 * T30, Zz(zH + 1.2 + q + 1.2)], .1, .05); } }
      Mz.top = [mcx, MEZ + rise, Zz(end + .4)]; Mz.dirz = e; Mz.lanes = conv.slice(-3); }
  }
  // --- transfer escalators from the side platforms down to the crossing level
  if (spec.dn) for (const s of [-1, 1]) { const run = LOW / T30 + 3.2, x = s * (7.9 + run - .6); esc(x, -LOW, spec.dn.z, -s, 0, LOW, s > 0 ? [1, -1] : [1, -1]); }
  if (low) { const run = LOW / T30 + 3.2; esc(side * 5.85, -LOW, (run / 2), 0, -1, LOW, [1]); g.set(M.conc, '#b0a797'); const h0 = Math.min(...ho), h1 = Math.max(...ho); g.box(h0 - .1, 0, holeZ[0] + .6, h0, 1.0, holeZ[1]).box(h1, 0, holeZ[0] + .6, h1 + .1, 1.0, holeZ[1]).box(h0 - .1, 0, holeZ[1], h1 + .1, 1.0, holeZ[1] + .12); }

  // ---------------- meshes
  const A = new Float32Array(3); const u = { ...G, uL: { value: LS.map(l => new THREE.Vector4(l.x, l.y, l.I, 0)) }, uOcc: { value: LS.map(l => new THREE.Vector2(l.ex, l.ey)) }, uVa: { value: new THREE.Vector4(V.cx, V.a, V.y0, V.b) }, uVb: { value: new THREE.Vector4(V.n, HV, low, V.ext) },
    uMzA: { value: mz[1] ? new THREE.Vector4(66, HV + 1, mhw, mcx) : new THREE.Vector4() }, uMzB: { value: mz[-1] ? new THREE.Vector4(-HV - 1, -66, mhw, mcx) : new THREE.Vector4() }, uEx: tex.uEx, uDay: tex.uDay, uRise: { value: [mz[1]?.rise || 0, mz[-1]?.rise || 0] }, uFlash: { value: new THREE.Vector2() }, uTrain: { value: new THREE.Vector2() }, uAtlas: { value: tex.atlas }, uPids: { value: tex.pids }, uCamL: { value: new THREE.Vector3() }, uOM: { value: new THREE.Matrix4() }, uOA: { value: new THREE.Vector4() }, uOB: { value: new THREE.Vector4() } };
  const stat = new THREE.Mesh(g.build(), matStatic(u)); stat.frustumCulled = false; group.add(stat);
  const ring = vaultRing(V, LS, spec.vault, low), mv = matVault(u); mv.fragmentShader = mv.fragmentShader.replace('PITCH', ring.P.toFixed(3)); const m4 = new THREE.Matrix4(), CH = 7; for (let c = 0; c < CH; c++) { const k0 = Math.round(ring.n * c / CH), k1 = Math.round(ring.n * (c + 1) / CH), vault = new THREE.InstancedMesh(ring.g, mv, k1 - k0); for (let k = k0; k < k1; k++) vault.setMatrixAt(k - k0, m4.makeTranslation(0, 0, (k - ring.n / 2) * ring.P)); vault.computeBoundingSphere(); group.add(vault); }
  { const e = (2 * HV - ring.n * ring.P) / 2; if (e > .02) { /* closing strips handled by the end wall overlap */ } }
  if (steps.length) { const sb = new GB(); sb.set(0, '#8a8680'); sb.quad([-.5, 0, .4], [.5, 0, .4], [.5, 0, 0], [-.5, 0, 0]); sb.set(0, '#6d6963'); sb.quad([-.5, -.231, .0], [.5, -.231, .0], [.5, 0, .0], [-.5, 0, .0]); sb.set(0, '#d9a531'); sb.quad([-.5, .002, .04], [.5, .002, .04], [.5, .002, 0], [-.5, .002, 0]).quad([-.5, .002, .4], [-.46, .002, .4], [-.46, .002, 0], [-.5, .002, 0]).quad([.46, .002, .4], [.5, .002, .4], [.5, .002, 0], [.46, .002, 0]);
    const ig = new THREE.InstancedBufferGeometry(), b = sb.build(); ig.index = b.index; for (const k of ['position', 'normal', 'cm', 'uv']) ig.setAttribute(k, b.attributes[k]); const e0 = new Float32Array(steps.length * 4), e1 = new Float32Array(steps.length * 4); steps.forEach((s, i) => { e0.set(s.slice(0, 4), i * 4); e1.set(s.slice(4), i * 4); }); ig.setAttribute('e0', new THREE.InstancedBufferAttribute(e0, 4)); ig.setAttribute('e1', new THREE.InstancedBufferAttribute(e1, 4)); ig.instanceCount = steps.length; const sm = new THREE.Mesh(ig, matSteps(u)); sm.frustumCulled = false; group.add(sm); }
  // the groin where two vaults meet: one heavy cast rib along the curve of intersection
  function groin(o) { const m = u.uOM.value, U = o.V, q = new THREE.Vector3(), ell = (x, y, z) => { q.set(x, y, z).applyMatrix4(m); return q.y < -1.9 ? 9 : Math.pow(Math.abs(q.x - U.cx) / U.a, U.n) + Math.pow(Math.max(q.y - U.y0, 0) / U.b, U.n); }; const gb = new GB().set(M.conc, CONC), z0 = spec.up.z;
    for (const s of [-1, 1]) { const C = []; for (let k = 0; k <= 96; k++) { const [x, y] = vP(V, k / 96 * Math.PI); if (ell(x, y, z0) >= 1) { C.push(null); continue; } let a = 0, b = 40; for (let i = 0; i < 24; i++) { const h = (a + b) / 2; ell(x, y, z0 + s * h) < 1 ? a = h : b = h; } C.push(new THREE.Vector3(x, y, z0 + s * a)); }
      const F = C.map((p, k) => { if (!p) return null; const a = C[k - 1] || p, b = C[k + 1] || p, t = b.clone().sub(a).normalize(), n = new THREE.Vector3((p.x - V.cx) / V.a / V.a, (p.y - V.y0) / V.b / V.b, 0).normalize(); n.addScaledVector(t, -n.dot(t)).normalize(); const w = t.clone().cross(n); return [[-.27, .62], [-.27, -.10], [.27, -.10], [.27, .62]].map(([i, j]) => p.clone().addScaledVector(w, i).addScaledVector(n, j).toArray()); });
      for (let k = 0; k < F.length - 1; k++) if (F[k] && F[k + 1]) for (let j = 0; j < 3; j++) gb.quad(F[k][j], F[k + 1][j], F[k + 1][j + 1], F[k][j + 1]); }
    const me = new THREE.Mesh(gb.build(), matStatic(u)); me.material.side = THREE.DoubleSide; me.frustumCulled = false; group.add(me); me.updateMatrixWorld(); }
  return { group, u, V, spec, conv, mz, mcx, mhw, plat, tracks, floors, low, tris: g.tris + ring.g.index.count / 3 * ring.n, setOther(o) { u.uOM.value.copy(o.group.matrixWorld).invert().multiply(group.matrixWorld); u.uOA.value.copy(o.u.uVa.value); u.uOB.value.copy(o.u.uVb.value); if (spec.up) groin(o); }, dispose() { group.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); m.isInstancedMesh && m.dispose(); }); } };
}
