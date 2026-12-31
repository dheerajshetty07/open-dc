# Bike lanes

Drawn by `pipeline/ground_bike.py` (called from `ground_marks.py`), barriers by `src/modules/bikeway.js` from `public/data/bikeway.bin`. World frame: x east, z south, metres.

## Sources
- DDOT street sections (`raw/vec/bikelane.json`) for which street has what; OpenStreetMap for newer tracks; DDOT's list of bike projects (`raw/bike/projects.json`) for dates.
- The judge is the city's 2025 orthophoto at 8 cm. `refs/bike/measure.py` reads line distances from the kerb per block, `refs/bike/joins.py` reads dotted lines and green blocks across junctions. Where a block is in shade or under trees it takes the median of the five nearest measured blocks of the same street.
- "strip checked by eye": our paint was laid beside the aerial along that street (`refs/bike/check.py`), over most of its length but not every block.

An asterisk (*) means assumed: flexible posts cannot be seen on the aerial. A spacing of 6.1 m is assumed. OpenStreetMap tags posts on K Street and a few other blocks.

## Drawn by hand from the aerial
| Street | Type | Where | Width m | Buffers | Barrier | Confirmed by |
|---|---|---|---|---|---|---|
| Pennsylvania Ave NW, 3rd to 15th | two-way, middle of the avenue | centre line | 3.1 (two lanes of 1.5) | .9 each side, white, hatched | black and white rubber wheel stops | 2025 aerial, every block |
| Virginia Ave NW, 18th St to Rock Creek | two-way, separated | changes by block: middle, or beside the median | 3.0 | .5 to .9, white | concrete wheel stops | 2025 aerial |
| East Basin Dr SW, x 211, z 669 to x 107, z 862 | two-way, river side | S | 2.5 | .6 | white stops | 2025 aerial |
| Water St NW, x -2388 to -2700 | two-way track beside the road | S | 3.0 | none | level change | centre dashes visible beside the Whitehurst Freeway; ends assumed |
| New Jersey Ave NW, D to H St | one-way separated | both | 1.6 | .6 | posts* | 2025 aerial (built April 2025, not in the inventory) |

Tracks at sidewalk level (OpenStreetMap lines, 2 km): Maine Avenue and The Wharf, Virginia Ave SE, I St SE, parts of Florida Ave NE.

## All other streets
Side is the compass side of the roadway. Length counts each side. Width is the rideable lane, buffer is line to line.

