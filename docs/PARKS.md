# Parks, greens and schools

Courts, fields, fences, gates, playgrounds and dog parks come from a survey written by hand in `parks/*.json`. You can add a park or put one right with a text editor.

**The one hard rule: only what is really there.** Every item needs something that shows it: the city's aerial photographs, a photograph with a free licence, OpenStreetMap or a DC dataset. Where a hoop stands, how many swings there are and what colour the court is must be seen, not guessed. Sizes that the rules fix (a hoop at 3.05 m) may be taken from the rules. What you cannot prove, leave out and write under `missing`. Look at photographs, do not copy them into the repository. Leave out people, private things (such as the pool of an apartment house) and how a building is guarded.

## Add or correct a site

1. Find the site by `id` or `name` in `parks/*.json`, or add one. A site may stand in any of the files, but only in one.
2. Measure. The city's [2025 aerial](https://imagery.dcgis.dc.gov/dcgis/rest/services/Ortho/Ortho_2025/ImageServer) is about 8 cm to the pixel. `ll(lon, lat)` in `src/core/frame.js` or `pipeline/config.py` turns longitude and latitude into game metres.
3. Check: `python pipeline/parks.py check parks/*.json`. It needs nothing but Python and names the file, the site and the item. `TWICE` means that two files hold the same thing.
4. Build: `.venv/bin/python pipeline/parks.py build` (about 30 seconds, no raw data needed). It writes `public/data/parks/` and `parks/report.txt`.
5. Read your site's lines in `parks/report.txt`, then look at it in the game: `npm start` and `?cam=x,g2,z,tx,g1,tz` (`g` = height above the ground).
6. Commit the survey, the report and `public/data/parks/` together. A test fails if the survey changed and the build did not run.

## Format

Metres. `x` is east and `z` is **south** of the Washington Monument. Bearings are degrees: 0 north, 90 east. Colours are `"#rrggbb"` as the aerial shows them in the sun; the build takes the sun out.

```json
{"sites":[{"id":"garrison_es","name":"Garrison Elementary School","kind":"school","at":[597,-2670],
  "src":"aerial 2025, city amenities","checked":true,"missing":["height of the fence"],
  "items":[{"t":"court","sport":"basketball","c":[648.2,-2675.8],"yaw":98.1,"l":25,"w":14.5,
            "surf":"#9ba68a","in":"#657a95","line":"#e8e8e4","hoops":[[659.4,-2674.2,278],[637,-2677.3,98]]}]}]}
```

`kind`: school, park, dogpark, rec, garden, plaza, cemetery, campus. `checked: true` says that you went over the whole site. With `checked: false` its items are not drawn and the site gets only what the datasets state. `area` (an outline) is optional. So is `cleared`, an outline of ground that the newest photograph shows emptied: fences, nets and goals that the datasets still state there are not drawn. Any item may carry `src` and `col`.

| `t` | must have | may have |
|---|---|---|
| `court` | `sport` (basketball, tennis, pickleball, volleyball, futsal, foursquare, bocce, multi), `c` centre, `yaw` of the long side, `l`, `w` between the outer lines | `surf`, `in`, `line` colours, `hoops` [[x,z,facing]], `net`, `half`, `lines` |
| `field` | `sport` (soccer, football, rugby, multi) with `c`, `yaw`, `l`, `w`; or baseball, softball with `home` and `yaw` towards second base | `turf`, `lines`, `goals` [[x,z,facing,width]], `base`, `skin` (bare infield), `inner` (green diamond inside it), `backstop` line, `h`, `dugouts` [[x,z,yaw,length]] |
| `track` | `line` = centre of the inner lane, `lanes` | `surf`, `line_col`, `lane_w` |
| `fence` | `line`, `kind` (chainlink, iron, picket, post_rail, wire, boards, cable), `h` | `screen` colour of a windscreen or slats |
| `wall` | `line`, `kind` (stone, brick, concrete), `h` | `w` |
| `gate` | `at`, `yaw`, `w` | `kind`, `open`, `leaves` 1 or 2, `h` |
| `play` | `kind` (structure, slide, swings, toddler_swings, climber, dome, spinner, springer, seesaw, splash, sandbox, shade, net_tower, musical), `c` | `yaw`, `l`, `w`, `h`, `n` seats |
| `surface` | `poly`, `mat` (rubber, mulch, turf, sand, dirt, gravel, dg, asphalt, concrete) | |
| `put` | `kind` (bench, picnic, bleacher, bike_rack, bin, fountain, light_mast, scoreboard, sign, dog_station, grill, table_chess, raised_bed, shed, gazebo, pergola, flagpole, kiosk, bocce_box, skate_ramp, seat_ring, fitness, hockey_goal, crash_mat), `at` | `yaw`, `n` in a row, `l`, `w`, `h`, `text` |
| `pool` | `poly` | `kind` pool or spray |
| `hedge`, `bed` | `line`; `poly` | `h`, `w` |
| `paint` | `col` and `line` or `poly`: hopscotch, play roads, circles | `w` width of the line |
| `labyrinth` | `c`, `l` across, `path` = centre line of the walk | `path_w`, `ring` [inner, outer radius] round the centre, `dark` colour between the walks |
| `other` | `what`, in words | a place. It is not drawn, only listed |

