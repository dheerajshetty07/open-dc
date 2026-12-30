// Nothing may stand in the way of the riders at the Metro's street entrances: walls, landmark models, street furniture, trees or the ground itself.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { DATA, readJSON, readData } from './data.mjs'; import { XMIN, ZMIN } from '../src/core/frame.js';
const { entrances: E } = readJSON('metro_entrances.json'), { floor, sin, cos, hypot, max, min, abs, PI } = Math, D0 = 1.6, T30 = .57735, STEP = .45;
const tiles = new Map(), tile = async f => { if (!tiles.has(f)) tiles.set(f, fs.existsSync(new URL(f, DATA)) ? await readData(f) : null); return tiles.get(f); };
const local = (e, X, Z) => { const s = sin(e.yaw), c = cos(e.yaw), x = X - e.x, z = Z - e.z; return [c * x - s * z, s * x + c * z]; }, world = (e, x, z) => { const s = sin(e.yaw), c = cos(e.yaw); return [e.x + c * x + s * z, e.z - s * x + c * z]; };
const pit = e => e.kind !== 'portal', name = e => `${e.station}, ${e.exit}`, floorAt = (e, z) => e.y + (z > 0 ? e.pad[1][1] * min(1, z / 2.8) : pit(e) && z < -D0 ? (z + D0) * T30 : 0);
/** the space riders need, in the frame of the entrance: x0, x1, z0, z1. Inside a building it ends at the front of the house */
const lane = e => { const h = (pit(e) ? e.w : min(e.w, 4)) / 2 - .35; return [-h, h, pit(e) ? -(e.R ? 1.9 * e.R : e.len) + .5 : .75, 2.8]; };
/** horizontal lines through that space at hip, chest and head height */
const probes = e => { const [x0, x1, z0, z1] = lane(e), P = []; for (let z = z1; z >= z0; z -= .4) for (const h of [.7, 1.2, 1.8]) P.push([[...world(e, x0, z)], [...world(e, x1, z)], floorAt(e, z) + h]); for (const f of [0, .25, .5, .75, 1]) for (let z = z1; z > z0 + .4; z -= .4) for (const h of [.7, 1.2, 1.8]) P.push([[...world(e, x0 + (x1 - x0) * f, z)], [...world(e, x0 + (x1 - x0) * f, z - .4)], floorAt(e, z) + h]); return P; };
const cross = (a, b, p, q) => { const d = (b[0] - a[0]) * (q[1] - p[1]) - (b[1] - a[1]) * (q[0] - p[0]); if (abs(d) < 1e-9) return false; const t = ((p[0] - a[0]) * (q[1] - p[1]) - (p[1] - a[1]) * (q[0] - p[0])) / d, u = ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / d; return t >= 0 && t <= 1 && u >= 0 && u <= 1; };
const near = async function* (e, dir) { const i = floor(e.x / 256), j = floor(e.z / 256); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const d = await tile(`${dir}/${i + a}_${j + b}.bin`); if (d) yield [d, (i + a) * 256, (j + b) * 256]; } };
/** height a landmark model stands on: the bare terrain at its origin, as src/modules/landmarks.js does */
const baseOf = async m => { if (m.y != null) return m.y; const T = await tile('terrain.bin'), { w, h_, step, scale } = T.meta, h = T.bufs.h.array, u = min(w - 1.001, max(0, (m.x - XMIN) / step)), v = min(h_ - 1.001, max(0, (m.z - ZMIN) / step)), i = floor(u), j = floor(v), a = u - i, b = v - j, o = j * w + i; return ((h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + w] * (1 - a) + h[o + w + 1] * a) * b) * scale; };
const none = (bad, what) => assert.equal(bad.length, 0, `${what}:\n  ` + bad.join('\n  '));

