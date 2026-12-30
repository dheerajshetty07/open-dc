// Opens a finished build in Chrome the way a visitor does, and fails if the game does not start. node tools/check.mjs [folder = dist] [picture.png]
// Works without a graphics card (under a minute then). CHROME = path of the browser, if it is not found by itself.
import http from 'http'; import fs from 'fs'; import path from 'path'; import puppeteer from 'puppeteer-core';
/* global app */
const dir = path.resolve(process.argv[2] || 'dist'), pic = process.argv[3], t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s';
const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/opt/pw-browsers/chromium'].find(f => f && fs.existsSync(f)); if (!chrome) { console.error('No Chrome found. Set CHROME to its path.'); process.exit(1); }
if (!fs.existsSync(dir + '/app.js')) { console.error(`${dir} is not a build. Run npm run build first.`); process.exit(1); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.css': 'text/css' };
// served under /open-dc/ like GitHub Pages, so a path that starts at the root fails here too
const server = http.createServer((q, s) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = u.startsWith('/open-dc/') ? path.join(dir, u.slice(9) || 'index.html') : ''; if (!f.startsWith(dir + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.statusCode = 404; return s.end(); } s.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(s); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const wrong = [], bad = m => { if (wrong.length < 20 && !wrong.includes(m)) wrong.push(m); };
const br = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
try {
  const p = await br.newPage(); await p.setViewport({ width: 480, height: 270 });
  p.on('pageerror', e => bad('script error: ' + String(e.message || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) bad('console: ' + m.text().slice(0, 400)); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) bad(`${r.status()} ${new URL(r.url()).pathname}`); });
  const wait = (what, js, ms) => p.waitForFunction(js, { timeout: ms, polling: 250 }).then(() => console.log(`${what}: ${sec()}`), () => { throw new Error(`${what}: not after ${ms / 1000} s`); });
  await p.goto(`http://127.0.0.1:${server.address().port}/open-dc/?q=low`, { waitUntil: 'domcontentloaded' });
  await wait('page started', 'window.app?.player&&window.app?.ui', 90000); // without a graphics card nearly all the time goes into drawing, so nothing is drawn until the city is in
  await p.evaluate(() => { const P = app.post, S = app.shadow, a = P.render, b = S.update; P.render = S.update = () => {}; window.__still = () => { P.render = S.update = () => {}; }; window.__draw = () => { P.render = a; S.update = b; S.invalidate?.(); const n = app.renderer.info.render.frame; window.__drawn = () => app.renderer.info.render.frame > n + 40; }; });
  await wait('city loaded', 'window.__ready===true', 100000); const late = await p.evaluate(() => [...(app.tiles.idle ? [] : ['map tiles']), ...app.modules.filter(m => m.busy === true).map(m => m.name)]); if (late.length) bad('still loading after a minute: ' + late.join(', '));
  await p.evaluate(() => app.ui.startB.click()); await wait('Start works', 'app.ui.entered&&!app.ui.entering', 30000);
  await p.evaluate(() => window.__draw()); await wait('first pictures', 'window.__drawn()', 120000);
  const r = await p.evaluate(() => ({ failed: app.modules.filter(m => m._err).map(m => m.name), tris: app.renderer.info.render.triangles, calls: app.renderer.info.render.calls, lost: app.renderer.getContext().isContextLost() }));
  if (r.failed.length) bad('modules that stopped: ' + r.failed.join(', ')); if (r.lost) bad('the graphics context was lost'); if (r.tris < 100000 || r.calls < 50) bad(`almost nothing is drawn: ${r.tris} triangles in ${r.calls} calls`); console.log(`${r.tris} triangles, ${r.calls} calls`);
  if (pic) await p.screenshot({ path: pic });
  await p.evaluate(() => window.__still()); // the pictures are proven: walking and the map are quick again without them
  const z = await p.evaluate(() => app.player.pos.toArray()); await p.keyboard.down('KeyW'); await wait('walking', `Math.hypot(app.player.pos.x-(${z[0]}),app.player.pos.z-(${z[2]}))>1`, 60000); await p.keyboard.up('KeyW');
  await p.keyboard.press('KeyM'); await wait('map opens with M', 'app.ui.open==="map"', 20000); await p.keyboard.press('Escape'); await wait('map closes', '!app.ui.open', 20000);
} catch (e) { bad(String(e.message || e)); } finally { await br.close().catch(() => {}); server.close(); }
if (wrong.length) { console.error('The game does not work:\n' + wrong.map(m => '  ' + m).join('\n')); process.exit(1); } console.log('The game works. ' + sec());
