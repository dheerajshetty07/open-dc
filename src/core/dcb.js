// DCB container: gzip( "DCB1" u32 | u32 jsonLen | json (space padded to 8) | buffers (8-aligned) )
// json = { meta:{...}, bufs:{ name:{ t:'f32|u32|i32|u16|i16|u8|i8', n:itemSize, c:count, o:byteOffset, norm?:bool } } }
const T = { f32: Float32Array, u32: Uint32Array, i32: Int32Array, u16: Uint16Array, i16: Int16Array, u8: Uint8Array, i8: Int8Array };
export function parseDCB(ab) {
  const dv = new DataView(ab);
  if (dv.getUint32(0, true) !== 0x31424344) throw new Error('not DCB');
  const jl = dv.getUint32(4, true), base = 8 + jl;
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, jl)));
  const bufs = {};
  for (const [k, b] of Object.entries(head.bufs)) { const a = new T[b.t](ab, base + b.o, b.c * b.n); bufs[k] = { array: a, itemSize: b.n, count: b.c, normalized: !!b.norm }; }
  return { meta: head.meta, bufs };
}
export async function gunzip(ab) {
  const u = new Uint8Array(ab, 0, 2);
  if (u[0] !== 0x1f || u[1] !== 0x8b) return ab;
  return new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export async function loadDCB(url, signal) {
  const r = await fetch(url, { signal });
  if (!r.ok) { if (r.status === 404) return null; throw new Error(url + ' ' + r.status); }
  return parseDCB(await gunzip(await r.arrayBuffer()));
}
/** Build an uncompressed DCB ArrayBuffer (node bake step gzips it). arrays: {name:[typedArray,itemSize,normalized?]} */
export function encodeDCB(meta, arrays) {
  const N = { Float32Array: 'f32', Uint32Array: 'u32', Int32Array: 'i32', Uint16Array: 'u16', Int16Array: 'i16', Uint8Array: 'u8', Int8Array: 'i8' };
  const bufs = {}; let o = 0;
  for (const [k, [a, n, norm]] of Object.entries(arrays)) { bufs[k] = { t: N[a.constructor.name], n, c: a.length / n, o, ...(norm ? { norm: true } : {}) }; o += Math.ceil(a.byteLength / 8) * 8; }
  let js = JSON.stringify({ meta, bufs }); while (new TextEncoder().encode(js).length % 8) js += ' ';
  const jb = new TextEncoder().encode(js), out = new Uint8Array(8 + jb.length + o), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x31424344, true); dv.setUint32(4, jb.length, true); out.set(jb, 8);
  for (const [k, [a]] of Object.entries(arrays)) out.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), 8 + jb.length + bufs[k].o);
  return out;
}
