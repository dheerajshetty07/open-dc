// three.js asks the graphics card for five upload settings each time a sign or poster is copied into its atlas (copyTextureToTexture). Every question waits until
// the card's queue is empty. The page set those values itself, so it can remember them.
const KEYS = ['UNPACK_ROW_LENGTH', 'UNPACK_IMAGE_HEIGHT', 'UNPACK_SKIP_PIXELS', 'UNPACK_SKIP_ROWS', 'UNPACK_SKIP_IMAGES'];
export function remember(gl) {
  const at = new Map(KEYS.map(k => [gl[k], 0])), set = gl.pixelStorei, get = gl.getParameter; // 0 is the value WebGL starts with
  gl.pixelStorei = function (k, v) { if (at.has(k)) at.set(k, v); set.call(this, k, v); }; gl.getParameter = function (k) { return at.has(k) ? at.get(k) : get.call(this, k); };
  gl.canvas?.addEventListener?.('webglcontextrestored', () => { for (const k of at.keys()) at.set(k, 0); }, true); return gl;
}
