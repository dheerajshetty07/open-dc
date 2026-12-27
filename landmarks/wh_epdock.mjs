// East Potomac Dock, across the channel: landing of the free Wharf Jitney.
import { W, Kit, pile, gangway } from './_wharf_kit.mjs';
export const meta = { name: 'East Potomac Dock', x: 880, y: .75, z: 1548, front: 180, glow: 0, lod: [60, 300], info: 'The Wharf Jitney crosses the Washington Channel between Recreation Pier and this dock in East Potomac Park.' };
export const build = k => W(k, meta, () => {
  // East Potomac Dock: landing of the free Wharf Jitney
  k.mat('concrete', '#b7b2a5').prism([[878.92, 1538.44], [875.42, 1540.69], [885.69, 1556.5], [889.18, 1554.25]], .05, .75, {}); gangway(k, [870.4, 2.2, 1549.4], [879.6, .78, 1545.6], 1.6); for (const p of [[877, 1538.6], [888.6, 1556.4]]) pile(k, p[0], p[1], 4, .24);
});