| Street | Type | Side | Length m | Width m | Buffer m | Barrier | Confirmed by |
|---|---|---|---|---|---|---|---|
| 10th St NE | one-way separated | E | 304 | 1.9 | 0.8 | posts, parked cars* | DDOT+OSM; lines measured on 32% |
| 10th St NW | painted | W/E | 1489 | 1.5 | 0.0 | none | DDOT; lines measured on 84% |
| 11th St NE | painted | W | 183 | 1.5 | 0.0 | none | DDOT; lines measured on 85% |
| 11th St NW | one-way separated | E/W | 1821 | 1.9 | 0.8 | posts* | DDOT+OSM; lines measured on 69%; strip checked by eye |
| 11th St NW | painted | E/W | 1153 | 1.5 | 0.0 | none | DDOT; lines measured on 73%; strip checked by eye |
| 11th St SE | one-way separated | E | 59 | 1.6 | 0.8 | posts* | DDOT; lines measured on 0% |
| 11th St SE | painted | E/W | 2452 | 1.5 | 0.0 | none | DDOT; lines measured on 75% |
| 12th St NW | painted | E/W | 1324 | 1.6 | 0.0 | none | DDOT; lines measured on 65% |
| 12th St SE | painted | W/E | 926 | 1.6 | 0.0 | none | DDOT; lines measured on 59% |
| 13th St NE | one-way separated | E/W | 58 | 1.5 | 0.8 | posts* | OSM; lines measured on 76% |
| 13th St NE | painted | W/E | 176 | 1.6 | 0.0 | none | DDOT; lines measured on 23% |
| 13th St NW | painted | W | 330 | 1.5 | 0.0 | none | DDOT; lines measured on 97% |
| 13th St SE | painted | E | 157 | 1.6 | 0.0 | none | DDOT; lines measured on 73% |
| 14th St NW | painted | E/W | 2303 | 1.6 | 0.0 | none | DDOT+OSM; lines measured on 69%; strip checked by eye |
| 15th St NW | two-way separated | W | 2428 | 2.3 | 0.9 | rubber stops (Mall), kerbs (to Pennsylvania), posts* | DDOT+OSM; lines measured on 96%; strip checked by eye |
| 15th St SW | two-way separated | W | 158 | 3.2 | 0.9 | posts* | DDOT+OSM; lines measured on 100% |
| 17th St NW | one-way separated | E/W | 1827 | 1.6 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 64%; strip checked by eye |
| 17th St NW | painted | E/W | 334 | 1.4 | 0.0 | none | DDOT; lines measured on 48%; strip checked by eye |
| 17th St NW | painted, buffered | W | 71 | 1.6 | 0.7 | none | DDOT; lines measured on 45%; strip checked by eye |
| 1st St NE | two-way separated | E | 874 | 2.6 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 11%; strip checked by eye |
| 1st St SE | one-way separated | W/E | 1140 | 1.8 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 80%; strip checked by eye |
| 20th St NW | two-way separated | W | 963 | 2.9 | 0.4 | posts* | DDOT+OSM; lines measured on 69%; strip checked by eye |
| 21st St NW | two-way separated | E | 421 | 2.5 | 0.6 | posts* | DDOT+OSM; lines measured on 100%; strip checked by eye |
| 2nd St NE | painted | W | 519 | 1.5 | 0.0 | none | DDOT; lines measured on 94% |
| 2nd St SE | painted | W/E | 398 | 1.6 | 0.0 | none | DDOT; lines measured on 0% |
| 2nd St SW | two-way separated | W | 118 | 2.2 | 0.6 | posts* | DDOT+OSM; lines measured on 100% |
| 33rd St NW | painted | W | 641 | 1.6 | 0.0 | none | DDOT; lines measured on 49% |
| 34th St NW | painted | W | 817 | 1.4 | 0.0 | none | DDOT; lines measured on 89% |
| 3rd St NE | painted | W | 829 | 1.5 | 0.0 | none | DDOT; lines measured on 94% |
| 4th St NE | painted | W/E | 2041 | 1.5 | 0.0 | none | DDOT; lines measured on 93% |
| 4th St NE | two-way separated | W | 199 | 2.8 | 0.9 | posts* | DDOT+OSM; lines measured on 71% |
| 4th St NW | one-way separated | E/W | 492 | 1.6 | 0.8 | posts* | DDOT+OSM; lines measured on 26%; strip checked by eye |
| 4th St NW | painted, buffered | E | 542 | 1.5 | 0.7 | none | DDOT; lines measured on 83%; strip checked by eye |
| 4th St SE | painted | E | 1088 | 1.6 | 0.0 | none | DDOT; lines measured on 91% |
| 4th St SW | one-way separated | W/E | 3077 | 1.6 | 0.8 | posts, parked cars* | DDOT+OSM; lines measured on 44%; strip checked by eye |
| 5th St NW | painted | W | 814 | 1.6 | 0.0 | none | DDOT; lines measured on 97% |
| 6th St NE | one-way separated | E/W | 527 | 1.4 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 88%; strip checked by eye |
| 6th St NE | painted | W/E | 1043 | 1.6 | 0.0 | none | DDOT; lines measured on 93%; strip checked by eye |
| 6th St NE | two-way separated | E | 386 | 3.0 | 0.8 | posts* | DDOT+OSM; lines measured on 100%; strip checked by eye |
| 6th St NW | painted | W | 72 | 1.6 | 0.0 | none | DDOT; lines measured on 0% |
| 6th St SE | painted | E/S | 824 | 1.5 | 0.0 | none | DDOT; lines measured on 84% |
| 6th St SW | painted | W/E | 496 | 1.5 | 0.0 | none | DDOT; lines measured on 100% |
| 7th St NW | painted | W/E | 1524 | 1.5 | 0.0 | none | DDOT; lines measured on 100% |
| 7th St SW | one-way separated | N/S | 140 | 1.4 | 0.9 | posts* | DDOT+OSM; lines measured on 50% |
| 9th St NW | two-way separated | E | 1952 | 2.6 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 45%; strip checked by eye |
| Banneker Cir SW | one-way separated | N/S | 189 | 1.6 | 0.8 | posts* | DDOT+OSM; lines measured on 75% |
| Brentwood Pkwy NE | two-way separated | S/E | 329 | 3.2 | 0.7 | posts, parked cars* | DDOT+OSM; lines measured on 100% |
| C St NE | painted | N/S | 1114 | 1.5 | 0.0 | none | DDOT; lines measured on 91% |
| Canal St SE | painted | N | 67 | 1.9 | 0.0 | none | DDOT; lines measured on 100% |
| Champlain St NW | painted | W | 164 | 1.6 | 0.0 | none | DDOT; lines measured on 0% |
| Columbia Rd NW | one-way separated | W/E | 373 | 1.5 | 0.7 | posts, parked cars* | DDOT+OSM; lines measured on 29%; strip checked by eye |
| Columbus Cir NE | painted | S | 147 | 1.6 | 0.0 | none | DDOT; lines measured on 0% |
| D St NE | painted | N | 944 | 1.6 | 0.0 | none | DDOT; lines measured on 85% |
| E St NE | painted | S/N | 172 | 1.5 | 0.0 | none | DDOT; lines measured on 50% |
| E St NW | painted | N/S | 2672 | 1.5 | 0.0 | none | DDOT; lines measured on 75% |
| E St NW | painted, buffered | S | 54 | 1.8 | 0.7 | none | DDOT; lines measured on 100% |
| E St SE | one-way separated | N | 54 | 1.6 | 0.7 | posts, parked cars* | DDOT+OSM; lines measured on 100% |
| E St SE | painted | N/S | 1537 | 1.5 | 0.0 | none | DDOT; lines measured on 79% |
| E St SE | painted, buffered | N | 34 | 1.6 | 0.7 | none | DDOT; lines measured on 0% |
| East Basin Dr SW | two-way separated | N/W | 345 | 3.0 | 0.6 | concrete stops | OSM; lines measured on 100%; strip checked by eye |
| East Capitol St (centre) | painted | S/N | 2460 | 1.5 | 0.0 | none | DDOT; lines measured on 74% |
| East Capitol St NE | painted | S/N | 376 | 1.6 | 0.0 | none | DDOT; lines measured on 43% |
| East Capitol St SE | painted | S/N | 345 | 1.6 | 0.0 | none | DDOT; lines measured on 50% |
| East Capitol St SE | painted, buffered | N | 45 | 1.6 | 0.7 | none | DDOT; lines measured on 0% |
| Eckington Pl NE | two-way separated | E | 276 | 2.6 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 11% |
| F St NE | painted | S/N | 1424 | 1.4 | 0.0 | none | DDOT; lines measured on 100% |
| F St NW | painted | N/S | 812 | 1.5 | 0.0 | none | DDOT; lines measured on 100% |
| Florida Ave NE | one-way separated | S/N | 1328 | 1.4 | 1.0 | posts, parked cars* | DDOT+OSM; lines measured on 83%; strip checked by eye |
| Florida Ave NE | painted, buffered | N | 97 | 1.5 | 0.9 | none | DDOT; lines measured on 100%; strip checked by eye |
| Florida Ave NW | one-way separated | E/W | 201 | 1.6 | 0.6 | posts, parked cars* | DDOT+OSM; lines measured on 62% |
| Florida Ave NW | painted | W | 110 | 1.5 | 0.0 | none | DDOT; lines measured on 0% |
| Florida Ave NW | two-way separated | E | 34 | 2.8 | 0.9 | posts* | DDOT+OSM; lines measured on 100% |
| G Pl NE | painted | N | 180 | 1.6 | 0.0 | none | DDOT; lines measured on 0% |
| G St NE | painted | S | 1108 | 1.5 | 0.0 | none | DDOT; lines measured on 100% |
| G St NW | one-way separated | N | 165 | 1.3 | 0.9 | posts* | DDOT; lines measured on 100%; strip checked by eye |
| G St NW | painted | S/N | 1562 | 1.4 | 0.0 | none | DDOT; lines measured on 92%; strip checked by eye |
| G St NW | two-way separated | S | 894 | 3.3 | 1.2 | posts* | DDOT+OSM; lines measured on 100%; strip checked by eye |
| Harry Thomas Way NE | one-way separated | S/N | 668 | 1.6 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 96% |
| Harry Thomas Way NE | painted, buffered | N | 78 | 1.5 | 0.8 | none | DDOT; lines measured on 100% |
| I St NE | painted | N | 927 | 1.5 | 0.0 | none | DDOT; lines measured on 98% |
| I St SE | one-way separated | S/N | 679 | 1.5 | 0.6 | posts, parked cars* | DDOT+OSM; lines measured on 92% |
| I St SW | one-way separated | N/S | 1719 | 1.5 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 86%; strip checked by eye |
| K St NE | one-way separated | S/N | 708 | 1.7 | 0.7 | posts, parked cars* | DDOT+OSM; lines measured on 100% |
| K St NE | painted | S/N | 502 | 1.6 | 0.0 | none | DDOT; lines measured on 43% |
| K St NW | one-way separated | S/N | 1417 | 1.7 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 74%; strip checked by eye |
| K St NW | painted, buffered | N/S | 207 | 1.7 | 1.0 | none | DDOT; lines measured on 78%; strip checked by eye |
| K St NW | two-way separated | S | 317 | 2.6 | 0.9 | posts* | DDOT; lines measured on 0%; strip checked by eye |
| L St NW | one-way separated | N | 1434 | 1.9 | 0.6 | posts, parked cars* | DDOT+OSM; lines measured on 63%; strip checked by eye |
| L St NW | painted | S/N | 461 | 1.6 | 0.0 | none | DDOT; lines measured on 28%; strip checked by eye |
| L'Enfant Plaza SW | one-way separated | W | 56 | 1.7 | 0.8 | posts* | DDOT+OSM; lines measured on 100% |
| M St NE | painted | N | 227 | 1.5 | 0.0 | none | DDOT; lines measured on 100%; strip checked by eye |
| M St NE | two-way separated | S | 336 | 2.5 | 0.4 | posts* | DDOT+OSM; lines measured on 100%; strip checked by eye |
| M St NW | one-way separated | N | 1544 | 1.6 | 0.9 | posts, parked cars* | DDOT+OSM; lines measured on 67%; strip checked by eye |
| M St NW | painted | N/S | 352 | 1.7 | 0.0 | none | DDOT; lines measured on 100%; strip checked by eye |
| M St NW | painted, buffered | N | 83 | 1.6 | 0.8 | none | DDOT; lines measured on 100%; strip checked by eye |
| M St SE | two-way separated | S | 1114 | 3.0 | 0.4 | posts* | OSM; lines measured on 76%; strip checked by eye |
| Madison Pl NW | painted | W | 126 | 1.6 | 0.0 | none | DDOT; lines measured on 0% |
| Maine Ave SW | two-way separated | S | 83 | 2.5 | 0.7 | posts* | OSM; lines measured on 49%; strip checked by eye |
| Maryland Ave NE | painted | N/S | 1906 | 1.8 | 0.0 | none | DDOT; lines measured on 89% |
| Massachusetts Ave NE | painted | N/S | 856 | 1.5 | 0.0 | none | DDOT; lines measured on 96% |
| Massachusetts Ave NE | painted, buffered | N/S | 54 | 1.4 | 0.8 | none | DDOT; lines measured on 100% |
| Massachusetts Ave NW | one-way separated | S | 170 | 1.6 | 0.8 | posts* | OSM; lines measured on 0%; strip checked by eye |
| Massachusetts Ave NW | painted | S | 92 | 1.6 | 0.0 | none | DDOT; lines measured on 0%; strip checked by eye |
| Massachusetts Ave SE | painted | N | 48 | 1.6 | 0.0 | none | DDOT; lines measured on 0% |
| Morse St NE | two-way separated | N | 32 | 2.6 | 0.9 | posts* | OSM; lines measured on 0% |
| Mount Olivet Rd NE | two-way separated | S/W | 277 | 2.9 | 0.5 | posts* | DDOT+OSM; lines measured on 100% |
| N St NW | painted | S | 407 | 1.5 | 0.0 | none | DDOT; lines measured on 18% |
| N St SE | painted | S/N | 296 | 1.6 | 0.0 | none | DDOT; lines measured on 100% |
| N St SE | painted, buffered | S | 42 | 1.6 | 0.7 | none | DDOT; lines measured on 0% |
| New Hampshire Ave NW | painted | W/E | 2283 | 1.5 | 0.0 | none | DDOT; lines measured on 55% |
| New Hampshire Ave NW | painted, buffered | E | 58 | 1.5 | 0.7 | none | DDOT; lines measured on 100% |
| New Jersey Ave NW | one-way separated | W/E | 2426 | 1.6 | 0.6 | posts, parked cars* | DDOT+OSM+aerial; lines measured on 57%; strip checked by eye |
| New Jersey Ave NW | painted | W/E | 440 | 1.5 | 0.0 | none | DDOT; lines measured on 92%; strip checked by eye |
| New Jersey Ave SE | one-way separated | W/E | 1504 | 1.5 | 1.0 | posts, parked cars* | DDOT+OSM; lines measured on 100% |
| New Jersey Ave SE | painted | W/E | 316 | 1.6 | 0.0 | none | DDOT; lines measured on 100% |
| New York Ave NW | one-way separated | S/N | 113 | 1.6 | 0.8 | posts, parked cars* | DDOT; lines measured on 36%; strip checked by eye |
| New York Ave NW | painted | N/S | 1665 | 1.5 | 0.0 | none | DDOT; lines measured on 82%; strip checked by eye |
| North Carolina Ave NE | one-way separated | S/N | 122 | 1.6 | 0.8 | posts* | DDOT+OSM; lines measured on 0% |
| North Carolina Ave NE | painted | N | 48 | 1.6 | 0.0 | none | DDOT; lines measured on 0% |
| North Carolina Ave SE | painted | N/S | 1424 | 1.7 | 0.0 | none | DDOT; lines measured on 80% |
| O St SE | two-way separated | S | 68 | 2.2 | 0.9 | posts* | OSM; lines measured on 100% |
| Ohio Dr SW | two-way separated | W/E | 3266 | 2.3 | 1.0 | posts* | OSM; lines measured on 100% |
| P St SW | two-way separated | S | 283 | 3.1 | 0.6 | posts* | DDOT+OSM; lines measured on 88%; strip checked by eye |
| Pennsylvania Ave SE | one-way separated | S/N | 1136 | 1.4 | 0.9 | posts* | DDOT+OSM; lines measured on 100%; strip checked by eye |
| Potomac Ave SE | one-way separated | S | 220 | 1.8 | 0.8 | posts, parked cars* | DDOT+OSM; lines measured on 100%; strip checked by eye |
| Q St NW | painted | S | 2394 | 1.5 | 0.0 | none | DDOT; lines measured on 90%; strip checked by eye |
| R St NE | painted | N | 150 | 1.5 | 0.0 | none | DDOT; lines measured on 100% |
| R St NW | painted | S | 2430 | 1.6 | 0.0 | none | DDOT; lines measured on 42% |
| Raoul Wallenberg Pl SW | two-way separated | W | 280 | 2.6 | 0.9 | posts* | OSM; lines measured on 100% |
| Rhode Island Ave NW | one-way separated | S/N | 136 | 1.7 | 0.8 | posts* | DDOT+OSM; lines measured on 69% |
| South Carolina Ave SE | painted | S/N | 368 | 1.6 | 0.0 | none | DDOT; lines measured on 50% |
| T St NW | painted | S | 1659 | 1.5 | 0.0 | none | DDOT; lines measured on 80% |
| Thomas Jefferson St NW | painted | W/E | 275 | 1.5 | 0.0 | none | DDOT; lines measured on 50% |
| V St NW | painted | S | 1004 | 1.5 | 0.0 | none | DDOT; lines measured on 39% |
| V St NW | painted, buffered | S | 34 | 1.6 | 0.7 | none | DDOT; lines measured on 0% |
| Vermont Ave NW | one-way separated | E/W | 536 | 1.6 | 0.8 | posts* | OSM; lines measured on 0% |
| Vermont Ave NW | painted | W/E | 597 | 1.5 | 0.0 | none | DDOT; lines measured on 82% |
| Vermont Ave NW | two-way separated | W | 100 | 2.7 | 0.9 | posts* | DDOT+OSM; lines measured on 100% |
| W St NW | painted | S | 764 | 1.5 | 0.0 | none | DDOT; lines measured on 55% |
| Washington Ave SW | painted | E | 83 | 1.6 | 0.0 | none | DDOT; lines measured on 34% |
| West Virginia Ave NE | one-way separated | E/S | 661 | 1.4 | 1.0 | posts, parked cars* | DDOT+OSM; lines measured on 87% |
| West Virginia Ave NE | painted | W/N | 439 | 1.4 | 0.0 | none | DDOT; lines measured on 77% |
| West Virginia Ave NE | two-way separated | E | 50 | 2.6 | 0.9 | posts* | DDOT+OSM; lines measured on 0% |
| Wisconsin Ave NW | painted | E/W | 280 | 1.6 | 0.0 | none | DDOT; lines measured on 49% |
| Wyoming Ave NW | painted | N | 260 | 1.3 | 0.0 | none | DDOT; lines measured on 100% |

