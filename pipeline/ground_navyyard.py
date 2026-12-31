"""The river edge at the Navy Yard. ground.py takes Yards Park from the city's 1 m terrain model as plain sidewalk, so every wall and stair there was a slope and the
boardwalk ran down into the river. Here the built tiles are corrected in place (no raw data needed); the bridge, railings, ledges, canopy and docks are landmarks/ny_*.mjs.
Outlines are measured on the 2025 city aerial (8 cm), levels on the city's lidar surface (0.5 m).
 1. LEVELS: areas with their own height and paving; walls close every step between them and what lies beside them;
 2. PAVING: areas that keep the ground's shape and change only their surface (planks, flagstones, planting);
 3. bridges(): the walking surface of the two footbridges as a deck layer.
run: .venv/bin/python pipeline/ground_navyyard.py [i_j ...]   (default all four tiles). Run it once on tiles fresh from ground.py: a second run changes no height or paving but splits some triangles again."""
import sys,numpy as np,shapely,mapbox_earcut as ec
from shapely.geometry import Polygon,box
from shapely.strtree import STRtree
import dcb
from config import *
LANE_Y=100 # roads.bin heights are in centimetres
TILES=["10_7","11_6","11_7","12_7"]; WATER=.2; W=(2**-4)
MID=dict(limestone=2,granite=3,brick=4,concrete=6,sidewalk=15,paver=16,grass=17,water=19,wood=20,cobble=25,mulch=28)
PLANK=("wood",(112,98,88),"flat"); WALK=("wood",(122,82,66),"up"); PAVE=("sidewalk",(160,154,143),"flat"); PINK=("paver",(150,134,124),"flat"); STONE=("granite",(150,148,142),"flat")
# boardwalk heights along x, east of the canal
BX,BY=[2890,2935,2950,2970,2995,3020,3090,3115,3130,3154],[1.2,1.25,1.5,1.9,2.3,2.6,2.6,2.45,2.3,2.1]
ARC=[(2904.3,1809.4),(2907.3,1820),(2908.6,1825),(2910.3,1830),(2911.3,1834),(2913.3,1838),(2916,1841),(2919,1843),(2920.8,1843.6)] # wall under the bridge landing and the stage plaza
SEAWALL=[(2920.8,1843.6),(2921,1846),(2938.6,1840.3),(2965.3,1840.3),(2966,1835.2),(2993.8,1834.2),(2995.2,1830.6),(3017.4,1831.4),(3018.4,1833),(3074.6,1840.8),(3073.4,1833.4),(3078,1831),(3082,1834),(3090,1841),(3098,1844.5),(3107,1845.6),(3152,1851),(3152.8,1859.2),(3132,1856.5),(3028,1843.2),(3012.4,1845.2),(2967,1853),(2945,1857.3),(2896.6,1865.8),(2894.2,1857.6),(2904.8,1855),(2897.2,1829.8)]
BASIN=Polygon([(2873.2,1775.1),(2882,1775.1),(2894.3,1820.3),(2873.2,1820.3)])
RIM=Polygon([(2882,1775.1),(2883.3,1775.1),(2892.9,1809.3),(2899,1809.3),(2895.5,1820.3),(2894.3,1820.3)])
def steps():
    """the corner stair east of the basin: 16 risers, falling south and west from its top at the north-east"""
    area=Polygon([(2892.9,1809.3),(2904.3,1809.4),(2907.3,1820),(2907.6,1821),(2894.4,1821),(2894.3,1820.3),(2895.5,1820.3)]); q=[]
    for n in range(16):
        a=n*.48+.5; lo=box(2901.6-a,1700,3000,1809.3+a+.48 if n else 1809.3+a+.48); up=box(2901.6-(a-.48),1700,3000,1809.3+a); g=area.intersection(lo).difference(up if n else Polygon()); q.append((g,3.7-.153*(n+1),PAVE))
    q.append((area,1.25,PAVE)); return q
