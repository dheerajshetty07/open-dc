"""Metrobus lines on the 2025 Better Bus Network -> public/data/buses.bin + buses.json
Geometry from DC Open Data buslines, laid on the traffic lane graph (public/data/roads.bin, run roads.py first), turned with arcs a
12.5 m and an 18.6 m bus can drive, pulled in to the kerb at stops. Stops, names, headsigns and every
trip from WMATA's rider pages (bus_times.py, bus_runs.py go, bus_trips.py).
Run: .venv/bin/python pipeline/buses.py [ROUTE ...]   (about 90 s; with route names it only prints diagnostics)"""
import json,math,sys,re,time,heapq
import numpy as np, shapely
from shapely import STRtree
from shapely.geometry import LineString,Point
from scipy.spatial import cKDTree
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
from config import *
import dcb
from roads import esri,gsm,log
import bus_runs,bus_trips
from bus_runs import official
WB,FO,RO,HW=7.24,2.75,2.55,1.30            # 40 ft: wheelbase, front overhang, rear overhang, half width
AWB,AH,AR=5.6,1.95,5.75                      # 60 ft: front section wheelbase, joint behind the middle axle, joint to the rear axle
# bus bays the lane graph does not know, drawn after the city's 2025 aerial (refs/ninth_a.png shows bus 5501 in it): stop: (way out, way in)
BAY={1000886:([(984,-296),(984,-334),(987.8,-350),(987.8,-366),(984.2,-384),(984,-420),(987,-441),(990.5,-454),(996,-461),(1006,-463),(1016,-459.5),(1030,-454.5)],[(1030,-298.5),(1002,-300),(991,-304),(985,-314),(984.2,-332),(987.8,-348),(987.8,-366),(984.2,-384),(984,-424)])}
ART={'D20','D40','D60'}                      # articulated: dated photos of 60 ft buses with these route numbers (5489 D20, 5506 D40, 5511 D60). D4X, D80, D10, D70 were seen with 40 ft buses
def resample(p,step):
    d=np.r_[0,np.cumsum(np.hypot(p[1:,0]-p[:-1,0],p[1:,1]-p[:-1,1]))]; k=np.r_[True,np.diff(d)>1e-6]; p=p[k];d=d[k]; n=max(2,int(round(d[-1]/step))+1); s=np.linspace(0,d[-1],n)
    return np.column_stack([np.interp(s,d,p[:,i]) for i in range(p.shape[1])]),s
def unit(a): a=np.asarray(a,float); return a/max(math.hypot(*a),1e-9)

# ---------------------------------------------------------------- timetable
def garage(B,r):
    """the bus garage that runs most of a route's trips, from the service ids (B_2612-RMK_SH-Weekday-12: SH Shepherd Parkway)"""
    from collections import Counter
    c=Counter()
    for d in(0,1):
        for p in B['routes'][f'{r}|{d}']['pats'].values():
            for k,n in p['trips'].items():
                m=re.search(r'_([A-Z]{2})-',k)
                if m: c[m[1]]+=n
    return c.most_common(1)[0][0] if c else ''
def pack(run,x,ix):
    """trips of one run: hd headsigns; pf profiles [stop, seconds after the first, ...] at the stops WMATA's times were read for;
    tr {day: [seconds since the trip before, profile, headsign, ...]} (first value: seconds after midnight of the service day)"""
    at={v:k for k,v in enumerate(ix)}; hd=[];pf=[];pk={};tr={}
    for day,L in x['tr'].items():
        A=x['_A'][day]; o=[]
        for h,ch in L:
            v=sorted((at[A[j]],t) for j,t in ch.items() if A[j] in at)
            if not v: continue
            if h not in hd: hd.append(h)
            t0=v[0][1]; k=tuple(n for i,t in v for n in(i,t-t0))
            if k not in pk: pk[k]=len(pf); pf.append(list(k))
            o.append((t0,pk[k],hd.index(h)))
        o.sort(); f=[];last=0
        for t,p,h in o: f+=[t-last,p,h]; last=t
        tr[day]=f
    run.update(hd=hd,pf=pf,tr=tr)

# ---------------------------------------------------------------- lane graph
class Lanes:
    def __init__(s):
        m,b=dcb.read(OUT/'roads.bin'); s.b={k:(v[:,0] if v.shape[1]==1 else v) for k,v in b.items()}; b=s.b; s.N=m['lanes'];s.nr=m['roadLanes']; po=b['po'].astype(int); s.po=po
        P=b['org'][np.repeat(np.arange(s.N),np.diff(po))]+b['pts']/64.; s.P=P; s.Y=b['y']/100.
        s.kind=b['kind']; drv=np.flatnonzero(s.kind[:s.nr]==0); s.drv=drv; s.succ=[b['succ'][b['so'][i]:b['so'][i+1]] for i in range(s.N)]
        s.sp={};X=[];T=[];I=[]
        for l in drv:
            q=np.column_stack([P[po[l]:po[l+1]],s.Y[po[l]:po[l+1]]]); r,d=resample(q,3.) if len(q)>1 else (q,np.zeros(1)); s.sp[l]=(r,d); t=np.gradient(r[:,:2],axis=0); t/=np.maximum(np.hypot(*t.T),1e-9)[:,None]; X.append(r[:,:2]);T.append(t);I.append(np.full(len(r),l))
        s.X=np.concatenate(X);s.T=np.concatenate(T);s.I=np.concatenate(I); s.k=cKDTree(s.X); s.first=np.r_[0,np.flatnonzero(np.diff(s.I))+1]; s.off=dict(zip(s.I[s.first],s.first))
        # neighbours to the right and left (same direction, a lane width apart)
        s.right={};s.left={}
        for l in drv:
            r,_=s.sp[l]; o=s.off[l]; n=len(r); t=s.T[o:o+n]; nr=np.column_stack([-t[:,1],t[:,0]])
            for sd,D in((1,s.right),(-1,s.left)):
                d,j=s.k.query(r[:,:2]+nr*sd*3.25,distance_upper_bound=1.75); ok=np.isfinite(d); 
                if not ok.any(): continue
                j=j[ok]; g=(np.abs((s.T[j]*t[ok]).sum(1))>.96)&((s.T[j]*t[ok]).sum(1)>0)&(s.I[j]!=l); c=np.bincount(s.I[j[g]]) if g.any() else []
                if len(c) and c.max()>=.5*n: D[l]=int(np.argmax(c))
    def poly(s,l): return np.column_stack([s.P[s.po[l]:s.po[l+1]],s.Y[s.po[l]:s.po[l+1]]])

