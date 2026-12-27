import { Kit } from '../src/kit/kit.mjs';

export const meta = {
  name: 'Ulysses S. Grant Memorial', x: 1936.7, z: -30.3, front: 270, replaces: ['b1844', 'b1948', 'b1949'], glow: 0.5, lod: [150, 650],
  clear: [[-46, -16], [46, -16], [46, 20], [-46, 20]],
  info: 'Henry Merwin Shrady’s memorial (1902-1924): General Grant on his horse Cincinnati, four lions, and the Cavalry and Artillery groups facing the Capitol Reflecting Pool.',
};

const BRONZE = '#4a5a4c', GREEN = '#587062', DARK = '#43473a', STONE = '#e3e0d6';

// horse facing +z, hooves at y = 0, withers about 1.6 * s
function horse(k, s, { pose = 'stand', neck = 0, rider = 'none', hat = true } = {}) {
  const seg = k.lod ? 7 : 10;
  if (k.lod) { k.at(0, 0, 0, 0, () => { // distant horse
    k.scale(s); k.limb([0, 1.3, -0.5], [0, 1.3, 0.45], 0.34, 0.34, 6); k.limb([0, 1.4, 0.55], [0, 2.05, 1.0], 0.22, 0.12, 5); k.limb([0, 2.05, 1.0], [0, 1.75, 1.35], 0.13, 0.08, 5);
    const g = pose === 'gallop' ? 0.6 : 0.05; for (const [x, z, d] of [[0.18, 0.48, g], [-0.18, 0.5, g * 0.4], [0.19, -0.55, -g], [-0.19, -0.5, -g * 0.2]]) if (k.lod === 1) k.limb([x, 1.15, z], [x, 0.04, z + d], 0.09, 0.05, 5); else k.box(0.12, 1.1, 0.12, x, 0, z, 'ud');
    if (rider !== 'none') { k.limb([0, 1.65, 0], [0, 2.3, 0], 0.2, 0.2, 5); if (k.lod === 1) k.limb([0, 2.55, 0], [0, 2.65, 0], 0.13, 0.13, 5); }
  }); return; }
  k.at(0, 0, 0, 0, () => {
    k.scale(s);
    const rear = pose === 'rear', gal = pose === 'gallop';
    k.push();
    if (rear) k.move(0, 0.05, -0.55).rotX(-0.55).move(0, 0, 0.55);
    // barrel, chest, croup
    k.limb([0, 1.28, -0.42], [0, 1.3, 0.38], 0.34, 0.33, seg + 2);
    k.ellipsoid(0.33, 0.37, 0.38, { y: 1.29, z: 0.42, seg });
    k.ellipsoid(0.35, 0.36, 0.4, { y: 1.34, z: -0.48, seg });
    // neck and head
    const nz = neck * 0.25;
    k.limb([0, 1.4, 0.58], [0, 2.0, 0.95 + nz], 0.23, 0.13, seg);
    k.limb([0, 2.05, 0.95 + nz], [0, 1.72 - neck * 0.1, 1.32 + nz], 0.14, 0.075, seg);
    if (k.lod < 2) {
      for (const e of [1, -1]) k.limb([e * 0.07, 2.14, 0.93 + nz], [e * 0.09, 2.3, 0.9 + nz], 0.035, 0.012, 5);
      for (let i = 0; i < 6; i++) { const t = i / 5; k.limb([0, 1.62 + 0.55 * t, 0.5 + (0.38 + nz) * t], [0.1, 1.45 + 0.55 * t, 0.45 + (0.32 + nz) * t], 0.06, 0.02, 5); }
    }
    // tail
    k.limb([0, 1.5, -0.82], [0, 1.25, -1.12 - (gal ? 0.25 : 0)], 0.09, 0.12, seg);
    k.limb([0, 1.25, -1.12 - (gal ? 0.25 : 0)], [0, gal ? 0.95 : 0.55, -1.15 - (gal ? 0.55 : 0)], 0.12, 0.04, seg);
    if (rider !== 'none') {
      k.at(0, 1.0, -0.02, 0, () => {
        for (const e of [1, -1]) { k.limb([e * 0.2, 0.68, 0], [e * 0.4, 0.4, 0.28], 0.11, 0.085, 7); k.limb([e * 0.4, 0.4, 0.28], [e * 0.4, -0.08, 0.2], 0.08, 0.06, 7); k.limb([e * 0.4, -0.1, 0.2], [e * 0.4, -0.12, 0.36], 0.055, 0.05, 6); }
        const lean = rider === 'charge' ? 0.3 : 0;
        k.limb([0, 0.72, 0], [0, 1.28, lean], 0.18, 0.21, seg);
        k.limb([-0.14, 1.28, lean], [0.14, 1.28, lean], 0.12, 0.12, 7);
        if (rider === 'grant') { // greatcoat falling over the saddle
          k.limb([0, 1.15, -0.06], [0, 0.6, -0.32], 0.2, 0.3, seg);
        }
        k.limb([0.24, 1.3, lean], [0.31, 1.0, 0.1 + lean], 0.075, 0.06, 7);
        k.limb([0.31, 1.0, 0.1 + lean], [0.12, 0.9, 0.38 + lean], 0.06, 0.045, 7);
        if (rider === 'charge') { k.limb([-0.24, 1.3, lean], [-0.45, 1.55, lean + 0.1], 0.075, 0.06, 7); k.limb([-0.45, 1.55, lean + 0.1], [-0.4, 1.9, lean + 0.25], 0.06, 0.045, 7); k.limb([-0.4, 1.9, lean + 0.25], [-0.3, 2.3, lean + 0.9], 0.02, 0.012, 5); }
        else { k.limb([-0.24, 1.3, lean], [-0.31, 1.0, 0.1], 0.075, 0.06, 7); k.limb([-0.31, 1.0, 0.1], [-0.12, 0.9, 0.38], 0.06, 0.045, 7); }
        k.ellipsoid(0.105, 0.135, 0.115, { y: 1.62, z: lean * 1.1 + 0.02, seg: 9 });
        if (hat) k.at(0, 1.68, lean * 1.1, 0, () => k.lathe([[0.23, 0], [0.23, 0.02], [0.12, 0.03], [0.11, 0.13], [0, 0.16]], { seg: 14 }));
        // reins
        if (k.lod === 0) for (const e of [1, -1]) k.limb([e * 0.1, 0.92, 0.4 + lean], [e * 0.08, 0.8, 1.3 + nz], 0.008, 0.008, 4);
      });
    }
    // legs: [side, hip z, knee dz, knee y, hoof dz, hoof y]
    const legs = gal
      ? [[0.18, 0.45, 0.42, 0.85, 0.82, 0.5], [-0.18, 0.5, 0.25, 0.65, 0.1, 0.18], [0.19, -0.55, -0.35, 0.72, -0.75, 0.35], [-0.19, -0.5, 0.18, 0.62, -0.05, 0.05]]
      : rear ? [[0.18, 0.48, 0.45, 0.95, 0.3, 0.55], [-0.18, 0.5, 0.4, 0.8, 0.55, 0.35], [0.19, -0.55, 0.12, 0.7, -0.05, 0.12], [-0.19, -0.52, 0.25, 0.68, 0.08, 0.1]]
        : [[0.18, 0.48, 0.02, 0.66, 0.02, 0.06], [-0.18, 0.5, 0.3, 0.85, 0.16, 0.42], [0.19, -0.55, -0.1, 0.68, -0.04, 0.06], [-0.19, -0.5, -0.06, 0.68, 0.02, 0.06]];
    for (const [x, z, kz, ky, hz, hy] of legs) {
      k.limb([x, 1.2, z], [x, ky, z + kz], 0.14, 0.07, seg);
      k.limb([x, ky, z + kz], [x, hy + 0.06, z + hz], 0.062, 0.048, 7);
      k.limb([x, hy + 0.08, z + hz + 0.01], [x, hy, z + hz + 0.05], 0.058, 0.08, 7);
    }
    k.pop();
  });
}

