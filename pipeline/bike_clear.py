"""Takes parked cars out of the separated bike tracks: public/data/roads.bin is rewritten with cars that overlap a track moved outside its buffer when that spot is clear of traffic lanes and
other parked cars, else dropped; the painted parking bays outside the tracks are then filled to about 78 % where no traffic lane runs. Also prints the metres of traffic lane that still run inside a track (that needs roads.py). Run after roads.py: .venv/bin/python pipeline/bike_clear.py"""
import sys,os,json,math,collections,warnings; warnings.filterwarnings("ignore")
import numpy as np,shapely,dcb,ground_bike as gb
from pathlib import Path
from scipy.spatial import cKDTree
from config import OUT,RAW
def main():
    B=gb.bands(); g=[b[0] for b in B]; T=shapely.STRtree(g); f=OUT/"roads.bin"; meta,b=dcb.read(f); P=b["park"].astype(float)/50; H=b["parkh"].ravel()/1e4; n=len(P)
    U=np.c_[np.sin(H),np.cos(H)]; V=np.c_[-U[:,1],U[:,0]]; X=P[:,:2].copy()
    def rect(k,x): u,v=U[k]*2.45,V[k]*.95; return shapely.polygons(np.stack([x+u+v,x-u+v,x-u-v,x+u-v],1))
    R=rect(np.arange(n),X); a,t=T.query(R,predicate="intersects"); hit=collections.defaultdict(list); [hit[i].append(j) for i,j in zip(a,t)]
    L=[l for l in json.load(open(RAW/"tmp/lanes.json")) if len(l["p"])>1]; lg=[shapely.LineString(l["p"]) for l in L if l["k"]==0]; TL=shapely.STRtree(lg); keep=np.ones(n,bool); mv=lost=0; tr=shapely.STRtree(R); names=collections.Counter()
    for i,js in hit.items():
        names[B[js[0]][1]]+=1; best=None
        for s in np.arange(.3,4.2,.1):
            for sg in(1,-1):
                x=X[i]+V[i]*s*sg; r=rect(np.array([i]),x[None])[0]
                if len(T.query(r,predicate="intersects")) or len(TL.query(r,predicate="dwithin",distance=.6)): continue
                if any(k!=i and k not in hit for k in tr.query(r,predicate="intersects")): continue
                best=x; break
            if best is not None: break
        if best is None or np.linalg.norm(best-X[i])>4: keep[i]=False
        else: X[i]=best; mv+=1
    C=b["parkc"].ravel(); rng=np.random.default_rng(11); Y=P[:,2]; kd=cKDTree(P[:,:2]); g2=shapely.STRtree(rect(np.flatnonzero(keep),X[keep])); add=[]; lng=np.arange(0)
    for q in gb.BAYS:
        l=shapely.LineString(q); x=2.9
        while x+2.7<l.length:
            c,e,h=(np.array(l.interpolate(x+t).coords[0]) for t in(0,-1,1)); x+=5.8+rng.random()*.5
            if rng.random()>.78: continue
            u=(h-e)/np.hypot(*(h-e)); v=np.array([-u[1],u[0]]); r=shapely.Polygon([c+u*2.45+v*.95,c-u*2.45+v*.95,c-u*2.45-v*.95,c+u*2.45-v*.95])
            if len(TL.query(r,predicate="dwithin",distance=.35)) or len(g2.query(r,predicate="intersects")) or len(T.query(r.buffer(-.1),predicate="intersects")): lost+=1; continue
            d,k=kd.query(c); add.append((c[0],c[1],np.nan,math.atan2(u[0],u[1]),C[k]))
    b=dict(b); q=b["park"].copy(); q[:,:2]=np.round(X*50); b["park"]=q[keep]; b["parkh"]=b["parkh"][keep]; b["parkc"]=b["parkc"][keep]
    if add:
        import ground; A=np.array(add); y=ground.R().h("Hr",A[:,:2]); near=kd.query(A[:,:2])[1]; dy=np.median(P[:,2]-ground.R().h("Hr",P[:,:2])); A[:,2]=y+dy
        b["park"]=np.r_[b["park"],np.round(A[:,:3]*50).astype(q.dtype)]; b["parkh"]=np.r_[b["parkh"],np.round(A[:,3:4]*1e4).astype(b["parkh"].dtype).reshape(-1,*b["parkh"].shape[1:])]; b["parkc"]=np.r_[b["parkc"],A[:,4:5].astype(b["parkc"].dtype).reshape(-1,*b["parkc"].shape[1:])]
        print(len(add),"cars added in bays,",lost,"spots refused; level offset",round(float(dy),3))
    o={}
    for k,v in b.items(): o[k]=v
    t=Path(str(f)+".tmp"); dcb.write(t,meta,o); os.replace(t,f)
    m=sum(shapely.length(shapely.intersection(l,g[j])) for l in lg for j in T.query(l,predicate="intersects")); print(n,"parked cars;",len(hit),"stood in a track:",mv,"moved,",int((~keep).sum()),"dropped; by street",names.most_common(8)); print("traffic lanes inside tracks:",round(m),"m")
if __name__=="__main__": main()
