# Metro truth: the train from outside

Read-only check of `src/models/train.js`, `traindecals.js`, `station.js` and `src/modules/metro.js` against photos, 27 December 2026.
Code line values quoted here are from that day; check a constant before changing it.

**Short answer.** The model has the right parts in roughly the right places, but five shapes are wrong, and they are the ones a daily rider reads first:
the body has no crease and leans too little; the ribs are too many and too low; the 7000 windows are too wide and too short; everything on the 7000 front below the glass is 0.17 to 0.25 m too low; and no cab ever faces another cab in the middle of a train.
On the older type, the door spacing, the stripe order and the side sign are also wrong.

## Conventions

- Same axes as `train.js`: y is height above top of rail, x is distance from the car centre line, z is along the car (cab towards -z). Metres.
- **[S]** = published figure. **[M]** = measured from a photo, normally within 0.03 m on the 7000 front and side. **[E]** = estimate, within about 0.08 m or 15 %.
- Main scale: the head-on long-lens photo `refs/tout_w1.jpg`. With the scale set from published body width, the door threshold came out at 1.016 m, which is the published floor height.
- Side heights were scaled from floor, door and roof heights. Old-type lengths come from a nearly square-on view, `refs/tout_v7.jpg`, scaled so that car joint to centre door = 11.43 m.
- "Neutral" = overcast or shade, median of a small patch. "Station" = underground in `refs/t7k_1.jpg` or `refs/t7k_7.jpg`. Phone cameras choose their own white balance, so treat each hex as plus or minus 10 % and trust relations (cooler than, darker than) more.

### Photo key

| File | What it shows | Year |
|---|---|---|
| `refs/tout_w1.jpg` | 7000 head-on, Twinbrook, daylight | 7 Jan 2023 |
| `refs/t7k_front.jpg` | 7552 three-quarter, East Falls Church | undated; after 2018 (chain barriers) |
| `refs/t7k_rear.jpg` | 7000 rear, Hyattsville Crossing | after Sep 2022 (station name) |
| `refs/tout_w9.jpg` | 7000 arriving at night, Loudoun Gateway | after Nov 2022 (station opening) |
| `refs/t7d_1..10.jpg`, `refs/tout_v4.jpg`, `refs/tout_v5.jpg` | 7000 debut, cars 7004 and 7007, open station | 6 Jan 2014 |
| `refs/t7k_1.jpg` | 7000 side close up, underground | undated |
| `refs/t7k_7.jpg` | 7000 across the tracks, underground, Red Line "Shady Grove" | undated |
| `refs/t7k_2.jpg` | 7000 with doors open, open station | undated |
| `refs/t7k_4.jpg` | 7000 side, Brookland-CUA, overcast | undated |
| `refs/t7k_6.jpg` | joint between 7070 and 7071, open station | undated |
| `refs/tout_w2.jpg` | 7000 joint with spring barriers, close up | 2018 or later |
| `refs/tout_w3.jpg` | 7000 joint with the first rubber barriers | uploaded Feb 2019; now gone |
| `refs/tout_v6.jpg` | 3072 three-quarter, Greenbelt, sun | undated, recent (vinyl number plate) |
| `refs/tout_v7.jpg` | 3070/3071 broadside, silver wrap | undated |
| `refs/tout_w6.jpg` | 3270, Fort Totten | undated |
| `refs/tout_w7.jpg` | 6180, silver wrap, Pentagon City | Jul 2018 |
| `refs/tout_w5.jpg` | 6000, King St | about 2020 to 2022 (masks) |
| `refs/t6k_1.jpg`, `t6k_2.jpg` (6024), `t6k_3.jpg`, `t6k_6.jpg` (6104) | 6000 underground, front, front, side | about 2007 to 2015 |
| `refs/tout_w10.jpg` | 2042 rear with tail lamps lit | undated; series retired 2024 |

All `tout_*` files came from Wikimedia Commons; original names are in Sources.

---

## A. Truth table

### A1. Body shell, both types

