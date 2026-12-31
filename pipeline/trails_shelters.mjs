// The city's bus shelter layer (DDOT/Planning/MapServer/1) also lists the heritage trail signs, with site codes 710001 to 799999, so props.py used to set a bus shelter at each. props.py now leaves them out;
// this takes them out of tiles that were built before, without the raw data props.py needs: node pipeline/trails_shelters.mjs [--dry]. Running it again changes nothing.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { gunzip, parseDCB, encodeDCB } from '../src/core/dcb.js'; import { TILE } from '../src/core/frame.js';
const U = f => new URL('../' + f, import.meta.url), J = f => JSON.parse(fs.readFileSync(U(f))), TYPES = J('src/models/props/types.json'), SH = TYPES.indexOf('shelter'), dir = 'public/data/props/', dry = process.argv.includes('--dry');
const sites = J('raw/trails/sites.json').features.map(f => ({ x: f.geometry.x - 396943, z: 135739 - f.geometry.y, code: f.attributes.Site_Code || 0 })); let all = 0; const tiles = [];
for (const f of fs.readdirSync(U(dir)).filter(f => f.endsWith('.bin'))) {
  const raw = fs.readFileSync(U(dir + f)), d = parseDCB(await gunzip(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))), [i, j] = f.slice(0, -4).split('_').map(Number), P = d.bufs.p.array, T = d.bufs.t.array, n = T.length, out = new Set();
  for (let k = 0; k < n; k++) if (T[k] === SH) { const x = i * TILE + P[k * 2] / 64, z = j * TILE + P[k * 2 + 1] / 64, q = sites.map(s => [Math.hypot(s.x - x, s.z - z), s]).sort((a, b) => a[0] - b[0]), [e, s] = q[0]; if (s.code >= 710000 && s.code < 800000 && e < 6) { out.add(k); console.log(f, s.code, 'shelter', e.toFixed(1), 'm off its record, next real shelter record', q.find(v => v[1].code < 710000 || v[1].code >= 800000)[0].toFixed(0), 'm'); } }
  if (!out.size) continue; all += out.size; tiles.push(f.slice(0, -4)); if (dry) continue;
  const B = {}; for (const k in d.bufs) { const b = d.bufs[k]; if (b.count !== n) throw new Error(`${f}: ${k} is not one value per record`); const a = new b.array.constructor((n - out.size) * b.itemSize); let o = 0; for (let r = 0; r < n; r++) if (!out.has(r)) { a.set(b.array.subarray(r * b.itemSize, (r + 1) * b.itemSize), o); o += b.itemSize; } B[k] = [a, b.itemSize, b.normalized]; }
  fs.writeFileSync(U(dir + f), zlib.gzipSync(Buffer.from(encodeDCB(d.meta, B)), { level: 9 }));
}
console.log(`${all} false shelters in ${tiles.length} tiles${dry ? ' (nothing written)' : ' taken out'}: ${tiles.join(' ')}`);
