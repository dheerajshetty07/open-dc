// Mahatma Gandhi Memorial (2000), Gautam Pal: an 8 ft 8 in bronze of the Salt March on a ruby granite boulder, in the triangle across Q Street from the Indian chancery.
import { statue, person, sheet, joint } from './_figures.mjs';
const PI = Math.PI, HIP = 0.895, BEND = 0.5, NOD = -0.3, SIZE = 1.6, FACE = 257; // he walks west, a little south
export const meta = { name: 'Mahatma Gandhi Memorial', x: -1016.7, z: -2391.05, front: FACE, glow: 0.3, replaces: ['b25963'], lod: [60, 420],
  clear: Array.from({ length: 16 }, (_, i) => [Math.sin(i / 8 * PI) * 5.6, Math.cos(i / 8 * PI) * 5.6]),
  info: 'Gautam Pal’s bronze shows Gandhi on the 1930 Salt March. India gave it to the city in 2000; the boulder is 16 tons of ruby granite from Ilkal, Karnataka.' };
const RUBY = '#a98a80', GREY = '#a3a29d', BRONZE = { mat: 'bronze', base: '#5d4636', hollow: '#1f1712', rain: '#8c7462', amt: 0.35 };

/** Gandhi, 1.76 m when bent over his staff; feet at y 0, walking to +z, his left at +x */
function gandhi(S) {
  const hy = HIP, bend = BEND, c = Math.cos(bend), s = Math.sin(bend); // world point to the leaning trunk's own frame
  const B = ([x, y, z]) => [x, hy + (y - hy) * c + z * s - (hy - 0.95), z * c - (y - hy) * s];
  const fR = [-0.1, 0, -0.34], fL = [0.1, 0, 0.3], RH = [-0.27, 1.13, 0.58], LH = [0.2, 0.95, 0.22];
  person(S, { coat: 'nude', hips: hy, bend, footR: fR, footL: fL, R: B(RH), L: B(LH), Rp: [-0.6, -1, -0.5], Lp: [0.8, 0.1, -1], rd: [0.1, 0.1, 1], ld: [-0.6, -0.4, 0.7], hd: { hair: 'bald', beard: 'mous', pitch: NOD },
    prop: Q => Q.at(0, 1.55, 0.018, NOD, 0, 0, () => { for (const q of [-1, 1]) Q.ell(q * 0.086, 0.1, -0.006, 0.012, 0.042, 0.026, 0.008); }) }); // his large ears
  // the dhoti, wound short above the knees
  S.k = 0.03; S.ell(0, HIP + 0.02, -0.01, 0.17, 0.13, 0.145, 0.05);
  for (const [q, f] of [[-1, fR], [1, fL]]) { const h = [q * 0.095, hy - 0.01, 0], [kn, an] = joint(h, [f[0], f[1] + 0.085, f[2]], 0.45, 0.43, [f[0] * 0.6, 0, 1]), L = (t, d = 0) => h.map((v, i) => v + (kn[i] - v) * t + (i === 0 ? d : 0));
    const m = kn.map((v, i) => (v + an[i]) / 2); S.ell(m[0], m[1] + 0.15, m[2] - 0.1, 0.09, 0.12, 0.07, 0.03, true); S.cap(kn, an, 0.062, 0.043, 0.03); S.ell(m[0], m[1] + 0.03, m[2] - 0.012, 0.05, 0.1, 0.052, 0.04); // lean calves
    S.cap(h, L(0.78), 0.118, 0.104, 0.04); for (let i = 0; i < 4; i++) { const p = L(0.3 + i * 0.15), R = 0.115 - i * 0.004; S.rope(Array.from({ length: 9 }, (_, j) => [p[0] + Math.sin(j * PI / 4) * R, p[1] + 0.03 * Math.cos(j * PI / 4 + i), p[2] + Math.cos(j * PI / 4) * R]), 0.011, 0.014, 2); }
    // sandals
    S.box(f[0] + q * 0.02, 0.008, f[2] + 0.07, 0.052, 0.012, 0.15, 0.008, 0.004); S.rope([[f[0] - 0.045, 0.03, f[2] + 0.08], [f[0] + q * 0.02, 0.075, f[2] + 0.09], [f[0] + q * 0.04 + 0.04, 0.03, f[2] + 0.08]], 0.009, 0.006, 3); }
  // the shawl: over the left shoulder and back, swept across the waist to the staff arm, its end hanging free
  sheet(S, [[[-0.13, 1.39, 0.12], [-0.2, 1.23, 0.0], [-0.17, 1.0, -0.09]], [[0.02, 1.44, 0.15], [0.02, 1.25, 0.0], [0.0, 0.97, -0.13]], [[0.17, 1.4, 0.2], [0.21, 1.2, 0.06], [0.2, 0.95, -0.08]], [[0.21, 1.27, 0.3], [0.265, 1.09, 0.18], [0.24, 0.9, 0.04]], [[0.1, 1.13, 0.36], [0.13, 0.98, 0.31], [0.13, 0.85, 0.21]], [[-0.1, 1.09, 0.38], [-0.08, 0.97, 0.36], [-0.06, 0.85, 0.29]], [[-0.25, 1.12, 0.41], [-0.25, 1.04, 0.41], [-0.24, 0.93, 0.38]]], { n: 14, r: 0.025, k: 0.03, fold: 0.012, nrm: [0.3, 0.3, 0.9] });
  sheet(S, [[[-0.3, 1.14, 0.2], [-0.29, 1.16, 0.33], [-0.28, 1.15, 0.46]], [[-0.33, 1.0, 0.17], [-0.32, 1.0, 0.3], [-0.31, 1.0, 0.44]], [[-0.32, 0.68, 0.16], [-0.31, 0.68, 0.3], [-0.3, 0.68, 0.45]], [[-0.3, 0.38, 0.14], [-0.3, 0.34, 0.3], [-0.29, 0.4, 0.47]]], { n: 9, r: 0.022, k: 0.02, fold: 0.016, nrm: [1, 0, 0] });
  // bamboo staff with its joints
  const a = [-0.275, -0.03, 0.66], b = [-0.27, 1.44, 0.52], at = t => a.map((v, i) => v + (b[i] - v) * t); S.k = 0.004; S.cap(a, b, 0.016, 0.014, 0.004); for (const t of [0.14, 0.33, 0.52, 0.72, 0.9]) S.ball(at(t), 0.021, 0.006);
  S.mind([0, 1.5, 0.38], 0.2, 8); S.mind(RH, 0.1, 5);
}

