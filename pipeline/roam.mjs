// The open directory of other walkable places (Roam Here, github.com/ivo/roamhere), for the departures at National Airport.  node pipeline/roam.mjs <path to worlds.json> <source commit>
// Take worlds.json from a clone of that repository and the full commit id from `git rev-parse HEAD` there. Writes public/data/roam.json and prints what it leaves out.
// Text is copied as it stands. `coverage` stays out: those outlines come from OpenStreetMap (ODbL), the rest is CC0. `date` is the day of the copy (UTC).
import fs from 'node:fs';
const [file, commit] = process.argv.slice(2); if (!file || !/^[0-9a-f]{40}$/.test(commit || '')) { console.error('node pipeline/roam.mjs <path to worlds.json> <source commit, 40 hex digits>'); process.exit(1); }
// Asked in issue 22 whether they want to be listed, no answer yet (30 December 2026). Take a line out when its owner says yes. Anyone else who does not want to be listed goes here too.
const ASKED = new Set(['open-cambridge', 'open-medford', 'open-newton', 'open-brookline', 'open-3d-london']);
const KINDS = ['country', 'region', 'city', 'district', 'campus', 'site'], out = [], seen = new Set(), dropped = [];
const text = s => typeof s === 'string' && s.trim() === s && s.length > 0 && s.length <= 160 && !/[<>[\]\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(s), inRange = (v, m) => Number.isFinite(v) && Math.abs(v) <= m;
const badURL = s => { let u; try { u = new URL(s); } catch { return 'play address does not parse'; } return u.protocol !== 'https:' ? 'not https' : u.username || u.password ? 'login in the play address' : !/\.[a-z][a-z0-9-]+$/.test(u.hostname) ? 'play address is not a public host name' : /[\s<>()"]/.test(s) ? 'odd characters in the play address' : seen.has(u.href) ? 'play address already listed' : ''; };
const why = e => e.id === 'open-dc' ? 'Open DC itself' : ASKED.has(e.id) ? 'owner asked, no answer yet' : /18\+/.test(e.summary || '') ? 'marked 18+' : !/^\d{4}-\d\d-\d\d$/.test(e.checked || '') ? 'not checked' : e.platforms && !e.platforms.includes('web') ? 'not for a browser'
  : !text(e.name) || !text(e.place) || !text(e.summary) ? 'bad text' : !e.country?.length || !e.country.every(c => /^[A-Z]{2}$/.test(c)) ? 'bad country' : !KINDS.includes(e.kind) ? 'bad kind'
  : !inRange(e.center?.lat, 90) || !inRange(e.center?.lon, 180) ? 'bad coordinates' : !(e.tags || []).every(t => /^[a-z]+$/.test(t)) ? 'bad tags' : badURL(e.play);
const all = JSON.parse(fs.readFileSync(file, 'utf8')); if (!Array.isArray(all)) throw new Error('worlds.json is not a list');
for (const e of all) { const r = why(e); if (r) { dropped.push(`${e.id}: ${r}`); continue; } seen.add(new URL(e.play).href); out.push({ n: e.name, p: e.place, c: e.country, k: e.kind, s: e.summary, u: e.play, la: e.center.lat, lo: e.center.lon, t: e.tags || [], ...e.ads && { ad: true } }); }
const by = new Intl.Collator('en'); out.sort((a, b) => by.compare(a.n, b.n) || by.compare(a.p, b.p) || (a.u < b.u ? -1 : 1));
const s = JSON.stringify({ source: 'https://github.com/ivo/roamhere', commit, date: new Date().toISOString().slice(0, 10), worlds: out }); fs.writeFileSync(new URL('../public/data/roam.json', import.meta.url), s);
for (const d of dropped) console.log('left out', d); console.log(out.length, 'of', all.length, 'kept,', dropped.length, 'left out,', out.filter(w => w.ad).length, 'with ads,', Buffer.byteLength(s), 'bytes');
