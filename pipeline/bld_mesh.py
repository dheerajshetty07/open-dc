"""Region partitions -> walls, parapets, roofs. See buildings.py for the buffer notes."""
from bld_common import *
from bld_tidy import KEEP
import mapbox_earcut as earcut
R={}; DEAD=set()
W=C/"out"                              # tiles are written here, then moved into public/data in one go
METRO_CANOPY={2912,2914,2922,19052}   # drawn by the metro module
CAMPUS={int(b[1:]) for b,v in json.loads((ROOT/"facades/z_howard.json").read_text()).items() if v.get("rearBrick") is False} if AREA else set()   # stand free on a campus: photos show no plain back walls, though no street is near
mm=lambda x,z:(int(round(x*1000)),int(round(z*1000)))
def load_regions():
    if (C/"tidy.pkl").exists(): R.update(pickle.load(open(C/"tidy.pkl","rb")))
    else:
        print("no tidy.pkl: raw regions")
        for f in C.glob("reg_*.pkl"): R.update(pickle.load(open(f,"rb")))
    for r in R.values(): r["atoms"]=[orient(shapely.from_wkb(p),-1) for p in r["atoms"]]
    try:
        L=json.load(open(OUT/"landmarks/index.json")); L=L.get("landmarks",L) if isinstance(L,dict) else L
        for l in (L.values() if isinstance(L,dict) else L):
            for k in l.get("replaces") or []: DEAD.add(int(str(k).lstrip("b")))
    except Exception as x: print("no landmark index",x)
def zat(pl,x,z): return pl[0]*x+pl[1]*z+pl[2]
def base_of(b):
    c=np.concatenate([np.asarray(r.coords) for r in [S["P"][b].exterior,*S["P"][b].interiors]]); return min(R[b]["g"][0],float(ground(c[:,0],c[:,1]).min()))-.35
def flatness(pl): return math.hypot(pl[0],pl[1])
class Buf:
    def __init__(s): s.p=[];s.n=[];s.b=[];s.uv=[];s.wd=[];s.k=[];s.i=[];s.c=0
    def add(s,P,N,b,UV,wd,k,I):
        n=len(P); s.p.append(np.asarray(P,float)); s.n.append(np.asarray(N,float) if np.ndim(N)==2 else np.repeat([N],n,0)); s.b.append(np.full(n,b)); s.uv.append(np.asarray(UV,float) if UV is not None else np.zeros((n,2)))
        s.wd.append(np.repeat([wd],n,0)); s.k.append(np.repeat([k],n,0)); s.i.append(np.asarray(I)+s.c); s.c+=n
    def quad(s,P,N,b,UV,wd,k): s.add(P,N,b,UV,wd,k,[0,1,2,0,2,3])
    def write(s,path,x0,z0,scale):
        y0=0.; P=np.concatenate(s.p); N=np.concatenate(s.n); q=np.round((P-[x0,y0,z0])/scale); 
        if np.abs(q).max()>32767: print("overflow",path,np.abs(q).max()); q=np.clip(q,-32767,32767)
        I=np.concatenate(s.i).astype(np.uint32); UV=np.clip(np.round(np.concatenate(s.uv)*64),-32767,32767); W=np.clip(np.round(np.concatenate(s.wd)*64),0,65535)
        t=q[I].reshape(-1,3,3); cr=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); ok=np.abs(cr).max(1)>.5; I=I.reshape(-1,3); fl=(cr*N[I[:,0]]).sum(1)<0; I[fl]=I[fl][:,::-1]; I=I[ok].ravel()
        if len(P)<65536: I=I.astype(np.uint16)
        n=np.round(N*127).astype(np.int8)
        dcb.write(path,dict(x0=x0,y0=y0,z0=z0,scale=scale),dict(pos=np.c_[q,np.zeros(len(q))].astype(np.int16),nrm=(np.c_[n,np.zeros(len(n))].astype(np.int8),True),bid=np.concatenate(s.b).astype(np.uint16),wuv=UV.astype(np.int16),wdim=W.astype(np.uint16),kind=np.concatenate(s.k).astype(np.uint8),idx=I))
        return len(I)//3
def tri(rings):
    v=np.concatenate(rings); e=np.cumsum([len(r) for r in rings]).astype(np.uint32); t=earcut.triangulate_float64(v,e).astype(int).reshape(-1,3)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; s=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]); t[s>0]=t[s>0][:,::-1]; return v,t.ravel()   # clockwise in x,z = up
def facing(mx,mz,nx,nz):
    """class per point: 0 street 1 rear, plus distance to the first thing"""
    K=S["class"]; s=np.arange(.4,46,.5); X=mx[:,None]+nx[:,None]*s; Z=mz[:,None]+nz[:,None]*s
    c=np.clip(((X-XMIN)*2).astype(int),0,K.shape[1]-1); r=np.clip(((Z-ZMIN)*2).astype(int),0,K.shape[0]-1); V=K[r,c]
    own=np.cumprod(V==3,1).astype(bool); V=np.where(own,0,V); inf=999
    f=lambda v: np.where((V==v).any(1),np.argmax(V==v,1),inf)
    a,b,d=f(1),f(2),f(3); st=(a<b)&(a<d); none=(a==inf)&(b==inf)&(d==inf); return np.where(st,0,np.where(none,2,1)),d*.5