## Sources that disagree
- 14th St NW, Thomas Circle to Columbia Rd: OpenStreetMap says separated, the aerial shows cars parked at the kerb and a painted lane outside them. Drawn as painted.
- 9th St NW west side: the older DDOT inventory still lists a painted lane; the two-way track replaced it.
- 1st St NE north of M St and Florida Ave NE near New York Ave: OpenStreetMap has tracks, the 2025 aerial does not show them (road works in part). The newer map is followed, except on Florida Ave between x 2640 and 2885 where nothing is drawn.
- 14th St NW, Pennsylvania Ave to H St: `ground_marks.py` paints red bus lanes; the aerial shows none.

## Limits
- Not modelled: the bus island and bend on 15th St at about (185,-90) to (150,-148); bus boarding islands on K St, 14th St and Columbia Rd; protected corners; turn boxes away from Pennsylvania Ave.
- Bicycle signals on Pennsylvania Ave were not confirmed from any source used here, so none were added.
- Not checked by eye: 6th St NW, R St NW, G and I St on the Hill, Ohio Dr, West Virginia Ave NE, Harry Thomas Way and every street without the note. They rest on DDOT data and automatic measurement.
- Barriers have no colliders, so the player's bike passes them. Street furniture does: a hydrant stands in the Wharf track near (960,1100), and tracks were not swept for other props.
- Trails (Rock Creek, Metropolitan Branch, Mall, Anacostia, Mount Vernon) exist as paths from the city's survey, but most have the plain sidewalk surface instead of asphalt with a centre line.
- Traffic: `pipeline/bike_clear.py` keeps parked cars out. It moved 543, dropped 16 and filled 261 empty spots in the painted bays. About 2.0 km of traffic lane, some of it on Pennsylvania Ave, still runs inside tracks because `pipeline/roads.py` takes widths from OpenStreetMap; it should clip lanes with `ground_bike.bands()`.

## Rebuild
```
.venv/bin/python refs/bike/hand.py
.venv/bin/python refs/bike/joins.py
.venv/bin/python pipeline/ground_bike.py
.venv/bin/python pipeline/ground.py $(cat refs/bike/tiles.txt) -w 1
.venv/bin/python pipeline/ground_chinatown.py
.venv/bin/python pipeline/ground_wharf.py
.venv/bin/python pipeline/ground_navyyard.py
.venv/bin/python pipeline/bike_clear.py      # after every roads.py
```

The measuring scripts under `refs/bike/` are not in the repository.
