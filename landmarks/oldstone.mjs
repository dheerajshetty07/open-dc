// Old Stone House (1765), 3051 M Street NW: fieldstone, shingled gable roof, two dormers, brick chimneys, outside stair.
export const meta = { name: 'Old Stone House', x: -2178.7, z: -1766.6, front: 180, glow: 0.04, replaces: ['b5811'], lod: [140, 500],
  clear: [[-6, 9.6], [6, 9.6], [6, -7.5], [-6, -7.5]], info: 'Built in 1765, the oldest building still standing on its original foundation in Washington.' };
const MORTAR = '#968b76', STONE = '#8b7e66', TRIM = '#e9e5da', SHING = '#5b5042', BRICK = '#8a4a38';

export function build(k) {
  const L = k.lod;
  const win = (x, y, w = 1.0, h = 1.6) => ({ x, y, w, h, reveal: 0.22, mull: [3, 4], frame: { mat: 'paint', tint: TRIM, w: 0.09 } });
  const shutters = (o) => { if (L === 2) return; for (const s of [1, -1]) { k.mat('paint', TRIM).box(0.5, o.h + 0.1, 0.07, o.x + s * (o.w / 2 + 0.34), o.y - 0.05, 0.05); if (L === 0) for (const f of [0.08, 0.5]) k.mat('paint', '#d6d1c4').box(0.34, o.h * 0.36, 0.02, o.x + s * (o.w / 2 + 0.34), o.y + o.h * f + 0.04, 0.095); } k.mat('paint', TRIM).box(o.w + 0.24, 0.14, 0.2, o.x, o.y - 0.14, 0.05); k.box(o.w + 0.24, 0.16, 0.12, o.x, o.y + o.h, 0.03); };
  const chimney = (x, z, y0, y1) => { k.mat('brick', BRICK).box(0.75, y1 - y0, 1.25, x, y0, z); k.box(0.9, 0.18, 1.4, x, y1 - 0.35, z); k.mat('paint', '#3a332c').box(0.4, 0.14, 0.8, x, y1, z); };
  // ---- front block, 9.6 x 7.1, ridge parallel to M Street
  const W = 9.6, D = 7.1, H = 5.5, R = 8.4, cz = 3.55;
  k.mat('paint', STONE);
  const front = [win(-3.1, 3.3), win(2.9, 3.3), win(2.9, 0.75, 1.3, 1.3), { x: -0.1, y: 2.7, w: 1.05, h: 2.15, fill: 'door', tint: '#dcd7ca', frame: { mat: 'paint', tint: '#cfcabd', w: 0.08 } }, { x: -0.9, y: 0.02, w: 1.0, h: 1.9, fill: 'door' }];
  k.at(0, 0, cz + D / 2, () => { stone(k.mat('paint', MORTAR), W, H, front, { t: 0.45 }); front.slice(0, 3).forEach(shutters); k.mat('paint', TRIM).box(1.4, 0.16, 0.14, -0.1, 4.85, 0.05); k.mat('paint', STONE).box(W, 1.6, 0.4, 0, -1.6, -0.2); });
  for (const s of [1, -1]) k.at(s * W / 2, 0, cz, s * Math.PI / 2, () => {
    const o = s > 0 ? [win(1.5, 3.3, 0.9, 1.4)] : [win(-1.8, 1.0, 0.8, 1.1), win(1.6, 3.4, 0.8, 1.2)];
    k.tri([-D / 2, H, 0], [D / 2, H, 0], [0, R, 0]); stone(k.mat('paint', MORTAR), D, H, o, { t: 0.45 }, R); k.mat('paint', STONE); k.box(D, 1.6, 0.4, 0, -1.6, -0.2);
  });
  k.at(0, 0, cz - D / 2, Math.PI, () => { stone(k.mat('paint', MORTAR), W, H, [win(-3, 3.3), win(0, 3.3), win(3, 3.3)], { t: 0.4 }); });
  // roof slopes with shingle courses
  const O = 0.35, Z = D / 2 + O, yE = H - O * (R - H) / (D / 2) + 0.08, X = W / 2 + 0.18;
  const slopeY = z => R + 0.08 - (R + 0.08 - yE) * Math.abs(z) / Z;
  k.at(0, 0, cz, () => {
    k.mat('slate', SHING); k.quad([-X, yE, Z], [X, yE, Z], [X, R + 0.08, 0], [-X, R + 0.08, 0]); k.quad([X, yE, -Z], [-X, yE, -Z], [-X, R + 0.08, 0], [X, R + 0.08, 0]);
    k.mat('paint', '#2f2a24').quad([-X, yE - 0.02, -Z], [X, yE - 0.02, -Z], [X, yE - 0.02, Z], [-X, yE - 0.02, Z]);
    k.mat('paint', TRIM).box(2 * X, 0.18, 0.12, 0, yE - 0.14, Z - 0.02); k.box(2 * X, 0.18, 0.12, 0, yE - 0.14, -Z + 0.02);
    for (const s of [1, -1]) { k.tube([[s * X, yE, Z], [s * X, R + 0.08, 0]], 0.08, 6); k.tube([[s * X, R + 0.08, 0], [s * X, yE, -Z]], 0.08, 6); }
    k.mat('slate', '#453c31').tube([[-X, R + 0.1, 0], [X, R + 0.1, 0]], 0.09, 6);
    if (L === 0) { k.mat('slate', '#4e4438').solid(false); for (let z = 0.3; z < Z; z += 0.3) k.box(2 * X - 0.1, 0.025, 0.04, 0, slopeY(z), z); k.solid(true); }
  });
  chimney(-W / 2 + 0.4, cz, H, R + 1.3); chimney(W / 2 - 0.4, cz, H, R + 1.3);
  // ---- dormers
  if (L < 2) for (const x of [-1.9, 2.3]) k.at(x, 0, cz, () => {
    const zf = 2.55, y0 = slopeY(zf) - 0.05, h = 1.25, w = 1.2, y1 = y0 + h;
    k.at(0, y0, zf, () => k.mat('paint', TRIM).wall(w, h, [{ x: 0, y: 0.15, w: 0.72, h: 0.98, reveal: 0.08, mull: [3, 3] }], { t: 0.1 }));
    k.mat('paint', TRIM).tri([-w / 2, y1, zf], [w / 2, y1, zf], [0, y1 + 0.45, zf]);
    k.mat('slate', SHING); for (const s of [1, -1]) { const p = [[s * (w / 2 + 0.12), y1 - 0.06, zf + 0.14], [s * (w / 2 + 0.12), y1 - 0.06, 0.3], [0, y1 + 0.5, 0.3], [0, y1 + 0.5, zf + 0.14]]; if (s < 0) p.reverse(); k.quad(...p); }
    k.mat('slate', '#6a5c49'); for (const s of [1, -1]) { const p = [[s * w / 2, y0, zf], [s * w / 2, y0, 1.5], [s * w / 2, y1, 0.6], [s * w / 2, y1, zf]]; if (s < 0) p.reverse(); k.quad(...p); }
  });
  // ---- rear kitchen wing
  const w2 = 6.6, d2 = 6.9, h2 = 4.5, x2 = -1.4, z2 = -3.35;
  k.at(x2, 0, z2, () => {
    k.sides(w2, d2, (i, l) => { if (i === 0) return; stone(k.mat('paint', MORTAR), l, h2, i === 2 ? [win(-1.6, 1.0, 0.9, 1.3), win(1.6, 2.8, 0.9, 1.2)] : [win(0, 2.7, 0.9, 1.2), win(1.8, 0.9, 0.9, 1.2)], { t: 0.4 }); k.box(l, 1.6, 0.3, 0, -1.6, -0.15); });
    k.mat('slate', SHING).at(0, h2, 0, () => { k.mat('slate', SHING); const X2 = w2 / 2 + 0.25, D2 = d2 / 2; k.quad([X2, 0, D2], [X2, 0, -D2 - 0.2], [0, 2.1, -D2 - 0.2], [0, 2.1, D2]); k.quad([-X2, 0, -D2 - 0.2], [-X2, 0, D2], [0, 2.1, D2], [0, 2.1, -D2 - 0.2]); k.mat('paint', STONE).tri([w2 / 2, 0, -D2], [-w2 / 2, 0, -D2], [0, 2.05, -D2]); });
  });
  chimney(x2, -6.3, h2, 7.6);
  // ---- wooden stair up to the front door, white rails
  const zs = cz + D / 2 + 0.62, top = 2.7;
  k.mat('wood', '#8a8378').box(1.9, 0.12, 1.2, 0, top - 0.14, zs);
  for (let i = 0; i < 14; i++) { const y = (i + 1) * top / 15, x = -5.0 + i * 0.29; k.box(0.32, 0.07, 1.1, x, y - 0.07, zs); }
  k.mat('paint', TRIM);
  for (const z of [zs + 0.55, zs - 0.55]) { k.tube([[-5.1, 0.02, z], [-0.95, top - 0.12, z]], 0.06, 6); if (z > zs) { k.tube([[-5.05, 1.05, z], [-0.95, top + 0.98, z], [0.92, top + 0.98, z]], 0.05, 6); if (L === 0) { for (let i = 0; i < 14; i++) k.box(0.05, 0.92, 0.05, -4.93 + i * 0.29, (i + 1) * top / 15, z, 'ud'); for (let x = -0.8; x < 0.95; x += 0.24) k.box(0.05, 0.95, 0.05, x, top, z, 'ud'); } for (const [x, y] of [[-5.05, 0], [-0.95, top], [0.92, top]]) k.box(0.13, 1.1, 0.13, x, y, z); } }
  for (const x of [-0.9, 0.9]) k.box(0.14, top - 0.14, 0.14, x, 0, zs + 0.5);
  // ---- white picket gate to the garden
  if (L < 2) { k.mat('paint', TRIM); for (let x = 5.0; x < 7.2; x += 0.16) k.box(0.07, 1.15, 0.04, x, 0, cz + D / 2 - 0.1); k.box(2.3, 0.08, 0.05, 6.05, 0.85, cz + D / 2 - 0.13); k.box(2.3, 0.08, 0.05, 6.05, 0.25, cz + D / 2 - 0.13); }
  k.light(0, 2, cz + D / 2 + 2, { r: 7, s: 0.5 });
}

