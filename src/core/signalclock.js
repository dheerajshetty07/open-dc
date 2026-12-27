// One clock for every traffic signal. The props module draws the same states in its shader, so lamps and traffic always agree.
//   const S = await loadSignals();            // data/signals.json, cached. S.list, S.byId, S.near(x, z, r)
//   state(sig, legIndex, t)                   // 'g' | 'y' | 'r' for traffic that arrives along sig.legs[legIndex]
//   remaining(sig, legIndex, t)               // seconds until that state changes
//   walk(sig, legIndex, t)                    // people crossing that leg: { s: 'walk' | 'flash' | 'dont', left: seconds of countdown }
//   legFor(sig, bearing)                      // leg index for a vehicle that approaches heading `bearing` degrees (0 north, clockwise)
// t = app.G.uTime.value (seconds). leg = { b: bearing in degrees from the junction out along the leg, w: road width m, p: phase, wp: walk phase, clr: countdown s, in: 1 if traffic arrives on it, out: 1 if it may leave by it, name }
export const YELLOW = 4, ALLRED = 2;
let P; const CELL = 128;
export function loadSignals(url = 'data/signals.json') {
  return P ||= fetch(url).then(r => r.json()).then(d => {
    const grid = new Map(), byId = new Map();
    for (const s of d.signals) { byId.set(s.id, s); const k = Math.floor(s.x / CELL) + '_' + Math.floor(s.z / CELL); (grid.get(k) || grid.set(k, []).get(k)).push(s); }
    const near = (x, z, r) => { const o = []; for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) for (const s of grid.get(i + '_' + j) || []) if (Math.hypot(s.x - x, s.z - z) <= r) o.push(s); return o; };
    return { list: d.signals, byId, near };
  }).catch(() => ({ list: [], byId: new Map(), near: () => [] }));
}
const phaseTime = (s, p, t) => { const u = (t - s.phases[p][0]) % s.cycle; return u < 0 ? u + s.cycle : u; };
export function state(s, leg, t) { const p = s.legs[leg].p, u = phaseTime(s, p, t), g = s.phases[p][1]; return u < g ? 'g' : u < g + YELLOW ? 'y' : 'r'; }
export function remaining(s, leg, t) { const p = s.legs[leg].p, u = phaseTime(s, p, t), g = s.phases[p][1]; return u < g ? g - u : u < g + YELLOW ? g + YELLOW - u : s.cycle - u; }
export function walk(s, leg, t) { const l = s.legs[leg], u = phaseTime(s, l.wp, t), g = s.phases[l.wp][1]; return u < g - l.clr ? { s: 'walk', left: 0 } : u < g ? { s: 'flash', left: Math.ceil(g - u) } : { s: 'dont', left: 0 }; }
export function legFor(s, bearing) { let b = -1, m = 1e9; s.legs.forEach((l, i) => { if (!l.in) return; const d = Math.abs(((l.b + 180 - bearing + 540) % 360) - 180); if (d < m) { m = d; b = i; } }); return b; }
