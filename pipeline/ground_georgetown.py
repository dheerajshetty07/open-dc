"""Ground tile round the Georgetown Car Barn with local corrections that the 1 m terrain cannot hold (model: landmarks/gt_carbarn.mjs):
 1. the Exorcist steps: the lidar surface is a smooth slope that would bury the stair and the stone retaining wall beside it, so the ground is stepped down below both;
 2. the terrain climbs up to 1.5 m against the M Street front of the barn (smear from the roof); here the sidewalk keeps the level it has at the kerb side.
run after any rebuild of the tile: .venv/bin/python pipeline/ground_georgetown.py   (tile -12_-7)"""
import sys,time,numpy as np
from shapely.geometry import box
from shapely.strtree import STRtree
import ground
def fix(r):
    y=lambda z:17.35+(-1766.0-z)*16.1/26.8; r.gt=[]
    zs=np.arange(-1792.9,-1766.4,1.5)
    for a in zs: r.gt.append((box(-3031.85,a,-3026.7,min(a+1.5,-1766.4)),round(float(y(min(a+1.5,-1766.4)))-.7,2),"concrete",(140,135,125)))
    r.gt+=[(box(-3049,-1769,-3031.85,-1764.6),17.2,"asphalt",(76,77,79)),(box(-3031.85,-1766.4,-3026.7,-1764.6),17.2,"asphalt",(76,77,79)),(box(-3049,-1773.95,-3031.85,-1769),16.4,"concrete",(140,135,125)),(box(-3049,-1780.5,-3032.2,-1773.95),32.35,"grass",(0,0,0))]
    h=r.h
    def h2(k,P):
        if k=="Hb":
            m=(P[:,0]>-3028)&(P[:,0]<-2960)&(P[:,1]>-1743)&(P[:,1]<-1736)
            if m.any(): P=P.copy(); P[m,1]=-1736.
        return h(k,P)
    r.h=h2; rm=ground.region_mesh
    def mesh(r_,bx,F,*a): return rm(r_,bx,F+[(g.intersection(bx),-9,(m,c,"C",v,0)) for g,v,m,c in r.gt if g.intersection(bx).area>.1],*a)
    ground.region_mesh=mesh; return r
if __name__=="__main__":
    r=fix(ground.R())
    for k in sys.argv[1:] or ["-12_-7"]: t=time.time(); print(*ground.tile(r,*map(int,k.split("_"))),f"{time.time()-t:.1f}s",flush=True)
