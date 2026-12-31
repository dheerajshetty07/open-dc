from trees import *
import random
from mapbox_earcut import triangulate_float64
SP=['elm','oak','willowoak','maple','honeylocust','ginkgo','plane','linden','crape','cherry','magnolia','holly','conifer','zelkova','redbud','forest','redwood']
ID={n:i for i,n in enumerate(SP)}
RULE=[('willow oak|shingle oak|laurel','willowoak'),('zelkova','zelkova'),('chinese elm|lacebark|slippery|siberian','zelkova'),('elm','elm'),('oak','oak'),('crape','crape'),('kwanzan|cherry|plum|almond','cherry'),('honeylocust|coffee|black locust|yellowwood|golden rain|goldenrain|mimosa|pagoda|locust','honeylocust'),('ginkgo','ginkgo'),('plane|sycamore','plane'),('linden|basswood|hornbeam','linden'),
 ('japanese maple|redbud|dogwood|serviceberry|pear|sumac|fringe|hawthorn|crabapple|saucer|star magnolia|lilac|smoke|persimmon','redbud'),('maple|boxelder|sweetgum|tupelo|blackgum|pistache|sassafras','maple'),('magnolia','magnolia'),('holly|yew|laurel','holly'),('redwood|baldcypress|bald cypress|larch','redwood'),('pine|spruce|cedar|hemlock|cypress|fir|arborvitae|juniper|cryptomeria','conifer')]
RULE=[(re.compile(a),b) for a,b in RULE]
def group(n):
    n=(n or '').lower()
    for a,b in RULE:
        if a.search(n): return ID[b]
    return ID['forest']
MAXH=np.array([28,28,28,24,20,24,32,22,7.5,8.5,18,12,26,20,8.5,34,30.]); MAXR=np.array([12,11,11,8.5,8,7,12.5,7.5,3.4,6.2,6,3.6,5.5,8,4.6,10,5.])
AR=np.array([.48,.42,.42,.36,.42,.32,.40,.36,.42,.66,.36,.3,.24,.44,.5,.34,.24]) # r/h default
# trunk diameter (cm) from height and crown radius: log-log fits to the 27,000 city street trees with a measured DBH, one row per species
ALLO=np.array([(1.56,.69,.22),(1.48,.70,.24),(1.27,.74,.34),(1.53,.69,.12),(2.01,.43,.13),(.77,1.08,.07),(1.30,.72,.16),(1.71,.68,.08),(1.69,.65,.23),(1.47,.68,.41),(1.17,.97,.07),(1.58,.60,.46),(1.96,.42,.35),(1.80,.53,.21),(1.48,.72,.34),(1.95,.54,.06),(2.11,.42,.09)])
def girth(sp,h,r): return np.exp(ALLO[sp,0]+ALLO[sp,1]*np.log(np.maximum(h,1))+ALLO[sp,2]*np.log(np.maximum(r,.4)))
def notatree(C,at):
    '''crowns that are really roof edges, cranes and glass towers newer than the footprint layer: the surface steps by storeys, not by leaves'''
    rr=np.sqrt(C[:,3]/math.pi); fb=np.zeros(len(C))
    for q in (.8,1.1,1.4):
        for t in range(12): fb+=((at(C[:,0]+np.cos(t*.5236)*rr*q,C[:,1]+np.sin(t*.5236)*rr*q)&B_BLD)>0)/36
    h,ro=C[:,2],C[:,5]; return (ro>4.2)|((fb>.12)&(h>11)&(ro>2.4))|((fb>.3)&(h>13))|((h>30)&(ro>1.8))|((h>24)&(C[:,3]<22))
