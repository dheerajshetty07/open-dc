"""Clean-up between regions and mesh -> raw/bldcache/tidy.pkl (seconds per thousand buildings, no need to rerun regions).
  bleed   a high strip at the edge of a footprint that is really the taller neighbour or a tree
  ghost   roof3d parts that the 2024 LiDAR does not show any more
  low     terraces, plazas and lots that only the footprint file calls a building
  trees   small houses whose LiDAR is a tree crown: 2005-2013 roof3d, else the row, else the lowest returns
  rows    attached houses within 0.45 m of each other share one eaves line
  ledges  slivers and steps too small to read are merged into the roof next to them"""
import collections
from bld_common import *
import bld_regions as BR
from scipy import ndimage as N
zat=BR.zat; R={}
KEEP={1892,22089}                      # filed as fountain or memorial, really buildings
DROP={38980,42337,42460,42565,42567,42571,42572,42573,42574,42576,42578,42579,42582}   # hut under Key Bridge: the LiDAR height is the bridge deck; Howard University: two halls on 6th Street that are bare ground in the 2025 aerial, and the stage, tent and stands of a commencement on the Yard
STAT=collections.Counter()
def level(pl,a): c=a.representative_point(); return zat(pl,c.x,c.y)
def flat(pl): return math.hypot(pl[0],pl[1])<.05
def mean(r): w=[a.area for a in r["atoms"]]; return float(np.average([level(r["planes"][l],a) for a,l in zip(r["atoms"],r["lab"])],weights=w))
def inside(p):
    """LiDAR inside the footprint: roughness and heights"""
    x0,z0,x1,z1=p.bounds; X,Z=np.meshgrid(np.arange(x0-1,x1+1,.5),np.arange(z0-1,z1+1,.5)); h=BR.sample(X.ravel(),Z.ravel()).reshape(X.shape); q=np.nan_to_num(h,nan=-99); r=N.maximum_filter(q,3)-N.minimum_filter(q,3); g=p.buffer(-.7); g=p if g.is_empty else g
    m=shapely.contains_xy(g,X.ravel(),Z.ravel()).reshape(X.shape)&~np.isnan(h); return (float((r[m]>1).mean()),h[m]) if m.any() else (0.,np.zeros(0))
def border(C):
    """shared border length between polygons that use the same vertices"""
    E={}; nb=[{} for _ in C]
    for i,q in enumerate(C):
        for ring in [q.exterior,*q.interiors]:
            c=np.round(np.asarray(ring.coords)*1000).astype(int).tolist()
            for u,v in zip(c[:-1],c[1:]): E.setdefault((min(tuple(u),tuple(v)),max(tuple(u),tuple(v))),[]).append(i)
    for (u,v),i in E.items():
        if len(i)==2 and i[0]!=i[1]: L=math.hypot(u[0]-v[0],u[1]-v[1])/1000; nb[i[0]][i[1]]=nb[i[0]].get(i[1],0)+L; nb[i[1]][i[0]]=nb[i[1]].get(i[0],0)+L
    return nb
def pack(A,lab,PL):
    """union atoms that share a label, drop unused planes"""
    C=[];CL=[]
    for l in sorted(set(lab)):
        u=[a for a,m in zip(A,lab) if m==l]; u=u[0] if len(u)==1 else shapely.union_all(u)
        for q in shapely.get_parts(u):
            if q.geom_type=="Polygon" and q.area>1e-3: C.append(q); CL.append(l)
    us=sorted(set(CL)); return C,[us.index(l) for l in CL],[PL[u] for u in us]
def ranges(A,lab,PL):
    G={}
    for a,l in zip(A,lab): c=np.asarray(a.exterior.coords); y=zat(PL[l],c[:,0],c[:,1]); o=G.get(l,(1e9,-1e9)); G[l]=(min(o[0],float(y.min())),max(o[1],float(y.max())))
    return G
def viol(a,l,PL,G):
    if flat(PL[l]): return 0.
    c=np.asarray(a.exterior.coords); y=zat(PL[l],c[:,0],c[:,1]); return max(0,G[l][0]-y.min(),y.max()-G[l][1])
