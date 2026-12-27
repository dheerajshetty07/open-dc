"""Rail lines for src/modules/life.js: centre lines from DC Open Data railroads, heights from terrain and bridge decks -> public/data/life.json
python life.py   (10 s)"""
import json, heapq, numpy as np, rasterio
from collections import defaultdict
from scipy.ndimage import gaussian_filter1d
from config import RAW, OUT, OX, OY, XMIN, ZMIN, loc
from dcb import read
F=json.load(open(RAW/'vec/railroads.json'))['features']; L=[np.array([loc(q[0],q[1]) for q in p]) for f in F for p in f['g'].get('paths',[])]
nodes=[]
def nid(p):
    for i,q in enumerate(nodes):
        if abs(q[0]-p[0])<1.6 and abs(q[1]-p[1])<1.6: return i
    nodes.append(p); return len(nodes)-1
G=defaultdict(list)
for k,a in enumerate(L):
    i,j=nid(a[0]),nid(a[-1]); l=np.hypot(*np.diff(a,axis=0).T).sum(); G[i].append((j,l,k,0)); G[j].append((i,l,k,1))
near=lambda x,z:min(range(len(nodes)),key=lambda i:(nodes[i][0]-x)**2+(nodes[i][1]-z)**2)
def path(a,b):
    a,b=near(*a),near(*b); D={a:0}; P={}; h=[(0,a)]
    while h:
        d,i=heapq.heappop(h)
        if i==b: break
        for j,l,k,r in G[i]:
            if d+l<D.get(j,1e18): D[j]=d+l; P[j]=(i,k,r); heapq.heappush(h,(d+l,j))
    if b not in D: return None
    o=[]; i=b
    while i!=a: q,k,r=P[i]; o.append(L[k][::-1] if r else L[k]); i=q
    return np.vstack(o[::-1])
def resample(p,step):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; k=np.r_[True,np.diff(d)>1e-3]; d=d[k]; p=p[k]; s=np.arange(0,d[-1],step); q=np.c_[np.interp(s,d,p[:,0]),np.interp(s,d,p[:,1])]
    return np.c_[gaussian_filter1d(q[:,0],1.5,mode='nearest'),gaussian_filter1d(q[:,1],1.5,mode='nearest')]
T=rasterio.open(RAW/'ras/dtm.tif'); DTM=T.read(1)
def ras(x,z):
    c,r=~T.transform*(x+OX,OY-z); c=np.clip(c.astype(int),0,DTM.shape[1]-1); r=np.clip(r.astype(int),0,DTM.shape[0]-1); return DTM[r,c]
dm,db=read(OUT/'nav/decks.bin'); dy=np.asarray(db['y']).reshape(dm['h'],dm['w'])
def deck(x,z):
    a=((x-XMIN)/dm['step']).astype(int); b=((z-ZMIN)/dm['step']).astype(int); ok=(a>=0)&(b>=0)&(a<dm['w'])&(b<dm['h']); v=np.where(ok,dy[np.clip(b,0,dm['h']-1),np.clip(a,0,dm['w']-1)],-32768); return np.where(v>-32768,v*dm['scale'],np.nan)
def heights(p,step):
    """the height grid path that stays closest to 'on the ground' or 'on the deck' without ever climbing more than 3 %: under a plaza or inside a truss it keeps going"""
    n=len(p); d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; C=[ras(p[:,0],p[:,1])]
    for o in (0,3,-3): q=p+np.c_[-d[:,1],d[:,0]]*o; C.append(deck(q[:,0],q[:,1]))
    C=np.array(C).T; Y=np.arange(-2,45,.24); E=np.nanmin(np.abs(C[:,:,None]-Y[None,None,:]),axis=1); E=np.minimum(E,2.5); cost=E[0].copy(); B=[]
    for i in range(1,n):
        st=np.stack([np.r_[1e9,cost[:-1]]+.03,cost,np.r_[cost[1:],1e9]+.03]); k=st.argmin(0); B.append(k-1); cost=st.min(0)+E[i]
    j=int(cost.argmin()); y=[0]*n
    for i in range(n-1,-1,-1):
        y[i]=Y[j]
        if i: j=min(len(Y)-1,max(0,j+B[i-1][j]))
    return gaussian_filter1d(np.array(y,float),4,mode='nearest')
