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
const moving = app => { const P = app.player, mine = [P?.person?.root, P?.bike?.model?.root, P?.car?.model?.root]; return app.scene.children.filter(o => !o.isLight && !o.isCamera && o.visible && (SKIP.test(o.name || '') || mine.includes(o) || o.userData.noReflect || (!o.name && o.isMesh && o.material?.transparent))).concat(app.sky.stars.visible ? app.sky.stars : []); };
export class StreetCube {
  constructor(app) {
    this.app = app; const n = app.quality.name === 'ultra' ? 384 : app.quality.name === 'high' ? 256 : 128;
    const mk = () => { const r = new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); r.texture.isRenderTargetTexture = true; return r; };
    this.rts = [mk(), mk(), mk()]; this.a = 0; this.b = 1; this.c = 2; this.face = -1; this.cc = new THREE.CubeCamera(.4, 5000, this.rts[0]); this.cc.coordinateSystem = app.renderer.coordinateSystem; this.cc.updateCoordinateSystem(); this.at = new THREE.Vector3(1e9, 0, 0); this.h = -99; this.night = -1; this.cool = 0; this.have = false; this.season = -1; this.n = 0;
  }
  update(dt) {
    const app = this.app, G_ = G; if (app.underground || app.shadow.frame < 3) return; const K = RU.uCubeK.value;
    if (this.fade > 0) { this.fade -= dt / (app.booting ? .05 : .7); K.x = Math.min(1, 1 - this.fade); if (this.fade <= 0) { [this.a, this.b] = [this.b, this.a]; RU.uCubeA.value = this.rts[this.a].texture; RU.uCubePA.value.copy(RU.uCubePB.value); K.x = 0; } return; }
    const p = app.camera.getWorldPosition(this._p ||= new THREE.Vector3());
    if (this.face < 0) {
      this.cool -= dt; const y = Math.min(p.y, app.groundY(p.x, p.z) + 14), moved = Math.hypot(p.x - this.at.x, p.z - this.at.z, (y - this.at.y) * 2), fast = p.y - y > 40;
      const need = !this.have || moved > (fast ? 90 : 9) || Math.abs(app.sky.hour - this.h) > .12 || app.sky.season !== this.season || (app.booting && this.n < 400 && this.n++ % 40 === 39);
      if (!need || (this.cool > 0 && this.have && !app.booting)) return; this.at.set(p.x, y, p.z); this.h = app.sky.hour; this.season = app.sky.season; this.face = 0; this.cool = 1.2;
    }
    const all = app.booting || app.shot || !this.have; const R = app.renderer, rt = this.rts[this.c], cams = this.cc.children, hide = moving(app), old = R.getRenderTarget(), af = R.getActiveCubeFace(), sw = app.scene.matrixWorldAutoUpdate, ar = R.shadowMap.autoUpdate;
    this.cc.position.copy(this.at); this.cc.updateMatrixWorld(true); for (const o of hide) o.visible = false; app.scene.matrixWorldAutoUpdate = false; const cp = G_.uCamPos.value.clone(); G_.uCamPos.value.copy(this.at);
    do { rt.texture.generateMipmaps = this.face === 5; R.setRenderTarget(rt, this.face); R.clear(); R.render(app.scene, cams[this.face]); this.face++; } while (all && this.face < 6);
    G_.uCamPos.value.copy(cp); for (const o of hide) o.visible = true; app.scene.matrixWorldAutoUpdate = sw; R.setRenderTarget(old, af);
    if (this.face > 5) { this.face = -1; if (!this.have) { this.have = true; [this.a, this.c] = [this.c, this.a]; RU.uCubeA.value = this.rts[this.a].texture; RU.uCubePA.value.copy(this.at); K.set(0, 1); } else { [this.b, this.c] = [this.c, this.b]; RU.uCubeB.value = this.rts[this.b].texture; RU.uCubePB.value.copy(this.at); this.fade = 1; } }
  }
}