| Part | Size and position | Look | Source |
|---|---|---|---|
| Car length | 22.86 over couplers **[S]** | | Wikipedia; Kawasaki says 23 m |
| Width | 3.09 max **[S]**; 3.05 at floor **[S, excerpt only]** | | Wikipedia; WMATA RFP excerpt |
| Height, floor | 3.30 and 1.016 **[S]** | platform and floor almost level | Wikipedia |
| Section | **Two flat planes that meet at a crease at y 1.72.** Below: nearly vertical. Above: straight inward lean of about 9.5 degrees (0.17 m per m) up to the eave | The crease catches a thin bright line along the whole train. Doors, door frames and seams all bend there | `tout_w1`, `t7k_2`, `t6k_2` |
| Half-width by height **[M, eave ±0.04]** | y 0.80: 1.42; 1.02: 1.524; 1.25: 1.540; 1.60 to 1.72: 1.546; 3.09: 1.31; then a tight corner to a shallow crown at 3.30 | At the cab the moulding tucks in further: 1.34 at y 0.60 | `tout_w1` |
| Lower edge of side | y about 0.77 (±0.05), then dark equipment | Hidden by the platform on the near side | `t7k_7`, `tout_v7` |

### A2. 7000 side

| Part | Size and position | Neutral / station colour, finish | Source |
|---|---|---|---|
| Steel skin | Flat panels, rows of small spot-weld dimples, fine horizontal seams at y about 1.45 and a close double line at the crease | Neutral `#8f9b9e` to `#d0ddda`; shade `#817870`. Station upper body `#a78b5d` to `#948156`, below crease `#876337`. **Horizontal brushing, satin.** Reflections smear vertically into a few broad soft bands, 0.3 to 0.6 wide, gently wavy, not fine streaks. Clean steel, light water marks | `tout_v4`, `tout_v5`, `t7k_1` |
| Light on the lower side | Across the tracks the area below about y 1.4 is the **brightest** part: the track-bed lights hit it | up to `#f6f1c5` | `t7k_7` |
| Ribs | **6 raised beads**, pitch 0.082, at y 0.99, 1.07, 1.155, 1.235, 1.32, 1.40. Each about 0.02 high-lit top and 0.027 shadow below, flat steel between. Smooth panel below. They stop just short of the door frames with neat closed ends | Same steel; bright line plus dark line | `t7k_4`, `tout_w1`, `tout_w2` |
| Passenger windows | 3 per group. Glass **0.98 wide x 0.84 high**, y 1.92 to 2.76, corner radius 0.08. Frame 0.07 wide, outer 1.12 x 0.98, y 1.85 to 2.83, outer radius 0.14. **Pitch 1.28**, so 0.16 of steel between frames. Group centre midway between doorways | Frame: satin aluminium, brighter than body, small screws every 0.25, 0.02 dark groove around it. Neutral `#939195`, station `#b08d5e`. Glass `#1b222c` by day | `tout_v4`, `t7k_1`, `t7k_4` |
| End window at non-cab end | Glass about 0.84 wide, same heights **[E]** | Same frame | `t7k_6` |
| Doorways | 3 per side, centres 0 and ±7.35 (±0.3), clear opening 1.27 **[S, excerpt only]**, clear height about 1.93 | | `tout_v4` |
| Door frame | Full-height bent frame, **rounded corners radius 0.08 to 0.10 at top, and a rounded return at the bottom**; jamb about 0.06 deep | Polished edge. Open jamb reads warm tan `#8a6f55` (by eye) | `t7k_2`, `tout_v4` |
| Door leaves | Two, set back about 0.05, thin black rubber line between, bent at y 1.72 | Slightly darker than the body: `#585955` neutral | `t7k_4`, `tout_v4` |
| Door windows | Glass 0.36 to 0.42 x 0.91, y **1.885 to 2.79**, end radius about 0.15 | Black rubber edge, no bright frame | `t7k_4`, `tout_v4` |
| Door-open lamp | One above each doorway, small, about 0.05 | **Pure red** `#ff2a20` (by eye) with a halo; only lit while doors are open | `t7k_2`, `t7k_7` |
| Side destination sign | **Two per side**, over the middle window of each group. Pill 1.11 x 0.19, y 2.875 to 3.06. LED field 0.94 x 0.13, about 120 x 16 dots | Black rubber ring; unlit field dark grey `#3a4044`. Line-colour bar at left, 3 dots wide and 0.095 high. Then **single-dot-stroke amber dot-matrix letters**, mixed case, caps about 9 dots (0.068) high: "Branch Avenue", "Shady Grove" | `tout_v4`, `tout_v5`, `t7k_1` |
| Pixel M | Large cloud of small bright dashes between cab window and first door, y about 1.0 to 3.0, solid M box with "metro" in the middle | Bright on bare steel, thins out at edges. Cab cars only | `tout_v4`, `tout_w9` |
| Car number | High, by the cab, y about 2.9 | Early cars: dark digits on bare steel (7004, 7070). Later: **white digits on a black plate** (7552) | `tout_v4`, `t7k_6`, `t7k_front` |
| Small fittings | US flag decal about 0.20 x 0.13 high up beside a door; plate about 0.10 x 0.16 low beside each door at y about 1.45 | Flag in full colour; plate is steel with a dark outline | `t7k_2`, `tout_v4` |

