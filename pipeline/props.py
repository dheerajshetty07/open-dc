"""Street furniture: raw city data -> public/data/props/<i>_<j>.bin, signals.json, props/parked.json.
run: .venv/bin/python pipeline/props.py [i_j ...]   (all tiles: about 3 min with 3 workers; reads raw/props_cache.pkl from props_load.py)
Records per tile: t u8 type | p i16x2 x,z in 1/64 m from the tile corner | y i16 1/64 m NAVD88 | r u16 yaw | s u8x2 scale/32 | a i16x4 parameters (see TYPES use in src/modules/props.js)."""
import sys,json,re,math,collections,multiprocessing as mp,time
import numpy as np, shapely, dcb, props_chinatown, metro_entrances, signs
from shapely.geometry import LineString,Point,Polygon,box
from shapely.strtree import STRtree
from rasterio.features import rasterize
from rasterio.transform import Affine
from scipy.ndimage import distance_transform_edt as edt
from props_load import load,street
from config import *
TYPES=json.load(open(ROOT/"src/models/props/types.json")); TID={n:i for i,n in enumerate(TYPES)}
RES=.25; MG=32; N=int((TILE+2*MG)/RES); PI=math.pi
D=None; CEN=(-1700,2900,-2700,800)  # downtown box for denser furniture
LAMPS=[(-1977.7,-1286.6,{"highway":"street_lamp"})]  # posts neither the city nor OSM lists, off the 2025 orthophoto: at the bridge to Thompson Boat Center
rot=lambda dx,dz: math.atan2(dx,dz)  # yaw whose local +z points along (dx,dz)
def hsh(*a):
    v=0.0
    for q in a: v=v*31.7+q*12.9898
    return (math.sin(v)*43758.5453)%1
