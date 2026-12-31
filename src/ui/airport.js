// National Airport on the full map, and its departures: every place in the Roam Here directory. public/data/roam.json is a copy made by pipeline/roam.mjs, so the game itself asks no other site for anything; a place opens in a new tab when the player chooses it.
import { ll } from '../core/frame.js';
const LAT = 38.8512, LON = -77.0402, [X, Z] = ll(LON, LAT), R = Math.PI / 180;
/** drawn and picked on the full map. sx, sz: the kerb in front of Terminal 2, where "Go here" leads, sy up on the bridge road. */
export const DCA = { id: 'dca', name: 'Ronald Reagan Washington National Airport', code: 'DCA', kind: 'airport', x: Math.round(X), z: Math.round(Z), airport: true, sx: -698.6, sz: 4016.5, sy: 15.2, yaw: 73 };
/** the departures board in the hall of Terminal 2 (landmarks/dca_terminal.mjs), and the part of the map where the planes of the day are worth a line of text */
export const HALL = { x: -661.0, y: 16.7, z: 4004.8 }, nearDCA = p => p.z > 2250 && p.z < 5900 && p.x > -1350;
/** great-circle metres from the airport */
export const away = (la, lo) => { const a = Math.sin((la - LAT) * R / 2) ** 2 + Math.cos(la * R) * Math.cos(LAT * R) * Math.sin((lo - LON) * R / 2) ** 2; return 12742000 * Math.asin(Math.min(1, Math.sqrt(a))); };
export const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '');
const region = (() => { try { const n = new Intl.DisplayNames(['en'], { type: 'region' }); return c => { try { return n.of(c) || c; } catch { return c; } }; } catch { return c => c; } })();
/** the directory as the board shows it, nearest first */
export const board = J => J.worlds.filter(w => /^https:\/\//.test(w.u)).map(w => { const place = w.p, land = w.c.map(region).join(' / '); return { name: w.n, place: place === land ? place : `${place}, ${land}`, text: w.s, url: w.u, ad: !!w.ad, d: away(w.la, w.lo), key: ' ' + plain([w.n, place, land.replace('/', ' '), ...w.c].join(' ')) }; }).sort((a, b) => a.d - b.d);
/** rows whose name, place or country has every word typed, each at the start of a word */
export const pickRows = (rows, q) => { const W = plain(q).split(/\s+/).filter(Boolean); return W.length ? rows.filter(r => W.every(w => r.key.includes(' ' + w))) : rows; };
let list; export const departures = () => list ||= fetch('data/roam.json').then(r => { if (!r.ok) throw new Error('roam ' + r.status); return r.json(); }).then(board).catch(e => { list = null; throw e; });
const PLANE = 'M0-9.500C1-9.500 1.600-8 1.600-6.200V-2.600L9 2.200V4.400L1.600 1.900V6L4 7.900V9.400L0 8.200-4 9.400V7.900L-1.600 6V1.900L-9 4.400V2.200L-1.600-2.600V-6.200C-1.600-8-1-9.500 0-9.500Z';
/** the marker: a black square with a plane */
export const mark = (g, x, y, r) => { g.save(); g.translate(x, y); g.fillStyle = '#fff'; g.fillRect(-r - 2, -r - 2, 2 * r + 4, 2 * r + 4); g.fillStyle = '#111'; g.fillRect(-r, -r, 2 * r, 2 * r); g.scale(r / 12, r / 12); g.fillStyle = '#fff'; g.fill(mark.p ||= new Path2D(PLANE)); g.restore(); };
export const PLANE_SVG = `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${PLANE}"/></svg>`;