### A3. 7000 front

All from `tout_w1.jpg` (2023) unless noted. x is from the centre line; "right" is the viewer's right.

| Part | Size and position | Look |
|---|---|---|
| Mask | Fills the front between white-silver corner mouldings | Not one gloss black. Side panels weathered brown-black `#2b2929`; centre door cleaner blue-black `#0f171e`; overcast `#16171d` |
| Corner mouldings | Outer edge follows A1. Lower inner edge cuts from (±1.47, 1.21) to (±1.05, 0.965), drops to 0.775, steps out to ±1.17, ends at 0.60. **Outer edge tucks inward towards the bottom** | Painted silver-white, satin: `#e5e8f0` new, `#b5ada6` in 2023, `#777470` rear in overcast |
| Windshields | Glass x 0.642 to 1.264 at bottom, 0.650 to 1.15 at top, y **1.94 to 2.79** | Raised black rubber 0.08 to 0.09 wide, corner radius 0.15 |
| Centre door | Recess ±0.42, from threshold to y 2.98 | Threshold is a bright steel plate, y **0.965 to 1.03** |
| Door window | 0.444 x 0.843, y 1.955 to 2.80 | Same rubber edge |
| Logo | White box 0.42 x 0.42, y **1.34 to 1.76**, black M. Under it "metro", lower case, bold, y 1.21 to 1.30 | White `#e8e8e6` (by eye), on the door |
| Front sign | Bezel 0.96 x 0.19, centre y 3.13; lit field 0.76 x 0.12; upright bar 0.04 x 0.12 at each end | Line name only, mixed case, amber dots: "Green", "Silver". Bars in line colour (Silver: white) |
| Marker lamps | White at (±0.785, 3.06), red at (±1.01, 3.03), lens radius 0.056 in a black bezel radius 0.076 | White ones are cool blue-white when lit (`tout_w9`) |
| Headlamps | (±0.885, **1.232**), ring radius 0.136, lens 0.10 | Warm white `#fff0cf` (by eye); you see a hot centre and a dimmer reflector |
| Tail lamps | (±1.162, **1.346**), ring radius 0.114, in a slanted dark teardrop recess | **Unlit lens is dark grey, not red.** Lit: red |
| Red label | 0.586 x 0.157, x 0.637 to 1.223 on the right, y **1.63 to 1.79** | `#d04527`, white bold capitals, three centred lines: EXTERIOR EMERGENCY / DOOR RELEASE LOCATED / [left arrow] AT CENTER DOORS [right arrow]. Arrows have shafts |
| Small red triangle | 0.07, at x 0.34 on the left, y 1.87 | Sticker |
| Wiper | Black box 0.25 x 0.17 at x 0.944 on the left, y 1.79; double arm | Driver's side |
| Grab irons | x ±0.47, y 2.22 to 2.64 | Thin steel |
| Stowed barrier springs | Vertical at x ±1.36, y 1.24 to 1.92: two coils, each 0.30 long and 0.056 across, joined by chain | Silver coils, black end caps. **Very visible on the white corners** |
| Black flaps by the door | Left y 1.54 to 1.84; right y 1.03 to 1.82 | Folded rubber |
| Bumper | y **0.775 to 0.965**, between ±1.05, 3 sections of 3 or 4 ribs | Black `#0d141a` |
| Coupler | Top at about y 0.61, orange box each side | Orange `#eda93b` in sun, yellow warning stickers, light grey face plate, orange hose |

