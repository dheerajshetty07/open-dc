// Seven more bodies for the traffic, from Open Cars (CC0 1.0, https://github.com/qfennessy/open-cars): a tiny city car, an older sedan, a wagon,
// a coupe, an open two-seater, a minivan and an older pickup. They become vehicles like the ones drawn in code: the same three levels of detail
// with no more triangles, the same paint, plates, lamps and cabins.
//   git clone https://github.com/qfennessy/open-cars ../open-cars
//   node pipeline/cars.mjs ../open-cars/cars
// writes public/data/cars.bin and prints the row of each kind for src/models/veh/spec.js. Takes about 20 seconds.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { encodeDCB } from '../src/core/dcb.js'; import { SWN } from '../src/models/veh/body.js';
const DIR = process.argv[2], OUT = new URL('../public/data/cars.bin', import.meta.url), { sqrt, hypot, abs, min, max, round, PI, sin, cos, floor } = Math;
const CARS = ['city14', 'sedan98', 'wagon15', 'coupe19', 'roadster95', 'minivan22', 'pickup94'], TRIS = [10500, 2500, 640], WHEELS = ['frontleft', 'frontright', 'rearleft', 'rearright'];
// what a part is painted with: a swatch of the atlas (veh/atlas.js), or one of the special materials of veh/body.js (1 glass, 2 privacy glass, 3 plate, 4 glass with no cabin behind it, 5 tyre)
const PART = { paint: 'paint', dark: 'dark', interior: 'grey', seat: 'seat', trim: 'gun', headlamp: 'lamp', reverse: 'white', tail: 'red', turn: 'amber', chrome: 'chrome', alloy: 'alloy', roof: 'gloss', glass: 1, whitewall: 3, rubber: 5 };

// ---- reading a .glb: float or normalised positions, plain indices, no compression
function read(file) {
  const b = fs.readFileSync(file), n = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n), T = { 5120: [1, 'readInt8', 127], 5121: [1, 'readUInt8', 255], 5122: [2, 'readInt16LE', 32767], 5123: [2, 'readUInt16LE', 65535], 5125: [4, 'readUInt32LE', 1], 5126: [4, 'readFloatLE', 1] };
  const acc = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], k = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type], [w, f, q] = T[a.componentType], at = (v.byteOffset || 0) + (a.byteOffset || 0), st = v.byteStride || w * k, o = []; for (let j = 0; j < a.count; j++) { const r = []; for (let c = 0; c < k; c++) { const x = bin[f](at + j * st + c * w); r.push(a.normalized ? max(-1, x / q) : x); } o.push(k === 1 ? r[0] : r); } return o; };
  const F = [], piv = {}; const walk = (i, m, wheel) => { const o = g.nodes[i], t = o.translation || [0, 0, 0], s = o.scale || [1, 1, 1], q = o.rotation || [0, 0, 0, 1]; const rot = p => { const [x, y, z, w] = q, a = [y * p[2] - z * p[1] + w * p[0], z * p[0] - x * p[2] + w * p[1], x * p[1] - y * p[0] + w * p[2]]; return [p[0] + 2 * (y * a[2] - z * a[1]), p[1] + 2 * (z * a[0] - x * a[2]), p[2] + 2 * (x * a[1] - y * a[0])]; };
    const M = p => m(rot([p[0] * s[0], p[1] * s[1], p[2] * s[2]]).map((v, c) => v + t[c])); const w = /wheel\.?(front|rear)\.?(left|right)/.exec(o.name || ''); if (w) { wheel = w[1] + w[2]; piv[wheel] = M([0, 0, 0]); }
    if (o.mesh !== undefined) for (const p of g.meshes[o.mesh].primitives) { const P = acc(p.attributes.POSITION).map(M), I = acc(p.indices), part = g.materials[p.material].name; if (part === 'lens_clear') continue; /* the clear cover of a lamp */ if (PART[part] === undefined) throw new Error(`${file}: no paint for ${part}`); for (let j = 0; j < I.length; j += 3) F.push({ p: [P[I[j]], P[I[j + 1]], P[I[j + 2]]], part, wheel }); } for (const c of o.children || []) walk(c, M, wheel); };
  for (const r of g.scenes[0].nodes) walk(r, p => p, null); // the files look along -z, the game along +z
  const turn = p => [-p[0], p[1], -p[2]]; for (const f of F) f.p = f.p.map(turn); for (const k in piv) piv[k] = turn(piv[k]); return { F, piv };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const plane = ([a, b, c]) => { const n = cross(sub(b, a), sub(c, a)), l = hypot(...n); return l < 1e-10 ? null : [n[0] / l, n[1] / l, n[2] / l, l / 2]; };

