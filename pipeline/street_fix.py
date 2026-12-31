"""Street lamps, litter bins and bicycle racks after the city's records, patched into the finished public/data/props/<i>_<j>.bin (and bare sign posts into public/data/signs).
run: python pipeline/fetch_vec.py lights cans racks && python pipeline/street_fix.py [--dry]      about 1 min. After props.py; running it again changes nothing.
Needs raw/vec/{lights,cans,racks}.json (DC Open Data) and OpenStreetMap's lamps, baskets and recycling bins: raw/osm/pois.json (fetch_osm.py) or raw/ov_infrastructure.parquet (Overture Maps).
Lamps: a post stands if DDOT lists it as standing, or took it off its list only because it belongs to somebody else (Park Service, Architect of the Capitol, a private owner). It goes if it was replaced or removed.
Posts in no list, but plain to see in the 2025 aerial, come from lamp_posts.json with their evidence. Nothing is spaced out by a rule and there is no light without a lamp.
Record of a lamp, a0..a2: colour of the light (CCT in src/modules/props.js), brightness in % of the usual (0 = usual), paint of the post (0 as modelled, 1 black, 2 grey, 3 green)."""
import sys,json,re,math,collections
import numpy as np, dcb
from scipy.spatial import cKDTree
from config import *
TYPES=json.loads((ROOT/"src/models/props/types.json").read_text()); TID={n:i for i,n in enumerate(TYPES)}
LAMPS=("globe1","globe2","tear1","tear2","cobra","cobra2","cobrawood"); JMIN=-13
ROADWAY={14,19,31,32,33,34,42} # asphalt, water, painted lines, bus and bicycle lanes, dropped kerbs
SOLID={t:r for r,ts in {.35:"sigpost mast7 mast10 hydrant trash recycle meter post bollard kiosk paykiosk",.6:"cabinet mailbox newsbox planter board flagpole bench benchwood nps rack",1.6:"shelter lift pylon"}.items() for t in ts.split()}
# ---------- what the records say
OTHERS=re.compile(r"belongs to NPS|NPS lights|transfer to AOC|private property|not DDOT asset",re.I)
def stands(a):
    s,w=a["ASSETSTATUS"],a["WHYINACTIVE"] or ""
    if s in("Active",None): return True
    if s=="Temporarily Inactive": return not re.search("remov|construction",w,re.I)
    return bool(OTHERS.search(w))
def lamp(a):
    """(type, scale, a0, a1, a2) of a record, None for what has no post of its own: wall packs, tunnel, sign and floodlights"""
    f,pt=a["FIXTURESTYLE"],a["POLETYPE"] or ""; h=re.match(r"\d+",str(a["POLEHEIGHT"] or "")); h=int(h[0]) if h else 0
    if f in(7,8,10,11) or a["ASSETTYPE"] in(3,4,5,6,12,13) or pt in("Wallpack","Wall Mounted") or (f is None and pt in("N/A","")): return None
    two=a["NUMBERLIGHTS"]==2 or a["NUMBERARMS"]==2 or "TW20" in pt or "Twin" in pt
    up=f in(3,23,9,5,8,17,16,19) or (0<h<=20 and f not in(22,4,1,2,12)) or ("Pend" not in pt and f is None and h<25)
    tone={"Black":1,"Gray":2,"Green":3}.get(a["POLECOLOR"],0); watt=int(a["WATTAGE1"]) if str(a["WATTAGE1"]).isdigit() else 0; hps=str(a["LIGHTTYPE"])=="1"; k=str(a["CCT"])[:2]
    cc=2 if hps else 3 if k in("40","45","50") else 1 if k=="30" else 0
    if up: t="globe2" if two or f==23 else "globe1"; s=1. if t=="globe2" else (h or 16)/16
    elif f==4 or f is None: t,s=("tear2" if two else "tear1"),1.
    else: t="cobra2" if two else "cobrawood" if pt=="WP" or a["POLECOMPOSITION"]=="Wood" else "cobra"; s=min(max((h or 30)/30,.8),1.34)
    if t=="cobrawood" or (tone==1 and t[:5]!="cobra") or (tone==2 and t[:5]=="cobra"): tone=0
    return t,s,cc,power(t,watt,hps),tone