### A4. Car joints, 7000

| Part | Size and position | Look | Source |
|---|---|---|---|
| Order of cars | Cab cars are even, middle cars odd. 8 cars: **A-B-B-A + A-B-B-A**. 6 cars: A-B-B-A-B-A **[S]** | So two black cabs face each other between cars 4 and 5 of an 8-car train | Wikipedia |
| Non-cab end wall | Steel, large window each side of the end door in a bolted frame, two tall grab irons | Darker than the side: `#3e3733` in shade. **Windows glow blue-white** | `tout_w2`, `t7k_6` |
| End lamp | Round lamp in a rounded steel pocket about 0.3 across, below the window | Polished pocket | `tout_w2` |
| Spring barriers | Two per side at y about 1.25 and 1.85, each made of two coils that meet in the middle, slight V sag | Bright steel coils, black caps, small carabiners | `tout_w2` |
| Dark rubber flaps | Tall, by the end doors | Black | `tout_w2` |

### A5. Old type, side (3000 and 6000)

| Part | Size and position | Neutral / station colour, finish | Source |
|---|---|---|---|
| Lower body | Smooth panel, thin seam at y about 1.28, **no ribs** | Aluminium with vertical dirt runs: `#ababa5` to `#bfbab7`; station `#71726b` | `t6k_6`, `tout_v6` |
| Brown band | Crease (1.72) to about 2.80 | `#3d373d` shade, `#5e4944` sun, 3000s faded to `#7e5e5f`; station `#201d16` | `t6k_6`, `tout_v6` |
| Upper band | About 2.80 to eave | `#bdbebe` | `t6k_6` |
| **Doorways** | Centres 0 and about **±8.15** (±0.15), not the 7000 spacing. Bright frame with rounded corners | A Greater Greater Washington post, read in a search excerpt only, also says the 7000 doors are closer to the car centre | `tout_v7` |
| Windows | 3 per group, outer about 1.52 x 1.03, y 1.86 to 2.90, **pitch 1.63**, group centre ±4.07 | Thick black rubber, no bright frame | `tout_v7` |
| Door windows | About 0.48 wide, y 1.90 to 2.89 | Black rubber | `tout_v7` |
| Cab side window | Outer about 1.06 wide, about 1.1 clear of the door frame. **Bright frame, one vertical bar, and one horizontal bar near the bottom** | Aluminium | `t6k_6`, `tout_v6` |
| Louvre | Grille about 0.55 x 0.2 above the cab window | Aluminium slots | `t6k_6`, `tout_v7` |
| Tricolour | From the front: **red, white, blue**; blue is next to the cab window. Each about 0.08 to 0.11 wide. Full height, bends at the crease, runs over the roof edge. White or bare metal in front of the red | Red `#853432` (6104) to `#b93a4b` (3072); blue `#475a73` to `#1f67b1` | `t6k_6`, `tout_v6` |
| Side sign | **One per side**, on the upper band above the group window nearest the centre door: 1.13 x 0.18, y 2.93 to 3.12, z about ±2.4 | Grey when unlit | `tout_v7`, `t6k_2` |
| M logo | Once, between the end door and the window group. White outlined box with M, "metro" below | White on brown | `t6k_6`, `tout_v6` |
| Car number | On the upper band between door and louvre. Second, smaller number at the crease near the cab | 6104: dark on metal. 3072, 6180: white on black plate. 3270: white on blue plate | `t6k_6`, `tout_v6`, `tout_w6`, `tout_w7` |
| Cabs | **Every car has a cab at one end**, cars run in pairs back to back **[S]** | Striped cabs face each other at joints 2/3, 4/5 and 6/7 | Wikipedia; `tout_v7` |
| Silver wrap | About a dozen 3000 and 6000 cars have grey vinyl over the brown **[S]** | `tout_w7`, `tout_v7` | Wikipedia |

