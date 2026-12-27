"""Far-only skyline outside the mapped box: Rosslyn, Crystal City, Pentagon City, the Pentagon, Anacostia, upper NW.
OSM polygons with heights (raw/osm/far.json) -> public/data/bldfar/s<I>_<J>.bin (2 km blocks) + facades/far.json (the Pentagon) + raw/bldcache/skyline.jsonl (style metadata, merged into bldmeta.jsonl).
Ids start at 40000. Houses share 48 style records. These buildings never get a near tile. Rerun after ground_far.py (their feet follow its outer terrain)."""
from bld_common import *
from bld_mesh import Buf,W,tri,use_of,storeys,R
BLK=2048; ID0=40000; NH=48; SC=1/14
PENT=(-77.05597,38.87098)
def outer_ground():
    from scipy.interpolate import LinearNDInterpolator
    m,b=dcb.read(OUT/"groundfar/mesh.bin"); k=b["tile"][:,0]==255; P=b["pos"][k]; return LinearNDInterpolator(P[:,[0,2]],P[:,1],fill_value=20.)
def poly(gs):
    g=np.array([(p["lon"],p["lat"]) for p in gs]); x,y=to_sp.transform(g[:,0],g[:,1]); return np.c_[np.asarray(x)-OX,OY-np.asarray(y)]
def height(t):
    try: return float(re.findall(r"[\d.]+",t["height"])[0])
    except Exception: pass
    try: n=float(t["building:levels"])
    except Exception: return None
    return n*(3.0 if t.get("building") in("house","detached","semidetached_house","terrace","apartments","residential") else 3.7)+1.2
