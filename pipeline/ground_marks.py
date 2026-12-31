"""Road paint, kerb tops, gutters, covers and grates as thin overlay quads. Used by ground.py.
Subblock lines: OB traffic follows the digitised direction, IB runs against it; right of the line = OB side."""
import math,numpy as np,shapely
from shapely.geometry import LineString,Point,box
from shapely.strtree import STRtree
import ground as g_,ground_bike
from config import *
BASKET=[(-1977.75,-1285.15,0),(-1976.55,-1281.95,1)] # large slotted grates (x,z, 1 with an iron opening in the kerb) that the survey lacks: at the bridge to Thompson Boat Center, off the 2025 orthophoto and a 2010 photo
W=(205,204,197); Y=(196,142,38); RED=(112,48,42); GRN=(48,104,70)
class M:
    def __init__(s,r,i,j,out,dout):
        s.r=r; s.o=g_.Out(i*TILE+128,j*TILE+128); s.x0,s.z0=i*TILE,j*TILE; s.box=box(s.x0,s.z0,s.x0+TILE,s.z0+TILE); s.T=[]
        for O in (dout,out):
            if not O.p: s.T.append(None); continue
            p=np.vstack(O.p)[:,:3]/g_.Q+[O.c[0],0,O.c[1]]; m=np.vstack(O.p)[:,3]; t=np.concatenate(O.i).reshape(-1,3); a,b,c=p[t[:,0]],p[t[:,1]],p[t[:,2]]; ar=(b[:,2]-a[:,2])*(c[:,0]-a[:,0])-(b[:,0]-a[:,0])*(c[:,2]-a[:,2]); k=(ar>1e-3)&(m[t[:,0]]!=19); t=t[k]
            s.T.append((p,t,STRtree(shapely.polygons(p[t][:,:,[0,2]])) if len(t) else None))
        s.pts=[];s.tri=[];s.mat=[];s.col=[];s.lift=[];s.ang=[];s.n=0
    def add(s,P,T,mat,col,lift=0.,y=None,ang=0):
        P=np.asarray(P,float).reshape(-1,2); T=np.asarray(T).reshape(-1,3); s.pts.append(np.c_[P,np.full(len(P),np.nan) if y is None else y]); s.tri.append(T+s.n); s.mat.append(np.full(len(P),g_.MAT[mat])); s.col.append(np.tile(col,(len(P),1))); s.lift.append(np.full(len(P),lift)); s.ang.append(np.broadcast_to(np.asarray(ang),len(P))); s.n+=len(P)
    def mine(s,x,z): return s.x0<=x<s.x0+TILE and s.z0<=z<s.z0+TILE
    def quads(s,A,mat,col,lift=0.,y=None,ang=0):
        """A: n x 4 x 2 corners in order"""
        A=np.asarray(A,float); 
        if not len(A): return
        c=A.mean(1); k=(c[:,0]>=s.x0)&(c[:,0]<s.x0+TILE)&(c[:,1]>=s.z0)&(c[:,1]<s.z0+TILE); A=A[k]; y=None if y is None else y[k].reshape(-1); ang=np.repeat(ang[k],4) if np.ndim(ang) else ang; n=len(A)
        if n: b=np.arange(n)[:,None]*4; s.add(A.reshape(-1,2),np.vstack([np.hstack([b,b+1,b+2]),np.hstack([b,b+2,b+3])]),mat,col,lift,y,ang)
    def strip(s,P,w,mat,col,mask=None,lift=0.):
        """constant or per-point width ribbon along P; mask per segment"""
        P=np.asarray(P,float); 
        if len(P)<2: return
        d=np.gradient(P,axis=0); n=np.c_[-d[:,1],d[:,0]]/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6); w=np.broadcast_to(np.asarray(w,float),len(P))[:,None]/2; a,b=P-n*w,P+n*w; q=np.stack([a[:-1],a[1:],b[1:],b[:-1]],1); s.quads(q if mask is None else q[mask],mat,col,lift)
    def done(s):
        if not s.n: return s.o
        P=np.vstack(s.pts); T=np.vstack(s.tri); y=P[:,2].copy(); need=np.nonzero(np.isnan(y))[0]; best=np.full(len(need),np.nan); q=shapely.points(P[need][:,:2])
        for t in s.T:
            if t is None or t[2] is None: continue
            pi,ti=t[2].query(q,predicate="intersects"); v=t[0][t[1][ti]]; a,b,c=v[:,0],v[:,1],v[:,2]; X=P[need[pi]]; dx,dz=X[:,0]-a[:,0],X[:,1]-a[:,2]; bx,bz,cx,cz=b[:,0]-a[:,0],b[:,2]-a[:,2],c[:,0]-a[:,0],c[:,2]-a[:,2]; D=bx*cz-cx*bz; u=(dx*cz-cx*dz)/D; w=(bx*dz-dx*bz)/D; yy=a[:,1]+u*(b[:,1]-a[:,1])+w*(c[:,1]-a[:,1]); np.fmax.at(best,pi,yy) if t is s.T[0] else None
            if t is s.T[1]:
                b2=np.full(len(need),np.nan); np.fmin.at(b2,pi,yy); best=np.where(np.isnan(best),b2,best)
        miss=np.isnan(best); 
        if miss.any(): best[miss]=s.r.h("Hr",P[need[miss]][:,:2])
        y[need]=best; y+=.010+np.concatenate(s.lift); a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]]; f=(b[:,1]-a[:,1])*(c[:,0]-a[:,0])-(b[:,0]-a[:,0])*(c[:,1]-a[:,1])<0; T[f]=T[f][:,[0,2,1]]
        s.o.add(np.c_[P[:,0],y,P[:,1]],np.tile([0.,1,0],(len(P),1)),np.concatenate(s.mat),0,np.vstack(s.col),np.concatenate(s.ang),T); return s.o
