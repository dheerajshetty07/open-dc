// Runs inside the page, after the city is ready: takes the frame loop over, moves the camera along a path and hands each frame to an H.264 encoder.
(async (S, V, CARD, PROBE) => {
  const app = window.app, T = window.THREE, sleep = ms => new Promise(r => setTimeout(r, ms)), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const real = app.frame.bind(app); app.frame = () => {}; app.modules = app.modules.filter(m => m.name !== 'fixedcam');
  if (V.supersample !== 1) { app.scale = app.post.scale = V.supersample; app.post.resize(); }
  const N = Math.round(S.seconds * V.fps), Y = (y, x, z) => typeof y === 'string' ? app.groundY(x, z) + +y.slice(1) : y;
  const M = app.byName.metro, inStation = !!S.metro;
  // the path is fixed once, at the start, so bumps in the ground never shake the camera
  const pts = a => a.map(p => new T.Vector3(p[0], inStation ? p[1] : Y(p[1], p[0], p[2]), p[2])), curve = a => { const p = pts(a); if (p.length === 1) p.push(p[0].clone()); return p.length === 2 ? new T.LineCurve3(p[0], p[1]) : new T.CatmullRomCurve3(p, false, 'centripetal'); };
  let u = 0; const P = S.at && curve(S.at), L = S.at && curve(S.look), a = new T.Vector3(), b = new T.Vector3();
  // the move never quite stops at a cut: it starts and ends at `soft` of its mean speed and is smooth between
  const soft = S.soft ?? .45, ease = x => soft * x + (1 - soft) * x * x * x * (x * (x * 6 - 15) + 10);
  const pose = () => { const e = ease(u); P.getPoint(e, a); L.getPoint(e, b); const fov = S.fov ? S.fov[0] + (S.fov[1] - S.fov[0]) * e : 50;
    if (inStation) M.view_ = { st: M.view_.st, p: [a.x, a.y, a.z, b.x, b.y, b.z], fov }; else { app.fixedCam = true; const c = app.camera; c.position.copy(a); c.up.set(0, 1, 0); c.lookAt(b); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } } };
  if (P && !inStation) app.modules.unshift({ name: 'video', update: pose });
  // a walk: the player walks, the camera follows at a fixed distance (metres back, right, up; `yaw` degrees turns the view)
  let fy = null; if (S.follow) app.modules.push({ name: 'video', update: () => { const F = S.follow, p = app.player.pos, y = app.player.yaw, f = [Math.sin(y), -Math.cos(y)], c = app.camera, v = y + (F.yaw || 0) * Math.PI / 180; fy = fy === null ? p.y : fy + (p.y - fy) * .12; c.position.set(p.x - f[0] * F.back - f[1] * F.right, fy + F.up, p.z - f[1] * F.back + f[0] * F.right); c.up.set(0, 1, 0); c.lookAt(c.position.x + Math.sin(v) * 10, c.position.y + (F.tilt || 0), c.position.z - Math.cos(v) * 10); if (c.fov !== F.fov) { c.fov = F.fov; c.updateProjectionMatrix(); } } });
  const idle = () => app.tiles.idle && app.modules.every(m => m.busy !== true) && !(S.walk && app.player?.hold);
  const settle = async (n, max) => { let calm = 0; for (let i = 0; i < max && calm < n; i++) { real(1e-4); await sleep(25); calm = idle() ? calm + 1 : 0; } return calm >= n; };
  let loaded = true;
  if (inStation) { M.view(S.metro.station, ...S.at[0], ...S.look[0], S.fov[0]); pose(); M.hold(S.metro.station, S.metro.line, S.metro.dir, -S.metro.before); }
  if (P) for (const w of [1, .5, 0]) { u = w; if (inStation) pose(); loaded = await settle(12, 1200) && loaded; } else loaded = await settle(12, 1200);
  if (S.walk) { for (let i = 0; i < 45; i++) { app.input.keys.add('KeyW'); real(1 / V.fps); if (i % 5 === 0) await sleep(10); } } else for (let i = 0; i < 20; i++) real(1 / V.fps);
  await settle(6, 400);
  // ---- picture: the city, then type
  const W = V.width, H = V.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { alpha: false }); g.imageSmoothingQuality = 'high'; const FF = getComputedStyle(document.body).fontFamily;
  const type = (lines, y0, k, dy = 0) => { if (k <= 0) return; g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; let y = y0 * H + dy; const s = H / 1080; lines.forEach(([t, px, w], i) => { y += (i ? px * 1.05 + lines[i - 1][1] * .36 : px * .8) * s; g.font = `${w} ${px * s}px ${FF}`; g.letterSpacing = (px > 100 ? -px * .02 : 0) * s + 'px'; g.shadowColor = 'rgba(8,14,28,.55)'; g.shadowBlur = 34 * s; g.fillText(t, W / 2, y); g.shadowBlur = 8 * s; g.shadowColor = 'rgba(8,14,28,.35)'; g.fillText(t, W / 2, y); }); g.restore(); };
  const paint = i => { const t = i / V.fps; g.globalAlpha = 1; g.drawImage(app.renderer.domElement, 0, 0, W, H);
    if (S.text) { const X = S.text, k = ss((t - X.from) / .5); type(X.lines, X.y, k, (1 - k) * 14); }
    if (S.endcard !== undefined) { const k = ss((t - S.endcard) / .6), q = ss((t - S.endcard - .3) / .5); if (k > 0) { g.fillStyle = `rgba(9,14,26,${.8 * k})`; g.fillRect(0, 0, W, H); } type([[CARD.title, CARD.size || 210, 700], ...(CARD.line ? [[CARD.line, 72, 500]] : []), ...(CARD.address ? [[CARD.address, 46, 500]] : [])], .4, q, (1 - q) * 14); if (CARD.credit) type([[CARD.credit, 26, 500]], .925, q * .7, 0); } };
  const tiny = document.createElement('canvas'); tiny.width = 64; tiny.height = 36; const tg = tiny.getContext('2d', { willReadFrequently: true }); let old = null;
  const look = () => { tg.drawImage(cv, 0, 0, 64, 36); const d = tg.getImageData(0, 0, 64, 36).data; let m = 0, df = 0; for (let i = 0; i < d.length; i++) { if ((i & 3) === 3) continue; m += d[i]; if (old) df += Math.abs(d[i] - old[i]); } old = d; const n = 64 * 36 * 3; return [+(m / n).toFixed(2), +(df / n).toFixed(2)]; };
  const jpg = async () => { const c = document.createElement('canvas'); c.width = 960; c.height = 540; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, 960, 540); return c.toDataURL('image/jpeg', .88).split(',')[1]; };
  const b64 = async bufs => { const r = new FileReader(), p = new Promise(f => { r.onload = f; }); r.readAsDataURL(new Blob(bufs)); await p; return r.result.slice(r.result.indexOf(',') + 1); };
  const enc = (w, h, bitrate) => { const o = { sizes: [], keys: [], bufs: [], desc: null, cs: null, ts: [], w, h }; o.e = new VideoEncoder({ error: e => { o.err = String(e); }, output: (c, m) => { const q = new Uint8Array(c.byteLength); c.copyTo(q); o.bufs.push(q); o.sizes.push(q.length); o.ts.push(c.timestamp); if (c.type === 'key') o.keys.push(o.sizes.length - 1); if (m?.decoderConfig?.description) { const d = m.decoderConfig.description; o.desc = [...new Uint8Array(d.buffer || d, d.byteOffset || 0, d.byteLength)]; o.cs = m.decoderConfig.colorSpace; } } });
    o.e.configure({ codec: w > 1280 ? 'avc1.64002a' : 'avc1.64001f', width: w, height: h, bitrate, framerate: V.fps, latencyMode: 'quality', bitrateMode: 'variable', avc: { format: 'avc' } }); return o; };
  const E = PROBE ? [] : [enc(W, H, V.bitrate), ...(V.small ? [enc(V.small.width, V.small.height, V.small.bitrate)] : [])];
  const c2 = document.createElement('canvas'); let g2; if (E[1]) { c2.width = E[1].w; c2.height = E[1].h; g2 = c2.getContext('2d', { alpha: false }); g2.imageSmoothingQuality = 'high'; }
  const stats = [], pics = [], late = [], want = PROBE ? [0, N >> 1, N - 1] : [0, Math.round(N * (S.endcard ? .3 : .5)), N - 1], t0 = performance.now();
  for (let i = 0; i < N; i++) {
    u = i / (N - 1); if (inStation) pose(); if (S.walk) app.input.keys.add('KeyW'); real(1 / V.fps);
    for (let k = 0; k < 60 && !idle(); k++) { if (k === 59) late.push(i); await sleep(15); real(1e-4); }
    const pic = want.includes(i); if (PROBE && !pic) { if (i % 8 === 0) await sleep(0); continue; } paint(i); stats.push(look()); if (pic) pics.push(await jpg());
    for (const o of E) { let src = cv; if (o === E[1]) { g2.drawImage(cv, 0, 0, o.w, o.h); src = c2; } const f = new VideoFrame(src, { timestamp: Math.round(i * 1e6 / V.fps), duration: Math.round(1e6 / V.fps) }); o.e.encode(f, { keyFrame: i === 0 || i % 60 === 0 }); f.close(); if (o.err) throw new Error(o.err); }
    while (E.some(o => o.e.encodeQueueSize > 4)) await sleep(4);
  }
  const ms = (performance.now() - t0) / N; for (const o of E) { await o.e.flush(); o.e.close(); o.data = await b64(o.bufs); delete o.bufs; delete o.e; }
  const c = app.camera.position; return { frames: N, loaded, late, ms: Math.round(ms), stats, pics, enc: E, cam: [c.x, c.y, c.z].map(v => +v.toFixed(1)) };
})
