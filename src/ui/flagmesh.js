// The national flags outside the embassies, and the flags of landmark models other than the US one: one atlas, one instanced cloth, one instanced pole.
import { patch } from '../core/shading.js';
import { FLAGS, flagRatio, flagURL } from './flags.js';
const { PI, sin, cos, ceil } = Math, D2R = PI / 180, W = 192, H = 128, COLS = 8, WIND = 70, FAR = 1100;
const img = c => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => x(new Error('flag ' + c)); i.src = flagURL(c); });
/** every cloth: c code, p top of the hoist, up the hoist, out the fly (both in metres), and the pole that carries it (foot, top), if it is ours */
export function cloths(items, landmarks, groundY) {
  const L = [];
  for (const e of items) if (e.f) {
    const [x, z, h, w, b] = e.f, y = groundY(x, z), t = w / flagRatio(e.c);
    if (b === undefined) { const a = (WIND + (L.length * 37 % 21) - 10) * D2R; L.push({ c: e.c, p: [x + sin(a) * .07, y + h - .15, z - cos(a) * .07], up: [0, t, 0], out: [sin(a) * w * .96, -w * .2, -cos(a) * w * .96], foot: [x, y - .3, z], top: [x, y + h, z], r: .06 }); } else { // the staff leans out of the wall, the cloth hangs from it
      const n = [sin(b * D2R), 0, -cos(b * D2R)], s = t + 1.1, u = [n[0] * .5, .866, n[2] * .5], top = [x + u[0] * s, y + h + u[1] * s, z + u[2] * s]; L.push({ c: e.c, p: top.map((v, i) => v - u[i] * .06), up: u.map(v => v * t), out: [(-n[2] * .5 + n[0] * .12) * w, -.85 * w, (n[0] * .5 + n[2] * .12) * w], foot: [x, y + h, z], top, r: .028 });
    }
  }
  for (const m of landmarks) for (const [x, y, z, w, c] of m.flags || []) if (c !== 'us' && FLAGS.includes(c)) { const a = PI - m.front * D2R, X = m.x + x * cos(a) + z * sin(a), Z = m.z - x * sin(a) + z * cos(a), b = WIND * D2R; L.push({ c, p: [X + sin(b) * .06, (m.y ?? groundY(m.x, m.z)) + y - .1, Z - cos(b) * .06], up: [0, w / flagRatio(c), 0], out: [sin(b) * w * .96, -w * .2, -cos(b) * w * .96] }); }
  return L;
}
export async function flagMeshes(THREE, L) {
  const codes = [...new Set(L.map(q => q.c))], rows = ceil(codes.length / COLS), cv = document.createElement('canvas'); cv.width = W * COLS; cv.height = H * rows; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
  (await Promise.all(codes.map(img))).forEach((i, k) => g.drawImage(i, k % COLS * W, (k / COLS | 0) * H, W, H));
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.flipY = false;
  const geo = new THREE.PlaneGeometry(1, 1, 12, 4).translate(.5, -.5, 0), R = new Float32Array(L.length * 4), F = new Float32Array(L.length * 2), G = new THREE.Group(), M = new THREE.Matrix4(), V = a => new THREE.Vector3(...a);
  const mat = patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .85 }), { key: 'flags', uniforms: { uFlags: { value: map } }, vertexPars: 'attribute vec4 aRect;attribute vec2 aFlag;varying vec2 vQ;flat varying vec4 vRect;flat varying float vBoth;',
    vertex: 'vQ=vec2(position.x,-position.y);vRect=aRect;vBoth=aFlag.y;{float u=position.x,a=u*6.-uTime*2.6+aFlag.x+position.y*1.3,k=.13*u;transformed.z+=sin(a)*k;transformed.y+=sin(u*3.-uTime*1.7+aFlag.x)*.04*u;objectNormal=normalize(vec3(-(cos(a)*.78*u+sin(a)*.13)*.6,0.,1.));}',
    fragmentPars: 'varying vec2 vQ;flat varying vec4 vRect;flat varying float vBoth;uniform sampler2D uFlags;', surface: 'vec2 q=vQ;if(vBoth>.5&&!gl_FrontFacing)q.x=1.-q.x;s.albedo=texture(uFlags,vRect.xy+q*vRect.zw).rgb;' });
  const cloth = new THREE.InstancedMesh(geo, mat, L.length), P = L.filter(q => q.foot), pg = new THREE.CylinderGeometry(.6, 1, 1, 7).translate(0, .5, 0), pole = new THREE.InstancedMesh(pg, patch(new THREE.MeshStandardMaterial({ color: 0xd4d4d0, roughness: .45, metalness: .3 }), { key: 'flagpole' }), P.length);
  L.forEach((q, i) => { const k = codes.indexOf(q.c), u = V(q.up), o = V(q.out), n = o.clone().cross(u).normalize(); M.makeBasis(o, u, n).setPosition(...q.p); cloth.setMatrixAt(i, M); const a = 2 / cv.width, b = 2 / cv.height; R.set([k % COLS / COLS + a, (k / COLS | 0) / rows + b, 1 / COLS - 2 * a, 1 / rows - 2 * b], i * 4); F.set([i * 1.7 % 6.28, q.c === 'iq' || q.c === 'sa' ? 1 : 0], i * 2); }); // the words read the right way on both sides
  P.forEach((q, i) => { const a = V(q.foot), d = V(q.top).sub(a), l = d.length(), Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); pole.setMatrixAt(i, M.compose(a, Q, new THREE.Vector3(q.r, l, q.r))); });
  geo.setAttribute('aRect', new THREE.InstancedBufferAttribute(R, 4)); geo.setAttribute('aFlag', new THREE.InstancedBufferAttribute(F, 2)); G.name = 'flags'; for (const o of [cloth, pole]) { o.frustumCulled = false; o.receiveShadow = true; G.add(o); }
  G.near = p => L.some(q => (q.p[0] - p.x) ** 2 + (q.p[2] - p.z) ** 2 < FAR * FAR); return G;
}
