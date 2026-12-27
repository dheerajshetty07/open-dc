// The one transit clock: trains, buses, boards and stop flags all read it.
//   const c = service(app)   -> { t, date, dow, day, prev, next, hol, epoch }   the same object every time, up to date for this frame
//     t      seconds since midnight of the game day. Follows app.sky.hour; with the sky clock stopped, transit still runs in real seconds
//     date   'YYYY-MM-DD': today in Washington, or ?date=. Steps on at midnight
//     dow    0 Sunday .. 6 Saturday;  day  'wk' | 'sa' | 'su' timetable in force;  prev / next  the same for the day before and after
//     hol    holiday name or null
//     epoch  goes up when the clock is set by hand or runs fast: work out every position again
//   advance(app, seconds)     move the clock on (fast forward on a ride); the sun goes along unless the sky clock is stopped
// A trip that leaves after midnight belongs to the day before: also look at t + 86400 with `prev`.
import { G } from './shading.js';
const pad = n => String(n).padStart(2, '0'), iso = d => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()), at = s => new Date(s + 'T12:00:00Z');
const add = (s, n) => { const d = at(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
export function today() { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value])); return p.year + '-' + p.month + '-' + p.day; }
/** hour of the day in Washington now */
export function nowHour() { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date()).map(x => [x.type, +x.value])); return p.hour + p.minute / 60 + p.second / 3600; }
/** service of a date. Read from WMATA's own pages for the timetable in force: New Year's Day and Memorial Day run the Sunday timetable, King Day, Presidents' Day and Juneteenth the Saturday one. The others follow the same split. */
export function dayType(s) {
  const d = at(s), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, n = d.getUTCDate(), w = d.getUTCDay(), nth = Math.ceil(n / 7);
  const obs = (mm, dd) => { const h = new Date(Date.UTC(y, mm - 1, dd, 12)), k = h.getUTCDay(); h.setUTCDate(dd + (k === 6 ? -1 : k === 0 ? 1 : 0)); return h.getUTCMonth() + 1 === m && h.getUTCDate() === n; };
  let hol = null, day = w === 0 ? 'su' : w === 6 ? 'sa' : 'wk';
  if (obs(1, 1)) hol = ["New Year's Day", 'su']; else if (m === 1 && w === 1 && nth === 3) hol = ['Martin Luther King Jr. Day', 'sa']; else if (m === 2 && w === 1 && nth === 3) hol = ["Presidents' Day", 'sa']; else if (m === 5 && w === 1 && n > 24) hol = ['Memorial Day', 'su'];
  else if (obs(6, 19)) hol = ['Juneteenth', 'sa']; else if (obs(7, 4)) hol = ['Independence Day', 'su']; else if (m === 9 && w === 1 && nth === 1) hol = ['Labor Day', 'su']; else if (m === 10 && w === 1 && nth === 2) hol = ['Columbus Day', 'sa']; else if (obs(11, 11)) hol = ['Veterans Day', 'sa']; else if (m === 11 && w === 4 && nth === 4) hol = ['Thanksgiving Day', 'su']; else if (obs(12, 25)) hol = ['Christmas Day', 'su'];
  if (hol && day === 'wk') day = hol[1]; return { day, hol: hol ? hol[0] : null, dow: w };
}
function setDate(c, s) { const d = dayType(s); c.date = s; c.dow = d.dow; c.day = d.day; c.hol = d.hol; c.prev = dayType(add(s, -1)).day; c.next = dayType(add(s, 1)).day; }
export function service(app) {
  const now = G.uTime.value, sp = app.timeSpeed || 0; let c = app._service;
  if (!c) { c = app._service = { t: app.sky.hour * 3600, epoch: 0 }; const q = app.params?.get('date'); setDate(c, /^\d{4}-\d\d-\d\d$/.test(q || '') ? q : today()); Object.defineProperty(c, '_', { value: { u: now, h: app.sky.hour, sp } }); return c; }
  const p = c._; if (now === p.u && app.sky.hour === p.h) return c;
  const dt = Math.max(0, now - p.u), step = dt * sp; if (sp && !p.sp && Math.abs(app.sky.hour - p.h) * 3600 <= step + 1) { app.sky.setTime(c.t / 3600); p.h = app.sky.hour; } // the sky catches up with the clock when it is started, unless the hour was just set (Real time)
  else { const off = ((app.sky.hour - p.h) * 3600 - step + 129600) % 86400 - 43200; if (Math.abs(off) > 20) { c.t = app.sky.hour * 3600; c.epoch++; p.u = now; p.h = app.sky.hour; p.sp = sp; return c; } }
  c.t += sp ? step : dt; if (sp > 1) c.epoch++; if (c.t >= 86400) { c.t -= 86400; setDate(c, add(c.date, 1)); }
  p.u = now; p.h = app.sky.hour; p.sp = sp; return c;
}
export function advance(app, sec) { const c = service(app); if (!(sec > 0)) return c; c.t += sec; c.epoch++; if (app.timeSpeed) { app.sky.setTime(app.sky.hour + sec / 3600); c._.h = app.sky.hour; } if (c.t >= 86400) { c.t -= 86400; setDate(c, add(c.date, 1)); } return c; }
