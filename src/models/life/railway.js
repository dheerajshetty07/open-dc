// Ballast, ties, rails, girder bridges and the Long Bridge, built by pipeline/life.py. 256 m chunks, one program; far chunks and chunks out of sight are not drawn.
import * as THREE from 'three';
import { patch } from '../../core/shading.js';
import { loadDCB } from '../../core/dcb.js';
const SURF = `
int k=int(vK.x*255.+.5);vec3 c=vK.yzw;vec2 u=vU2*256.;float d=length(uCamPos-vWp),n1=texture(uNoise,vWp.xz*.53).g,n2=texture(uNoise,vWp.xz*.031).g,n3=mix(.5,texture(uNoise,vWp.xz*2.3).g*.35+texture(uNoise,vWp.zx*7.7).g*.65,.8);
s.metal=0.;s.rough=.95;
if(k<2){ vec3 b=mix(vec3(.082,.079,.076),vec3(.185,.176,.165),n1*.5+n2*.5);b*=mix(.62+.76*n3,1.,smoothstep(12.,60.,d));b=mix(b,vec3(.125,.082,.058),.30*smoothstep(.35,.7,n2));s.h=(n3-.5)*.05*(1.-smoothstep(6.,25.,d));
 if(k==1){float a=abs(u.x),w=fwidth(u.y)+1e-4,p=abs(fract(u.y/.60)-.5)*.60,t=clamp((.118-p)/w+.5,0.,1.),far=smoothstep(.25,.7,w);t=mix(t,.39,far)*clamp((1.29-a)/(fwidth(u.x)+1e-4)+.5,0.,1.);float id=floor(u.y/.60),h=fract(sin(id*12.9)*43758.5);b=mix(b,b*vec3(.80,.66,.56),smoothstep(.95,.70,abs(a-.75)+.3)*.8);b=mix(b,mix(vec3(.085,.066,.052),vec3(.20,.17,.14),h*.7+.3*n1),t);s.h=mix(s.h,.03,t*(1.-far));}
 s.albedo=b;s.ao=.92; }
else if(k==2){s.albedo=c*c*.75;if(N.y>.5){s.albedo=vec3(.42,.42,.44);s.metal=.9;s.rough=.28;}else{s.rough=.8;}}
else if(k==4){vec2 q=vec2(u.x/1.35+.5*mod(floor(u.y/.62),2.),u.y/.62),f=abs(fract(q)-.5);float w=1.-smoothstep(0.,.05,min((.5-f.x)*1.35,(.5-f.y)*.62)),h=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5);s.albedo=c*c*(.72+.45*h)*(.8+.4*n1)*(1.-.45*w);float y=vWp.y;s.albedo*=mix(vec3(.42,.46,.36),vec3(1.),smoothstep(.3,1.9,y+n1*.7));s.rough=.9;s.h=-.02*w;}
else{vec3 a=c*c;float st=texture(uNoise,vec2(dot(vWp.xz,vec2(.21)),vWp.y*.05)).g;a*=.72+.55*n1;a=mix(a,vec3(.12,.050,.026),.55*smoothstep(.45,.75,st*.6+n2*.4));if(k==3&&abs(N.y)<.4&&u.y>0.){float p=abs(fract(u.y/1.7)-.5)*1.7,e=1.-smoothstep(.04,.09,p);a*=1.+.35*e;s.h=.05*e;}s.albedo=a;s.rough=.72;s.metal=.15;}
`;
export class Railway {
  constructor(app) { this.app = app; this.C = []; loadDCB('data/life_rail.bin').then(d => { if (d) this.build(d); }).catch(() => {}); }
  build({ meta, bufs: B }) { const mat = patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), { key: 'liferail', vertexPars: 'attribute vec2 aU;attribute vec4 aK;varying vec2 vU2;varying vec4 vK;', vertex: 'vU2=aU;vK=aK;', fragmentPars: 'varying vec2 vU2;varying vec4 vK;', surface: SURF });
    for (const [a, b, v, n, i, m, y0, y1] of meta.chunks) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(B.p.array.subarray(v * 3, (v + n) * 3), q => q / 64), 3)); g.setAttribute('normal', new THREE.BufferAttribute(B.n.array.slice(v * 3, (v + n) * 3), 3, true)); g.setAttribute('aU', new THREE.BufferAttribute(B.u.array.slice(v * 2, (v + n) * 2), 2, true)); g.setAttribute('aK', new THREE.BufferAttribute(B.k.array.slice(v * 4, (v + n) * 4), 4, true)); const I = B.i.array.subarray(i, i + m); g.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(I) : Uint32Array.from(I), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(128, (y0 + y1) / 2, 128), 185 + (y1 - y0) / 2);
      const o = new THREE.Mesh(g, mat); o.position.set(a * meta.ch, 0, b * meta.ch); o.updateMatrixWorld(); o.matrixAutoUpdate = false; o.receiveShadow = true; o.frustumCulled = true; o.visible = false; o.name = 'life:rail'; this.app.scene.add(o); if (y1 > y0 + 6) this.app.shadow?.add?.(o, { max: 2 }); this.C.push([o, a * meta.ch + 128, b * meta.ch + 128, y1 - y0 > 9 ? 2600 : 1500]); } }
  /** the ground module's deck comes from laser heights, which saw the top of the swing truss: lower that hump to the track */
  level() { const g = this.app.byName.ground?.farG?.geometry, p = g?.attributes?.position; if (!p) return !!g; const a = p.array; let n = 0; for (let i = 0; i < p.count; i++) { const x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2]; if (y > 9 && x > -420 && x < -325 && z > 1700 && z < 1830) { a[i * 3 + 1] = 7.2; n++; } } if (n) p.needsUpdate = true; return true; }
  update(F) { this.flat ||= this.level(); const p = F.p; for (const [o, x, z, far] of this.C) o.visible = Math.hypot(p.x - x, p.z - z) < far + p.y; }
}
