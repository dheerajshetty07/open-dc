"""Roof levels per building: a planar partition of the footprint into atoms, each labelled with a roof plane y = a*x + b*z + c."""
from bld_common import *
KNOWN={1986:27.,1985:29.,2397:34.}   # Cannon, Longworth (LiDAR blanked), Dock 79 (survey edge)
def fallback_h(b,p):
    """metres above ground without LiDAR"""
    a=S["attr"][b]; o=a.get("osm",{}); h=a.get("hist",{})
    if b in KNOWN: return KNOWN[b]
    try:
        if "height" in o: return float(re.findall(r"[\d.]+",o["height"])[0])
        if "building:levels" in o: return float(o["building:levels"])*3.6+1
        if h.get("STORIES"): return float(h["STORIES"])*3.7+.8
    except Exception: pass
    return 3.3 if p.area<60 else 7.5 if p.area<200 else 11 if p.area<900 else 16
def base_info(b):
    p=S["P"][b]; g0,gm,g1=outline_ground(p); X,Z=grid(p); h=sample(X,Z); m=~np.isnan(h); h=h[m]; q=None
    if len(h)>3 and m.mean()>.4 and np.percentile(h-ground(X[m],Z[m]),75)>1.6:   # else blanked, demolished or outside the survey
        q=float(np.percentile(h,75)); q=None if q-gm<1.8 else q
    return p,g0,gm,g1,h,q
def simple(b):
    p,g0,gm,g1,h,q=base_info(b); src="dsm"
    if q is None: q=gm+fallback_h(b,p); src="guess"
    return dict(atoms=[p],lab=[0],planes=[(0.,0.,q)],src=src,g=(g0,gm,g1))
# ---------------------------------------------------------------- roof3d
Q3={}
def load3():
    M=pickle.load(open(RAW/"roof3d.pkl","rb")); G=[];PL=[];Z=[]
    for r in M:
        last=None
        for k,q in r["parts"]:
            if len(q)<4: continue
            q=q.astype(float); g=Polygon(q[:,[0,2]])
            if k==3 and last is not None: G[last]=G[last].difference(shapely.make_valid(g)); continue
            last=None
            if g.area<.25: continue
            if not g.is_valid: g=shapely.make_valid(g)
            c=q[:-1].mean(0); A=np.c_[q[:-1,0]-c[0],q[:-1,2]-c[2]]; sol,*_=np.linalg.lstsq(A,q[:-1,1]-c[1],rcond=1e-4); a,b=float(sol[0]),float(sol[1])
            if math.hypot(a,b)>6 or np.abs(A@sol-(q[:-1,1]-c[1])).max()>1.2: a=b=0.
            last=len(G); G.append(g); PL.append((a,b,c[1]-a*c[0]-b*c[2])); Z.append((q[:,1].min(),q[:,1].max()))
    Q3.update(G=np.array(G),PL=PL,Z=Z,T=STRtree(G)); print("roof3d parts",len(G))
def zat(p,x,z): return p[0]*x+p[1]*z+p[2]
def grid(p,maxn=30000):
    x0,z0,x1,z1=p.bounds; st=max(.5,math.sqrt((x1-x0)*(z1-z0)/maxn)); X,Z=np.meshgrid(np.arange(x0+st/2,x1,st),np.arange(z0+st/2,z1,st)); q=p.buffer(-.7); q=p if q.is_empty or q.area<.2*p.area else q
    m=shapely.contains_xy(q,X.ravel(),Z.ravel()); return X.ravel()[m],Z.ravel()[m]
def sample(x,z):
    d=S["dsm"]; r=((z-ZMIN)*2).astype(int); c=((x-XMIN)*2).astype(int); ok=(r>=0)&(c>=0)&(r<d.shape[0])&(c<d.shape[1]); o=np.full(len(x),np.nan); o[ok]=d[r[ok],c[ok]]
    va=(x<-2650)&(z>-1000)
    if va.any(): o[va&(np.abs(o-ground(x,z))<.011)]=np.nan   # no survey over most of the Virginia side
    return o
