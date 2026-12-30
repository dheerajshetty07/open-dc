// Shop signs. signArt() runs inside the building worker (serialised with toString, keep it self-contained): it picks the look of every business from
// public/data/brands.json (written by pipeline/brands.py), lays the name out and packs the letters of a tile into one single-channel distance-field atlas.
// SIGN_FRAG turns that field into channel letters with real depth, halo or face light, neon tube, gold leaf or paint: sharp at any distance, a quarter of the memory of a colour atlas.
export const SIGN_R = 12; // reach of the distance field in texels
export function signArt() {
  const FS = 56, R = 12, NARROW = '"Avenir Next Condensed","Roboto Condensed","Arial Narrow",Arial,sans-serif', GEO = '"Avenir Next",Montserrat,"Century Gothic","Segoe UI",sans-serif';
  // letter styles: [font before the size, families, extra weight in texels, tracking in em, horizontal stretch]
  const F = { sans: ['700', '"Helvetica Neue",Helvetica,Arial,sans-serif', 0, .02, 1], grot: ['700', '"Helvetica Neue","Arial Black",Arial,sans-serif', 1.1, .02, 1.04], geo: ['500', GEO, 0, .09, 1], geob: ['700', GEO, .5, .01, 1], fut: ['500', 'Futura,"Century Gothic","Avenir Next",sans-serif', .2, .10, 1], cond: ['700', NARROW, .3, .05, .94], condi: ['italic 800', NARROW, .8, .01, 1],
    slab: ['700', 'Rockwell,"Roboto Slab","Bookman Old Style",Georgia,serif', .2, .03, 1], serif: ['600', 'Baskerville,"Libre Baskerville","Times New Roman",serif', .5, .07, 1], serifb: ['700', 'Georgia,"Times New Roman",serif', .3, .01, 1], didone: ['700', 'Didot,"Bodoni 72","Bodoni MT","Playfair Display","Times New Roman",serif', .9, .05, 1], copper: ['700', 'Copperplate,"Copperplate Gothic Bold","Trajan Pro",Georgia,serif', .3, .05, 1],
    script: ['700', '"Snell Roundhand","Segoe Script","Apple Chancery",cursive', 1.5, .01, 1.08], scriptb: ['400', '"Brush Script MT","Brush Script","Segoe Script",cursive', .7, .01, 1.05], round: ['400', '"Arial Rounded MT Bold","Varela Round",Nunito,"Trebuchet MS",sans-serif', .3, .02, 1], hand: ['400', '"Marker Felt","Chalkboard SE","Comic Sans MS",cursive', .4, .03, 1], type: ['700', '"American Typewriter","Courier New",monospace', 0, .03, 1], deco: ['800', '"Futura Condensed ExtraBold","Bernard MT Condensed",Futura,"Gill Sans MT Condensed","Avenir Next Condensed",sans-serif', 0, .06, 1], trajan: ['600', '"Trajan Pro",Baskerville,"Times New Roman",serif', .3, .10, 1] };
  const cv = new OffscreenCanvas(16, 16), c = cv.getContext('2d', { willReadFrequently: true });
  const hexa = h => { const n = parseInt((h || '#808080').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, lum = q => .2126 * (q[0] / 255) ** 2.2 + .7152 * (q[1] / 255) ** 2.2 + .0722 * (q[2] / 255) ** 2.2;
  const h31 = (s, h = 7) => { for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) >>> 0; return h; };
  const norm = s => s.replace(/&/g, ' and ').normalize('NFD').toLowerCase().replace(/\p{M}/gu, '').replace(/['’‘`.]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  let D = null, KI = {}; const memo = new Map();
  const init = d => { D = d; memo.clear(); if (d) d.kind.forEach((k, i) => { KI[k] = i; }); };
  const keyOf = n => { const q = norm(n); if (D) for (const [a, ex, k] of D.al) if (q === a || !ex && q.startsWith(a + ' ')) return k; return null; };
  // the look of one shop. low: a small old building (painted boards, awnings), prev: the look of the shop next door
  function look(name, kind, low, h, prev) {
    const k = name && keyOf(name); if (k) { let L = memo.get(k); if (!L) { const b = D.b[k]; L = { ...b, key: k, brand: 1, kind: KI[b.k], C: hexa(b.c), Dk: b.d ? hexa(b.d) : null, B: b.b ? hexa(b.b) : null, F: hexa(b.f), A: b.a ? hexa(b.a) : null, X: b.x ? hexa(b.x) : null, W: b.w.split('').map(Number) }; L.PB = hexa(b.pb || b.b || b.f); L.PC = hexa(b.pc || (lum(L.PB) > .4 ? b.d || '#26282a' : lum(L.C) > .3 ? b.c : '#f6f3ea')); memo.set(k, L); } return L; }
    if (!D) return { key: '', kind, s: 'sans', u: 1, m: 'letters', g: 'face', C: [244, 239, 226], B: null, F: [40, 42, 44], A: null, X: null, W: [1, 1, 0, 0], PB: [35, 50, 43], PC: [244, 239, 226], p: 1 };
    const seed = name ? h31(norm(name)) : h * 4294967295 >>> 0, r = n => h31(String(n), seed ^ 0x5bd1e995) % 1009 / 1009, kn = D.kind[kind], L = D.i.map(i => [i, i.k.includes(kn) ? i.q[low ? 0 : 1] * (prev === i.i ? .02 : 1) : 0]); let t = r(1) * (L.reduce((a, q) => a + q[1], 0) || 1), S = L.find(q => q[1])?.[0] || D.i[2]; for (const [i, w] of L) { t -= w; if (w && t <= 0) { S = i; break; } }
    const pk = (v, n) => Array.isArray(v) ? v[r(n) * v.length | 0] : v, b = pk(S.b, 2), f = pk(S.f, 4), a = pk(S.a, 5), cl = pk(S.c, 3), o = { ...S, key: S.i, kind, s: pk(S.s, 6), C: hexa(cl), Dk: null, B: b ? hexa(b) : null, F: hexa(f === 'b' ? b || '#2b2622' : f), A: a === 'b' ? hexa(b) : a ? hexa(a) : null, X: null, W: S.w.split('').map(Number) };
    if (r(8) < .5) o.W[0] = low ? 1 + (r(9) * 2 | 0) : r(9) * 2 | 0; if (r(10) < .4) o.W[1] = 1 + (r(11) * 3 | 0); if (r(12) < .4) o.W[2] = r(13) * 3 | 0; o.PB = o.B || o.F; o.PC = lum(o.PB) > .3 && lum(o.C) > .3 ? [34, 36, 38] : o.C; return o;
  }
  const font = s => { const f = F[s] || F.sans; c.font = `${f[0]} ${FS}px ${f[1]}`; if ('letterSpacing' in c) c.letterSpacing = f[3] * FS + 'px'; return f; };
  const mc = new Map(); // text size in units of the capital height
  const cap = s => { const k = '|' + s; let v = mc.get(k); if (!v) { font(s); v = c.measureText('H').actualBoundingBoxAscent || FS * .7; mc.set(k, v); } return v; };
  const meas = (t, s) => { const k = s + '|' + t; let v = mc.get(k); if (!v) { const q = cap(s), f = font(s), m = c.measureText(t), sp = f[3] * FS; if (mc.size > 6000) mc.clear(); v = { w: Math.max(m.width - sp, m.actualBoundingBoxRight || 0) * f[4] / q, a: Math.max(m.actualBoundingBoxAscent, 1) / q, d: Math.max(m.actualBoundingBoxDescent, 0) / q }; mc.set(k, v); } return v; };
  const cased = (t, u) => u === 1 ? t.toUpperCase() : u === 2 ? t.toLowerCase() : t;
  // text of a sign, broken into lines so that it fills w x h metres: [{t, seg, y (baseline above the centre), cap, w}]
  function lay(L, name, w, h, mx, maxLines = 2) {
    let seg = null, base; if (L.r) { let t = '', x = 0; seg = L.r.map(([s, col], i) => { const u = (i && !L.j && s !== "'" ? ' ' : '') + s; t += u; x += u.length; return [x, hexa(col)]; }); base = [t]; } else base = (L.t ?? cased(name, L.u)).split('|'); if (!base[0]) return [];
    const opt = [base]; if (base.length > 1 && maxLines > 1) opt.push([base.join(' ')]); if (base.length === 1 && !seg) { const ws = base[0].split(/\s+/); for (let n = 2; n <= Math.min(maxLines, ws.length); n++) { let best = null, bs = 1e9; const rec = (i, left, acc) => { if (left === 1) { const all = [...acc, ws.slice(i).join(' ')], m = Math.max(...all.map(q => meas(q, L.s).w)); if (m < bs) { bs = m; best = all; } return; } for (let j = i + 1; j <= ws.length - left + 1; j++) rec(j, left - 1, [...acc, ws.slice(i, j).join(' ')]); }; rec(0, n, []); if (best) opt.push(best); } }
    let out = null, sc = 0; for (const T of opt) { if (T.length > maxLines) continue; const M = T.map(t => meas(t, L.s)), k = M.map((m, i) => i && L.brand && T === base && m.w > M[0].w * 1.15 ? .5 : 1), P = 1.42, H = M[0].a + (T.length > 1 ? M.slice(1).reduce((q, m, i) => q + P * (k[i + 1] < 1 ? .72 : 1), 0) : 0) + M[M.length - 1].d * k[M.length - 1], W = Math.max(...M.map((m, i) => m.w * k[i])), q = Math.min(mx, w / W, h / H), v = q * (T === base ? 1.12 : 1) * (T.length > 1 ? .94 : 1); if (v > sc) { sc = v; let y = H / 2 - M[0].a; out = T.map((t, i) => { if (i) y -= P * (k[i] < 1 ? .72 : 1); return { t, s: L.s, seg, y: y * q, cap: q * k[i], w: M[i].w * q * k[i] }; }); } }
    return out || [];
  }
  // ---- distance field atlas
  const INF = 1e20, f1 = new Float64Array(2300), v1 = new Uint16Array(2300), z1 = new Float64Array(2301);
  const edt1 = (g, o, st, n) => { v1[0] = 0; z1[0] = -INF; z1[1] = INF; f1[0] = g[o]; for (let q = 1, k = 0, s = 0; q < n; q++) { f1[q] = g[o + q * st]; const q2 = q * q; do { const r = v1[k]; s = (f1[q] - f1[r] + q2 - r * r) / (q - r) / 2; } while (s <= z1[k] && --k > -1); k++; v1[k] = q; z1[k] = s; z1[k + 1] = INF; } for (let q = 0, k = 0; q < n; q++) { while (z1[k + 1] < q) k++; const r = v1[k], d = q - r; g[o + q * st] = f1[r] + d * d; } };
  const edt = (g, w, h) => { for (let x = 0; x < w; x++) edt1(g, x, w, h); for (let y = 0; y < h; y++) edt1(g, y * w, 1, w); };
  // coverage in the canvas -> distance field
  const dist = (w, h) => {
    const a = c.getImageData(0, 0, w, h).data, O = new Float64Array(w * h), I = new Float64Array(w * h), out = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { const q = a[i * 4 + 3] / 255; if (q === 0) { O[i] = INF; I[i] = 0; } else if (q === 1) { O[i] = 0; I[i] = INF; } else { const d = .5 - q; O[i] = d > 0 ? d * d : 0; I[i] = d < 0 ? d * d : 0; } } edt(O, w, h); edt(I, w, h);
    for (let i = 0; i < w * h; i++) out[i] = Math.max(0, Math.min(255, 127.5 + (Math.sqrt(I[i]) - Math.sqrt(O[i])) * 127.5 / R)); return out; };
  // Players Club's wedge sign face, drawn because no font here has its lettering: three white lines to every stroke inside a triple border. Drawn from photos of the sign and the club's logo.
  // Units are millimetres on the 1218 x 820 face, x right and y down. Each word is [its box on the face, the box the paths are drawn in, one path per line].
  const CLUB = [
    [[176, 216, 1042, 386], [28, 36, 1925, 397], [
      'M40 397V48H165C250 48 298 92 298 165C298 238 250 283 170 283H160', 'M84 397V92H165C222 92 254 120 254 165C254 212 222 240 170 240H160', 'M128 397V130H165C195 130 208 142 208 164C208 188 195 200 170 200H160', // P
      'M345 36V270C345 345 395 385 475 385H497', 'M389 36V272C389 320 420 343 470 343H497', 'M433 36V270C433 294 445 301 470 301H497', // L
      'M529 397V175C529 90 590 42 668 42C746 42 803 90 803 175V397', 'M574 397V180C574 122 615 86 668 86C720 86 759 122 759 180V397', 'M619 221V180C619 148 640 130 668 130C696 130 715 148 715 180V221Z', 'M585 265H748', 'M619 397V310H715V397', // A
      'M848 36V175C848 235 885 262 942 285V397', 'M1122 36V175C1122 235 1085 262 1030 285V397', 'M892 36V160C892 218 935 243 986 243C1037 243 1078 218 1078 160V36', 'M986 243V397', 'M936 36V150C936 182 955 198 986 198C1017 198 1034 182 1034 150V36', // Y
      'M1393 48H1275C1215 48 1186 85 1186 130C1186 165 1195 192 1215 212C1185 232 1163 255 1163 292C1163 345 1205 385 1270 385H1393', 'M1393 90H1272C1242 90 1229 107 1229 132C1229 165 1242 190 1268 212C1232 235 1207 258 1207 288C1207 320 1235 342 1272 342H1393', 'M1393 132H1290C1275 132 1270 143 1270 158C1270 176 1278 188 1297 188H1393', 'M1393 232H1297C1270 232 1257 245 1257 266C1257 287 1270 298 1297 298H1393', // E
      'M1443 397V48H1595C1665 48 1703 90 1703 155C1703 195 1690 218 1668 235C1695 255 1703 275 1703 305V397', 'M1487 397V92H1590C1635 92 1659 115 1659 158C1659 195 1640 220 1612 238C1645 252 1659 275 1659 308V397', 'M1531 397V130H1575C1600 130 1615 142 1615 163C1615 186 1600 198 1563 198', 'M1563 241C1600 244 1615 262 1615 300V397', // R
      'M1922 52C1900 44 1885 42 1860 42C1808 42 1773 85 1773 134C1773 185 1808 215 1826 260C1840 292 1820 301 1795 301C1775 301 1757 298 1740 293', 'M1922 96C1900 88 1885 86 1862 86C1835 86 1817 108 1817 138C1817 180 1868 228 1868 285C1868 320 1840 343 1797 343C1775 343 1757 340 1740 336', 'M1922 140C1900 132 1885 128 1875 130C1862 133 1860 150 1868 168C1885 210 1911 235 1911 285C1911 348 1865 386 1800 386C1775 386 1757 383 1740 378']], // S
    [[364, 430, 854, 600], [48, 45, 1494, 541], [
      'M372 68C350 62 332 60 310 60C165 60 64 170 64 295C64 420 165 527 310 527C332 527 350 524 372 518', 'M372 128C350 121 332 119 310 119C200 119 124 200 124 295C124 390 200 468 310 468C332 468 350 465 372 457', 'M372 188C350 180 332 178 308 178C240 178 184 228 184 295C184 362 240 409 308 409C332 409 350 404 372 394', // C
      'M422 52V370C422 465 485 525 580 525H625', 'M481 52V368C481 432 520 467 590 467H625', 'M541 52V365C541 400 555 409 585 409H625', // L
      'M666 52V330C666 450 748 525 848 525C948 525 1031 450 1031 330V52', 'M725 52V340C725 418 778 467 848 467C918 467 972 418 972 340V52', 'M784 52V345C784 385 812 409 848 409C884 409 912 385 912 345V52', // U
      'M1108 535V68H1310C1405 68 1461 122 1461 200C1461 250 1445 272 1428 290C1460 312 1477 340 1477 385C1477 468 1410 521 1320 521H1268', 'M1167 535V127H1305C1365 127 1402 157 1402 208C1402 246 1385 270 1360 290C1395 310 1416 340 1416 380C1416 430 1375 462 1315 462H1268', 'M1227 535V185H1290C1322 185 1342 197 1342 221C1342 246 1322 260 1290 260H1268', 'M1268 320H1297C1335 320 1357 334 1357 362C1357 390 1332 403 1297 403H1268']]]; // B
  const club = () => { const T = .5, w = 579, h = 383; // half a texel to the millimetre; the art is the border's box, 54..1164 x 51..769, plus the field's reach
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    const face = () => c.setTransform(T, 0, 0, T, R - 54 * T, R - 51 * T); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineCap = 'butt'; c.lineJoin = 'miter';
    face(); c.lineWidth = 14; for (let i = 0; i < 3; i++) { const e = 7 + 22.5 * i; c.beginPath(); c.roundRect(54 + e, 51 + e, 1110 - 2 * e, 718 - 2 * e, 80 - e); c.stroke(); }
    for (const [to, from, paths] of CLUB) { const kx = (to[2] - to[0]) / (from[2] - from[0]), ky = (to[3] - to[1]) / (from[3] - from[1]); face(); c.transform(kx, 0, 0, ky, to[0] - from[0] * kx, to[1] - from[1] * ky); c.lineWidth = 13 / ky; for (const q of paths) c.stroke(new Path2D(q)); }
    c.setTransform(1, 0, 0, 1, 0, 0); return { w, h, asc: R + 359 * T, lft: R, k: 1, em: 0, out: dist(w, h), cap: 1000 * T, fine: 1 }; };
  const field = (t, s) => { if (s === 'club') return club(); const f = font(s), m = c.measureText(t), asc = Math.ceil(m.actualBoundingBoxAscent) + R, dsc = Math.ceil(Math.max(0, m.actualBoundingBoxDescent)) + R, lft = Math.ceil(Math.max(0, m.actualBoundingBoxLeft)) + R, tw = Math.max(m.width, m.actualBoundingBoxRight), k = Math.min(f[4], 1990 / (tw + lft + R)), w = Math.min(2040, Math.ceil((tw + lft + R) * k)), h = Math.min(400, asc + dsc);
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); } font(s); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(k, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.fillText(t, lft / k, asc); c.setTransform(1, 0, 0, 1, 0, 0);
    return { w, h, asc, lft, k, em: f[2], out: dist(w, h), cap: cap(s) }; };
  const xAt = (t, n, s) => { const f = font(s); return c.measureText(t.slice(0, n)).width * f[4]; };
  // mesh of all signs of a tile. MODE: 0 face-lit 1 halo 2 paint 3 neon 4 on a light box 5 metal, spot-lit 6 leaf or vinyl on glass 7 carved 8 menu 9 screen
  function sheet(ox, oz) {
    const cells = new Map(), Q = [], cell = (t, s) => { const k = s + '|' + t; let q = cells.get(k); if (!q) cells.set(k, q = field(t, s)); return q; };
    const push = (p, n, tx, up, x0, x1, y0, y1, q, u, a, mode, b, K) => Q.push({ p, n, tx, up, x0, x1, y0, y1, q, u, a, mode, b, K });
    return {
      // lines from lay(), centred on p; tx points right for the reader, up is up on the board
      text(lines, p, n, tx, up, col, mode, b, depth = 0) { for (const l of lines) { const q = cell(l.t, l.s), m = l.cap / q.cap, x = -l.w / 2, e = depth ? .10 : 0, y1 = l.y + q.asc * m, y0 = y1 - q.h * m, X0 = x - q.lft * m, X1 = X0 + q.w * m, seg = l.seg || [[l.t.length, col]]; let last = X0 - e; seg.forEach(([i, sc], j) => { const end = j === seg.length - 1, x1 = end ? X1 + e : x + xAt(l.t, i, l.s) * m * q.k / (F[l.s]?.[4] || 1), cc = l.seg && col !== l.keep && !l.mono ? sc : col; push(p, n, tx, up, last, x1, y0 - e, y1 + e, q, [(last - X0) / m, (x1 - X0) / m, (y1 + e - y1) / -m, (y1 - y0 + e) / m], cc, mode, b, [m, q.em, depth, q.fine ? 2 : 1]); last = x1; }); } },
      quad(p, n, tx, up, w, h, col, mode, b, seed = 0) { push(p, n, tx, up, -w / 2, w / 2, -h / 2, h / 2, null, [0, w, 0, h], col, mode, b, [w, h, seed, 1]); },
      get size() { return Q.length; },
      out() {
        const L = [...cells.values()].sort((a, b) => (a.fine || 0) - (b.fine || 0) || b.h - a.h), area = L.reduce((q, l) => q + (l.fine ? 0 : (l.w + 2) * (l.h + 2)), 0), /* a drawing packs last and does not widen the atlas, so the other signs' letters stay where they were */ W = area > 7e5 || L.some(l => l.w > 1020) ? 2048 : 1024; let X = 0, Y = 0, rh = 0; for (const l of L) { if (X + l.w > W) { X = 0; Y += rh + 2; rh = 0; } l.x = X; l.y = Y; X += l.w + 2; rh = Math.max(rh, l.h); } const H = Math.min(4096, Math.max(4, Y + rh + 3 & ~3)), T = new Uint8Array(W * H); for (const l of L) for (let y = 0; y < l.h && l.y + y < H; y++) T.set(l.out.subarray(y * l.w, (y + 1) * l.w), (l.y + y) * W + l.x);
        const n = Q.length, P = new Float32Array(n * 12), N = new Int8Array(n * 16), UV = new Float32Array(n * 8), A = new Uint8Array(n * 16), B = new Uint8Array(n * 16), K = new Float32Array(n * 16), C = new Float32Array(n * 16), I = new Uint32Array(n * 6);
        Q.forEach((q, i) => { const [u0, u1, v0, v1] = q.u, cr = q.q ? [q.q.x, q.q.y, q.q.x + q.q.w, q.q.y + q.q.h] : [0, 0, 1, 1]; [[q.x0, q.y0, u0, v1], [q.x1, q.y0, u1, v1], [q.x1, q.y1, u1, v0], [q.x0, q.y1, u0, v0]].forEach(([x, y, u, v], k) => { const o = i * 4 + k; for (let d = 0; d < 3; d++) P[o * 3 + d] = q.p[d] + q.tx[d] * x + q.up[d] * y - (d === 0 ? ox : d === 2 ? oz : 0); N.set([q.n[0] * 127, q.n[1] * 127, q.n[2] * 127, 0], o * 4); UV[o * 2] = u + (q.q ? q.q.x : 0); UV[o * 2 + 1] = v + (q.q ? q.q.y : 0); A.set([q.a[0], q.a[1], q.a[2], q.mode], o * 4); B.set([q.b[0], q.b[1], q.b[2], 0], o * 4); K.set(q.K, o * 4); C.set(cr, o * 4); }); I.set([0, 1, 2, 0, 2, 3].map(k => k + i * 4), i * 6); });
        return { P, N, UV, A, B, K, C, I, T, W, H };
      },
    };
  }
  return { init, look, lay, meas, sheet, lum, hexa, num: b => D?.num?.[b], rail: k => D?.rail?.[k] };
}
export const SIGN_VERT_PARS = 'attribute vec4 aA,aB,aK,aC;attribute vec2 aT;varying vec2 vT;flat varying vec4 vA,vB,vK,vC;';
export const SIGN_VERT = 'vT=aT;vA=aA;vB=aB;vK=aK;vC=aC;';
export const SIGN_FRAG_PARS = /* glsl */`uniform sampler2D uSdf;varying vec2 vT;flat varying vec4 vA,vB,vK,vC;
/* signed distance to the letter edge in texels, + inside */
float sgD(vec2 t,float l){vec2 e=max(vC.xy-t,t-vC.zw);if(max(e.x,e.y)>-.5)return -${SIGN_R}.;return (textureLod(uSdf,t/vec2(textureSize(uSdf,0)),l).r-.5)*${2 * SIGN_R}.+vK.y;}`;
export const SIGN_FRAG = /* glsl */`{
 int m=int(vA.w+.5);vec3 a=pow(vA.rgb/255.,vec3(2.2)),b=pow(vB.rgb/255.,vec3(2.2)),alb=vec3(0.),em=vec3(0.);float al=0.;vec2 fw2=fwidth(vT);
 if(m==8){ /* a lit menu behind glass */
  vec2 p=vT,sz=vK.xy;float px=max(fw2.y,.0002);float edge=min(min(p.x,sz.x-p.x),min(p.y,sz.y-p.y));float col2=step(sz.x*.5,p.x);vec2 q=vec2(mod(p.x,sz.x*.5),p.y-.10);float ln=floor(q.y/.026),r=dcHash(vec2(ln+col2*37.,vK.z+3.)),fy=abs(fract(q.y/.026)-.45)*.026;
  float ink=step(0.,q.y)*step(p.y,sz.y-.04)*step(.022,q.x)*(step(q.x,.03+r*sz.x*.26)+step(sz.x*.5-.045,q.x)*step(q.x,sz.x*.5-.018))*step(.22,r)*clamp((.0055-fy)/px+.5,0.,1.)*step(.35,fract(q.x*61.+r*9.));
  float head=clamp((.014-abs(p.y-.055))/px+.5,0.,1.)*step(abs(p.x-sz.x*.5),sz.x*.26);float k=clamp(1.-px*70.,0.,1.);ink=mix(.16*step(0.,q.y),ink,k);
  alb=mix(a,b,max(ink*.8,head));alb*=.92+.08*smoothstep(0.,.02,edge);em=alb*vec3(1.,.86,.62)*uNight*.75;al=1.;s.rough=.12;
 }else if(m==9){ /* cash machine: screen, key pad, slots */
  vec2 p=vT/vK.xy;vec3 c=vec3(.16,.17,.18);float sc=step(abs(p.x-.5),.34)*step(abs(p.y-.27),.17),kp=step(abs(p.x-.40),.20)*step(abs(p.y-.68),.13)*step(.3,fract(p.x*10.))*step(.3,fract(p.y*17.)),sl=step(abs(p.x-.78),.09)*(step(abs(p.y-.60),.012)+step(abs(p.y-.74),.012))+step(abs(p.x-.5),.32)*step(abs(p.y-.92),.014);
  c=mix(c,vec3(.45),kp);c=mix(c,vec3(.02),clamp(sl,0.,1.));alb=mix(c,a*.35,sc);em=sc*mix(a,vec3(.75,.85,.95),.35+.4*step(.55,fract(p.y*9.))*step(abs(p.x-.5),.24))*(.25+.55*uNight);al=1.;s.rough=.35;
 }else{
  float w=clamp(max(fw2.x,fw2.y),.05,18.),l=log2(max(w,1.)),aa=1./w,dp=vK.z,d=sgD(vT,l),f=clamp(d*aa+.5,0.,1.);
  if(vK.w>1.5){ /* lines thinner than a far pixel (the field's mips would fatten them into blobs): average 16 samples of the coverage instead */
   vec2 X=dFdx(vT),Y=dFdy(vT);float q=clamp(max(length(X),length(Y))*.25,.05,8.),ls=log2(max(q,1.));f=0.;for(int i=0;i<16;i++){vec2 o=(vec2(i%4,i/4)+.5)*.25-.5;f+=clamp(sgD(vT+X*o.x+Y*o.y,ls)/q+.5,0.,1.);}f*=.0625;f=mix(f,f*f,smoothstep(.5,1.5,q));} /* partly covered reads near white on a lit sign: far off, darken it so the letters keep their shapes */
  vec3 T=vec3(N.z,0.,-N.x);float mpt=vK.x;float sd=0.,sh=0.,ds=d;vec3 sc=vec3(0.);
  if(dp>0.){
   vec2 k=vec2(1.,-1.)/mpt,sl=clamp(-vec2(dot(V,T),V.y)/max(dot(V,N),.15),-2.2,2.2)*k;float nr=1.-smoothstep(3.,7.,w);
   if(nr>0.&&f<.99){float tt=0.;for(int i=1;i<=6;i++){float t=dp*float(i)/6.;float c=clamp(sgD(vT+sl*t,l)*aa+.5,0.,1.);if(c>sd){sd=c;tt=t;}}
    vec2 e=vec2(max(1.,w),0.);vec2 q=vT+sl*tt;vec2 g=vec2(sgD(q-e.xy,l)-sgD(q+e.xy,l),sgD(q+e.yx,l)-sgD(q-e.yx,l));g/=max(length(g),.01);sc=(m==1?a*.4:mix(b,a,.12))*(.75+.45*g.y);sd*=nr*(1.-f);}
   ds=sgD(vT+sl*dp,l);vec3 L=vec3(dot(uSunDir,T),uSunDir.y,dot(uSunDir,N));if(L.z>.04){vec2 s2=clamp(L.xy/L.z,-1.6,1.6)*k*dp;sh=max(clamp(sgD(vT+sl*dp+s2,l)*aa*.6+.5,0.,1.),clamp(sgD(vT+sl*dp+s2*.5,l)*aa*.6+.5,0.,1.))*nr*(1.-uNight);}
  }
  float hl=clamp(1.+ds/${SIGN_R}.,0.,1.);hl*=hl;vec3 fc=a,fe=vec3(0.),ge=vec3(0.);float ga=0.;
  if(m==0){fe=a*uNight*1.55;ge=a;ga=hl*.30*uNight;}
  else if(m==1){fc=a;fe=a*uNight*.05;ge=b*1.5;ga=hl*.92*uNight;}
  else if(m==3){float td=abs(d-1.9)-1.05,tb=clamp(.5-td*aa*.8,0.,1.);tb=mix(f,tb,1.-smoothstep(.9,1.8,w));fc=mix(a*.16+.01,mix(a,vec3(.9),.35),tb);fe=mix(a*.35,mix(a*2.2,vec3(1.5),.35),tb)*(.10+.95*uNight);ge=a*1.3;ga=hl*(.10+.62*uNight);f=max(f,tb*step(-3.,d));}
  else if(m==4){fe=a*uNight*.85;}
  else if(m==6){fc=a;s.rough=.32;s.metal=.25*f;fe=a*(.06+uNight*.16);}
  else if(m!=7){float sp=.55+.45*dcN(vec2(vT.x*mpt*.33,.5)).r;fe=a*vec3(1.,.80,.55)*uNight*.62*sp;}
  float g0=ga*(1.-max(f,sd))*step(.02,1.-f),s0=sh*.42*(1.-max(f,sd));
  al=max(f,sd);alb=fc*f+sc*sd;em=fe*f+(m==0?sc*uNight*.5:vec3(0.))*sd;float A=al+(1.-al)*max(g0,s0);em+=ge*g0;alb/=max(A,.001);em/=max(A,.001);al=A;if(m!=6)s.rough=m==5||m==1?.38:.5;if(m==5||m==1)s.metal=.35;
 }
 if(al<.004)discard;s.albedo=alb;s.emit+=em;diffuseColor.a=al;
}`;
