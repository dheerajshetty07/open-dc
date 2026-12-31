// The two shared street-furniture materials (solid, glass) plus a cut-out twin for sign faces. Lamp glow, signal phases, walk signals, flags and moving steps all happen in the vertex stage.
import * as THREE from 'three';
import { patch } from '../../core/shading.js';
const v4 = r => `vec4(${r.map(q => q.toFixed(6)).join(',')})`;
export function materials(atlas) {
  const uniforms = { uAtlas: { value: atlas.tex } }, R = n => v4(atlas.rect(n));
  const vertexPars = `attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;attribute vec4 col;attribute vec4 vm;varying vec3 vCol;varying vec3 vGlow;varying vec4 vPa;varying vec4 vOb;`;
  const vertex = `
    int k=int(vm.z+.5); vCol=pow(col.rgb,vec3(2.2)); vGlow=vec3(0.); vPa=vec4(uv,vm.x/255.,vm.y/255.);
    if(vm.w>1.5){vPa.xy=iA.xy+uv*iA.zw;}
    if(k==1){vGlow=iB.rgb*uNight*(2.6+1.2*smoothstep(-.2,.5,abs(objectNormal.y)));vCol=mix(vCol,vec3(.9,.86,.76),.3*uNight);}
    else if(k==2){vGlow=iB.rgb*uNight*7.;}
    else if(k<6&&k>2){float c=max(iC.x,1.),u=mod(uTime-iC.y+c*4.,c);int s=u<iC.z?5:u<iC.z+iC.w?4:3;vec3 L=k==3?vec3(1.,.045,.02):k==4?vec3(1.,.42,.02):vec3(.03,1.,.42);
      if(s==k){vGlow=L*mix(3.4,2.4,uNight);vCol=L*.5;}else vCol=L*.045+.012;}
    else if(k>5&&k<9){float c=max(iC.x,1.),u=mod(uTime-iC.y+c*4.,c),r=ceil(iC.z-u);bool w=u<iC.z-iC.w,f=!w&&u<iC.z;vec2 q=uv;vec4 z=${R('black')};
      if(k==6){vec4 a=w?${R('walkman')}:${R('wait')};if(!f||fract(uTime)<.55)z=a;}
      else if(f){float d=k==7?floor(r/10.):mod(r,10.);vec4 D=${R('digits')};if(k==8||d>.5)z=vec4(D.x+D.z*d*.1,D.y,D.z*.1,D.w);}
      vPa.xy=z.xy+q*z.zw;vGlow=vec3(mix(2.4,1.7,uNight));vCol=vec3(.02);}
    else if(k==9){vGlow=vec3(uNight*1.5+.06);}
    else if(k==11){vGlow=vec3(uNight*1.1+.08);}
    else if(k==15){vGlow=vCol*(uNight*1.8+.35);}
    else if(k==10){float a=uv.x;float t=uTime*2.3;
#ifdef USE_INSTANCING
 t+=instanceMatrix[3].x*.7+instanceMatrix[3].z*.4;
#endif
 transformed.z+=(sin(t+a*5.+uv.y*1.3)*.13+sin(t*.6+a*2.)*.12)*a;transformed.x+=sin(t*.8+a*3.)*.05*a;objectNormal=normalize(vec3(cos(t+a*5.)*.3*a,.15,objectNormal.z));}
    else if(k==12||k==13){float f=fract(uTime*1.15)*(k==12?1.:-1.);transformed.z-=f*.4;transformed.y-=f*.2309;}
    else if(k==20){vCol*=iB.rgb;}
    else if(k==0&&iB.w>1.5)vCol=iB.w<2.5?vec3(.014):iB.w<3.5?vec3(.27,.28,.285):vec3(.013,.035,.024); // paint of a lamp post: black, grey, green
#ifdef USE_INSTANCING
    else if(k==21||k==22){ // birds: walk in short arcs, stop to peck, fly off when someone comes close
      vec3 o=instanceMatrix[3].xyz;float id=fract(sin(dot(o.xz,vec2(12.9898,78.233)))*43758.5453),t=uTime*(.55+.3*id)+id*60.,u=t*.45,a=(floor(u)+smoothstep(0.,.55,fract(u)))*.62*(id>.5?1.:-1.),pk=smoothstep(.62,.72,fract(u))*pow(max(0.,sin(t*7.)),3.);
      transformed.y-=col.a*pk*.15;transformed.z+=col.a*pk*.045;transformed.z+=col.a*sin(t*14.)*.012*(1.-smoothstep(.5,.6,fract(u)));
      vec2 aw=transpose(mat2(instanceMatrix[0].xz,instanceMatrix[2].xz))*(o.xz-uCamPos.xz);float d=length(aw)+abs(o.y-uCamPos.y)*.3,f=id<.93&&col.b>.33?smoothstep(4.2,2.,d):0.;aw/=max(d,.1);
      if(k==22&&f>.01){float w=sin(uTime*34.+id*9.);transformed.x*=1.+2.6*f;transformed.y+=abs(transformed.x)*w*.7*f;}
      float c=cos(a),s=sin(a);transformed.xz=mat2(c,s,-s,c)*(transformed.xz+vec2(id>.5?.55:-.55,0.));objectNormal.xz=mat2(c,s,-s,c)*objectNormal.xz;transformed.xz+=aw*f*3.5;transformed.y+=f*f*2.6;}
#endif
    vOb=vec4(transformed,k==21||k==22?0.:col.a);`;
  // paint fades, streaks and chips; splash dirt near the pavement; dust on top; a slight darkening where things meet the ground
  const surface = cut => `vec4 tx=texture2D(uAtlas,vPa.xy);${cut ? 'if(tx.a<.45)discard;' : ''}
    vec2 wq=abs(N.y)>.7?vWp.xz:vec2(vWp.x*N.z-vWp.z*N.x,vWp.y);float n1=texture2D(uNoise,wq*.9).g,n2=texture2D(uNoise,vec2(wq.x*1.7,wq.y*.22)).g,n3=texture2D(uNoise,wq*4.3+.37).b,lit=step(.001,vGlow.r+vGlow.g+vGlow.b);float dk=vOb.w*(1.-lit),ht=max(vOb.y,0.);
    vec3 al=vCol*tx.rgb*(.90+.2*n1);al*=1.-.13*dk*smoothstep(.45,.85,n2*.6+n1*.4)*step(abs(N.y),.6);
    float dirt=dk*(.55*smoothstep(.55,.0,ht+.35*(n1-.5))*(.5+.8*n1)+.22*smoothstep(.6,.95,N.y)*n1);al=mix(al,vec3(.150,.135,.115),dirt);
    float chip=dk*smoothstep(.80,.90,texture2D(uNoise,wq*7.7).g*.55+n3*.5)*step(ht,2.4);al=mix(al,mix(vec3(.20,.17,.15),vec3(.16,.075,.035),n1),chip*.65);
    s.albedo=al;s.rough=clamp(vPa.z+.22*(n1-.5)+.45*dirt+.3*chip,.04,1.);s.metal=vPa.w*(1.-dirt)*(1.-.8*chip);s.ao=mix(1.,.62+.38*smoothstep(0.,.22,ht),dk*step(abs(N.y),.8));s.emit=vGlow*tx.rgb;`;
  const pars = 'uniform sampler2D uAtlas;varying vec3 vCol;varying vec3 vGlow;varying vec4 vPa;varying vec4 vOb;';
  const mk = (key, o, s) => patch(new THREE.MeshStandardMaterial(o), { key, vertexPars, vertex, fragmentPars: pars, uniforms, surface: s });
  const solid = mk('props', { roughness: 0.6 }, surface(false));
  const cut = mk('propscut', { roughness: 0.5 }, `vec4 tx=texture2D(uAtlas,vPa.xy);if(tx.a<.45)discard;if(vCol.r<.99)tx.rgb=vec3(1.);s.albedo=vCol*tx.rgb;s.rough=vPa.z;s.metal=vPa.w;s.emit=s.albedo*uNight*.05;`);
  const glass = mk('propsglass', { transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.05 }, `float fr=pow(1.-abs(dot(N,V)),4.);vec3 rd=reflect(-V,N);s.albedo=vCol*.12;s.rough=.08;s.emit=dcSky(rd)*(.09+.5*fr)*(1.-.85*uNight);diffuseColor.a=.16+.62*fr;`);
  const hole = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.FrontSide });
  return { solid, cut, glass, hole };
}