# ---------- ground height: ground.py's raster when present, else terrain + 15 cm curb
class Ground:
    def __init__(s):
        m,b=dcb.read(OUT/"terrain.bin"); s.h=b["h"].reshape(m["h_"],m["w"]).astype(np.float32)*m["scale"]; s.st=m["step"]
        s.r=None
        try:
            from ground import R; s.r=R()  # exact street surface from ground.py (kerbs, dropped kerbs, bridge decks)
        except Exception as e: print("ground surface not available, using terrain:",e)
    def surf(s,x,z,road,walk):
        if not s.r: return s.terr(x,z)+(0 if road or not walk else .15)
        P=np.array([[x,z]]); r=s.r
        if len(r.dt.query(Point(x,z),predicate="intersects")): return float(r.h("Ht",P)[0])+(0 if road else .15)
        return float((r.h("Hr",P) if road else r.raised(P))[0])
    def terr(s,x,z):
        fx=min(max((x-XMIN)/s.st,0),s.h.shape[1]-1.001); fz=min(max((z-ZMIN)/s.st,0),s.h.shape[0]-1.001); i,j=int(fx),int(fz); u,v=fx-i,fz-j; h=s.h
        return float((h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v)
# ---------- streets
def prep():
    global D,G,ST,STT,SGS
    D=load(); G=Ground()
    D["ways"]=[s for s in D["sb"] if not s["alley"] and s["rt"] in("1","5","3","2")]
    for s in D["ways"]:
        s["g"]=LineString(s["c"]); s["f"]=1 if s["dir"]=="OB" else -1 if s["dir"]=="IB" else 0
        if s["w"]<5: s["w"]=10.4 if s["name"] else 7
    ST=STRtree([s["g"] for s in D["ways"]])
def near(x,z,name=None,maxd=45):
    """nearest street: (way, dist, unit tangent, side +1 = right of path, foot)"""
    p=Point(x,z); best=None
    for k in ST.query(p,predicate="dwithin",distance=maxd):
        s=D["ways"][k]; d=s["g"].distance(p); q=d
        if name and s["name"] and s["name"][0]!=name: q+=25
        if not s["name"]: q+=8
        if best is None or q<best[0]: best=(q,d,s)
    if not best: return None
    _,d,s=best; g=s["g"]; L=g.length; m=g.project(p); a=g.interpolate(max(0,m-3)); b=g.interpolate(min(L,m+3)); ux,uz=b.x-a.x,b.y-a.y; l=math.hypot(ux,uz) or 1; ux/=l; uz/=l; f=g.interpolate(m)
    side=1 if (x-f.x)*(-uz)+(z-f.y)*ux>0 else -1
    return s,d,(ux,uz),side,(f.x,f.y)
def flow(n):
    """travel direction of the traffic next to a point on that side"""
    s,_,(ux,uz),side,_=n; k=s["f"] or side; return ux*k,uz*k
def toroad(n): s,_,(ux,uz),side,_=n; return (uz*side,-ux*side)
# ---------- intersections and signals
def legs_at(x,z,R=24):
    L=[]
    for k in ST.query(Point(x,z),predicate="dwithin",distance=R):
        s=D["ways"][k]; c=s["c"]
        for e in (0,-1):
            if math.hypot(c[e][0]-x,c[e][1]-z)>R: continue
            if s["g"].length<9: continue
            q=s["g"].interpolate(min(22,s["g"].length)) if e==0 else s["g"].interpolate(max(0,s["g"].length-22))
            far=c[-1] if e==0 else c[0]
            if math.hypot(far[0]-x,far[1]-z)<R*.8 : continue
            dx,dz=q.x-c[e][0],q.y-c[e][1]; l=math.hypot(dx,dz)
            if l<2: continue
            f=s["f"]*(1 if e==0 else -1) # +1 = traffic leaves the node
            L.append(dict(o=(dx/l,dz/l),b=math.degrees(math.atan2(dx,-dz))%360,w=s["w"],inb=f<=0,out=f>=0,lanes=s["lanes"],name=s["name"],s=s))
    L.sort(key=lambda q:q["b"]); M=[]
    for q in L:
        for m in M:
            if abs((q["b"]-m["b"]+180)%360-180)<22:
                m["inb"]|=q["inb"]; m["out"]|=q["out"]; m["w"]=max(m["w"],q["w"]); break
        else: M.append(dict(q))
    M.sort(key=lambda q:q["b"]); return M
def corners(x,z,L):
    C=[]
    n=len(L)
    for i in range(n):
        a,b=L[i],L[(i+1)%n]; g=(b["b"]-a["b"])%360 if n>1 else 360
        if g<28: continue
        ax,az=a["o"]; bx,bz=b["o"]; ha,hb=a["w"]/2+1.1,b["w"]/2+1.1
        ra=(-az,ax); lb=(bz,-bx) # right of a (clockwise side), left of b
        p=(x+ra[0]*ha,z+ra[1]*ha); q=(x+lb[0]*hb,z+lb[1]*hb); det=ax*bz-az*bx
        if abs(det)>.25 and g<180:
            t=((q[0]-p[0])*bz-(q[1]-p[1])*bx)/det; t=min(max(t,0),32); cx,cz=p[0]+ax*t,p[1]+az*t
        else: m=max(ha,hb); d=(ra[0]+lb[0],ra[1]+lb[1]); l=math.hypot(*d) or 1; cx,cz=x+d[0]/l*m,z+d[1]/l*m
        C.append(dict(x=cx,z=cz,i=i,j=(i+1)%n,g=g))
    return C
def signals():
    out=[]
    for x,z,a in D["signals"]:
        if int(a["OBJECTID"]) in(65621,66239): continue  # the city files one signal at the middle of Dupont and Scott Circles: no masts beside the fountain and the general
        L=legs_at(x,z)
        if len(L)<2:
            L=legs_at(x,z,34)
        if not L:
            n=near(x,z)
            if not n: continue
            u=n[2]; L=[dict(o=(k*u[0],k*u[1]),b=math.degrees(math.atan2(k*u[0],-k*u[1]))%360,w=n[0]["w"],inb=True,out=True,lanes=2,name=n[0]["name"]) for k in(1,-1)]
        ph=[]  # cluster by axis
        for q in sorted(L,key=lambda q:-q["w"]):
            ax=q["b"]%180
            for k,p in enumerate(ph):
                if abs((ax-p["ax"]+90)%180-90)<33: q["p"]=k; p["w"]=max(p["w"],q["w"]); break
            else: q["p"]=len(ph); ph.append(dict(ax=ax,w=q["w"]))
        if len(ph)>3:
            for q in L: q["p"]=min(q["p"],2)
            ph=ph[:3]
        mid=len(ph)==1
        if mid: ph.append(dict(ax=(ph[0]["ax"]+90)%180,w=9))
        cyc=80 if len(ph)==2 else 100; tot=sum(p["w"]+6 for p in ph); av=cyc-6*len(ph); t=0; P=[]
        for p in ph: g=max(14,round(av*(p["w"]+6)/tot)); P.append([t,g]); t+=g+6
        P[-1][1]-=t-cyc
        off=round((x*.055+z*.06)%cyc)
        P=[[ (s+off)%cyc,g] for s,g in P]
        for q in L: # walk with the phase most square to the leg being crossed
            c=[(abs((q["b"]%180-p["ax"]+90)%180-90),k) for k,p in enumerate(ph)]; q["wp"]=max(c)[1]; q["clr"]=int(min(max(6,round(q["w"]/1.15)),P[q["wp"]][1]-5))
        out.append(dict(id=int(a["OBJECTID"]),x=x,z=z,name=a["INTERSECTIONNAME"],cycle=cyc,phases=P,L=L,C=corners(x,z,L))); props_chinatown.timing(out[-1]) # Barnes Dance at 7th and H
    return out
# ---------- metro entrances: pipeline/metro_entrances.py writes the table, here it only keeps furniture clear
def rect(e,pad=0):
    if "R" in e: return Point(e["x"]+e["down"][0]*e["R"],e["z"]+e["down"][1]*e["R"]).buffer(e["R"]+.9+pad) # round bowl at Dupont Circle
    dx,dz=e["down"]; rx,rz=-dz,dx; h=e["w"]/2+.45+pad; a,b=-.4-pad*3,e["len"]+.5+pad
    if e["kind"]=="portal": a=-3-pad # a doorway: nothing in front of it
    return Polygon([(e["x"]+rx*s*h+dx*t,e["z"]+rz*s*h+dz*t) for s,t in((-1,a),(1,a),(1,b),(-1,b))])
# ---------- signs: code -> (atlas cell, width, height, priority)
def signcell(code,txt,x):
    c=code; h=hsh(x,len(c)); T=txt.upper()
    if c=="r1-1": return "stop",.76,.76,0
    if c=="r1-3p": return "allway",.46,.15,1
    if c.startswith("r1-2"): return "yield",.9,.8,0
    if c=="r5-1": return "dne",.76,.76,0
    if c.startswith("r2-1") or "school speed" in txt.lower(): return ("sp15" if "15" in txt else "sp25"),.6,.76,1
    if c=="r6-1r" or c=="r6-1": return "ow_r",.91,.3,1
    if c=="r6-1l": return "ow_l",.91,.3,1
    if c.startswith("r6-2"): return "owv",.46,.6,1
    if c.startswith("w11-2") or c.startswith("w11"): return "ped",.76,.76,0
    if c.startswith("w16-7"): return "arrowdn",.6,.3,2
    if c.startswith("s1-1"): return "school",.76,.76,0
    if c.startswith("s5-2"): return "sp25",.6,.76,1
    if c.startswith("w17"): return "hump",.76,.76,1
    if c.startswith("w3-1"): return "stopahead",.76,.76,0
    if c.startswith("w3-") or c.startswith("w"): return "warn",.76,.76,2
    if c.startswith("r3-1"): return "noright",.61,.61,1
    if c.startswith("r3-2"): return "noleft",.61,.61,1
    if c.startswith("r3-4"): return "nouturn",.61,.61,1
    if c.startswith("r4-7"): return "keepright",.61,.76,1
    if c.startswith("r10-11") or c.startswith("r10-6"): return "noturnred",.61,.76,2
    if c=="r7-8": return "disabled",.3,.46,3
    if c.startswith("rpp") or c=="r-ns_rop" or "resident" in txt.lower(): return ("rpp1" if h<.5 else "rpp2"),.3,.46,4
    if c in("r-dc-2hrold2","r-dc-payparking3hrlimit","r-dc-4hourparking") or c.startswith("r7-20(a)") or c.startswith("r7-1"): return ("hr2" if h<.6 else "hr2b"),.3,.46,4
    if c=="r-dc-pmpbp-12_18": return "app",.3,.46,5
    if c.startswith("r7-6"): return "load",.3,.46,4
    if c.startswith("r7-201"): return "tow",.3,.15,6
    if c in("r-dc-metrobus-symbols",): return "buszone",.3,.46,3
    if "embassy" in c or "reserved" in c: return "resv",.3,.46,4
    if c.startswith("r7-") or c.startswith("r8-3") or c.startswith("r-dc-np") or "nopark" in c or c=="r-ns-011": return ("np1" if h<.45 else "np2" if h<.8 else "np3"),.3,.46,3
    if c in("r-ns-022","r-ns-247","r-ns-356","r-ns-017","r-dc-noparkingorstanding","r-ns-028"): return ("ns1" if h<.6 else "ns2"),.3,.46,3
    if c=="r-ns-005": return "truck",.6,.6,3
    if c in("o-ns-016","o-ns-012"): return "watch",.3,.46,6
    if c.startswith("d1-") or c=="d-ns-053": return "guide",1.2,.46,3
    if c in("d-dc-dc_wayfinder","o-dc-heritage_trail"): return "wayf",.76,.9,2
    if c.startswith("m1-1"): return "ishield",.61,.61,2
    if c in("d3-1","d-ns-002") or "metro" in c or c=="o-mdmta": return None
    if c.startswith(("r-","r7","r8","r10","r9","r5","r3","r4")): return ("np2" if h<.4 else "hr2" if h<.7 else "misc"),.3,.46,6
    return None
CELLS="stop allway yield dne sp25 sp15 ow_r ow_l owv ped arrowdn school hump stopahead warn noright noleft nouturn keepright noturnred disabled rpp1 rpp2 hr2 hr2b app load tow buszone resv np1 np2 np3 ns1 ns2 truck watch guide wayf ishield misc".split()
CID={c:i for i,c in enumerate(CELLS)}
TITLE=lambda s: re.sub(r"'S\b","'s",s.title())
BUSFLAGS=[(f[2],f[3],(f[0],f[1],f[4],f[5],f[6])) for f in json.load(open(RAW/'bus_flags.json'))] if (RAW/'bus_flags.json').exists() else []
FED=re.compile(r"Department of (Ag|Ed|En|He|Ho|La|Ju|St|Ve|Co|the|Tr)|Department Of|Labor Building|Federal Reserve|Hoover|National Archives|Internal Revenue|Treasury|World Bank|Monetary Fund|Senate Office|House Office|Supreme Court|Library of Congress|Reagan Building|Executive Office|Prettyman|Engraving|Yates|Union Station|FBI|Forrestal|Aviation Admin|Smithsonian|National Museum|National Gallery|Museum of|Herbert C|Federal Trade|Judiciary Building|Capitol Police Head|Whitten|Kennedy Center|Deposit Insurance",re.I)
# ---------- one tile
def tile(ij):
    i,j=ij; X0,Z0=i*TILE,j*TILE; bx=box(X0-MG,Z0-MG,X0+TILE+MG,Z0+TILE+MG); A=Affine(RES,0,X0-MG,0,RES,Z0-MG)
    def sel(k): return [D[k][q] for q in TR[k].query(bx)]
    def ras(gs,out=None,v=1):
        o=np.zeros((N,N),np.uint8) if out is None else out; gs=[g for g in gs if not g.is_empty]
        if gs: rasterize([(g,v) for g in gs],out=o,transform=A)
        return o
    R=ras(sel("road")); ras(sel("isl"),R,0); B=ras(sel("bld")); S=ras(sel("sw")); ras(sel("isl"),S)
    ents=[e for e in ENTS if rect(e,1).intersects(bx)]
    bad=ras(sel("cw")); ras(sel("st"),bad); ras(sel("water"),bad); ras([rect(e,.6) for e in ents],bad); bad|=R|B; S&=~(R|B)&1
    if not (R.any() or S.any() or D["_any"](X0,Z0)): return ij,0
    CL=edt(bad==0)*RES; dB=edt(B==0)*RES; dR=edt(R==0)*RES; _ix={}
    def px(x,z): return min(max(int((z-Z0+MG)/RES),0),N-1),min(max(int((x-X0+MG)/RES),0),N-1)
    def nearest(key,mask,x,z,maxd):
        if key not in _ix: _ix[key]=edt(~mask,return_distances=False,return_indices=True).astype(np.int16) if mask.any() else None
        t=_ix[key]
        if t is None: return None
        r,c=px(x,z); r2,c2=int(t[0,r,c]),int(t[1,r,c]); nx,nz=X0-MG+(c2+.5)*RES,Z0-MG+(r2+.5)*RES
        if r2==r and c2==c: return x,z
        return (nx,nz) if math.hypot(nx-x,nz-z)<=maxd else None
    ok=lambda x,z,c: CL[px(x,z)]>=c
    occ=collections.defaultdict(list)
    def free(x,z,r):
        a,b=int(x//4),int(z//4)
        return all(math.hypot(x-p,z-q)>=r+s for u in(-1,0,1) for v in(-1,0,1) for p,q,s in occ[(a+u,b+v)])
    def take(x,z,r): occ[(int(x//4),int(z//4))].append((x,z,r))
    for x,z in TREES[(TREES[:,0]>X0-MG)&(TREES[:,0]<X0+TILE+MG)&(TREES[:,1]>Z0-MG)&(TREES[:,1]<Z0+TILE+MG)]: take(x,z,.4) # nothing is set into a tree trunk
    for r in CABI: # nor into a bikeshare station
        if abs(r[0]-X0-TILE/2)<TILE and abs(r[1]-Z0-TILE/2)<TILE:
            sn,cs=math.sin(r[4]),math.cos(r[4]); L=r[5]*.381+1.7
            for k in range(int(2*L/.7)+1):
                for w in ((-1.5,-.8,0,.8,1.5) if r[6] else (0,.7,1.5)): take(r[0]+cs*(k*.7-L)+sn*w,r[1]-sn*(k*.7-L)+cs*w,.5)
    def snap(x,z,c,maxd=3,r=.25):
        q=(x,z) if ok(x,z,c) else nearest(c,CL>=c,x,z,maxd)
        if q is None: return None
        if not free(*q,r):
            for k in range(8):
                p=(q[0]+math.cos(k*PI/4)*r*2.4,q[1]+math.sin(k*PI/4)*r*2.4)
                if ok(*p,c) and free(*p,r): q=p; break
            else: return None
        take(*q,r); return q
    _gy={}
    def gy(x,z):
        k=(round(x,2),round(z,2))
        if k not in _gy: r,c=px(x,z); _gy[k]=G.surf(x,z,R[r,c],S[r,c])-.01
        return _gy[k]
    out=[];texts=[];tix={}
    def text(s):
        if s not in tix: tix[s]=len(texts); texts.append(s)
        return tix[s]
    def add(t,x,z,yaw,y=None,lift=0,sx=1,sy=1,a=0,b=0,c=0,d=0): out.append((TID[t],x,z,(gy(x,z) if y is None else y)+lift,yaw,sx,sy,a,b,c,d))
    inside=lambda x,z: X0<=x<X0+TILE and Z0<=z<Z0+TILE
    mine=lambda L: [q for q in L if inside(q[0],q[1])]
    core=CEN[0]<X0+128<CEN[1] and CEN[2]<Z0+128<CEN[3]
    # pits, canopies and M pylons are drawn by src/models/props/entrance.js
    for e in ELEVS:
        if not inside(e["x"],e["z"]): continue
        r=snap(e["x"],e["z"],1.4,4,1.7)
        if r: n=near(*r); add("lift",*r,rot(*toroad(n)) if n else 0); e["ok"]=1
    # shelters
    for x,z,a in mine(D["shelter"]):
        if 700000<(a.get("Site_Code") or 0)<800000: continue  # the city lists its heritage trail signs in this layer too, see trails.mjs
        n=near(x,z)
        if not n: continue
        q=snap(x,z,.95,5,1.0)
        if not q: continue
        tr=toroad(n); u=n[2]
        # slide so both ends and the back are clear
        for back in(0,.4,.8,-.3):
            c=(q[0]-tr[0]*back,q[1]-tr[1]*back)
            if all(ok(c[0]+u[0]*s*2,c[1]+u[1]*s*2,.75) for s in(-1,0,1)): q=c; break
        else:
            if CL[px(*q)]<.8: continue
        for s in(-1.6,1.6): take(q[0]+u[0]*s,q[1]+u[1]*s,.8)
        add("shelter",*q,rot(*tr),a=int(hsh(x,z)*6))
    # traffic signals
    for g in SIGS:
        if not inside(g["x"],g["z"]): continue
        x,z,L=g["x"],g["z"],g["L"]; C=[]
        for c in g["C"]:
            q=(c["x"],c["z"]) if ok(c["x"],c["z"],.45) else nearest(.45,CL>=.45,c["x"],c["z"],9)
            if q is None or not(X0-MG+1<q[0]<X0+TILE+MG-1 and Z0-MG+1<q[1]<Z0+TILE+MG-1): continue
            take(*q,.35); C.append(dict(c,x=q[0],z=q[1],mast=None,h=0))
        g["pc"]=C
        for li,l in enumerate(L):
            if not l["inb"]: continue
            ox,oz=l["o"]; dx,dz=-ox,-oz; rx,rz=-dz,dx; hw=l["w"]/2; best={}
            for c in C:
                vx,vz=c["x"]-x,c["z"]-z; al=vx*dx+vz*dz; la=vx*rx+vz*rz
                k=("f" if al>-1.5 else "n")+("r" if la>0 else "l"); sc=abs(abs(la)-hw-1)+(0 if al>1 else 1.5)
                if k not in best or sc<best[k][0]: best[k]=(sc,c,la)
            s,gr=g["phases"][l["p"]]; par=dict(a=g["cycle"]*10,b=int(s*10),c=gr*10,d=40); fy=rot(ox,oz)
            fr=best.get("fr"); fl=best.get("fl"); nr=best.get("nr")
            main=fr or fl or nr
            if not main: continue
            wide=hw>7.2 and l["lanes"]!=1
            if wide and main[1]["mast"] is None:
                c=main[1]; c["mast"]=1; sd=-1 if main[2]>0 else 1; arm="mast10" if hw>10.5 else "mast7"; A_=9.4 if arm=="mast10" else 6.6
                c["h"]=1; y=gy(c["x"],c["z"]); add(arm,c["x"],c["z"],math.atan2(-rz*sd,rx*sd),y=y)
                for f in((.97,.55) if arm=="mast10" else (.96,)): add("sighead",c["x"]+rx*sd*A_*f+ox*.12,c["z"]+rz*sd*A_*f+oz*.12,fy,y=y,lift=5.15,**par)
                add("sighead",c["x"]+ox*.12,c["z"]+oz*.12,fy,y=y,lift=3.1,**par)
                also=[fl if main is fr else None, nr if hw>9 else None]
            else:
                c=main[1]; c["h"]=max(c["h"],1); add("sighead",c["x"]+ox*.12,c["z"]+oz*.12,fy,y=gy(c["x"],c["z"]),lift=3.1,**par); also=[fl if main is fr else None]
            for k in also:
                if k: c=k[1]; c["h"]=max(c["h"],1); add("sighead",c["x"]+ox*.12,c["z"]+oz*.12,fy,y=gy(c["x"],c["z"]),lift=3.1,**par)
        for c in C: # walk signals, one per crossing that ends at this corner
            for li,oc in((c["j"],[k for k in C if k["i"]==c["j"]]),(c["i"],[k for k in C if k["j"]==c["i"]])):
                if not oc or oc[0] is c or len(L)<2: continue
                l=L[li]; vx,vz=oc[0]["x"]-c["x"],oc[0]["z"]-c["z"]; m=math.hypot(vx,vz)
                if not 5<m<45: continue
                s,gr=g["phases"][l["wp"]]; add("pedhead",c["x"]+vx/m*.12,c["z"]+vz/m*.12,rot(vx,vz),y=gy(c["x"],c["z"]),lift=2.25,a=g["cycle"]*10,b=int(s*10),c=gr*10,d=l["clr"]*10); c["h"]=max(c["h"],1)
            if c["h"] and c["mast"] is None: add("sigpost",c["x"],c["z"],0)
            c["used"]=c["h"]>0
        n0=next((c for c in C if c["used"]),None)
        if n0:
            vx,vz=n0["x"]-x,n0["z"]-z; m=math.hypot(vx,vz) or 1; q=snap(n0["x"]+vx/m*2.2,n0["z"]+vz/m*2.2,.55,2.5,.5)
            if q: nn=near(*q); add("cabinet",*q,rot(*toroad(nn)) if nn else 0)
        if core:
            for k,c in enumerate(C[:4]):
                h=hsh(c["x"],c["z"])
                if h<.6:
                    vx,vz=c["x"]-x,c["z"]-z; m=math.hypot(vx,vz) or 1; q=snap(c["x"]+vx/m*1.3+1.2*(h-.3),c["z"]+vz/m*1.3,.5,2.5,.4)
                    if q: nn=near(*q); add("trash",*q,rot(*toroad(nn)) if nn else 0); 
                    if q and h<.22: 
                        q=snap(q[0]+.8,q[1],.5,1.5,.35)
                        if q: add("recycle",*q,rot(*toroad(nn)) if nn else 0)
            c=next((c for c in C if hsh(c["z"],c["x"])<(.5 if any(math.hypot(e["x"]-x,e["z"]-z)<90 for e in ENTS) else .13)),None)
            if c:
                nn=near(c["x"],c["z"])
                if nn:
                    u=nn[2]; vx=1 if (c["x"]-x)*u[0]+(c["z"]-z)*u[1]>0 else -1
                    for k in range(3+int(hsh(x)*3)):
                        q=(c["x"]+u[0]*vx*(5+k*.56),c["z"]+u[1]*vx*(5+k*.56))
                        if ok(*q,.4) and free(*q,.25): take(*q,.25); add("newsbox",*q,rot(-toroad(nn)[0],-toroad(nn)[1]),a=int(hsh(q[0],k)*6))
    # street lights
    LG=[]
    for x,z,a in mine(D["lights"]):
        f=a["FIXTURESTYLE"]; h=re.match(r"\d+",str(a["POLEHEIGHT"] or "")); h=int(h[0]) if h else 0; nl=a["NUMBERLIGHTS"] or 1; pt=a["POLETYPE"] or ""; two=nl==2 or a["NUMBERARMS"]==2 or "TW20" in pt
        if f in(10,11) or a["ASSETTYPE"] in(3,4,13) or pt in("Wallpack","Wall Mounted","Catenary"): continue
        hps=str(a["LIGHTTYPE"])=="1"; cc=2 if hps else 1 if str(a["CCT"])[:2] in("30","40","50") else 0
        nm=street((a["STREETNAME"] or "")+" NW") if a["STREETNAME"] else None; n=near(x,z,nm and nm[0]); up=f in(3,23,9,5,8,17) or (0<h<=20 and f not in(22,4,1,2,12)) or "Pendent" not in pt and f is None and h<25
        q=snap(x,z,.5,4,.4)
        if q is None:
            if up or a["ASSETTYPE"]!=1 or f not in(12,1,22,2): continue
            if B[px(x,z)] : continue
            q=(x,z); 
            if R[px(x,z)] and dB[px(x,z)]<30 and CL[px(x,z)]<.2: continue # keep poles out of ordinary carriageways
        yaw=rot(*toroad(n)) if n else hsh(x,z)*6.28
        if up:
            t="globe2" if two or f==23 else "globe1"; s=1.0 if two else (h or 16)/16
            if two and n: yaw=rot(*toroad(n))
            add(t,*q,yaw,sx=s,sy=s,a=cc)
        elif f==4: add("tear2" if two else "tear1",*q,yaw,a=cc); s=1
        else:
            wood=pt=="WP" or a["POLECOMPOSITION"]=="Wood"; s=min(max((h or 30)/30,.8),1.34); add("cobra2" if two else "cobrawood" if wood else "cobra",*q,yaw,sx=s,sy=s,a=cc)
        LG.append((*q,up,n))
    if LG: LP=np.array([(q[0],q[1]) for q in LG])
    for x,z,t in mine(D["poi"]+LAMPS):
        if t.get("highway")=="street_lamp" and (not LG or np.hypot(LP[:,0]-x,LP[:,1]-z).min()>9):
            q=snap(x,z,.4,2.5,.4)
            if q: add("globe1",*q,hsh(x,z)*6.28,sx=.8,sy=.8,a=1)
    # banners of the business districts on tall lamp posts, whole blocks at a time
    if core:
        for x,z,up,n in LG:
            if up or not n or not n[0]["name"] or n[0]["name"][:2]==("PENNSYLVANIA","AVE"): continue
            u=n[2]; al=x*u[0]+z*u[1]
            if hsh(len(n[0]["name"][0]),ord(n[0]["name"][0][0]),int(al//260))>.45: continue
            k=3 if z>-420 else 1 if x<150 else 0 if hsh(int(al//260))<.7 else 2
            add("banner",x,z,rot(*u),lift=3.5,a=k)
    # building works: a sidewalk shed with pipe scaffold, 2.4 m bays along one street front
    def front(p,minl):
        ring=(p if p.geom_type=="Polygon" else max(p.geoms,key=lambda q:q.area)).exterior; c=np.array(ring.coords); best=None
        for a,b in zip(c[:-1],c[1:]):
            d=b-a; L=math.hypot(*d)
            if L<minl or (best and L<=best[0]): continue
            m=(a+b)/2; nx,nz=d[1]/L,-d[0]/L
            if p.contains(Point(m[0]+nx*.4,m[1]+nz*.4)): nx,nz=-nx,-nz
            r=near(m[0]+nx*3,m[1]+nz*3,maxd=40)
            if r and toroad(r)[0]*nx+toroad(r)[1]*nz>.85: best=(L,m,d/L,nx,nz)
        return best
    fedn=[NAMED[q] for q in NT.query(bx)]
    if core:
        for p in sel("bld"):
            c=p.centroid; h=hsh(c.x,c.y)
            if not inside(c.x,c.y) or p.area<500 or h>.17 or any(q.intersects(p) for q in fedn): continue
            f=front(p,14)
            if not f: continue
            L,m,u,nx,nz=f
            if h<.035:
                nb=min(9,int((L-1)/2.4)); B_=[]
                for k in range(nb):
                    t=(k-(nb-1)/2)*2.4; q=(m[0]+u[0]*t+nx*1.5,m[1]+u[1]*t+nz*1.5); o=(m[0]+u[0]*t+nx*3.4,m[1]+u[1]*t+nz*3.4)
                    if not(X0-20<q[0]<X0+TILE+20 and Z0-20<q[1]<Z0+TILE+20) or R[px(*o)] or not S[px(*q)] or dR[px(*q)]<2.2: continue
                    B_.append(q)
                if len(B_)>=4:
                    for k,q in enumerate(B_): add("scaffold",*q,rot(nx,nz),a=k%2); take(*q,1.3); take(q[0]+nx*.9,q[1]+nz*.9,.6)
            elif h>.07 and p.area>900: # flags over the door
                for t in(-2.6,2.6): 
                    q=(m[0]+u[0]*t+nx*.03,m[1]+u[1]*t+nz*.03); add("wallflag",*q,rot(nx,nz),y=gy(m[0]+nx*1.5,m[1]+nz*1.5),lift=4.7,a=int(t>0 and h<.12))
    for p in fedn:
        c=p.centroid
        if not inside(c.x,c.y): continue
        f=front(p,18)
        if not f: continue
        L,m,u,nx,nz=f; done=0
        for t in(7.5,-7.5,14,-14,0):
            for o in(5,7,9,3.5):
                q=(m[0]+u[0]*t+nx*o,m[1]+u[1]*t+nz*o)
                if done<2 and X0-MG+1<q[0]<X0+TILE+MG-1 and Z0-MG+1<q[1]<Z0+TILE+MG-1 and dB[px(*q)]>2.6 and dR[px(*q)]>1.3 and bad[px(*q)]==0 and free(*q,.7): take(*q,.7); add("flagpole",*q,.7,a=done); done+=1; break
    # utility works on the kerb side of wide sidewalks
    if core:
        for k in ST.query(box(X0,Z0,X0+TILE,Z0+TILE)):
            w=D["ways"][k]; Ln=w["g"].length
            if not w["name"] or Ln<60 or hsh(k,9)>.06: continue
            sd=1 if hsh(k,5)<.5 else -1; pts=[]
            for t in range(7):
                a,b=w["g"].interpolate(Ln*.45+t*1.35),w["g"].interpolate(Ln*.45+t*1.35+.5); l=math.hypot(b.x-a.x,b.y-a.y) or 1; u=((b.x-a.x)/l,(b.y-a.y)/l); o=w["w"]/2+1.15; q=(a.x-u[1]*sd*o,a.y+u[0]*sd*o); pts.append((q,u))
            if all(inside(*q) and ok(*q,.45) and dB[px(*q)]>3.4 and free(*q,.5) for q,_ in pts):
                for t,(q,u) in enumerate(pts): take(*q,.5); add("barricade" if t in(0,6) else "barrel",*q,rot(*u)+(.12*(hsh(t,k)-.5)))
    # flags on Pennsylvania Avenue between the Capitol and the White House
    for x,z,up,n in LG:
        if n and n[0]["name"] and n[0]["name"][:2]==("PENNSYLVANIA","AVE") and -450<x<1900 and z<200: add("flags",x,z,rot(*toroad(n)),y=gy(x,z),lift=3.35 if up else 4.2,a=int(hsh(x,z)*2))
    # bus stops
    # the stops in WMATA's timetable (pipeline/buses.py -> raw/bus_flags.json): number, name, travel direction, route>destination>24 hour mark
    for x,z,(sid,nm,ux,uz,rs) in mine(BUSFLAGS):
        q=snap(x,z,.38,2.5,.28) or (x,z)
        add("busflag",*q,rot(-ux,-uz),a=text("B:"+nm.replace(":"," ")[:40]+":"+str(sid)+":"+",".join(r.replace(",","") for r in rs)))
    # hydrants, one per block side: a rule, not a survey, so tiles added later (DC_AREA) have those on OpenStreetMap, below
    for k in ST.query(box(X0,Z0,X0+TILE,Z0+TILE)) if not AREA else ():
        s=D["ways"][k]; Ln=s["g"].length
        if not s["name"] or Ln<38: continue
        p=s["g"].interpolate(11 if hsh(k)<.5 else Ln-11); sd=1 if hsh(k,3)<.5 else -1; n=near(p.x,p.y); u=n[2]; x,z=p.x-u[1]*sd*(s["w"]/2+.75),p.y+u[0]*sd*(s["w"]/2+.75)
        if inside(x,z) and (q:=snap(x,z,.5,2.5,.45)): add("hydrant",*q,rot(*toroad(near(*q))))
    # street name blades and signs
    blades={}
    for x,z,ty,sg in mine(D["sup"]):
        n=near(x,z); mount=None
        if LG:
            d=np.hypot(LP[:,0]-x,LP[:,1]-z); k=int(d.argmin())
            if d[k]<1.8: mount=LG[k][:2]
        if not mount:
            for g in SIGS_NEAR(x,z):
                for c in g.get("pc",()):
                    if c.get("used") and math.hypot(c["x"]-x,c["z"]-z)<2.5: mount=(c["x"],c["z"])
        cs=[]
        for code,txt,ar in sg:
            c=signcell(code,txt,x)
            if c and all(k[0]!=c[0] for k in cs): cs.append(c)
        isn=any(c[0] in("d3-1","d-ns-002") for c in sg)
        if isn:
            nd=NODE_NEAR(x,z)
            if nd is not None: blades.setdefault(nd,[]).append((x,z,mount))
        if not cs or not n: continue
        cs.sort(key=lambda c:c[3]); cs=cs[:3]; low=cs[0][3]>2
        q=mount or snap(x,z,.42,2.5,.22 if low else .35)
        if not q: continue
        top=2.75 if low else 3.05; y=gy(*q); f=flow(n); tr=toroad(n); rr=.1 if mount else .045
        for cell,w,hh,pr in cs:
            if cell in("ow_r","ow_l"):
                # arrow must point along the one-way street nearest to the sign
                o=None
                for kk in ST.query(Point(*q),predicate="dwithin",distance=28):
                    s=D["ways"][kk]
                    if s["f"] and (o is None or s["g"].distance(Point(*q))<o[0]): m=s["g"].project(Point(*q)); a_,b_=s["g"].interpolate(max(0,m-4)),s["g"].interpolate(m+4); o=(s["g"].distance(Point(*q)),(b_.x-a_.x)*s["f"],(b_.y-a_.y)*s["f"])
                if not o: continue
                w_=(o[1]/(math.hypot(*o[1:]) or 1),o[2]/(math.hypot(*o[1:]) or 1)); nv=(w_[1],-w_[0]) # sign normal so that the viewer's right = w
                nv=(-w_[1],w_[0]); 
                if cell=="ow_l": nv=(-nv[0],-nv[1])
            elif cell=="dne": s=n[0]["f"] or n[3]; nv=(n[2][0]*s,n[2][1]*s)
            elif pr>=3: k=.55; nv=(-f[0]+tr[0]*k,-f[1]+tr[1]*k)
            else: nv=(-f[0],-f[1])
            l=math.hypot(*nv) or 1; nv=(nv[0]/l,nv[1]/l)
            add("sign",q[0]+nv[0]*rr,q[1]+nv[1]*rr,rot(*nv),y=y,lift=top-hh/2,sx=w,sy=hh,a=CID[cell]); top-=hh+.03
        if not mount: add("post",*q,rot(-f[0],-f[1]),sy=1 if low else 1.12)
    for nd in NODES_IN(X0,Z0):
        node=NODES[nd]; L=node["L"]; P=blades.get(nd,[])[:4]
        sg=[c for g in SIGS_NEAR(node["x"],node["z"],14) for c in g.get("pc",()) if c.get("used")]
        if sg: P=[(c["x"],c["z"],(c["x"],c["z"])) for c in sg[:4:2]]+[(p[0],p[1],p[2]) for p in P if p[2] is None and all(math.hypot(p[0]-c["x"],p[1]-c["z"])>6 for c in sg)][:2]
        elif not P: P=[(c["x"],c["z"],None) for c in corners(node["x"],node["z"],L)[:3:2]]
        sgp={(c["x"],c["z"]) for c in sg}
        for x,z,mount in P:
            if not(X0-MG+2<x<X0+TILE+MG-2 and Z0-MG+2<z<Z0+TILE+MG-2): continue
            q=mount or snap(x,z,.45,3,.25)
            if not q: continue
            y=gy(*q); lift=4.3 if mount in sgp else 2.95 if mount else 2.72
            if not mount: add("post",*q,0,sy=1.12)
            seen=set(); k=0
            for l in L:
                if not l["name"] or l["name"][:2] in seen: continue
                seen.add(l["name"][:2]); ox,oz=l["o"]; nm=l["name"]; q_=nm[2] or node["q"]; W=min(1.15,.36+.082*len(nm[0])+(.0 if nm[1] else -.08))
                add("blade",*q,rot(-oz,ox),y=y,lift=lift+k*.27,sx=W,a=text(f"N:{nm[0]}:{nm[1]}:{q_}")); k+=1
                if k>=3: break
    # Capital Bikeshare docks and bikes are not in these tiles: public/data/cabi.json (pipeline/cabi.py) holds the stations, src/models/props/cabi.js draws them
    # meters, racks, boxes, benches
    for x,z,a in mine(D["meters"]):
        n=near(x,z); t="paykiosk" if a["METER_TYPE"]!="SINGLE" else "meter"; q=snap(x,z,.42,2.5,.25)
        if q and n: add(t,*q,rot(*[-v for v in toroad(n)]) if t=="paykiosk" else rot(*toroad(n)))
    for x,z,a in mine(D["racks"]):
        n=near(x,z)
        if not n: continue
        for k in range(min(int(a["NUMBERRACKS"] or 1),5)):
            q=snap(x+n[2][0]*k*.95,z+n[2][1]*k*.95,.5,2,.4)
            if q: add("rack",*q,rot(*n[2]),a=0)
        if core and hsh(x,z)<.30: # shared scooters left by the rack
            tr=toroad(n)
            for k in range(1+int(hsh(z,x)*3.4)):
                q=(x-n[2][0]*(1.0+k*.55),z-n[2][1]*(1.0+k*.55))
                if inside(*q) and ok(*q,.55) and free(*q,.3): take(*q,.35); add("scoot",*q,rot(*tr)+.35*(hsh(k,x)-.5),a=int(hsh(x,z,k)*4))
    for x,z,t in mine(D["poi"]):
        am=t.get("amenity"); n=near(x,z)
        if am=="post_box":
            if (q:=snap(x,z,.5,2.5,.4)) and n: add("mailbox",*q,rot(*[-v for v in toroad(n)]))
        elif t.get("emergency")=="fire_hydrant":
            if q:=snap(x,z,.5,2.5,.45): add("hydrant",*q,rot(*toroad(n)) if n else 0)
        elif am in("waste_basket","recycling"):
            if q:=snap(x,z,.4,2,.35): add("trash" if am=="waste_basket" else "recycle",*q,rot(*toroad(n)) if n else 0)
        elif am=="bench":
            if math.hypot(x+710.55,z+2237.7)<19: continue # Dupont Circle: the curved benches are part of the fountain model
            q=snap(x,z,.55,2,.6)
            if not q: continue
            dr=t.get("direction","")
            if re.fullmatch(r"\d+",dr): b=math.radians(int(dr)); yaw=rot(math.sin(b),-math.cos(b))
            else:
                P=Point(*q); k=FT.query_nearest(P,max_distance=14); yaw=None
                if len(k):
                    f=D["foot"][int(k[0])].interpolate(D["foot"][int(k[0])].project(P)); 
                    if math.hypot(f.x-q[0],f.y-q[1])>.5: yaw=rot(f.x-q[0],f.y-q[1])
                if yaw is None: yaw=rot(*[-v for v in toroad(n)]) if n else 0
            wood=t.get("material")=="wood" or bool(len(NP.query(Point(*q),predicate="within"))) ; add("benchwood" if wood else "bench",*q,yaw)
    # sidewalk cafes
    cm=(S>0)&(dB>1.0)&(dB<1.7)&(dR>3.4)&(bad==0)
    bare=lambda x,z: 269<x<273 and -2182<z<-2173.6 # 1404 14th Street NW: nothing stands in front of Players Club and its neighbour (photos)
    for x,z,t in mine(D["poi"]):
        am=t.get("amenity")
        if am not in("restaurant","cafe","bar","pub","ice_cream","fast_food"): continue
        if 203<x<231 and -832<z<-765: continue # Willard terraces are modelled in landmarks/occidental.mjs and cafeduparc.mjs
        os=t.get("outdoor_seating"); h=hsh(x,z)
        if os=="no" or (os is None and (h>.5 or AREA)): continue # tiles added later get tables only where OpenStreetMap says so
        c=nearest("cafe",cm,x,z,15)
        if not c: continue
        r,cc=px(*c); gx=float(dB[r,min(cc+3,N-1)]-dB[r,max(cc-3,0)]); gz=float(dB[min(r+3,N-1),cc]-dB[max(r-3,0),cc]); l=math.hypot(gx,gz)
        if l<.3: continue
        nx,nz=gx/l,gz/l; ux,uz=-nz,nx; k=0; m=3+int(h*97)%3; col=int(h*1000)%6
        for s in range(-m//2,m//2+2):
            p=(c[0]+ux*s*1.95,c[1]+uz*s*1.95); q=nearest("cafe",cm,*p,.6)
            if q and not bare(*q) and free(*q,.75) and inside(*q): take(*q,.8); add("cafe",*q,rot(ux,uz)); k+=1; (os=="yes" or h<.12) and s%2==0 and add("umbrella",*q,0,a=col)
        for s in(-m//2-.75,m//2+1.75):
            p=(c[0]+ux*s*1.95+nx*.3,c[1]+uz*s*1.95+nz*.3)
            if k and not AREA and not bare(*p) and ok(*p,.4) and dR[px(*p)]>3 and free(*p,.35): take(*p,.35); add("planter",*p,rot(nx,nz),a=int(h*50)%4)
        if k and h*100%1<.6: # sandwich board at the kerb end of the terrace
            for s in(m//2+2.7,-m//2-1.7):
                p=(c[0]+ux*s*1.95+nx*.2,c[1]+uz*s*1.95+nz*.2)
                if not AREA and ok(*p,.5) and dR[px(*p)]>2.6 and free(*p,.45) and inside(*p): take(*p,.45); add("board",*p,rot(ux,uz),a=int(am in("cafe","ice_cream"))); break
    # bollards round federal buildings
    fed=[p for p in (NAMED[q] for q in NT.query(bx)) if p is not None]
    if fed:
        dF=edt(ras(fed)==0)*RES
        for g in (D["curb"][q] for q in CT.query(bx)):
            m=0.8; Ln=g.length
            while m<Ln-.5:
                a,b=g.interpolate(m),g.interpolate(m+.3); m+=1.65; ux,uz=b.x-a.x,b.y-a.y; l=math.hypot(ux,uz)
                if l<.1: continue
                for sd in(1,-1):
                    x,z=a.x-uz/l*.75*sd,a.y+ux/l*.75*sd
                    if inside(x,z) and ok(x,z,.35) and .5<dR[px(x,z)]<1.1 and S[px(x,z)] and dF[px(x,z)]<17 and free(x,z,.5): take(x,z,.3); add("bollard",x,z,rot(uz/l,ux/l))
    # food trucks (kerb lane) and carts
    for x,z,yaw,k in TRUCKS:
        if inside(x,z): add("truck",x,z,yaw,a=k)
    for x,z,k in CARTS:
        if inside(x,z) and (q:=snap(x,z,1.0,3,1.1)): n=near(*q); add("cart",*q,rot(*[-v for v in toroad(n)]) if n else 0,a=k)
    for x,z,k,_ in SOUV:
        if inside(x,z) and (q:=snap(x,z,1.9,6,1.9)): n=near(*q); add("souv",*q,rot(*[-v for v in toroad(n)]) if n else 0,a=k)
    # pigeons where people eat, squirrels by the park benches
    B0=TID["bench"],TID["benchwood"]; CR=TID["cart"],TID["cafe"],TID["truck"]
    for r in list(out):
        x,z=r[1],r[2]; h=hsh(x,z)
        nb=(5+int(h*97)%5 if core and h<.09 else 0) if r[0] in B0 else (4+int(h*97)%4 if core and h<(.7 if r[0]==CR[0] else .06 if r[0]==CR[1] else .3) else 0) if r[0] in CR else 0
        for k in range(nb):
            a,d=hsh(k,x)*6.283,1.3+2.4*hsh(k,z); q=(x+math.cos(a)*d,z+math.sin(a)*d)
            if inside(*q) and not B[px(*q)] and not R[px(*q)] and dB[px(*q)]>.8: add("pigeon",*q,hsh(k,h)*6.283,lift=.01)
        if r[0] in B0 and .1<h<.24 and core:
            for k in range(1+int(h*50)%2):
                a,d=hsh(k,z)*6.283,2.5+4*hsh(k,x); q=(x+math.cos(a)*d,z+math.sin(a)*d)
                if inside(*q) and not B[px(*q)] and not R[px(*q)] and not S[px(*q)]: add("squirrel",*q,hsh(k,h)*6.283,lift=.02)
    for x,z,nm in NPS:
        if inside(x,z) and (q:=snap(x,z,1.1,6,1.2)): n=near(*q); add("nps",*q,rot(*toroad(n)) if n else 0,a=text("P:"+nm))
    props_chinatown.override(out,add,gy,text,TID,CID,SIGS,inside)
    out[:]=signs.keep(out,TYPES) # street signs and names are a layer of their own: run pipeline/signs.py for the same tiles afterwards
    if not out: return ij,0
    out.sort(key=lambda r:r[0]); O=np.array(out,np.float64); cl=lambda v,a,b: np.clip(np.round(v),a,b)
    dcb.write(OUT/f"props/{i}_{j}.bin",dict(texts=texts),dict(p=np.c_[cl((O[:,1]-X0)*64,-32768,32767),cl((O[:,2]-Z0)*64,-32768,32767)].astype(np.int16),y=cl(O[:,3]*64,-32768,32767).astype(np.int16),r=(np.round(O[:,4]/(2*PI)*65536).astype(np.int64)%65536).astype(np.uint16),a=O[:,7:11].astype(np.int16),t=O[:,0].astype(np.uint8),s=cl(O[:,5:7]*128,0,255).astype(np.uint8)))
    pc=[(g["id"],[(round(c["x"],1),round(c["z"],1)) for c in g.get("pc",()) if c.get("used")]) for g in SIGS if inside(g["x"],g["z"])]
    return ij,collections.Counter(TYPES[r[0]] for r in out),pc,[e["station"] for e in ELEVS if e.get("ok")]
def setup():
    global TR,NAMED,NT,CT,FT,NP,SIGS,ENTS,ELEVS,NODES,NODES_IN,NODE_NEAR,SIGS_NEAR,TRUCKS,CARTS,NPS,SOUV,TREES,CABI
    prep(); TR={k:STRtree(D[k]) for k in("road","isl","bld","sw","cw","st","water")}
    allp=np.array([(q[0],q[1]) for k in("lights","sup","poi") for q in D[k]]); H=np.zeros((I1-I0+2,J1-J0+2),bool); H[np.clip((allp[:,0]//TILE-I0).astype(int),0,I1-I0),np.clip((allp[:,1]//TILE-J0).astype(int),0,J1-J0)]=1
    D["_any"]=lambda x,z: H[int(x//TILE)-I0,int(z//TILE)-J0]
    if "curb" not in D: D["curb"]=[LineString([(q[0]-OX,OY-q[1]) for q in p]) for f in json.load(open(RAW/"vec/curb.json"))["features"] for p in f["g"]["paths"] if len(p)>1]
    CT=STRtree(D["curb"]); FT=STRtree(D["foot"]); NP=STRtree([p for p,_ in D["natpark"]])
    NAMED=[p for n,p,t in D["named"] if FED.search(n) and p.area>1500 and not re.search("Fire Dep|District of Col|DC Dep",n)]; NT=STRtree(NAMED)
    SIGS=signals(); ENTS,ELEVS=metro_entrances.load(); sx=np.array([(g["x"],g["z"]) for g in SIGS])
    SIGS_NEAR=lambda x,z,r=45: [SIGS[k] for k in np.nonzero(np.hypot(sx[:,0]-x,sx[:,1]-z)<r)[0]]
    # intersection nodes with two or more street names
    e=[(c[0],c[1],s["name"]) for s in D["ways"] if s["name"] for c in(s["c"][0],s["c"][-1])]; P=np.array([(a,b) for a,b,_ in e]); T=STRtree([Point(a,b) for a,b in P]); used=np.zeros(len(P),bool); NODES=[]
    for g in SIGS:
        k=T.query(Point(g["x"],g["z"]),predicate="dwithin",distance=16); used[k]=1; nm={l["name"][:2] for l in g["L"] if l["name"]}
        if len(nm)>1: NODES.append(dict(x=g["x"],z=g["z"],L=g["L"]))
    for k in range(len(P)):
        if used[k]: continue
        m=T.query(Point(*P[k]),predicate="dwithin",distance=12); used[m]=1
        if len({e[q][2][:2] for q in m})>1:
            c=P[m].mean(0); L=legs_at(*c,18)
            if len(L)>1: NODES.append(dict(x=float(c[0]),z=float(c[1]),L=L))
    for n in NODES: n["q"]=next((l["name"][2] for l in n["L"] if l["name"] and l["name"][2]),"NW" if n["x"]<2140 and n["z"]<0 else "NE" if n["z"]<0 else "SW" if n["x"]<2140 else "SE")
    nx=np.array([(n["x"],n["z"]) for n in NODES])
    def NODE_NEAR(x,z): d=np.hypot(nx[:,0]-x,nx[:,1]-z); k=int(d.argmin()); return k if d[k]<32 else None
    NODES_IN=lambda X,Z: np.nonzero((nx[:,0]>=X)&(nx[:,0]<X+TILE)&(nx[:,1]>=Z)&(nx[:,1]<Z+TILE))[0]
    # food trucks along known vending streets
    want=[("15TH",150,260,-330,150,5),("17TH",-420,-280,-260,260,4),("CONSTITUTION",190,900,-400,-250,5),("MADISON",500,1500,-250,-60,5),("JEFFERSON",350,1500,0,200,5),("K",-460,-250,-1500,-1400,3),("I",-420,-330,-1360,-1260,2),("13TH",420,520,-1420,-1270,3),("7TH",1120,1220,150,620,4),("MARYLAND",900,1700,150,560,3),("4TH",1450,1600,120,480,2),("MASSACHUSETTS",2250,2500,-1050,-800,2),("23RD",-1500,-1250,-1300,-900,2),("NEW JERSEY",2550,2800,1250,1600,2),("14TH",200,330,-1420,-1200,2),("INDEPENDENCE",300,1500,180,300,3),("PENNSYLVANIA",-700,-450,-1200,-900,2),("VERMONT",-50,80,-1450,-1250,2)]
    f=RAW/'trees/final.npy'; TREES=np.load(f)[:,:2] if f.exists() else np.zeros((0,2))
    f=OUT/'cabi.json'; CABI=[r for r in json.loads(f.read_text()) if len(r)>5] if f.exists() else []
    rect_=lambda c,u: LineString([(c[0]-u[0]*4,c[1]-u[1]*4),(c[0]+u[0]*4,c[1]+u[1]*4)]).buffer(1.9)
    TRUCKS=[];CARTS=[];SOUV=[]; Rt=TR["road"]; onr=lambda x,z: len(Rt.query(Point(x,z),predicate="within"))>0
    for nm,x0,x1,z0,z1,n in want:
        got=0
        for k,s in enumerate(D["ways"]):
            if not s["name"] or s["name"][0]!=nm or s["g"].length<30: continue
            for t in np.arange(16,s["g"].length-14,8.5):
                p=s["g"].interpolate(t); q=s["g"].interpolate(t+1); u=(q.x-p.x,q.y-p.y)
                if not(x0<p.x<x1 and z0<p.y<z1) or hsh(p.x,p.y)>.45: continue
                for sd in((1,) if s["f"]>=0 else (-1,)):
                    rx,rz=-u[1]*sd,u[0]*sd; w=None
                    for o in np.arange(s["w"]/2+3,2,-.25):
                        if onr(p.x+rx*o,p.y+rz*o): w=o; break
                    if not w or w<4: continue
                    c=(p.x+rx*(w-1.35),p.y+rz*(w-1.35))
                    if not all(onr(c[0]+u[0]*a+rx*b,c[1]+u[1]*a+rz*b) for a in(-3.6,0,3.6) for b in(-1.1,1.05)) or any(math.hypot(c[0]-a,c[1]-b)<8.3 for a,b,_,_ in TRUCKS) or len(TR["cw"].query(rect_(c,u),predicate="intersects")): continue # never on or against a crosswalk
                    if got<n: TRUCKS.append((*c,rot(rx,rz),int(hsh(c[0],c[1])*8))); got+=1
                    elif got<n+2 and hsh(c[1],c[0])<.5: CARTS.append((p.x+rx*(w+1.6),p.y+rz*(w+1.6),int(hsh(c[1])*3))); got+=1
                    elif nm in("CONSTITUTION","MADISON","JEFFERSON","15TH","INDEPENDENCE") and sum(1 for q in SOUV if q[3]==nm)<3 and all(math.hypot(c[0]-q[0],c[1]-q[1])>60 for q in SOUV) and hsh(c[0]*3,c[1])<.5: SOUV.append((p.x+rx*(w+3),p.y+rz*(w+3),int(hsh(c[1])*6),nm))
    NPS=[]; hand=[("Lincoln Memorial",-1010,-55),("Lincoln Memorial",-1010,130),("Washington Monument",150,-60),("Washington Monument",-290,40),("World War II Memorial",-345,75),("Vietnam Veterans Memorial",-880,-215),("Korean War Veterans Memorial",-830,190),("Thomas Jefferson Memorial",-60,930),("Franklin Delano Roosevelt Memorial",-720,680),("Martin Luther King Jr. Memorial",-700,360),("Constitution Gardens",-430,-250),("National Mall",420,-130),("National Mall",1390,100),("Ulysses S. Grant Memorial",1950,20),("The White House",60,-1010),("President's Park",-120,-520),("Lafayette Square",-60,-1200),("Tidal Basin",-240,540),("East Potomac Park",250,1050),("Ford's Theatre",805,-735)]
    for nm,x,z in hand: NPS.append((x,z,nm))
    for p,nm in D["natpark"]:
        if not nm or p.area<1800 or re.search(r"Triangle|Reservation|Parkway|Rock Creek|Mall|Monument|Memorial|Center|Row|Potomac|Way|Median|Ellipse|Canal",nm,re.I): continue
        c=p.exterior if p.geom_type=="Polygon" else max(p.geoms,key=lambda q:q.area).exterior; k=int(np.hypot(sx[:,0]-p.centroid.x,sx[:,1]-p.centroid.y).argmin()); f=c.interpolate(c.project(Point(*sx[k]))); v=(p.centroid.x-f.x,p.centroid.y-f.y); l=math.hypot(*v) or 1; NPS.append((f.x+v[0]/l*3.5,f.y+v[1]/l*3.5,nm))
def main():
    t0=time.time(); setup(); print(f"setup {time.time()-t0:.0f}s sig {len(SIGS)} ent {len(ENTS)} nodes {len(NODES)} trucks {len(TRUCKS)} carts {len(CARTS)} nps {len(NPS)}",flush=True)
    want=[tuple(map(int,a.split("_"))) for a in sys.argv[1:]] or [(i,j) for i in range(I0,I1) for j in range(J0,J1)]; (OUT/"props").mkdir(parents=True,exist_ok=True)
    tot=collections.Counter(); have=[]; poles={}; el=[]
    from concurrent.futures import ProcessPoolExecutor  # unlike mp.Pool this raises when a worker is killed
    with ProcessPoolExecutor(2,mp_context=mp.get_context("fork")) as P:
        for k,r in enumerate(P.map(tile,want,chunksize=4)):
            if r[1]: tot+=r[1]; have.append("%d_%d"%r[0]); poles.update(r[2]); el+=r[3]
            if k%120==119: print(k+1,f"{time.time()-t0:.0f}s",flush=True)
    f=lambda v: round(v,2)
    if len(sys.argv)==1: (OUT/"props/index.json").write_text(json.dumps(dict(tiles=sorted(have))))
    (OUT/"signals.json").write_text(json.dumps(dict(yellow=4,allred=2,signals=[dict(id=g["id"],name=g["name"],x=f(g["x"]),z=f(g["z"]),cycle=g["cycle"],phases=g["phases"],legs=[dict(b=round(l["b"],1),w=f(l["w"]),p=l["p"],wp=l["wp"],clr=l["clr"],**({"in":1} if l["inb"] else {}),**({"out":1} if l["out"] else {}),name=" ".join(l["name"]).strip() if l["name"] else "") for l in g["L"]]) for g in SIGS]),separators=(",",":")))
    (OUT/"props/parked.json").write_text(json.dumps([[f(x),f(z),round(y,3),7.4,2.3] for x,z,y,_ in TRUCKS]))
    print(dict(tot)); print(f"{time.time()-t0:.0f}s", sum(p.stat().st_size for p in (OUT/'props').glob('*.bin'))//1024,"KB")
if __name__=="__main__": main()
