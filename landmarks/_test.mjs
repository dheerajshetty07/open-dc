export const meta = { name: 'Kit test', x: 0, z: 0, front: 180, glow: 0.7 };
import { Kit } from '../src/kit/kit.mjs';
export function build(k) {
  k.mat('marble'); k.stepsAround(Kit.rect(26, 18), 6); k.at(0, .9, 0, () => { for (const z of [7.5, -7.5]) k.at(0, 0, z, () => k.row(8, 3.2, i => k.column({ h: 9, r: .55, order: ['doric', 'ionic', 'corinthian', 'tuscan'][i % 4] }))); k.at(0, 9, 0, () => { k.entablature(Kit.rect(23, 15), 1.8, { kind: 'doric' }); k.at(0, 1.8, 7.2, () => k.pediment(25, 3.6, .9)); k.mat('copper').at(0, 1.8, 0, () => k.gable(24, 14, 3.4)); });
    k.mat('limestone').sides(18, 10, (i, l) => { const o = [-1, 0, 1].map(j => ({ x: j * l / 3.4, y: 1.2, w: 1.5, h: 4, arch: j === 0 })); k.wall(l, 9, o); k.trims(o, { mat: 'marble', ped: j => ['tri', 0, 'seg'][j] }); }); });
  k.at(24, 0, 0, () => { k.mat('castiron'); k.cylinder(6, 5, { cap: false, seg: 40 }); k.ring(12, 6, () => k.at(0, 0, .8, () => k.column({ h: 5, r: .3, order: 'corinthian' }))); k.at(0, 5, 0, () => { k.lathe([[7.4, 0], [7.4, .6], [6, .7]], { seg: 40 }); k.at(0, .7, 0, () => k.dome(6, 7, { ribs: 16 })); }); });
  k.at(-22, 0, 4, () => { k.mat('granite').box(3, 2, 4); k.mat('bronze').at(0, 2, 0, () => k.equestrian(4)); }); k.at(-22, 0, -5, () => { k.mat('granite').box(2.5, 1.5, 2.5); k.mat('marble').at(0, 1.5, 0, () => k.figure(3, 'seated')); }); k.mat('iron').fence([[-28, 12], [-16, 12]]); k.mat('limestone').balustrade([[-12, 14], [12, 14]]); k.at(0, 10.2, 8.7, () => k.text('E PLVRIBVS VNVM', { size: .5 })); k.at(-18, 0, 12, () => k.flag(10));
}
