// Baked material textures (pipeline/textures.py): two texture arrays with one layer per material, shared by every shader.
// uTexC  sRGB: rgb = colour ratio / 3 (mean of a layer is exactly 1 after decoding), a = height 0..1
// uTexN  linear: xy = tangent normal, z = roughness delta, w = cavity AO
import * as THREE from 'three';
export const TEX_LAYERS = ['grass', 'dirt', 'gravel', 'asphalt', 'sidewalk', 'aggregate', 'paver', 'granite', 'limestone', 'marble', 'sandstone', 'brick', 'precast', 'barkfurrow', 'barkflaky', 'mulch', 'slate', 'copper', 'cobble', 'litter', 'stucco', 'weather', 'terrazzo', 'ripple'];
// metres covered by one repeat [u, v], and the number of modules per repeat for coursed layers (0 = free). textures.py reads these two lines.
export const TEX_SIZE = [[1.1, 1.1], [1.2, 1.2], [0.9, 0.9], [0.9, 0.9], [1.5, 1.5], [0.8, 0.8], [1.2, 1.2], [0.6, 0.6], [1.2, 1.2], [1.6, 1.6], [1.2, 1.2], [1.29, 1.2], [1.6, 1.6], [0.8, 1.2], [0.9, 0.9], [0.8, 0.8], [1.2, 1.32], [1.4, 1.4], [1.32, 1.3], [1.2, 1.2], [1.0, 1.0], [4, 4], [0.6, 0.6], [4, 4]];
export const TEX_MOD = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [6, 6], [0, 0], [0, 0], [0, 0], [0, 0], [6, 8], [0, 0], [0, 0], [0, 0], [0, 0], [4, 3], [0, 0], [6, 5], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
const arr = (d, w, h, n, srgb, aniso) => { const t = new THREE.DataArrayTexture(d, w, h, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = w > 1 ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = w > 1; t.anisotropy = aniso || 1; t.needsUpdate = true; return t; };
const N = TEX_LAYERS.length, flat = v => { const d = new Uint8Array(N * 4); for (let i = 0; i < N * 4; i++) d[i] = v[i & 3]; return d; };
// neutral until the download finishes (sRGB 156 = 1/3 linear)
export const TEX = { uTexC: { value: arr(flat([156, 156, 156, 128]), 1, 1, N, true) }, uTexN: { value: arr(flat([128, 128, 128, 255]), 1, 1, N, false) } };
export const texState = { ready: false };

const work = () => { onmessage = async ({ data: { base, n, S } }) => { try {
  const get = async f => { const r = await fetch(base + f); if (!r.ok) throw new Error(f + ' ' + r.status); const b = await createImageBitmap(await r.blob()), c = new OffscreenCanvas(S, S * n), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, S, S * n); b.close(); return new Uint8Array(x.getImageData(0, 0, S, S * n).data.buffer); };
  const C = await get('color.webp'), M = new Uint8Array(C.length), L = C.length, put = async (f, D, o) => { const s = await get(f); for (let i = 0; i < L; i += 4) D[i + o] = s[i]; };
  await put('height.webp', C, 3); await put('nx.webp', M, 0); await put('ny.webp', M, 1); await put('rough.webp', M, 2); await put('ao.webp', M, 3);
  postMessage({ C, M }, [C.buffer, M.buffer]);
} catch (e) { postMessage({ err: String(e) }); } }; };
export function loadTextures(tier) {
  const S = tier === 'low' ? 320 : 640, an = tier === 'low' ? 2 : tier === 'medium' ? 4 : 8, w = new Worker(URL.createObjectURL(new Blob([`(${work})()`], { type: 'text/javascript' })));
  w.onmessage = ({ data }) => { w.terminate(); if (data.err) console.error('textures', data.err); else for (const [k, d, s] of [['uTexC', data.C, true], ['uTexN', data.M, false]]) { const o = TEX[k].value, t = arr(d, S, S, N, s, an); t.onUpdate = () => { t.image.data = null; }; TEX[k].value = t; o.dispose(); } texState.ready = true; };
  w.onerror = e => { console.error('textures', e.message); texState.ready = true; };
  w.postMessage({ base: new URL('data/tex/', document.baseURI).href, n: N, S });
}
if (typeof document !== 'undefined') loadTextures(new URLSearchParams(location.search).get('q') || localStorage.getItem('odc.q') || 'high');

