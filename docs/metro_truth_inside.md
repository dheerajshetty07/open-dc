# Metro truth: the train from inside

Checked 2026-12-27 against 45+ dated photographs and our model as it stood at 14:13 to 14:45 that day (`src/models/train.js`, `traindecals.js`, `riders.js`). Other people were editing at the same time, so re-check line references.

**The short version.** Our 7000 car has the right ingredients (blue seats, black speckled floor, dotted glass, stainless poles) in the wrong arrangement. The real car has sideways two-seaters at every door, wheelchair bays with a blue floor patch at the centre doors, amber "Next stop is" signs hung across the ceiling, wide white LCD line maps, and a pole at every seat. We have none of those. Our 6000/3000 car still has red carpet, and Metro has had no carpeted trains since May 2024.

## How to read this

- **Coordinates** are the model's: origin at top of rail, car centre, cab end F at -z, rear end R at +z, `FLOOR` = 1.03. "h" is height above the floor. `s` = +1 is the +x side.
- **[P]** published figure. **[S]** scaled from a photo. **[E]** estimate by eye. For [S], the wall scale comes from the model's own 1.075 m between door edge and first window in `tin_a8`, `tin_a12` and `t7k_10`. Expect ±5 cm. If the outside team changes door or window positions, rescale.
- **Colours.** "Base" is my recommended albedo, judged from several photos with the white wall panel as the white reference. "As seen" is the raw median pixel of the named photo. Camera white balance varies a lot, so trust base for materials and as-seen only for relative brightness.
- Photos `refs/tin_*.jpg` are Wikimedia Commons. Dates: a, b, m, s = car 7023 set, uploaded with camera date 2016-01-20 (file titles say 2015-01-20); d = debut, 2014-01-06; c1 = 2016-09; c2, c3 = 2018-04-27; c4 to c6 = 2020-11-20; c9 = 6000, 2019-12-12; e1 = 6000, 2023-05-19; e2, e3 = 6000, 2009; e4 = 6000, 2012; e5 = 6000, 2006; e6 = 3000, 2006; e7 = 6000, June 2016; f2, f3 = 2025-08; f4, f5 = 2015-04-13. Our pictures are `shots/tin_n*.jpg`.

---

## A. Truth table, 7000 series

### A1. Seat plan (the most important table here)

The car is the same when turned 180 degrees about its centre, except for the cab. Door leaves are numbered 1 to 6 on +x from F to R, and 7 to 12 on -x from F to R. Every seat unit is a pair. Leaf numbers read off a3, a5, a8, a12, a2, d5.

**Sideways (longitudinal) pairs, back to the wall, facing the aisle.** Each is 0.99 m long.

| z centre | z range | +x side: what is on the wall above | -x side: what is on the wall above |
|---|---|---|---|
| -8.69 | -9.18 to -8.19 | system map | ad poster |
| -6.02 | -6.51 to -5.52 | LCD (leaf 2) | ad poster (leaf 8) |
| -1.34 | -1.83 to -0.84 | **no seat: wheelchair bay**, emergency panel (leaf 3) | LCD (leaf 9) |
| +1.34 | 0.84 to 1.83 | LCD (leaf 4) | **no seat: wheelchair bay**, emergency panel (leaf 10) |
| +6.02 | 5.52 to 6.51 | ad poster (leaf 5) | LCD (leaf 11) |
| +8.69 | 8.19 to 9.18 | ad poster | system map |

**Transverse pairs, both sides alike.** `z` and `f` are in the format of `rows` in `seats()` (f = side of the backrest).

| zone | rows [z, f] | they face |
|---|---|---|
| R half, 0.64 to 6.71 | [2.55, 1], [3.31, 1] | the centre door |
| | [4.04, -1], [4.80, -1] | the end door |
| F half | [-2.55, -1], [-3.31, -1] | the centre door |
| | [-4.04, 1], [-4.80, 1] | the end door |
| R end zone | [9.77, 1], [10.53, 1] | towards the door, backs to the car end |
| F end zone, B car only | [-9.77, -1], [-10.53, -1] | same |

