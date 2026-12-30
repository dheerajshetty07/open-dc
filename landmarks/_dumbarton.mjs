// Sculpture of the Dumbarton Bridge: A. Phimister Proctor's buffalo, the stone heads taken from a life mask of Kicking Bear and the carved feathers beside the plaques.
import { statue } from './_figures.mjs';
import { noise, spline } from './_sculpt.mjs';
const { sin, cos, abs, max, min, hypot, atan2, PI } = Math;
const BLACK = { mat: 'iron', base: '#3d3a38', hollow: '#0c0b0b', rain: '#66625e', amt: 0.5 }, CARVED = { mat: 'paint', base: '#c6b48e', hollow: '#5d4f3b', rain: '#d6c8a6', amt: 0.35 };

/** sculpt once, set down many times: returns fn() that writes the piece at the kit's current transform (mirrored transforms are fine) */
export const cast = (k, fn, back = -9) => { const t = new k.constructor({ lod: k.lod }); fn(t); const v3 = (A, i) => [A[i], A[i + 1], A[i + 2]];
  return () => k.keep(() => { k.solid(false); const det = k.m.determinant() < 0; for (let i = 0; i < t.S.length; i++) { const n0 = k.S.length, q = [0, 1, 2]; if (max(...q.map(j => t.P[i * 9 + j * 3 + 2])) < back) continue; k.mat('paint'); k._mat = t.C[i * 12 + 3]; k.tri(...q.map(j => v3(t.P, i * 9 + j * 3)), null, q.map(j => v3(t.N, i * 9 + j * 3))); if (k.S.length > n0) { const o = k.C.length - 12; (det ? [0, 2, 1] : q).forEach((s, j) => { for (let c = 0; c < 3; c++) k.C[o + j * 4 + c] = t.C[i * 12 + s * 4 + c]; }); } } }); };

/** lock of hair: a rope that swells in the middle and ends in a point */
const lock = (S, pts, r, k = 0.02) => S.rope(pts, [r * 0.75, r, r * 0.85, r * 0.25], k, 3);
const both = fn => { fn(1); fn(-1); };