def levels():
    L=[(BASIN,.92,("water",(44,74,79),"flat")),(Polygon([(2872.2,1774.2),(2873.2,1774.2),(2873.2,1820.3),(2872.2,1820.3)]),1.3,STONE)]
    L+=[(box(2861+n*.5,1768,2861.5+n*.5 if n<15 else 2871.4,1773.2),3.7-.15*(n+1),PINK) for n in range(16)]
    L+=[(box(2871.4,1767.8,2883.3,1775.1),3.7,PINK),(box(2860.8,1773.2,2871.4,1773.7),3.75,STONE)]
    L+=[(box(2868.9,1773.7,2872.2,1820.3),1.32,("wood",(122,82,66),"flat")),(RIM,1.1,STONE)]+steps()
    L+=[(Polygon([(2883.3,1775.1),(2883.3,1767.8),(2886,1767.8),(2896,1804),(2904.3,1807),(2904.3,1809.3),(2892.9,1809.3)]),3.7,PAVE)]
    L+=[(box(2868.9,1820.3,2897.2,1829.8),1.25,("wood",(122,82,66),"flat"))]
    L+=[(Polygon([*ARC,(2925,1840),(2921,1836),(2916,1828),(2912,1818),(2908,1809.4)]),"edge",None)]
    L+=[(Polygon([(2873,1829.8),(2897.2,1829.8),(2904.8,1855),(2894.2,1857.6),(2896.6,1865.8),(2945,1857.3),(2967,1853),(3012.4,1845.2),(3028,1843.2),(3132,1856.5),(3152.8,1859.2),(3153.4,1864),(3131,1862),(3028,1849),(3013,1851),(2968,1859),(2897,1872),(2873,1872),(2873,1863.8)]),WATER,("water",(44,74,79),"flat"))]
    # the last planks before the riverwalk bridge: level across, from the ground's own height to the bridge's
    L+=[(Polygon([(2636,1937.9),(2654.4,1928.8),(2656.8,1934.8),(2646,1942),(2638.4,1945.9)]),"bank",PLANK)]
    # stair area below the bridge belongs to the boardwalk
    L+=[(Polygon([*ARC[1:],*SEAWALL[1:]]),"walk",PLANK)]; return L
def paving():
    S=[(2557.6,1983.6),(2561.2,1977),(2603,1955.5),(2604.5,1953.8),(2654.6,1928.6),(2657,1935),(2646,1942),(2624,1953.5),(2596,1966.5),(2562,1984)]
    G=Polygon([(2858.2,1833.6),(2872.4,1833.6),(2872.4,1863.6),(2852,1868.6),(2832,1874),(2831,1870),(2846,1866.2),(2857,1862),(2858,1840)])
    F=Polygon([(2860.2,1833.6),(2864,1833.6),(2863.8,1839),(2862.4,1842),(2861.8,1854),(2861,1860),(2856,1864),(2846,1867.6),(2834,1870.6),(2831,1868),(2846,1864.4),(2855,1861.6),(2857.6,1856),(2857.6,1849),(2859.4,1842)])
    return [(Polygon(S),PLANK),(F,("cobble",(168,164,150),"flat")),(G,("mulch",(88,70,58),"flat"))]