R={}
def line(name,a,b,ext0=0,ext1=0,step=8):
    p=path(a,b); assert p is not None,name
    q=resample(p,step)
    y=heights(q,step)
    if ext0: u=q[0]-q[4]; u/=np.linalg.norm(u); q=np.vstack([q[0]+u*np.arange(ext0,0,-step)[:,None],q]); y=np.r_[np.full(len(q)-len(y),y[0]),y]
    if ext1: u=q[-1]-q[-5]; u/=np.linalg.norm(u); q=np.vstack([q,q[-1]+u*np.arange(step,ext1,step)[:,None]]); y=np.r_[y,np.full(len(q)-len(y),y[-1])]
    R[name]=[[round(float(v),2) for v in (x,h,z)] for (x,z),h in zip(q,y)]; print(name,len(q),'m',len(q)*step,'y',np.round(y[::25],1))
line('river',(-507,1968),(2402,520),ext0=760)
for q in R['river']:
    if -530<q[0]<-95 and 1375<q[2]<1990: q[1]=round(q[1]+.17,2)
north=(3309,-3224)
for k,a in enumerate([(2622,-946),(2609,-950),(2587,-957)]): line('union%d'%k,a,north,ext1=300)
json.dump({'rail':R},open(OUT/'life.json','w'),separators=(',',':'))

# ---------------------------------------------------------------- the railway itself: ballast, ties, rails, girder bridges, the Long Bridge -> public/data/life_rail.bin
# 256 m chunks. position i16 in 1/64 m from the chunk corner, normal i8, uv i16 (across and along the track, 1/128 m), kind u8: 0 ballast 1 ties 2 rail 3 painted steel 4 stone 5 dark steel, colour u8x3
import shapely
from shapely.geometry import LineString, box
from shapely.ops import unary_union
from dcb import write
CH=256; BUF=defaultdict(lambda:dict(p=[],n=[],u=[],k=[],i=[],c=0))
RUST=(118,62,48); DARK=(62,58,54); STONE=(150,132,108); GREEN=(158,176,146)
def poly(P,kind=3,col=RUST,uv=None,nrm=None):
    """flat convex polygon, counter-clockwise seen from outside"""
    P=np.asarray(P,float); n=nrm if nrm is not None else np.cross(P[1]-P[0],P[2]-P[0]); n=np.asarray(n,float); n=n/(np.linalg.norm(n)+1e-9); c=P.mean(0); key=(int(np.floor(c[0]/CH)),int(np.floor(c[2]/CH))); b=BUF[key]; o=b['c']
    b['p'].append(P-[key[0]*CH,0,key[1]*CH]); b['n'].append(np.tile(n,(len(P),1))); b['u'].append(np.asarray(uv,float) if uv is not None else np.zeros((len(P),2))); b['k'].append(np.tile([kind,*col],(len(P),1))); b['c']+=len(P)
    for i in range(1,len(P)-1): b['i'].append((o,o+i,o+i+1))
def beam(a,b,w,h,kind=3,col=RUST,ends=True):
    """box beam between two points, w across, h high (centred)"""
    a=np.array(a,float); b=np.array(b,float); d=b-a; l=np.linalg.norm(d); d/=l; r=np.cross(d,[0,1,0]); r=np.array([1,0,0]) if np.linalg.norm(r)<.05 else r/np.linalg.norm(r); u=np.cross(r,d); R_,U=r*w/2,u*h/2
    q=[a-R_-U,a+R_-U,a+R_+U,a-R_+U]; e=[x+(b-a) for x in q]
    for i in range(4): j=(i+1)%4; poly([q[i],e[i],e[j],q[j]],kind,col,[[0,0],[l,0],[l,h],[0,h]],nrm=[-U,R_,U,-R_][i])
    if ends: poly(q[::-1],kind,col,nrm=-d); poly(e,kind,col,nrm=d)
class Track:
    def __init__(s,p,y): s.p=p; s.y=y; d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-9; s.r=np.c_[-d[:,1],d[:,0]]; s.d=d; s.s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    def at(s,i,o,h): return np.array([s.p[i,0]+s.r[i,0]*o,s.y[i]+h,s.p[i,1]+s.r[i,1]*o])
main=[np.array(R[k])[:,[0,2]] for k in R]; box_=box(-960,-2640,3350,2640); TR=[]
ML=shapely.unary_union([LineString([loc(q[0],q[1]) for q in p]) for f in json.load(open(RAW/'vec/metrolines.json'))['features'] for p in f['g'].get('paths',[]) if len(p)>1]) # the city file also holds the Metro tracks; src/modules/metro.js draws those
shapely.prepare(ML); skip=0
def add(p,y):
    global skip
    if (shapely.distance(ML,shapely.points(p))<8).mean()>.6: skip+=1; return
    TR.append(Track(p,y))
