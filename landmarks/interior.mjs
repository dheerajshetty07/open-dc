import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Department of the Interior (Stewart Lee Udall Building)', x: -638.6, z: -467.8, front: 180, glow: 0.3, replaces: ['b1991', 'b5424', 'b28013'], lod: [320, 900],
  info: 'Waddy Wood\'s 1936 limestone headquarters, six east-west wings on a central spine, was the first federal building of the New Deal and the first with central air conditioning.' };
// window: glass with a meeting rail, set back in a real reveal
const pane = (tint, bar) => (k, o) => { const a = -o.w / 2, b = o.w / 2; k.mat('glass', tint); k.quad([a, 0, 0], [b, 0, 0], [b, o.h, 0], [a, o.h, 0]); if (k.lod === 0) { k.mat('paint', bar); k.quad([a, o.h * .52, .02], [b, o.h * .52, .02], [b, o.h * .52 + .07, .02], [a, o.h * .52 + .07, .02]); k.quad([-.035, 0, .025], [.035, 0, .025], [.035, o.h, .025], [-.035, o.h, .025]); } };
const STONE = '#d6ccb6', TRIM = '#cbc0a9', BASE = '#b4ada1';
export function build(k) {
  const L = k.lod;
  // middle distance: windows become flat dark quads
  const flat = o => { if (L !== 1) return; k.mat('glass', '#2a353c'); for (const q of o) k.quad([q.x - q.w / 2, q.y, .03], [q.x + q.w / 2, q.y, .03], [q.x + q.w / 2, q.y + q.h, .03], [q.x - q.w / 2, q.y + q.h, .03]); };
  // wall from a to b (ccw seen from above: outside is to the right of travel), y0..y1, with window storeys
  const face = (a, b, y0, y1, { floors = [], bay = 3.4, w = 1.5, end = .9, pier = false, mat = 'limestone', tint = STONE } = {}) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx);
    k.at((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, ry, () => {
      const n = L === 2 ? 0 : Math.floor((len - 2 * end) / bay), s = n ? (len - 2 * end) / n : 0, o = [];
      for (let i = 0; i < n; i++) for (const [fy, fh] of floors) o.push({ x: -len / 2 + end + s * (i + .5), y: fy - y0, w, h: fh, reveal: .28, fill: pane('#2a353c', '#8a8a80') });
      k.mat(mat, tint); flat(o); k.mat(mat, tint); k.wall(len, y1 - y0, L === 1 ? [] : o);
      // bronze-green spandrels stacked between the windows of each bay
      if (pier && L < 2 && floors.length > 1) { k.mat('paint', '#6d6e66'); for (let i = 0; i < n; i++) { const x = -len / 2 + end + s * (i + .5); for (let j = 0; j + 1 < floors.length; j++) { const g0 = floors[j][0] + floors[j][1] - y0, g1 = floors[j + 1][0] - y0; k.quad([x - w / 2, g0 + .12, .025], [x + w / 2, g0 + .12, .025], [x + w / 2, g1 - .12, .025], [x - w / 2, g1 - .12, .025]); } } }
    });
  };
  const roof = (pts, y, tint = '#8d8b86') => { k.mat('roof', tint); k.prism(pts, y - .2, y, { walls: false }); };
  const cornice = (pts, y, closed = true) => { if (L < 2) { k.mat('limestone', TRIM); k.sweep([[0, -.55], [.14, -.45], [.14, -.2], [.34, -.1], [.34, .12], [0, .14]], pts, { closed }); } };
  const F = [[1.0, 2.2], [4.9, 2.3], [8.3, 2.3], [11.7, 2.3], [15.1, 2.3], [18.5, 2.2]];
  const TOP = [[22.6, 2.1], [25.9, 2.0]];
  const block = (x0, x1, z0, z1, y1, floors, opts = {}, y0 = -2) => {
    face([x0, z1], [x1, z1], y0, y1, { floors, ...opts }); face([x1, z1], [x1, z0], y0, y1, { floors, ...opts }); face([x1, z0], [x0, z0], y0, y1, { floors, ...opts }); face([x0, z0], [x0, z1], y0, y1, { floors, ...opts });
    const r = Kit.rect(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2); roof(r, y1 - .5); cornice(r, y1);
  };
  const court = { bay: 3.3, w: 1.5 };
  // five wings across the spine, plus the north (E Street) bar
  for (const [z0, z1] of [[-46, -31], [-76.6, -61.4], [-107.2, -92], [-137.9, -123]]) {
    for (const s of [-1, 1]) {
      const xa = s < 0 ? -51.6 : 8.7, xb = s < 0 ? -11.7 : 48.8;
      face([xa, z1], [xb, z1], -2, 29.4, { floors: [...F, ...TOP], ...court }); face([xb, z0], [xa, z0], -2, 29.4, { floors: [...F, ...TOP], ...court });
      const xe = s < 0 ? -51.6 : 48.8; face(s < 0 ? [xe, z0] : [xe, z1], s < 0 ? [xe, z1] : [xe, z0], 21.6, 29.4, { floors: TOP });
      roof(Kit.rect(xb - xa, z1 - z0, (xa + xb) / 2, (z0 + z1) / 2), 28.9, '#77766c'); cornice([[xa, z1], [xb, z1]], 29.4, false); cornice([[xb, z0], [xa, z0]], 29.4, false);
      // street-front end pavilion
      const e0 = s < 0 ? -56.4 : 48.8, e1 = s < 0 ? -51.6 : 53.5; block(e0, e1, z0, z1, 21.6, F, { bay: 3.0, w: 1.4, pier: true });
    }
  }
  // north bar on E Street
  block(-56.4, 53.6, -153.4, -137.9, 21.6, F, { bay: 3.4, pier: true }); block(-51.6, 48.8, -153.1, -138.2, 29.4, TOP, {}, 21.2);
  block(-58.8, 57.3, -172.8, -153.4, 21.6, F, { bay: 3.4, pier: true }); block(-52, 49, -170, -153.7, 29.4, TOP, {}, 21.2);
  // south bar behind the C Street front
  block(-56.4, 56.8, -15.6, 1.8, 21.6, F, { bay: 3.4, pier: true }); block(-51.6, 48.8, -15.4, -1, 29.4, TOP, {}, 21.2);
  // central spine and its roof house
  for (const [z0, z1] of [[-31, -15.6], [-61.4, -46], [-92, -76.6], [-123, -107.2]]) { face([-11.7, z0], [-11.7, z1], -2, 29.4, { floors: [...F, ...TOP], ...court }); face([8.7, z1], [8.7, z0], -2, 29.4, { floors: [...F, ...TOP], ...court }); cornice([[-11.7, z0], [-11.7, z1]], 29.4, false); cornice([[8.7, z1], [8.7, z0]], 29.4, false); }
  roof(Kit.rect(20.4, 122.5, -1.5, -76.8), 28.95, '#a39f94');
  block(-7.2, 4.3, -150, -18.5, 35.1, [[31, 2.0]], { bay: 4.2 }, 28.5);
  if (L < 2) { k.mat('paint', '#9a9c9c'); for (let z = -100; z <= -64; z += 6) for (const x of [-3.6, .8]) k.at(x, 34.6, z, () => k.cylinder(1.5, 1.0, { seg: 16 })); }
  // two-storey links closing the courts to 18th and 19th Streets
  for (const [z0, z1] of [[-31, -15.6], [-61.4, -46], [-92, -76.6], [-123, -107.2]]) { block(-56.3, -46.6, z0, z1, 7.7, F.slice(0, 2), { bay: 3.2 }); block(44.1, 53.5, z0, z1, 7.7, F.slice(0, 2), { bay: 3.2 }); }

  // ---- C Street front
  const zf = 5.8;
  // flanks
  for (const [x0, x1] of [[-59.4, -15.6], [12.4, 57]]) {
    face([x0, zf], [x1, zf], -2, 4.4, { floors: [[1.0, 2.2]], bay: 3.4, mat: 'granite', tint: BASE });
    face([x0, zf], [x1, zf], 4.4, 21.6, { floors: F.slice(1), bay: 3.4, w: 1.55, end: 1.6, pier: true });
    face([x1, zf], [x1, 1.8], -2, 21.6, {}); face([x0, 1.8], [x0, zf], -2, 21.6, {});
    roof(Kit.rect(x1 - x0, zf - 1.8, (x0 + x1) / 2, (zf + 1.8) / 2), 21.1); cornice([[x0, 1.8], [x0, zf], [x1, zf], [x1, 1.8]], 21.6, false);
    if (L < 2) { k.mat('limestone', TRIM); k.sweep([[0, -.3], [.18, -.25], [.18, .05], [0, .1]], [[x0, zf], [x1, zf]].map(p => p), { closed: false }); k.at(0, 4.4, 0, () => k.sweep([[0, -.25], [.2, -.2], [.2, .1], [0, .15]], [[x0, zf], [x1, zf]], { closed: false })); }
  }
  // central entrance: recessed wall behind giant square piers
  const cx = -1.6, cw = 28;
  k.mat('granite', BASE);
  k.at(cx, -2, zf - .2, () => k.wall(cw, 6.6, [-2, -1, 0, 1, 2].map(i => ({ x: i * 4.3, y: 2.0, w: 2.5, h: 3.8, fill: 'door', tint: '#514430', reveal: .5 })), {}));
  face([-15.6, 3.2], [12.4, 3.2], 4.6, 18.4, { floors: F.slice(1, 5), bay: 4.3, w: 2.1, end: 1.1, pier: true });
  face([-15.6, zf - .2], [-15.6, 3.2], 4.6, 18.4, {}); face([12.4, 3.2], [12.4, zf - .2], 4.6, 18.4, {});
  k.mat('limestone', STONE); for (let i = 0; i < 6; i++) { const x = cx - 10.75 + i * 4.3; k.box(1.25, .5, 1.25, x, 4.6, zf - .35); k.box(1.05, 12.9, 1.05, x, 5.1, zf - .45); k.box(1.35, .5, 1.35, x, 17.9, zf - .35); }
  face([-15.6, zf + .15], [12.4, zf + .15], 18.4, 21.6, {});
  k.mat('limestone', STONE).box(cw, .3, 2.7, cx, 4.35, 4.6).box(cw, .2, 2.75, cx, 18.25, 4.6);
  roof(Kit.rect(cw, zf - 1.6, cx, (zf + 1.6) / 2), 21.1); cornice([[-15.6, zf + .15], [12.4, zf + .15]], 21.6, false);
  k.at(cx, 19.75, zf + .2, () => k.text('DEPARTMENT OF THE INTERIOR', { size: .82, color: '#5a5245' }));
  if (L < 2) {
    k.mat('limestone', TRIM).box(8, 1.0, .3, cx, 21.6, zf);
    for (const s of [-1, 1]) k.at(cx + s * 12.7, 19.4, zf + .2, () => { k.mat('limestone', TRIM); k.ellipsoid(.45, .7, .22, { y: .5, seg: 10 }); k.ellipsoid(.22, .24, .2, { y: 1.3, seg: 8 }); k.limb([0, .8, 0], [-1.2, 1.1, 0], .2, .08, 6); k.limb([0, .8, 0], [1.2, 1.1, 0], .2, .08, 6); });
    // entrance steps, rails and lamps
    k.mat('granite', '#a7a299').at(cx, 0, zf - .2, () => { k.box(23, .45, 1.2, 0, 0, .6); k.at(0, 0, 1.2, () => k.steps(23, 3, .15, .34)); });
    for (const s of [-1, 1]) k.at(cx + s * 12.2, 0, zf + 1.1, () => { k.mat('granite', BASE).box(.9, 1.1, 1.8); k.mat('bronze').at(0, 1.1, 0, () => { k.cylinder(.09, 1.7, { seg: 8 }); k.mat('emissive').ellipsoid(.3, .42, .3, { y: 2.0, seg: 10 }); }); k.light(0, 3, .3, { r: 10, s: .8 }); });
    k.at(cx - 6, 21.6, zf - 1.5, () => k.flag(8)); k.at(cx + 6, 21.6, zf - 1.5, () => k.flag(8, { kind: 'us' }));
  }
}
