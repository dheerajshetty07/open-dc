// The surveyed trees. trees.bin holds the city; its positions are 16-bit eighths of a metre and end at z 3839, so the Virginia bank down to the airport has a file of its own.
import { loadDCB } from './dcb.js';
let p; const cat = (T, a, b) => { const o = new T(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
export const mergeTrees = (a, b) => {
  const P = b.bufs.pos.array, n = a.meta.n, dx = (b.meta.x0 - a.meta.x0) * 8, dz = (b.meta.z0 - a.meta.z0) * 8, Q = new Uint32Array(P.length); for (let i = 0; i < P.length; i += 2) { Q[i] = P[i] + dx; Q[i + 1] = P[i + 1] + dz; }
  return { meta: { ...a.meta, n: n + b.meta.n, tiles: [...a.meta.tiles, ...b.meta.tiles.map(([i, j, s, c]) => [i, j, s + n, c])] }, bufs: { pos: { array: cat(Uint32Array, a.bufs.pos.array, Q) }, dim: { array: cat(Uint8Array, a.bufs.dim.array, b.bufs.dim.array) }, ext: { array: cat(Uint8Array, a.bufs.ext.array, b.bufs.ext.array) } } };
};
export const loadTrees = () => p ||= Promise.all([loadDCB('data/trees/trees.bin'), loadDCB('data/trees/dca.bin').catch(() => null)]).then(([a, b]) => a && b ? mergeTrees(a, b) : a);