nodesdeg=defaultdict(int)
for a in L: nodesdeg[nid(a[0])]+=1; nodesdeg[nid(a[-1])]+=1
done=set()
for k,a in enumerate(L): # join pieces into long lines so that heights are found over a useful length
    if k in done: continue
    done.add(k); q=a
    for end in (1,0):
        while True:
            e=nid(q[-1] if end else q[0]); nx=[(j,l,kk,r) for j,l,kk,r in G[e] if kk not in done]
            if nodesdeg[e]!=2 or not nx: break
            j,l,kk,r=nx[0]; done.add(kk); b=L[kk][::-1] if r else L[kk]; q=np.vstack([q,b[1:]]) if end else np.vstack([b[::-1][:-1],q])
    ls=LineString(q)
    if ls.length<14 or not ls.intersects(box_): continue
    for g in getattr(ls.intersection(box_),'geoms',[ls.intersection(box_)]):
        if g.length<14: continue
        c=np.array(g.coords); p=resample(c,4)
        if len(p)>4: add(p,heights(p,4) if len(p)>12 else np.array(ras(p[:,0],p[:,1]),float))
q=np.array(R['river']); ext=q[:96] # beyond the mapped lines in Virginia: two tracks along the extension
for o in (0,4.2): d=np.gradient(ext[:,[0,2]],axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; add(ext[:,[0,2]]+np.c_[-d[:,1],d[:,0]]*o,ext[:,1])
print('metro tracks left out',skip,'tracks',len(TR),'km',round(sum(t.s[-1] for t in TR)/1000,1))
T0=lambda x,z: np.array(ras(np.asarray(x,float),np.asarray(z,float)),float)
spans=[]; strips=[]; river=np.array(R['river']); RL=LineString(river[:,[0,2]]); RS=np.r_[0,np.cumsum(np.hypot(*np.diff(river[:,[0,2]],axis=0).T))]; lb=lambda p: -530<p[0]<-95 and 1375<p[1]<1990
for t in TR:
    g=T0(t.p[:,0],t.p[:,1])
    for i in range(len(t.p)):
        if lb(t.p[i]): t.y[i]=np.interp(RL.project(shapely.Point(t.p[i])),RS,river[:,1])
    up=t.y-g; n=len(t.p); hid=up<-1.4; br=(up>1.3)
    for a in np.flatnonzero(np.diff(np.r_[0,br.astype(int),0])==1): # close short gaps
        pass
    t.br=br
    for i in range(n-1):
        if hid[i] or hid[i+1]: continue
        b=br[i] or br[i+1]; sq=[t.at(i,-1.45,.17),t.at(i+1,-1.45,.17),t.at(i+1,1.45,.17),t.at(i,1.45,.17)]; s0=t.s[i]%128; s1=s0+t.s[i+1]-t.s[i]; poly(sq[::-1],1,(255,255,255),[[1.45,s0],[1.45,s1],[-1.45,s1],[-1.45,s0]],nrm=[0,1,0])
        for o in (-.7525,.7525):
            A=[t.at(i,o-.036,.36),t.at(i+1,o-.036,.36),t.at(i+1,o+.036,.36),t.at(i,o+.036,.36)]; poly(A[::-1],2,(200,200,205),nrm=[0,1,0]); r=[t.r[i,0],0,t.r[i,1]]
            for sd in (-1,1): w=o+.036*sd; Q=[t.at(i,w,.17),t.at(i+1,w,.17),t.at(i+1,w,.36),t.at(i,w,.36)]; poly(Q,2,(96,66,50),nrm=np.array(r)*sd)
        if not b: strips.append(LineString([t.p[i],t.p[i+1]]))
        else: spans.append((t,i))
for t,i in spans: # ballast on the deck; plate girders that stand above it on the outside of the outermost tracks
    p=t.p[i]; col=RUST if lb(p) else GREEN if 150<p[0]<2500 and p[1]>300 else DARK; k=5 if col is DARK else 3; r=np.array([t.r[i,0],0,t.r[i,1]]); s0=t.s[i]%128; s1=s0+t.s[i+1]-t.s[i]; e=[2.2,2.2]
    for q,sd in enumerate((-1,1)):
        if min(np.hypot(*(u.p-(p+t.r[i]*sd*4.4)).T).min() for u in TR if u is not t)<2.6: continue
        e[q]=4.0; o=4.28; lo,hi=-2.0,1.12
        poly([t.at(i,sd*o,hi),t.at(i+1,sd*o,hi),t.at(i+1,sd*o,lo),t.at(i,sd*o,lo)],k,col,[[0,s0],[0,s1],[3.1,s1],[3.1,s0]],nrm=r*sd); poly([t.at(i,sd*(o-.35),hi),t.at(i+1,sd*(o-.35),hi),t.at(i+1,sd*(o-.35),.1),t.at(i,sd*(o-.35),.1)],k,col,[[0,s0],[0,s1],[1,s1],[1,s0]],nrm=-r*sd)
        poly([t.at(i,sd*(o+.12),hi),t.at(i+1,sd*(o+.12),hi),t.at(i+1,sd*(o-.42),hi),t.at(i,sd*(o-.42),hi)],k,col,nrm=[0,1,0]); poly([t.at(i,sd*(o+.12),hi),t.at(i+1,sd*(o+.12),hi),t.at(i+1,sd*(o+.12),hi-.09),t.at(i,sd*(o+.12),hi-.09)],k,col,nrm=r*sd); poly([t.at(i,sd*(o+.12),lo),t.at(i+1,sd*(o+.12),lo),t.at(i+1,sd*(o+.12),lo+.09),t.at(i,sd*(o+.12),lo+.09)],k,col,nrm=r*sd)
    poly([t.at(i,-e[0],.13),t.at(i+1,-e[0],.13),t.at(i+1,e[1],.13),t.at(i,e[1],.13)],0,(255,255,255),nrm=[0,1,0]); poly([t.at(i,-e[0]-.3,-2.0),t.at(i+1,-e[0]-.3,-2.0),t.at(i+1,e[1]+.3,-2.0),t.at(i,e[1]+.3,-2.0)],5,DARK,nrm=[0,-1,0])
# ballast: one area around all tracks that lie on the ground, cut on an 8 m grid, on the terrain
A=unary_union(strips).buffer(3.9,cap_style='flat',join_style='bevel').buffer(3.2,join_style='bevel').buffer(-3.4,join_style='bevel').simplify(.15); print('ballast m2',round(A.area)); shapely.prepare(A)
x0,z0,x1,z1=map(int,A.bounds); S=8
gx=np.arange(x0//S*S,x1+S,S); gz=np.arange(z0//S*S,z1+S,S); X,Z=np.meshgrid(gx,gz); cells=shapely.box(X.ravel(),Z.ravel(),X.ravel()+S,Z.ravel()+S); hit=cells[shapely.intersects(A,cells)]; inside=shapely.contains(A,hit)
for c,i in zip(hit,inside):
    pcs=[c] if i else [g for g in getattr(c.intersection(A),'geoms',[c.intersection(A)]) if g.geom_type=='Polygon' and g.area>.05]
    for g in pcs:
        for tr in ([g] if i else shapely.constrained_delaunay_triangles(g).geoms):
            p=np.array(tr.exterior.coords)[:-1]
            if len(p)==5: p=p[:4]
            y=T0(p[:,0],p[:,1])+.12; P=np.c_[p[:,0],y,p[:,1]]; n=np.cross(P[1]-P[0],P[2]-P[0]); P=P if n[1]>0 else P[::-1]; poly(P,0,(255,255,255))
# the Long Bridge: stone piers with pointed noses, 33 m apart; the old swing span is a through truss with two humps
PIER=[(-478,1945),(-463,1916),(-443,1888),(-425,1861),(-405,1833),(-388,1804),(-370,1770),(-347,1737),(-327,1710),(-310,1683),(-291,1656),(-272,1628),(-254,1601),(-236,1573),(-217,1547),(-199,1518),(-180,1493),(-162,1467),(-143,1442),(-126,1415)]
def frame(s): a=RL.interpolate(s); b=RL.interpolate(s+2); d=np.array([b.x-a.x,b.y-a.y])/2; r=np.array([-d[1],d[0]]); y=np.interp(s,RS,river[:,1]); return np.array([a.x,a.y])+r*2.1,d,r,y
SP=[RL.project(shapely.Point(*p)) for p in PIER]
for k,s in enumerate(SP):
    c,d,r,y=frame(s); big=2.6 if k==6 else 1.5; L2=8.6 if k!=6 else 7.4; top=y-2.15; W=lambda a,b,h: np.array([c[0]+d[0]*a+r[0]*b,h,c[1]+d[1]*a+r[1]*b])
    prev=None
    for h,g in ((-4,.55),(top-.75,0),(top-.75,.3),(top,.3)):
        w,l=big+g,L2+g; ringp=[W(-w,-l+w,h),W(0,-l-.7,h),W(w,-l+w,h),W(w,l-w,h),W(0,l+.7,h),W(-w,l-w,h)]
        if prev is not None:
            for i in range(6):
                j=(i+1)%6; m=(ringp[i]+ringp[j]+prev[i]+prev[j])/4-np.array([c[0],0,c[1]]); m[1]=0; poly([prev[i],prev[j],ringp[j],ringp[i]],4,STONE,[[i*3,prev[i][1]],[i*3+3,prev[i][1]],[i*3+3,h],[i*3,h]],nrm=m)
        prev=ringp
    poly(prev[::-1],4,STONE,nrm=[0,1,0])
s0,s1=SP[5],SP[7]; c0,d,r,y=frame((s0+s1)/2); H=(s1-s0)/2; W=lambda a,b,h: (c0[0]+d[0]*a+r[0]*b,y+h,c0[1]+d[1]*a+r[1]*b); N=6; tw=3.6
def top(k): return [0,6.4,7.4,8.4,9.5,10.8,12.0][k] # height of the top chord from the end post to the tower
for sd in (-1,1): # two trusses
    b=sd*5.5
    beam(W(-H,b,-.4),W(H,b,-.4),.5,.9)
    for m in (-1,1):
        xs=[m*(H-(H-tw)*k/N) for k in range(N+1)]
        for k in range(1,N+1):
            beam(W(xs[k-1],b,top(k-1)),W(xs[k],b,top(k)),.42,.42); beam(W(xs[k],b,0),W(xs[k],b,top(k)),.30,.30)
            if k>1: beam(*( (W(xs[k-1],b,top(k-1)),W(xs[k],b,0)) if k%2 else (W(xs[k-1],b,0),W(xs[k],b,top(k))) ),.26,.26)
    beam(W(-tw,b,top(N)),W(tw,b,top(N)),.42,.5); beam(W(-tw,b,0),W(tw,b,top(N)),.2,.2); beam(W(tw,b,0),W(-tw,b,top(N)),.2,.2)
for m in (-1,1):
    for k in range(1,N+1): x=m*(H-(H-tw)*k/N); beam(W(x,-5.5,top(k)),W(x,5.5,top(k)),.24,.34); 
    for k in range(1,N): a=m*(H-(H-tw)*k/N); e=m*(H-(H-tw)*(k+1)/N); beam(W(a,-5.5,top(k)),W(e,5.5,top(k+1)),.14,.14); beam(W(a,5.5,top(k)),W(e,-5.5,top(k+1)),.14,.14)
    x=m*(H-(H-tw)/N); beam(W(x,-5.5,top(1)-1.1),W(x,5.5,top(1)-1.1),.2,.2); 
beam(W(-tw,0,top(N)+.35),W(tw,0,top(N)+.35),9.8,.18,5,(98,70,60)); beam(W(-2.2,-1,top(N)+1.75),W(2.2,-1,top(N)+1.75),3.6,2.6); beam(W(-2.6,-1,top(N)+3.15),W(2.6,-1,top(N)+3.15),4.3,.2,5,DARK)
Pq=[];Nq=[];Uq=[];Kq=[];Iq=[];M=[]; v=i0=0
for (a,b),q in sorted(BUF.items()):
    p=np.vstack(q['p']); idx=np.array(q['i'],np.int64).ravel(); M.append([a,b,v,len(p),i0,len(idx),round(float(p[:,1].min()),1),round(float(p[:,1].max()),1)]); Pq.append(np.clip(np.round(p*64),-32768,32767)); Nq.append(np.vstack(q['n'])*127); Uq.append(np.vstack(q['u'])*128); Kq.append(np.vstack(q['k'])); Iq.append(idx); v+=len(p); i0+=len(idx)
write(OUT/'life_rail.bin',dict(ch=CH,chunks=M),dict(p=np.vstack(Pq).astype(np.int16),n=np.round(np.vstack(Nq)).astype(np.int8),u=np.clip(np.round(np.vstack(Uq)),-32768,32767).astype(np.int16),k=np.vstack(Kq).astype(np.uint8),i=np.concatenate(Iq).astype(np.uint32)))
print('chunks',len(M),'triangles',i0//3,'KB',(OUT/'life_rail.bin').stat().st_size//1024)
