// Near-object fade for the player camera: people, trunks, poles and vehicles that come between the lens and the visitor dissolve as whole
// objects in a fine screen pattern instead of blocking the view. Only the materials in KINDS pay for it (a discard is not free on tiled
// GPUs); walls, ground and landmarks never fade. Each kind says where an instance stands (world origin in the vertex stage) and how wide it is.
import * as THREE from 'three';
import { G } from './shading.js';
const KINDS = [[/^person/, 1], [/^tree0$/, 2], [/^props(cut)?$/, 3], [/^vehicle/, 4]], C = THREE.ShaderChunk;
G.uFadeA = { value: new THREE.Vector4(0, 0, 0, 0) };      // xyz: the visitor, w: 1 while the camera hangs behind him
G.uFadeB = { value: new THREE.Vector4(.7, 1.3, .2, .5) }; // object gone / whole at these distances from the lens, fragment gone / whole
C.clipping_planes_pars_vertex += '\n#ifdef DC_FADE\nuniform vec4 uFadeA,uFadeB;flat varying float vFd;\n#endif\n';
C.clipping_planes_vertex += `
#ifdef DC_FADE
{
 #if DC_FADE==1
  vec3 o=(modelMatrix*vec4(iPos.xyz,1.)).xyz;float R=.26,K=.15;
 #elif DC_FADE==4
  vec3 o=(modelMatrix*vec4(iP.xyz,1.)).xyz;float R=0.,K=0.;
 #elif defined(USE_INSTANCING)
  vec3 o=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;float R=DC_FADE==2?.42:.10,K=DC_FADE==2?.3:.45;
 #else
  vec3 o=vec3(1e4);float R=0.,K=0.;
 #endif
 vec2 c=o.xz-uCamPos.xz,ax=uFadeA.xz-uCamPos.xz;float d=length(c),L=length(ax);bool self=distance(o.xz,uFadeA.xz)<.3&&uFadeA.w>.01;
 vFd=1.;
 #if DC_FADE!=4
  if(abs(o.y-uCamPos.y)<9.){
   vFd=self?smoothstep(.45,1.05,d):smoothstep(uFadeB.x,uFadeB.y,d-K);
   if(!self&&uFadeA.w>.01){ax/=max(L,1e-3);float t=dot(c,ax),w=abs(c.x*ax.y-c.y*ax.x);if(t>0.&&t<L-.45)vFd=min(vFd,max(max(smoothstep(.22+R,.50+R,w),smoothstep(L-.85,L-.45,t)),1.-uFadeA.w));}
  }
 #endif
}
#endif
`;
C.clipping_planes_pars_fragment += '\n#ifdef DC_FADE\nuniform vec4 uFadeB;flat varying float vFd;\n#endif\n';
C.clipping_planes_fragment += `
#ifdef DC_FADE
{ vec3 q=vWp-uCamPos;float a=vFd;
 #if DC_FADE==2
  a=mix(a,1.,smoothstep(1.4,3.2,q.y));
 #endif
 a*=smoothstep(uFadeB.z,uFadeB.w,length(q));a=clamp((a-.08)*1.2,0.,1.);
 if(a<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=a)discard; }
#endif
`;
const seen = new WeakSet();
/** give every material of the listed kinds the fade. Call every frame while loading, then now and then for late arrivals */
export function tagFade(scene) {
  scene.traverse(o => { const m = o.material; if (!m || seen.has(m)) return; for (const q of Array.isArray(m) ? m : [m]) { if (seen.has(q)) continue; seen.add(q); if (!q.isMeshStandardMaterial || q.transparent) continue; const k = q.customProgramCacheKey?.(), t = typeof k === 'string' && KINDS.find(([r]) => r.test(k)); if (t) { (q.defines ||= {}).DC_FADE = t[1]; q.needsUpdate = true; } } });
}
