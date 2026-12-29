// One shader draws every ordinary building in the city. A 32-byte style record per building (public/data/bldrec.bin,
// written by pipeline/facades.py, documented in docs/FACADES.md) says what kind of facade to compose on each wall.
// All edges use box-filtered coverage (pc = integral of a pulse train), so a facade converges to its true average colour
// with distance instead of shimmering. Glass mirrors the real street (core/reflect.js); shops show layered displays (core/shopart.js). Interior mapping idea after Open Cambridge rooms.js (MIT), rewritten for metres.
import { REFLECT } from './reflect.js';
import { DECAL } from './shopart.js';
export const FRAME_PAL = ['#ece9e1', '#d9cfb8', '#1b1c1e', '#33291f', '#6b563b', '#a9adb0', '#6f7375', '#23382d', '#6f9a87', '#7a2620', '#27344a', '#6a4527', '#b08a3c', '#3a3e42', '#9a8a70', '#4b6a86'];
export const AWN_PAL = [null, '#1f4a33', '#6b1c26', '#1d2a44', '#1c1c1e', '#a3271f', '#d8cdb4', '#3d6b8c', '#7a7f82', '#c46a2a', '#4d5b2e', '#5a3a28', '#20605f', '#c9a23a', '#8d8f88', '#5b2a52'];
const srgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => Math.pow(v / 255, 2.2).toFixed(4)).join(','); };
const pal = (name, a) => `const vec3 ${name}[${a.length}]=vec3[${a.length}](${a.map(h => `vec3(${srgb(h || '#000000')})`).join(',')});`;

export const VERT_PARS = /* glsl */`
attribute float bid;attribute vec2 wuv,wdim;attribute vec4 kind,wx;
uniform highp sampler2D uRec,uRoof,uBState;uniform float uFar;uniform int uOwn;
flat varying vec4 r0,r1,r2,r3,r4,r5,r6,r7,vK,vF,vG,vX;varying vec2 vUV;flat varying vec2 vWH;
vec3 bLin(vec3 c){return pow(c,vec3(2.2));}
float bHash(float p){return fract(sin(p*127.1)*43758.5453);}
`;
export const HIDE = /* glsl */`{int b=int(bid+.5);float st=texelFetch(uBState,ivec2(b&255,b>>8),0).r*255.;if(st>1.5||(uFar>.5&&st>.5))transformed=vec3(0.);}`;
export const VERT = /* glsl */`
{int b=int(bid+.5);if(wx.y>239.5)b=uOwn+int(wx.y+.5)-240; /* this wall has a record of its own ("fronts" in the spec) */
 ivec2 tc=ivec2((b&255)*8,b>>8);vK=kind;vX=wx;vUV=wuv/64.;vWH=wdim/64.;
 float sd=bHash(float(b)*.0137+.11);
 if(kind.x>.5&&kind.x<2.5){r0=texelFetch(uRoof,ivec2(b&255,b>>8),0);r0.rgb=bLin(r0.rgb);r0.a*=255.;r1=r2=r3=r4=r5=r6=r7=vec4(0.);vF=vG=vec4(sd);}
 else{
  r0=texelFetch(uRec,tc,0);r1=texelFetch(uRec,tc+ivec2(1,0),0);r2=texelFetch(uRec,tc+ivec2(2,0),0);r3=texelFetch(uRec,tc+ivec2(3,0),0);
  r4=texelFetch(uRec,tc+ivec2(4,0),0)*255.;r5=texelFetch(uRec,tc+ivec2(5,0),0)*255.;r6=texelFetch(uRec,tc+ivec2(6,0),0)*255.;r7=texelFetch(uRec,tc+ivec2(7,0),0)*255.;
  r0=vec4(bLin(r0.rgb),r0.a*255.);r1=vec4(bLin(r1.rgb),r1.a*255.);r2=vec4(bLin(r2.rgb),r2.a*255.);r3=vec4(bLin(r3.rgb),r3.a*255.);
  /* fit whole bays and floors to this wall. src/modules/buildings.js fit() mirrors this exactly */
  float W=vWH.x,H=vWH.y,m=W<2.4?min(.3,W*.12):.45,bay=max(r4.y*.05,.8),g=r6.y*.05,cap=r7.x*.05,fh=max(r6.x*.025,2.2);
  float n=W<.9?0.:max(1.,floor((W-2.*m)/bay+.5));float bw=(W-2.*m)/max(n,1.);
  float top=max(H-cap,H*.6);if(H<g+1.2){g=max(top,.1);}
  float nf=max(0.,floor((top-g)/fh+.4));if(nf<.5)top=g;
  vF=vec4(n,bw,nf,nf>.5?(top-g)/nf:fh);vG=vec4(g,top,m,sd);
 }}
${HIDE}`;