def from3(b,p,gm,lidar):
    c=Q3["T"].query(p,"intersects")
    if not len(c): return None
    g=shapely.intersection(Q3["G"][c],p); a=shapely.area(g); k=a>.3; c,g,a=c[k],g[k],a[k]
    if not len(c) or shapely.union_all(g).area<.8*p.area: return None
    parts=[(x,Q3["PL"][i],Q3["Z"][i]) for x,i in zip(g,c)]
    med=None
    if lidar:
        X,Z=grid(p); h=sample(X,Z); m=~np.isnan(h); X,Z,h=X[m],Z[m],h[m]
        if len(h)>5:
            y=np.full(len(h),-99.)
            for x,pl,(z0,z1) in parts: q=shapely.contains_xy(x,X,Z); y[q]=np.maximum(y[q],np.clip(zat(pl,X[q],Z[q]),z0-.3,z1+.3))
            q=y>-90; e=h[q]-y[q]; med=float(np.median(e)); r=np.abs(e-np.clip(med,-1,1)); ok=(r<2.2).mean()
            if abs(med)>1.6 or ok<(.62 if p.area<300 else .72): return None
            med=float(np.clip(med,-1,1)) if abs(med)>.3 else 0.
            n=[]
            for x,pl,z in parts:   # planes of something that is gone (or belongs to a taller neighbour)
                X,Z=grid(x.buffer(.8),900); hh=sample(X,Z); c_=x.centroid
                if len(hh) and np.nanmax(hh)<min(z[1],zat(pl,c_.x,c_.y))-2.2: continue
                n.append((x,pl,z))
            if len(n)<len(parts):
                if not n or shapely.union_all([x for x,_,_ in n]).area<.75*p.area: return None
                parts=n
    elif np.median([zat(pl,x.centroid.x,x.centroid.y) for x,pl,_ in parts])-gm<2: return None
    if med: parts=[(x,(pl[0],pl[1],pl[2]+med),(z[0]+med,z[1]+med)) for x,pl,z in parts]
    return parts
