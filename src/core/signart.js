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
  const field = (t, s) => { const f = font(s), m = c.measureText(t), asc = Math.ceil(m.actualBoundingBoxAscent) + R, dsc = Math.ceil(Math.max(0, m.actualBoundingBoxDescent)) + R, lft = Math.ceil(Math.max(0, m.actualBoundingBoxLeft)) + R, tw = Math.max(m.width, m.actualBoundingBoxRight), k = Math.min(f[4], 1990 / (tw + lft + R)), w = Math.min(2040, Math.ceil((tw + lft + R) * k)), h = Math.min(400, asc + dsc);
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); } font(s); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(k, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.fillText(t, lft / k, asc); c.setTransform(1, 0, 0, 1, 0, 0);
    const a = c.getImageData(0, 0, w, h).data, O = new Float64Array(w * h), I = new Float64Array(w * h), out = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { const q = a[i * 4 + 3] / 255; if (q === 0) { O[i] = INF; I[i] = 0; } else if (q === 1) { O[i] = 0; I[i] = INF; } else { const d = .5 - q; O[i] = d > 0 ? d * d : 0; I[i] = d < 0 ? d * d : 0; } } edt(O, w, h); edt(I, w, h);
    for (let i = 0; i < w * h; i++) out[i] = Math.max(0, Math.min(255, 127.5 + (Math.sqrt(I[i]) - Math.sqrt(O[i])) * 127.5 / R)); return { w, h, asc, lft, k, em: f[2], out, cap: cap(s) }; };
  const xAt = (t, n, s) => { const f = font(s); return c.measureText(t.slice(0, n)).width * f[4]; };
  // mesh of all signs of a tile. MODE: 0 face-lit 1 halo 2 paint 3 neon 4 on a light box 5 metal, spot-lit 6 leaf or vinyl on glass 7 carved 8 menu 9 screen
  function sheet(ox, oz) {
    const cells = new Map(), Q = [], cell = (t, s) => { const k = s + '|' + t; let q = cells.get(k); if (!q) cells.set(k, q = field(t, s)); return q; };
    const push = (p, n, tx, up, x0, x1, y0, y1, q, u, a, mode, b, K) => Q.push({ p, n, tx, up, x0, x1, y0, y1, q, u, a, mode, b, K });
    return {
      // lines from lay(), centred on p; tx points right for the reader, up is up on the board
      text(lines, p, n, tx, up, col, mode, b, depth = 0) { for (const l of lines) { const q = cell(l.t, l.s), m = l.cap / q.cap, x = -l.w / 2, e = depth ? .10 : 0, y1 = l.y + q.asc * m, y0 = y1 - q.h * m, X0 = x - q.lft * m, X1 = X0 + q.w * m, seg = l.seg || [[l.t.length, col]]; let last = X0 - e; seg.forEach(([i, sc], j) => { const end = j === seg.length - 1, x1 = end ? X1 + e : x + xAt(l.t, i, l.s) * m * q.k / (F[l.s]?.[4] || 1), cc = l.seg && col !== l.keep && !l.mono ? sc : col; push(p, n, tx, up, last, x1, y0 - e, y1 + e, q, [(last - X0) / m, (x1 - X0) / m, (y1 + e - y1) / -m, (y1 - y0 + e) / m], cc, mode, b, [m, q.em, depth, 1]); last = x1; }); } },
      quad(p, n, tx, up, w, h, col, mode, b, seed = 0) { push(p, n, tx, up, -w / 2, w / 2, -h / 2, h / 2, null, [0, w, 0, h], col, mode, b, [w, h, seed, 1]); },
      get size() { return Q.length; },
      out() {
        const L = [...cells.values()].sort((a, b) => b.h - a.h), area = L.reduce((q, l) => q + (l.w + 2) * (l.h + 2), 0), W = area > 7e5 || L.some(l => l.w > 1020) ? 2048 : 1024; let X = 0, Y = 0, rh = 0; for (const l of L) { if (X + l.w > W) { X = 0; Y += rh + 2; rh = 0; } l.x = X; l.y = Y; X += l.w + 2; rh = Math.max(rh, l.h); } const H = Math.min(4096, Math.max(4, Y + rh + 3 & ~3)), T = new Uint8Array(W * H); for (const l of L) for (let y = 0; y < l.h && l.y + y < H; y++) T.set(l.out.subarray(y * l.w, (y + 1) * l.w), (l.y + y) * W + l.x);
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
