// Every shared dimension of the Metro cars, in one place. Numbers only: no imports, no drawing.
// Sources: docs/metro_truth_outside.md (A1..A6) and docs/metro_truth_inside.md (A1..A10). [E] = estimate there, [?] = not established, plainest choice made here.
//
// AXES  Metres. y = height above top of rail, x = distance from the centre line, z = along the car. Cab end towards -z, coupled end towards +z.
//
// FLAT x AND TRUE x  The body shell is drawn "flat" (side wall at x = HW for every height) and bend() in trainkit.js then folds it to the real section below:
//   true x = flat x * lean(y).  Anything drawn in a body file's shell() or in shellIn() uses flat x; use flatX(x, y) to place something at a true x.
//   Anything drawn in gear() or fitIn() (bumper, coupler, seats, poles) uses true x and is never bent.
//
// WHO DRAWS WHAT
//   body7.js        7000 series outside: sides, front, ends, roof, its decals (RECTS7, paint7) and its shader branches (SURF7)
//   body6.js        3000/6000 series outside: the same three, RECTS6, paint6, SURF6
//   traininside.js  both interiors: walls, ceiling, floor, seats, poles, screens, line map, RECTSI, paintInside, SURFI
//   trainmat.js     lighting shared by all: station and sky reflections, glass, lamps, signs, far windows
//   trainkit.js     geometry tools, surface ids (X), trucks and underfloor; train.js: instancing and levels of detail; riders.js: people

export const CAR = 22.86, FLOOR = 1.03;
/** half width the flat shell is drawn at (outside, inside), and lengths: HL = coupled end wall, ZC = where the side meets the cab moulding, ZF = tip of the cab face (the older cab has its own two, ZC6 and ZF6 in body6.js) */
export const HW = 1.546, HI = 1.45, HL = 11.22, ZC = -10.80, ZF = -11.40;
/** lower edge of the side, eave, top of the boxes under the floor */
export const SKIRT = .77, EAVE = 3.09, UNDER_TOP = .87;
/** body section [y, true half width], straight between the points. The fold a rider sees is the one at CREASE */
export const CREASE = 1.72, SECTION = [[.60, 1.335], [1.02, 1.524], [CREASE, 1.546], [EAVE, 1.31]];
/** roof, flat x: corner and shallow crown */
export const ROOF = [[HW, EAVE], [1.515, 3.150], [1.41, 3.205], [1.1, 3.265], [.6, 3.305], [0, 3.32]];
export function halfWidth(y) { const S = SECTION; if (y <= S[0][0]) return S[0][1]; for (let i = 1; i < S.length; i++) if (y <= S[i][0]) { const [a, p] = S[i - 1], [b, q] = S[i]; return p + (q - p) * (y - a) / (b - a); } return S.at(-1)[1]; }
export const lean = y => halfWidth(y) / HW, flatX = (x, y) => x / lean(y);

