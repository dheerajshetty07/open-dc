import { Kit } from '../src/kit/kit.mjs';
// Local origin = centre of the dome, y 0 = memorial floor (9.31 m NAVD88).
export const meta = { name: 'Thomas Jefferson Memorial', x: -114.1, z: 899.6, y: 9.31, front: 0, replaces: ['b24517'], glow: 0.75, lod: [170, 650],
  clear: [[-32, 21], [-29, 46], [-42, 53], [-42, 66], [42, 66], [42, 53], [29, 46], [32, 21], [32, -12], [22, -24], [8, -32], [-8, -32], [-22, -24], [-32, -12]],
  info: 'John Russell Pope designed this open rotunda after the Pantheon and Jefferson\'s own buildings; it was dedicated on 13 April 1943, the 200th anniversary of his birth.' };

const T = Math.PI * 2, D = Math.PI / 180;
const W = 13.95, RF = 23.05, ZF = 28.1;           // architrave face: portico half-width, ring radius, portico front
const H = 12.4;                                   // column height
const M = '#ebe8df', M2 = '#e2ded5', MI = '#fbf6ea', DOME = '#d6d4cc', FL = '#dac9b8', BLK = '#2b2c30', BRZ = '#66584a';

const lineTxt = {
  sw: ['WE HOLD THESE TRUTHS TO BE SELF-', 'EVIDENT: THAT ALL MEN ARE CREATED', 'EQUAL, THAT THEY ARE ENDOWED BY THEIR', 'CREATOR WITH CERTAIN INALIENABLE', 'RIGHTS, AMONG THESE ARE LIFE, LIBERTY', 'AND THE PURSUIT OF HAPPINESS, THAT', 'TO SECURE THESE RIGHTS GOVERNMENTS', 'ARE INSTITUTED AMONG MEN. WE···', 'SOLEMNLY PUBLISH AND DECLARE, THAT', 'THESE COLONIES ARE AND OF RIGHT', 'OUGHT TO BE FREE AND INDEPENDENT', 'STATES···AND FOR THE SUPPORT OF THIS', 'DECLARATION, WITH A FIRM RELIANCE', 'ON THE PROTECTION OF DIVINE', 'PROVIDENCE, WE MUTUALLY PLEDGE', 'OUR LIVES, OUR FORTUNES AND OUR', 'SACRED HONOUR.'],
  nw: ['ALMIGHTY GOD HATH CREATED THE', 'MIND FREE. ALL ATTEMPTS TO INFLUENCE', 'IT BY TEMPORAL PUNISHMENTS OR', 'BURTHENS···ARE A DEPARTURE FROM', 'THE PLAN OF THE HOLY AUTHOR OF', 'OUR RELIGION···NO MAN SHALL BE', 'COMPELLED TO FREQUENT OR SUPPORT', 'ANY RELIGIOUS WORSHIP OR MINISTRY', 'OR SHALL OTHERWISE SUFFER ON', 'ACCOUNT OF HIS RELIGIOUS OPINIONS', 'OR BELIEF, BUT ALL MEN SHALL BE', 'FREE TO PROFESS AND BY ARGUMENT', 'TO MAINTAIN, THEIR OPINIONS IN', 'MATTERS OF RELIGION. I KNOW', 'BUT ONE CODE OF MORALITY FOR', 'MEN WHETHER ACTING SINGLY', 'OR COLLECTIVELY.'],
  ne: ['GOD WHO GAVE US LIFE GAVE US', 'LIBERTY. CAN THE LIBERTIES OF A', 'NATION BE SECURE WHEN WE HAVE', 'REMOVED A CONVICTION THAT THESE', 'LIBERTIES ARE THE GIFT OF GOD?', 'INDEED I TREMBLE FOR MY COUNTRY', 'WHEN I REFLECT THAT GOD IS JUST,', 'THAT HIS JUSTICE CANNOT SLEEP FOR-', 'EVER. COMMERCE BETWEEN MASTER', 'AND SLAVE IS DESPOTISM. NOTHING', 'IS MORE CERTAINLY WRITTEN IN THE', 'BOOK OF FATE THAN THAT THESE', 'PEOPLE ARE TO BE FREE. ESTABLISH', 'THE LAW FOR EDUCATING THE COMMON', 'PEOPLE. THIS IT IS THE BUSINESS', 'OF THE STATE TO EFFECT AND ON', 'A GENERAL PLAN.'],
  se: ['I AM NOT AN ADVOCATE FOR FREQUENT', 'CHANGES IN LAWS AND CONSTITUTIONS.', 'BUT LAWS AND INSTITUTIONS MUST GO', 'HAND IN HAND WITH THE PROGRESS OF', 'THE HUMAN MIND. AS THAT BECOMES', 'MORE DEVELOPED, MORE ENLIGHTENED,', 'AS NEW DISCOVERIES ARE MADE, NEW', 'TRUTHS DISCOVERED AND MANNERS AND', 'OPINIONS CHANGE, WITH THE CHANGE', 'OF CIRCUMSTANCES, INSTITUTIONS MUST', 'ADVANCE ALSO TO KEEP PACE WITH THE', 'TIMES. WE MIGHT AS WELL REQUIRE A', 'MAN TO WEAR STILL THE COAT WHICH', 'FITTED HIM WHEN A BOY AS CIVILIZED', 'SOCIETY TO REMAIN EVER UNDER THE', 'REGIMEN OF THEIR BARBAROUS', 'ANCESTORS.'] };