# ---------------------------------------------------------------- overlay
def overlay(p,parts,small):
    """parts [(poly, plane, (zmin,zmax))], highest wins -> atoms, labels, planes"""
    PL=[];key=[];flat=[];RG={}
    for x,pl,(z0,z1) in parts:
        s=math.hypot(pl[0],pl[1])
        if s<.05 and z1-z0<.8: c=x.centroid; flat.append((zat(pl,c.x,c.y),x.area,len(key))); key.append(None)
        else:
            j=next((j for j,q in enumerate(PL) if abs(q[0]-pl[0])<.04 and abs(q[1]-pl[1])<.04 and abs(zat(q,x.centroid.x,x.centroid.y)-zat(pl,x.centroid.x,x.centroid.y))<.12),None)
            if j is None: PL.append(pl); j=len(PL)-1
            key.append(j)
    flat.sort(); g=[]
    for f in flat:
        if g and f[0]-g[-1][0][0]<.45: g[-1].append(f)
        else: g.append([f])
    for q in g:
        PL.append((0.,0.,float(np.average([f[0] for f in q],weights=[f[1]+.01 for f in q])))); 
        for f in q: key[f[2]]=len(PL)-1
    for (x,pl,z),k in zip(parts,key): o=RG.get(k,(1e9,-1e9)); RG[k]=(min(o[0],z[0]),max(o[1],z[1]))
    def viol(q,l):
        P_=PL[l]
        if abs(P_[0])+abs(P_[1])<.03: return 0.
        c=np.asarray(q.exterior.coords); y=P_[0]*c[:,0]+P_[1]*c[:,1]+P_[2]; return max(0,RG[l][0]-y.min(),y.max()-RG[l][1])
    if len(parts)==1 and parts[0][0].area>.97*p.area: return [p],[0],[PL[key[0]]]
    ln=[shapely.boundary(p)]+[shapely.boundary(x) for x,_,_ in parts]; U=shapely.union_all(ln,grid_size=.01); A=[a for a in shapely.get_parts(shapely.polygonize([U])) if a.area>1e-4]
    rp=[a.representative_point() for a in A]; T=STRtree([x for x,_,_ in parts]); lab=[]; keep=[]
    for a,q in zip(A,rp):
        if p.distance(q)>.006: continue
        best=(-1e9,-1)
        for i in T.query(q,"intersects"):
            x,pl,z=parts[i]; y=min(max(zat(PL[key[i]],q.x,q.y),z[0]-.3),z[1]+.3)
            if y>best[0]: best=(y,key[i])
        lab.append(best[1]); keep.append(a)
    A=keep
    if not A or max(lab)<0: return None
    amin=1.6 if small else 3.
    for it in range(12):
        C=[];CL=[]
        for l in sorted(set(lab)):
            u=[a for a,m in zip(A,lab) if m==l]; u=u[0] if len(u)==1 else shapely.union_all(u)
            for q in shapely.get_parts(u):
                if q.geom_type=="Polygon": C.append(q); CL.append(l)
        E={}
        for i,q in enumerate(C):
            for ring in [q.exterior,*q.interiors]:
                c=np.round(np.asarray(ring.coords)*1000).astype(int).tolist()
                for u,v in zip(c[:-1],c[1:]): E.setdefault((min(tuple(u),tuple(v)),max(tuple(u),tuple(v))),[]).append(i)
        nb=[{} for _ in C]
        for (u,v),i in E.items():
            if len(i)==2 and i[0]!=i[1]: L=math.hypot(u[0]-v[0],u[1]-v[1])/1000; nb[i[0]][i[1]]=nb[i[0]].get(i[1],0)+L; nb[i[1]][i[0]]=nb[i[1]].get(i[0],0)+L
        ch=False; lock=set()
        for i in sorted(range(len(C)),key=lambda i:C[i].area):
            q=C[i]; l=CL[i]
            if not nb[i] or i in lock: continue
            w=2*q.area/q.length; ct=q.centroid; me=zat(PL[l],ct.x,ct.y) if l>=0 else None
            near=lambda j: abs(zat(PL[CL[j]],ct.x,ct.y)-me) if CL[j]>=0 and me is not None else 0
            bad=l<0 or q.area<amin or w<.55 
            if q.area<1e-3 and l>=0 and not bad: continue
            if not bad and q.area<14 and math.hypot(*PL[l][:2])<.05: bad=min(near(j) for j in nb[i])<.8
            if not bad: continue
            cand=[j for j in nb[i] if CL[j]>=0]
            if not cand: continue
            vi={j:viol(q,CL[j]) for j in cand}; good=[j for j in cand if vi[j]<.7]
            if not good:   # every neighbouring slope would shoot past its own height range: make a flat piece
                j=max(cand,key=lambda j:nb[i][j]); l_=CL[j]; y=float(np.clip(zat(PL[l_],ct.x,ct.y),*RG[l_])); 
                if l<0: PL.append((0.,0.,y)); RG[len(PL)-1]=(y,y); CL[i]=len(PL)-1; ch=True; lock.add(i)
                continue
            j=max(good,key=lambda j:nb[i][j]/(1+.25*near(j))); 
            CL[i]=CL[j]; lock.add(j); lock.add(i); ch=True
        A,lab=C,CL
        if not ch: break
    for i,l in enumerate(lab):
        if l>=0 and viol(A[i],l)>1.: c=A[i].representative_point(); y=float(np.clip(zat(PL[l],c.x,c.y),*RG[l])); PL.append((0.,0.,y)); RG[len(PL)-1]=(y,y); lab[i]=len(PL)-1
    k=[i for i,l in enumerate(lab) if l>=0]; A=[A[i] for i in k]; lab=[lab[i] for i in k]; us=sorted(set(lab)); return A,[us.index(l) for l in lab],[PL[u] for u in us]
# ---------------------------------------------------------------- LiDAR levels
def axis(p):
    c=np.asarray(p.exterior.coords); d=np.diff(c,axis=0); L=np.hypot(d[:,0],d[:,1]); a=np.arctan2(d[:,1],d[:,0]); return float(np.angle((L*np.exp(4j*a)).sum())/4)