// couchant lion facing +z
function lion(k) {
  if (k.lod === 2) { k.box(0.9, 0.8, 2, 0, 0, -0.2); k.box(0.7, 0.9, 0.6, 0, 0.6, 0.6); return; }
  k.limb([0, 0.5, -0.9], [0, 0.72, 0.25], 0.42, 0.45, 12);
  k.ellipsoid(0.52, 0.55, 0.55, { y: 0.8, z: 0.35, seg: 12 });           // mane
  k.ellipsoid(0.46, 0.5, 0.36, { y: 1.05, z: 0.55, seg: 12 });
  k.ellipsoid(0.27, 0.3, 0.27, { y: 1.28, z: 0.78, seg: 12 });           // head
  k.ellipsoid(0.16, 0.13, 0.17, { y: 1.17, z: 1.02, seg: 8 });           // muzzle
  for (const e of [1, -1]) {
    k.ellipsoid(0.08, 0.1, 0.06, { x: e * 0.2, y: 1.54, z: 0.74, seg: 6 });
    k.limb([e * 0.32, 0.45, 0.45], [e * 0.3, 0.14, 1.35], 0.17, 0.12, 8);  // forepaws
    k.ellipsoid(0.3, 0.38, 0.5, { x: e * 0.32, y: 0.42, z: -0.7, seg: 10 }); // haunch
    k.limb([e * 0.45, 0.14, -0.75], [e * 0.45, 0.12, -0.05], 0.13, 0.11, 8);
  }
  k.tube([[0.1, 0.35, -1.25], [0.55, 0.12, -1.2], [0.68, 0.1, -0.4]], 0.07, 6);
}

