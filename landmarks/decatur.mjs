// Decatur House (Benjamin Henry Latrobe, 1818), 748 Jackson Place at H Street. Front = east (Lafayette Square), +x north (H Street).
import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Decatur House', x: -260, z: -1167, front: 90, replaces: ['b1754', 'b1749'], lod: [160, 600], glow: 0.2,
  info: "One of the first private houses on Lafayette Square, designed by Latrobe for naval hero Stephen Decatur; now the home of the White House Historical Association's education centre." };
const BRICK = '#97493a', brick = k => k.mat('brick', BRICK), stone = k => k.mat('limestone', '#cfc4ae');
const face = (k, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz / L, dx / L), () => fn(L)); };
const box4 = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
const pane = (k, o) => { k.mat('glass'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); };
export function build(k) {
  const L = k.lod, X0 = -6.7, X1 = 10.4, Z0 = -5.8, Z1 = 10, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
  const sash = (x, y, h, w = 1.3, mull = [3, 4]) => ({ x, y, w, h, mull, reveal: .2, fill: L ? pane : 'glass', frame: { mat: 'paint', tint: '#e9e6dc', w: .08 } });
  const lintels = (k, o) => { if (L > 1) return; stone(k); for (const q of o) { k.box(q.w + .36, .3, .12, q.x, q.y + q.h, .06, 'b'); k.box(q.w + .24, .13, .2, q.x, q.y - .13, .1, 'b'); } };
  const shut = (k, o) => { k.mat('paint', '#4a5a4a'); k.quad([-o.w / 2, 0, 0], [o.w / 2, 0, 0], [o.w / 2, o.h, 0], [-o.w / 2, o.h, 0]); k.mat('paint', '#303b30'); k.box(.04, o.h, .03, 0, 0, .02); if (L === 0) for (let y = .12; y < o.h; y += .16) k.box(o.w - .12, .03, .03, 0, y, .02); };
  const wall = (len, xs, door, blind = []) => {
    const o = xs.flatMap((x, j) => [sash(x, 1.6, 2.35), sash(x, 5.45, 3.0, 1.3, [3, 5]), sash(x, 9.85, 1.75, 1.3, [3, 3])].filter((_, f) => !(door === j && f === 0)).map(q => blind.includes(j) ? { ...q, fill: shut } : q));
    brick(k); const d = door === undefined ? [] : [{ x: xs[door], y: .75, w: 1.45, h: 2.75, fill: 'door', tint: '#24302a', mull: [2, 1], reveal: .3 }, ...[-1.15, 1.15].map(q => ({ x: xs[door] + q, y: 1.3, w: .45, h: 2.2, mull: [1, 4], frame: { mat: 'paint', tint: '#e9e6dc', w: .06 } })), { x: xs[door], y: 3.6, w: 2.75, h: 1.2, fill: 'void', arch: 'seg', reveal: .22 }];
    k.wall(len, 12.4, [...o, ...d]); lintels(k, o);
    if (door !== undefined) { const x = xs[door]; k.mat('glass'); const R = 1.375; for (let i = 0; i < 10; i++) { const a = Math.PI * i / 10, b = Math.PI * (i + 1) / 10; k.tri([x, 3.6, -.2], [x + Math.cos(a) * R, 3.6 + Math.sin(a) * .85, -.2], [x + Math.cos(b) * R, 3.6 + Math.sin(b) * .85, -.2]); }
      k.mat('paint', '#e9e6dc'); if (L < 2) { for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; k.limb([x, 3.62, -.15], [x + Math.cos(a) * R * .97, 3.6 + Math.sin(a) * .83, -.15], .025, .025, 4); } k.box(2.9, .14, .2, x, 3.47, -.1); }
      stone(k); for (let i = 0; i < 14; i++) { const a = Math.PI * i / 14, b = Math.PI * (i + 1) / 14, p = (q, e) => [x + Math.cos(q) * (R + e), 3.6 + Math.sin(q) * (1.2 + e), .05]; k.quad(p(a, 0), p(a, .24), p(b, .24), p(b, 0)); }
      k.mat('granite'); k.at(x, 0, 0, () => k.steps(3.2, 5, .15, .34)); if (L < 2) { k.mat('iron'); for (const q of [-1.55, 1.55]) { k.tube([[x + q, 1.7, .15], [x + q, 1.0, 1.75]], .03, 6); for (const [z, y] of [[.15, .75], [.95, .45], [1.75, .05]]) k.box(.035, 1.0, .035, x + q, y, z); } k.mat('emissive'); for (const q of [-2, 2]) k.box(.2, .34, .18, x + q, 2.9, .2); } k.light(x, 2.6, 1.5, { r: 8 }); }
    stone(k); k.box(len + .06, .2, .16, 0, 4.95, .05); k.mat('paint', '#e4dfd2'); k.box(len + .1, .24, .22, 0, 11.95, .08); k.box(len + .3, .14, .42, 0, 12.3, .18); if (L === 0) for (let x = -len / 2 + .15; x < len / 2; x += .34) k.box(.16, .14, .14, x, 12.16, .22, 'b');
  };
  // main block
  const P = box4(X0, X1, Z0, Z1);
  k.mat('granite', '#8f897e'); k.sweep([[.1, -1.5], [.1, .75], [0, .8]], Kit.ccw(P));
  k.at(cx, 0, Z1, () => wall(X1 - X0, [-4.9, 0, 4.9], 1));
  k.at(X1, 0, cz, Math.PI / 2, () => wall(Z1 - Z0, [-5.4, -1.8, 1.8, 5.4], undefined, [0, 3]));
  k.at(X0, 0, cz, -Math.PI / 2, () => wall(Z1 - Z0, [-4.5, 0, 4.5]));
  k.at(cx, 0, Z0, Math.PI, () => wall(X1 - X0, [-5, 0, 5]));
  // low hipped slate roof and chimneys
  k.mat('slate', '#525860'); k.at(cx, 12.42, cz, () => k.hip(X1 - X0, Z1 - Z0, 2.5, { over: .3 }));
  for (const x of [X0 + 1.1, X1 - 1.1]) for (const z of [cz - 3.6, cz + 3.6]) { brick(k); k.box(.8, 3.0, 1.5, x, 12.6, z); stone(k); k.box(.95, .18, 1.65, x, 15.6, z); k.mat('brick', '#7c3a2e'); for (const d of [-.4, .4]) k.box(.28, .4, .28, x, 15.78, z + d); }
  // two-storey service wing running back along H Street
  const W = box4(2.8, 9.8, -35.5, Z0);
  k.mat('granite', '#8f897e'); k.sweep([[.08, -1.5], [.08, .4], [0, .45]], Kit.ccw(W));
  for (const [a, b] of [[[9.8, Z0], [9.8, -35.5]], [[9.8, -35.5], [2.8, -35.5]], [[2.8, -35.5], [2.8, Z0]]]) face(k, a, b, len => { const n = Math.floor(len / 3.3); const o = Array.from({ length: n }, (_, j) => (j - (n - 1) / 2) * 3.3).flatMap(x => [sash(x, 1.3, 2.0, 1.15), sash(x, 4.7, 1.8, 1.15)]); brick(k); k.wall(len, 7.4, o); lintels(k, o); k.mat('paint', '#e4dfd2'); k.box(len + .1, .26, .24, 0, 7.3, .08); });
  k.mat('slate', '#525860'); const ze = -35.8; k.quad([10.15, 7.5, Z0], [10.15, 7.5, ze], [6.3, 9.6, ze], [6.3, 9.6, Z0]); k.quad([2.45, 7.5, ze], [2.45, 7.5, Z0], [6.3, 9.6, Z0], [6.3, 9.6, ze]); brick(k); k.tri([9.8, 7.5, -35.5], [2.8, 7.5, -35.5], [6.3, 9.45, -35.5]); k.tri([2.8, 7.5, Z0 - .02], [9.8, 7.5, Z0 - .02], [6.3, 9.45, Z0 - .02]); for (const z of [-20, -34.6]) { brick(k); k.box(.8, 2.4, 1.0, 6.3, 8.8, z); }
}
