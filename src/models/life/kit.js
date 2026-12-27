// Shared parts of everything in src/modules/life.js: one mesh builder, one drawn atlas, one material (one program), glow points, wakes and lines.
// Local frame of every model: front +z, left +x, up +y, metres.
import * as THREE from 'three';
import { patch, G } from '../../core/shading.js';
import { MB } from '../meshb.js';
const { sin, cos, PI, min, max, abs, hypot, floor } = Math;

// ---------------------------------------------------------------- mesh builder: MB plus atlas coordinates and one animation tag per vertex
/** animation tags, see VERT. an(type, a, b, c) */
export const AN = { none: 0, rotorY: 1, spinX: 2, oar: 3, rower: 4, arm: 5, wave: 6, flap: 7, leg: 8, head: 9, gear: 10, spinWheel: 11, tail: 12, paddle: 13, kayaker: 14 };
export class LB extends MB {
  constructor() { super(); this.U = []; this.A = []; this.uvf = null; this.a = [0, 0, 0, 0]; }
  an(t = 0, a = 0, b = 0, c = 0) { this.a = [t, a, b, c]; return this; }
  /** fn(p, n) -> [u, v] in atlas space, or null for plain colour */
  map(fn) { this.uvf = fn; return this; }
  v(p, n) { const i = super.v(p, n); this.U.push(...(this.uvf?.(p, n) || [-1, -1])); this.A.push(...this.a); return i; }
  /** a flat quad with atlas region r; corners from the lower left, counter-clockwise as seen from its front */
  pic(a, b, c, d, r) { const u = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), w = new THREE.Vector3(...d).sub(new THREE.Vector3(...a)), n = u.cross(w).normalize().toArray(), q = [[r[0], r[3]], [r[2], r[3]], [r[2], r[1]], [r[0], r[1]]], o = this.uvf, id = [a, b, c, d].map((p, i) => { this.uvf = () => q[i]; return this.v(p, n); }); this.uvf = o; this.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); return this; }
  /** loft between closed rings [[x,y,z],...]; all the same length. tint(ringIndex) may change the colour */
  loft(rings, { capA = true, capB = true } = {}) { const n = rings[0].length, m = rings.length; this.grid(n, m - 1, (u, v) => rings[Math.round(v * (m - 1))][Math.round(u * n) % n], { closeU: true }); for (const [r, s] of [[rings[0], -1], [rings[m - 1], 1]]) { if (s < 0 ? !capA : !capB) continue; const c = [0, 1, 2].map(k => r.reduce((q, p) => q + p[k], 0) / n), o = rings[s < 0 ? 1 : m - 2], e = [0, 1, 2].map(k => c[k] - o.reduce((q, p) => q + p[k], 0) / n), l = hypot(...e) || 1, N = e.map(x => x / l), ci = this.v(c, N), id = r.map(p => this.v(p, N)); for (let i = 0; i < n; i++) s > 0 ? this.I.push(ci, id[i], id[(i + 1) % n]) : this.I.push(ci, id[(i + 1) % n], id[i]); } return this; }
  geo() { const g = super.geo(); g.setAttribute('aUv', new THREE.Float32BufferAttribute(this.U, 2)); g.setAttribute('aA', new THREE.Float32BufferAttribute(this.A, 4)); return g; }
  /** same shape on the other side (x -> -x) */
  both(fn) { fn(1); fn(-1); return this; }
}
/** outline [x,y] at each station z -> rings for loft. Counter-clockwise seen from +z */
export const ring = (pts, z) => pts.map(([x, y]) => [x, y, z]);
export const oval = (rx, ry, cy, z, n = 16, e = 2) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, f = c => Math.sign(c) * abs(c) ** (2 / e); return [f(cos(a)) * rx, cy + f(sin(a)) * ry, z]; });