export const FRAG_PARS = /* glsl */`
${REFLECT}
uniform highp sampler2D uShop;uniform mediump sampler2DArray uShopArt;uniform float uShopLod;
flat varying vec4 r0,r1,r2,r3,r4,r5,r6,r7,vK,vF,vG,vX;varying vec2 vUV;flat varying vec2 vWH;
${pal('FPAL', FRAME_PAL)}
const vec3 GTINT[8]=vec3[8](vec3(.92,.95,.94),vec3(.55,.58,.60),vec3(.60,.46,.32),vec3(.42,.58,.74),vec3(.44,.66,.56),vec3(.40,.64,.68),vec3(.22,.25,.28),vec3(.62,.68,.74));
const float GF0[8]=float[8](.12,.19,.20,.27,.21,.25,.20,.46);
float bBit(float b,float i){return mod(floor(b/exp2(i)),2.);}
float bx(float x,float a,float w){return clamp((a-abs(x))/w+.5,0.,1.);}
float pI(float x,float p,float a){float k=floor(x/p+.5);return k*2.*a+clamp(x-p*k,-a,a);}
/* box-filtered coverage of pulses |x|<a repeated every p, over a footprint w */
float pc(float x,float p,float a,float w){return clamp((pI(x+.5*w,p,a)-pI(x-.5*w,p,a))/w,0.,1.);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float H2(float a,float b){return dcHash(vec2(a*.731+.37,b*1.173+.61));}
float bHashF(float p){return fract(sin(p*12.9898+4.1414)*43758.5453);}
/* what a window mirrors: sky above the roofs across the street, sunlit or shaded building faces below */
vec3 bMirror0(vec3 R,float hgt){
  float az=atan(R.x,R.z)*3.1;float el=R.y/max(length(R.xz),.05);float sk=(16.+20.*dcN(vec2(az*.043+vG.w,.31)).r-hgt)/26.;
  vec3 c=dcSky(vec3(R.x,max(R.y,.02),R.z));float f=smoothstep(sk+.05,sk-.05,el);
  if(f>0.){float w=step(.42,fract(az*4.))*step(.45,fract(el*7.));float sunf=max(dot(normalize(vec3(-R.x,0.,-R.z)),uSunDir),0.);
    vec3 b=mix(vec3(.36,.30,.25),vec3(.46,.43,.38),fract(floor(az*1.3)*.37))*(uHorizon*.42+uSunColor*sunf*.75);b*=1.-.45*w;b=mix(b,uFogColor*.30,smoothstep(-.05,-.6,el));c=mix(c,b,f);}
  return c;}
vec3 bMirror(vec3 R,float hgt,float lod){return uCubeK.y>.5?dcStreet(R,lod):bMirror0(R,hgt);}
/* one flat layer of a shop interior: rgb linear, a coverage. m = metres along the wall, height above the shop floor */
vec4 bArt(int layer,vec2 m,float lod){vec4 c=textureLod(uShopArt,vec3(m.x/4.8,1.-m.y/3.2,float(layer)),lod);c.a*=step(m.y,3.19)*step(.0,m.y);return c;}
float bGlow(vec3 c){return  smoothstep(.84,.97,max(c.r,max(c.g,c.b)));}
/* a shop: display behind the glass (returned in disp: it is lit by the street itself), furniture, back wall, floor, ceiling.
   p on the glass (x along the wall), hw = clear half width around xc, d = ray into the room */
vec3 bShop(vec2 p,float xc,float hw,vec3 d,float hgt,float depth,int ty,float hs,float px,float clear_,vec4 acc,out vec4 disp){
  d=vec3(abs(d.x)<1e-3?1e-3:d.x,abs(d.y)<1e-3?1e-3:d.y,max(d.z,.03));vec2 sl=d.xy/d.z;float D=1.-uNight,off=hs*4.8,lod=max(0.,log2(max(px,1e-4))+uShopLod);
  vec3 sky=uHorizon*(.42*D),warm=ty==3||ty==11||ty==9||ty==2||ty==8||ty==14?vec3(1.,.93,.80):ty==4||ty==5?vec3(1.,.72,.42):vec3(1.,.82,.58);float pw=ty==4?.55:ty==12?.05:1.;vec3 lampE=warm*warm*pw*(.115*D+.36*uNight);float gk=ty==12?0.:1.;
  float x0=xc-hw,x1=xc+hw;vec3 col=vec3(0.);disp=vec4(0.);
  /* room box */
  float tx=((d.x>0.?x1:x0)-p.x)/d.x,ty_=((d.y>0.?hgt:0.)-p.y)/d.y,tz=depth/d.z,t=min(tx,min(ty_,tz));vec3 q=vec3(p,0.)+d*t;float fall=exp(-q.z*.55);
  if(t==ty_){
    if(d.y>0.){vec3 cc=ty==4||ty==0?vec3(.10,.095,.09):vec3(.62,.60,.56);vec2 g=ty==3||ty==11||ty==2||ty==8||ty==14?vec2(2.4,1.8):vec2(1.5,1.5);vec2 l=abs(fract(vec2(q.x,q.z)/g)-.5)*g;float soft=px*3.+.02;float s=g.x>2.?(1.-smoothstep(.58,.58+soft,l.x))*(1.-smoothstep(.14,.14+soft,l.y)):1.-smoothstep(.055,.07+soft,length(l));col=cc*(sky*fall*.5+lampE*.6)+warm*s*pw*(.9*D+1.3*uNight);}
    else{vec3 fc=ty==8||ty==7||ty==2?vec3(.42,.39,.34)*(.88+.12*step(.5,fract((floor(q.x/.9)+floor(q.z/.9))*.5))):ty==3||ty==11||ty==9||ty==14?vec3(.36,.36,.35):vec3(.27,.17,.10)*(.8+.35*bHashF(floor(q.x/.14)));float gl=exp(-q.z*.8);col=fc*(sky*(fall+gl)*.9+lampE*(.7+.3*fall));}
  }else if(t==tz){vec4 a=bArt(ty*3+2,vec2(q.x+off,q.y),lod+.4);float g=gk*bGlow(a.rgb);float up=q.y>3.19?0.:1.;vec3 b=mix(vec3(.5,.47,.42)*(ty==4?.2:1.),a.rgb,up);b=mix(b,acc.rgb,acc.a*(.10+.75*(1.-g)*bx(q.y-2.62,.20,px*3.+.01)));col=b*(sky*fall+lampE*(.75+.5*smoothstep(.4,2.6,q.y)))*(1.-uNight*.45*(.5+.5*cos((q.x-xc)*2.1)))+b*g*up*(.42*D+.85*uNight);}
  else{vec4 a=bArt(ty*3+2,vec2(q.z+off,q.y),lod+.4);vec3 b=ty==7||ty==8||ty==10||ty==5?a.rgb:mix(vec3(.55,.52,.46),a.rgb,.25);b=mix(b,acc.rgb,acc.a*.5);col=b*(sky*fall*.8+lampE*.75);}
  /* furniture */
  float zm=ty==5?1.9:2.5;vec2 m=p+sl*zm;if(zm<t*d.z&&zm<depth){vec4 a=bArt(ty*3+1,vec2(m.x+off,m.y),lod+.2);float g=gk*bGlow(a.rgb);col=mix(col,a.rgb*(sky*exp(-zm*.5)*1.1+lampE*1.05)+a.rgb*g*(.8*D+1.2*uNight),a.a);}
  /* display just behind the glass */
  float zf=.42;m=p+sl*zf;if(zf<t*d.z){vec4 a=bArt(ty*3,vec2(m.x+off,m.y),lod);a.a*=clear_;float g=gk*bGlow(a.rgb);disp=vec4(a.rgb,a.a*(1.-g));col=mix(col,a.rgb*lampE*.8+a.rgb*g*(.8*D+1.3*uNight),a.a);}
  return col;}
/* a stairwell going down right behind a street door: 12 steps, a landing, and a wall of record sleeves at the bottom. The flight is shallow so that it can be seen from the pavement.
   p on the glass (x from the middle of the door, y above the pavement), d = ray into the wall */
vec3 bStair(vec2 p,vec3 d,float px){
  const float Z0=.10,RUN=.32,RISE=.15,HW=.85,RX=.50,ZB=5.2,YT=5.;const int NS=12;const float DROP=RISE*float(NS);
  d=vec3(abs(d.x)<1e-3?1e-3:d.x,abs(d.y)<1e-3?1e-3:d.y,max(d.z,.03));vec3 o=vec3(p,0.);
  float tx=((d.x>0.?HW:-HW)-p.x)/d.x,t=min(tx,ZB/d.z);int hit=t==tx?1:0;
  if(d.y>0.){float ty=(YT-p.y)/d.y;if(ty<t){t=ty;hit=2;}}
  else{float ty=-p.y/d.y;if(ty*d.z<Z0){if(ty<t){t=ty;hit=3;}}
    else for(int i=0;i<NS;i++){float zr=Z0+RUN*float(i),y1=-RISE*float(i+1),tr=(y1-p.y)/d.y,zt=tr*d.z;if(zt>=zr&&(zt<zr+RUN||i==NS-1)){if(tr<t){t=tr;hit=3;}break;}}}
  vec3 q=o+d*t;float w=px*(1.+q.z*.35)+.003;
  float drop=clamp((q.z-Z0)/RUN*RISE,0.,DROP),up=q.y+drop;
  vec3 col;
  if(hit==0){vec2 g=vec2(q.x+HW,q.y+DROP)/.34,id=floor(g),f=fract(g)-.5;float h=H2(id.x+3.,id.y+11.),h2=fract(h*37.),r=length(f);
    vec3 a=mix(mix(vec3(.50,.10,.05),vec3(.62,.42,.16),fract(h*5.)),mix(vec3(.09,.17,.30),vec3(.66,.63,.55),fract(h*11.)),step(.45,h2));
    a=mix(a,a.brg*.55+.03,bx(f.y+(h-.5)*.4,.10+.12*h2,w*3.)*step(.3,h));float disc=step(.78,h2);a=mix(a,mix(vec3(.02),vec3(.70,.66,.58),bx(r,.13,w*3.)),disc*bx(r,.45,w*3.));
    float on=bx(f.x,.47,w*3.)*bx(f.y,.47,w*3.)*step(1.,id.y);col=mix(vec3(.035),a,on);}
  else if(hit==1){float n=dcN(vec2(q.z*.23,q.y*.21)+.3).g;col=d.x>0.?mix(vec3(.60,.56,.47),vec3(.40,.31,.20),smoothstep(.58,.64,n)):vec3(.46,.46,.45);col*=.9+.2*n;col=mix(vec3(.035),col,smoothstep(1.45,1.5,q.z));col=mix(col,vec3(.42,.20,.075),bx(up-.10,.13,w));} /* black by the door, then plaster; a wooden skirting follows the steps down */
  else if(hit==2)col=vec3(.07);
  else{float k=(q.z-Z0)/RUN,f=fract(k);bool st=k>0.&&k<float(NS);col=vec3(.42,.39,.32)*(.88+.24*dcN(q.xz*.31).r);if(st){col*=1.-.72*smoothstep(.45,1.,f);col=mix(col,vec3(.80,.74,.58),bx(f-.07,.08,w*3.));}}
  /* light: spots over the landing wash the sleeves, a softer lamp over the flight, daylight through the door */
  float D=1.-uNight,sp=hit==0?.75+.5*smoothstep(-1.6,1.6,q.y):hit==3?1.7:up<.24?1.5:.42+.38*exp(-abs(q.z-2.2)*.6);
  vec3 L=vec3(1.,.84,.62)*(.34*D+.46*uNight)*sp+uHorizon*.42*D*exp(-q.z*.8);col*=L;
  /* black steel railings with wire mesh, one each side of the flight */
  float tr=((d.x>0.?RX:-RX)-p.x)/d.x;vec3 m=o+d*tr;
  if(tr>0.&&tr<t&&m.z>.12&&m.z<ZB-1.){float wr=px*(1.+m.z*.35)+.003,wz=wr*min(1./max(abs(d.x),.12),6.),h=m.y+clamp((m.z-Z0)/RUN*RISE,0.,DROP);
    float c=max(bx(h-.95,.028,wr),bx(h-.14,.016,wr));c=max(c,step(h,.95)*step(0.,h)*max(pc(m.z-.3,1.1,.022,wz),step(.14,h)*max(pc(m.z,.075,.004,wz),pc(h,.075,.004,wr))));col=mix(col,vec3(.012)+L*.02,c);}
  return col;}
/* interior mapping: p = point on the glass (x from the room centre, y above the floor), d = ray into the wall (z>0). kind 0 office 1 home 2 shop 3 lobby */
vec3 bRoom(vec2 p,vec3 d,vec3 sz,float seed,float kind,float lit,float px){
  float a=bHashF(seed),b=bHashF(seed+1.7),c=bHashF(seed+3.1);
  d=vec3(abs(d.x)<1e-3?1e-3:d.x,abs(d.y)<1e-3?1e-3:d.y,max(d.z,.02));p.x=clamp(p.x,-.5*sz.x+.01,.5*sz.x-.01);p.y=clamp(p.y,.01,sz.y-.01);
  float tx=((d.x>0.?.5:-.5)*sz.x-p.x)/d.x,ty=((d.y>0.?sz.y:0.)-p.y)/d.y,tz=sz.z/d.z,t=min(tx,min(ty,tz));vec3 q=vec3(p,0.)+d*t;
  float soft=px+.02,fall=exp(-q.z*.16);
  vec3 wall=kind<.5?mix(vec3(.62,.60,.55),vec3(.55,.58,.60),a):kind<1.5?(a<.3?vec3(.66,.56,.40):a<.55?vec3(.52,.55,.50):a<.8?vec3(.62,.42,.32):vec3(.70,.66,.58)):kind<2.5?(a<.4?vec3(.62,.54,.42):a<.7?vec3(.34,.26,.20):vec3(.66,.64,.62)):vec3(.66,.58,.46);
  vec3 col;vec3 warm=kind<.5?vec3(1.,.90,.74):kind<1.5?vec3(1.,.72,.42):vec3(1.,.83,.60);vec3 gl=vec3(0.);
  if(t==ty){
    if(d.y>0.){col=vec3(.72,.70,.66);
      if(kind!=1.){vec2 l=abs(fract(vec2(q.x/2.4+.5,q.z/2.)) -.5)*vec2(2.4,2.);float s=kind<.5?(1.-smoothstep(.55,.55+soft,l.x))*(1.-smoothstep(.12,.12+soft,l.y)):1.-smoothstep(.09,.12+soft,length(l));gl=warm*s*(kind<.5?2.2:3.2);}}
    else{col=kind<.5?vec3(.20,.21,.23):kind<1.5?vec3(.34,.20,.11):kind<2.5?vec3(.36,.29,.22):vec3(.50,.46,.40)*(.85+.15*step(.0,sin(q.x*3.)*sin(q.z*3.)));}
  }else{
    bool back=t==tz;float s=back?q.x:q.z;col=wall*(back?1.:.8);
    if(kind>1.5&&kind<2.5){ /* stocked shelves or a counter wall */
      vec2 un=c<.5?vec2(.27,.40):vec2(.62,.55);vec2 gd=vec2(s+.13*floor(q.y/un.y),q.y-.15)/un,id=floor(gd),f=fract(gd);float h=bHashF(dot(id,vec2(7.3,3.1))+seed);float sec=step(.22,bHashF(floor(s/2.1)*1.7+seed));
      vec3 it=mix(mix(vec3(.62,.20,.12),vec3(.75,.62,.36),fract(h*3.)),mix(vec3(.20,.34,.40),vec3(.82,.80,.74),fract(h*7.)),step(.5,h));
      it=mix(it,vec3(dot(it,vec3(.33))),.45);float bw_=.5-.38*fract(h*13.);float on=step(f.y,.30+.5*h)*step(bw_*.5,f.x)*step(f.x,1.-bw_*.3)*sec*step(q.y,2.35)*step(.12,h);float bd=step(.90,f.y)*sec*step(q.y,2.45);float dt=clamp(1.-px*6.,.35,1.);col=mix(col,col*.55,sec*step(q.y,2.45)*.8);col=mix(col,it*.75,on*dt);col=mix(col,vec3(.34,.26,.18),bd*dt);col*=.75+.5*smoothstep(1.2,3.4,q.y);}
    else if(kind<1.5&&kind>.5){float pp=(b-.5)*sz.x*.6;float pic=bx(s-pp,.38,soft)*bx(q.y-1.6,.3,soft);if(back)col=mix(col,mix(vec3(.18,.24,.30),vec3(.60,.38,.20),c),pic);col=mix(col,vec3(.72,.68,.60),step(q.y,.14));}
    else if(kind<.5){float bk=step(q.y,1.5)*step(.35,bHashF(floor(s/1.6)+seed));col=mix(col,vec3(.34,.35,.38),bk*.75);if(back)col=mix(col,vec3(.24,.17,.12),bx(s-(b-.5)*sz.x*.5,.45,soft)*step(q.y,2.1));}
    else{col=mix(col,vec3(.30,.20,.12),step(.5,fract(s*.7))*.35*step(q.y,2.6));}
  }
  /* one plane of furniture or people-height clutter in front of the back wall */
  float zf=sz.z*(.30+.25*c),tf=zf/d.z;if(tf<t){vec2 f=p+d.xy*tf;float hgt=kind<.5?1.15:kind<1.5?.85:kind<2.5?1.15:.95;float id=floor(f.x/1.5+a*7.);float w=step(.32,bHashF(id+seed*1.3))*bx(fract(f.x/1.5+a*7.)-.5,.36,soft)*step(f.y,hgt*(.75+.4*bHashF(id+seed)));
    if(w>0.){vec3 fc=kind<.5?vec3(.26,.28,.31):kind<1.5?mix(vec3(.30,.22,.17),vec3(.30,.38,.42),c):mix(vec3(.45,.33,.22),vec3(.70,.66,.58),bHashF(id+3.));col=mix(col,fc,w);gl*=1.-w;fall=exp(-zf*.16);}}
  float day=(1.-uNight);vec3 li=(uHorizon*.30*day*exp(-q.z*.42))+warm*lit*((kind>1.5?.13:.055)*day+.42*uNight)*(.55+.45*fall);
  return col*li+gl*lit*(.20*day+.6*uNight);}
void bldRoof(inout Surf s,vec3 N,vec3 V){
  int id=int(r0.a+.5);s.albedo=r0.rgb;vec2 uv=N.y>.93?vWp.xz:vec2(dot(vWp.xz,normalize(vec2(N.z,-N.x)+1e-5)),vWp.y/max(sqrt(1.-N.y*N.y),.25));
  if(vK.x>1.5&&N.y<.93&&id==23)id=11; dcSurf(id,uv,vWp,N,V,s);}
`;

