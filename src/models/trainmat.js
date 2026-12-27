// Material of the Metro cars: lighting shared by every part, and the glass. The look of single surfaces lives with their shapes: SURF7 in body7.js, SURF6 in body6.js, SURFI in traininside.js.
//
// A surface branch reads: m (surface id, X in trainkit.js), c (colour, linear), y and z (metres on the car), vLo, Nl (normal on the car), N, V, T (along the car), up, open (door 0..1),
//   fw, fd (pixel size in metres), n1 n2 n3 (noise), dc (decal), vI0 = [door right, door left, sign row, older], vI1 = [0 leading cab, 1 rear cab, 2 coupled cab, -1 no cab; metres along the track; direction; car number].
// and sets: c, s.rough, s.metal, s.dn (bump), s.emit, inside (0..1, lit by the car's own light), lit (reflects the light rows), gloss, blur (0 mirror .. 1 brushed, 2 = brushed steel of the 7000 series, steel() below), shiny (1 = reflects the sky by day).
import * as THREE from 'three';
import { patch } from '../core/shading.js';
import { X } from './trainkit.js';
import { T7 } from './traindims.js';
import { SURF7 } from './body7.js';
import { SURF6 } from './body6.js';
import { SURFI, ILIGHT } from './traininside.js';
const f = v => v.toFixed(4), CE = T7.inside.ceil;
const VARY = 'varying vec4 vI0,vI1;varying vec3 vLo,vCl,vNl;varying vec2 vUvT;flat varying float vMt;varying vec3 vCt;';
const GLSL = /* glsl */`
uniform vec4 uTS[3],uTB[3]; uniform float uUG,uExT; uniform sampler2D uDest,uDec,uMap; ${VARY}
const vec3 WARM=vec3(1.,.86,.66);
#define IL ${ILIGHT}
/* uTS: x,y,z,yaw of the lit stations close by, uTB: half length, then which wall of a train the track lights hit: x normal * (y * local x + z) > 0; vI1 = rear flag, metres along the track, direction, car number */
vec3 stLoc(int i,vec3 d){float c=cos(uTS[i].w),s=sin(uTS[i].w);return vec3(d.x*c+d.z*s,d.y,-d.x*s+d.z*c);}
float inSt(vec3 p){float a=0.;for(int i=0;i<3;i++){if(uTB[i].x<=0.)continue;vec3 d=stLoc(i,p-uTS[i].xyz);a=max(a,smoothstep(uTB[i].x+2.,uTB[i].x-4.,abs(d.z))*smoothstep(11.,9.,abs(d.x))*step(-3.,d.y)*step(d.y,12.));}return a;}
/* what a mirror on the car sees in the station: floor, parapet, light trough, coffered vault. b = blur 0..1 */
vec3 stRef(vec3 p,vec3 r,float b){vec3 o=vec3(0.);for(int i=0;i<3;i++){if(uTB[i].x<=0.)continue;vec3 l=stLoc(i,p-uTS[i].xyz);if(abs(l.x)>11.||abs(l.z)>uTB[i].x+2.||l.y<-3.||l.y>12.)continue;vec3 q=stLoc(i,r);
  float sx=q.x>0.?1.:-1.,t=min((8.7*sx-l.x)/(abs(q.x)<.03?.03*sx:q.x),70.);vec3 h=l+q*t;float w=.06+b*1.5;
  float cz=abs(fract(h.z/2.4)-.5),cy=abs(fract(h.y/1.55)-.5),rib=max(smoothstep(.36,.44,cz),smoothstep(.34,.44,cy));
  float v=mix(1.05,.40,smoothstep(1.2,6.5,h.y))*mix(mix(.58,1.12,rib),.84,b);
  vec3 c=WARM*v; c=mix(WARM*.40,c,smoothstep(1.1-w,1.1+w,h.y)); c+=WARM*1.1*exp(-pow((h.y-1.25)/(.12+b*.9),2.))*(1.-.6*b);
  float tf=q.y<0.?-l.y/q.y:99.;float fx=abs(l.x+q.x*tf);vec3 fl=mix(vec3(.030,.026,.022),vec3(.17,.075,.05),smoothstep(3.6-w*.3,3.9+w*.3,fx)*step(fx,9.)); c=mix(fl,c,smoothstep(-w,w,h.y));
  c*=smoothstep(uTB[i].x+1.,uTB[i].x-6.,abs(h.z)); return c;}
  float ph=abs(fract((vI1.y+vLo.z*vI1.z)/15.)-.5)*15.;return vec3(.012,.011,.010)+vec3(1.,.8,.5)*.22*exp(-ph*1.2)*smoothstep(-.2,.5,r.y);}
/* open sky, darker ground and a soft skyline */
/* broad soft light and dark bands that slide along brushed steel as the viewer moves */
float sheen(float z,float y,vec3 r,vec3 T,float id){float q=z+dot(r,T)*2.2;float a=dcN(vec2(q*.062+id*.13,y*.035+.3)).r,b=dcN(vec2(q*.021+id*.31,y*.012+.7)).r,c=dcN(vec2(z*.17+id*.07,y*.05+.1)).r;return .52+.95*smoothstep(.15,.85,a*.45+b*.40+c*.15)+.42*smoothstep(.58,.80,b*.5+a*.5);}
/* reflections in brushed steel: a few broad soft bands, 0.3 to 0.6 m wide, that run up the car, waver a little and slide as the viewer moves */
float bands(float z,float y,vec3 r,vec3 T,float id){float q=z+dot(r,T)*1.3+.10*sin(y*2.3+z*.8+id);float a=dcN(vec2(q*.150+id*.13,y*.018+.3)).r,b=dcN(vec2(q*.37+id*.31,y*.030+.7)).r;return smoothstep(.22,.78,a*.6+b*.4);}
/* light that the strip beside the track throws on the lower side facing it */
float trackLit(vec3 p,vec3 n){float a=0.;for(int i=0;i<3;i++){if(uTB[i].x<=0.)continue;vec3 d=stLoc(i,p-uTS[i].xyz),m=stLoc(i,n);if(abs(d.x)>11.||d.y<-3.||d.y>9.)continue;a=max(a,smoothstep(.2,.9,m.x*sign(uTB[i].y*d.x+uTB[i].z))*smoothstep(uTB[i].x+2.,uTB[i].x-4.,abs(d.z)));}return a;}
vec3 dayRef(vec3 r,float b){vec3 g=uHorizon*vec3(.23,.21,.18);return mix(g,dcSky(vec3(r.x,max(r.y,.0),r.z))*mix(.62,1.,smoothstep(.02,.35+b*.3,r.y)),smoothstep(-.02-b*.4,.03+b*.4,r.y));}
/* light panels of the car itself, seen in a glossy surface inside it */
vec3 carRef(vec3 q,vec3 r){if(r.y>.01){float t=(${f(CE - .035)}-q.y)/r.y;vec3 h=q+r*t;return IL*(abs(h.x)<1.45?1.9*smoothstep(.26,.10,abs(abs(h.x)-.82))+.16:.45);}return IL*.10;}
`;
/** surfaces both types share: rubber, underfloor, wheels, door lamp, signs, head and tail lamps, windows of far cars */
const SHARED = /* glsl */`
    if(m==${X.rubber}){s.rough=.55;gloss=.035;blur=.4;}
    else if(m==${X.under}){s.rough=.8;c*=.75+.5*n2.g;}
    else if(m==${X.wheel}){s.metal=.7;s.rough=.35;gloss=.3;blur=.8;}
    else if(m==${X.orange}){s.rough=.5;}
    else if(m==${X.lamp}){float o=open>.02?1.:0.;if(o>.5&&open<.98)o=.35+.65*step(.5,fract(uTime*2.));s.emit+=vec3(4.2,.05,.26)*o;}
    else if(m==${X.dest}){vec2 u=vUvT;vec4 t=texture(uDest,vec2(u.x,(vI0.z+clamp(u.y,.02,.98))/16.));vec2 gd=vec2(u.x*2.*128.,u.y*16.);float f=1.-smoothstep(.25,.6,max(fwidth(gd.x),fwidth(gd.y)));float dr=length(fract(gd)-.5),dt=mix(.62,1.25*smoothstep(.52,.34,dr),f);vec3 e=t.rgb*t.rgb;c=mix(vec3(.030,.034,.038),vec3(.050,.055,.060),f*smoothstep(.44,.36,dr));s.emit+=e*dt*3.2;}
    else if(m==${X.head}||m==${X.rear}||m==${X.marker}){vec2 q=vUvT*2.-1.;float r=length(q),R=vI1.x>.5?1.:0.;float on=vI1.x>1.5?0.:m==${X.rear}?R:1.-R;vec3 e=m==${X.rear}?vec3(2.6,.07,.035):vec3(1.,.90,.72)*(m==${X.head}?9.:3.4);float pt=m==${X.rear}?.55+.45*step(.4,length(fract(q*4.)-.5)):.35+1.2*exp(-r*r*3.5);if(vI0.w<.5){ /* 7000: ring with screws, then the lens. Unlit tail lamps are dark grey, the small upper ones dark red */
      bool hi=y>2.5;float a=atan(q.y,q.x),rl=hi?.74:m==${X.rear}?.70:.735,px=fwidth(r),ln=1.-smoothstep(rl-px,rl+px,r);if(ln<.5){float sc=length(vec2(fract(a/6.2832*8.)-.5,1.)*vec2(6.2832*r/8.,0.)+vec2(0.,r-(rl+1.)*.5));c=hi?vec3(.012):vec3(.55,.54,.52)*(1.-.75*smoothstep(.055,.04,sc))*(1.-.5*smoothstep(.05,0.,r-rl));s.metal=hi?0.:.8;gloss=hi?.04:.92;blur=.8;s.rough=.35;}
      else{float k=r/rl,fc=.65+.35*sin(a*8.+3.*sin(k*9.));bool td=m==${X.rear};c=td?(hi?vec3(.16,.010,.012):vec3(.045,.045,.047)*(.7+.6*step(.5,fract(q.y*7.)))):vec3(.34,.33,.31)*fc;float hot=exp(-k*k*7.);vec3 L=td?vec3(3.0,.03,.03)*(.45+.55*step(.32,length(fract(q*5.)-.5))):m==${X.head}?vec3(1.,.80,.50)*(.9*fc*(1.-.45*k)+11.*hot):vec3(.80,.92,1.)*(1.1+3.5*hot);s.emit+=L*on;gloss=.18;blur=.1;s.rough=.15;}
    }else{c=m==${X.rear}?vec3(.22,.012,.010):vec3(.42,.43,.44)*(.6+.4*sin(atan(q.y,q.x)*16.)*smoothstep(.2,.8,r));s.emit+=e*pt*on;s.rough=.1;gloss=.3;blur=.1;}}
    else if(m==${X.winfar}){ /* far window: dark glass, or the bright cabin behind it */
      float nt=max(uUG,uNight);vec3 cab=vI1.x>=0.&&z<-10.?vec3(.08):mix(vec3(.10,.12,.20),vec3(.62,.61,.60),smoothstep(2.02,2.16,y))*(.75+.5*n2.g)+vec3(.55)*smoothstep(2.50,2.62,y);if(z<-10.9&&vI1.x>=0.)cab*=.25;else if(abs(z)>11.1)cab=vec3(.50,.60,.70)*(.7+.6*n2.g);s.emit+=cab*mix(.10,.62,nt);c=vec3(.012);s.rough=.08;gloss=.30;blur=.05;shiny=1.;}
`;
export function trainMaterials(uni) {
  const vp = `attribute vec4 cm;attribute float dr;attribute vec4 i0,i1;${VARY}`;
  const vx = `vLo=position;vNl=normal;{float a=abs(dr);if(a>.5){float o=dr>0.?i0.x:i0.y;transformed.z+=(a<1.5?1.:-1.)*o*.62;}}vI0=i0;vI1=i1;vUvT=uv;vMt=cm.a;vCt=cm.rgb/255.;vCt*=vCt;{mat3 R=mat3(instanceMatrix);vCl=(uCamPos-instanceMatrix[3].xyz)*R;}`;
  const mat = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }), { key: 'metrocar', uniforms: uni, vertexPars: vp, vertex: vx, fragmentPars: GLSL, surface: /* glsl */`
    int m=int(vMt+.5);vec3 c=vCt;float y=vLo.y,z=vLo.z,inside=0.,gloss=0.,blur=.0,lit=0.,shiny=0.;vec3 Vl=normalize(vCl-vLo),up=vec3(0.,1.,0.),T=normalize(cross(up,N)+vec3(1e-4)),Nl=normalize(vNl);
    float open=vLo.x>0.?vI0.x:vI0.y,fw=fwidth(y)+1e-5,fd=length(fwidth(vLo));vec4 n1=dcN(vec2(z*.11+vI1.w*.17,y*.045)),n2=dcN(vec2(z*.55,y*.10+vI1.w*.3)),n3=dcN(vec2(z*.35,y*9.));
    /* decals: 0..1 atlas, 2..6 digits of the car number */
    vec2 du=vUvT,gx=dFdx(vUvT),gy=dFdy(vUvT);if(vUvT.x>1.5){vec2 k2=vec2(${(104 / 2048).toFixed(6)},${(160 / 2048).toFixed(6)});gx*=k2;gy*=k2;float k=floor(vUvT.x-2.),dg=mod(floor(vI1.w/pow(10.,k)+.01),10.);du=vec2((dg+fract(vUvT.x))*${(104 / 2048).toFixed(6)},1.-(1.-vUvT.y)*${(160 / 2048).toFixed(6)});}
    vec4 dc=textureGrad(uDec,clamp(du,0.,1.),gx,gy);if(vUvT.x<-.5||m==${X.dest}||m==${X.led}||m==${X.strip}||m>=${X.head}&&m<=${X.rear}||m==${X.marker})dc=vec4(0.);
${SURF7}${SURF6}${SURFI}${SHARED}    c=mix(c,dc.rgb*dc.rgb,dc.a);if(dc.a>.5&&m==${X.steel})s.metal*=.6;s.albedo=c;
    if(inside>0.){float dn=.60+.40*N.y*.5+.20*abs(Nl.x);float oc=mix(.58,1.,smoothstep(0.,.75,y-1.03))*(m==${X.ceil}?.8:1.);vec3 E=IL*.86*dn*oc*inside;float k=uUG>.5?1.:mix(m==${X.cabin}?1.7:.50,.80,uNight);s.emit+=c*E*k;
      if(lit>0.){float F=.04+.55*pow(1.-max(dot(N,V),0.),4.);vec3 wr=reflect(-V,N);s.emit+=(m==${X.tube}?c*(.10+1.5*smoothstep(.0,.35,wr.y)*smoothstep(1.02,.55,wr.y)+.35*smoothstep(-.9,-.3,wr.y)*smoothstep(.0,-.3,wr.y))+pow(max(wr.y,0.),18.)*.5:carRef(vLo,vec3(-Vl.x,abs(Vl.y),-Vl.z))*F)*min(lit,1.)*k*(m==${X.floor}?1.:.7);}
      if(uUG<.5)s.ao=.35;}
    if(uUG>.5){s.ao=0.;if(inside<=0.){float st=inSt(vWp);vec3 Nn=normalize(N+s.dn);
      vec3 E=mix(vec3(.105,.082,.06),vec3(.30,.26,.21),Nn.y*.5+.5)*2.1*st+WARM*st*.34*max(-Nn.y*.5+.5,0.)*smoothstep(2.4,.3,y)+vec3(.012,.012,.014);
      float ph=abs(fract((vI1.y+vLo.z*vI1.z)/15.)-.5)*15.;E+=(1.-st)*vec3(1.,.8,.5)*.35*exp(-ph*.9)*smoothstep(.2,1.,abs(Nl.x));s.emit+=c*E*(1.-min(gloss,.9)*.72);
      if(gloss>0.){vec3 r=reflect(-V,Nn),R;if(blur>1.5){R=(.56*stRef(vWp,normalize(r+up*.40),1.)+.44*stRef(vWp,normalize(r-up*.24),1.))*mix(.58,.86,bands(z,y,r,T,vI1.w))*vec3(.70,.59,.415);R+=vec3(1.,.90,.64)*1.4*trackLit(vWp,normalize(N))*smoothstep(1.75,.85,y);}else if(blur>.5)R=.28*stRef(vWp,normalize(r+up*.38),blur)+.44*stRef(vWp,r,blur)+.28*stRef(vWp,normalize(r-up*.30),blur);else R=stRef(vWp,r,blur);if(blur>.7&&blur<.9)R*=vec3(.70,.59,.42);if(blur>.9&&blur<1.5)R*=mix(1.,sheen(z,y,r,T,vI1.w),.75);
        float F=pow(1.-max(dot(Nn,V),0.),5.);bool me=s.metal>.3;s.emit+=me?mix(c,vec3(1.),F*.6)*R*gloss*1.35:R*(gloss*.55+(.75-gloss*.5)*F);}}
      s.emit*=uExT*1.15; s.emit=mix(s.emit,vec3(.050,.040,.031)*uExT,1.-exp(-length(uCamPos-vWp)*.0021)); s.albedo*=0.; s.metal=0.; s.dn=vec3(0.); }
    else if(inside<=0.&&s.metal>.2&&blur>.3){vec3 Nn=normalize(N+s.dn),r=reflect(-V,Nn);vec3 R=.28*dayRef(normalize(r+up*.30),min(blur,1.)*.5)+.46*dayRef(r,min(blur,1.)*.35)+.26*dayRef(normalize(r-up*.22),min(blur,1.)*.5);if(blur>1.5){float b=bands(z,y,r,T,vI1.w);s.albedo*=mix(.55,1.45,b);R*=mix(.60,1.45,b)*mix(.66,1.16,smoothstep(-.45,.35,r.y));R+=vec3(1.,.93,.76)*.22*uSunColor.g*smoothstep(.74,.98,b)*(1.-uNight)*.3;}else if(blur>.9)R*=sheen(z,y,r,T,vI1.w)*mix(1.,.45+.62*smoothstep(-.42,.30,r.y),.8)*1.25;R=mix(R,vec3(dot(R,vec3(.3,.55,.15))),.68)*vec3(1.03,1.,.95);float F=pow(1.-max(dot(Nn,V),0.),5.);s.emit+=mix(c,vec3(1.),F*.5)*R*s.metal*mix(.96,.75,uNight);s.albedo*=blur>1.5?.24:1.-.45*s.metal;s.metal=.0;s.rough=.42;}
    else if(shiny>0.){vec3 r=reflect(-V,normalize(N+s.dn));float F=.045+.95*pow(1.-max(dot(N,V),0.),5.);s.emit+=dayRef(r,0.)*(F+.02)*1.1*shiny*mix(1.,.06,uNight);s.rough=.6;}` });
  // glass: 0 side window, 1 door window, 2 windshield, 3 printed screens inside
  const glass = patch(new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 1, metalness: 0, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }), { key: 'metroglass', uniforms: uni, vertexPars: vp, vertex: vx, fragmentPars: GLSL, surface: /* glsl */`{
    int m=int(vMt+.5);float ca=abs(dot(N,V)),F=.05+.95*pow(1.-ca,5.);vec3 r=reflect(-V,N),R=vec3(0.),tint=vec3(.004,.006,.006);float a=.20,ex=uUG>.5?uExT*1.15:1.;vec3 Vl=normalize(vCl-vLo);bool inn=abs(vCl.x)<1.45&&abs(vCl.z)<11.3&&vCl.y>.8&&vCl.y<3.2;
    if(m==3){vec4 p=texture(uDec,vUvT);float k=uUG>.5?1.:mix(.45,.8,uNight);a=mix(.13,.93,p.a);R=mix(IL*.10*vec3(.62,.86,.84),p.rgb*p.rgb*IL*.62,p.a)*k+IL*F*.35*k;s.ao=0.;}
    else if(inn){float k=uUG>.5?1.:mix(.12,.8,uNight);vec3 q=vec3(Vl.x,-Vl.y,-Vl.z);float t=abs(2.7/max(abs(q.x),.05));float hy=vLo.y+q.y*t;vec3 w=mix(vec3(.05,.07,.15),vec3(.52,.52,.55),smoothstep(1.95,2.1,hy))+vec3(1.4)*smoothstep(${f(CE - .155)},${f(CE - .075)},hy)*smoothstep(${f(CE + .325)},${f(CE + .025)},hy);float wz=abs(fract((vLo.z+q.z*t)/1.35)-.5);w*=mix(1.,.18,smoothstep(.40,.36,wz)*smoothstep(1.86,1.92,hy)*smoothstep(2.72,2.66,hy));R=w*IL*(F*.85+.035)*k;a=uUG>.5?.16:.10;s.ao=0.;}
    else{R=(uUG>.5?stRef(vWp,r,0.):dayRef(r,0.)*mix(1.,.10,uNight))*(F+(uUG>.5?.085:.05));a=uUG>.5?.16:mix(m==2?.40:.56,.22,uNight);s.ao=0.;}
    a=clamp(a+F*.85,0.,1.);s.albedo=vec3(0.);s.emit+=(R*ex+tint)/max(a,.05);diffuseColor.a=a;s.rough=1.;}` });
  return { mat, glass };
}
