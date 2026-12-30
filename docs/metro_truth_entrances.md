# Metro truth: station entrances in the street

Read-only check of `pipeline/metro_entrances.py`, `public/data/metro_entrances.json`, `src/models/props/entrance.js` and `src/models/metrosigns.js` against photos, the 2025 aerial, LiDAR and Metro's own station data. 27 December 2026.
Model values are those on disk at about 14:50 that day. Check a constant before you change it.

**Fixed on 30 December 2026** (numbers below are those of the list at the time of the check; Metro Center #24, #34 and #35 are gone since, so later numbers have moved)

| Entrance | Change | Source |
|---|---|---|
| Gallery Place 7th and H | Corner open to both streets, no shop front. The well falls **west**: top 1186.5, -1126.45, before 1183, -1130.5 falling south | Two Commons photographs taken inside, solved together for the parapet: west end x 1174.0 +- 1.2, z -1129.5 to -1123.4. The GTFS point is at the **top**, not the bottom as A6 says. Three machines follow from the width of 6.1 m; the back walls of the hall are not seen in any photo and are left plain |
| Mount Vernon Square | The well falls **north** from about 1126.8, -1751.8 | 2018 laser through the glass roof: steps at x 1124 to 1129 on a 31 degree plane, 20.7 m high at z -1764 and 23.84 at -1759; GTFS 1126.9, -1751.1. This contradicts the direction taken from OSM in A6. The glass rotunda itself is still missing and the door is still in the 7th Street wall |
| Federal Triangle | Top 544.3, -483 (6.5 m before) | OSM |
| L'Enfant D Street | Top 1246.4, 544.0 (4.1 m before) | OSM |
| Union Station front | Top 2433, -897, falling south; before it fell east | GTFS point as the top, OSM point as the other end, photographs `Union Station DC td 23` and `td 24` for the direction |
| Union Station First Street south | Doorway at 2427.4, -987.7 (14 m before) | GTFS 2428.2, -987.7; wall line from the 2018 laser |
| Smithsonian Independence | Pit 577.55, 236.0, clear of the Agriculture wall, which now stands at z 241.3 | 163 laser pulses on the steps |
| Federal Center SW | The Museum of the Bible no longer covers the doorway: its east wall is straight, x 1719.4 | 2025 aerial, laser ground |
| Judiciary north | A second, solid well from the Law Enforcement Memorial model removed from the pit | aerial, laser |
| Metro Center 13th, Farragut North L Street (both), Federal Center SW | Shelter, cafe tables, planters, railings out of the openings | The shelter: no roof there in the 2018 laser, the other one 9 m north is there |

`test/metro_entrances.test.mjs` checks all entrances for walls, models, furniture, trees and ground.

**Short answer.** The pits, the pylon and the list of canopied stations are mostly right. What a daily rider will notice first:

1. Trees grow up through six of the canopies.
2. The canopies are made of round pipes. The real ones are flat steel bars on two deep side girders, held by fat tapered struts.
3. The canopies are too short, some are too narrow, and most sit 1 to 3.5 m from the true place. LiDAR gives the exact figures (table A3).
4. Every entrance inside a building is the same stone doorway. In reality nearly all are open wells under an arcade, a rotunda or a vault.
5. Several of those are on the wrong wall, up to 60 m off.

## Conventions

- World: x east, z south, y up, metres. Entrance frame as in the code: origin at the middle of the top edge, **+z towards the approaching rider, +x to the rider's right**, descent towards -z. "Left" and "right" are always the rider's, walking in.
- `#n` = index in `metro_entrances.json`.
- **[L]** LiDAR surface minus ground (`raw/ras/dsm.tif`, `dtm.tif`, 0.5 m grid): about 0.3 m. **[O]** 2025 aerial: about 0.5 m. **[G]** Metro's station feed (`raw/wmata-rail.zip`): which entrances exist, stairs, points good to about 5 m. **[M]** OpenStreetMap (`raw/osm/highways.json`): about 2 m. **[P]** scaled from a photo: about 10 %. **[E]** estimate from a photo: about 20 %.
- Hex values are medians of small patches. Phones pick their own white balance, so read them as plus or minus 10 % and trust relations (darker than, browner than) more.

### Photo key

Commons titles are given so the pictures can be fetched again with `tools/photos.py`.

| Key | Photo | Year |
|---|---|---|
| P1 | "Entrance to L'Enfant Plaza station -01- (50066962127).jpg" and "-02- (50066962107).png": whole canopy, three-quarter front | Jul 2004 |
| P2 | "National Guard outside L'Enfant Plaza.jpg": struts, girder, lamps, wall, close up | 5 Oct 2025 |
| P3 | "L'Enfant Plaza Station Pylon.jpg" | 29 Jan 2021 |
| P4 | "L'Enfant Plaza headhouse on Maryland Avenue, July 2009.jpg": from across the street | 2009 |
| P5 | "L'Enfant Plaza station with guardsmen, August 2025.jpg": D Street, trial pylon | Aug 2025 |
| P6 | "L'Enfant Plaza Metro station - south exit Constitution Center - 2010-09-07.jpg" | 2010 |
| P7 | "Eastern Market Metro.jpg": canopy, square front view | 27 Dec 2014 |
| P8 | "Navy Yard Metro entrance.jpg": canopy side view | Aug, about 2008-10 |
| P9 | "Navy Yard-Ballpark 01.jpg": Half Street hall | 26 Jul 2019 |
| P10 | "Smithsonian Metro 2026a.jpg": Mall entrance from the front | 21 Nov 2026 |
| P11 | "Entrance to Smithsonian Station, Washington, DC (1).jpg": down the Mall pit | 5 Jun 2022 |
| P12 | "Looking WNW - 12th St SW and Independence Ave SW - Washington DC.jpg" | 25 May 2014 |
| P13 | "Old Patent Office Building 2023.jpg": Gallery Place 9th and G from above | 25 Apr 2023 |
| P14 | "Gallery Place-Chinatown station entrance pylon (50069965913).png" | 2004 |
| P15 | "Gallery Place - Chinatown Metro entrance.jpg": rotunda ceiling, night | 27 Jan, year not given |
| P16 | "Gallery place metro 7th st.jpg": 7th and F, night | 20 Jan 2006 |
| P17 | "Metro Center (WMATA station).JPG": 12th and F arcade and pylon | 15 Jul 2012 |
| P18 | "Metro Center pylon.jpg" | 10 May 2008 |
| P19 | "Farragut West DC Metro td (2018-04-29) 001 to 007.jpg": 18th and I | 29 Apr 2018 |
| P20 | "National Guard outside Farragut West Station.jpg": 18th and I arcade and elevator | 2 Oct 2025 |
| P21 | "Farragut North L Street Entrance 01/02.jpg", "... & Washington Square Entrance 01.jpg": night | 12 Feb 2020 |
| P22 | "K St Connecticut Av DC td (2018-04-27) 02.jpg"; "National Guard at Farragut North, 15 Nov 2025.jpg" | 2018, 2025 |
| P23 | "McPherson Square pylon.jpg"; "McPherson square station entrance pylon (52675929489).png"; "Escalators at McPherson Square, Vermont Avenue entrance (52676074630).png" | 2008, 2003, 2003 |
| P24 | "Entrance to Capitol South station (50658909433).png": down the pit | 1 May 2010 |
| P25 | "Union Station DC td 21, 23, 24 - Metro.jpg"; "Washington Union Station Metro 2026.jpg" | 27 Apr 2018, 9 Jun 2026 |
| P26 | "Federal Triangle pylon.jpg"; "Federal Triange pylon night.jpg" | undated, before Silver Line |
| P27 | "Waterfront (WMATA station).JPG"; "Waterfront-seu.jpg" | 15 Jul 2012; Apr, year not given |
| P28 | "Escalators in the Mount Vernon Square station.jpg"; "Metro Elevator (Washington, DC) (5460481692).jpg" | 2017; 2011 |
| P29 | "Dupont Circle station Q Street entrance.jpg"; "Uncovered Dupont Circle station entrance pylon.jpg" | undated, before the Q Street canopy |
| P30 | "Archives-Navy Memorial Station Escalator.jpg" | 5 Jun 2022 |
| P31 | "U-Street Station Exterior 03.jpg": elevator door, 13th St | 1 Sep 2017 |
| P32 | On disk: `refs/ent/c/*.jpg` (far, fog, dqs, jud, arc, len, ust, gal, eas, mc1) and `refs/ent/*_p*.jpg` | various |

---

# A. Truth tables

## A1. The pylon

| Part | Truth | Source |
|---|---|---|
| Shaft | Square, **0.50 m wide, 4.1 m tall** (measured 4.13), four identical faces | P10, P14 |
| Body colour | Near-black brown. Overcast: `#25262b`; sun: `#43464d` with sky reflection; 2025 repainted: `#44433f`. Albedo to use: **`#231e1b`**. Satin, faint vertical streaks | P10, P3, P5 |
| Corners | A **visible vertical seam 8 to 12 mm wide** at each corner from top to foot, with the plates standing slightly proud | P14, P18, P29 |
| Horizontal seams | One between the M box and the stripe band; one about **1.3 m above ground**, where the plain foot panel starts | P10, P3 |
| Foot | Blue-green to pale streaks on the lowest 0.4 m (`#3c4a57` on `#34353a`) | P3 |
| Base | Flush round concrete disc, **1.2 m across**, `#ceced2` in sun, split in three or four segments. Missing where the walk was relaid (Federal Triangle, Farragut North K Street) | P3, P22, P26 |
| Top | Flat thin cap. Smithsonian Mall only: a grey floodlight cluster and a round globe camera, 0.25 m high | P10 |
| M box | Top **0.53 m**. White bold M about 0.40 m high by 0.36 m wide, on black. By day flat white `#f2f2f4`, older ones greyed to `#c3c6ca` or yellowed. By night it glows cool white, lamp inside | P10, P14, P21, P29 |
| Stripe band | Directly under the M box, all round, enamel, see below | |
| Name | White Helvetica Medium/Bold, upper and lower case, **read from top down, letter tops to the right**, in the right-hand 40 % of each face. Starts 0.03 to 0.10 m under the stripes. Cap height about 0.13 to 0.18 m. One line normally | P3, P10 |
| Name plate | Slightly browner rectangle behind the name, `#3c3226` to `#564846` in sun. Barely visible in shade | P3, P32 |
| Small decals | Left half of two faces, 1.5 to 2.0 m above ground: white wheelchair and elevator symbols 0.10 m, three or four lines of tiny white text (accessible entrance, line names) | P3, P10, P17, P23 |

**Stripes.** Each stripe is about **0.08 to 0.09 m**, so the band grows with the number of lines. A single line is a little thicker, **0.14 m**.

| Lines | Band height | Example |
|---|---|---|
| 1 | 0.14 | Dupont, Farragut North, Union, Waterfront |
| 2 | 0.12 to 0.18 | U Street, Archives, older Orange/Blue pylons |
| 3 | 0.25 to 0.28 | Smithsonian 0.28, Gallery Place 0.25 |
| 5 | 0.40 | L'Enfant Plaza |

**Stripe order, top to bottom, as photographed**

| Station | Order | Year | Ours (top to bottom) |
|---|---|---|---|
| Smithsonian (both) | orange, blue, silver | 2026, 2014 | orange, silver, blue |
| Foggy Bottom, Farragut West, McPherson, Eastern Market, Capitol South | orange, blue, then silver (silver confirmed only at Smithsonian) | 2003-14 | orange, silver, blue |
| Federal Triangle | **blue, orange** on top of each other in that order; silver position not confirmed | before 2014 | orange, silver, blue |
| Metro Center | red, orange, blue; silver position not seen | 2008-12 | red, orange, silver, blue |
| Gallery Place | red, yellow, green | 2004 | same, correct |
| Archives | yellow, green | 2010s | same, correct |
| U Street, Shaw | **green, yellow** | 2004-10s | yellow, green |
| L'Enfant, Maryland Ave | **silver, orange, blue, yellow, green** | 2021 | orange, silver, blue, yellow, green |
| L'Enfant, D Street | **green, yellow, blue, orange, silver** | Aug 2025 | orange, silver, blue, yellow, green |
| Dupont, Farragut North, Judiciary, Union | red | | correct |
| Waterfront, Navy Yard | green | | correct |

Stripe colours to use (new enamel, before weathering): red `#b5202e`, orange `#e07a2c`, blue `#2b8fd0`, silver `#9fb0ba`, yellow `#f2d23a`, green `#2f9b57`. In flat light at Smithsonian they read `#cf7c4e`, `#3aaaea`, `#809fb4`. Old blue fades to almost white (Capitol South, Metro Center): `#c5dcee`.

**Exact words**

| Station | Text (| = second line, to the left of the first) |
|---|---|
| Smithsonian Mall | `Smithsonian | National Mall` (no "Station"; second line smaller, about 70 %) |
| Archives | `Archives-Navy Mem'l- | Penn Quarter Station` |
| U Street | `U St/African-Amer Civil War | Memorial/Cardozo Station` |
| Waterfront | `Waterfront-SEU Station` in 2012; the station name is now Waterfront, so keep `Waterfront Station` |
| Navy Yard | `Navy Yard Station` about 2009; now Navy Yard-Ballpark, exact current pylon text not photographed |
| Union Station | `Union Station` (one line, not repeated "Station Station") |
| L'Enfant D Street | `L'Enfant Plaza` without "Station", plus on the next face five 0.11 m letter discs GR, YL, BL, OR, SV in a column and a white-framed box: small "Entrance", big `B` |
| All others | station name + `Station` |

**Future state.** Metro's June 2026 sign programme drops the stripes: brown shaft, M, name in white and second name in grey on one face, letter discs and an entrance box on the next. It starts at L'Enfant Plaza in autumn 2026 and takes about five years. Keep stripes everywhere. Only the D Street pylon has a photographed change.

## A2. The glass canopy (one design, used since 2003)

Shape from LiDAR, structure from P1, P2, P4, P7, P8, P13.

| Part | Truth |
|---|---|
| Plan | Rounded rectangle: the front edge bows out about 1.3 m in the middle, the back edge bows about 1 m |
| Section | Shallow arch across. Crown height at the front **5.4 to 6.0 m**, middle 5.0 to 5.6, back **4.0 to 4.4** [L]. Side edges 0.8 to 1.3 m lower than the crown, front and back alike [L] |
| Side view | A long smooth curve, highest just behind the front lip, falling to the back. Never a straight slope |
| **Cross ribs** | Every 1.6 to 1.8 m, arched. **Flat rectangular bars, about 0.06 wide by 0.16 to 0.20 m deep**, standing on edge |
| **Long ribs** | 8 to 10 across the width, same depth, cut between the cross ribs. The result is a deep egg-crate, so seen at an angle the steel hides much of the glass |
| **Two side girders** | One box beam each side, **0.35 m deep by about 0.12 m wide**, running the full length **about one fifth of the width in from the glass edge**, curved with the roof. Front ends stick out in a **rounded nose** just short of the lip. Visible bolts and small round covers |
| Glass edge | A slim flat channel 0.15 m high all round, light grey, faceted at each pane |
| Glass | Clear laminated, very slightly green, faint dirt. From below the sky shows through (`#e3e4d1` against sky). From above grey-green: `#6b767a` cloudy, `#9db1b0` sunny |
| **Struts** | Stainless tubes, **thick and tapered like a cigar: about 0.20 to 0.25 m in the middle, 0.12 m at the ends** [P, from a standing person beside them in P2]. They end in a **forked plate with a pin**. They lean in the plane of the girder and slightly inwards |
| Strut layout, each side | Two V pairs standing on the wall. Seen from the side: `\/ \/`, so it reads as a W. At the front one more long strut runs forward to the girder nose |
| Rear wall | A V of two thinner struts (about 0.15 m) rises from the middle of the rear wall to the last cross rib |
| Strut foot | Stainless shoe on a **granite block 0.7 by 0.5 by 0.12 m** on top of the wall |
| Steel finish | Satin stainless, weathered. Sun `#d9cbc0`, shade `#6f7473`, warm underside `#5d594e` to `#695b47`. Albedo **`#9a978f`**, metal .9, rough .42. It is **browner and darker than ours** |
| Lamps | Small cylinder spots 0.08 by 0.15 m on the **outer face of each side girder, one about every 2 m**, warm white, on by day too. None on the ribs |
| At night | The spots light the wall top and the ribs from below; the glass goes black. No glow in the glass |
| Smithsonian Independence Ave | A smaller version, squeezed against the south building |

## A3. Canopy positions from LiDAR

Entrance frame. `front` = metres of canopy ahead of our top edge; `cx` = canopy axis to the rider's right of our axis. World centre is given so it can be placed directly.

| # | Entrance | Ours `can` [front, length, width] | **True front, length, width** | **cx** | World centre x, z | Crown front / middle / back |
|---|---|---|---|---|---|---|
| 0 | Foggy Bottom | 3.4, 19.5, 11.2 | **5.0, 21.0, 11.5** | -0.8 | -1319.3, -1263.9 | 5.9 / 5.6 / 4.4 |
| 3 | Dupont South | 2.7, 18.6, 9.4 | **4.2, 19.0, 7.8** | +0.9 | -700.2, -2126.7 | 5.4 / 5.2 / 4.3 |
| 5 | Gallery 9th and G | 3.0, 18.8, 10.2 | **7.0, 22.8, 8.5** | -0.5 | 995.7, -955.6 | 5.6 / 5.4 / 4.2 |
| 8 | Eastern Market | 3.0, 18.4, 8.4 | **5.5, 23.2, 12.5** | -1.0 | 3420.1, 584.2 | 6.2 / 6.0 / 4.5 |
| 10 | U St 13th | 3.0, 20.0, 7.7 | **3.5, 20.8, 7.5** | +0.2 | 532.6, -3034.3 | 5.4 / 5.0 / 3.8 |
| 11 | Waterfront | 3.0, 18.4, 8.4 | **1.0, 19.5, 10.8** | +1.6 | 1533.9, 1391.8 | 5.4 / 5.3 / 4.3 |
| 12 | Navy Yard NJ Ave | 3.0, 17.4, 8.4 | **4.3, 20.4, 10.5** | +0.3 | 2667.1, 1424.2 | 5.8 / 5.4 / 4.4 |
| 13 | Metro Center 12th and G | 3.2, 20.2, 9.2 | **6.0, 22.5, 8.8** | -0.4 | 636.8, -1005.5 | 6.0 / 5.5 / about 4.3 |
| 14 | Judiciary South | 3.4, 19.5, 10.4 | **6.2, 18.9, 11.2** | -0.7 | 1670.3, -641.6 | 5.5 / 5.2 / 4.2 |
| 16 | Shaw S St | 3.0, 17.8, 8.4 | **1.0, 20.5, 8.5** | +1.25 | 1175.8, -2773.7 | 5.5 / 5.1 / 4.0 |
| 17 | Shaw R St | 3.0, 17.4, 8.4 | **4.2, 20.8, 8.2** | +1.4 | 1096.7, -2583.6 | 5.5 / 5.1 / 4.0 |
| 18 | Smithsonian Independence | 2.6, 16.0, 8.0 | **1.8, 13.4, about 7.8** | -0.9 | 579.9, 237.1 | 4.9 / 4.6 / 4.1 |
| 19 | L'Enfant Maryland Ave | 3.4, 20.0, 11.4 | **4.8, 23.5, 11.8** | -1.6 | 1186.5, 362.6 | 5.8 / 5.5 / 4.0 |

How to use it: a canopy normally reaches 4 to 6 m past the edge and is centred on the pit. So:

- Where `front` is only 1.0 (Waterfront, Shaw S Street), **move the pit about 3.5 m along the descent** as well, then set `front` to about 4.5.
- Where `cx` is not 0, move the pit sideways by `cx`, not just the roof. The escalator lines in OpenStreetMap fit our present axis at #0, #3, #5 and #8, so there move the roof only.
- Weakest figures: width at #0 (tree and hospital roof touch it), width at #18 (touches the building), rear at #13 (tree).

## A4. Escalators at the entrance

| Part | Truth | Source |
|---|---|---|
| Steps | Dark ridged metal, black-brown with grey ridges; **yellow line on the front edge and both sides** | P11, P24 |
| Balustrade | **Solid brushed stainless**, no glass. Panel joints every 1.2 to 1.5 m. Slight waviness in reflections | P11, P24, P32 |
| Handrail | Black rubber, on a pale steel or white bead | P24 |
| Newel, old machines | Black drum with stainless edge, tall as the handrail (0.95 m); one white and one amber or green lamp low on the end | P1, P7, P25 |
| Newel, **new machines (Smithsonian Mall 2026)** | **Stainless drum end**, not black; small green or red lit symbol at the top left | P10 |
| Decks between machines | Brushed stainless, 0.9 to 1.6 m wide, bowed joints; with studs. Two patterns: small black square studs in two rows (Foggy Bottom, L'Enfant, Archives), or **one row of round steel pucks 0.10 m across down the middle** (Capitol South) | P24, P30, P32 |
| Very wide deck | Judiciary north: about 3.6 m, studs in rows of five | P32 jud1 |
| Landing plate | Dark ribbed steel, about 1.1 m wide by 2.0 to 2.4 m long, in front of each machine, flush | P25, P1 |
| Folding gates | **Yellow accordion barriers, 1.05 m high, folded against the wall** beside the outer newel. At nearly every entrance | P1, P7, P10, P19, P25 |
| Light in the well | White strip lamps low on the balustrade in the older ones, bluish LED in the newer; the bottom glows orange from the red tiles | P19, P28, P32 |

## A5. Walls, letters, paving, elevator

| Part | Truth | Source |
|---|---|---|
| Parapet top above the walk | **1.05 to 1.2 m** [L]. Smithsonian Mall's sides stand 1.6 to 1.7 above the lower lawn [L] | |
| Parapet thickness | **0.6 to 0.7 m** at canopied stations (it carries the struts); 0.5 to 0.6 at open ones. Top is flat inside, **chamfered or sloped outside**, one stone 1.2 to 1.5 m long at a time | P2, P27, aerial |
| Material, canopied stations | Speckled grey granite, honed. Sun `#b5b3ac`, shade `#5b5d69` to `#4c5769`. Albedo `#a5a49f` | P2, P13 |
| Material, open pits | Smooth pale concrete with 2.4 to 2.6 m panels and a joint 0.25 m below the top: Capitol South, Judiciary north, Archives. `#a9a8a2`, rain streaks | P24, P30, P32 |
| Front ends of the walls | **Turned back square or splayed 45 degrees**, 0.9 to 1.5 m, forming a pocket where the yellow gate stands. Not round posts | P1, P7 |
| Station name on the wall | Separate black or dark bronze letters, Helvetica Medium, **0.15 to 0.18 m high**, small and centred, 0.1 to 0.3 m above the mouth of the tunnel | P11, P19, P24 |
| Welcome wall | `WELCOME TO WASHINGTON METRO` on an arc, round bronze-and-black Metro seal about 0.9 m under it, station name below. Known at **Metro Center 12th and G and Gallery Place 7th and H** | `refs/ent/mc_*`, gal |
| Tunnel mouth | Flat ceiling, corners cut (Smithsonian, Farragut); **wide oval** (Capitol South, Dupont both, Judiciary) | P11, P24 |
| Paving L'Enfant Maryland | Large grey-green stone slabs in random courses `#7d817c` to `#a29f8a`; outside them a chequer of pale and gravel squares | P1, P2 |
| Paving Farragut | Large pale exposed-aggregate slabs, laid at 45 degrees, `#bdbfbe` | P20, P22 |
| Paving Mall | Tan gravel `#b8b0a9`, with a pale concrete apron 6 m deep before the machines | P10 |
| Elevator house | Box about 2.7 wide by 2.4 deep by 4.2 m high, **vertical-ribbed black-bronze metal** `#3c3f43`, granite kerb 0.2 m. Two large glass panes one above the other with a 0.2 m bar between. Brown band 0.45 m at 2.6 m height, white text: `Farragut West Station` / `Elevator to Mezzanine` + wheelchair and elevator discs | P20, P28 |
| Elevator in a building | U Street 13th: a brown door in a brick bay with a `Metro` + M plate above | P31 |
| Newspaper boxes | In 2009 long rows of 10 to 25 boxes along the outside of the wall; in 2025 only two or three (blue, orange) | P2, P4, P8 |

---

# A6. The entrances one by one

"Pylon" gives the place in the entrance frame where a photo shows it. **[E]** there means about 2 m.

## Metro Center

Metro lists only four: **A 12th and G, B 11th and G, C 12th and F, D 13th and G**, plus the elevator at 12th and G [G].

- **12th and G, #13.** Canopy, open plaza on the northeast corner. Rider walks north from G Street. Left to right: **stair, escalator down, escalator up** (stair in [G]: 60 steps). Granite parapet, splayed inner corners. Rear wall is the **welcome wall**; a V strut rises from the middle of it. Pylon at the 12th Street kerb, to the left. Big beige office block on the right, street trees **outside** the canopy. Position good; canopy see A3.
- **13th and G, #38 (southeast corner).** Under the ground floor of the corner building. Pylon at the 13th or G kerb beside a grey stone wall with a white lattice window and green marble neighbour (P18). Walk: grey slabs, granite kerb. [G] point 509.2, -946.0: 6 m inside our doorway, so the escalators are inside the corner.
- **11th and G, #37 (southeast corner).** Inside the building corner. [G] 733.7, -951.4; ours is at the wall 6 m west. Position good. No photo of the front.
- **12th and F, #41.** Under **Columbia Square's two-storey arcade**: square pink-granite piers about 1.1 m wide, 5.5 m apart, blue-grey granite band low on each pier, pink `#a08d86` in shade `#786c68`. The well lies back in the arcade behind a grey granite parapet. Pylon at the F Street kerb line by the tree boxes. Position good.
- **#24, #34, #35 do not exist in Metro's list.** They come from a 2015 city data set.

## Gallery Place-Chinatown

- **7th and H, #6 (entrance C).** Open well **under the round Chinatown rotunda** at the southeast corner. The rotunda is centred at about **1175.6, -1125.3**, ring radius 7.6 m [O]. Its ceiling is a round pale plaster medallion of concentric coffers with small lamps, on dark red columns with green and gold brackets, open to both streets. The well has a plain pale parapet about 1.0 m. Rear wall is the welcome wall. Red brick paving. Pylon at the 7th/H kerb with the Friendship Arch behind it. [G] point 1187.7, -1125.4 is at the top of the run (corrected 30 December).
- **7th and F, #39 (entrance A).** Under the arena's **deep dark metal canopy with a coffered underside about 6 m up**, on square stone-panelled columns 1.5 m wide, warm light at night, brick walk. Pylon at the 7th Street kerb. Has a **stair** [G: 64 steps]. Real point 1173 to 1176, -890 to -895: the **7th Street side** of the corner, 10 to 15 m from ours.
- **9th and G, #5 (entrance B).** Canopy along the west wall of the museum. Rider walks north from the F Street end; three escalators. Canopy front is 7 m ahead of our edge. Grey granite parapet, dark grey paving with lighter granite bands. **Pylon stands behind the canopy, at the 9th and G corner** beside the museum's driveway: about 991, -976 [E]. Ours is at the front.

## Farragut North

- **Connecticut and L northeast, #27.** Under the arcade of a tan stone building (LA Fitness, CVS): big square stone piers on a wider base. White ceiling, bright. The escalators run **along Connecticut Avenue**, top -396.7, -1600.2 falling NNW to -400.1, -1608.3 [M]. Pylon at the L Street kerb.
- **Connecticut and L southwest, #28.** Washington Square. Pylon near the corner; next to it a slim gateway sign `WASHINGTON SQUARE 1050`. Polished stone pier, glass atrium beside. Escalators run **along Connecticut**, top -431.4, -1560.9 falling SSE to -427.5, -1549.8 [M].
- **Connecticut and K, #29.** Ground floor of the corner building is cut back; the well is open under it. **Folded steel gate in the opening** (P22, 2025). Smooth concrete walls below, `Farragut North Station` in black letters, green glass art at the foot. Falls NNW: top -336.9, -1476.5 to -341.9, -1487.8 [M]. Pylon stands **out at the corner kerb of K Street**, with a blue wayfinding post 3 m to its left.

## Farragut West

- **18th and I, #30.** Best documented. Open well **under International Square's overhang**: flat pale soffit about 6.5 m up with small round downlights, **round pale concrete columns 1.1 m across**. Grey granite wall about 1.0 m with a **black picket rail 1.1 m high on top**, with a bowed end. **Three escalators**, two wide dark decks. Wall letters `Farragut West Station`. Ribbed black elevator house at the kerb side. Large pale slabs at 45 degrees. Runs north to south: top -579.9, -1334.8 falling to -579.9, -1327.8 [M]; [G] -583.1, -1348.2.
- **17th and I, #31.** At the corner under the building. Low speckled granite wall with a rounded end, black steel bar gate. Falls **west**: top -342.7, -1299.4 to -347.6, -1299.4 [M]. Ours faces north.

## McPherson Square

- **Vermont and I, #32.** **Three escalators** with two wide studded decks, concrete walls, white ceiling with cylinder downlights (P23, 2003). Pylon at the corner kerb of Vermont Avenue with the park across the street.
- **14th and I, #33.** Inside the ground floor on 14th Street. [G] 262.0, -1266.3, ours is 7 m east at the wall: good. Pylon at a street corner with granite kerb, round base; pale stone office behind with black window bands.

## Dupont Circle

- **Q Street, #4.** Round well with planted slopes. Three escalators, two very wide brown-grey steel decks. **Since August 2022 a glass ellipse 29.6 by 25.0 m** (97 by 82 ft; Metro), 13 modules, more than 200 panes. LiDAR is consistent with that. **Centre about -813.5, -2381 (ours is right); long axis points 27 degrees south of east, along the descent.** Height above the walk: **8.1 m over the street end, 7.7 in the middle, 5.0 at the far end**; across, 7.9 at the axis falling to 5.3 at the sides. So it is **tilted, high end towards the rider at the street**. Our disc is a circle of radius 13.4.
- **19th Street, #3.** Canopy in the walk beside a tall stone bank building. Three escalators, oval tunnel mouth. Pylon **not at the opening**: at the circle-side corner, 25 to 30 m north of the canopy. Red brick around the pylon.

## Foggy Bottom-GWU, #0

Plaza off 23rd Street, facing east. Canopy hard against the curved white hospital canopy on the north. Left to right: **stair, three escalators** [G: 60 steps]. Granite walls. A few newspaper boxes. Pylon near the 23rd Street walk, front right. Position good. Canopy see A3; **no tree inside**.

## Smithsonian

- **Mall, #1.** Open pit, no canopy, no plan for one found. Left to right: **stair, then three escalators**; new machines have stainless newel ends. Dense hedge 1.5 to 1.7 m high on three sides (`#202f2d` in overcast), black chain fence, two black bins. Wall: tiny `CARMEN E. TURNER` lines above, `Smithsonian Station` below. **Navy banner across the rear parapet** `Welcome to America's Metro System` with flag and M (seen Nov 2026, middle letters hidden by the pylon). Small brown sign post 2.0 m high at the right. Two grey camera poles 4 m. Pylon turned 45 degrees, 7 m in front, a little left of centre. Ticket booth and A-boards on the gravel. Washington Monument behind it.
- **Independence Avenue, #18.** Small canopy under the shadow of the south building. **Pylon out at the corner kerb of 12th and Independence**, with the stone arch of the Agriculture building across Independence Avenue as backdrop (P12). Ours stands beside the pit.

## Archives, #2

Open pit in 2025. **Four escalators, no stair** [G]. High smooth walls. Pit centre is about **1.3 m south** of ours; inner width about 8.4, outer about 10 m; rear wall 12.8 to 13.8 m from the edge [L, O]. Lawn bed with chain rail to the north, brick plaza, Navy Memorial. **Pylon at the 7th Street kerb near Pennsylvania Avenue, about 40 m from the pit.** A canopy is under construction from 21 September 2026 to summer 2027.

## L'Enfant Plaza

- **7th and Maryland, #19 (A).** Canopy, three escalators, two decks. Glass office block `600` behind, fountain plaza. Pylon front right, about 6 m ahead of the edge (P1, 2004; side is medium confidence). Ours is on the left.
- **D Street, #20 (B).** Foot of **Constitution Center**: wide steps rising from the D Street walk between low walls to a **dark loggia with rough pale stone piers**, plain grey metal panels above, black letters `CONSTITUTION CENTER`. The escalators are inside, about 12 m back: [M] 1246, 544, [G] 1246.7, 556.9. Pylon at the kerb left of the steps, a Washington globe lamp beside it, three newspaper boxes.
- **9th and D, #21 (C).** [G] 1014.4, 561.2; [M] 1017.0, 573.5, with a long flight of steps at x 1016, z 525 to 577. **Our entry was moved today to 1029.0, 501.35, about 60 m north of the real one.** No photo of the front found.

## Federal Triangle, #42

In the **limestone passage through the curved wing** on the west side of 12th Street, reached from 12th Street and from the plaza behind. Vaulted, dim, warm grey limestone with pilasters. Two escalators far apart. Top 544.3, -483 falling **east** to 556.4, -483 [M]; [G] 541.0, -481.4. Pylon inside the passage by the wall (night photo), and one on the 12th Street kerb walk, tan aggregate paving, white planters. Ours faces east at 562.8 and falls west.

## Union Station

- **Station front, #40.** Inside the **open west loggia**: huge arches, white granite, coffered barrel vault, bronze bracket lamps with globes. A rectangular well with a **plain granite parapet about 1.0 m on three sides**. **Two escalators, one at each side, with about 5 m of wall between them.** They face away from Massachusetts Avenue traffic: walking down you look south towards the plaza. Dark granite floor slabs. At the bottom end wall a bronze `M metro` plaque, no station name. Pylon stands free in the loggia, one red stripe, `Union Station`. Real point 2425, -881 [M] to 2433, -897 [G].
- **First Street south, #36.** [G] 2428.2, -987.7, ours 14 m north. Raw concrete, four flags hanging above (2003).

## Judiciary Square

- **4th and D, #14.** Canopy since September 2021, **with a new stair on the left**: Metro's project page names it and [M] has steps 3.1 m left of our axis. So lanes are **stair, three escalators**, and the pit is about 7.5 m wide, not 6. The Metro feed still lists escalators only. North of it, against the canopy's back, is the flat coffered roof of the arcade (about 5.5 m).
- **Building Museum, #15.** Open pit in the memorial plaza. Two escalators at the outer sides, one 3.6 m studded deck between. Smooth walls, very high at the bottom. From below: sky and the red-brick pediment. Rear wall at **-21.5 m** [L]; wall centre lines 9.0 m apart [L]. A canopy and stair are planned from summer 2027.

## Capitol South, #7

Open pit in 2025, pale concrete. **A stair on the left, then three escalators.** [G] lists 66 steps; the escalators sit 0.9 m right of our axis [M]; the 2010 photo shows a third machine on the right and the middle of the rear wall in line with the first deck. The stair side is therefore well supported but not photographed. Rear wall splayed 45 degrees, **wide low oval mouth**, `Capitol South Station` in small letters above it. Outer width about 10 m, pale apron 5.5 m long before the machines [O]. Row houses across the lot. **Canopy under construction 17 August 2026 to spring 2027.**

## Eastern Market, #8

Free-standing canopy in the park, **the widest canopy of all: 23.2 by 12.5 m**. Two escalators set wide in ours; a third is possible, see D; **wall about 7 m apart outside**. Granite wall ends turned square. Pale slab apron in tan-red brick. Pylon front right, about 5.5 m right of the axis and level with the front lip. Black ribbed elevator house to the left rear.

## U Street

- **13th, #10.** Canopy squeezed against a brick office building on the south. Two escalators. Newspaper boxes. Elevator door in the building's 13th Street end.
- **10th, #9.** Two escalators, granite walls with coping about 1.5 m wide at the front. Beside the African American Civil War Memorial. Pylon in the planting bed by the memorial wall. Pinkish patterned paving. **Metro scheduled a canopy here from 17 November 2025 to fall 2026.** The aerial still shows it open.

## Mount Vernon Square, #26

At the **southwest corner of 7th and M**, in the Convention Center. **A half-round glass rotunda**: centre about **1132, -1771**, radius 7.3 m inside, with an outer half-ring canopy of radius 9.4 m facing north to M Street. Glazed roofs run south from it to z -1754 [O]. The escalators are inside: [M] 1130, -1761, [G] 1126.9, -1751.1. **Stair on the right going down, two escalators on the left** (P28 seen from below: stair at the left). White tile ceiling, bluish LED on the machines. Ribbed elevator house in brick surroundings across M Street.

## Navy Yard-Ballpark

- **Half Street, #22.** **Not a doorway with escalators. It is the station hall itself at street level**: about 10 m of opening on Half Street with a roll-down gate, full-height windows beside it, concrete walls, white tile ceiling 3.6 m, **red hexagon tile and a row of about eleven black fare gates visible from the walk**, sign `Nationals Ballpark` / `M Street` hanging inside. Real point 2422.6, 1490.3, west face of the block at about x 2426. Ours is on the M Street wall, 35 m away.
- **New Jersey Avenue, #12.** Canopy at the northwest corner; two escalators. **Pylon at the street corner itself**, about 12 m from the canopy front [E]. Brown brick planter wall on the park side.

## Waterfront, #11

Canopy at the southwest corner of 4th and M; two escalators, rider walks south. Granite wall with sloped top. Pylon at the 4th and M kerb beside the canopy; exact spot [E]. Newspaper boxes along the wall.

## Shaw-Howard U

- **7th and S, #16.** Canopy beside the tall new building on the east. Two escalators, rider walks south. See A3: whole thing about 3.5 m further south.
- **8th and R, #17.** Canopy on a pale concrete plaza with a parking lot behind to the north. Two escalators, rider walks east. Canopy 1.4 m further south.

---

# B. Differences in our model, most noticeable first

| # | Difference | Correction |
|---|---|---|
| 1 | **Trees grow through six canopies.** The tree finder took the glass roofs for crowns | Delete the trees at: **-1318.4, -1263.2** (Foggy); **-700.3, -2118.3** (Dupont South); **995.5, -955.3** (Gallery 9th/G); **638.3, -1004.7** (Metro Center); **1669.0, -633.1** (Judiciary South); **579.6, 236.3** (Smithsonian Independence). Then drop any tree whose trunk lies inside a canopy rectangle of table A3 plus 0.5 m |
| 2 | **Canopy steel is round pipe** (r .042 to .115), bluish grey `#b7bcbd` | Flat bars .06 by .18 on edge for all ribs. Add two box girders .12 by .35 at u = plus and minus .6 with rounded front noses. Slim .15 edge channel instead of the fat edge tube. Colour `#9a978f` |
| 3 | **Struts are thin even rods to the glass edge** | Tapered: r .06 at the ends, .11 in the middle, fork plates, granite block under each foot. End them on the girder (u = .6), not the edge (.9). Two V pairs a side, one long front strut. Add the V on the rear wall |
| 3b | **Side edges hang too low**: ours drop 1.45 to 1.75 m below the crown | 0.8 to 1.3 m at the front, 0.7 to 1.3 at the back [L]. Use about 1.0 |
| 4 | **Canopies too short, off centre, some too narrow** | Table A3. Worst: Eastern Market 5 m short and 4 m narrow; Gallery 9th/G, Navy Yard, L'Enfant, Shaw R 3 to 4 m short; Waterfront and Shaw S Street pits 3.5 m off |
| 5 | **All building entrances are one 4.6 m stone doorway with escalators behind the wall** | Replace by an open-well type: columns, flat soffit 5 to 6.5 m up, granite parapet 1.0 m on three sides, optional picket rail, escalators in the open. Then set columns, ceiling and material per station from A6. First: Farragut West 18th, Metro Center 12th/F, Gallery 7th/F, Farragut North K |
| 6 | **Mount Vernon Square is a door in the 7th Street wall** | Glass half-rotunda at the 7th/M corner, entered from M Street |
| 7 | **Navy Yard Half Street on the wrong street, 35 m off** | Opening at 2426, 1490 facing west; street-level hall with gates in view, no escalator at the door |
| 8 | **L'Enfant 9th and D moved 60 m to the north** | Put it back near 1016, 565; earlier value 1011.64, 560.11 was good |
| 9 | **Stripe band always .133 m, one fixed order** | Height .085 per line (.14 for one). Order per station from A1: at least orange-blue-silver, green-yellow at U Street and Shaw, silver first at L'Enfant Maryland |
| 10 | **Federal Triangle reversed, 20 m off** | Top 544.3, -483, falling east, inside a limestone passage |
| 11 | **Gallery 7th/H** opens as a concrete box with strip lights | Lower the walls to a 1.0 m parapet, open to the round rotunda; round coffered ceiling, red columns; opening 7 m west, on the rotunda's centre |
| 12 | **Three Metro Center portals that Metro does not have** (#24, #34, #35), each with a pylon | Remove |
| 13 | **Pylons glued to the opening** | Move: Dupont South 25 to 30 m north to the circle corner; Archives to the 7th Street kerb about 40 m away; Gallery 9th/G to 991, -976; Navy Yard to the corner kerb; Smithsonian Independence to the 12th Street corner; L'Enfant Maryland to the front right |
| 14 | **Missing stairs** at Capitol South, Judiciary South (both on the left), Gallery 7th/F, Mount Vernon Square. **Missing third escalator** at McPherson Vermont and Farragut West 18th | Lanes: #7 and #14 `sddu` with w about 7.5; #26 `dus`; #32 and #30 three machines. Side of the stair at #39 unknown |
| 15 | **Metro Center 12th/G has no welcome wall** | `welcome` cell with `Metro Center Station`; the cell text is hard-coded to Gallery Place |
| 16 | **Dupont Q roof is a circle, r 13.4** | Ellipse 29.6 by 25.0, keep our centre (about -813.5, -2381), long axis along the descent, 8.1 m at the street end to 5.0 at the far end |
| 17 | Farragut North L Street (both) and Farragut West (both) escalators turned about 90 degrees | Directions in A6 |
| 18 | Parapets .42 m thick with round front posts | .6 to .7 at canopies, outer top edge chamfered, front ends squared or splayed |
| 19 | **No yellow folding gates** | One each side beside the outer newel, 1.05 high, `#d6a51e` |
| 20 | Newels black everywhere | Stainless ends at Smithsonian Mall |
| 21 | Union Station front is a doorway in the outer wall | Well in the open loggia, two escalators 5 m apart, bronze `M metro` plaque |
| 22 | L'Enfant D Street is a door in a stone wall with an 8:1 brown header sign | Steps up to a loggia, `CONSTITUTION CENTER`; remove the header sign |
| 23 | Brown 8:1 header signs with coloured dots over the bronze and concrete portals | No photo shows one over a street entrance. Remove, or use only the plain letters on the wall |
| 24 | Lamps at the rib crossings and glass edge | Spots on the outer face of the girders, every 2 m |
| 25 | Pylon: no corner seams, no foot seam, no patina, no decals | Table A1. Cheap: all in the texture |
| 26 | Four bright newspaper boxes right beside every pylon | At most two or three, against the outside of the wall |
| 27 | A pale landing patch with a hard edge, and strips of grass next to it (seen at Judiciary north, Metro Center, Dupont Q) | Match the surrounding paving; clear the grass strips |
| 28 | Archives pit 1.3 m too far north; Judiciary north pit 2 m too short; #36 14 m off; #39 on the F Street side | Values in A6 |

**Canopy status, a decision for the coordinator.** The aerial shows U Street 10th, Capitol South and Archives open. Metro's dates put a finished or nearly finished canopy at U Street 10th now, and building sites at Capitol South and Archives. Suggestion: keep all three open so they match the aerial and riders' memory, and make the canopy a switch for later.

---

# C. Right already, do not change

- Pylon size .5 by 4.1 m, four faces, round flush base, dark shaft, white M lit at night, name running down at the right side on a browner plate, foot left plain.
- Names on the pylons, including the two-line Smithsonian, Archives and U Street texts.
- Which entrances have a canopy in the 2025 aerial: all thirteen in A3. Open: Smithsonian Mall, Archives, Capitol South, U Street 10th, Judiciary north.
- General canopy form: bowed lip, arch across, falling to the back, crown about 5.95 at the front and 4.3 at the back, 7 to 9 panes across, crossing about every 1.75 m.
- Place and direction of the pits at #0, 1, 3, 5, 7, 8, 9, 10, 12, 13, 14, 19 (within 2 m), and of the portals #29, 32, 33, 37, 38, 41, 43 (within about 7 m).
- Lanes at Foggy Bottom, Smithsonian Mall, Archives, Dupont (both), Gallery 9th/G, L'Enfant Maryland, Metro Center 12th/G and all canopied two-escalator stations.
- Judiciary north: two outer escalators with one very wide studded deck. Its view up now has a sky patch (added today); keep it.
- Escalator details: solid steel sides, black handrail, yellow lines on three sides of each step, studs, black drum newels on the older machines.
- Smithsonian Mall: hedge, gravel, turned pylon, `CARMEN E. TURNER` wall. Capitol South: oval mouth and splayed corners. Dupont Q: round well, planting, Whitman lines, oval tunnel.
- Gallery 7th/H welcome text and seal.
- Glass colour family and parapet height 1.08.

---

# D. Not established

- L'Enfant 9th and D: GTFS and OSM points are 12 m apart; in the game the doorway stands on the slope between the sunken patio (11.6 m) and the plaza (16.1 m). Level, front and direction unknown.
- Direction of descent at Gallery 7th/F, both NoMa entrances, McPherson Vermont and 14th, Metro Center 11th, 13th and 12th/F, Federal Center SW and Union Station First Street south: only a point is known. Farragut North K is turned 24 degrees from OSM, Farragut West 17th is 2.2 m off; both left.
- Bare terrain rises beside the landing at Union Station First Street south and at NoMa M Street.
- Exact drawings of pylon and canopy. Metro's design files have moved and no longer open. Bar, girder and strut sizes are scaled from photos, about 15 %.
- Whether the U Street 10th canopy is finished, and how far Capitol South and Archives have got today.
- Fronts of Metro Center 11th/G, L'Enfant 9th/D, Union Station First Street south, McPherson 14th, Farragut West 17th (only a detail of its granite wall), Shaw S Street, Judiciary South and Mount Vernon Square from the street: no good photo found. Their form comes from the aerial and map data.
- Stair side at Gallery 7th/F. The Capitol South stair side is inferred, not seen.
- Where the silver stripe sits at Federal Triangle, Eastern Market, Capitol South, Farragut West, McPherson and Foggy Bottom. Orange, blue, silver is assumed from Smithsonian.
- Exact pylon spots at Foggy Bottom, Shaw (both), U Street 13th, Judiciary (both) and McPherson 14th. LiDAR does not show pylons.
- Current pylon wording at Navy Yard, and the full banner text at the Mall.
- **Number of escalators.** Metro's feed gives only an up and a down path per entrance, never the count. Counts here come from photos and pit width. Not seen: Eastern Market (its outer wall, about 7 m apart, could hold three; ours has two), Shaw S Street, Judiciary South, Farragut West 17th, Federal Center.
- Whether the welcome wall exists at more than two entrances.
- Elevator houses: size is scaled from one photo. Ours were not compared closely.

---

# Sources

- Metro station feed (entrances, stairs): `raw/wmata-rail.zip`, `stops.txt`, `pathways.txt`
- Escalator lines: OpenStreetMap, `raw/osm/highways.json`; city list of 2015: `raw/vec/metroent.json`
- LiDAR surface and ground, 2025 aerial: `raw/ras/dsm.tif`, `dtm.tif`, `ortho.tif`
- Canopy and stair programme: https://www.wmata.com/initiatives/plans-and-projects/escalator-canopy-elevator/canopy-stairway-installation.html
- Judiciary Square: https://www.wmata.com/ride/alerts-and-advisories/new-judiciary-square-entrance-stairs-and-canopy.html
- Capitol South: https://www.wmata.com/ride/alerts-and-advisories/capitol-south-station-canopy-installation.html
- Archives: https://www.wmata.com/ride/alerts-and-advisories/archives-canopy-installation.html
- U Street: https://www.wmata.com/service/status/details/u-street-african-american-civil-war-memorial-cardozo-station-canopy-installation.cfm
- New signs: https://www.wmata.com/initiatives/plans-and-projects/wayfinding.html and https://www.wmata.com/content/dam/wmata-com/board-affairs/riders%27-advisory-council/4%20Wayfinding%202026-07-01.pdf
- Canopy design approval: https://cfa.gov/about-cfa/design-topics/urban-design/metro-canopy-program
- Photos: Wikimedia Commons, https://commons.wikimedia.org, titles in the photo key
- Our model: `shots/ent2_sheet.jpg`, `ent4_sheet.jpg`, `ent5n_sheet.jpg`, `ent6_sheet.jpg`, `shots/truthent_*.jpg`, all 27 December 2026