const v2 = a => a.map(([x, y]) => `vec2(${(+x).toFixed(3)},${(+y).toFixed(3)})`).join(',');
export const TEXGLSL = /* glsl */`
uniform mediump sampler2DArray uTexC,uTexN;
const vec2 DC_TS[${N}]=vec2[${N}](${v2(TEX_SIZE)});
const vec2 DC_TM[${N}]=vec2[${N}](${v2(TEX_MOD)});
/* two shifted copies of a layer and the share of the second one. Shifts only change where a copy is invisible, so there are no seams and no gradients needed. */
void dcTexUV(int L,vec2 m,out vec3 a,out vec3 b,out float w){
  vec2 u=m/DC_TS[L]; float k=texture(uNoise,u*.021+vec2(float(L)*.173,.31)).r*9.,i=floor(k),g=smoothstep(.22,.78,k-i); vec2 e=vec2(2.*floor((i+1.)*.5),2.*floor(i*.5)+1.); w=mod(i,2.)>.5?1.-g:g;
  vec4 h=fract(e.xxyy*vec4(.3247,.7549,.3247,.7549)+vec4(.13,.57,.13,.57)); vec2 M=DC_TM[L]; if(M.x>0.)h=floor(h*M.xyxy)/M.xyxy; a=vec3(u+h.xy,float(L)); b=vec3(u+h.zw,float(L)); }
bool dcTexFar(int L,vec2 m){vec2 f=fwidth(m)/DC_TS[L];return min(f.x,f.y)>.3||max(f.x,f.y)>2.;}
vec4 dcTexCd(vec4 t){return vec4(t.rgb*3.,t.a);}
vec4 dcTexNd(vec4 t){return vec4(t.xy*2.-1.,t.z-.5,t.w);}
/* colour ratio (mean 1, linear) and height 0..1 */
vec4 dcTexC(int L,vec2 m){ if(dcTexFar(L,m))return vec4(1.,1.,1.,.5); vec3 a,b;float w;dcTexUV(L,m,a,b,w); vec4 A=texture(uTexC,a),B=texture(uTexC,b); w=clamp(w+(B.a-A.a)*w*(1.-w)*5.,0.,1.); return dcTexCd(mix(A,B,w)); }
/* tangent normal xy, roughness delta, cavity occlusion */
vec4 dcTexN(int L,vec2 m){ if(dcTexFar(L,m))return vec4(0.,0.,0.,1.); vec3 a,b;float w;dcTexUV(L,m,a,b,w); return dcTexNd(mix(texture(uTexN,a),texture(uTexN,b),w)); }
/* both at once: cheaper than two calls, and the blend follows the height of the stones */
void dcTex(int L,vec2 m,out vec4 C,out vec4 Nn){ C=vec4(1.,1.,1.,.5);Nn=vec4(0.,0.,0.,1.); if(dcTexFar(L,m))return; vec3 a,b;float w;dcTexUV(L,m,a,b,w); vec4 A=texture(uTexC,a),B=texture(uTexC,b); w=clamp(w+(B.a-A.a)*w*(1.-w)*5.,0.,1.); C=dcTexCd(mix(A,B,w)); Nn=dcTexNd(mix(texture(uTexN,a),texture(uTexN,b),w)); }
/* one copy only, no tiling break-up: for blocks that carry their own random shift, or small objects */
void dcTex1(int L,vec2 m,out vec4 C,out vec4 Nn){ C=vec4(1.,1.,1.,.5);Nn=vec4(0.,0.,0.,1.); if(dcTexFar(L,m))return; vec3 a=vec3(m/DC_TS[L],float(L)); C=dcTexCd(texture(uTexC,a)); Nn=dcTexNd(texture(uTexN,a)); }
/* world-space normal change for s.dn, from a tangent normal n in the frame of the coordinates m that were used to sample it */
vec3 dcTexDn(vec3 N,vec3 p,vec2 m,vec2 n){ vec3 px=dFdx(p),py=dFdy(p),q1=cross(py,N),q2=cross(N,px); vec2 a=dFdx(m),b=dFdy(m); vec3 T=q1*a.x+q2*b.x,B=q1*a.y+q2*b.y; float s=dot(T,T)+dot(B,B); return s<1e-20?vec3(0.):(T*n.x+B*n.y)*sign(dot(px,q1))*1.4142*inversesqrt(s); }
/* everything at once on a Surf: k = colour strength, b = bump strength */
void dcTexSurf(int L,vec2 m,vec3 p,vec3 N,float k,float b,inout Surf s){ vec4 C,n;dcTex(L,m,C,n); s.albedo*=mix(vec3(1.),C.rgb,k); s.rough+=n.z*k; s.ao*=mix(1.,n.w,b); s.dn+=dcTexDn(N,p,m,n.xy*b); }
`;