def clip(p):
    """longest run of the line inside the map"""
    q,_=resample(p,4.); k=(q[:,0]>XMIN+8)&(q[:,0]<XMAX-8)&(q[:,1]>ZMIN+8)&(q[:,1]<ZMAX-8); runs=[];a=None
    for i,v in enumerate(np.r_[k,False]):
        if v and a is None: a=i
        elif not v and a is not None: runs.append((a,i));a=None
    return [q[a:b] for a,b in runs if b-a>150]

def tidy(n):
    import re
    if n.isupper(): n=n.title().replace('Nw','NW').replace('Ne ','NE ').replace('Sw','SW').replace('Se ','SE ')
    return re.sub(r'\b(\d+)(?:st|nd|rd|th|St|Nd|Rd|Th)\b(?= St| Pl| Av)',r'\1',n).replace('+',' & ')
def match(L,q):
    """cheapest way through the lane graph along polyline q (4 m samples) -> [(lane, progress0, progress1)]"""
    s=np.arange(len(q))*4.; t=np.gradient(q,axis=0); t/=np.maximum(np.hypot(*t.T),1e-9)[:,None]; tot=s[-1]
    near=np.unique(L.I[np.unique(np.concatenate(L.k.query_ball_point(q[::2],17.)).astype(int))]); kq=cKDTree(q); nodes=[];of={}
    for l in near:
        r,_=L.sp[l]; o=L.off[l]; tl=L.T[o:o+len(r)]; cand=kq.query_ball_point(r[:,:2],19.); hit=[]
        for i,c in enumerate(cand):
            c=np.array(c,int)
            if len(c): c=c[(t[c]*tl[i]).sum(1)>.55]
            if not len(c): hit.append([]);continue
            c.sort(); g=np.split(c,np.flatnonzero(np.diff(c)>14)+1); hit.append([(s[x[np.argmin(np.hypot(*(q[x]-r[i,:2]).T))]],np.hypot(*(q[x]-r[i,:2]).T).min()) for x in g])
        # split repeated passes of a looping route into separate nodes
        tr=[]
        for i,h in enumerate(hit):
            for p,d in h:
                for a in tr:
                    if -6<p-a[-1][1]<30 and i>a[-1][0]: a.append((i,p,d));break
                else: tr.append([(i,p,d)])
        ln=max(3.,(len(r)-1)*3.); nl=0; m=l   # the published line runs near the middle of the street: judge a lane by where its innermost neighbour is, so the kerb side is not punished
        while m in L.left and nl<5: m=L.left[m]; nl+=1
        for a in tr:
            if len(a)<.6*len(r): continue
            d=np.maximum(np.array([x[2] for x in a])-3.05*nl,0); c=(np.mean(np.minimum((d/4.5)**2,9))+.35)*ln; c+=(.5*ln if l in L.right else 0)+(1.2*(len(r)-len(a))*3)
            of.setdefault(l,[]).append(len(nodes)); nodes.append((l,a[0][1],a[-1][1],c))
    n=len(nodes); 
    if not n: return None
    dist=np.full(n,1e18);prev=[-1]*n;how=[0]*n;H=[]
    for i,(l,a,b,c) in enumerate(nodes):
        if a<420: dist[i]=c+a*1.5; heapq.heappush(H,(dist[i],i))
    A=np.array([x[1] for x in nodes]);S=np.array([L.sp[x[0]][0][0,:2] for x in nodes]);E=np.array([L.sp[x[0]][0][-1,:2] for x in nodes]);end=(1e18,-1); done=np.zeros(n,bool)
    while H:
        d,i=heapq.heappop(H)
        if done[i]: continue
        done[i]=True; l,a,b,c=nodes[i]
        if b>tot-420: 
            e=d+(tot-b)*1.5
            if e<end[0]: end=(e,i)
        def go(j,cost,h):
            v=d+cost+nodes[j][3]
            if v<dist[j]-1e-6: dist[j]=v;prev[j]=i;how[j]=h;heapq.heappush(H,(v,j))
        for k in L.succ[l]:
            if L.kind[k]!=1: continue
            for m in L.succ[k]:
                for j in of.get(m,[]):
                    if nodes[j][1]>b-22 and nodes[j][1]<b+75: go(j,3+(6 if L.b['turn'][k]==0 and False else 0),k+1)
        for D in(L.right,L.left):   # change lane alongside
            m=D.get(l)
            for j in of.get(m,[]):
                if abs(nodes[j][1]-a)<60 or abs(nodes[j][2]-b)<60: 
                    v=d-c*.55+16+nodes[j][3]*.55+(25 if L.sp[l][1][-1]<22 else 0)
                    if v<dist[j]-1e-6 and v>d-1e9 and not done[j]: dist[j]=max(v,d+.01);prev[j]=i;how[j]=-1;heapq.heappush(H,(dist[j],j))
        # bus-only streets missing from the graph: bridge the gap at a price
        g=np.flatnonzero((A>b+2)&(A<b+650)&(np.hypot(*(S-E[i]).T)<520))
        for j in g: go(j,70+3.*(A[j]-b),-2)
    if end[1]<0: return None
    r=[];i=end[1]
    while i>=0: r.append((nodes[i][0],nodes[i][1],nodes[i][2],how[i]));i=prev[i]
    return r[::-1]

