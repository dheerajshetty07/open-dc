// C&O Canal at 30th Street: the lock with its mitred gates, the canal water at its working level, a mule-drawn canal boat and the mules.
// Local x = east, z = south of the anchor; y is NAVD88 (towpath about 9, upper pool 7.6).
export const meta = { name: 'C&O Canal Lock and Mule Boat', x: -2104, z: -1628, y: 0, front: 180, glow: 0.05, lod: [150, 600],
  info: 'Mule-drawn boats once carried coal down the Chesapeake and Ohio Canal from Cumberland, stepping through locks like this one in Georgetown.' };
const WOOD = '#4a3a29', WOOD2 = '#6b5641', STONE = '#8f887a';
const UP = 7.6, MID = 6.0, LOW = 5.1;

export function build(k) {
  const L = k.lod;
  // ---- water
  k.mat('water').solid(false);
  k.prism([[-46, -9.3], [-12.6, -5.7], [-10.2, -1.1], [-9.5, -0.5], [-9.5, 4.4], [-10.6, 4.4], [-13.4, 8.5], [-46, 5.4]], UP, UP, { walls: false });
  k.prism([[-9.5, -0.5], [22, 2.75], [22, 7.45], [-9.5, 4.4]], MID, MID, { walls: false });
  k.prism([[22, 2.75], [32.2, 3.6], [32.4, 8.5], [22, 7.45]], LOW, LOW, { walls: false });
  k.solid(true);
  // ---- lock walls: dressed stone with timber-edged coping
  for (const [a, b, n] of [[[-9.8, -0.55], [27, 3.25], -1], [[-9.8, 4.4], [27, 7.95], 1]]) {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => {
      k.mat('granite', STONE).box(len, 8.75 - 0.3, 0.5, 0, 0.3, n * 0.28);
      k.mat('granite', '#aaa391'); if (L < 2) for (let x = -len / 2; x < len / 2 - 0.5; x += 1.6) k.box(1.54, 0.22, 0.85, x + 0.8, 8.75, n * 0.3);
      else k.box(len, 0.22, 0.85, 0, 8.75, n * 0.3);
    });
  }
  // ---- mitred gates with balance beams: upper pair at x=-9, lower pair at x=21
  for (const [gx, za, zb, sill, top] of [[-9, -0.45, 4.45, 4.8, 8.55], [21, 2.65, 7.35, 3.2, 8.55]]) {
    const mid = (za + zb) / 2;
    for (const [z0, s] of [[za, 1], [zb, -1]]) {
      const hx = gx + 0.0, ex = gx - 1.0, ez = mid; // leaves point upstream
      const dx = ex - hx, dz = ez - z0, len = Math.hypot(dx, dz), a = Math.atan2(-dz, dx);
      k.at((hx + ex) / 2, 0, (z0 + ez) / 2, a, () => {
        k.mat('wood', WOOD).box(len + 0.04, top - sill, 0.32, 0, sill, 0);
        if (L === 2) return;
        for (let y = sill + 0.35; y < top - 0.2; y += 0.7) k.mat('wood', WOOD2).box(len, 0.16, 0.42, 0, y, 0);
        k.mat('iron').box(0.12, top - sill, 0.44, -len / 2 + 0.1, sill, 0);
        k.mat('wood', WOOD2).box(len, 0.08, 0.75, 0, top + 0.04, 0);
        for (const x of [-len / 2 + 0.15, 0, len / 2 - 0.15]) { k.mat('iron').box(0.05, 0.9, 0.05, x, top + 0.1, -0.33); }
        k.box(len, 0.05, 0.05, 0, top + 1.0, -0.33);
      });
      // balance beam reaching back over the bank
      const bx = (hx - ex) / len, bz = (z0 - ez) / len;
      k.mat('wood', '#e6e1d3').limb([hx - bx * 0.2, 9.35, z0 - bz * 0.2], [hx + bx * 3.4, 9.35, z0 + bz * 3.4], 0.19, 0.15, 6);
      k.mat('wood', WOOD).box(0.42, 9.3 - sill, 0.42, hx, sill, z0);
    }
  }
  // ---- the canal boat, moored in the upper pool near the towpath
  k.at(-29, UP, -1.9, -0.035, () => {
    const hull = [[-9.6, -1.3], [-8.6, -1.85], [7.2, -1.85], [9.2, -1.1], [10, 0], [9.2, 1.1], [7.2, 1.85], [-8.6, 1.85], [-9.6, 1.3]];
    k.mat('wood', '#2f3a35').prism(hull, -0.5, 0.75, { top: false });
    k.mat('wood', '#e8e2d2').sweep([[0.02, 0.7], [0.14, 0.72], [0.14, 1.02], [-0.16, 1.02]], hull);
    k.mat('wood', '#8a2f27').sweep([[0.0, 0.42], [0.08, 0.44], [0.08, 0.6], [0.0, 0.62]], hull);
    k.mat('wood', '#9b8059').prism(hull, 0.6, 0.78, { walls: false });
    // stern cabin and bow stable
    for (const [x, len, h] of [[-6.4, 4.0, 1.55], [5.6, 2.6, 1.3]]) {
      k.mat('wood', '#efe9da').box(len, h, 2.9, x, 0.78, 0);
      k.mat('wood', '#7d2d25').box(len + 0.3, 0.14, 3.2, x, 0.78 + h, 0);
      if (L === 0) for (const s of [1, -1]) for (let i = 0; i < Math.floor(len / 1.1); i++) { const wx = x - len / 2 + 0.75 + i * 1.15; k.mat('paint', '#2b3a44').box(0.5, 0.5, 0.04, wx, 1.35, s * 1.46); k.mat('paint', '#2f5a45').box(0.14, 0.56, 0.05, wx - 0.36, 1.32, s * 1.47); k.box(0.14, 0.56, 0.05, wx + 0.36, 1.32, s * 1.47); }
    }
    // benches under an open awning amidships
    for (let x = -3.4; x < 3.6; x += 1.15) k.mat('wood', WOOD2).box(0.4, 0.45, 2.9, x, 0.78, 0);
    if (L < 2) { k.mat('iron'); for (const x of [-3.8, 0, 3.8]) for (const s of [1, -1]) k.box(0.07, 2.0, 0.07, x, 0.9, s * 1.6); }
    k.mat('cloth', '#e9e2cc').box(8.2, 0.1, 3.5, 0, 2.9, 0);
    // tiller and rudder
    k.mat('wood', WOOD).limb([-9.7, 0.2, 0], [-9.7, 1.6, 0], 0.09, 0.09, 6); k.limb([-9.7, 1.6, 0], [-8.5, 1.9, 0], 0.06, 0.05, 6); k.box(0.8, 1.2, 0.1, -10.1, -0.4, 0);
    k.at(0, 0.25, 1.88, () => k.text('GEORGETOWN', { size: 0.3, color: '#f0ead8' }));
    k.at(0, 0.25, -1.88, Math.PI, () => k.text('GEORGETOWN', { size: 0.3, color: '#f0ead8' }));
  });
  // ---- mooring posts and the two mules on the towpath
  if (L === 2) return;
  for (const x of [-38, -22]) { k.mat('wood', WOOD).at(x, 8.3, -10.0 - (x + 38) * -0.1, () => k.cylinder(0.16, 1.6, { seg: 8 })); }
  for (const [x, z, coat] of [[-19.5, -9.6, '#5a4030'], [-17.0, -9.35, '#3b2c22']]) k.at(x, 8.9, z, Math.PI / 2 + 0.1, () => {
    k.mat('paint', coat);
    k.limb([0, 1.05, -0.45], [0, 1.08, 0.4], 0.3, 0.3, 10); k.limb([0, 1.2, 0.5], [0, 1.62, 0.85], 0.17, 0.12, 8); k.limb([0, 1.62, 0.85], [0, 1.4, 1.22], 0.13, 0.08, 8);
    for (const s of [1, -1]) { k.limb([s * 0.07, 1.72, 0.85], [s * 0.11, 2.02, 0.8], 0.05, 0.015, 6); for (const zz of [0.42, -0.48]) k.limb([s * 0.17, 0.95, zz], [s * 0.17, -0.1, zz + s * 0.06], 0.085, 0.055, 6); }
    k.limb([0, 1.2, -0.75], [0, 0.55, -0.9], 0.05, 0.08, 6);
    k.mat('paint', '#8a2f27').box(0.66, 0.1, 0.34, 0, 1.3, 0.3);
  });
  k.mat('paint', '#b9a57f').solid(false).tube([[-23.2, 9.2, -3.3], [-21.5, 9.5, -7], [-20.2, 10.05, -9.6]], 0.025, 5);
}