export const SURF = /* glsl */`
if(vK.x>.5&&vK.x<2.5){bldRoof(s,N,V);}
else{
 vec2 fw=max(fwidth(vUV),vec2(.002));float px=max(fw.x,fw.y);
 float u=vUV.x,v=vUV.y,W=vWH.x,H=vWH.y,g=vG.x,top=vG.y,m=vG.z,sd=vG.w,n=vF.x,bw=vF.y,nf=vF.z,fh=vF.w;
 vec3 cW=r0.rgb,cB=r1.rgb,cT=r2.rgb,cS=r3.rgb;int mW=int(mod(r0.a,32.)),mB=int(mod(r1.a,32.)),mT=int(mod(r2.a,32.)),mS=int(mod(r3.a,32.));
 int gt=int(mod(r6.z,8.)),wt=int(mod(r4.x,16.)),lin=int(floor(r4.x/16.)),glz=int(floor(r0.a/32.)),ck=int(mod(r7.y,8.));
 float occ=floor(r1.a/32.)/7.,blindP=floor(r2.a/32.)/7.,rk=floor(r3.a/32.);float seed=r7.w;
 float cols=max(mod(r5.z,16.),1.),rows=max(floor(r5.z/16.),1.);vec3 cF=FPAL[int(mod(r5.w,16.))];
 float reveal=mod(r5.y,64.)*.03,sillK=floor(r5.y/64.);bool rear=vK.y>.5&&vK.y<1.5,blank=vK.y>1.5;
 vec3 T=vec3(N.z,0.,-N.x);vec3 vt=vec3(dot(V,T),V.y,max(dot(V,N),.05)),sn=vec3(dot(uSunDir,T),uSunDir.y,dot(uSunDir,N));
 if(mW==4)cW=mix(vec3(lum(cW)),cW,.80);if(mB==4)cB=mix(vec3(lum(cB)),cB,.80);
 vec3 col=cW;int mat=mW;float h=0.,ao=1.,sun=1.,cov=0.;
 vec3 oC=vec3(0.),oE=vec3(0.),oN=vec3(0.);float oR=.5,oS=1.,oA=1.,oM=0.;int oMat=-1;
 if(vK.x>2.5){ /* coping, rooftop plant, canopy */
   if(vK.x<3.5){col=cT;mat=mT;}
   else if(vK.x<4.5){float k=bHashF(sd*91.);bool br=mW==4&&k<.6;col=br?cW*.92:k<.35?vec3(.42,.42,.41):k<.7?vec3(.56,.54,.50):mix(cW,vec3(.5),.4);mat=br?4:0;if(!br){float l=pc(v,.18,.05,fw.y);col*=1.-.38*l*(1.-smoothstep(.03,.12,px));h=.02*(1.-l)*(1.-smoothstep(.01,.05,px));}}
   else{col=cT;mat=mT==4?6:mT;}
 }else{
  if(rear&&bBit(r7.z,0.)>.5){col=mix(cW,vec3(.30,.13,.085),mW==4?.35:1.)*(.9+.3*sd);mat=4;}
  if(blank){if(mW!=4&&mW!=6&&sd<.75){col=mix(vec3(.31,.135,.09),vec3(.50,.46,.40),step(.5,sd));mat=4;}}
  bool gz=v<g;float k=gz?-1.:min(floor((v-g)/fh),nf-1.);bool crown=v>top;
  float x0=u-m,cw=bw,ci=floor(x0/cw),nc=n;bool in0=x0>0.&&x0<W-2.*m&&n>.5;
  float gy=max(vX.x/16.,.05);
  /* ---- opening in this cell ---- */
  float a=0.,b=0.,yb=0.,D=reveal,arch=0.,rnd=0.,offx=0.,cH=fh,y0=g+k*fh;bool cX=false,cY=false;int fill=0;float so=0.,sa=0.;float cc=cols,cr=rows;float fwd=.055;
  int t=wt;if(rear&&t!=7&&t!=6&&t!=9&&t!=12)t=1;if(blank)t=0;
  bool belt=false;
  if(!gz&&!crown&&nf>.5){
    float tf=mod(r6.w,4.),tt=mod(floor(r6.w/4.),4.);float fromTop=nf-1.-k;
    a=.5*r4.z/255.*cw;b=.5*r4.w/255.*fh;yb=r5.x/255.*fh;
    if(tf>.5&&fromTop<tf&&t>0&&!rear){if(tt==1.)t=4;else if(tt==2.){b=min(b,.26*fh);yb=.38*fh;t=t==7||t==6?1:t;}else if(tt==3.){t=7;}}
    if(rear&&t==1){a=min(a,.62);b=min(b,.9);yb=max(yb,.25*fh);cc=1.;cr=2.;}
    if(t==0){a=0.;}
    else if(t==2){so=a*.5+.07;sa=a*.5-.07;}
    else if(t==4)arch=1.; else if(t==5)arch=.32;
    else if(t==6){cX=true;} else if(t==7){cX=cY=true;D=.03;fill=5;} else if(t==13){cX=cY=true;D=.03;fill=5;}
    else if(t==8){cY=true;fill=6;} else if(t==9){rnd=min(.12,a*.2);D=max(D,.45);}
    else if(t==10){offx=(H2(ci+seed,k)-.5)*(cw-2.*a)*.7;}
    else if(t==12){D=max(D,1.2);fill=7;}
  }else if(gz&&!blank){
    cH=g;y0=0.;yb=gy;fwd=.07;
    if(rear){a=.5;b=.75;yb=max(1.1,gy+.9);cc=1.;cr=2.;float hh=H2(ci,seed);if(gt!=4&&hh>.80){fill=4;yb=gy;b=.5*min(3.6,g-gy-.4);a=min(1.7,.44*cw);D=.2;}else if(hh<.12){fill=3;yb=gy;b=1.08;a=.5;D=.12;}}
    else if(gt==0){a=.5*r4.z/255.*cw;b=min(.5*r4.w/255.*fh,.36*g);yb=max(r5.x/255.*g,gy+.5);if(t==4)arch=1.;if(t==2){so=a*.5+.07;sa=a*.5-.07;}if(t==0)a=0.;}
    else if(gt==1){float sb=max(floor(r6.z/8.),1.);nc=max(1.,floor(n/sb+.5));cw=(W-2.*m)/nc;ci=floor(x0/cw);a=.5*cw-.22;b=.5*(g-gy-.95);fill=1;D=.16;}
    else if(gt==2){a=.5*cw-.28;b=.5*(g-gy-.65);fill=2;D=max(reveal,.22);}
    else if(gt==3){a=.5*cw-.42;b=.5*(g-gy-.5);fill=2;D=1.1;arch=1.;}
    else if(gt==4){a=min(.48,.3*cw);yb=gy+.12;b=.5*max(g-yb-.16,0.);D=.12;cc=1.;cr=1.;if(b<.18)a=0.;}
    else if(gt==5){a=min(.5*r4.z/255.*cw,.7);b=.5*min(1.9,g-gy-1.5);yb=gy+1.05;D=max(reveal,.35);cc=2.;cr=4.;}
    else if(gt==6){a=.5*cw-.4;b=.5*(g-gy-.8);fill=4;D=.25;}
    else if(gt==7){a=.5*cw-.36;b=.5*(g-gy-.55);fill=2;D=2.2;}
  }
  if(gz&&!rear&&gt!=4&&(b<.62||g-gy<1.7))a=0.;
  if(!in0)a=0.;
  bool door=vX.y>.5&&abs(ci-(vX.y-1.))<.5&&(gt==4?(!gz&&k<.5):gz)&&!crown&&gt!=1&&gt!=7&&in0;
  if(door){offx=0.;so=0.;cX=cY=false;arch=0.;rnd=0.;D=max(reveal,.25);
    if(gt==4){fill=3;a=.53;yb=max(0.,gy-g);b=.5*min(2.75,fh-.35-yb);if(lin==4||t==4)arch=1.;}
    else if(gt==0){fill=3;a=min(.95,.42*cw);b=.5*min(2.9,g-gy-.4);yb=gy;D=.35;}
    else if(gt==5){fill=3;a=min(1.3,.4*cw);b=.5*min(4.6,g-gy-.6);yb=gy;D=.7;}
    else {fill=8;yb=gy;D=.5;arch=0.;}}
  float x=x0-(ci+.5)*cw-offx,y=v-y0,yc=yb+b;
  /* ---- coverage ---- */
  if(a>.01&&b>.01){
    float cx_=cX?1.:offx!=0.||door?bx(x,a,fw.x):so>0.?min(1.,pc(x0-.5*cw-so,cw,sa,fw.x)+pc(x0-.5*cw+so,cw,sa,fw.x)):t==3&&fill==0?min(1.,pc(x0-.5*cw,cw,a*.46,fw.x)+pc(x0-.5*cw-a*.77,cw,a*.23,fw.x)+pc(x0-.5*cw+a*.77,cw,a*.23,fw.x)):pc(x0-.5*cw,cw,a,fw.x);
    float cy_=cY?1.:gz||door?bx(y-yc,b,fw.y):pc(v-g-yc,fh,b,fw.y);
    cov=cx_*cy_;
    if(cX){float e=bx(u-W*.5,W*.5-m,fw.x);cov*=e;}
  }
  /* local opening: subdivide pairs and triples */
  float xl=x,al=a,subId=0.;if(so>0.){subId=x<0.?-1.:1.;xl=x-subId*so;al=sa;}else if(t==3&&fill==0){if(abs(x)>a*.5){subId=x<0.?-1.:1.;xl=x-subId*a*.77;al=a*.23;cc=1.;}else al=a*.46;}
  float yl=y-yc;
  /* arches: ay = where the curve starts */
  float rise=arch*al,ay=b-rise;
  #define SDF(q) (arch>0.?((q).y>ay?(length(vec2((q).x,((q).y-ay)*(arch<.9?al/max(rise,.01):1.)))-al):max(abs((q).x)-al,-(q).y-b)):rnd>0.?length(max(abs(q)-vec2(al,b)+rnd,0.))-rnd:max(cX?-1.:abs((q).x)-al,cY?-1.:abs((q).y)-b))
  if((arch>0.||rnd>0.)&&cov>0.&&px<.4*al)cov=min(cov,clamp(.5-SDF(vec2(xl,yl))/px,0.,1.));
  float near=1.-smoothstep(.10,.22,px);vec3 cJ=gz?cB:col;
  /* ---- inside the opening ---- */
  if(cov>.004){
    float wid=H2(ci*1.7+subId*.3+seed,k*3.1+sd*17.),wid2=fract(wid*17.3),wid3=fract(wid*61.7);
    float litP=rk<.5?mix(occ,step(1.-occ,H2(k+3.,seed+sd*9.)),.45):occ;float lit=step(1.-litP,wid2);if(fill==1||fill==2||fill==8)lit=1.;
    float bl=wid<blindP?.25+.75*wid3:0.;if(fill!=0&&fill!=5&&fill!=6)bl=0.;
    vec2 q=vec2(xl,yl),qj=q;float d=D;float jw=0.;vec3 jn=vec3(0.,0.,1.);
    if(D>.02&&near>0.){
      vec2 sl=vt.xy/vt.z;q=vec2(xl,yl)-sl*D;vec2 qs=q;
      float e0=SDF(q);jw=clamp(e0/(px*1.2)+.5,0.,1.);
      if(jw>0.){ /* ray meets the reveal */
        float ta=0.,tb=1.;for(int i=0;i<6;i++){float tm=.5*(ta+tb);if(SDF(vec2(xl,yl)-sl*D*tm)>0.)tb=tm;else ta=tm;}
        d=D*ta;qj=vec2(xl,yl)-sl*d;float e=.01;jn=vec3(-normalize(vec2(SDF(qj+vec2(e,0.))-SDF(qj-vec2(e,0.)),SDF(qj+vec2(0.,e))-SDF(qj-vec2(0.,e)))+1e-5),0.);if(jw>.5)qs=qj;else d=D;q=clamp(q,vec2(cX?-1e4:-al,cY?-1e4:-b),vec2(cX?1e4:al,cY?1e4:b));
      }
      if(sn.z>.01){vec2 e=qs+sn.xy/sn.z*d;oS=clamp(.5-SDF(e)/(.02+.02*d+px),0.,1.);}
      if(jw<.5&&fill<8)oA=clamp(.62+.5*min(1.,-SDF(q)/(.25+D)),0.,1.);
    }else if(D>.02&&sn.z>.01){oS=clamp(1.-D*(abs(sn.x)/(2.*al+.1)+max(sn.y,0.)/(2.*b+.1))/sn.z,0.,1.);if(cX)oS=clamp(1.-D*max(sn.y,0.)/(2.*b)/sn.z,0.,1.);}
    vec3 jC=vec3(0.),jE=vec3(0.);if(jw>0.){float gA=oA;jC=fill==0||fill>4?mix(cJ,cT,lin==5?.8:.12)*.96:cJ;if(jw>.5){oN=T*jn.x+vec3(0.,jn.y,0.);oA=.55+.35*(1.-d/max(D,.01));oR=.9;oMat=jn.y>.5?mT:(gz?mB:mat);}if(jn.y>.5&&mT!=4)jC=cT;if(D>.9&&jn.y<-.5&&gz){float l=pc(qj.x,1.6,.09,fw.x)*bx(fract(d/1.1)-.5,.09,.05);jE=vec3(1.,.8,.55)*l*2.*(.3+uNight);jE+=jC*vec3(1.,.78,.5)*uNight*.22;}}
    if(jw>=.999){oC=jC;oE=jE;}else{
      /* frames, muntins, glass */
      vec2 fx=max(fw,vec2(.002));float fr=0.,gl=1.,door2=0.;vec2 pane=vec2(0.);vec3 frC=cF;float roomK=rk;vec3 rs=vec3(cw,cH,5.5);vec2 rp=vec2(q.x+x-xl,q.y+yc);int shT=-1;float shH=0.,shHt=3.,shClr=1.,pull=0.;vec4 shp=vec4(0.),dcl=vec4(0.),acc=vec4(0.);float solid=0.;vec3 solC=vec3(0.);int solM=-1;
      if(fill==5){ /* curtain wall: spandrel at the floor line, mullions per cell */
        float yy=mod(v-g,fh)/fh;float sp=1.-r4.w/255.;float ss=pc(v-g-.5*sp*fh+.12*fh,fh,.5*sp*fh,fx.y);
        float p=bw/cc;float mx=pc(x0,p,t==13?.05:.032,fx.x),my=max(pc(v-g+.12*fh-sp*fh,fh,.03,fx.y),pc(v-g+.12*fh,fh,.03,fx.y));if(cr>1.5)my=max(my,pc(v-g-.3*fh,fh,.02,fx.y));
        fr=max(mx,my);solid=ss;solC=cS;solM=mS;h=.05*mx*near;pane=vec2(floor(x0/p),floor((v-g+.12*fh)/fh));wid=H2(pane.x+seed,pane.y);
        rs=vec3(bw*2.,fh,7.);rp=vec2(mod(x0,bw*2.)-bw,mod(v-g,fh));
        if(t==13&&sn.z>.02&&near>0.){float dd=.35*abs(sn.x)/sn.z;float s0=mod(sn.x>0.?-x0:x0,p);oS*=1.-.75*smoothstep(dd+.03,dd,s0)*near;}
      }else if(fill==6){ /* continuous vertical bay: glass and spandrel panels between piers */
        float hh=r4.w/255.*fh;float ss=1.-pc(v-g-(r5.x/255.*fh+.5*hh),fh,.5*hh,fx.y);solid=ss;solC=cS;solM=mS;float yy=v-g-k*fh-(r5.x/255.*fh+.5*hh);
        fr=max(1.-bx(q.x,al-fwd,fx.x),pc(q.x+al,2.*al/cc,.02,fx.x));fr=max(fr,pc(yy+.5*hh,hh/cr,.022,fx.y)*(1.-ss));fr*=1.-ss*.8;
        if(near>0.&&ss>.5){float e=min(al-abs(q.x),abs(abs(yy)-.5*fh)+.0);h+=0.;solC*=1.-.18*(1.-smoothstep(.0,.05+px,abs(al-.14-abs(q.x))))*near;}
        rs=vec3(bw,fh,5.5);rp=vec2(q.x,mod(v-g,fh));pane=vec2(ci,k);
      }else if(fill==1){ /* storefront: kick rail or panelled bulkhead, glazing bars, transom, one of four doors, things stuck on the glass. Joinery and colours come from uShop rows +256 and +512 (core/signart.js) */
        int si=int(vX.z+vX.w*256.+.5)+int(ci+.5);vec4 sh=vX.z+vX.w>.5?texelFetch(uShop,ivec2(si&255,si>>8),0)*255.:vec4(floor(H2(ci,seed)*7.),H2(seed,ci)*255.,1.,0.);shT=int(sh.r+.5);shH=sh.g/255.;
        ivec2 sc_=ivec2(si&255,si>>8);bool sty=vX.z+vX.w>.5;vec4 sF=sty?texelFetch(uShop,sc_+ivec2(0,256),0):vec4(0.);acc=sty?texelFetch(uShop,sc_+ivec2(0,512),0):vec4(0.);acc.rgb=pow(acc.rgb,vec3(2.2));int sw=sty?int(sF.a*255.+.5):5;int wK=sw&3,wT=(sw>>2)&3,wP=(sw>>4)&3,wD=(sw>>6)&3;if(sty)frC=pow(sF.rgb,vec3(2.2));if(shT==12){wK=1;wD=0;}
        if(shT==15){ /* stairs: behind the glazed door at the right-hand end a flight goes down; the rest of the painted front is another tenant's: glass with a door in it, and a side door */
          float yy=q.y+b,hh=2.*b-.04,ax=abs(q.x),dx=ax-(al-.52),ww=al-1.31;
          bool club=q.x>al-1.1;float jx=q.x+.12,jd=bx(jx,.50,fx.x),y0=mix(.16,.02,step(abs(jx),.50));
          float gw=bx(ax,ww,fx.x)*bx(yy-.5*(hh+y0),.5*(hh-y0),fx.y),dLeaf=bx(dx,.47,fx.x)*bx(yy-1.11,1.11,fx.y),dTop=bx(dx,.47,fx.x)*bx(yy-.5*(hh+2.42),.5*(hh-2.42),fx.y);
          fr=gw*max(max(1.-bx(ax,ww-.05,fx.x),1.-bx(yy-.5*(hh+y0),.5*(hh-y0)-.05,fx.y)),max(max(bx(ax-ww+.34,.028,fx.x),bx(yy-2.52,.035,fx.y)),step(yy,2.52)*max(bx(abs(jx)-.50,.03,fx.x),jd*max(1.-bx(jx,.40,fx.x),1.-bx(yy-1.35,1.12,fx.y)))));
          fr+=dLeaf*(1.-bx(dx,.385,fx.x)*bx(yy-1.11,1.025,fx.y))+dTop*(1.-bx(dx,.425,fx.x)*bx(yy-.5*(hh+2.42),.5*(hh-2.42)-.045,fx.y)*(1.-bx(yy-2.80,.03,fx.y)));
          solid=1.-min(1.,gw+dLeaf+dTop);solC=acc.rgb*(1.-.35*bx(ax-al+1.15,.008,fx.x)*near);solM=0;pull=max(bx(jx-.34,.014,fx.x)*bx(yy-1.15,.45,fx.y),bx(dx+.31,.015,fx.x)*bx(yy-1.12,.42,fx.y));
          pane=vec2(ax>ww?9.*sign(q.x):floor(jx+.5)+3.*sign(q.x)*step(ww-.34,ax),step(2.52,yy));acc=vec4(0.);
          if(ax<ww){shT=8;shp=vec4(q.x,yy,0.,ww+.5);shHt=3.2;shClr=0.;}else shp=vec4(q.x-(al-.52),yy,club?1.:0.,0.);
          if(club){vec2 e=vec2(xl-(al-.52),yl+b-1.52);float ed=length(max(abs(e)-vec2(.165,.09),0.))-.03;dcl=vec4(mix(vec3(.62,.70,.68),vec3(.05,.06,.065),bx(ed+.016,.004,px)),clamp(.5-ed/px,0.,1.));} /* the club's card on the door glass */
        }else{
        float hh=2.*b,yy=q.y+b;float bulk=wK==0?.14:wK==1?(shT==12?.30:.46):wK==2?.74:.05,ft=wK==3?.028:.05;float tr=wT>0&&hh>2.8?hh-(wT==3?.98:.62):hh+1.;float dside=fract(shH*7.3)<.5?-1.:1.;float dbl=step(2.2,al)*step(.45,fract(shH*17.));float dw=al<1.?min(.5,al-.07):mix(.50,.96,dbl);float dx=q.x-dside*(al-dw-(al<1.3?.05:.18));bool dr=sh.b>.5&&abs(dx)<dw+.05;
        float pcnt=max(1.,floor((2.*al)/(wP==0?2.3:wP==1?1.6:wP==2?1.05:.68)+.5)),pw=2.*al/pcnt;fr=max(1.-bx(q.x,al-ft,fx.x),max(bx(yy-tr,.03,fx.y),1.-bx(q.y,b-ft,fx.y)));if(wT==2)fr=max(fr,pc(q.x+al,pw/max(1.,floor(pw/.42+.5)),.014,fx.x)*step(tr,yy));
        if(!dr)fr=max(fr,pc(q.x+al,pw,wK==3?.009:wP==3?.04:.024,fx.x)*step(bulk,yy)*step(yy,wT==2?tr:99.));
        else if(wD==2){float e=max(1.-bx(dx,dw-.012,fx.x),dbl*bx(dx,.008,fx.x));fr=max(fr,step(yy,tr)*max(e*.8,1.-step(.06,yy)*step(yy,min(tr,2.5)-.06)*step(yy,2.5)*1.)*step(yy,2.52));}
        else fr=max(fr,step(yy,tr)*max(max(1.-bx(dx,dw-(wD==0?.05:.11),fx.x),dbl*bx(dx,wD==0?.045:.10,fx.x)),1.-bx(yy-.5*min(tr,2.6),.5*min(tr,2.6)-(wD==0?.05:.11),fx.y)*step(yy,2.6)));
        if(dr&&yy>2.6&&yy<tr)fr=max(bx(yy-2.6,.04,fx.y),1.-bx(q.x,al-ft,fx.x));
        if(!dr){solid=bx(yy-.5*bulk,.5*bulk,fx.y);if(wK==1||wK==2){float lp=min(bx(mod(q.x+al,pw)-.5*pw,.5*pw-.13,fx.x),bx(yy-.5*bulk,.5*bulk-.10,fx.y)),lo=min(bx(mod(q.x+al,pw)-.5*pw,.5*pw-.10,fx.x),bx(yy-.5*bulk,.5*bulk-.07,fx.y));solC=vec3(1.-.45*(lo-lp)*near);}else solC=vec3(1.);}
        else{float kp=wD==2?0.:wD==1?.92:wD==3?1.18:.13;float ld=dbl>.5?abs(dx)-.5*dw:dx,lw=dbl>.5?.5*dw:dw;float pan=wD==1||wD==3?min(bx(ld,lw-.17,fx.x),bx(yy-.5*kp-.05,.5*kp-.14,fx.y))-min(bx(ld,lw-.20,fx.x),bx(yy-.5*kp-.05,.5*kp-.17,fx.y)):0.;solid=max(solid,step(yy,kp)*step(kp,99.)*step(.01,kp));solC=vec3(1.-.5*pan*near);}
        if(dr&&near>0.){float hx=dbl>.5?abs(dx)-.12:dx+dside*(dw-.14);pull=bx(hx,wD==2?.014:.017,fx.x)*bx(yy-1.08,wD==2?.55:wD==1?.12:.26,fx.y);}
        solC*=sty?frC*(dr?1.:.94):lum(cB)<.12?cB*1.1:mix(cF,cB,step(.45,wid2));solM=0;pane=vec2(ci*8.+floor((q.x+al)/pw),yy>tr?3.:dr?5.:1.);wid=shH;
        shp=vec4(u-vt.x/vt.z*d,yy,m+(ci+.5)*cw,.5*cw+(shT==12?0.:1.4));shHt=max(2.6,g-.25-gy);shClr=dr?0.:1.;
        if(near>.2&&yy<tr){float pn=floor((q.x+al)/pw),hp=H2(ci*3.1+pn,shH*91.),hq=fract(shH*53.);int id=-1;vec2 lp=vec2(mod(q.x+al,pw)-.5*pw,yy-.62);bool pv=shT==12||shT==8;
          if(dr){lp=vec2(dbl>.5?dx-.48:dx,yy-.58);id=pv?-1:hq<.35?6:hq<.6?12:-1;if(dbl>.5&&dx<0.){id=pv?-1:hq<.5?5:hq<.75?8:9;lp.x=dx+.48;}else if(id<0&&!pv)id=dbl>.5?12:hq<.8?8:9;}
          else if(hp<.44&&!pv)id=shT==0?(hp<.12?1:hp<.24?5:hp<.34?15:11):shT==1?(hp<.12?7:hp<.22?2:hp<.32?11:8):shT==4?(hp<.2?3:14):shT==6?(hp<.14?0:hp<.28?13:9):shT==5?(hp<.10?3:hp<.24?9:hp<.34?14:5):shT==2?(hp<.2?13:10):shT==13||shT==3||shT==11?(hp<.10?2:hp<.20?4:hp<.32?11:8):shT==14?(hp<.2?13:10):hp<.14?4:hp<.28?9:-1;
          if(id>=0&&abs(lp.x)<min(.6,.5*pw+(dr?1.:0.))&&lp.y>0.&&lp.y<1.6)dcl=bArt(${DECAL}+(id>>3),vec2(float(id&3)*1.2+.6+lp.x,lp.y+((id&7)<4?1.6:0.)),max(0.,log2(px)+uShopLod));}}
      }else if(fill==2||fill==8){ /* lobby glazing, entrance doors */
        float hh=2.*b,yy=q.y+b;float p=2.*al/max(1.,floor(2.*al/(fill==8?1.:1.55)+.5));fr=max(1.-bx(q.x,al-.05,fx.x),1.-bx(q.y,b-.05,fx.y));fr=max(fr,pc(q.x+al,p,fill==8?.045:.025,fx.x)*(fill==8?1.:1.));fr=max(fr,bx(yy-2.5,.05,fx.y));
        if(fill==8){fr=max(fr,bx(yy-.12,.12,fx.y));fr=max(fr,pc(q.x+al-.5*p,p*2.,.0,fx.x));pull=(pc(q.x+al-p,2.*p,.12,fx.x)-pc(q.x+al-p,2.*p,.09,fx.x))*bx(yy-1.1,.35,fx.y);}
        shT=rk>.5&&rk<1.5?7:8;shH=fract(seed*.37);shp=vec4(u-vt.x/vt.z*d,yy,W*.5,W*.5+1.);shHt=hh+.2;shClr=fill==8?0.:step(.35,H2(ci,seed+1.));pane=vec2(floor(q.x/p),step(2.5,yy)+ci*3.);
      }else if(fill==3){ /* panelled door with transom, or glazed apartment door */
        float hh=2.*b,yy=q.y+b;float dh=min(2.15,hh-.3);vec3 dc=gt==4?FPAL[int(mod(seed*7.+3.,16.))]:cF;if(gt==4&&seed>170.)dc=vec3(.012);frC=mix(cT,vec3(.7),.3);
        fr=max(1.-bx(q.x,al-.07,fx.x),max(1.-bx(q.y,b-.05,fx.y),bx(yy-dh,.045,fx.y)));float leaves=al>.7?2.:1.,lw=2.*(al-.07)/leaves;float dxl=mod(q.x+al-.07,lw)-.5*lw;
        if(yy<dh){bool glass=gt!=4&&wid<.75;float pan=bx(dxl,.5*lw-.14,fx.x)*(bx(yy-.5,.32,fx.y)+bx(yy-1.45,.48,fx.y));if(glass){solid=1.-pan;}else{solid=1.;dc*=1.-.35*(pan-bx(dxl,.5*lw-.17,fx.x)*(bx(yy-.5,.29,fx.y)+bx(yy-1.45,.45,fx.y)))*near;h=-.02*pan*near;}
          solC=dc;solM=0;float kb=bx(dxl-.5*lw+.09,.03,fx.x)*bx(yy-1.02,.05,fx.y);solC=mix(solC,vec3(.55,.40,.14),kb);}
        roomK=gt==4?1.:3.;rs=vec3(2.6,hh+.2,4.);rp=vec2(q.x,yy);lit=step(.35,wid2);
      }else if(fill==4){float l=pc(q.y,.22,.03,fx.y);solid=1.;solC=mix(vec3(.30,.31,.31),vec3(.55,.54,.50),wid2)*(1.-.4*l*near);solM=0;fr=1.-bx(q.x,al-.06,fx.x);}
      else if(fill==7){ /* recessed balcony: sliding doors at the back */
        fr=max(1.-bx(q.x,al-.05,fx.x),pc(q.x+al,2.*al/max(2.,cc),.03,fx.x));fr=max(fr,1.-bx(q.y,b-.05,fx.y));rs=vec3(cw,2.*b,5.);rp=vec2(q.x,q.y+b);pane=vec2(floor((q.x+al)/al),k);
      }else{ /* ordinary window */
        float fb=1.-bx(q.x,al-fwd,fx.x);if(cX)fb=0.;
        if(arch>0.&&q.y>ay-.03){fr=clamp(.5+(SDF(q)+fwd)/fx.x,0.,1.);fr=max(fr,bx(q.y-ay,.025,fx.y));fr=max(fr,pc(q.x+al,2.*al/cc,.014,fx.x)*step(1.5,cc));}
        else{float pw=cX?bw/cc:2.*al/cc;fr=max(fb,max(1.-bx(q.y,b-fwd,fx.y),max(pc(cX?x0-vt.x/vt.z*D*near:q.x+al,pw,cX?.03:.016,fx.x)*step(1.5,cc+(cX?1.:0.)),pc(q.y+b,2.*b/cr,.018+.012*step(cr,2.5),fx.y)*step(1.5,cr))));}
        pane=vec2(cX?floor(x0/(bw/cc)):floor((q.x+al)/(2.*al)*cc),k*4.+floor((q.y+b)/(2.*b)*cr));if(cX){wid=H2(floor(x0/bw)+seed,k*3.1);bl=wid<blindP?.25+.75*fract(wid*61.7):0.;}
      }
      fr=min(fr,1.);solid*=1.-fr;
      float F0=GF0[glz];vec3 tint=GTINT[glz];bool shop=shT>=0;if(shop){tint=mix(tint,vec3(.93,.96,.95),.75);F0=.105;}
      vec3 Ng=N;if(px<.5){vec2 j=vec2(H2(pane.x+seed*1.3+ci,pane.y+3.),H2(pane.x*3.+7.,pane.y+seed+ci))-.5;float am=1.-smoothstep(.12,.5,px);vec2 wv=vec2(sin(u*2.1+j.x*40.+1.7*sin(v*1.3+j.y*9.)),sin(v*2.6+j.y*50.+1.5*sin(u*1.1+j.x*13.)))*.35;float old=rk>.5&&rk<1.5&&!shop?3.4:1.;Ng=normalize(N+am*(T*(j.x*.030+wv.x*.009*old)+vec3(0.,j.y*.026+wv.y*.007*old,0.)));}
      vec3 R=reflect(-V,Ng);if(dot(R,N)<0.)R=reflect(R,N);float cs=clamp(dot(Ng,V),0.,1.);float F=F0+(1.-F0)*pow(1.-cs,5.);
      vec3 inC;float D1=1.-uNight,wL=clamp(1.-px*(shop?4.:7.),0.,1.);vec3 warm=roomK<.5?vec3(1.,.88,.70):roomK<1.5?vec3(1.,.70,.40):vec3(1.,.80,.55);warm=mix(warm,warm.zyx*vec3(.9,1.,1.1),step(.88,wid3)*.35);vec4 dsp=vec4(0.);
      vec3 av=vec3(.40,.36,.31)*(uHorizon*.10*D1+warm*lit*((roomK>1.5||shop?.10:.045)*D1+(shT==12?.02:.34)*uNight)*(.7+.6*wid3));if(shop)av*=shT==12?.6:shT==15?(shp.z>.5?1.1:.08):1.1;
      if(wL>0.){vec3 rd=vec3(-vt.xy,vt.z);inC=mix(av,shT==15?(shp.z>.5?bStair(shp.xy,rd,px):av):shop?bShop(shp.xy,shp.z,shp.w,rd,shHt,shT==7||shT==8?6.5:5.2,shT,shH,px,shClr,acc,dsp):bRoom(rp,rd,rs,wid*91.+seed,roomK,lit,px+.01)*1.15,wL);dsp.a*=wL;}else inC=av;
      inC*=tint*(1.-F);
      vec3 mir=bMirror(R,v,shop?0.:clamp(log2(px*60.),0.,3.))*mix(vec3(1.),tint,.25);
      oC=vec3(.004);oR=.09;if(shop){inC*=1.-dcl.a;oC=mix(dsp.rgb*dsp.a*.80,dcl.rgb*.85,dcl.a)*(1.-F);inC+=oC*(1.-dsp.a*0.)*vec3(1.,.8,.55)*.10*uNight+dcl.rgb*bGlow(dcl.rgb)*dcl.a*.5;}
      if(D>.9)inC*=.75;
      float gCov=1.;oE=inC;
      /* blinds and curtains catch real light, behind the glass */
      if(bl>0.){float yb2=(b-q.y)/(2.*b);if(fill==5||fill==6)yb2=fract(-(v-g)/fh);float bm=smoothstep(bl+.01+px,bl-.01-px,yb2);if(rk>.5&&rk<1.5&&wid3>.5)bm=max(step(al*.45,abs(q.x))*.95,0.);vec3 bc=rk<.5?vec3(.62,.60,.55):mix(vec3(.72,.68,.60),vec3(.55,.42,.34),wid2*.6);float sl=rk<.5?.80+.20*pc(q.y,.05,.014,fx.y):.86+.14*sin(q.x*34.+sin(q.x*11.)*2.)*near;bc*=sl;
        oE=mix(oE,bc*warm*lit*uNight*.30,bm);oC=mix(oC,bc*tint*.42*(1.-F),bm);}
      /* the glass itself: ambient on what stands right behind it, then the mirror image of the street. The sky probe is switched off (ao) so nothing is reflected twice */
      oE+=oC*(uHorizon*.50+uZenith*.12)*D1+mir*F*(.95-.25*uNight);
      if(solid>0.){vec3 sc=solC;oE*=1.-solid;oC=mix(oC,sc,solid);gCov*=1.-solid;oR=mix(oR,solM==12?.1:.6,solid);if(solM==12){oE+=solid*(mir*F*.9);gCov=1.;}else if(solM==8){oM=.6*solid;oR=.4;}else if(solM>0&&solid>.6&&jw<.5)oMat=solM;}
      oE*=1.-fr;oC=mix(oC,frC,fr);oR=mix(oR,.45,fr);gCov*=1.-fr;if(pull>.01){oE*=1.-pull;oC=mix(oC,vec3(.62,.62,.60),pull);oR=mix(oR,.25,pull);oM=max(oM,.7*pull);gCov*=1.-pull;}oA*=1.-gCov;if(fr>.5&&jw<.5){oMat=-1;oM=(mod(r5.w,16.)>4.5&&mod(r5.w,16.)<6.5)?.5:0.;}
      if(fill==0&&fr<.5&&D>.05){float g2=clamp(-SDF(q)/.12,0.,1.);oC*=.6+.4*g2;}
      if(jw>0.){oC=mix(oC,jC,jw);oE=mix(oE,jE,jw);if(jw>.5){oM=0.;oA=.55+.35*(1.-d/max(D,.01));}}
    }
    if(fill==7&&near>0.){ /* railing in the wall plane */
      float yy=yl+b;float rl=max(bx(yy-1.05,.03,fw.y),max(bx(yy-.08,.025,fw.y),pc(xl,.115,.009,fw.x)*step(yy,1.05)));if(sd>.6)rl=max(rl*.9,step(yy,1.05)*.35);oC=mix(oC,cF,rl);oE*=1.-rl;if(rl>.5){oN=N;oS=1.;oA=1.;oMat=-1;}}
  }
  /* ---- solid wall: base, belts, sills, lintels, piers, quoins, cornice ---- */
  if(gz&&!rear&&!blank&&gt!=4||(gz&&gt==4&&!blank)){col=cB;mat=mB;}
  if(W<.62){col=cT;mat=mT==4?6:mT;}
  else if(!blank&&!rear){
    float sx=sn.z>.02?sn.x/sn.z:0.,sy=sn.z>.02?max(sn.y,0.)/sn.z:0.;float fine=1.-smoothstep(.12,.4,px);
    /* piers */
    float pe=floor(r6.w/16.);if(pe>.5&&in0&&!crown&&!(gz&&gt==1)){float pp=pe*bw,pd=.12;float w2=min(.32,.5*(bw-2.*a)+.0);if(cX)w2=.25;float pm=pc(x0,pp,w2,fw.x);float sh=pc(x0+sx*pd*.5,pp,w2+abs(sx*pd*.5),fw.x);if(cov<.5||cX){sun*=1.-.85*max(sh-pm,0.)*step(.001,sn.z);h+=pd*.35*pm*fine;if(cX||cY){cov*=1.-pm;}if(mT!=mW)col=mix(col,mix(cW,cT,.5),pm*.6);}}
    /* quoins */
    if(bBit(r7.y,6.)>.5){float e=min(u,W-u);float r=floor(v/.38);float qw=mod(r,2.)<.5?.62:.40;float qm=clamp((qw-e)/fw.x+.5,0.,1.)*(crown?0.:1.);if(cov<.5){col=mix(col,cT,qm);if(qm>.5)mat=mT;h+=.025*qm*fine*bx(fract(v/.38)-.5,.46,fw.y/.38);}}
    /* sills and lintels */
    if(!crown&&a>.01&&fill==0&&fine>0.&&!gz||gz&&gt==0&&a>.01&&fill==0){
      float ex=so>0.?a+.02:a;
      if(sillK>.5&&!cY){float sy0=yb-.07*sillK;float z=(cX?1.:bx(x,ex+.10,fw.x))*bx(y-sy0,.07*sillK,fw.y);z*=1.-cov;col=mix(col,cT,z*fine);if(z>.5)mat=mT;h+=.05*z*fine;float zs=(cX?1.:bx(x+sx*.06,ex+.10,fw.x))*bx(y-sy0+.07*sillK+sy*.04,sy*.04+.001,fw.y+.02);sun*=1.-.6*zs*fine*(1.-z);}
      float ty=yb+2.*b;
      if(lin>0&&!cY&&!cX){float lh=lin==1?.28:lin==2?.36:lin==3?.30:.20;
        if(lin==4||arch>0.){float sr=arch>0.?SDF(vec2(xl,yl)):10.;float z=clamp((.24-sr)/px+.5,0.,1.)*step(ay-.05,yl)*(1.-cov);if(arch<=0.){z=bx(x,a+.05,fw.x)*bx(y-ty-.12,.12,fw.y);}vec3 lc=mT==4||lin==6?cW*.72:cT;col=mix(col,lc,z*fine);if(z>.5&&lin!=6)mat=mT;h+=.02*z*fine;}
        else if(lin==5){float z=bx(x,a+.17,fw.x)*bx(y-yc,b+.17,fw.y)*(1.-cov);float hd=bx(x,a+.26,fw.x)*bx(y-ty-.24,.08,fw.y);z=max(z,hd);col=mix(col,cT,z*fine);if(z>.5)mat=mT;h+=(.03*z+.05*hd)*fine;float s2=bx(x+sx*.1,a+.26,fw.x)*bx(y-ty-.16+sy*.06,sy*.06+.001,fw.y+.02);sun*=1.-.6*s2*fine*(1.-hd);}
        else if(lin==6){float z=bx(x,a+.02,fw.x)*bx(y-ty-.11,.11,fw.y)*(1.-cov);col=mix(col,col*(.80-.22*pc(x,.075,.006,fw.x)),z*fine);}
        else{float sl=lin==2?(y-ty)*.35:0.;float z=bx(x,ex+.08+sl,fw.x)*bx(y-ty-.5*lh,.5*lh,fw.y)*(1.-cov);if(lin==2){float key=bx(x,.10+sl*.3,fw.x)*bx(y-ty-.5*lh-.03,.5*lh+.05,fw.y);z=max(z,key);h+=.03*key*fine;}col=mix(col,cT,z*fine);if(z>.5)mat=mT;h+=.025*z*fine;
          if(lin==3){float hd=bx(x,ex+.18,fw.x)*bx(y-ty-lh-.05,.06,fw.y);col=mix(col,cT,hd*fine);h+=.08*hd*fine;float s2=bx(x+sx*.12,ex+.18,fw.x)*bx(y-ty-lh+.01+sy*.07,sy*.07+.001,fw.y+.02);sun*=1.-.65*s2*fine*(1.-hd);}}}
    }
    /* fascia over shops: a flat band ready for a sign */
    if(gz&&gt==1){float fb=bx(v-(g-.52),.34,fw.y)*bx(mod(x0,cw)-.5*cw,.5*cw-.12,fw.x)*(in0?1.:0.);vec3 fc=dot(cB,vec3(.33))>.22?cB*1.06:cB*.8;col=mix(col,fc,fb);if(fb>.5)mat=0;h+=.04*fb*fine;}
    if(gz&&gt==5&&mat!=30&&(mat==2||mat==3||mat==1))mat=30;
    /* belt courses */
    float bl_=0.;if(bBit(r7.y,3.)>.5&&nf>.5)bl_=max(bl_,bx(v-g,.16,fw.y));if(bBit(r7.y,4.)>.5&&nf>2.5)bl_=max(bl_,bx(v-(top-fh*max(1.,mod(r6.w,4.))),.15,fw.y));if(bBit(r7.y,5.)>.5&&v>g&&!crown)bl_=max(bl_,pc(v-g,fh,.09,fw.y));
    if(bl_>0.){col=mix(col,cT,bl_);cov*=1.-bl_;if(bl_>.5)mat=mT;h+=.07*bl_*fine;}
    if(bBit(r7.y,3.)>.5){float dd=v-(g-.16);sun*=1.-.6*step(dd,0.)*smoothstep(-sy*.10-.03,-sy*.10,dd)*fine*step(.01,sy);}
    /* cornice and parapet */
    float cap=H-top;
    if(ck>0&&cap>.12){
      float y1=(v-top)/cap,pj=ck==1?.14:ck==2?.55:ck==3?.55:ck==4?.12:ck==5?.9:.35;float sc=min(1.,cap/1.2);pj*=sc;float yh=top+(ck==6?.42:.62)*cap;
      if(crown){
        float z=smoothstep(0.,.001,y1);col=mix(col,ck==4?cW:cT,z);mat=ck==4?mW:mT;
        if(ck==2||ck==3){float md=bx(y1-.57,min(.09,.10/cap),fw.y/cap);float pr=ck==2?.30:.31;float dn=pc(u,pr,pr*.27,fw.x)*md;float shd=md*(1.-dn)*.42+bx(y1-.70,.05,fw.y/cap)*.35;ao*=1.-shd*(1.-.5*smoothstep(.2,.8,px));h+=(.10*smoothstep(.62,.95,y1)+.05*dn+.03*step(y1,.12))*fine;if(ck==3){float br=pc(u-.31,2.48,.10,fw.x)*bx(y1-.42,.30,fw.y/cap);h+=.08*br*fine;col*=1.-.16*bx(y1-.27,.13,fw.y/cap)*(1.-pc(u,1.24,.46,fw.x));}}
        if(ck==4){float dn=pc(u,.43,.11,fw.x);float band=bx(y1-.35,.16,fw.y/cap);ao*=1.-.5*band*(1.-dn);h+=.06*smoothstep(.5,.55,y1)*fine+.04*dn*band*fine;}
        if(ck==5){ao*=mix(.62,1.,smoothstep(.45,.6,y1));}
        if(ck==6){float bal=pc(u,.30,.075,fw.x);float bd=bx(y1-.70,.22,fw.y/cap)*step(.25,fract(u/3.2));col*=1.-.55*bd*(1.-bal);h+=.05*bx(y1-.97,.05,fw.y/cap)*fine;h+=.08*bx(y1-.42,.06,fw.y/cap)*fine;}
        if(ck==1)h+=.06*smoothstep(.55,.62,y1)*fine;cov=0.;
      }
      float dd=yh-v;if(dd>0.&&ck!=4)sun*=1.-smoothstep(sy*pj+.08+px,sy*pj-.02,dd)*step(.001,sn.z)*.92;if(dd>0.&&ck!=4&&dd<1.4)ao*=mix(.72,1.,smoothstep(0.,1.4*pj+.1,dd));
    }else if(crown){float ln=bx(H-v-.06,.06,fw.y);col=mix(col,cT,ln);if(ln>.5)mat=mT;cov=0.;}
    oS*=mix(1.,sun,.9);
  }else if(crown||blank){cov*=blank?0.:1.;if(crown)cov=0.;}
  /* precast and stucco come in panels; rain leaves streaks under every sill */
  if(vK.x<.5&&cov<.99&&px<.35){float jf=1.-smoothstep(.04,.30,px);
   if(!gz&&!crown&&W>6.&&(mW==0||mW==6||mW==7)&&!blank){float jn_=max(pc(x0,bw*max(1.,floor(3.2/bw+.5)),.009,fw.x),max(pc(v-g,fh,.009,fw.y),yb>.6?pc(v-g-yb+.12,fh,.007,fw.y):0.));col*=1.-.42*jn_*jf;h-=.012*jn_*jf;}
   if(fill==0&&a>.01&&y<yb&&!crown){float dn=yb-y;float sk_=dcN(vec2(u*.55+sd*7.,v*.018+k*.13)).g;col*=1.-(mW==4?.16:.26)*smoothstep(.42,.70,sk_)*exp(-dn*1.5)*(cX?1.:bx(x,a+.1,.1));}}
  /* grime, damp foot of the wall and contact darkening */
  if(vK.z<.5){float f=max(v-gy,0.);ao*=mix(.62,1.,smoothstep(0.,1.1,f));col*=mix(.86,1.,smoothstep(0.,.7,f));}
  /* party and alley walls: patched brickwork, flues, the ghost of a lower neighbour, a tarred strip under the coping */
  if((blank||rear)&&vK.x<.5&&W>3.){float n1=dcN(vec2(u*.021+sd*5.,v*.027)).r-.5,n2=dcN(vec2(u*.09+sd*3.,v*.06+sd)).g-.5;col*=1.+n1*.55+n2*.30;
   if(blank){float gh=H*(.42+.36*sd),gu=W*(.25+.6*fract(sd*13.));float e=u<gu?v-gh:9.;float gm=clamp(.5-e/max(px,.02),0.,1.);vec3 pc_=mix(vec3(.60,.57,.50),vec3(.40,.36,.33),step(.5,fract(sd*29.)));float wear=smoothstep(.30,.62,dcN(vec2(u*.13,v*.17)+sd).g);if(fract(sd*7.)>.35)col=mix(col,pc_*(.9+.3*n1),gm*wear*.72);col*=1.-.30*bx(e,.10,px)*step(u,gu);
    float fl=pc(u-W*.3,max(W*.45,4.),.34,fw.x);col*=1.-.13*fl*(1.-gm);h+=.05*fl*(1.-smoothstep(.1,.3,px));}
   col*=1.-.35*smoothstep(.55,.40,H-v)*step(.0,H-v);float ws=dcN(vec2(u*.42+sd*9.,v*.02)).r;col*=1.-.13*smoothstep(.5,.75,ws)*smoothstep(H*.35,H,v);}
  float str=dcN(vec2(u*.11+sd,v*.012)).g-.5;col*=1.+str*.22;
 }
 /* ---- compose ---- */
 s.albedo=col;s.h=0.;
 if(cov<.98||oMat>=0){vec3 c2=cov>.5&&oMat>=0?oC:col;int id=cov>.5&&oMat>=0?oMat:mat;s.albedo=c2;if(id==12||id==8&&false)id=0;dcSurf(id,vUV+vec2(floor(sd*37.),0.),vWp,N,V,s);col=cov>.5&&oMat>=0?col:s.albedo;if(cov>.5&&oMat>=0)oC=s.albedo;}
 if(!(dot(oE,oE)<1e6))oE=vec3(0.);
 float w=cov;s.albedo=mix(col,oC,w);s.emit=s.emit*(1.-w)+oE*w;s.rough=mix(s.rough,oR,w);s.metal=mix(s.metal*(1.-w),oM,w);s.h=(s.h*clamp(1.3-px*40.,0.,1.)+h*min(1.,px*9.))*(1.-w);s.ao=mix(ao,oA,w);s.sun=mix(sun,oS,w);
 if(w>.5&&dot(oN,oN)>.5)s.n=oN;
}`;