/** leave out what nobody can see from outside: the glass is drawn with a cabin of its own behind it. Depth pictures from 60 sides */
function seen(F) {
  const S = 700, R = 3.4, z = new Float32Array(S * S), id = new Int32Array(S * S), hit = new Uint8Array(F.length);
  for (const el of [-6, 4, 16, 34, 58, 88]) for (let k = 0; k < 10; k++) { const a = (k + el * .013) / 10 * 2 * PI, e = el * PI / 180, d = [cos(e) * sin(a), sin(e), cos(e) * cos(a)], u = [cos(a), 0, -sin(a)], v = cross(d, u); z.fill(-1e9); id.fill(-1);
    F.forEach((f, i) => { const P = f.p.map(p => [(dot(p, u) / R + 1) * S / 2, (dot([p[0], p[1] - .8, p[2]], v) / R + 1) * S / 2, dot(p, d)]), [A, B, C] = P, D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (abs(D) < 1e-9) return;
      for (let y = max(0, floor(min(A[1], B[1], C[1]))); y <= min(S - 1, max(A[1], B[1], C[1])); y++) for (let x = max(0, floor(min(A[0], B[0], C[0]))); x <= min(S - 1, max(A[0], B[0], C[0])); x++) { const X = x + .5, Y = y + .5, b = ((X - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Y - A[1])) / D, c = ((B[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (B[1] - A[1])) / D; if (b < -1e-3 || c < -1e-3 || b + c > 1.001) continue; const q = A[2] + b * (B[2] - A[2]) + c * (C[2] - A[2]), o = y * S + x; if (q > z[o]) { z[o] = q; id[o] = i; } } });
    for (const i of id) if (i >= 0) hit[i] = 1; }
  const key = (f, p) => f.part + p.map(v => round(v * 2000)), near = new Set(F.flatMap((f, i) => hit[i] ? f.p.map(p => key(f, p)) : [])); // with their neighbours, or a grille has holes
  return F.filter((f, i) => f.wheel || hit[i] || f.p.some(p => near.has(key(f, p))));
}

/** fewer triangles: collapse the edge that moves the surface least, again and again (Garland and Heckbert). Lines between two paints are held, and lamps and grilles more than the rest */
const FINE = { headlamp: 12, turn: 12, tail: 8, reverse: 8, trim: 12, chrome: 6, dark: 2 };
function simplify(F, want, weld = 5e-4, half = false) {
  const V = [], at = new Map(), id = (p, w) => { const c = p.map(v => floor(v / weld)); let i, d = weld; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) for (const j of at.get([w || '', c[0] + a, c[1] + b, c[2] + e].join()) || []) { const q = hypot(...sub(V[j].at, p)); if (q < d) { d = q; i = j; } }
    if (i === undefined) { i = V.push({ p, at: p, Q: new Float64Array(10), f: new Set(), n: 0 }) - 1; const k = [w || '', ...c].join(); if (!at.has(k)) at.set(k, []); at.get(k).push(i); } return i; };
  const T = []; for (const f of F) { const v = f.p.map(p => id(p, f.wheel)), n = plane(f.p); if (!n || v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue; const i = T.length; T.push({ v, part: f.part, wheel: f.wheel, n }); for (const q of v) V[q].f.add(i); }
  const add = (Q, [a, b, c], p, w) => { const d = -(a * p[0] + b * p[1] + c * p[2]), q = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d]; for (let i = 0; i < 10; i++) Q[i] += q[i] * w; };
  const edges = new Map(); T.forEach((t, i) => { const w = t.wheel ? 1 : FINE[t.part] || 1; for (const q of t.v) add(V[q].Q, t.n, V[q].p, t.n[3] * w); for (let k = 0; k < 3; k++) { const a = t.v[k], b = t.v[(k + 1) % 3], e = min(a, b) + '_' + max(a, b); let L = edges.get(e); if (!L) edges.set(e, L = []); L.push(i); } });
  for (const [e, L] of edges) { const [a, b] = e.split('_').map(Number); if (L.length === 2 && T[L[0]].part === T[L[1]].part) continue; if (half && V[a].p[0] < .02 && V[b].p[0] < .02) { for (const q of [a, b]) { V[q].p = [0, V[q].p[1], V[q].p[2]]; add(V[q].Q, [1, 0, 0], V[q].p, 100); } if (L.length === 1) continue; } for (const i of L) { const d = sub(V[b].p, V[a].p), n = cross(d, T[i].n), l = hypot(...n) || 1; for (const q of [a, b]) add(V[q].Q, n.map(v => v / l), V[a].p, dot(d, d) * 3 * max(...L.map(j => T[j].wheel ? 1 : FINE[T[j].part] || 1))); } }
  const err = (Q, [x, y, z]) => Q[0] * x * x + 2 * Q[1] * x * y + 2 * Q[2] * x * z + 2 * Q[3] * x + Q[4] * y * y + 2 * Q[5] * y * z + 2 * Q[6] * y + Q[7] * z * z + 2 * Q[8] * z + Q[9];
  const H = [], push = e => { let i = H.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (H[p].c <= e.c) break; H[i] = H[p]; i = p; } H[i] = e; }, pop = () => { const r = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1].c < H[k].c) k++; if (H[k].c >= e.c) break; H[i] = H[k]; i = k; } H[i] = e; } return r; };
  const offer = (a, b) => { const A = V[a], B = V[b], Q = A.Q.map((v, i) => v + B.Q[i]); let best = null; for (const p of [A.p, B.p, A.p.map((v, i) => (v + B.p[i]) / 2)]) { const c = err(Q, p) + 1e-9 * hypot(...sub(A.p, B.p)); if (!best || c < best.c) best = { c, p }; } push({ ...best, a, b, na: A.n, nb: B.n }); };
  for (const e of edges.keys()) offer(...e.split('_').map(Number)); let n = T.length;
  while (n > want && H.length) { const { a, b, p, na, nb } = pop(), A = V[a], B = V[b]; if (A.gone || B.gone || A.n !== na || B.n !== nb) continue; const both = [...A.f].filter(i => B.f.has(i)); let bad = false;
    for (const [q, S] of [[a, A], [b, B]]) for (const i of S.f) { if (both.includes(i)) continue; const m = plane(T[i].v.map(v => v === q ? p : V[v].p)); if (!m || dot(m, T[i].n) < .3) { bad = true; break; } } if (bad) continue;
    for (const i of both) { for (const v of T[i].v) V[v].f.delete(i); T[i].gone = true; n--; } for (const i of B.f) { T[i].v = T[i].v.map(v => v === b ? a : v); A.f.add(i); } A.p = p; A.n++; B.gone = true; for (let i = 0; i < 10; i++) A.Q[i] += B.Q[i]; const N = new Set(); for (const i of A.f) { T[i].n = plane(T[i].v.map(v => V[v].p)) || T[i].n; for (const v of T[i].v) if (v !== a) N.add(v); } for (const v of N) offer(a, v); }
  return T.filter(t => !t.gone).map(t => ({ p: t.v.map(v => V[v].p), v: t.v, part: t.part, wheel: t.wheel }));
}

