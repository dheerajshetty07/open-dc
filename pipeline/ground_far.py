"""Ground step 4: far mesh + baked albedo -> public/data/groundfar/{mesh.bin,in.webp,out.webp}. Run after ground_prep/ground_land."""
import json,sys,numpy as np,shapely,mapbox_earcut as ec
from PIL import Image
from scipy import ndimage as nd
from rasterio.features import rasterize
from rasterio.transform import Affine
import dcb
from ground import R,OUT,C,parts
from ground_prep import esri
from config import *
import warnings; warnings.filterwarnings("ignore")
D=OUT/"groundfar"; D.mkdir(parents=True,exist_ok=True); H,W=ZMAX-ZMIN,XMAX-XMIN; EX=6000; OS=8
r=R(); rng=np.random.default_rng(3)
def lin(c): return (np.asarray(c)/255.)**2.2
COL=dict(asphalt=None,grass=(98,116,54),water=(26,68,76),paver=(142,90,74),sidewalk=(178,173,163),plaza=(182,176,164),gravel=(203,185,148),mulch=(120,104,80),concrete=(160,156,146),granite=(170,166,158),flowers=(120,110,70),court=None,sand=(204,184,142),turf=(76,110,54),limestone=(190,184,172))
def inner():
    I=np.full((H,W),0,np.uint16); pal=[COL["grass"]]; idx={}
    o=sorted(range(len(r.f)),key=lambda k:-r.f[k][1]); sh=[]
    for k in o:
        g,p,m,c,kd,t=r.f[k]
        if t=="hid": continue
        col=COL.get(m) or c
        if t in("River",): col=(24,66,76)
        if m=="grass" and c==(1,0,0): col=(74,84,46)
        if m in("asphalt",): col=tuple(int(v*1.02) for v in c)
        if col not in idx: idx[col]=len(pal); pal.append(col)
        sh.append((g,idx[col]))
    dk=shapely.unary_union([g for g in r.deck]).buffer(1.5)
    for k in o:
        g,p,m,c,kd,t=r.f[k]
        if t in("street","inter","xw","walk","isl") and g.intersects(dk): sh.append((g.intersection(dk),idx[COL.get(m) or (tuple(int(v*1.02) for v in c) if m=="asphalt" else c)]))
    rasterize(sh,out=I,transform=Affine(1,0,XMIN,0,1,ZMIN)); P=np.array(pal,np.uint8)[I]; print("palette",len(pal))
    n=nd.zoom(rng.random((H//32+1,W//32+1)),32,order=1)[:H,:W]*.6+nd.zoom(rng.random((H//8+1,W//8+1)),8,order=1)[:H,:W]*.4; P=np.clip(P*(.90+.2*n[...,None]),0,255).astype(np.uint8)
    # soft contact shade under buildings so far roofs sit on something
    b=rasterize([(g,1) for i,g in r.V["bld"] if g is not None],out_shape=(H,W),transform=Affine(1,0,XMIN,0,1,ZMIN),dtype=np.uint8); P=(P*(1-.35*np.clip(nd.gaussian_filter(b.astype(np.float32),2.5),0,1))[...,None]).astype(np.uint8)
    im=Image.fromarray(P).resize((4096,round(4096*H/W)),Image.LANCZOS); im.save(D/"in.webp",quality=86,method=4); print("in",im.size,(D/"in.webp").stat().st_size)
def outer():
    w,h=(W+2*EX)//OS,(H+2*EX)//OS; A=Affine(OS,0,XMIN-EX,0,OS,ZMIN-EX); wat=[];bl=[]
    from shapely.geometry import Polygon,LineString; from shapely.ops import polygonize
    def pj(gs): x,y=to_sp.transform([p["lon"] for p in gs],[p["lat"] for p in gs]); return np.c_[np.array(x)-OX,OY-np.array(y)]
    for e in json.load(open(RAW/"osm/far.json"))["elements"]:
        t=e.get("tags",{}); isw=t.get("natural")=="water" or "water" in t
        if e["type"]=="way" and len(e.get("geometry",[]))>3: (wat if isw else bl if "building" in t else []).append(shapely.make_valid(Polygon(pj(e["geometry"]))))
        elif e["type"]=="relation" and isw:
            L=[LineString(pj(m["geometry"])) for m in e["members"] if m.get("geometry")]; 
            P=shapely.unary_union(list(polygonize(shapely.unary_union([l for l,m in zip(L,[m for m in e["members"] if m.get("geometry")]) if m["role"]!="inner"])))); I=[Polygon(l.coords) for l,m in zip(L,[m for m in e["members"] if m.get("geometry")]) if m["role"]=="inner" and len(l.coords)>3]
            wat.append(P.difference(shapely.make_valid(shapely.unary_union(I))) if I else P)
    wat=[g for g in wat if not g.is_empty]; print("far water",len(wat),"bld",len(bl)); wm=rasterize([(g,1) for g in wat],out_shape=(h,w),transform=A,dtype=np.uint8,all_touched=False)
    wm2=wm.copy(); i0=EX//OS; wm2[i0:i0+H//OS,i0:i0+W//OS]|=np.load(C/"m_water.npy")[OS//2::OS,OS//2::OS][:H//OS,:W//OS]
    n=lambda s,sig: (lambda a:(a-a.min())/(a.max()-a.min()))(nd.gaussian_filter(rng.random((h,w)).astype(np.float32),sig)); a,b=n(1,14),n(1,2.0); bm=nd.gaussian_filter(rasterize([(g,1) for g in bl],out_shape=(h,w),transform=A,dtype=np.uint8,all_touched=True).astype(np.float32),.6)
    wood=np.array([64,78,42.]); lawn=np.array([104,112,68.]); town=np.array([140,134,124.]); dens=np.clip(nd.gaussian_filter(bm,7)*2.6,0,1); base=wood*(1-a[...,None])+lawn*a[...,None]; base=base*(1-.45*dens[...,None])+town*.45*dens[...,None]; base*=(.8+.4*b[...,None]); P=base*(1-bm[...,None]*.7)+np.array([168,160,150.])*bm[...,None]*.7
    P[wm2>0]=(24,66,76); Image.fromarray(np.clip(P,0,255).astype(np.uint8)).save(D/"out.webp",quality=82,method=4); print("out",(w,h),(D/"out.webp").stat().st_size)
    d=nd.distance_transform_edt(wm2==0)*OS; return wm2,d,(w,h)
def mesh(wm,dist,wh):
    ter,tb=dcb.read(OUT/"terrain.bin"); T=tb["h"].reshape(ter["h_"],ter["w"])*ter["scale"]; pos=[];tl=[];ix=[];m=0;nr=[]
    gz,gx=np.gradient(nd.gaussian_filter(T.astype(np.float32),1.5),4.); 
    def add(p,n,t,i):
        nonlocal m; pos.append(p); nr.append(n); tl.append(np.broadcast_to(t,(len(p),2))); ix.append(np.asarray(i).reshape(-1)+m); m+=len(p)
    for i in range(I0,I1):
        for j in range(J0,J1):
            a,b=(i-I0)*64,(j-J0)*64; S=T[b:b+65,a:a+65]
            for k in (4,8,16):
                q=S[::64//k,::64//k]; e=np.abs(nd.zoom(q,(65/(k+1)),order=1,grid_mode=False)[:65,:65]-S)
                if np.percentile(e,97)<.9: break
            s=64//k; g=np.arange(0,65,s); X,Z=np.meshgrid(g,g); y=S[Z,X]; n=np.c_[-gx[b+Z,a+X].ravel(),np.ones(X.size),-gz[b+Z,a+X].ravel()]; n/=np.linalg.norm(n,axis=1,keepdims=True); p=np.c_[X.ravel()*4+i*TILE,y.ravel(),Z.ravel()*4+j*TILE].astype(np.float32)
            o=np.arange((k+1)**2).reshape(k+1,k+1); A,B,Cc,Dd=o[:-1,:-1].ravel(),o[:-1,1:].ravel(),o[1:,:-1].ravel(),o[1:,1:].ravel(); t=(i-I0,j-J0); add(p,n,t,np.c_[A,Cc,B,B,Cc,Dd])
            rim=np.r_[o[0],o[1:,-1],o[-1,:-1][::-1],o[1:-1,0][::-1]]; rim=np.r_[rim,rim[:1]]; L=len(rim); sp=np.vstack([p[rim],p[rim]-[0,2.5,0]]).astype(np.float32); q=np.arange(L-1); add(sp,np.vstack([n[rim]]*2),t,np.c_[q,q+1,q+L,q+1,q+1+L,q+L])
    print("inner tris",sum(len(x) for x in ix)//3)
    # decks, split by tile so they vanish with their near tile
    for g in r.deck:
        if g.area<150: continue
        for i in range(int(g.bounds[0]//TILE),int(g.bounds[2]//TILE)+1):
            for j in range(int(g.bounds[1]//TILE),int(g.bounds[3]//TILE)+1):
                for q in parts(g.simplify(.6).intersection(shapely.box(i*TILE,j*TILE,i*TILE+TILE,j*TILE+TILE))):
                    if q.area<20 or not(I0<=i<I1 and J0<=j<J1): continue
                    q=shapely.segmentize(q,40); rings=[np.array(q.exterior.coords)[:-1],*[np.array(z.coords)[:-1] for z in q.interiors]]; v=np.vstack(rings); t=ec.triangulate_float64(v,np.cumsum([len(z) for z in rings]).astype(np.uint32)).reshape(-1,3); y=r.h("Ht",v)+.35; c=(v[t[:,1]]-v[t[:,0]]); dd=(v[t[:,2]]-v[t[:,0]]); f=c[:,0]*dd[:,1]-c[:,1]*dd[:,0]>0; t[f]=t[f][:,[0,2,1]]
                    n=len(v); add(np.c_[v[:,0],y,v[:,1]].astype(np.float32),np.tile([0,1,0],(n,1)),(i-I0,j-J0),t); add(np.c_[v[:,0],y-1.4,v[:,1]].astype(np.float32),np.tile([0,-1,0],(n,1)),(i-I0,j-J0),t[:,[0,2,1]]); o=0
                    for z in rings:
                        L=len(z); a=np.arange(L)+o; b=(np.arange(L)+1)%L+o; X=np.empty((L*4,3),np.float32); dv=v[b]-v[a]; nn=np.c_[-dv[:,1],np.zeros(L),dv[:,0]]; nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6)
                        s=1 if shapely.LinearRing(z).is_ccw else -1; nn*=-s
                        X[0::4]=np.c_[v[a,0],y[a]+.8,v[a,1]]; X[1::4]=np.c_[v[b,0],y[b]+.8,v[b,1]]; X[2::4]=np.c_[v[b,0],y[b]-1.4,v[b,1]]; X[3::4]=np.c_[v[a,0],y[a]-1.4,v[a,1]]; k=np.arange(L)[:,None]*4; add(X,np.repeat(nn,4,0),(i-I0,j-J0),np.vstack([np.hstack([k,k+1,k+3,k+1,k+2,k+3]),np.hstack([k,k+3,k+1,k+1,k+3,k+2])])); o+=L
    # surroundings: 160 m grid, rising away from the water, tied to the map edge
    st=128; xs=np.unique(np.r_[np.arange(XMIN-EX,XMIN,st*1.0),np.arange(XMIN,XMAX+1,st),np.arange(XMAX+st,XMAX+EX+1,st)]); zs=np.unique(np.r_[np.arange(ZMIN-EX,ZMIN,st*1.0),np.arange(ZMIN,ZMAX+1,st),np.arange(ZMAX+st,ZMAX+EX+1,st)])
    X,Z=np.meshgrid(xs,zs); cl=lambda a,b,c:np.clip(a,b,c).astype(int); wd=wh; di=dist[cl((Z-ZMIN+EX)/OS,0,wd[1]-1),cl((X-XMIN+EX)/OS,0,wd[0]-1)]; ed=T[cl((Z-ZMIN)/4,0,T.shape[0]-1),cl((X-XMIN)/4,0,T.shape[1]-1)]; eds=nd.gaussian_filter(T,24)[cl((Z-ZMIN)/4,0,T.shape[0]-1),cl((X-XMIN)/4,0,T.shape[1]-1)]
    dm=np.hypot(np.maximum(np.maximum(XMIN-X,X-XMAX),0),np.maximum(np.maximum(ZMIN-Z,Z-ZMAX),0)); no=nd.gaussian_filter(rng.random(X.shape),4); no=(no-no.min())/(no.max()-no.min()); ss=lambda a:(lambda t:t*t*(3-2*t))(np.clip(a,0,1)); hill=3+70*ss((di-120)/2600)*(.55+.8*no); w=ss(dm/1500); y=(ed*(1-ss(dm/300))+eds*ss(dm/300))*(1-w)+hill*w; y=np.where(di<=0,.2,np.maximum(y,.25)); y=np.where((di<200)&(dm>0),np.minimum(y,.2+di*.06+.2),y); y=np.where(dm<=0,ed-.05,y)
    ins=(X[:-1,:-1]>=XMIN)&(X[:-1,1:]<=XMAX)&(Z[:-1,:-1]>=ZMIN)&(Z[1:,:-1]<=ZMAX); gy,gx2=np.gradient(y,st); n=np.c_[-gx2.ravel(),np.ones(X.size),-gy.ravel()]; n/=np.linalg.norm(n,axis=1,keepdims=True); o=np.arange(X.size).reshape(X.shape); A,B,Cc,Dd=[q[~ins] for q in(o[:-1,:-1],o[:-1,1:],o[1:,:-1],o[1:,1:])]
    add(np.c_[X.ravel(),y.ravel(),Z.ravel()].astype(np.float32),n,(255,255),np.c_[A,Cc,B,B,Cc,Dd])
    # horizon apron
    P=np.vstack(pos); N=np.vstack(nr); I=np.concatenate(ix).astype(np.uint32); dcb.write(D/"mesh.bin",{"in":[XMIN,ZMIN,1/W,1/H],"out":[XMIN-EX,ZMIN-EX,1/(W+2*EX),1/(H+2*EX)]},dict(pos=P.astype(np.float32),nrm=(np.c_[np.round(N*127),np.zeros(len(N))].astype(np.int8),True),tile=np.vstack(tl).astype(np.uint8),idx=I)); print("mesh tris",len(I)//3,"verts",len(P),(D/"mesh.bin").stat().st_size)
def nav():
    """4 m deck-height grid so far traffic stays on bridges before the near tile loads"""
    T=np.load(C/"Ht.npy",mmap_mode="r")[2::4,2::4]; K=np.load(C/"m_deck.npy",mmap_mode="r")[2::4,2::4]; A=np.where(K,np.round(T*100),-32768).astype(np.int16); dcb.write(OUT/"nav"/"decks.bin",dict(w=A.shape[1],h=A.shape[0],step=4,scale=.01),dict(y=A.ravel()),9); print("nav",A.shape,(OUT/"nav"/"decks.bin").stat().st_size)
if __name__=="__main__" and "nav" in sys.argv: nav()
elif __name__=="__main__": nav(); inner(); w=outer(); mesh(*w)
