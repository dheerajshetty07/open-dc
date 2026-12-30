# Facades: how to describe a real building

Every ordinary building is drawn by one shader from a small **spec**. The rule engine (`pipeline/facades.py`) already guesses a spec for all buildings from year, use, height, wall material and address. You improve a building by writing a better spec. You never need to look at the shader.

## Workflow
1. Find the id. `raw/bldmeta.jsonl` has one JSON line per building: `id` ("b1063"), `addr`, `osm.name`, `h` (height, m), `storeys`, `cx,cz` (position), `bearing` (compass direction the main front faces), `fronts` (list of [bearing, length m]). Example: `grep '"Mayflower' raw/bldmeta.jsonl | cut -c1-600`.
2. Look at a photo and write the spec into any file `facades/<batch-name>.json`: `{ "b1063": { ... }, "b964": { ... } }`. One file per author or street. Files are read in alphabetical order; later files win field by field.
3. `cd pipeline && ../.venv/bin/python facades.py` (about 15 s). A misspelt field or value prints `bad spec b1063 ...` and that building keeps a plain default. Fix it.
4. Look: `node tools/shot.mjs shots/me_x.jpg 'mods=ground,buildings&t=14&cam=X,g1.7,Z,X2,g12,Z2' 1280x720`. To stand 30 m in front of a building with front bearing B: X = cx + 30*sin(B) (plus half its depth), Z = cz - 30*cos(B), and look at cx,cz.

Rules of thumb: always start with `preset`, then change only what the photo shows. If you give `preset`, all automatic guesses for that building are dropped except its measured height. If you leave `preset` out, your fields are laid over the automatic guess. Colours are sRGB hex as seen in **soft daylight, not in direct sun**: brick is darker and greyer than you think (`#7f4f42`, not `#b5452f`), limestone is about `#d6ccb6`, white marble `#e6e2d8`.

## Fields
All lengths in metres. "Bay" = one repeat of the window pattern along the wall. Whole bays and whole floors are always fitted, so approximate numbers are fine.

| Field | Values | Meaning |
|---|---|---|
| `preset` | a name from the list below | starting point |
| `wall`, `wallMat` | `#rrggbb`, material | main wall above the ground floor |
| `base`, `baseMat` | same | ground floor wall and piers between shops |
| `trim`, `trimMat` | same | sills, lintels, belt courses, cornice, quoins, stoops |
| `spandrel`, `spandrelMat` | same | panel between a window and the window above, for `piers`, `curtain`, `fins` |
| `window` | `none` `punched` `paired` `tripartite` `arched` `segmental` `ribbon` `curtain` `piers` `grid` `staggered` `balcony` `fins` | see below |
| `bay` | 0.8 to 12.7 | bay width |
| `winW` | 0 to 1 | window width as a share of the bay |
| `winH` | 0 to 1 | window height as a share of the storey |
| `sill` | 0 to 1 | height of the window's bottom edge above the floor, as a share of the storey. `sill + winH` must stay below 1 |
| `recess` | 0 to 1.8 | how deep the glass sits behind the wall face. Brick 0.1, limestone 0.2 to 0.35, Brutalist 0.6 to 1.1 |
| `panes` | `[columns, rows]` 1 to 15 | glass divisions. Sash window `[1,2]`, Georgian `[3,4]`, plate glass `[1,1]`. For `ribbon`, `curtain`, `fins`: columns per bay |
| `frame` | `white cream black darkbronze bronze aluminum grey darkgreen verdigris red navy wood gold charcoal tan blue` | window frame colour |
| `glass` | `clear grey bronze blue green bluegreen dark mirror` | glass tint |
| `lintel` | `none flat keystone hood arch surround soldier` | above the window: stone bar, splayed with keystone, small projecting shelf, arch ring, full stone frame, upright bricks |
| `sillType` | 0 none, 1 thin stone sill, 2 heavy sill | |
| `floors` | integer | total storeys above ground **including** the ground floor (for `rowhouse`: storeys above the basement). Give it whenever you can count them |
| `floor` | 2.2 to 6.3 | storey height, only if you do not give `floors` |
| `groundH` | up to 12.7 | height of the ground-floor zone. For `rowhouse`: height of the basement, so the stoop climbs this much |
| `ground` | `plain retail lobby arcade rowhouse monumental service colonnade` | see below |
| `shopBays` | 1 to 31 | how many bays one shop front spans |
| `topFloors`, `topType` | 0 to 3; `same arched attic glass` | treat the top 1 to 3 storeys differently: arched windows, small square windows, all glass |
| `pilasters` | 0 to 7 | a projecting pier every n bays (0 = none) |
| `cornice` | `none band dentil bracketed corbelled overhang balustrade` | roofline: plain stone band, classical with teeth, Victorian brackets, stepped brick, thin modern roof slab, stone railing |
| `corniceH` | 0 to 12.7 | height of the solid zone above the top windows, cornice included |
| `beltGround`, `beltTop`, `beltEvery` | true/false | stone band above the ground floor, below the top storeys, at every floor |
| `quoins` | true/false | alternating corner stones |
| `balcony` | true/false | projecting balconies on every third bay |
| `stoop`, `canopy` | true/false | `canopy`: entrance canopy over the main door. Stoops appear by themselves on every `rowhouse` ground floor that sits above the sidewalk, so `stoop` has no effect today |
| `awning` | `none green burgundy navy black red cream blue grey orange olive brown teal yellow taupe plum` | shop awnings (about 60% of the shops get one) |
| `bladeSigns` | true/false | small projecting shop signs |
| `rearBrick` | true/false | back and alley walls in plain brick (true for most, false for freestanding monuments) |
| `use` | `office home shop lobby` | what the rooms behind the glass look like |
| `lit` | 0 to 7 | share of lit windows at night |
| `blinds` | 0 to 7 | share of windows with blinds or curtains |
| `roof`, `roofMat` | `#rrggbb`; `slate seam tile copper roof` | pitched roof covering (flat roofs keep their aerial-photo colour) |
| `entrance` | 0 to 359 | compass direction of the wall that has the main door, if not the automatic one |
| `name` | text | carved or metal lettering over the entrance (max 44 characters) |
| `shops` | `["Name", ...]` or `[["Name", x, z], ...]` | shop signs, placed left to right or at the shop nearest to x,z. Replaces the OpenStreetMap shops. What the shop looks like inside follows from its name (see "Shops") |
| `fronts` | `[{"at": [x, z], "preset": ..., ...}]` | walls that look different from the rest of the building, such as an old front kept in a new block. `at` is a point on the wall, or a list of points when several walls share the look (`[[x, z], [x, z]]`); the other fields are a complete spec of its own, so give `floor` and `groundH`. At most 16 in the whole city; not drawn in the distant city model |
| `seed` | 0 to 255 | changes the random details (which blinds, which side the rowhouse door is on: odd = left, even = right) |
| `note` | text | ignored; say where the information came from |

