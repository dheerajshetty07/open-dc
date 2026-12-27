// Procedural material library shared by ground, facades, landmarks, stations and vehicles.
// dcSurf(id, uv in metres, world pos, normal, view, s): s.albedo holds the tint on entry.
export const MAT = { paint: 0, marble: 1, limestone: 2, granite: 3, brick: 4, sandstone: 5, concrete: 6, precast: 7, bronze: 8, copper: 9, slate: 10, seam: 11, glass: 12, gold: 13, asphalt: 14, sidewalk: 15, paver: 16, grass: 17, gravel: 18, water: 19, wood: 20, iron: 21, emissive: 22, roof: 23, tile: 24, cobble: 25, hedge: 26, castiron: 27, mulch: 28, cloth: 29, rusticated: 30, lineWhite: 31, lineYellow: 32, busRed: 33, bikeGreen: 34, plaza: 35, flowers: 36, brickpaint: 40 };
// Default tints (sRGB hex) when a caller gives none.
export const TINT = { paint: '#d8d4cc', marble: '#e9e6df', limestone: '#d9d0bd', granite: '#a7a5a2', brick: '#8f4a38', sandstone: '#8b4a3c', concrete: '#b4aea3', precast: '#cfc7b8', bronze: '#4a3a2a', copper: '#7fae9b', slate: '#4b5058', seam: '#6d747a', glass: '#28353d', gold: '#d9a83a', asphalt: '#4a4b4e', sidewalk: '#b9b4aa', paver: '#96594a', grass: '#5d7f36', gravel: '#c2b190', water: '#2c4a4f', wood: '#6b4a30', iron: '#1d2022', emissive: '#ffe2b0', roof: '#a9a8a4', tile: '#a5512f', cobble: '#8d8a85', hedge: '#35522a', castiron: '#ece8df', mulch: '#4d3a2b', cloth: '#b22234', rusticated: '#cfc6b3', lineWhite: '#e6e5e0', lineYellow: '#d9a531', busRed: '#8f3a34', bikeGreen: '#3f7f56', plaza: '#c4bcae', flowers: '#c8506a', brickpaint: '#b9b2a4' };
export const SURFACES = /* glsl */`
vec4 dcN(vec2 p){return texture(uNoise,p);}
/* running-bond blocks: returns joint mask 0..1 (faded with distance), id = block id, d = metres from the joint */
float dcJoint(vec2 uv,vec2 sz,float off,float w,out vec2 id,out float d){
  vec2 q=uv/sz; float row=floor(q.y); q.x+=mod(row,2.)*off; id=vec2(floor(q.x),row); vec2 f=fract(q); vec2 e=min(f,1.-f)*sz; d=min(e.x,e.y);
  vec2 fw=fwidth(uv); float a=max(fw.x,fw.y); float m=1.-smoothstep(w-a*.5,w+a,d); return m*clamp(1.4-a*2.5/min(sz.x,sz.y),0.,1.);}
float dcFade(vec2 uv,float size){vec2 f=fwidth(uv);return clamp(1.5-3.*max(f.x,f.y)/size,0.,1.);}
/* rain streaks and grime on upright faces: multiply the colour by this. up = metres above the wall's foot (large if unknown), k = strength */
vec3 dcWeather(vec2 uv,vec3 N,float up,float k){
  vec3 w=dcTexC(21,uv).rgb; float g=dcN(uv*.047+.17).g; vec3 c=mix(vec3(1.),w,k*(.35+1.3*smoothstep(.35,.75,g)));
  float b=exp(-max(up,0.)*1.5)*(.55+.9*g); return c*mix(vec3(1.),vec3(.70,.68,.64),clamp(b*(.10+.42*k),0.,.6)); }
/* one block of stone: joint, own tone, own shifted and mirrored piece of the texture (m), darker rim where dirt sits */
float dcBlock(vec2 uv,vec2 sz,float off,float w,float tone,inout vec3 c,out vec2 m,out float fl,out float d,out vec2 jn){
  vec2 q=uv/sz; q.x+=mod(floor(q.y),2.)*off; q=fract(q)-.5; vec2 ed=(.5-abs(q))*sz,fw=fwidth(uv); float a=max(fw.x,fw.y); /* rounded arris: normal leans into the joint, computed exactly so it never crawls */
  jn=(ed.x<ed.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y)))*.85*(1.-smoothstep(w*.5,w*1.7+a,min(ed.x,ed.y)))*min(1.,w*1.5/max(a,1e-5));
  vec2 b; float j=dcJoint(uv,sz,off,w,b,d),r=dcHash(b),r2=dcHash(b+17.3); fl=r2>.5?1.:-1.; m=vec2(uv.x*fl,uv.y)+vec2(r,r2)*6.7;
  c*=1.+(r-.5)*tone; c*=mix(vec3(1.),vec3(1.012,1.,.982),(r2-.5)*2.*clamp(tone*12.,0.,1.)); c*=1.-.13*exp(-d*38.)*dcFade(uv,.12); return j; }
void dcSurf(int id,vec2 uv,vec3 wp,vec3 N,vec3 V,inout Surf s){
  vec2 b,m=uv,jn=vec2(0.); float d,fl=1.; vec3 c=s.albedo; vec4 n1=dcN(uv*.031),n2=dcN(uv*.23+.37); float big=n1.g-.5,fine=n2.g-.5;
  int L=-1; bool one=false; float k=1.,bp=1.,W=0.; /* texture layer, single copy, colour and bump strength, weathering */
  if(id==0){ L=20; k=.7; bp=.35; W=.25; }
  else if(id==1){ float j=dcBlock(uv,vec2(1.5,.62),.5,.005,.06,c,m,fl,d,jn); c*=1.+big*.08; c*=1.-.30*j; s.rough=.52+.2*fine; L=9; one=true; k=1.25; W=.22; }
  else if(id==2){ float j=dcBlock(uv,vec2(1.25,.6),.5,.006,.11,c,m,fl,d,jn); c*=1.+big*.12; c*=1.-.32*j; s.rough=.86; L=8; one=true; k=1.35; bp=1.2; W=.32; }
  else if(id==3){ float j=dcBlock(uv,vec2(1.4,.7),.5,.005,.09,c,m,fl,d,jn); c*=1.+big*.08; c*=1.-.3*j; s.rough=.6; L=7; one=true; k=.5; W=.25; }
  else if(id==4){ L=11; W=.36; s.rough=.9; }
  else if(id==40){ c*=1.+big*.10; L=11; k=.42; bp=.9; W=.3; s.rough=.72; } /* painted brick: courses show as relief, joints keep the paint colour */
  else if(id==5){ float j=dcBlock(uv,vec2(.75,.36),.5,.007,.2,c,m,fl,d,jn); c*=1.+big*.2; c*=1.-.35*j; s.rough=.93; L=10; one=true; k=1.1; W=.42; }
  else if(id==6){ c*=1.+big*.18+fine*.06; vec2 t=abs(fract(uv/vec2(2.4,1.2))-.5); float h=step(.0,.012-length((t-vec2(.38,.32))*vec2(2.4,1.2))); c*=1.-.35*h*dcFade(uv,.05); s.rough=.88; L=12; k=1.3; bp=1.4; W=.75; }
  else if(id==7){ float j=dcBlock(uv,vec2(3.,1.6),0.,.01,.06,c,m,fl,d,jn); c*=1.+big*.08; c*=1.-.35*j; s.rough=.8; L=12; one=true; k=1.1; bp=.75; W=.4; }
  else if(id==8){ c*=.85+.5*n1.g; c=mix(c,vec3(.16,.30,.26),smoothstep(.55,.8,n2.g)*.35); s.metal=.75; s.rough=.42+.2*n2.g; L=17; k=.8; bp=.6; W=.5; }
  else if(id==9){ c*=.82+.36*n1.g; c=mix(c,c*vec3(.7,.62,.5),smoothstep(.62,.8,dcN(vec2(uv.x*.2,uv.y*.02)).g)*.5); s.metal=.1; s.rough=.72; float q=abs(fract(uv.x/.6)-.5)*.6; s.h=.02*(1.-smoothstep(.0,.03,.3-q)); c*=1.-.22*exp(-abs(.3-q-.02)*70.)*dcFade(uv,.2); L=17; k=1.2; W=.45; }
  else if(id==10){ L=16; s.rough=.7; W=.25; }
  else if(id==11){ float q=.25-abs(fract(uv.x/.5)-.5)*.5; float r=1.-smoothstep(.0,.03,q); c*=1.+big*.14; c*=1.-.18*r*dcFade(uv,.2); s.rough=.45; s.metal=.35; s.h=.03*r; L=20; k=.5; bp=.12; W=.5; }
  else if(id==12){ vec3 R=reflect(-V,N); float F=.06+.94*pow(1.-max(dot(N,V),0.),5.); c*=.5+.4*n1.r; s.rough=.08; s.metal=0.; s.emit+=dcSky(R)*F*.35*(1.-uNight); float lit=step(.62,dcHash(floor(uv/vec2(2.4,3.2)))); s.emit+=vec3(1.,.72,.42)*uNight*lit*.55; }
  else if(id==13){ c*=.9+.2*n2.g; s.metal=.95; s.rough=.28; }
  else if(id==14){ c*=.88+.24*dcN(uv*.013).g+.14*dcN(uv*.11).g-.08; float cr=dcN(uv*.037+.5).b; c*=1.-.12*(1.-smoothstep(.02,.06,abs(cr-.72)))*dcFade(uv,.15); s.rough=.93; L=3; k=.9; }
  else if(id==15){ float j=dcBlock(uv,vec2(.914,.914),0.,.007,.10,c,m,fl,d,jn); m=uv; fl=1.; c*=1.+big*.18+fine*.08; float gum=step(.985,dcN(uv*.9).a)*dcFade(uv,.05); c*=1.-.2*gum; c*=1.-.34*j; s.rough=.9; L=4; k=1.2; }
  else if(id==16){ L=6; c*=1.+big*.2; s.rough=.88; }
  else if(id==17){ float g=dcN(uv*.011).g,h=dcN(uv*.09).g; vec3 dry=vec3(.40,.36,.17),lush=c; float w=uSeason<.5?.62:uSeason>2.5?.35:.12; c=mix(lush,dry,clamp(w+(g-.5)*.8,0.,1.)*.8); c*=.78+.5*h; s.rough=.97; L=0; k=.9; bp=.8; }
  else if(id==18){ c*=.88+.26*dcN(uv*.04).g; s.rough=.98; L=2; }
  else if(id==19){ vec2 w=wp.xz; float t=uTime; float h=dcN(w*.021+vec2(t*.006,t*.004)).g*.35+dcN(w*.073-vec2(t*.011,-t*.008)).g*.14+dcN(w*.31+vec2(-t*.03,t*.02)).g*.03; float dist=length(uCamPos-wp); s.h=h*mix(1.,.15,smoothstep(20.,600.,dist)); vec3 Nw=dcBump(N,wp,s.h*.7);
    vec2 r=texture(uTexN,vec3(w*.23+t*vec2(.021,.013),23.)).xy+texture(uTexN,vec3(mat2(.83,.56,-.56,.83)*w*.087-t*vec2(.009,.012),23.)).xy-1.; s.dn=vec3(r.x,0.,r.y)*mix(.75,.12,smoothstep(10.,400.,dist)); Nw=normalize(Nw+s.dn);
    vec3 R=reflect(-V,Nw); R.y=abs(R.y); float F=.03+.97*pow(1.-max(dot(Nw,V),0.),5.); s.emit+=dcSky(R)*F*mix(.95,.10,uNight); c*=mix(.7,.25,F); s.rough=.09; }
  else if(id==20){ float g=dcN(vec2(uv.x*.6,uv.y*.03)).g; c*=.75+.5*g; float j=1.-smoothstep(.0,.006,abs(fract(uv.x/.14)-.5)*.14-.064+.006); s.rough=.72; W=.3; }
  else if(id==21){ c*=.9+.2*n2.g; s.metal=.4; s.rough=.45; }
  else if(id==22){ s.emit+=c*mix(.55,2.6,uNight); }
  else if(id==23){ c*=.82+.34*dcN(uv*.017).g; float st=dcN(uv*.05+.2).b; c*=1.-.16*(1.-smoothstep(0.,.25,st)); float j=dcJoint(uv,vec2(3.,12.),.5,.02,b,d); c*=1.-.12*j; s.rough=.95; L=2; k=.7; }
  else if(id==24){ float q=fract(uv.x/.24); float r=sin(q*3.1416); vec2 bb=floor(uv/vec2(.24,.36)); c*=1.+(dcHash(bb)-.5)*.3*dcFade(uv,.24); float cf=dcFade(uv,.36),cy=fract(uv.y/.36); c*=mix(.80,.50+.47*r,dcFade(uv,.12))*(1.+.10*cf*(smoothstep(0.,.25,cy)-.85)-.25*cf*(1.-smoothstep(.0,.07,cy))); c*=1.+(dcHash(vec2(bb.y,floor(uv.x/2.4)))-.5)*.14*dcFade(uv,.7); float li=dcN(uv*.013+.4).g*.6+n1.g*.4; c=mix(c,c*vec3(.66,.74,.80),smoothstep(.38,.68,li)*.75); c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.76)*.9; /* weathered clay, not plastic orange */ s.h=.035*r*dcFade(uv,.12); s.rough=.85; L=10; k=.8; bp=.5; W=.3; }
  else if(id==25){ L=18; s.rough=.8; }
  else if(id==26){ float k=dcN(uv*.9).b; c*=.55+.9*k; c*=.8+.5*dcN(uv*.1).g; s.h=k*.09*dcFade(uv,.2); s.rough=.95; s.ao=.5+.5*k; }
  else if(id==27){ c*=1.+big*.06; s.rough=.55; L=20; k=.4; bp=.2; W=.25; }
  else if(id==28){ c*=.7+.6*dcN(uv*.3).g; s.rough=1.; L=15; }
  else if(id==29){ s.rough=.9; }
  else if(id==30){ float j=dcBlock(uv,vec2(1.3,.62),.5,.028,.13,c,m,fl,d,jn); c*=1.+big*.12; c*=1.-.45*j; s.rough=.88;  L=8; one=true; k=1.6; bp=2.; W=.5; }
  else if(id>=31&&id<=34){ float w=dcN(uv*.21).g*.6+dcN(uv*1.3).a*.4*dcFade(uv,.05); float q=id<33?smoothstep(.22,.40,w):smoothstep(.12,.42,w); c=mix(vec3(.095,.097,.10),c,q); s.rough=.8; L=3; k=.45; }
  else if(id==35){ float j=dcBlock(uv,vec2(1.2,1.2),0.,.006,.12,c,m,fl,d,jn); c*=1.+big*.12; c*=1.-.32*j; s.rough=.7; L=7; one=true; k=.6; }
  else if(id==36){ float q=dcN(uv*.8).b; float r=dcHash(floor(uv*7.)); c=mix(vec3(.12,.22,.07),c*(.7+.7*r),smoothstep(.3,.6,q)*step(.3,r)); s.rough=.95; s.h=q*.05*dcFade(uv,.1); }
  if(L>=0){ vec4 C,T; if(one)dcTex1(L,m,C,T);else dcTex(L,m,C,T);
    if(id==4){ float j=1.-smoothstep(.36,.56,C.a),f0=dcFade(uv,.14); vec2 e=fwidth(uv); float f=clamp(1.6-3.*max(min(e.x,e.y),max(e.x,e.y)*.125)/.075,0.,1.); /* the texture filter keeps courses sharp along a wall seen at a slant */
      dcJoint(uv,vec2(.215,.075),.5,.006,b,d); float r=dcHash(b); vec3 q=c*(1.+(r-.5)*.26*f0); q=mix(q,q*vec3(.70,.64,.66),step(.92,r)*f0); q*=C.rgb*(1.+big*.2); vec3 mo=mix(c,vec3(.46,.42,.37),.5)*(.6+.4*C.g); c=mix(c*.97+vec3(.012),mix(q,mo,j),f); }
    else if(id==10||id==16||id==25){ vec2 z=id==10?vec2(.3,.22):id==16?vec2(.2,.1):vec2(.22,.13); dcJoint(uv,z,.5,.006,b,d); c*=1.+(dcHash(b)-.5)*.24*dcFade(uv,z.y); c*=C.rgb*(id==10?1.+big*.2:1.); }
    else c*=max(vec3(1.)+(C.rgb-1.)*k,0.);
    {float gf=dcFade(uv,.0045); if(gf>0.)c*=1.+(dcN(m*3.9).a-.5)*.16*gf;} /* sand grain when the camera is closer than the texture can show */
    s.rough+=T.z*k; s.ao*=mix(1.,T.w,min(bp,1.)); vec2 g=T.xy*bp; g.x*=fl; g+=jn; s.dn+=dcTexDn(N,wp,uv,g); }
  if(W>0.){ if(abs(N.y)<.7)c*=dcWeather(uv,N,uv.y,W); else c*=1.-.10*W*smoothstep(.35,.7,n2.g); }
  s.albedo=clamp(c,0.,1.);
}
`;