def neighbours(b):
    p=S["P"][b]; c=S["tree"].query(p.buffer(.45),"intersects"); return [int(i) for i in c if i!=b and i not in DEAD and S["desc"][i]!="Canopy Structure" and drawn(int(i)) and (S["desc"][i] not in SKIP or i in KEEP)]
def nz_at(ns,x,z):
    """roof height of a touching neighbour at a point, or None"""
    q=shapely.Point(x,z)
    for n in ns:
        if S["P"][n].distance(q)<.12:
            r=R[n]; d=[a.distance(q) for a in r["atoms"]]; k=int(np.argmin(d))
            if d[k]>.2: continue   # an open court of the neighbour
            return zat(r["planes"][r["lab"][k]],x,z),n
    return None
def prep_building(b):
    """edges, heights, facing for one building"""
    r=R[b]; A=r["atoms"]; lab=r["lab"]; PL=r["planes"]; own={}; E=[]
    for a,l in zip(A,lab):
        for ring in [a.exterior,*a.interiors]:
            c=np.asarray(ring.coords)
            for u,v in zip(c[:-1],c[1:]):
                k=(mm(*u),mm(*v)); 
                if k[0]!=k[1]: own[k]=l; E.append((k,l))
    ns=neighbours(b); NV=np.concatenate([np.asarray(S["P"][n].exterior.coords)[:-1] for n in ns]) if ns else np.zeros((0,2)); P=[]
    base=base_of(b)
    for (u,v),l in E:
        o=own.get((v,u)); pl=PL[l]; x0,z0,x1,z1=u[0]/1e3,u[1]/1e3,v[0]/1e3,v[1]/1e3; L=math.hypot(x1-x0,z1-z0)
        if o==l or L<.004: continue
        f=lambda t:(x0+(x1-x0)*t,z0+(z1-z0)*t)
        if o is not None:   # inside step
            q=PL[o]; a0,a1,b0,b1=zat(pl,x0,z0),zat(pl,x1,z1),zat(q,x0,z0),zat(q,x1,z1); d0,d1=a0-b0,a1-b1
            if d0<=.02 and d1<=.02: continue
            t0,t1=0.,1.
            if d0<0: t0=d0/(d0-d1)
            if d1<0: t1=d0/(d0-d1)
            P.append(dict(u=u,v=v,l=l,a=f(t0),b=f(t1),top=(zat(pl,*f(t0)),zat(pl,*f(t1))),bot=(zat(q,*f(t0)),zat(q,*f(t1))),ty=1,drop=max(d0,d1)))
            continue
        T=[0.,1.]; nx,nz=-(z1-z0)/L,(x1-x0)/L
        if ns:
            d=NV-[x0,z0]; al=(d[:,0]*(x1-x0)+d[:,1]*(z1-z0))/L; pe=np.abs(d[:,0]*nx+d[:,1]*nz); T+=[float(t)/L for t in al[(pe<.45)&(al>.12)&(al<L-.12)]]; T=sorted(set(T)); T=[T[0]]+[t for s,t in zip(T,T[1:]) if (t-s)*L>.05 or t==1.]
        for t0,t1 in zip(T,T[1:]):
            m=f((t0+t1)/2); h=nz_at(ns,m[0]+nx*.3,m[1]+nz*.3) if ns else None; a,c=f(t0),f(t1); top=(zat(pl,*a),zat(pl,*c)); e=dict(u=u,v=v,l=l,a=a,b=c,top=top,bot=(base,base),ty=0,drop=9.)
            if h:
                hs=[nz_at(ns,q[0]+nx*.1,q[1]+nz*.1) for q in(f(t0+(t1-t0)*w) for w in(.06,.28,.5,.72,.94))]; hs=[-1e6 if q is None else q[0] for q in hs]   # a wall is hidden only where the neighbour really touches it, and only up to its lowest point
                e.update(ty=2,n=h[1],bot=(base,base),nb=min(hs),drop=max(top)-h[0])   # down to the ground behind the neighbour: no gap whatever its roof does
            P.append(e)
    return P,base
def chains(P):
    """order pieces into straight runs"""
    st={}
    for i,p in enumerate(P): st.setdefault((mm(*p["a"]),p["ty"]),[]).append(i)
    dirs=[((p["b"][0]-p["a"][0]),(p["b"][1]-p["a"][1])) for p in P]; dirs=[(x/(math.hypot(x,z) or 1),z/(math.hypot(x,z) or 1)) for x,z in dirs]
    def nxt(i):
        p=P[i]
        for j in st.get((mm(*p["b"]),p["ty"]),[]):
            if j!=i and dirs[i][0]*dirs[j][0]+dirs[i][1]*dirs[j][1]>.9992 and (P[j]["l"]==p["l"] or abs(P[j]["top"][0]-p["top"][1])<.08): return j
    N=[nxt(i) for i in range(len(P))]; has=set(j for j in N if j is not None); seen=set(); out=[]
    for i in [i for i in range(len(P)) if i not in has]+list(range(len(P))):
        c=[]
        while i is not None and i not in seen: seen.add(i); c.append(i); i=N[i]
        if c: out.append(c)
    return out
