"""Ground that no longer matches the city, read off the city aerials of 2025 and January 2026 and put into ANY finished copy of the public files, like fix_south.py (whose tools it uses). Run it again after ground.py, trees.py, props.py, roads.py, waterdepth.py, minimap.py or ground_far.py, then parks.py build; a second run changes nothing.
1 J.O. Wilson, Arthur Capper and Brent: old yards, courts and paths are gone, both pictures or the later one show bare soil. Mitchell Park: a lawn, not a court. Sherwood and Meyer: plain asphalt and pavement.
2 Michigan Avenue over North Capitol Street: the laser surface caught the trees at the west end, so the deck stood up to 9 m too high there with a wall across the road, and cars drove on the earth below. New deck, walkway and paint; heights from the city's 2018 and 2022 surface models.
run: .venv/bin/python pipeline/fix_ground.py"""
import json,numpy as np,shapely,shapely.ops,triangle
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
from shapely.geometry import LineString,Polygon,box
import dcb,fix_south as fs
from config import OUT,ROOT
Q=fs.Q
EARTH,PAVE=(126,110,95),(168,161,148)
# J.O. Wilson: site plan in the July 2024 concept design (Perkins Eastman DC for DGS, shown to the Commission of Fine Arts), page 9. Laid over the kerbs of 6th, 7th and K Street and the alley; the finished yard is on no picture yet
def pl(x,y): return round(3270.35+(x-841)*.1607,2),round(-1467.9+(y-634.6)*.1607,2) # pixel of the page (1734 wide) to metres
def rnd(x0,y0,x1,y1,r): # box with round corners, r = left, right
    c=[(x0+r[0],y0+r[0],r[0],180),(x1-r[1],y0+r[1],r[1],270),(x1-r[1],y1-r[1],r[1],0),(x0+r[0],y1-r[0],r[0],90)]
    return [pl(a+q*np.cos(np.radians(w+t)),b+q*np.sin(np.radians(w+t))) for a,b,q,w in c for t in range(0,91,15)]
def bx(x0,y0,x1,y1): return [pl(x0,y0),pl(x1,y0),pl(x1,y1),pl(x0,y1)]
LAWN,ASPH=(0,0,0),(66,67,70)
WILSON=[("slab",PAVE,[(3200.7,-1532.3),(3381,-1532.3),(3381,-1502.3),(3375.8,-1502.3),(3375.8,-1505.5),(3358.3,-1505.5),(3358.3,-1468),(3350,-1468),(3350,-1458),(3328.5,-1458),(3328.5,-1468),(3270.3,-1468),(3270.3,-1488.4),(3200.7,-1488.4)]),
 ("grass",LAWN,[(3200.7,-1532.3),pl(726.3,234),pl(726.3,505.8),(3200.7,-1488.6)]),("asphalt",ASPH,[(3200.7,-1492),pl(421,491),pl(426,472),pl(440,495),pl(460,504),pl(470,506.9),(3200.7,-1488.4)]),
 ("turf",(74,112,52),rnd(435.8,255.7,715.5,494.5,(40,32))),
 ("grass",LAWN,bx(837,237,1019,256)),("wood",(128,112,94),bx(837,256,1019,266.2)),
 ("asphalt",ASPH,[pl(1121,236),pl(1490,236),pl(1490,331),pl(1496,337),(3381,-1515.7),(3381,-1507.9),pl(1366,383.8),pl(1366,343),pl(1121,343)]),
 ("grass",LAWN,[pl(1492,236),(3381,-1532.3),(3381,-1515.7),pl(1497,337),pl(1492,332)]),
 ("grass",LAWN,[pl(x,y) for x,y in((1121,346),(1312.8,346),(1312.8,354.2),(1358.8,354.2),(1358.8,391),(1333.2,391),(1333.2,453),(1236,453),(1236,391),(1121,391))]),
 ("grass",LAWN,[(3328.5,-1468),(3341.4,-1468),(3341.4,-1458),(3328.5,-1458)])]