**`yaw`, one rule for all files**

- `put`: the way the front faces, where someone on the bench looks. `l` runs along the front.
- `play` and `dugouts`: the bearing of the long side `l`. For swings that is the beam.
- Courts and fields: the bearing of the long side. Only a half court may be wider than long: there it is the direction of play.
- Gates: along the fence.

A hoop's place is its backboard, a goal's place the middle of its goal line. `facing` points into the court or field. Draw a fence straight through its gate: the build cuts it. Surfaces may overlap, the later one lies on top.

## What the build does by itself

- **Heights** come from the game's own ground.
- **Sites nobody has checked** get what the datasets state: hoops on the city's full basketball courts, nets on tennis courts, goals on rectangular fields, and OpenStreetMap fences, walls and gates within 6 m of a park or school. In a checked site your courts and fields replace these. A fence or wall from OpenStreetMap stays unless yours runs within 3 m along it.
- **Heights and kinds that OpenStreetMap does not give** are modest defaults. The build prints how many metres are assumed.
- **City courts** are painted by the ground already. Yours is painted over them only if you give a colour or another place for the lines.
- **Benches, bins, racks, hedges and pools** that the city data already put there are not doubled.
- **A footway or road through a fence** gets a gap, and the report says where. A gate is better.
- **A fenced place without a known gate**: no gate is invented. Where a path reaches the fence there is a plain opening. Otherwise the fence of a court, field or playground is drawn but lets the player through, and the report says `NO GATE KNOWN`.

## Where the code is

`pipeline/parks_check.py` (format), `pipeline/parks.py` (build), `src/modules/parks.js` (streaming and drawing), `src/models/parks/fence.js` and `kit.js` (models, sizes, what stops people), `test/parks.test.mjs` and `test/test_parks.py`. A new `put` or `play` kind needs an entry in the check, a name at the **end** of `src/models/parks/types.json` and of `SIZE` in `kit.js`, and a model there. `?kit` in the address lays out all models 100 m above the Monument grounds.

`parks.py extract <folder>` made `pipeline/parks_data.json` from the city layers and Overture's `infrastructure` and `land_use` tables. Only that step needs downloads. It keeps a pool only if it lies on a public park, recreation or school site.

A tile file holds fence spans (`sp` ends and `sy` heights in 1/64 m, `sa` kind, height in 1/16 m, flags or wall thickness, 1 = lets people through, `sc` colour), items (`ip` place, `ir` bearing, `is` size in cm, `it` type and text, `ic` colour) and surfaces (`mpos`, `mcol`, `midx`, as the paint in the ground files). `plant.bin` has hedges and beds in the format of `trees/plant.bin`.

## Longitude and latitude

Measure on the city's aerial photographs in its own grid (EPSG:26985) if you can. Points given as longitude and latitude, by OpenStreetMap or by a city layer, come out about 0.2 m too far west and 0.87 m too far north in the game. Add 0.2 to x and 0.87 to z.
