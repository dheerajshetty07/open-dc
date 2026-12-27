// Healy Hall, Georgetown University (1877-1879, Smithmeyer & Pelz): dark Potomac gneiss, pale stone bands, slate roofs, the clock tower and spire.
// Front faces east. Local +x is towards the north pavilion.
export const meta = { name: 'Healy Hall, Georgetown University', x: -3244.3, z: -1984.7, front: 90, glow: 0.2, replaces: ['b38170', 'b39321', 'b38153', 'b38154'], lod: [260, 900],
  clear: [[-58, 11], [41, 11], [41, -40], [-58, -40]], info: 'Georgetown’s Flemish Romanesque landmark, whose clock-tower spire rises about 200 feet above the hilltop.' };
const WALL = '#5f5b55', WALL2 = '#6d685f', TRIM = '#bcb19b', SLATE = '#454c57', EAVE = 18.8;
const FLOORS = [[1.0, 2.5, 'seg'], [5.0, 2.9, false], [9.5, 3.0, true], [14.1, 3.0, true]];

export function build(k) {
  const L = k.lod;
  const win = (x, y, w, h, arch) => ({ x, y, w, h, arch, reveal: 0.3, mull: [2, 3], frame: { mat: 'paint', tint: '#d5cfc0', w: 0.07 } });
  // paired windows, one pair per bay
  const bays = (l, n, floors = FLOORS) => { const o = [], s = l / n; for (let i = 0; i < n; i++) { const c = -l / 2 + s * (i + 0.5); for (const [y, h, arch] of floors) { if (L === 2) o.push(win(c, y, 1.7, h, false)); else for (const d of [-0.52, 0.52]) o.push(win(c + d, y, 0.82, h, arch)); } } return o; };
  const facade = (l, h, o) => { if (L === 2) o = o.filter((_, i) => i % 4 === 0); k.mat('granite', WALL).wall(l, h, o, { t: 0.5 }); if (L === 2) return; k.trims(o, { mat: 'limestone', tint: TRIM, w: L ? 0 : 0.11, d: 0.09, sill: true });
    k.mat('limestone', TRIM); for (const y of [4.3, 8.7, 13.3, 17.9]) if (y < h) k.box(l, 0.26, 0.14, 0, y, 0.07, 'b'); k.mat('granite', WALL2).box(l, 0.9, 0.25, 0, 0, 0.1, 'b'); k.box(l, 1.6, 0.4, 0, -1.6, -0.2, 'b');
    k.mat('limestone', TRIM).box(l + 0.2, 0.5, 0.45, 0, h - 0.4, 0.18); if (L === 0) for (let x = -l / 2 + 0.3; x < l / 2; x += 0.55) k.box(0.2, 0.32, 0.28, x, h - 0.72, 0.14, 'bu'); };
  const cross = (x, y, z, h = 1.4) => { if (L === 2) return; k.mat('iron').box(0.09, h, 0.09, x, y, z); k.box(h * 0.5, 0.09, 0.09, x, y + h * 0.65, z); };
  const spire = (r, h, seg = 8) => { k.mat('slate', SLATE).lathe([[r * 1.14, 0], [r * 0.96, h * 0.07], [r * 0.5, h * 0.5], [0.08, h]], { seg, smooth: false }); k.mat('copper', '#6a7a70').ellipsoid(0.16, 0.2, 0.16, { y: h + 0.1, seg: 8 }); cross(0, h, 0, Math.min(1.6, h * 0.16)); };
  const turret = (x, z, r, top, sh) => k.at(x, 0, z, () => {
    if (L === 2) { k.mat('granite', WALL2).lathe([[r, -1.5], [r, top]], { seg: 8, smooth: false }); k.at(0, top, 0, () => k.mat('slate', SLATE).lathe([[r * 1.2, 0], [0, sh]], { seg: 8 })); return; }
    k.mat('granite', WALL2).lathe([[r, -1.5], [r, top]], { seg: 8, smooth: false });
    k.mat('limestone', TRIM); for (const y of [4.4, 8.8, 13.4, 18.0, top - 0.45]) if (y < top) k.lathe([[r, y], [r + 0.16, y + 0.05], [r + 0.16, y + 0.3], [r, y + 0.35]], { seg: 8, smooth: false });
    if (L < 2) k.ring(4, r - 0.04, () => { for (const y of [10.2, 15, top - 3]) { k.mat('glass').box(0.34, 1.5, 0.1, 0, y, 0.02); } }, { start: Math.PI / 8 });
    k.at(0, top, 0, () => spire(r * 1.08, sh));
  });
  // a steep gabled dormer sitting on a roof that rises 'rise' over 'run' from the eave line z=0
  const dormer = (x, y, z) => { if (L === 2) return; k.at(x, y, z, () => { k.mat('limestone', TRIM).wall(1.35, 1.6, [{ x: 0, y: 0.2, w: 0.7, h: 1.15, arch: true, reveal: 0.1 }], { t: 0.1 }); k.tri([-0.68, 1.6, 0], [0.68, 1.6, 0], [0, 2.5, 0]);
    k.mat('slate', '#39404a'); for (const s of [1, -1]) { let p = [[s * 0.82, 1.5, 0.12], [s * 0.82, 1.5, -1.6], [0, 2.62, -1.6], [0, 2.62, 0.12]]; if (s < 0) p.reverse(); k.quad(...p); p = [[s * 0.68, 0, 0], [s * 0.68, 0, -0.9], [s * 0.68, 1.6, -1.6], [s * 0.68, 1.6, 0]]; if (s < 0) p.reverse(); k.mat('slate', '#525a66').quad(...p); k.mat('slate', '#39404a'); } cross(0, 2.55, 0, 0.6); }); };

  // ---- the long central range, front wall at z=0.6, back at z=-14.2
  const ZF = 0.6, ZB = -14.2;
  for (const [a, b] of [[-37, -12.6], [-5.4, 19.2]]) {
    const l = b - a, c = (a + b) / 2;
    k.at(c, 0, ZF, () => facade(l, EAVE, bays(l, 8)));
    for (let i = 0; i < 8; i++) { const x = a + l / 8 * (i + 0.5); dormer(x, EAVE + 0.5, ZF - 0.5); if (i % 2 === 0) { k.at(x + l / 16, 0, 0, () => dormerSmall(k, ZF)); } }
  }
  k.at(-9, 0, ZB, Math.PI, () => facade(56.4, EAVE, bays(56.4, 16)));
  // steep slate roof with iron cresting
  const RZ = (ZF + ZB) / 2, RH = 27.6;
  k.mat('slate', SLATE); k.quad([-37, EAVE, ZF + 0.35], [19.2, EAVE, ZF + 0.35], [19.2, RH, RZ + 0.6], [-37, RH, RZ + 0.6]); k.quad([19.2, EAVE, ZB - 0.35], [-37, EAVE, ZB - 0.35], [-37, RH, RZ - 0.6], [19.2, RH, RZ - 0.6]); k.quad([-37, RH, RZ + 0.6], [19.2, RH, RZ + 0.6], [19.2, RH, RZ - 0.6], [-37, RH, RZ - 0.6]);
  if (L === 0) { k.mat('iron'); for (let x = -36.5; x < 19; x += 0.6) k.box(0.07, 0.6, 0.07, x, RH, RZ + 0.55, 'ud'); k.box(56, 0.07, 0.07, -9, RH + 0.45, RZ + 0.55); }
  for (const x of [-29, -19, 2, 12]) { k.mat('brick', '#6e4538').box(1.0, 4.4, 1.6, x, 25, RZ - 1.6); k.mat('limestone', TRIM).box(1.2, 0.3, 1.8, x, 29.4, RZ - 1.6); }

  // ---- pavilions
  const pavilion = (x0, x1, zf, zb, eave, ridge, north) => {
    const w = x1 - x0, d = zf - zb, cx = (x0 + x1) / 2, cz = (zf + zb) / 2;
    const tall = [[1.0, 2.6, 'seg'], [5.2, 2.9, true]];
    const front = bays(w - 3.4, north ? 3 : 3, tall);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * (w - 4.6) / 4; front.push(win(x, 10.0, north ? 1.9 : 1.3, north ? 7.4 : 3.2, true)); if (!north) front.push(win(x, 14.6, 1.3, 3.0, true)); }
    front.push(win(-1.1, eave - 3.6, 1.0, 2.4, true), win(1.1, eave - 3.6, 1.0, 2.4, true));
    k.at(cx, 0, zf, () => facade(w, eave, front));
    k.at(x1, 0, cz, Math.PI / 2, () => facade(d, eave, bays(d, Math.round(d / 4))));
    k.at(x0, 0, cz, -Math.PI / 2, () => facade(d, eave, bays(d, Math.round(d / 4))));
    k.at(cx, 0, zb, Math.PI, () => facade(w, eave, bays(w, Math.round(w / 4))));
    k.mat('slate', SLATE).at(cx, eave, cz, () => { k.mat('slate', SLATE).hip(w, d, ridge - eave, { over: 0.35, run: Math.min(w, d) / 2 - 0.7 }); });
    if (L === 0) { const run = Math.min(w, d) / 2 - 0.7, hz = d / 2 + 0.35 - run, hx = w / 2 + 0.35 - run; k.mat('iron'); k.at(cx, ridge, cz, () => { for (let x = -hx; x <= hx; x += 0.55) for (const z of [hz, -hz]) k.box(0.07, 0.7, 0.07, x, 0, z, 'ud'); for (let z = -hz; z <= hz; z += 0.55) for (const x of [hx, -hx]) k.box(0.07, 0.7, 0.07, x, 0, z, 'ud'); }); }
    // great front gable breaking the eaves
    const gw = w * 0.46;
    k.at(cx, eave, zf + 0.05, () => {
      k.mat('granite', WALL).wall(gw, 3.6, [win(-1.5, 0.5, 0.9, 2.2, true), win(0, 0.5, 0.9, 2.5, true), win(1.5, 0.5, 0.9, 2.2, true)], { t: 0.5, ends: true });
      k.tri([-gw / 2, 3.6, 0], [gw / 2, 3.6, 0], [0, 7.4, 0]); k.tri([gw / 2, 3.6, -0.5], [-gw / 2, 3.6, -0.5], [0, 7.4, -0.5]);
      k.mat('limestone', TRIM); for (const s of [1, -1]) k.tube([[s * (gw / 2 + 0.1), 3.6, -0.2], [0, 7.55, -0.2]], 0.28, 6); k.box(gw + 0.4, 0.3, 0.4, 0, 3.45, 0.05);
      k.mat('slate', '#39404a'); for (const s of [1, -1]) { const p = [[s * gw / 2, 3.6, -0.4], [s * gw / 2, 3.6, -6], [0, 7.4, -6], [0, 7.4, -0.4]]; if (s < 0) p.reverse(); k.quad(...p); }
      k.mat('limestone', TRIM).at(0, 4.9, 0.04, () => k.keep(() => { k.rotX(Math.PI / 2); k.lathe([[0.7, 0], [0.62, 0.14], [0.45, 0.1], [0, 0.1]], { seg: 20 }); }));
      cross(0, 7.6, -0.2);
    });
    for (const x of [x0 + 0.3, x1 - 0.3]) turret(x, zf - 0.1, 1.5, eave + 3.2, 6.6);
    for (const x of [x0 + 0.4, x1 - 0.4]) turret(x, zb + 0.4, 1.1, eave + 1.8, 4.4);
    dormer(cx - w * 0.33, eave + 0.3, zf - 0.6); dormer(cx + w * 0.33, eave + 0.3, zf - 0.6);
  };
  pavilion(19.2, 38.8, 4.7, -22.4, 22.6, 32.5, true);
  pavilion(-54.0, -37.0, 4.6, -10, 21.0, 30.8, false);
  // south-west tower with its own spire
  turret(-52.5, -14.6, 2.7, 27.5, 11.5);
  k.at(-46, 0, -12, () => { k.mat('granite', WALL).box(12.8, 19.3, 5.2, 0, -1.5, 0, 'd'); k.mat('slate', SLATE).at(0, 17.8, 0, () => k.hip(12.8, 5.2, 4)); });
  // rear west wing
  { const x0 = -45.6, x1 = -30, z0 = -38, z1 = -15, w = x1 - x0, d = z1 - z0;
    k.at((x0 + x1) / 2, 0, z0, Math.PI, () => facade(w, 17.5, bays(w, 4))); k.at(x1, 0, (z0 + z1) / 2, Math.PI / 2, () => facade(d, 17.5, bays(d, 6))); k.at(x0, 0, (z0 + z1) / 2, -Math.PI / 2, () => facade(d, 17.5, bays(d, 6)));
    k.mat('slate', SLATE).at((x0 + x1) / 2, 17.5, (z0 + z1) / 2, () => k.gable(w, d, 6.2, 0.3)); }

  // ---- entrance porches: the carriage porch of the north pavilion and the central door
  const porch = (x, z, w, h) => k.at(x, 0, z, () => {
    k.mat('granite', WALL2).wall(w, h, [{ x: 0, y: 0, w: w * 0.5, h: h - 0.9, arch: true, fill: 'void', reveal: 0.6 }], { t: 0.6, ends: true, back: true });
    for (const s of [1, -1]) k.at(s * (w / 2 - 0.3), 0, -1.6, () => k.mat('granite', WALL2).box(0.6, h, 3.2, 0, 0, 0));
    k.mat('limestone', TRIM).box(w + 0.3, 0.3, 3.9, 0, h, -1.55);
    k.mat('limestone', TRIM).tri([-w * 0.36, h + 0.3, 0.2], [w * 0.36, h + 0.3, 0.2], [0, h + 2.4, 0.2]); k.tri([w * 0.36, h + 0.3, 0.19], [-w * 0.36, h + 0.3, 0.19], [0, h + 2.4, 0.19]); cross(0, h + 2.3, 0.2, 1.1);
    if (L < 2) for (const s of [1, -1]) { k.at(s * w * 0.3, 0.2, 0.25, () => k.mat('limestone', TRIM).column({ h: h - 2.4, r: 0.22, order: 'corinthian' })); k.mat('limestone', TRIM).at(s * (w / 2 - 0.3), h + 0.3, -0.1, () => k.lathe([[0.3, 0], [0.22, 0.9], [0.38, 1.0], [0, 2.2]], { seg: 8 })); }
    k.light(0, 2.5, 1.5, { r: 8, s: 0.7 });
  });
  porch(28.5, 8.6, 8.6, 6.2);
  k.at(28.5, 0, 4.75, () => k.mat('wood', '#3a2a1c').box(2.6, 3.8, 0.12, 0, 0, 0));

  // ---- clock tower
  k.at(-9, 0, -2.8, () => {
    const w = 7.2, h1 = 33.5;
    k.sides(w, w, (i, l) => {
      const o = i === 0 ? [{ x: 0, y: 0.05, w: 2.6, h: 4.3, arch: true, fill: 'door', reveal: 0.6 }, win(-0.8, 5.6, 1.0, 2.6, true), win(0.8, 5.6, 1.0, 2.6, true), win(0, 10, 2.4, 3.4, true), win(0, 15, 2.4, 3.2, true)] : [];
      o.push(win(-0.9, 22.4, 1.0, 3, true), win(0.9, 22.4, 1.0, 3, true), win(-1.6, 28, 0.8, 3.2, true), win(0, 28, 0.8, 3.6, true), win(1.6, 28, 0.8, 3.2, true));
      facade(l, h1, o);
      // clock stage with gablet
      
      k.at(0, h1, -0.25, () => { k.mat('granite', WALL2).wall(l - 0.5, 6, [], { t: 0.4 });
        k.at(0, 3, 0.02, () => { k.mat('limestone', TRIM).keep(() => { k.rotX(Math.PI / 2); k.lathe([[2.05, 0], [1.95, 0.2], [1.65, 0.16], [0, 0.16]], { seg: 28 }); }); k.mat('paint', '#ece5cf').glow(0.8).keep(() => { k.rotX(Math.PI / 2); k.lathe([[1.6, 0.18], [0, 0.18]], { seg: 28 }); }); k.glow(0.2);
          if (L < 2) { k.mat('paint', '#26221c'); for (let j = 0; j < 12; j++) k.keep(() => { k.push().rotZ(j * Math.PI / 6); k.box(0.13, 0.32, 0.03, 0, 1.18, 0.2); k.pop(); }); k.push().rotZ(Math.PI / 3); k.box(0.22, 1.0, 0.03, 0, -0.1, 0.22); k.pop(); k.push().rotZ(-Math.PI / 3); k.box(0.15, 1.45, 0.03, 0, -0.1, 0.24); k.pop(); } });
        k.mat('limestone', TRIM).box(l - 0.2, 0.4, 0.4, 0, 6, 0.05); });
    });
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      // corner buttresses and pinnacles
      k.mat('granite', WALL2).box(1.15, h1, 1.15, sx * (w / 2 - 0.25), 0, sz * (w / 2 - 0.25), 'd');
      k.mat('limestone', TRIM).box(1.35, 0.35, 1.35, sx * (w / 2 - 0.25), h1, sz * (w / 2 - 0.25));
      k.at(sx * (w / 2 - 0.35), h1 + 0.3, sz * (w / 2 - 0.35), () => { k.mat('granite', WALL2).lathe([[0.62, 0], [0.62, 6.6]], { seg: 8, smooth: false }); k.at(0, 6.6, 0, () => spire(0.7, 4.2)); });
    }
    // belfry: open arches around a dark core
    const y2 = h1 + 6.4, bw = 5.0;
    k.mat('limestone', TRIM).box(w - 0.4, 0.5, w - 0.4, 0, h1 + 6, 0);
    k.mat('paint', '#17181a').box(bw - 1.6, 4.8, bw - 1.6, 0, y2, 0);
    k.sides(bw, bw, (i, l) => { k.at(0, y2, 0, () => { k.mat('granite', WALL).wall(l, 4.8, [-1.3, 0, 1.3].map(x => ({ x, y: 0.6, w: 0.95, h: 3.4, arch: true, fill: 'void', reveal: 0.35 })), { t: 0.35, back: true }); k.mat('limestone', TRIM).box(l + 0.3, 0.35, 0.4, 0, 4.8, 0);
      // steep gablet at the foot of the spire
      k.mat('granite', WALL2).tri([-1.6, 5.1, 0.06], [1.6, 5.1, 0.06], [0, 8.4, 0.06]); k.tri([1.6, 5.1, -0.1], [-1.6, 5.1, -0.1], [0, 8.4, -0.1]); k.mat('limestone', TRIM); for (const s of [1, -1]) k.tube([[s * 1.68, 5.1, 0], [0, 8.55, 0]], 0.13, 5); k.mat('glass').box(0.6, 1.4, 0.06, 0, 5.6, 0.08); cross(0, 8.5, 0, 0.8); }); });
    for (const sx of [1, -1]) for (const sz of [1, -1]) k.at(sx * 2.5, y2, sz * 2.5, () => { k.mat('granite', WALL2).lathe([[0.42, 0], [0.42, 6]], { seg: 8, smooth: false }); k.at(0, 6, 0, () => spire(0.48, 2.8)); });
    k.at(0, y2 + 5.1, 0, () => spire(2.75, 61.6 - y2 - 5.1));
    k.light(0, 0, 7, { r: 14, s: 0.8 });
  });
  // ---- John Carroll, seated in bronze before the north pavilion
  k.at(28.3, 0, 34.2, () => { k.mat('granite', '#8d8881').box(3.0, 1.6, 3.2, 0, -1.5, 0); k.box(2.2, 2.4, 2.4, 0, 0, 0); k.mat('limestone', TRIM).box(2.6, 0.3, 2.8, 0, 2.4, 0); k.mat('bronze', '#3d4a3e').at(0, 2.7, 0, () => { k.box(1.0, 0.95, 0.9, 0, 0, -0.3); k.figure(2.9, 'seated'); }); });
}
// low row of little roof vents between the larger dormers
function dormerSmall(k, zf) {
  if (k.lod) return; const y = 23.4, z = zf - 0.35 - (y - 18.8) / 8.8 * 6.9;
  k.at(0, y, z + 0.45, () => { k.mat('limestone', '#a69c88').box(0.6, 0.7, 0.5, 0, -0.1, -0.25); k.mat('slate', '#39404a'); k.tri([-0.42, 0.6, 0.02], [0.42, 0.6, 0.02], [0, 1.15, 0.02]); for (const s of [1, -1]) { const p = [[s * 0.42, 0.6, 0.02], [s * 0.42, 0.6, -0.8], [0, 1.15, -0.8], [0, 1.15, 0.02]]; if (s < 0) p.reverse(); k.quad(...p); } });
}
