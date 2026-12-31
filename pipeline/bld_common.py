"""Shared parts of the building massing pipeline (see buildings.py)."""
import sys,json,pickle,math,re,time,os
import numpy as np, shapely
from shapely import STRtree, Polygon
from shapely.geometry.polygon import orient
from config import *
import dcb
C=RAW/"bldcache"; C.mkdir(exist_ok=True)
SKIP={"Fountain","Memorial"}
NW=3
def save(n,a):
    """write then rename: other processes may have the old file mapped"""
    np.save(C/f"tmp_{n}.npy",a); os.replace(C/f"tmp_{n}.npy",C/f"{n}.npy")
def feats(n): return json.load(open(RAW/f"vec/{n}.json"))["features"]
def polys_of(g): return [p for p in shapely.get_parts(shapely.make_valid(g)) if p.geom_type=="Polygon"] if g.geom_type!="Polygon" or not g.is_valid else [g]
def biggest(g):
    if g.geom_type=="GeometryCollection" or g.geom_type.startswith("Multi"):
        q=[p for p in shapely.get_parts(shapely.make_valid(g)) if p.geom_type in("Polygon","MultiPolygon")]; q=[r for p in q for r in shapely.get_parts(p)]
        return max(q,key=lambda p:p.area) if q else None
    return g if g.geom_type=="Polygon" else None
def esri(g):
    """esri rings (outer clockwise, holes ccw) -> valid shapely polygon(s) in local x,z"""
    R=[np.array(r,float)[:,:2] for r in g.get("rings",[]) if len(r)>3]
    if not R: return None
    R=[np.c_[r[:,0]-OX,OY-r[:,1]] for r in R]
    G=Polygon(R[0]) if len(R)==1 else None
    if G is None:
        G=Polygon(); 
        for r in sorted(R,key=lambda r:-abs(Polygon(r).area)): G=G.symmetric_difference(shapely.make_valid(Polygon(r)))
    return G if G.is_valid else shapely.make_valid(G)
def clean(p):
    p=biggest(p) if p is not None else None
    if p is None or p.area<4: return None
    q=biggest(p.simplify(0.12)); 
    if q is None: return None
    o=biggest(q.buffer(-.18,join_style="mitre",mitre_limit=2).buffer(.18,join_style="mitre",mitre_limit=2)) # spikes and slivers
    if o is not None and o.area>q.area*.8 and q.area-o.area>.6: q=biggest(o.simplify(0.12)) or q
    if q.interiors: q=Polygon(q.exterior,[r for r in q.interiors if Polygon(r).area>6])
    return shapely.set_precision(q,.001) if q.area>4 else None
