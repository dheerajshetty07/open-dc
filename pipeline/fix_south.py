"""Corrections read off the 2025 city aerial, put into ANY finished copy of the public files (the raw city data is not needed). Run it again after ground.py, buildings.py, facades.py, trees.py, waterdepth.py or minimap.py; a second run changes nothing.
1 Lansburgh Park: three concrete canopies stood 13 to 18 m high because the laser surface caught the trees above them. Their shadows give a roof about 3.7 m up. Ids stay.
2 Owen Park pond, Kelly Park tennis court, East Potomac outdoor pool: gone. The first two are building sites (a deck over the pit and bare soil round it), the third is bare soil.
run: .venv/bin/python pipeline/fix_south.py"""
import json,numpy as np,shapely,triangle
from PIL import Image
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
from shapely.geometry import Polygon,box
import dcb,facade_spec
from config import ROOT,OUT,TILE
UI=ROOT/"public"/"ui"/"map"; Q=240.
CANOPY,ROOF=(10598,17603,18522),3.7 # metres above the lowest corner
SPEC=dict(wall="#cfccc4",wallMat="concrete",trim="#cfccc4",trimMat="concrete",window="none",winW=0,winH=0,ground="plain",cornice="none",corniceH=.2,groundH=.05,floor=3.45,rearBrick=False,lit=0,blinds=0) # no openings: the shader puts a door in every ground floor (so that is 5 cm) and windows in rear walls (so they are 0 wide)
CONCRETE,SOIL=6,39 # materials of ground.py
# name: parts painted first to last (kind, tint, corner), corners x,z in metres; "deck" also takes out the trees that stood there
SITES=dict(
 owen=[("soil",(168,146,114),[(-854,-528),(-851,-527),(-840.8,-518),(-830,-510.6),(-789.8,-483),(-790.6,-475.6),(-813,-463.5),(-841,-459.3),(-854,-459.8)]),
  ("deck",(58,60,64),[(-854,-511),(-833,-511),(-823.5,-504),(-823.5,-469.5),(-854,-469.5)]),
  ("deck",(150,149,147),[(-823.5,-498),(-816,-497),(-808,-490),(-808,-474.5),(-813,-469.5),(-823.5,-469.5)])],
 kelly=[("soil",(168,146,114),[(-981.2,-579),(-930,-580),(-900,-559.8),(-882,-547.4),(-882,-543),(-884,-531),(-981.2,-531)]),
  ("deck",(126,123,117),[(-979,-576),(-930,-576),(-929.3,-558.5),(-904,-558.5),(-882,-543),(-884,-531),(-979,-531)])],
 pool=[("soil",(176,152,116),[(662.5,1606),(668.5,1601.5),(690,1625),(700,1617),(711.5,1625),(714.6,1655),(713.6,1664.8),(701,1667.3),(686,1675.5),(674.5,1677.5),(665,1666),(655.5,1651),(643.3,1631.3),(650,1621.5)])])
MAT=dict(soil=SOIL,deck=CONCRETE,asphalt=14,grass=17,pave=35,bank=28,slab=15,turf=40,wood=20)
MAP=dict(soil=(232,220,174),deck=(230,220,200),asphalt=(246,241,230),grass=(204,214,168),pave=(243,236,220),slab=(243,236,220),wood=(243,236,220),turf=(188,205,150)) # sand, plaza, lot, grass, walk and field of minimap.py
FAR=dict(grass=(101,108,65)) # grass has no tint of its own in the tiles: its colour in the far picture
def save(p,m,b,h,level=6): dcb.write(p,m,{k:(v,True) if h[k].get("norm") else v for k,v in b.items()},level)
def head(p):
    import gzip; r=p.read_bytes(); r=gzip.decompress(r) if r[:2]==b"\x1f\x8b" else r; n=int.from_bytes(r[4:8],"little"); return json.loads(r[8:8+n])["bufs"]