def rectify(r):
    """rough raster outline in the building frame -> squared outline"""
    p=Polygon(r); p=p.simplify(.8); 
    if p.geom_type!="Polygon" or p.is_empty: return None
    c=np.asarray(p.exterior.coords)[:-1]; n=len(c); d=np.roll(c,-1,0)-c; L=np.hypot(d[:,0],d[:,1]); an=np.degrees(np.arctan2(np.abs(d[:,1]),np.abs(d[:,0]))); k=np.where(an<24,0,np.where(an>66,1,2))
    if n<4: return p
    G=[]
    for i in range(n):
        if G and k[i]!=2 and G[-1][0]==k[i]: G[-1][1].append(i)
        else: G.append([int(k[i]),[i]])
    if len(G)>1 and G[0][0]==G[-1][0]!=2: G[0][1]=G.pop()[1]+G[0][1]
    if len(G)<4: return p
    LN=[]
    for t,I in G:
        m=(c[I]+c[[(i+1)%n for i in I]])/2; w=L[I]
        if t==0: LN.append((0.,1.,float(np.average(m[:,1],weights=w))))
        elif t==1: LN.append((1.,0.,float(np.average(m[:,0],weights=w))))
        else: e=d[I[0]]/L[I[0]]; LN.append((-e[1],e[0],float(-e[1]*c[I[0]][0]+e[0]*c[I[0]][1])))
    V=[]
    for a,b in zip(LN[-1:]+LN[:-1],LN):
        det=a[0]*b[1]-a[1]*b[0]
        if abs(det)<.2: return p
        V.append(((a[2]*b[1]-a[1]*b[2])/det,(a[0]*b[2]-a[2]*b[0])/det))
    q=Polygon(V); return q if q.is_valid and .75*p.area<q.area<1.3*p.area else p
def equipment(p,r):
    """penthouses and roof structures that the LiDAR shows above the roof planes"""
    from scipy import ndimage as N; from rasterio.features import shapes; from rasterio.transform import Affine
    A,lab,PL=r; th=axis(p); ca,sa=math.cos(th),math.sin(th); o=p.centroid; c=np.asarray(p.exterior.coords)-[o.x,o.y]; u,v=c@[ca,sa],c@[-sa,ca]; g=.5 if p.area<16000 else 1.
    u0,v0=u.min(),v.min(); nu,nv=int((u.max()-u0)/g)+1,int((v.max()-v0)/g)+1; U,V=np.meshgrid(u0+(np.arange(nu)+.5)*g,v0+(np.arange(nv)+.5)*g); X=(o.x+U*ca-V*sa).ravel(); Z=(o.y+U*sa+V*ca).ravel(); y=np.full(len(X),np.nan)
    for a,l in zip(A,lab): m=shapely.contains_xy(a,X,Z); y[m]=zat(PL[l],X[m],Z[m])
    h=sample(X,Z); d=np.nan_to_num((h-y),nan=0.).reshape(U.shape); h=np.nan_to_num(h).reshape(U.shape); ins=shapely.contains_xy(p.buffer(-1.),X,Z).reshape(U.shape); d=N.median_filter(d,3)*ins; K=np.ones((5,5) if g==.5 else (3,3),bool); left=(d>1.9)&(d<14); out=[]
    for _ in range(3):
        w=N.binary_opening(left,K); w=N.binary_closing(np.pad(w,4),K)[4:-4,4:-4]&(d>1.2); cl,n=N.label(w)
        if not n: break
        left=np.zeros_like(left)
        for i in range(1,n+1):
            q=cl==i; ar=q.sum()*g*g
            if ar<14: continue
            y0=np.percentile(h[q],40); q2=N.binary_opening(np.abs(h-y0)<1.5,K)&q
            if q2.sum()*g*g<12: continue
            left|=q&~q2&(h>y0+1.5); ro=(N.maximum_filter(h,3)-N.minimum_filter(h,3))[N.binary_erosion(q2,iterations=2)]
            if len(ro) and (ro>1.2).mean()>.5: continue
            for s,_v in shapes(q2.astype(np.uint8),mask=q2,transform=Affine(g,0,u0,0,g,v0)):
                x=rectify(s["coordinates"][0])
                if x is not None and x.area>12: x=shapely.transform(x,lambda a:np.c_[o.x+a[:,0]*ca-a[:,1]*sa,o.y+a[:,0]*sa+a[:,1]*ca]).intersection(p); yy=float(np.median(h[q2])); out.append((x,(0.,0.,yy),(yy,yy)))
    return out