def ledges(A,lab,PL,area):
    small=area<400; amin=2.4 if small else 5.; step=.55 if small else .7; G=ranges(A,lab,PL)
    for _ in range(8):
        nb=border(A); ch=False; lock=set()
        for i in sorted(range(len(A)),key=lambda i:A[i].area):
            q=A[i]
            if not nb[i] or i in lock: continue
            l=lab[i]; c=q.centroid; me=zat(PL[l],c.x,c.y); d={j:abs(zat(PL[lab[j]],c.x,c.y)-me) for j in nb[i]}; j0=min(d,key=d.get); w=2*q.area/q.length; f=flat(PL[l])
            bad=q.area<amin or w<.7 or f and q.area<(20 if small else 60) and d[j0]<1. or f and flat(PL[lab[j0]]) and d[j0]<step and q.area<.5*area or not f and q.area<6 and d[j0]<1.3
            if not bad: continue
            good=[j for j in nb[i] if viol(q,lab[j],PL,G)<.7]
            if not good: continue
            j=j0 if j0 in good and d[j0]<step else max(good,key=lambda j:nb[i][j]/(1+.25*d[j])); lab[i]=lab[j]; lock|={i,j}; ch=True
        if not ch: break
        A,lab,PL=pack(A,lab,PL); G=ranges(A,lab,PL)
    return A,lab,PL
def fix(b,r):
    p=S["P"][b]; g0,gm,g1=r["g"]; A,lab,PL=r["atoms"],list(r["lab"]),list(r["planes"]); area=p.area; desc=S["desc"][b]; a_=S["attr"][b]; st=[]
    if desc=="Canopy Structure": return r,st
    if desc in SKIP and b not in KEEP: return r,st
    ro,h=inside(p); seen=len(h)>3 and np.percentile(h,75)-gm>1.6
    if len(A)>1 and seen:
        for it in range(3):
            nb=border(A); ch=False; w=np.array([a.area for a in A]); y=np.array([level(PL[l],a) for a,l in zip(A,lab)])
            for i in np.argsort(-y):
                if not nb[i] or w[i]>.36*w.sum(): continue
                o=np.arange(len(A))!=i; rest=float(np.average(y[o],weights=w[o])); lowest=min(nb[i],key=lambda j:abs(y[j]-rest))
                if y[i]<max(rest,y[lowest])+2: continue
                bad=False; q=A[i].buffer(2.6).difference(p.buffer(.8))
                if (r["src"]!="roof3d" or w[i]<16 and y[i]>rest+4) and q.area>2 and A[i].distance(p.exterior)<.6:
                    X,Z=BR.grid(q,400); hh=BR.sample(X,Z); hh=hh[~np.isnan(hh)]; touch=A[i].buffer(.8).difference(p.buffer(.2)).area/max(A[i].area,1)
                    bad=len(hh)>5 and (hh>y[i]-1.6).mean()>(.45 if touch>.25 else .6); st+=["bleed"]*int(bad)
                if not bad and w[i]<60:
                    X,Z=BR.grid(A[i].buffer(.8),600); hh=BR.sample(X,Z); c=np.asarray(A[i].exterior.coords); lo=float(zat(PL[lab[i]],c[:,0],c[:,1]).min())
                    if len(hh) and not np.isnan(hh).all() and np.nanmax(hh)<min(y[i],lo+.5)-2.5: bad=True; st.append("ghost")
                if bad: lab[i]=lab[lowest]; ch=True; break
            if not ch: break
            A,lab,PL=pack(A,lab,PL)
    m=float(np.average([level(PL[l],a) for a,l in zip(A,lab)],weights=[a.area for a in A]))-gm
    if m<2.3 and desc in("Building","Parking Garage") and area>30:
        o=a_.get("osm") or {}
        if m<1.3 or "building" not in o and (ro>.3 or area>100): return None,st+["low"]
        if not seen and area>60: q=gm+BR.fallback_h(b,p); A,lab,PL=[p],[0],[(0.,0.,q)]; st.append("low refilled")
    n=len(A)
    if n>1: A,lab,PL=ledges(A,lab,PL,area); st+=["ledges"]*(n-len(A))
    return dict(r,atoms=A,lab=lab,planes=PL,rough=ro,lo=float(np.percentile(h,15)) if len(h) else None),st
def job(ids): 
    out=[]
    for b in ids:
        if b in DROP: out.append((b,None,["drop"])); continue
        try: q,st=fix(b,R[b])
        except Exception as x: print("tidy",b,repr(x)); q,st=R[b],[]
        if q: q=dict(q,atoms=[shapely.to_wkb(a) for a in q["atoms"]])
        out.append((b,q,st))
    return out