**Materials**: `paint stucco wood panel metal` (smooth), `marble limestone granite sandstone` (coursed stone), `rusticated` (deep-jointed blocks, good for bases), `brick`, `concrete`, `precast` (large panels), `bronze copper seam slate tile`, `castiron`, `glass` (for spandrels only).

**Window types.** `punched` single windows. `paired` two side by side. `tripartite` one wide with a narrow one each side. `arched` round top. `segmental` shallow arch, typical Victorian. `ribbon` continuous horizontal strip. `curtain` all glass with thin mullions; `1 - winH` is the opaque band at each floor. `fins` like curtain, with projecting vertical fins. `piers` continuous vertical piers, glass and spandrels between them (1930s and many K Street boxes). `grid` deep concrete egg-crate (HUD, FBI). `staggered` 2010s apartments with shifted windows. `balcony` recessed balconies with a railing.

**Ground floors.** `plain` same rhythm as above plus a door. `retail` shop fronts, doors, sign band. `lobby` tall glass between piers, glass entrance doors. `arcade` round arches. `rowhouse` low basement windows, stoop, panelled door. `monumental` rusticated wall, small windows, big door. `colonnade` ground floor set back behind columns. `service` garage doors.

**Shops.** Every shop front is one of 14 kinds, in the order of `SHOP` in `src/core/shopart.js`: coffee, food, bank, pharmacy, bar, restaurant, clothes, hotel, office, gym, books, market, lease, salon. `kindof()` in `pipeline/facades.py` picks the kind from OpenStreetMap tags and the name, and writes it as the 4th field of each entry in `bldsigns.json` (`[name, x, z, kind]`). Fronts without a known shop get a kind by chance and a plain category word ("COFFEE", "BANK"); never write a brand there that is not in the data. One more kind, `stairs`, is only for a business that is just a street door with a staircase down to a basement (Players Club, 1400 14th Street NW). It has no texture layers: `bStair()` in the facade shader draws the flight behind the glazed right-hand door, and `stairs()` in `bldworker.js` the posts, cornice, wedge sign and chalkboard. Give it with `"k":"stairs"` in `pipeline/brands.json`, and `"next"` for the name of the tenant behind the rest of the glass; the front must be at least 4 m wide.

## Presets
`row-victorian` `row-brick-flat` `row-federal` `row-wardman` `row-stone` `row-new` `house-frame` `garage` `apt-1920s-brick` `apt-1920s-limestone` `apt-garden` `apt-artdeco` `apt-1960s` `apt-balcony` `apt-2000s-brick` `apt-2010s-glass` `apt-2010s-panel` `office-beauxarts` `office-1930s` `federal-classical` `federal-stripped` `federal-brutalist` `kst-concrete-grid` `kst-ribbon` `kst-piers` `kst-steelglass` `office-1980s-brick` `office-pomo` `office-pomo-piers` `office-glass` `office-glass-fins` `office-stone-glass` `hotel-classic` `hotel-modern` `shop-victorian` `shop-1920s` `shop-modern` `warehouse` `church` `school-brick` `embassy-mansion` `parking` `institution-modern` `blank-stone`