def from_dsm(b,p,gm):
    from scipy import ndimage as N; from rasterio.features import shapes
    th=axis(p); ca,sa=math.cos(th),math.sin(th); o=p.centroid; c=np.asarray(p.exterior.coords)-[o.x,o.y]; u,v=c@[ca,sa],c@[-sa,ca]; g=.5 if p.area<16000 else 1.; pad=3
    u0,v0=u.min()-pad*g,v.min()-pad*g; nu,nv=int((u.max()-u.min())/g)+2*pad+1,int((v.max()-v.min())/g)+2*pad+1; U,V=np.meshgrid(u0+(np.arange(nu)+.5)*g,v0+(np.arange(nv)+.5)*g); X=o.x+U*ca-V*sa; Z=o.y+U*sa+V*ca
    h=sample(X.ravel(),Z.ravel()).reshape(X.shape); 
    q=p.buffer(-.75); q=p.buffer(-.3) if q.is_empty or q.area<.35*p.area else q
    ok=shapely.contains_xy(q,X.ravel(),Z.ravel()).reshape(X.shape)&~np.isnan(h)
    if ok.sum()<6: return None
    ix=N.distance_transform_edt(~ok,return_distances=False,return_indices=True); raw=h[ix[0],ix[1]]; rough=(N.maximum_filter(raw,3)-N.minimum_filter(raw,3))>1.; f=N.median_filter(raw,5 if p.area>60 else 3); A=p.area; small=A<320; px=g*g
    use=ok&~rough; 
    if use.sum()<.25*ok.sum(): use=ok
    rf=rough[ok].mean(); hv=f[use]; lo=np.floor(hv.min()); H,_=np.histogram(hv,np.arange(lo,hv.max()+1,.25)); Hs=N.gaussian_filter1d(H.astype(float),1.4,mode="constant"); lev=[]; sep=1.7 if small else 2.; nmax=3 if small else 5 if A<2500 else 7
    m=Hs.copy(); cen=lo+(np.arange(len(H))+.5)*.25; need=max(9/px,(.12 if small else .02)*use.sum())
    while len(lev)<nmax and m.max()>0:
        i=int(m.argmax()); w=np.abs(cen-cen[i])<.95
        if H[w].sum()>=need or not lev: lev.append(cen[i])
        m[np.abs(cen-cen[i])<sep]=0
    lev=np.array(sorted(lev)); lab=np.abs(f[...,None]-lev).argmin(-1)
    # trees over small houses: a high, rough region is not a storey
    mass=[((lab==i)&use).sum() for i in range(len(lev))]; mn=int(np.argmax(mass))
    if A<700:
        for i in range(len(lev)-1,mn,-1):
            w=(lab==i)&ok
            if w.sum() and (rough[w].mean()>.38): lab[lab==i]=mn
    R_=2 if g==.5 else 1; K=np.ones((2*R_+1,)*2,bool); amin=10 if small else 18 if A<2500 else 28; parts=[]; prev=np.ones_like(ok); LV=sorted(set(np.unique(lab[ok]).tolist())); final=np.full(lab.shape,LV[0])
    for i in LV[1:]:
        w=lab>=i; w=N.binary_opening(np.pad(w,4,mode="edge"),K); w=N.binary_closing(w,K)[4:-4,4:-4]&prev; cl,n=N.label(w)
        if n: s=N.sum(ok,cl,np.arange(1,n+1))*px; w=np.isin(cl,1+np.where(s>=amin)[0])
        cl,n=N.label(~w)
        if n: s=N.sum(ok,cl,np.arange(1,n+1))*px; w=w|np.isin(cl,1+np.where(s<amin)[0])
        w&=prev; prev=w; final[w]=i
    LV=sorted(set(np.unique(final[ok]).tolist())); y={}
    for i in LV:
        w=(final==i)&use; w=w if w.sum()>4 else (final==i)&ok; y[i]=float(np.median(f[w]))
    mod=np.vectorize(y.get,otypes=[float])(np.where(np.isin(final,LV),final,LV[0])); res=np.abs(f-mod)[use].mean()
    w2=lambda pl: (pl[0]*ca-pl[1]*sa,pl[0]*sa+pl[1]*ca,pl[2]-(pl[0]*ca-pl[1]*sa)*o.x-(pl[0]*sa+pl[1]*ca)*o.y)   # frame plane -> world plane
    # gable along either axis
    if A>45 and res>.42:
        best=None
        for ax,(C,a0,a1) in enumerate(((U,u.min(),u.max()),(V,v.min(),v.max()))):
            t=C[use]; hh=f[use]; w=a1-a0
            if w<4.5 or w>34: continue
            for r in np.linspace(a0+.35*w,a1-.35*w,7):
                M=np.c_[np.ones(len(t)),-np.abs(t-r)]; so,*_=np.linalg.lstsq(M,hh,rcond=None); e=np.abs(M@so-hh); so2,*_=np.linalg.lstsq(M[e<1.2],hh[e<1.2],rcond=None) if (e<1.2).sum()>10 else (so,); e=np.minimum(np.abs(M@so2-hh),3).mean()
                if so2[1]>.22 and so2[1]<2.2 and (best is None or e<best[0]): best=(e,ax,r,so2,a0,a1)
        if best and best[0]<min(.6*res,.95):
            e,ax,r,so,a0,a1=best; s=so[1]; big=1e3; k=np.array([1.,0.]) if ax==0 else np.array([0.,1.]); out=[]
            for sg in(1,-1):   # sg=1: side above r
                pl=w2((-sg*s*k[0],-sg*s*k[1],so[0]+sg*s*r)); c=[(r,-big),(r+sg*big,-big),(r+sg*big,big),(r,big)]; c=[x if ax==0 else x[::-1] for x in c]; q=Polygon([(o.x+a*ca-b_*sa,o.y+a*sa+b_*ca) for a,b_ in c]).intersection(p)
                if q.area>1: out.append((q,pl,(gm+2.2,so[0]+.2)))
            if len(out)==2: return out,"gable"
    if len(LV)==1:
        y0=y[LV[0]]
        if small and A>25:   # low slope roofs draining to one side
            best=None
            for k,C in(((1.,0.),U),((0.,1.),V)):
                M=np.c_[np.ones(use.sum()),C[use]]; so,*_=np.linalg.lstsq(M,f[use],rcond=None); e=np.abs(M@so-f[use]); q=e<.6
                if q.sum()>.6*len(e):
                    so,*_=np.linalg.lstsq(M[q],f[use][q],rcond=None); e=np.minimum(np.abs(M@so-f[use]),1).mean()
                    if .018<abs(so[1])<.13 and (best is None or e<best[0]): best=(e,k,so)
            if best and best[0]<.75*min(res,1): so=best[2]; k=best[1]; return [(p,w2((so[1]*k[0],so[1]*k[1],so[0])),(y0-3,y0+3))],"dsm"
        return [(p,(0.,0.,y0),(y0,y0))],"dsm"
    from rasterio.transform import Affine
    tr=Affine(g,0,u0,0,g,v0); parts=[(p,(0.,0.,y[LV[0]]),(y[LV[0]],)*2)]
    for i in LV[1:]:
        w=(final>=i).astype(np.uint8); G=[]
        for s,val in shapes(w,mask=w.astype(bool),transform=tr):
            ex=rectify(s["coordinates"][0]); 
            if ex is None: continue
            for hl in s["coordinates"][1:]:
                q=rectify(hl)
                if q is not None and q.area>8: ex=ex.difference(q)
            G.append(ex)
        if not G: continue
        q=shapely.union_all(G); q=shapely.transform(q,lambda a:np.c_[o.x+a[:,0]*ca-a[:,1]*sa,o.y+a[:,0]*sa+a[:,1]*ca]).intersection(p); parts.append((q,(0.,0.,y[i]),(y[i],)*2))
    return parts,"dsm"
