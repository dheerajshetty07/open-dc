// Moving pictures on the curved video screens of the Gallery Place pavilion. The baked landmark carries a still of the same picture, so nothing pops when this appears.
import * as THREE from 'three';
import { patch } from '../core/shading.js';
import { SCREENS } from '../../landmarks/ct_galleryplace.mjs';
const NEAR = 520;
const surface = `
  vec2 q=vL; float id=floor(q.x/8.),x=fract(q.x/8.)*8.,y=q.y,T=uTime,W=vS.x,H=vS.y; vec2 c=vec2((x-.5*W)/H,y/H-.5);
  // four pictures, one after the other, each screen on a different one: three lettered slides from a canvas, then drifting colour
  float ph=T/9.+id,k=mod(floor(ph),4.),k2=mod(k+1.,4.),mx=smoothstep(.93,1.,fract(ph)); vec3 col=vec3(0.);
  for(int i=0;i<2;i++){ float s=i==0?k:k2,w=i==0?1.-mx:mx; if(w<.001)continue; vec3 a;
    if(s<2.5){ vec2 u=vec2(x/W,(2.-s+y/H)/3.); a=texture2D(uSlides,u).rgb; }
    else { float t=(c.y+.5)*3.1+.5*sin(c.x*1.6+id+T*.35)-T*.22+id*.4; float m=.5+.5*sin(t*2.6),g=.5+.5*sin(t*2.6+c.x*.8+1.7); a=mix(vec3(.01,.03,.62),vec3(.0,.62,.80),m*m)+vec3(.02,.42,.10)*g*g*g; }
    col+=a*w; }
  
  // lamp grid, only where a lamp covers more than a screen pixel
  vec2 l=fract(vec2(x,y)/.032)-.5; float fw=max(fwidth(q.x),fwidth(y))/.032; col*=mix(1.18*(1.-smoothstep(.30,.52,length(l))*.75),1.,smoothstep(.25,.7,fw));
  float bz=smoothstep(.0,.02,min(min(x,W-x),min(y,H-y))); s.albedo=vec3(.012); s.rough=.38; s.emit+=col*bz*mix(1.05,.72,uNight);`;
/** lettered slides, top to bottom: phone offer (seen on the corner screen in a 2023 photograph), a welcome to Chinatown, and a match night at the arena next door */
function slides() {
  const w = 1024, h = 376, cv = document.createElement('canvas'); cv.width = w; cv.height = h * 3; const c = cv.getContext('2d'), CJK = '"LiSong Pro","Kaiti TC","BiauKai","PingFang TC","Noto Serif CJK TC",serif', SANS = '"Helvetica Neue",Arial,sans-serif';
  const say = (s, x, y, px, font, col, max, al = 'center') => { c.font = font.replace('$', px + 'px'); const m = c.measureText(s).width; if (m > max) c.font = font.replace('$', px * max / m + 'px'); c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const page = (i, a, b, fn) => { c.save(); c.translate(0, i * h); c.beginPath(); c.rect(0, 0, w, h); c.clip(); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); fn(); c.restore(); };
  page(0, '#0a3fae', '#12a6ea', () => { c.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(860, 300, 130 + i * 80, 0, 7); c.fill(); } say('Everyone gets', 70, 92, 62, `400 $ ${SANS}`, '#fff', 620, 'left'); say('our best deals', 70, 178, 100, `700 $ ${SANS}`, '#fff', 700, 'left'); say('on every smartphone', 70, 268, 62, `400 $ ${SANS}`, '#fff', 620, 'left'); c.fillStyle = '#0b1a33'; c.beginPath(); c.roundRect(800, 50, 142, 280, 22); c.fill(); const g = c.createLinearGradient(800, 50, 940, 330); g.addColorStop(0, '#7fe3ff'); g.addColorStop(1, '#3457e0'); c.fillStyle = g; c.beginPath(); c.roundRect(810, 60, 122, 260, 14); c.fill(); });
  page(1, '#a80f1c', '#d5301f', () => { c.strokeStyle = 'rgba(255,205,110,.35)'; c.lineWidth = 3; for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) for (let r = 14; r <= 42; r += 14) { c.beginPath(); c.arc(x * 86 + (y % 2) * 43, h + 20 - y * 28, r, Math.PI, 0); c.stroke(); } c.fillStyle = 'rgba(160,14,26,.82)'; c.fillRect(150, 40, 724, 250); say('歡迎光臨華埠', w / 2, 120, 118, `700 $ ${CJK}`, '#ffd56b', 680); say('WELCOME TO CHINATOWN', w / 2, 232, 52, `700 $ ${SANS}`, '#fff4d8', 660); });
  page(2, '#0c1a3c', '#b5122b', () => { c.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(520 + i * 90, h); c.lineTo(570 + i * 90, h); c.lineTo(760 + i * 90, 0); c.lineTo(710 + i * 90, 0); c.fill(); } say('HOCKEY TONIGHT', 70, 130, 112, `italic 800 $ ${SANS}`, '#fff', 880, 'left'); say('CAPITAL ONE ARENA  ·  7 PM', 74, 238, 54, `600 $ ${SANS}`, '#ffd9d9', 760, 'left'); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export default { name: 'led',
  init(app) {
    const P = [], N = [], L = [], S = [], I = [], n = 28; SCREENS.forEach((s, id) => { const o = P.length / 3, w = (s.a1 - s.a0) * s.r, h = s.y1 - s.y0, r = s.r + .035; for (let i = 0; i <= n; i++) for (const v of [0, 1]) { const a = s.a0 + (s.a1 - s.a0) * i / n; P.push(s.x + r * Math.sin(a), s.y0 + h * v, s.z + r * Math.cos(a)); N.push(Math.sin(a), 0, Math.cos(a)); L.push(id * 8 + w * i / n, h * v); S.push(w, h); } for (let i = 0; i < n; i++) { const b = o + i * 2; I.push(b, b + 2, b + 3, b, b + 3, b + 1); } });
    const g = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', P, 3], ['normal', N, 3], ['aL', L, 2], ['aS', S, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); g.setIndex(I);
    const mat = patch(new THREE.MeshStandardMaterial({ color: 0x050505 }), { key: 'led', vertexPars: 'attribute vec2 aL,aS;varying vec2 vL;flat varying vec2 vS;', vertex: 'vL=aL;vS=aS;', fragmentPars: 'varying vec2 vL;flat varying vec2 vS;uniform sampler2D uSlides;', uniforms: { uSlides: { value: slides() } }, surface });
    this.mesh = new THREE.Mesh(g, mat); this.mesh.name = 'led'; this.at = null;
  },
  /** hangs on the landmark's own group, so it hides and shows with the building */
  update(dt, app) {
    if (!this.at) { const l = app.byName.landmarks?.list?.find(q => q.m.id === 'ct_galleryplace'); if (!l) return; this.at = new THREE.Vector3(SCREENS[1].x, 5, SCREENS[1].z).applyMatrix4(l.g.matrixWorld); l.g.add(this.mesh); this.mesh.updateMatrixWorld(true); }
    this.mesh.visible = this.at.distanceToSquared(app.camera.position) < NEAR * NEAR;
  } };