# walking lines of the two footbridges, [x, z, height], and half their width: the same numbers as landmarks/ny_yards.mjs (top, half) and landmarks/ny_riverwalk.mjs (BANK, LINE)
RINGS=([2855.3,2858,2868,2880,2893,2906,2917,2922.5],[3.56,3.62,4.2,4.38,4.55,4.6,4.2,4.14])
RIVER=[(2648.6,1935.2,1.74),(2655.8,1931.6,1.92),(2669,1925,2.3),(2684,1917.4,2.85),(2700,1909.3,3.45),(2716,1901.2,3.95),(2732,1893.1,4.35),(2748,1885,4.8),(2764,1880.6,5.05),(2780,1876.2,5.15),(2796,1871.8,5.1),(2808,1868.5,4.7),(2818,1865.7,4.1),(2826.4,1863.6,3.68)]
def bridges(x0,x1):
    """walking surface of the footbridges between x0 and x1 as a deck layer, 4 cm under the modelled planks: people and bicycles take their height from it"""
    a=np.linspace(2857.2,2920.4,33); L=[(np.c_[a,np.full(33,1826.8),np.interp(a,*RINGS)],1.75+.75*np.abs((a-2888.9)/33.6)**1.7,"concrete",(207,198,178)),(np.array(RIVER,float),np.full(len(RIVER),2.9),"wood",(117,102,92))]; P,Y,M,C=[],[],[],[]
    for q,w,mat,col in L:
        t=np.gradient(q[:,:2],axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); n=np.c_[-t[:,1],t[:,0]]; l,r=[np.c_[q[:,:2]+s*n*w[:,None],q[:,2]-.04] for s in(-1,1)]
        for i in range(len(q)-1):
            for T in([l[i],r[i],r[i+1]],[l[i],r[i+1],l[i+1]]):
                T=np.array(T); g=Polygon(T[:,:2]).intersection(box(x0,-1e4,x1,1e4))
                for g_ in parts(g):
                    c=cut(g_,1e4)
                    for v in c: P.append(v); Y.append([float(bary(T[:,:2],u)@T[:,2]) for u in v]); M.append(MID[mat]); C.append(col)
    return np.array(P).reshape(-1,3,2),np.array(Y).reshape(-1,3),M,C
def deckbufs(m,x0,x1):
    P,Y,M,C=bridges(x0,x1)
    if not len(P): return {}
    X=np.zeros((len(P)*3,12),int); X[:,0]=np.rint((P[:,:,0].ravel()-m["x"])/m["q"]); X[:,1]=np.rint(Y.ravel()/m["q"]); X[:,2]=np.rint((P[:,:,1].ravel()-m["z"])/m["q"]); X[:,3]=np.repeat(M,3); X[:,5]=127; X[:,8:11]=np.repeat(C,3,0); X[:,11]=np.repeat([128 if k==MID["wood"] else 0 for k in M],3)
    u,i=np.unique(X,axis=0,return_inverse=True); return dict(dpos=u[:,:4].astype(np.int16),dnrm=(u[:,4:8].astype(np.int8),True),dcol=u[:,8:].astype(np.uint8),didx=i.reshape(-1).astype(np.uint16))
def parts(g): return [p for p in getattr(g,"geoms",[g]) if p.geom_type=="Polygon" and p.area>1e-4]
def cut(p,step=8.):
    """triangles of a polygon (up-facing), sides not much longer than step"""
    x0,z0,x1,z1=p.bounds; out=[]
    for a in np.arange(np.floor(x0/step)*step,x1,step):
        for b in np.arange(np.floor(z0/step)*step,z1,step):
            for q in parts(p.intersection(box(a,b,a+step,b+step))):
                rings=[shapely.get_coordinates(r)[:-1] for r in [q.exterior,*q.interiors]]; v=np.vstack(rings); t=ec.triangulate_float64(v,np.cumsum([len(r) for r in rings]).astype(np.uint32)).reshape(-1,3); T=v[t]
                d=(T[:,1,0]-T[:,0,0])*(T[:,2,1]-T[:,0,1])-(T[:,1,1]-T[:,0,1])*(T[:,2,0]-T[:,0,0]); T[d>0]=T[d>0][:,[0,2,1]]; out.append(T[np.abs(d)>1e-5])
    return np.vstack(out) if out else np.empty((0,3,2))
