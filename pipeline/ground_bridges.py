"""Substructure of bridges: masonry arches for Arlington Memorial and Key Bridge, columns and wall piers elsewhere. Quads in world space, bucketed by tile."""
import math,numpy as np,shapely,collections
from shapely.geometry import Point
from config import *
ARCH=[ # centre lon/lat pick, spans, pier width, fraction of rise kept over crown, open spandrel, tint
 dict(at=(-1739,229),n=9,pier=5.2,crown=1.5,spring=2.2,open=False,c=(176,168,152)),
 dict(at=(-2906,-1539),n=7,pier=7.0,crown=2.2,spring=3.0,open=True,c=(178,166,142))]
def build(r):
    B=collections.defaultdict(list)  # tile -> [(p0..p3 (4x3), normal, mat, col)]
    def q(P,n,mat,c): P=np.asarray(P,float); m=P.mean(0); B[(int(m[0]//TILE),int(m[2]//TILE))].append((P,n,mat,c))
    def boxy(c,u,hu,hv,y0,y1,mat,col):
        v=np.array([-u[1],u[0]]); K=[c+u*hu+v*hv,c-u*hu+v*hv,c-u*hu-v*hv,c+u*hu-v*hv]
        for a,b in zip(K,K[1:]+K[:1]): d=b-a; n=np.array([d[1],0,-d[0]])/np.linalg.norm(d); n=n if n[[0,2]]@((a+b)/2-c)>0 else -n; q([[a[0],y1,a[1]],[b[0],y1,b[1]],[b[0],y0,b[1]],[a[0],y0,a[1]]],n,mat,col)
    skip=[]
    for A in ARCH:
        k=r.dt.nearest(Point(*A["at"])); D=r.deck[k]; skip.append(D.buffer(3)); c=shapely.get_coordinates(D.minimum_rotated_rectangle); e0,e1=c[1]-c[0],c[2]-c[1]; l0,l1=np.linalg.norm(e0),np.linalg.norm(e1); u=e0/l0 if l0>l1 else e1/l1; v=np.array([-u[1],u[0]]); o=(c[0]+c[2])/2; L=max(l0,l1); W=D.area/L/2-.35
        # keep to the water plus the banks
        t=np.arange(-L/2,L/2,1.); P=o+u*t[:,None]; low=r.h("Hl",P); wet=np.nonzero(low<1.6)[0]; a,b=t[wet[0]]-3,t[wet[-1]]+3; n=A["n"]; sp=(b-a)/n; dy=lambda s:float(np.median(r.h("Ht",o+u*s+v*np.linspace(-W*.5,W*.5,5)[:,None]))); col=A["c"]; mat=2
        for i in range(n):
            s0,s1=a+sp*i+A["pier"]/2,a+sp*(i+1)-A["pier"]/2; m=22; s=np.linspace(s0,s1,m+1); top=np.array([dy(x) for x in s])-.6; cr=top[m//2]-A["crown"]; x=(s-(s0+s1)/2)/((s1-s0)/2); arc=A["spring"]+(cr-A["spring"])*np.sqrt(np.maximum(0,1-np.abs(x)**2.2)); arc[[0,-1]]=A["spring"]-2
            for sg in (1,-1):
                e=o+v*sg*W
                for k in range(m):
                    p,p1=e+u*s[k],e+u*s[k+1]; th=1.5 if A["open"] else 99; hi0,hi1=min(top[k],arc[k]+th),min(top[k+1],arc[k+1]+th); q([[p[0],hi0,p[1]],[p1[0],hi1,p1[1]],[p1[0],arc[k+1],p1[1]],[p[0],arc[k],p[1]]],np.array([v[0]*sg,0,v[1]*sg]),mat,col)
                    if A["open"] and k%2==0 and top[k]-hi0>.8: boxy(e+u*s[k]-v*sg*.7,u,.45,.7,hi0-.3,top[k],mat,col)
            for k in range(m):
                p,p1=o+u*s[k],o+u*s[k+1]; d=np.array([-(arc[k+1]-arc[k]),0]); nn=np.array([u[0]*(arc[k+1]-arc[k]),-(s[k+1]-s[k]),u[1]*(arc[k+1]-arc[k])]); nn/=np.linalg.norm(nn); q([[*(p+v*W)[[0]],arc[k],(p+v*W)[1]],[(p1+v*W)[0],arc[k+1],(p1+v*W)[1]],[(p1-v*W)[0],arc[k+1],(p1-v*W)[1]],[(p-v*W)[0],arc[k],(p-v*W)[1]]],nn,mat,tuple(int(z*.9) for z in col))
                if A["open"]: q([[(p+v*W)[0],arc[k]+1.5,(p+v*W)[1]],[(p1+v*W)[0],arc[k+1]+1.5,(p1+v*W)[1]],[(p1-v*W)[0],arc[k+1]+1.5,(p1-v*W)[1]],[(p-v*W)[0],arc[k]+1.5,(p-v*W)[1]]],-nn,mat,col) if min(top[k],top[k+1])>arc[k]+1.6 else None
        for i in range(n+1):
            s=a+sp*i; c_=o+u*s; boxy(c_,u,A["pier"]/2,W+.9,-1.5,dy(s)-.5,mat,col); boxy(c_,u,A["pier"]/2+.7,W+1.8,-1.5,A["spring"]+.6,3,tuple(int(z*.88) for z in col))
    # everything else: columns under OSM bridge centrelines
    sk=shapely.unary_union(skip); st=[r.f[k][0] for k in range(len(r.f)) if r.f[k][5] in("street","inter","xw","hid")]; T=shapely.STRtree(st); done=[]
    for t,l in r.V["hw"]:
        if t.get("bridge") in(None,"no") or t.get("highway") not in("motorway","trunk","primary","secondary","tertiary","motorway_link","trunk_link","primary_link","secondary_link","residential") or l.length<26: continue
        w=(int(t["lanes"]) if t.get("lanes","").isdigit() else 2)*3.6
        for s in np.arange(16,l.length-8,27.):
            p=np.array(l.interpolate(s).coords[0]); p2=np.array(l.interpolate(min(l.length,s+1)).coords[0])-np.array(l.interpolate(max(0,s-1)).coords[0]); u=p2/max(np.linalg.norm(p2),1e-6); v=np.array([-u[1],u[0]])
            if sk.contains(Point(*p)): continue
            di=r.dt.query(Point(*p),predicate="intersects")
            if not len(di): continue
            D=r.deck[di[0]]; P=p[None]; y1=float(r.h("Ht",P)[0])-1.; y0=float(r.h("Hl",P)[0])
            if y1-y0<3.: continue
            wet=r.H["Hl"] is not None and y0<.45; hv=min(w*.5+.6,D.boundary.distance(Point(*p)) -.6)
            if hv<.6 or any((p[0]-a)**2+(p[1]-b)**2<64 for a,b in done): continue
            if not wet:
                offs=[0.] if hv<3 else [-hv*.62,hv*.62]
                hit=[len(T.query(Point(*(p+v*k)).buffer(.9),predicate="intersects"))==0 or False for k in offs]
                # a road polygon that is the deck itself also matches, so ask the lower layer only: hidden roads
                low=[any(r.f[i][5]=="hid" for i in r.t.query(Point(*(p+v*k)).buffer(1.),predicate="intersects")) for k in offs]
                if any(low): continue
                done.append(p)
                for k in offs: boxy(p+v*k,u,.65,.65,y0-.6,y1,6,(150,145,134))
                boxy(p,u,.8,hv,y1-1.1,y1+.1,6,(154,149,138))
            else: done.append(p); boxy(p,u,1.1,hv,-1.5,y1-1.,6,(156,150,138)); boxy(p,u,1.5,hv+.6,-1.5,1.6,3,(140,136,128)); boxy(p,u,1.,hv+.3,y1-1.1,y1+.1,6,(154,149,138))
    return B
def emit(r,out,i,j):
    if not hasattr(r,"_br"): r._br=build(r)
    L=r._br.get((i,j))
    if not L: return
    X=np.array([a[0] for a in L]).reshape(-1,3); N=np.repeat(np.array([a[1] for a in L]),4,0); n=len(L); p=X.reshape(n,4,3); g=np.cross(p[:,1]-p[:,0],p[:,3]-p[:,0]); nn=N[::4]; flip=(g*nn).sum(1)<0; b=np.arange(n)[:,None]*4; t=np.stack([b,b+1,b+3,b+1,b+2,b+3],1)[:,:,0]; t[flip]=t[flip][:,[0,2,1,3,5,4]]; out.add(X,N,np.repeat([a[2] for a in L],4),0,np.repeat(np.array([a[3] for a in L]),4,0),0,t.reshape(-1))
