// Frederick Douglass Memorial Hall, Howard University (Albert I. Cassell, 1935): the parts the plain building model cannot draw, put on it: the portico towards the Yard, the door, the lantern and the roof railings.
// From: photo of 2026-05-01 (east front, Commons 55257059763), 2025 aerial, LiDAR 2024. The brick body with its windows, wings and chimneys is building b42690 (facades/z_howard.json).
export const meta = { name: 'Frederick Douglass Memorial Hall, Howard University', x: 1249, z: -3793, y: 55.6, front: 83.1, glow: 0.2, replaces: [], lod: [220, 800],
  info: 'Classroom building of 1935 on the west side of Howard University’s Yard, designed by Albert Cassell.' };
const LS = '#cdc5b4', PALE = '#d9d3c5', WH = '#e8e8e4', SL = '#6d6c70';
export function build(k) {
  const L = k.lod, st = (c = LS) => k.mat('limestone', c), W0 = 13.3;
  // platform and steps
  st('#bdb8ae'); k.box(13, 4.7, 3.9, 0, -4, W0 + 1.85); k.at(0, -.35, W0 + 3.8, () => k.steps(9.6, 7, .15, .34)); for (const s of [1, -1]) k.box(1.7, 4.9, 2.2, s * 5.7, -4, W0 + 4.8);
  // four columns, half pillars on the wall, entablature with the name, pediment
  st(PALE); for (const x of [-5.55, -2.2, 2.2, 5.55]) { k.at(x, .7, W0 + 3, () => k.column({ h: 11, r: .5, order: L ? 'plain' : 'corinthian', flutes: false })); if (L < 2) k.box(.8, 11, .16, x, .7, W0 + .08, 'b'); }
  st(); k.box(12.4, 1.9, 3.7, 0, 11.7, W0 + 1.75); if (L < 2) { k.box(12.7, .14, 3.9, 0, 12.35, W0 + 1.8); k.box(12.9, .3, 4.1, 0, 13.25, W0 + 1.85); k.box(13.5, .22, 4.5, 0, 13.5, W0 + 1.95); }
  if (!L) k.at(0, 12.95, W0 + 3.63, () => k.text('FREDERICK DOUGLASS MEMORIAL HALL', { size: .35, color: '#7d766a', spacing: .05 }));
  st(); k.at(0, 13.7, W0 - .1, () => { k.pediment(13.5, 3.6, 4.3, { rake: .5 }); if (L < 2) k.at(0, .5, 3.95, () => { st(PALE); k.solid(false); k.at(0, 1.15, 0, () => { k.rotX(Math.PI / 2); k.lathe([[.62, 0], [.62, .14], [.4, .18], [.4, .06], [0, .06]], { seg: 24, smooth: false }); }); for (const s of [1, -1]) { k.limb([s * .75, 1.4, 0], [s * 1.6, .9, 0], .12, .16, 8); k.limb([s * 1.6, .9, 0], [s * 2.7, 1.0, 0], .16, .1, 8); k.limb([s * 2.7, 1, 0], [s * 2.9, .35, 0], .1, .05, 8); } k.solid(true); }); });
  k.mat('slate', SL); k.quad([-6.9, 13.72, W0 + 4.3], [0, 17.4, W0 + 4.3], [0, 17.4, W0 - 8], [-6.9, 13.72, W0 - .2]); k.quad([0, 17.4, W0 + 4.3], [6.9, 13.72, W0 + 4.3], [6.9, 13.72, W0 - .2], [0, 17.4, W0 - 8]);
  // door in a stone frame with a window above it
  if (L < 2) { st(PALE); k.box(3.4, 5, .2, 0, .7, W0 + .1, 'b'); k.mat('glass').box(2, 3, .05, 0, .75, W0 + .22, 'b'); k.mat('bronze', '#2c2a28'); for (const x of [-1, -.33, .33, 1]) k.box(.08, 3, .07, x, .75, W0 + .25, 'b'); k.box(2.1, .08, .07, 0, 3, W0 + .25, 'b'); st(PALE); k.box(3.8, .3, .55, 0, 5.6, W0 + .27, 'b'); for (const s of [1, -1]) k.limb([s * 1.6, 5.95, W0 + .2], [s * .5, 6.5, W0 + .2], .16, .12, 8); k.box(2.3, 3, .16, 0, 6.3, W0 + .08, 'b'); k.mat('glass').box(1.45, 2.3, .05, 0, 6.6, W0 + .18, 'b'); k.mat('paint', WH); for (const x of [-.72, -.24, .24, .72]) k.box(.05, 2.3, .05, x, 6.6, W0 + .22, 'b'); for (let i = 0; i < 5; i++) k.box(1.45, .05, .05, 0, 6.6 + i * .56, W0 + .22, 'b'); }
  // lantern: stone stage, railing with urns, white eight sided lantern, bell shaped cap
  k.at(0, 0, 3.2, () => { st(); k.box(4.3, 5.2, 4.3, 0, 16, 0); if (L < 2) { k.box(4.8, .25, 4.8, 0, 20.9, 0); k.box(4.5, .3, 4.5, 0, 18.4, 0); k.at(0, 21.15, 0, () => { k.balustrade([[-2.1, -2.1], [2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]], { h: .95, closed: true, pier: 4.2, gap: .27, t: .2 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.at(x * 2.1, .95, z * 2.1, () => k.lathe([[.1, 0], [.2, .25], [.2, .42], [0, .8]], { seg: 9 })); }); }
    k.mat('paint', WH); const oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [Math.sin(a) * r / .9239, Math.cos(a) * r / .9239]; });
    if (L > 1) k.prism(oct(1.35), 21, 25); else { k.at(0, 21.15, 0, () => k.ring(8, 1.35, () => k.wall(1.12, 3.9, [{ x: 0, y: 1.1, w: .62, h: 2.2, arch: true, reveal: .12, frame: { tint: WH, w: .04 }, mull: [2, 4] }]))); k.at(0, 24.9, 0, () => { k.sweep([[.02, 0], [.14, .1], [.24, .25], [.24, .38], [0, .45]], oct(1.35)); k.prism(oct(1.4), .3, .42, { walls: false }); }); }
    k.lathe([[1.3, 25.25], [1.12, 25.6], [1.0, 26.1], [.88, 26.6], [.62, 27.05], [.2, 27.3], [.12, 27.5], [.16, 27.65], [0, 28.1]], { seg: 24 }); });
  // white railings on the ridge, either side of the lantern
  if (L < 2) for (const s of [1, -1]) k.at(s * 9.3, 17.25, 3.2, () => { k.mat('paint', WH); k.balustrade([[-5, -2.8], [5, -2.8], [5, 2.8], [-5, 2.8]], { h: 1.35, closed: true, pier: 2.5, gap: .34, t: .17 }); });
}