STAT=None
def build(b):
    p,g0,gm,g1,h,q=base_info(b); a=S["attr"][b]; ds=S["desc"][b]
    edge=p.centroid.x>3680 or p.centroid.y<-3280
    if q is None and (ds in SKIP or ds in("Parking Garage","Bleacher") and not edge): return None
    if ds=="Canopy Structure" or p.area<14:
        r=simple(b); 
        if q is None and ds=="Building" and "osm" not in a: return None
        if ds=="Canopy Structure": r["planes"]=[(0.,0.,min(r["planes"][0][2],gm+9) if q else gm+3.4)]
        return r
    parts=from3(b,p,gm,q is not None); src="roof3d"
    if parts is None:
        if q is None: 
            if ds=="Building" and "osm" not in a and not("hist" in a and edge): return None
            return simple(b)
        parts,src=from_dsm(b,p,gm) or (None,None)
        if parts is None: return simple(b)
    r=overlay(p,parts,p.area<320)
    if r is None: return simple(b)
    if src=="roof3d" and q is not None and p.area>260:
        e3=err(dict(atoms=r[0],lab=r[1],planes=r[2]))[0]
        if e3>.8:
            d=from_dsm(b,p,gm); d2=overlay(p,d[0],p.area<320) if d else None
            if d2 and err(dict(atoms=d2[0],lab=d2[1],planes=d2[2]))[0]<.5*e3: r,src=d2,d[1]
        if src=="roof3d":
            ex=equipment(p,r)
            if ex:
                rg=[]
                for a_,l in zip(r[0],r[1]): c=np.asarray(a_.exterior.coords); y=zat(r[2][l],c[:,0],c[:,1]); rg.append((float(y.min()),float(y.max())))
                r=overlay(p,[(a_,r[2][l],z) for a_,l,z in zip(r[0],r[1],rg)]+ex,False) or r
    A,lab,PL=r
    # unmapped courts and demolished corners: regions at ground level are open
    drop=[i for i,(x,l) in enumerate(zip(A,lab)) if flat_h(PL[l],x)-gm<1.7]
    if drop and len(drop)<len(A) and q is not None: A=[x for i,x in enumerate(A) if i not in drop]; lab=[l for i,l in enumerate(lab) if i not in drop]; us=sorted(set(lab)); PL=[PL[u] for u in us]; lab=[us.index(l) for l in lab]
    return dict(atoms=A,lab=lab,planes=PL,src=src,g=(g0,gm,g1))
