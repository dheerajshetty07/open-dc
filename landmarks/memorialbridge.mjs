// Arlington Memorial Bridge. The ground system already draws the deck (walkable, drivable) and the nine plain arches;
// this adds the granite dressing: voussoirs, keystones, cornice, balustrades, pier medallions, cutwaters, eagle pylons
// and the gilded Arts of War. Local x runs along the bridge from the DC end (-309) to the Virginia end (+309); y is NAVD88.
export const meta = { name: 'Arlington Memorial Bridge', x: -1738.67, z: 228.76, y: 0, front: 335.39, glow: 0.18, replaces: ['b1838', 'b1839'], lod: [220, 900],
  info: 'Nine granite-faced arches opened in 1932 to join the Lincoln Memorial to Arlington, guarded at the Washington end by the gilded Arts of War.' };

// deck height every 10 m from s=-310
const DY = [9.25, 9.42, 9.73, 10.03, 10.28, 10.51, 10.71, 10.9, 11.06, 11.21, 11.36, 11.5, 11.63, 11.74, 11.84, 11.97, 12.08, 12.18, 12.27, 12.34, 12.41, 12.49, 12.58, 12.65, 12.71, 12.75, 12.79, 12.84, 12.87, 12.92, 12.96, 12.97, 12.99, 12.99, 13.0, 12.99, 13.0, 12.97, 12.95, 12.89, 12.84, 12.8, 12.77, 12.73, 12.67, 12.6, 12.53, 12.45, 12.37, 12.3, 12.22, 12.12, 12.0, 11.88, 11.78, 11.67, 11.55, 11.43, 11.26, 11.1, 10.95, 10.79, 10.67];
const dy = s => { const t = Math.max(0, Math.min(DY.length - 1.001, (s + 310) / 10)), i = t | 0; return DY[i] + (DY[i + 1] - DY[i]) * (t - i); };
const A = -270.23, B = 311.77, N = 9, SP = (B - A) / N, PIER = 5.2, W = 13.68, END = 309;
const G = '#c9c2b0', G2 = '#bbb3a0', G3 = '#d3cdbc', GD = '#a59e8e';

