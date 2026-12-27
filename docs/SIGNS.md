# Street signs

Run `.venv/bin/python pipeline/signs.py` (all tiles, about 40 s) after `props.py`: it reads the poles in `public/data/props/*.bin`.
Files: `pipeline/signs.py` (which plate, where, facing what), `src/models/signs/faces.js` (every face, drawn in inches), `font.json` (our own stroke letters), `kinds.json` (sizes; written by `node pipeline/signs_sheet.mjs out.png`, which also draws a contact sheet), `src/modules/signs.js` (drawing), `public/data/signs/`.
`props.py` drops its old sign, blade and post records through `signs.keep()`. If an old copy of props.py wrote tiles, `signs.py --strip` removes them. `signs.py --at x z radius` lists what stands at a place. `--rebuild` rereads the raw layers.

## How it is decided
- Post and plates: DDOT inventory, active records only, comments saying "missing" dropped. Order on the post is the inventory's `SignOrder` (0 = top). Hours, days, zone, arrow, ParkMobile number come from the record; if it has no hours the plate shows none.
- Facing: the record's `ROUTEID` gives the street, its side gives the traffic. Drivers' signs face that traffic. Parking plates stand at 45 degrees. STOP faces the inbound leg whose right kerb holds the post. ONE WAY points along the real one-way street. DO NOT ENTER faces against it.
- Signs recorded on a lamp or signal pole hang on that pole, in the gaps between signal heads.
- Names: the blade runs along the street it names. Block numbers from address points, else from the grid; where both exist they agree in 3,456 of 3,637 cases (95 %).
- Flag blades: inventory code `d-ns-002`.
- Mast arms: the inventory lists only two overhead street-name signs in the whole city and the photographs show names clamped to the pole, so none hang on arms.

## Rules of ours, not the city's
- Pennsylvania, Constitution and Independence get flag blades and the evacuation plate along their evacuation routes. One photograph each supports this at Pennsylvania 1300 and Constitution 1900; for Independence, and for the other blocks, it is an assumption.
- 1,547 corners have names by rule: junctions with no name in the inventory, or with one named post only.
- A post with one unnamed blade record takes the name least used at that junction.
- Wayfinding panels: the words are seldom recorded. We print the four nearest places from a fixed list with true directions. The blue panel follows a text description only; no photograph was found.
- Chinese blades at 6th, 7th and 8th follow the pattern photographed at 5th and H in 2011.
- Honorary names are brown (code description), except Ron Brown Way and Khashoggi Way, green in photographs. Black Lives Matter Plaza blades are left out: the plaza was removed in spring 2025 (AP, NBC).
- Adopt-a-block plates carry no name (many are private people). "Unclassified" records and wordless warning codes are left out. Bus stop flags belong to the bus layer.
- The green ParkMobile, resident-only and pay-to-park plates follow the code descriptions; the tow-away, no-parking, two-hour, snow, evacuation and Mall plates follow photographs.

## Junctions tested
"Signs" is the inventory within 32 m, "built" the plates within 34 m (names by rule, Chinese and evacuation plates add to it). Photographs are in `refs/sign_*`.

