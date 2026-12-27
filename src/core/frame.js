// World frame: metres. x = east, y = up (NAVD88), z = south. Origin = Washington Monument (EPSG:26985 396943, 135739).
export const TILE = 256, I0 = -13, I1 = 16, J0 = -13, J1 = 8;
export const XMIN = I0 * TILE, XMAX = I1 * TILE, ZMIN = J0 * TILE, ZMAX = J1 * TILE;
export const LAT0 = 38.889484, LON0 = -77.035242;
// Local fit of EPSG:26985 around the origin (error < 1 m inside the map). The pipeline uses pyproj for exact values.
export const ll = (lon, lat) => { const a = lon - LON0, b = lat - LAT0; return [86753.9 * a + 32.96 * b - 1159.1 * a * b, 29.87 * a - 111005.6 * b]; };
export const tileOf = (x, z) => [Math.floor(x / TILE), Math.floor(z / TILE)];
export const tkey = (i, j) => i + '_' + j;