export function build(k) {
  const L = k.lod;
  // a quad on the face at side sg (+1/-1 in z), points given as [s,y] counter-clockwise seen from +z
  const face = (sg, z, p) => { const q = p.map(([s, y]) => [s, y, sg * z]); if (sg < 0) q.reverse(); k.quad(...q); };
  // horizontal or sloped strip between |z0| and |z1|, y given per end
  const strip = (sg, s0, s1, z0, z1, y0, y1, up = true) => { const p = [[s0, y0, sg * z1], [s1, y1, sg * z1], [s1, y1, sg * z0], [s0, y0, sg * z0]]; if ((sg > 0) !== up) p.reverse(); k.quad(...p); };
  // a sloped bar: z range, y offsets above the deck
  const bar = (sg, s0, s1, za, zb, h0, h1) => { const a = dy(s0), b = dy(s1); face(sg, zb, [[s0, a + h0], [s1, b + h0], [s1, b + h1], [s0, a + h1]]); face(-sg, -za, [[s0, a + h0], [s1, b + h0], [s1, b + h1], [s0, a + h1]]); strip(sg, s0, s1, za, zb, a + h1, b + h1); strip(sg, s0, s1, za, zb, a + h0, b + h0, false); };

  // ---- cornice and balustrade, both sides
  const step = L === 2 ? 40 : 10;
  for (const sg of [1, -1]) {
    for (let s = -END; s < END - 0.1; s += step) {
      const e = Math.min(END, s + step), a = dy(s), b = dy(e);
      k.mat('granite', G3); face(sg, 14.38, [[s, a - 0.45], [e, b - 0.45], [e, b + 0.04], [s, b + (a - b) + 0.04]]); strip(sg, s, e, 13.55, 14.38, a + 0.04, b + 0.04); strip(sg, s, e, 14.05, 14.38, a - 0.45, b - 0.45, false);
      k.mat('granite', G2); face(sg, 14.05, [[s, a - 0.95], [e, b - 0.95], [e, b - 0.45], [s, a - 0.45]]); strip(sg, s, e, 13.6, 14.05, a - 0.95, b - 0.95, false);
      if (L === 2) { k.mat('granite', G); bar(sg, s, e, 13.55, 13.95, 0.04, 1.1); }
    }
    if (L === 2) continue;
    k.mat('granite', G3);
    if (L === 0) for (let s = -END + 0.6; s < END; s += 1.15) k.box(0.5, 0.34, 0.3, s, dy(s) - 0.8, sg * 14.18, 'u');
    for (let s = -END; s < END - 0.5; s += 4.2) {
      const e = Math.min(END, s + 4.2);
      k.mat('granite', G); bar(sg, s, e, 13.55, 13.99, 0.04, 0.24); bar(sg, s, e, 13.5, 14.04, 0.9, 1.1);
      k.box(0.62, 1.22, 0.62, s + 0.31, dy(s) + 0.02, sg * 13.77); k.box(0.74, 0.14, 0.74, s + 0.31, dy(s) + 1.22, sg * 13.77);
      if (L === 0) for (let x = s + 0.82; x < e - 0.1; x += 0.36) { const y = dy(x); k.box(0.17, 0.3, 0.17, x, y + 0.24, sg * 13.77, 'ud'); k.box(0.11, 0.36, 0.11, x, y + 0.54, sg * 13.77, 'ud'); }
      else { const y = dy((s + e) / 2); k.box(e - s - 0.7, 0.66, 0.14, (s + e) / 2, y + 0.24, sg * 13.77, 'ud'); }
    }
  }
  // ---- arches: granite voussoir rings, keystones with bison heads
  const M = L === 0 ? 34 : L === 1 ? 16 : 8;
  for (let i = 0; i < N; i++) {
    const s0 = A + SP * i + PIER / 2, s1 = A + SP * (i + 1) - PIER / 2, mid = (s0 + s1) / 2, half = (s1 - s0) / 2;
    const cr = dy(mid) - 0.6 - 1.5, arc = s => 2.2 + (cr - 2.2) * Math.sqrt(Math.max(0, 1 - Math.abs((s - mid) / half) ** 2.2));
    // sample positions crowd towards the springings so the curve stays round
    const xs = Array.from({ length: M + 1 }, (_, j) => mid - half * Math.cos(Math.PI * j / M));
    for (const sg of [1, -1]) {
      for (let j = 0; j < M; j++) {
        const a = xs[j], b = xs[j + 1], ya = arc(a), yb = arc(b);
        // outer edge offset along the curve normal
        const out = (s, y) => { const q = (s - mid) / half, c = Math.max(-1, Math.min(1, q)); const nx = Math.sign(c) * Math.abs(c) ** 3, ny = 1 - Math.abs(c) ** 3, l = Math.hypot(nx, ny) || 1; return [s + 1.25 * nx / l, Math.min(dy(s) - 0.93, y + 1.25 * ny / l)]; };
        const oa = out(a, ya), ob = out(b, yb);
        k.mat('granite', j % 2 ? G : G3); face(sg, W + 0.3, [[a, ya - 0.04], [b, yb - 0.04], ob, oa]);
        strip(sg, a, b, W - 0.02, W + 0.3, ya - 0.04, yb - 0.04, false);
        if (L < 2) { const p = [[oa[0], oa[1], sg * (W + 0.3)], [ob[0], ob[1], sg * (W + 0.3)], [ob[0], ob[1], sg * W], [oa[0], oa[1], sg * W]]; if (sg < 0) p.reverse(); k.quad(...p); }
      }
      if (L === 2) continue;
      // keystone
      k.mat('granite', G3); const top = Math.min(dy(mid) - 0.9, cr + 1.6);
      face(sg, W + 0.62, [[mid - 0.6, cr - 0.25], [mid + 0.6, cr - 0.25], [mid + 0.95, top], [mid - 0.95, top]]);
      k.box(1.2, top - cr + 0.2, 0.34, mid, cr - 0.24, sg * (W + 0.44), sg > 0 ? 'f' : 'b');
      k.at(mid, cr + 0.55, sg * (W + 0.72), sg > 0 ? 0 : Math.PI, () => {
        k.mat('granite', GD).ellipsoid(0.5, 0.58, 0.34, { seg: 12 }); k.ellipsoid(0.3, 0.34, 0.3, { y: -0.3, z: 0.18, seg: 10 });
        for (const h of [1, -1]) k.tube([[h * 0.3, 0.25, 0.1], [h * 0.62, 0.34, 0.12], [h * 0.64, 0.6, 0.14]], 0.09, 6);
      });
    }
  }
  // ---- piers: pilaster, eagle medallion, rounded cutwater
  for (let i = 0; i <= N; i++) {
    const s = A + SP * i; if (s > END + 4) continue;
    for (const sg of [1, -1]) k.at(s, 0, 0, sg > 0 ? 0 : Math.PI, () => {
      const y = dy(s);
      k.mat('granite', G); k.box(PIER - 0.5, y - 0.95 - 3, 0.3, 0, 3, W + 1.0, 'bd');
      k.mat('granite', G2); k.at(0, -1.5, 15.45, () => k.lathe([[3.45, 0], [3.45, 3.7], [3.75, 3.8], [3.75, 4.35], [3.3, 4.55], [1.6, 5.3], [0, 5.55]], { seg: 24, a0: -Math.PI / 2, a1: Math.PI / 2 }));
      if (L === 2 || i === 0 || i === N) return;
      // medallion with eagle
      const my = y - 3.9;
      k.at(0, my, W + 1.14, () => { k.mat('granite', G3).keep(() => { k.rotX(Math.PI / 2); k.lathe([[2.05, 0], [2.05, 0.24], [1.82, 0.34], [1.66, 0.24], [1.55, 0.1], [0, 0.1]], { seg: 32 }); k.rotX(-Math.PI / 2); }); });
      k.at(0, my - 0.1, W + 1.42, () => eagle(k, 1.3, GD));
      k.mat('granite', G3).box(PIER, 0.45, 0.62, 0, y - 1.4, W + 1.0);
    });
  }
  // ---- DC abutment with the arch over Ohio Drive
  for (const sg of [1, -1]) {
    k.mat('granite', G2);
    const s0 = -END, s1 = A - PIER / 2, c = -280, hw = 7.2, spring = 5.2, rise = 2.9;
    const under = s => Math.abs(s - c) >= hw ? -1.5 : spring + rise * Math.sqrt(1 - ((s - c) / hw) ** 2);
    const xs = [s0]; for (let j = 0; j <= 14; j++) xs.push(c - hw * Math.cos(Math.PI * j / 14)); xs.push(s1);
    for (let j = 0; j < xs.length - 1; j++) {
      const a = xs[j], b = xs[j + 1]; if (b - a < 0.01) continue;
      const m = (a + b) / 2, open = Math.abs(m - c) < hw, ya = open ? under(a + 1e-6) : -1.5, yb = open ? under(b - 1e-6) : -1.5;
      face(sg, W + 0.22, [[a, ya], [b, yb], [b, dy(b) - 0.93], [a, dy(a) - 0.93]]);
      if (open) { k.mat('granite', GD); strip(sg, a, b, 0, W + 0.22, ya, yb, false); k.mat('granite', j % 2 ? G : G3); if (L < 2) face(sg, W + 0.4, [[a, ya], [b, yb], [b, yb + 0.8], [a, ya + 0.8]]); k.mat('granite', G2); }
    }
  }
  for (const [x, dir] of [[-287.2, 1], [-272.8, -1]]) { k.mat('granite', G2); const p = [[x, -1.5, W + 0.22], [x, -1.5, -W - 0.22], [x, 5.2, -W - 0.22], [x, 5.2, W + 0.22]]; if (dir < 0) p.reverse(); k.quad(...p); }
  if (L === 2) return;
  // ---- eagle pylons at the Virginia end
  for (const sg of [1, -1]) k.at(303, 0, sg * 16.6, () => {
    const y = dy(303); k.mat('granite', G2).box(4.2, y + 2.6 - 0, 4.2, 0, -1.5, 0);
    k.mat('granite', G3).box(4.6, 0.5, 4.6, 0, y + 1.1, 0);
    k.mat('granite', G).prism([[-1.6, 1.6], [1.6, 1.6], [1.6, -1.6], [-1.6, -1.6]], y + 1.6, y + 11);
    for (let h = y + 2.6; h < y + 10; h += 1.6) k.mat('granite', G2).box(3.26, 0.06, 3.26, 0, h, 0);
    k.mat('granite', G3).box(4.0, 0.5, 4.0, 0, y + 11, 0); k.box(3.0, 0.8, 3.0, 0, y + 11.5, 0);
    k.at(0, y + 13.5, 0, -Math.PI / 2, () => eagle(k, 1.5, G3));
    k.light(0, y, 0, { r: 9, s: 0.6 });
  });
  // ---- the Arts of War: Valor and Sacrifice, gilded, facing the city
  for (const [z, kind] of [[-13.9, 0], [16.1, 1]]) k.at(-305.6, 0, z, -Math.PI / 2, () => {
    const g = 9.2;
    k.mat('granite', G2).box(4.4, 0.5 + 1.8, 6.4, 0, g - 1.8, 0);
    k.mat('granite', G).box(3.8, 0.4, 5.8, 0, g + 0.5, 0); k.box(3.2, 3.0, 5.2, 0, g + 0.9, 0);
    if (L === 0) for (let i = 0; i < 9; i++) k.mat('granite', G3).box(0.14, 0.14, 0.05, -1.2 + i * 0.3, g + 3.45, 2.62);
    k.mat('granite', G3).box(3.7, 0.35, 5.7, 0, g + 3.9, 0); k.box(3.2, 0.4, 5.2, 0, g + 4.25, 0);
    k.at(0, g + 2.4, 2.63, () => k.text(kind ? 'SACRIFICE' : 'VALOR', { size: 0.4 }));
    const t = g + 4.65;
    k.mat('gold', '#c79a3a');
    k.at(-0.4, t, -0.1, () => k.equestrian(4.6));
    // companion walking beside the horse
    k.at(0.95, t, 0.5, () => { k.figure(3.0, 'robe'); if (kind === 0) k.at(0.45, 1.8, 0.35, () => k.keep(() => { k.rotX(Math.PI / 2); k.lathe([[0.66, 0], [0.5, 0.13], [0.18, 0.2], [0, 0.22]], { seg: 16 }); })); else k.tube([[0.35, 2.0, 0.2], [0.5, 3.2, 0.1], [0.4, 3.9, 0]], 0.09, 6); });
    k.light(0, g, 4, { r: 10, s: 0.7 });
  });
}
function eagle(k, s, tint) {
  k.mat('granite', tint); k.push(); k.scale(s);
  k.ellipsoid(0.3, 0.55, 0.24, { seg: 12 }); k.ellipsoid(0.17, 0.2, 0.18, { y: 0.66, z: 0.05, seg: 10 }); k.limb([0.05, 0.68, 0.16], [0.24, 0.62, 0.22], 0.07, 0.02, 6);
  for (const h of [1, -1]) {
    // raised wing: overlapping feather bars fanning outwards
    const n = k.lod ? 3 : 6;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), x = h * (0.3 + 0.95 * t); k.limb([x * 0.55, 0.22 + 0.25 * t, 0], [x, 0.55 + 0.45 * t, -0.02], 0.14, 0.08, 6); k.limb([x, 0.55 + 0.45 * t, -0.02], [x * 1.04, -0.35 + 0.5 * t, -0.04], 0.1, 0.05, 6); }
    k.limb([h * 0.12, -0.4, 0.1], [h * 0.22, -0.72, 0.14], 0.09, 0.06, 6);
  }
  k.limb([0, -0.45, -0.05], [0, -0.95, -0.05], 0.2, 0.1, 8); k.pop();
}
