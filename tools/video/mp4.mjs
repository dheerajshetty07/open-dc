// A minimal .mp4 writer: one H.264 track, constant frame rate, index before the picture data so it starts at once on the web.
const u32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((x, i) => b.writeUInt32BE(x >>> 0, i * 4)); return b; }, u16 = (...v) => { const b = Buffer.alloc(v.length * 2); v.forEach((x, i) => b.writeUInt16BE(x, i * 2)); return b; };
const box = (t, ...p) => { const b = Buffer.concat(p); return Buffer.concat([u32(b.length + 8), Buffer.from(t, 'latin1'), b]); }, full = (t, flags, ...p) => box(t, u32(flags), ...p);
const MAT = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
/** parts: [{ data: Buffer, sizes: [bytes per frame], keys: [frame index] }], desc: avcC bytes, color: [primaries, transfer, matrix, full] */
export function mp4({ width, height, fps, parts, desc, color }) {
  const TS = fps * 1000, sizes = parts.flatMap(p => p.sizes), n = sizes.length, dur = n * 1000; let base = 0; const keys = []; for (const p of parts) { for (const k of p.keys) keys.push(base + k + 1); base += p.sizes.length; }
  const avc1 = box('avc1', Buffer.alloc(6), u16(1), Buffer.alloc(16), u16(width, height), u32(0x480000, 0x480000, 0), u16(1), Buffer.alloc(32), u16(24, 0xffff), box('avcC', Buffer.from(desc)), box('colr', Buffer.from('nclx'), u16(...color.slice(0, 3)), Buffer.from([color[3] ? 128 : 0])), box('pasp', u32(1, 1)));
  const build = offs => box('moov', full('mvhd', 0, u32(0, 0, TS, dur, 0x10000), u16(0x100, 0), u32(0, 0), MAT, Buffer.alloc(24), u32(2)),
    box('trak', full('tkhd', 3, u32(0, 0, 1, 0, dur, 0, 0, 0, 0), MAT, u32(width * 65536, height * 65536)), box('mdia', full('mdhd', 0, u32(0, 0, TS, dur), u16(0x55c4, 0)), full('hdlr', 0, u32(0), Buffer.from('vide'), Buffer.alloc(12), Buffer.from('Video\0')),
      box('minf', full('vmhd', 1, Buffer.alloc(8)), box('dinf', full('dref', 0, u32(1), full('url ', 1))), box('stbl', full('stsd', 0, u32(1), avc1), full('stts', 0, u32(1, n, 1000)), full('stss', 0, u32(keys.length, ...keys)),
        full('stsc', 0, u32(parts.length, ...parts.flatMap((p, i) => [i + 1, p.sizes.length, 1]))), full('stsz', 0, u32(0, n, ...sizes)), full('stco', 0, u32(offs.length, ...offs)))))));
  const ftyp = box('ftyp', Buffer.from('isom'), u32(512), Buffer.from('isomiso2avc1mp41')); let o = ftyp.length + build(parts.map(() => 0)).length + 8; const offs = parts.map(p => { const q = o; o += p.data.length; return q; });
  return Buffer.concat([ftyp, build(offs), box('mdat', ...parts.map(p => p.data))]);
}