// The far shore in the water: a second cube, taken just above the water under the visitor, leaving out everything closer than NEAR metres. It is
// taken again after a walk of 30 m or a change of light, one side per frame. The low tier has none and reflects the plain sky.
const NEAR = 25;
export const WU = { uWatA: { value: black }, uWatB: { value: black }, uWatK: { value: new THREE.Vector3(0, 0, .6) } }; // K: blend A->B, share of the picture (0 = none yet, or too high up), wind 0..1
// The shore is taken to be far off, so only the direction of the ray counts; it is lowered a little for the height of the eye, which puts the foot of a shore 400 m away in place.
export const WATER = /* glsl */`
uniform samplerCube uWatA,uWatB;uniform vec3 uWatK;
vec3 dcShoreIn(vec3 R,float lod){R.y=max(R.y-min((uCamPos.y-vWp.y+2.)/400.,.05),.004);vec3 c=textureLod(uWatA,R,lod).rgb;if(uWatK.x>.003)c=mix(c,textureLod(uWatB,R,lod).rgb,uWatK.x);return min(c,vec3(6.));}
`;
/** wind on the water, 0..1: still at dawn, strongest in the early afternoon, dying away in the evening */
export const breeze = (hour, rain = 0) => { const t = Math.min(1, Math.max(0, (hour - 6) / 8)), u = Math.min(1, Math.max(0, (21 - hour) / 5)), k = Math.min(t * t * (3 - 2 * t), u * u * (3 - 2 * u)); return Math.max(.22 + .63 * k, .8 * rain); };
export class WaterMirror {
  constructor(app) { this.app = app; this.face = -1; this.fade = 0; this.at = new THREE.Vector3(1e9, 0, 0); this.have = false; this.key = ''; this.wait = 0; app.on('quality', () => { this.drop(); }); }
  drop() { this.rts?.forEach(r => r.dispose()); this.rts = null; this.have = false; this.face = -1; this.fade = 0; WU.uWatK.value.y = 0; WU.uWatA.value = WU.uWatB.value = black; }
  make() { const n = this.app.quality.name === 'medium' ? 256 : 512, mk = () => { const r = new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); r.texture.isRenderTargetTexture = true; return r; }; this.rts = [mk(), mk()]; this.cc = new THREE.CubeCamera(NEAR, 5000, this.rts[0]); this.cc.coordinateSystem = this.app.renderer.coordinateSystem; this.cc.updateCoordinateSystem(); }
  /** p = eye, level = height of the nearest water within reach, or null */
  update(dt, p, level) {
    const app = this.app, K = WU.uWatK.value; K.z = breeze(app.sky.hour, G.uWet.value); if (app.quality.name === 'low' || app.underground || app.shadow.frame < 3) return;
    if (!app.tiles.idle) this.wait = 40; else if (this.wait > 0 && --this.wait === 0) this.key = ''; // the city has just finished loading: take it again
    if (this.fade > 0) { this.fade -= dt / (app.booting ? .05 : .8); K.x = Math.min(1, 1 - this.fade); if (this.fade <= 0) { this.rts.reverse(); WU.uWatA.value = this.rts[0].texture; K.x = 0; } return; }
    const hi = level === null ? 1e3 : p.y - level; K.y = this.have ? Math.min(1, Math.max(0, (220 - hi) / 120)) : 0; if (level === null && this.face < 0) { K.y = 0; return; }
    if (this.face < 0) {
      if (hi > 220) return; const key = [Math.round(app.sky.hour * 7), app.sky.season, Math.round(app.sky.cloud * 6), Math.round((app.sky.grey || 0) * 5), Math.round(G.uSnow.value * 3), Math.round(G.uWet.value * 2)].join();
      if (this.have && key === this.key && Math.hypot(p.x - this.at.x, p.z - this.at.z) < 30 + hi * .4 && Math.abs(level - this.at.y + 2) < 1) return; if (!this.rts) this.make(); this.key = key; this.at.set(p.x, level + 2, p.z); this.face = 0;
    }
    const all = app.booting || app.shot || !this.have, R = app.renderer, rt = this.rts[this.have ? 1 : 0], hide = moving(app), old = R.getRenderTarget(), af = R.getActiveCubeFace(), sw = app.scene.matrixWorldAutoUpdate, cp = this._c ||= new THREE.Vector3();
    this.cc.position.copy(this.at); this.cc.updateMatrixWorld(true); for (const o of hide) o.visible = false; app.scene.matrixWorldAutoUpdate = false; cp.copy(G.uCamPos.value); G.uCamPos.value.copy(this.at);
    do { if (this.face === 3) this.face++; /* nothing is seen from below */ rt.texture.generateMipmaps = this.face === 5; R.setRenderTarget(rt, this.face); R.clear(); R.render(app.scene, this.cc.children[this.face]); this.face++; } while (all && this.face < 6);
    G.uCamPos.value.copy(cp); for (const o of hide) o.visible = true; app.scene.matrixWorldAutoUpdate = sw; R.setRenderTarget(old, af);
    if (this.face > 5) { this.face = -1; if (!this.have) { this.have = true; WU.uWatA.value = rt.texture; K.set(0, 1, K.z); } else { WU.uWatB.value = rt.texture; this.fade = 1; } }
  }
}
