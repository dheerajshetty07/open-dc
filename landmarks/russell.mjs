// Russell Senate Office Building, 1909. +z faces south to Constitution Avenue.
import { twin, rotundaDome } from './_twins.mjs';
const outline = [[-36, -76], [65.8, -76], [65.8, -72], [72.8, -71.8], [72.8, -53], [66.3, -53], [66.3, 64.4], [-68, 64.4], [-75.6, 54], [-39.6, -74]];
const court = [[-12, -49.7], [42.4, -49.6], [42.4, 38.1], [-12.5, 38], [-32, 12.6], [-35, 8.3], [-18, -46]];
const roofLine = [[-33, -71.5], [61.8, -71.5], [61.8, 60], [-66, 60], [-70.5, 53.5], [-35.5, -70]];
export const meta = { name: 'Russell Senate Office Building', lon: -77.00690, lat: 38.89280, front: 180, glow: 0.35, replaces: ['b2028'], lod: [200, 750], info: 'The oldest Senate office building (1909), a twin of the House’s Cannon building.' };
export function build(k) {
  twin(k, { outline, court, roofLine, front: 180, low: 2.6, base: 10.6, top: 17.6, gy: 2.9, colSides: ['s', 'w', 'e'], name: 'RUSSELL SENATE OFFICE BUILDING' });
  rotundaDome(k, -61, 50, 19);
}
