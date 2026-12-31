// The painted west wall of the True Reformer Building (1200 U Street): the sign and the mural. The building itself stays an ordinary one.
// Source: Commons photo "1200 block of U Street NW", 22 August 2020; size worked out from the footprint and the 2024 LiDAR height.
// The mural shows a framed portrait in profile beside a piano keyboard. This is only a plain stand-in from our own shapes: no likeness, no copy of the artwork.
export const meta = { name: 'True Reformer Building mural', x: 591.15, z: -3034.1, front: 270, glow: 0, lod: [160, 500],
  info: 'John A. Lankford designed the 1903 hall for the True Reformers. The mural on its side wall honours Duke Ellington, who grew up nearby.' };
export function build(k) {
  const L = k.lod, P = (c, w, h, x, y, z) => k.mat('paint', c).box(w, h, .03, x, y, z, 'b'); k.solid(false);
  // sign: x runs from the front corner (-6) to the rear
  P('#e8e6e0', 10.2, 1.5, -.6, 20.2, .02); P('#23252c', 9.95, 1.25, -.6, 20.32, .04); k.at(-.6, 20.95, .07, () => k.text('TRUE REFORMER BUILDING', { size: .5, color: '#efece4', font: 'sans-serif', weight: 700, spacing: .03 }));
  // mural field, ornaments on the left, diamonds on top, rays on the right
  P('#eceef0', 11.7, 7.4, .15, 11.8, .02); P('#b9bfd6', 1.5, 7.1, -4.9, 11.95, .035); P('#2a2f45', 1.5, 1.3, -4.9, 17.6, .045);
  if (!L) { k.mat('paint', '#e3e5ef'); for (const [x, y, r] of [[-5.1, 16.6, .62], [-4.6, 15.4, .55], [-5.2, 14.3, .5], [-4.7, 13.3, .6]]) { const q = []; for (let i = 0; i < 14; i++) q.push([x + r * .8 * Math.cos(i * Math.PI / 7), y + r * Math.sin(i * Math.PI / 7), .06]); k.poly(q); } }
  P('#6f978c', 4.9, 1.05, 3.3, 17.95, .035); if (L < 2) { k.mat('paint', '#e9eeee'); for (let i = 0; i < 5; i++) { const x = 1.3 + i * .98; k.quad([x - .46, 18.47, .06], [x, 17.98, .06], [x + .46, 18.47, .06], [x, 18.97, .06]); } }
  P('#4f9bc8', 1.1, 5.9, 5.4, 11.95, .035); if (!L) { k.mat('paint', '#c8504f'); for (let i = 0; i < 9; i++) k.tri([4.9, 12.1 + i * .45, .06], [5.5, 12.3 + i * .45, .06], [4.9, 12.5 + i * .45, .06]); k.mat('paint', '#f0f2f4'); for (let i = 0; i < 4; i++) k.quad([4.9, 16 + i * .55, .06], [5.95, 16.5 + i * .55, .06], [5.95, 16.75 + i * .55, .06], [4.9, 16.25 + i * .55, .06]); }
  // keyboard on its side
  P('#f4f4f2', 3.8, 5.9, 2.95, 11.95, .04); if (L < 2) { for (let i = 1; i < 14; i++) if (!L) P('#b7babd', 3.8, .03, 2.95, 11.95 + i * .42, .055); for (const i of [0, 2, 3, 5, 6, 7, 9, 10, 12, 13]) P('#1e2230', 1.35, .24, 1.75, 12.0 + i * .42 - .02, .06); }
  // gilt frame with a dark ground and a plain bust turned to the right
  const f = -1.7; k.mat('gold', '#a9824a').box(5.1, 6.6, .05, f, 12.05, .05, 'b'); P('#e0cc98', 4.4, 5.9, f, 12.4, .07); k.mat('gold', '#a9824a').box(4.0, 5.5, .03, f, 12.6, .09, 'b'); P('#1f2431', 3.3, 4.8, f, 12.95, .11);
  if (!L) for (let i = 0; i < 16; i++) for (const y of [12.12, 18.37]) P('#6d5230', .1, .22, f - 2.35 + i * .313, y, .075);
  if (L < 2) { k.mat('paint', '#7fb0d6').poly([[f - 1.62, 13.0, .15], [f + .7, 13.0, .15], [f + .55, 13.9, .15], [f - .4, 14.9, .15], [f - 1.62, 14.8, .15]]); k.mat('paint', '#8a5f45'); const q = []; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; q.push([f + .1 + .82 * Math.cos(a), 15.75 + 1.15 * Math.sin(a), .17]); } k.poly(q); k.poly([[f - .55, 14.2, .165], [f + .35, 14.2, .165], [f + .5, 15.2, .165], [f - .6, 15.4, .165]]); }
}