/** The buffalo, 2.1 m to the hump, hooves at y 0, walking to +z, its right side at -x. Outline read off a side photograph: x-values along the body became z. It turns its head to its right, towards the street. */
export function buffalo(k, { tris = 5600, yaw = -0.62 } = {}) {
  if (k.lod === 2) { k.mat('iron', '#2e2c2b'); const E = (rx, ry, rz, x, y, z) => k.ellipsoid(rx, ry, rz, { x, y, z, seg: 7 }); E(0.43, 0.68, 0.72, 0, 1.4, 0.2); E(0.34, 0.42, 0.75, 0, 1.12, -0.7); E(0.3, 0.52, 0.34, -0.2, 1.45, 1.02); for (const [x, z] of [[-0.18, 0.08], [0.2, -0.4], [-0.2, -1.3], [0.2, -0.95]]) k.box(0.17, 0.85, 0.2, x, 0, z, 'ud'); return; }
  const trunk = S => { S.k = 0.09;
    S.ell(0, 1.2, 0.16, 0.41, 0.6, 0.52); S.ell(0, 1.62, 0.2, 0.25, 0.47, 0.44); // ribs and shoulders, hump
    S.ell(0, 1.16, -0.38, 0.39, 0.47, 0.66); S.ell(0, 1.06, -0.98, 0.3, 0.35, 0.4); // barrel, haunches
    S.rope([[0, 1.93, 0.18], [0, 1.84, -0.1], [0, 1.6, -0.42], [0, 1.4, -0.76], [0, 1.2, -1.14]], [0.14, 0.15, 0.14, 0.13, 0.12], 0.1); // back line
    both(s => { S.ell(s * 0.3, 1.3, 0.12, 0.17, 0.44, 0.3, 0.08); S.ell(s * 0.2, 1.26, -0.86, 0.11, 0.1, 0.16, 0.08); S.ell(s * 0.24, 1.0, -0.62, 0.12, 0.18, 0.2, 0.1); }); // shoulder blades, hip bones, flanks
    S.ell(0, 0.72, -0.62, 0.07, 0.06, 0.12, 0.06);
    // hind legs: the right one far back, the left one under the body
    const hind = (s, p) => { S.rope([[s * 0.17, 1.12, p[0] + 0.06], [s * 0.23, 0.9, p[0]], [s * 0.225, 0.72, p[1]]], [0.24, 0.215, 0.145], 0.07); S.rope([[s * 0.225, 0.74, p[1]], [s * 0.215, 0.6, p[2] + 0.05], [s * 0.21, 0.52, p[2]]], [0.13, 0.09, 0.072], 0.04);
      S.ball([s * 0.21, 0.53, p[2] - 0.03], 0.062, 0.03); S.rope([[s * 0.21, 0.52, p[2]], [s * 0.205, 0.3, p[3]], [s * 0.205, 0.12, p[4]]], [0.068, 0.053, 0.06], 0.02); hoof(s * 0.205, p[4] + 0.03); };
    const hoof = (x, z) => { S.ell(x, 0.115, z - 0.015, 0.064, 0.055, 0.07, 0.03); both(q => S.prim((a, b, c) => { const h = min(1, max(0, b / 0.11)), rx = 0.05 - 0.012 * h, rz = 0.1 - 0.035 * h, d = hypot((a) / rx, (c + 0.02 * h) / rz); return max((d - 1) * 0.035, -b, b - 0.12); }, [x + q * 0.034, 0.05, z + 0.03], 0.13, 0.012)); };
    const at0 = S.prim.bind(S); S.prim = (f, c, R, kk, sub) => at0((a, b, d) => f(a - c[0], b, d - c[2]), c, R, kk, sub); // hoof halves are written around their own middle
    hind(-1, [-1.02, -1.06, -1.34, -1.33, -1.3]); hind(1, [-0.98, -0.86, -1.17, -1.02, -0.9]); S.prim = at0;
    // forelegs in shaggy trousers: the right one leads
    const h2 = (x, z) => { S.ell(x, 0.05, z + 0.03, 0.082, 0.055, 0.105, 0.02); S.ell(x, 0.115, z, 0.066, 0.05, 0.07, 0.03); S.box(x, 0.03, z + 0.13, 0.006, 0.05, 0.05, 0.004, 0.012, true); };
    const fore = (s, x, zt, zk, zh) => { S.rope([[s * 0.24, 1.05, zt], [x, 0.78, (zt + zk) / 2], [x, 0.5, zk]], [0.24, 0.2, 0.15], 0.07); S.rope([[x, 0.5, zk], [x, 0.28, (zk + zh) / 2], [x, 0.13, zh]], [0.1, 0.066, 0.062], 0.03); h2(x, zh);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, r = 0.135, y = 0.66 + 0.09 * sin(i * 2.4); lock(S, [[x + sin(a) * r, y, zk + 0.02 + cos(a) * r], [x + sin(a) * (r + 0.02), y - 0.14, zk + cos(a) * (r + 0.02)], [x + sin(a) * (r - 0.012), y - 0.27, zk - 0.01 + cos(a) * (r - 0.01)], [x + sin(a + 0.25) * (r - 0.055), y - 0.37 - 0.03 * sin(i * 1.7), zk - 0.01 + cos(a + 0.25) * (r - 0.05)]], 0.05, 0.03); } };
    fore(-1, -0.185, 0.14, 0.02, 0.1); fore(1, 0.2, -0.1, -0.36, -0.42);
    // tail: up and over, with its tuft
    S.rope([[0, 1.24, -1.24], [0, 1.4, -1.36], [0, 1.52, -1.42], [0, 1.53, -1.52], [0, 1.42, -1.62]], [0.05, 0.034, 0.028, 0.03, 0.026], 0.03); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; lock(S, [[0, 1.45, -1.58], [0.02 * cos(a), 1.4, -1.62 + 0.02 * sin(a)], [0.032 * cos(a), 1.33, -1.65 + 0.03 * sin(a)], [0.02 * cos(a), 1.24, -1.66 + 0.02 * sin(a)]], 0.022, 0.012); }
    // cape of long hair from the hump down to the elbows: a thick layer with a ragged edge, combed downwards, and the mane that hangs between the forelegs
    S.ell(0, 1.28, 0.55, 0.35, 0.52, 0.34, 0.1); S.ell(0, 1.74, 0.55, 0.23, 0.33, 0.34, 0.1); S.ell(0, 0.95, 0.36, 0.26, 0.36, 0.32, 0.1);
    const comb = (cx, cy, cz, rx, ry, rz, n, d) => S.prim((x, y, z) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, q = hypot(a, b, c), g = atan2(x - cx, z - cz), w = sin(g * n + 1.6 * sin(y * 6 + g * 2) + 0.8 * sin(y * 11)); return (q - 1) * min(rx, ry, rz) * 0.92 - d * w * min(1, 1.6 * hypot(a, c)); }, [cx, cy, cz], max(rx, ry, rz) + d, 0.03);
    comb(0, 1.33, 0.27, 0.475, 0.66, 0.5, 21, 0.017); comb(0, 1.02, 0.42, 0.3, 0.42, 0.4, 15, 0.018);
    
    for (let i = 0; i < 26; i++) { const u = i / 25, z = 0.72 - u * 0.62, x = 0.13 * sin(i * 2.4), y = 0.93 - 0.22 * sin(u * PI * 0.62); lock(S, [[x, y + 0.2, z], [x * 1.1, y + 0.08, z + 0.01], [x, y - 0.03, z - 0.02], [x * 0.8, y - 0.12 + 0.04 * sin(i * 1.9), z - 0.04]], 0.055, 0.035); }
  };
  statue(k, S => trunk(S), { tris: tris * 0.95, cell: 0.02, patina: BLACK });

  // the head, built looking along +z and then turned at the neck
  const P0 = [0, 1.45, 0.62];
  const head = S => { S.k = 0.05; S.at(P0[0], P0[1] - 0.03, P0[2], 0.1, yaw, 0, () => S.scaled(1.12, () => S.at(-P0[0], -P0[1], -P0[2], () => {
    S.ell(0, 1.4, 0.6, 0.31, 0.46, 0.3, 0.1); S.ell(0, 1.72, 0.66, 0.24, 0.26, 0.28, 0.08); // neck and nape, under their hair
    S.ell(0, 1.62, 0.97, 0.25, 0.3, 0.27, 0.07); S.rope([[0, 1.62, 1.07], [0, 1.44, 1.18], [0, 1.27, 1.29]], [0.23, 0.195, 0.15], 0.05); // skull and long face
    S.rope([[0, 1.36, 0.92], [0, 1.2, 1.12], [0, 1.13, 1.27]], [0.18, 0.125, 0.085], 0.05); // jaw
    S.ell(0, 1.25, 1.375, 0.125, 0.085, 0.075, 0.04); S.rope([[-0.075, 1.165, 1.33], [0, 1.15, 1.395], [0.075, 1.165, 1.33]], 0.026, 0.02); S.rope([[-0.07, 1.115, 1.3], [0, 1.1, 1.36], [0.07, 1.115, 1.3]], 0.03, 0.02); // nose, lips
    both(s => { S.ell(s * 0.07, 1.265, 1.43, 0.024, 0.02, 0.035, 0.016, true); S.ball([s * 0.088, 1.29, 1.405], 0.032, 0.025); // nostrils
      S.ell(s * 0.178, 1.5, 1.135, 0.05, 0.036, 0.05, 0.02, true); S.ball([s * 0.168, 1.5, 1.13], 0.034, 0.006); S.rope([[s * 0.13, 1.545, 1.21], [s * 0.19, 1.56, 1.14], [s * 0.215, 1.52, 1.05]], 0.026, 0.02); S.rope([[s * 0.15, 1.465, 1.185], [s * 0.19, 1.455, 1.13], [s * 0.205, 1.475, 1.07]], 0.015, 0.012); // eyes under heavy lids
      S.rope([[s * 0.2, 1.68, 0.97], [s * 0.33, 1.6, 0.99], [s * 0.4, 1.68, 0.98], [s * 0.385, 1.8, 0.97], [s * 0.33, 1.87, 0.97]], [0.085, 0.078, 0.062, 0.042, 0.018], 0.03); // horns, short and curving up
      S.rope([[s * 0.24, 1.55, 0.88], [s * 0.36, 1.49, 0.84], [s * 0.43, 1.42, 0.8]], [0.05, 0.06, 0.02], 0.02); // ears, half lost in curls
      for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.05 + 0.1 * ((i * 0.618) % 1); S.at(s * (0.27 + 0.05 * sin(i)), 1.56 + r * cos(a) * 1.5 - 0.02 * i / 3, 0.83 + r * sin(a), () => lock(S, [[0, 0.05, 0], [s * 0.05, 0.02, 0.03 * sin(i)], [s * 0.05, -0.05, 0.03 * cos(i)], [s * 0.01, -0.1, 0.02]], 0.04, 0.018)); }
      for (let i = 0; i < 9; i++) { const t = i / 8; lock(S, [[s * (0.2 - 0.05 * t), 1.38 - 0.1 * t, 0.9 + 0.32 * t], [s * (0.22 - 0.06 * t), 1.28 - 0.1 * t, 0.9 + 0.32 * t], [s * (0.19 - 0.07 * t), 1.17 - 0.1 * t, 0.92 + 0.3 * t], [s * (0.12 - 0.05 * t), 1.06 - 0.1 * t, 0.94 + 0.27 * t]], 0.036, 0.018); } }); // side whiskers
    // beard
    S.rope([[0, 1.12, 1.2], [0, 0.98, 1.17], [0, 0.84, 1.13]], [0.1, 0.085, 0.03], 0.04); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, x = 0.075 * sin(a), z = 1.19 + 0.09 * cos(a); lock(S, [[x, 1.12, z], [x * 1.15, 1.02, z - 0.005], [x, 0.91, z - 0.03], [x * 0.4, 0.8 + 0.04 * sin(i * 2.1), 1.14 + (z - 1.19) * 0.3]], 0.03, 0.014); }
    // mop of curls between the horns, tumbling over the forehead
    S.ell(0, 1.86, 0.93, 0.25, 0.23, 0.28, 0.05); for (let i = 0; i < 34; i++) { const g = i * 2.39996, q = Math.sqrt((i + 0.5) / 34), x = 0.27 * q * sin(g), z = 0.96 + 0.3 * q * cos(g), y = 1.86 + 0.23 * Math.sqrt(max(0.05, 1 - q * q)); S.at(x, y, z, () => lock(S, [[0, 0.02, 0], [x * 0.18 + 0.02 * sin(i), 0.035, 0.04], [x * 0.3, -0.01, 0.075], [x * 0.2 + 0.02 * cos(i), -0.06, 0.07]], 0.05, 0.022)); }
    S.ell(0, 1.8, 1.1, 0.2, 0.2, 0.15, 0.05); for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) { const x = (i - (6 - r) / 2) * 0.062, y = 1.93 - r * 0.115 + 0.02 * sin(i * 2.3 + r), z = 1.2 + 0.045 * r - x * x * 2.2; lock(S, [[x, y, z - 0.02], [x * 1.08, y - 0.05, z + 0.03], [x + 0.015 * sin(i + r), y - 0.12, z + 0.035], [x * 0.9, y - 0.18, z + 0.01]], 0.04, 0.016); }
    // the ruff behind the jaw
    both(s => { for (let i = 0; i < 12; i++) { const t = i / 11, y = 1.72 - 0.62 * t; lock(S, [[s * 0.3, y, 0.74], [s * 0.34, y - 0.1, 0.74 + 0.03 * sin(i * 2)], [s * (0.31 - 0.08 * t), y - 0.21, 0.75], [s * (0.24 - 0.1 * t), y - 0.32, 0.77]], 0.045, 0.02); } });
    S.shell(0.016, (x, y, z) => max((0.48 - noise(x * 13, y * 4, z * 13)) * 0.18, z - 1.02 + 0.6 * max(0, 1.3 - y), y - 1.8), [0, 1.35, 0.75], 0.75, 0.01);
    S.mind([0, 1.4, 1.2], 0.3, 4);
  }))); };
  statue(k, head, { tris: tris * 1.05, cell: 0.0135, patina: BLACK });
}