USUAL=dict(globe1=56,globe2=67,tear1=132,tear2=132,cobra=60,cobra2=60,cobrawood=29) # watts of a common LED lamp of the kind
def power(t,watt,hps):
    """brightness on the pavement in % of the common lamp. The eye and the picture both squeeze differences, so the square root; a sodium lamp gives about half the useful light of an LED per watt"""
    return 0 if watt<5 else round(min(max(math.sqrt(watt*(.5 if hps else 1)/USUAL[t]),.7),1.35)*100)
# ---------- the finished map: ground, walls, lanes
class Map:
    def __init__(s):
        s.g={}; s.w={}; s.gc={}; s.wc={}
        m,b=dcb.read(OUT/"roads.bin"); po=b["po"][:,0]; k=np.repeat(np.arange(len(po)-1),np.diff(po)); p=b["org"][k]+b["pts"]/64.; car=(b["kind"][:,0]!=1)[k]
        a,c=p[:-1],p[1:]; same=(k[:-1]==k[1:])&car[:-1]; a,c,k=a[same],c[same],k[:-1][same]; L=np.hypot(*(c-a).T); n=np.maximum(np.ceil(L/2).astype(int),1); i=np.repeat(np.arange(len(n)),n); f=(np.arange(n.sum())-np.repeat(np.cumsum(n)-n,n))/n[i]
        s.lp=a[i]+(c-a)[i]*f[:,None]; s.lt=cKDTree(s.lp); s.ld=((c-a)/np.maximum(L,1e-6)[:,None])[i]
        m,b=dcb.read(OUT/"trees/trees.bin"); P=b["pos"]*.125+[m.get("x0",XMIN),m.get("z0",ZMIN)]; s.trees=cKDTree(P)
        s.lm=[]
        for q in json.loads((OUT/"landmarks/index.json").read_text()):
            if q["id"][0]=="_": continue
            r=math.pi-math.radians(q["front"]); c_,s_=math.cos(r),math.sin(r); s.lm+=[(q["x"]+c_*l[0]+s_*l[2],q["z"]-s_*l[0]+c_*l[2]) for l in q.get("lights") or []]
        f=ROOT/"landmarks/_ct_street.json"; s.lm+=[(q[0],q[1]) for q in json.loads(f.read_text())["lamps"]] if f.exists() else [] # Chinatown's red posts
        s.lmt=cKDTree(s.lm)
    def tile(s,i,j):
        if (i,j) not in s.g:
            f=OUT/f"ground/{i}_{j}.bin"; T=[]
            if f.exists():
                m,b=dcb.read(f)
                for p in("","d"):
                    if p+"pos" in b: P=b[p+"pos"]; I=b[p+"idx"].reshape(-1,3); T.append((P[:,:3].astype(float)[I]*m["q"]+[m["x"],0,m["z"]],P[I[:,0],3]))
            s.g[i,j]=(np.concatenate([t[0] for t in T]),np.concatenate([t[1] for t in T])) if T else None
        return s.g[i,j]
    def ground(s,x,z):
        """(height, material) of the top surface, as Nav.y in src/modules/ground.js"""
        c=(int(x//16),int(z//16))
        if c not in s.gc: # triangles that touch the 16 m cell
            q=s.tile(int(x//TILE),int(z//TILE)); s.gc[c]=q and (lambda t,m,a,b:(lambda h:(t[h],m[h]))((t[:,:,0].min(1)<=a+16.1)&(t[:,:,0].max(1)>=a-.1)&(t[:,:,2].min(1)<=b+16.1)&(t[:,:,2].max(1)>=b-.1)))(*q,c[0]*16,c[1]*16)
        q=s.gc[c]
        if q is None: return None
        t,mat=q; k=np.nonzero((t[:,:,0].min(1)<=x+.01)&(t[:,:,0].max(1)>=x-.01)&(t[:,:,2].min(1)<=z+.01)&(t[:,:,2].max(1)>=z-.01))[0]; t=t[k]; A=t[:,0]; v0,v1=t[:,1]-A,t[:,2]-A; dx,dz=x-A[:,0],z-A[:,2]; D=v0[:,0]*v1[:,2]-v1[:,0]*v0[:,2]
        with np.errstate(all="ignore"): u=(dx*v1[:,2]-v1[:,0]*dz)/D; v=(v0[:,0]*dz-dx*v0[:,2])/D; ok=(np.abs(D)>1e-4)&(u>-.002)&(v>-.002)&(u+v<1.002)
        if not ok.any(): return None
        y=(A[:,1]+u*v0[:,1]+v*v1[:,1])[ok]; b=int(y.argmax()); return float(y[b]),int(mat[k[ok][b]])%64
    def walls(s,i,j):
        if (i,j) not in s.w:
            S=[]
            for a in(-1,0,1):
                for b in(-1,0,1):
                    f=OUT/f"bldseg/{i+a}_{j+b}.bin"
                    if f.exists(): m,q=dcb.read(f); S.append(q["seg"]/64.+[m["x0"],m["z0"]]*2)
            s.w[i,j]=np.concatenate(S) if S else np.zeros((0,4))
        return s.w[i,j]
    def wall(s,x,z):
        """(inside a building, metres to the nearest wall, up to 12)"""
        c=(int(x//16),int(z//16))
        if c not in s.wc: S=s.walls(int(x//TILE),int(z//TILE)); s.wc[c]=S[(np.minimum(S[:,1],S[:,3])<=c[1]*16+28)&(np.maximum(S[:,1],S[:,3])>=c[1]*16-12)&(np.maximum(S[:,0],S[:,2])>=c[0]*16-12)]
        S=s.wc[c]
        if not len(S): return False,99.
        a,b=S[:,:2],S[:,2:]; h=(a[:,1]>z)!=(b[:,1]>z)
        with np.errstate(all="ignore"): inside=int((h&(x<a[:,0]+(z-a[:,1])/(b[:,1]-a[:,1])*(b[:,0]-a[:,0]))).sum())%2==1
        d=b-a; t=np.clip(((x-a[:,0])*d[:,0]+(z-a[:,1])*d[:,1])/np.maximum((d**2).sum(1),1e-9),0,1); return inside,float(np.hypot(a[:,0]+t*d[:,0]-x,a[:,1]+t*d[:,1]-z).min())
    def lane(s,x,z): d,k=s.lt.query((x,z)); return float(d),s.lp[k],s.ld[k]
    def toroad(s,x,z):
        """yaw whose local +z looks at the nearest lane"""
        _,p,_=s.lane(x,z); return math.atan2(p[0]-x,p[1]-z)
    def fits(s,x,z,occ,r,alley=False):
        d,_,_=s.lane(x,z)
        if d<1.5 or not occ.free(x,z,r) or s.trees.query((x,z))[0]<.35+r*.5: return False
        g=s.ground(x,z)
        if g is None or (g[1] in ROADWAY and not (alley and d>1.9 and g[1]!=19)): return False
        inside,w=s.wall(x,z)
        return not inside and w>=(.12 if alley else .3)
    def spot(s,x,z,occ,r,far=2.5,alley=False):
        """the recorded place if something can stand there, else the nearest place that will do"""
        for d in(0,.3,.6,.9,1.3,1.7,2.1,2.5,3,3.5):
            if d>far: return None
            for k in range(1 if d==0 else 16):
                q=(x+math.cos(k*math.pi/8)*d,z+math.sin(k*math.pi/8)*d)
                if s.fits(*q,occ,r,alley): return q
class Occupied:
    def __init__(s,rows): s.c=collections.defaultdict(list); [s.take(x,z,r) for x,z,r in rows]
    def take(s,x,z,r): s.c[int(x//4),int(z//4)].append((x,z,r))
    def drop(s,x,z): k=(int(x//4),int(z//4)); s.c[k]=[q for q in s.c[k] if math.hypot(q[0]-x,q[1]-z)>.05]
    def free(s,x,z,r): a,b=int(x//4),int(z//4); return all(math.hypot(x-p,z-q)>=r+t for u in(-1,0,1) for v in(-1,0,1) for p,q,t in s.c.get((a+u,b+v),()))
# ---------- tiles
class Props:
    """rows of every tile in the raw numbers of the file, so that what is not touched stays the same to the bit"""
    def __init__(s,d=None):
        s.dir=d or OUT/"props"; s.meta={}; s.rows={}; s.new=collections.defaultdict(list); s.gone=collections.defaultdict(set)
        for f in sorted(s.dir.glob("*_*.bin")):
            i,j=map(int,f.stem.split("_"))
            if j<JMIN: continue
            m,b=dcb.read(f); s.meta[i,j]=m; s.rows[i,j]={k:v.copy() for k,v in b.items()}
        s.empty=[] # streets without any furniture had no tile: Memorial Bridge
        for f in sorted((OUT/"ground").glob("*_*.bin")) if d is None else ():
            k=tuple(map(int,f.stem.split("_")))
            if k[1]>=JMIN and k not in s.rows: s.empty.append(k); s.meta[k]=dict(texts=[]); s.rows[k]={q:np.zeros((0,w),t) for q,w,t in(("p",2,np.int16),("y",1,np.int16),("r",1,np.uint16),("a",4,np.int16),("t",1,np.uint8),("s",2,np.uint8))}
    def all(s,types):
        """[(tile, row, type, x, z)]"""
        T={TID[t] for t in types}; o=[]
        for (i,j),b in s.rows.items():
            for k in np.nonzero(np.isin(b["t"][:,0],list(T)))[0]:
                if k not in s.gone[i,j]: o.append(((i,j),int(k),TYPES[b["t"][k,0]],i*TILE+b["p"][k,0]/64,j*TILE+b["p"][k,1]/64))
        return o
    def add(s,t,x,z,y,yaw,sx=1.,sy=1.,a=(0,0,0,0)):
        k=(int(x//TILE),int(z//TILE))
        if k not in s.rows: return False
        s.new[k].append((TID[t],round((x-k[0]*TILE)*64),round((z-k[1]*TILE)*64),round(y*64),round(yaw/(2*math.pi)*65536)%65536,round(min(sx,1.99)*128),round(min(sy,1.99)*128),*a)); return True
    def set(s,k,r,a): s.rows[k]["a"][r,:len(a)]=a
    def save(s,dry=False):
        n=0
        for k,b in s.rows.items():
            if k in s.empty and not s.new[k]: continue
            old=None if k in s.empty else dcb.read(s.dir/f"{k[0]}_{k[1]}.bin")[1]; keep=np.array([r not in s.gone[k] for r in range(len(b["t"]))],bool); c={q:v[keep] for q,v in b.items()}
            if s.new[k]:
                N=np.array(s.new[k]); c={q:np.concatenate([c[q],v.astype(c[q].dtype)]) for q,v in dict(p=N[:,1:3],y=N[:,3:4],r=N[:,4:5],a=N[:,7:11],t=N[:,0:1],s=N[:,5:7]).items()}
                o=np.argsort(c["t"][:,0],kind="stable"); c={q:v[o] for q,v in c.items()}
            if old is None or any(not np.array_equal(old[q],c[q]) for q in old):
                n+=1
                if not dry: dcb.write(s.dir/f"{k[0]}_{k[1]}.bin",s.meta[k],{q:c[q] for q in old or c})
        f=s.dir/"index.json"
        if not dry and f.exists(): h=json.loads(f.read_text()); h["tiles"]=sorted(set(h["tiles"])|{f"{i}_{j}" for i,j in s.empty if s.new[i,j]}); f.write_text(json.dumps(h))
        return n
# ---------- sources
def vec(n): return [(*loc(f["g"]["x"],f["g"]["y"]),f["a"]) for f in json.loads((RAW/f"vec/{n}.json").read_text())["features"] if f["g"] and f["g"].get("x") not in(None,"NaN")]
def osm():
    """{class: [(x, z)]}"""
    o=collections.defaultdict(list); f=RAW/"osm/pois.json"
    if f.exists():
        for e in json.loads(f.read_text())["elements"]:
            t=e.get("tags",{}); g=e if "lat" in e else (e.get("geometry") or [None])[0]; c="street_lamp" if t.get("highway")=="street_lamp" else t.get("amenity")
            if g and c in("street_lamp","waste_basket","recycling"): o[c].append(ll(g["lon"],g["lat"]))
        return o
    import pyarrow.parquet as pq, shapely
    t=pq.read_table(RAW/"ov_infrastructure.parquet",columns=["class","geometry"]); 
    for c,g in zip(t.column("class").to_pylist(),t.column("geometry").to_pylist()):
        if c in("street_lamp","waste_basket","recycling"): p=shapely.from_wkb(g).centroid; o[c].append(ll(p.x,p.y))
    return o
def pair(a,b,far):
    """nearest first, each used once: {index in a: index in b}"""
    if not len(a) or not len(b): return {}
    A,B=cKDTree(a),cKDTree(b); M=A.sparse_distance_matrix(B,far,output_type="coo_matrix"); o,u={},set()
    for k in np.argsort(M.data,kind="stable"):
        i,j=int(M.row[k]),int(M.col[k])
        if i not in o and j not in u: o[i]=j; u.add(j)
    return o
def posts(): return [dict(p,src=g["src"]) for g in json.loads((ROOT/"pipeline/lamp_posts.json").read_text())["groups"] for p in g["posts"]]

class Signs:
    """the plates of pipeline/signs.py hang on lamp posts. A lamp that goes and carries plates leaves a bare post in that layer"""
    def __init__(s,d=None): s.dir=d or OUT/"signs"; s.t={}; s.new=collections.defaultdict(list)
    def tile(s,k):
        if k not in s.t: f=s.dir/f"{k[0]}_{k[1]}.bin"; s.t[k]=dcb.read(f) if f.exists() else None
        return s.t[k]
    def hang(s,x,z):
        """height above sea of the highest plate or bracket fixed to a post at this place, None if there is none"""
        k=(int(x//TILE),int(z//TILE)); q=s.tile(k); o=[]
        if q is None: return None
        b=q[1]; X=np.array([k[0]*TILE,k[1]*TILE])
        for n,r in(("p",.2),("pp",.12)):
            if len(b[n]): m=np.hypot(*(b[n][:,[0,2]]/64.+X-[x,z]).T)<r; o+=(b[n][m,1]/64.).tolist()
        if len(b["pp"]) and any(h and np.hypot(*(p[[0,2]]/64.+X-[x,z]))<.12 for p,h in zip(b["pp"],b["pt"][:,0]!=5)): return None # has its post
        return max(o) if o else None
    def post(s,x,z,y,top): k=(int(x//TILE),int(z//TILE)); s.new[k].append((round((x-k[0]*TILE)*64),round(y*64),round((z-k[1]*TILE)*64),round(.03*200),round((top-y+.3)*200)))
    def save(s,dry=False):
        for k,v in s.new.items():
            m,b=s.t[k]; N=np.array(v); c=dict(b); c["pp"]=np.concatenate([b["pp"],N[:,:3].astype(b["pp"].dtype)]); c["ps"]=np.concatenate([b["ps"],N[:,3:].astype(b["ps"].dtype)])
            for q in("pr","pt"): c[q]=np.concatenate([b[q],np.zeros((len(N),b[q].shape[1]),b[q].dtype)])
            if not dry: dcb.write(s.dir/f"{k[0]}_{k[1]}.bin",m,c)
        return len(s.new)
def near(t,x,z,r): return t is not None and t.query((x,z))[0]<=r
def tree(v): return cKDTree(np.array(v)[:,:2]) if len(v) else None
def lamps(P,M,occ,S,N):
    """replaced and removed lamps go, standing ones come, the light gets the colour and strength of the record"""
    rec=[r for r in vec("lights") if (int(r[0]//TILE),int(r[1]//TILE)) in P.rows]; up=[r for r in rec if stands(r[2])]; gone=[r for r in rec if not stands(r[2])]; L=P.all(LAMPS); O=osm()["street_lamp"]; Z=posts(); pt,ot=tree([(p["x"],p["z"]) for p in Z]),tree(O)
    mine={k for k,l in enumerate(L) if near(pt,l[3],l[4],.3)}; free=[k for k in range(len(L)) if k not in mine]; m=pair([L[k][3:5] for k in free],[r[:2] for r in up],4.5); m={free[a]:b for a,b in m.items()}
    rest=[k for k in free if k not in m and not near(ot,L[k][3],L[k][4],2.6)]; g=pair([L[k][3:5] for k in rest],[r[:2] for r in gone],4.5); B=P.all(("banner","flags"))
    for a in g:
        k,r,_,x,z=L[rest[a]]; P.gone[k].add(r); N["lamps taken away: replaced or removed"]+=1; h=S.hang(x,z)
        if h is not None: S.post(x,z,P.rows[k]["y"][r,0]/64+.01,h); N["bare posts left for their signs"]+=1
        for q in B:
            if math.hypot(q[3]-x,q[4]-z)<.25: P.gone[q[0]].add(q[1])
    for a,b in m.items():
        k,r,t,x,z=L[a]; v=lamp(up[b][2]); 
        if v is None: continue
        w=str(up[b][2]["WATTAGE1"]); P.set(k,r,(v[2],power(t,int(w),v[2]==2) if w.isdigit() else 0,v[4])); N["lamps with colour and strength of the record"]+=1
    now=[(l[3],l[4]) for l in P.all(LAMPS)]; T=tree(now); used=set(m.values()); added=[]; kind=lambda a:{1:"street",2:"alley",7:"bridge",11:"footpath"}.get(a["ASSETTYPE"],"other")
    for b,(x,z,a) in enumerate(up):
        if b in used: continue
        v=lamp(a)
        if v is None: N["not drawn, no post of its own: "+("under a deck or in a tunnel" if a["ASSETTYPE"] in(3,4,13) else "wall pack, sign or flood light")]+=1; continue
        if near(T,x,z,2.5) or near(M.lmt,x,z,4) or any(math.hypot(x-p,z-q)<2.5 for p,q in added): N["not drawn, a lamp stands there already"]+=1; continue
        ally=a["ASSETTYPE"] in(2,7); q=M.spot(x,z,occ,.2,2.5,ally)
        if q is None: N["not drawn, no room beside the road or wall"]+=1; continue
        y=M.ground(*q)[0]-.01; P.add(v[0],*q,y,M.toroad(*q),v[1] if v[0]!="tear1" else 1,v[1] if v[0]!="tear1" else 1,(v[2],v[3],v[4],0)); occ.take(*q,.2); added.append(q); N["lamps added from the city list: "+kind(a)]+=1
    T=tree(now+added)
    for x,z in O:
        if (int(x//TILE),int(z//TILE)) not in P.rows or near(T,x,z,5) or near(M.lmt,x,z,4) or near(pt,x,z,3): continue
        q=M.spot(x,z,occ,.2,2.5)
        if q: P.add("globe1",*q,M.ground(*q)[0]-.01,M.toroad(*q),.8,.8,(1,0,0,0)); occ.take(*q,.2); added.append(q); N["lamps added from OpenStreetMap"]+=1
    T=tree(now+added)
    for p in Z:
        x,z=p["x"],p["z"]
        if near(T,x,z,2.5): N["posts from the aerial already there"]+=1; continue
        g=M.ground(x,z)
        if g is None or M.wall(x,z)[0]: N["posts from the aerial without ground"]+=1; print("no ground",p); continue
        s=p.get("s",1); assert (int(x//TILE),int(z//TILE)) in P.rows,p; P.add(p["type"],x,z,g[0]-.01,M.toroad(x,z),s,s); occ.take(x,z,.2); N["lamps added from the aerial"]+=1
def bins(P,M,occ,N):
    """The bins at the corners used to be placed by a rule. Now a bin stands where the city or OpenStreetMap has one"""
    C=[r for r in vec("cans") if (int(r[0]//TILE),int(r[1]//TILE)) in P.rows]; o=osm()
    for t,src,far in(("trash",[r[:2] for r in C]+o["waste_basket"],2.6),("recycle",o["recycling"],2.6)):
        T=tree(src)
        for k,r,_,x,z in P.all((t,)):
            if not near(T,x,z,far) and not any(math.hypot(x-a,z-b)<30 for a,b in CHINA): P.gone[k].add(r); N[f"{t}: placed by a rule, taken away"]+=1; occ.drop(x,z)
    T=tree([(q[3],q[4]) for q in P.all(("trash",))]); have=[]
    for x,z,_ in C:
        if near(T,x,z,2.6) or any(math.hypot(x-a,z-b)<1.2 for a,b in have): N["trash: there already"]+=1; continue
        q=M.spot(x,z,occ,.35,2)
        if q: P.add("trash",*q,M.ground(*q)[0]-.01,M.toroad(*q)); occ.take(*q,.35); have.append(q); N["trash: added from the city list"]+=1
        else: N["trash: no room"]+=1
CHINA=[(1165.3,-1162.4),(1145.2,-1158.6),(1143.0,-1134.9),(1168.9,-1133.3)] # set by photographs in props_chinatown.py
def racks(P,M,occ,N):
    """as many hoops as the record says, side by side along the kerb"""
    for k,r,_,x,z in P.all(("rack",)):
        if P.rows[k]["a"][r,1]==1: P.gone[k].add(r); occ.drop(x,z) # set by an earlier run of this script
    D=P.all(("rack",)); T=tree([(q[3],q[4]) for q in D]); C=[r for r in vec("racks") if (int(r[0]//TILE),int(r[1]//TILE)) in P.rows]; ct=tree(C); own=collections.Counter(int(ct.query((q[3],q[4]))[1]) for q in D if near(ct,q[3],q[4],6))
    for b,(x,z,a) in enumerate(C):
        want=min(max(int(a["NUMBERRACKS"] or 1),1),12); n=own[b]
        if n>=want: continue
        if n and want<=5: continue # the missing ones had no room
        _,_,u=M.lane(x,z); yaw=math.atan2(*u); c=0
        for k in range(n,want+4):
            if n+c>=want: break
            q=M.spot(x+u[0]*k*.95,z+u[1]*k*.95,occ,.4,1.5)
            if q: P.add("rack",*q,M.ground(*q)[0]-.01,yaw,a=(0,1,0,0)); occ.take(*q,.4); c+=1
        N["rack hoops added at new places" if not n else "rack hoops added to long rows"]+=c; N["rack places added"]+=bool(c and not n); N["rack places without room"]+=not n and not c
def count(P): return dict(collections.Counter(q[2] for q in P.all(LAMPS+("trash","recycle","rack")))+collections.Counter(TYPES[r[0]] for v in P.new.values() for r in v))
def main(dry=False):
    P,M,S,N=Props(),Map(),Signs(),collections.Counter(); a=count(P); occ=Occupied([(q[3],q[4],SOLID.get(q[2],.2)) for q in P.all(LAMPS+tuple(SOLID))]+[(x,z,.2) for x,z in M.lm]+[(p["x"],p["z"],.2) for p in posts()])
    lamps(P,M,occ,S,N); bins(P,M,occ,N); racks(P,M,occ,N); b=count(P); n=P.save(dry); s=S.save(dry)
    for k in sorted(N): print(f"{N[k]:6d}  {k}")
    print("before",a); print("after ",b); print("tiles written: props",n,"signs",s,"(dry)" if dry else "")
if __name__=="__main__": main("--dry" in sys.argv)