/** the separate pieces of a part */
function pieces(F) { const up = new Map(), top = k => { while (up.get(k) !== k) k = up.get(k); return k; }, key = p => p.map(v => round(v * 1000)).join(); for (const f of F) { const K = f.p.map(key); for (const k of K) if (!up.has(k)) up.set(k, k); up.set(top(K[1]), top(K[0])); up.set(top(K[2]), top(K[0])); } const M = {}; for (const f of F) (M[top(key(f.p[0]))] ||= []).push(f); return Object.values(M); }

/** the farthest level, seen from 65 m on. Glass and body are made one skin and only the left half is simplified, then mirrored; wheels are drums; no seals, handles or mirrors */
function plain(F, piv, r, want) {
  const L = [], drum = 8, area = P => P.reduce((a, f) => a + (plane(f.p)?.[3] || 0), 0), size = P => { const [a, b] = box(P); return hypot(...sub(a, b)); };
  for (const w of WHEELS) { const [x, y, z] = piv[w], s = Math.sign(x), o = x + s * .09, i = x - s * .09, P = (R, a, X) => [X, y + R * cos(a * 2 * PI / drum), z + R * sin(a * 2 * PI / drum)], put = (part, a, b, c) => L.push({ p: s > 0 ? [a, b, c] : [a, c, b], part, wheel: w });
    for (let a = 0; a < drum; a++) { put('rubber', P(r, a, o), P(r, a + 1, o), P(r, a + 1, i)); put('rubber', P(r, a, o), P(r, a + 1, i), P(r, a, i)); put(a % 2 ? 'rubber' : 'alloy', [o + s * .01, y, z], P(r, a + 1, o), P(r, a, o)); } }
  const half = L => { const o = []; for (const f of L) { const q = []; for (let c = 0; c < 3; c++) { const a = f.p[c], b = f.p[(c + 1) % 3]; if (a[0] >= 0) q.push(a); if (a[0] * b[0] < 0) { const t = a[0] / (a[0] - b[0]); q.push([0, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); } } for (let c = 2; c < q.length; c++) o.push({ ...f, p: [q[0], q[c - 1], q[c]] }); } return o; }, both = L => L.flatMap(f => [f, { ...f, p: [f.p[0], f.p[2], f.p[1]].map(p => [-p[0], p[1], p[2]]) }]);
  const lamps = [1, -1].flatMap(e => [e > 0 ? 'headlamp' : 'tail'].flatMap(q => { const P = half(F.filter(f => f.part === q && f.p[0][2] * e > 0)); return P.length ? simplify(P, 6, .02) : []; }));
  const keep = Object.keys(PART).filter(q => !['headlamp', 'turn', 'tail', 'reverse', 'whitewall', 'chrome'].includes(q)).flatMap(q => pieces(F.filter(f => !f.wheel && f.part === q)).filter(P => size(P) > .5 && (q === 'paint' || q === 'glass' || area(P) > .3)).flat());
  L.push(...both(lamps).map(f => ({ ...f, p: f.p.map(p => [p[0] * 1.004, p[1], p[2] * 1.004]) }))); return [...both(simplify(half(keep), (want - L.length) / 2, .02, true)), ...L];
}
const box = L => { const a = [9, 9, 9], b = [-9, -9, -9]; for (const f of L) for (const p of f.p) for (let c = 0; c < 3; c++) { a[c] = min(a[c], p[c]); b[c] = max(b[c], p[c]); } return [a, b]; }, r2 = v => +v.toFixed(3);
const pos = [], tag = [], idx = [], kinds = {};
for (const k of CARS) {
  const { F, piv } = read(path.join(DIR, k + '.glb')), open = k === 'roadster95', only = q => F.filter(f => f.part === q), [lo, hi] = box(F), wide = box(only('paint').filter(f => f.p.every(p => p[1] < .75))), glass = box(only('glass')), W = (wide[1][0] - wide[0][0]);
  // the cabin is traced from: front seat, rear seat (-9: none), roof, belt, foot of the windscreen, end of the cabin
  const belt = glass[0][1] + .04, rows = !open && k !== 'pickup94', foot = glass[1][2] - .12, s0 = min(foot - 1.15, .10);
  kinds[k] = { L: r2(hi[2] - lo[2]), W: r2(W), H: r2(hi[1] - lo[1]), r: r2(piv.frontleft[1]), zf: r2(piv.frontleft[2]), zr: r2(piv.rearleft[2]), cabin: [s0, rows ? s0 - .88 : -9, hi[1] - (k === 'minivan22' ? .10 : 0), belt, foot, glass[0][2] + .08].map(r2), lod: [] };
  const all = open ? F : F.filter(f => !['interior', 'seat'].includes(f.part)), out = seen(all), plates = out.filter(f => f.part === 'whitewall'), rest = out.filter(f => f.part !== 'whitewall');
  let from = rest; for (const want of TRIS) { from = want < 1000 ? plain(rest, piv, kinds[k].r, want) : simplify(from, want); const start = idx.length, at = new Map(), put = (p, t) => { const key = [...p.map(v => round(v * 5000)), ...t].join(); let i = at.get(key); if (i === undefined) { at.set(key, i = tag.length / 4); pos.push(...p.map(v => round(v * 5000))); tag.push(...t); } idx.push(i); };
    const wheel = w => w ? 1 + WHEELS.indexOf(w) : 0; for (const f of from) { const q = f.part === 'glass' && open ? 4 : PART[f.part], t = [wheel(f.wheel), typeof q === 'number' ? q : 0, typeof q === 'number' ? 0 : SWN.indexOf(q), 0]; for (const p of f.p) put(p, t); }
    for (const e of [1, -1]) { const [a, b] = box(plates.filter(f => f.p[0][2] * e > 0)), z = e > 0 ? b[2] : a[2], x = min(.1525, (b[0] - a[0]) / 2), y = (a[1] + b[1]) / 2, h = min(.0762, (b[1] - a[1]) / 2); if (!(b[1] > a[1])) continue; const P = [[-x, y - h], [x, y - h], [x, y + h], [-x, y + h]].map(([X, Y]) => [X * e, Y, z + e * .004]); for (const c of [0, 1, 2, 0, 2, 3]) put(P[c], [0, 3, 0, c]); }
    kinds[k].lod.push([start, idx.length - start]); }
  const { lod, ...row } = kinds[k]; console.log(`  ${k}: ${JSON.stringify(row).replace(/"/g, '').replace(/([:,])/g, '$1 ')},`.replace(/, }/, ' }'), lod.map(l => l[1] / 3).join(' '));
  kinds[k].piv = WHEELS.map(w => piv[w].map(r2));
}
const n = tag.length / 4, file = zlib.gzipSync(encodeDCB({ source: 'https://github.com/qfennessy/open-cars', licence: 'CC0-1.0', kinds }, { pos: [Int16Array.from(pos), 3], tag: [Uint8Array.from(tag), 4], idx: [n > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx), 1] }), { level: 9 });
fs.writeFileSync(OUT, file); console.log(`public/data/cars.bin: ${n} points, ${(file.length / 1e3).toFixed(0)} KB`);