function soldier(k, x, z, ry, h = 1.9, pose = 'stand') {
  if (k.lod === 2) return;
  k.at(x, 0, z, ry, () => { k.figure(h, pose); if (k.lod < 2) k.at(0, h * 0.985, 0, 0, () => k.lathe([[0.16, -0.05], [0.12, 0.02], [0.1, 0.1], [0, 0.11]], { seg: 10 })); });
}

function wheel(k, r) { // spoked wheel in the yz plane
  if (k.lod === 2) return;
  const n = 14;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; k.limb([0, r + r * Math.sin(a), r * Math.cos(a)], [0, r + r * Math.sin(b), r * Math.cos(b)], 0.07, 0.07, 6); if (k.lod < 2) k.limb([0, r, 0], [0, r + r * Math.sin(a), r * Math.cos(a)], 0.035, 0.035, 5); }
  k.limb([-0.14, r, 0], [0.14, r, 0], 0.12, 0.12, 8);
}

export function build(k) {
  // ---------- marble platform and steps
  const end = (s) => { const p = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; p.push([s * (32 + 10 * Math.cos(a)), s * 10 * Math.sin(a) + 1]); } return p; };
  const plat = [...end(1), ...end(-1)];
  k.mat('marble', STONE);
  k.prism(plat, -2.8, -0.55, { top: false });
  k.stepsAround(plat.map(([x, z]) => [x, z]), 1, 0.01, 0.01, { top: false });
  // perimeter steps: four risers from -0.55 up to 0.2
  k.at(0, -0.55, 0, () => k.stepsAround(plat, 5, 0.15, 0.36));
  // broad steps to the pool in front
  k.at(0, -2.35, 11, () => k.steps(56, 12, 0.15, 0.36));
  k.at(0, -2.4, 17, () => { k.mat('granite', '#cfc6b4'); k.box(60, 0.35, 4.2, 0, -0.2, 0.2); });
  // red-brown paving strips on the terrace, as in the aerial view
  k.mat('granite', '#b3907c'); k.solid(false); for (const s of [1, -1]) k.box(20, 0.03, 4.2, s * 18, 0.2, 0); k.solid(true);

  // ---------- central terrace
  k.mat('marble', STONE);
  const T = Kit.rect(17, 14.4);
  k.at(0, 0.2, 0, () => { k.prism(T, 0, 1.0); k.sweep([[0.12, 0], [0.12, 0.25], [0.02, 0.3]], T); k.sweep([[0, 0.78], [0.16, 0.85], [0.16, 1.0], [0, 1.02]], T); });
  // balustrade between the lion pedestals (front and back)
  if (k.lod < 2) for (const z of [6.9, -6.9]) k.at(0, 1.2, z, () => k.balustrade([[-4.9, 0], [4.9, 0]], { h: 0.95, pier: 3.3, gap: 0.34 }));
  if (k.lod < 2) for (const x of [8.2, -8.2]) k.at(x, 1.2, 0, () => k.balustrade([[0, 4.2], [0, -4.2]], { h: 0.95, pier: 2.8, gap: 0.34 }));

  // ---------- four lions on their own pedestals
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    k.at(sx * 7.1, 0.2, sz * 6.3, () => {
      k.mat('marble', STONE);
      k.box(3.3, 0.5, 4.1); k.box(2.6, 2.3, 3.4, 0, 0.5, 0);
      k.sweep([[0, 2.55], [0.14, 2.65], [0.24, 2.8], [0.24, 3.0], [0, 3.05]], Kit.rect(2.6, 3.4));
      k.box(2.6, 0.25, 3.4, 0, 2.8, 0);
      k.mat('bronze', GREEN); k.at(0, 3.05, -0.05, sz > 0 ? sx * 0.25 : Math.PI - sx * 0.25, () => lion(k));
      // furled flags and standards under the paws
      k.mat('bronze', DARK); k.limb([-1.1, 3.15, 1.0 * sz], [1.1, 3.15, 1.3 * sz], 0.09, 0.09, 6);
    });
  }

  // ---------- Grant's pedestal
  k.mat('marble', STONE);
  k.at(0, 1.2, 0, () => {
    k.box(6.6, 0.35, 9.0); k.box(5.8, 0.35, 8.2, 0, 0.35, 0);
    k.sweep([[0.55, 0.7], [0.5, 0.95], [0.18, 1.15], [0, 1.6]], Kit.rect(4.2, 6.6));
    k.box(4.2, 0.9, 6.6, 0, 0.7, 0);
    // tapering die
    const taper = (y0, y1, a, b) => { const [w0, d0] = a, [w1, d1] = b; const p = (w, d, y) => [[-w / 2, y, d / 2], [w / 2, y, d / 2], [w / 2, y, -d / 2], [-w / 2, y, -d / 2]]; const A = p(w0, d0, y0), B = p(w1, d1, y1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad(A[i], A[j], B[j], B[i]); } };
    taper(1.6, 5.9, [3.8, 6.2], [3.0, 5.3]);
    k.sweep([[0, 5.85], [0.18, 5.95], [0.18, 6.15], [0.42, 6.3], [0.42, 6.55], [0.1, 6.65]], Kit.rect(3.0, 5.3));
    k.box(3.1, 0.75, 5.4, 0, 5.9, 0);
    k.box(2.6, 0.45, 4.9, 0, 6.65, 0);
    // bronze infantry reliefs on the north and south faces
    for (const s of [1, -1]) k.at(s * 1.77, 2.55, 0, s * Math.PI / 2, () => {
      k.mat('bronze', DARK); k.box(4.3, 2.3, 0.12, 0, 0, -0.03);
      k.mat('bronze', DARK); k.box(4.5, 0.12, 0.3, 0, -0.1, 0.05); k.box(4.5, 0.12, 0.26, 0, 2.28, -0.05);
      if (k.lod < 2) { k.mat('bronze', '#7e9a86'); for (let i = 0; i < 8; i++) { const x = -1.82 + i * 0.52; k.at(x, 0.05, 0.1 + (i % 2) * 0.05, Math.PI / 2 * 0.75, () => { k.scale(0.55, 1, 1); k.figure(1.7 + (i % 3) * 0.06, 'walk'); }); k.limb([x - 0.12, 1.2, 0.2], [x + 0.28, 2.15, 0.12], 0.022, 0.022, 4); } }
      k.mat('marble', STONE);
    });
    // dedication on the west face
    k.at(0, 3.2, 3.02, () => k.text('GRANT', { size: 0.5, color: '#4a4639', spacing: 0.12 }));
    // bronze plinth and the equestrian statue, facing west
    k.mat('bronze', DARK); k.box(2.1, 0.3, 4.3, 0, 7.1, 0);
    k.at(0, 7.4, -0.1, () => horse(k, 1.9, { rider: 'grant', neck: 0.4 }));
    k.mat('marble', STONE);
  });

  // ---------- side groups: pedestals, then Cavalry (north, -x) and Artillery (south, +x)
  for (const s of [1, -1]) k.at(s * 34.5, 0.2, 1, () => {
    k.mat('marble', STONE);
    k.box(7.4, 0.45, 12.4); k.box(6.2, 1.7, 11.2, 0, 0.45, 0);
    k.sweep([[0, 1.95], [0.14, 2.05], [0.3, 2.25], [0.3, 2.5], [0, 2.55]], Kit.rect(6.2, 11.2));
    k.box(6.2, 0.4, 11.2, 0, 2.15, 0);
    k.mat('bronze', DARK); k.box(5.8, 0.3, 10.6, 0, 2.55, 0);
    k.at(0, 2.85, 0, () => {
      if (s < 0) { // Cavalry Charge: seven horses abreast and staggered, one going down
        const g = [[-1.9, 2.4, 'gallop', 'charge'], [0, 3.1, 'gallop', 'charge'], [1.9, 2.1, 'rear', 'charge'], [-1.3, -0.4, 'gallop', 'charge'], [1.2, -0.9, 'gallop', 'ride'], [-0.3, -3.0, 'gallop', 'charge']];
        g.forEach(([x, z, pose, rider], i) => { k.mat('bronze', i % 2 ? GREEN : BRONZE); k.at(x, 0, z, (i % 3 - 1) * 0.08, () => horse(k, 1.5, { pose, rider, neck: (i % 3) * 0.3 })); });
        if (k.lod < 2) { k.mat('bronze', BRONZE); k.at(1.9, 0.3, -3.3, 0.35, () => { k.rotZ(1.25); k.move(0, -0.9, 0); horse(k, 1.25, { pose: 'gallop', neck: 1 }); });
        soldier(k, 2.2, -1.9, 0.6, 2.3, 'raise');
        k.mat('bronze', DARK); k.limb([0.3, 1.5, -0.6], [0.45, 5.4, -0.9], 0.04, 0.03, 6); // guidon
        k.tri([0.45, 5.4, -0.9], [0.45, 4.7, -0.88], [0.5, 5.0, -2.0]); k.tri([0.45, 4.7, -0.88], [0.45, 5.4, -0.9], [0.5, 5.0, -2.0]); }
      } else { // Artillery: three-horse team hauling a gun and limber
        k.mat('bronze', GREEN);
        for (const [x, z, pose, rider] of [[-1.65, 2.55, 'gallop', 'ride'], [0, 3.15, 'rear', 'none'], [1.65, 2.4, 'gallop', 'ride']]) k.at(x, 0, z, -x * 0.04, () => horse(k, 1.5, { pose, rider, neck: 0.3 }));
        k.mat('bronze', BRONZE);
        if (k.lod === 2) return;
        k.limb([0, 0.9, -2.2], [0, 1.25, 2.1], 0.09, 0.07, 8); k.limb([-1.8, 1.0, 1.2], [1.8, 1.0, 1.2], 0.05, 0.05, 6);
        for (const zz of [-0.4, -3.6]) for (const e of [1, -1]) k.at(e * 1.3, 0, zz, () => wheel(k, 0.95));
        k.mat('bronze', DARK); k.limb([-1.35, 0.95, -0.4], [1.35, 0.95, -0.4], 0.09, 0.09, 8); k.limb([-1.35, 0.95, -3.6], [1.35, 0.95, -3.6], 0.09, 0.09, 8);
        k.box(1.8, 0.7, 1.1, 0, 1.0, -0.4); k.limb([0, 1.35, -5.3], [0, 1.45, -2.9], 0.22, 0.3, 12); k.limb([0, 1.15, -3.6], [0, 0.95, -1.3], 0.16, 0.12, 8);
        k.mat('bronze', BRONZE);
        for (const [x, z, p] of [[-0.55, -0.55, 'seated'], [0.55, -0.55, 'seated']]) k.at(x, 1.2, z, () => k.figure(2.2, p));
        soldier(k, -2.2, -2.2, 0.15, 2.25, 'walk'); soldier(k, 2.15, -4.4, -0.3, 2.25, 'walk'); soldier(k, -1.9, -4.6, 0.3, 2.25);
      }
    });
    k.light(0, 0.5, 8, { r: 14, s: 0.7 });
  });

  // low lamps of the central group
  for (const x of [-9, 9]) k.light(x, 0.5, 11, { r: 16, s: 0.9 });
}