/** smooth surface through a grid of points rows[i][j]; outward when j runs counter-clockwise from above and i upwards */
function sheet(k, rows, closed) {
  const n = rows.length, m = rows[0].length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const N = rows.map((r, i) => r.map((_, j) => { const l = closed ? r[(j - 1 + m) % m] : r[Math.max(0, j - 1)], q = closed ? r[(j + 1) % m] : r[Math.min(m - 1, j + 1)], a = sub(q, l), b = sub(rows[Math.min(n - 1, i + 1)][j], rows[Math.max(0, i - 1)][j]); const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const L = Math.hypot(...c) || 1; return c.map(v => v / L); }));
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (closed ? m : m - 1); j++) { const q = (j + 1) % m; k.quad(rows[i][j], rows[i][q], rows[i + 1][q], rows[i + 1][j], null, [N[i][j], N[i][q], N[i + 1][q], N[i + 1][j]]); }
}
const oval = (y, rx, rz, n, cx = 0, cz = 0, f) => Array.from({ length: n }, (_, j) => { const a = T * j / n, s = f ? f(a) : 1; return [cx + Math.sin(a) * rx * s, y, cz + Math.cos(a) * rz * s]; });

/** coffer in the cell [u0,u1]x[v0,v1] of the surface S(u,v,depth) */
function coffer(k, S, u0, u1, v0, v1, dep) {
  const ins = [[0, 0], [.13, 0], [.13, dep * .45], [.24, dep * .45], [.24, dep], [.36, dep], [.36, dep * 1.35]].slice(0, k.lod ? 3 : 7), c = ([i, d]) => { const a = (u1 - u0) * i, b = (v1 - v0) * i; return [S(u0 + a, v0 + b, d), S(u1 - a, v0 + b, d), S(u1 - a, v1 - b, d), S(u0 + a, v1 - b, d)]; };
  let p = c(ins[0]); for (let i = 1; i < ins.length; i++) { const q = c(ins[i]); for (let j = 0; j < 4; j++) { const n = (j + 1) % 4; k.quad(p[j], p[n], q[n], q[j]); } p = q; } k.quad(...p);
}

/** the great outline: circle of radius r joined to the portico (half-width w, front z f), all pushed out by o */
function outline(o, N, w = 14.95, r = 24.3, f = 28.5) { w += o; r += o; f += o; const A = Math.asin(w / r), p = []; for (let i = 0; i <= N; i++) { const a = A + (T - 2 * A) * i / N; p.push([Math.sin(a) * r, Math.cos(a) * r]); } p.push([-w, f], [w, f]); return p; }

