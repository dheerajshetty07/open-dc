// Francis Scott Key Bridge (1923): open-spandrel concrete arches from Rosslyn to M Street.
// Local x runs along the bridge towards Georgetown (0 = 250 m from the Virginia end), +z is downstream; y is NAVD88.
export const meta = { name: 'Francis Scott Key Bridge', x: -2990.7, z: -1466.6, y: 0, front: 110.2, glow: 0.14, lod: [220, 900],
  info: 'The oldest surviving road bridge over the Potomac here, five great concrete arches opened in 1923 between Georgetown and Rosslyn.' };

const HT = [23.59, 23.59, 23.61, 23.72, 23.89, 24.09, 24.31, 24.51, 24.73, 24.94, 25.11, 25.13, 25.04, 24.87, 24.65, 24.45, 24.27, 24.08, 23.87, 23.67, 23.42, 23.12, 22.81, 22.52, 22.24, 22.19];
const dyS = s => { const t = Math.max(0, Math.min(HT.length - 1.001, s / 20)), i = t | 0; return HT[i] + (HT[i + 1] - HT[i]) * (t - i); };
const dy = x => dyS(x + 250);
const CZ = 0.5, HW = 13.7;
const C = '#cbc3b0', C2 = '#bdb5a2', C3 = '#d6cfbe', CD = '#a49d8d';
// [from, to, springing, crown below deck] in metres from the Virginia end
const ARCHES = [[22, 66, 6, 3.4], [74, 130, 1.6, 4.2], [137, 193, 1.6, 4.2], [200, 256, 1.6, 4.2], [263, 319, 1.6, 4.2], [326, 382, 1.6, 4.2], [389, 418, 5, 5], [424, 454, 8, 4.5]];
const PIERS = [[70, 8], [133.5, 7], [196.5, 7], [259.5, 7], [322.5, 7], [385.5, 7]];