def canopies():
    for f in("bld/7_4","bldfar/1_1"):
        p=OUT/f"{f}.bin"; m,b=dcb.read(p); b={k:v.copy() for k,v in b.items()}; s=m["scale"]; y=b["pos"][:,1]; n=0
        for i in CANOPY:
            q=b["bid"][:,0]==i; a,t=int(y[q].min()),int(y[q].max()); d=(t-a)-round(ROOF/s)
            if d*s<.5: continue
            up=q&(y>a+1/s); w=q&(b["kind"][:,0]==0); e=round(d*s*64); v=b["wuv"]; v[w&(v[:,1]>64),1]-=e; g=b["wdim"]; g[w&(g[:,1]>64),1]-=e; c=q&~w&(g[:,1]>64); g[c,1]-=e; c=q&~w&(v[:,1]>e); v[c,1]-=e; y[up]-=d; n+=1
        if n: save(p,m,b,head(p))
        print(f,n,"canopies lowered")
    p=OUT/"bldseg/7_4.bin"; m,b=dcb.read(p); x=b["seg"]*m["scale"]+[m["x0"],m["z0"]]*2; t=b["top"].copy(); q=(x[:,0]>1984)&(x[:,0]<2001)&(x[:,1]>1227.5)&(x[:,1]<1283.5)&((t[:,1]-t[:,0])*m["yscale"]>10)
    if q.any(): t[q,1]=t[q,0]+round(ROOF/m["yscale"]); save(p,m,dict(b,top=t),head(p))
    print("bldseg",int(q.sum()),"walls lowered"); p=OUT/"bldrec.bin"; m,b=dcb.read(p); r=b["rec"].copy(); R=r.reshape(-1,32)
    for i in CANOPY: R[i]=facade_spec.encode(SPEC,i*37)
    if (r!=b["rec"]).any(): save(p,m,dict(b,rec=r),head(p)); print("bldrec: 3 records")
def polys(g): return [p for p in shapely.get_parts(g) if p.geom_type=="Polygon" and p.area>1e-7]
def cap(g):
    """triangles of a polygon without holes or with, no points added"""
    r=[g.exterior,*g.interiors]; P=[];S=[];H=[Polygon(k).representative_point().coords[0] for k in g.interiors]
    for k in r: c=np.array(k.coords)[:-1]; n=len(c); o=sum(map(len,P)); P.append(c); S.append(np.c_[np.arange(n),np.roll(np.arange(n),-1)]+o)
    t=triangle.triangulate(dict(vertices=np.vstack(P),segments=np.vstack(S),**(dict(holes=H) if H else {})),"pYYQ"); return t["vertices"],t["triangles"]
