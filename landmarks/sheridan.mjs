// General Philip Sheridan Memorial (1908), Gutzon Borglum: Sheridan reins in his horse Rienzi and waves his men back with his hat, on a low granite plinth in a raised terrace with parapets, curled end walls and two lion-head basins.
// Plan traced from the 2025 aerial photo of the city (6.5 cm per pixel), heights from the 2018 laser survey, pose and details from photos on Wikimedia Commons (2009, 2013).
import { equestrian, wear } from './_figures.mjs';
import { stack, oval } from './jackson.mjs';
import { PATINA } from './_sculpt.mjs';
const PI = Math.PI, { sin, cos } = Math;
export const meta = { name: 'General Philip Sheridan Memorial', x: -1336.8, z: -2516.3, front: 113.7, glow: .35, replaces: [], lod: [60, 420], clear: oval(7.6, 8, 20),
  info: 'Gutzon Borglum’s 1908 bronze shows General Philip Sheridan turning in the saddle to rally his men, hat in hand, as his horse Rienzi braces to a stop.' };
const G = '#cdba97', G2 = '#d6c6a8', Y = .06, R = .12; // terrace a few centimetres up so that the game's ground stays below it
/** wall along a path of [x, z] with thickness t; y0 to y1, flat top */
const wall = (k, path, t, y0, y1) => k.sweep([[t / 2, y0], [t / 2, y1], [-t / 2, y1], [-t / 2, y0]], path, { closed: false });
/** outline of the terrace at one step out from the top: straight sides, bowed ends */
function deck(n) {
  const o = [], f = 4.4 + n * .52, fb = -3.55 - n * .6, N = 12;
  for (let i = 0; i <= N; i++) { const t = -1 + 2 * i / N; o.push([-t * (4.05 + n * .04), f + .55 * (1 - t * t)]); }
  for (let i = 0; i <= N; i++) { const t = -1 + 2 * i / N; o.push([t * (3.9 - n * .06), fb - .3 * (1 - t * t)]); }
  return o;
}
function lion(k) { // bronze mask in a round frame
  k.mat('bronze', '#4c5a4c').solid(false); k.push().rotX(PI / 2); k.lathe([[.26, 0], [.26, .05], [.22, .07], [.2, .03], [0, .03]], { seg: 20 }); k.pop();
  if (k.lod) return; k.ellipsoid(.19, .2, .12, { seg: 14, y: 0, z: .06 }); k.ellipsoid(.09, .08, .1, { seg: 10, y: -.05, z: .15 }); for (const s of [1, -1]) { k.ellipsoid(.05, .06, .04, { seg: 8, x: s * .15, y: .14, z: .07 }); k.ellipsoid(.035, .025, .02, { seg: 6, x: s * .07, y: .05, z: .17 }); }
}
export function build(k) {
  const L = k.lod;
  // terrace with five steps down at the front (east-south-east) and at the back
  k.mat('granite', G2).solid(true); for (let i = 5; i >= 0; i--) k.prism(deck(i), i === 5 ? -1.8 : Y - R * (i + 1) - .3, Y - R * i);
  for (const s of [1, -1]) {
    // parapet between square piers, with a stone seat on the inside
    k.mat('granite', G);
    k.box(.42, 2.4, 8.5, s * 4.72, Y - 1.8, .4); if (L < 2) { k.box(.5, .08, 8.55, s * 4.72, Y + .52, .4); for (const z of [-3.6, 4.35]) k.box(.9, 2.45, .56, s * 4.5, Y - 1.8, z); k.box(.3, .1, 6.2, s * 4.4, Y + .34, .4); for (const z of [-2.4, -.5, 1.4, 3.1]) k.box(.2, .34, .2, s * 4.42, Y, z); }
    // curled walls beside the steps
    const curl = (z0, d) => { const p = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI * .62; p.push([s * (3.75 + 1.05 * (1 - cos(a))), z0 + d * 1.9 * sin(a) / sin(PI * .5)]); } return p; };
    if (L < 2) for (const [z0, d] of [[4.6, 1], [-3.8, -1]]) { const p = curl(z0, d); wall(k, s * d > 0 ? p.slice().reverse() : p, .26, -1.8, Y + .3); }
    // outer side: moulded wall with two lion masks over a basin
    k.box(.2, 1.9, 4.3, s * 5.0, Y - 1.8, .3);
    if (L < 2) { for (const z of [-1.9, 2.5]) { k.box(1.0, 1.62, .3, s * 5.5, -1.8, z); k.box(.75, 1.5, .3, s * 6.4, -1.8, z); } k.box(.3, 1.5, 4.1, s * 6.8, -1.8, .3); k.mat('granite', '#b7a47f').box(1.6, 1.38, 4.1, s * 5.9, -1.8, .3);
      /* lions: only the south side is on a photo */ if (s < 0) for (const z of [-.6, 1.2]) k.at(s * 5.1, Y - .16, z, s * PI / 2, () => lion(k)); k.mat('granite', G); }
    // the wave band (Greek key) under the coping
    if (!L) for (const [q, a] of [[4.94, 1], [4.5, -1]]) { k.mat('granite', '#a8997c'); k.solid(false); for (let i = 0; i < 26; i++) { const z = -3.0 + i * .262, x = s * q; k.box(.015, .12, .03, x, Y + .36, z); k.box(.015, .03, .17, x, Y + .45, z + .085); k.box(.015, .075, .03, x, Y + .375, z + .155); k.box(.015, .03, .09, x, Y + .375, z + .115); } k.solid(true).mat('granite', G); }
  }
  // plinth
  k.mat('granite', G2); stack(k, [[2.2, 4.7, Y - .1], [2.2, 4.7, Y + .1], [2.0, 4.5, Y + .16], [1.96, 4.46, Y + .64]]); 
  if (!L) k.at(0, Y + .38, 2.26, () => k.text('SHERIDAN', { size: .17, color: '#5f6f62' }));
  // rough bronze rock under the horse, higher at the front
  const P = { ...PATINA.green, base: '#7d9c8a', hollow: '#2c3a33', rain: '#a3d0bd', amt: .8 };
  k.mat('bronze', '#86a896').solid(true); const bump = (x, z) => .3 + .1 * z / 2.2 + .035 * sin(x * 5 + z * 3) + .03 * sin(z * 7 - x * 2);
  { const nx = L ? 3 : 8, nz = L ? 6 : 18, H = (i, j) => { const x = (i / nx - .5) * 1.8, z = (j / nz - .5) * 4.3, e = i === 0 || j === 0 || i === nx || j === nz; return [x, Y + .64 + (e ? .12 : bump(x, z)), z]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.quad(H(i, j + 1), H(i + 1, j + 1), H(i + 1, j), H(i, j)); k.box(1.8, .13, 4.3, 0, Y + .63, 0, 'u'); }
  k.solid(false);
  k.at(0, Y + .64 + .26, -.42, () => { k.scale(1.3);
    // Rienzi sits back on his haunches: hind feet under the belly, near fore straight down, off fore braced far ahead
    equestrian(k, { patina: P, tris: [8000, 6800], h: { gait: 'shy', tilt: .12, neck: .28, turn: -.25, tail: 'fall', legs: { fr: [0, .38, 0], fl: [.06, 1.28, 0], hr: [0, -.12, 0], hl: [0, -.34, 0] } },
      r: { twist: -.45, lean: .06, sword: false, coat: 'none', legz: .2, R: [-.66, 2.0, -.42], Rp: [-.3, -1, .1], rd: [-1, .05, -.35], L: [.1, 1.74, .3], hd: { hat: 'none', beard: 'mous', yaw: -.8 } },
      prop: (S, w) => { S.at(w[0] - .1, w[1] - .02, w[2] - .04, .5, 0, 1.25, () => S.at(0, -.22, 0, () => wear(S, 'slouch'))); } }); });
  k.light(0, .4, 6, { r: 10 }); k.light(0, .4, -5, { r: 10 });
}