/** Stone head in a crown of feathers, on its block: wall plane z 0, y 0 at the foot of the belt course, about 1.1 m tall in all. An old, lined face, but soft: every form melts into the next */
export function warrior(k, { tris = 765 } = {}) {
  if (k.lod) { k.mat('paint', CARVED.base); k.box(0.72, 0.34, 0.19, 0, -0.31, 0.095, 'b'); k.box(0.46, 0.5, 0.42, 0, 0.0, 0.2, 'bu'); k.mat('paint', '#a8956f'); k.quad([-0.23, 0.5, 0.41], [0.23, 0.5, 0.41], [0.33, 0.86, 0.36], [-0.33, 0.86, 0.36]); k.quad([0.23, 0.5, 0.41], [0.23, 0.5, 0], [0.33, 0.86, 0], [0.33, 0.86, 0.36]); k.quad([-0.23, 0.5, 0], [-0.23, 0.5, 0.41], [-0.33, 0.86, 0.36], [-0.33, 0.86, 0]); k.quad([-0.33, 0.86, 0.36], [0.33, 0.86, 0.36], [0.33, 0.86, 0], [-0.33, 0.86, 0]); return; }
  statue(k, S => { S.k = 0.04; S.box(0, -0.15, 0.09, 0.36, 0.17, 0.1, 0.01, 0.005); S.ell(0, -0.02, 0.17, 0.17, 0.2, 0.13, 0.05);
    S.at(0, 0.22, 0.17, 0.2, 0, 0, () => { // looks a little down
      S.ell(0, 0.1, 0.05, 0.2, 0.25, 0.22, 0.05); S.ell(0, -0.07, 0.09, 0.15, 0.16, 0.165, 0.07); S.ell(0, -0.195, 0.18, 0.075, 0.05, 0.065, 0.05); // skull, jaw, chin
      both(s => { S.ell(s * 0.085, 0.06, 0.282, 0.056, 0.036, 0.036, 0.03, true); S.ell(s * 0.085, 0.056, 0.236, 0.043, 0.022, 0.024, 0.008); S.rope([[s * 0.03, 0.115, 0.268], [s * 0.1, 0.118, 0.248], [s * 0.165, 0.085, 0.185]], 0.02, 0.035); // eye hollows, lids, brow
        S.ell(s * 0.11, -0.025, 0.2, 0.058, 0.05, 0.05, 0.07); }); // cheeks
      S.rope([[0, 0.105, 0.262], [0, 0.03, 0.292], [0, -0.03, 0.312]], [0.022, 0.03, 0.036], 0.028); S.rope([[-0.038, -0.04, 0.268], [0, -0.042, 0.292], [0.038, -0.04, 0.268]], 0.02, 0.018); // nose
      S.rope([[-0.072, -0.1, 0.238], [0, -0.092, 0.272], [0.072, -0.1, 0.238]], 0.02, 0.012); S.rope([[-0.058, -0.142, 0.234], [0, -0.142, 0.266], [0.058, -0.142, 0.234]], 0.021, 0.012); // lips
      S.rope([[-0.215, 0.17, 0.06], [-0.15, 0.195, 0.2], [0, 0.205, 0.27], [0.15, 0.195, 0.2], [0.215, 0.17, 0.06]], 0.045, 0.012); // band
      S.prim((x, y, z) => { const t = (y - 0.2) / 0.42, r = 0.205 + 0.115 * t, a = atan2(x, z + 0.02), q = abs(((a / 0.42 + 50.5) % 1) - 0.5) * 2, top = 0.6 - 0.07 * q * q - 0.04 * a * a; return max(abs(hypot(x, (z + 0.02) * 1.05) - r - 0.014 * (1 - q * q)) - 0.03, y - top, 0.17 - y, -z - 0.12) * 0.85; }, [0, 0.4, 0.1], 0.46, 0.008); // crown of upright feathers
      S.ell(0, 0.36, 0.03, 0.2, 0.2, 0.17, 0.02);
      both(s => { S.rope([[s * 0.2, 0.23, 0.13], [s * 0.31, 0.21, 0.13], [s * 0.37, 0.3, 0.13], [s * 0.35, 0.43, 0.13]], [0.05, 0.052, 0.042, 0.016], 0.02); // horns
        S.rope([[s * 0.225, 0.2, 0.13], [s * 0.262, 0.05, 0.12], [s * 0.26, -0.1, 0.1], [s * 0.23, -0.2, 0.1]], [0.045, 0.062, 0.058, 0.03], 0.02); }); }); // ermine tails
    both(s => S.rope([[s * 0.24, -0.06, 0.14], [s * 0.19, -0.18, 0.2], [s * 0.05, -0.22, 0.24]], [0.05, 0.055, 0.045], 0.03)); // collar
    S.mind([0, 0.22, 0.42], 0.19, 14);
  }, { tris, cell: 0.0105, patina: CARVED });
}

