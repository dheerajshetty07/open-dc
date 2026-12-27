// The waterside walk from M Street Landing to the cruise pier along The Green and Waterfront Park.
import { W } from './_wharf_kit.mjs';
import { walk, S } from './_wharf_walk.mjs';
export const meta = { name: 'M Street Landing and Waterfront Park walk', x: 1176, y: 3, z: 1500, front: 180, glow: .22, lod: [25, 260], info: 'Past M Street Landing the walk follows the seawall of Waterfront Park, 3.5 acres of lawn and planting opened in 2018.' };
export const build = k => W(k, meta, () => walk(k, S([1122, 1406]), S([1224, 1599])));
