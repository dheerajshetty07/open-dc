import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Embassy of Canada', lon: -77.01800, lat: 38.89290, front: 180, replaces: ['b2036'], glow: 0.4, lod: [200, 700],
  clear: [[-63, -56], [-3, -56], [-3, 35], [-63, 12]],
  info: 'Arthur Erickson’s 1989 embassy: stepped, planted terraces around an open court, with the Rotunda of the Provinces on Pennsylvania Avenue.' };
const STONE = '#d6d0c2', TRIM = '#ded9cd', ALU = '#c6c9c8';
export function build(k) {
  const L = k.lod;
  // south face follows Pennsylvania Avenue
  const south = x => 9.7 + (x + 58.7) / 54.5 * 23.1;
  // a block of stacked horizontal floors: solid spandrel bands, recessed ribbon glazing between, planters on the lips
  const floors = (outline, levels, { y0 = 0, planters = true, roof = true } = {}) => {
    const p = Kit.ccw(outline), c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
    const inset = d => p.map(q => [q[0] + Math.sign(c[0] - q[0]) * d, q[1] + Math.sign(c[1] - q[1]) * d]);
    let y = y0;
    for (const [h, band] of levels) {
      k.mat('glass', '#25353a').prism(inset(1.0), y, y + h - band, { top: false });
      k.mat('limestone', STONE).prism(outline, y + h - band, y + h, { bottom: true, top: false });
      k.mat('limestone', TRIM).sweep([[0, y + h - .3], [.25, y + h - .22], [.25, y + h + .02], [-.5, y + h + .02]], p);
      if (L < 2) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(len / 4.6); const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
        for (let j = 0; j <= n; j++) { const t = n ? j / n : .5; const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; const ix = x + Math.sign(c[0] - x) * .65, iz = z + Math.sign(c[1] - z) * .65; k.mat('limestone', TRIM).at(ix, y, iz, ang, () => k.box(.45, h - band, .45)); } }
      y += h;
    }
    if (roof) { k.mat('roof', '#b6b2a6').prism(outline, y - .12, y - .05, { walls: false }); k.mat('limestone', TRIM).sweep([[0, y - .1], [0, y + .7], [-.35, y + .7], [-.35, y - .05]], p); }
    if (planters && L < 2) { k.mat('hedge', '#47603a').solid(false); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 2; s < len - 2; s += 3.1) { const t = s / len, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; k.ellipsoid(1.0, .45, 1.0, { x: x + Math.sign(c[0] - x) * .9, y: y + .65, z: z + Math.sign(c[1] - z) * .9, seg: 7 }); } } k.solid(true); }
  };
  // west range (tallest)
  floors([[-61.9, south(-58.7)], [-45, south(-45)], [-45, -54.4], [-59.6, -54.4], [-61.9, -50.7]], [[6.5, 1.6], [5, 1.7], [5, 1.7], [5, 1.7], [5, 1.7], [5.3, 2.2]]);
  // north range, stepped back floor by floor towards the top
  floors([[-45, -33], [-9.5, -33], [-9.5, -54.3], [-45, -54.3]], [[6.5, 1.6], [5, 1.7], [5, 1.7], [5, 1.7]]);
  floors([[-45, -36], [-18, -36], [-18, -50], [-45, -50]], [[5.2, 1.8]], { y0: 21.5 });
  // south range
  floors([[-45, south(-45)], [-19, south(-19)], [-19, 4.3], [-37, -1.4], [-45, -1.4]], [[6.5, 1.6], [5, 1.7], [5, 1.7], [5, 1.7]]);
  floors([[-45, south(-45) - 3], [-22, south(-22) - 3], [-22, 5], [-45, 0]], [[5.2, 1.8]], { y0: 21.5 });
  // link behind the courtyard
  floors([[-45, -1.4], [-37, -1.4], [-37, -33], [-45, -33]], [[6.5, 1.6], [5, 1.7], [5, 1.7], [5, 1.7], [5, 1.7]]);
  // ---- the great beam on the park side, carried on tall fluted aluminium columns
  k.mat('limestone', STONE).box(5.6, 3.4, 87, -7, 19, -10.8);
  k.mat('limestone', TRIM).box(6.2, .4, 87.6, -7, 22.4, -10.8);
  k.mat('limestone', STONE).box(10, 2.2, 3, -14, 19.6, -15); k.box(10, 2.2, 3, -14, 19.6, 1);
  for (const z of [-30, -19.5, -9, 1.5]) k.mat('paint', ALU).at(-7.2, -1.2, z, () => k.column({ h: 20.2, r: 1.35, order: 'doric', top: .96 }));
  if (L === 0) for (let z = -52; z < 31; z += 4.2) k.mat('glass').box(2.6, .12, 2.2, -7, 22.82, z);
  // ---- court floor, steps and fountain
  k.mat('granite', '#b9b4a9').prism([[-37, 4.3], [-4.4, 4.3], [-4.4, -33], [-37, -33]], -1.5, .35);
  k.mat('granite', '#b9b4a9').at(-4.4, -.55, -13, Math.PI / 2, () => k.steps(30, 6, .15, .4));
  if (L < 2) { k.mat('granite', '#8e8b84').box(9, .5, 9, -24, .35, -16); k.mat('water').box(8.2, .06, 8.2, -24, .83, -16); k.mat('bronze', '#31453a');
    // Spirit of Haida Gwaii: the black bronze canoe full of figures
    k.at(-24, .9, -16, .5, () => { k.ellipsoid(3, .7, 1.05, { y: .6, seg: 14 }); k.limb([-2.6, .8, 0], [-3.4, 2.2, 0], .35, .15, 8); k.limb([2.6, .8, 0], [3.4, 2.0, 0], .35, .15, 8); for (let i = 0; i < 7; i++) k.at(-1.9 + i * .62, .5, (i % 2 - .5) * .7, i, () => k.figure(i === 3 ? 2.3 : 1.35, i === 3 ? 'robe' : 'seated')); k.limb([.0, 2.4, 0], [0, 3.6, .2], .07, .05, 6); }); }
  // ---- Rotunda of the Provinces: twelve columns (ten provinces and the territories) and a shallow dome
  k.at(-13, 0, 19, () => {
    k.mat('granite', '#aaa69d').lathe([[8.6, -1.6], [8.6, .1], [8.1, .12], [8.1, .5], [7.4, .52], [7.4, .9], [0, .9]], { seg: 48 });
    k.ring(12, 6.3, () => k.mat('paint', ALU).at(0, .9, 0, () => k.column({ h: 7.6, r: .52, order: 'doric' })));
    k.mat('limestone', TRIM).lathe([[5.6, 8.5], [7.2, 8.5], [7.2, 9.0], [7.45, 9.2], [7.45, 10.2], [6.6, 10.3], [5.6, 10.3], [5.6, 8.5]], { seg: 48, smooth: false });
    
    k.mat('seam', '#b9bfbe').at(0, 10.2, 0, () => k.dome(6.4, 2.6, { seg: 48, ribs: 12 }));
    if (L < 2) { k.mat('water').cylinder(3.2, .12, { y: .9, seg: 32 }); k.mat('granite', '#8e8b84').lathe([[3.4, .9], [3.4, 1.2], [3.15, 1.2], [3.15, .9]], { seg: 32 }); k.light(0, 7, 0, { r: 12 }); }
  });
  // ---- signage and flags on Pennsylvania Avenue
  const a = Math.atan2(-(south(-4.2) - south(-58.7)), 54.5);
  k.at(-34, 0, south(-34) + .35, a, () => { k.at(0, 5.7, 0, () => { k.text('CANADA', { size: 1.0, color: '#4a463c', spacing: .3 }); }); });
  k.at(-22, 0, south(-22) + 4, () => k.flag(13)); k.at(-46, 0, south(-46) + 4, () => k.flag(13, { kind: 'us' }));
  // Canadian flag at the court (maple leaf red field)
  k.at(-2, 0, -12, () => { k.mat('paint', '#d9d9d6').cylinder(.09, 14, { r2: .06, seg: 8 }); k.mat('cloth', '#c8102e').solid(false); k.box(.75, 1.6, .05, .45, 12.2, 0); k.box(.75, 1.6, .05, 2.75, 12.2, 0); k.mat('cloth', '#f2efe8'); k.box(1.55, 1.6, .05, 1.6, 12.2, 0); k.mat('cloth', '#c8102e'); for (const s of [1, -1]) { k.poly([[1.6, 12.45, s * .04], [1.6 + s * .5, 13.0, s * .04], [1.6, 13.6, s * .04], [1.6 - s * .5, 13.0, s * .04]]); } });
}
