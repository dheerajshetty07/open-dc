// Main-thread cost, without a graphics card: draw calls are counted but not drawn, so what is left is the processor's work (also in a container or in CI).
//   node tools/trace.mjs bundle      a.js                   freeze the current src/ and index.html as a.js and a.html
//   node tools/trace.mjs boot        a.js[,b.js] [runs]     start page (or QUERY='p=1132,-866,35'): seconds until Start can be pressed, files and bytes, tasks over 16 ms and what they ran
//   node tools/trace.mjs walk|drive  a.js[,b.js] [runs]     the same 1.3 km (drive, 14 m/s x4) or 300 m (walk, 6 m/s x2) across tile borders, along F St
//   node tools/trace.mjs views       a.js[,b.js]            draw calls and triangles, by part of the city, in heavy places
// Times are processor time of the main thread (tdur), which other programs on a busy computer disturb less than clock time. It says nothing about frame rates.
// boot with NET=ms,mbit loads over a slower connection of that delay and speed. A page a.html beside a.js replaces index.html, MIN=1 with `bundle` shrinks the script.
// PORT (8080) is the running tools/serve.mjs, CHROME the browser, OUT a file for all results.
import fs from 'fs'; import zlib from 'zlib'; import puppeteer from 'puppeteer-core'; import { bundle, ROOT } from './build.mjs';
const [cmd, files, a3] = process.argv.slice(2), port = process.env.PORT || 8080, F = files.split(','), r1 = v => +v.toFixed(1), med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const [rtt, mbit] = (process.env.NET || '').split(',').map(Number), wait = ms => new Promise(q => setTimeout(q, ms));
if (cmd === 'bundle') { const r = await bundle({ min: !!process.env.MIN }); fs.writeFileSync(files, r.outputFiles[0].text); fs.copyFileSync(ROOT + '/index.html', files.replace(/js$/, 'html')); process.exit(0); }
const START = 'p=1132,-866,35&t=15&season=2', VIEWS = { fst: START, union: 'p=2660,-880,60&t=15&season=2', mall: 'p=862,-48,90&t=17&season=2' };
const PRE = `(()=>{const P=WebGL2RenderingContext.prototype;for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'])P[k]=()=>{};
 const o=setInterval(()=>{const a=window.app;if(!a?.pace)return;a.pace.due=()=>true;a.adapt=()=>{};if(!a.booting){window.__boot=performance.now();window.__files=performance.getEntriesByType('resource').filter(e=>e.responseEnd&&e.name.startsWith('http')).map(e=>[new URL(e.name).pathname,e.encodedBodySize,Math.round(e.startTime),Math.round(e.responseEnd)]);clearInterval(o)}},5)})()`;
