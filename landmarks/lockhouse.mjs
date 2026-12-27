import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: "Lockkeeper's House", x: -402.6, z: -259.35, front: 0, glow: 0.3, replaces: ['b1952'], clear: Kit.rect(13, 10), lod: [120, 500],
  info: 'The stone house of about 1837 for the keeper of the Washington City Canal lock, the oldest building on the National Mall.' };
const W = 9.4, D = 5.9, E = 4.0, RH = 2.45;
export function build(k) {
  const L = k.lod;
  let n = 7; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const stones = ['#8d877c', '#9b9486', '#7f7a72', '#a39a89', '#888276', '#94887a'];
  k.mat('granite', '#8a857b'); k.box(W + .12, 1.9, D + .12, 0, -1.5);
  const front = [{ x: -3.1, y: 1.05, w: 1.0, h: 1.55 }, { x: 0, y: .42, w: 1.15, h: 2.3, fill: 'door', tint: '#5b6157' }, { x: 3.1, y: 1.05, w: 1.0, h: 1.55 }];
  const back = front.map(o => ({ ...o })); const side = [{ x: -1.3, y: 1.1, w: .85, h: 1.4 }, { x: 1.3, y: 1.1, w: .85, h: 1.4 }];
  k.sides(W, D, (i, l) => {
    const o = i === 0 ? front : i === 2 ? back : side.map(q => ({ ...q }));
    k.mat('granite', '#918a7e'); k.wall(l, E, o.map(q => q), { t: .5 });
    // rubble stonework standing proud of the wall
    if (L === 0) { k.solid(false); for (let y = .4; y < E - .25;) { const h = .2 + rnd() * .16; for (let x = -l / 2 + .02; x < l / 2 - .1;) { const w = Math.min(.25 + rnd() * .55, l / 2 - x - .02); const hit = o.some(q => x + w > q.x - q.w / 2 - .16 && x < q.x + q.w / 2 + .16 && y + h > q.y - .2 && y < q.y + q.h + .28); if (!hit) { k.mat('granite', stones[(rnd() * stones.length) | 0]); k.box(w - .05, h - .05, .04, x + w / 2, y, .015 + rnd() * .012, 'b'); } x += w; } y += h; } k.solid(true); }
    k.mat('sandstone', '#8d6a58'); for (const q of o) { k.box(q.w + .3, .24, .1, q.x, q.y + q.h, .05, 'b'); if (q.fill !== 'door') k.box(q.w + .24, .13, .14, q.x, q.y - .13, .07, 'b'); }
    // white window frames
    if (L < 2) { k.mat('paint', '#ddd8cc').solid(false); for (const q of o) { for (const s of [1, -1]) k.box(.08, q.h, .06, q.x + s * (q.w / 2 - .04), q.y, -.06); k.box(q.w, .08, .06, q.x, q.y + q.h - .08, -.06); } k.solid(true); }
  });
  // step at the door
  k.mat('sandstone', '#8f8176'); for (const z of [D / 2, -D / 2]) { k.box(1.8, .26, .7, 0, 0, z + (z > 0 ? .35 : -.35)); k.box(1.5, .42, .36, 0, 0, z + (z > 0 ? .18 : -.18)); }
  // gable ends and roof, ridge parallel to the front
  k.mat('granite', '#918a7e');
  for (const s of [1, -1]) k.at(s * W / 2, E, 0, s * Math.PI / 2, () => k.tri([-D / 2, 0, 0], [D / 2, 0, 0], [0, RH, 0]));
  const over = .32, yo = E - over * RH / (D / 2), X = W / 2 + .2;
  k.mat('slate', '#4e5054');
  for (const s of [1, -1]) { const a = [-X * s, yo, s * (D / 2 + over)], b = [X * s, yo, s * (D / 2 + over)], c = [X * s, E + RH, 0], d = [-X * s, E + RH, 0]; k.quad(a, b, c, d); k.mat('paint', '#cfc9bb'); k.quad([b[0], b[1] - .12, b[2]], [a[0], a[1] - .12, a[2]], [d[0], d[1] - .12, d[2]], [c[0], c[1] - .12, c[2]]); k.quad([a[0], a[1] - .12, a[2]], [b[0], b[1] - .12, b[2]], b, a); for (const q of [[a, d], [b, c]]) { const [p, r] = q; const P2 = [p[0], p[1] - .12, p[2]], R2 = [r[0], r[1] - .12, r[2]]; k.quad(P2, p, r, R2); k.quad(p, P2, R2, r); } k.mat('slate', '#4e5054'); }
  k.mat('slate', '#3f4246').box(2 * X, .12, .22, 0, E + RH - .05);
  // end chimneys
  for (const s of [1, -1]) k.at(s * (W / 2 - .45), 0, 0, () => { k.mat('brick', '#84503f').box(.62, 1.9, .9, 0, E + 1.4); k.mat('sandstone', '#8f8176').box(.76, .14, 1.04, 0, E + 3.3); k.mat('paint', '#2b2826'); for (const z of [-.22, .22]) k.box(.26, .24, .26, 0, E + 3.44, z); });
  // dormers
  for (const z of [1, -1]) for (const x of [-2.1, 2.1]) k.at(x, 0, 0, z > 0 ? 0 : Math.PI, () => {
    const zf = 2.15, yb = E + RH * (1 - zf / (D / 2)) - .05, yt = E + 1.75;
    k.mat('paint', '#d9d4c7'); k.at(0, yb, zf, () => k.wall(1.15, yt - yb, [{ x: 0, y: .14, w: .7, h: .8, mull: [2, 2] }], { t: .1 }));
    const zb = D / 2 * (1 - (yt - E) / RH);
    for (const s of [1, -1]) { const A = [s * .575, yb, zf], B = [s * .575, yt, zf], C = [s * .575, yt, zb]; if (s > 0) k.tri(A, C, B); else k.tri(A, B, C); }
    const zr = D / 2 * (1 - (yt + .42 - E) / RH); k.mat('slate', '#4e5054');
    k.quad([0, yt + .42, zf + .14], [0, yt + .42, zr], [-.7, yt - .03, zb], [-.7, yt - .03, zf + .14]); k.quad([.7, yt - .03, zf + .14], [.7, yt - .03, zb], [0, yt + .42, zr], [0, yt + .42, zf + .14]);
    k.mat('paint', '#d9d4c7'); k.tri([-.575, yt, zf], [.575, yt, zf], [0, yt + .4, zf]);
  });
  // tablet by the door
  k.mat('bronze').box(1.18, .55, .04, 1.45, 1.55, D / 2 + .05);
  k.at(1.45, 1.93, D / 2 + .09, () => k.text('LOCK KEEPER’S HOUSE', { size: .052, color: '#d8c890' }));
  k.at(1.45, 1.78, D / 2 + .09, () => k.text('WASHINGTON CITY CANAL', { size: .045, color: '#d8c890' }));
  k.light(0, 3.2, D / 2 + .6, { r: 8, s: .6 });
}