SITES=dict(
 wilson=WILSON,
 capper=[("soil",EARTH,[(3181.3,1180),(3185,1174),(3191,1170.8),(3197.5,1170.2),(3203,1171.6),(3298,1204),(3306,1207.5),(3308.7,1213),(3303.5,1232),(3301.8,1243),(3303,1272),(3260,1272),(3260,1274),(3216,1274),(3213.5,1299),(3205.5,1299.5),(3202,1303),(3199,1309),(3195,1311.7),(3179.5,1311.7),(3179.5,1266),(3181.5,1262),(3181,1225)])],
 brent=[("soil",EARTH,[(2889.3,506.8),(2911.5,494.2),(2935,483.5),(2950,475.3),(2962,498),(2962.3,569.8),(2889.3,569.8)])],
 mitchell=[("grass",(0,0,0),[(-1266.6,-2772),(-1266.6,-2790),(-1265.5,-2801.5),(-1261.5,-2805),(-1237.8,-2805.2),(-1232.5,-2802.4),(-1229,-2799.4),(-1226.4,-2795.8),(-1226,-2794.6),(-1222.4,-2796),(-1221,-2790),(-1220.6,-2780.5),(-1219.5,-2776),(-1216,-2769.5),(-1212.6,-2763.5),(-1210.4,-2757.5),(-1210,-2750.2),(-1228.5,-2750.2),(-1236.3,-2753),(-1241.5,-2757.2),(-1240.7,-2759.4),(-1242.9,-2761.4),(-1245.2,-2760),(-1249.5,-2764.5),(-1255,-2768.6),(-1260,-2770.6)])],
 sherwood=[("asphalt",(60,64,70),[(3611.7,-1027.6),(3631,-1027.6),(3631.1,-990),(3611.9,-990)]),("lines",0,[(3608,-1024.5),(3635,-1024.5),(3635,-992.8),(3608,-992.8)])],
 meyer=[("pave",PAVE,[(769.4,-3660.1),(785.2,-3660.1),(785.5,-3646.7),(769.7,-3646.7)]),("lines",0,[(768.5,-3659.7),(786.2,-3659.7),(786.2,-3646.9),(768.5,-3646.9)])])
FELLED=[Polygon([(3200.7,-1532.3),(3381,-1532.3),(3381,-1502.3),(3358.3,-1502.3),(3358.3,-1468),(3265,-1468),(3265,-1497),(3200.7,-1497)]),Polygon(SITES["capper"][0][2]),
 Polygon(SITES["brent"][0][2]).buffer(-1.5).difference(box(2941,470,2965,488))] # the January picture still has the conifer and the bare tree at the north corner of Brent