### A6. Old type, front

Heights **[E]**, plus or minus 0.06, from `t6k_2` and `tout_v6`.

| Part | Position | Look |
|---|---|---|
| Two cast frames | Each side of the door, standing **forward** of it by roughly 0.15 | Silver-grey, rounded, with a deep bevel to the brown panel |
| Brown panels and door | Down to about y 1.05 | `#261f27` to `#3d373d`, semi-gloss |
| Windshields | Glass y about 1.85 to 2.95. 6000: thick black rubber, rounded corners. 3000: squarer, thinner edge | Wiper on the driver's side |
| Top marker lamps | One small housing on top of **each** frame, two lenses | White lit in service |
| Lamps | y about 1.30, headlamp inside, tail lamp outside, wide steel ring | Warm headlamp. Tail lens: red on 6024, grey-dark on 3072 |
| Red label | Right-hand panel, y about 1.60 to 1.78 | Same words as on the 7000 |
| Sign | Above the door in the recess. 6024: "GREEN" in **capitals**, orange dots, green bars | Black field |
| Chains | Black sleeved chains hanging down the outer and inner frame edges | Obvious from the platform |
| Door hardware | Three silver hinges, grab irons both sides | |
| Bumper | Three sections, four ribs, bare aluminium | |
| Coupler | Orange boxes lettered DO NOT STEP, orange hose | |

### A7. Station light around the train

| Item | Truth | Source |
|---|---|---|
| Overall light | Warm and low, vault `#bfa068`, but the car interiors are much **cooler and brighter**: wall `#b4c5d5`, blown to `#f8f8f7` from across the tracks. That contrast is the strongest "Metro" cue | `t7k_1`, `t7k_7` |
| Seats through the glass (7000) | Navy `#2a3f69` | `t7k_1` |
| Granite edge | `#513a1e` to `#574827` underground; `#6e7771` overcast | `t7k_1`, `t7k_7`, `t7k_4` |
| Tactile strip, tile | `#513821`, `#85542f` underground | `t7k_1` |
| Track-bed lights | Bright continuous strip; WMATA fitted LEDs at all 48 underground stations by August 2020 | `t7k_7`; Progressive Railroading |
| Edge lamps, colour | **White** `#eed9ba` to `#fffef1` in both underground photos and in the late 2022 or newer Loudoun photo. **Red** in the 2014 open-station photos; red ones were announced from 2007 and 2010 | `t7k_1`, `t7k_7`, `tout_w9`, `tout_v5` |
| Edge lamps, behaviour | Red type: steady at 50 % power, flashing at 100 % while a train approaches **or stands in the station** | Progressive Railroading, 17 Aug 2010 |

---

## B. Differences in the model, most noticeable first