Exact values of each preset are the dictionary `P` in `pipeline/facade_spec.py`. Every preset can be seen side by side on the test street: `cd pipeline && ../.venv/bin/python facade_test.py`, then `mods=buildings&bld=test&cam=40,11.8,-1498,60,16,-1516` (rows of buildings at z -1516, -1490, -1412, -1386, -1308, -1282, x from 0 to 256).

## Three examples
A 1920s grand hotel: brick with limestone base, arcaded ground floor, arched top storey.
```json
{ "b1063": { "preset": "hotel-classic", "wall": "#b08d6e", "base": "#d8cfbb", "trim": "#dcd3bf", "floors": 10, "groundH": 6.0, "bay": 3.1,
  "window": "punched", "winW": 0.42, "winH": 0.55, "lintel": "keystone", "topFloors": 1, "topType": "arched", "cornice": "dentil", "name": "The Mayflower", "note": "photo, Connecticut Ave front" } }
```
A 1960s K Street office box: precast frame, bronze glass, shops below.
```json
{ "b23548": { "preset": "kst-concrete-grid", "wall": "#cbc2b1", "window": "grid", "bay": 3.05, "winW": 0.7, "winH": 0.6, "recess": 0.5, "glass": "bronze", "floors": 12, "groundH": 4.8,
  "ground": "retail", "shopBays": 3, "shops": ["Potbelly", "CVS", "Bank of America"] } }
```
An 1880s painted rowhouse: only three facts known, the rest stays automatic.
```json
{ "b30346": { "wall": "#8898a3", "frame": "black", "cornice": "bracketed", "floors": 3 } }
```

## How it fits together (for maintainers)
`facade_spec.py encode()` packs a spec into 32 bytes; `bldrec.bin` holds `rec` (8 RGBA texels per id, 256 ids per row; the last `own` records belong to single walls, listed as `w` in `bldsigns.json`), `roof` (roof colour and material), `ent` (front bearing / 2 + 1). The vertex shader in `src/core/facade.glsl.js` reads the record and fits bays; `fit()` in `src/modules/bldworker.js` must mirror it, because the worker places doors, stoops, awnings and signs. Order of truth: `facades/*.json` > names in `NAMED` > rules. A new field that `facades.py` handles itself, like `floors` and `fronts`, is taken out in `split()` in `facade_spec.py`; the tests use the same function.

| Byte | Content |
|---|---|
| 0-3 | wall rgb, material + glass<<5 |
| 4-7 | base rgb, material + lit<<5 |
| 8-11 | trim rgb, material + blinds<<5 |
| 12-15 | spandrel rgb, material + use<<5 |
| 16-19 | window + lintel<<4, bay*20, winW*255, winH*255 |
| 20-23 | sill*255, recess/0.03 + sillType<<6, columns + rows<<4, frame + awning<<4 |
| 24-27 | floor*40, groundH*20, ground + shopBays<<3, topFloors + topType<<2 + pilasters<<4 |
| 28-31 | corniceH*20, cornice + beltGround<<3 + beltTop<<4 + beltEvery<<5 + quoins<<6 + balcony<<7, flags (rearBrick 1, stoop 2, canopy 4, upperAwnings 8, ac 16, bladeSigns 32), seed |

### Glass, shops and close-up relief
- **Reflections** (`src/core/reflect.js`): `StreetCube` photographs the street around the visitor into a small cube map, one face per frame, after every 9 m walked or when the hour or season changes, and cross-fades to it. `dcStreet(R, lod)` reads it. Moving things are left out. On the low tier and before the first capture the shader falls back to the procedural `bMirror0`.
- **Shop interiors** (`src/core/shopart.js`): a worker paints 14 x 3 layers (window display, furniture, back wall; 4.8 x 3.2 m each) and one sheet of posters and door signs into a texture array. `bShop()` in the facade shader stacks them behind the glass with true parallax. Colours above about 0.9 glow.
- **Which shop is where**: `shopsOf()` in `bldworker.js` assigns kinds to shop cells. The per-wall attribute `wx` is `[ground height * 16, door cell + 1, index low byte, index high byte]`; index + cell points into the 256 x 256 texture `uShop` (r kind, g seed, b 1 = this cell has the door). Index 0 means none.
- **Relief geometry**: `detail` (about 200 m) builds cornices, stoops, railings, awnings, signs. `fine` (24 m medium, 45 m high, 80 m ultra, off on low) adds sills, lintels, arch rings, shop pilasters and fascias, lamps, planters, door surrounds, lanterns, downspouts.
- **Detail mesh modes** (`aUv.z`): 0 plain, 2 glow at night, 3 striped cloth, 5 plain valance, 6 plain cloth, 7 striped valance, 8 sign lamp, 9 lantern glass, 13 dark sign face lit from inside.
