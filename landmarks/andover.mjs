// Andover House, 1200 14th Street NW (2005). Plan and heights: city footprint, 2018 laser points and the 2024 surface model. Fronts: Wikimedia Commons "Thomas Circle facing northwest" (2023)
// and "Northwest corner of Thomas Circle" (2010), which show the south, courtyard and 14th Street sides. No open photo shows N Street and the west end: there the same storeys and materials go on, with plain windows.
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Andover House', x: 247, z: -1939, front: 180, glow: 0, lod: [170, 600], replaces: ['b1135'],
  info: 'Twelve-storey apartment building of 2005 at 14th and N Streets: red brick with a cream stone base and crown, metal bay windows on 14th Street and a tower at the corner.' };
const BRICK = '#a3654b', CREAM = '#cbbfa6', PALE = '#d6ccb5', BAY = '#a5a69c', GLASS = '#2b353c';
const X0 = 247, Z0 = -1939, P = a => a.map(([x, z]) => [x - X0, z - Z0]);
const BASE = 7.55, FH = 2.87, F0 = 4.7, SET = 30.7, TOP = 36.7, floor = i => F0 + FH * i; // floor(0) = second storey; 11 storeys above the ground floor
export function build(k) {
  const L = k.lod;
  /** wall from a to b (a on the left seen from outside), its frame at the foot of the middle. fn(length) */
  const face = (a, b, y, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1]; k.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => fn(Math.hypot(dx, dz))); };
  const FR = { mat: 'paint', tint: '#dcd8cd', w: .07 };
  /** wall of height h standing at height y, with windows at cols [[x, width, first floor, last floor]] */
  const wall = (a, b, y, h, mat, tint, cols, { stone = true, r = .16 } = {}) => face(a, b, y, w => {
    const O = []; for (const [x, ww, f0, f1] of cols(w)) for (let i = f0; i <= f1; i++) { const s = floor(i) + .68 - y; if (s > 0 && s + 1.65 < h) O.push({ x, y: s, w: ww, h: 1.65, reveal: r, fill: 'glass', tint: GLASS, frame: FR, mull: ww > 1.2 ? [2, 2] : [1, 2] }); }
    k.mat(mat, tint);
    if (L < 2) k.wall(w, h, O, { t: .3 }); else { k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]); k.mat('glass', GLASS); for (const o of O) if (o.w > 1.2 || w < 6) k.quad([o.x - o.w / 2, o.y, .03], [o.x + o.w / 2, o.y, .03], [o.x + o.w / 2, o.y + o.h, .03], [o.x - o.w / 2, o.y + o.h, .03]); }
    if (stone && L === 0) { k.mat('precast', PALE).solid(false); for (const o of O) { k.box(o.w + .2, .1, .1, o.x, o.y - .1, .05, 'b'); k.box(o.w + .2, .2, .05, o.x, o.y + o.h, .025, 'b'); } k.solid(true); }
  });
  /** cream frieze between the windows of the top brick storey */
  const frieze = (a, b, cols) => { if (L === 2) return; face(a, b, 0, w => { k.mat('precast', PALE); const e = [-w / 2, ...cols(w).flatMap(c => [c[0] - c[1] / 2, c[0] + c[1] / 2]), w / 2]; for (let i = 0; i < e.length; i += 2) if (e[i + 1] - e[i] > .05) k.box(e[i + 1] - e[i], 1.05, .05, (e[i] + e[i + 1]) / 2, 29.2, .025, 'b'); }); };
  const even = (n, ww, f0 = 2, f1 = 8) => w => Array.from({ length: n }, (_, i) => [(i + .5) * w / n - w / 2, ww, f0, f1]);
  const auto = (ww = .85, sp = 2.8) => w => even(Math.max(1, Math.round(w / sp)), Math.min(ww, w * .5))(w);
  const foot = P([[247, -1919.4], [266.2, -1919.1], [266.3, -1926], [269.2, -1926.1], [269.2, -1928.9], [270.2, -1928.9], [270.2, -1933.6], [269.2, -1933.6], [269.2, -1936.4], [270.2, -1936.4], [270.2, -1940.8], [269.2, -1940.8], [269.2, -1943.5], [270.3, -1943.5], [270.3, -1948], [269.2, -1948], [269.2, -1950.8], [270.6, -1950.8], [270.6, -1960], [263.2, -1960.1], [263.2, -1958.7],
    [260.2, -1958.7], [259.1, -1959.9], [257.1, -1959.9], [256, -1958.7], [249.8, -1958.7], [248.5, -1960], [246.6, -1960], [245.2, -1958.7], [242.4, -1958.7], [241.1, -1959.9], [238.7, -1959.9], [237.6, -1958.7], [231.4, -1958.7], [230.3, -1960], [227.7, -1960], [226.5, -1958.7], [223, -1958.7], [222.7, -1936.1], [224.4, -1934.7]]);
  const court = P([[224.4, -1934.7], [226.1, -1933.2], [230.8, -1933.2], [234.5, -1936.9], [241.8, -1936.8], [243.6, -1938.7], [245.7, -1938.6], [249, -1935], [249, -1932.9], [247.1, -1931.3], [247, -1919.4]]);
  const plan = [...foot, ...court.slice(1, -1)];
  // stone base of two storeys
  for (let i = 0; i + 1 < foot.length; i++) { const w = Math.hypot(foot[i + 1][0] - foot[i][0], foot[i + 1][1] - foot[i][1]); face(foot[i], foot[i + 1], -1.5, () => { const O = []; if (w > 1.7) { const n = Math.max(1, Math.round(w / 2.9)), ww = Math.min(1.5, w / n * .55); for (let j = 0; j < n; j++) { const x = (j + .5) * w / n - w / 2; O.push({ x, y: 2.4, w: ww, h: 2.5, reveal: .25, tint: GLASS, frame: FR, mull: [2, 2] }, { x, y: 1.5 + F0 + .6, w: ww, h: 1.6, reveal: .25, tint: GLASS, frame: FR, mull: [2, 2] }); } }
    k.mat('limestone', CREAM); if (L < 2) k.wall(w, BASE + 1.5, O, { t: .3 }); else { k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, BASE + 1.5, 0], [-w / 2, BASE + 1.5, 0]); k.mat('glass', GLASS); for (const o of O) k.quad([o.x - o.w / 2, o.y, .03], [o.x + o.w / 2, o.y, .03], [o.x + o.w / 2, o.y + o.h, .03], [o.x - o.w / 2, o.y + o.h, .03]); } }); }
  k.mat('precast', PALE).prism(plan, BASE - .1, BASE + .02); if (L < 2) k.sweep([[0, BASE - .3], [.12, BASE - .25], [.12, BASE], [0, BASE + .1]], foot, { closed: false });
  // brick storeys 3 to 10: the main wall runs straight behind the bays
  const main = P([[247, -1919.4], [266.2, -1919.1], [266.3, -1926], [269.2, -1926.1], [269.2, -1950.8], [270.6, -1950.8], [270.6, -1960], [263.2, -1960.1], [263.2, -1958.7], [223, -1958.7], [222.7, -1936.1], [224.4, -1934.7]]);
  const BH = SET - BASE, brick = (a, b, cols) => { wall(a, b, BASE, BH, 'brick', BRICK, cols); frieze(a, b, cols); };
  const S5 = even(5, 1.55, 1); brick(main[0], main[1], S5); // south end: five pairs of sashes
  brick(main[1], main[2], even(2, .85, 1)); brick(main[2], main[3], even(1, .85, 1));
  brick(main[3], main[4], w => [1.3, 8.9, 16.1, 23.1].map(d => [d - w / 2, .85, 1, 8]).concat([5.1, 12.5, 19.7].map(d => [d - w / 2, 1.55, 8, 8]))); // between and above the bays
  brick(main[4], main[5], () => []); brick(main[5], main[6], even(2, .85, 1)); brick(main[6], main[7], even(2, 1.55, 1)); brick(main[7], main[8], () => []);
  brick(main[8], main[9], w => [4.95, 10.3, 20.75, 26.1, 31.5, 34.5, 38.5].map(d => [d - w / 2, 1.55, 1, 8]).concat([[15.65 - w / 2, 1.55, 8, 8]])); brick(main[9], main[10], even(6, 1.55, 1)); brick(main[10], main[11], even(1, .85, 1));
  if (L === 0) face(main[0], main[1], 0, w => { k.mat('precast', PALE).solid(false); for (const j of [1, 3]) { const x = (j + .5) * w / 5 - w / 2; for (const f of [6, 4, 2]) k.box(1.6, FH - 1.65, .06, x, floor(f) + .68 + 1.65, .03, 'b'); } k.solid(true); });
  // second belt course on the corner tower
  if (L < 2) { k.mat('precast', PALE); k.sweep([[0, 10.2], [.12, 10.25], [.12, 10.5], [0, 10.6]], [main[4], main[5], main[6], main[7]], { closed: false }); }
  // metal bays, storeys 3 to 9
  const bay = p => { const y0 = BASE, h = floor(8) - .15 - y0; for (let i = 0; i + 1 < p.length; i++) face(p[i], p[i + 1], y0, w => { const n = w > 3.5 ? 3 : w > 1.7 ? 2 : 1, O = []; for (let f = 1; f <= 7; f++) for (let j = 0; j < n; j++) O.push({ x: (j + .5) * w / n - w / 2, y: floor(f) + .62 - y0, w: Math.min(1.15, w / n - .3), h: 1.75, reveal: .1, tint: GLASS, frame: { mat: 'paint', tint: '#c9c8bf', w: .06 }, mull: [1, 2] });
      k.mat('paint', BAY); if (L < 2) k.wall(w, h, O, { t: .2 }); else { k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]); k.mat('glass', GLASS); for (const o of O) k.quad([o.x - o.w / 2, o.y, .03], [o.x + o.w / 2, o.y, .03], [o.x + o.w / 2, o.y + o.h, .03], [o.x - o.w / 2, o.y + o.h, .03]); } });
    k.mat('paint', BAY).prism(p, y0 + h, y0 + h + .12); if (L < 2) { k.sweep([[0, y0 + h - .1], [.12, y0 + h], [.12, y0 + h + .18], [0, y0 + h + .3]], p, { closed: false }); } };
  for (const [a, b] of [[-1928.9, -1933.6], [-1936.4, -1940.8], [-1943.5, -1948]]) bay(P([[269.2, a], [270.25, a], [270.25, b], [269.2, b]]));
  for (const [a, b, c, d] of [[260.2, 259.1, 257.1, 256], [249.8, 248.5, 246.6, 245.2], [242.4, 241.1, 238.7, 237.6], [231.4, 230.3, 227.7, 226.5]]) bay(P([[a, -1958.7], [b, -1959.95], [c, -1959.95], [d, -1958.7]]));
  // cornice at the setback, terrace behind it
  const ring = [...main, ...court.slice(1, -1)];
  k.mat('roof', '#b9b4a8').prism(ring, SET - .2, SET); k.mat('precast', CREAM); k.sweep([[0, 30.2], [.12, 30.3], [.18, 30.6], [.45, 30.8], [.45, 31.1], [.05, 31.2], [-.3, 31.2], [-.3, SET]], main, { closed: false });
  // courtyard: brick to the roof, with two stacks of balconies
  for (let i = 0; i + 1 < court.length; i++) wall(court[i], court[i + 1], BASE - 7.55, TOP - .35, 'brick', BRICK, w => i === 1 ? [[.4, 1.7, 0, 10]] : i === 2 ? [[-.9, 1.35, 0, 8]] : i === 3 ? [[-2.6, 1.55, 0, 10], [1.6, 1.7, 0, 10]] : i === 9 ? even(3, 1.55, 0, 8)(w) : [], {});
  if (L < 2) for (const [i, x, w] of [[1, .4, 3.2], [3, 1.6, 3.2]]) face(court[i], court[i + 1], 0, () => { for (let f = 0; f < 11; f++) k.at(x, floor(f), 0, () => { k.mat('concrete', '#c9c3b4').box(w, .2, 1.25, 0, -.2, .62); k.mat('paint', '#b9b6aa'); if (L) k.box(w, .95, .05, 0, 0, 1.2); else { k.box(w, .06, .05, 0, .98, 1.2); for (let q = 0; q <= 16; q++) k.box(.03, .98, .03, -w / 2 + q * w / 16, 0, 1.2); for (const s of [1, -1]) k.box(.05, .98, 1.2, s * w / 2, 0, .6); } }); });
  k.mat('precast', PALE).sweep([[0, TOP - .4], [.08, TOP - .35], [.08, TOP], [-.3, TOP], [-.3, 35.7]], court, { closed: false });
  // the two set-back storeys, cream stone with flat piers between the windows
  const up = P([[248, -1919.7], [265.6, -1919.5], [265.9, -1926.6], [266.3, -1950.8], [270.5, -1950.8], [270.5, -1959.9], [261.7, -1959.9], [261.7, -1954.6], [226.2, -1955.1], [225.1, -1954], [224.8, -1935]]), UH = TOP - SET;
  const uc = [w => S5(w).map(c => [c[0], c[1], 9, 10]), even(2, .85, 9, 10), even(8, .85, 9, 10), () => [[0, 1.35, 9, 10]], even(2, .85, 9, 10), even(2, 1.55, 9, 10), () => [], even(12, .85, 9, 10), () => [], even(6, .85, 9, 10)];
  for (let i = 0; i + 1 < up.length; i++) { const tower = i > 2 && i < 7; wall(up[i], up[i + 1], SET, UH, tower ? 'rusticated' : 'limestone', CREAM, uc[i], { r: .2 });
    if (L < 2 && !tower) face(up[i], up[i + 1], SET, w => { const c = uc[i](w), n = c.length; if (n > 1) { k.mat('limestone', CREAM); for (let j = 1; j < n; j++) k.box(.45, UH, .1, (c[j - 1][0] + c[j][0]) / 2, 0, .05, 'b'); } }); }
  k.mat('limestone', CREAM); face(P([[247.05, -1931.3]])[0], P([[248, -1919.7]])[0], SET, w => k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, UH, 0], [-w / 2, UH, 0]));
  k.sweep([[0, TOP - .55], [.1, TOP - .5], [.1, TOP - .15], [.2, TOP - .05], [.2, TOP], [-.3, TOP], [-.3, 35.7]], up, { closed: false });
  k.sweep([[0, TOP - .3], [.35, TOP - .1], [.35, TOP + .35], [-.3, TOP + .35], [-.3, 35.7]], up.slice(3, 8), { closed: false });
  k.mat('roof', '#a8a69f').prism([...up, ...court.slice(1, -1)], 35.5, 35.7);
  // lift and plant penthouse
  k.mat('paint', '#c3b99f').prism(P([[253.9, -1924.3], [257.4, -1924.2], [258.4, -1925.2], [258.7, -1945.7], [251.2, -1945.8], [251.1, -1938.3], [254.1, -1935.8]]), 35.7, 41.6);
}
