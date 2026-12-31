#!/bin/bash
# The Virginia bank from the 14th Street Bridges to the south end of National Airport: ground, water, roads, trees, buildings and map. Written once for this area; run from anywhere: pipeline/dca/run.sh fetch|ground|buildings|trees|map|flights
# Works in raw/dca. base/ holds the city's own files as they were before the area was added, so every step can be run again.
set -e
H=$(cd "$(dirname "$0")" && pwd); R=$(cd "$H/../.." && pwd); P=${PYTHON:-python}; mkdir -p "$R/raw/dca"; cd "$R/raw/dca"
case $1 in
fetch)
  B=3621304 # last commit without the bank
  for f in terrain.bin waterdepth.bin nav/decks.bin trees/trees.bin groundfar/mesh.bin; do mkdir -p "base/$(dirname $f)"; git -C "$R" show "$B:public/data/$f" > "base/$f"; done
  for d in ground bldfar; do mkdir -p base/$d; for f in $(git -C "$R" ls-tree --name-only "$B" public/data/$d/); do git -C "$R" show "$B:$f" > "base/$d/$(basename "$f")"; done; done
  mkdir -p base/map base/x; for f in $(git -C "$R" ls-tree --name-only "$B" public/ui/map/); do git -C "$R" show "$B:$f" > "base/map/$(basename "$f")"; done
  for f in bldrec.bin bldsigns.json places.json streets.json; do git -C "$R" show "$B:public/data/$f" > base/x/$f; done
  for d in bld bldseg; do git -C "$R" show "$B:public/data/$d/index.json" > base/x/${d}_index.json; done
  $P "$H/ept.py" VA_NorthernVA_1_B22 -1700 1100 700 5750 15 lid15.npz
  $P "$H/ort.py" 2025 o25.npy; $P "$H/ort.py" 2009 o09.npy
  $P "$H/ov.py" buildings/building buildings/building_part transportation/segment base/infrastructure base/land base/land_use base/water base/land_cover
  for y in 2023 2024 2025; do $P "$H/b43.py" $y; done
  echo "By hand: Reporting Carrier On-Time Performance, October 2026, from transtats.bts.gov as raw/dca/bts/oct.zip" ;;
ground) for s in ras mask zone shapes feats paint groundmesh south; do $P "$H/$s.py"; done ;;
buildings) $P "$H/bprep.py"; $P "$H/fac.py"; rm -rf out/bld out/bldseg out/bldfar; for c in prep regions tidy mesh; do DC_AREA="dca:-5,2,5,22" $P "$R/pipeline/buildings.py" $c; done; DC_AREA="dca:-5,2,5,22" $P "$R/pipeline/facades.py" --roof; $P "$H/bput.py" ;;
trees) $P "$H/trees.py"; $P "$H/trput.py" ;;
map) $P "$H/foot.py"; $P "$H/mapput.py"; $P "$R/pipeline/widemap.py" outline ;;
flights) $P "$R/pipeline/flights.py" ;;
*) sed -n 2,3p "$0" ;;
esac