/** the rough boulder: 2.9 m long, 1.75 m wide, 1.1 m high, with a sloping cut face in front */
function boulder(k) {
  const L = k.lod, n = [40, 20, 10][L], prof = [[1.0, -0.3], [1.0, 0.12], [1.03, 0.4], [0.98, 0.72], [0.93, 0.95], [0.82, 1.06], [0.4, 1.1], [0, 1.1]], bump = (a, y) => 1 + 0.035 * Math.sin(a * 3 + y * 4) + 0.03 * Math.sin(a * 7 - y * 6 + 1) + 0.02 * Math.sin(a * 13 + y * 11);
  const P = (i, j) => { const a = i / n * PI * 2, [r, y] = prof[j], sx = Math.sin(a), cz = Math.cos(a), e = 0.62, q = r * (j > 5 ? 1 : bump(a, y)); let x = Math.sign(sx) * Math.abs(sx) ** e * 0.87 * q, z = Math.sign(cz) * Math.abs(cz) ** e * 1.42 * q; z = Math.min(z, 1.5 - Math.max(0, y) * 0.42); return [x, y - (j < 6 && j > 3 ? 0.03 * (1 + Math.sin(a * 5)) : 0), z]; };
  k.mat('gravel', RUBY).solid(true); for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); if (j === prof.length - 2) k.tri(a, b, c); else k.quad(a, b, c, d); }
}