# Michigan Avenue: the three barrier lines of the city's 2023 survey, west to east: north rail, wall between walkway and road, south wall
N=[(1440.7,-4342.8),(1451.7,-4341.9),(1460.6,-4340.8),(1467.5,-4339.7),(1473.5,-4338.5),(1477.8,-4337.6),(1483.2,-4336.2),(1488.6,-4334.6),(1493.2,-4333.1),(1499.4,-4330.7),(1504.2,-4328.6),(1508.3,-4326.8),(1517.6,-4322.1),(1523.7,-4318.6)]
I=[(1440,-4340.5),(1452.7,-4339.8),(1455.5,-4339.5),(1461.6,-4338.7),(1468.5,-4337.6),(1475.7,-4336.2),(1481.6,-4334.7),(1486.5,-4333.3),(1493.7,-4330.8),(1500,-4328.5),(1505.1,-4326.4),(1507.5,-4325.3),(1512.6,-4322.8),(1518.7,-4319.4),(1523.8,-4316.8)]
S=[(1440.9,-4331.4),(1452.2,-4330.3),(1460.8,-4329.4),(1465.3,-4328.7),(1467.9,-4328.1),(1471.1,-4327.6),(1476.8,-4326.3),(1481.2,-4325.2),(1486.6,-4323.5),(1491.4,-4321.8),(1496.8,-4319.7),(1500.9,-4318),(1505.1,-4316),(1508.9,-4314.1),(1514.3,-4311.5),(1524.4,-4305.1)]
# x, road a tenth of the way from I to S, road nine tenths, walkway: metres above sea level, the lower of the 2018 and 2022 laser surfaces where no tree or car is on it
LEVEL=np.array([(1450,52.55,52.27,52.7),(1454,52.79,52.42,53),(1458,53.1,52.57,53.17),(1462,53.22,52.75,53.33),(1466,53.4,52.85,53.55),(1470,53.5,53,53.61),(1474,53.57,53.06,53.67),(1478,53.65,53.15,53.76),(1482,53.75,53.25,53.84),(1486,53.85,53.32,53.92),(1490,53.9,53.42,54),(1494,53.95,53.43,54.02),(1498,54,53.45,54.08),(1502,53.95,53.46,54.09),(1506,53.95,53.5,54.12),(1510,53.93,53.53,54.14),(1514,53.9,53.48,54.05),(1518,53.9,53.38,54.06),(1522,53.87,53.31,54.06)])
JOINT=[[(1463.5,-4339),(1458.6,-4329.6)],[(1470.2,-4337.9),(1465,-4328.2)],[(1505.5,-4326.8),(1500.9,-4317.6)],[(1511,-4324.2),(1506,-4315)]] # where the surface changes: asphalt, pale slab, grey deck, pale slab, asphalt
TOP=[(14,(76,76,78)),(6,(190,176,150)),(14,(100,103,110)),(6,(190,176,150)),(14,(76,76,78))]
DASH=[(1437,-4336.3,1439.6,-4336.1),(1449.1,-4335.5,1451.7,-4335.3),(1463.35,-4333.95,1466.3,-4333.45),(1472.2,-4332.25,1475.3,-4331.6),(1481.1,-4330.1,1484.1,-4329.25),(1489.8,-4327.4,1492.8,-4326.4),(1498.4,-4324.2,1501.3,-4323),(1517.9,-4314.4,1520.3,-4313.1)] # centre line as painted in 2025
UNDER=dict(michigan=[ # what lies below the walkway and the walls: streets and medians of the survey, the rest earth
 ("bank",(128,118,104),[(1452.6,-4342.3),(1460.7,-4341.3),(1467.6,-4340.2),(1477.9,-4338.1),(1488.8,-4335.1),(1499.6,-4331.2),(1508.5,-4327.3),(1519.6,-4321.6),(1518.9,-4318.9),(1512.4,-4322.4),(1505,-4326),(1493.5,-4330.4),(1481.5,-4334.3),(1468.4,-4337.2),(1452.6,-4339.4)]),
 ("bank",(128,118,104),[(1452.6,-4330.7),(1460.9,-4329.8),(1471.2,-4328),(1481.3,-4325.6),(1491.6,-4322.2),(1501.1,-4318.4),(1514.2,-4312),(1513.8,-4311.2),(1500.7,-4317.6),(1491.2,-4321.4),(1481.1,-4324.8),(1471,-4327.2),(1460.7,-4329),(1452.6,-4329.9)]),
 ("slab",(140,136,128),[(1475.6,-4326),(1483.25,-4323.5),(1484.4,-4333),(1484.5,-4334.3),(1483.3,-4336.4),(1482.2,-4335)]),("slab",(140,136,128),[(1492,-4332),(1491.6,-4329.8),(1496.2,-4329),(1497,-4330.4),(1500.8,-4336.2),(1493.8,-4337.8)]),
 ("slab",(140,136,128),[(1464.7,-4327.9),(1467.5,-4327.5),(1476.4,-4339.6),(1473.6,-4340.2)]),
 ("asphalt",(66,67,70),[(1467.5,-4327.5),(1475.6,-4326),(1482.2,-4335),(1483.3,-4336.4),(1483.4,-4340),(1476.6,-4340)]),
 ("asphalt",(66,67,70),[(1484.4,-4333),(1484.5,-4334.3),(1483.3,-4336.4),(1483.4,-4340),(1494.6,-4340),(1492,-4332),(1491.6,-4329.8)]),("asphalt",(66,67,70),[(1483.25,-4323.5),(1498.4,-4317.7),(1499,-4319.4),(1490.5,-4322.7),(1483.4,-4325.7)]),
 ("asphalt",(66,67,70),[(1496.2,-4329),(1503.1,-4326),(1504.4,-4328.1),(1509.2,-4335.5),(1501.6,-4338),(1497,-4330.4)])])
def zat(L,x): a=np.array(L); return np.interp(x,a[:,0],a[:,1])
def level(x,z,walk):
    if walk: return np.interp(x,LEVEL[:,0],LEVEL[:,3])
    t=(z-zat(I,x))/(zat(S,x)-zat(I,x)); a,b=(np.interp(x,LEVEL[:,0],LEVEL[:,k]) for k in(1,2)); return a+(t-.1)/.8*(b-a)