def cut(d,R,ox,oz):
    """triangles of one mesh without what lies in R; and the points on the border of R"""
    P,I=d["pos"].astype(float),d["idx"].reshape(-1,3).astype(int); X=P[:,[0,2]]/Q+[ox,oz]; T=X[I]; shapely.prepare(R); hit=shapely.intersects(shapely.polygons(np.concatenate([T,T[:,:1]],1)),R)
    A=(T[:,1,0]-T[:,0,0])*(T[:,2,1]-T[:,0,1])-(T[:,1,1]-T[:,0,1])*(T[:,2,0]-T[:,0,0]); keep=[I[~hit]]; new=[];edge=[]; n=len(P)
    def put(tri,W):
        nonlocal n
        k=len(W); a=I[tri]; o=[]
        for c in("pos","nrm","col"):
            v=d[c][a].astype(float); w=np.asarray(W)@v; w=np.round(w); w[:,3:]=v[0,3:] if c!="col" else w[:,3:]
            if c=="pos": w[:,3]=v[0,3]
            o.append(w)
        new.append(o); n+=k; return n-k
    def steep(tri,W,l=0): # kerb faces: halve them until each piece is inside or outside
        x=W@T[tri]; e=[np.hypot(*(x[j]-x[(j+1)%3])) for j in range(3)]; j=int(np.argmax(e)); ins=shapely.contains_xy(R,x.mean(0)[0],x.mean(0)[1])
        if e[j]<.12 or not shapely.intersects(R.boundary,shapely.linestrings(x[[j,(j+1)%3]])) or l>14:
            if not ins: o=put(tri,W); keep.append(np.array([[o,o+1,o+2]]))
            return
        M=(W[j]+W[(j+1)%3])/2; k=(j+2)%3; steep(tri,np.array([W[j],M,W[k]]),l+1); steep(tri,np.array([M,W[(j+1)%3],W[k]]),l+1)
    for t in np.flatnonzero(hit):
        if abs(A[t])<1e-4: steep(t,np.eye(3)); continue
        a=T[t]; D=np.array([a[1]-a[0],a[2]-a[0]]).T
        for g in polys(Polygon(a).difference(R)):
            V,F=cap(shapely.remove_repeated_points(g,1e-6)); uv=np.linalg.solve(D,(V-a[0]).T).T; W=np.c_[1-uv.sum(1),uv]; o=put(t,W); s=np.sign((V[F[:,1],0]-V[F[:,0],0])*(V[F[:,2],1]-V[F[:,0],1])-(V[F[:,1],1]-V[F[:,0],1])*(V[F[:,2],0]-V[F[:,0],0])); F=np.where((s==np.sign(A[t]))[:,None],F,F[:,[0,2,1]]); keep.append(F+o)
            on=shapely.distance(shapely.points(V),R.boundary)<1e-5; edge.append(np.c_[V[on],(W@P[I[t],1])[on]/Q,np.full(on.sum(),P[I[t,0],3])])
    N=[np.vstack([d[c]]+[o[k].astype(d[c].dtype) for o in new]) for k,c in enumerate(("pos","nrm","col"))]; return N,np.vstack(keep),np.vstack(edge) if edge else np.zeros((0,4))