def mesh_building(b,B,segs):
    r=R[b]; desc=S["desc"][b]; p=S["P"][b]; PL=r["planes"]; P,base=prep_building(b)
    area=p.area; A=np.zeros(len(PL)); 
    for a,l in zip(r["atoms"],r["lab"]): A[l]+=a.area
    cz=[zat(q,p.centroid.x,p.centroid.y) for q in PL]; H=float(np.average([zat(PL[l],*a.representative_point().coords[0]) for a,l in zip(r["atoms"],r["lab"])],weights=[a.area for a in r["atoms"]]))-base
    big=area>380 and H>9; ph=.9 if big else .4; cw=.35 if big else .24
    ext={p_["l"] for p_ in P if p_["ty"]!=1}; info={}
    pent=[A[l]<.35*area and l not in ext for l in range(len(PL))]
    def par(l):
        if flatness(PL[l])>.14 or A[l]<(16 if area<400 else 8): return 0
        return .18 if pent[l] and A[l]<60 else min(ph,.5) if pent[l] else ph if A[l]>25 else .3
    phs=[par(l) for l in range(len(PL))]
    # facing
    if P:
        a=np.array([q["a"] for q in P]); c=np.array([q["b"] for q in P]); d=c-a; L=np.hypot(d[:,0],d[:,1])+1e-9; nx,nz=-d[:,1]/L,d[:,0]/L; V=[]
        for t in(.2,.5,.8): V.append(facing(a[:,0]+d[:,0]*t,a[:,1]+d[:,1]*t,nx,nz))
        st=sum((v[0]==0).astype(int) for v in V); no=sum((v[0]==2).astype(int) for v in V); gap=V[1][1]
        F=np.where(st>=2,0,1); F=np.where((no>=2)&(area>600)|(b in CAMPUS)&(gap>3),0,F)
    # per-edge parapet depth, looked up by the roof polygons
    dep={}
    for i,q in enumerate(P):
        k=(q["u"],q["v"]); on=q["drop"]>.25 and phs[q["l"]]>0 and (area>400 or q["ty"]==0 and F[i]==0 and gap[i]>=1.1)   # a rowhouse has its parapet on the street, the rest drains flush
        dep[k]=dep.get(k,True) and on
    # parapet geometry decides whether the wall rises above the roof: do the roofs first
    eh={}   # parapet height per outline edge
    for l in range(len(PL)):
        pa=[a for a,m in zip(r["atoms"],r["lab"]) if m==l]
        if not pa: continue
        g=pa[0] if len(pa)==1 else shapely.union_all(pa)
        for f in shapely.get_parts(g):
            if f.geom_type!="Polygon" or f.area<.02: continue
            f=orient(f,-1); pl=PL[l]; s=flatness(pl); nn=np.array([-pl[0],1,-pl[1]])/math.sqrt(1+s*s); kind=2 if s>.14 else 1; rings=[]; inner=[]; ed=[]
            for ring in [f.exterior,*f.interiors]:
                c=np.asarray(ring.coords)[:-1]; n=len(c); D=[cw if dep.get((mm(*c[i]),mm(*c[(i+1)%n])),False) else 0. for i in range(n)] if phs[l] else [0.]*n; ed+=[(mm(*c[i]),mm(*c[(i+1)%n])) for i in range(n) if D[i]]
                keep=[]
                for i in range(n):
                    u,v,w=c[i-1],c[i],c[(i+1)%n]; e1,e2=v-u,w-v; cr=abs(e1[0]*e2[1]-e1[1]*e2[0])/((math.hypot(*e1)*math.hypot(*e2)) or 1)
                    if not(cr<.004 and D[i-1]==D[i] and e1@e2>0): keep.append(i)
                if len(keep)<3: keep=list(range(n))
                q=c[keep]; d=[D[i] for i in keep]; rings.append(q); inner.append(None)
                if any(d):
                    m=len(q); e=np.roll(q,-1,0)-q; Le=np.hypot(e[:,0],e[:,1]); e=e/Le[:,None]; ino=np.c_[e[:,1],-e[:,0]]; o=np.zeros_like(q)   # inward = right of travel
                    for i in range(m):
                        n0,n1,d0,d1=ino[i-1],ino[i],d[i-1],d[i]; det=n0[0]*n1[1]-n0[1]*n1[0]
                        if abs(det)<.12: o[i]=q[i]+(n0 if d0>d1 else n1)*max(d0,d1)
                        else: o[i]=q[i]+[(d0*n1[1]-d1*n0[1])/det,(n0[0]*d1-n1[0]*d0)/det]
                        k=o[i]-q[i]; kl=math.hypot(*k); 
                        if kl>cw*2.5: o[i]=q[i]+k/kl*cw*2.5
                    for _ in range(3):   # edges that the inset turned around collapse to a point
                        bad=np.where(((np.roll(o,-1,0)-o)*e).sum(1)<.01)[0]
                        if not len(bad): break
                        for i in bad: j=(i+1)%m; o[i]=o[j]=(o[i]+o[j])/2
                    inner[-1]=(o,d)
            use=False
            if any(x is not None for x in inner):
                rr=[i[0] if i is not None else q for i,q in zip(inner,rings)]; t=Polygon(rr[0],rr[1:])
                use=t.is_valid and t.area>.45*f.area and shapely.covers(f.buffer(.02),t)
            y=lambda q,h=0.: np.c_[q[:,0],pl[0]*q[:,0]+pl[1]*q[:,1]+pl[2]+h,q[:,1]]
            H_=phs[l] if use else 0
            if use: eh.update(dict.fromkeys(ed,H_))
            v,t=tri(rr if use else rings); B.add(y(v),nn,b,None,(0,0),(kind,0,1,0),t)
            for q,i in zip(rings,inner):
                m=len(q)
                if use and i is not None:
                    o,d=i
                    for a_ in range(m):
                        c_=(a_+1)%m
                        if not d[a_]:   # flush edge: only close the gap where a neighbouring inset pulls its corner off the line
                            e=q[c_]-q[a_]; Ln=math.hypot(*e); off=[abs(e[0]*w_[1]-e[1]*w_[0])/Ln for w_ in(o[a_]-q[a_],o[c_]-q[c_])]
                            for u_,w_,f_ in((q[a_],o[a_],off[0]),(o[c_],q[c_],off[1])):   # end of the parapet next door
                                if f_<.003 and (w_-u_)@e/Ln>.02: C_=y(np.array([u_,w_,w_,u_])); C_[2:,1]+=H_; B.quad(C_,(-e[1]/Ln,0,e[0]/Ln),b,[(0,0),(cw,0),(cw,H_),(0,H_)],(cw,H_),(3,1,1,1))
                            if max(off)<.003: continue
                            for p_,o_,sg,f_ in((q[a_],o[a_],1,off[0]),(q[c_],o[c_],-1,off[1])):   # the parapet beside it stops here: its end face
                                if f_<.003: continue
                                w_=o_-p_; u_,w_=(p_,o_) if (-w_[1]*e[0]+w_[0]*e[1])*sg>0 else (o_,p_); Lk=math.hypot(*(w_-u_)); C_=y(np.array([u_,w_,w_,u_])); C_[2:,1]+=H_; B.quad(C_,(-(w_-u_)[1]/Lk,0,(w_-u_)[0]/Lk),b,[(0,0),(Lk,0),(Lk,H_),(0,H_)],(Lk,H_),(3,1,1,1))
                            G_=Polygon([q[a_],q[c_],o[c_],o[a_]])
                            if G_.is_valid and not G_.exterior.is_ccw: B.quad(y(np.array([q[a_],q[c_],o[c_],o[a_]])),nn,b,None,(0,0),(kind,0,1,0))   # roof level, not parapet level
                            continue
                        T=y(np.array([q[a_],q[c_],o[c_],o[a_]]),H_); B.quad(T,nn,b,None,(0,0),(3,0,1,0))
                        e=q[c_]-q[a_]; Ln=math.hypot(*e); inn=(e[1]/Ln,0,-e[0]/Ln); w=np.array([o[c_],o[a_],o[a_],o[c_]]); W=y(w); W[2:,1]+=H_; B.quad(W,inn,b,[(0,0),(Ln,0),(Ln,H_),(0,H_)],(Ln,H_),(3,1,1,1))
    # walls
    mainst={}
    for ch in chains(P):
        Q=[P[i] for i in ch]; q0,q1=Q[0],Q[-1]; hidden=True; pts=[]
        for q in Q:
            h=eh.get((q["u"],q["v"]),0); t=(q["top"][0]+h,q["top"][1]+h)
            
            if q["ty"]==2 and max(t)<q["nb"]+.05: continue   # hidden behind the neighbour
            pts.append([q["a"],q["b"],t,q["bot"]])
        # merge
        M=[]
        for a_,b_,t,bo in pts:
            if t[0]-bo[0]<.03 and t[1]-bo[1]<.03: continue
            t=(max(t[0],bo[0]),max(t[1],bo[1]))
            if M:
                m=M[-1]; Lm=math.hypot(m[1][0]-m[0][0],m[1][1]-m[0][1]); Ln=math.hypot(b_[0]-a_[0],b_[1]-a_[1]); 
                if mm(*m[1])==mm(*a_) and abs(m[2][1]-t[0])<.02 and abs(m[3][1]-bo[0])<.02 and abs((m[2][1]-m[2][0])/max(Lm,.01)-(t[1]-t[0])/max(Ln,.01))<.01 and abs((m[3][1]-m[3][0])/max(Lm,.01)-(bo[1]-bo[0])/max(Ln,.01))<.01 and max(abs((x_[0]-m[0][0])*(b_[1]-m[0][1])-(x_[1]-m[0][1])*(b_[0]-m[0][0])) for x_ in m[4]+[m[1]])<.03*math.dist(b_,m[0]):   # a gently bent front keeps its corners
                    m[4].append(m[1]); m[1]=b_; m[2]=(m[2][0],t[1]); m[3]=(m[3][0],bo[1]); continue
            M.append([a_,b_,t,bo,[]])
        if not M: continue
        a0=q0["a"]; b1=q1["b"]; LL=math.hypot(b1[0]-a0[0],b1[1]-a0[1]); 
        if LL<.02: continue
        d=((b1[0]-a0[0])/LL,(b1[1]-a0[1])/LL); n=(-d[1],0,d[0]); ty=q0["ty"]; w=np.array([L[i] for i in ch]); f=int(round(float(np.average(F[ch],weights=w)))) if ty!=2 else 2
        if ty==0 and np.average(gap[ch],weights=w)<1.1: f=2
        tops=[t for m in M for t in m[2]]; eave=min(tops)-base; lb=min(min(m[3]) for m in M)-base
        if eave<lb+.05: eave=max(tops)-base if max(tops)-min(tops)<.3 else lb
        k=(4 if ty==1 and pent[q0["l"]] else 0,f,0 if ty==0 else 1,min(255,int(q0["l"])))
        for a_,b_,t,bo,_ in M:
            u0=(a_[0]-a0[0])*d[0]+(a_[1]-a0[1])*d[1]; u1=(b_[0]-a0[0])*d[0]+(b_[1]-a0[1])*d[1]
            B.quad([(a_[0],bo[0],a_[1]),(b_[0],bo[1],b_[1]),(b_[0],t[1],b_[1]),(a_[0],t[0],a_[1])],n,b,[(u0,bo[0]-base),(u1,bo[1]-base),(u1,t[1]-base),(u0,t[0]-base)],(LL,max(eave,0)),k)
        if ty==0:
            segs.append((a0[0],a0[1],b1[0],b1[1],base,max(tops)))
            if f==0: az=round(math.degrees(math.atan2(n[0],-n[2]))%360,1); mainst[az]=mainst.get(az,0)+LL
    top=max(max(q["top"]) for q in P)-base if P else H
    return dict(base=round(base,2),h=round(H,2),top=round(top,2),st=mainst)
