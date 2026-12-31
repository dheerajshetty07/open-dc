// Colour of a clear sky, worked out from the air itself: sunlight scattered by air (Rayleigh) and haze (Mie), absorbed by ozone, plus an estimate of
// light scattered more than once. Written for this project after S. Hillaire, "A Scalable and Production Ready Sky and Atmosphere Rendering Technique"
// (2020), which also gives the measured coefficients. The result is a small table for one height of the sun. No three.js here, so the tests can run it.
const RG = 6360, RT = 6460, PI = Math.PI, { sqrt, exp, max, min, cos, sin, abs } = Math; // kilometres
const RAY = [5.802e-3, 13.558e-3, 33.1e-3], OZ = [0.650e-3, 1.881e-3, 0.085e-3]; // per km at sea level
const HAZE = 1.7, MIE = 3.996e-3 * HAZE, MIEX = 4.44e-3 * HAZE, G = 0.72; // summer air over the river is hazier than the clean reference
export const NA = 24, NE = 28; // table: away from the sun, up
/** straight up is the last row; rows crowd towards the horizon */
export const rowAngle = j => (j / (NE - 1)) ** 2 * PI / 2;
/** the first column looks towards the sun, the last one away from it */
export const colAngle = i => 2 * Math.asin(i / (NA - 1));
const topDist = (r, mu) => max(0, -r * mu + sqrt(max(0, r * r * (mu * mu - 1) + RT * RT))), hits = (r, mu) => mu < 0 && r * r * (mu * mu - 1) + RG * RG > 0;
const air = h => [exp(-h / 8), exp(-h / 1.2), max(0, 1 - abs(h - 25) / 15)];
// how much sunlight arrives at height h when the sun's zenith cosine is mu
const TH = 24, TM = 96, TR = new Float32Array(TH * TM * 3), muOf = (h, j) => { const lo = -sqrt(max(0, 1 - (RG / (RG + h)) ** 2)); return lo + (1 - lo) * (j / (TM - 1)) ** 2; };
const hOf = i => 100 * (i / (TH - 1)) ** 2;
function transmit() {
  for (let i = 0; i < TH; i++) for (let j = 0; j < TM; j++) { const h = hOf(i), r = RG + h, mu = muOf(h, j), L = topDist(r, mu), n = 40; let a = 0, b = 0, c = 0;
    for (let k = 0; k < n; k++) { const t = (k + .5) / n, s = t * t * L, ds = 2 * t * L / n, d = air(max(0, sqrt(r * r + s * s + 2 * r * s * mu) - RG)); a += d[0] * ds; b += d[1] * ds; c += d[2] * ds; }
    for (let q = 0; q < 3; q++) TR[(i * TM + j) * 3 + q] = exp(-(RAY[q] * a + MIEX * b + OZ[q] * c)); }
}
const out = [0, 0, 0];
function sunAt(h, mu) {
  const lo = -sqrt(max(0, 1 - (RG / (RG + h)) ** 2)); if (mu <= lo) { out[0] = out[1] = out[2] = 0; return out; }
  const x = sqrt(min(1, h / 100)) * (TH - 1), y = sqrt((mu - lo) / (1 - lo)) * (TM - 1), i = min(TH - 2, x | 0), j = min(TM - 2, y | 0), u = x - i, v = y - j, o = (i * TM + j) * 3, p = o + TM * 3;
  for (let q = 0; q < 3; q++) out[q] = (TR[o + q] * (1 - v) + TR[o + 3 + q] * v) * (1 - u) + (TR[p + q] * (1 - v) + TR[p + 3 + q] * v) * u; return out;
}
// light that has bounced at least twice, the same from every side: table over the sun's zenith cosine and height
const MH = 5, MM = 24, MS = new Float32Array(MH * MM * 3);
function bounce() {
  for (let i = 0; i < MH; i++) for (let j = 0; j < MM; j++) { const r = RG + .02 + 40 * (i / (MH - 1)) ** 2, ms = -.3 + 1.3 * j / (MM - 1), S = [0, 0, 0], F = [0, 0, 0], nd = 32;
    for (let k = 0; k < nd; k++) { const mu = 1 - 2 * (k + .5) / nd, az = k * 2.39996, sd = sqrt(1 - mu * mu), cs = mu * ms + sd * cos(az) * sqrt(max(0, 1 - ms * ms)), gr = hits(r, mu), L = gr ? -r * mu - sqrt(max(0, r * r * (mu * mu - 1) + RG * RG)) : topDist(r, mu), n = 10, T = [1, 1, 1]; let r1 = r, m1 = ms;
      for (let q = 0; q < n; q++) { const t = (q + .5) / n, s = t * t * L, ds = 2 * t * L / n; r1 = sqrt(r * r + s * s + 2 * r * s * mu); m1 = (r * ms + s * cs) / r1; const h = max(0, r1 - RG), d = air(h), I = sunAt(h, m1); for (let c = 0; c < 3; c++) { const sc = RAY[c] * d[0] + MIE * d[1], ex = RAY[c] * d[0] + MIEX * d[1] + OZ[c] * d[2], st = exp(-ex * ds), w = T[c] * sc * (1 - st) / max(ex, 1e-9); S[c] += w * I[c] / (4 * PI); F[c] += w; T[c] *= st; } }
      if (gr) { const I = sunAt(0, m1); for (let c = 0; c < 3; c++) S[c] += T[c] * I[c] * max(0, m1) * .2 / PI; } }
    for (let c = 0; c < 3; c++) MS[(i * MM + j) * 3 + c] = S[c] / nd / (1 - F[c] / nd); }
}
const bo = [0, 0, 0];
function bounced(h, ms) { const x = min(1, sqrt(max(0, h) / 40)) * (MH - 1), y = min(1, max(0, (ms + .3) / 1.3)) * (MM - 1), i = min(MH - 2, x | 0), j = min(MM - 2, y | 0), u = x - i, v = y - j, o = (i * MM + j) * 3, p = o + MM * 3; for (let q = 0; q < 3; q++) bo[q] = (MS[o + q] * (1 - v) + MS[o + 3 + q] * v) * (1 - u) + (MS[p + q] * (1 - v) + MS[p + 3 + q] * v) * u; return bo; }
let ready = false;
/** one direction: el and az in radians, az counted from the sun; sun = sine of the sun's height. Sunlight outside the air = 1. */
export function skyAt(el, az, sun, res = [0, 0, 0]) {
  if (!ready) { transmit(); bounce(); ready = true; }
  const r = RG + .02, mu = sin(max(el, 0)), sd = cos(max(el, 0)), cs = mu * sun + sd * cos(az) * sqrt(max(0, 1 - sun * sun)), L = topDist(r, mu), n = 22, T = [1, 1, 1]; res[0] = res[1] = res[2] = 0;
  const pr = 3 / (16 * PI) * (1 + cs * cs), pm = 3 / (8 * PI) * (1 - G * G) * (1 + cs * cs) / ((2 + G * G) * (1 + G * G - 2 * G * cs) ** 1.5);
  for (let k = 0; k < n; k++) { const t = (k + .5) / n, s = t * t * L, ds = 2 * t * L / n, r1 = sqrt(r * r + s * s + 2 * r * s * mu), h = max(0, r1 - RG), m1 = (r * sun + s * cs) / r1, d = air(h), I = sunAt(h, m1), B = bounced(h, m1);
    for (let c = 0; c < 3; c++) { const a = RAY[c] * d[0], b = MIE * d[1], ex = a + MIEX * d[1] + OZ[c] * d[2], st = exp(-ex * ds); res[c] += T[c] * ((a * pr + b * pm) * I[c] + (a + b) * B[c]) * (1 - st) / max(ex, 1e-9); T[c] *= st; } }
  res[1] = max(res[1], .95 * sqrt(res[0] * res[2])); return res; // three colours stand in for the whole spectrum, which would leave twilight violet: keep green near its neighbours
}
/** rgb rows from the horizon up, columns from the sun round to the side away from it */
export function skyTable(sun, data = new Float32Array(NA * NE * 3)) { const c = [0, 0, 0]; for (let j = 0; j < NE; j++) for (let i = 0; i < NA; i++) data.set(skyAt(rowAngle(j), colAngle(i), sun, c), (j * NA + i) * 3); return data; }
