// Theodore Roosevelt Memorial Bridge (1964): a low, haunched steel plate-girder crossing. The ground model draws the deck and piers;
// this adds the girders, parapets and lamp standards. Local x runs from the DC end (-237) towards Virginia (+237); y is NAVD88.
export const meta = { name: 'Theodore Roosevelt Bridge', x: -2024, z: -334.5, y: 0, front: 347.8, glow: 0.05, lod: [220, 900],
  info: 'The 1964 girder bridge that carries Interstate 66 past Theodore Roosevelt Island.' };

const LEN = 473.67, HT = [11.46, 11.71, 11.96, 12.12, 12.22, 12.28, 12.25, 12.19, 12.05, 11.86, 11.55, 11.26, 10.96];
const dy = x => { const t = Math.max(0, Math.min(11.999, (x + LEN / 2) / LEN * 12)), i = t | 0; return HT[i] + (HT[i + 1] - HT[i]) * (t - i); };
const HW = 15.0;

export function build(k) {
  const L = k.lod;
  const face = (sg, z, p) => { const q = p.map(([x, y]) => [x, y, sg * z]); if (sg < 0) q.reverse(); k.quad(...q); };
  const strip = (sg, a, b, z0, z1, ya, yb, up = true) => { const p = [[a, ya, sg * z1], [b, yb, sg * z1], [b, yb, sg * z0], [a, ya, sg * z0]]; if ((sg > 0) !== up) p.reverse(); k.quad(...p); };
  const depth = x => 1.9 + 1.5 * Math.abs(Math.cos(Math.PI * x / 54)) ** 10;
  const n = L === 0 ? 110 : L === 1 ? 70 : 18;
  for (const sg of [1, -1]) {
    for (let i = 0; i < n; i++) {
      const a = -LEN / 2 + LEN * i / n, b = -LEN / 2 + LEN * (i + 1) / n, A = dy(a), B = dy(b);
      // concrete slab edge and safety parapet
      k.mat('concrete', '#c3beb1'); face(sg, HW + 0.3, [[a, A - 0.5], [b, B - 0.5], [b, B + 0.85], [a, A + 0.85]]); face(-sg, -(HW - 0.1), [[a, A], [b, B], [b, B + 0.85], [a, A + 0.85]]); strip(sg, a, b, HW - 0.1, HW + 0.3, A + 0.85, B + 0.85); strip(sg, a, b, HW - 0.4, HW + 0.3, A - 0.5, B - 0.5, false);
      // steel girder
      const da = A - 0.5 - depth(a), db = B - 0.5 - depth(b);
      k.mat('iron', '#56625e'); face(sg, HW - 0.4, [[a, da], [b, db], [b, B - 0.5], [a, A - 0.5]]); face(-sg, -(HW - 0.7), [[a, da], [b, db], [b, B - 0.5], [a, A - 0.5]]);
      k.mat('iron', '#46514d'); strip(sg, a, b, HW - 0.9, HW - 0.15, da, db, false); strip(sg, a, b, HW - 0.4, HW - 0.15, da + 0.14, db + 0.14); face(sg, HW - 0.15, [[a, da], [b, db], [b, db + 0.14], [a, da + 0.14]]);
    }
    if (L === 2) continue;
    for (let x = -LEN / 2 + 1.5; x < LEN / 2; x += L === 0 ? 3 : 9) { k.mat('iron', '#4d5955').box(0.09, depth(x) - 0.15, 0.12, x, dy(x) - 0.45 - depth(x), sg * (HW - 0.34), sg > 0 ? 'bud' : 'fud'); }
    // steel rail on the parapet
    for (let x = -LEN / 2; x < LEN / 2 - 1; x += 3) { const b = Math.min(LEN / 2, x + 3); k.mat('iron', '#8d9493'); face(sg, HW + 0.12, [[x, dy(x) + 1.08], [b, dy(b) + 1.08], [b, dy(b) + 1.2], [x, dy(x) + 1.2]]); face(-sg, -(HW + 0.02), [[x, dy(x) + 1.08], [b, dy(b) + 1.08], [b, dy(b) + 1.2], [x, dy(x) + 1.2]]); strip(sg, x, b, HW + 0.02, HW + 0.12, dy(x) + 1.2, dy(b) + 1.2); k.box(0.1, 0.25, 0.1, x + 0.1, dy(x) + 0.85, sg * (HW + 0.07), 'ud'); }
    for (let x = -LEN / 2 + 20 + (sg > 0 ? 0 : 20); x < LEN / 2 - 10; x += 40) {
      const y = dy(x); k.mat('iron', '#9aa0a0').at(x, y + 0.85, sg * (HW + 0.1), () => { k.cylinder(0.13, 8, { seg: 8, r2: 0.08 }); k.tube([[0, 8, 0], [0, 8.5, -sg * 0.6], [0, 8.55, -sg * 1.9]], 0.06, 6); k.box(0.34, 0.2, 0.75, 0, 8.4, -sg * 2.1); k.mat('emissive', '#ffe0a8').glow(0.9).box(0.24, 0.05, 0.55, 0, 8.36, -sg * 2.1); k.glow(0.05); });
      k.light(x, y, sg * (HW - 3), { r: 14, s: 0.8 });
    }
  }
}