def canopy(b,B):
    p=S["P"][b]; r=R[b]; g=r["g"]; h=r["planes"][0][2]; th=.35 if p.area>40 else .22; q=orient(p,-1); k=(5,0,1,0)
    for y,up in((h,1),(h-th,-1)):
        v,t=tri([np.asarray(x.coords)[:-1] for x in [q.exterior,*q.interiors]]); B.add(np.c_[v[:,0],np.full(len(v),y),v[:,1]],(0,up,0),b,None,(0,0),k,t if up>0 else t[::-1])
    def box(a,b_,y0,y1,side):
        L=math.hypot(b_[0]-a[0],b_[1]-a[1]); 
        if L>.01: d=((b_[0]-a[0])/L,(b_[1]-a[1])/L); B.quad([(a[0],y0,a[1]),(b_[0],y0,b_[1]),(b_[0],y1,b_[1]),(a[0],y1,a[1])],(-d[1],0,d[0]),b,[(0,0),(L,0),(L,y1-y0),(0,y1-y0)],(L,y1-y0),k)
    for x in [q.exterior,*q.interiors]:
        c=np.asarray(x.coords)
        for a,b_ in zip(c[:-1],c[1:]): box(a,b_,h-th,h,0)
    i=p.buffer(-.4); i=biggest(i) if not i.is_empty else None
    if i is not None and i.area>.5:
        n=max(4,int(i.exterior.length/7)) if p.area>25 else 4; c=np.asarray(i.simplify(.5).exterior.coords)[:-1]; pts=list(c[:12])
        for u,v in zip(c,np.roll(c,-1,0)):
            L=math.hypot(*(v-u)); m=int(L//7)
            pts+=[u+(v-u)*(j/(m+1)) for j in range(1,m+1)]
        w=.09 if p.area<40 else .14
        for x,z in pts[:40]:
            y0=float(ground(x,z))-.2; e=[(x-w,z-w),(x-w,z+w),(x+w,z+w),(x+w,z-w)]
            for a,b_ in zip(e,e[1:]+e[:1]): box(a,b_,y0,h-th,0)
    return dict(base=round(g[0]-.3,2),h=round(h-g[0],2),top=round(h-g[0],2),st={})
def plinth(b,B):
    """small memorials: stepped granite pedestal instead of the LiDAR block (statues and trees above it)"""
    p=S["P"][b]; g=R[b]["g"]; q=p.minimum_rotated_rectangle; c=np.asarray(orient(q,-1).exterior.coords)[:4]; m=c.mean(0); y0=g[0]-.3; e=c-m; L=np.sort([np.hypot(*(c[1]-c[0])),np.hypot(*(c[2]-c[1]))]); h=float(np.clip(L[0]*.75,1.1,2.6)); y=y0
    for s,t in((.86,g[2]-y0+.18),(.72,.2),(.5,h),(.56,.16)):
        v=m+e*s; H=t
        for i in range(4):
            u,w=v[i],v[(i+1)%4]; l=math.hypot(*(w-u)); B.quad([(u[0],y,u[1]),(w[0],y,w[1]),(w[0],y+H,w[1]),(u[0],y+H,u[1])],(-(w[1]-u[1])/l,0,(w[0]-u[0])/l),b,[(0,0),(l,0),(l,H),(0,H)],(l,H),(3,1,1,1))
        y+=H; B.add(np.c_[v[:,0],np.full(4,y),v[:,1]],(0,1,0),b,None,(0,0),(3,0,1,0),tri([v])[1])
    return dict(base=round(y0,2),h=round(y-y0,2),top=round(y-y0,2),st={})
def far_levels(b):
    r=R[b]; p=S["P"][b]; h=[zat(r["planes"][l],*a.representative_point().coords[0]) for a,l in zip(r["atoms"],r["lab"])]; w=np.array([a.area for a in r["atoms"]]); h=np.array(h); o=np.argsort(h); W=w.sum(); best=(0,None)
    if len(h)>1 and p.area>150:
        for i in range(1,len(o)):
            lo,hi=o[:i],o[i:]; wl,wh=w[lo].sum(),w[hi].sum()
            if min(wl,wh)<.15*W: continue
            d=np.average(h[hi],weights=w[hi])-np.average(h[lo],weights=w[lo])
            if d>3.5 and d*d*wl*wh>best[0]: best=(d*d*wl*wh,(lo,hi))
    ph=.9 if p.area>380 else .4
    if best[1] is None: return float(np.average(h,weights=w))+ph,None,None
    lo,hi=best[1]; q=shapely.union_all([r["atoms"][i].buffer(.4,join_style="mitre") for i in hi]).intersection(p); q=[x.simplify(1.2) for x in shapely.get_parts(q) if x.geom_type=="Polygon" and x.area>40]
    return float(np.average(h[lo],weights=w[lo]))+ph,float(np.average(h[hi],weights=w[hi]))+ph,q
FL={}
def far_building(b,B):
    p=S["P"][b]; r=R[b]; base=base_of(b); h0,h1,q=FL[b]
    if p.area<35 and h0-base<5.5: return
    s=p.simplify(.9 if p.area<400 else 1.3); s=s if s.geom_type=="Polygon" and s.is_valid and s.area>.6*p.area else p; s=Polygon(s.exterior,[i for i in s.interiors if Polygon(i).area>60]); ns=[n for n in neighbours(b) if n in FL]
    def vol(g,y0,y1,k0,cull):
        g=orient(g,-1); v,t=tri([np.asarray(x.coords)[:-1] for x in [g.exterior,*g.interiors]]); B.add(np.c_[v[:,0],np.full(len(v),y1),v[:,1]],(0,1,0),b,None,(0,0),(1,0,1,0),t)
        for x in [g.exterior,*g.interiors]:
            c=np.asarray(x.coords)
            for u,w in zip(c[:-1],c[1:]):
                L=math.hypot(*(w-u)); 
                if L<.05: continue
                n=(-(w[1]-u[1])/L,(w[0]-u[0])/L); yb=y0; f=1
                if cull and ns:
                    H=[]
                    for tt in(.15,.5,.85):
                        z=shapely.Point(*(u+(w-u)*tt+np.array(n)*.6)); k=[m for m in ns if S["P"][m].distance(z)<.3]; H.append(max((FL[m][0] if FL[m][1] is None else FL[m][0]) for m in k) if k else -99)
                    if min(H)>-90:
                        if min(H)>=y1-.3: continue
                        yb=max(y0,min(H)-.5); f=2
                if f==1:
                    m=(u+w)/2; F,_=facing(m[:1],m[1:],np.array(n[:1]),np.array(n[1:])); f=0 if F[0]==0 or b in CAMPUS or(F[0]==2 and p.area>600) else 1
                B.quad([(u[0],yb,u[1]),(w[0],yb,w[1]),(w[0],y1,w[1]),(u[0],y1,u[1])],(n[0],0,n[1]),b,[(0,yb-base),(L,yb-base),(L,y1-base),(0,y1-base)],(L,y1-base),(0,f,0 if yb==y0==base else 1,0))
    vol(s,base,h0,0,True)
    for g in q or []:
        if g.is_valid and g.area>20: vol(Polygon(g.exterior),h0-.9,h1,0,False)
def drawn(b):
    d=S["desc"][b]
    if b not in R or b in METRO_CANOPY: return False
    if d not in SKIP or b in KEEP: return True
    return d=="Memorial" and S["P"][b].area<40   # fountains are water, large memorials are paving or landmarks
def tile_job(a):
    t,ids=a; B=Buf(); segs=[]; meta=[]
    for b in ids:
        if not drawn(b): continue
        dead=b in DEAD; B_,s_=(Buf(),[]) if dead else (B,segs)   # a landmark stands here: keep the record, not the geometry
        try: m=canopy(b,B_) if S["desc"][b]=="Canopy Structure" else plinth(b,B_) if S["desc"][b] in SKIP and b not in KEEP else mesh_building(b,B_,s_)
        except Exception as x:
            import traceback; print("mesh",b,repr(x),traceback.format_exc()[-300:]); continue
        meta.append((b,m))
    n=0
    if B.c:
        n=B.write(W/f"bld/{t[0]}_{t[1]}.bin",(t[0]+.5)*TILE,(t[1]+.5)*TILE,1/64)
        s=np.array(segs) if segs else np.zeros((0,6)); o=np.array([t[0]*TILE,t[1]*TILE]*2); q=np.clip(np.round((s[:,:4]-o)*64),-32767,32767).astype(np.int16)
        dcb.write(W/f"bldseg/{t[0]}_{t[1]}.bin",dict(x0=t[0]*TILE,z0=t[1]*TILE,scale=1/64,yscale=1/16),dict(seg=q,top=np.round(s[:,4:]*16).astype(np.int16)))
    return t,n,meta
def far_job(a):
    t,ids=a; B=Buf()
    for b in ids:
        if drawn(b) and b not in DEAD and S["desc"][b] not in("Canopy Structure","Memorial","Fountain") or b in KEEP:
            try: far_building(b,B)
            except Exception as x: print("far",b,repr(x))
    return t,B.write(W/f"bldfar/{t[0]}_{t[1]}.bin",(t[0]*4+2)*TILE,(t[1]*4+2)*TILE,1/28) if B.c else 0
def fl_job(ids): return [(b,far_levels(b)) for b in ids if b in R]
def swap(d,keep=()):
    """move finished files from raw/bldcache/out into public/data in one go; with keep: also remove files that are not in it"""
    fs=[f for f in (W/d).glob("*") if not keep or f.stem in keep or f.suffix==".json"]; (OUT/d).mkdir(exist_ok=True)
    for f in sorted(fs,key=lambda f:f.suffix==".json"): os.replace(f,OUT/d/f.name)
    if keep:
        for f in (OUT/d).glob("*.bin"):
            if f.stem not in keep: f.unlink()
def clear():
    import shutil; shutil.rmtree(W,ignore_errors=True)
    for d in("bld","bldseg","bldfar"): (W/d).mkdir(parents=True)
def run(tiles,dry=False):
    import gc; t0=time.time(); clear(); load_regions(); gc.freeze(); T=by_tile(); J=[(t,v) for t,v in sorted(T.items(),key=lambda k:-len(k[1])) if not tiles or f"{t[0]}_{t[1]}" in tiles]; N={}; M=[]
    for t,n,m in pool(tile_job,J): N[t]=n; M+=m
    v=np.array(sorted(N.values())); f=sum((W/f"bld/{t[0]}_{t[1]}.bin").stat().st_size for t in N if N[t]); print("bld tiles",len(v),"tris",v.sum(),"mean",v.mean().round(),"max",v.max(),"p90",np.percentile(v,90),"MB",round(f/1e6,1),round(time.time()-t0),"s"); print("top",[(n,f"{t[0]}_{t[1]}") for n,t in sorted(((n,t) for t,n in N.items()),reverse=True)[:6]],flush=True)
    if dry: return
    if tiles: swap("bld"); swap("bldseg"); return
    key=[f"{t[0]}_{t[1]}" for t in N if N[t]]
    for q in pool(fl_job,[v for _,v in J]): FL.update(q)
    K={}
    for t,v in T.items(): K.setdefault((t[0]//4,t[1]//4),[]).extend(v)
    F=dict(pool(far_job,list(K.items()))); print("far",len(F),"tris",sum(F.values()),round(time.time()-t0),"s",flush=True)
    import bld_skyline; far=[f"{t[0]}_{t[1]}" for t in F if F[t]]+([] if AREA else bld_skyline.run()); meta_out(M)
    for d in("bld","bldseg"): json.dump(dict(tiles=key),open(W/d/"index.json","w"))
    json.dump(dict(tiles=far),open(W/"bldfar/index.json","w")); swap("bld",key); swap("bldseg",key); swap("bldfar",far); print("swapped in",round(time.time()-t0),"s. Now: python facades.py")
# ---------------------------------------------------------------- bldmeta
SUF={"STREET":"ST","AVENUE":"AVE","ROAD":"RD","PLACE":"PL","SQUARE":"SQ","DRIVE":"DR","COURT":"CT","TERRACE":"TER","CIRCLE":"CIR","BOULEVARD":"BLVD","ALLEY":"ALY","LANE":"LN","PLAZA":"PLZ","WALK":"WALK","PARKWAY":"PKWY"}
def norm(s): 
    s=re.sub(r"[.,]","",(s or "").upper()).split(); s=[SUF.get(w,w) for w in s if w not in("NW","NE","SW","SE","NORTHWEST","NORTHEAST","SOUTHWEST","SOUTHEAST","WASHINGTON","DC")]; return " ".join(s)
def storeys(h,area,use,o,hi):
    try:
        if "building:levels" in o: return max(1,int(float(o["building:levels"])))
    except Exception: pass
    s=float(hi.get("STORIES") or 0); g=h/(3.15 if area<260 and h<16 else 3.75 if use in("office","hotel","government") else 3.2); g=max(1,round(g-.12)); return int(round(s)) if s and abs(s-g)<=max(1,.3*g) else g
def use_of(o,h,s,area,ht,desc):
    b=(o.get("building") or "").lower(); a=(o.get("amenity") or "").lower(); pr=(h.get("PURPOSE") or "").lower(); pt=(s.get("PROPTYPE") or "").lower(); nm=(o.get("name") or "").lower()
    if desc!="Building" and desc not in SKIP: return {"Canopy Structure":"canopy","Parking Garage":"parking","Bleacher":"bleacher"}.get(desc,"other")
    if a=="place_of_worship" or b in("church","cathedral","chapel","synagogue","mosque","temple","religious") or "church" in pr or re.search(r"\b(church|cathedral|synagogue|chapel)\b",nm): return "church"
    if a in("school","university","college","kindergarten") or b in("school","university","college") or "school" in pr or "educational" in pt: return "school"
    if o.get("tourism") in("museum","gallery") or b=="museum" or "museum" in nm: return "museum"
    if a=="embassy" or "embassy" in nm or o.get("office")=="diplomatic" or "embassy" in pt: return "embassy"
    if o.get("tourism")=="hotel" or b=="hotel" or "hotel" in pt and "apart" not in pt: return "hotel"
    if b in("government","civic","public") or o.get("office")=="government" or a in("courthouse","townhall","police","fire_station","library","post_office") or re.search(r"department of|federal building|courthouse",nm): return "government"
    if a=="parking" or b in("parking","garage","garages") and area>500: return "parking"
    if b in("garage","garages","shed","carport") or area<45 and ht<5.5: return "garage"
    if "resid" in pt or "condo" in pt or b in("house","terrace","residential","apartments","semidetached_house","detached","dormitory"): return "apartments" if area>260 and ht>10 or b in("apartments","dormitory") or re.search("apart|condo.*(elev|vert)",pt) and ht>9 else "rowhouse" if b not in("detached",) and "detached" not in pt.replace("semi-detached","") else "house"
    if "office" in pt or b=="office" or o.get("office"): return "office"
    if "store" in pt or "retail" in pt or "restaurant" in pt or "commercial" in pt or b in("retail","commercial","supermarket") or o.get("shop") or a in("restaurant","bar","cafe","bank","fast_food","theatre"): return "retail" if ht<14 else "office"
    if "industrial" in pt or "warehouse" in pt or b in("industrial","warehouse"): return "industrial"
    if "dwell" in pr or "flat" in pr: return "rowhouse" if area<260 else "apartments"
    return "rowhouse" if area<220 and ht<15 else "office" if ht>14 else "other"
def meta_out(M):
    ST=[];SN=[]
    for f in feats("subblock"):
        if not f["g"] or not f["g"].get("paths"): continue
        a=f["a"]; n=norm(f"{a.get('STREETNAME') or ''} {a.get('STREETTYPE') or ''}"); 
        if a.get("STREETNAME") and "ALLEY" not in n and "ALY" not in n:
            for p in f["g"]["paths"]: 
                if len(p)>1: ST.append(shapely.LineString([(q[0]-OX,OY-q[1]) for q in p])); SN.append((n,(a.get("ROUTENAME") or n)))
    T=STRtree(ST); AD={}
    if (RAW/"vec/addr.json").exists():
        L=feats("addr"); k=[f for f in L if f["g"] and "x" in f["g"]]; pt=shapely.points([(f["g"]["x"]-OX,OY-f["g"]["y"]) for f in k]); i,j=S["tree"].query(pt,"dwithin",1.) ; dd=shapely.distance(pt[i],S["P"][j])
        for q in np.argsort(dd):
            a=k[i[q]]["a"]; s=a.get("ADDRESS") or a.get("FULLADDRESS")
            if s and dd[q]<1.: AD.setdefault(int(j[q]),s)
    n=0
    with open(RAW/"tmp_bldmeta.jsonl","w") as f:
        for b,m in sorted(M,key=lambda q:q[0]):
            p=S["P"][b]; A=S["attr"][b]; o,h,s=A.get("osm",{}),A.get("hist",{}),A.get("ssl",{}); c=p.centroid; r=R[b]; ht=m["h"]
            osa=f"{o['addr:housenumber']} {o['addr:street']}" if "addr:street" in o and "addr:housenumber" in o else None
            ad=AD.get(b) or osa or h.get("ADDRESS") or s.get("PREMISEADD"); want=norm(re.sub(r"^[\d\-/ ]+[A-Z]?\s+","",ad)) if ad else None
            fr=sorted(m.pop("st").items(),key=lambda q:-q[1]); G=[]   # merge bearings within 12 degrees
            for az,L in fr:
                for g in G:
                    if abs((az-g[0]+180)%360-180)<12: g[1]+=L; break
                else: G.append([az,L])
            best=None
            for az,L in sorted(G,key=lambda g:-g[1])[:6]:
                n_=(math.sin(math.radians(az)),-math.cos(math.radians(az))); q=shapely.LineString([(c.x,c.y),(c.x+n_[0]*(70+math.sqrt(p.area)),c.y+n_[1]*(70+math.sqrt(p.area)))]); hit=T.query(q,"intersects"); 
                if len(hit): k=min(hit,key=lambda k:ST[k].distance(p)); nm,full=SN[k]; d=ST[k].distance(p)
                else: nm=full=None; d=99
                sc=L/max(1,p.length)+(1.5 if want and nm==want else 0)-d*.004
                if best is None or sc>best[0]: best=(sc,az,full or nm,round(L,1))
            if best is None or best[2] is None:
                k=T.nearest(p); best=(0,best[1] if best else None,SN[k][1],0)
            if best[1] is None and S["desc"][b]!="Canopy Structure":   # no street front: the side of the box that looks at the nearest street
                k=T.nearest(p); q=ST[k].interpolate(ST[k].project(c)); v=math.degrees(math.atan2(q.x-c.x,-(q.y-c.y))); co=np.asarray(p.minimum_rotated_rectangle.exterior.coords); e=co[1]-co[0]; z=math.degrees(math.atan2(e[0],-e[1])); best=(0,round(min((z+90*i for i in range(4)),key=lambda t:abs((t-v+180)%360-180))%360,1),SN[k][1],0)
            u=use_of(o,h,s,p.area,ht,S["desc"][b])
            rec=dict(id=f"b{b}",cx=round(c.x,2),cz=round(c.y,2),base=m["base"],h=ht,top=m["top"],g=[round(x,2) for x in r["g"]],storeys=storeys(ht,p.area,u,o,h),area=round(p.area,1),len=round(p.length,1),tile=f"{S['tile'][b][0]}_{S['tile'][b][1]}",desc=S["desc"][b],src=r["src"],levels=len(r["planes"]),street=best[2],bearing=best[1],fronts=[[a_,round(l,1)] for a_,l in G[:4]],addr=ad,use=u,**{k:v for k,v in A.items()})
            f.write(json.dumps(rec,separators=(",",":"))+"\n"); n+=1
        if (C/"skyline.jsonl").exists(): f.write(open(C/"skyline.jsonl").read())   # far-only buildings outside the box ("far":1)
    os.replace(RAW/"tmp_bldmeta.jsonl",RAW/"bldmeta.jsonl"); print("meta",n)
