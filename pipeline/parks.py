"""Parks, greens and schools: parks/<zone>.json (surveyed by hand, format in docs/PARKS.md) + pipeline/parks_data.json (courts, fences and gates that the city and OpenStreetMap state) -> public/data/parks/.
Heights come from the game's own ground tiles, so the raw city data is not needed.
  parks.py check parks/west.json ...   strict check of the format, no other files needed
  parks.py build [-v]                  check all of parks/*.json, then write every tile, index.json, plant.bin and parks/report.txt
  parks.py extract <folder>            only for new source data: esri json files and Overture parquet files -> pipeline/parks_data.json"""
import hashlib,json,math,re,sys
from pathlib import Path
import parks_check
from parks_check import near_line,turn
if __name__=="__main__" and sys.argv[1:2]==["check"]: sys.exit(parks_check.main(sys.argv[2:]))
import numpy as np,shapely
from shapely import STRtree
from shapely.affinity import translate
from shapely.geometry import LineString,MultiPolygon,Point,Polygon,box
from shapely.ops import substring
from mapbox_earcut import triangulate_float64
import dcb
ROOT=Path(__file__).resolve().parent.parent; PUB=ROOT/"public"/"data"; DATA=ROOT/"pipeline"/"parks_data.json"; T=256
KIT=json.loads((ROOT/"src/models/parks/types.json").read_text())
# kinds of fence span as src/models/parks/fence.js knows them
FK=dict(chainlink=0,iron=1,picket=2,post_rail=3,wire=4,boards=5,cable=6,tennis=7,volley=8,stone=16,brick=17,concrete=18); SCREEN=32
STEP=dict(chainlink=3.,iron=2.4,picket=2.4,post_rail=2.6,wire=3.,boards=2.4,cable=2.,stone=8.,brick=8.,concrete=8.)
FCOL=dict(chainlink="#a3a8a8",iron="#191a1c",picket="#d9d4c8",post_rail="#8d7a5e",wire="#8f938f",boards="#8f7859",cable="#8d9092",stone="#9b958a",brick="#8c4a3a",concrete="#b3ada1",tennis="#e8e8e4",volley="#e8e8e4")
# ids of src/modules/ground.js; 46 rubber crumb, 47 paint on grass and 48 artificial turf are drawn for this layer only
MAT=dict(asphalt=14,rubber=46,mulch=28,turf=48,sand=39,dirt=39,gravel=18,dg=18,court=38,line=31,chalk=47,water=19,concrete=6)
SCOL=dict(asphalt="#6a6b6d",concrete="#c9c4b8",rubber="#3d4a52",mulch="#7a5c42",turf="#4c6e36",sand="#cdb890",dirt="#a4694a",gravel="#a8a398",dg="#c0a47c",court="#606f62")
rgb=lambda h:tuple(int(h[k:k+2],16) for k in(1,3,5))
def frame(c,yaw):
    """local (a along the bearing, b to its right) -> world"""
    r=math.radians(yaw); s,k=math.sin(r),math.cos(r); return lambda a,b:(c[0]+a*s+b*k,c[1]-a*k+b*s)
def polys(g): return [p for p in(g.geoms if hasattr(g,"geoms") else [g]) if p.geom_type=="Polygon" and p.area>1e-4] if g is not None and not g.is_empty else []
def lines(g): return [p for p in(g.geoms if hasattr(g,"geoms") else [g]) if p.geom_type=="LineString" and p.length>.02] if not g.is_empty else []
def fix(p): p=Polygon(p); return p if p.is_valid else p.buffer(0)

# ---------------------------------------------------------------- the ground that is already there
class Ground:
    """heights and triangles of public/data/ground, as the player walks on them"""
    def __init__(s):
        m,b=dcb.read(PUB/"terrain.bin"); s.t=b["h"].reshape(m["h_"],m["w"])*m["scale"]; s.st=m["step"]; s.x0=-3328; s.z0=-17*T; s.c={}; s.index=set(json.loads((PUB/"ground/index.json").read_text())["tiles"])
    def bare(s,x,z):
        u=min(s.t.shape[1]-1.001,max(0,(x-s.x0)/s.st)); v=min(s.t.shape[0]-1.001,max(0,(z-s.z0)/s.st)); i,j=int(u),int(v); u-=i; v-=j; h=s.t[j:j+2,i:i+2]; return float((h[0,0]*(1-u)+h[0,1]*u)*(1-v)+(h[1,0]*(1-u)+h[1,1]*u)*v)
    def tile(s,i,j):
        if (i,j) not in s.c:
            f=PUB/"ground"/f"{i}_{j}.bin"; L=[]; w=np.zeros((0,6))
            if f"{i}_{j}" in s.index:
                m,b=dcb.read(f); s.q=m["q"]; w=b.get("wall",w)
                for p in("","d"):
                    if p+"idx" not in b: continue
                    P=b[p+"pos"]*[m["q"],m["q"],m["q"],1]+[m["x"],0,m["z"],0]; V=P[b[p+"idx"][:,0]].reshape(-1,3,4); A=V[:,:,[0,2]]; D=(A[:,1,0]-A[:,0,0])*(A[:,2,1]-A[:,0,1])-(A[:,1,1]-A[:,0,1])*(A[:,2,0]-A[:,0,0]); k=np.abs(D)>2e-4; V=V[k]; A=A[k]
                    g=shapely.polygons(A); L.append((V,g,STRtree(g),b[p+"col"][b[p+"idx"][:,0]].reshape(-1,3,4)[k][:,0]))
            s.c[i,j]=(L,w)
        return s.c[i,j]
    def at(s,x,z):
        """[(height, material id, colour)] of the surfaces over a point"""
        o=[]
        for V,g,t,C in s.tile(math.floor(x/T),math.floor(z/T))[0]:
            for k in t.query(Point(x,z),predicate="intersects"):
                a,b,c=V[k]; v0,v1,d=b-a,c-a,(x-a[0],z-a[2]); D=v0[0]*v1[2]-v1[0]*v0[2]; u=(d[0]*v1[2]-v1[0]*d[1])/D; v=(v0[0]*d[1]-d[0]*v0[2])/D; o.append((float(a[1]+u*v0[1]+v*v1[1]),int(a[3])%64,tuple(map(int,C[k][:3]))))
        return o
    def y(s,x,z):
        """the surface nearest to the bare ground: the lawn, not the bridge above it"""
        o=s.at(x,z); b=s.bare(x,z); return min(o,key=lambda q:abs(q[0]-b)-1e-3*q[0])[0] if o else b
    def walls(s,g):
        """low walls and railings that stand in the ground tiles"""
        x0,z0,x1,z1=g.bounds; W=[s.tile(i,j)[1] for i in range(math.floor((x0-2)/T),math.floor((x1+2)/T)+1) for j in range(math.floor((z0-2)/T),math.floor((z1+2)/T)+1)]; W=np.vstack(W) if W else np.zeros((0,6)); return shapely.linestrings(W[:,:4].reshape(-1,2,2))

