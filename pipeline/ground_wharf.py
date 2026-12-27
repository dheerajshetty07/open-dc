"""Ground tiles of The Wharf. ground.py takes everything there from the 2023 survey as plain sidewalk, and the terrain model slopes into the channel along the
bulkhead, so the promenade had a grass bank. Here:
 1. land within 10 m of the bulkhead keeps the level of the street behind it, so the promenade is flat up to a vertical wall;
 2. the barges, the old fish pier and the yacht club are over water (landmarks/wh_*.mjs draw them on piles);
 3. paving from the 2025 aerial and photographs: Wharf Street = tree zone, 6 m lane of fan-laid setts, granite plank walk, with flush granite bands between; M Street Landing,
    The Green and the waterfront walk = dark brown pavers; District Square, Pearl Street, 7th Street and the lanes = setts; plank decks at District Pier and The Grove.
run: .venv/bin/python pipeline/ground_wharf.py [i_j ...]   (default all ten tiles). Rerun after any ground.py rebuild of these tiles."""
import sys,time,json,numpy as np,shapely
from shapely.geometry import box,LineString,Polygon,Point
from shapely.strtree import STRtree
import ground,shapely.affinity
from config import *
TILES=["2_3","2_4","3_3","3_4","3_5","4_4","4_5","5_5","4_6","5_6"]
# bulkhead line, north-west to south-east (survey), without the notches of barges and pavilions
E=LineString([(583,854.9),(622.3,900.5),(633.5,920.5),(668.4,948.8),(731.4,1012),(735,1019.7),(742.1,1023),(819,1100.1),(878.4,1160.9),(899.8,1182.7),(983.8,1267.1),(1016.8,1299.1),(1142,1426.2),(1157.4,1442.9),(1177.5,1492.6),(1196.7,1534.1),(1224.8,1600.7),(1262,1688)])
LAND=Polygon([*E.coords,(1330,1688),(1330,1436),(1262,1424),(1230,1405),(1196,1352),(1160,1306),(1118,1268),(1062,1200),(1002,1140),(955,1092),(905,1035),(868,1002),(800,946),(722,905),(640,872),(600,848)])
SEA=E.buffer(75,single_sided=True,cap_style="flat") # left of travel in x,z(south) ... chosen below
def side():
    a=E.buffer(75,single_sided=True,cap_style="flat"); return a if a.contains(Point(800,1150)) else E.buffer(-75,single_sided=True,cap_style="flat")
SETT=("cobble",(74,75,80)); SLAB=("granite",(118,120,124)); BAND=("granite",(152,151,148)); DARK=("paver",(84,72,70)); DECK=("wood",(84,58,46))
CORNER=1405 # Wharf Street's setts end here and the dark pavers begin (z)
def heights(r):
    for n in("Hr","Hb"): r.H[n]=np.array(r.H[n])
    x0,z0,x1,z1=560,840,1300,1700; X,Z=np.meshgrid(np.arange(x0,x1)+.5,np.arange(z0,z1)+.5); P=np.c_[X.ravel(),Z.ravel()]; pt=shapely.points(P); d=shapely.distance(E,pt); near=(d<11.5); land=~shapely.contains_xy(side(),P)
    t=shapely.line_locate_point(E,pt); a=shapely.get_coordinates(shapely.line_interpolate_point(E,t)); H=r.H["Hb"]
    v=P-a; v/=np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-6); v[~land]*=-1
    # street level by distance along the bulkhead: median of the terrain 9 to 14 m inland, smoothed
    T=np.arange(0,E.length,4.); q=shapely.get_coordinates(shapely.line_interpolate_point(E,T)); q2=shapely.get_coordinates(shapely.line_interpolate_point(E,T+.5)); u=q2-q; u/=np.maximum(np.linalg.norm(u,axis=1,keepdims=True),1e-6); nr=np.c_[u[:,1],-u[:,0]]
    if side().contains(Point(*(q[60]+nr[60]*5))): nr=-nr
    S=np.array([[H[int(p[1]+m[1]*o-ZMIN),int(p[0]+m[0]*o-XMIN)] for o in(9,10,11,12,13,14)] for p,m in zip(q,nr)]); s=np.median(S,1); k=np.ones(9)/9; s=np.convolve(np.pad(s,4,mode="edge"),k,"valid"); s=np.maximum(s,1.25)
    y=np.interp(t,T,s); w=np.clip((d-7.5)/4,0,1); iz=(P[:,1]-ZMIN).astype(int); ix=(P[:,0]-XMIN).astype(int)
    for n in("Hr","Hb"):
        G=r.H[n]; o=G[iz,ix]; b=np.where(land&near,y*(1-w)+o*w,np.where(near&(d<2.5),y,o)); G[iz,ix]=b
    r.street=(T,s); return r