def build():
    rng=np.random.default_rng(7); Z=np.load(TMP/'crowns.npz'); C=Z['c']; ulab=Z['ulab']; M=masks(); U=feats('ufa')
    at=lambda x,z:M[np.clip(((z-ZMIN)/R).astype(int),0,H-1),np.clip(((x-XMIN)/R).astype(int),0,W-1)]
    # --- colour cues from the April ortho
    r,g,b=C[:,6],C[:,7],C[:,8]; lum=(r+g+b)/3; pink=np.minimum(r-g,b-g)/np.maximum(lum,.05); white=(lum>.60)&(b>r*.93)&(C[:,2]<11); green=(2*g-r-b)/np.maximum(lum,.05)
    D=feats('dctrees'); dp=np.array([loc(f['g']['x'],f['g']['y']) for f in D]); dk=np.array([f['a']['STATUS']=='known' for f in D]); ds=np.array([group(f['a']['COMMON_NAME']) for f in D]); dh=np.array([(f['a']['HEIGHT'] or 0)*.3048 for f in D]); dd=np.array([(f['a']['DBH'] or 0)*2.54 for f in D])
    tk=cKDTree(dp[dk]); te=cKDTree(dp[~dk]); sk,se=ds[dk],ds[~dk]; hk=dh[dk]
    rows=[]; # x,z,h,r,dbh,sp,flag,tint,boxyaw,boxl,boxw
    # --- curb direction for tree boxes
    curb=[]; 
    for f in feats('curb'):
        for p in (f['g'].get('paths') or f['g'].get('rings') or []):
            q=np.array(p,float)[:,:2]
            if len(q)>1: q=np.column_stack([q[:,0]-OX,OY-q[:,1]]); d=np.diff(q,axis=0); n=np.hypot(*d.T); k=np.maximum(1,np.ceil(n/3)).astype(int); 
            for i in range(len(d)):
                if n[i]>.3:
                    t=(np.arange(k[i])+.5)/k[i]; curb.append(np.column_stack([q[i,0]+d[i,0]*t,q[i,1]+d[i,1]*t,np.full(k[i],math.atan2(d[i,1],d[i,0])%math.pi)]))
    curb=np.concatenate(curb); tc=cKDTree(curb[:,:2]); print('curb pts',len(curb))
    up=np.array([loc(f['g']['x'],f['g']['y']) for f in U]); nl=np.bincount(ulab[ulab>=0],minlength=len(C)); taken=np.zeros(len(C),bool); cd,ci=tc.query(up)
    for i,f in enumerate(U):
        a=f['a']; x,z=up[i]
        if not(XMIN<x<XMAX and ZMIN<z<ZMAX) or a['RETIREDDT'] or a['TBOX_STAT'] not in(None,'Plant'): continue
        n=a['CMMN_NM']; l=ulab[i]; dbh=(a['DBH'] or 0)*2.54
        if not n and l<0: continue
        m=at(np.array([x]),np.array([z]))[0]
        if m&B_BLD: continue
        sp=group(n) if n and 'Other' not in n else None
        if sp is None: q,j=tk.query([x,z]); sp=sk[j] if q<3 else (ID['cherry'] if l>=0 and pink[l]>.05 else ID['maple'])
        h=(a['MAX_CROWN_HEIGHT'] or 0)*.3048; ar=(a['CROWN_AREA'] or 0)*.0929; rr=math.sqrt(ar/math.pi) if ar else 0; ah=1.3+MAXH[sp]*.95*(1-math.exp(-.030*max(dbh,3)))
        if l>=0: 
            taken[l]=True; h=C[l,2]; rr=math.sqrt(C[l,3]/nl[l]/math.pi)*(1.08 if nl[l]==1 else 1.0)
            if dbh and h>ah*1.8+3: h=ah*1.3; rr=min(rr,h*AR[sp])
        elif not h or h>ah*1.6+2: h=ah; rr=h*AR[sp]
        h=min(max(h,2.6),MAXH[sp]); rr=min(max(rr,h*AR[sp]*.55,.7),MAXR[sp],h*AR[sp]*1.75)
        tint=2 if n and 'Kwanzan' in n else 1 if n and re.search('pear|yellowwood|dogwood|serviceberry',n,re.I) else 0
        bl=bw=0
        if cd[i]<4.5 and n: bl=min(max((a['TBOX_L'] or 8)*.3048,1.2),3.2); bw=min(max((a['TBOX_W'] or 4)*.3048,1.0),2.0)
        g0=float(girth(sp,h,rr)); dbh=dbh if 3<dbh<170 else g0; dbh=min(max(dbh,g0*.42),g0*1.9,5*h+6,92 if bl else 115)
        rows.append((x,z,h,rr,dbh,sp,1,tint,curb[ci[i],2],bl,bw))
    ns=len(rows); print('street',ns)
    # --- everything else from crowns
    S=np.array([(q[0],q[1],q[3]) for q in rows]); ts=cKDTree(S[:,:2]); m=at(C[:,0],C[:,1]); fake=notatree(C,at)&~taken; print('not trees',int(fake.sum()))
    def rect(lo1,la1,lo2,la2): a=ll(lo1,la1);c=ll(lo2,la2); return (C[:,0]>a[0])&(C[:,0]<c[0])&(C[:,1]<a[1])&(C[:,1]>c[1])
    mall=rect(-77.0322,38.8883,-77.0127,38.8910); refl=rect(-77.0492,38.8880,-77.0405,38.8906); ell=rect(-77.0395,38.8921,-77.0335,38.8958)
    basin=None if AREA else Polygon(next([ll(q['lon'],q['lat']) for q in e['geometry']] for e in json.load(open(RAW/'osm/land.json'))['elements'] if e['id']==26755238)).buffer(0)
    print('basin',basin and basin.area); db=shapely.distance(basin,shapely.points(C[:,0],C[:,1])) if basin else np.full(len(C),1e9)
    order=np.argsort(-C[:,3]); nd,ni=ts.query(C[:,:2]); kd,ki=tk.query(C[:,:2]); ed,ei=te.query(C[:,:2],k=4); cnt=[0]*len(SP); cw=C[:,12]>0
    for i in order:
        if taken[i] or fake[i]: continue
        x,z,top,area=C[i,:4]; rr=math.sqrt(area/math.pi)*1.08; mm=m[i]
        if mm&B_WAT and not cw[i]: continue
        if nd[i]<max(1.6,min(S[ni[i],2],rr)*.62): continue
        if mm&(B_ROAD|B_BLD):
            best=None
            for q in (.35,.6,.85):
                for t in range(8):
                    X,Z_=x+math.cos(t*.785)*rr*q,z+math.sin(t*.785)*rr*q
                    if not at(np.array([X]),np.array([Z_]))[0]&(B_ROAD|B_BLD|B_WAT): best=(X,Z_);break
                if best: break
            if not best: continue
            x,z=best
        if area>230: # a merged clump: split into its likely trees
            k=int(math.ceil(area/150)); parts=[(x+math.cos(6.283*t/k+i)*rr*.52,z+math.sin(6.283*t/k+i)*rr*.52,top*rng.uniform(.82,1),rr/math.sqrt(k)*1.12) for t in range(k)]
        else: parts=[(x,z,top,rr)]
        for x,z,h,rr in parts:
            if at(np.array([x]),np.array([z]))[0]&(B_ROAD|B_BLD|B_WAT|B_WALK) and len(parts)>1: continue
            tint=0
            if kd[i]<3.0: sp=sk[ki[i]]
            else:
                c=[se[j] for q,j in zip(ed[i],ei[i]) if q<9]; sp=c[0] if c else ID['forest']
                if sp in(ID['cherry'],ID['redbud'],ID['crape'],ID['magnolia'],ID['holly'],ID['conifer']) and h>MAXH[sp]*1.15: sp=ID['forest']
                if green[i]<.10 and sp in(ID['magnolia'],ID['holly'],ID['conifer']) : sp=ID['forest'] if h>9 else ID['maple']
                if green[i]>.30 and h>5 and lum[i]<.42: sp=ID['conifer'] if rr<h*.28 else ID['magnolia'] if rng.random()<.5 else ID['holly']
                if (mall[i] or refl[i] or ell[i]) and h>5.5 and not(green[i]>.30): sp=ID['elm']
                if cw[i] and pink[i]<.045: # flattened zone: heights are only predicted, so grow these to the mature canopy that stands there
                    h=float(np.clip(h*1.45*rng.uniform(.85,1.2),8,24)); rr=max(rr,h*.27); sp=[ID['oak'],ID['elm'],ID['maple'],ID['forest'],ID['linden'],ID['willowoak'],ID['ginkgo'],ID['magnolia'],ID['conifer']][rng.choice(9,p=[.22,.17,.17,.19,.07,.07,.03,.05,.03])] if kd[i]>=3 else sp
                if sp==ID['forest'] and h<6: 
                    q=rng.random(); sp=ID['redbud'] if q<.3 else ID['maple'] if q<.7 else ID['forest']; tint=int(q<.17)
            if (pink[i]>.045 and h<12 and lum[i]>.33) or (white[i] and h<11 and not cw[i]): 
                sp=ID['cherry'] if (pink[i]>.045 or db[i]<220) else ID['redbud']; tint=0 if sp==ID['cherry'] and pink[i]<.12 else 1 if sp==ID['redbud'] else 2
            if db[i]<34 and h<11.5: sp=ID['cherry'];tint=0
            h=float(min(max(h,2.2),MAXH[sp]*1.08)); rr=float(min(max(rr,h*AR[sp]*.74),MAXR[sp],h*AR[sp]*1.8)); cnt[sp]+=1
            rows.append((x,z,h,rr,min(float(girth(sp,h,rr))*rng.lognormal(0,.16)*(1.15 if h>14 else 1),110),sp,0,tint,0,0,0))
    print('crown trees',len(rows)-ns)
    # --- known inventory trees that LiDAR missed (young, or in the flattened zones)
    A=np.array([q[:4] for q in rows]); t=cKDTree(A[:,:2]); q,j=t.query(dp); mm=at(dp[:,0],dp[:,1]); n0=len(rows)
    for i in np.flatnonzero(dk&(q>2.5)&(dh>2.4)&((mm&(B_BLD|B_ROAD|B_WAT))==0)&(dp[:,0]>XMIN)&(dp[:,0]<XMAX)&(dp[:,1]>ZMIN)&(dp[:,1]<ZMAX)):
        if q[i]<A[j[i],3]*.8: continue
        sp=ds[i]; h=float(min(dh[i],MAXH[sp])); r_=min(h*AR[sp],MAXR[sp]); g0=float(girth(sp,h,r_)); rows.append((*dp[i],h,r_,min(max(dd[i],g0*.5),g0*1.7),sp,0,0,0,0,0))
    print('known extra',len(rows)-n0)
    # --- Tidal Basin: close the gaps left by the 2024 seawall works with the replanted double row of Yoshinos
    n0=len(rows); A=np.array([q[:4] for q in rows]); t=cKDTree(A[:,:2]); keep=[Point(*ll(-77.0365,38.8816)).buffer(60),Point(*ll(-77.0442,38.8862)).buffer(38),Point(*ll(-77.0361,38.8864)).buffer(26)]
    for off,step in ((7.5,8.2),(15.5,9.0)) if basin else ():
        ln=basin.simplify(1.5).buffer(off).exterior; new=[]
        for s in np.arange(0,ln.length,step):
            p=ln.interpolate(s); x,z=p.x+rng.normal(0,.5),p.y+rng.normal(0,.5); mm=at(np.array([x]),np.array([z]))[0]
            if mm&(B_ROAD|B_BLD|B_WAT|B_BR|B_WALK) or any(k.contains(p) for k in keep): continue
            d,jj=t.query([x,z]); 
            if d<max(4.6,A[jj,3]*.9): continue
            h=rng.uniform(4.6,6.6); rows.append((x,z,h,h*rng.uniform(.62,.78),22,ID['cherry'],0,0,0,0,0)); 
        A=np.array([q[:4] for q in rows]); t=cKDTree(A[:,:2])
    print('basin added',len(rows)-n0)
    A=np.array(rows); keep=np.ones(len(A),bool)
    # thin duplicates closer than a trunk's breadth
    t=cKDTree(A[:,:2]); 
    for a,c in t.query_pairs(1.9): 
        if keep[a] and keep[c]: keep[c if A[c,6]<=A[a,6] else a]=False
    A=A[keep]
    # the elm rows of the Mall, the Reflecting Pool and the Ellipse: LiDAR was flown before leaf-out, so let neighbouring crowns reach each other as they do in summer
    e=np.flatnonzero((A[:,5]==ID['elm'])&(A[:,2]>8)&(A[:,6]==0)); q,_=cKDTree(A[e,:2]).query(A[e,:2],k=4); A[e,3]=np.clip(np.maximum(A[e,3],q[:,1:3].mean(1)*.57),A[e,2]*.36,np.minimum(A[e,2]*.56,11)); print('elm r',np.percentile(A[e,3],[10,50,90]))
    print('total',len(A),{SP[i]:int((A[:,5]==i).sum()) for i in range(len(SP))})
    ti=np.floor(A[:,0]/TILE).astype(int);tj=np.floor(A[:,1]/TILE).astype(int); o=np.lexsort((-A[:,3],ti,tj)); A=A[o];ti=ti[o];tj=tj[o]; key=tj*1000+ti; st=np.flatnonzero(np.r_[True,key[1:]!=key[:-1]]); en=np.r_[st[1:],len(A)]
    tiles=[[int(ti[s]),int(tj[s]),int(s),int(e-s)] for s,e in zip(st,en)]
    q=lambda v,s,m=255:np.clip(np.round(v/s),0,m)
    pos=np.column_stack([q(A[:,0]-XMIN,.125,65535),q(A[:,1]-ZMIN,.125,65535)]).astype('u2')
    dim=np.column_stack([q(A[:,2],.2),q(A[:,3],.1),q(A[:,4]/2,1),A[:,5]]).astype('u1')
    ext=np.column_stack([rng.integers(0,256,len(A)),A[:,6]+A[:,7]*2,A[:,8]/math.pi*255,q(A[:,9],.2,15)*16+q(A[:,10],.2,15)]).astype('u1')
    dcb.write(OUT/'trees/trees.bin',dict(n=len(A),tiles=tiles,x0=XMIN,z0=ZMIN,species=SP),dict(pos=pos,dim=dim,ext=ext)); np.save(TMP/'final.npy',A)
    if not AREA: planting(rng)
    print((OUT/'trees/trees.bin').stat().st_size)
