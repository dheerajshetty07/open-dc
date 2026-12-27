// Street reflections: a small HDR cube map of the real surroundings, captured near the visitor one face per frame whenever they have moved
// a few metres (or the light changed) and cross-faded in. Facade glass samples it with dcStreet(R, lod); any other material may do the same.
import * as THREE from 'three';
import { G } from './shading.js';
const black = (() => { const d = new Uint8Array([90, 105, 125, 255]), t = new THREE.CubeTexture(Array.from({ length: 6 }, () => { const q = new THREE.DataTexture(d, 1, 1); q.needsUpdate = true; return q; })); t.needsUpdate = true; return t; })();
export const RU = { uCubeA: { value: black }, uCubeB: { value: black }, uCubePA: { value: new THREE.Vector3() }, uCubePB: { value: new THREE.Vector3() }, uCubeK: { value: new THREE.Vector2(0, 0) } }; // K.x: blend A->B, K.y: 1 once a capture exists
// Parallax: the reflected ray is carried ~26 m to the far side of the street, then looked up from the capture point.
export const REFLECT = /* glsl */`
uniform samplerCube uCubeA,uCubeB;uniform vec3 uCubePA,uCubePB;uniform vec2 uCubeK;
vec3 dcCubeDir(vec3 R,vec3 c){vec3 p=vWp-c;float l=length(p.xz);p.xz*=min(1.,18./max(l,.01));p.y=min(p.y,60.);return p+R*(26./max(length(R.xz),.35));}
vec3 dcStreet(vec3 R,float lod){vec3 c=textureLod(uCubeA,dcCubeDir(R,uCubePA),lod).rgb;if(uCubeK.x>.003)c=mix(c,textureLod(uCubeB,dcCubeDir(R,uCubePB),lod).rgb,uCubeK.x);return min(c,vec3(5.));}
`;
// things that move or are too small to matter would freeze in the mirror, so they are left out
const SKIP = /^(props|buses|fleet|bikes|crowd|avatar|player|grass|metro|person|gulls|birds)/i;
export class StreetCube {
  constructor(app) {
    this.app = app; const n = app.quality.name === 'ultra' ? 384 : app.quality.name === 'high' ? 256 : 128;
    const mk = () => { const r = new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); r.texture.isRenderTargetTexture = true; return r; };
    this.rts = [mk(), mk(), mk()]; this.a = 0; this.b = 1; this.c = 2; this.face = -1; this.cc = new THREE.CubeCamera(.4, 5000, this.rts[0]); this.cc.coordinateSystem = app.renderer.coordinateSystem; this.cc.updateCoordinateSystem(); this.at = new THREE.Vector3(1e9, 0, 0); this.h = -99; this.night = -1; this.cool = 0; this.have = false; this.season = -1; this.n = 0;
  }
  list() { const P = this.app.player, mine = [P?.person?.root, P?.bike?.model?.root, P?.car?.model?.root]; return this.app.scene.children.filter(o => !o.isLight && !o.isCamera && o.visible && (SKIP.test(o.name || '') || mine.includes(o) || o.userData.noReflect || (!o.name && o.isMesh && o.material?.transparent))); }
  update(dt) {
    const app = this.app, G_ = G; if (app.underground || app.shadow.frame < 3) return; const K = RU.uCubeK.value;
    if (this.fade > 0) { this.fade -= dt / (app.booting ? .05 : .7); K.x = Math.min(1, 1 - this.fade); if (this.fade <= 0) { [this.a, this.b] = [this.b, this.a]; RU.uCubeA.value = this.rts[this.a].texture; RU.uCubePA.value.copy(RU.uCubePB.value); K.x = 0; } return; }
    const p = app.camera.getWorldPosition(this._p ||= new THREE.Vector3());
    if (this.face < 0) {
      this.cool -= dt; const y = Math.min(p.y, app.groundY(p.x, p.z) + 14), moved = Math.hypot(p.x - this.at.x, p.z - this.at.z, (y - this.at.y) * 2), fast = p.y - y > 40;
      const need = !this.have || moved > (fast ? 90 : 9) || Math.abs(app.sky.hour - this.h) > .12 || app.sky.season !== this.season || (app.booting && this.n < 400 && this.n++ % 40 === 39);
      if (!need || (this.cool > 0 && this.have && !app.booting)) return; this.at.set(p.x, y, p.z); this.h = app.sky.hour; this.season = app.sky.season; this.face = 0; this.cool = 1.2;
    }
    const all = app.booting || app.shot || !this.have; const R = app.renderer, rt = this.rts[this.c], cams = this.cc.children, hide = this.list(), old = R.getRenderTarget(), af = R.getActiveCubeFace(), sw = app.scene.matrixWorldAutoUpdate, ar = R.shadowMap.autoUpdate;
    this.cc.position.copy(this.at); this.cc.updateMatrixWorld(true); for (const o of hide) o.visible = false; app.scene.matrixWorldAutoUpdate = false; const cp = G_.uCamPos.value.clone(); G_.uCamPos.value.copy(this.at);
    do { rt.texture.generateMipmaps = this.face === 5; R.setRenderTarget(rt, this.face); R.clear(); R.render(app.scene, cams[this.face]); this.face++; } while (all && this.face < 6);
    G_.uCamPos.value.copy(cp); for (const o of hide) o.visible = true; app.scene.matrixWorldAutoUpdate = sw; R.setRenderTarget(old, af);
    if (this.face > 5) { this.face = -1; if (!this.have) { this.have = true; [this.a, this.c] = [this.c, this.a]; RU.uCubeA.value = this.rts[this.a].texture; RU.uCubePA.value.copy(this.at); K.set(0, 1); } else { [this.b, this.c] = [this.c, this.b]; RU.uCubeB.value = this.rts[this.b].texture; RU.uCubePB.value.copy(this.at); this.fade = 1; } }
  }
}