class Mesh:
    """the up-facing triangles of a tile as (n,3,2) plan, heights and attributes"""
    def __init__(s,m,b):
        q=m["q"]; p=b["pos"][b["idx"][:,0]].reshape(-1,3,4).astype(float); s.P=np.stack([p[:,:,0]*q+m["x"],p[:,:,2]*q+m["z"]],2); s.y=p[:,:,1]*q; s.mat=p[:,0,3].astype(int); s.n=b["nrm"][b["idx"][:,0]].reshape(-1,3,4).astype(float); s.c=b["col"][b["idx"][:,0]].reshape(-1,3,4).astype(float)
        a=s.P; s.d=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,1,1]-a[:,0,1])*(a[:,2,0]-a[:,0,0]); s.up=np.abs(s.d)>2e-4
    def take(s,k):
        o=object.__new__(Mesh); [setattr(o,n,getattr(s,n)[k]) for n in("P","y","mat","n","c","d","up")]; return o
    def tree(s): s.k=np.nonzero(s.up)[0]; s.g=shapely.polygons(s.P[s.k]); s.t=STRtree(s.g)
    def at(s,pts):
        """height at points, nan outside"""
        o=np.full(len(pts),np.nan); i,j=s.t.query(shapely.points(pts),predicate="dwithin",distance=.004)
        for a,b in zip(i,s.k[j]): w=bary(s.P[b],pts[a]); y=float(w@s.y[b]); o[a]=y if np.isnan(o[a]) else max(o[a],y)
        return o
def bary(T,p):
    (x0,z0),(x1,z1),(x2,z2)=T; d=(x1-x0)*(z2-z0)-(x2-x0)*(z1-z0); u=((p[0]-x0)*(z2-z0)-(x2-x0)*(p[1]-z0))/d; v=((x1-x0)*(p[1]-z0)-(p[0]-x0)*(z1-z0))/d; return np.array([1-u-v,u,v])
