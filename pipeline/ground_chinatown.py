"""Ground tiles round 7th and H NW with two local corrections that ground.py has no data for:
 1. the survey files the stretch of H Street under the Friendship Archway as "Hidden Road", which ground.py only draws below decks, so a kerbed brick strip crossed the street;
 2. slivers between the surveyed sidewalk and the shop fronts fell back to grass; here they are brick like the rest of the walk.
run: .venv/bin/python pipeline/ground_chinatown.py [i_j ...]   (default 4_-5 4_-4)"""
import sys,time
from shapely.geometry import box
from shapely.strtree import STRtree
import ground
def fix(r):
    for k,g in r.V["road"]:
        if k=="Hidden road" and g.intersects(box(1170,-1156,1190,-1135)): r.f.append((g.buffer(.03),34,"asphalt",(76,77,79),"R","street"))
    for b in(box(1077,-1163,1256,-1128),box(1143,-1250,1170,-1041)): r.f.append((b,61,"paver",(116,74,63),"G","orth"))
    r.t=STRtree([x[0] for x in r.f]); return r
if __name__=="__main__":
    r=fix(ground.R())
    for k in sys.argv[1:] or ["4_-5","4_-4"]: t=time.time(); print(*ground.tile(r,*map(int,k.split("_"))),f"{time.time()-t:.1f}s",flush=True)
