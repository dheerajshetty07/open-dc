// See-through things over ambient occlusion. n8ao draws them a second and third time so that glass and water are not darkened, and looks through
// the whole city seven times per frame to do so. This draws the same objects in the same order from two short lists collected in one look.
import { Color } from 'three';
/** what n8ao's two extra passes would draw: a = see-through without depth, b = see-through with depth, lights for both. null: something unusual, use n8ao's own way */
export function split(scene) {
  const a = [], b = [], lights = []; let odd = false;
  const walk = (o, f, t) => {
    if (!o.visible || odd) return; const m = o.material;
    if (m) { const u = o.userData, k = m.transparent && !u.treatAsOpaque; f = f && (k && !m.depthWrite || !!u.cannotReceiveAO); t = t && k && m.depthWrite; if (!f && !t) return; if (o.children.length) { odd = true; return; } if (f) a.push(o); if (t) b.push(o); }
    else if (o.isLight) lights.push(o); else if (o.isGroup && o.renderOrder) odd = true;
    for (const c of o.children) walk(c, f, t);
  };
  walk(scene, true, true); return odd ? null : { a, b, lights };
}
const none = () => {}, was = new Color();
/** ao: an N8AOPass whose scene has see-through things (the game always has: water, glass, signs) */
export function clearPass(ao) {
  const all = ao.renderTransparency; ao.configuration.transparencyAware = true; // set by hand, n8ao stops searching the city for it every frame
  ao.renderTransparency = function (r) {
    const S = this.scene, L = split(S); if (!L) return all.call(this, r);
    const bg = S.background, kids = S.children, hook = S.onBeforeRender, auto = S.matrixWorldAutoUpdate, depth = r.autoClearDepth, alpha = r.getClearAlpha(), u = this.depthCopyPass.material.uniforms;
    r.getClearColor(was); S.background = null; S.onBeforeRender = none; S.matrixWorldAutoUpdate = false; r.autoClearDepth = false; r.setClearColor(0, 0); u.depthTexture.value = this.beautyRenderTarget.depthTexture; u.reverseDepthBuffer.value = r.capabilities.reversedDepthBuffer === true;
    try { for (const [rt, list] of [[this.transparencyRenderTargetDWFalse, L.a], [this.transparencyRenderTargetDWTrue, L.b]]) { r.setRenderTarget(rt); r.clear(true, true, true); this.depthCopyPass.render(r); if (list.length) { S.children = L.lights.concat(list); r.render(S, this.camera); } } }
    finally { S.children = kids; S.background = bg; S.onBeforeRender = hook; S.matrixWorldAutoUpdate = auto; r.autoClearDepth = depth; r.setClearColor(was, alpha); }
  };
}