def tiles_of(R): x0,z0,x1,z1=R.bounds; return [(i,j) for i in range(int(x0//TILE),int(x1//TILE)+1) for j in range(int(z0//TILE),int(z1//TILE)+1)]
def ground(S=SITES,keep=False,low=False):
    """keep: the new surface follows the heights the old one had; low: of two heights at one place the lower one, walls and kerbs do not count, and the paint stays (under a bridge). Without it the heights run straight from rim to rim (over a former pond or pool). "lines" parts only take painted lines away"""
    for name,all_ in S.items():
        parts=[q for q in all_ if q[0]!="lines"]; off=shapely.unary_union([Polygon(c) for _,_,c in all_])
        R=shapely.unary_union([Polygon(c) for _,_,c in parts]); ts=tiles_of(R); L={}
        for t in ts: p=OUT/f"ground/{t[0]}_{t[1]}.bin"; L[t]=(p,*dcb.read(p))
        done=[name in m.get("fixed",[]) for _,m,_ in L.values()]
        if all(done): print(name,"is already done"); continue
        assert not any(done),f"{name}: only one of its tiles has been made again; run ground.py for {ts}"
        C={t:cut(b,R,m["x"],m["z"]) for t,(p,m,b) in L.items()}; E=np.vstack([c[2] for c in C.values()]); wall=lambda w:low&np.isin(w.astype(int)&63,(3,6)); E=E[~wall(E[:,3]),:3]; sg=1 if low else -1; E=E[np.argsort(sg*E[:,2],kind="stable")]; _,k=np.unique(np.round(E[:,:2],3),axis=0,return_index=True); E=E[k]
        if keep:
            for _,m,b in L.values(): v=b["pos"].astype(float); w=np.c_[v[:,0]/Q+m["x"],v[:,2]/Q+m["z"],v[:,1]/Q][~wall(v[:,3])]; w=w[shapely.contains_xy(R.buffer(-.4),w[:,0],w[:,1])]; w=w[np.argsort(sg*w[:,2],kind="stable")]; E=np.vstack([E,w[np.unique(np.round(w[:,:2],1),axis=0,return_index=True)[1]]])
        f=LinearNDInterpolator(E[:,:2],E[:,2]); g=NearestNDInterpolator(E[:,:2],E[:,2]); h=lambda P:np.where(np.isnan(f(P)),g(P),f(P)); out=[]
        for t,(p,m,b) in L.items():
            (pos,nrm,col),idx,e=C[t]; B=box(t[0]*TILE,t[1]*TILE,(t[0]+1)*TILE,(t[1]+1)*TILE); G=R.intersection(B); onb=shapely.distance(shapely.points(E[:,:2]),G.boundary)<1e-3
            V=[];G2=[];n=0
            for g_ in polys(G): # its outline through every point the cut meshes have on it
                r=g_.exterior; q=E[onb][shapely.distance(shapely.points(E[onb][:,:2]),r)<1e-3][:,:2]; s=np.unique(np.round(np.r_[shapely.line_locate_point(r,shapely.points(q)),[r.project(shapely.Point(c)) for c in r.coords[:-1]]],4)); s=s[(s<r.length-1e-3)]; s=s[np.r_[True,np.diff(s)>2e-3]]; c=shapely.get_coordinates(shapely.line_interpolate_point(r,s)); V.append(c); G2.append(np.c_[np.arange(len(c)),np.roll(np.arange(len(c)),-1)]+n); n+=len(c)
            K=shapely.unary_union([Polygon(c).boundary for _,_,c in parts[1:]]).intersection(G.buffer(-.02)) if parts[1:] else shapely.LineString() # seams between the parts
            e=np.array([l.coords[k:k+2] for l in shapely.get_parts(shapely.unary_union(K)) if l.geom_type=="LineString" for k in range(len(l.coords)-1)]).reshape(-1,2)
            if len(e): u,z=np.unique(np.round(e,3),axis=0,return_inverse=True); z=z.reshape(-1,2); V.append(u); G2.append(z[z[:,0]!=z[:,1]]+n)
            T=triangle.triangulate(dict(vertices=np.vstack(V),segments=np.vstack(G2)),"pq15a30YYQ"); v,F=T["vertices"],T["triangles"]; F=F[shapely.contains_xy(G.buffer(1e-3),*v[F].mean(1).T)]; a=v[F]; s=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,1,1]-a[:,0,1])*(a[:,2,0]-a[:,0,0]); F=np.where((s<0)[:,None],F,F[:,[0,2,1]]); y=h(v)
            w=np.c_[v[:,0],y,v[:,1]]; nn=np.cross(w[F[:,1]]-w[F[:,0]],w[F[:,2]]-w[F[:,0]]); N=np.zeros_like(w); [np.add.at(N,F[:,k],nn) for k in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
            who=np.zeros(len(F),int); mid=v[F].mean(1)
            for k,(_,_,c) in enumerate(parts): who[shapely.contains_xy(Polygon(c),*mid.T)]=k
            for k,(kind,tint,_) in enumerate(parts):
                u,z=np.unique(F[who==k],return_inverse=True)
                if not len(u): continue
                idx=np.vstack([idx,z.reshape(-1,3)+len(pos)]); pos=np.vstack([pos,np.c_[np.round((w[u,0]-m["x"])*Q),np.round(w[u,1]*Q),np.round((w[u,2]-m["z"])*Q),np.full(len(u),MAT[kind])].astype(pos.dtype)]); nrm=np.vstack([nrm,np.c_[np.round(N[u]*127),np.zeros(len(u))].astype(nrm.dtype)]); col=np.vstack([col,np.tile([*tint,0],(len(u),1)).astype(col.dtype)])
            u,z=np.unique(idx,return_inverse=True); b=dict(b,pos=pos[u],nrm=nrm[u],col=col[u],idx=z.reshape(-1,1).astype(np.uint16 if len(u)<65536 else np.uint32)) # vertices no triangle uses go
            if "midx" in b and not low: M=b["midx"].reshape(-1,3); c=b["mpos"][M][:,:,[0,2]].mean(1)/Q+[m["x"],m["z"]]; b["midx"]=M[~shapely.contains_xy(off,*c.T)].reshape(-1,1).astype(b["midx"].dtype)
            out.append((p,dict(m,fixed=[*m.get("fixed",[]),name]),b)); print(name,p.name,"new ground",round(G.area),"m2, heights",y.min().round(2),"to",y.max().round(2))
        for p,m,b in out: save(p,m,b,head(p)) # all of a site or nothing
def raster(R,x0,z0,s,w,h):
    """pixels (size s metres) whose middle lies in R: rows, columns"""
    a,b,c,d=R.bounds; i=np.arange(max(0,int((a-x0)/s)),min(w,int((c-x0)/s)+1)); j=np.arange(max(0,int((b-z0)/s)),min(h,int((d-z0)/s)+1)); X,Z=np.meshgrid(i,j); k=shapely.contains_xy(R,x0+(X+.5)*s,z0+(Z+.5)*s); return Z[k],X[k]
def pictures(S=SITES):
    n=0; S={k:[q for q in v if q[0]!="lines"] for k,v in S.items()}
    for parts in S.values():
        for i,j in tiles_of(shapely.unary_union([Polygon(c) for _,_,c in parts])):
            p=UI/f"{i}_{j}.webp"; A=np.array(Image.open(p).convert("RGB")); o=A.copy()
            for kind,_,c in parts: A[raster(Polygon(c),i*TILE,j*TILE,TILE/A.shape[1],A.shape[1],A.shape[0])]=MAP[kind]
            if (A!=o).any(): Image.fromarray(A).save(p,lossless=True,quality=80,method=4); n+=1
    print("corner map tiles",n)
    m,_=dcb.read(OUT/"groundfar/mesh.bin"); r=m["in"] # the two big pictures lose a little each time they are saved, so only when a site is still missing
    for p,q,col in((UI/"all.webp",82,lambda k,t:MAP[k]),(OUT/"groundfar/in.webp",90,lambda k,t:FAR.get(k,t))): # both cover the same ground
        im=Image.open(p).convert("RGB"); A=np.array(im); x,z=r[:2]; s=1/(r[2]*A.shape[1]); d=0
        for parts in S.values():
            for k,(kind,t,c) in enumerate(parts):
                g=Polygon(c).difference(shapely.unary_union([Polygon(e) for _,_,e in parts[k+1:]]))
                if g.buffer(-3*s).is_empty: continue # too narrow to tell on these pictures
                at=raster(g,x,z,s,A.shape[1],A.shape[0]); core=raster(g.buffer(-2*s),x,z,s,A.shape[1],A.shape[0]); T=np.array(col(kind,t))
                if abs(np.median(A[core],0)-T).max()>9: A[at]=T; d+=1
        if d: Image.fromarray(A).save(p,quality=q,method=6)
        print(p.name,im.size,d,"parts painted")
def water(S=SITES):
    p=OUT/"waterdepth.bin"; m,b=dcb.read(p); d=b["d"].copy(); D=d.reshape(m["h"],m["w"]); R=shapely.union_all([Polygon(c) for q in S.values() for k,_,c in q if k!="lines"]); at=raster(R,m["x"],m["z"],m["s"],m["w"],m["h"]); n=int((D[at]>0).sum())
    if n: D[at]=0; save(p,m,dict(b,d=d),head(p))
    print("wading depth: cells dried",n)
def trees(G=None):
    """takes out the trees in G (default: under the decks and in the pool)"""
    if G is None: G=shapely.union_all([Polygon(c) for q in SITES.values() for k,_,c in q if k=="deck"]+[Polygon(SITES["pool"][0][2]).buffer(-4)])
    p=OUT/"trees/trees.bin"; m,b=dcb.read(p); x=b["pos"][:,0]*.125+m["x0"]; z=b["pos"][:,1]*.125+m["z0"]; bad=shapely.contains_xy(G,x,z)
    for a,c in zip(x[bad],z[bad]): print(" tree out",round(a,1),round(c,1))
    if not bad.any(): print("trees: none to take out"); return
    T=[]; n=0
    for i,j,a,k in m["tiles"]:
        k=int((~bad[a:a+k]).sum())
        if k: T.append([i,j,n,k]); n+=k
    save(p,dict(m,tiles=T,n=n),{k:v[~bad] for k,v in b.items()},head(p)); print("trees out",int(bad.sum()))
if __name__=="__main__": canopies(); ground(); pictures(); water(); trees()