1. **No crease, too little lean.** Model: one straight lean of about 0.064 per m from the bottom, widest at the bottom. Fix: replace the `LEAN` line with the half-width table in A1, applied to doors, frames, glass and signs too. Top-to-widest ratio should fall from about 0.90 to 0.85.
2. **Too many ribs, too low.** Model: 9 from y 0.56 to 1.395, which turn to shimmer far away. Fix: 6 beads, pitch 0.082, y 0.99 to 1.40, narrow bright line plus dark line, smooth below, fade to a flat average with distance.
3. **7000 windows are the wrong shape.** Model glass 1.076 x 0.766. Fix: 0.98 x 0.84, y 1.92 to 2.76, frame 0.07, pitch 1.28 not 1.35, radius 0.08.
4. **7000 front: lower half too low.** Threshold 0.70 to 0.745 becomes 0.965 to 1.03. Headlamps y 1.05 to 1.232. Tail lamps 1.145 to 1.346. M box 0.92 to 1.585 becomes 1.34 to 1.76, with "metro" at 1.21 to 1.30. Label 1.475 to 1.64 becomes 1.63 to 1.79. Bumper 0.45 to 0.70 becomes 0.775 to 0.965. Windshield bottom about 1.72 becomes 1.94.
5. **Cabs only at the ends of the train.** `placeTrains` uses `c===0||last`. Fix for 7000: A-B-B-A groups, six cars A-B-B-A-B-A. Fix for old: every car has one cab, in back-to-back pairs. Cab cars get even numbers on the 7000.
6. **Old type: door spacing.** Model uses ±7.35 for both. Old: ±8.15; windows 1.52 outer, pitch 1.63, group centre ±4.07 (model 1.38, 1.48, ±3.17). The game's boarding points must follow the doors.
7. **Old type: stripes reversed and too far back.** Model from the front: blue, white, red, each 0.16. Fix: red, white, blue, each about 0.10, moved out to the cab corner, over the roof edge. The car number must not sit on them; `shots/tout_s6.jpg` shows 6144 printed across the stripes.
8. **Steel finish.** Model side `#aea086` to `#beb39e` with strong dark blotches (`shots/tout_s7.jpg`). Fix: station result near `#a78b5d`, fewer and broader reflections at about a third of the contrast (my judgement), fine horizontal brushing, weld dimples, and on the far side a bright band below y 1.4 from the track-bed lights.
9. **Old side sign.** Model: two per side, inside the glass at y 2.50 to 2.63. Fix: one per side, on the upper band, y 2.93 to 3.12, over the window nearest the centre door.
10. **Interiors seen from the platform.** Model wall `#c6c1b9`, seat `#555674`. Fix: cool white near `#b4c5d5` and clearly the brightest large area; seats `#2a3f69`.
11. **Doorways too square and flat.** Fix: corner radius 0.08 to 0.10, leaves back 0.05, bend at 1.72, door windows up to y 1.885 to 2.79 (model 1.70 to 2.71). Drop the heavy black ring to a thin edge.
12. **Sign lettering.** Model uses smooth Helvetica. Fix: real dot letters, one-dot strokes, caps 9 of 16 rows, field dark grey not black, pill raised from 2.795–2.985 to 2.875–3.06. Old front signs in capitals on 6024 (see D).
13. **Car ends and joints.** The model has two barriers per side, but they are thin, smooth and dark, at y 1.18 and 1.98 (`shots/tout_j7.jpg`). Fix: bright steel coils 0.056 across with black end caps at y 1.25 and 1.85. Add bolted end windows with blue-white glow, a lamp pocket and grab irons. On 7000 cab corners add the stowed coils at x ±1.36.
14. **Lamps.** Unlit tail lens dark grey, not dark red, in a teardrop recess. Headlamp warm with a hot centre, not a flat white disc. Door-open lamp red `#ff2a20`, not orange.
15. **Old front lacks its furniture.** Add top marker lamps, red label, hanging chains, hinges, forward-standing frames, grey bevel; raise the windshield bottom from about 1.64 to 1.85; add the horizontal bar and louvre at the cab side window.
16. **Platform edge.** Granite `#706352` to `#877862` is too light; aim for `#513a1e` to `#574827`. Tile `#4f2c1f` is too dark and red; aim for `#85542f`. Lamp steady level is 0.18 against a flash of 4.2; raise it to about half of the flash peak and keep flashing while the train stands.
17. **Car numbers.** Use white on a black plate for 7000 cars and most old cars; dark on metal is fine for early 7000s.
18. **Mask colour.** One uniform `#050608`. Split it: side panels `#2b2929`, centre door `#0f171e`, rougher.
19. **Cab corner flares outward at the bottom.** It should tuck in to x 1.34 at y 0.60.
20. **Small items.** US flag by a door; the red triangle; yellow stickers on the orange boxes; some old cars in silver wrap.

---

## C. Right already, do not change

