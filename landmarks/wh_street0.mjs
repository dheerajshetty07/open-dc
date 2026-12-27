// Wharf Street from the Fish Market to Transit Pier: waterside walk with bulkhead, banners, bollards and one lattice arch.
import { W, gy, lettering } from './_wharf_kit.mjs';
import { walk, S } from './_wharf_walk.mjs';
export const meta = { name: 'Wharf Street at Market Square', x: 684, y: 2.8, z: 962, front: 180, glow: .22, lod: [25, 260], info: 'The west end of Wharf Street, beside the Municipal Fish Market and Market Pier.' };
export const build = k => W(k, meta, () => {
  walk(k, S([596, 870]), S([770, 1051]), { arches: [S([716, 996])] }); const p = [699, 972.4];
  k.at(p[0], gy(...p), p[1], .785, () => { k.mat('iron', '#23384a').box(.62, 2.7, .16, 0, 0, 0, 'd'); if (!k.lod) for (const s of [0, Math.PI]) k.at(0, 0, 0, s, () => k.at(0, 2.2, .1, () => ['MARKET', 'PIER'].forEach((w, i) => k.at(0, -i * .2, 0, () => lettering(k, w, { size: .13, color: '#ffffff' }))))); });
});