// ---------------------------------------------------------------- atlas: everything is drawn here, nothing is loaded
export const ATL = 2048; const R = {}; let cx, cv, px = 2, py = 2, ph = 0;
/** region name -> [u0, vTop, u1, vBottom] (v grows downwards, flipY is off) */
export const reg = n => { if (!R[n]) throw new Error('atlas region ' + n); return R[n]; };
export function draw(name, w, h, fn) { if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = ATL; cx = cv.getContext('2d'); } if (px + w + 6 > ATL) { px = 2; py += ph + 6; ph = 0; } if (py + h > ATL) throw new Error('atlas full at ' + name); cx.save(); cx.translate(px, py); cx.beginPath(); cx.rect(-2, -2, w + 4, h + 4); cx.clip(); fn(cx, w, h); cx.restore(); R[name] = [px / ATL, py / ATL, (px + w) / ATL, (py + h) / ATL]; px += w + 6; ph = max(ph, h); return R[name]; }
/** both sides of a vehicle. art(c, w, h) is drawn with the nose at the left; text(c, w, h, x) again unmirrored: x maps a distance from the nose (0..1) to pixels */
export function sides(name, w, h, art, text) { for (const s of ['L', 'R']) draw(name + s, w, h, (c, W, H) => { c.save(); if (s === 'R') { c.translate(W, 0); c.scale(-1, 1); } art(c, W, H); c.restore(); text?.(c, W, H, u => s === 'L' ? u * W : (1 - u) * W); }); }
export const box = (c, col, x, y, w, h, r = 0) => { c.fillStyle = col; if (r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h); };
export const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
/** text that always fits: it is squeezed to at most w pixels */
export const word = (c, col, s, x, y, size, { w = 1e9, weight = 700, align = 'center', font = 'Helvetica Neue, Helvetica, Arial, sans-serif', italic = false, space = 0 } = {}) => { c.fillStyle = col; c.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`; c.letterSpacing = space + 'px'; c.textAlign = align; c.textBaseline = 'middle'; const m = c.measureText(s).width; c.save(); c.translate(x, y); if (m > w) c.scale(w / m, 1); c.fillText(s, 0, 0); c.restore(); c.letterSpacing = '0px'; };
let tex; const texture = () => { if (tex) return tex; if (!cv) draw('none', 4, 4, () => {}); tex = new THREE.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; return tex; };

// ---------------------------------------------------------------- material
// iA = phase (cycles), aux (wheel angle, gear, steer...), lights on, seed. iB = atlas shift u, v, tint strength, free. iC tint.
const VERT = `
{ float t=aA.x,ph=iA.x*6.2831853; vec3 q=aA.yzw;
 if(t>.5){
 if(t<1.5){float a=ph,c=cos(a),s=sin(a);transformed.xz=q.xz+mat2(c,-s,s,c)*(transformed.xz-q.xz);objectNormal.xz=mat2(c,-s,s,c)*objectNormal.xz;}
 else if(t<2.5){float a=ph*1.37,c=cos(a),s=sin(a);transformed.yz=q.yz+mat2(c,s,-s,c)*(transformed.yz-q.yz);objectNormal.yz=mat2(c,s,-s,c)*objectNormal.yz;}
 else if(t<5.5){ /* rowing. u: 0 catch .. 1 finish and back, d: 1 while the blade is in the water */
  float p=fract(iA.x),dr=.42,u=p<dr?smoothstep(0.,1.,p/dr):1.-smoothstep(0.,1.,(p-dr)/(1.-dr)),d=smoothstep(.0,.05,p)*(1.-smoothstep(dr-.05,dr,p));
  if(t<3.5){ /* oar: q = side, pin z, - */ float a=mix(-.92,.62,u)*q.x,l=mix(.055,-.105,1.-d)*q.x; vec3 r=transformed-vec3(q.x*.80,.42,q.y); float c=cos(l),s=sin(l); r.xy=mat2(c,s,-s,c)*r.xy; c=cos(a);s=sin(a); r.xz=mat2(c,-s,s,c)*r.xz; transformed=r+vec3(q.x*.80,.42,q.y);
   float f=(1.-d)*step(1.6,abs(position.x)); transformed.y+=f*.02; }
  else { float leg=smoothstep(.0,.62,u),sw=mix(-.42,.40,smoothstep(.25,.95,u)),ar=smoothstep(.62,1.,u); /* the rower faces aft: catch is towards -z */
   float z0=q.x+mix(-.34,.22,leg); vec3 sh=vec3(0.,.30+cos(sw)*.52,z0+sin(sw)*.52);
   if(t<4.5){ float h=transformed.y-.30,k=q.y; /* k: 0 torso and head, 1 thigh knee, 2 foot */
    if(k<.5){transformed=vec3(transformed.x,.30+cos(sw)*h-sin(sw)*(transformed.z-q.x)*.3,z0+sin(sw)*h+(transformed.z-q.x));}
    else if(k<1.5){transformed.z=mix(q.x-.62,z0-.22,.52)+(transformed.z-q.x);transformed.y=mix(.62,.36,leg)+(transformed.y-.5);}
    else {transformed.z=q.x-.66+(transformed.z-q.x);} }
   else { /* arm from the shoulder to the oar handle. q = seat z, along, side of the oar */ float a=mix(-.92,.62,u)*q.z,al=q.y; vec3 hd=vec3(q.z*.80-q.z*cos(a)*.86,.52,q.x+.0-sin(abs(a)*sign(a)*q.z)*-.86); hd.z=q.x-.12+mix(-.60,.52,u); hd.x+=sign(position.x)*.12;
    vec3 s2=vec3(sign(position.x)*.19,sh.y-.06,sh.z),m=mix(s2,hd,al); m.y-=sin(al*3.14159)*.10*ar; transformed=m+vec3(position.x-sign(position.x)*.19,position.y,position.z); } } }
 else if(t<6.5){float w=q.x,a=uTime*(7.+iA.w*2.)-w*q.y*3.+iA.w*40.;transformed+=objectNormal*sin(a)*q.z*w;}
 else if(t<7.5){float a=(sin(ph)*.62+.12)*q.z+sin(ph-.9)*.35*max(0.,abs(position.x)-q.y)*q.z,s0=sign(position.x),r=abs(position.x)-q.x;transformed.x=s0*(q.x+cos(a)*r);transformed.y+=sin(a)*r;}
 else if(t<8.5){float a=sin(ph+(position.x>0.?0.:3.14159))*.55*iA.y,c=cos(a),s=sin(a);transformed.yz=q.yz+mat2(c,s,-s,c)*(transformed.yz-q.yz);}
 else if(t<9.5){ /* goose neck: q = base y, base z, length; iB.w = 0 up .. 1 grazing */ float k=clamp((position.y-q.x)/q.z,0.,1.2),a=iB.w*(2.35*k),c=cos(a),s=sin(a);vec2 r=vec2(position.y-q.x,position.z-q.y);transformed.y=q.x+c*r.x-s*r.y*.6;transformed.z=q.y+s*r.x*1.02+c*r.y;objectNormal.yz=mat2(c,s,-s,c)*objectNormal.yz;}
 else if(t<10.5){transformed=mix(q,transformed,iA.y);}
 else if(t<11.5){float a=iA.y,c=cos(a),s=sin(a);transformed.yz=q.yz+mat2(c,s,-s,c)*(transformed.yz-q.yz);objectNormal.yz=mat2(c,s,-s,c)*objectNormal.yz;}
 else if(t<12.5){float w=q.x;transformed.x+=sin(uTime*4.2-w*5.+iA.w*30.)*.35*w;transformed.y+=sin(uTime*3.1-w*4.)*.18*w;}
 else if(t<13.5){float a=sin(ph)*.62,c=cos(a),s=sin(a),y=cos(ph)*.55;vec3 r=transformed-q;r.xy=mat2(c,s,-s,c)*r.xy;c=cos(y);s=sin(y);r.xz=mat2(c,-s,s,c)*r.xz;transformed=r+q;}
 else {float h=max(0.,position.y-q.x),a=cos(ph)*.35*h;transformed.x+=sin(ph)*.10*h;transformed.z+=position.x*a;}
 } }
vC=aCol;vM=aM;vUv2=aUv.x<0.?aUv:aUv+iB.xy;vA=iA;vK=vec4(iC,iB.z);vL=position;`;
const SURF = `
vec3 col=vC;float rg=vM.x,mt=vM.y;int ch=int(vM.z+.5);
if(vUv2.x>=0.){vec4 t=texture2D(uAtlas,vUv2);col=mix(col,t.rgb,t.a);} 
if(ch==20){col=mix(col,vK.rgb,vK.a);}
s.albedo=col;s.rough=rg;s.metal=mt;
if(ch>0&&ch<20){float on=vA.z,T=uTime,sd=vA.w*7.;vec3 e=vec3(0.);
 if(ch==1)e=vec3(1.,.95,.84)*9.*on;else if(ch==2)e=vec3(1.,.03,.02)*3.*on;else if(ch==3)e=vec3(.03,1.,.25)*2.4*on;else if(ch==4)e=vec3(1.)*14.*step(fract(T*.95+sd),.05);else if(ch==5)e=vec3(1.,.04,.02)*7.*step(fract(T*.8+sd),.12);
 else if(ch==6)e=vec3(1.,.03,.02)*(.25+2.*on);else if(ch==7){float n=fract(sin(dot(floor(vL.zy*vec2(1.3,1.)),vec2(12.9,78.2))+sd)*43758.5);e=vec3(1.,.78,.48)*uNight*(.35+.5*n);s.rough=.08;s.metal=0.;}
 else if(ch==8)e=vec3(1.,.02,.03)*11.*step(fract(T*2.1+sd),.5)*step(.35,fract(T*8.4));else if(ch==9)e=vec3(.04,.16,1.)*13.*step(.5,fract(T*2.1+sd))*step(.35,fract(T*8.4));else if(ch==10)e=vec3(1.,.96,.9)*7.*step(.5,fract(T*1.6+sd+step(0.,vL.x)*.5));
 s.emit+=e;}
if(ch==21){vec3 r=reflect(-V,N);s.emit+=dcSky(vec3(r.x,abs(r.y),r.z))*.055*(1.-.5*uNight);} /* polished black paint: a little sky */
`;
let mat; export const material = () => mat ||= patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), { key: 'life', uniforms: { uAtlas: { value: texture() } }, vertexPars: 'attribute vec3 aCol,aM,iC;attribute vec2 aUv;attribute vec4 aA,iA,iB;varying vec3 vC,vM,vL;varying vec2 vUv2;varying vec4 vA,vK;', vertex: VERT, fragmentPars: 'uniform sampler2D uAtlas;varying vec3 vC,vM,vL;varying vec2 vUv2;varying vec4 vA,vK;', surface: SURF });

/** a pool of one model. begin(), put(...), end() every frame; nothing is drawn while the count is 0 */
export class Pool {
  constructor(app, name, build, max, { shadow = -1, r } = {}) { this.app = app; this.name = name; this.build = build; this.cap = max; this.sh = shadow; this.n = 0; this.r0 = r; }
  make() { const lb = new LB(); this.build(lb); const g = lb.geo(), n = this.cap; this.r = this.r0 || g.boundingSphere.radius + g.boundingSphere.center.length(); for (const [k, z] of [['iA', 4], ['iB', 4], ['iC', 3]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * z), z); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this[k] = a.array; } const m = this.mesh = new THREE.InstancedMesh(g, material(), n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.M = m.instanceMatrix.array; m.count = 0; m.visible = false; m.frustumCulled = false; m.name = 'life:' + this.name; m.matrixAutoUpdate = false; this.app.scene.add(m); if (this.sh >= 0) this.app.shadow.add(m, { max: this.sh, dynamic: true }); this.tris = g.index.count / 3; }
  begin() { this.n = 0; }
  /** yaw: rotation about y (front +z), pitch: nose up, roll: left side up. o: { ph, aux, on, seed, u, v, tint, k, w, sx, sy, sz } */
  put(F, x, y, z, yaw, pitch, roll, o) { const s = o.s || 1; if (!this.mesh) this.make(); if (this.n >= this.cap || (F && !F.see(x, y, z, this.r * s * (o.sz || 1)))) return false; const i = this.n++, m = i * 16, M = this.M, cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll), a = s * (o.sx || 1), b = s * (o.sy || 1), c = s * (o.sz || 1);
    // columns of Ry * Rx(-pitch) * Rz(roll)
    M[m] = (cy * cr - sy * sp * sr) * a; M[m + 1] = cp * sr * a; M[m + 2] = (-sy * cr - cy * sp * sr) * a; M[m + 3] = 0; M[m + 4] = (-cy * sr - sy * sp * cr) * b; M[m + 5] = cp * cr * b; M[m + 6] = (sy * sr - cy * sp * cr) * b; M[m + 7] = 0; M[m + 8] = sy * cp * c; M[m + 9] = sp * c; M[m + 10] = cy * cp * c; M[m + 11] = 0; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    const A = this.iA, B = this.iB, C = this.iC, p = o.ph || 0; A[i * 4] = p - floor(p); A[i * 4 + 1] = o.aux || 0; A[i * 4 + 2] = o.on ?? 0; A[i * 4 + 3] = o.seed || 0; B[i * 4] = o.u || 0; B[i * 4 + 1] = o.v || 0; B[i * 4 + 2] = o.k || 0; B[i * 4 + 3] = o.w || 0; const t = o.tint; if (t) { C[i * 3] = t.r; C[i * 3 + 1] = t.g; C[i * 3 + 2] = t.b; } return true; }
  end() { const m = this.mesh; if (!m) return; const n = this.n; m.count = n; m.visible = n > 0; if (!n) return; const up = (a, k) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; }; up(m.instanceMatrix, 16); const g = m.geometry.attributes; up(g.iA, 4); up(g.iB, 4); up(g.iC, 3); }
}
/** local point (x, y, z) of a body at p with yaw, pitch, roll -> world */
export const place = (o, X, Y, Z, yaw, pitch, roll, x, y, z) => { const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll); o[0] = X + (cy * cr - sy * sp * sr) * x + (-cy * sr - sy * sp * cr) * y + sy * cp * z; o[1] = Y + cp * sr * x + cp * cr * y + sp * z; o[2] = Z + (-sy * cr - cy * sp * sr) * x + (sy * sr - cy * sp * cr) * y + cy * cp * z; return o; };

// ---------------------------------------------------------------- lights that stay visible when they are smaller than a pixel
export class Glow { constructor(app, n = 420) { const g = this.g = new THREE.BufferGeometry(); this.cap = n; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aC', new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, 0);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uH: { value: 720 }, uFogDensity: G.uFogDensity }, vertexShader: 'attribute vec4 aC;uniform float uH,uFogDensity;varying vec3 c;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;float d=-q.z,s=aC.w*uH*projectionMatrix[1][1]*.5/max(d,.1),p=clamp(s,2.6,uH*.16);gl_PointSize=p;c=aC.rgb*min(1.,.16+s/p)*exp(-d*uFogDensity*.8);gl_Position.z-=.0004*gl_Position.w;}', fragmentShader: 'varying vec3 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float f=exp(-r*9.)+.10*(1.-r)*(1.-r);gl_FragColor=vec4(c*f,1.);}' });
    this.u = m.uniforms; const o = this.o = new THREE.Points(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 6; o.name = 'life:glow'; app.scene.add(o); this.n = 0; }
  begin(h) { this.n = 0; this.u.uH.value = h; }
  /** colour is linear and may exceed 1; size is the diameter of the halo in metres */
  add(p, r, g, b, size) { if (this.n >= this.cap) return; const i = this.n++; this.p.set(p, i * 3); const c = this.c, o = i * 4; c[o] = r; c[o + 1] = g; c[o + 2] = b; c[o + 3] = size; }
  end() { const n = this.n; this.o.visible = n > 0; this.g.setDrawRange(0, n); if (!n) return; for (const [a, k] of [[this.g.attributes.position, 3], [this.g.attributes.aC, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; } } }

/** foam behind boats: a long triangle on the water, brightest along its edges. put(x, y, z, yaw, length, width, strength) */
export class Wakes { constructor(app, n = 24) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 0, -1, -1, 0, -1], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('a', this.a); g.setAttribute('b', this.b); this.g = g; this.cap = n; this.n = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uNoise: G.uNoise, uTime: G.uTime, uSunColor: G.uSunColor, uHorizon: G.uHorizon, uNight: G.uNight }, vertexShader: 'attribute vec4 a,b;varying vec2 q;varying vec3 w;varying vec2 k;void main(){float l=-position.z*b.x,h=(b.w+l/b.x*b.y);vec2 r=vec2(position.x*h,-l);float c=cos(a.w),s=sin(a.w);w=vec3(a.x+c*r.x+s*r.y,a.y,a.z-s*r.x+c*r.y);q=vec2(position.x,-position.z);k=vec2(b.z,h);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position.z-=.0002*gl_Position.w;}',
      fragmentShader: 'uniform sampler2D uNoise;uniform float uTime,uNight;uniform vec3 uSunColor,uHorizon;varying vec2 q;varying vec3 w;varying vec2 k;void main(){float n=texture2D(uNoise,w.xz*.11).g*.55+texture2D(uNoise,w.xz*.43+uTime*.02).g*.45,e=smoothstep(.45,.93,abs(q.x))*smoothstep(1.,.95,abs(q.x)),c=exp(-abs(q.x)*k.y*.9)*exp(-q.y*3.2);float f=(e*.55*exp(-q.y*2.2)+c)*smoothstep(1.,.5,q.y)*k.x;f*=smoothstep(.38,.60,n+.16*c);vec3 l=(uSunColor*.22+uHorizon*.45)*.8;gl_FragColor=vec4(l,clamp(f,0.,.8));}' });
    const o = this.o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 2; o.name = 'life:wakes'; app.scene.add(o); }
  begin() { this.n = 0; }
  put(x, y, z, yaw, len, wid, k, w0 = .3) { if (this.n >= this.cap) return; const o = this.n++ * 4; this.a.array.set([x, y, z, yaw], o); this.b.array.set([len, wid, k, w0], o); }
  end() { this.o.visible = this.n > 0; this.g.instanceCount = this.n; if (this.n) this.a.needsUpdate = this.b.needsUpdate = true; } }

/** thin lines (kite strings) */
export class Lines { constructor(app, segs = 260) { const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(segs * 6); this.cap = segs; g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, 0); const o = this.o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .38, depthWrite: false })); o.frustumCulled = false; o.visible = false; o.name = 'life:lines'; app.scene.add(o); this.n = 0; }
  begin() { this.n = 0; } seg(a, b, c, d, e, f) { if (this.n >= this.cap) return; const o = this.n++ * 6, p = this.p; p[o] = a; p[o + 1] = b; p[o + 2] = c; p[o + 3] = d; p[o + 4] = e; p[o + 5] = f; }
  end() { this.o.visible = this.n > 0; this.g.setDrawRange(0, this.n * 2); if (this.n) { this.g.attributes.position.needsUpdate = true; this.o.material.color.setScalar(.75 - .6 * G.uNight.value); } } }

// ---------------------------------------------------------------- paths
/** smooth curve through points [x, y?, z] -> even samples; at(s, o) gives position, heading and curvature */
export class Path {
  constructor(P, step = 8, smooth = true) { const V = P.map(p => new THREE.Vector3(...p)); let pts = V; if (smooth) { const c = new THREE.CatmullRomCurve3(V, false, 'centripetal'); let L = 0; for (let i = 1; i < V.length; i++) L += V[i].distanceTo(V[i - 1]); pts = c.getPoints(Math.ceil(L / step) * 2); } const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)); this.L = S[S.length - 1]; const n = this.n = Math.max(2, Math.ceil(this.L / step)); this.step = this.L / n; const X = this.X = new Float32Array(n + 1), Y = this.Y = new Float32Array(n + 1), Z = this.Z = new Float32Array(n + 1); let k = 0; for (let i = 0; i <= n; i++) { const s = i * this.step; while (k < pts.length - 2 && S[k + 1] < s) k++; const t = min(1, max(0, (s - S[k]) / (S[k + 1] - S[k] || 1))); X[i] = pts[k].x + (pts[k + 1].x - pts[k].x) * t; Y[i] = pts[k].y + (pts[k + 1].y - pts[k].y) * t; Z[i] = pts[k].z + (pts[k + 1].z - pts[k].z) * t; } }
  pt(s, o) { const f = min(this.n - 1e-4, max(0, s / this.step)), i = floor(f), t = f - i, { X, Y, Z } = this; o[0] = X[i] + (X[i + 1] - X[i]) * t; o[1] = Y[i] + (Y[i + 1] - Y[i]) * t; o[2] = Z[i] + (Z[i + 1] - Z[i]) * t; return o; }
  /** o = [x, y, z, yaw, slope, curvature]; w = half length over which the direction is taken */
  at(s, o, w = 6) { const a = this.pt(s - w, this.q1 ||= [0, 0, 0]), b = this.pt(s + w, this.q2 ||= [0, 0, 0]), dx = b[0] - a[0], dz = b[2] - a[2], l = hypot(dx, dz) || 1; o[3] = Math.atan2(dx, dz); o[4] = Math.atan2(b[1] - a[1], l); const c = this.pt(s - 3 * w, this.q3 ||= [0, 0, 0]), d = this.pt(s + 3 * w, this.q4 ||= [0, 0, 0]); let k = Math.atan2(d[0] - b[0], d[2] - b[2]) - Math.atan2(a[0] - c[0], a[2] - c[2]); k -= Math.round(k / (2 * PI)) * 2 * PI; o[5] = k / (4 * w); this.pt(s, o); return o; }
}
