// Cannon House Office Building, 1908. Plan in survey axes; the front (+z) faces north to Independence Avenue.
import { flip } from './_congress.mjs';
import { twin, rotundaDome } from './_twins.mjs';
const outline = flip([[-76.6, -55], [57.3, -55], [57.3, 84.2], [-46, 84.2], [-83.6, -45]]);
const court = flip([[-23, -28], [30, -28.2], [33.6, -24.4], [33.6, 57], [30, 61.3], [-23.3, 60.5], [-27.4, 57.5], [-44, 0], [-41, -1.3], [-23.4, -25]]);
const roofLine = flip([[-72, -50.5], [53, -50.5], [53, 80], [-42.5, 80], [-78.5, -43]]);
export const meta = { name: 'Cannon House Office Building', lon: -77.00680, lat: 38.88690, front: 0, glow: 0.35, replaces: ['b1986'], lod: [200, 750], info: 'The oldest House office building (1908), with its colonnade and rotunda entrance facing the Capitol.' };
export function build(k) {
  twin(k, { outline, court, roofLine, front: 0, low: 1.6, base: 10, top: 19.4, gy: 0.8, colSides: ['n', 'w', 'e'], name: 'CANNON HOUSE OFFICE BUILDING' });
  rotundaDome(k, 67.5, 43, 21.5);
}