def planting(rng):
    E=json.load(open(RAW/'osm/land.json'))['elements']; hed=[];beds=[]; M=masks()
    fl=[]
    for e in E:
        t=e.get('tags') or {}; g=e.get('geometry') or []
        if len(g)<2: continue
        k='hedge' if t.get('barrier')=='hedge' or t.get('natural')=='shrubbery' else 'bed' if t.get('landuse')=='flowerbed' or t.get('garden:type')=='flower' else None
        if not k: continue
        p=[ll(q['lon'],q['lat']) for q in g]; cl=p[0]==p[-1] and len(p)>3
        if not any(XMIN<x<XMAX and ZMIN<z<ZMAX for x,z in p): continue
        if k=='hedge':
            if cl and (t.get('area')=='yes' or t.get('natural')): 
                P=Polygon(p).buffer(0); rr=P.minimum_rotated_rectangle
                if rr.area>0 and P.area/rr.area>.7: c=np.array(rr.exterior.coords)[:4]; a,b=np.hypot(*(c[1]-c[0])),np.hypot(*(c[2]-c[1])); (c0,c1,w)=((c[0]+c[3])/2,(c[1]+c[2])/2,b) if a>=b else ((c[0]+c[1])/2,(c[2]+c[3])/2,a); hed.append((*c0,*c1,min(w,6),1.0)); continue
                beds.append((P,1)); continue
            h=float(re.sub('[^0-9.]','',t.get('height','') or '') or 0) or 1.05
            for a,b in zip(p,p[1:]):
                if math.dist(a,b)>.3: hed.append((*a,*b,.9,min(h,2.5)))
        elif cl: beds.append((Polygon(p).buffer(0),0))
    pts=[];V=[];I=[]
    for bi,(P,k) in enumerate(beds):
        for q in (P.geoms if hasattr(P,'geoms') else [P]):
            if q.area<1: continue
            q=q.simplify(.15); rs=[np.array(q.exterior.coords)[:-1]]+[np.array(i.coords)[:-1] for i in q.interiors]; v=np.concatenate(rs); idx=triangulate_float64(v,np.cumsum([len(x) for x in rs]).astype('u4')); I.append(idx.reshape(-1)+sum(len(x) for x in V)); V.append(v)
            step=.55 if q.area<400 else .75; x0,z0,x1,z1=q.bounds; X,Zz=np.meshgrid(np.arange(x0,x1,step),np.arange(z0,z1,step)); X=X.ravel()+rng.uniform(-.2,.2,X.size);Zz=Zz.ravel()+rng.uniform(-.2,.2,Zz.size); inn=shapely.contains_xy(q.buffer(-.15),X,Zz); d=shapely.distance(q.exterior,shapely.points(X[inn],Zz[inn])) if inn.any() else np.zeros(0)
            pts.append(np.column_stack([X[inn],Zz[inn],np.full(inn.sum(),bi),d,np.full(inn.sum(),k)]))
    pts=np.concatenate(pts); ti=np.floor(pts[:,0]/64)+1000*np.floor(pts[:,1]/64); pts=pts[np.argsort(ti,kind='stable')]; print('hedges',len(hed),'beds',len(beds),'clumps',len(pts))
    q=lambda v,s,m=65535:np.clip(np.round(v/s),0,m)
    dcb.write(OUT/'trees/plant.bin',dict(x0=XMIN,z0=ZMIN),dict(hedge=np.array(hed,'f4'),bedv=np.concatenate(V).astype('f4'),bedi=np.concatenate(I).astype('u4'),clump=np.column_stack([q(pts[:,0]-XMIN,.125),q(pts[:,1]-ZMIN,.125)]).astype('u2'),cinfo=np.column_stack([pts[:,2]%256,np.clip(pts[:,3]*20,0,255),pts[:,4],rng.integers(0,256,len(pts))]).astype('u1')))
if __name__=='__main__': build()