def tile(k):
    """correct one tile; returns (meta, arrays, checks)"""
    f=OUT/"ground"/f"{k}.bin"; m,b=dcb.read(f); i,j=map(int,k.split("_")); bx=box(i*TILE,j*TILE,(i+1)*TILE,(j+1)*TILE); M=Mesh(m,b); M.tree(); edge=lambda P:np.where(P[:,0]<2909.5,3.9,4.1)
    # disjoint regions, first come first served
    R=[]; used=Polygon()
    for g,y,s in levels():
        g=shapely.make_valid(g).intersection(bx).difference(used)
        if g.area>.01: R.append((g,y,s)); used=shapely.union(used,g,grid_size=1e-4)
    V=[];tri=[]; n0=0
    def add(P,y,mat,n,c):
        """P (n,3,2), y (n,3), mat (n,), n and c (n,3,4)"""
        nonlocal n0
        q=len(P); X=np.empty((q*3,4)); X[:,0]=(P[:,:,0].ravel()-m["x"])/m["q"]; X[:,1]=y.ravel()/m["q"]; X[:,2]=(P[:,:,1].ravel()-m["z"])/m["q"]; X[:,3]=np.repeat(mat,3); V.append(np.hstack([X,n.reshape(-1,4),c.reshape(-1,4)])); n0+=q*3
    def clip(T,keep,mat=None,col=None):
        """the part of old triangles inside keep"""
        if not len(T.P): return
        G=shapely.polygons(T.P); I=shapely.intersection(G,keep)
        for q,g in enumerate(I):
            if g.is_empty: continue
            for p in parts(g):
                t=cut(p,1e4); w=np.array([[bary(T.P[q],v) for v in a] for a in t])
                if not len(t): continue
                w=np.clip(w,0,1); w/=w.sum(2,keepdims=True); c=w@T.c[q]; mt=T.mat[q]
                if mat is not None: mt=MID[mat]; c=np.tile([*col,c[0,0,3]],(len(t),3,1))
                add(t,w@T.y[q],np.full(len(t),mt),w@T.n[q],c)
    touch=np.zeros(len(M.P),bool); PV=[(shapely.make_valid(g).intersection(bx).difference(used),s) for g,s in paving()]; allr=shapely.union_all([used,*[g for g,_ in PV]]); hit=STRtree(shapely.polygons(M.P)) if len(M.P) else None
    touch[M.k[M.t.query(allr,predicate="intersects")]]=True
    # old walls inside or on the rim of a region go; the rest stay as they are
    mid=shapely.points(M.P.mean(1)); lost=~M.up&shapely.dwithin(mid,used,.03); rest=M.take(~touch&~lost); add(rest.P,rest.y,rest.mat,rest.n,rest.c)
    O=M.take(touch&M.up); free=bx.difference(shapely.union_all([used,*[g for g,_ in PV]])); clip(O,free)
    done=Polygon()
    for g,(mat,col,_) in PV:
        clip(O.take(O.mat!=MID["water"]),g.difference(done),mat,col); clip(O.take(O.mat==MID["water"]),g.difference(done)); done=done.union(g)
    def bank(P): t=np.clip((P[:,0]-2637)/9,0,1); y=M.at(P); return np.where(np.isnan(y),1.74,y*(1-t)+1.74*t)
    # height of a region at points inside it
    def H(q,P): y=R[q][1]; return np.interp(P[:,0],BX,BY) if y=="walk" else edge(P) if y=="edge" else bank(P) if y=="bank" else np.full(len(P),float(y))
    land=shapely.union_all([bx.difference(shapely.union_all(M.g[M.mat[M.k]==MID["water"]])).difference(used) if (M.mat==MID["water"]).any() else bx.difference(used),*[g for g,_,s in R if not s or s[0]!="water"]])
    for q,(g,y,s) in enumerate(R):
        if s is None: # keeps the paving that is there
            for p in parts(g):
                T=O.take(O.mat!=MID["water"]); G=shapely.intersection(shapely.polygons(T.P),p)
                for w_,h in enumerate(G):
                    for a in parts(h): t=cut(a,1e4); add(t,H(q,t.reshape(-1,2)).reshape(-1,3),np.full(len(t),T.mat[w_]),np.tile([0,127,0,0],(len(t),3,1)),np.tile(T.c[w_,0],(len(t),3,1)))
            continue
        for p in parts(g):
            t=cut(p); P=t.reshape(-1,2); n=np.tile([0.,127,0,0],(len(P),1))
            if s[0]=="water": n[:,3]=np.clip(shapely.distance(shapely.points(P),land)*8,0,127)
            add(t,H(q,P).reshape(-1,3),np.full(len(t),MID[s[0]]),n.reshape(-1,3,4),np.tile([*s[1],0 if s[0]=="water" else 128 if s[0]=="wood" else 0],(len(t),3,1)))
    # walls where neighbours differ in height
    tr=STRtree([g for g,_,_ in R]); wall=[]; gap=0
    def side(P):
        y=M.at(P); w=np.zeros(len(P),bool)
        for a,r in zip(*tr.query(shapely.points(P),predicate="intersects")): y[a]=H(r,P[a:a+1])[0]; w[a]=bool(R[r][2]) and R[r][2][0]=="water"
        return y,w
    if R:
        L=shapely.segmentize(shapely.intersection(shapely.unary_union([g.boundary for g,_,_ in R]),bx.buffer(-.01)),1.); S=np.vstack([np.hstack([c[:-1],c[1:]]) for c in map(shapely.get_coordinates,getattr(L,"geoms",[L]))]); S=S[np.hypot(S[:,2]-S[:,0],S[:,3]-S[:,1])>.004]
        a,e=S[:,:2],S[:,2:]; u=(e-a)/np.linalg.norm(e-a,axis=1,keepdims=True); nn=np.c_[-u[:,1],u[:,0]]; ins=np.minimum(np.linalg.norm(e-a,axis=1)*.2,.02)[:,None]*u; o=.012
        Y=[side(p+s_*nn*o) for p in(a+ins,e-ins) for s_ in(1,-1)]; al,ar,bl,br=[y for y,_ in Y]; ok=~np.isnan(al+ar+bl+br); gap=int((~ok).sum())
        for q in np.nonzero(ok&((np.abs(al-ar)>.012)|(np.abs(bl-br)>.012)))[0]:
            left=(al[q]+bl[q])>(ar[q]+br[q]); hi=(al[q],bl[q]) if left else (ar[q],br[q]); lo=(ar[q],br[q]) if left else (al[q],bl[q]); lo=np.minimum(lo,hi); N=-nn[q] if left else nn[q]; A,B=a[q],e[q]; wet=Y[1 if left else 0][1][q]; d=max(hi[0]-lo[0],hi[1]-lo[1]); mat,col=(MID["concrete"],(150,146,136)) if wet and d>.4 else (MID["granite"],(168,165,160))
            c=np.array([[*A,hi[0]],[*B,hi[1]],[*B,lo[1]-.03],[*A,lo[0]-.03]]); T=c[[0,1,2,0,2,3]].reshape(2,3,3); U=np.cross((T[0,1]-T[0,0])[[0,2,1]],(T[0,2]-T[0,0])[[0,2,1]]); T=T[:,::-1] if U[[0,2]]@N<0 else T
            nr=np.tile([N[0]*127,0,N[1]*127,0],(2,3,1)); add(T[:,:,:2],T[:,:,2],np.full(2,mat),nr,np.tile([*col,0],(2,3,1)))
            if d>1.1 and not wet: wall.append([*A,*B,lo.min(),max(hi)])
    X=np.rint(np.vstack(V)).astype(int); u,inv=np.unique(X,axis=0,return_inverse=True); inv=inv.reshape(-1,3); inv=inv[(inv[:,0]!=inv[:,1])&(inv[:,1]!=inv[:,2])&(inv[:,0]!=inv[:,2])]
    out=dict(b); out["pos"]=np.clip(u[:,:4],-32767,32767).astype(np.int16); out["nrm"]=(np.clip(u[:,4:8],-127,127).astype(np.int8),True); out["col"]=np.clip(u[:,8:],0,255).astype(np.uint8); out["idx"]=inv.reshape(-1).astype(np.uint16 if len(u)<65536 else np.uint32)
    if "wall" in b: w=b["wall"]; w=w[~shapely.dwithin(shapely.points((w[:,:2]+w[:,2:4])/2),used,.05)]; out["wall"]=np.vstack([w,np.array(wall).reshape(-1,6)]).astype(np.float32)
    out.update(deckbufs(m,i*TILE,(i+1)*TILE) if j==7 else {})
    if "mpos" in b: # painted lines never cross these areas; drop strays
        p=b["mpos"][b["midx"][:,0]].reshape(-1,3,4)[:,:,[0,2]].mean(1)*m["q"]+[m["x"],m["z"]]; ok=~shapely.contains_xy(used,p); out["midx"]=b["midx"].reshape(-1,3)[ok].reshape(-1)
    m["y0"]=round(float(u[:,1].min()*m["q"]),2); m["y1"]=max(m["y1"],round(float(u[:,1].max()*m["q"]),2)); return f,m,out,dict(tris=len(inv),was=len(b["idx"])//3,open_edges=gap)
def lanes(arr,scale):
    """bicycle lanes over the two footbridges: roads.py read their height off the lidar surface, which is the top of the steel rings, not the deck. Returns new heights and the points changed"""
    o=np.repeat(arr["org"],np.diff(arr["po"][:,0].astype(int)),0); P=o+arr["pts"]*scale; y=arr["y"][:,0].copy(); hit=np.zeros(len(y),bool)
    for q in(np.c_[RINGS[0],np.full(len(RINGS[0]),1826.8),RINGS[1]],np.array(RIVER)):
        l=shapely.LineString(q[:,:2]); at=np.r_[0,np.cumsum(np.hypot(*np.diff(q[:,:2],axis=0).T))]; k=np.nonzero(shapely.contains_xy(l.buffer(3.2,cap_style="flat"),P[:,0],P[:,1]))[0]
        y[k]=np.rint(np.interp(shapely.line_locate_point(l,shapely.points(P[k])),at,q[:,2])*LANE_Y); hit[k]=True
    return y[:,None],hit
if __name__=="__main__":
    for k in sys.argv[1:] or TILES: f,m,o,c=tile(k); dcb.write(f,m,o); print(k,c,f.stat().st_size)
    f=OUT/"roads.bin"; m,b=dcb.read(f); y,hit=lanes(b,m["scale"]); moved=int((y!=b["y"]).sum())
    if moved: b["y"]=y; dcb.write(f,m,b,9)
    print("lane points on the footbridges",int(hit.sum()),"moved",moved)