- Car length, overall height, floor 1.03, platform gap and level.
- 7000 door positions (±7.35 fits the photos within 0.3) and door width and height.
- Two sign pills per side on the 7000, over the middle window; coloured bar on the left.
- Pixel M cloud: place, size and cab-car-only use.
- Black mask between silver corners, with the diagonal lower cut (move it, keep the idea).
- Lamp layout: headlamp inside, tail lamp outside and higher; white marker inside, red outside.
- Label wording and its side; wiper on the driver's side; front sign shows the line name with a bar each side.
- Orange coupler boxes and hose.
- Old type: brown band between aluminium bands, smooth lower body, M logo in a white outline, black window rubbers, aluminium bumper.
- Edge lamps: white underground, about 0.9 m apart, black ring, flash on arrival.
- Warm, low station light with a bright track-bed strip.

## D. Not established

- **Exact drawings.** WMATA's PDFs returned 404. The 50 in door opening and 10 ft floor width come from a search excerpt only.
- **Eave half-width** (1.31 ± 0.04) and the exact roof curve.
- **Old type cab end.** Cab window, stripes and body end do not quite add up between `t6k_6` and `tout_v7`; positions near the cab are ±0.15. Old front heights are ±0.06.
- **Edge lamp colour by station today.** I found no current list. Red was announced for some stations in 2007 and 2010; the recent photos I have show white. The 50 % and 100 % rule is documented only for the red type, and the flash rate is not documented anywhere I looked.
- **Which 7000 cars have black number plates**, and since when.
- **True light level** in lux and colour temperature; only camera colours are given.
- **Rib profile depth.** Only pitch and shadow width can be read.
- **Underfloor equipment** of the 7000: seen only as dark shapes.
- **Red side text.** In `t7k_7` the Red Line side text looks red-orange, in others amber. This may be camera overload.
- **Hex values marked (by eye)** were judged on screen, not sampled, because the area is tiny or blown out.
- **Capitals on the old front sign** are seen on one car (6024, about 2007 to 2015); I could not confirm that today's signs still use them.

## Sources

- Wikipedia, rolling stock (dimensions, consists, barriers, wraps): https://en.wikipedia.org/wiki/Washington_Metro_rolling_stock
- Kawasaki, 7000 series order (23 m x 3.1 m x 3.3 m, stainless): https://global.kawasaki.com/en/corp/newsroom/news/detail/ba_c3100528_1.html
- Mass Transit, first 7000 cars (stainless body, four-car sets): https://www.masstransitmag.com/rail/press-release/11289490/wmata-washington-metropolitan-area-transit-authority-metro-welcomes-first-7000-series-railcars
- Progressive Railroading, red edge lights, 17 Aug 2010: https://www.progressiverailroading.com/passenger_rail/news/WMATA-installs-platform-warning-lights--24129
- Washington Examiner, red lights replace white, 8 Jun 2007: https://www.washingtonexaminer.com/?p=1625750
- Progressive Railroading, LED lighting at 48 stations, Aug 2020 (search excerpt): https://progressiverailroading.com/passenger_rail/news/WMATA-finishes-lighting-upgrades-at-48-underground-stations--61424
- Greater Greater Washington, door positions (search excerpt; page refused access): https://ggwash.org/post/33574/why-cant-metro-label-escalators-walk-left-stand-right-or-label-where-doors-will-stop-on-the-platform
- Wikimedia Commons (https://commons.wikimedia.org/wiki/File:NAME): `Metro_7000-Series_railcar_debut_-19-_(11807268383).jpg` = tout_v4; `Metro_7000-Series_railcar_debut_4.jpg` = tout_v5; `WMATA_1987_Breda_3000_series_arriving_Greenbelt_and_getting_ready_to_return_to_Huntington.jpg` = tout_v6; `WMATA_Rehab_Breda_3070-3071_in_the_Vinyl_Wrap.jpg` = tout_v7; `WMATA 7000 Series "Chain Barriers"` = tout_w2; `WMATA 7000 Series "Rubber Barriers".jpg` = tout_w3.
- Model pictures: `shots/tout_plat7.jpg`, `tout_f7.jpg`, `tout_f6.jpg`, `tout_q6.jpg`, `tout_s7.jpg`, `tout_s6.jpg`, `tout_j7.jpg` (27 Dec 2026).
