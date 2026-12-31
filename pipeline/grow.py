"""Grow the map northward: tiles built in a DC_AREA window (config.py) are put into public/data without touching the tiles that are there.
  DC_AREA="howard:2,10,-18,-12" python pipeline/grow.py ids      once after fetch_vec.py: new buildings are numbered from ID0 up, so no existing id changes
New ground so far: tiles i 3..7, j -17..-14 (Howard University and McMillan Reservoir). 
Order of steps, every one but the last with DC_AREA set (raw data and output go to raw/howard and raw/howard/out):
  config.py, fetch_vec.py, fetch_ras.py dsm dtm ortho, fetch_cama.py, grow.py ids, ground_prep.py, ground_land.py, ground_pave.py, terrain.py, buildings.py prep, buildings.py regions,
  buildings.py tidy, buildings.py mesh, trees.py crowns, trees.py build, props.py, signs.py, signs.py --strip, places.py, minimap.py, ground_macro.py, ground.py (tiles i 3..7, j -17..-13), facades.py
  grow_rec.py save, grow.py merge, grow_rec.py, then without DC_AREA: widemap.py outline
  Traffic, people, buses, street furniture, bike lanes and shop names on the new ground: the order is in grow_life.py
raw/howard/out/landmarks/index.json lists the landmarks (id, replaces) whose generic buildings buildings.py mesh leaves out.
merge keeps the city's files as they were in raw/howard/base the first time and starts from those, so it can run again; when the city's own files have changed, empty that folder and put the old files back first."""
import json,sys,numpy as np
from config import *
import dcb
NEW=[(i,j) for j in range(-17,-13) for i in range(3,8)]                      # the tiles this window adds
BX=(3*TILE,-17*TILE,8*TILE,-13*TILE); ZOLD=-13*TILE                          # their outline x0,z0,x1,z1 and the old north edge
ID0=42238                                                                    # first free building id: rows of bldrec.bin before the first growth, less the "fronts"
PUB=ROOT/"public"/"data"
def ids():
    """raw/<area>/vec/buildings.json: ID0 empty places, then the buildings of the new tiles, then their neighbours"""
    from bld_common import esri,clean
    p=RAW/"vec/buildings.json"; F=[f for f in json.loads(p.read_text())["features"] if f.get("g")]; a=[];b=[]
    for f in F:
        q=clean(esri(f["g"])); c=q.centroid if q is not None else None
        (a if c is not None and (int(c.x//TILE),int(c.y//TILE)) in NEW else b).append(f)
    a.sort(key=lambda f:f["a"]["OBJECTID"]); b.sort(key=lambda f:f["a"]["OBJECTID"])
    p.write_text(json.dumps(dict(sr=26985,features=[dict(a={},g=None)]*ID0+a+b))); (RAW/"grow.json").write_text(json.dumps(dict(id0=ID0,n=len(a)))); print("new",len(a),"ids",ID0,"to",ID0+len(a)-1,"neighbours",len(b)); porch()
def porch():
    """the portico of Frederick Douglass Memorial Hall comes out of its footprint: landmarks/douglass_hall.mjs puts columns there"""
    import math; from shapely.geometry import Polygon
    p=RAW/"vec/buildings.json"; J=json.loads(p.read_text()); f=math.radians(83.1); fx,fz=math.sin(f),-math.cos(f); W=lambda u,v:(1249+u*fz+v*fx+OX,OY+3793+u*fx-v*fz)
    g=J["features"][42690]["g"]; Q=Polygon(g["rings"][0]).difference(Polygon([W(-6.9,13.25),W(6.9,13.25),W(6.9,18),W(-6.9,18)])); g["rings"][0]=[list(c) for c in Q.exterior.coords]; p.write_text(json.dumps(J)); print("Douglass Hall",round(Q.area),"m2 without its portico")
BASE=RAW/"base"
def base(f):
    """a city file as it was before the first merge, so that merge can run again"""
    import shutil; b=BASE/f
    if not b.exists(): b.parent.mkdir(parents=True,exist_ok=True); shutil.copy(PUB/f,b)
    return b
def js(f): return json.loads(base(f).read_text())
def jw(f,o,**k): (PUB/f).write_text(json.dumps(o,**k))
X0,Z0,X1=-13*TILE,ZOLD,16*TILE; ZN=BX[1]; UP=ZOLD-ZN                          # the city's west edge, old north edge, east edge; the new north edge and the metres added
ss=lambda a:(lambda t:t*t*(3-2*t))(np.clip(a,0,1))
def inb(x,z): return (x>BX[0])&(x<BX[2])&(z>BX[1])&(z<BX[3])
def away(x,z): return np.hypot(np.maximum(np.maximum(BX[0]-x,x-BX[2]),0),np.maximum(np.maximum(BX[1]-z,z-BX[3]),0))
def grid():
    """terrain.bin with rows of 4 m added in the north: measured ground in the window, eased over 256 m into what was there (the height of the old north edge, carried on)"""
    m,b=dcb.read(base("terrain.bin")); A=b["h"].reshape(m["h_"],m["w"]); n=UP//4; am,ab=dcb.read(OUT/"terrain.bin"); W=ab["h"].reshape(am["h_"],am["w"]); N=np.repeat(A[:1],n,0).astype(float)
    c0=(XMIN-X0)//4; r0=(ZN-ZMIN)//4; w=W[r0:r0+n,:]; x=XMIN+np.arange(w.shape[1])*4.; e=1-ss(np.maximum(BX[0]-x,x-BX[2])/256); N[:,c0:c0+w.shape[1]]+=(w-N[:,c0:c0+w.shape[1]])*e
    o=np.vstack([np.round(N).astype(np.int16),A]); dcb.write(PUB/"terrain.bin",dict(m,h_=len(o)),dict(h=o.ravel())); print("terrain",A.shape,"->",o.shape); return o*m["scale"]
def decks():
    m,b=dcb.read(base("nav/decks.bin")); A=b["y"].reshape(m["h"],m["w"]); am,ab=dcb.read(OUT/"nav/decks.bin"); W=ab["y"].reshape(am["h"],am["w"]); n=UP//4; N=np.full((n,m["w"]),-32768,np.int16)
    a,c,k=(BX[0]-X0)//4,(BX[0]-XMIN)//4,(BX[2]-BX[0])//4; r=(ZN-ZMIN)//4; N[:,a:a+k]=W[r:r+n,c:c+k]; o=np.vstack([N,A]); dcb.write(PUB/"nav/decks.bin",dict(m,h=len(o)),dict(y=o.ravel()),9)
def pictures():
    """groundfar/in, macro and canopy reach as far as the tiles do: the window's own picture is fitted into the added rows, the rest of them shows the wide picture that stood there before (out.webp), without grass blades"""
    from PIL import Image
    for f,q,fill in (("in",88,None),("macro",90,(128,60,0)),("canopy",88,(0,0,100))):
        A=Image.open(base(f"groundfar/{f}.webp")).convert("RGB"); w=A.width; s=w/(X1-X0); n=round((A.height/s+UP)*s)-A.height; W=Image.open(OUT/f"groundfar/{f}.webp").convert("RGB"); t=W.width/(XMAX-XMIN); N=Image.new("RGB",(w,n),fill or 0)
        if not fill: B=Image.open(PUB/"groundfar/out.webp").convert("RGB"); x,z,u,v=dcb.read(PUB/"groundfar/mesh.bin")[0]["out"]; u*=B.width; v*=B.height; N=B.resize((w,n),Image.BICUBIC,box=((X0-x)*u,(ZN-z)*v,(X1-x)*u,(ZOLD-z)*v))
        a,c=(XMIN-X0)*s,(XMAX-X0)*s; i0,i1=int(np.ceil(a)),int(c); N.paste(W.resize((i1-i0,n),Image.LANCZOS,box=((i0-a)/s*t,(ZN-ZMIN)*t,(i1-a)/s*t,(ZOLD-ZMIN)*t)),(i0,0)); o=Image.new("RGB",(w,n+A.height)); o.paste(N,(0,0)); o.paste(A,(0,n)); o.save(PUB/f"groundfar/{f}.webp",quality=q,method=6); print(f,A.size,"->",o.size,(PUB/f"groundfar/{f}.webp").stat().st_size)
class Outer:
    """height of the surroundings (128 m net) before or after"""
    def __init__(s,x,z,y): s.x,s.z,s.y=x,z,y
    def __call__(s,x,z):
        a=np.clip(np.searchsorted(s.x,x,"right")-1,0,len(s.x)-2); b=np.clip(np.searchsorted(s.z,z,"right")-1,0,len(s.z)-2); u=(x-s.x[a])/(s.x[a+1]-s.x[a]); v=(z-s.z[b])/(s.z[b+1]-s.z[b]); return (s.y[b,a]*(1-u)+s.y[b,a+1]*u)*(1-v)+(s.y[b+1,a]*(1-u)+s.y[b+1,a+1]*u)*v
def far(T):
    """groundfar/mesh.bin: tile numbers move with the new J0, the new tiles come in, the surroundings open where they stand and bend up or down to meet them within 640 m"""
    m,b=dcb.read(base("groundfar/mesh.bin")); P,N,L,I=b["pos"].copy(),b["nrm"].copy(),b["tile"].copy(),b["idx"].reshape(-1,3).copy(); o=L[:,0]==255; L[~o,1]+=UP//TILE
    k=np.flatnonzero(o); xs,zs=np.unique(P[k,0]),np.unique(P[k,2]); assert len(xs)*len(zs)==len(k); q=k.reshape(len(zs),len(xs)); assert np.allclose(P[q[0],0],xs) and np.allclose(P[q[:,0],2],zs); old=Outer(xs,zs,P[q,1].astype(float)); r=int(np.abs(zs-ZN).argmin()); z2=zs.copy(); z2[r]=ZN # the row of the net nearest to the new edge moves onto it
    X,Z=np.meshgrid(xs,z2); y=old(X,Z); am,ab=dcb.read(OUT/"terrain.bin"); W=ab["h"].reshape(am["h_"],am["w"])*am["scale"]; from scipy import ndimage as nd; W=np.where(True,W,0); wat=nd.gaussian_filter(W.astype(float),6)
    d=away(X,Z); c=lambda a,n:np.clip(a,0,n-1).astype(int); G=W[c((Z-ZMIN)/4,W.shape[0]),c((X-XMIN)/4,W.shape[1])]; S=wat[c((Z-ZMIN)/4,W.shape[0]),c((X-XMIN)/4,W.shape[1])]; g=np.where(d<=0,G,S)-.05; new=(Z<ZOLD); w=1-ss(d/640); y=np.where(new,y+(g-y)*w,y); P[q,1]=y; P[q,2]=Z
    gy,gx=np.gradient(y,z2,xs); n=np.stack([-gx,np.ones_like(y),-gy],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); t=(d<900)&new; N[q[t],:3]=np.round(n[t]*127)
    ot=o[I[:,0]]; C=P[I].mean(1); I=I[~(ot&inb(C[:,0],C[:,2]))]
    am,ab=dcb.read(OUT/"groundfar/mesh.bin"); a=ab["tile"].astype(int); keep=(a[:,0]!=255); ti,tj=a[:,0]+I0,a[:,1]+J0; keep&=(ti>=BX[0]//TILE)&(ti<BX[2]//TILE)&(tj>=ZN//TILE)&(tj<ZOLD//TILE); mp=np.cumsum(keep)-1+len(P); J=ab["idx"].reshape(-1,3); J=mp[J[keep[J].all(1)]]
    L2=np.c_[ti[keep]-X0//TILE,tj[keep]-ZN//TILE].astype(np.uint8); P=np.vstack([P,ab["pos"][keep]]); N=np.vstack([N,ab["nrm"][keep]]); L=np.vstack([L,L2]); I=np.vstack([I,J]).astype(np.uint32); u=np.zeros(len(P),bool); u[I]=1; mp=np.cumsum(u)-1; I=mp[I].astype(np.uint32)
    x,z,w_,h=m["in"]; H=round(1/h)+UP; dcb.write(PUB/"groundfar/mesh.bin",{**m,"in":[x,ZN,w_,1/H]},dict(pos=P[u].astype(np.float32),nrm=(N[u],True),tile=L[u],idx=I.ravel())); print("far mesh",len(b["pos"]),"->",int(u.sum()),"new",int(keep.sum())); return old,Outer(xs,z2,y)
def comps(I,n):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e=np.vstack([I[:,:2],I[:,1:]]); return connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False)[1]
def cut(b,keep):
    """buffers of a building block with only the vertices in keep"""
    I=b["idx"].reshape(-1,3); I=I[keep[I].all(1)]; u=np.zeros(len(keep),bool); u[I]=1; mp=np.cumsum(u)-1; return {**{k:v[u] for k,v in b.items() if k!="idx"},"idx":mp[I].ravel()}
def put(f,m,b): n=len(b["pos"]); dcb.write(f,m,{**b,"nrm":(b["nrm"],True),"idx":b["idx"].astype(np.uint16 if n<65536 else np.uint32)})
def skyline(old,new):
    """the simple far-only buildings outside the map: those on the new tiles go, those near them follow the ground"""
    for f in sorted((PUB/"bldfar").glob("s*.bin")):
        m,b=dcb.read(base(f"bldfar/{f.name}")); s=m["scale"]; x,z=b["pos"][:,0]*s+m["x0"],b["pos"][:,2]*s+m["z0"]
        if (away(x,z)>1200).all(): continue
        # a building is every run of vertices with one id that hangs together in plan (walls and roof share no vertices)
        q=np.round(np.c_[x,z]*4).astype(int); u,k=np.unique(np.c_[q,b["bid"]],axis=0,return_inverse=True); k=k.ravel(); c=comps(k[b["idx"].reshape(-1,3)],len(u))[k]; n=c.max()+1; w=np.maximum(np.bincount(c,minlength=n),1); cx,cz=np.bincount(c,x,n)/w,np.bincount(c,z,n)/w
        from scipy import ndimage as nd; mn=lambda v,g:g(v,c,np.arange(n)); bx=(mn(x,nd.minimum)<BX[2]-2)&(mn(x,nd.maximum)>BX[0]+2)&(mn(z,nd.minimum)<BX[3]-2)&(mn(z,nd.maximum)>BX[1]+2); go=bx|inb(cx,cz)
        dy=np.where(cz<ZOLD,new(cx,cz)-old(cx,cz),0); p=b["pos"].copy(); p[:,1]=np.clip(np.round(p[:,1]+dy[c]/s),-32768,32767); b={**b,"pos":p}; put(PUB/f"bldfar/{f.name}",m,cut(b,~go[c])); print(f.name,"buildings",n,"gone",int(go.sum()),"moved up to",round(float(np.abs(dy[(away(cx,cz)<640)&~go]).max(initial=0)),1),"m")
def buildings():
    import shutil; keys=[]
    for i,j in NEW:
        for d in ("bld","bldseg"):
            f=OUT/d/f"{i}_{j}.bin"
            if f.exists(): shutil.copy(f,PUB/d/f.name); keys.append(f"{i}_{j}") if d=="bld" else None
    for d in ("bld","bldseg"): jw(f"{d}/index.json",dict(tiles=[k for k in js(f"{d}/index.json")["tiles"] if k not in keys]+keys))
    N=json.loads((RAW/"grow.json").read_text()); F=js("bldfar/index.json")["tiles"]; add=[]
    for f in sorted((OUT/"bldfar").glob("*.bin")):
        m,b=dcb.read(f); q=b["bid"][:,0]; k=(q>=N["id0"])&(q<N["id0"]+N["n"])
        if not k.any(): continue
        b=cut(b,k)
        if f.stem in F:
            m0,a=dcb.read(base(f"bldfar/{f.name}")); assert all(m0[v]==m[v] for v in ("x0","y0","z0","scale")); n=len(a["pos"]); b={**{v:np.vstack([a[v],b[v]]) for v in a if v!="idx"},"idx":np.r_[a["idx"].ravel(),b["idx"].astype(int)+n]}
        else: add.append(f.stem)
        put(PUB/f"bldfar/{f.name}",m,b); print("bldfar",f.stem,len(b["pos"]))
    jw("bldfar/index.json",dict(tiles=F+add))
def tiles():
    import shutil
    for d in ("ground","props","signs"):
        keys=[]
        for i,j in NEW:
            f=OUT/d/f"{i}_{j}.bin"
            if f.exists(): shutil.copy(f,PUB/d/f.name); keys.append(f"{i}_{j}")
        jw(f"{d}/index.json",dict(tiles=sorted(set(js(f"{d}/index.json")["tiles"])|set(keys)))); print(d,len(keys))
    S=js("signals.json"); a=[g for g in json.loads((OUT/"signals.json").read_text())["signals"] if inb(g["x"],g["z"])]; have={g["id"] for g in a}; S["signals"]=[g for g in S["signals"] if g["id"] not in have]+a; jw("signals.json",S,separators=(",",":")); print("signals",len(a))
def trees():
    m,b=dcb.read(base("trees/trees.bin")); am,ab=dcb.read(OUT/"trees/trees.bin"); dz=round((m["z0"]-ZN)*8); pos=b["pos"].astype(int); pos[:,1]+=dz; P=[pos];D=[b["dim"]];E=[b["ext"]]; T=list(m["tiles"]); n=len(pos)
    for i,j,s,c in am["tiles"]:
        if (i,j) not in NEW: continue
        p=ab["pos"][s:s+c].astype(int)+[(XMIN-m["x0"])*8,(ZMIN-ZN)*8]; P.append(p); D.append(ab["dim"][s:s+c]); E.append(ab["ext"][s:s+c]); T.append([i,j,n,c]); n+=c
    P=np.vstack(P); assert P.min()>=0 and P.max()<65536; dcb.write(PUB/"trees/trees.bin",dict(m,n=n,tiles=T,z0=ZN),dict(pos=P.astype(np.uint16),dim=np.vstack(D),ext=np.vstack(E))); print("trees",len(pos),"->",n)
    m,b=dcb.read(base("trees/plant.bin")); c=b["clump"].astype(int); c[:,1]+=round((m["z0"]-ZN)*8); dcb.write(PUB/"trees/plant.bin",dict(m,z0=ZN),{**b,"clump":c.astype(np.uint16)})
def water():
    """how deep one can wade: rows of 3 m added, the reservoir's own shore (same rule as waterdepth.py: a lake falls .3 m per metre to 2.6 m)"""
    from PIL import Image,ImageDraw; from scipy.ndimage import distance_transform_edt as edt
    m,b=dcb.read(base("waterdepth.bin")); s=m["s"]; n=int(np.ceil(UP/s)); z0=m["z"]-n*s; w=m["w"]; im=Image.new("L",(w*2,(n+90)*2)); d=ImageDraw.Draw(im)
    for f in json.loads((RAW/"vec/water.json").read_text())["features"]:
        if f["g"] and (f["a"]["DESCRIPTION"] or "")=="Lake":
            for k,r in enumerate(f["g"]["rings"]): d.polygon([((p[0]-OX-m["x"])/s*2,(OY-p[1]-z0)/s*2) for p in r],fill=0 if k else 255) # ring 0 the shore, the others islands
    q=np.minimum(2.6,edt(np.asarray(im.resize((w,n+90),Image.BOX))>127)*s*.3)[:n]; o=np.vstack([np.round(q*64).clip(0,255).astype(np.uint8),b["d"].reshape(m["h"],w)]); dcb.write(PUB/"waterdepth.bin",dict(m,z=z0,h=len(o)),dict(d=o.reshape(-1,1))); print("water",int((q>0).sum())*s*s,"m2")
def streets():
    """names, lines and crossings for the map and the location label, house numbers for the search; what the city had beyond its old edge is replaced"""
    from shapely.geometry import LineString,box; import shapely
    S=js("streets.json"); A=json.loads((OUT/"streets.json").read_text()); nm=S["names"]; at={n:k for k,n in enumerate(nm)}; mine=box(BX[0]-150,BX[1]-60,BX[2]+150,ZOLD); L=[]
    def idx(k):
        n=A["names"][k]
        if n not in at: at[n]=len(nm); nm.append(n); S["cls"].append(A["cls"][k])
        return at[n]
    def put_(k,g):
        for q in shapely.get_parts(g):
            if q.geom_type=="LineString" and q.length>1: L.append([k]+[round(float(v)*2)/2 for v in np.asarray(q.coords).ravel()])
    for l in S["lines"]: g=LineString(np.reshape(l[1:],(-1,2))); put_(l[0],g.difference(mine)) if g.intersects(mine) else L.append(l)
    for l in A["lines"]: g=LineString(np.reshape(l[1:],(-1,2))).intersection(mine); put_(idx(l[0]),g) if not g.is_empty else None
    ix=[[idx(a),idx(b),*q] for a,b,*q in A["ix"] if inb(q[0],q[1])]; S["ix"]+=ix; S["lines"]=L; jw("streets.json",S,separators=(",",":"))
    col=lambda f,ad:(lambda R:{k:[tuple(R[:,q]) for q in range(s,s+c)] for k,s,c in ad})(np.frombuffer(f.read_bytes(),np.int16).reshape(4,-1))
    H=col(base("addr.bin"),js("addr.json")); N=col(OUT/"addr.bin",json.loads((OUT/"addr.json").read_text())); n=0
    for k,v in N.items():
        k=idx(k); have={int(r[0]) for r in H.get(k,[])}
        for r in v:
            if inb(r[1]/4,r[2]/4) and int(r[0]) not in have: H.setdefault(k,[]).append(r); n+=1
    R=[];ad=[]
    for k in sorted(H): v=sorted(H[k],key=lambda r:r[0]); ad.append([k,len(R),len(v)]); R+=v
    (PUB/"addr.bin").write_bytes(np.array(R,np.int16).T.tobytes()); jw("addr.json",ad,separators=(",",":")); print("streets",len(nm),"crossings +",len(ix),"addresses +",n)
def plan():
    """the map picture: public/ui/map; minimap.py has drawn the window into its OUT"""
    import shutil; from PIL import Image; U=ROOT/"public/ui/map"; b=BASE/"all.webp"
    if not b.exists(): shutil.copy(U/"all.webp",b)
    for i,j in NEW: shutil.copy(OUT/f"map/{i}_{j}.webp",U)
    A=Image.open(b).convert("RGB"); W=Image.open(OUT/"map/all.webp").convert("RGB"); n=UP//2; o=Image.new("RGB",(A.width,A.height+n),(236,229,214)); o.paste(A,(0,n)); o.paste(W.crop(((BX[0]-XMIN)//2,(ZN-ZMIN)//2,(BX[2]-XMIN)//2,(ZOLD-ZMIN)//2)),((BX[0]-X0)//2,0)); o.save(U/"all.webp",quality=82,method=6); print("map",o.size)
def merge():
    grid(); decks(); pictures(); old,new=far(None); skyline(old,new); buildings(); tiles(); trees(); water(); streets(); plan()
if __name__=="__main__": globals()[sys.argv[1]]()
