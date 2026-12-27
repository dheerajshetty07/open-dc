import { Kit } from '../src/kit/kit.mjs';
export const meta = { name: 'Memorial to the 56 Signers of the Declaration of Independence', x: -716.8, z: -187.4, front: 180, glow: 0.3, clear: Kit.rect(26, 18, 3, -1), lod: [110, 450],
  info: 'Fifty-six granite blocks on an island in Constitution Gardens, each carved with the gilded signature, occupation and home of one signer of the Declaration, grouped by colony.' };
const STATES = [
  ['NEW HAMPSHIRE', ['Josiah Bartlett', 'Wm Whipple', 'Matthew Thornton']],
  ['MASSACHUSETTS', ['John Hancock', 'Saml Adams', 'John Adams', 'Robt Treat Paine', 'Elbridge Gerry']],
  ['RHODE ISLAND', ['Step. Hopkins', 'William Ellery']],
  ['CONNECTICUT', ['Roger Sherman', 'Sam Huntington', 'Wm Williams', 'Oliver Wolcott']],
  ['NEW YORK', ['Wm Floyd', 'Phil. Livingston', 'Frans Lewis', 'Lewis Morris']],
  ['NEW JERSEY', ['Richd Stockton', 'Jno Witherspoon', 'Fras Hopkinson', 'John Hart', 'Abra Clark']],
  ['PENNSYLVANIA', ['Robt Morris', 'Benjamin Rush', 'Benj Franklin', 'John Morton', 'Geo Clymer', 'Jas Smith', 'Geo Taylor', 'James Wilson', 'Geo Ross']],
  ['DELAWARE', ['Caesar Rodney', 'Geo Read', 'Tho M:Kean']],
  ['MARYLAND', ['Samuel Chase', 'Wm Paca', 'Thos Stone', 'Charles Carroll']],
  ['VIRGINIA', ['George Wythe', 'Richard Henry Lee', 'Th Jefferson', 'Benja Harrison', 'Thos Nelson jr', 'Francis L. Lee', 'Carter Braxton']],
  ['NORTH CAROLINA', ['Wm Hooper', 'Joseph Hewes', 'John Penn']],
  ['SOUTH CAROLINA', ['Edward Rutledge', 'Thos Heyward', 'Thomas Lynch', 'Arthur Middleton']],
  ['GEORGIA', ['Button Gwinnett', 'Lyman Hall', 'Geo Walton']],
];
// centre of the arc (on the island) and its radius
const CX = 3, CZ = 0, RO = 9.6;
export function build(k) {
  const L = k.lod;
  // granite terrace for the arc of blocks
  k.mat('granite', '#bcb6ac').prism(Kit.circle(10.8, L === 2 ? 12 : 40, CX, CZ), -1.5, .1);
  k.mat('granite', '#aaa398').at(CX, 0, CZ, () => k.cylinder(4.6, .02, { y: .1, seg: 40 }));
  // blocks: a horseshoe open to the east, toward the bridge; states run north to south along it
  const gap = .55, step = 1, units = 56 * step + 12 * gap, arc = Math.PI * 1.55; let u = 0;
  STATES.forEach(([state, names], si) => {
    const first = u;
    names.forEach(name => {
      const a = Math.PI * .5 + (Math.PI * 2 - arc) / 2 + arc * (u + .5) / units;
      const r = RO - (si % 2) * .25;
      k.at(CX + Math.sin(a) * r, .1, CZ + Math.cos(a) * r, a + Math.PI, () => { // +z faces the centre
        k.mat('granite', '#b0a89c').box(.5, .12, .62);
        const w = .24, hb = .5, hf = .34, d = .26, y = .12; // sloped-topped block
        const A = [-w, y, d], B = [w, y, d], C = [w, y + hf, d], D = [-w, y + hf, d], E = [-w, y, -d], F = [w, y, -d], G = [w, y + hb, -d], H = [-w, y + hb, -d];
        k.mat('granite', '#d6cbbd'); k.quad(A, B, C, D); k.quad(F, E, H, G); k.quad(B, F, G, C); k.quad(E, A, D, H); k.mat('granite', '#8f8880'); k.quad(D, C, G, H);
        if (L === 0) k.at(0, y + (hb + hf) / 2 + .012, 0, () => { k.rotX(-Math.PI / 2 + Math.atan((hb - hf) / (2 * d))); k.text(name, { size: Math.min(.07, .62 / name.length), color: '#e8c35a', weight: 500 }); });
        if (L === 0) k.at(0, y + .17, d + .012, () => k.text(state, { size: Math.min(.035, .5 / state.length), color: '#55504a', font: 'serif' }));
      }); u += step;
    });
    u += gap;
  });
  // dedication stone at the mouth of the arc
  k.mat('granite', '#a89e92').at(CX + 5.8, .1, CZ, Math.PI / 2, () => { k.box(2.4, .5, .9); k.mat('granite', '#c4bab0').box(2.2, .08, .7, 0, .5); if (L < 2) { k.at(0, .34, .47, () => k.text('TO THE FIFTY-SIX SIGNERS OF', { size: .1 })); k.at(0, .18, .47, () => k.text('THE DECLARATION OF INDEPENDENCE', { size: .1 })); } });
  // timber footbridge from the north shore to the island (at local x 55)
  const bx = 55, z0 = -16.5, z1 = 6;
  k.mat('wood', '#8a6f55').box(3.0, .22, z1 - z0, bx, .12, (z0 + z1) / 2);
  if (L < 2) for (const s of [1, -1]) { k.mat('wood', '#6e5844'); for (let z = z0 + .3; z <= z1; z += 2.4) { k.box(.14, 1.15, .14, bx + s * 1.45, .2, z); k.box(.3, 1.8, .3, bx + s * 1.2, -1.5, z); } k.box(.12, .1, z1 - z0, bx + s * 1.45, 1.3, (z0 + z1) / 2); k.box(.08, .08, z1 - z0, bx + s * 1.45, .85, (z0 + z1) / 2); }
  // path from the bridge head to the memorial
  k.mat('gravel', '#c9bda4').prism([[12, 2.2], [30, 5.6], [56.5, 5.8], [56.5, 8.8], [30, 8.6], [11.6, 5.2]], -.6, .07);
  k.light(CX, 3, CZ, { r: 14, s: .6 });
}