def flat_h(pl,x): c=x.representative_point(); return zat(pl,c.x,c.y)
def err(r):
    e=[]
    for a,l in zip(r["atoms"],r["lab"]):
        X,Z=grid(a,2000); h=sample(X,Z); e.append(np.abs(h-zat(r["planes"][l],X,Z)))
    e=np.concatenate(e); e=e[~np.isnan(e)]; return (float(np.minimum(e,8).mean()),len(e)) if len(e) else (0,0)
def job(a):
    t,ids,simp=a; out={}; st=[]
    for b in ids:
        try: r=simple(b) if simp else build(b)
        except Exception as x:
            import traceback; print("region",b,repr(x),traceback.format_exc()[-260:]); r=simple(b)
        if r:
            e=err(r); st.append((b,r["src"],S["P"][b].area,e[0],len(r["atoms"]),len(r["planes"]))); r["atoms"]=[shapely.to_wkb(p) for p in r["atoms"]]; out[b]=r
    pickle.dump(out,open(C/f"reg_{t[0]}_{t[1]}.pkl","wb")); return st
def run(simp,tiles):
    import gc,collections; t0=time.time(); load3(); gc.freeze(); T=by_tile(); J=[(t,v,simp) for t,v in sorted(T.items(),key=lambda k:-len(k[1])) if not tiles or f"{t[0]}_{t[1]}" in tiles]; st=[x for s in pool(job,J) for x in s]; pickle.dump(st,open(C/"stat.pkl","wb"))
    print("regions",len(st),"in",round(time.time()-t0),"s",collections.Counter(s[1] for s in st))
    for k in("roof3d","dsm","gable","guess"):
        v=[s for s in st if s[1]==k]
        if v: e=np.array([s[3] for s in v]); print(k,"mean abs err",e.mean().round(2),"p90",np.percentile(e,90).round(2),"area w",np.average(e,weights=[s[2] for s in v]).round(2),"atoms",np.mean([s[4] for s in v]).round(1),"max",max(s[4] for s in v))