# ---------------------------------------------------------------- driving line
class Turns:
    def __init__(s,road,med): s.r=np.array(road,object);s.t=STRtree(s.r);s.m=np.array(med,object);s.tm=STRtree(s.m);s.cache={};s.bad=[]
    def ground(s,x0,z0,x1,z1):
        b=shapely.box(x0,z0,x1,z1); g=shapely.union_all(s.r[s.t.query(b)]).buffer(.05) if len(s.t.query(b)) else shapely.Polygon(); k=s.tm.query(b)
        if len(k): g=g.difference(shapely.union_all(s.m[k]))
        shapely.prepare(g); return g
def follow(p,wb,ho=None):
    """rear axle positions for a front axle that follows p"""
    r=np.empty_like(p); u=unit(p[1]-p[0]); q=p[0]-u*wb
    for i in range(len(p)):
        d=p[i]-q; n=math.hypot(*d); q=p[i]-d/n*wb; r[i]=q
    return r
def body(p,art):
    """outline points swept by the bus while the front axle runs along p"""
    r=follow(p,AWB if art else WB); u=p-r; u/=np.hypot(*u.T)[:,None]; n=np.column_stack([-u[:,1],u[:,0]]); o=[]
    f=np.linspace(FO,-(WB+RO) if not art else -(AWB+AH),7)
    for sd in(-HW,HW):
        for a in f: o.append(p+u*a+n*sd)
    if art:
        j=r-u*AH; t=follow(j,AR); v=j-t; v/=np.hypot(*v.T)[:,None]; m=np.column_stack([-v[:,1],v[:,0]])
        for sd in(-HW,HW):
            for a in np.linspace(-.4,-(AR+3.1),5): o.append(j+v*a+m*sd)
    return np.array(o)
def arc(A,u,B,v,e1,e2,R,lead):
    """from A heading u to B heading v, entry line shifted e1 to the left, exit line e2 to the left, radius R"""
    nl=lambda d:np.array([d[1],-d[0]]); a=A+nl(u)*e1; b=B+nl(v)*e2; cr=u[0]*v[1]-u[1]*v[0]
    if abs(cr)<.2: return None
    w=b-a; t=(w[0]*v[1]-w[1]*v[0])/cr; I=a+u*t; th=math.acos(max(-1,min(1,float(u@v)))); T=R*math.tan(th/2); p0=I-u*T; p1=I+v*T; sg=1 if cr>0 else -1; c=p0+np.array([-u[1],u[0]])*sg*R
    n=max(4,int(R*th/.8)); f=np.linspace(0,th,n); a0=p0-c; q=np.array([c+np.array([a0[0]*math.cos(x*sg)-a0[1]*math.sin(x*sg),a0[0]*math.sin(x*sg)+a0[1]*math.cos(x*sg)]) for x in f])
    return q,float((p0-a)@u),float((p1-b)@v)
def turn(TT,A,u,B,v,art,la,lb):
    """best swept path between two lane ends. la, lb: how far back and on the lanes run straight enough to shift sideways"""
    k=(round(A[0],1),round(A[1],1),round(B[0],1),round(B[1],1),art)
    if k in TT.cache: return TT.cache[k]
    th=math.degrees(math.atan2(u[0]*v[1]-u[1]*v[0],float(u@v))); right=th>0; g=TT.ground(min(A[0],B[0])-34,min(A[1],B[1])-34,max(A[0],B[0])+34,max(A[1],B[1])+34); best=None
    for e1 in((0,.7,1.4,2.2,3.) if right else (0,-.8,-1.6)):
        for e2 in((0,1.2,2.4,3.6,5.) if right else (0,-1.2,1.2,-2.4)):
            for R in(7.5,9,10.5,12,14,17,21):
                r=arc(A,u,B,v,e1,e2,R,0)
                if r is None: continue
                q,d0,d1=r; s0=d0+0.; s1=-d1
                if d0<-min(la,18)+(9 if e1 else 0) or d1>min(lb,26)-(9 if e2 else 0): continue
                nl=lambda d:np.array([d[1],-d[0]]); f=np.linspace(0,1,14)[:-1]; w=f*f*(3-2*f); back=max(9.,abs(e1)*6.5)
                pre=A+np.outer((d0-back)+back*f,u)+np.outer(w*e1,nl(u)); fw=max(9.,abs(e2)*6.); f2=f[1:]; w2=f2*f2*(3-2*f2); post=B+np.outer(d1+fw*f2,v)+np.outer((1-w2)*e2,nl(v)); lead=A+np.outer(np.arange(-26,d0-back-.5,1.5),u); tail=B+np.outer(np.arange(d1+fw+1,d1+fw+20,1.5),v)
                p=np.vstack([lead,pre,q,post,tail]); p,_=resample(p,.75); p=gsm(p,1.6); o=body(p,art).reshape(-1,2); out=~shapely.contains_xy(g,o[:,0],o[:,1]); n=out.sum()/len(p)
                c=n*60+abs(e1)*.35+abs(e2)*.45+max(0,10.5-R)*.5+max(0,R-14)*.12
                if best is None or c<best[0]: best=(c,p,n,(e1,e2,R),d0-back,d1+fw)
    TT.cache[k]=best
    if best and best[2]>1.2: TT.bad.append((round(best[2],1),A.round(0).tolist(),round(th)))
    return best

