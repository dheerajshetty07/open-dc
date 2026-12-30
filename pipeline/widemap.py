"""The full map around the built area. Needs fetch_wide.py and the ground tiles.
public/ui/built.json: outline of the ground tiles that exist, and how far the map goes. `widemap.py outline` writes only this; run it whenever ground tiles are added.
public/ui/wide.bin (DCB): water, woods, parks, airports and roads in cells of 4 km, a coarse copy for zooming out, DC's border, and names. src/ui/wide.js reads it."""
import re,sys,json,numpy as np
from config import *
import dcb
from fetch_wide import X0,X1,Z0,Z1
UI=ROOT/"public"/"ui"; CELL=4096; Q=2; FINE,COARSE=0,1
KIND=["grass","wood","air","water","runway","street","tertiary","link","secondary","primary","trunk","motorway"] # painted in this order; the same list is in src/ui/wide.js
STATE={"24":"Maryland","51":"Virginia"}
SHORT={"Ronald Reagan Washington National Airport":"National Airport","Washington Dulles International Airport":"Dulles Airport"} # on the map; a click gives the full name
def tiles(): return sorted({tuple(map(int,f.stem.split("_"))) for f in (OUT/"ground").glob("*_*.bin")})
def outline(ts):
    """union of the 256 m tiles as a shapely shape"""
    from shapely import box,unary_union
    return unary_union([box(i*TILE,j*TILE,(i+1)*TILE,(j+1)*TILE) for i,j in ts]).simplify(0)
