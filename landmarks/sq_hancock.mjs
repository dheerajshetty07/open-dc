// General Winfield Scott Hancock (1896), Henry Jackson Ellicott, Pennsylvania Avenue at 7th Street.
import { stack } from './jackson.mjs';
import { equestrian } from './_figures.mjs';
import { PATINA } from './_sculpt.mjs';
export const meta = { name: 'General Hancock Statue', x: 1178.4, z: -477, y: 4.34, front: 180, glow: .35, replaces: ['b14970'], lod: [60, 420],
  info: 'General Winfield Scott Hancock, a hero of Gettysburg, by Henry Jackson Ellicott, 1896, on red granite at 7th Street and Pennsylvania Avenue.' };
export function build(k) {
  const L = k.lod; k.solid(true).mat('granite', '#96665a'); stack(k, [[3.5, 5.6, -1.4], [3.5, 5.6, .26]]); stack(k, [[2.9, 5.0, .26], [2.9, 5.0, .66], [2.5, 4.6, .86], [2.15, 4.25, 1.0], [2.05, 4.15, 2.35], [2.2, 4.3, 2.45], [2.5, 4.6, 2.6], [2.5, 4.6, 2.8], [2.2, 4.3, 2.88]]);
  if (!L) for (const s of [1, -1]) k.at(s * 1.09, 1.45, 0, s * Math.PI / 2, () => k.text('HANCOCK', { size: .4, color: '#d2a99c' }));
  k.at(0, 2.88, .05, () => { k.mat('bronze', '#55543f'); stack(k, [[1.4, 3.6, 0], [1.3, 3.5, .1]]); k.at(0, .1, 0, () => { k.scale(1.42); equestrian(k, { patina: PATINA.dark, h: { gait: 'walk', neck: .05, turn: .1 }, r: { R: [-.42, 1.82, .24], Rp: [-1, -.2, -.6], epaulettes: true, hd: { hat: 'slouch', beard: 'mous' } } }); }); });
  k.light(0, 0, 5, { r: 8 });
}