function statue(k) { // 1.80 m tall model, scaled to 5.8 m
  const n = k.lod ? 12 : 28, L = (a, b, r, s) => k.limb(a, b, r, s, k.lod ? 6 : 12);
  k.box(.86, .05, .74, 0, 0, -.02);
  k.at(0, .05, 0, () => {
    // shoes, stockings, breeches
    for (const [x, z, t] of [[.105, .10, .05], [-.10, .0, -.12]]) { k.ellipsoid(.052, .045, .135, { x: x + t * .3, y: .035, z: z + .06, seg: 12 }); L([x, .07, z], [x * .98, .30, z - .005], .042, .062); L([x * .98, .28, z - .005], [x * .95, .50, z + .015], .064, .058); L([x * .95, .50, z + .015], [x * .8, .90, z * .4], .068, .098); }
    // waistcoat and shirt
    k.mat('castiron', '#75675a');
    sheet(k, [oval(.80, .15, .10, n, 0, .01), oval(.92, .165, .125, n, 0, .02), oval(1.05, .165, .135, n, 0, .02), oval(1.22, .185, .145, n, 0, .015), oval(1.36, .17, .125, n, 0, .005), oval(1.47, .075, .075, n)], true);
    k.mat('castiron', '#54483c');
    // long coat, open in front, with deep folds at the hem
    const m = k.lod ? 14 : 44, rows = [[.10, .315, .285, 48, .07, -.045], [.30, .295, .262, 44, .06, -.04], [.60, .255, .215, 36, .04, -.03], [.88, .222, .178, 30, .018, -.012], [1.02, .208, .165, 27, .006, -.004], [1.20, .222, .172, 26, 0, 0], [1.34, .222, .158, 24, 0, 0], [1.43, .185, .125, 22, 0, -.005], [1.50, .098, .092, 26, 0, -.012]].map(([y, rx, rz, op, rip, cz]) => Array.from({ length: m + 1 }, (_, j) => { const a = (op + (360 - 2 * op) * j / m) * D, s = 1 + rip * Math.sin(a * 11 + 1) + rip * .5 * Math.sin(a * 5); return [Math.sin(a) * rx * s, y, cz + Math.cos(a) * rz * s]; }));
    sheet(k, rows, false);
    // turned-back coat fronts and fur collar
    for (const s of [1, -1]) { const e = rows.map(r => s > 0 ? r[0] : r[m]); for (let i = 0; i < e.length - 1; i++) L([e[i][0], e[i][1], e[i][2]], [e[i + 1][0], e[i + 1][1], e[i + 1][2]], i > 5 ? .032 : .014, i > 4 ? .032 : .014); }
    k.tube([[.10, 1.44, .10], [.125, 1.50, .03], [.10, 1.545, -.06], [0, 1.56, -.10], [-.10, 1.545, -.06], [-.125, 1.50, .03], [-.10, 1.44, .10]], .029, k.lod ? 5 : 9);
    k.mat('castiron', '#5c4f43');
    // arms: left hand holds the rolled Declaration, right hand rests at the coat
    L([.205, 1.355, -.01], [.262, 1.12, -.03], .07, .058); for (const q of [1, -1]) k.ellipsoid(.085, .062, .078, { x: q * .165, y: 1.372, z: -.012, seg: 16 }); L([.262, 1.12, -.03], [.255, .90, .09], .057, .05); k.ellipsoid(.042, .055, .045, { x: .252, y: .85, z: .115, seg: 10 }); L([.25, .905, -.03], [.285, .80, .30], .03, .03);
    L([-.205, 1.355, -.01], [-.268, 1.12, -.035], .07, .058); L([-.268, 1.12, -.035], [-.245, .89, .06], .057, .05); k.ellipsoid(.042, .06, .042, { x: -.238, y: .835, z: .08, seg: 10 });
    // cravat, neck, face, hair and queue
    k.mat('castiron', '#7f7060').ellipsoid(.042, .07, .03, { y: 1.45, z: .092, seg: 12 }); L([0, 1.45, 0], [0, 1.57, .012], .062, .055);
    k.ellipsoid(.072, .105, .09, { y: 1.655, z: .028, seg: 18 }); k.ellipsoid(.046, .042, .05, { y: 1.582, z: .066, seg: 10 }); L([0, 1.683, .112], [0, 1.638, .137], .011, .018); for (const q of [1, -1]) { L([q * .02, 1.688, .104], [q * .05, 1.686, .086], .009, .007); k.ellipsoid(.024, .03, .018, { x: q * .036, y: 1.634, z: .088, seg: 10 }); } L([-.018, 1.603, .102], [.018, 1.603, .102], .006, .006); k.ellipsoid(.085, .06, .075, { y: 1.485, z: .0, seg: 12 });
    k.mat('castiron', '#4c4136').ellipsoid(.086, .085, .094, { y: 1.708, z: -.034, seg: 18 }); for (const q of [-.045, -.015, .015, .045]) L([q, 1.752 - Math.abs(q) * .3, .052], [q * 1.25, 1.782 - Math.abs(q) * .3, -.03], .02, .026, 8); for (const q of [1, -1]) { L([q * .07, 1.735, .018], [q * .078, 1.64, -.008], .024, .028); L([q * .078, 1.68, -.01], [q * .074, 1.615, -.018], .029, .024); L([q * .08, 1.64, -.03], [q * .06, 1.57, -.06], .04, .034); } L([0, 1.64, -.085], [0, 1.47, -.125], .042, .022);
  });
  k.limb([.16, .05, -.24], [.16, .52, -.2], .075, .06); // tobacco and corn support behind the leg
}