# ---------------------------------------------------------------- prep
def prep():
    import rasterio; from rasterio.features import rasterize; from rasterio.transform import Affine
    B=feats("buildings"); P=[];D=[];n0=len(B)
    for b in B: P.append(clean(esri(b["g"])) if b["g"] else None); D.append((b["a"].get("DESCRIPTION") or "Building").strip())
    del B
    dsm=rasterio.open(RAW/"ras/dsm.tif").read(1); dtm=rasterio.open(RAW/"ras/dtm.tif").read(1)
    save("dsm",dsm); save("dtm",dtm)
    def hat(x,z):
        i,j=int((z-ZMIN)*2),int((x-XMIN)*2)
        return float(dsm[i,j]-dtm[i//2,j//2]) if 0<=i<dsm.shape[0] and 0<=j<dsm.shape[1] else None
    # OSM: tags by overlap, plus buildings that DC does not have (new construction, Rosslyn)
    O=json.load(open(RAW/"osm/buildings.json"))["elements"]; og=[];ot=[]
    for e in O:
        t=e.get("tags",{})
        if e["type"]=="way": rs=[e.get("geometry",[])]
        else: rs=[m["geometry"] for m in e.get("members",[]) if m.get("role")=="outer" and m.get("geometry")]
        for r in rs:
            if len(r)<4 or any(p is None for p in r): continue
            g=np.array([(p["lon"],p["lat"]) for p in r]); e_,n_=to_sp.transform(g[:,0],g[:,1]); q=biggest(shapely.make_valid(Polygon(np.c_[e_-OX,OY-n_])))
            if q is not None and q.area>4: og.append(q); ot.append(t)
    del O
    bt=STRtree([p if p is not None else Polygon() for p in P]); extra=[]
    PA=np.array([p if p is not None else Polygon() for p in P])
    for pas,q,t in [(0,q,t) for q,t in zip(og,ot)]+[(1,q,t) for q,t in zip(og,ot)]:   # second pass: Virginia side without LiDAR
        if "building" not in t or t["building"]=="no" or q.area<60: continue
        c=bt.query(q,"intersects")
        if len(c) and shapely.area(shapely.intersection(PA[c],q)).sum()>.3*q.area: continue
        x,z=q.representative_point().coords[0]; h=hat(x,z)
        if (pas==0 and (h is None or h<4)) or (pas==1 and not(h is not None and h<.01 and x<-2650 and z>-1000)): continue
        k=clean(q)
        if k is None: continue
        if any(k.intersects(P[i]) for i in range(n0,len(P)) if P[i] is not None): continue
        extra.append(dict(id=len(P),tags=t,ring=[[round(a,2),round(b,2)] for a,b in k.exterior.coords])); P.append(k); D.append("Building")
    json.dump(extra,open(RAW/"bldextra.json","w")); print("extra",len(extra))
    PA=np.array([p if p is not None else Polygon() for p in P]); cen=shapely.centroid(PA)
    tile=[None if p is None else (int(math.floor(c.x/TILE)),int(math.floor(c.y/TILE))) for p,c in zip(P,cen)]
    tile=[t if t and I0<=t[0]<I1 and J0<=t[1]<J1 else None for t in tile]
    pickle.dump(dict(P=[None if p is None else shapely.to_wkb(p) for p in P],desc=D,tile=tile,n0=n0),open(C/"tmp_base.pkl","wb")); os.replace(C/"tmp_base.pkl",C/"base.pkl"); print("polys",len(P),sum(t is not None for t in tile),time.process_time())
    # class raster 0.5 m: 1 street or sidewalk, 2 alley or parking, 3 building
    tr=Affine(.5,0,XMIN,0,.5,ZMIN); sh=dsm.shape; del dsm,dtm
    S=[];A=[]
    for f in feats("road"):
        d=(f["a"].get("DESCRIPTION") or "")
        g=esri(f["g"]) if f["g"] else None
        if g is None or g.is_empty or "Drive" in d: continue
        (A if d in("Alley","Parking Lot") else S).append(g)
    for f in feats("sidewalk"):
        if f["g"] and "Side" in (f["a"].get("DESCRIPTION") or ""):
            g=esri(f["g"]); 
            if g is not None and not g.is_empty: S.append(g)
    K=np.zeros(sh,np.uint8)
    for v,G in((1,S),(2,A),(3,[p for p,t in zip(P,tile) if t and p is not None])): rasterize([(g,v) for g in G],out=K,transform=tr)
    save("class",K); print("class",np.bincount(K.ravel())); del K,S,A
    attrs(PA,tile,og,ot,extra)
HK=["ADDRESS","ARCHITECT","ARCHITECTGROUP","BUILDER","MATERIAL","FRONTMATERIAL","STONETYPE","STORIES","DATE_","PURPOSE","ROOFTYPE","ROOFMATERIAL","HOUSE_TYPE","FACADE","NOTES","FEATURES","MAPYEAR"]
OK=["name","building","building:levels","height","roof:shape","roof:levels","building:material","building:colour","roof:colour","roof:material","amenity","office","shop","tourism","historic","operator","religion","denomination","start_date","architect","wikidata","addr:housenumber","addr:street","min_height","building:min_level"]
def attrs(PA,tile,og,ot,extra):
    bt=STRtree(PA); A=[{} for _ in PA]
    def best(gs,recs,key,keys):
        gs=np.array(gs,object); a,b=bt.query(gs,"intersects"); ar=shapely.area(shapely.intersection(gs[a],PA[b])); pa=shapely.area(PA[b]); sc={}
        for i,j,v,p in zip(a,b,ar,pa):
            f=v/p
            if f<.3: continue
            f-=.15*min(1,gs[i].area/p-1) if gs[i].area>p else 0
            f+=.05*bool(recs[i].get("name"))
            if f>sc.get(j,(0,))[0]: sc[j]=(f,i)
        for j,(f,i) in sc.items():
            r={k:recs[i][k] for k in keys if recs[i].get(k) not in(None,"","0",0)}
            if r: A[j][key]=r
    H=feats("hist"); g=[esri(f["g"]) if f["g"] else Polygon() for f in H]; best([x if x is not None else Polygon() for x in g],[f["a"] for f in H],"hist",HK); del H
    best(og,ot,"osm",OK)
    L=feats("ssl"); g=[esri(f["g"]) if f["g"] else None for f in L]
    best([x if x is not None else Polygon() for x in g],[f["a"] for f in L],"ssl",["PROPTYPE","USECODE","PREMISEADD","LANDAREA","STREETNAME"])
    # names of things inside the footprint
    pickle.dump(A,open(C/"attr.pkl","wb")); print("attrs",{k:sum(k in a for a in A) for k in("hist","osm","ssl")})
# ---------------------------------------------------------------- shared state for the workers
S={}
def load():
    b=pickle.load(open(C/"base.pkl","rb")); S.update(b); S["P"]=np.array([Polygon() if p is None else shapely.from_wkb(p) for p in b["P"]]); S["tree"]=STRtree(S["P"])
    for k in("dsm","dtm","class"): S[k]=np.load(C/f"{k}.npy",mmap_mode="r")
    S["attr"]=pickle.load(open(C/"attr.pkl","rb"))
def ground(x,z):
    d=S["dtm"]; r=np.clip(((np.asarray(z)-ZMIN)).astype(int),0,d.shape[0]-1); c=np.clip(((np.asarray(x)-XMIN)).astype(int),0,d.shape[1]-1); return d[r,c]
def outline_ground(p):
    L=max(p.length,1); n=int(np.clip(L/3,6,160)); q=shapely.line_interpolate_point(p.exterior,np.linspace(0,L,n,endpoint=False)); g=ground(shapely.get_x(q),shapely.get_y(q)); return float(g.min()),float(np.median(g)),float(g.max())
def pool(fn,jobs):
    import multiprocessing as mp
    with mp.get_context("fork").Pool(NW,maxtasksperchild=40) as p: yield from p.imap_unordered(fn,jobs)
def by_tile():
    T={}
    for i,t in enumerate(S["tile"]):
        if t and not S["P"][i].is_empty: T.setdefault(t,[]).append(i)
    return T