def ribbon(a,b,e0,e1): c=Polygon(list(a.coords)+list(b.coords)[::-1]).buffer(0); return c.intersection(Polygon([*e0,*e1[::-1]]).buffer(0)) # between two lines, from end e0 to end e1
WEST,EAST=[(1451.5,-4327),(1452,-4339.8),(1452.2,-4345)],[(1511.5,-4305.7),(1514.8,-4311.2),(1519.2,-4319.1),(1522.2,-4324.7)]
def road(): return ribbon(LineString(I),LineString(S),WEST,EAST)
def walkway(): return ribbon(LineString(N),LineString(I),WEST,EAST)
class Mesh:
    def __init__(s): s.p,s.n,s.c,s.m,s.i,s.k=[],[],[],[],[],0
    def add(s,p,n,mat,tint,f): p=np.asarray(p,float); s.p.append(p); s.n.append(np.broadcast_to(np.asarray(n,float),p.shape)); s.c.append(np.tile([*tint,0],(len(p),1))); s.m.append(np.full(len(p),mat)); s.i.append(np.asarray(f)+s.k); s.k+=len(p)
    def quad(s,a,b,ya0,ya1,yb0,yb1,n,mat,tint): # upright strips from a to b (n x 2), ya0..ya1 at a
        k=len(a); p=np.empty((k*4,3)); p[0::4]=np.c_[a[:,0],ya1,a[:,1]]; p[1::4]=np.c_[b[:,0],yb1,b[:,1]]; p[2::4]=np.c_[b[:,0],yb0,b[:,1]]; p[3::4]=np.c_[a[:,0],ya0,a[:,1]]; j=np.arange(k)[:,None]*4; f=np.stack([np.hstack([j,j+1,j+2]),np.hstack([j,j+2,j+3])],1).reshape(-1,3); nn=np.repeat(np.c_[n[:,0],np.zeros(k),n[:,1]],4,0); s.face(p,nn,mat,tint,f)
    def face(s,p,n,mat,tint,f): # turn each triangle to its normal
        g=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]); f=np.where(((g*n[f[:,0]]).sum(1)<0)[:,None],f[:,[0,2,1]],f); s.add(p,n,mat,tint,f)
def tri(g,a=4):
    c=shapely.get_coordinates(shapely.segmentize(g.exterior,1.6))[:-1]; k=np.arange(len(c)); t=triangle.triangulate(dict(vertices=c,segments=np.c_[k,np.roll(k,-1)]),f"pq15a{a}YYQ" if a else "pYYQ"); return t["vertices"],t["triangles"]
def split(g):
    out=[]
    for a,b in JOINT: l=LineString([a,b]); q=sorted(fs.polys(shapely.ops.split(g,l)),key=lambda p:p.centroid.x); out.append(q[0]); g=q[1]
    return [*out,g]
def surface(X,y,I,k,G):
    """height of the triangles whose corners are in k, near G; beside them that of the nearest corner"""
    I=I[k[I[:,0]]]; I=I[shapely.intersects(shapely.polygons(X[I]),G)]; T=X[I]; D=(T[:,1]-T[:,0])[:,0]*(T[:,2]-T[:,0])[:,1]-(T[:,1]-T[:,0])[:,1]*(T[:,2]-T[:,0])[:,0]; I,T,D=(q[np.abs(D)>1e-6] for q in(I,T,D)); far=NearestNDInterpolator(X[I.ravel()],y[I.ravel()])
    def f(c):
        o=far(c)
        for n,q in enumerate(c):
            d=q-T[:,0]; u,v=T[:,1]-T[:,0],T[:,2]-T[:,0]; s=(d[:,0]*v[:,1]-d[:,1]*v[:,0])/D; t=(u[:,0]*d[:,1]-u[:,1]*d[:,0])/D; h=np.flatnonzero((s>-1e-3)&(t>-1e-3)&(s+t<1.001))
            if len(h): i=h[0]; a=y[I[i]]; o[n]=a[0]+s[i]*(a[1]-a[0])+t[i]*(a[2]-a[0])
        return o
    return f
