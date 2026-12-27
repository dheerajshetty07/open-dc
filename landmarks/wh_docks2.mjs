// Phase-two marina of The Wharf: V, W and X docks in front of 7th Street Park and The Green.
import { W, gangway, WL, Kit, pile } from './_wharf_kit.mjs';
import { marina, boat, docks } from './_wharf_boats.mjs';
import { mega } from './_wharf_ships.mjs';
export const meta = { name: 'Wharf Marina, V, W and X docks', x: 1062, y: .2, z: 1450, front: 180, glow: .2, lod: [25, 320], info: 'The second marina of The Wharf, opened with phase two in 2022, takes yachts of up to 330 feet on its outer dock.' };
export const build = k => W(k, meta, () => {
  marina(k, ['v', 'w', 'x']);
  { const F = [], L = (a, b, n, l, r, o) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let i = 0; i < n; i++) { const t = o + (d - o) * i / n, p = [a[0] + u[0] * t, a[1] + u[1] * t]; if (l) F.push([p[0] - u[1] * 1.4, p[1] + u[0] * 1.4, p[0] - u[1] * l, p[1] + u[0] * l]); if (r) F.push([p[0] + u[1] * 1.4, p[1] - u[0] * 1.4, p[0] + u[1] * r, p[1] - u[0] * r]); } }; L([1005.4, 1326.2], [1035.6, 1356.5], 3, 13, 0, 5); L([957.45, 1373.9], [1008.9, 1425.8], 4, 13, 13, 8); docks(k, [], F); }
  mega(k, 964, 1356.7, 2.423, 74, 11.5);
  boat(k, 991, 1421, 2.36, 'y', 19, 5.2, 11, 0); boat(k, 973.4, 1369.8, 2.36, 'y', 15, 4.6, 17, 0); boat(k, 1032, 1349, 2.36, 'y', 13, 4, 5, 0); boat(k, 1010, 1330, 2.36, 'c', 11, 3.6, 8, 1); boat(k, 1061.5, 1417, 2.4, 'y', 20, 5.4, 23, 0); boat(k, 1096, 1459, .75, 'c', 9.5, 3.2, 31, 0); boat(k, 1092, 1462, .75, 'c', 8.5, 3, 37, 0); boat(k, 1126, 1449, 2.36, 'r', 7, 2.7, 41, 0); boat(k, 1131, 1453, 2.36, 'r', 6.5, 2.5, 43, 0);
  for (const [x, z] of [[957, 1378], [918, 1413], [936, 1445], [955, 1478], [1009, 1330], [1022, 1412], [994, 1441], [990, 1538], [975, 1512], [1009, 1571], [1025, 1600]]) pile(k, x + 1.2, z + 1.2, 4.2, .28);
  gangway(k, [1041, 3.95, 1322], [1031, .8, 1326]); gangway(k, [1152, 3.9, 1434], [1141, .8, 1435.5]); gangway(k, [1080, 3.9, 1374], [1074, .8, 1384]);
});
