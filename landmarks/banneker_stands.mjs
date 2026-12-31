// The seats of the Banneker Recreation Center field on Georgia Avenue: a long row on the slope and two small stands, from the city's outlines and LiDAR 2024.
// Local +x is east, +z south; y = 0 is the field (37.5 m above the sea).
import { stand } from './greene_stadium.mjs';
export const meta = { name: 'Banneker Recreation Center field', x: 1033.8, z: -3633.2, y: 37.5, front: 180, replaces: ['b42411', 'b42452', 'b42551'], lod: [160, 500], info: 'Playing field and running track of the Banneker Recreation Center, across Georgia Avenue from Howard University.' };
export function build(k) {
  stand(k, 0, 0, .115, 107, 7.2, .7, 3.5, -1, false);
  stand(k, 991 - 1033.8, -3561.8 + 3633.2, Math.PI / 2 + .11, 20.6, 4.3, .3, 2, -.2, false); stand(k, 1032.4 - 1033.8, -3614.4 + 3633.2, .111, 20.4, 4.3, .3, 2.1, -.3, false);
}