/** War bonnet and quiver carved beside a plaque: relief on the plane z 0, 0.62 m wide, 0.42 m tall, feathers leaning to +x */
export function feathers(k, { tris = 470 } = {}) {
  statue(k, S => { S.k = 0.012; S.box(0, 0.02, 0.0, 0.31, 0.02, 0.035, 0.008, 0.004);
    S.rope([[-0.27, 0.05, 0.02], [0, 0.085, 0.03], [0.27, 0.13, 0.025]], [0.028, 0.036, 0.045], 0.01); for (const x of [-0.17, 0.09]) S.rope([[x - 0.012, 0.03, 0.03], [x, 0.08, 0.07], [x + 0.02, 0.13, 0.03]], 0.012, 0.006, 2); // quiver and its straps
    S.rope([[0.0, 0.12, 0.05], [0.05, 0.15, 0.06], [0.08, 0.17, 0.045]], [0.045, 0.045, 0.035], 0.012); S.rope([[-0.14, 0.13, 0.04], [-0.08, 0.16, 0.055], [-0.05, 0.12, 0.05]], 0.022, 0.012);
    for (let i = 0; i < 8; i++) { const a = -1.15 + i * 0.265, l = 0.17 + 0.03 * i, x = 0.05, y = 0.15; S.rope([[x, y, 0.03], [x + sin(a) * l * 0.5, y + cos(a) * l * 0.5, 0.045], [x + sin(a + 0.08) * l, y + cos(a + 0.08) * l, 0.035]], [0.012, 0.028, 0.02], 0.004); }
  }, { tris, cell: 0.009, patina: CARVED });
}
