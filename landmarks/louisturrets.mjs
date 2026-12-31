// Three slate cones on the old brick fronts kept in The Louis (south side of U Street, west of 14th). The fronts themselves are an ordinary building.
// Sources: 2025 aerial (place and width), 2024 LiDAR (height), Commons photo "Fidelity Storage ghost sign", 14 November 2025 (slate cones, white dentilled cornice, finials).
export const meta = { name: 'Turrets on U Street', x: 229.85, z: -3040.2, front: 180, glow: 0, lod: [140, 450], info: 'The brick fronts below the slate cones were kept when the apartments behind them went up.' };
export function build(k) {
  for (const x of [-10.3, 0, 10.35]) k.at(x, 0, 0, () => {
    k.mat('paint', '#e2ded6').lathe([[1.5, 10.1], [1.5, 10.55], [1.75, 10.65], [1.9, 11.05], [1.9, 11.15]], { seg: 24, smooth: false });
    if (!k.lod) k.ring(20, 1.62, () => k.box(.14, .16, .2, 0, 10.45, 0, 'bu'));
    k.mat('slate', '#4a4b50').lathe([[1.95, 11.15], [1.05, 12.7], [.1, 14.3]], { seg: 24 }); k.mat('paint', '#6b5a4c'); if (k.lod < 2) k.lathe([[.1, 14.25], [.17, 14.45], [.05, 14.7], [0, 15]], { seg: 8 });
  });
}