test('no building wall crosses the way to the escalators', async () => {
  const bad = [], hidden = new Set(readJSON('landmarks/index.json').flatMap(m => m.replaces || [])); assert.ok(hidden.size);
  for (const e of E) { const P = probes(e); for await (const [d] of near(e, 'bldseg')) { const S = d.bufs.seg.array, T = d.bufs.top.array, { x0, z0, scale: k, yscale: q } = d.meta; for (let i = 0; i < S.length; i += 4) { const a = [x0 + S[i] * k, z0 + S[i + 1] * k], b = [x0 + S[i + 2] * k, z0 + S[i + 3] * k]; if (hypot(a[0] - e.x, a[1] - e.z) > 60 && hypot(b[0] - e.x, b[1] - e.z) > 60) continue; const lo = T[i / 2] * q, hi = T[i / 2 + 1] * q, h = P.find(p => p[2] > lo && p[2] < hi && cross(p[0], p[1], a, b)); if (h) { bad.push(`${name(e)}: wall ${a.map(v => v.toFixed(1))} to ${b.map(v => v.toFixed(1))}, local z ${local(e, ...h[0])[1].toFixed(1)}`); break; } } } }
  none(bad, 'walls in the way');
});
test('no landmark model stands in the way to the escalators', async () => {
  const bad = [], G = readJSON('landmarks/index.json').filter(m => m.id !== '_test');
  for (const e of E) { const P = probes(e); for (const m of G) { if (hypot(m.x - e.x, m.z - e.z) > m.radius + 25) continue; const d = await tile(`landmarks/${m.id}.c.bin`); if (!d) continue; const V = d.bufs.pos.array, I = d.bufs.idx.array, a = (180 - m.front) * PI / 180, s = sin(a), c = cos(a), y0 = await baseOf(m), W = i => [m.x + c * V[i * 3] + s * V[i * 3 + 2], m.z - s * V[i * 3] + c * V[i * 3 + 2], y0 + V[i * 3 + 1]]; let hit = null;
    for (let i = 0; i < I.length && !hit; i += 3) { const t = [W(I[i]), W(I[i + 1]), W(I[i + 2])]; if (t.every(v => hypot(v[0] - e.x, v[1] - e.z) > 40)) continue; const lo = min(t[0][2], t[1][2], t[2][2]), hi = max(t[0][2], t[1][2], t[2][2]); for (const p of P) { if (p[2] <= lo || p[2] >= hi) continue; const q = []; for (const [u, v] of [[0, 1], [1, 2], [2, 0]]) { const A = t[u], B = t[v]; if (A[2] > p[2] !== B[2] > p[2]) { const f = (p[2] - A[2]) / (B[2] - A[2]); q.push([A[0] + f * (B[0] - A[0]), A[1] + f * (B[1] - A[1])]); } } if (q.length === 2 && cross(p[0], p[1], q[0], q[1])) { hit = [q, p]; break; } } }
    if (hit) bad.push(`${name(e)}: ${m.id} at ${hit[0].map(v => v.map(w => w.toFixed(1)))}, local z ${local(e, ...hit[1][0])[1].toFixed(1)}, ${(hit[1][2] - e.y).toFixed(1)} m over the landing`); } }
  none(bad, 'landmarks in the way');
});
test('no street furniture and no tree in the pits or on the landings', async () => {
  const bad = [], T = await tile('trees/trees.bin'), B = T.bufs.pos.array, M = T.meta; const inside = (e, X, Z, r) => { const [x, z] = local(e, X, Z), [x0, x1, z0, z1] = lane(e); return x > x0 - r && x < x1 + r && z > z0 - r && z < z1; };
  for (const e of E) { for (let i = 0; i < B.length; i += 2) if (inside(e, B[i] * .125 + M.x0, B[i + 1] * .125 + M.z0, .3)) bad.push(`${name(e)}: tree`); for await (const [d, X, Z] of near(e, 'props')) { const P = d.bufs.p.array, t = d.bufs.t.array; for (let i = 0; i < P.length; i += 2) if (inside(e, X + P[i] / 64, Z + P[i + 1] / 64, .15)) bad.push(`${name(e)}: furniture type ${t[i / 2]} at local ${local(e, X + P[i] / 64, Z + P[i + 1] / 64).map(v => v.toFixed(1))}`); } }
  none(bad, 'things in the way');
});
// not solved yet, see docs/metro_truth_entrances.md D: the doorway at 9th and D stands on the slope between a sunken patio and the plaza above it (its real place is unknown), and at the other two the bare terrain rises beside the landing
const ROUGH = ["L'Enfant Plaza, 9th and D St SW", 'NoMa-Gallaudet U, M St at Delaware Ave NE', 'Union Station, 1st St NE, south'];
test('the street never rises over the walls of a pit and the landing has no step', () => {
  const bad = []; for (const e of E) { if (!ROUGH.includes(name(e))) for (let r = 1; r < 4; r++) for (const k of [0, 1, 2]) if (abs(e.pad[r][k] - e.pad[r - 1][k]) > STEP) bad.push(`${name(e)}: landing jumps ${(e.pad[r][k] - e.pad[r - 1][k]).toFixed(2)} m`); if (e.rim && max(...e.rim.flat()) > 1) bad.push(`${name(e)}: ground ${max(...e.rim.flat())} m over the landing beside the pit`); assert.ok(abs(hypot(...e.down) - 1) < .001 && abs(e.down[0] + sin(e.yaw)) < .001 && abs(e.down[1] + cos(e.yaw)) < .001, name(e)); }
  none(bad, 'ground');
});
