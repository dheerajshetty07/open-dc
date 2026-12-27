# Stores: which shop is where

One list of businesses that are open now and have a street front, for the whole map. It decides the names and kinds of the shop signs. No name is invented: a front with no known tenant stays an unnamed shop, a lobby or a leasing window.

## Files

| File | What it is |
|---|---|
| `pipeline/stores_fetch.py` | downloads the sources to `raw/places/` (about 2 min; arguments `overture`, `osm`, `dc` for one of them) |
| `pipeline/stores.py` | merges, judges and places them (20 to 100 s) |
| `raw/stores.json` | the list: `b` building, `n` sign name, `k` kind number, `cat` category, `num`, `st`, `x`, `z`, `o` order along the wall, `dir` wall direction, `score`, `w` weight, `y` newest year seen, `src` sources, `addr` when the address names another street than the front, `wall:0` when the building has no street wall in the generic model; also `vacant` |
| `raw/stores_by_street.json` | street, then block, then `[house number, name, category, score, building id, sources]`; even numbers first, then odd |
| `raw/places/dropped.json` | everything left out, with the reason (register-only entries too) |
| `pipeline/facades.py` | puts the list on the fronts and writes `public/data/bldsigns.json` |

Rebuild: `cd pipeline && ../.venv/bin/python stores.py && ../.venv/bin/python facades.py` (take the build lock for facades). After `buildings.py` has run, use `stores.py --walls` once.

## How a business gets in

1. Same place and same name (after removing LLC, "restaurant" and the like) is one business.
2. At least one source dated 2025 or later, plus something current: a map edit since 2023, an active licence, a store locator, or a city list. Food and drink also need a licence, the map or a store locator. A single web listing is not enough; those proved unreliable.
3. Out: closure notices (Overture status, cancelled alcohol licences, disused shops in OpenStreetMap), upstairs offices, home businesses, entries known only from a register, and a short list of places known to be shut (`SHUT` in stores.py).
4. A food licence at the spot of a mapped restaurant with no licence of its own is taken as the same place, and the public name is kept.
5. The front follows the address: house number to building, street name to the wall facing that street, then house number order along the wall, then the map point. Each shop gets its own cell, so none overlap.

`score` is the number of independent sources dated 2025 or later. A `shops` entry in `facades/*.json` always wins.

## Counts (27 December 2026)

- 20,094 businesses after merging, 3,587 kept: 3,152 on a street front and 435 in buildings without a generic street wall. Together 2,064 buildings on 223 streets.
- Score 1: 793. Score 2: 1,203. Score 3: 805. Score 4 or more: 786.
- 2,797 shop signs on 1,733 buildings, 712 of them in the style of a known brand (`pipeline/brands.py`). 147 more had no room on the front and 156 sit behind a ground floor that is not a shop front (lobby, arcade, monumental and so on).
- 3,471 fronts are on the street named in the address.
- Left out: closed 584, no source since 2025 527, one web listing only 897, too weak 3,805, register only 10,355, upstairs 177.
- 148 vacant shops known to OpenStreetMap are listed but not marked in the game.

## Spot check: 40 random entries

Drawn with a fixed seed from the entries on a street front, then looked up by web search. The sample was taken before the fixes below.

| Result | Entries |
|---|---|
| Name and address confirmed, with a sign of trading in 2025 or 2026 or the operator's own page | 14 |
| Name and address confirmed, but the second source has no date or is old | 19 |
| Doubtful | 6 |
| Wrong | 1 |

So 33 of 40 names and addresses agree. The error rate is at least 2.5% (1 of 40) and could be 17.5% (7 of 40) if every doubtful one is wrong; the 19 undated ones are not proof that the shop is still open. Some listing sites may share data with our sources, so they are not fully independent. Nobody walked the street.

- Wrong: DC Tavern, 2512 Pennsylvania Avenue, is the licence name of The 51st State at 2512 L Street. Fixed.
- Doubtful: Lalibela Ethiopian (1608 7th NW, other names in use), Bud Love (ordered to stop trading in January 2026, outcome unknown), Pret A Manger (1825 I NW, missing from a December 2025 list), Windsor Inn (1842 16th NW, guests found it shut in December 2025, still bookable in April 2026), European Wax Center (1221 Van SE, its site says temporarily closed), Cotopaxi (the company says 1057 Wisconsin, a September 2026 occupancy certificate says 1053).

The check led to these changes: 15 licence names of mapped places removed, 4 shut places removed (Barneys, Bank of Georgetown, Vapiano, Compass Coffee at 14th and I), street words cut from sign names. Barneys and Bank of Georgetown were removed from general knowledge, not from a page looked up. In the licence-name rule a true second tenant may have been dropped, for example Eleven Zero Seven at 101 Rhode Island Avenue NW.

## Known limits

- The 435 businesses without a street wall are mostly in landmark models: Union Station, CityCenter, the Wharf, Union Market, the Willard (The Occidental, 1475 Pennsylvania Avenue NW) and Chinatown. Those models must place the names themselves, from `stores_by_street.json`.
- Compass Coffee was bought by Caffè Nero in 2026. OpenStreetMap still showed the old name in June 2026, so the old name stays.
- Exact position inside a multi-shop building is a best estimate where the address has one number for all shops.

## Sources and licences

| Source | Used for | Licence |
|---|---|---|
| Overture Maps places, release 2026-12-16.0 (47,198 places in the box) | names, categories, status, dates | CDLA-Permissive-2.0 (Meta, Microsoft, BrightQuery and others); Foursquare part Apache-2.0; AllThePlaces part CC0-1.0 |
| OpenStreetMap, 27 December 2026 (4,308 elements) | names, positions, edit dates, vacant and disused shops | ODbL, © OpenStreetMap contributors |
| DC Open Data: alcohol licences (1,518) and cancellations (504) | open and closed restaurants, bars, shops | CC BY 4.0 |
| DC Open Data: active business licences (3,522) and general business licences (5,170) | second source | CC BY 4.0 |
| DC Open Data: certificates of occupancy since 2016 (16,466) | trade name at an address, floor | CC BY 4.0 |
| DC Open Data: groceries (29), banks (116), pharmacies (104), hotels (149), cigarette licences (256) | second source | CC BY 4.0 |

Personal names were not requested from the licence layers: individual and sole-proprietor licences are filtered out. Sidewalk cafés (333) and the streatery flag were fetched but do not count towards the score.