export function build(k) {
  const L = k.lod;
  k.mat('paint', GREY); k.lathe([[1.98, -0.6], [1.98, 0.13], [1.93, 0.16], [0, 0.16]], { seg: 40 });
  k.at(0, 0.16, 0, () => { boulder(k);
    k.at(0, 1.09, -0.05, () => { k.scale(SIZE); statue(k, gandhi, { tris: 15000, cell: 0.0095, patina: BRONZE }); // 2.64 m to the crown
      if (!L) k.at(0, HIP, 0, () => { k.rotX(BEND).move(0, 0.6, 0.018).rotX(NOD).mat('bronze', '#3d2d22').solid(false); // round spectacles
        for (const q of [-1, 1]) { k.tube(Array.from({ length: 13 }, (_, i) => [q * 0.035 + Math.cos(i * PI / 6) * 0.027, 0.114 + Math.sin(i * PI / 6) * 0.025, 0.112]), 0.0022, 5); k.tube([[q * 0.062, 0.12, 0.111], [q * 0.088, 0.124, 0.0]], 0.002, 5); } k.tube([[-0.008, 0.12, 0.114], [0, 0.123, 0.118], [0.008, 0.12, 0.114]], 0.002, 5); }); });
    if (L < 2) k.at(0, 0.5, 1.315, () => { k.rotX(-0.398); k.solid(false); k.mat('paint', '#5f463f').box(1.05, 0.56, 0.03, 0, -0.28, 0); if (!L) { k.at(0, 0.06, 0.03, () => k.text('MY LIFE IS', { size: 0.085, color: '#d9c9a8' })); k.at(0, -0.12, 0.03, () => k.text('MY MESSAGE', { size: 0.085, color: '#d9c9a8' })); } }); });
  // the round court, drawn on the map's axes: planted beds with granite kerbs on two sides
  k.at(0, 0, 0, (FACE - 180) * PI / 180, () => {
    const bed = (a0, a1, r0, r1) => { const n = [14, 7, 4][L], p = (r, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [Math.sin(a) * r, Math.cos(a) * r]; }, ring = (r0, r1) => [...Array.from({ length: n + 1 }, (_, i) => p(r1, i)), ...Array.from({ length: n + 1 }, (_, i) => p(r0, n - i))];
      k.mat('paint', GREY).solid(true); k.prism(ring(r0, r0 + 0.3), -0.5, 0.36); k.mat('mulch'); k.prism(ring(r0 + 0.3, r1), -0.5, 0.2);
      if (L > 1) return; k.solid(false).mat('hedge'); for (let i = 1; i < n; i += L ? 2 : 1) { const [x, z] = p((r0 + 0.3 + r1) / 2, i); k.ellipsoid(0.42, 0.42 + 0.1 * Math.sin(i * 2.3), 0.42, { x, y: 0.42, z, seg: 9 }); } };
    bed(28, 152, 3.75, 5.0); bed(-150, -62, 3.75, 5.0);
    // three inscribed slabs behind him and a stone seat before him, all of red granite
    k.mat('gravel', RUBY).solid(true); for (const a of [66, 90, 114]) k.at(Math.sin(a * PI / 180) * 3.35, 0, Math.cos(a * PI / 180) * 3.35, (a + 180) * PI / 180, () => { k.prism([[-0.55, -0.22], [0.55, -0.22], [0.55, 0.22], [-0.55, 0.22]], -0.4, 0.3); k.quad([-0.55, 0.3, 0.22], [0.55, 0.3, 0.22], [0.55, 0.75, -0.22], [-0.55, 0.75, -0.22]); k.quad([0.55, 0.3, -0.22], [-0.55, 0.3, -0.22], [-0.55, 0.75, -0.22], [0.55, 0.75, -0.22]); k.tri([0.55, 0.3, 0.22], [0.55, 0.3, -0.22], [0.55, 0.75, -0.22]); k.tri([-0.55, 0.3, -0.22], [-0.55, 0.3, 0.22], [-0.55, 0.75, -0.22]);
      if (!L) for (let i = 0; i < 5; i++) { const y = 0.38 + i * 0.07, z = 0.22 - (y - 0.3) * 0.978 + 0.012; k.keep(() => { k.solid(false).mat('paint', '#d8c6ae'); const w = 0.42 - (i % 3) * 0.05; k.quad([-w, y - 0.01, z + 0.01], [w, y - 0.01, z + 0.01], [w, y + 0.01, z - 0.01], [-w, y + 0.01, z - 0.01]); }); } });
    k.at(-3.3, 0, 0.75, PI / 2, () => k.box(1.5, 0.95, 0.45, 0, -0.5, 0)); });
  k.light(0, 0.4, 3.2, { r: 7 });
}
