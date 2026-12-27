// The two long oval fountains of Lafayette Square. The four generals at the corners are sq_lafayette, sq_rochambeau, sq_kosciuszko and sq_steuben.
import { Kit } from '../src/kit/kit.mjs';
import { oval } from './jackson.mjs';
const TAU = Math.PI * 2, F = [[-81.6, -.63, -.4], [82.1, -2.04, -1]];
export const meta = { name: 'Lafayette Square Fountains', x: -113.5, z: -1111.4, front: 180, glow: .3, replaces: ['b1940', 'b1941'], lod: [60, 420],
  info: 'Two long oval fountains flank the Jackson statue in Lafayette Square, the park north of the White House.' };
export function build(k) {
  const rx = 6.5, rz = 12, n = k.lod ? 24 : 64, out = oval(rx, rz, n);
  for (const [x, y, z] of F) k.at(x, y, z, () => {
    k.mat('granite', '#bdb9b0').solid(true); k.sweep([[.25, -2], [.25, .18], [.38, .24], [.38, .42], [-.3, .42], [-.3, .1]], out);
    k.mat('water'); k.prism(oval(rx - .25, rz - .25, n), -.2, .26, { walls: false }); if (k.lod === 2) return;
    for (const q of [-6, 0, 6]) { const h = q ? 1.5 : 2.5; k.mat('granite', '#8f8d88').at(0, 0, q, () => k.cylinder(.22, .4, { seg: 10 })); k.mat('paint', '#e9f2f4').solid(false); k.limb([0, .4, q], [0, h, q], .08, .02, 7);
      if (!k.lod) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, g = h * (.82 + .16 * Math.sin(i * 5)), p = s => [Math.sin(a) * s, 0, Math.cos(a) * s]; k.tube([[0, g * .8, q], [p(.35)[0], g, q + p(.35)[2]], [p(.75)[0], g * .72, q + p(.75)[2]], [p(1.05)[0], .28, q + p(1.05)[2]]], .013, 4); } k.solid(true); }
  });
}
