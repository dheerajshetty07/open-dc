// Metrorail timetable: every trip WMATA publishes, by date, from data/metro.json (tt, written by pipeline/metro_times.py).
//   new Timetable(J.tt, services, step)     services = M.sv, one per line and direction, with the track and the stops
//   .set(date)                              'YYYY-MM-DD' that second 0 of the time axis belongs to
//   .train(v, k, t)   .each(t, fn)   .next(level, t, n)   .hours(levels, t)
// A trip is (v, k): v = a run, that is a service with its own times, destination and first and last stop; k = start in minutes from the first midnight.
// The timetable is in whole minutes. A train stops within the minute WMATA gives, never before it.
const { min, max, floor, sqrt, sin, abs } = Math, ACC = 1.15, VTOP = 24, OUT = 330, ss = (a, b, v) => { v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const hash = k => { const v = sin(k * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
const DAY = 86400, num = s => Math.round(Date.parse(s + 'T00:00:00Z') / 864e5), iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
const runMin = d => d >= VTOP * VTOP / ACC ? d / VTOP + VTOP / ACC : 2 * sqrt(d / ACC);
/** holidays beyond the published dates. Published: New Year's Day and King Day have their own tables, Presidents' Day runs as a weekday */
function holiday(n) { const s = iso(n), m = +s.slice(5, 7), d = +s.slice(8), w = (n + 4) % 7, nth = Math.ceil(d / 7); if (m === 1 && d === 1 || m === 12 && d === 25 || m === 11 && w === 4 && nth === 4) return 'hol'; if (m === 1 && w === 1 && nth === 3) return '2027-01-18'; if (m === 7 && d === 4 || m === 9 && w === 1 && nth === 1 || m === 5 && w === 1 && d > 24) return 'sun'; return null; }

export class Timetable {
  constructor(tt, sv, step) {
    this.tt = tt; this.sv = sv; this.dests = tt.dest.map(([line, dest]) => ({ line, dest })); this.day = new Map(); this.base = 0; this.win = null;
    this.runs = tt.pat.map(([i, di, a, m], id) => Object.assign(Object.create(sv[i]), { id, di, dest: tt.dest[di][1], a, b: a + m.length - 1, m })); for (const v of this.runs) this.profile(v, step);
    this.at = new Map(); for (const v of this.runs) v.stops.forEach((q, i) => { if (v.arr[i] >= 0) (this.at.get(q[1]) || this.at.set(q[1], []).get(q[1])).push([v, i]); });
  }
  set(date) { const n = num(date); if (n === this.base) return; this.base = n; this.day.clear(); this.win = null; }
  /** piecewise constant acceleration [t, s, v, a]; t = 0 is the minute of the first stop. arr[i] = -1: does not stop there */
  profile(v, step) {
    const N = v.stops.length, end = (v.n - 1) * step - 100, P = [], serve = []; v.arr = Array(N).fill(-1); v.dep = Array(N).fill(-1); for (let j = 0; j < v.m.length; j++) if (v.m[j] >= 0) serve.push(v.a + j);
    // arrivals: 5 s into the minute, later only if the train could not be there yet
    const T = i => v.m[i - v.a] * 60 + 5, q = i => v.stops[i][0]; let t = 5; v.late = 5; const A = serve.map((i, j) => { if (j) { t = max(T(i), t + 20 + runMin(q(i) - q(serve[j - 1]))); v.late = max(v.late, t - T(i) + 5); } return t; });
    v.first = serve[0]; v.last = serve.at(-1); v.from = v.first > 0; v.ends = v.last < N - 1; // starts or ends inside the map
    const leg = (t0, s0, d, vm) => { const a = vm * vm / 2 / ACC, c = d - 2 * a; P.push([t0, s0, 0, ACC], [t0 + vm / ACC, s0 + a, vm, 0], [t0 + vm / ACC + c / vm, s0 + a + c, vm, -ACC]); return t0 + 2 * vm / ACC + c / vm; };
    const s1 = q(v.first), s0 = v.from ? s1 - OUT : 100, vb = min(VTOP, sqrt(2 * ACC * (s1 - s0))), db = vb * vb / 2 / ACC; v.t0 = A[0] - vb / ACC - (s1 - s0 - db) / vb; P.push([v.t0, s0, vb, 0], [A[0] - vb / ACC, s1 - db, vb, -ACC]);
    serve.forEach((i, j) => { const a = A[j]; v.arr[i] = a; P.push([a, q(i), 0, 0]); if (j === serve.length - 1) { v.dep[i] = a + 28; return; }
      const d = q(serve[j + 1]) - q(i), all = A[j + 1] - a; let dw = min(28, max(20, all - runMin(d))), run = all - dw, vm = min(VTOP, sqrt(ACC * d)); if (run > runMin(d) + .01) { vm = (run - sqrt(max(0, run * run - 4 * d / ACC))) * ACC / 2; if (vm < 4) { vm = 4; dw = all - d / vm - vm / ACC; } } v.dep[i] = a + dw; leg(a + dw, q(i), d, vm); });
    const d = v.dep[v.last], far = v.ends ? min(OUT + 60, end - q(v.last)) : end - q(v.last), ac = min(far, VTOP * VTOP / 2 / ACC), ve = sqrt(2 * ACC * ac); P.push([d, q(v.last), 0, ACC], [d + ve / ACC, q(v.last) + ac, ve, 0]); v.T = d + ve / ACC + (far - ac) / ve; v.P = P;
  }
  sAt(v, t) { const P = v.P; let a = 0, b = P.length; while (b - a > 1) { const m = (a + b) >> 1; P[m][0] <= t ? a = m : b = m; } const p = P[a], d = t - p[0]; return [p[1] + p[2] * d + p[3] * d * d / 2, p[2] + p[3] * d]; }
  /** key of the table in force on day n (from the first midnight) */
  key(n) { n += this.base; const c = this.tt.cal[iso(n)]; if (c) return c; const h = holiday(n); if (h) return this.tt.week[h] || h; const w = (n + 4) % 7; return this.tt.week[w === 0 ? 'sun' : w === 5 ? 'fri' : w === 6 ? 'sat' : 'mon']; }
  /** starts of every run on a day: Map run -> sorted minutes from the first midnight */
  table(n) { let D = this.day.get(n); if (D) return D; D = new Map(); this.day.set(n, D); for (const l of this.tt.days[this.key(n)]) for (const part of this.tt.lists[l].split(';')) { if (!part) continue; const [p, s] = part.split(':'), o = []; let m = n * 1440; for (const g of s.split(',')) { const [a, c = 1] = g.split('*').map(Number); for (let i = 0; i < c; i++) o.push(m += a); } D.set(this.runs[p], o); } this.space(D); return D; }
  /** two trains a minute apart on one track: the second one waits, still inside its published minute */
  space(D) { const W = new Map(); for (const [v, K] of D) K.forEach((k, j) => { for (let i = v.first; i <= v.last; i++) if (v.arr[i] >= 0) { const q = v.stops[i][1] + v.d; (W.get(q) || W.set(q, []).get(q)).push([v, K, j, i]); } });
    for (let r = 0; r < 4; r++) { let n = 0; for (const L of W.values()) { const A = q => q[1][q[2]] * 60 + q[0].arr[q[3]]; L.sort((a, b) => A(a) - A(b)); for (let j = 1; j < L.length; j++) { const [v, K, x] = L[j], u = L[j - 1], g = A(L[j]) - (u[1][u[2]] * 60 + u[0].dep[u[3]]); if (g > 19) continue; const now = (K[x] - floor(K[x] + 1e-6)) * 60, add = min(20 - g, 54 - v.late - now); if (add > .5) { K[x] += add / 60; n++; } } } if (!n) break; } }
  train(v, k, t) {
    const tt = t - k * 60, [s, vel] = this.sAt(v, tt), id = v.id * 100003 + floor(k + 1e-6), h = hash(id * .13), C = this.tt.cars[v.line], n = C[floor(h * C.length)]; let st = -1, door = 0, toArr = 1e9, i; const N = v.stops.length;
    for (i = 0; i < N; i++) { if (v.arr[i] < 0) continue; if (tt < v.arr[i]) { toArr = v.arr[i] - tt; break; } if (tt < v.dep[i]) { st = i; door = min(ss(1.6, 3.4, tt - v.arr[i]), 1 - ss(-3.2, -1.4, tt - v.dep[i])); toArr = 0; break; } }
    return { id, sv: v, k, s, v: vel, n, tt, st, door, next: i, toArr, old: hash(id * .37) < .26 ? 1 : 0, end: st >= 0 && st === v.last && v.ends };
  }
  /** every train on the map at t; the list is kept for 20 s */
  each(t, fn, extra) {
    let w = this.win; if (!w || t < w.t || t > w.t + 20) { w = this.win = { t, L: [] }; const d = floor(t / DAY); for (const n of [d - 1, d]) for (const [v, K] of this.table(n)) { let a = lower(K, (t - v.T) / 60); for (const e = (t + 20 - v.t0) / 60; a < K.length && K[a] <= e; a++) w.L.push(v, K[a]); } }
    let own = false; for (let i = 0; i < w.L.length; i += 2) { const v = w.L[i], k = w.L[i + 1], tt = t - k * 60; if (tt < v.t0 || tt > v.T) continue; if (extra && extra.sv === v && extra.k === k) own = true; fn(this.train(v, k, t)); }
    if (extra && !own) fn(this.train(extra.sv, extra.k, t)); // the visitor's own train stays when the clock is set under it
  }
  /** next departures of a level, soonest first; trains that end there are left out unless all is set */
  next(lv, t, cnt = 4, all) {
    const R = [], d = floor(t / DAY); for (let n = d - 1; n <= d + 2; n++) { if (n > d && R.length >= cnt && !(n === d + 1 && t - d * DAY > 72000)) break; for (const [v, i] of this.at.get(lv) || []) { if (!all && v.ends && i === v.last) continue; const K = this.table(n).get(v); if (!K) continue; let a = lower(K, (t - v.dep[i]) / 60); for (let c = 0; c < cnt && a < K.length; a++, c++) R.push([K[a] * 60 + v.arr[i] - t, v, K[a], i]); } }
    return R.sort((a, b) => a[0] - b[0]).slice(0, cnt).map(([sec, v, k, i]) => ({ line: v.line, dest: v.dest, cars: this.train(v, k, t).n, sec, min: sec <= 0 ? 'BRD' : sec < 30 ? 'ARR' : String(max(1, Math.round(sec / 60))), at: floor(k + 1e-6) + v.m[i - v.a], d: v.d, sv: v, k, i }));
  }
  last(lv, t) { let b = -1e9; const d = floor(t / DAY); for (const n of [d - 1, d]) for (const [v, i] of this.at.get(lv) || []) { const K = this.table(n).get(v); if (!K) continue; const a = lower(K, (t - v.dep[i]) / 60) - 1; if (a >= 0) b = max(b, K[a] * 60 + v.dep[i]); } return b; }
  /** a station opens 10 minutes before its first train and closes after the last one: { open, opens, first } in seconds on the time axis */
  hours(levels, t) { let n = 1e12, l = -1e9; for (const id of levels) { const q = this.next(id, t, 1)[0]; if (q) n = min(n, t + q.sec); l = max(l, this.last(id, t)); } return { open: n - l < 7200 || n - t <= 600 || t - l < 60, opens: n - 600, first: n }; }
  /** lines with a train at these levels around t */
  lines(levels, t) { const s = new Set(); for (const id of levels) for (const q of this.next(id, t, 14)) if (q.sec < 2400) s.add(q.line); return s; }
}
function lower(K, x) { let a = 0, b = K.length; while (a < b) { const m = (a + b) >> 1; K[m] < x ? a = m + 1 : b = m; } return a; }
export const clockText = s => { const m = floor((s % DAY + DAY) % DAY / 60), h = floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