async function open(br, file, query) {
  const p = await br.newPage(); await p.setViewport({ width: 1280, height: 800 }); const c = await p.createCDPSession(), js = fs.readFileSync(file), html = file.replace(/js$/, 'html'), page = fs.existsSync(html) && fs.readFileSync(html);
  await c.send('Emulation.setFocusEmulationEnabled', { enabled: true }); await c.send('Fetch.enable', { patterns: [{ urlPattern: '*/app.js' }, ...(page ? [{ urlPattern: '*', resourceType: 'Document' }] : [])] });
  if (mbit) { await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: rtt, downloadThroughput: mbit * 125000, uploadThroughput: mbit * 125000 }); }
  const slow = mbit ? rtt + zlib.gzipSync(js).length / mbit / 125 : 0;
  c.on('Fetch.requestPaused', async e => { const app = /app\.js$/.test(e.request.url); if (app) await wait(slow); c.send('Fetch.fulfillRequest', { requestId: e.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: app ? 'text/javascript' : 'text/html' }], body: (app ? js : page).toString('base64') }).catch(() => {}); });
  p.on('pageerror', e => console.log('ERR', String(e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('  !', m.text().slice(0, 300)); });
  await p.evaluateOnNewDocument(PRE); return { p, go: async () => { await p.goto(`http://127.0.0.1:${port}/?${query}&q=high`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.__ready===true', { timeout: 120000, polling: 100 }); } };
}
/** tasks of the page's main thread and, for the long ones, the functions they spent their time in */
function read(buf) {
  const ev = JSON.parse(Buffer.from(buf).toString()).traceEvents, main = ev.filter(e => e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask'), names = ev.filter(e => e.name === 'thread_name' && e.args.name === 'CrRendererMain').map(e => e.pid + ':' + e.tid), n = {};
  for (const e of main) { const k = e.pid + ':' + e.tid; if (names.includes(k)) n[k] = (n[k] || 0) + (e.tdur || 0); } const T = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0], pid = +T.split(':')[0];
  const tasks = main.filter(e => e.pid + ':' + e.tid === T && e.tdur).sort((a, b) => a.ts - b.ts || b.dur - a.dur).filter((e, i, a) => { a.end ??= 0; if (e.ts < a.end) return false; a.end = e.ts + e.dur; return true; }), prof = new Map();
  for (const e of ev) if (e.pid === pid && (e.name === 'Profile' || e.name === 'ProfileChunk')) { const P = prof.get(e.id) || { nodes: new Map(), s: [], t: 0, main: false }; prof.set(e.id, P); if (e.name === 'Profile') { P.t = e.args.data.startTime; P.main = e.pid + ':' + e.tid === T; continue; } const d = e.args.data; for (const q of d.cpuProfile?.nodes || []) P.nodes.set(q.id, q); (d.cpuProfile?.samples || []).forEach((id, i) => { P.t += d.timeDeltas[i]; P.s.push([P.t, id]); }); }
  const M = [...prof.values()].find(P => P.main), long = [], sum = {}; let si = 0; M?.s.sort((a, b) => a[0] - b[0]);
  for (const t of tasks) { if (t.tdur < 16000) continue; const inc = {}; while (M && si < M.s.length && M.s[si][0] < t.ts) si++; for (let i = si; M && i < M.s.length && M.s[i][0] < t.ts + t.dur; i++) { const dt = (M.s[i + 1]?.[0] ?? M.s[i][0]) - M.s[i][0], seen = new Set(); for (let q = M.nodes.get(M.s[i][1]); q; q = M.nodes.get(q.parent)) { const f = q.callFrame; if (f.functionName === '(root)') break; const k = (f.functionName || '?') + ':' + (f.lineNumber + 1); if (!seen.has(k)) { seen.add(k); inc[k] = (inc[k] || 0) + dt / 1000; } } }
    for (const k in inc) sum[k] = (sum[k] || 0) + inc[k]; long.push({ ms: r1(t.tdur / 1000), at: Math.round((t.ts - tasks[0].ts) / 1000), top: Object.entries(inc).sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, v]) => k + ' ' + r1(v)) }); }
  return { busy: r1(tasks.reduce((s, t) => s + t.tdur, 0) / 1000), long, over: ms => long.filter(t => t.ms > ms).length, excess: r1(long.reduce((s, t) => s + t.ms - 16, 0)), fn: Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 70).map(([k, v]) => k + ' ' + r1(v)) };
}
const CAT = ['toplevel', 'disabled-by-default-devtools.timeline', 'devtools.timeline', 'disabled-by-default-v8.cpu_profiler', 'v8.execute'], log = [], all = {};
const br = await puppeteer.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--enable-precise-memory-info'] });
const say = (f, o) => { log.push({ file: f, ...o }); const { fn: _f, long: _l, list: _i, ...s } = o; console.log(f.split('/').pop(), JSON.stringify(s)); for (const k in s) if (typeof s[k] === 'number') ((all[f] ||= {})[k] ||= []).push(s[k]); if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(log, null, 1)); };
try {
  for (let r = 0; r < +(a3 || 1); r++) for (const f of r & 1 ? [...F].reverse() : F) {
    if (cmd === 'boot') { const { p, go } = await open(br, f, process.env.QUERY || ''); await p.tracing.start({ categories: CAT }); await go(); const o = await p.evaluate('({b:__boot,l:__files})'), t = read(await p.tracing.stop());
      say(f, { ready: r1(o.b / 1000), files: o.l.length, MB: +(o.l.reduce((s, e) => s + e[1], 0) / 1e6).toFixed(2), busy: t.busy, over16: t.over(16), over50: t.over(50), over100: t.over(100), worst: Math.max(...t.long.map(x => x.ms)), excess: t.excess, long: t.long, fn: t.fn, list: o.l }); await p.close(); }
    else if (cmd === 'walk' || cmd === 'drive') { const { p, go } = await open(br, f, 'p=60,-850,90&t=15&season=2'); await go(); await wait(1500); await p.tracing.start({ categories: CAT });
      const o = await p.evaluate(`(async()=>{const P=app.player,v=${cmd === 'walk' ? 12 : 56},far=${cmd === 'walk' ? 300 : 1300};let d=0,n=0,l=performance.now();while(d<far){await new Promise(requestAnimationFrame);const t=performance.now(),s=Math.min(.05,(t-l)/1000)*v;l=t;d+=s;n++;P.pos.x+=s;P.pos.y=app.groundY(P.pos.x,P.pos.z);P.vel?.set(0,0,0)}return{n,x:P.pos.x}})()`), t = read(await p.tracing.stop());
      say(f, { frames: o.n, x: r1(o.x), busy: t.busy, over16: t.over(16), over33: t.over(33), over50: t.over(50), over100: t.over(100), worst: Math.max(0, ...t.long.map(x => x.ms)), excess: t.excess, long: t.long, fn: t.fn }); await p.close(); }
    else for (const [n, q] of Object.entries(VIEWS)) { const { p, go } = await open(br, f, q); await go(); await wait(2500);
      const o = await p.evaluate(`(()=>{const F=app.frame.bind(app),R=app.renderer,I=R.info.render,D=R.renderBufferDirect,S={},T={},N=120,ms=[];app.frame=()=>{};let calls=0,tris=0;
        R.renderBufferDirect=function(cam,sc,g,m,o,gr){const c=I.calls,t=I.triangles;D.call(R,cam,sc,g,m,o,gr);let q=o;while(q.parent&&q.parent!==app.scene)q=q.parent;const k=cam.isOrthographicCamera?(q.parent===app.scene?'app':'shadows'):cam!==app.camera?'mirror':(q.name||'unnamed').replace(/[-_.0-9 ]+$/,'').replace(/^(ct|sq|wh)_.*/,'$1_');for(const [W,j] of [[S,I.calls-c],[T,I.triangles-t]])W[k]=(W[k]||0)+j};
        for(let k=0;k<N;k++){const t=performance.now();F(1/60);ms.push(performance.now()-t);calls+=I.calls;tris+=I.triangles}R.renderBufferDirect=D;ms.sort((a,b)=>a-b);let n=0,auto=0;app.scene.traverse(o=>{n++;auto+=o.matrixAutoUpdate});
        return{calls:Math.round(calls/N),ktris:Math.round(tris/N/1e3),cpu:+ms[N>>1].toFixed(1),objects:n,moving:auto,casters:app.shadow.items.size,parts:Object.fromEntries(Object.keys(S).map(k=>[k,[+(S[k]/N).toFixed(1),Math.round(T[k]/N/1e3)]]).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30))}})()`); say(f, { view: n, ...o }); await p.close(); }
  }
  if (+a3 > 1) for (const f of F) console.log('median', f.split('/').pop(), JSON.stringify(Object.fromEntries(Object.entries(all[f]).map(([k, v]) => [k, med(v)]))));
} finally { await br.close(); }