// Window sizes are OUTER sizes of the frame or rubber; the glass is smaller by `rim` all round.
/** 7000 series */
export const T7 = {
  old: 0,
  doors: [-7.35, 0, 7.35], doorHalf: .635, doorTop: 2.97, leafBack: .042,
  leaf: { half: .23, y: [1.85, 2.825], r: .15, rim: .035 }, // window in each door leaf, glass .39 x .905
  win: { w: 1.12, y: [1.85, 2.83], r: .14, pitch: 1.28, group: 3.675, rim: .072 }, // glass .98 x .84
  endWin: { z: [9.105, 10.085], rim: .072 }, // end zone, glass .84 wide [E], place [?]
  cabWin: { z: [-10.43, -9.68], y: [1.74, 2.80], r: .11, rim: .072 }, // [?]
  sign: { at: [-3.675, 3.675], half: .555, y: [2.875, 3.06], led: { half: .47, y: [2.9025, 3.0325] } }, // two pills a side
  number: { y: 2.885, h: .15, cab: .33, end: .36 }, cloud: { z: [-9.52, -8.14], y: [1.02, 2.98] }, // car number, .44 wide, centre `cab` / `end` metres from the end of the side; pixel M, cab cars only
  ribs: { y0: .99, pitch: .082, n: 6 }, // centre of the lowest bead
  /** inside. cove = flat [x, y]: wall top, lip, foot of the light row, edge of the flat ceiling. light = flat x of the light row */
  inside: { cabWall: -9.58, cove: [[HI, 2.87], [1.40, 2.885], [1.175, 3.06], [.85, 3.11]], light: [1.12, .885], ceil: 3.11 },
  /** seat pairs across the car on both sides, [z, f]: f = side of the back rest, so the rider faces -f along z */
  rows: [[2.55, 1], [3.31, 1], [4.04, -1], [4.80, -1], [-2.55, -1], [-3.31, -1], [-4.04, 1], [-4.80, 1], [9.77, 1], [10.53, 1]], rowsNoCab: [[-9.77, -1], [-10.53, -1]],
  /** seat pairs along the wall, [z, side]: side = +1 is the +x wall; .99 long, facing the aisle. bays = wheelchair places without a seat */
  sidePairs: [[-8.69, 1], [-8.69, -1], [-6.02, 1], [-6.02, -1], [-1.34, -1], [1.34, 1], [6.02, 1], [6.02, -1], [8.69, 1], [8.69, -1]], bays: [[-1.34, 1], [1.34, -1]], pairLength: .99,
};
/** 3000 and 6000 series */
export const T6 = {
  old: 1,
  doors: [-8.15, 0, 8.15], doorHalf: .635, doorTop: 2.97, leafBack: .042, // +-.15
  leaf: { half: .24, y: [1.90, 2.89], r: .15, rim: .035 },
  win: { w: 1.52, y: [1.86, 2.90], r: .16, pitch: 1.63, group: 4.07, rim: .060 },
  endWin: { z: [9.85, 10.93], y: [1.80, 2.84], rim: .060 }, // coupled end, scaled from refs/tout_v7.jpg; heights from tout_w7.jpg
  cabWin: { z: [-10.62, -9.64], y: [1.77, 2.80], r: .13, rim: .072 }, // +-.15, see D in the outside document; the band edges run past its top and bottom in refs/t6k_6.jpg
  /** one sign a side, on the upper band: at +z on the +x side, at -z on the -x side; the measured top (3.12) is above the eave, so 3.08 */
  sign: { z: 2.44, half: .565, y: [2.91, 3.08] },
  number: { y: 2.875, h: .15, cab: -9.60, end: 10.87 }, small: { z: -10.30, y: 1.585, h: .070 }, logo: { at: [-6.87, 6.87], half: .25, y: [1.90, 2.535] }, // plate centres in z; small = second number under the driver's window
  band: [CREASE, 2.80], seam: 1.28, stripes: { z0: -11.00, w: .10, z1: -10.70 }, louvre: { w: .55, y: [2.855, 3.05], cab: -10.13, end: 10.22 }, // stripes: red, white, blue of width w from the cab corner back
  inside: { cabWall: -9.30, cove: [[HI, 2.93], [1.40, 2.945], [1.175, 3.07], [.85, 3.11]], light: [1.12, .885], ceil: 3.11 }, // heights [?], as in the 7000
  /** plan by eye from refs/tin_c9, e1, e5, e7 [?]: three rows towards the middle door, three towards the end door, open floor by the end doors. 56 seats; published are 64 and 68 */
  rows: [[1.97, 1], [2.79, 1], [3.61, 1], [4.35, -1], [5.17, -1], [5.99, -1], [-1.97, -1], [-2.79, -1], [-3.61, -1], [-4.35, 1], [-5.17, 1], [-5.99, 1], [9.75, 1], [10.55, 1]], rowsNoCab: [],
  sidePairs: [], bays: [[-1.20, 1], [1.20, -1]], pairLength: .99,
};
export const typeOf = old => old ? T6 : T7;
export const doorsOf = old => typeOf(old).doors;
export const seatRows = (old, cab) => { const T = typeOf(old); return cab ? T.rows : [...T.rows, ...T.rowsNoCab]; };
export const sidePairsOf = (old, cab) => { const T = typeOf(old); return T.sidePairs.filter(([z]) => !cab || z - .5 > T.inside.cabWall); };
/** FOR riders.js. Every single seat of a car: { x, z } = middle of the sitter's hips, h = top of the cushion above FLOOR, dx, dz = the way the sitter faces (car axes), side = sideways seat by a door (feet in the aisle), pair = seats with the same number are neighbours, wall = window side */
export function seatsOf(old, cab) { const L = []; let n = 0; for (const [z, f] of seatRows(old, cab)) for (const s of [-1, 1]) { for (const u of [.6775, 1.1725]) L.push({ x: s * u, z: z + f * .04, h: .45, dx: 0, dz: -f, side: false, pair: n, wall: u > 1 }); n++; } for (const [z, s] of sidePairsOf(old, cab)) { for (const u of [-.2475, .2475]) L.push({ x: s * 1.115, z: z + u, h: .45, dx: -s, dz: 0, side: true, pair: n, wall: false }); n++; } return L; }
/** FOR riders.js. Places to stand and what to hold: { x, z } = feet, px, pz = the pole. Poles stand on both sides of every doorway (7000: x .75 beside the glass; older: x .53 at the partition), and at every row by the aisle */
export function standsOf(old, cab) { const L = [], T = typeOf(old), a = cab ? T.inside.cabWall : -HL; for (const d of T.doors) for (const s of [-1, 1]) for (const m of [-1, 1]) { const bay = d === 0 && m === -s; if (bay || old && d && Math.sign(d) !== m || old && cab && d < 0 && m < 0) continue; L.push({ x: s * .62, z: d + m * .42, px: s * (old ? .53 : .75), pz: d + m * (old ? .705 : .79), door: true }); } for (const [z, f] of seatRows(old, cab)) if (Math.abs(z) < T.doors[2] && z > a) for (const s of [-1, 1]) L.push({ x: s * .16, z: z + f * .34, px: s * (old ? .47 : .417), pz: z + f * .336, door: false }); return L; }
/** passenger and cab windows of one side, z0 < z1; end = end zone, cab = driver's window */
export function windowsOf(T, cab) { const W = [], w = T.win; for (const h of [-1, 1]) for (const k of [-1, 0, 1]) { const c = h * w.group + k * w.pitch; W.push({ z0: c - w.w / 2, z1: c + w.w / 2, y: w.y, r: w.r, rim: w.rim }); } const e = T.endWin, m = { y: e.y || w.y, r: w.r, rim: e.rim, end: 1 }; W.push({ z0: e.z[0], z1: e.z[1], ...m }); if (cab) { const c = T.cabWin; W.push({ z0: c.z[0], z1: c.z[1], y: c.y, r: c.r, rim: c.rim, cab: 1 }); } else W.push({ z0: -e.z[1], z1: -e.z[0], ...m }); return W; }

/** cars of a train from the front: cab = has a cab, flip = turned round (cab towards the rear), no = added to the train's first car number.
 *  7000: A-B-B-A sets, a pair A-B-B-A-B-A in six cars; cab cars even, middle cars odd. Older: every car has a cab, pairs back to back. */
const seen = {};
export function consist(old, n) { return seen[(old ? 'o' : 's') + n] ||= Array.from({ length: n }, (_, c) => { if (old) return { cab: true, flip: c % 2 === 1, no: c }; const k = c % 4, short = c - k + 4 > n; if (short) return { cab: c % 2 === 1 || n < 2, flip: c % 2 === 1, no: c - k + [1, 0][c % 2] + (k > 1 ? 2 : 0) }; return { cab: k === 0 || k === 3, flip: k === 3, no: c - k + [0, 1, 3, 2][k] }; }); }
