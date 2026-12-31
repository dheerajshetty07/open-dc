"""Street life of a grown area (pipeline/grow.py) put into public/data after its own runs: litter cans, benches, tables and letter boxes, bike lane paint and posts, hedges.
  DC_AREA="howard:2,10,-18,-12" python pipeline/grow_life.py
Safe to run again, and after any other change to the files: only the new tiles' own files are replaced, and in the shared lists only what stands on the new ground.
Order with DC_AREA set, raw data in raw/howard: overture.py <folder>, roads.py, bike_facts.py, bike_clear.py, ground.py (the new tiles), ground_bike.py, props.py (the new tiles), signs.py (the new tiles), grow_life.py, roads_join.py, buses_join.py;
shop names: stores_fetch.py overture_arrow osm_undated dc, stores.py --walls, facades.py, grow_rec.py save, grow_rec.py."""
import json,shutil,numpy as np
from config import *
from grow import NEW,PUB,ZOLD,inb
import dcb
def files():
    for d in ("ground","props","signs"):
        n=0
        for i,j in NEW:
            f=OUT/d/f"{i}_{j}.bin"
            if f.exists() and f.read_bytes()!=(PUB/d/f.name).read_bytes(): shutil.copy(f,PUB/d/f.name); n+=1
        print(d,n,"tiles changed")
def posts():
    m,b=dcb.read(PUB/"bikeway.bin"); _,a=dcb.read(OUT/"bikeway.bin"); k=~inb(b["p"][:,0],b["p"][:,2]); q=inb(a["p"][:,0],a["p"][:,2]); t=np.r_[b["t"].ravel()[k],a["t"].ravel()[q]]
    dcb.write(PUB/"bikeway.bin",dict(m,n=len(t)),dict(p=np.vstack([b["p"][k],a["p"][q]]),t=t)); print("bike lane posts",int(k.sum()),"+",int(q.sum()))
def hedges():
    """barrier=hedge of OpenStreetMap, as trees_build.py builds it: .9 m wide, 1.05 m high unless the map says otherwise"""
    m,b=dcb.read(PUB/"trees/plant.bin"); H=b["hedge"]; k=~inb((H[:,0]+H[:,2])/2,(H[:,1]+H[:,3])/2); o=[]; p=RAW/"osm_new/land.json"
    for e in json.loads(p.read_text())["elements"] if p.exists() else []:
        if e.get("tags",{}).get("barrier")!="hedge": continue
        c=[ll(q["lon"],q["lat"]) for q in e.get("geometry",[])]; o+=[(*u,*v,.9,1.05) for u,v in zip(c,c[1:]) if inb(np.array([(u[0]+v[0])/2]),np.array([(u[1]+v[1])/2]))[0] and np.hypot(u[0]-v[0],u[1]-v[1])>.3]
    dcb.write(PUB/"trees/plant.bin",m,{**b,"hedge":np.vstack([H[k],np.array(o,np.float32).reshape(-1,6)]).astype(np.float32)}); print("hedge pieces",int(k.sum()),"+",len(o))
if __name__=="__main__": files(); posts(); hedges()