def init(r):
    f=r.f; r.stI=[k for k,x in enumerate(f) if x[5]=="street"]; r.st=STRtree([f[k][0] for k in r.stI]); r.xwI=[k for k,x in enumerate(f) if x[5]=="xw"]; r.xw=STRtree([f[k][0] for k in r.xwI]); r.inI=[k for k,x in enumerate(f) if x[5]=="inter"]; r.int=STRtree([f[k][0] for k in r.inI]); r.mk_=r.V["markings"]; r.mt=STRtree(shapely.points([(m[2],m[3]) for m in r.mk_])); r.gt=STRtree(shapely.points(r.V["grate"])); r.kb={}
def has(t,x,z): return len(t.query(Point(x,z),predicate="intersects"))>0
def num(v):
    try: return int(float(v or 0))
    except Exception: return 0
def chords(poly,C,V,R_):
    """interval (lo,hi) of poly along V through each centre, the one holding or nearest 0"""
    L=shapely.linestrings(np.stack([C-V*R_,C+V*R_],1)); I=shapely.intersection(L,poly); o=np.full((len(C),2),np.nan)
    for k,q in enumerate(I):
        b=None
        for p in shapely.get_parts(q):
            if p.geom_type!="LineString" or p.length<.3: continue
            c=shapely.get_coordinates(p); t=(c-C[k])@V[k] if V.ndim==2 else (c-C[k])@V; a,e=t.min(),t.max(); d=0 if a<=0<=e else min(abs(a),abs(e))
            if b is None or d<b[0]: b=(d,a,e)
        if b and b[0]<4: o[k]=b[1:]
    return o