def fix(r):
    heights(r); sea=side(); f=[]; W=LAND
    P1=box(560,840,1700,CORNER)
    for g,p,m,c,k,t in r.f:
        if k in("W","S") or not g.intersects(W) or t in("xw","street","inter"): f.append((g,p,m,c,k,t)); continue
        cp=g.representative_point(); big=g.area>4000
        if not big and not W.contains(cp): f.append((g,p,m,c,k,t)); continue
        if big: f.append((g.difference(W),p,m,c,k,t)); g=g.intersection(W)
        if g.is_empty or m in("grass","mulch","flowers") or t=="slab": f.append((g,p,m,c,k,t)); continue
        if t in("drive","alley","lot"): m,c=SETT if cp.y>905 else (m,c)
        elif t in("walk","orth","isl"): m,c=DARK if cp.y>CORNER else SLAB
        f.append((g,p,m,c,k,t))
    r.f=f; A=lambda g,p,mc: r.f.append((g,p,*mc,"G","orth")) if not g.is_empty else None
    E2=LineString([c for c in E.coords if c[0]!=735]); land=lambda a,b:(E2.buffer(b,cap_style="flat").difference(E2.buffer(a,cap_style="flat") if a>0 else Polygon())).difference(sea).intersection(LAND)
    a=box(668,930,1160,CORNER); m1=box(560,840,668,960)
    A(land(4.2,10.4).intersection(a),27,SETT); A(land(0,15.5).intersection(a),29,SLAB)
    for o in(4.2,10.4): A(land(o-.2,o+.22).intersection(a),26,BAND)
    L=E.length
    for t in np.arange(E.project(Point(690,970)),E.project(Point(1120,1404)),24.):
        p,q=E.interpolate(t),E.interpolate(t+1.3); u=np.array([q.x-p.x,q.y-p.y]); n=np.array([u[1],-u[0]]); n=-n if sea.contains(Point(p.x+n[0],p.y+n[1])) else n; A(Polygon([(p.x,p.y),(q.x,q.y),(q.x+n[0]*8,q.y+n[1]*8),(p.x+n[0]*8,p.y+n[1]*8)]).intersection(a).intersection(land(4.2,10.4)),25,SLAB)
    A(land(0,9).intersection(m1),29,("asphalt",(84,84,86)))
    A(land(0,17).intersection(box(1080,CORNER,1300,1602)),29.5,DARK)
    A(Polygon([(821,1101.5),(830.5,1089.5),(838.5,1097),(828.8,1109.5)]),20,DECK); A(Polygon([(1100.8,1359.4),(1106.8,1355.8),(1118.2,1367.8),(1110.4,1376.2)]),20,DECK)
    sea_=sea.intersection(box(575,880,680,985)).union(Polygon([(899.8,1182.7),(890.1,1192.3),(868.5,1170.7),(878.4,1160.9)]).buffer(.4)).union(sea.intersection(box(960,1250,1130,1450)))
    r.f.append((sea_,8,"water",(44,74,79),"W","River"))
    # Benjamin Banneker Park: oval of dark brown pavers with two fans of grey setts under the trees
    el=shapely.affinity.scale(Point(803,863.2).buffer(1,quad_segs=32),33.3,22.5); A(el.union(box(794,838,812,850)).difference(box(700,800,900,839)),7,("paver",(76,66,67))); fan=shapely.affinity.scale(Point(803,863.2).buffer(1,quad_segs=32),29.2,18.6).difference(Point(803,863.6).buffer(12.9)); g=fan.difference(box(798.4,800,807.6,900)); A(g,6,("cobble",(118,114,108)))
    r.t=STRtree([x[0] for x in r.f]); return r
def grid(r):
    """street heights every 4 m for the models: landmarks/_wharf_ground.json"""
    x0,z0,n,m=560,760,200,252; X,Z=np.meshgrid(x0+np.arange(n)*4.,z0+np.arange(m)*4.); P=np.c_[X.ravel(),Z.ravel()]; y=r.raised(P,False); json.dump(dict(x0=x0,z0=z0,s=4,n=n,m=m,y=[int(round(float(v)*100)) for v in y]),open(ROOT/"landmarks"/"_wharf_ground.json","w"),separators=(",",":"))
if __name__=="__main__":
    r=fix(ground.R()); grid(r)
    print([round(float(v),2) for v in r.street[1][::8]])
    for k in sys.argv[1:] or TILES:
        if k=="none": break
        t=time.time(); print(*ground.tile(r,*map(int,k.split("_"))),f"{time.time()-t:.1f}s",flush=True)