export function build(k) {
  const l = k.lod, hi = !l, N = [104, 44, 20][l], SEG = [120, 100, 80][l];
  const col = (r, z) => { const h = H; if (l === 2) { k.box(r * 1.75, h, r * 1.75, 0, 0, 0, 'ud'); return; } const i0 = k.U.length; k.column({ h, r, order: 'ionic', flutes: false, plinth: false }); k.lathe([[r * 1.33, 0], [r * 1.39, r * .08], [r * 1.39, r * .26], [r * 1.35, r * .34]], { seg: 24 }); for (let i = i0; i < k.U.length; i += 2) { k.U[i] = .3 + k.U[i] * .05; k.U[i + 1] *= .31; } }; // tall drums, no vertical joints
  // ------------------------------------------------ floor and the great circular steps
  k.glow(.32).mat('marble', M2); { const ns = l === 2 ? 1 : 17, R = 2.72 / ns, run = 6.7 / ns; let a = outline(0, N); for (let i = 0; i < ns; i++) { const b = outline((i + 1) * run, N), y = -i * R, n = a.length; for (let j = 0; j < n; j++) { const q = (j + 1) % n; if (l === 2) { k.quad([b[j][0], y - R, b[j][1]], [b[q][0], y - R, b[q][1]], [a[q][0], y, a[q][1]], [a[j][0], y, a[j][1]]); continue; } k.quad([a[j][0], y - R, a[j][1]], [a[q][0], y - R, a[q][1]], [a[q][0], y, a[q][1]], [a[j][0], y, a[j][1]]); k.quad([b[j][0], y - R, b[j][1]], [b[q][0], y - R, b[q][1]], [a[q][0], y - R, a[q][1]], [a[j][0], y - R, a[j][1]]); } a = b; } k.prism(a, -5, -2.72, { top: false }); k.lathe([[32.1, -4.2], [32.1, -2.58], [30.55, -2.58]], { seg: SEG, a0: 41 * D, a1: 319 * D }); }
  const fc = Kit.circle(13.15, 48); k.mat('marble', '#d3cdc0').prism(outline(0, N), -.2, 0, { walls: false, holes: [fc] }); k.mat('marble', FL).prism(fc, -.2, 0, { walls: false });
  if (hi) { k.solid(false); for (const [r0, r1] of [[12.0, 12.3], [6.2, 6.4]]) k.mat('marble', '#8f7f74').lathe([[r1, .02], [r0, .02]], { seg: 72 }); k.solid(true); }
  k.mat('marble', M2).both(21.6, () => k.box(2.8, 1.9, 13.6, 0, -4.1, 28.2, 'd')); // low kerbs in the angles beside the portico stair, above the lawn
  // landing, second flight, last steps
  k.mat('marble', M2); k.prism([[-29.2, 39.9], [29.2, 39.9], [29.2, 24], [-29.2, 24]], -6.5, -2.72, {});
  k.at(0, -4.96, 39.9, () => k.steps(51, 14, .16, .4)); k.prism([[-31.4, 48.0], [31.4, 48.0], [31.4, 39.3], [-31.4, 39.3]], -7, -4.96); k.at(0, -5.84, 48.0, () => k.steps(62.8, 5, .176, .4)); k.box(62.8, 1.4, 2, 0, -7.24, 49.0, 'ud');
  k.both(28.4, () => { k.box(5.8, 4.6, 5.3, 0, -7, 42.0, 'd'); k.box(6.2, .42, 5.7, 0, -2.42, 42.0); k.box(5.0, .34, 4.5, 0, -2.0, 42.0, 'd'); k.box(6.1, .5, 5.6, 0, -4.98, 42.0, 'd'); });
  k.glow(.12);
  // terrace retaining wall and the lower planter walls
  const rw = []; { const a0 = Math.atan2(29.5, 33.2), a1 = 156 * D, n = [40, 20, 10][l]; const s = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; s.push([Math.sin(a) * 44.4, Math.cos(a) * 44.4]); } rw.push([-29.5, 39.4], ...s.map(p => [-p[0], p[1]]), [-16, -45.2], [16, -45.2], ...s.reverse(), [29.5, 39.4]); }
  const wallProf = (t, b, w) => [[w / 2, b], [w / 2, t - .22], [w / 2 + .07, t - .2], [w / 2 + .07, t], [-w / 2 - .07, t], [-w / 2 - .07, t - .2], [-w / 2, t - .22], [-w / 2, b]];
  k.mat('marble', M2).sweep(wallProf(-2.45, -7, .55), rw.slice().reverse(), { closed: false, caps: false });
  for (const s of [1, -1]) { const arc = (r, d0, d1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (d0 + (d1 - d0) * i / n) * D; return [s * Math.sin(a) * r, Math.cos(a) * r]; }), n = [18, 8, 5][l];
    for (const p of [arc(63.6, 65, 109, n), [[s * 40.6, 55.5], ...arc(65.2, 38.6, 63.5, n)]]) k.sweep(wallProf(-5.55, -8.2, .5), s > 0 ? p : p.slice().reverse(), { closed: false });
    k.at(0, 0, 0, s * 64.3 * D, () => { k.box(1.3, 2.9, 3.0, 0, -8.2, 64.4, 'd'); k.box(1.46, .16, 3.16, 0, -5.3, 64.4); }); }
  // lower plaza and the curved steps to the Tidal Basin walk
  { const q = [], n = [28, 12, 6][l], A = Math.asin(28.3 / 72); for (let i = 0; i <= n; i++) { const a = -A + 2 * A * i / n; q.push([72 * Math.sin(a), 72 * Math.cos(a) - 11.2]); } const zc = q[0][1], path = [[-38.5, zc], ...q, [38.5, zc]]; k.mat('plaza', '#cdbf9f').prism([...path, [38.5, 49.6], [-38.5, 49.6]], -6.4, -5.78, { walls: false }); k.mat('granite', '#b9b4aa'); const pr = [[0, -5.77]]; for (let i = 0; i < 8; i++) pr.push([.42 * i, -5.77 - .158 * (i + 1)], [.42 * (i + 1), -5.77 - .158 * (i + 1)]); pr.push([3.36, -8.4]); if (l === 2) pr.splice(1, 15, [3.36, -7.03]); k.sweep(pr.reverse(), path, { closed: false, caps: false });
    k.both(40.6, () => { k.box(4.2, 3.7, 6.6, 0, -8.4, zc + .6, 'd'); k.box(4.5, .24, 6.9, 0, -4.8, zc + .6); }); }
  // ------------------------------------------------ columns
  k.glow(.42).mat('marble', M);
  k.ring(26, 22.32, () => col(.81), { start: (47 + 9.85) * D, arc: (266 - 19.7) * D });
  k.glow(.5); k.row(8, 3.77, () => k.at(0, 0, 27.35, () => col(.81))); k.both(13.2, () => k.at(0, 0, 23.6, () => col(.81))); k.both(5.66, () => k.at(0, 0, 23.6, () => col(.81)));
  k.glow(.6); if (l < 2) for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => k.both(1.75, () => { for (const z of [13.85, 15.95]) k.at(0, 0, z, () => col(.66)); }));
  // ------------------------------------------------ cella: four piers around the open room
  k.glow(.88); const ai = Math.asin(4.95 / 13.15), ao = Math.asin(4.95 / 16.6), Q = Math.PI / 2;
  for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Q, () => {
    k.glow(.64).mat('marble', MI).lathe(l === 2 ? [[13.15, H], [13.15, 0]] : [[13.15, H], [13.15, 2.22], [13.07, 2.17], [13.07, 2.02], [13.15, 1.96], [13.15, .62], [13.03, .56], [13.03, .06], [12.93, 0]], { seg: SEG, a0: ai, a1: Q - ai });
    k.glow(.88).mat('marble', M).lathe(l === 2 ? [[16.6, 0], [16.6, H]] : [[16.75, 0], [16.75, .5], [16.6, .58], [16.6, 2.6], [16.69, 2.66], [16.69, 2.84], [16.6, 2.9], [16.6, H - .9], [16.68, H - .85], [16.68, H]], { seg: SEG, a0: ao, a1: Q - ao });
    const zi = Math.cos(ai) * 13.15, zo = Math.cos(ao) * 16.6; k.both(4.95, s => s > 0 ? k.quad([0, 0, zo], [0, 0, zi], [0, H, zi], [0, H, zo]) : k.quad([0, 0, zi], [0, 0, zo], [0, H, zo], [0, H, zi]));
    if (l === 2) return;
    // plain pilasters framing each opening, inside and out
    k.both(0, s => { for (const [r, sg, mt] of [[13.15, -1, MI], [16.6, 1, M]]) { const a = Math.asin(4.95 / r) + .038 * 13.15 / r + .004; k.glow(sg < 0 ? .64 : .88).mat('marble', mt).at(0, 0, 0, s * a, () => { k.box(.98, H - .5, .2, 0, 0, r + sg * .04); k.box(1.08, .5, .3, 0, H - .5, r + sg * .04); k.box(1.08, .6, .34, 0, 0, r + sg * .04); }); } });
  });
  // beams over the screen columns and the ceilings between them
  k.mat('marble', MI).lathe([[13.15, H], [14.5, H], [14.5, 13.0], [15.3, 13.0], [15.3, H], [16.6, H], [16.6, 13.6]], { seg: SEG, crease: .99 });
  k.glow(.6); // room entablature with the great inscription, then the coffered dome
  const CY = 14.75, R = 13.15;
  if (l < 2) k.lathe([[13.15, H], [13.15, H + .42], [13.10, H + .44], [13.10, H + .72], [12.98, H + .8], [12.98, H + .86], [13.13, H + .88], [13.13, H + 1.78], [13.02, H + 1.82], [13.02, H + 2.0], [12.72, H + 2.05], [12.6, H + 2.26], [12.6, H + 2.32], [13.15, H + 2.35]].reverse(), { seg: SEG, crease: .9 });
  if (hi) { k.solid(false).ring(200, 12.94, () => k.box(.2, .17, .2, 0, H + 1.84, 0, 'u')); k.solid(true); }
  k.glow(.48).mat('paint', '#ddd3bf'); if (l < 2) { const mer = y => (2 * Math.atan(Math.exp(y)) - Math.PI / 2), y0 = Math.log(Math.tan(Math.PI / 4 + 2.6 * D)), st = 15 * D, S = (u, v, d) => { const e = mer(v), rr = R + d; return [Math.sin(u) * Math.cos(e) * rr, CY + Math.sin(e) * rr, Math.cos(u) * Math.cos(e) * rr]; }; const yt = y0 + 5 * st, et = mer(yt);
    if (l < 2) { for (let r = 0; r < 5; r++) for (let i = 0; i < 24; i++) coffer(k, S, st * (i + 1), st * i, y0 + r * st, y0 + (r + 1) * st, .42 * Math.cos(mer(y0 + r * st))); } const ringBand = (e0, e1, y = null) => { for (let i = 0; i < 24; i++) { const p = (q, e) => [Math.sin(q * st) * Math.cos(e) * R, y !== null && e === e0 ? y : CY + Math.sin(e) * R, Math.cos(q * st) * Math.cos(e) * R], nn = (q, e) => [-Math.sin(q * st) * Math.cos(e), -Math.sin(e), -Math.cos(q * st) * Math.cos(e)]; k.quad(p(i + 1, e0), p(i, e0), p(i, e1), p(i + 1, e1), null, [nn(i + 1, e0), nn(i, e0), nn(i, e1), nn(i + 1, e1)]); } };
    const nc = l ? 4 : 10, ec = l === 2 ? mer(y0) : et; for (let i = 0; i < nc; i++) ringBand(ec + (Math.PI / 2 - ec) * i / nc, ec + (Math.PI / 2 - ec) * (i + 1) / nc); ringBand(0, mer(y0), CY - .12); if (hi) { k.keep(() => { k.solid(false).mat('emissive', '#ffe6bd'); for (let i = 0; i < 12; i++) { const c = S(st * (i * 2 + .5), y0 + .5 * st, .25); k.ellipsoid(.13, .13, .13, { x: c[0], y: c[1], z: c[2], seg: 6 }); } }); } }
  // peristyle ceiling
  k.glow(.7).mat('marble', M2).lathe(l ? [[16.55, 13.25], [21.7, 13.25]] : [[16.55, 12.55], [16.95, 12.6], [17.0, 12.85], [17.3, 12.9], [17.45, 13.15], [17.7, 13.18], [17.7, 13.25], [20.55, 13.25], [20.55, 13.18], [20.8, 13.15], [20.95, 12.9], [21.25, 12.85], [21.3, 12.6], [21.7, 12.55]], { seg: SEG, a0: 46 * D, a1: 314 * D, crease: .95 });
  // ------------------------------------------------ portico walls
  k.glow(1).mat('marble', M); const zp = 21.0, zc = Math.cos(ao) * 16.6;
  k.both(0, s => { const X = x => s * x, q = (a, b, c, d) => s > 0 ? k.quad(a, b, c, d) : k.quad(b, a, d, c);
    q([X(4.95), 0, zp], [X(4.95), 0, zc - .4], [X(4.95), 13.6, zc - .4], [X(4.95), 13.6, zp]);            // passage side
    const o = [{ x: 0, y: .9, w: 4.0, h: 9.3, arch: true, reveal: 1.0, fill: (k, o) => { k.mat('marble', MI); const n = 10, p = [[-2, 0], [2, 0]]; for (let i = 0; i <= n; i++) p.push([2 * Math.cos(Math.PI * i / n), 7.3 + 2 * Math.sin(Math.PI * i / n)]); for (let i = 1; i < p.length - 1; i++) k.tri([p[0][0], p[0][1], 0], [p[i][0], p[i][1], 0], [p[i + 1][0], p[i + 1][1], 0]); if (l < 2) { k.box(3.9, .28, .16, 0, 7.05, .08); k.box(3.9, .34, .16, 0, 2.2, .08); } } }];
    k.at(X(8.475), 0, zp, () => { k.wall(7.05, 13.6, o); k.trims(o, { w: .42, d: .12, sill: true }); if (l < 2) { k.both(3.1, () => { k.box(.75, H - .5, .14, 0, 0, .07); k.box(.9, .5, .22, 0, H - .5, .11); k.box(.9, .6, .22, 0, 0, .11); }); } });
    k.box(1.95, H, 1.6, X(12.975), 0, 21.1); if (l < 2) { k.box(2.11, .5, 1.76, X(12.975), H - .52, 21.1); k.box(2.11, .6, 1.76, X(12.975), 0, 21.1); }
    q([X(W - .02), 0, 21.5], [X(W - .02), 0, 17.6], [X(W - .02), H, 17.6], [X(W - .02), H, 21.5]);
    k.lathe([[RF - .02, 0], [RF - .02, H]], { seg: SEG, a0: s > 0 ? 36.5 * D : 313 * D, a1: s > 0 ? 47 * D : 323.5 * D });
    k.at(0, 0, 0, s * 47 * D, () => { s > 0 ? k.quad([0, 0, RF], [0, 0, 16.5], [0, 13.3, 16.5], [0, 13.3, RF]) : k.quad([0, 0, 16.5], [0, 0, RF], [0, 13.3, RF], [0, 13.3, 16.5]); if (l < 2) { k.box(1.5, H, .3, -s * .68, 0, RF - .06); k.box(1.62, .5, .46, -s * .68, H - .5, RF - .06); k.box(1.62, .6, .46, -s * .68, 0, RF - .06); } });
    // beams and flat ceilings beside the vault
    k.box(1.41, 1.25, 26.7 - zp, X(5.655), H, (26.7 + zp) / 2, 'fb'); k.mat('marble', M2); k.quad([Math.min(X(6.3), X(12.6)), 13.45, zp], [Math.max(X(6.3), X(12.6)), 13.45, zp], [Math.max(X(6.3), X(12.6)), 13.45, 26.8], [Math.min(X(6.3), X(12.6)), 13.45, 26.8]); k.mat('marble', M); if (hi) for (const z of [23.6]) k.box(6.3, .8, 1.2, X(9.4), H + .25, z, 'u'); });
  { // coffered barrel vault over the entrance
    const RV = 6.3, cy = 9.7, th = Math.asin(4.95 / RV), z0 = 16.62, z1 = 26.66, S = (u, v, d) => [Math.sin(u) * (RV + d), cy + Math.cos(u) * (RV + d), v]; k.mat('paint', '#ddd3bf'); if (l < 2) { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) coffer(k, S, -th + 2 * th * i / 5, -th + 2 * th * (i + 1) / 5, z0 + (z1 - z0) * j / 5, z0 + (z1 - z0) * (j + 1) / 5, .28); } else k.quad(S(-th, z0, 0), S(th, z0, 0), S(th, z1, 0), S(-th, z1, 0));
    k.mat('marble', M); if (l < 2) k.box(9.88, 1.42, .82, 0, H - .015, 16.26, 'lr'); for (const [z, s] of [[z0, 1], [z1, -1]]) for (let i = 0; i < 10; i++) { const a = S(-th + 2 * th * i / 10, z, .1), b = S(-th + 2 * th * (i + 1) / 10, z, .1), c = [0, 13.5, z]; s > 0 ? k.tri(c, b, a) : k.tri(c, a, b); } k.quad([-5.2, 13.6, 15.2], [5.2, 13.6, 15.2], [5.2, 13.6, z0], [-5.2, 13.6, z0]); }
  // ------------------------------------------------ main entablature, ring and portico
  const EN = [[-1.46, 1.35], [-1.46, 0], [0, 0], [0, .34], [.05, .36], [.05, .74], [.09, .76], [.09, 1.0], [.2, 1.1], [.2, 1.17], [0, 1.2], [0, 2.18], [.1, 2.24], [.1, 2.52], [.36, 2.56], [.78, 2.62], [.8, 2.86], [1.0, 3.1], [1.0, 3.2]], en = l === 2 ? [[-1.46, 1.35], [-1.46, 0], [0, 0], [0, 2.2], [1.0, 2.8], [1.0, 3.2]] : EN;
  k.glow(.45).mat('marble', M).at(0, H, 0, () => {
    k.lathe([...en.map(([o, y]) => [RF + o, y - .01]), [RF + .15, 3.24], [RF + .15, 3.64], [RF - .7, 3.64], [RF - .7, 3.3]], { seg: SEG, a0: 37.2 * D, a1: 322.8 * D, crease: .85 });
    k.sweep([...en, [-2.2, 3.22]], [[-W, 17.4], [-W, ZF], [W, ZF], [W, 17.4]], { closed: false, caps: false });
    if (hi) { k.solid(false); const nd = 268; k.ring(nd, RF + .2, () => k.box(.22, .24, .24, 0, 2.27, 0, 'ub'), { start: 38.6 * D, arc: 282.8 * D }); k.row(70, .4, () => k.box(.22, .24, .24, 0, 2.27, ZF + .2, 'ub')); k.both(W + .2, () => { for (let i = 0; i < 22; i++) k.box(.24, .24, .22, 0, 2.27, ZF + .1 - i * .4, 'u'); }); k.solid(true); } });
  // roofs: ring terrace, attic drums, stepped rings, dome
  k.mat('limestone', '#c3c1ba').lathe([[RF - .65, H + 3.3], [16.8, H + 3.45]], { seg: SEG, a0: 34 * D, a1: 326 * D });
  k.glow(.95).mat('marble', M).lathe([[16.95, 15.2], [16.95, 19.5], [17.05, 19.55], [17.05, 19.8], [17.35, 20.05], [17.35, 20.32], [16.9, 20.45], [14.6, 20.62]], { seg: SEG, crease: .9 }); k.glow(.7).lathe([[14.6, 20.62], [14.6, 21.95], [14.72, 22.0], [14.95, 22.2], [14.95, 22.42], [14.15, 22.5]], { seg: SEG, crease: .9 });
  k.glow(.24).mat('marble', DOME); { const p = [[14.15, 22.5]]; let r = 14.0, y = 22.5; const ns = l === 2 ? 2 : 6; for (let i = 0; i < ns; i++) { p.push([r, y], [r, y + 2.1 / ns]); y += 2.1 / ns; r -= 2.6 / ns; } p.push([11.4, 24.6]); k.lathe(p, { seg: SEG, crease: .99 }); const q = [], e0 = Math.acos(11.4 / 15.9), m = [18, 9, 5][l]; for (let i = 0; i <= m; i++) { const e = e0 + (Math.PI / 2 - e0) * i / m; q.push([15.9 * Math.cos(e), 13.5 + 15.9 * Math.sin(e)]); } q[m][0] = 0; k.lathe(q, { seg: SEG, crease: -1 }); }
  // pediment with the Committee of Five by Adolph A. Weinman
  k.glow(.45).mat('marble', M).at(0, H + 3.2, 15.5, () => { k.pediment(29.9, 3.36, 29.1 - 15.5, { rake: .62, sculpt: k => { if (l) { k.box(5.8, 1.5, .3, 0, .06, .15); return; } k.solid(false); k.box(6.0, .16, .42, 0, .02, .21); k.box(5.7, 1.5, .1, 0, .12, .05); k.push().scale(1, 1, .62); const f = (x, h, p, y = .16) => k.at(x, y, .3, 0, () => k.figure(h, p)); f(0, 1.86, 'stand'); f(-.95, 2.3, 'seated'); f(.95, 2.3, 'seated'); f(-1.95, 2.05, 'seated'); f(1.95, 2.05, 'seated'); for (const [x, w] of [[0, .62], [-.95, .7], [.95, .7], [-1.95, .7], [1.95, .7]]) { k.limb([x - w * .3, .5, .16], [x - w * .22, 1.15, .1], .24, .2, 8); k.limb([x + w * .3, .5, .16], [x + w * .22, 1.15, .1], .24, .2, 8); } k.pop(); k.box(.62, .8, .3, -.45, .16, .2); k.box(.75, .07, .36, -.45, .96, .2); for (const x of [-2.6, 2.6]) k.box(.5, 1.15, .22, x, .14, .14); for (const x of [-1.45, 1.45]) k.box(.34, 1.45, .16, x, .14, .1); k.solid(true); } }); });
  if (l < 2) { const sl = Math.atan2(3.36, 14.95), Ls = Math.hypot(3.36, 14.95); k.solid(false); k.both(0, s => k.at(0, H + 3.2 + 3.36, 29.1, () => { k.rotZ(-s * sl); k.box(Ls, .16, .3, s * Ls / 2, -.02, .05); k.box(Ls - .4, .1, .16, s * (Ls - .1) / 2, -.2, .06); if (hi) for (let i = 0; i < 34; i++) k.box(.2, .18, .22, s * (.95 + i * .4), -.84, -.38); })); k.solid(true); }
  if (l === 2) return;
  // ------------------------------------------------ Jefferson
  k.glow(.35).mat('granite', BLK); const oct = (r, y0, y1, r2 = r) => { const a = Kit.circle(r, 8).map(([x, z]) => [x * Math.cos(Math.PI / 8) - z * Math.sin(Math.PI / 8), x * Math.sin(Math.PI / 8) + z * Math.cos(Math.PI / 8)]), n = 8; for (let i = 0; i < n; i++) { const p = a[i], q = a[(i + 1) % n], f = r2 / r; k.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0] * f, y1, q[1] * f], [p[0] * f, y1, p[1] * f]); } k.poly(a.map(p => [p[0] * r2 / r, y1, p[1] * r2 / r])); };
  oct(3.1, 0, .16); oct(2.9, .16, .32); oct(2.15, .32, .6); oct(2.0, .6, .95, 1.55); oct(1.5, .95, 1.72, 1.42); oct(1.62, 1.72, 1.84);
  k.mat('castiron', BRZ).at(0, 1.84, 0, () => { k.scale(5.8 / 1.84); statue(k); });
  k.at(0, 1.34, 1.42, () => { k.text('THOMAS JEFFERSON', { size: .11, color: '#b9b2a2' }); }); k.at(0, 1.14, 1.44, () => k.text('1743–1826', { size: .1, color: '#b9b2a2' }));
  if (hi) { k.solid(false).mat('bronze'); k.ring(12, 3.7, () => { k.cylinder(.13, .03, { seg: 10 }); k.cylinder(.025, .9, { seg: 6 }); k.ellipsoid(.045, .045, .045, { y: .92, seg: 6 }); }); for (let i = 0; i < 12; i++) { if (i === 0 || i === 11) continue; const p = j => [3.7 * Math.sin(T * j / 12), 3.7 * Math.cos(T * j / 12)], a = p(i), b = p(i + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; k.tube([[a[0], .85, a[1]], [m[0], .68, m[1]], [b[0], .85, b[1]]], .015, 5); } k.solid(true); }
  k.glow(meta.glow);
  // benches along the piers, wall panels, wreaths and lettering
  for (const [key, a] of [['nw', 45], ['ne', -45], ['sw', 135], ['se', -135]]) k.at(0, 0, 0, a * D, () => {
    k.mat('marble', MI); k.box(4.2, .14, .55, 0, .42, 12.5); k.both(1.6, () => k.box(.4, .42, .45, 0, 0, 12.55));
    if (!hi) return; k.solid(false); for (const [w, y0, y1] of [[.203, 2.55, 10.35], [.186, 2.77, 10.13]]) { k.both(0, s => k.at(0, 0, 0, s * w, () => k.box(.07, y1 - y0, .08, 0, y0, 13.13))); for (const y of [y0, y1 - .07]) k.lathe([[13.16, y + .07], [13.09, y + .07], [13.09, y], [13.16, y]], { seg: SEG, a0: -w, a1: w, crease: .99 }); }
    k.at(0, 0, 13.02, Math.PI, () => {
      k.mat('bronze', '#1d1a17'); for (const w of [1, -1]) for (let i = 0; i < 14; i++) { const q = (24 + 156 * i / 13) * D * w; k.push().move(Math.sin(q) * .36, 9.05 + Math.cos(q) * .4, .06).rotZ(-q + w * .35); k.ellipsoid(.085, .05, .03, { seg: 6 }); k.pop(); k.push().move(Math.sin(q) * .29, 9.05 + Math.cos(q) * .33, .07).rotZ(-q - w * .5); k.ellipsoid(.07, .035, .025, { seg: 6 }); k.pop(); } k.solid(true);
      lineTxt[key].forEach((s, i) => k.at(0, 8.25 - i * .285, .135, () => k.text(s, { size: .132, color: '#37332c', weight: 600, spacing: .05 }))); }); });
  if (hi) { // I HAVE SWORN UPON THE ALTAR OF GOD ... around the frieze, in short pieces that follow the curve
    const s = 'I HAVE SWORN UPON THE ALTAR OF GOD ETERNAL HOSTILITY AGAINST EVERY FORM OF TYRANNY OVER THE MIND OF MAN'; const wd = c => ({ ' ': .42, I: .38, W: .98, M: .92, O: .76, G: .76, N: .76, D: .74, A: .74, H: .76, V: .74, Y: .74, U: .74, R: .7, T: .65, L: .64, E: .64, F: .6, S: .58 }[c] || .7) + .30; const tot = [...s].reduce((a, c) => a + wd(c), 0), full = 352 * D, iE = [...s.slice(0, s.indexOf('OVER') + 2)].reduce((a, c) => a + wd(c), 0); let u = 0; for (let i = 0; i < s.length; i += 2) { const p = s.slice(i, i + 2), w = [...p].reduce((a, c) => a + wd(c), 0); if (p.trim()) { const t = p.trimEnd(), lead = p.length - p.trimStart().length ? wd(' ') : 0, tw = [...p.trim()].reduce((a, c) => a + wd(c), 0), a = -90 * D - (u + lead + tw / 2 - iE) / tot * full; k.at(0, H + 1.33, 0, a, () => k.at(0, 0, 13.03, Math.PI, () => k.text(p.trim(), { size: .56, color: '#8f8778', weight: 500, spacing: .25 }))); } u += w; } }
  k.light(0, 0, 24.5, { r: 14 }); k.light(0, 0, 8, { r: 14 }); k.light(0, 0, -8, { r: 14 }); k.both(20, () => k.light(0, 0, 0, { r: 12 })); k.light(0, 0, -20, { r: 12 }); k.both(18, () => k.light(0, 0, 36, { r: 16, s: .7 }));
}