def polys(g): return [p for p in getattr(g,"geoms",[g]) if p.geom_type=="Polygon" and not p.is_empty] if g.geom_type!="GeometryCollection" else [q for p in g.geoms for q in polys(p)]
def lines(g): return [p for p in getattr(g,"geoms",[g]) if p.geom_type=="LineString" and not p.is_empty] if g.geom_type!="GeometryCollection" else [q for p in g.geoms for q in lines(p)]
def rings(g): return [r for p in polys(g) for r in(p.exterior,*p.interiors)]
def flat(r,nd=0): return [int(v) if nd==0 else round(float(v),nd) for p in np.round(np.asarray(r.coords),nd) for v in p]
def write_outline():
    g=outline(tiles()); r=[flat(q)[:-2] for q in rings(g)]
    (UI/"built.json").write_text(json.dumps(dict(extent=[X0,Z0,X1,Z1],rings=r),separators=(",",":"))+"\n"); print("outline",len(tiles()),"tiles,",sum(len(q)//2 for q in r),"corners"); return g
def raw(n): j=json.load(open(RAW/"wide"/f"{n}.json")); return j.get("elements") or j["features"]
def xz(g): e,n=to_sp.transform([p["lon"] for p in g],[p["lat"] for p in g]); return np.array([np.array(e)-OX,OY-np.array(n)]).T
def area(e):
    """an OpenStreetMap way or multipolygon as a shape"""
    from shapely import LineString,Polygon,unary_union,make_valid
    from shapely.ops import polygonize
    if e["type"]=="way": a=xz(e["geometry"]); return make_valid(Polygon(a)) if len(a)>3 and (a[0]==a[-1]).all() else Polygon()
    def side(inner): return unary_union([make_valid(p) for p in polygonize(unary_union([LineString(xz(m["geometry"])) for m in e["members"] if m["type"]=="way" and len(m.get("geometry",[]))>1 and (m["role"]=="inner")==inner]))])
    return side(False).difference(side(True))
def geo(f):
    from shapely import transform,make_valid
    from shapely.geometry import shape
    return make_valid(transform(shape(f["geometry"]),lambda a:np.array(ll(a[:,0],a[:,1])).T))
def build(built):
    from shapely import LineString,Point,Polygon,box,unary_union,line_merge,STRtree,shortest_line
    frame=box(X0,Z0,X1,Z1); hole=built.buffer(-40,join_style="mitre"); out=[] # (level, kind, cell i, cell j, [n x 2 arrays])
    def put(kind,g,close,tol,keep):
        part=polys if close else lines; k=KIND.index(kind); get=(lambda q:[np.asarray(r.coords)[:-1] for r in rings(q)]) if close else (lambda q:[np.asarray(l.coords) for l in lines(q)])
        full=unary_union([p for p in part(g.simplify(tol[1])) if (p.area if close else p.length)>=keep[1]]) if tol[1] else None
        if full is not None: out.append((COARSE,k,0,0,get(full.intersection(frame).difference(hole))))
        ps=[p for p in part(g.difference(hole).simplify(tol[0])) if (p.area if close else p.length)>=keep[0]]; tr=STRtree(ps)
        for i in range((X1-X0)//CELL+1):
            for j in range((Z1-Z0)//CELL+1):
                x,z=X0+i*CELL,Z0+j*CELL; c=box(x-(12 if close else 0),z-(12 if close else 0),x+CELL+(12 if close else 0),z+CELL+(12 if close else 0)).intersection(frame.buffer(100)); h=tr.query(c,predicate="intersects")
                if len(h): r=[a for q in h for a in get(ps[q].intersection(c))]; r and out.append((FINE,k,i,j,r))
    # land and water
    L={k:[] for k in("grass","wood","air","water")}; runway=[]; named=[]
    flow={}
    for e in raw("names"):
        if e["type"]=="way": flow.setdefault(e["tags"]["name"],[]).append(LineString(xz(e["geometry"])))
    flow={n:line_merge(unary_union(g)) for n,g in flow.items()}
    for e in raw("land"):
        t=e["tags"]
        if t.get("aeroway")=="runway": runway.append(LineString(xz(e["geometry"]))); continue
        g=area(e).intersection(frame.buffer(200))
        if g.is_empty: continue
        k="air" if "aeroway" in t else "water" if t.get("natural")=="water" else "wood" if t.get("natural")=="wood" or t.get("landuse")=="forest" else "grass"
        L[k].append(g); n=t.get("name")
        if not n and t.get("water")=="river": m,n=max((f.intersection(g).length,o) for o,f in flow.items()); n=n if m>300 else None # most of the river is mapped without a name; its middle line has one
        if n and g.area>{"air":5e5,"water":1.5e5,"wood":1e12,"grass":3e5}[k]: named.append((k,n,g))
    for k,g in L.items(): put(k,unary_union(g),True,(11 if k=="wood" else 6,60 if k=="wood" else 45),(25000 if k=="wood" else 12000,250000 if k=="wood" else 150000))
    put("runway",unary_union(runway),False,(2,20),(500,500))
    # roads
    R={}; names={}
    for e in raw("roads")+raw("streets"):
        t=e["tags"]; h=t["highway"]; k="link" if h.endswith("_link") else h if h in KIND else "street"
        if t.get("access") in("private","no"): continue
        a=LineString(xz(e["geometry"])); R.setdefault(k,[]).append(a)
        if k in("motorway","trunk","primary"):
            n=t.get("name") or t.get("ref","").split(";")[0].replace(" EXPR",""); n=re.sub(r"^I (?=\d)","I-",re.sub(r" (North|South)(east|west)$",lambda m:" "+m[1][0]+m[2][0].upper(),n))
            if n: names.setdefault((n,KIND.index(k)),[]).append(a)
    for k,g in R.items(): put(k,line_merge(unary_union(g)),False,(5,40 if k in("motorway","trunk","primary","secondary") else 0),(30,600))
    # DC's border: a few metres exact near the built area, looser elsewhere
    dc=geo(raw("border")[0]); ring=np.asarray(polys(dc)[0].exterior.coords); ring=ring[::-1] if Polygon(ring).exterior.is_ccw else ring # outside is on the left when z points down
    near=built.buffer(1500); fine=LineString(ring).simplify(1.5); rough=set(map(tuple,LineString(ring).simplify(8).coords)); ring=np.array([p for p in fine.coords if tuple(p) in rough or near.contains(Point(p))])
    counties=[(f["properties"]["NAME"],f["properties"]["STATE"],geo(f)) for f in raw("counties")]; va=unary_union([g for _,s,g in counties if s=="51"])
    va=np.nonzero([Point(p).distance(va)<150 for p in ring[:-1]])[0]; run=np.r_[0,np.cumsum(np.hypot(*np.diff(ring,axis=0).T))]; gap=(run[np.roll(va,-1)]-run[va])%run[-1]; q=int(np.argmax(gap)); k0=va[(q+1)%len(va)]; k1=(va[q]-k0)%(len(ring)-1) # the longest way without Virginia next to it is the Maryland side
    ring=np.roll(ring[:-1],-k0,0); ring=np.vstack([ring,ring[:1]])
    border=[[STATE["51"],flat(LineString(ring[:k1+1]),1)],[STATE["24"],flat(LineString(ring[k1:]),1)]]
    # what is at a point: airports, rivers and big parks, then towns, then counties. In DC the nearest neighbourhood
    def rough_(g,t): return [flat(r) for r in rings(g.simplify(t)) if Polygon(r).area>20000]
    areas=[[n.replace(" city","") if s=="51" else n,STATE[s],rough_(g.intersection(frame),40)] for n,s,g in counties if s!="11"]
    cen=[(f["properties"]["BASENAME"],f["properties"]["STATE"],geo(f).intersection(frame)) for n in("cdps","cities") for f in raw(n) if f["properties"]["STATE"]!="11"]
    areas+=[[n,STATE[s],rough_(g,60)] for n,s,g in cen if g.area>1e5]
    merged={}
    for k,n,g in named: merged.setdefault((k,n),[]).append(g)
    named=[(k,n,unary_union(g)) for(k,n),g in merged.items()]
    areas+=[[n,"",rough_(g.difference(hole),20 if o=="water" else 35)] for o in("grass","water","air") for k,n,g in sorted(named,key=lambda t:-t[2].area) if k==o]; areas=[a for a in areas if a[2]]
    # names on the map: [name, x, z, rank]. 0 city, 1 town, 2 part of a town, 3 neighbourhood, 4 park, 5 airport
    pts=[]; hoods=[]; seen=set(); town=unary_union([g for n,s,g in counties if n in("Arlington County","Alexandria city")])
    P=[e for e in raw("names") if e["type"]=="node"]; rank=dict(city=0,town=1,village=2,suburb=2,quarter=3,neighbourhood=3)
    for e in sorted(P,key=lambda e:(rank[e["tags"]["place"]],-int(re.sub(r"\D","",e["tags"].get("population","")) or 0))): # bigger towns first, they keep their name where space is short
        n=e["tags"]["name"]; p=xz([e])[0]; g=Point(p); r=rank[e["tags"]["place"]]; d=dc.contains(g)
        if not frame.contains(g) or n=="Washington": continue
        if d: hoods.append([n,*map(int,p)]); r=max(r,2)
        if r==3 and not(d or town.contains(g)) or built.contains(g) or n in seen: continue
        seen.add(n); pts.append([n,int(p[0]),int(p[1]),r])
    for k,n,g in named:
        if k in("grass","air") and g.area>(1e6 if k=="grass" else 5e5) and n not in seen:
            c=max(polys(g),key=lambda p:p.area).representative_point()
            if frame.contains(c) and not built.contains(c): seen.add(n); pts.append([SHORT.get(n,n),int(c.x),int(c.y),5 if k=="air" else 4])
    # names along rivers and main roads: [name, kind, points]
    along=[]; rv={(n,KIND.index("water")):[g] for n,g in flow.items() if "River" in n or n=="Rock Creek"}
    for (n,k),g in [*rv.items(),*names.items()]:
        for l in lines(line_merge(unary_union(g).intersection(frame).difference(hole))):
            if l.length>(1500 if k==KIND.index("water") else 1200): along.append([n,k,flat(l.simplify(25 if k==KIND.index("water") else 8))])
    # pack: every ring or line starts at an absolute position, then steps
    out.sort(key=lambda t:t[:4]); seq=[np.round((a-(X0,Z0))/Q).astype(int) for t in out for a in t[4]]; seq=[a[np.r_[True,(np.diff(a,axis=0)!=0).any(1)]] for a in seq]
    d=np.vstack([np.vstack([a[:1],np.diff(a,axis=0)]) for a in seq]); assert abs(d).max()<32768
    n=np.array([len(a) for a in seq]); assert n.max()<65536
    meta=dict(origin=[X0,Z0],q=Q,cell=CELL,groups=[[t[0],t[1],t[2],t[3],len(t[4])] for t in out],border=border,areas=areas,hoods=hoods,points=sorted(pts,key=lambda t:t[3]),along=along)
    dcb.write(UI/"wide.bin",meta,dict(n=n.astype(np.uint16),x=d[:,0].astype(np.int16),z=d[:,1].astype(np.int16)),9)
    c={}
    for t in out: q=c.setdefault((t[0],KIND[t[1]]),[0,0]); q[0]+=len(t[4]); q[1]+=sum(map(len,t[4]))
    print({f"{'coarse' if k[0] else 'fine'} {k[1]}":v for k,v in c.items()}); print({k:(len(v),len(json.dumps(v))) for k,v in meta.items() if isinstance(v,list)}); print("wide.bin",(UI/"wide.bin").stat().st_size)
if __name__=="__main__":
    g=write_outline()
    if sys.argv[1:]!=["outline"]: build(g)