| Junction | Posts | Signs | Built | Left out | Names built | Against photographs |
|---|---|---|---|---|---|---|
| 11th & H NW | 12 | 21 | 17 | O-NS-003 x1, Unclassified x5 | 11 ST NW 700; 11 ST NW 800; H ST NW 1100 | 11 ST 700 agrees. Photo pairs it with H 1000 on a corner the inventory does not have: H 1000 missing |
| 5th & H NW | 15 | 34 | 37 | none | 5 ST NW 700; 5 ST NW 800; H ST NW 400; H ST NW 500 | Agrees: H 500, 5 ST 700, Chinese blades below (2011) |
| 7th & H NW | 23 | 46 | 37 | O-NS-003 x3 | 7 ST NW 700; H ST NW 700 | No name photo used |
| 13th & Pennsylvania NW | 10 | 17 | 21 | none | 13 ST NW 400; E ST NW 1200; Pennsylvania AVE NW 1200; Pennsylvania AVE NW 1300 | Agrees: Pennsylvania 1300, flag, evacuation plate |
| 19th & Constitution NW | 10 | 34 | 32 | Unclassified x3, O-NS-003 x1 | 19 ST NW 200; CONSTITUTION AVE NW 1800; CONSTITUTION AVE NW 1900 | Agrees: CONSTITUTION 1900, flag, evacuation plate |
| 18th & K NW | 18 | 46 | 46 | O-NS-003 x3 | 18 ST NW 1000; 18 ST NW 900; K ST NW 1800 | Agrees: K 1800 |
| 16th & K NW | 17 | 42 | 41 | O-NS-003 x2, O-NS-019 x1 | 16 ST NW 1000; 16th ST NW 1000; 16th ST NW 900; K ST NW 1500; K ST NW 1600 | Agrees: 16th 900, K 1500, flag blades; Black Lives Matter blade of 2020 left out |
| Madison Pl & H NW | 10 | 24 | 29 | o-ns-003 x1 | H ST NW 1500; MADISON PL NW 700; VERMONT AVE NW 800 | Agrees: MADISON PL 700, H 1500 (pair set from the photo) |
| 14th & D/Constitution NW | 11 | 26 | 27 | none | 14 ST NW 300; 14 ST NW 400; D ST NW 1300; Ron Brown WAY | 14th 300, D 1300 and Ron Brown Way agree; photo shows a flag blade for 14th, we follow the inventory (plain) |
| 14th & New York NW | 16 | 37 | 35 | Unclassified x1, O-DC-OmniRide x1, O-NS-003 x1 | 14 ST NW; 14th ST NW 700; New York AVE NW 1400 | October 2025 photo taken one block or so south (272, -1106): 14 and flag blade, block-the-box plates agree with the inventory |
| 15th & Corcoran NW | 15 | 37 | 41 | none | 15 ST NW 1600; CORCORAN ST NW 1400; CORCORAN ST NW 1500 | Vertical ONE WAY, crossing sign with arrow agree; the yellow turning-vehicles plate is a worded white one in the inventory |
| 9th & R NW | 16 | 40 | 40 | none | 9 ST NW 1600; 9 ST NW 1700; R ST NW 900 | No name photo |
| Wisconsin & M NW | 12 | 45 | 50 | Unclassified x1, O-NS-019 x1 | M ST NW 3100; M ST NW 3200; Wisconsin AVE NW 1000; Wisconsin AVE NW 1200 | No photo |
| 5th & Independence SE | 17 | 38 | 40 | none | 5 ST SE 100; 5 ST SE 200; INDEPENDENCE AVE SE 400; INDEPENDENCE AVE SE 500 | Medallion agrees; photo of Independence shows mixed-case plain blade, ours is capitals |
| 14th & U NW | 17 | 35 | 31 | O-NS-003 x2, O-NS-010 x1 | 14 ST NW 1900; U ST NW 1300 | No photo |
| 8th & G NE | 17 | 42 | 47 | none | 8 ST NE 600; 8 ST NE 700; G ST NE 700; G ST NE 800 | No photo |
| 7th & D SW | 10 | 22 | 20 | Unclassified x2 | 7th ST SW 300; 7th ST SW 400; D ST SW 600 | No photo |

A blurred night photograph of 17 October 2025 shows the post at (-359, -555) on 17th Street with four plates, two white, one pale green and white, one bright green at the bottom: the same number and colour order as built. The words on them cannot be read, so they rest on the inventory alone.

Cost: frame time, measured before the last changes to faces and corners, with and without the layer 18.1 / 18.1 ms at 11th and H and 17.1 / 17.0 ms at 15th and Corcoran (1728x1080); four draw calls plus shadows; refilling the lists 0.2 ms every 3 m walked; three new faces 1.2 ms.
