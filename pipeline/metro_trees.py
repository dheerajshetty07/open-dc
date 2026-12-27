"""Takes out trees whose trunk stands under a Metro entrance canopy or in an open pit: the tree finder took the glass roofs for crowns. trees.py build calls it at its end.
run: .venv/bin/python pipeline/metro_trees.py [--dry]"""
import json,math,sys,numpy as np,dcb
from config import OUT
def rects():
    for e in json.loads((OUT/"metro_entrances.json").read_text())["entrances"]:
        if e["kind"]=="portal": continue
        if "R" in e: yield e,0,-e["R"],e["R"]+.8,e["R"]+.8; continue
        a,b,h,c=2.5,e["len"]+1.2,e["w"]/2+.2,0 # past the edge, behind it, half width, axis
        if e.get("can"): F,L,W,c=e["can"][:4]; a,b,h=max(a,F),max(b,L-F),max(h+1-abs(c),W/2)
        yield e,c,(a-b)/2,h+.5,(a+b)/2+.5
def hedges(dry=False):
    """the Mall entrance has its own hedge (entrance.js), so the surveyed one round the same pit goes"""
    e=next(e for e in json.loads((OUT/"metro_entrances.json").read_text())["entrances"] if e.get("hedge")); p=OUT/"trees/plant.bin"; m,b=dcb.read(p); h=b["hedge"]; cx,cz=e["x"]+e["down"][0]*e["len"]/2,e["z"]+e["down"][1]*e["len"]/2
    bad=(np.hypot(h[:,0]-cx,h[:,1]-cz)<14)&(np.hypot(h[:,2]-cx,h[:,3]-cz)<14); print(int(bad.sum()),"hedge runs replaced")
    if bad.any() and not dry: dcb.write(p,m,{**b,"hedge":h[~bad]})
def main(dry=False):
    hedges(dry)
    p=OUT/"trees/trees.bin"; m,b=dcb.read(p); x=b["pos"][:,0]*.125+m["x0"]; z=b["pos"][:,1]*.125+m["z0"]; bad=np.zeros(len(x),bool)
    for e,cx,cz,hx,hz in rects():
        s,c=math.sin(e["yaw"]),math.cos(e["yaw"]); u,v=c*(x-e["x"])-s*(z-e["z"]),s*(x-e["x"])+c*(z-e["z"]); q=(abs(u-cx)<hx)&(abs(v-cz)<hz)
        for i in np.flatnonzero(q): print(e["station"],e["exit"],round(float(x[i]),1),round(float(z[i]),1),"h",b["dim"][i,0]*.2)
        bad|=q
    print(int(bad.sum()),"trees out of",len(x)); keep=~bad; n=np.cumsum(np.r_[0,keep])
    if dry or not bad.any(): return
    m["tiles"]=[[i,j,int(n[s]),int(n[s+c]-n[s])] for i,j,s,c in m["tiles"] if n[s+c]>n[s]]; m["n"]=int(keep.sum()); dcb.write(p,m,{k:v[keep] for k,v in b.items()})
if __name__=="__main__": main("--dry" in sys.argv)
