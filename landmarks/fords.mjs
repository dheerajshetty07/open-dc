import { Kit } from '../src/kit/kit.mjs';
export const meta = {
  name: "Ford's Theatre and Petersen House", x: 818.9, z: -800.3, front: 270, glow: 0.4, lod: [160, 600],
  replaces: ['b26284', 'b28796'],
  info: "Lincoln was shot in this theatre on 14 April 1865 and died the next morning across Tenth Street, in the Petersen boarding house."
};
const BR = '#8d4a3a', WHITE = '#dbd8cf', TRIM = '#e6e2d8';

export function build(k) {
  const L = k.lod;
  const sash = { frame: { mat: 'paint', tint: '#e9e6dd', w: .09 } };
  // ---- the theatre: five bays, x -10..13.3, facade at z = 4.0
  const cx = 1.65, W = 23.2, bay = 4.35, X = i => (i - 2) * bay;
  k.at(cx, 0, 4.0, () => {
    const doors = [0, 1, 2, 3, 4].map(i => ({ x: X(i), y: .45, w: 2.1, h: 3.9, arch: true, fill: (kk, o) => {
      kk.mat('paint', '#e4e1d8').box(o.w - .1, 2.75, .08, 0, 0, .04, 'b'); kk.mat('glass', '#2f3940'); const n = 10, R = o.w / 2 - .05; for (let j = 0; j < n; j++) { const a = Math.PI * j / n, b = Math.PI * (j + 1) / n; kk.tri([0, 2.8, .03], [Math.cos(a) * R, 2.8 + Math.sin(a) * R, .03], [Math.cos(b) * R, 2.8 + Math.sin(b) * R, .03]); }
      if (kk.lod === 0) { kk.mat('paint', '#b9b6ac').box(.05, 2.7, .03, 0, 0, .1); for (const s of [-1, 1]) for (const [y, h] of [[.3, .8], [1.35, 1.2]]) kk.box(.65, h, .03, s * .48, y, .1); kk.box(o.w - .1, .12, .12, 0, 2.72, .08); kk.mat('paint', TRIM); for (let j = 1; j < 6; j++) { const a = Math.PI * j / 6; kk.limb([0, 2.85, .06], [Math.cos(a) * R, 2.85 + Math.sin(a) * (R - .05), .06], .025, .025, 4); } }
    }, reveal: .5 }));
    k.mat('paint', WHITE).wall(W, 5.3, doors);
    const win = []; for (let i = 0; i < 5; i++) for (const y of [.8, 5.4]) win.push({ x: X(i), y, w: 1.35, h: 2.95, arch: 'seg', mull: [2, 4], reveal: .28, ...sash });
    k.at(0, 5.3, 0, () => k.mat('brick', BR).wall(W, 9.3, win));
    // water table and door hoods
    k.mat('paint', TRIM).box(W + .2, .3, .3, 0, 5.15, .15, 'b');
    if (L < 2) {
      k.solid(false);
      for (const o of win) { const y = 5.3 + o.y + o.h; // white hood moulds with keystones and sills
        k.mat('paint', TRIM); k.box(o.w + .5, .2, .22, o.x, y, .11, 'b'); for (const s of [-1, 1]) k.box(.2, .55, .18, o.x + s * (o.w / 2 + .12), y - .5, .09, 'b'); k.box(.3, .42, .26, o.x, y + .04, .13, 'b'); k.box(o.w + .35, .18, .26, o.x, 5.3 + o.y - .18, .13, 'b'); }
      for (const o of doors) { const n = L ? 5 : 9, R = o.w / 2 + .1; k.mat('paint', TRIM); for (let j = 0; j < n; j++) { const a = Math.PI * j / n, b = Math.PI * (j + 1) / n, yy = o.y + o.h - o.w / 2; k.limb([o.x + Math.cos(a) * R, yy + Math.sin(a) * R, .04], [o.x + Math.cos(b) * R, yy + Math.sin(b) * R, .04], .09, .09, 6); } }
      k.solid(true);
    }
    // brick pilasters with stone bases and caps
    for (let i = 0; i <= 5; i++) { const x = Math.max(-W / 2 + .35, Math.min(W / 2 - .35, (i - 2.5) * bay)); k.mat('brick', BR).box(.62, 8.5, .24, x, 5.45, .12, 'b'); k.mat('paint', TRIM).box(.82, .3, .38, x, 5.45, .19, 'b'); k.box(.82, .42, .4, x, 13.5, .2, 'b'); }
    // entablature, pediment
    k.mat('brick', BR).box(W, .6, .25, 0, 13.92, .12, 'b');
    k.mat('paint', TRIM).sweep([[0, 14.5], [.35, 14.55], [.35, 14.85], [.8, 15.05], [.82, 15.35], [-.3, 15.45]], [[-W / 2, 0], [W / 2, 0]], { closed: false });
    k.box(W, .14, .5, 0, 13.85, .25, 'b');
    if (L === 0) for (let x = -W / 2 + .25; x < W / 2; x += .5) k.box(.22, .24, .35, x, 14.72, .5);
    // pediment: brick tympanum inside white raking cornices
    const hw = 8.6, y0 = 15.4, h = 4.6;
    k.mat('paint', TRIM).box(hw * 2 + .4, .25, 1.1, 0, y0, .0);
    k.mat('brick', BR); k.tri([-hw + .6, y0 + .2, .1], [hw - .6, y0 + .2, .1], [0, y0 + h - .3, .1]);
    k.mat('paint', TRIM);
    for (const s of [-1, 1]) { const a = [s * (hw + .25), y0 + .2], b = [0, y0 + h + .2], a2 = [s * (hw - .75), y0 + .2], b2 = [0, y0 + h - .42];
      const P = s < 0 ? [a, a2, b2, b] : [a2, a, b, b2]; const F = .55, Bk = -.5; k.quad(...P.map(p => [p[0], p[1], F]));
      k.quad([b[0], b[1], F], [b[0], b[1], Bk], [a[0], a[1], Bk], [a[0], a[1], F]); k.quad([a[0], a[1], F], [a[0], a[1], Bk], [b[0], b[1], Bk], [b[0], b[1], F]);
      k.quad([a2[0], a2[1], F], [a2[0], a2[1], .1], [b2[0], b2[1], .1], [b2[0], b2[1], F]); k.quad([b2[0], b2[1], F], [b2[0], b2[1], .1], [a2[0], a2[1], .1], [a2[0], a2[1], F]); }
    // brick shoulders either side of the pediment
    k.mat('brick', BR); for (const s of [-1, 1]) k.box(W / 2 - hw - .1, .7, .5, s * (hw + (W / 2 - hw) / 2 + .05), 15.4, -.25);
    // steps and rails to each door, hanging sign, lamps
    for (const o of doors) { k.mat('granite').box(2.8, .15, .9, o.x, 0, .45); k.box(2.8, .3, .5, o.x, 0, .25); if (L < 2) { k.mat('iron'); for (const s of [-1, 1]) k.at(o.x + s * 1.35, 0, 0, () => { k.tube([[0, 1.45, .1], [0, 1.1, .9]], .03, 5); k.box(.05, 1.4, .05, 0, 0, .12); k.box(.05, 1.1, .05, 0, 0, .9); }); } }
    if (L < 2) {
      k.mat('paint', '#f1eee5').box(1.5, 1.0, .1, 6.6, 3.0, .7); k.mat('iron').box(.05, .05, .75, 6.6, 4.05, .37);
      k.at(6.6, 3.55, .77, () => k.text("FORD'S", { size: .26, color: '#2a2622' })); k.at(6.6, 3.18, .77, () => k.text('THEATRE', { size: .24, color: '#2a2622' }));
      for (const x of [-6.4, 2.3]) k.at(x, 0, 3.2, () => { k.mat('iron').cylinder(.08, 3.1, { seg: 8 }); k.mat('glass', '#ffdfa0'); k.mat('emissive', '#ffdca0').box(.38, .55, .38, 0, 3.15); k.mat('iron').box(.55, .1, .55, 0, 3.1); k.box(.5, .12, .5, 0, 3.7); k.box(.2, .22, .2, 0, 3.82); });
    }
    k.light(-6, 0, 5, { r: 12 }); k.light(6, 0, 5, { r: 12 });
  });
  // body of the house and its slate gable roof (ridge front to back)
  k.mat('brick', '#84473a').prism([[-10, 3.3], [-10, -29.3], [12.9, -29.3], [12.9, 3.3]], -1.5, 15.1, { top: false });
  k.mat('slate', '#474c54'); const e = 15.1, r = 21.0;
  k.quad([13.0, e, 3.4], [13.0, e, -29.4], [cx, r, -29.4], [cx, r, 3.4]); k.quad([-10.1, e, -29.4], [-10.1, e, 3.4], [cx, r, 3.4], [cx, r, -29.4]);
  k.mat('brick', '#84473a'); k.tri([-10, e, 3.5], [12.9, e, 3.5], [cx, r - .05, 3.5]); k.tri([12.9, e, -29.3], [-10, e, -29.3], [cx, r - .05, -29.3]);
  k.mat('paint', '#cfcabd').box(4, 1.5, 3, cx, 19.9, -6); k.mat('slate').box(4.4, .2, 3.4, cx, 21.4, -6);
  if (L < 2) for (const s of [-1, 1]) for (let z = -24; z <= -2; z += 5.5) k.at(s < 0 ? -10 : 12.9, 0, z, s * Math.PI / 2, () => { for (const y of [6, 10.6]) { k.mat('paint', TRIM).box(1.5, 2.8, .08, 0, y, .02, 'b'); k.mat('glass').box(1.2, 2.5, .04, 0, y + .15, .08, 'b'); } });
  // rear wings within the same footprint
  k.mat('brick', '#80493c'); k.prism([[-16, -15.5], [-16, -29.3], [-10, -29.3], [-10, -15.5]], -1.5, 13); k.prism([[-13.5, 3], [-13.5, -15.5], [-10, -15.5], [-10, 3]], -1.5, 11.2); k.prism([[12.9, -12], [12.9, -29.4], [11.9, -29.4], [11.9, -12]], -1.5, 11);

  // ---- Star Saloon, south of the theatre: three storeys of brick over a painted shopfront
  const house = (x0, x1, z, h, col, ground, nb) => {
    const w = x1 - x0, x = (x0 + x1) / 2;
    k.at(x, 0, z, () => {
      const lo = []; for (let i = 0; i < nb; i++) lo.push({ x: (i - (nb - 1) / 2) * (w / nb), y: .3, w: w / nb - .7, h: 2.9, fill: i === 0 ? 'door' : 'glass', mull: [2, 3], ...sash });
      k.mat('paint', ground).wall(w, 3.8, lo);
      const up = []; for (const y of [.8, 4.1]) for (let i = 0; i < nb; i++) up.push({ x: (i - (nb - 1) / 2) * (w / nb), y, w: 1.15, h: 2.1, mull: [2, 4], reveal: .2, ...sash });
      k.at(0, 3.8, 0, () => { k.mat('brick', col).wall(w, h - 3.8, up); k.trims(up, { mat: 'paint', tint: TRIM, w: .09, d: .07, head: true }); if (L < 2) for (const o of up) { k.mat('paint', TRIM).box(o.w + .35, .22, .18, o.x, o.y + o.h + .09, .09, 'b'); k.box(o.w + .3, .12, .2, o.x, o.y - .12, .1, 'b'); } });
      k.mat('paint', TRIM).box(w, .3, .3, 0, 3.7, .14, 'b'); k.mat('paint', '#d6d0c2').box(w, .25, .45, 0, h - .25, .15, 'b'); k.mat('brick', col).box(w, .5, .3, 0, h, -.15);
    });
    k.mat('brick', col).prism([[x0, z - .5], [x0, -12.3], [x1, -12.3], [x1, z - .5]], -1.5, h - .1, { top: false }); k.mat('roof', '#7d7a75').prism(Kit.rect(w, z + 12.3, x, (z - 12.3) / 2), h - .2, h - .05, { walls: false });
  };
  house(13.3, 20.9, 4.2, 11.6, '#8a4c3a', '#c9cbc8', 3);
  if (L < 2) { k.mat('paint', '#1f2a24').box(4.2, .55, .08, 17.1, 3.15, 4.42); k.at(17.1, 3.22, 4.47, () => k.text('STAR SALOON', { size: .34, color: '#e8d9a0' })); }
  // the narrow red-painted house to the north
  house(-13.5, -10, 4.0, 11.6, '#8c3a30', WHITE, 2);
  k.mat('paint', '#7d342c').box(3.9, .7, .6, -11.75, 11.9, 3.9);

  // ---- Petersen House across Tenth Street, facing back at the theatre
  k.at(-7.1, 0, 28.9, Math.PI, () => {
    const w = 7.0, B = 1.7; // raised basement
    k.mat('limestone', '#bfb6a4').wall(w, B, [{ x: 1.7, y: .25, w: 1.0, h: .95, mull: [2, 2], ...sash }]);
    const o = [{ x: -2.2, y: 0, w: 1.3, h: 2.95, fill: 'door', tint: '#24332a', reveal: .25 }];
    for (const x of [0, 2.2]) o.push({ x, y: .6, w: 1.05, h: 2.2, mull: [2, 4], reveal: .16, ...sash });
    for (const y of [3.9, 6.9]) for (const x of [-2.2, 0, 2.2]) o.push({ x, y, w: 1.05, h: y > 5 ? 1.7 : 2.1, mull: [2, 3], reveal: .16, ...sash });
    k.at(0, B, 0, () => {
      k.mat('brick', '#9a5444').wall(w, 9.1, o);
      if (L < 2) for (const q of o) {
        k.mat('paint', '#e7e2d6').box(q.w + .4, .22, .16, q.x, q.y + q.h, .08, 'b'); if (q.fill === 'door') { for (const s of [-1, 1]) k.box(.16, q.h, .14, q.x + s * .73, q.y, .07, 'b'); continue; }
        k.box(q.w + .2, .12, .18, q.x, q.y - .12, .09, 'b');
        for (const s of [-1, 1]) { k.mat('wood', '#2e4436').box(.5, q.h, .08, q.x + s * (q.w / 2 + .27), q.y, .04, 'b'); if (L === 0) for (let j = 1; j < 9; j++) k.mat('paint', '#22332a').box(.38, .05, .03, q.x + s * (q.w / 2 + .27), q.y + j * q.h / 9, .095, 'b'); }
      }
      k.mat('paint', '#e2ddd0').box(w + .1, .35, .5, 0, 8.85, .15);
    });
    // stoop: steps run along the wall up to the landing at the door
    k.mat('granite', '#b6b2a8'); k.box(1.8, B, 1.3, -2.2, 0, .65);
    for (let i = 0; i < 9; i++) k.box(.3, B - (i + 1) * B / 10, 1.2, -1.15 + i * .3, 0, .68);
    if (L < 2) { k.mat('iron'); k.fence([[-3.1, 1.3], [-1.3, 1.3]], { h: .95 }); k.at(0, B, 0, () => k.fence([[-3.1, 1.3], [-1.3, 1.3]], { h: .95 })); k.tube([[-1.3, B + .95, 1.3], [1.55, 1.0, 1.3]], .035, 6); for (let i = 0; i <= 9; i++) k.box(.03, .9, .03, -1.15 + i * .3, B - (i + 1) * B / 10, 1.3); k.fence([[-3.1, .05], [-3.1, 1.3]], { h: .95 });
      k.mat('bronze').box(.75, .5, .05, 1.1, B + 3.15, .06); k.at(1.1, B + 3.3, .1, () => k.text('PETERSEN HOUSE', { size: .085, color: '#e8d9a0' }));
    }
    k.light(0, 0, 3, { r: 9, s: .7 });
  });
  // its body and pitched green metal roof (ridge parallel to the street)
  k.mat('brick', '#8e4e40').prism([[-10.6, 29.4], [-10.6, 40.4], [-3.6, 40.4], [-3.6, 29.4]], -1.5, 10.8, { top: false });
  k.mat('seam', '#6f9484'); k.quad([-3.55, 10.75, 29.0], [-10.65, 10.75, 29.0], [-10.65, 12.6, 34.6], [-3.55, 12.6, 34.6]); k.quad([-10.65, 10.75, 40.45], [-3.55, 10.75, 40.45], [-3.55, 12.6, 34.6], [-10.65, 12.6, 34.6]);
  k.mat('brick', '#8e4e40'); k.tri([-10.6, 10.75, 29.4], [-10.6, 10.75, 40.4], [-10.6, 12.55, 34.6]); k.tri([-3.6, 10.75, 40.4], [-3.6, 10.75, 29.4], [-3.6, 12.55, 34.6]);
  for (const x of [-10.3, -3.9]) k.box(.55, 2.2, 1.0, x, 11.2, 34.6);
}