So each half has **two rows one way, then two rows the other way, back to back at the middle window**. There is no face-to-face bay. Evidence: a13 (two blue fronts, then steel backs), a3, a2, d1. Row pitch 0.76 m [S]. Check: the first row's back lines up with the edge of the first window, as in a13 and a3.

**Count.** B car (odd numbers, no cab): 10 sideways pairs + 24 transverse pairs = **68**, exactly the published figure [P, Wikipedia rolling stock table]. A car (even numbers, cab): published 64 [P]; this plan gives 60. See D1.

### A2. Seats

| Part | Size, position | Colour | Material and detail | Source |
|---|---|---|---|---|
| Transverse pair | 0.99 m wide (39 in) [P, quoted from a WMATA design document in search results; I could not open the PDF]. x 0.43 to 1.42 | base `#5f68a0`; as seen `#6a72a4` bright (d1), `#494e76` shaded (d9) | two padded vinyl shells, satin sheen, fine leather grain | d1, d7, d8, d9 |
| Aisle | 0.86 m (34 in) clear [P, 2013 press release, masstransitmag 11289490] | | | |
| Centre wedge | an inverted triangle between the two backs: 0.17 m wide at the top, tapering to a point just above the cushion | base `#3d4270` | separate darker pad, faint embossed M near the top | a8, a12, d7 |
| Sideways (priority) pair | same unit | darker: base `#424a80`, wedge `#2c3158` | "Three shades of a muted blue. The darkest shade marks priority seats" (paraphrase of designer's page, antennadesign.com) | d7, a7, a12 |
| Back shape | about 0.46 m wide at the cushion narrowing to 0.36 m at the top, large rounded shoulders. Back top h 0.95, cushion front h 0.45 [S] | | one flowing curve, a visible seam where back meets cushion | a8, a12 |
| Seat back, rear | whole rear of transverse units | base `#9a9a98`, as seen `#6b6564` | **brushed stainless pressing** with two deep knee hollows, one per seat; blue pad shows only as a 5 cm roll over the top | d8, a13 |
| Edge frame | 25 to 30 mm tube round the outside edge of back and cushion | satin stainless `#b5b5b2` | | d7, d9 |
| Grab rail on the back | full pair width, 8 cm above the pad, h 1.05, rounded corners | satin stainless | turns down at the aisle and joins the pole | d8 |
| Support | cantilevered from the wall, no legs, open floor beneath | | | d7, d8 |
| Armrest of sideways pairs | end away from the door: a sloping rail from the backrest down to the front pole, with a D-shaped loop under it | stainless | | a8, a13, d7 |

### A3. Poles and rails

| Part | Position | Detail | Source |
|---|---|---|---|
| Ceiling rail | x ±0.60, h 1.95, both sides, through each mid zone and over the bays; about 38 mm | hung from the ceiling on short posts with round cups, one every 1.0 to 1.5 m; joints with sleeves | a3, a2, c1, f4 |
| Pole at every transverse row | aisle side, x ±0.45 | drops from the ceiling rail, and at h 0.95 **curls in a J into the corner of the seat-back rail**. It does not reach the floor. Sleeve with two screws just above the J | a3, d8, a13, d9 |
| Pole at the windscreen | x ±0.75, 0.10 m from the glass, z = door edge + 0.15 | from under the seat front (h 0.30) curving out and up; top bends over into the ceiling rail. **Two white-metal clamps**, h about 0.68 and 1.27, with short arms to the glass frame | a1, a4, d3 |
| Pole at the far end of a sideways pair | x ±0.75 | same shape, top bends to the rail; the two make one big rounded loop round the seat | a8, a13 |
| End zones | the same poles run straight to the ceiling, ending in a cup 60 mm wide. No ceiling rail here | | a7, d9 |
| Bay handrail | loop round the emergency panel, about 1.15 m wide, h 0.75 to 1.85, corners radius 0.10 | 35 mm tube, open at the top on one side | a6, t7k_10, c1 |
| Straps | **none visible** in any 7000 photo, 2014 to 2020 | see D2 | a2, a3, c1 |

### A4. Glass windscreens by the doors

| Part | Truth | Source |
|---|---|---|
| Where | at the door end of every sideways pair: 10 per B car. **None at the two wheelchair bays** | a3, c1 |
| Size | 0.62 wide x 1.15 high, narrower than it looks. x 0.80 to 1.42, h 0.38 to 1.53. Corner radius 0.13 at the aisle, smaller at the wall [S] | a1, d3 |
| Frame | 28 mm satin tube, greyer than the poles | a1 |
| Glass | clear, very faint green-grey; the seat and wall show through plainly | a1, a4 |
| Dots | about 26 columns, 23 mm pitch. Width constant, about 16 mm. **Height changes**: nearly square in the middle, thin dashes at the top and bottom of the cloud. Regular grid with random gaps; densest beside the logo. Top quarter of the glass is empty, bottom tenth nearly so | a1, a7, c5 |
| Dot colour | pale mint `#c3d6cf`, matt, about 90 percent opaque. As seen `#9ca7a0` | a1 |
| Logo | mint board 0.22 x 0.29 m, corner radius 15 mm, centre h 1.00. **The M and the word "metro" are clear glass, cut out of the board**, so they take the colour of what is behind: navy over a seat, grey over a door. Reads backwards from the other side | d1, a7, c5 |
| Text | `metro`, lower case, bold Helvetica | |

### A5. Walls, ceiling, light

| Part | Truth | Base colour | Source |
|---|---|---|---|
| Wall panels | glossy moulded plastic, very pale lilac grey. As seen `#c9c6ce` (d4), `#d0cdd3` (d9), `#d6c4cc` (c4) | `#dcdbe2` | |
| Lower wall by doors | flat laminate with a faint fleck | `#d9d7dd` | c3, b1 |
| Window surround | black rubber about 4 cm, then a **white moulded reveal** about 6 cm with a larger radius. No deep black tunnel | rubber `#111214` | a13, c1 |
| Ledge under windows | small white sill with a slotted air grille | | c1, a6 |
| Upper cove | starts at h 1.84 as a rounded lip with recessed screws, then leans in at about 45 degrees to the lights. High gloss; it mirrors lights and signs clearly | `#dcdbe2` | a8, m2, a2 |
| Ceiling | flat, **glossy** lilac grey, cross joints about every 1.2 m. As seen `#7d7b7e` (a3), `#7e737a` (d1): about half as bright as the walls, never black | `#b4b3ba` | |
| Ceiling height | about 2.08 m above the floor, y = 3.11 [S, ±0.06]. Exterior height is 3.30 m [P] and floor 1.016 m [P] | | a8 |
| Air grille | dark grey slotted panel about 0.9 x 0.25 m, centre line, over each end zone | `#77767b` | a7, s1 |
| Side lights | LED, one row each side between cove and ceiling, x about 0.75 to 0.95. Separate rectangles about 0.20 wide x 0.9 to 1.2 long, dark gaps of 0.08 to 0.15 between; edges crisp | emits near-white, neutral to cool | a2, a3, f4 |
| End light | one across the car above the end door, about 0.75 x 0.06 m | same | d9, s1 |
| Light colour | neutral to cool white. Next to the amber station the interior looks distinctly blue-white | see B9 | f2, f3 (2025) |
| Overall contrast | bright walls, mid-grey ceiling, near-black floor, dark blue seats | | a2 |

### A6. Floor

| Part | Truth | Source |
|---|---|---|
| Material | black non-slip resilient sheet with fine leathery emboss | d4 |
| Colour | base `#1f1d22`; as seen `#35332c` (d4), `#3c3333` (c4) | |
| Speckle | irregular chips 2 to 6 mm, mostly white, then red, then light blue. About 7 percent of the area in a brightness count on d4. Architect magazine describes a black floor with red, white and blue speckle | d4, c4 |
| Shine | two **soft** streaks under the light rows, each about 0.3 to 0.4 m wide, blurred edges, broken by the emboss, fading within 3 to 4 m | a2, d1 |
| Wheelchair patch | at each bay: blue sheet with white fleck, about 1.0 m along the wall x 0.75 m out, the two aisle corners cut at 45 degrees and rounded. Base `#4c5689`, as seen `#5d6485` | d4, a3, c4 |
| Heater box | brushed stainless along every wall, sloped top, perforated front. h 0.32, 0.24 deep at bays; runs under the seats elsewhere. Base `#a9a9a6` | c2, d4 |
| Door-end cap of the box | cut on a slant, with an oval plate holding **two round lamps side by side** that light the threshold when the doors open | a4 (lit), d3, a1 |

### A7. Doors from inside

| Part | Truth | Source |
|---|---|---|
| Leaves | brushed stainless, vertical grain, base `#8b8b8a`, as seen `#77777d` (d5) | |
| Window in each leaf | about 0.38 x 0.88 m, fully rounded corners (radius about 0.12), 3 cm black rubber | d5 |
| Meeting edges | two black rubber strips, 5 cm together | d5 |
| Labels, both leaves | `PLEASE DO NOT LEAN ON DOOR`: black capitals on a white strip, 0.38 x 0.03 m, just under the header | d5, a6, f5 |
| Labels, one leaf of each centre door | below that: `EMERGENCY DOOR` in red capitals, then a left arrow and `SLIDE TO OPEN` smaller, white plate 0.33 x 0.075 m | d5, a6 |
| Door posts | stainless, 6 cm, with leaf number in black (`1` to `12`), 4 cm tall, h about 1.68 | a3, c3, d5 |
| Door light | small round red lamp on a steel plate at the **top of one post per doorway**, h about 1.78, above numbers 2, 4, 7, 9 and 11 (6 by symmetry). Lit red when open; dark red otherwise | a8 (lit), a12, c3 |

### A8. Signs, screens, maps

| Item | Where and size | What it shows | Source |
|---|---|---|---|
| **LED next-stop sign** | 2 per car, hung **across the full ceiling width** just inboard of each end door, z about ±6.55, facing the car centre. Black gloss band about 0.17 m high; LED window about 0.80 x 0.12 m in the middle; one small dark square lens each side. The back is a plain glossy band | **Amber** `#ffb000` dot matrix, mixed case, one line, centred: `Next stop is`, then `Columbia Hgts`; also the terminus, `Branch Avenue`, `Silver Spring`. Glows softly on the ceiling above it | s1, s2, s3, a3, c1, f5 |
| **LED route map** | **2 per car**, in the cove over the middle window: +x in the F half, -x in the R half (the halves with the bays). About 1.25 x 0.29 m | see layout below | m1 to m3, a2, a3 |
| **LCD** | 4 per car, places in A1. Screen about 0.57 x 0.32 m, **landscape 16:9** (26 in). White housing 0.70 x 0.46, radius 0.05, 6 cm deep, three screws along the lower edge. Housing h 1.33 to 1.79 | see layout below | a8, b1 to b3, c3 |
| Priority notice | on the wall under the LCD, h about 1.15 to 1.28. Blue square with white wheelchair, plus text on clear film, 0.42 x 0.12 m | `PRIORITY SEATING` underlined, then `Federal Law Requires that These Seats Be Available to Passengers with Disabilities and to the Elderly`, black Helvetica on four lines | c3, c4 |
| System map | behind the sideways pair in the end zone; about 0.90 x 0.95 m [E], silver frame, white ground, logo and `System Map` top left, row of red "no" symbols along the foot | the coloured map | a7, d7 |
| Ad poster | silver snap frame 0.57 x 0.63 m, h 1.12 to 1.75 | any full-bleed ad | a12, a7 |
| Cove cards | frame about 0.85 x 0.25 m over the other windows; often **empty**, just a pale frame | | a2, c1 |
| Emergency panel | at each bay: white, silver frame, 0.85 x 0.89 m, h 0.90 to 1.79. Nearly square | yellow and black hazard bars top and bottom; `What to do in an emergency` with logo; three small line drawings left; red arrow pointing left; red foot bar `Fire extinguisher located under the seat at the rear of the car.` | a6, t7k_10 |
| Door release | narrow white box left of that panel, 0.10 x 0.47 m: small window showing an **orange handle**, pale green plate in red `EMERGENCY DOOR RELEASE / LIFT COVER / PULL HANDLE DOWN`, flip cover at the foot. By 2018 a red patch under the window | | d10, a6, c2 |
| Intercom | below it, dark plate 0.10 x 0.33 m, speaker holes, red button, pale label `EMERGENCY ONLY / PUSH TO TALK`, then `CAR#7023` | also on the end wall left of the end door, in stainless | a6, a11, d9 |
| Bay symbol | blue 0.10 m wheelchair square below the panel, h about 0.62 | | a6, c2 |
| Fire extinguisher | red down-arrow, vertical `FIRE EXTINGUISHER`, side wall in the end zone | | d9 |

**LED route map layout** (0 to 1 across, 0 to 1 down; from m2 and m3). Black ground, printed white line and fixed white lettering, small LED strips for names, all tilted about 55 degrees.
- `NextStop`, red LEDs, beside the first name. The first name sits in a red capsule from (.02,.80) to (.16,.02), with a red dot at its foot.
- White line runs right at .80 down, with rings at .10, .16, .22, .28, .36. Under them: `2 Stops` to `6 Stops`, big numeral and tiny word. Names rise from the line, amber.
- The line then climbs from (.41,.80) to (.54,.12), marked `Further Stops` with a broken section. It continues along the top with rings at .60, .68, .77, .86; the counts there are red LEDs (`7` to `10`), and the names hang below. This part **pages** through later stations.
- Terminus in a white capsule from (.79,.93) to (.99,.08), `Last Stop` under it. White M metro logo bottom right.
- Unused LED strips stay visible as dim grey dots.

**LCD layout** (b1, b3 2016; c3 2018).
- White page. Top 45 percent: logo top left; a thick arrow bar in the **line colour** with white numbered circles `2 stops` and so on, line name at its tip; black names at about 40 degrees, each ending in a green wheelchair tag; grey tags `Next stop` or `This stop`, `Further stops`, `Last stop`; small coloured transfer dots below.
- Then, left 58 percent: a black bar with a line-colour edge. Line 1 `for Branch Avenue` (2018: `to Shady Grove`), line 2 `Next stop` small and **Fort Totten** large. On arrival it reads `This stop`, and a white box says `Left side / doors will open.`
- Below: small station facts (`Transfer Information`, `Parking`, `Bus Information`, `Bikes`, `Carsharing`) and a grey ticker, for example `Please keep...`
- Right 42 percent: a video or notice panel.

### A9. Car ends

| Part | Truth | Source |
|---|---|---|
| End door | stainless, about 0.76 m wide. As seen `#3e3e33` to `#77777d` | d9, a11 |
| Its window | glass 0.37 x 0.76 m inside a **wide pale metal frame** (0.53 x 0.86 m) with screws. You see right through the next car, and the next | a11, d9 |
| Words | plate above: `No Passage Except in Emergency`, red on white. Below the window: car number, black on grey, `7007`; then sign 0.29 m square: red octagon `STOP`, `DO NOT OPEN` black, `EMERGENCY USE ONLY` red | d9 |
| Beside it | white low lockers each side (about h 0.80) with sloped tops, end-wall windows above them, a vertical grab handle, intercom on the left, tall white locker on the right | d9 |
| LED sign over the door | **none** | a11, d9 |
| Cab end of an A car, not leading | the sideways pair, then tall white cabinet walls each side and a narrow passage to the end door | c5 (7264) |

### A10. 6000 series, and 3000

| Part | Truth | Source |
|---|---|---|
| **Floor** | **No carpet.** WMATA, 9 May 2024, on the 2000-series retirement: "carpet will no longer be on any of our trains." Now black-grey resilient sheet with cream fleck. Base `#2b2d2b`; as seen `#4d534c` (e4) | wmata.com/news/the-end-of-an-era-metro-to-retire-the-2000-series-train.html; e4, c9 |
| **Seat colour** | 2019: burgundy and blue rows mixed (c9). 2023: every seat in view is **blue**, as seen `#5b6e92` to `#627894`, end seats darker (e1). Wikipedia says the 3000s later got an all-blue interior. Base `#5f7fa6`, end seats `#3f5f8a` | e1 |
| Seat body | thick cream plastic shell, base `#e2ddd2`, square shoulders, aisle armrest; two flat pads, vinyl | c9, e3 |
| Grab rail | on every seat back, full width, with a **straight pole** from its aisle end to the ceiling rail | e5, c9 |
| Ceiling rail | x about ±0.6, continuous the whole way, thick, plus a cross rail under the centre sign | e1, e5 |
| **Loop straps** | sprung steel-coloured loops along the ceiling rail, 2 or 3 between poles | c9, e7 |
| Door partitions | **solid cream panel with a sloping top**: high at the wall (h about 1.40), low at the aisle (about 1.05), down to the floor, with its own floor-to-ceiling pole | e5, e7 |
| Centre-door bay | emergency panel, loop rail, wheelchair sign on one side, as in the 7000 | e7, e1 |
| Signs | **red capitals**: `POTOMAC YARD`, `GREEN`. Four per car on the 6000 [P, Wikipedia]: two back to back near the centre, one over each end door. Pale housing | e1, e5 |
| Lights | wide continuous strips each side with cloudy diffusers, slightly warmer than the 7000 | e5, e7 |
| Ceiling | pale grey with round, domed perforated air grilles about 0.45 m across, centre line | e1, e5 |
| Labels | `PLEASE DO NOT LEAN ON DOORS` (plural) on the cream header above the door; `EMERGENCY DOOR` red on the leaf | e1, e7 |
| End door | cream painted, same STOP sign | e5 |
| Fleet, Feb 2026 | 3000: 250 active; 6000: 180; 7000: 748. The 2000s are gone [P, Wikipedia] | |

### A11. Riders and view

- **Standing eye level**, h 1.62: you look over every seat back and over most of the glass. The strongest lines are the two light rows, two ceiling rails and the rank of poles. The next car shows through the end door.
- **How people sit** (a2, a3, a13, c4, c5): window or aisle seat with a bag on the other; few pairs of strangers; phone, newspaper or book, heads down; knees apart on sideways seats. Hoods and winter coats in the January pictures.
- **How people stand** (f2 to f5, d1): by the doors, one hand on the windscreen pole at chest height, backpack on; some in the aisle holding a seat-back pole. Few lean on the doors.
- **How full.** f3 (2025) shows 3 standing and about 5 seated through three windows. A WMATA official gave 110 people as a 7000 car's maximum (NPR, 21 April 2023, seen in search results only).
- **Windows underground**: near-perfect dark mirrors. You see the lights, the opposite windows, yourself and your neighbours, with tunnel lamps streaking past as an amber smear (a13). In stations the platform wins.
- **By day**: windows blow out to white, the ceiling and walls stay light, sun patches fall on seats and floor (a3, d1).

---

## B. Differences, ranked by how fast a daily rider notices

| # | Ours now | Correction |
|---|---|---|
| **1** | Seats all face front or back; two rows face each other mid-zone | Replace `rows` with A1. Add the sideways pairs, reusing the same shell turned 90 degrees, darker blue. Change `SEAT_ROWS` in `riders.js` to match, and give riders a side-facing seat. Seats go from 48 to 68 in the B car |
| **2** | Next-stop sign is **red**, sits over the end door, and shows only the terminus with a colour bar | 7000: remove it there. Hang the full-width black band at z ±6.55, amber, one side only. Cycle `Next stop is` / station / terminus. Use a dot-matrix face, not Helvetica |
| **3** | 6000/3000 has dark red **carpet** (`X.carpet`, `#5e2322`) and burgundy seats | Speckled resilient floor, `#2b2d2b` with cream fleck. All seats blue `#5f7fa6`, end seats `#3f5f8a`. No red left |
| **4** | Screen is small, square and navy: "Please stand clear of the doors / Hold on, please". It is invented | Landscape 0.57 x 0.32 in a 0.70 x 0.46 white housing, white page, layout in A8, driven by the same stop list as `strip()`. Four per car at the A1 places |
| **5** | No wheelchair bays, no blue floor patches | At +x z -1.34 and -x z +1.34: no seat, no glass; add patch, square emergency panel, release box, intercom, loop rail, blue symbol, stainless heater box |
| **6** | Ceiling is flat, dull and low: 1.945 m, `#605f5d` underground, **`#393939` by day**. It presses down on the view | Raise to y 3.11, cove lip to y 2.87. Make it glossy with a blurred reflection of the light rows. Aim for on-screen `#7d7b7e` underground and no darker by day |
| **7** | Hardly any poles: only rows with abs(z) between 2 and 5.5, ending loose near the lights. No ceiling rail in the 7000 | Ceiling rail each side in the mid zones, a J-pole at every transverse row, two looped poles at every sideways pair, clamps on the glass. This forest of steel is half of how a 7000 looks |
| **8** | Light panels 0.28 m wide with bloom that merges them into two white slabs | Narrow to 0.20 m, crisp edges, gaps 0.08 to 0.15, less bloom. Add the cross light over the end door |
| **9** | Interior light is warm: `IL` = (1, .965, .90) | 7000: about (0.97, 0.985, 1.0). From an amber platform the car should look blue-white. Keep the present warmth, slightly reduced, for the 6000 |
| **10** | Floor shine is two sharp white stripes running to the far end | Blur to 0.35 m with soft edges, break with fine noise, fade by 4 m. The speckle lies on a square grid; jitter position and size, use white, red and light blue |
| **11** | Glass 0.77 m wide, reaching x 0.60, with the pole at x 0.545; it narrows the doorway. At every door side | Width 0.62 (x 0.80 to 1.42), pole at x 0.75. Remove at the bays. The M and `metro` must be **transparent**, not printed navy. Let dot height shrink towards top and bottom. The present board is a little too opaque and white |
| **12** | Route map: 4 per car, plain Helvetica, stops bunched at the left with two thirds empty | 2 per car (A8). Always fill the whole width with the printed template; short trips leave dim unused strips |
| **13** | Seats are one even blue, with blue plastic backs | Dark centre wedge; stainless rear with two knee hollows; tapered backs; mute the blue from `#6873ac` to `#5f68a0` |
| **14** | Ad posters 0.56 x 0.96, partly behind seats; emergency panel 0.56 x 0.96 | Poster 0.57 x 0.63 at h 1.12. Emergency panel 0.85 x 0.89. Correct the red bar's words. Add the system map in the end zones |
| **15** | Riders sit only; none stand. Other cars look empty. A rider close to the camera dissolves into a dot pattern | Put 4 to 8 people standing by doors and poles at midday, 15 to 25 at rush hour; bags on seats. Do not fade riders within 1.5 m; keep the camera out of them |
| 16 | Doors bare inside | Two label strips, emergency plate, leaf numbers, steel posts, red post lamp (move it from the header centre), twin threshold lamps |
| 17 | End door 0.86 m wide with a thin black window edge; bare white walls beside it | 0.76 m, wide pale metal window frame, `No Passage` plate, car number, lockers, handle, intercom, end windows |
| 18 | Windows look like deep black tunnels | 4 cm rubber, then white reveal 6 cm |
| 19 | Window mirror underground is a generic band pattern (glass shader, `inn` branch) | Add the seat backs, poles and lit opposite windows as a simple repeating pattern with period matching the plan; raise strength between stations |
| 20 | 6000 partitions are rounded frames like the 7000 glass | Solid panel with sloping top, to the floor. Add loop straps, round ceiling grilles, red-capital signs near the centre as well |

**Cost.** Items 2 to 6, 8 to 12 and 14 are texture, shader or constant changes. Items 1 and 7 add tubes and seats only to the near model (within 46 m). Four-sided tubes for ceiling rails are enough.

**Also seen, cause not known.** One of my ride pictures between A01 and B01 (`shots/tin_n7_tun2.jpg`) shows the city from underneath in place of the train, though `app.underground` was true when I queried the same position. The earlier `shots/tcar_ridep.jpg` shows the same fault. It may only affect the screenshot camera. Someone should ride that stretch in the live game.

---

## C. Right already, do not change

- Three doors a side, and three windows between doors plus one in each end zone.
- Rounded window corners.
- Transverse pairs with a central aisle near 0.9 m; cantilevered, without legs.
- The end-zone rows facing the door (only their z moves).
- Black speckled floor and pale lilac-white walls in the 7000. Wall brightness underground is good.
- Two light rows with the dark ceiling between them, as an idea.
- Mint dotted glass with the logo in the middle; it reads correctly from one side and mirrored from the other.
- Stainless doors with tall rounded windows and black rubber.
- STOP sign wording and look.
- Hazard bars and heading of the emergency panel.
- LED map as slanted amber names on black, with the red "next stop" capsule.
- Pole and seat-rail thickness.
- Cream shells and walls of the 6000/3000.
- Eye height 1.62 m.
- Seeing through the end door into the next car.

---

## D. Not established

1. **Four seats of the A car.** Published 64; photos account for 60. c5 shows one side of the cab end: a sideways pair, then cabinet. I found no picture of the other side. Suggest building 60 and leaving it.
2. **Straps in the 7000.** Wikipedia lists sprung handles; no photo from 2014 to 2020 shows any. No clear 7000 interior after 2020 was found. Leave them out.
3. **Exact ceiling height, cove angle, sign and map sizes.** All scaled from photos. No drawing was available; two WMATA PDFs I tried did not open.
4. **What the LCDs show in 2026.** Latest view is 2018. The Red Line's own short names on the LED map were not seen either.
5. **How complete the blue refit is.** e1 shows one 6000 car in 2023. For the 3000 there is only Wikipedia. A few cars may still have burgundy seats.
6. **Exact 6000 and 3000 seat plan.** About 5 rows per half-zone by eye in c9, facing a mix of ways. Published totals: 64 and 68.
7. **Light output and colour temperature.** No published figure; "neutral to cool" is from photos only.
8. **Whether the 7000 ceiling rail crosses the centre doorway.** c1 suggests it does. It does not cross the end doorways (a2, a7).
9. **Typical number of riders by hour.** Counts in B15 are my estimate.

## Sources

- Photos: Wikimedia Commons, category "Washington Metro rolling stock interiors" and "Washington Metro 7000-Series rolling stock".
- https://www.masstransitmag.com/rail/press-release/11289490/wmata-washington-metropolitan-area-transit-authority-metro-welcomes-first-7000-series-railcars
- https://www.antennadesign.com/work/transit/7000-series-railcar
- https://www.architectmagazine.com/design/urbanism-planning/d-c-s-new-metro-cars_o/
- https://en.wikipedia.org/wiki/Washington_Metro_rolling_stock
- https://www.wmata.com/news/the-end-of-an-era-metro-to-retire-the-2000-series-train.html
- https://www.npr.org/local/2023/04/21/1171168790/metros-8000-series-trains-will-have-more-room-for-bikes-and-strollers (search extract only)