export function build(k) {
  const L = k.lod;
  const face = (sg, z, p) => { const q = p.map(([x, y]) => [x, y, CZ + sg * z]); if (sg < 0) q.reverse(); k.quad(...q); };
  const strip = (sg, a, b, z0, z1, ya, yb, up = true) => { const p = [[a, ya, CZ + sg * z1], [b, yb, CZ + sg * z1], [b, yb, CZ + sg * z0], [a, ya, CZ + sg * z0]]; if ((sg > 0) !== up) p.reverse(); k.quad(...p); };
  // ---- arches with open spandrels
  for (const [s0, s1, spring, drop] of ARCHES) {
    const x0 = s0 - 250, x1 = s1 - 250, mid = (x0 + x1) / 2, half = (x1 - x0) / 2, cr = dy(mid) - drop;
    const arc = x => spring + (cr - spring) * (1 - ((x - mid) / half) ** 2);
    const th = x => 1.5 + 1.3 * ((x - mid) / half) ** 2; // rib deepens towards the springing
    const top = x => Math.min(dy(x) - 1.45, arc(x) + th(x));
    const M = L === 0 ? 28 : L === 1 ? 16 : 8;
    for (let j = 0; j < M; j++) {
      const a = x0 + (x1 - x0) * j / M, b = x0 + (x1 - x0) * (j + 1) / M;
      for (const sg of [1, -1]) {
        k.mat('concrete', C); face(sg, HW - 0.35, [[a, arc(a)], [b, arc(b)], [b, top(b)], [a, top(a)]]);
        if (L === 2) { face(sg, HW - 0.7, [[a, top(a)], [b, top(b)], [b, dy(b) - 1.4], [a, dy(a) - 1.4]]); continue; }
        k.mat('concrete', C3); face(sg, HW - 0.22, [[a, top(a) - 0.35], [b, top(b) - 0.35], [b, top(b)], [a, top(a)]]); strip(sg, a, b, HW - 0.35, HW - 0.22, top(a) - 0.35, top(b) - 0.35, false); strip(sg, a, b, HW - 3.2, HW - 0.22, top(a), top(b));
        // inner face of the outer rib and the middle rib
        k.mat('concrete', C2); face(-sg, -(HW - 3.2), [[a, arc(a)], [b, arc(b)], [b, top(b)], [a, top(a)]]);
        strip(sg, a, b, HW - 3.2, HW - 0.35, arc(a), arc(b), false);
        face(sg, 2.0, [[a, arc(a)], [b, arc(b)], [b, top(b)], [a, top(a)]]); strip(sg, a, b, 0, 2.0, arc(a), arc(b), false); strip(sg, a, b, 0, 2.0, top(a), top(b));
      }
    }
    if (L === 2) continue;
    // spandrel posts joined by little round arches
    const n = Math.max(3, Math.round((x1 - x0) / 5.2)), bay = (x1 - x0) / n, pw = 0.85;
    for (let i = 0; i < n; i++) {
      const a = x0 + bay * i, b = a + bay, c = (a + b) / 2, r = (bay - pw) / 2;
      for (const sg of [1, -1]) {
        if (i > 0) { const lo = top(a) - 0.3, hi = dy(a) - 1.4; if (hi - lo > 0.3) { k.mat('concrete', C); for (const z of [HW - 1.05, 2.0 - 0.45]) k.box(pw, hi - lo, 0.9, a, lo, CZ + sg * z, 'ud'); k.mat('concrete', C3).box(pw + 0.3, 0.25, 0.2, a, hi - r - 0.2, CZ + sg * (HW - 0.55)); } }
        const hy = x => dy(x) - 1.4, spr = hy(c) - r - 0.35, K = L === 0 ? 8 : 4;
        const ay = x => { const t = (x - c) / r, curve = Math.abs(t) < 1 ? spr + r * Math.sqrt(1 - t * t) : spr; return Math.max(curve, Math.min(hy(x) - 0.2, top(x) - 0.1)); };
        const xs = [a]; for (let q = 0; q <= K; q++) xs.push(c - r * Math.cos(Math.PI * q / K)); xs.push(b);
        k.mat('concrete', C);
        for (let q = 0; q < xs.length - 1; q++) { const u = xs[q], v = xs[q + 1]; if (v - u < 0.01) continue; face(sg, HW - 0.6, [[u, ay(u)], [v, ay(v)], [v, hy(v)], [u, hy(u)]]); face(-sg, -(HW - 1.5), [[u, ay(u)], [v, ay(v)], [v, hy(v)], [u, hy(u)]]); strip(sg, u, v, HW - 1.5, HW - 0.6, ay(u), ay(v), false); }
      }
    }
  }
  // ---- solid ends
  for (const [s0, s1] of [[0, 22], [454, 476]]) for (const sg of [1, -1]) {
    k.mat('concrete', C2); const n = 4; for (let i = 0; i < n; i++) { const a = s0 - 250 + (s1 - s0) * i / n, b = s0 - 250 + (s1 - s0) * (i + 1) / n; face(sg, HW - 0.35, [[a, -1.5], [b, -1.5], [b, dy(b) - 1.4], [a, dy(a) - 1.4]]); }
  }
  for (const [s, dir] of [[0, -1], [22, 1], [454, -1], [476, 1]]) { const x = s - 250, p = [[x, -1.5, CZ + HW - 0.35], [x, -1.5, CZ - HW + 0.35], [x, dy(x) - 1.4, CZ - HW + 0.35], [x, dy(x) - 1.4, CZ + HW - 0.35]]; if (dir < 0) p.reverse(); k.mat('concrete', C2).quad(...p); }
  // ---- piers with pointed cutwaters
  for (const [s, w] of PIERS) {
    const x = s - 250, y = dy(x);
    k.mat('concrete', C).box(w, y - 1.4 + 1.5, 2 * (HW - 0.1), x, -1.5, CZ, 'd');
    for (const sg of [1, -1]) k.at(x, 0, CZ + sg * (HW - 0.1), sg > 0 ? 0 : Math.PI, () => {
      const h = w / 2 + 0.5;
      k.mat('concrete', CD).prism([[-h, 0], [-h, 1.2], [0, 5.2], [h, 1.2], [h, 0]], -1.5, 4.2);
      if (L === 2) return;
      k.mat('concrete', C2).prism([[-h - 0.2, 0], [-h - 0.2, 1.3], [0, 5.45], [h + 0.2, 1.3], [h + 0.2, 0]], 4.2, 4.7);
      k.mat('concrete', C3).box(w - 2.2, y - 1.4 - 4.7, 0.5, 0, 4.7, 0.25);
      k.box(w - 1.4, 0.45, 0.85, 0, y - 6.4, 0.35); k.box(w - 1.4, 0.4, 0.85, 0, y - 2.0, 0.35);
      k.mat('concrete', CD).box(w - 3.6, 3.4, 0.08, 0, y - 5.6, 0.53);
    });
  }
  // ---- fascia, balustrade, lamps
  const step = L === 2 ? 40 : 10;
  for (const sg of [1, -1]) {
    for (let s = 0; s < 476; s += step) {
      const a = s - 250, b = Math.min(476, s + step) - 250;
      k.mat('concrete', C3); face(sg, HW + 0.35, [[a, dy(a) - 0.55], [b, dy(b) - 0.55], [b, dy(b) + 0.06], [a, dy(a) + 0.06]]); strip(sg, a, b, HW - 0.45, HW + 0.35, dy(a) + 0.06, dy(b) + 0.06); strip(sg, a, b, HW - 0.1, HW + 0.35, dy(a) - 0.55, dy(b) - 0.55, false);
      k.mat('concrete', C); face(sg, HW - 0.1, [[a, dy(a) - 1.45], [b, dy(b) - 1.45], [b, dy(b) - 0.55], [a, dy(a) - 0.55]]); strip(sg, a, b, HW - 1.5, HW - 0.1, dy(a) - 1.45, dy(b) - 1.45, false);
      // rail
      for (const [h0, h1, z0, z1] of L === 2 ? [[0.06, 1.05, HW - 0.4, HW - 0.1]] : [[0.06, 0.24, HW - 0.42, HW - 0.05], [0.92, 1.1, HW - 0.46, HW]]) {
        face(sg, z1, [[a, dy(a) + h0], [b, dy(b) + h0], [b, dy(b) + h1], [a, dy(a) + h1]]); face(-sg, -z0, [[a, dy(a) + h0], [b, dy(b) + h0], [b, dy(b) + h1], [a, dy(a) + h1]]); strip(sg, a, b, z0, z1, dy(a) + h1, dy(b) + h1); strip(sg, a, b, z0, z1, dy(a) + h0, dy(b) + h0, false);
      }
      if (L === 0) for (let x = a + 0.4; x < b; x += 0.5) { k.mat('concrete', C3).box(0.2, 0.7, 0.2, x, dy(x) + 0.23, CZ + sg * (HW - 0.23), 'ud'); }
      if (L === 1) k.box(b - a, 0.7, 0.12, (a + b) / 2, dy((a + b) / 2) + 0.23, CZ + sg * (HW - 0.23), 'udlr');
    }
    if (L === 2) continue;
    for (let s = 1; s < 476; s += 5) { const x = s - 250; k.mat('concrete', C3).box(0.55, 1.2, 0.55, x, dy(x) + 0.04, CZ + sg * (HW - 0.23)); }
    for (let s = 39; s < 470; s += 31.5) {
      const x = s - 250, y = dy(x), z = CZ + sg * (HW - 0.23);
      k.mat('iron', '#25302c').at(x, y + 1.2, z, () => { k.cylinder(0.17, 0.5, { seg: 8 }); k.cylinder(0.08, 3.6, { seg: 8, r2: 0.06, y: 0.5 }); k.mat('emissive', '#ffe8bf').glow(0.9).ellipsoid(0.26, 0.36, 0.26, { y: 4.4, seg: 10 }); k.glow(0.14); k.mat('iron', '#25302c').ellipsoid(0.17, 0.12, 0.17, { y: 4.8, seg: 8 }); });
      k.light(x, y, CZ + sg * (HW - 2.5), { r: 13, s: 0.8 });
    }
  }
  // ---- deck: soffit everywhere, roadway only where the ground model has none (the Virginia bank)
  for (let s = 0; s < 476; s += 14) { const a = s - 250, b = Math.min(476, s + 14) - 250; k.mat('concrete', CD); strip(1, a, b, -(HW - 0.4), HW - 0.4, dy(a) - 1.4, dy(b) - 1.4, false); }
  for (let s = 0; s < 62; s += 6.2) {
    const a = s - 250, b = s + 6.2 - 250;
    k.mat('asphalt'); strip(1, a, b, -9.6, 9.6, dy(a) - 0.02, dy(b) - 0.02);
    for (const sg of [1, -1]) { k.mat('sidewalk'); strip(sg, a, b, 9.6, HW - 0.4, dy(a) + 0.1, dy(b) + 0.1); face(-sg, -9.6, [[a, dy(a) - 0.02], [b, dy(b) - 0.02], [b, dy(b) + 0.1], [a, dy(a) + 0.1]]); }
    if (L < 2) { k.mat('lineYellow'); strip(1, a, b, -0.25, -0.1, dy(a) + 0.01, dy(b) + 0.01); strip(1, a, b, 0.1, 0.25, dy(a) + 0.01, dy(b) + 0.01); }
  }
}