def run():
    G=outer_ground(); t0=time.time(); out=lambda x,z:not(XMIN<x<XMAX and ZMIN<z<ZMAX); gy=lambda x,z:float(G(x,z)) if out(x,z) else float(ground(x,z)); L=[];seen=set()
    PA=np.array([p if i in R else Polygon() for i,p in enumerate(S["P"])]); T=STRtree(PA)
    for e in json.load(open(RAW/"osm/far.json"))["elements"]:
        t=e.get("tags",{})
        if "building" not in t or t["building"] in("no","roof","shed","garage","garages","construction") or len(e.get("geometry",[]))<4: continue
        h=height(t); 
        if h is None or h<3: continue
        p=biggest(shapely.make_valid(Polygon(poly(e["geometry"]))))
        if p is None or p.area<55: continue
        c=p.centroid; d=math.hypot(max(XMIN-c.x,0,c.x-XMAX),max(ZMIN-c.y,0,c.y-ZMAX))
        if d>5600: continue
        if not out(c.x,c.y) or d<60:
            q=T.query(p,"intersects")
            if len(q) and shapely.area(shapely.intersection(PA[q],p)).sum()>.2*p.area: continue
            if not out(c.x,c.y) and h<8: continue
        big=h>=9 and p.area>140 or p.area>900
        if big or d<1100 and p.area>70: L.append((p,h,t,big))
    # the Pentagon: five rings around the courtyard, 281 m sides, 23.5 m high
    for e in json.load(open(RAW/"osm/buildings.json"))["elements"]:
        if e.get("tags",{}).get("name")!="The Pentagon": continue
        from shapely.ops import polygonize
        ln=lambda r:[shapely.LineString(poly(m["geometry"])) for m in e["members"] if m.get("role")==r and m.get("geometry")]; o=shapely.union_all(list(polygonize(shapely.union_all(ln("outer"))))); i=list(polygonize(shapely.union_all(ln("inner")))) if ln("inner") else []
        p=biggest(o.difference(shapely.union_all(i))) if i else biggest(o); print("Pentagon",round(p.area),"holes",len(p.interiors)); L=[q for q in L if not q[0].intersects(p)]
        if len(p.interiors)<6:   # draw the ring courts ourselves
            c=o.centroid; f=lambda s:shapely.affinity.scale(biggest(o).simplify(4),s,s,origin=c); p=f(1).difference(f(.33))
            for a,b in((.875,.845),(.735,.705),(.595,.565),(.455,.425)): p=p.difference(f(a).difference(f(b)).difference(shapely.union_all([shapely.LineString([(c.x,c.y),(c.x+400*math.cos(w),c.y+400*math.sin(w))]).buffer(9) for w in np.arange(10)*math.pi/5+math.atan2(*(np.asarray(biggest(o).simplify(8).exterior.coords)[0]-[c.x,c.y])[::-1])])))
        for q in shapely.get_parts(p):
            if q.area>200: L.append((q,23.5,dict(e["tags"],building="government"),True))
    blocks={}; meta=[]; b=ID0; nh=0; tris=0
    for p,h,t,big in L:
        c=p.centroid; k=(math.floor(c.x/BLK),math.floor(c.y/BLK)); B=blocks.setdefault(k,Buf()); co=np.asarray(p.exterior.coords); g=[gy(*u) for u in co[::max(1,len(co)//8)]]+[gy(c.x,c.y)]; g0,gm=min(g),float(np.median(g)); base=g0-2.5; y1=gm+h
        if big: i=ID0+NH+len(meta)
        else: i=ID0+nh%NH; nh+=1
        def wall(u,w,y0,y1,kind=0,g=None):
            l=math.hypot(*(w-u))
            if l>.2: B.quad([(u[0],y0,u[1]),(w[0],y0,w[1]),(w[0],y1,w[1]),(u[0],y1,u[1])],(-(w[1]-u[1])/l,0,(w[0]-u[0])/l),i,[(0,y0-base-2.2),(l,y0-base-2.2),(l,y1-base-2.2),(0,y1-base-2.2)],(l,h+gm-g0),(kind,0,0 if y0==base else 1,0))
        def vol(q,y0,y1,kind=0):
            q=orient(q,-1); v,x=tri([np.asarray(r.coords)[:-1] for r in [q.exterior,*q.interiors]]); B.add(np.c_[v[:,0],np.full(len(v),y1),v[:,1]],(0,1,0),i,None,(0,0),(1,0,1,0),x)
            for r in [q.exterior,*q.interiors]:
                s=np.asarray(r.coords)
                for u,w in zip(s[:-1],s[1:]): wall(u,w,y0,y1,kind)
        if big:
            q=biggest(p.simplify(1.4 if p.area>300 else .9)) or p; q=Polygon(q.exterior,[r for r in q.interiors if Polygon(r).area>80]); vol(q,base,y1)
            if h>24:
                for f in(-.3,-.22,-.15):
                    r=biggest(q.buffer(f*math.sqrt(q.area),join_style="mitre")) if not q.buffer(f*math.sqrt(q.area),join_style="mitre").is_empty else None
                    if r is not None and .1*q.area<r.area<.5*q.area and r.area>60: vol(Polygon(biggest(r.simplify(2)).exterior),y1-.5,y1+4.2,4); break
            o={a:b_ for a,b_ in t.items() if a in("name","building","building:levels","height","office","tourism","amenity","start_date")}; u=use_of(o,{},{},p.area,h,"Building"); n=np.asarray(orient(q,-1).exterior.coords); d=np.diff(n,axis=0); j=int(np.hypot(d[:,0],d[:,1]).argmax()); az=round(math.degrees(math.atan2(-d[j,1],-d[j,0]))%360,1)
            meta.append(dict(id=f"b{i}",cx=round(c.x,1),cz=round(c.y,1),base=round(g0,2),h=round(h,2),top=round(h,2),g=[round(g0,2),round(gm,2),round(max(g),2)],storeys=storeys(h,p.area,u,o,{}),area=round(p.area,1),len=round(p.length,1),tile="far",desc="Building",src="osm",levels=1,street=None,bearing=az,fronts=[[az,round(float(np.hypot(*d[j])),1)]],addr=None,use=u,osm=o,far=1))
        else:   # a house: box with a ridge along the long side
            r=np.asarray(orient(p.minimum_rotated_rectangle,-1).exterior.coords)[:4]; r=c_shrink(r,p.area); 
            if math.hypot(*(r[1]-r[0]))<math.hypot(*(r[2]-r[1])): r=np.roll(r,-1,0)
            h=min(h,9.5); e=gm+h*.8; wd=math.hypot(*(r[2]-r[1])); top=e+min(3.6,wd*.3)
            for a in range(4): wall(r[a],r[(a+1)%4],base,e)
            m0,m1=(r[1]+r[2])/2,(r[3]+r[0])/2; pt=lambda q,y:(q[0],y,q[1])
            for A in([pt(r[0],e),pt(r[1],e),pt(m0,top),pt(m1,top)],[pt(r[2],e),pt(r[3],e),pt(m1,top),pt(m0,top)]):
                N=np.cross(np.subtract(A[1],A[0]),np.subtract(A[2],A[0])); N=N/np.linalg.norm(N); B.quad(A if N[1]>0 else A[::-1],N if N[1]>0 else -N,i,None,(0,0),(2,0,1,0))
            for a,q,m in((r[1],r[2],m0),(r[3],r[0],m1)):
                l=math.hypot(*(q-a)); B.add([pt(a,e),pt(q,e),pt(m,top)],(-(q[1]-a[1])/l,0,(q[0]-a[0])/l),i,[(0,e-g0),(l,e-g0),(l/2,top-g0)],(l,e-g0),(0,1,1,0),[0,1,2])
    houses=[dict(id=f"b{ID0+i}",cx=-5000.-i*7,cz=-3900.-i*40,base=0.,h=7.4,top=9.,g=[0,.3,.6],storeys=2,area=110.,len=42.,tile="far",desc="Building",src="osm",levels=1,street=None,bearing=180.,fronts=[[180.,12.]],addr=None,use="house",osm=dict(building="house",start_date=str(1912+i)),far=1) for i in range(NH)]
    (W/"bldfar").mkdir(parents=True,exist_ok=True); keys=[]
    for (I,J),B in blocks.items():
        if B.c: tris+=B.write(W/f"bldfar/s{I}_{J}.bin",(I+.5)*BLK,(J+.5)*BLK,SC); keys.append(f"s{I}_{J}")
    with open(C/"skyline.jsonl","w") as f: f.writelines(json.dumps(m,separators=(",",":"))+"\n" for m in houses+meta)
    pent={m["id"]:dict(preset="federal-stripped",wall="#cbc2ae",trim="#d5cdbc",bay=3.7,winW=.34,winH=.5,floors=5,roof="#8b8983",name="",note="written by bld_skyline.py") for m in meta if (m["osm"].get("name") or "")=="The Pentagon"}; (ROOT/"facades/far.json").write_text(json.dumps(pent,indent=1)); print("skyline: big",len(meta),"houses",nh,"blocks",len(keys),"tris",tris,"last id",ID0+NH+len(meta)-1,round(time.time()-t0),"s"); return keys
def c_shrink(r,area):
    m=r.mean(0); e1,e2=math.hypot(*(r[1]-r[0])),math.hypot(*(r[2]-r[1])); s=math.sqrt(min(1,area/max(e1*e2,1))); return m+(r-m)*s
