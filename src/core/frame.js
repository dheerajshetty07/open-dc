// World frame: metres. x = east, y = up (NAVD88), z = south. Origin = Washington Monument (EPSG:26985 396943, 135739).
export const TILE = 256, I0 = -13, I1 = 16, J0 = -17, J1 = 22;
/** the shared ground pictures (groundfar/in, macro, canopy) end at this row; the Virginia bank down to the airport south of it has its own */
export const JP = 8;
/** Is this tile built? The frame is a full rectangle, but north of row -13 only the block around Howard University (columns 3 to 7) is, and south of row 7 only the Virginia bank to National Airport (columns -5 to 1). */
export const built = (i, j) => i >= I0 && i < I1 && j >= J0 && j < J1 && (j < 8 ? j >= -13 || (i >= 3 && i < 8) : i >= -5 && i < 2 && !(i === 1 && j === 8));
export const XMIN = I0 * TILE, XMAX = I1 * TILE, ZMIN = J0 * TILE, ZMAX = J1 * TILE;
export const LAT0 = 38.889484, LON0 = -77.035242;
// Local fit of EPSG:26985 around the origin (error < 1 m inside the map). The pipeline uses pyproj for exact values.
export const ll = (lon, lat) => { const a = lon - LON0, b = lat - LAT0; return [86753.9 * a + 32.96 * b - 1159.1 * a * b, 29.87 * a - 111005.6 * b]; };
export const tileOf = (x, z) => [Math.floor(x / TILE), Math.floor(z / TILE)];
export const tkey = (i, j) => i + '_' + j;