def drive(L,TT,path,art,dc):
    """polyline of the front axle (x, z, y, mph) and events"""
    # collapse lane changes: list of (polyline, blend) per lane visited
    seg=[]
    for l,a,b,h in path: seg.append([l,L.poly(l),h])
    out=[];sig=[];path_s=[]   # each out item: ['lane', pts] in order
    i=0
    while i<len(seg):
        l,p,h=seg[i]
        if h==-1 and out:   # change from the previous lane's line to this one
            q=out[-1]['p']; ln=LineString(p[:,:2]); r,_=resample(q,1.5); s0=ln.project(Point(q[0,:2])); r2,_=resample(p,1.5); pr=np.array([ln.project(Point(v)) for v in r[:,:2]]); Ln=ln.length; T=min(42.,.75*Ln); a0=.12*Ln if Ln<70 else 14.; w=np.clip((pr-a0)/T,0,1); w=w*w*(3-2*w)
            t=np.column_stack([np.interp(pr,np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))],p[:,k]) for k in range(3)]); n=r*(1-w)[:,None]+t*w[:,None]; e=p[LineString(p[:,:2]).length>-1]; tail=[v for v in r2 if ln.project(Point(v[:2]))>pr[-1]+1]
            out[-1]=dict(p=np.vstack([n]+([np.array(tail)] if tail else [])),l=l,h=out[-1]['h']); path_s[-1]=(path_s[-1][0],path[i][2])
        else: out.append(dict(p=p,l=l,h=h)); path_s.append((path[i][1],path[i][2]))
        i+=1
    # junctions
    pieces=[];ctl=[]
    ex=[None]*len(out)
    for i in range(len(out)-1):
        a,b=out[i]['p'],out[i+1]['p']; h=out[i+1]['h']; ra,_=resample(a,1.5); rb,_=resample(b,1.5); u=unit(ra[-1,:2]-ra[max(0,len(ra)-4),:2]);v=unit(rb[min(3,len(rb)-1),:2]-rb[0,:2]); th=abs(math.degrees(math.atan2(u[0]*v[1]-u[1]*v[0],float(u@v))))
        ring=(int(L.b['flag'][out[i]['l']])|int(L.b['flag'][out[i+1]['l']]))&4
        if h==-2:   # not in the lane graph: keep to the published line, a little right of it, eased in and out
            s0,s1=path_s[i][1],path_s[i+1][0]; k0,k1=int(s0/4)+4,int(s1/4)-3
            hop=rb[0,:2]-ra[-1,:2]; dist=float(np.hypot(*hop))
            if dist<95 and th<40 and float(unit(hop)@unit(u+v))>.85:   # a junction without a connector: straight from lane to lane
                f=np.linspace(0,1,max(4,int(dist/2)))[:,None]; k=dist*.36; g=((1-f)**3)*ra[-1,:2]+3*((1-f)**2)*f*(ra[-1,:2]+u*k)+3*(1-f)*f*f*(rb[0,:2]-v*k)+f**3*rb[0,:2]; ex[i]=('c',np.column_stack([g,np.linspace(ra[-1,2],rb[0,2],len(g))]))
            elif k1-k0>2:
                g=dc[k0:k1+1]; g,_=resample(g,3.); g=gsm(g,2.5); y=np.linspace(ra[-1,2],rb[0,2],len(g)); t_=np.gradient(g,axis=0); t_/=np.maximum(np.hypot(*t_.T),1e-9)[:,None]; nn=np.column_stack([-t_[:,1],t_[:,0]]); o0=float((ra[-1,:2]-g[0])@nn[0]); o1=float((rb[0,:2]-g[-1])@nn[-1]); f=np.linspace(0,1,len(g)); w=np.clip(o0*(1-f)+o1*f,-6,6); g=g+nn*w[:,None]; ex[i]=('c',np.column_stack([g,y]))
        elif h>0 and (ring or th<=35): ex[i]=('c',L.poly(h-1))
        else:
            la,lb=(LineString(a[:,:2]).length,LineString(b[:,:2]).length); t=turn(TT,ra[-1,:2],u,rb[0,:2],v,art,la+4,lb+4)
            if t: ex[i]=(t,ra[-1],rb[0],u,v)
    P=[];Y=[];V=[];G=[]; mph=L.b['mph']; stops=[]; cut0=0.
    for i,o in enumerate(out):
        p,_=resample(o['p'],1.5); m=float(mph[o['l']]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))]; lo=cut0; hi=s[-1]; t=ex[i] if i<len(ex) else None; cut0=0.; rg=4 if int(L.b['flag'][o['l']])&4 else 0; con=None
        if t and t[0]=='c': con=t[1];t=None
        end=p[-1,:2].copy(); c=int(L.b['ctl'][o['l']])
        if t: hi=s[-1]+min(0,t[0][4])
        k=(s>=lo-1e-6)&(s<=hi+1e-6); q=p[k]
        if len(q): P.append(q[:,:2]);Y.append(q[:,2]);V.append(np.full(len(q),m));G.append(np.full(len(q),rg))
        if c in(1,2): stops.append((end,c,int(L.b['sig'][o['l']]),L.b['brg'][o['l']]/100.))
        if con is not None and len(con)>1: r,_=resample(con,1.5); P.append(r[1:-1,:2]);Y.append(r[1:-1,2]);V.append(np.full(max(0,len(r)-2),m));G.append(np.full(max(0,len(r)-2),4))
        if t:
            tt,Ae,Be,u,v=t; pp=tt[1]; f0=(pp-Ae[:2])@u; f1=(pp-Be[:2])@v; k=(f0>tt[4])|(np.arange(len(pp))>len(pp)//2); k&=(f1<tt[5])|(np.arange(len(pp))<len(pp)//2); g=pp[k]; P.append(g); Y.append(np.linspace(Ae[2],Be[2],len(g)));V.append(np.full(len(g),18.));G.append(np.zeros(len(g))); cut0=max(0.,tt[5]); 
            # a shift longer than the next lane is absorbed by the smoothing below
    P=np.vstack(P);Y=np.concatenate(Y);V=np.concatenate(V);G=np.concatenate(G)
    # drop points that run backwards at the joints
    keep=[0]; 
    for i in range(1,len(P)):
        d=P[i]-P[keep[-1]]
        if math.hypot(*d)<.25: continue
        if len(keep)>1:
            e=P[keep[-1]]-P[keep[-2]]
            if d@e<-.1*math.hypot(*d)*math.hypot(*e): continue
        keep.append(i)
    Q=np.column_stack([P,Y,V,G])[keep]; Q,s=resample(Q,1.); w=np.clip(gsm(Q[:,4],5.)/3,0,1)[:,None]; Q=Q[:,:4]; Q[:,:2]=gsm(Q[:,:2],2.0)*(1-w)+gsm(Q[:,:2],5.5)*w; Q[:,2]=gsm(Q[:,2],4.); return Q,stops

def relax(TT,P,art,it=7):
    """nudge the driving line until the swept body stays on the carriageway"""
    left=0; n=len(P); idx=np.linspace(FO,-(WB+RO) if not art else -(AWB+AH),7); k=np.clip(np.arange(n)[None,:]+np.round(np.tile(idx,2)).astype(int)[:,None],0,n-1)
    if art: k=np.vstack([k,np.clip(np.arange(n)[None,:]-np.round(AWB+AH+np.tile(np.linspace(.4,AR+3.1,5),2)).astype(int)[:,None],0,n-1)])
    G=[(a,min(n,a+130)) for a in range(0,n,130)]; G=[(a,b,TT.ground(P[a:b,0].min()-26,P[a:b,1].min()-26,P[a:b,0].max()+26,P[a:b,1].max()+26)) for a,b in G]
    for t in range(it):
        o=body(P,art); F=np.zeros((n,2));W=np.zeros(n); left=0
        for a,b,g in G:
            if g.is_empty: continue
            q=o[:,a:b].reshape(-1,2); m=~shapely.contains_xy(g,q[:,0],q[:,1]); 
            if not m.any() or m.mean()>.5: continue
            i=np.flatnonzero(m); L_=shapely.shortest_line(shapely.points(q[i]),g); c=shapely.get_coordinates(L_).reshape(-1,2,2); d=c[:,1]-c[:,0]; dl=np.hypot(*d.T); ok=(dl<3.5)&(dl>.01); i=i[ok];d=d[ok]*(1+.12/dl[ok])[:,None]; j=k[:,a:b].reshape(-1)[i]; left+=int((dl[ok]>.12).sum())
            for v,jj in zip(d,j):
                if v@v>F[jj]@F[jj]: F[jj]=v
                W[jj]=1
        if not W.any(): break
        S_=gsm(np.column_stack([F,W]),3.5); f=S_[:,:2]/np.maximum(S_[:,2:],.25); f*=np.clip(S_[:,2:]*3,0,1); P=P+f*.75; P=np.column_stack([gsm(P[:,0],1.2),gsm(P[:,1],1.2)])
    return P,left/ max(1,n)
def kerb(TT,p,n,g):
    """distance from p to the right edge of the carriageway"""
    t=np.arange(.5,9.,.1); q=p+np.outer(t,n); k=~shapely.contains_xy(g,q[:,0],q[:,1]); i=np.flatnonzero(k); return float(t[i[0]]) if len(i) else None

def main(only):
    L=Lanes(); log('lanes',L.nr,'right',len(L.right),'left',len(L.left))
    R=esri('road'); road=[p for d,p in R if d in('Road','Intersection','Hidden Road','Hidden Intersection','Parking Lot','Alley','Paved Drive','Driveway')]; med=[p for d,p in R if d in('Paved Traffic Island','Unpaved Traffic Island','Paved Median Island','Unpaved Median Island','Median Island','Traffic Island')]; log('road kinds',sorted({d for d,_ in R}))
    TT=Turns(road,med)
    B_,S_,con=official(); X_=[x for x in bus_runs.runs() if not only or x['r'] in only]; bus_trips.trips(X_); T_=B_['times']
    stops={};SL=[];runs=[];BP=[];pt0=0;rows=[];skip=[];flags={}; pred={}
    for l in L.drv:
        for k in L.succ[l]:
            if L.kind[k]==1:
                for m in L.succ[k]: pred.setdefault(int(m),[]).append((int(l),int(k)))
    def hd(l,at):
        r,_=L.sp[l]; a,b=(r[0],r[min(2,len(r)-1)]) if at==0 else (r[max(0,len(r)-3)],r[-1]); return unit(b[:2]-a[:2])
    def grow(path,front):
        """a line that starts or ends inside the map drives in from the streets before its first stop and leaves by the ones after its last"""
        got=0.; seen={x[0] for x in path}
        while got<250:
            l=path[0][0] if front else path[-1][0]; c=[]
            for q in(pred.get(int(l),[]) if front else [(int(m),int(k)) for k in L.succ[l] if L.kind[k]==1 for m in L.succ[k]]):
                if q[0] in seen or L.kind[q[0]]!=0: continue
                t=float(hd(q[0],1)@hd(l,0)) if front else float(hd(l,1)@hd(q[0],0)); c.append((t,q))
            c=[v for v in c if v[0]>-.3]
            if not c: break
            m,k=max(c)[1]; seen.add(m); got+=L.sp[m][1][-1]
            if front: path[0]=(path[0][0],path[0][1],path[0][2],k+1); path.insert(0,(m,path[0][1],path[0][1],0))
            else: path.append((m,path[-1][2],path[-1][2],k+1))
        return path
    for x_ in X_:
        ref=x_['r']; q=x_['q']; n_=sum(len(v) for v in x_['tr'].values())
        if not n_: skip.append((ref,x_['d'],sorted(x_['ends']),'no trips'));continue
        # a line that begins or ends half way down a block: run it on straight, so that the block's lane counts as used
        q=np.asarray(q)[:,:2]; q0=0
        if x_['t0']: u_=unit(q[0]-q[min(4,len(q)-1)]); q=np.vstack([q[0]+u_*4*np.arange(18,0,-1)[:,None],q]); q0=18
        if x_['t1']: u_=unit(q[-1]-q[max(-5,-len(q))]); q=np.vstack([q,q[-1]+u_*4*np.arange(1,19)[:,None]])
        for _ in(0,):
            m=match(L,q)
            if m is None: skip.append((ref,x_['d'],'no path',len(q)*4));continue
            m=list(m); base=[v[0] for v in m]
            if x_['t0']: m=grow(m,True)
            if x_['t1']: m=grow(m,False)
            art=ref in ART; Q,ctl=drive(L,TT,m,art,q); q_=q[:,:2]
            for e_,w_ in((0,x_['t0']),(1,x_['t1'])):   # the lane graph has no way to the terminal stop: follow the city's line for the last bit
                xy_=np.asarray(x_['st'][-e_][2],float)
                if not w_ or np.hypot(*(Q[:,:2]-xy_).T).min()<25: continue
                g_=q_[q0-6:] if e_==0 else q_[::-1][12:]; h0_=8
                if x_['st'][-e_][0] in BAY: g_=resample(np.array(BAY[x_['st'][-e_][0]][e_][::1 if e_==0 else -1],float),4.)[0]; h0_=2
                Z=Q if e_==0 else Q[::-1]; dj,ij=cKDTree(Z[:,:2]).query(g_); hit=np.flatnonzero(dj<4.5); hit=hit[(hit>h0_)&(hit<=70)]; hit=hit if len(hit) else np.flatnonzero((dj<12)&(np.arange(len(dj))>h0_))
                if not len(hit) or hit[0]>70: continue
                h_=int(hit[0]); k_=int(ij[h_])+4; pre=np.zeros((h_-1,Q.shape[1])); pre[:,:2]=g_[:h_-1]; pre[:,2:]=Z[k_,2:]; pre[:,3]=np.minimum(pre[:,3],15); y_=L.k.query(pre[:,:2],distance_upper_bound=40)[1]; Z=np.vstack([pre,Z[k_:]]); Q=Z if e_==0 else Z[::-1]; Q=resample(Q,1.)[0]; print('to the terminal by the city line',ref,x_['d'],x_['st'][-e_][1],(h_-1)*4,'m')
            gaps=sum(1 for x in m if x[3]==-2); line=LineString(Q[:,:2]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(Q[:,:2],axis=0).T))]
            # controls: position of the front axle when the bumper is at the line
            C=[];last=0
            for pt,c,sg,brg in ctl:
                w=(s>last-5)&(np.hypot(*(Q[:,:2]-pt).T)<7)
                if not w.any(): continue
                ii=np.flatnonzero(w); ii=ii[s[ii]<s[ii[0]]+30]; j=ii[np.argmin(np.hypot(*(Q[ii,:2]-pt).T))]
                if math.hypot(*(Q[j,:2]-pt))>7: continue
                last=s[j]; C.append((s[j]-FO-.4,c,int(L.b['sigid'][sg]) if sg>=0 else 0,brg))
            # WMATA's stops in WMATA's order, each where its own coordinates say. None is left out
            st=[];last=-50.; dead={i for i in {i for A in x_['_A'].values() for i in A} if not any(A[j]==i for d,A in x_['_A'].items() for _,ch in x_['tr'][d] for j in ch)}; tn=np.gradient(Q[:,:2],axis=0); tn/=np.hypot(*tn.T)[:,None]; nr=np.column_stack([-tn[:,1],tn[:,0]]); far_=[]
            for i_,(sid,nm,xy,m0) in enumerate(x_['st']):
                if i_ in dead: print('not served by this variant',ref,x_['d'],nm); continue
                p0=q[min(len(q)-1,int(round(m0/4))+q0)]; d0=np.hypot(*(Q[:,:2]-p0).T); dd=np.hypot(*(Q[:,:2]-xy).T); ok=(s>last+12)&(d0<60)
                if not ok.any(): ok=s>last+12
                if not ok.any(): skip.append((ref,x_['d'],'stop past the end',nm)); continue
                ii=np.flatnonzero(ok); near=ii[d0[ii]<d0[ii].min()+45]; near=near[near<near[0]+140]; i=int(near[np.argmin(dd[near])]); i=int(np.clip(i,np.searchsorted(s,3.),np.searchsorted(s,s[-1]-2.5)))
                if dd[i]>16: far_.append((nm,round(float(dd[i]))))
                if sid not in stops: stops[sid]=len(SL); SL.append(dict(id=sid,n=tidy(nm),x=round(float(xy[0]),1),z=round(float(xy[1]),1)))
                last=s[i]; st.append([max(1.6,last-1.35),stops[sid],1 if i_==0 and x_['t0'] else 2 if i_==len(x_['st'])-1 and x_['t1'] else 0,i_])
            if far_: print('stop off the line',ref,x_['d'],far_)
            if not st or s[-1]<300: skip.append((ref,x_['d'],'few stops',len(st),round(s[-1])));continue
            # pull in to the kerb
            off=np.zeros(len(Q)); LB=(AWB+AH+AR+2.6) if art else (WB+RO); kmiss=0
            for r in st:
                sp=r[0]; i0,i1=np.searchsorted(s,[sp-LB,sp+2.6]); g=TT.ground(*(Q[i0:i1+1,:2].min(0)-12),*(Q[i0:i1+1,:2].max(0)+12)); ks=[kerb(TT,Q[i,:2],nr[i],g) for i in range(i0,min(i1,len(Q)-1)+1,2)]; ks=[v for v in ks if v is not None]
                if not ks: kmiss+=1;continue
                want=float(np.clip(np.percentile(ks,12)-HW-.32,-.8,4.4)); x=(s-(sp-LB*.72))/max(12.,abs(want)*7.); y=(sp+4.-s)/max(12.,abs(want)*5.5)+1; f=lambda v:(lambda c:c*c*(3-2*c))(np.clip(v,0,1)); w=f(x+1)*f(y); off=np.where(np.abs(w*want)>np.abs(off),w*want,off)
            Q[:,:2]+=nr*off[:,None]; Q,s2=resample(Q,1.); Q[:,:2]=gsm(Q[:,:2],2.2); Q[:,:2],offroad=relax(TT,Q[:,:2],art); scale=lambda v:np.interp(v,s,np.linspace(0,1,len(s)))
            # re-measure along the final line
            ns=np.r_[0,np.cumsum(np.hypot(*np.diff(Q[:,:2],axis=0).T))]; f=ns[-1]/s[-1]; ix=[r[3] for r in st]; st=[[r[0],r[1],r[2]] for r in st]
            def rem(v,xy=None):
                i=int(np.clip(v*f,0,ns[-1])); a0,b0=max(0,i-25),min(len(ns),i+26); x0=[np.interp(v,s,OQ[:,k]) for k in(0,1)]; j=a0+int(np.argmin(np.hypot(*(Q[a0:b0,:2]-x0).T))); return float(ns[j])
            OQ=np.column_stack([line.interpolate(v).coords[0] for v in s]).T; st=[[rem(v),k,ro] for v,k,ro in st]; C=[(rem(v),c,sg,b) for v,c,sg,b in C]
            # the pole: at the front door, just behind the kerb, along the street where WMATA has the stop
            tg=np.gradient(Q[:,:2],axis=0); tg/=np.hypot(*tg.T)[:,None]
            for (v,k,ro),j_ in zip(st,ix):
                sid,nm,xy,_=x_['st'][j_]; i=int(np.clip(np.searchsorted(ns,v+1.35),0,len(Q)-1)); nn=np.array([-tg[i,1],tg[i,0]]); lo=Q[i,:2]+tg[i]*float(np.clip((xy-Q[i,:2])@tg[i],-4,4)); kd=kerb(TT,lo,nn,TT.ground(*(lo-14),*(lo+14))); pos=lo+nn*(kd+.62) if kd and np.hypot(*(lo+nn*(kd+.62)-xy))<16 else xy
                F_=flags.setdefault(sid,dict(id=sid,n=SL[k]['n'],p=[],t=[],r={})); F_['p'].append(pos); F_['t'].append(tg[i]); F_['r'].setdefault(ref,set())
                e_=j_==len(x_['st'])-1 and x_['t1']
                for h_ in ({h for L_ in x_['tr'].values() for h,_ in L_} if not e_ else ()): F_['r'].setdefault(ref,set()).add(h_)
            # speed limit from curvature, then braking backwards
            a1=np.unwrap(np.arctan2(np.gradient(Q[:,1]),np.gradient(Q[:,0]))); kk=np.abs(gsm(np.gradient(a1),1.5)); v=np.minimum(np.minimum(Q[:,3],28)*.447*.98,np.sqrt(1.5/np.maximum(kk,1e-4))); v=np.maximum(v,2.4)
            for i in range(len(v)-2,-1,-1): v[i]=min(v[i],math.sqrt(v[i+1]**2+2*.95))
            # simplify
            w=np.column_stack([Q[:,:2],v*.35]); sm=shapely.get_coordinates(shapely.simplify(LineString(Q[:,:2]),.03)); kt=cKDTree(Q[:,:2]); keep=set(kt.query(sm)[1].tolist())|set(range(0,len(Q),12))|{len(Q)-1}
            keep=np.array(sorted(keep)); add=[]
            for a_,b_ in zip(keep[:-1],keep[1:]):   # speed profile and height corners
                if b_-a_>3:
                    li=np.linspace(0,1,b_-a_+1); er=np.abs(v[a_:b_+1]-(v[a_]*(1-li)+v[b_]*li))
                    if er.max()>.35: add.append(a_+int(er.argmax()))
            keep=np.unique(np.r_[keep,add]).astype(int); K=Q[keep]; n=len(K); BP.append(np.column_stack([K[:,0],K[:,1],K[:,2],v[keep],ns[keep]]))
            run=dict(r=ref,d=x_['d'],art=int(art),g=garage(B_,ref),p=[pt0,n],len=round(float(ns[-1]),1),st=[[round(v,1),k,ro] for v,k,ro in st],c=[[round(v,1),c,sg,round(b)] for v,c,sg,b in C]); pack(run,x_,ix); runs.append(run); pt0+=n
            if gaps: print('gap',ref,x_['d'],[(L.poly(x[0])[0,:2].round().tolist(),round(x[1]-y[2])) for y,x in zip(m[:-1],m[1:]) if x[3]==-2])
            rows.append((round(offroad,2),ref,x_['d'],'/'.join(run['hd']),round(ns[-1]),len(st),len(C),gaps,round(float(np.hypot(*(cKDTree(q).query(Q[:,:2])[0][None,:]).T).mean() if False else cKDTree(q).query(Q[:,:2])[0].mean()),1),round(float(cKDTree(q).query(Q[:,:2])[0].max()),1)))
            if only: np.save(RAW/f'tmp/bus_{ref}_{x_["d"]}.npy',np.column_stack([Q[:,:3],v]))
    for r in rows: print(*r)
    print('skipped',skip); print('turns',len(TT.cache),'cutting the kerb',len(TT.bad),sorted(TT.bad,reverse=True)[:14]); log('runs',len(runs),'stops',len(SL),'points',pt0,'km',round(sum(r['len'] for r in runs)/1000))
    if only: return
    B=np.vstack(BP); org=np.zeros((len(runs),2),np.float32); xy=np.empty((len(B),2),np.int16)
    for i,r in enumerate(runs):
        a,n=r['p']; org[i]=((B[a:a+n,0].min()+B[a:a+n,0].max())/2,(B[a:a+n,1].min()+B[a:a+n,1].max())/2); xy[a:a+n]=np.round((B[a:a+n,:2]-org[i])*8).astype(np.int16)  # coarse part
    fine=np.round((B[:,:2]-np.array([org[i] for i,r in enumerate(runs) for _ in range(r['p'][1])]))*64).astype(np.int32)
    dcb.write(OUT/'buses.bin',dict(runs=len(runs)),dict(org=org,xy=np.vstack([fine[0],np.diff(fine,axis=0)]).astype(np.int32),y=np.round(B[:,2]*100).astype(np.int16),v=np.clip(np.round(B[:,3]*16),0,255).astype(np.uint8)),9)
    # tidy names
    fix=lambda s:re.sub(r'\b(NW|NE|SW|SE)\b','',s.replace('+',' & ')).replace('  ',' ').replace(' &','&').replace('&',' & ').replace('  ',' ').strip()
    for q in SL: q['n']=fix(q['n'])
    # flags for props.py: where each pole stands and what is on it. 24 hour mark: a bus in every hour of a weekday
    hrs_=lambda r,g,sid:{int(t//3600)%24 for t in T_.get(f'{r}|{g}|{sid}|wk',[])}; full={}
    for x in X_:
        for sid,*_ in x['st']:
            h=hrs_(x['r'],x['gd'],sid)
            if h: full.setdefault((x['r'],x['gd']),[]).append(len(h)==24)
    day=lambda r:int(all(any(v) for (a,_),v in full.items() if a==r)); O=[]
    for f,q in((flags[q['id']],q) for q in SL if q['id'] in flags):
        P_=np.array(f['p']); c=np.median(P_,axis=0); t=np.mean(f['t'],axis=0); q['x'],q['z']=round(float(c[0]),1),round(float(c[1]),1)
        O.append([f['id'],q['n'],q['x'],q['z'],round(float(t[0]),3),round(float(t[1]),3),[f'{r}>{"/".join(sorted(h,key=len)[:2])}>{day(r)}' for r,h in sorted(f['r'].items())]])
    json.dump(O,open(RAW/'bus_flags.json','w'),separators=(',',':')); log('24 hour',[r for r in sorted({x['r'] for x in X_}) if day(r)]); log('flags',len(O),'routes a flag',sorted({len(o[6]) for o in O}))
    json.dump(dict(read=max(B_['read'].values()),runs=runs,stops=SL,routes={k[:-2]:[v['color'],v['name']] for k,v in B_['routes'].items() if any(r['r']==k[:-2] for r in runs)}),open(OUT/'buses.json','w'),separators=(',',':')); log('buses.bin',(OUT/'buses.bin').stat().st_size//1024,'kB, buses.json',(OUT/'buses.json').stat().st_size//1024,'kB')
if __name__=="__main__": main(set(sys.argv[1:]))
