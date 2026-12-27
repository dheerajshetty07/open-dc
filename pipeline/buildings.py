"""Building massing: footprints + roof3d + 2024 LiDAR -> public/data/{bld,bldfar,bldseg}, raw/bldmeta.jsonl
  python pipeline/buildings.py prep      footprints, class raster, attribute joins      -> raw/bldcache/base.pkl, class.npy, attr.pkl
  python pipeline/buildings.py regions   roof levels per building (roof3d, DSM, simple)  -> raw/bldcache/reg_*.pkl     [--simple]
  python pipeline/buildings.py tidy      neighbour bleed, tree crowns, rows, ledges      -> raw/bldcache/tidy.pkl   (after regions)
  python pipeline/buildings.py mesh      tiles, far blocks, collision, bldmeta.jsonl     [--tiles i_j,i_j] (only those tiles, no far or meta) [--dry] (leave them in raw/bldcache/out)
  (mesh also runs bld_skyline.py: far-only buildings outside the box; then run facades.py)
Building id = index into raw/vec/buildings.json features; ids from len(features) up = OSM buildings missing there (raw/bldextra.json).
Notes on the buffers: u runs left to right seen from outside. One run = one straight wall, even when its top steps or forms a gable: then
wdim.y is the eave (lowest top of the run) and vertices with v > wdim.y are gable. Wall tops include the parapet. meta.scale maps i16 to metres."""
import sys
from bld_common import *
if __name__=="__main__":
    a=sys.argv; cmd=a[1]; T=a[a.index("--tiles")+1].split(",") if "--tiles" in a else None
    if cmd=="prep": prep()
    if cmd=="regions": import bld_regions; load(); bld_regions.run("--simple" in a,T)
    if cmd=="tidy": import bld_tidy; load(); bld_tidy.run()
    if cmd=="mesh": import bld_mesh; load(); bld_mesh.run(T,"--dry" in a)
    if cmd=="skyline": import bld_mesh,bld_skyline; load(); bld_mesh.load_regions(); bld_mesh.clear(); bld_skyline.run()