def crosswalks(m):
    r=m.r
    for q in r.xw.query(m.box.buffer(1),predicate="intersects"):
        P=r.f[r.xwI[q]][0]; seen=[]; arms=[]
        if P.area<4 or ground_bike.brickwalk(m,P): continue
        for li in r.sbt.query(P,predicate="intersects"):
            a,L=r.V["subblock"][li]
            if num(a["TOTALTRAVELLANES"])<1 and a["ROADTYPE"]!="1": continue
            for p in shapely.get_parts(L.intersection(P)):
                if p.geom_type=="LineString" and 1.4<p.length<11:
                    c=shapely.get_coordinates(p); u=c[-1]-c[0]; arms.append((c[0]*.5+c[-1]*.5,u/np.linalg.norm(u),p.length,a))
        if not arms:
            c=shapely.get_coordinates(P.minimum_rotated_rectangle)
            if len(c)<4: continue
            e0,e1=c[1]-c[0],c[2]-c[1]; l0,l1=np.linalg.norm(e0),np.linalg.norm(e1); u,w=(e1/l1,l1) if l0>l1 else (e0/l0,l0)
            if max(l0,l1)/max(min(l0,l1),.1)<1.15 or w>8: continue
            arms.append(((c[0]+c[2])/2,u,w,None))
        for mid,u,w,a in arms:
            v=np.array([-u[1],u[0]]); ks=np.arange(-26,27); t=ks*1.22; tt=np.r_[t-.3,t,t+.3]; C=mid+v*tt[:,None]; ch=chords(P,C,np.tile(u,(len(C),1)),w*.9+3.); n=len(t); A,B,D=ch[:n],ch[n:2*n],ch[2*n:]; Q=[]
            for sg in (1,-1):
                miss=0
                for k in (range(26,53) if sg>0 else range(25,-1,-1)):
                    ok=not np.isnan([A[k],B[k],D[k]]).any() and 1.<B[k][1]-B[k][0]<w*1.55+1.2
                    if not ok:
                        miss+=1
                        if miss>7: break
                        continue
                    miss=0; c=mid+v*t[k]+u*B[k].mean()
                    if any((c[0]-x)**2+(c[1]-z)**2<1.1 for x,z in seen): continue
                    seen.append(c); b0,b1=mid+v*(t[k]-.3),mid+v*(t[k]+.3); Q.append([b0+u*(A[k][0]+.1),b0+u*(A[k][1]-.1),b1+u*(D[k][1]-.1),b1+u*(D[k][0]+.1)])
            Z=[]
            for a0,a1,c1,c0 in Q: # long bars follow humps
                n=1 if np.linalg.norm(a1-a0)<3.2 else int(np.linalg.norm(a1-a0)//2.2)+1
                for z in range(n): f0,f1=z/n,(z+1)/n; Z.append([a0+(a1-a0)*f0,a0+(a1-a0)*f1,c0+(c1-c0)*f1,c0+(c1-c0)*f0])
            m.quads(Z,"lineWhite",W)
            if a is None: continue
            oneway=a["SUMMARYDIRECTION"] in("OB","IB")
            for d,sg in (("OB",1),("IB",-1)):   # stop bar on the approach side
                if a["SUMMARYDIRECTION"] not in(d,"BD"): continue
                c=mid-u*sg*(w/2+1.5)
                if not m.mine(*c) or not has(r.st,*(c-u*sg*1.)) : continue
                S=[r.f[r.stI[k]][0] for k in r.st.query(Point(*c),predicate="intersects")]
                if not S: continue
                e=chords(S[0],c[None],v[None],22.)[0]
                if np.isnan(e).any() or e[1]-e[0]<3: continue
                lo,hi=(e[0]+.35,e[1]-.35) if oneway else (.15,e[1]-.35) if sg>0 else (e[0]+.35,-.15)
                if num(a["TOTALPARKINGLANES"])>=2 and hi-lo>7.5: hi-=0
                lo,hi=ground_bike.stop(r,a,c,lo,hi,sg)
                if hi-lo>1.5: b=c-u*.27; x=np.linspace(lo,hi,max(2,int((hi-lo)/3)+1)); m.quads([[b+v*p,b+v*q_,b+v*q_+u*.54,b+v*p+u*.54] for p,q_ in zip(x[:-1],x[1:])],"lineWhite",W)
BUSX=(("14TH ST NW",(-1420,-560)),("16TH ST NW",(-3000,-1250)))
def lanes(m):
    r=m.r
    for li in r.sbt.query(m.box.buffer(6)):
        a,L=r.V["subblock"][li]; nO,nI,nB=num(a["TOTALTRAVELLANESOUTBOUND"]),num(a["TOTALTRAVELLANESINBOUND"]),num(a["TOTALTRAVELLANESBIDIRECTIONAL"])
        if nO+nI+nB<1 or L.length<6 or a["ROADTYPE"] in("4","5"): continue
        S=np.arange(0,L.length+.01,2.); S[-1]=L.length; P=shapely.get_coordinates(shapely.line_interpolate_point(L,S)); d=np.gradient(P,axis=0); d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6); v=np.c_[-d[:,1],d[:,0]]
        cand=[r.f[r.stI[k]][0] for k in r.st.query(L.buffer(4),predicate="intersects")]
        if not cand: ground_bike.wide(m,a,L,P,v,S); continue
        U=shapely.unary_union(cand); shapely.prepare(U); IN=shapely.contains_xy(U,P); st=L.length; name=a["ROUTENAME"] or ""
        E=chords(U,P,v,24.); good=~np.isnan(E).any(1)
        if good.sum()<2: ground_bike.wide(m,a,L,P,v,S); continue
        div=~IN&good; 
        if div.mean()>.5: # line sits on a median: handle each carriageway
            for side,n in ((1,nO),(-1,nI)):
                C=P+v*side*.0; Lq=shapely.intersection(shapely.linestrings(np.stack([P,P+v*side*26],1)),U); iv=np.full((len(P),2),np.nan)
                for k,q in enumerate(Lq):
                    pp=[x for x in shapely.get_parts(q) if x.geom_type=="LineString" and x.length>2.5]
                    if pp: c=np.abs((shapely.get_coordinates(pp[0])-P[k])@v[k]); iv[k]=c.min(),c.max()
                if np.isnan(iv).any(1).mean()>.5: continue
                lo,hi=np.nanmedian(iv,0); lo,hi=ground_bike.divided(m,a,P,S,U,side,lo,hi)
                for k in range(1,n): dash(m,U,P,v*side,S,lo+(hi-lo)*k/n)
            continue
        kl,kr=np.nanmedian(E[good],0)
        if kr-kl<4.5: continue
        pk=num(a["TOTALPARKINGLANES"]); one=a["SUMMARYDIRECTION"] if a["SUMMARYDIRECTION"] in("OB","IB") else None
        pO=1 if pk>=2 or (pk==1 and one!="IB") else 0; pI=1 if pk>=2 or (pk==1 and one=="IB") else 0
        # bike lanes live in ground_bike.py: it paints them and says where the travel way ends on each side
        nO,nI,nB=ground_bike.lanes_fix(a,P,nO,nI,nB); bO,bI=ground_bike.lay(m,a,P,v,S,U,kl,kr,pO,pI); penn=ground_bike.penn_block(a,P)
        def side(sg,kerb,park):
            if park and not penn: tees(m,U,P,v,S,kerb,kerb-sg*2.3); return kerb-sg*2.3
            return kerb
        a1=side(1,kr,pO) if bO is None else bO; a0=side(-1,kl,pI) if bI is None else bI; n=nO+nI+nB
        if a1-a0<2.6: continue
        cen=None; lw=(a1-a0)/n; edges=[a0+lw*k for k in range(1,n)]
        mid=ground_bike.middle(a,P,S,U,r) # a two-way track down the middle of the avenue
        if mid:
            lo,hi=mid; nI_,nO_=ground_bike.split(a0,mid,a1); edges=[a0+(lo-a0)*k/nI_ for k in range(1,nI_)]+[hi+(a1-hi)*k/nO_ for k in range(1,nO_)]; lw=float(np.median(lo-a0+a1-hi))/(nI_+nO_)
            for e in edges: dash(m,U,P,v,S,e)
        else:
            for k,e in enumerate(edges,1):
                if one is None and nB==0 and k==nI and nO: 
                    if a["DOUBLEYELLOW_LINE"]=="Yes" or n>=3: dbl(m,U,P,v,S,e)
                elif one is None and nB and k in(nI,nI+nB) and n>1: solid(m,U,P,v,S,e,.1,Y)
                else: dash(m,U,P,v,S,e)
        z=P[:,1].mean(); xb=[b for q,b in BUSX if q==name and b[0]<z<b[1]]
        if ground_bike.busx(a,P): xb=[1]
        if (a["BUSLANE_OUTBOUND"] or (xb and nO>1)) and nO: red(m,U,P,v,S,a1-lw+.1,a1-.05)
        if (a["BUSLANE_INBOUND"] or (xb and nI>1)) and nI: red(m,U,P,v,S,a0+.05,a0+lw-.1)
        # turn and through arrows where the inventory has one, in the nearest lane
        for q in r.mt.query(L.buffer(14,cap_style="flat"),predicate="intersects"):
            t,k,x,zz=r.mk_[q]
            if k not in(10,11,12) or not m.mine(x,zz) or not shapely.contains_xy(U,x,zz): continue
            s0=L.project(Point(x,zz)); i=min(len(P)-1,int(s0/2)); off=(np.array([x,zz])-P[i])@v[i]; ln=int(np.clip((off-a0)//lw,0,n-1))
            if mid: continue
            c=P[i]+v[i]*(a0+lw*(ln+.5)); sg=1 if (one=="OB" or (one is None and ln>=nI)) else -1; f=d[i]*sg; edge=(ln==0 or ln==nI) if sg>0 else (ln==n-1 or ln==nI-1); redge=(ln==n-1) if sg>0 else ln==0
            arrow(m,c,f,"L" if k==11 and edge else "R" if redge and k!=10 else "S")
        rng=np.random.default_rng(int(abs(P[0][0]*7+P[0][1]*13))) # covers
        for s0 in np.arange(rng.uniform(4,20),L.length-3,rng.uniform(22,38)):
            i=min(len(P)-1,int(s0/2)); o=a0+lw*(rng.integers(n)+rng.uniform(.3,.7)); g=rng.random()
            if not(mid and mid[0][i]-.4<o<mid[1][i]+.4): disc(m,U,P[i]+v[i]*o,.34 if g<.75 else .16)
def inside(U,P,marg=0): return shapely.contains_xy(U,P)
def seg(m,U,P,v,S,off,a,b): 
    """ribbon points between arclengths"""
    x=np.unique(np.r_[a,np.arange(math.ceil(a/2.5)*2.5,b,2.5),b]); f=lambda A:np.c_[np.interp(x,S,A[:,0]),np.interp(x,S,A[:,1])]; o=np.interp(x,S,off) if np.ndim(off) else off; return f(P)+f(v)*(o[:,None] if np.ndim(off) else o)
def put(m,U,Q,w,mat,col):
    if len(Q)<2: return
    c=(Q[1:]+Q[:-1])/2; k=shapely.contains_xy(U,c)&shapely.contains_xy(U,Q[1:])&shapely.contains_xy(U,Q[:-1])
    if k.any(): m.strip(Q,w,mat,col,k)
def solid(m,U,P,v,S,o,w=.12,col=W): put(m,U,seg(m,U,P,v,S,o,1.,S[-1]-.6) if S[-1]>3 else P[:0],w,"lineYellow" if col is Y else "lineWhite",col)
def dbl(m,U,P,v,S,o): solid(m,U,P,v,S,o-.13,.11,Y); solid(m,U,P,v,S,o+.13,.11,Y)
def dash(m,U,P,v,S,o,col=W,on=3.,per=12.,w=.12):
    for a in np.arange(1.5,S[-1]-on,per): put(m,U,seg(m,U,P,v,S,o,a,a+on),w,"lineYellow" if col is Y else "lineWhite",col)
def hatch(m,U,P,v,S,o0,o1):
    q=[]; i=np.arange(2,len(P)-1); 
    for k in i[::2]:
        a=P[k]+v[k]*o0; b=P[k]+v[k]*o1+(P[k]-P[k-1])*.35; d=(P[k]-P[k-1]); d=d/max(np.linalg.norm(d),1e-6)*.16
        if shapely.contains_xy(U,*a) and shapely.contains_xy(U,*b): q.append([a,b,b+d,a+d])
    m.quads(q,"lineWhite",W)
def tees(m,U,P,v,S,kerb,x):
    s=1 if kerb>x else -1; q=[]
    for a in np.arange(4,S[-1]-3,6.4):
        c=seg(m,U,P,v,S,x,a,a+.1)[0]; i=min(len(P)-1,int(a/2)); n=v[i]*s; t=np.array([n[1],-n[0]])
        if shapely.contains_xy(U,*c): q+=[[c-t*.45,c+t*.45,c+t*.45+n*.1,c-t*.45+n*.1],[c-t*.05+n*.1,c+t*.05+n*.1,c+t*.05+n*.75,c-t*.05+n*.75]]
    m.quads(q,"lineWhite",W)
def red(m,U,P,v,S,a,b): put(m,U,seg(m,U,P,v,S,(a+b)/2,.5,S[-1]-.3),b-a,"busRed",RED)
def frame(c,f): f=f/np.linalg.norm(f); return lambda Q:c+np.asarray(Q,float)@np.array([[-f[1],f[0]],[f[0],f[1]]])  # local x right, y ahead
def poly(m,F,Q,mat="lineWhite",col=W,lift=.004):
    n=len(Q); m.add(F(Q),[[0,k,k+1] for k in range(1,n-1)],mat,col,lift)
def arrow(m,c,f,k):
    F=frame(c,f)
    if k=="S": poly(m,F,[(-.06,-1.4),(.06,-1.4),(.06,.45),(-.06,.45)]); poly(m,F,[(-.3,.45),(.3,.45),(0,1.5)])
    else: s=-1 if k=="L" else 1; poly(m,F,[(-.06,-1.4),(.06,-1.4),(.06,.6),(-.06,.6)]); poly(m,F,[(-.06*s,.48),(.45*s,.7),(.45*s,.86),(-.06*s,.66)]); poly(m,F,[(.4*s,.35),(1.05*s,.95),(.4*s,1.2)])
def disc(m,U,c,r_):
    if not(m.mine(*c) and shapely.contains_xy(U,*c)): return
    a=np.linspace(0,2*math.pi,13)[:-1]; m.add(c+np.c_[np.cos(a),np.sin(a)]*(r_+.06),[[0,k,k+1] for k in range(1,11)],"concrete",(112,110,106),.001); m.add(c+np.c_[np.cos(a),np.sin(a)]*r_,[[0,k,k+1] for k in range(1,11)],"cover",(74,70,66),.004)
def kerbs(m,out):
    K=getattr(out,"kerb",None)
    if not K: return
    p0,p1,n,yh,yl,brick=[np.concatenate(k) for k in zip(*K)]; ln=np.linalg.norm(p1-p0,axis=1); k=ln>.05; p0,p1,n,yh,yl,brick,ln=[a[k] for a in(p0,p1,n,yh,yl,brick,ln)]
    t=(p1-p0)/ln[:,None]*.02; a,b=p0-t,p1+t; an=np.round((np.arctan2(p1[:,1]-p0[:,1],p1[:,0]-p0[:,0])%math.pi)/math.pi*255); ins=.18; KC=np.concatenate(out.kerbc)[k] if getattr(out,"kerbc",None) else np.zeros((len(p0),2),int); brick=np.where(KC[:,1]==0,brick,KC[:,1]==2)   # DDOT inventory: granite or concrete kerb, brick or concrete gutter
    for s,mt_,c_ in((KC[:,0]!=1,"limestone",(152,149,142)),(KC[:,0]==1,"concrete",(160,155,144))): m.quads(np.stack([a[s],b[s],b[s]-n[s]*ins,a[s]-n[s]*ins],1),mt_,c_,.002,np.stack([yh[s,0],yh[s,1],yh[s,1],yh[s,0]],1),an[s])
    for br,mat,c,w in ((True,"paver",(108,70,60),.32),(False,"concrete",(122,119,112),.32)):
        s=brick==br; m.quads(np.stack([a[s],b[s],b[s]+n[s]*w,a[s]+n[s]*w],1),mat,c,.0,np.stack([yl[s,0],yl[s,1],yl[s,1],yl[s,0]],1),an[s])
    # water-meter, gas-valve and vault covers in the walk behind the kerb
    cs=np.cumsum(ln); rng=np.random.default_rng(abs(int(m.x0*31+m.z0*17))+5); L_=cs[-1] if len(cs) else 0
    for q in np.sort(rng.uniform(0,L_,int(L_/13))):
        k=int(np.searchsorted(cs,q)); 
        if ln[k]<1.: continue
        o=rng.uniform(.55,2.6); c=p0[k]+(p1[k]-p0[k])*rng.uniform(.2,.8)-n[k]*o; ty=rng.random()
        if not m.mine(*c) or m.r.h("dR",c[None])[0]>4.5 or not len(m.walk.query(Point(*c),predicate="intersects")): continue
        u=(p1[k]-p0[k])/ln[k]
        if ty<.62: r_=.09 if ty<.3 else .16 if ty<.5 else .29; a=np.linspace(0,2*math.pi,13)[:-1]; m.add(c+np.c_[np.cos(a),np.sin(a)]*(r_+.035),[[0,j,j+1] for j in range(1,11)],"concrete",(120,116,108),.001); m.add(c+np.c_[np.cos(a),np.sin(a)]*r_,[[0,j,j+1] for j in range(1,11)],"cover",(86,76,66) if ty<.4 else (74,72,70),.003)
        else:
            w,h=((.3,.42) if ty<.85 else (.62,.95)); R=lambda w,h:[[c-u*h-n[k]*w,c+u*h-n[k]*w,c+u*h+n[k]*w,c-u*h+n[k]*w]]; m.quads(R(w/2+.05,h/2+.05),"concrete",(126,122,114),.001,None,np.array([an[k]])); m.quads(R(w/2,h/2),"cover",(92,88,82),.003,None,np.array([an[k]]))
    g=m.r.V["grate"]; T=STRtree(shapely.linestrings(np.stack([p0,p1],1)))
    for q in m.r.gt.query(m.box,predicate="intersects"):
        c=Point(g[q]); i=T.query_nearest(c,max_distance=3.,all_matches=False)
        if not len(i): continue
        i=i[0]; u=(p1[i]-p0[i])/ln[i]; e=p0[i]+u*np.clip((np.array(g[q])-p0[i])@u,.5,max(.5,ln[i]-.5))+n[i]*.05; w=n[i]*.48; m.quads([[e-u*.6,e+u*.6,e+u*.6+w,e-u*.6+w]],"grate",(70,68,66),.004)
    for x,z,_ in BASKET:
        if not m.mine(x,z): continue
        c=np.array([x,z]); i=T.nearest(Point(x,z)); u=(p1[i]-p0[i])/ln[i]; k=n[i]; e=p0[i]+u*((c-p0[i])@u)+k*.05; R=lambda a0,a1,b0,b1:[e+u*a0+k*b0,e+u*a1+k*b0,e+u*a1+k*b1,e+u*a0+k*b1]; L,W=.55,.92; a=np.linspace(-L,L,10) # half length along the kerb, width, slats
        ends=np.array(R(-L,L,.35,W)); yr=m.r.h("Hr",ends); C=np.c_[ends,np.ones(4)]; pl=np.linalg.lstsq(C,yr,rcond=None)[0]; iron=(74,67,60) # one plane at road level: at the kerb the surface under a corner may be the kerb's
        for A,col,up in(([R(-L-.05,L+.05,-.02,W+.05)],iron,.006),([R(-L,L,.03,W)],(9,9,9),.0145),([R(q-.012,q+.012,.03,W) for q in a[1:-1]]+[R(a[q],a[q+1],b-.014,b+.014) for q in range(9) for b in((.26,.49,.72) if q%2 else (.15,.38,.61,.84))],iron,.023)):
            A=np.array(A); m.quads(A,"paint",col,up,A@pl[:2]+pl[2])
def courts(m):
    r=m.r
    if not hasattr(r,"ct"): r.cq=[(k,g) for k,g in r.V["rec"] if k in("Basketball court","Tennis court")]; r.ct=STRtree([g for k,g in r.cq])
    for q in r.ct.query(m.box,predicate="intersects"):
        k,g=r.cq[q]; c=shapely.get_coordinates(g.minimum_rotated_rectangle); e0,e1=c[1]-c[0],c[2]-c[1]
        if np.linalg.norm(e0)<np.linalg.norm(e1): e0,e1=e1,e0
        L,B=np.linalg.norm(e0),np.linalg.norm(e1); u=e0/max(L,.1); v=e1/max(B,.1); o=(c[0]+c[2])/2; ten=k[0]=="T"; cl,cw=(23.77,10.97) if ten else (min(25.6,L-1.5),min(15.2,B-1.5))
        n=max(1,int(round(B/18.3))) if ten else 1; across=ten and L/n>30 and False
        if L<14 or B<8: continue
        # several tennis courts sit side by side along the longer edge
        if ten and L>36.: n=int(L//16.5); fu,fv=v,u; off=[(i-(n-1)/2)*(L/n) for i in range(n)]; P0=[o+u*a for a in off]
        else: fu,fv=u,v; P0=[o]
        X=lambda p,a,b:p+fu*a+fv*b
        for p in P0:
            def ln(a,b,c_,d): z=np.linspace(0,1,max(2,int(math.hypot(c_-a,d-b)/2.5)+1)); m.strip(np.array([X(p,a+(c_-a)*t,b+(d-b)*t) for t in z]),.06,"lineWhite",W)
            h,w=cl/2,cw/2
            for a,b,c_,d in ((-h,-w,h,-w),(-h,w,h,w),(-h,-w,-h,w),(h,-w,h,w)): ln(a,b,c_,d)
            if ten:
                for a,b,c_,d in ((-h,-4.11,h,-4.11),(-h,4.11,h,4.11),(-6.4,-4.11,-6.4,4.11),(6.4,-4.11,6.4,4.11),(-6.4,0,6.4,0)): ln(a,b,c_,d)
            else:
                ln(0,-w,0,w); t=np.linspace(0,2*math.pi,25); m.strip(np.array([X(p,1.8*math.cos(x),1.8*math.sin(x)) for x in t]),.06,"lineWhite",W)
                for s_ in (1,-1):
                    for b in (-2.4,2.4): ln(s_*h,b,s_*(h-5.8),b)
                    ln(s_*(h-5.8),-2.4,s_*(h-5.8),2.4); rr=min(6.5,w-.4); t=np.linspace(-math.pi/2,math.pi/2,19); m.strip(np.array([X(p,s_*(h-1.6-rr*math.cos(x)),rr*math.sin(x)) for x in t]),.06,"lineWhite",W)
def marks(r,i,j,out,dout):
    if not hasattr(r,"mt"): init(r); r.wk=STRtree([x[0] for x in r.f if x[5]=="walk"])
    m=M(r,i,j,out,dout); m.walk=r.wk; kerbs(m,out); k0=len(m.pts); crosswalks(m); lanes(m); ground_bike.extras(m)
    import ground_marks_chinatown as ct; ct.clear(m,k0); ct.lay(m) # 7th and H Streets NW, traced by hand
    for l,w in getattr(r,"rails",[]): # old streetcar rails in the setts of O and P Streets NW (ground_pave.py)
        if l.intersects(m.box): m.strip(shapely.get_coordinates(shapely.segmentize(l,2.5)),w,"cover",(104,98,92) if w>.06 else (40,38,36),None,.004)
    import ground_marks_howard as hw; hw.lay(m) # Greene Stadium
    courts(m); return m.done()