// a wall of irregular fieldstone: mortar plane with openings, then each stone laid on it
function stone(k, l, h, openings, o, gable) {
  k.wall(l, h, openings, o); if (k.lod) return;
  let seed = Math.round(l * 97 + h * 31 + openings.length * 7); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const top = gable || h; const tints = ['#85775e', '#9a8a6c', '#6f6656', '#a59679', '#7d7263', '#8f8577'];
  for (let y = 0.03; y < top - 0.12;) {
    const rh = 0.17 + rnd() * 0.14;
    for (let x = -l / 2 + 0.02; x < l / 2 - 0.08;) {
      const w = Math.min(0.2 + rnd() * 0.36, l / 2 - 0.02 - x), y1 = y + Math.min(rh, top - y) - 0.035, x1 = x + w - 0.035;
      const hit = openings.some(q => x1 > q.x - q.w / 2 - 0.06 && x < q.x + q.w / 2 + 0.06 && y1 > q.y - 0.16 && y < q.y + q.h + 0.18);
      const out = gable && y1 > h && Math.max(Math.abs(x), Math.abs(x1)) > (l / 2) * (gable - y1) / (gable - h) - 0.05;
      if (!hit && !out && x1 - x > 0.06) { const j = () => (rnd() - 0.5) * 0.06, z = 0.022 + rnd() * 0.012; k.mat('concrete', tints[rnd() * 6 | 0]).quad([x + j(), y + j() / 2, z], [x1 + j(), y + j() / 2, z], [x1 + j(), y1 + j() / 2, z], [x + j(), y1 + j() / 2, z]); }
      x += w;
    }
    y += rh;
  }
}