# ---------------------------------------------------------------- what the city and OpenStreetMap state
# city layers served as longitude and latitude, and OpenStreetMap, lie this much west and north of the game's ground, which comes from the city's own grid.
# Measured: 71 city courts against the painted ground (.198, .849), the street lamps (.199, .865), OSM pitches (.29, .72) and fences on the 2025 aerial
DATUM=(.199,.865)
def extract(src):
    """city layers and Overture tables -> pipeline/parks_data.json. Points go through config.ll(), the exact frame of the game"""
    import pyarrow.parquet as pq; import config; ll=lambda lon,lat:tuple(a+b for a,b in zip(config.ll(lon,lat),DATUM))
    S=Path(src); G=Ground(); load=lambda n:json.loads((S/f"{n}.json").read_text()); R=lambda p,k=2:[[round(float(a),k),round(float(b),k)] for a,b in p]
    here=lambda x,z:f"{math.floor(x/T)}_{math.floor(z/T)}" in G.index
    def esri(f):
        r=[fix([ll(*q[:2]) for q in g]) for g in f["geometry"]["rings"] if len(g)>3]; r=[p for p in r if p.area>1]
        if not r: return None
        r.sort(key=lambda p:-p.area); o=r[0]
        for p in r[1:]: o=o.difference(p) if o.contains(p.representative_point()) else o.union(p)
        return o
    out=dict(note="From DC Open Data (CC BY 4.0) and OpenStreetMap by way of Overture Maps 2026-12-16 (ODbL 1.0). Made by parks.py extract. Metres in the game's frame.",courts=[],areas=[],pitches=[],fences=[],gates=[],pools=[])
    for f in load("amenities"):
        k=f["attributes"]["DESCRIPTION"]; g=esri(f)
        if g is None or k=="Other Recreational Area" or not here(*g.centroid.coords[0]): continue
        g=max(polys(g),key=lambda p:p.area) if k!="Track" else g
        for p in polys(g): out["courts"].append(dict(k=k,id=f["attributes"]["OBJECTID"],p=R(p.exterior.coords),h=[R(q.coords) for q in p.interiors]))
    for f in load("pools"):
        g=esri(f)
        if g is not None and here(*g.centroid.coords[0]) and g.area>4: out["pools"]+=[R(p.simplify(.1).exterior.coords,1) for p in polys(g)]
    def region(g,name,k):
        for p in polys(g):
            if p.area>150 and here(*p.centroid.coords[0]): out["areas"].append(dict(n=name or "",k=k,p=R(p.simplify(.6).exterior.coords,1)))
    for n,k in(("parks","park"),("natparks","park"),("campus","campus"),("cemeteries","cemetery"),("gardens","garden")):
        for f in load(n):
            g=esri(f)
            if g is not None: region(g,f["attributes"].get("NAME"),k)
    tags=lambda r:dict(r["source_tags"] or []); oid=lambda r:r["sources"][0]["record_id"].split("@")[0]; W=lambda g:[ll(*q) for q in shapely.get_coordinates(g)]
    lid=lambda r,t:(r["level"] or 0)!=0 or t.get("layer","0")!="0" or t.get("level","0")!="0" or t.get("location")=="roof" or t.get("indoor")=="yes"
    for r in pq.read_table(S/"ov_land_use.parquet").to_pylist():
        t=tags(r); c=r["class"]; g=shapely.from_wkb(r["geometry"])
        rings=[p for p in getattr(g,"geoms",[g]) if p.geom_type=="Polygon"] # in degrees, so polys() with its least area is no use
        if c in("pitch","track") and not lid(r,t):
            for p in rings:
                q=fix(W(p.exterior))
                if here(*q.centroid.coords[0]): out["pitches"].append(dict(id=oid(r),sport=t.get("sport",""),hoops=t.get("hoops"),surface=t.get("surface"),p=R(q.exterior.coords)))
        elif c in("school","schoolyard","kindergarten","playground","dog_park","park","recreation_ground","cemetery","allotments"):
            for p in rings: region(fix(W(p.exterior)),(r["names"] or {}).get("primary"),c)
    for r in pq.read_table(S/"ov_infrastructure.parquet").to_pylist():
        t=tags(r); c=r["class"]; g=shapely.from_wkb(r["geometry"])
        if c not in("fence","wall","gate","swing_gate") or lid(r,t): continue
        hh=re.match(r"[0-9.]+",t.get("height","")); hh=float(hh[0]) if hh else r["height"]
        if c in("fence","wall"):
            q=W(g.exterior if g.geom_type=="Polygon" else g)
            if any(here(*p) for p in q): out["fences"].append({k:v for k,v in dict(id=oid(r),k=c,type=t.get("fence_type") or t.get("wall"),m=t.get("material"),h=hh,acc=t.get("access"),l=R(q)).items() if v is not None})
        elif g.geom_type=="Point":
            q=ll(g.x,g.y); 
            if here(*q): out["gates"].append({k:v for k,v in dict(id=oid(r),at=R([q])[0],acc=t.get("access"),w=t.get("maxwidth") or t.get("width"),h=hh).items() if v is not None})
    out["pools"]=public_pools(out)
    DATA.write_text("{\n"+",\n".join(f"{json.dumps(k)}:"+(json.dumps(v) if isinstance(v,str) else "[\n"+",\n".join(json.dumps(q,separators=(",",":"),ensure_ascii=False) for q in v)+"]") for k,v in out.items())+"}\n"); print({k:len(v) for k,v in out.items()},DATA.stat().st_size//1024,"kB")

# ---------------------------------------------------------------- courts and fields
def baked(p,k):
    """the courts that pipeline/ground_marks.py courts() has painted on a city polygon: [(centre, bearing of the long axis, l, w)]"""
    c=shapely.get_coordinates(p.minimum_rotated_rectangle); e0,e1=c[1]-c[0],c[2]-c[1]
    if np.linalg.norm(e0)<np.linalg.norm(e1): e0,e1=e1,e0
    L,B=float(np.linalg.norm(e0)),float(np.linalg.norm(e1)); u=e0/L; v=e1/B; o=(c[0]+c[2])/2; ten=k[0]=="T"
    if L<14 or B<8: return []
    if ten and L>36.: n=int(L//16.5); C=[o+u*(i-(n-1)/2)*(L/n) for i in range(n)]; d=v
    else: C=[o]; d=u
    l,w=(23.77,10.97) if ten else (min(25.6,L-1.5),min(15.2,B-1.5)); return [((float(q[0]),float(q[1])),math.degrees(math.atan2(d[0],-d[1]))%180,l,w) for q in C]
class Marks:
    """lines as polygons, in the frame of one court or field"""
    def __init__(s,c,yaw,wd): s.f=frame(c,yaw); s.wd=wd; s.g=[]
    def l(s,*p,wd=None,cap="square"): s.g.append(LineString([s.f(*q) for q in p]).buffer((wd or s.wd)/2,cap_style=cap,join_style="mitre"))
    def rect(s,a0,a1,b0,b1): h=s.wd/2; f=lambda k:Polygon([s.f(a0+k,b0+k),s.f(a1-k,b0+k),s.f(a1-k,b1-k),s.f(a0+k,b1-k)]); s.g.append(f(0).difference(f(2*h)))
    def arc(s,a,b,r,t0=0,t1=360,keep=None):
        n=max(8,int(abs(t1-t0)/9)); g=LineString([s.f(a+r*math.cos(math.radians(t)),b+r*math.sin(math.radians(t))) for t in np.linspace(t0,t1,n+1)]).buffer(s.wd/2,cap_style="flat"); s.g.append(g if keep is None else g.intersection(Polygon([s.f(*q) for q in keep])))
    def dot(s,a,b,r=.11): s.g.append(Point(s.f(a,b)).buffer(r,quad_segs=3))
    def done(s): return shapely.unary_union(s.g)
def court_lines(it,c,yaw,l,w):
    m=Marks(c,yaw,.05); h,k=l/2,w/2; sp=it["sport"]
    if sp=="basketball":
        m.rect(-h,h,-k,k); half=it.get("half"); f=m.f; ax=math.radians(yaw); ends=set()
        for q in it.get("hoops",[]):
            a=(q[0]-c[0])*math.sin(ax)-(q[1]-c[1])*math.cos(ax); b=(q[0]-c[0])*math.cos(ax)+(q[1]-c[1])*math.sin(ax)
            if abs(a)>h-3.5 and abs(b)<2.5: ends.add(1 if a>0 else -1)
        if not it.get("hoops") and not half: ends={1,-1}
        if not half: m.l((0,-k),(0,k)); m.arc(0,0,min(1.83,k-.3))
        for s in ends:
            e=min(5.79,l*.45); g=min(1.83,k-.4); B=[(s*h,-k),(s*h,k),(s*(h-9),k),(s*(h-9),-k)]; m.l((s*h,-g),(s*(h-e),-g),(s*(h-e),g),(s*h,g),cap="flat"); m.arc(s*(h-e),0,g)
            r=min(6.02,k-.35)
            if r>3.5 and l>=(9 if half else 17): m.arc(s*(h-1.6),0,r,90 if s>0 else -90,270 if s>0 else 90,B); [m.l((s*h,b),(s*(h-1.6),b),cap="flat") for b in(-r,r)]
    elif sp=="tennis":
        m.rect(-h,h,-k,k); t=l/23.77; q=min(4.115*t,k); a=6.4*t; [m.l((-h,b),(h,b)) for b in(-q,q)] if k-q>.4 else 0; [m.l((s*a,-q),(s*a,q)) for s in(-1,1)]; m.l((-a,0),(a,0)); [m.l((s*h,0),(s*(h-.1-m.wd),0),cap="flat") for s in(-1,1)]
    elif sp=="pickleball": m.rect(-h,h,-k,k); a=2.13*l/13.41; [m.l((s*a,-k),(s*a,k)) for s in(-1,1)]; [m.l((s*a,0),(s*h,0),cap="flat") for s in(-1,1)]
    elif sp=="volleyball": m.rect(-h,h,-k,k); m.l((0,-k),(0,k)); [m.l((s*h/3,-k),(s*h/3,k)) for s in(-1,1)]
    elif sp=="futsal":
        m.wd=.08; m.rect(-h,h,-k,k); m.l((0,-k),(0,k)); m.arc(0,0,min(3,k*.4)); r=min(6,l*.18,k*.6)
        for s in(-1,1): m.arc(s*h,-1.5,r,180 if s>0 else -90,270 if s>0 else 0); m.arc(s*h,1.5,r,90 if s>0 else 0,180 if s>0 else 90); m.l((s*(h-r),-1.5),(s*(h-r),1.5))
    elif sp=="foursquare": m.rect(-h,h,-k,k); m.l((-h,0),(h,0)); m.l((0,-k),(0,k))
    elif sp=="multi": m.rect(-h,h,-k,k)
    return m.done() if m.g else Polygon()
def field_lines(it):
    m=Marks(it["c"],it["yaw"],.1); l,w=it["l"],it["w"]; h,k=l/2,w/2; sp=it["sport"]; m.rect(-h,h,-k,k)
    if sp in("soccer","multi"):
        q=min(1.,l/100.,w/64.); m.l((0,-k),(0,k)); m.arc(0,0,9.15*q); m.dot(0,0)
        for s in(-1,1):
            for d,b in((16.5,20.16),(5.5,9.16)): m.l((s*h,-b*q),(s*(h-d*q),-b*q),(s*(h-d*q),b*q),(s*h,b*q),cap="flat")
            m.dot(s*(h-11*q),0); a=math.degrees(math.acos(5.5/9.15)); m.arc(s*(h-11*q),0,9.15*q,180-a if s>0 else -a,180+a if s>0 else a); [m.arc(s*h,b*k,1*max(.6,q),*((180,270) if s>0 and b>0 else (90,180) if s>0 else (270,360) if b>0 else (0,90))) for b in(-1,1)]
    elif sp=="football":
        q=l/109.73; y=.9144*q; hs=min(8.13*w/48.8,k*.4)
        for n in range(-10,11): m.l((n*5*y,-k),(n*5*y,k),cap="flat")
        for n in range(-49,50):
            if n%5:
                for b in(-k+.5,-hs,hs,k-.5): m.l((n*y,b-.3),(n*y,b+.3),cap="flat")
    elif sp=="rugby":
        m.l((0,-k),(0,k)); [m.l((s*(h-d),-k),(s*(h-d),k)) for s in(-1,1) for d in(22*l/110,)]
    return m.done()
def track_parts(it):
    """(band, lines) from the centre line of the inner lane"""
    P=it["line"]; closed=P[0]==P[-1]; wl=it.get("lane_w",1.07); n=it["lanes"]
    if closed:
        r=Polygon(P); g=[r.buffer((k-.5)*wl,quad_segs=24) for k in range(n+1)]; g=[q if q.geom_type=="Polygon" else max(q.geoms,key=lambda p:p.area) for q in g]; return g[-1].difference(g[0]),shapely.unary_union([Polygon(q.exterior).buffer(.025).difference(Polygon(q.exterior).buffer(-.025)) for q in g])
    L=LineString(P); s=1 if parks_check.area([list(p) for p in P])>0 else -1; O=[L.offset_curve(-s*(k-.5)*wl) for k in range(n+1)]; O=[q for q in O if not q.is_empty]; a,b=[shapely.get_coordinates(q) for q in(O[0],O[-1])]; b=b if math.dist(a[-1],b[-1])<math.dist(a[-1],b[0]) else b[::-1]
    return fix(np.vstack([a,b[::-1]])),shapely.unary_union([q.buffer(.025,cap_style="flat") for q in O])
def skin(it,D):
    """the bare infield: the city's outline of it where there is one, else the size the rules give"""
    h=Point(it["home"]); b=it.get("base",18.3 if it["sport"]=="softball" else 27.4); f=frame(it["home"],it["yaw"]); d=b/math.sqrt(2)
    green=lambda g:g.difference(Polygon([f(1.8,0),f(d,-d+1.8),f(2*d-1.8,0),f(d,d-1.8)])).union(Point(f(d,0)).buffer(1.3)) if it.get("inner") else g # grass or turf inside the bases, with a spot for the pitcher
    for c in D["courts"]:
        if c["k"]=="Baseball Field":
            p=fix(c["p"])
            if p.area<1400 and p.distance(Point(f(b*.7,0)))<4 and p.distance(h)<8: return green(p),True
    wedge=Polygon([f(-1.8,0),f(3*b-1.8,-3*b),f(3*b-1.8,3*b)]).union(h.buffer(3.4 if b<24 else 4)); g=Point(f(d if b<24 else 18.4,0)).buffer(d+(4.5 if b<24 else 10),quad_segs=16).intersection(wedge.buffer(1))
    if b>=24: g=g.difference(Polygon([f(3.6,0),f(d,-d+3.6),f(2*d-3.6,0),f(d,d-3.6)])).union(Point(f(18.44,0)).buffer(2.75)).union(h.buffer(4))
    return green(g).union(h.buffer(3.4)),False

# ---------------------------------------------------------------- the build
def public_pools(D):
    """the city's pool layer also holds private ones: only those on a city park, recreation or school site are kept"""
    A=[(fix(a["p"]),a["k"]) for a in D["areas"]]; keep=[]
    for p in D["pools"]:
        c=fix(p).centroid; k={k for g,k in A if g.contains(c)}
        if k&{"park","school","schoolyard","playground","recreation_ground"} and "campus" not in k and not PRECINCT.contains(c): keep.append(p)
    return keep
class Build:
    def __init__(s,verbose=False): s.G=Ground(); s.D=json.loads(DATA.read_text()); s.v=verbose; s.spans=[]; s.items=[]; s.lay=[]; s.hedges=[]; s.beds=[]; s.rep=[]; s.fence=[]; s.gates=[]; s.used=[]; s.open=[]; s.src={}; s.n={}
    def say(s,site,what): s.rep.append(f"{site}: {what}")
    def on(s,x,z): return f"{math.floor(x/T)}_{math.floor(z/T)}" in s.G.index
    def count(s,k,n=1): s.n[k]=s.n.get(k,0)+n
    def surface(s,g,mat,col,rank,yaw=0):
        """colours are read off sunlit aerial photographs: taken down to what the material itself has, white paint left white"""
        c=rgb(col)
        if mat not in("line","chalk","water","concrete"): m=sum(c)/3; k=1-.18*min(1,max(0,(m-70)/60)); c=tuple(round(max(0,min(255,(m+(v-m)*(2-k))*k))) for v in c)
        if g is not None and not g.is_empty: s.lay.append((rank,len(s.lay),g,mat,c,yaw))
    def item(s,t,p,yaw,l=0,w=0,h=0,col=None,text=None,dy=0):
        """l,w,h 0 = the size of the model"""
        s.items.append((KIT.index(t),p[0],s.G.y(*p)+dy,p[1],yaw,l,w,h,rgb(col) if col else None,text or "")); s.count(t)
    # ---- what stands already
    def existing(s):
        L=json.loads((ROOT/"src/models/props/types.json").read_text()); want=dict(bench="bench",benchwood="bench",trash="bin",recycle="bin",rack="bike_rack",flagpole="flagpole",kiosk="kiosk",**dict.fromkeys(("globe1","globe2","tear1","tear2","cobra","cobra2","cobrawood"),"light_mast")); s.old={}
        for f in(PUB/"props").glob("*_*.bin"):
            i,j=map(int,f.stem.split("_")); _,b=dcb.read(f)
            for q,k in enumerate(L):
                if k in want:
                    m=b["t"][:,0]==q
                    if m.any(): s.old.setdefault(want[k],[]).append(b["p"][m]/64+[i*T,j*T])
        s.old={k:STRtree(shapely.points(np.vstack(v))) for k,v in s.old.items()}
        _,b=dcb.read(PUB/"trees/plant.bin"); s.oldhedge=STRtree(shapely.linestrings(b["hedge"][:,:4].reshape(-1,2,2)))
        s.lm=[]
        for m in json.loads((PUB/"landmarks/index.json").read_text()):
            if m["id"][0]=="_" or not m.get("clear"): continue
            a=math.pi-math.radians(m.get("front") or 0); c,q=math.cos(a),math.sin(a); s.lm.append(fix([(m["x"]+x*c+z*q,m["z"]-x*q+z*c) for x,z in m["clear"]]))
        s.lmt=STRtree(s.lm); s.bl=[]
        for f in(PUB/"bldseg").glob("*_*.bin"):
            m,b=dcb.read(f); q=b["seg"].reshape(-1,2,2)*m["scale"]+[m["x0"],m["z0"]]; s.bl+=list(shapely.linestrings(q))
        s.blt=STRtree(s.bl)
        m,b=dcb.read(PUB/"peds.bin"); s.ped=[]; s.pedk=[]; P=b["pts"]/32; po=b["po"][:,0]
        for e in range(m["edges"]): s.ped.append(LineString(P[po[e]:po[e+1]])); s.pedk.append((max(1.,b["hw"][e,0]/20),"steps" if b["kind"][e,0]==3 else "footway"))
        m,b=dcb.read(PUB/"roads.bin"); po=b["po"][:,0]
        for e in range(m["roadLanes"]): s.ped.append(LineString(b["pts"][po[e]:po[e+1]]*m["scale"]+b["org"][e])); s.pedk.append((max(1.6,b["width"][e,0]/80+.2),"road"))
        s.pedt=STRtree(s.ped)
    # ---- fences
    def run(s,line,kind,h,col,site,screen=None,w=.3,src=""): s.fence.append(dict(l=LineString(line),k=kind,h=h,c=col or FCOL[kind],s=site,screen=screen,w=w,auto=src=="auto"))
    def heading(s,l,p): u=l.project(p); A,B=l.interpolate(max(0,u-.3)),l.interpolate(min(l.length,u+.3)); return math.degrees(math.atan2(B.x-A.x,A.y-B.y))
    def clear(s,g,side):
        """a side fence that ends in the opening would shut it: move the opening along by no more than the survey can be off"""
        F=frame(g["at"],g["yaw"]); h=g["w"]/2
        for d in sorted((k/10 for k in range(-10,11)),key=abs):
            way=Polygon([F(d+a,b) for a,b in((-h,-1.3),(h,-1.3),(h,1.3),(-h,1.3))])
            if not any(way.intersects(l) for l in side):
                if d: g["at"]=F(d,0); s.say(g["s"],f"gate at [{g['at'][0]:.1f},{g['at'][1]:.1f}] moved {abs(d):.1f} m along the fence: a side fence stood in the opening")
                return
        s.say(g["s"],f"gate at [{g['at'][0]:.1f},{g['at'][1]:.1f}]: a side fence stands in the opening"+(", gate left out" if g["s"][:5]=="auto_" else "")); g["drop"]=g["s"][:5]=="auto_"
    def cut(s):
        """gates and paths open the fences, then posts are set and heights read"""
        F=s.fence; tr=STRtree([f["l"] for f in F]); gaps=[[] for f in F]; ways=[]
        for g in s.gates:
            p=Point(g["at"]); c=[(F[k]["l"].distance(p),k) for k in tr.query(p,predicate="dwithin",distance=g["w"]/2+1.2)]; c=[q for q in c if F[q[1]]["k"]!="hedge"]; near=min([q for q in c if q[0]<1.2 and turn(s.heading(F[q[1]]["l"],p),g["yaw"])<35] or c,default=None); g["f"]=None
            if near:
                g["f"]=F[near[1]]
                if near[0]<1.2:
                    l=F[near[1]]["l"]; u=l.project(p); q=l.interpolate(u); g["at"]=(q.x,q.y); A,B=l.interpolate(max(0,u-.3)),l.interpolate(min(l.length,u+.3)); b=math.degrees(math.atan2(B.x-A.x,A.y-B.y))
                    if turn(b,g["yaw"])>=35: s.say(g["s"],f"gate at [{q.x:.1f},{q.y:.1f}]: yaw {g['yaw']:.0f} does not follow the fence, {b%180:.0f} is drawn")
                    g["yaw"]=b
                    if g["open"]:
                        X=[(abs(l.project(q)-u),l.project(q)) for e in s.pedt.query(l,predicate="intersects") for q in shapely.get_parts(s.ped[e].intersection(l)) if q.geom_type=="Point" and abs(l.project(q)-u)<g["w"]/2+1.5]; X=min(X,default=(0,u)); m=X[0]-max(0,g["w"]/2-.5)
                        if m>.05: q=l.interpolate(u+math.copysign(m,X[1]-u)); g["at"]=(q.x,q.y); p=q; s.say(g["s"],f"gate at [{q.x:.1f},{q.y:.1f}] moved {m:.1f} m along the fence, to where the footway passes")
                        s.clear(g,[F[k]["l"] for k in tr.query(p,predicate="dwithin",distance=g["w"]+2) if turn(s.heading(F[k]["l"],p),g["yaw"])>=35]); p=Point(g["at"])
                    if g.get("drop"): continue
                    for k in tr.query(p,predicate="dwithin",distance=.6): # every fence that runs through the opening, such as the side fence of the next court
                        l=F[k]["l"]; u=l.project(p)
                        if F[k]["k"]!="hedge" and turn(s.heading(l,p),g["yaw"])<35: gaps[k].append((u-g["w"]/2,u+g["w"]/2,1))
        for p,w in s.open:
            for k in tr.query(p,predicate="dwithin",distance=.3): u=F[k]["l"].project(p); gaps[k].append((u-w/2,u+w/2,1))
        for k,f in enumerate(F):
            if f["h"]<.25: continue
            for e in s.pedt.query(f["l"],predicate="intersects"):
                x=s.ped[e].intersection(f["l"]); hw,what=s.pedk[e]
                for q in(x.geoms if hasattr(x,"geoms") else [x]):
                    p=q if q.geom_type=="Point" else q.interpolate(.5,normalized=True); u=f["l"].project(p); g=next((g for g in s.gates if math.dist(g["at"],(p.x,p.y))<g["w"]/2+1.5),None)
                    if g and g["open"] and g["w"]>=(2.2 if what=="road" else .8): continue
                    if any(a<=u<=b for a,b,_ in gaps[k]) and not g: continue
                    hw=min(hw,2.5); gaps[k].append((u-hw,u+hw,0)); ways.append((round(p.x,1),round(p.y,1)))
                    if g: g["open"]=True; g["gone"]=what=="road"
                    s.say(f["s"],f"a {what} crosses the {'automatic ' if f['auto'] else ''}{f['k']} at [{p.x:.1f},{p.y:.1f}]: "+("the gate there is drawn open" if g and what!="road" else f"gap of {2*hw:.1f} m left, a gate may belong there")); s.count("gaps for paths")
        for k,f in enumerate(F):
            L=f["l"]; c=0.; keep=[]
            for a,b,_ in sorted(gaps[k]):
                if a>c+.05: keep.append((c,a))
                c=max(c,b)
            if c<L.length-.05: keep.append((c,L.length))
            for a,b in keep:
                for q in lines(substring(L,a,b)):
                    if f.get("pass") is None: s.posts(q,f); continue
                    x=q.intersection(f["pass"]); solid=shapely.union_all([o for o in lines(shapely.line_merge(x) if x.geom_type=="MultiLineString" else x) if o.length>.9]); [s.posts(o,f,True) for o in lines(solid)]; [s.posts(o,f) for o in lines(q.difference(solid.buffer(.001)))]
        for g in s.gates:
            if not g.get("drop"): s.leaves(g)
        for q in s.items: # things people would walk into
            if KIT[q[0]] in("shade","gazebo","pergola","hoop","base","mound","splash"): continue
            p=Point(q[1],q[3]); w=[s.pedk[e][1] for e in s.pedt.query(p,predicate="dwithin",distance=.6)]
            if w: s.say("on a path",f"{KIT[q[0]]} at [{p.x:.1f},{p.y:.1f}] stands in the middle of a {w[0]}"); s.count("things on a path")
            if any(g["open"] and p.distance(Point(g["at"]))<1.3 for g in s.gates): s.say("in a gate",f"{KIT[q[0]]} at [{p.x:.1f},{p.y:.1f}] stands in front of an open gate")
    def posts(s,l,f,free=False):
        P=shapely.get_coordinates(l); st=STEP[f["k"]]; Q=[P[0]]
        for a,b in zip(P,P[1:]):
            d=math.dist(a,b); n=max(1,round(d/st)); Q+=[a+(b-a)*k/n for k in range(1,n+1)] if d>.02 else []
        Q=np.array(Q); Y=[s.G.y(*q) for q in Q]; closed=len(Q)>3 and math.dist(Q[0],Q[-1])<.05; solid=FK[f["k"]]>=16; k=FK[f["k"]]|(SCREEN if f["screen"] and f["k"]=="chainlink" else 0)
        for i in range(len(Q)-1):
            fl=1|(2 if i==len(Q)-2 and not closed else 0); s.spans.append((Q[i],Y[i],Q[i+1],Y[i+1],k,f["h"],round(min(f["w"],3)*16) if solid else fl,rgb(f["screen"] or f["c"]),int(free))); s.count(f["k"]+" m",math.dist(Q[i],Q[i+1]))
    def leaves(s,g):
        f=g["f"]; k=g.get("kind") or (f["k"] if f and FK[f["k"]]<16 else "iron"); h=g.get("h") or min(f["h"] if f else 1.2,2.4 if k!="iron" else 9); c=rgb(g.get("col") or (f["c"] if f and f["k"]==k else FCOL[k])); s.count("gates open" if g["open"] else "gates shut")
        if g.get("gone"): return
        F=frame(g["at"],g["yaw"]); w=g["w"]/2; n=g.get("leaves") or (2 if g["w"]>2 else 1); y=s.G.y(*g["at"])
        for a,b,sw in(((-w,0,1),(w,0,-1)) if n==2 else ((-w,w,1),)):
            p=F(a,0); th=math.radians(97 if g["open"] else 0); ln=abs(b-a); q=F(a+math.cos(th)*ln*(1 if b>a else -1),math.sin(th)*ln); yp=s.G.y(*p); yq=max(yp-.1,s.G.y(*q)) if g["open"] else y
            s.spans.append((np.array(p),yp,np.array(q),max(yp-.05,min(yp+.12,yq)),FK[k],h,4|1|(8 if g["open"] else 0),c))
        if n==1: p=F(w,0); q=F(w+.01,0); s.spans.append((np.array(p),s.G.y(*p),np.array(q),s.G.y(*q),FK[k],h,16|1,c))
    # ---- one site
    def court(s,it,site):
        c=it["c"]; yaw=it["yaw"]; l,w=it["l"],it["w"]; sp=it["sport"]; p=Point(c); rect=Polygon([frame(c,yaw)(a,b) for a,b in((-l/2,-w/2),(l/2,-w/2),(l/2,w/2),(-l/2,w/2))]); city=next((q for q in s.D["courts"] if q["k"].endswith("Court") and fix(q["p"]).contains(p)),None); pad=fix(city["p"]) if city else None
        B=baked(pad,city["k"]) if city and city["k"]!="Other Recreational Court" else []; same=next((b for b in B if math.dist(b[0],c)<.7 and turn(b[1],yaw)<2.5 and abs(b[2]-l)<1.2 and abs(b[3]-w)<1.2 and (city["k"][0]=="T")==(sp=="tennis") and (sp in("tennis","basketball"))),None)
        paint=any(k in it for k in("surf","in","line")) or it.get("lines"); redo=paint or (B and not same and it.get("lines",True))
        if redo:
            # the slab once, under every court on it: it also hides the game's older lines there
            if pad is not None and pad.intersection(rect).area>.5*rect.area:
                key=city["id"]
                if key not in s.slab: s.slab[key]=it.get("surf"); g=pad.union(rect.buffer(.6,join_style="mitre")) if pad.buffer(1).contains(rect) else pad; s.surface(g,"court",it.get("surf") or "#%02x%02x%02x"%s.colour(c),1,yaw)
                elif it.get("surf") and it["surf"]!=s.slab[key]: s.surface(rect.buffer(1.2,join_style="mitre").intersection(pad),"court",it["surf"],2,yaw)
            elif it.get("surf"): s.surface(rect.buffer(1.2 if sp in("basketball","tennis") else .5,join_style="mitre"),"court" if sp!="bocce" else "dg",it["surf"],1,yaw)
            if it.get("in") and it["in"]!=it.get("surf"): s.surface(rect,"court",it["in"],3,yaw)
            if it.get("lines",True) and (sp in("basketball","tennis","pickleball") or "line" in it): s.surface(court_lines(it,c,yaw,l,w),"line",it.get("line") or "#e9e8e2",5,yaw)
        for x,z,f in it.get("hoops",[]): s.item("hoop",(x,z),f)
        if it.get("net",False):
            F=frame(c,yaw+90); n=dict(tennis=6.4 if w>9.5 else w/2+.91,pickleball=w/2+.3,volleyball=w/2+.6,futsal=w/2).get(sp,w/2); a,b=F(-n,0),F(n,0); v=sp=="volleyball"; h=2.43 if v else .99 if sp!="pickleball" else .9
            s.spans.append((np.array(a),s.G.y(*a),np.array(b),s.G.y(*b),FK["volley" if v else "tennis"],h,0,(24,26,28))); s.count("nets"); [s.item("volleypost" if v else "tennispost",q,yaw) for q in(a,b)]
    def colour(s,c): o=s.G.at(*c); return o[-1][2] if o else (110,115,110)
    def field(s,it,site):
        sp=it["sport"]
        if sp in("baseball","softball"):
            b=it.get("base",18.3 if sp=="softball" else 27.4); f=frame(it["home"],it["yaw"]); d=b/math.sqrt(2)
            if it.get("skin"): g,known=skin(it,s.D); s.surface(g,"dirt",it.get("col") or SCOL["dirt"],3.9,it["yaw"]) # over a surveyed turf, under its lines
            for q in((d,d),(2*d,0),(d,-d)): s.item("base",f(*q),it["yaw"]+45)
            s.surface(Polygon([f(*q) for q in((0,0),(.216,-.216),(.432,-.216),(.432,.216),(.216,.216))]),"court","#e8e8e4",6,it["yaw"])
            if b>=24: s.item("mound",f(18.44*b/27.4,0),it["yaw"])
            if it.get("lines"):
                m=Marks(it["home"],it["yaw"],.1); [m.l((.5,q*.5),(b*1.8,q*b*1.8)) for q in(-1,1)]; [m.rect(-.9,.9,*sorted((q*.4,q*1.6))) for q in(-1,1)]; s.surface(m.done(),"chalk","#efeee8",5,it["yaw"])
            if it.get("backstop"): s.run(it["backstop"],"chainlink",it.get("h",5.5),it.get("fence_col"),site)
            for x,z,y,l in it.get("dugouts",[]): s.item("dugout",(x,z),y,l=l)
            return
        F=frame(it["c"],it["yaw"]); l,w=it["l"]/2,it["w"]/2; rect=Polygon([F(a,b) for a,b in((-l,-w),(l,-w),(l,w),(-l,w))])
        if it.get("turf") and "lines" in it: s.surface(rect.buffer(1.5,join_style="mitre"),"turf",it.get("col") or SCOL["turf"],1,it["yaw"])
        if it.get("lines"): s.surface(field_lines(it),"line" if it.get("turf") else "chalk","#ecece6",5,it["yaw"])
        for x,z,f,wd in it.get("goals",[]): s.item("goalpost" if sp in("football","rugby") and wd>5.4 else "goal" if wd>4 else "minigoal",(x,z),f,l=wd,h=2.44 if wd>6.5 else 0)
    def site(s,S):
        n=S["id"]; s.slab={}; z=0; done=S.get("auto")
        for it in S["items"]:
            t=it["t"]; col=it.get("col"); z+=.0001
            if t in("court","play"): s.used.append(it["c"])
            elif t=="field": s.used.append(frame(it["home"],it["yaw"])(6,0) if "home" in it else it["c"])
            if t in("court","field","track") and any(math.dist(q,HOWARD)<75 for q in list(parks_check.spots(it))[:1]): # Greene Stadium: lines and colours are in the ground (ground_marks_howard.py)
                for x,q,f,wd in it.get("goals",[]): s.item("goalpost" if it["sport"]=="football" else "goal",(x,q),f,l=wd)
                continue
            if t=="court": s.court(it,n)
            elif t=="field": s.field(it,n)
            elif t=="track":
                band,ln=track_parts(it); c=next((q for q in s.D["courts"] if q["k"]=="Track" and fix(q["p"]).buffer(3).contains(LineString(it["line"]).centroid) and fix(q["p"]).intersection(band).area>.6*band.area),None)
                if it.get("surf") or not c: s.surface(band.union(Polygon(c["p"],c["h"]).buffer(.05)) if c else band,"court",it.get("surf") or "#8e4a3e",1)
                s.surface(ln,"line",it.get("line_col") or "#ecebe6",5)
            elif t in("fence","wall"): s.run(it["line"],it["kind"],it["h"],col,n,it.get("screen"),it.get("w",.3 if t=="wall" else 0),"auto" if done else "")
            elif t=="gate": s.gates.append(dict(it,open=it.get("open",True),s=n))
            elif t=="play":
                k=it["kind"]
                if k=="sandbox": F=frame(it["c"],it.get("yaw",0)); a,b=it.get("l",3)/2,it.get("w",3)/2; s.surface(Polygon([F(*q) for q in((-a,-b),(a,-b),(a,b),(-a,b))]),"sand",SCOL["sand"],4); continue
                l,w=it.get("l",0),it.get("w",0)
                if k in("swings","toddler_swings"): bays=max(1,round((it.get("n") or max(2,l/1.6))/2)); l=l or bays*3.4; F=frame(it["c"],it.get("yaw",0)); [s.item(k,F((q-(bays-1)/2)*l/bays,0),it.get("yaw",0),l=l/bays,h=it.get("h",0),col=col) for q in range(bays)]; continue
                s.item(k,it["c"],it.get("yaw",0),l,w,it.get("h",0),col)
            elif t=="surface": s.surface(fix(it["poly"]),it["mat"],col or SCOL[it["mat"]],2+z)
            elif t=="put":
                k=it["kind"]; m=it.get("n",1); yaw=it.get("yaw",0); F=frame(it["at"],yaw+90); st=dict(bike_rack=.9,bench=2.4,picnic=2.6,raised_bed=1.6,bin=.8,table_chess=2.2).get(k,it.get("l",2)+.6)
                for q in range(int(m)):
                    p=F((q-(m-1)/2)*st,0)
                    if k in s.old and len(s.old[k].query(Point(p),predicate="dwithin",distance=2.)): s.count("left out, stands already"); continue
                    s.item(k,p,yaw,it.get("l",0),it.get("w",0),it.get("h",0),col,it.get("text"))
            elif t=="pool":
                g=fix(it["poly"])
                if it.get("kind")=="spray": s.surface(g,"court",col or "#9aa8ad",2+z); continue
                if sum(fix(p).intersection(g).area for p in s.D["pools"])>.4*g.area: s.count("pool stands already"); continue
                s.surface(g.buffer(.5,join_style="mitre"),"concrete","#c9c4b8",3); s.surface(g,"water","#5fa9ba",4)
            elif t=="paint": s.surface(fix(it["poly"]) if "poly" in it else (LineString(it["line"]).buffer(it.get("w",.05)/2,quad_segs=4,cap_style="flat",join_style="round")),"line",col,4+z)
            elif t=="labyrinth":
                d=Point(it["c"]).buffer(it["l"]/2,quad_segs=24); r0,r1=it.get("ring",[0,0]); way=LineString(it["path"]).buffer(it.get("path_w",.7)/2,quad_segs=3,cap_style="flat"); ring=Point(it["c"]).buffer(r1,quad_segs=12).difference(Point(it["c"]).buffer(r0,quad_segs=12)) if r1 else Polygon(); s.surface(d,"concrete",it.get("dark") or "#77807a",2+z); s.surface(way.union(ring),"concrete",col or "#d9d0c0",3)
            elif t=="hedge":
                for a,b in zip(it["line"],it["line"][1:]):
                    L=LineString([a,b])
                    if len(s.oldhedge.query(L.interpolate(.5,normalized=True),predicate="dwithin",distance=1.)): s.count("hedge stands already"); continue
                    s.hedges.append((*a,*b,it.get("w",.9),it.get("h",1.05)))
            elif t=="bed": s.beds.append(fix(it["poly"]))
            elif t=="other": s.say(n,f'not drawn: {it["what"]}'); s.count("other, not drawn")
    # ---- what no surveyor has looked at
    def auto(s,sites):
        D=s.D; areas=[fix(a["p"]) for a in D["areas"]]; at=STRtree(areas); done=[]; own=[]
        for S in sites:
            q=[p for it in S["items"] for p in parks_check.spots(it)]; own+=[(it["t"],p) for it in S["items"] for p in list(parks_check.spots(it))[:1]]
            if not S["checked"]: continue
            g=[Point(S["at"]).buffer(5)]+([shapely.MultiPoint(q).convex_hull.buffer(4)] if q else [])
            if S.get("area"): g.append(fix(S["area"]).buffer(3))
            else: g+=[areas[k].buffer(3) for k in at.query(Point(S["at"]),predicate="intersects") if areas[k].area<80000]
            done.append(shapely.unary_union(g))
        gone=[fix(S["cleared"]) for S in sites if S["checked"] and S.get("cleared")]; gone=shapely.unary_union(gone) if gone else Polygon() # seen emptied: nothing of the datasets stands there any more
        if not gone.is_empty: done.append(gone)
        done.append(PRECINCT); dt=STRtree(done); off=lambda g:len(dt.query(g,predicate="intersects"))>0 or len(s.lmt.query(g,predicate="intersects"))>0; near=lambda t,p,d:any(a==t and math.dist(p,q)<d for a,q in own); out=[]; put=lambda i,at,items:out.append(dict(id="auto_"+i,at=at,items=items,checked=False,auto=True))
        mine=[LineString(it.get("line") or it["backstop"]).buffer(3.) for S in sites for it in S["items"] if it["t"] in("fence","wall") or it.get("backstop")]; mt=STRtree(mine); seen=[]
        for c in D["courts"]:
            p=fix(c["p"]); m=p.centroid; ce=(m.x,m.y); k=c["k"]
            if off(m) or not s.on(*ce) or math.dist(ce,HOWARD)<75: continue
            if k in("Basketball Court","Tennis Court"):
                seen.append(p); I=[]
                for o,yaw,l,w in baked(p,k):
                    if near("court",o,6): continue
                    if k[0]=="T": s.say(f"city {k} {c['id']}",f"on no surveyed site, so probably in a private garden: no net drawn at ({o[0]:.1f}, {o[1]:.1f})")
                    elif l>=20: F=frame(o,yaw); I.append(dict(t="court",sport="basketball",c=o,yaw=yaw,l=l,w=w,hoops=[[*F(-l/2+1.2,0),yaw],[*F(l/2-1.2,0),yaw+180]]))
                    else: s.say(f"city {k} {c['id']}","half a court or less: the end where the hoop stands is not in the data, none drawn")
                if I: put(f"court{c['id']}",ce,I)
            elif k in("Soccer Field","Football Field") and not near("field",ce,25):
                r=p.minimum_rotated_rectangle
                if p.area<.9*r.area: s.say(f"city {k} {c['id']}","outline is not a rectangle: no goals drawn"); continue
                q=shapely.get_coordinates(r); a,b=q[1]-q[0],q[2]-q[1]; a,b=(a,b) if np.hypot(*a)>=np.hypot(*b) else (b,a); l,w=float(np.hypot(*a)),float(np.hypot(*b)); yaw=math.degrees(math.atan2(a[0],-a[1])); F=frame(ce,yaw); wd=5.6 if k[0]=="F" else 7.32 if w>55 else 5.5 if w>35 else 3.66; e=l/2-.5
                if l>30: put(f"field{c['id']}",ce,[dict(t="field",sport="football" if k[0]=="F" else "soccer",c=ce,yaw=yaw,l=l,w=w,goals=[[*F(-e,0),yaw,wd],[*F(e,0),yaw+180,wd]])])
            elif k=="Baseball Field" and p.area<1400 and not near("field",ce,30): s.surface(p,"dirt",SCOL["dirt"],1); s.count("infields from the city outline")
        for o in D["pitches"]:
            p=fix(o["p"]); m=p.centroid; ce=(m.x,m.y); sp=o["sport"].split(";")[0]
            if off(m) or not s.on(*ce) or any(p.intersects(q) for q in seen) or near("court",ce,8) or math.dist(ce,HOWARD)<75: continue
            r=shapely.get_coordinates(p.minimum_rotated_rectangle); a,b=r[1]-r[0],r[2]-r[1]; a,b=(a,b) if np.hypot(*a)>=np.hypot(*b) else (b,a); l,w=float(np.hypot(*a)),float(np.hypot(*b)); yaw=math.degrees(math.atan2(a[0],-a[1])); F=frame(ce,yaw)
            if sp=="tennis" and 20<l<42 and 9<w<22: put(o["id"],ce,[dict(t="court",sport="tennis",c=ce,yaw=yaw,l=23.77,w=min(10.97,w),line="#e9e8e2",net=True)])
            elif sp=="pickleball" and 11<l<20 and 5<w<11: put(o["id"],ce,[dict(t="court",sport="pickleball",c=ce,yaw=yaw,l=13.41,w=6.1,net=True)])
            elif sp=="basketball" and l>=20 and o["hoops"] in(None,"2") and w<20: L=min(25.6,l-.5); put(o["id"],ce,[dict(t="court",sport="basketball",c=ce,yaw=yaw,l=L,w=min(15.2,w-.3),line="#e9e8e2",hoops=[[*F(-L/2+1.2,0),yaw],[*F(L/2-1.2,0),yaw+180]])])
            elif sp=="beachvolleyball" and 14<l<30 and 7<w<20: put(o["id"],ce,[dict(t="court",sport="volleyball",c=ce,yaw=yaw,l=16,w=8,net=True)])
        grounds=shapely.unary_union([a.buffer(6) for a in areas]); shapely.prepare(grounds); ft=STRtree([LineString(q["l"]) for q in D["fences"]])
        for q in D["fences"]:
            g=LineString(q["l"]); 
            g=g.difference(PRECINCT) if g.intersects(PRECINCT) else g # inside a surveyed site the line stays, unless the surveyor drew one of the same sort along it
            g=g.difference(gone)
            for d in mt.query(g,predicate="dwithin",distance=3.): g=g.difference(mine[d])
            for d in s.lmt.query(g,predicate="intersects"): g=g.difference(s.lm[d])
            g=g.intersection(grounds) # parks, schools and the like: not every garden wall in the city
            if g.is_empty: continue
            W=s.G.walls(g); have=shapely.unary_union(W[shapely.distance(W,g)<2]).buffer(1.2) if len(W) else Polygon(); k=" ".join(str(q.get(a,"")) for a in("type","m"))
            if q["k"]=="wall":
                g=g.difference(have)
                if "seawall" in k: continue
                kind="brick" if "brick" in k else "concrete" if "concrete" in k else "stone"; h=q.get("h") or 1.
            else: kind="chainlink" if "chain" in k else "boards" if "wood" in k else "wire" if "wire" in k else "iron"; h=q.get("h") or (1.8 if kind in("chainlink","boards") else 1.2)
            hit=s.blt.query(g,predicate="dwithin",distance=.5) # a line drawn along a house front is the house
            if len(hit): g=g.difference(shapely.union_all(shapely.buffer([s.bl[h] for h in hit],.5)))
            for n,l in enumerate(lines(g)):
                if l.length<1.5 or not s.on(*l.centroid.coords[0]): continue
                if len(dt.query(l,predicate="intersects")): s.count("automatic m inside checked sites",l.length)
                s.count(f"automatic {q['k']} m",l.length)
                if not q.get("h"): s.count(f"assumed height, {q['k']} m",l.length)
                if not (q.get("type") or q.get("m")): s.count(f"assumed kind, {q['k']} m",l.length)
                put(q["id"]+f"_{n}",(l.centroid.x,l.centroid.y),[dict(t=q["k"],line=[list(c) for c in l.coords],kind=kind,h=min(h,8.))])
        for q in D["gates"]:
            p=Point(q["at"])
            if PRECINCT.contains(p) or len(s.lmt.query(p,predicate="intersects")) or not s.on(*q["at"]) or not grounds.contains(p): continue
            if len(mt.query(p,predicate="intersects")) or any(math.dist(g["at"],q["at"])<3 for S in sites for g in S["items"] if g["t"]=="gate"): continue
            c=[k for k in ft.query(p,predicate="dwithin",distance=1.)]
            if not c: s.count("OSM gates without a fence, not drawn"); continue
            l=min((LineString(D["fences"][k]["l"]) for k in c),key=lambda g:g.distance(p)); u=l.project(p); A,B=l.interpolate(max(0,u-.5)),l.interpolate(min(l.length,u+.5)); w=re.match(r"[0-9.]+",str(q.get("w","")))
            put(q["id"],q["at"],[dict(t="gate",at=q["at"],yaw=math.degrees(math.atan2(B.x-A.x,A.y-B.y)),w=min(8.,float(w[0])) if w else 1.2,open=q.get("acc") not in("private","no","permit"))])
        return out
    # ---- places with no way in
    def closed(s):
        """fenced places without a known open gate. No gate is invented: where a path reaches the fence a plain opening is left, else the fence of a court, a field, a playground or a dog park, and any automatic fence, is drawn but lets the player through"""
        F=[f for f in s.fence if f["h"]>=.6]; s.open=[]
        if not F: return
        shut=STRtree([Point(g["at"]).buffer(g["w"]/2+1.) for g in s.gates if not g["open"]]); use=STRtree([Point(p) for p in s.used]); ends=[Point(c) for l,(_,k) in zip(s.ped,s.pedk) if k!="road" for c in(l.coords[0],l.coords[-1])]; et=STRtree(ends)
        lines_=[f["l"] for f in F]; near=s.blt.query(lines_,predicate="dwithin",distance=40)[1]; walls=[s.bl[k] for k in np.unique(near)]; seen=[]
        for houses in(False,True): # first what fences alone shut in, then fences and house walls together
            net=shapely.union_all(shapely.buffer(lines_+(walls if houses else []),.28))
            C=[q for q in(Polygon(h) for p in polys(net) for h in p.interiors) if q.area>4]; ct=STRtree(C); door=[]; good=set()
            for g in s.gates: # a gate joins two places; a place is good if a chain of open gates, or a footway, leads out of it
                if not g["open"]: continue
                f=frame(g["at"],g["yaw"]); door.append([-2 if len(s.blt.query(LineString([g["at"],f(0,q*1.)]),predicate="dwithin",distance=.28)) else next((int(k) for r in(.8,1.3) for k in ct.query(Point(f(0,q*r)),predicate="intersects")),-1) for q in(-1,1)]) # -2: a house stands against the gate
                if -2 in door[-1]: s.say(g["s"],f"gate at [{g['at'][0]:.1f},{g['at'][1]:.1f}] opens onto a house wall") if not houses else None
            for k,q in enumerate(C):
                e=q.boundary.buffer(.4); W=[s.ped[n] for n in s.pedt.query(q.boundary.buffer(.3),predicate="intersects")]
                if W and any(w.intersects(l) for f in F if f["l"].distance(q)<.4 for l in[f["l"].intersection(e)] for w in W): good.add(k)
            for _ in range(12): good|={k for a,b in door for k in(a,b) if k>=0 and -2 not in(a,b) and (-1 in(a,b) or a in good or b in good)}
            for n,q in enumerate(C):
                has=any(n in d for d in door)
                if n in good or q.area<12 and not has or any(q.intersection(o).area>.5*q.area for o in seen): continue
                e=q.boundary.buffer(.4); hit=[f for f in F if f["l"].intersection(e).length>.9]
                if not hit: continue
                active=len(use.query(q,predicate="intersects"))>0; auto=any(f["auto"] for f in hit); c=q.representative_point(); at=f"{q.area:.0f} m2 fenced at [{c.x:.0f},{c.y:.0f}]"; name=next((f["s"] for f in hit if not f["auto"]),hit[0]["s"])
                active=active or has or q.area>60 and any(f["s"] in s.dogs for f in hit)
                if houses and not active: continue
                seen.append(q)
                if len(shut.query(q.boundary,predicate="intersects")): s.say(name,f"only a shut gate leads into the {at}"); continue
                if q.area<60 and not active: continue # railings round a bed or a tree have no gate
                if not active and not auto: s.say(name,f"no open gate into the {at}: nobody can walk in"); continue
                way=None
                for k in et.query(q.boundary,predicate="dwithin",distance=3.):
                    d,f=min(((ends[k].distance(f["l"]),n) for n,f in enumerate(hit)))
                    if d<3 and (way is None or d<way[0]): g=hit[f]["l"]; way=(d,g.interpolate(g.project(ends[k])),1.5)
                way=way or s.strip(q,hit,e)
                if way: s.open.append((way[1],way[2])); s.count("openings where a path reaches the fence"); s.say(name,f"no gate is known into the {at}: a plain opening of {way[2]:.1f} m is left at [{way[1].x:.1f},{way[1].y:.1f}], where a path reaches the fence"); continue
                s.count("fenced places with no known way in: walk through the fence"); s.say(name,f"NO GATE KNOWN into the {at}: the fence is drawn but lets the player through")
                for f in hit:
                    if auto and not active and not f["auto"]: continue
                    f["pass"]=e if f.get("pass") is None else f["pass"].union(e)
    def strip(s,q,hit,e):
        """a paved strip 1 to 5 m wide between unpaved ground that runs up to the fence: (0, point on the fence, width) or None"""
        b=q.boundary; n=int(b.length/.5); best=None; out=q.buffer(.9).boundary; run=[]
        if n>900: return None
        def paved(p): o=s.G.at(p.x,p.y); return bool(o) and o[-1][1] in(MAT["concrete"],MAT["asphalt"],4,15,16,35)
        P=[out.interpolate(k*.5) for k in range(int(out.length/.5))] if out.geom_type=="LineString" else []; H=[paved(p) for p in P]
        if not H or all(H) or not any(H): return None
        z=H.index(False); P,H=P[z:]+P[:z],H[z:]+H[:z]
        for p,h in zip(P+[None],H+[False]):
            if h: run.append(p); continue
            if 2<=len(run)<=10:
                m=run[len(run)//2]; d,k=min((m.distance(f["l"]),i) for i,f in enumerate(hit))
                if d<1.3 and (best is None or len(run)<best[3]): g=hit[k]["l"]; best=(0,g.interpolate(g.project(m)),min(2.,len(run)*.5),len(run))
            run=[]
        return best and best[:3]
    # ---- writing
    def conform(s,g,mat,col,yaw,out,lift):
        """lay a polygon on the ground's own triangles, so that it follows every fold and never dips below"""
        x0,z0,x1,z1=g.bounds
        for i in range(math.floor(x0/T),math.floor(x1/T)+1):
            for j in range(math.floor(z0/T),math.floor(z1/T)+1):
                L,_=s.G.tile(i,j)
                if not L: continue
                q=g.intersection(box(i*T,j*T,i*T+T,j*T+T)) if (x0<i*T or x1>i*T+T or z0<j*T or z1>j*T+T) else g
                if q.is_empty: continue
                M=out.setdefault((i,j),([],[],[],[0])); V,G,t,_c=L[0]; b=shapely.bounds(q); k=t.query(q,predicate="intersects")
                if not len(k): continue
                shapely.prepare(q); full=shapely.contains_properly(q,G[k]); parts=[(n,G[n]) for n in k[full]]; cut=k[~full]; R=shapely.intersection(q,G[cut]); parts+=[(n,p) for n,r in zip(cut,R) for p in polys(r)]
                flat={} # neighbours in one plane are joined again: far fewer triangles
                for n,p in parts:
                    a,b1,c1=V[n]; v0,v1=b1-a,c1-a; D=v0[0]*v1[2]-v1[0]*v0[2]; gx=(v0[1]*v1[2]-v1[1]*v0[2])/D; gz=(v0[0]*v1[1]-v1[0]*v0[1])/D; e=a[1]-gx*a[0]-gz*a[2]; key=(round(gx,3),round(gz,3),round(a[1]+gx*(i*T+128-a[0])+gz*(j*T+128-a[2]),2)); f=flat.setdefault(key,[gx,gz,e,[]]); f[3].append(p)
                for gx,gz,e,P in flat.values():
                    u=P if len(P)<2 or abs(gx)+abs(gz)>1.5 else polys(shapely.set_precision(shapely.unary_union(P),.002))
                    for p in u:
                        if p.area<2e-4: continue
                        rr=[np.asarray(p.exterior.coords)[:-1]]+[np.asarray(h.coords)[:-1] for h in p.interiors]; v=np.concatenate(rr); 
                        if len(v)<3: continue
                        ix=triangulate_float64(v,np.cumsum([len(r) for r in rr]).astype(np.uint32)).reshape(-1,3)
                        if not len(ix): continue
                        A=v[ix]; w=(A[:,1,0]-A[:,0,0])*(A[:,2,1]-A[:,0,1])-(A[:,1,1]-A[:,0,1])*(A[:,2,0]-A[:,0,0]); ix=ix[np.abs(w)>1e-5]; w=w[np.abs(w)>1e-5]; ix=np.where((w>0)[:,None],ix[:,::-1],ix)
                        y=gx*v[:,0]+gz*v[:,1]+e+lift; Q=1/s.G.q; M[0].append(np.c_[(v[:,0]-i*T-128)*Q,y*Q,(v[:,1]-j*T-128)*Q,np.full(len(v),mat)]); M[1].append(np.tile([*col,round((yaw%180)/180*255)],(len(v),1))); M[2].append(ix+M[3][0]); M[3][0]+=len(v)
    def write(s):
        out={}; cover=[]; S=sorted(s.lay,key=lambda q:(q[0],q[1]))[::-1]; tr=STRtree([q[2] for q in S]); n0=0
        for k,(rank,_,g,mat,col,yaw) in enumerate(S): # from the top down; what lies under something else is cut away, so nothing can flicker
            up=[S[q][2] for q in tr.query(g,predicate="intersects") if q<k]; g=g.difference(shapely.unary_union(up)) if up else g
            if mat in("line","chalk"): g=shapely.simplify(g,.004)
            for p in polys(g):
                for q in tilecut(p): s.conform(q,MAT[mat],col,yaw,out,.03 if mat not in("line","chalk") else .032)
        s.spans.sort(key=lambda q:(q[4])); tiles={k:[[],[],v] for k,v in out.items()}; key=lambda x,z:(math.floor(x/T),math.floor(z/T))
        for q in s.spans: tiles.setdefault(key(*q[0]),[[],[],None])[0].append(q)
        for q in s.items: tiles.setdefault(key(q[1],q[3]),[[],[],None])[1].append(q)
        d=PUB/"parks"; d.mkdir(exist_ok=True); [f.unlink() for f in d.glob("*_*.bin")]; tot=0; names=[]; tri=0
        for (i,j),(sp,it,M) in sorted(tiles.items()):
            if f"{i}_{j}" not in s.G.index: s.say(f"tile {i}_{j}","is not on the map: items dropped"); continue
            b={}; X=np.array([i*T,j*T]); tx=[]
            if sp: b["sp"]=np.round(np.array([[*(q[0]-X),*(q[2]-X)] for q in sp])*64).clip(-32767,32767).astype(np.int16); b["sy"]=np.round(np.array([[q[1],q[3]] for q in sp])*64).astype(np.int16); b["sa"]=np.array([[q[4],min(255,round(q[5]*16)),q[6],q[8] if len(q)>8 else 0] for q in sp],np.uint8); b["sc"]=np.array([[*q[7],0] for q in sp],np.uint8)
            if it:
                it.sort(key=lambda q:q[0]); b["ip"]=np.round(np.array([[(q[1]-X[0])*64,q[2]*64,(q[3]-X[1])*64] for q in it])).astype(np.int16); b["ir"]=np.round(np.array([q[4]%360 for q in it])/360*65536).astype(np.int64).astype(np.uint16); b["is"]=np.round(np.array([[q[5],q[6],q[7]] for q in it])*100).clip(0,65535).astype(np.uint16)
                tt=[]
                for q in it:
                    k=0
                    if q[0]==KIT.index("sign") or q[0]==KIT.index("scoreboard"):
                        t=q[9]
                        if t not in tx: tx.append(t)
                        k=tx.index(t)
                    tt.append((q[0],k))
                b["it"]=np.array(tt,np.uint8); b["ic"]=np.array([[*(q[8] or (0,0,0)),255 if q[8] else 0] for q in it],np.uint8)
            if M and M[3][0]:
                P=np.vstack(M[0]); I=np.vstack(M[2]).reshape(-1); tri+=len(I)//3; b["mpos"]=np.round(P).clip(-32767,32767).astype(np.int16); b["mcol"]=np.vstack(M[1]).clip(0,255).astype(np.uint8); b["midx"]=I.astype(np.uint16 if len(P)<65536 else np.uint32)
            if not b: continue
            ys=[q[1] for q in sp]+[q[2] for q in it]+([float(v)*s.G.q for v in(b["mpos"][:,1].min(),b["mpos"][:,1].max())] if "mpos" in b else []); dcb.write(d/f"{i}_{j}.bin",dict(x=i*T+128,z=j*T+128,q=s.G.q,y0=round(min(ys),2),y1=round(max(ys),2),**(dict(texts=tx) if tx else {})),b,9); names.append(f"{i}_{j}"); tot+=(d/f"{i}_{j}.bin").stat().st_size
        (d/"index.json").write_text(json.dumps(dict(tiles=names,survey=s.src),separators=(",",":"))); s.plant(d)
        print(len(names),"tiles",tot//1024,"kB;",len(s.spans),"fence spans,",len(s.items),"items,",tri,"ground triangles")
        for k,v in sorted(s.n.items()): print(f"  {k}: {round(v)}")
    def plant(s,d):
        """hedges and beds in the format of trees/plant.bin, drawn by the same code (src/modules/trees/plants.js)"""
        rng=np.random.default_rng(7); V=[np.zeros((0,2))]; I=[np.zeros(0,int)]; C=[np.zeros((0,6))]; X0,Z0=-3328,-17*T
        for n,P in enumerate(s.beds):
            for q in polys(P):
                if q.area<.5: continue
                q=q.simplify(.1); v=np.asarray(q.exterior.coords)[:-1]; I.append(triangulate_float64(v,np.array([len(v)],np.uint32)).astype(int)+sum(map(len,V))); V.append(v); st=.55; x0,z0,x1,z1=q.bounds; X,Z=np.meshgrid(np.arange(x0,x1+st,st),np.arange(z0,z1+st,st)); X=X.ravel()+rng.uniform(-.2,.2,X.size); Z=Z.ravel()+rng.uniform(-.2,.2,Z.size); k=shapely.contains_xy(q.buffer(-.12),X,Z); X,Z=X[k],Z[k]; C.append(np.c_[X,Z,np.full(len(X),n%256),np.clip(shapely.distance(q.exterior,shapely.points(X,Z))*20,0,255),np.zeros(len(X)),rng.integers(0,256,len(X))])
        C=np.vstack(C); dcb.write(d/"plant.bin",dict(x0=X0,z0=Z0),dict(hedge=np.array(s.hedges,np.float32).reshape(-1,6),bedv=np.vstack(V).astype(np.float32),bedi=np.concatenate(I).astype(np.uint32),clump=np.round((C[:,:2]-[X0,Z0])*8).astype(np.uint16),cinfo=C[:,2:].astype(np.uint8)))
HOWARD=(1255.,-4009.); PRECINCT=box(-420,-1130,200,-600) # the White House and its grounds: nothing automatic there
def tilecut(p):
    """big thin nets of lines are cut into cells before they meet the ground triangles: faster and shorter lists"""
    x0,z0,x1,z1=p.bounds
    if x1-x0<70 and z1-z0<70: return [p]
    return [q for i in range(math.floor(x0/64),math.floor(x1/64)+1) for j in range(math.floor(z0/64),math.floor(z1/64)+1) for q in polys(p.intersection(box(i*64,j*64,i*64+64,j*64+64)))]
def read(files=None):
    seen={}; sites=[]; bad=0; got=[]
    for f in files or sorted((ROOT/"parks").glob("*.json")):
        q,er,_=parks_check.check(f,seen); sites+=q; got.append((Path(f).name,q)); bad+=len(er); [print("ERROR",e) for e in er]
    if bad: sys.exit(f"{bad} errors: nothing written")
    return sites,parks_check.twice(got)
def main(a):
    if a[:1]==["extract"]: return extract(a[1])
    if a[:1]!=["build"]: sys.exit(__doc__)
    fs=[q for q in a[1:] if q[0]!="-"]; S,D=read(fs); b=Build("-v" in a); b.rep+=["TWICE "+q for q in D]; b.rep+=[f"{q['id']}: not checked, its {len(q['items'])} items are not drawn" for q in S if not q["checked"] and q["items"]]; S=[q for q in S if q["checked"]]; [print("TWICE",q) for q in D]; b.existing(); A=b.auto(S)
    b.src={f.name:hashlib.sha1(f.read_bytes()).hexdigest()[:12] for f in(map(Path,fs) if fs else sorted((ROOT/"parks").glob("*.json")))}
    for q in S+A: b.site(q)
    b.dogs={x["id"] for x in S if x["kind"]=="dogpark"}; b.closed(); b.cut(); b.write(); (ROOT/"parks/report.txt").write_text(f"Written by pipeline/parks.py build: {len(S)} checked sites, {len(A)} automatic entries.\n"+"\n".join(sorted(b.rep))+"\n")
    if b.v: print("\n".join(sorted(b.rep)))
if __name__=="__main__": main(sys.argv[1:])
