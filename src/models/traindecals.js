// Lettering and signs of the Metro cars, drawn at start: one atlas for decals, one for the LED destination signs.
// The decal atlas has one zone per file, so nobody has to edit this one: RECTS7/paint7 in body7.js, RECTS6/paint6 in body6.js, RECTSI/paintInside in traininside.js. Digits 0..9 of the car numbers fill the top left (1040 x 164) here.
// Free pixels: 7000 [724,170,336,420]; older [1704,216,340,376]; inside: none (its zone is listed at RECTSI in traininside.js).
import * as THREE from 'three';
const S = 2048; export const SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif';
/** pixel rectangles [x, y, w, h] -> atlas rectangles [u0, v0, u1, v1] */
export const uvs = R => Object.fromEntries(Object.entries(R).map(([k, [x, y, w, h]]) => [k, [x / S, 1 - (y + h) / S, (x + w) / S, 1 - y / S]]));
/** set the largest font up to px in which t fits w; f holds '#' for the size */
export const fit = (x, t, w, f, px) => { do { x.font = f.replace('#', px); px -= 1; } while (x.measureText(t).width > w && px > 6); };

/** the white M box with "metro" under it: c, ink = colours, outline = lettering in outline style on the band */
export function logo(x, cx, y, w, white, ink, open) {
  const h = w * 1.04, r = w * .09; x.fillStyle = white; x.beginPath(); x.roundRect(cx - w / 2, y, w, h, r); x.fill(); x.fillStyle = ink; if (open) { x.beginPath(); x.roundRect(cx - w / 2 + w * .05, y + w * .05, w * .90, h - w * .10, r * .7); x.fill(); x.fillStyle = white; }
  const a = cx - w * .36, b = cx + w * .36, t = y + h * .14, u = y + h * .87, k = w * .18; x.beginPath(); for (const [px, py] of [[a, u], [a, t], [a + k * 1.25, t], [cx, y + h * .60], [b - k * 1.25, t], [b, t], [b, u], [b - k, u], [b - k, t + h * .30], [cx + k * .42, u], [cx - k * .42, u], [a + k, t + h * .30], [a + k, u]]) x.lineTo(px, py); x.closePath(); x.fill();
  x.fillStyle = white; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; fit(x, 'metro', w * 1.0, `700 #px ${SANS}`, Math.round(w * .42)); x.fillText('metro', cx, y + h + w * .29);
}
/** cloud of small tiles, dense in the middle, as on the car side and the glass screens */
export function pixels(x, [X, Y, W, H], nx, ny, dens, col, box) { let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, cw = W / nx, ch = H / ny; x.fillStyle = col; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = (i + .5) / nx, v = (j + .5) / ny; if (box && u > box[0] && u < box[2] && v > box[1] && v < box[3]) { rnd(); continue; } const d = dens(u, v), q = rnd(); if (q > d) continue; const k = .50 + .34 * Math.min(1, d); x.fillRect(X + i * cw + cw * (1 - k) / 2, Y + j * ch + ch * .22, cw * k, ch * .56); } }
/** painters: functions (x: 2d context) that fill their own zone */
export function decalAtlas(painters) {
  const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.textBaseline = 'middle';
  x.fillStyle = '#16171a'; x.textAlign = 'center'; x.font = `600 158px ${SANS}`; for (let i = 0; i < 10; i++) x.fillText(String(i), i * 104 + 52, 88);
  for (const p of painters) { x.save(); p(x); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
/** dot letters of the LED signs: 6 x 9 dots and 2 rows below the line, one dot per stroke, each row two hex digits (refs/tout_v4.jpg, refs/t7k_1.jpg) */
const DOTS = Object.fromEntries(`A0c122121213f2121210000 B3e2121213e2121213e0000 C1e212020202020211e0000 D3c222121212121223c0000 E3f2020203e2020203f0000 F3f2020203e202020200000 G1e212020272121211e0000 H212121213f212121210000 L20202020202020203f0000 M21332d2d21212121210000 N2131312929252323210000 O1e212121212121211e0000 P3e2121213e202020200000 Q1e212121212125221d0000 R3e2121213e242221210000 S1e2120201e0101211e0000 T3e08080808080808080000 U21212121212121211e0000 V212121212112120c0c0000 W21212121212d2d33210000 Y2222221408080808080000 a0000001e011f21231d0000 b2020202e312121312e0000 c0000001e212020211e0000 d0101011d232121231d0000 e0000001e213f20211e0000 f0e10103c10101010100000 g0000001d2321231d01211e h2020202e31212121210000 i08000018080808081c0000 k2020202224382422210000 l18080808080808081c0000 m0000003629292929290000 n0000002e31212121210000 o0000001e212121211e0000 p0000002e312121312e2020 q0000001d232121231d0101 r0000002e31202020200000 s0000001e211806211e0000 t0010103c101010120c0000 u00000021212121231d0000 v00000021212112120c0000 w0000002121212d33210000 y000000212121231d01211e -00000000001e0000000000 .0000000000000018180000 '0008080000000000000000`.split(' ').map(s => [s[0], s.slice(1).match(/../g).map(h => parseInt(h, 16))]));
/** text in dots with its left end at column x0 and its base line at row y0 (rows count downwards); step = columns per letter; returns the width */
function dots(x, t, x0, y0, step) { let X = x0; for (const c of t) { if (c === ' ') { X += step > 7 ? step : 5; continue; } const g = DOTS[c]; if (g) g.forEach((r, j) => { for (let k = 0; k < 6; k++) if (r >> (5 - k) & 1) x.fillRect(X + k, y0 - 8 + j, 1, 1); }); X += step; } return X - x0 - (step - 6); }
/** what the car sides say where it differs from the timetable: 14 letters fit. "Springd" is read off refs/t7k_1.jpg, its first half ("Franc") is hidden there */
const SIDE = { 'Branch Av': 'Branch Avenue', 'Franconia-Springfield': 'Franc -Springd' };
/** LED signs: one texel = one dot, 16 rows per service. Columns 0..127: line bar and terminus (car side: the first 116; end wall). Columns 128..223: line name between two coloured bars (front) */
export function destAtlas(services, line) {
  const NAME = { RD: 'Red', OR: 'Orange', SV: 'Silver', BL: 'Blue', YL: 'Yellow', GR: 'Green' }, c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256);
  services.forEach((s, i) => { const y = 256 - (i + 1) * 16, col = s.line === 'SV' ? '#f4f6f8' : s.line === 'RD' ? '#ff2034' : line[s.line].c, t = SIDE[s.dest] || s.dest, n = NAME[s.line] || s.line; x.fillStyle = col; x.fillRect(1, y + 2, 3, 12); x.fillRect(128 + 2, y + 1, 5, 14); x.fillRect(128 + 89, y + 1, 5, 14); x.fillStyle = '#ffa012'; dots(x, t, 7, y + 11, t.length > 14 ? 7 : 8); const w = n.length * 8 - 2; dots(x, n, 128 + Math.round((96 - w) / 2), y + 11, 8); });
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t;
}
