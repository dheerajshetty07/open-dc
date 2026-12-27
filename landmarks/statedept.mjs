import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Harry S Truman Building (U.S. Department of State)', x: -1141.7, z: -545.8, front: 180, glow: 0.3, replaces: ['b2039'], lod: [350, 1000],
  info: 'Headquarters of the State Department: the 1941 War Department building on 21st Street, greatly extended westward in 1961 with the diplomatic entrance on C Street.' };
// window: glass with a meeting rail, set back in a real reveal
const pane = (tint, bar) => (k, o) => { const a = -o.w / 2, b = o.w / 2; k.mat('glass', tint); k.quad([a, 0, 0], [b, 0, 0], [b, o.h, 0], [a, o.h, 0]); if (k.lod === 0) { k.mat('paint', bar); k.quad([a, o.h * .52, .02], [b, o.h * .52, .02], [b, o.h * .52 + .07, .02], [a, o.h * .52 + .07, .02]); k.quad([-.035, 0, .025], [.035, 0, .025], [.035, o.h, .025], [-.035, o.h, .025]); } };
const NEW = '#d9d2c0', OLD = '#d2c7ae', TRIM = '#c6bca6', BASE = '#8f8b85';
// volumes: [x0, x1, z0, z1, top, style]. Faces that fall inside a taller neighbour are dropped.
const V = [
  [-128.4, 8.8, 42, 73.6, 23.1, 'new'], [8.8, 124, 42, 73.6, 23.15, 'new'],
  [-128.7, 9.2, -87.4, -64, 23.9, 'new'],
  [-90.3, -66.5, -80, 42, 27.2, 'new'], [-66.5, -14.4, -80, -63.6, 27.25, 'new'],
  [-14.4, 9.2, -80, 42, 27.3, 'new'], [-83, 1.6, -27, -3.6, 30.8, 'new'], [-67, -14.5, -3.6, 4.9, 23.9, 'new'],
  [-125.6, -90.3, -73, 0, 5.4, 'new'], [-125.7, -90.3, -26.8, 0, 10.5, 'new'], [-122.6, -90.3, 0, 42, 5.8, 'new'],
  [19.1, 37.4, -90.3, -1, 25.6, 'old'], [37.4, 49.4, -58, -33, 22.3, 'old'], [49.4, 78.4, -33.2, -1, 25.5, 'old'],
  [78.5, 95.3, -71.3, -20, 27.4, 'old'], [95.3, 124, -20, -.8, 22.4, 'old'],
  [20.8, 123.6, -.8, 13.8, 22.45, 'old'], [101.6, 125.7, 16, 42, 19, 'old'], [76.6, 101.6, 13.8, 37.8, 22.3, 'old'],
  [44.1, 76.6, 13.8, 37.8, 8.5, 'old'], [51.4, 101.6, 37.8, 42, 8.4, 'old'],
  [82.9, 126.4, -92, -66, 19, 'old'], [9.2, 19.1, -66, 42, 5.5, 'old'], [37.4, 49.4, -33, -1, 2.7, 'old'],
];
export function build(k) {
  const L = k.lod;
  // middle distance: windows become flat dark quads
  const flat = o => { if (L !== 1) return; k.mat('glass', '#2a353c'); for (const q of o) k.quad([q.x - q.w / 2, q.y, .03], [q.x + q.w / 2, q.y, .03], [q.x + q.w / 2, q.y + q.h, .03], [q.x - q.w / 2, q.y + q.h, .03]); };
  const inside = (x, z, y) => V.some(v => x > v[0] && x < v[1] && z > v[2] && z < v[3] && v[4] >= y);
  const floorsUpTo = top => { const f = []; for (let y = 1.1; y + 2.6 < top; y += 3.7) f.push([y, 2.15]); return f; };
  const face = (a, b, y1, style) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len, nx = -uz, nz = ux, ry = Math.atan2(-dz, dx);
    // split the edge into runs by the height of whatever stands directly outside it
    const cuts = [0]; for (const v of V) for (const t of ux ? [(v[0] - a[0]) / ux, (v[1] - a[0]) / ux] : [(v[2] - a[1]) / uz, (v[3] - a[1]) / uz]) if (t > .05 && t < len - .05) cuts.push(t); cuts.push(len); cuts.sort((p, q) => p - q);
    const runs = [];
    for (let i = 0; i + 1 < cuts.length; i++) { const t0 = cuts[i], t1 = cuts[i + 1]; if (t1 - t0 < .05) continue; const m = (t0 + t1) / 2, x = a[0] + ux * m + nx * .12, z = a[1] + uz * m + nz * .12; let h = -2; for (const v of V) if (x > v[0] && x < v[1] && z > v[2] && z < v[3]) h = Math.max(h, v[4]); if (h >= y1 - .06) continue; const last = runs[runs.length - 1]; if (last && Math.abs(last[2] - h) < .01 && Math.abs(last[1] - t0) < .06) last[1] = t1; else runs.push([t0, t1, h]); }
    for (const [t0, t1, h] of runs) {
      const l = t1 - t0, m = (t0 + t1) / 2, y0 = h;
      k.at(a[0] + ux * m, y0, a[1] + uz * m, ry, () => {
        const bay = style === 'new' ? 3.3 : 3.9, w = style === 'new' ? 1.7 : 1.55, end = 1.2, n = L === 2 ? 0 : Math.floor((l - 2 * end) / bay), s = n > 0 ? (l - 2 * end) / n : 0, fl = floorsUpTo(y1 - .5).filter(f => f[0] > y0 + .6), o = [];
        for (let i = 0; i < n; i++) for (const [fy, fh] of fl) o.push({ x: -l / 2 + end + s * (i + .5), y: fy - y0, w, h: fh, reveal: style === 'new' ? .22 : .35, fill: pane('#28343c', '#9a9a92') });
        flat(o); k.mat('limestone', style === 'new' ? NEW : OLD); k.wall(l, y1 - y0, L === 1 ? [] : o);
        if (L < 2 && fl.length > 1) {
          if (style === 'old') { k.mat('paint', '#77766d'); for (let i = 0; i < n; i++) { const x = -l / 2 + end + s * (i + .5); for (let j = 0; j + 1 < fl.length; j++) { const g0 = fl[j][0] + fl[j][1] - y0, g1 = fl[j + 1][0] - y0; k.quad([x - w / 2, g0 + .14, .025], [x + w / 2, g0 + .14, .025], [x + w / 2, g1 - .14, .025], [x - w / 2, g1 - .14, .025]); } } }
          else { k.mat('limestone', TRIM); for (const [fy] of fl) k.box(l - 2 * end + .6, .14, .16, 0, fy - y0 - .14, .08, 'b'); }
        }
        if (y0 < 0 && l > 3) { k.mat('granite', BASE); k.box(l, 2.6, .06, 0, 0, .0, 'bud'); }
      });
    }
  };
  // granite base strip is drawn behind the windows, so keep it below the first sill
  for (const [x0, x1, z0, z1, h, style] of V) {
    face([x0, z1], [x1, z1], h, style); face([x1, z1], [x1, z0], h, style); face([x1, z0], [x0, z0], h, style); face([x0, z0], [x0, z1], h, style);
    k.mat('roof', '#a7a6a1'); k.prism(Kit.rect(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2), h - .7, h - .45, { walls: false });
  }
  // rooftop plant storeys
  if (L < 2) for (const [x0, x1, z0, z1, y, h] of [[-82, -8.5, 42, 57, 22.6, 7.6], [1, 20, 42, 52, 22.6, 7.6], [68, 90, 42, 52, 22.6, 9], [-13, 8, -52, -42, 26.8, 5], [-60, -44, -23, -8, 30.3, 3], [-37, -22, -23, -8, 30.3, 3]]) { k.mat('precast', '#c9c4b6').box(x1 - x0, h, z1 - z0, (x0 + x1) / 2, y, (z0 + z1) / 2); k.mat('roof', '#8f8e8a').box(x1 - x0 - .6, .12, z1 - z0 - .6, (x0 + x1) / 2, y + h, (z0 + z1) / 2); }
  if (L === 0) { k.mat('paint', '#3c4658'); for (let x = 22; x < 80; x += 4) k.box(3.2, .1, 6, x, 23.0, 61); }
  // glass-roofed pavilion at the north-east
  k.mat('limestone', NEW).box(32, 7.8, 32, 106, -2, -46); k.mat('glass', '#5f7f8a').box(26, .9, 26, 106, 5.8, -46); k.mat('paint', '#e4e4df'); for (let x = -12; x <= 12; x += 4) k.box(.3, .15, 26, 106 + x, 6.7, -46);
  // ---- diplomatic entrance, C Street
  const ex = -40, ez = 73.6;
  k.mat('granite', '#55565a'); k.box(31, 8.2, .3, ex, 0, ez + .12);
  k.mat('glass', '#26323a'); k.box(27, 6.4, .1, ex, .25, ez + .3);
  if (L < 2) { k.mat('paint', '#b9bbb8'); for (let x = -13.5; x <= 13.5; x += 2.25) k.box(.1, 6.4, .12, ex + x, .25, ez + .36); k.box(27, .12, .14, ex, 3.3, ez + .36); }
  k.mat('limestone', NEW).box(33, 1.5, 7.2, ex, 7.0, ez + 3.5);
  k.mat('limestone', TRIM).box(33.3, .18, 7.5, ex, 8.5, ez + 3.5);
  k.mat('limestone', NEW); for (let i = 0; i < 6; i++) k.box(.55, 7.0, .55, ex - 15.5 + i * 6.2, 0, ez + 6.4);
  k.at(ex, 7.75, ez + 7.14, () => k.text('DEPARTMENT OF STATE', { size: .7, color: '#4c4638' }));
  k.mat('granite', '#aaa59b').box(34, .18, 7.5, ex, -.05, ez + 3.6);
  if (L < 2) { k.mat('bronze', '#8a7440').at(ex, 11.6, ez + .2, () => { k.rotX(Math.PI / 2); k.cylinder(1.5, .14, { seg: 32 }); }); k.at(ex, 11.6, ez + .38, () => k.text('★', { size: 1.3, color: '#e8d9a0' })); }
  for (const x of [-52, -46, -34, -28]) k.at(x, 0, ez + 9.5, () => k.flag(13));
  for (const x of [-12, -4, 4, 12]) k.light(ex + x, 6, ez + 5, { r: 11, s: .8 });
  // ---- 21st Street entrance of the old War Department
  const gx = 124;
  k.mat('limestone', OLD).box(3.0, 24.5, 30, gx + 1.5, -1.5, 29);
  k.mat('limestone', NEW); for (let i = 0; i < 6; i++) k.box(1.3, 15.5, 1.4, gx + 4.2, 0, 18 + i * 4.4);
  k.box(3.4, 2.6, 25.4, gx + 4.0, 15.5, 29); k.mat('limestone', TRIM).box(3.8, .35, 25.8, gx + 4.0, 18.1, 29);
  k.mat('glass', '#232e35'); for (let i = 0; i < 5; i++) k.box(.08, 9.2, 2.6, gx + 3.04, 5.4, 20.2 + i * 4.4);
  k.mat('bronze', '#3e3424'); for (let i = 0; i < 5; i++) k.box(.12, 4.2, 2.4, gx + 3.06, .2, 20.2 + i * 4.4);
  k.at(gx + 5.75, 16.8, 29, Math.PI / 2, () => k.text('DEPARTMENT OF STATE', { size: 1.0, color: '#4c4638' }));
  k.mat('granite', '#aaa59b').box(5, .3, 27, gx + 4, -.05, 29);
  for (const z of [14.5, 43.5]) k.at(gx + 8, 0, z, () => k.flag(12));
  k.light(gx + 7, 6, 29, { r: 16 });
}
