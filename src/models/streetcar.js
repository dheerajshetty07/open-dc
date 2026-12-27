// The H Street streetcar track: concrete slab with two girder rails set in the road. The cars stopped running on 31 March 2026, so only the track is drawn. Data: pipeline/streetcar.py.
import * as THREE from 'three';
import { patch } from '../core/shading.js';
export async function streetcarTrack(app) {
  const T = await fetch('data/streetcar.json').then(r => r.ok ? r.json() : null).catch(() => null); if (!T) return null;
  const mat = patch(new THREE.MeshStandardMaterial({ color: 0xffffff }), { key: 'sctrack', vertexPars: 'attribute vec3 aT;varying vec3 vT;', vertex: 'vT=aT;', fragmentPars: 'varying vec3 vT;',
    surface: `float a=abs(vT.x),w=max(fwidth(vT.x),1e-4),r=abs(a-.7525);float head=1.-smoothstep(.034-w*.5,.034+w*.5,r),gv=1.-smoothstep(.022-w*.5,.022+w*.5,abs(a-.690));
if(vT.z>.5&&max(head,gv)<.02&&r>.12)discard;vec4 n=texture2D(uNoise,vWp.xz*.06),n2=texture2D(uNoise,vWp.xz*.9);vec3 c=vec3(.255,.222,.18)*(.82+.22*n.r+.12*n2.g);float jw=fwidth(vT.y),j=abs(fract(vT.y/6.)-.5)*6.;c*=1.-.35*(1.-smoothstep(.012,.012+jw,abs(j-2.99)));c*=1.-.28*exp(-r*r*60.)*(.6+.6*n.g);c=mix(c,vec3(.02),gv*min(1.,.05/w));c=mix(c,vec3(.30,.27,.25),head*min(1.,.07/w));
s.albedo=c;s.rough=mix(.92,.38,head);s.metal=head*.75;` });
  const grp = new THREE.Group(); for (const L of T) for (let a = 0; a < L.length - 1; a += 40) { const b = Math.min(L.length - 1, a + 40), P = [], U = [], I = []; for (let i = a; i <= b; i++) { const [x, z, nx, nz, y0, y1, y2, cw] = L[i], c = cw; for (const [s, y] of [[-1.3, y0], [0, y1], [1.3, y2]]) { P.push(x + nx * s, y + .022, z + nz * s); U.push(s, i * 3, c); } if (i < b) { const k = (i - a) * 3; for (const q of [k, k + 1]) I.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { I.reverse(); g.setIndex(I); g.computeVertexNormals(); } g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); }
  app.scene.add(grp); return grp;
}