def houses():
    small=[b for b,r in R.items() if 25<S["P"][b].area<420 and S["desc"][b]=="Building"]; ok=set(small); P=S["P"]; T=S["tree"]; pair={}
    for b in small:
        g=P[b].buffer(.6); c=[int(i) for i in T.query(g,"intersects") if i!=b and int(i) in ok]
        pair[b]=[i for i in c if shapely.area(shapely.intersection(P[i].buffer(.6),g))>4.]     # a real party wall, not a corner
    good=lambda i:R[i]["src"]=="roof3d" or R[i].get("rough",0)<.25
    for b in small:
        r=R[b]; p=P[b]
        if r["src"]=="roof3d" or r.get("rough",0)<.3: continue
        gm=r["g"][1]; m=mean(r); n=[mean(R[i]) for i in pair[b] if good(i) and P[i].area>.4*p.area]; n=float(np.median(n)) if n else None; q3=BR.from3(b,p,gm,False); new=None
        if q3:
            h3=float(np.average([level(pl,x) for x,pl,_ in q3],weights=[x.area for x,_,_ in q3]))
            if n is not None and abs(h3-n)<2.6 or n is None and m>h3-1.2:
                o=BR.overlay(p,q3,True)
                if o: A,lab,PL=ledges(o[0],list(o[1]),list(o[2]),p.area); new=dict(r,atoms=A,lab=lab,planes=PL,src="roof3d-tree"); STAT["tree roof3d"]+=1
        if new is None and n is not None and abs(m-n)>2.2 and p.area>40: new=dict(r,atoms=[p],lab=[0],planes=[(0.,0.,n)],src="row"); STAT["tree row"]+=1
        if new is None and n is None and r["rough"]>.45 and r["lo"] is not None and m-r["lo"]>1.5:
            y=r["lo"] if r["lo"]-gm>2.3 else gm+(3. if p.area<60 else 6.4); y=min(y,m); new=dict(r,atoms=[p],lab=[0],planes=[(0.,0.,y)],src="low"); STAT["tree low returns"]+=1
        if new: R[b]=new
    # shared eaves
    main={}
    for b in small:
        r=R[b]; w=collections.Counter()
        for a,l in zip(r["atoms"],r["lab"]): w[l]+=a.area
        l,ar=w.most_common(1)[0]
        if flat(r["planes"][l]) and ar>.45*P[b].area: main[b]=(l,r["planes"][l][2])
    up={b:b for b in main}; rg={b:(v[1],v[1]) for b,v in main.items()}
    def root(i):
        while up[i]!=i: up[i]=up[up[i]]; i=up[i]
        return i
    for d,a,c in sorted((abs(main[a][1]-main[c][1]),a,c) for a in main for c in pair[a] if a<c and c in main):
        if d>.4: break
        i,j=root(a),root(c)
        if i!=j and max(rg[i][1],rg[j][1])-min(rg[i][0],rg[j][0])<.45: up[i]=j; rg[j]=(min(rg[i][0],rg[j][0]),max(rg[i][1],rg[j][1]))
    G=collections.defaultdict(list)
    for b in main: G[root(b)].append(b)
    for v in G.values():
        if len(v)<2: continue
        y=float(np.median([main[b][1] for b in v]))
        for b in v:
            r=R[b]; o=main[b][1]; R[b]=dict(r,planes=[(q[0],q[1],q[2]+y-o) if abs(level(q,P[b])-o)<.35 or not flat(q) else q for q in r["planes"]]); STAT["row snapped"]+=1
def run():
    import gc; t0=time.time(); BR.load3()
    for f in C.glob("reg_*.pkl"): R.update(pickle.load(open(f,"rb")))
    for r in R.values(): r["atoms"]=[shapely.from_wkb(p) for p in r["atoms"]]
    a0=sum(len(r["atoms"]) for r in R.values()); gc.freeze(); ids=sorted(R,key=lambda b:S["tile"][b] or (0,0)); J=[ids[i:i+250] for i in range(0,len(ids),250)]
    for out in pool(job,J):
        for b,q,st in out:
            STAT.update(st); STAT.update(set("bld:"+s for s in st))
            if q is None: R.pop(b)
            else: q["atoms"]=[shapely.from_wkb(a) for a in q["atoms"]]; R[b]=q
    print("tidied",round(time.time()-t0),"s"); houses(); print(len(R),"atoms",a0,"->",sum(len(r["atoms"]) for r in R.values()),dict(STAT),round(time.time()-t0),"s")
    pickle.dump({b:dict(r,atoms=[shapely.to_wkb(a) for a in r["atoms"]]) for b,r in R.items()},open(C/"tmp_tidy.pkl","wb")); os.replace(C/"tmp_tidy.pkl",C/"tidy.pkl")