def bridge():
    p=OUT/"ground/5_-17.bin"; m,b=dcb.read(p)
    if "deck" in m["fixed"]: print("michigan deck is already done"); return
    h=fs.head(p); o=[m["x"],m["z"]]; P=b["pos"].astype(float)/Q; X=P[:,[0,2]]+o; mat=b["pos"][:,3]&63; R=road(); W=walkway(); F=R.union(W); k=np.isin(mat,(14,15,17,28))&shapely.contains_xy(F.buffer(9),*X.T); below=(LinearNDInterpolator(X[k],P[k,1]),NearestNDInterpolator(X[k],P[k,1]))
    def low(x,z): v=below[0](x,z); return np.where(np.isnan(v),below[1](x,z),v)
    ends={}
    for walk,g,mt in((0,R,14),(1,W,15)): # meet the street at both ends
        c=shapely.get_coordinates(shapely.segmentize(g.exterior,.5)); d=[shapely.distance(shapely.points(c),LineString(e))<.05 for e in(WEST,EAST)]; f=surface(X,P[:,1],b["idx"].reshape(-1,3).astype(int),mat==mt,F.buffer(2)); ends[walk]=[(c[e],f(c[e])+.015-level(*c[e].T,walk)) for e in d]
    def top(x,z,walk):
        y=level(x,z,walk)
        for e,(c,dy) in zip((WEST,EAST),ends[walk]): d=shapely.distance(shapely.points(x,z),LineString(e)); u=np.clip(1-d/6,0,1); y=y+dy[np.linalg.norm(np.c_[x,z][:,None]-c[None],axis=2).argmin(1)]*u*u*(3-2*u)
        return y
    k=np.flatnonzero((mat==28)&shapely.contains_xy(F.buffer(.1),*X.T)); y=np.minimum(P[k,1],top(*X[k].T,0)-.9); print("earth pushed below the deck",int((y<P[k,1]-.01).sum()),"points"); b=dict(b,pos=b["pos"].copy()); b["pos"][k,1]=np.round(y*Q) # at both ends it came through the road
    J=b["idx"].reshape(-1,3).astype(int); q=(mat[J[:,0]]==3)&shapely.contains_xy(F.buffer(.1).intersection(shapely.union_all([LineString(e).buffer(1.6) for e in(WEST,EAST)])),*X[J].mean(1).T); print("kerbs across the road out",int(q.sum()),"triangles"); b["idx"]=J[~q].reshape(-1,1).astype(b["idx"].dtype)
    M=Mesh(); con,cap=(164,158,146),(186,180,168)
    for walk,parts in((0,list(zip(TOP,split(R)))),(1,[((15,(160,154,143)),W)])):
        for (mt,tint),g in parts:
            v,f=tri(g); y=top(*v.T,walk); e=.2; n=np.c_[top(v[:,0]-e,v[:,1],walk)-top(v[:,0]+e,v[:,1],walk),np.full(len(v),2*e),top(v[:,0],v[:,1]-e,walk)-top(v[:,0],v[:,1]+e,walk)]; n/=np.linalg.norm(n,axis=1,keepdims=True); M.face(np.c_[v[:,0],y,v[:,1]],n,mt,tint,f)
            v,f=tri(g,0); y=top(*v.T,walk)-.85; M.face(np.c_[v[:,0],y,v[:,1]],np.tile([0.,-1,0],(len(v),1)),6,(150,145,134),f)
    wall=[]
    for L,walk,t,sg in((N,1,.2,1),(I,0,.28,0),(S,0,.28,-1)): # sg: which side is outside; t thick, .95 above the road or walkway
        c=np.array([q for q in shapely.get_coordinates(shapely.segmentize(LineString(L).intersection(Polygon([*WEST,*EAST[::-1]])),1.6))]); y=top(c[:,0],c[:,1],walk); d=np.gradient(c,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True); u=np.c_[d[:,1],-d[:,0]] # u: north
        a,q=(c,c-u*t*sg) if sg else (c+u*t/2,c-u*t/2); w=u[:-1]*(sg or 1); T=y+.95; lo=y-.85-(.16 if sg else -.85)
        M.quad(a[:-1],a[1:],lo[:-1],T[:-1],lo[1:],T[1:],w,6,cap); M.quad(q[:-1],q[1:],y[:-1]-.02,T[:-1],y[1:]-.02,T[1:],-w,6,cap)
        k=len(c)-1; v=np.empty((k*4,3)); v[0::4]=np.c_[a[:-1,0],T[:-1],a[:-1,1]]; v[1::4]=np.c_[a[1:,0],T[1:],a[1:,1]]; v[2::4]=np.c_[q[1:,0],T[1:],q[1:,1]]; v[3::4]=np.c_[q[:-1,0],T[:-1],q[:-1,1]]; j=np.arange(k)[:,None]*4; M.face(v,np.tile([0.,1,0],(k*4,1)),6,cap,np.stack([np.hstack([j,j+1,j+2]),np.hstack([j,j+2,j+3])],1).reshape(-1,3))
        wall.append(np.c_[c[:-1],c[1:],np.minimum(y[:-1],y[1:])-.8,np.maximum(y[:-1],y[1:])+.95])
    # paint: what belongs to North Capitol Street goes down to it, the centre line and the line along the north side as they are
    v,q=b["mpos"].copy(),b["midx"].reshape(-1,3); Y=v[:,1]/Q; x=v[:,[0,2]]/Q+o; on=(Y>50.5)&shapely.contains_xy(F.buffer(-.1),*x.T); mid=LineString([*[(a,(zat(I,a)+zat(S,a))/2) for a in range(1434,1520,4)],(1525,-4310.8)]); l=x[q]; e=l-np.roll(l,1,1); s=np.linalg.norm(e,axis=2); j=s.argmax(1); r=np.arange(len(q)); e=e[r,j]/np.maximum(s[r,j],1e-9)[:,None]; c=l.mean(1); t=shapely.line_locate_point(mid,shapely.points(c)); g=shapely.get_coordinates(shapely.line_interpolate_point(mid,t+.5))-shapely.get_coordinates(shapely.line_interpolate_point(mid,t-.5)); g/=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    # the dashes the game had, also in scraps, but not the bicycle sign of the street below (x 1470 to 1476)
    dash=((v[q[:,0],3]&63)==31)&(Y[q].min(1)>50.5)&(shapely.distance(shapely.points(c),mid)<1.2)&((np.abs((e*g).sum(1))>.97)|(s.max(1)<.7)&(np.abs(c[:,0]-1472.5)>5))&(t>.6)&(t<mid.length-.6); q=q[~dash]; v[on,1]=np.round((low(*x[on].T)+.02)*Q)
    mp,mi=[v],[q.astype(int)]; k=len(v)
    def paint(a,w,walk=0):
        nonlocal k
        a=shapely.get_coordinates(shapely.segmentize(LineString(a),1.5)); d=np.gradient(a,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True); u=np.c_[-d[:,1],d[:,0]]*w/2; z=np.vstack([a-u,a+u]); y=np.where(shapely.contains_xy(F,*z.T),top(*z.T,walk),low(*z.T))+.012; n=len(a); mp.append(np.c_[np.round((z[:,0]-o[0])*Q),np.round(y*Q),np.round((z[:,1]-o[1])*Q),np.full(2*n,31)].astype(v.dtype)); j=np.arange(n-1)[:,None]; mi.append(np.vstack([np.hstack([j,j+n,j+1]),np.hstack([j+1,j+n,j+n+1])])+k); k+=2*n
    for a in DASH: paint([a[:2],a[2:]],.12)
    edge=np.array([[x,zat(I,x)+.55] for x in np.arange(1463.4,1510.5,1.5)]); paint(edge,.15)
    mpos,midx=np.vstack(mp),np.vstack(mi); f=mpos[midx][:,:,[0,2]].astype(float); f=(f[:,1,0]-f[:,0,0])*(f[:,2,1]-f[:,0,1])-(f[:,1,1]-f[:,0,1])*(f[:,2,0]-f[:,0,0])>0; midx[f]=midx[f][:,[0,2,1]]
    w=b["wall"]; c=(w[:,:2]+w[:,2:4])/2; w=w[~shapely.contains_xy(F.buffer(.4),*c.T)]; w=w.copy(); q=(w[:,5]-w[:,4]>8)&shapely.contains_xy(F.buffer(9),(w[:,0]+w[:,2])/2,(w[:,1]+w[:,3])/2); w[q,5]=w[q,4]+2; pos=np.vstack(M.p)
    b=dict(b,dpos=np.c_[np.round((pos[:,0]-o[0])*Q),np.round(pos[:,1]*Q),np.round((pos[:,2]-o[1])*Q),np.concatenate(M.m)].astype(b["dpos"].dtype),dnrm=np.c_[np.round(np.vstack(M.n)*127),np.zeros(len(pos))].astype(b["dnrm"].dtype),dcol=np.vstack(M.c).astype(b["dcol"].dtype),didx=np.vstack(M.i).reshape(-1,1).astype(b["didx"].dtype),mpos=mpos,mcol=np.vstack([b["mcol"],np.tile([205,204,197,0],(len(mpos)-len(v),1)).astype(b["mcol"].dtype)]),midx=midx.reshape(-1,1).astype(b["midx"].dtype),wall=np.vstack([w,*wall]).astype(np.float32))
    ys=np.r_[b["pos"][:,1],b["dpos"][:,1],b["mpos"][:,1]]/Q; m=dict(m,y0=round(float(ys.min()),2),y1=round(float(ys.max()),2),fixed=[*m["fixed"],"deck"]); fs.save(p,m,b,h); print("michigan deck",len(pos),"vertices, road",top(*np.array(DASH[2:3])[:,:2].T,0).round(2),"dashes out",int(dash.sum()),"paint lowered",int(on.sum()),"walls",len(b["wall"]))
    # the grid for far traffic and the deck in the far ground
    p=OUT/"nav/decks.bin"; m,d=dcb.read(p); a=d["y"].copy().reshape(m["h"],m["w"]); far,_=dcb.read(OUT/"groundfar/mesh.bin"); x0,z0=far["in"][:2]; s=m["step"]; j,i=np.mgrid[0:12,int((1448-x0)/s):int((1524-x0)/s)]; j,i=j.ravel(),i.ravel(); x,z=x0+(i+.5)*s,z0+(j+.5)*s
    for walk,g in((0,R),(1,W)): k=shapely.contains_xy(g,x,z); a[j[k],i[k]]=np.round(top(x[k],z[k],walk)/m["scale"])
    fs.save(p,m,dict(d,y=a.reshape(-1,1).astype(d["y"].dtype)),fs.head(p),9)
    p=OUT/"groundfar/mesh.bin"; m,d=dcb.read(p); v=d["pos"].copy(); k=np.flatnonzero((v[:,1]>51.7)&shapely.contains_xy(R.buffer(.6),v[:,0],v[:,2])); up=k[d["nrm"][k,1]==127]; near=np.linalg.norm(v[k][:,None,[0,2]]-v[up][None][:,:,[0,2]],axis=2).argmin(1); e=(top(v[up,0],v[up,2],0)+.3-v[up,1])[near]; print("far deck",len(k),"points, moved by",e.min().round(2),"to",e.max().round(2)); v[k,1]+=e; fs.save(p,m,dict(d,pos=v),fs.head(p),9) # as in ground_far.py a slab .3 above the road
    # the traffic lanes over the bridge dipped to the earth under it
    p=OUT/"roads.bin"; m,d=dcb.read(p); po=d["po"][:,0].astype(int); lane=np.repeat(np.arange(len(po)-1),np.diff(po)); x,z=(d["org"][lane]+d["pts"]*m["scale"]).T; y=d["y"].copy(); k=np.flatnonzero((np.abs(x-1487)<60)&(z<-4290)); on=k[shapely.contains_xy(R.buffer(.3),x[k],z[k])&(y[k,0]>5030)]; t=np.round(top(x[on],z[on],0)*100); q=np.abs(t-y[on,0])>12; y[on[q],0]=t[q]; fs.save(p,m,dict(d,y=y),fs.head(p),9); print("lane points put on the deck",int(q.sum()),"of",len(on))
def racks():
    """the bicycle racks on the dug up forecourt of J.O. Wilson"""
    p=OUT/"props/13_-6.bin"; m,b=dcb.read(p); x,z=b["p"].T/64+np.array([[13*256],[-6*256]]); k=(b["t"][:,0]==json.loads((ROOT/"src/models/props/types.json").read_text()).index("rack"))&shapely.contains_xy(Polygon(SITES["wilson"][0][2]),x,z)
    if k.any(): fs.save(p,m,{q:v[~k] for q,v in b.items()},fs.head(p),9)
    print("bicycle racks out",int(k.sum()))
if __name__=="__main__": fs.ground(SITES,keep=True); fs.pictures(SITES); fs.water(SITES); fs.trees(shapely.union_all(FELLED)); racks(); fs.ground(UNDER,keep=True,low=True); bridge()
