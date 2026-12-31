"""Lane graph for traffic and walk network for people.
OSM topology + DC road, crosswalk and median polygons + subblock lane facts -> public/data/roads.bin, public/data/peds.bin
Run: .venv/bin/python pipeline/roads.py [roads|peds]   (about a minute each)
New ground in the north (DC_AREA, see grow.py) is built as a network of its own and then joined to the city's by roads_join.py."""
import json,math,sys,re,time
import numpy as np, shapely
from shapely import STRtree
from shapely.geometry import LineString,Point,Polygon,box
from collections import defaultdict,Counter
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
from config import *
import dcb
T0=time.time()
def log(*a): print(f"[{time.time()-T0:5.1f}]",*a,flush=True)
M=40
CLS={'motorway':6,'trunk':5,'primary':4,'secondary':3,'tertiary':2,'unclassified':1,'residential':1,'living_street':0}
def cls(h): return CLS.get(h.replace('_link',''),None)

def polys(name,want,pred=None):
    out=[];kind=[]
    for f in json.load(open(RAW/f"vec/{name}.json"))['features']:
        d=(f['a'].get('DESCRIPTION') or '').strip().title()
        if d not in want: continue
        for r in f['g'].get('rings',[]):
            a=np.asarray(r)[:,:2]; 
            if len(a)<4: continue
            # esri: clockwise = outer. keep outers only; holes handled below
            out.append(a-[OX,0]); out[-1][:,1]=OY-a[:,1]; kind.append(d)
    return out,kind
def esri(name,want=None):
    """list of (description, polygon) in local metres, holes respected"""
    out=[]
    for f in json.load(open(RAW/f"vec/{name}.json"))['features']:
        d=(f['a'].get('DESCRIPTION') or '').strip().title()
        if want and d not in want: continue
        rs=[np.column_stack([np.asarray(r)[:,0]-OX,OY-np.asarray(r)[:,1]]) for r in f['g'].get('rings',[]) if len(r)>3]
        if not rs: continue
        def area(a): return .5*np.sum(a[:-1,0]*a[1:,1]-a[1:,0]*a[:-1,1])
        rs.sort(key=lambda a:-abs(area(a))); s=np.sign(area(rs[0])) or 1
        outs=[r for r in rs if area(r)*s>0]; holes=[r for r in rs if area(r)*s<0]
        for i,o in enumerate(outs):
            p=Polygon(o,[h for h in holes if len(outs)==1 or Polygon(o).buffer(.1).contains(Point(h[0]))]); out.append((d,shapely.make_valid(p)))
    return out

class Ras:
    def __init__(s,name):
        import rasterio
        s.d=rasterio.open(RAW/f"ras/{name}.tif"); s.a=None
    def full(s): s.a=s.d.read(1).astype(np.float32); return s
    def at(s,x,z):
        x=np.asarray(x,float);z=np.asarray(z,float); c,r=~s.d.transform*(x+OX,OY-z); c=np.asarray(c);r=np.asarray(r)
        if s.a is None:
            from rasterio.windows import Window
            c0,r0=int(max(0,c.min()-2)),int(max(0,r.min()-2)); w=Window(c0,r0,int(min(s.d.width-c0,c.max()-c0+3)),int(min(s.d.height-r0,r.max()-r0+3))); a=s.d.read(1,window=w); c=c-c0;r=r-r0
        else: a=s.a
        c=np.clip(c-.5,0,a.shape[1]-1.01);r=np.clip(r-.5,0,a.shape[0]-1.01); i=c.astype(int);j=r.astype(int);u=c-i;v=r-j
        return (a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v

def resample(p,step):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; k=np.r_[True,np.diff(d)>1e-6]; p=p[k];d=d[k]; n=max(2,int(round(d[-1]/step))+1); s=np.linspace(0,d[-1],n)
    return np.column_stack([np.interp(s,d,p[:,i]) for i in range(p.shape[1])]),s
def tang(p):
    t=np.gradient(p,axis=0); return t/np.maximum(np.hypot(t[:,0],t[:,1]),1e-9)[:,None]
def gsm(v,sig):
    """gaussian smoothing with reflected ends, sig in samples"""
    if len(v)<3 or sig<.2: return v
    r=int(min(len(v)-1,math.ceil(sig*3))); k=np.exp(-.5*(np.arange(-r,r+1)/sig)**2);k/=k.sum()
    one=v.ndim==1; V=v[:,None] if one else v
    e=np.vstack([2*V[0]-V[r:0:-1],V,2*V[-1]-V[-2:-r-2:-1]]); o=np.column_stack([np.convolve(e[:,i],k,'valid') for i in range(V.shape[1])]); return o[:,0] if one else o
def rmed(v,w):
    n=len(v); return np.array([np.nanmedian(v[max(0,i-w):i+w+1]) if np.isfinite(v[max(0,i-w):i+w+1]).any() else np.nan for i in range(n)])
def fillnan(v,d):
    k=np.isfinite(v)
    if not k.any(): return np.full(len(v),d)
    i=np.arange(len(v)); return np.interp(i,i[k],v[k])
def osm(): return [w for w in json.load(open(RAW/'osm/highways.json'))['elements'] if w['type']=='way' and len(w.get('geometry') or [])>1]
def lin(w):
    g=w['geometry']; x,z=ll(np.array([q['lon'] for q in g]),np.array([q['lat'] for q in g])); return np.column_stack([x,z])
def num(s,d=None):
    try: return int(float(str(s).split(';')[0].split()[0]))
    except Exception: return d
XA,XB,ZA,ZB=XMIN+4,XMAX-4,ZMIN+4,ZMAX-4
def inside(p):
    k=(p[:,0]>XA)&(p[:,0]<XB)&(p[:,1]>ZA)&(p[:,1]<ZB)
    if AREA: from grow import BX,ZOLD; k&=(p[:,1]>ZOLD)|(p[:,0]>BX[0]+4)&(p[:,0]<BX[2]-4)&(p[:,1]>BX[1]+4) # north of the old edge only the new tiles have ground
    return k
def rim(q):
    """points set where a line leaves the ground, so that it is cut there and not at the last bend before it (new ground only)"""
    if not AREA: return q
    from grow import BX,ZOLD; g=LineString(q); o=box(BX[0]+4.01,BX[1]+4.01,BX[2]-4.01,ZOLD+1).union(box(XA+.01,ZOLD,XB-.01,ZB-.01)).boundary; t=[g.project(Point(c)) for c in shapely.get_coordinates(g.intersection(o))]
    if not t: return q
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; u=np.unique(np.r_[d,[v for v in t if np.abs(d-v).min()>.05]]); return np.column_stack([np.interp(u,d,q[:,i]) for i in(0,1)])

def d_end(p,k): 
    v=p[-1,:2]-p[max(0,len(p)-3),:2] if k else p[min(len(p)-1,2),:2]-p[0,:2]; return v/max(np.hypot(*v),1e-9)
def origin(p):
    """what the 16 bit points of a lane count from: its start, or the middle if it reaches further than they can (512 m)"""
    return p[0,:2] if np.abs(p[:,:2]-p[0,:2]).max()<511 else (p[:,:2].min(0)+p[:,:2].max(0))/2
def curve(p0,d0,p1,d1):
    v=p1[:2]-p0[:2];D=np.hypot(*v); cr=d0[0]*d1[1]-d0[1]*d1[0]; dt=d0@d1; th=math.atan2(cr,dt)
    if abs(th)>.12:
        a=(v[0]*d1[1]-v[1]*d1[0])/cr; b=(d0[0]*v[1]-d0[1]*v[0])/cr   # p0+d0*a = p1-d1*b
    else: a=b=-1
    if a>.6 and b>.6 and a<60 and b<60:
        m=min(a,b); m=min(m,max(5.5,m*.92)) if abs(th)<2.4 else m; k=4/3*math.tan(abs(th)/4)/math.tan(abs(th)/2) if abs(th)<3 else .6
        A=p0[:2]+d0*(a-m);B=p1[:2]-d1*(b-m); u=np.linspace(0,1,max(5,int(m*1.7)))[:,None]; c1=A+d0*m*k;c2=B-d1*m*k
        z=(1-u)**3*A+3*(1-u)**2*u*c1+3*(1-u)*u*u*c2+u**3*B; z=np.vstack([p0[:2],z,p1[:2]])
    else:
        h=D*(.36 if abs(th)<1.2 else .6); u=np.linspace(0,1,max(4,int(D/1.6)+2))[:,None]; z=(1-u)**3*p0[:2]+3*(1-u)**2*u*(p0[:2]+d0*h)+3*(1-u)*u*u*(p1[:2]-d1*h)+u**3*p1[:2]
    k=np.r_[True,np.hypot(*np.diff(z,axis=0).T)>.05]; z=z[k]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(z,axis=0).T))]; return np.column_stack([z,p0[2]+(p1[2]-p0[2])*s/max(s[-1],1e-6)]),th
class Edge: pass
def load_edges(ways):
    drv=[];
    for w in ways:
        t=w['tags'];h=t.get('highway','')
        if t.get('area')=='yes': continue
        bike=h=='cycleway' or (h=='path' and t.get('bicycle')=='designated' and t.get('segregated')=='yes')
        if not bike:
            if cls(h) is None: continue
            if t.get('access') in('no','private') or t.get('motor_vehicle') in('no','private') or t.get('vehicle')=='no': continue
        elif t.get('tunnel') or t.get('access') in ('no','private'): continue
        elif t.get('footway') : continue
        elif t.get('cycleway')=='crossing' : pass
        drv.append((w,bike))
    use=Counter()
    for w,b in drv:
        for n in w['nodes']: use[(n,b)]+=1
        use[(w['nodes'][0],b)]+=1;use[(w['nodes'][-1],b)]+=1
    E=[]
    for w,b in drv:
        p=lin(w);n=w['nodes']; 
        if len(n)!=len(p): continue
        cut=[0]+[i for i in range(1,len(n)-1) if use[(n[i],b)]>1]+[len(n)-1]
        for a,c in zip(cut[:-1],cut[1:]):
            q=rim(p[a:c+1]); k=inside(q); c0=c
            if not k.any(): continue
            if not k.all():   # clip at the box edge
                i=np.flatnonzero(k); a2,c2=max(0,i[0]),min(len(q)-1,i[-1])
                if c2-a2<1: continue
                q2=q[a2:c2+1]; na=n[a] if a2==0 else -(len(E)*2+1); nb=n[c0] if c2==len(q)-1 else -(len(E)*2+2); q=q2
            else: na,nb=n[a],n[c0]
            e=Edge();e.t=w['tags'];e.way=w['id'];e.seg=w.get('seg');e.flip=1;e.bike=b;e.a=(na,b);e.b=(nb,b);e.p=q;e.len=float(np.hypot(*np.diff(q,axis=0).T).sum())
            if e.len<.5: continue
            t=e.t;e.h=t.get('highway');e.link=e.h.endswith('_link');e.c=-1 if b else cls(e.h);o=t.get('oneway')
            e.one=o in('yes','1','true') or t.get('junction') in('circular','roundabout') or (e.h in('motorway','motorway_link') and o!='no')
            if o=='-1': e.flip=-1;e.p=q[::-1].copy();e.a,e.b=e.b,e.a;e.one=True
            e.ring=t.get('junction') in('circular','roundabout'); e.tun=t.get('tunnel') in('yes','building_passage'); e.bri=bool(t.get('bridge')) and t.get('bridge')!='no'; e.lay=num(t.get('layer'),1 if e.bri else -1 if e.tun else 0); e.name=t.get('name',''); e.mph=num(t.get('maxspeed'),{6:50,5:30,4:25,3:25,2:20,1:20,0:15}.get(e.c,12)); 
            E.append(e)
    return E

def stubs(E):
    """without the few metres a private street has before its gate: a car that turns in there could not go on"""
    while True:
        d=Counter(k for e in E if not e.bike for k in(e.a,e.b)); F=[e for e in E if e.bike or e.len>25 or all(d[k]>1 or k[0]<0 for k in(e.a,e.b))]
        if len(F)==len(E): return E
        E=F
ABB={'NORTHWEST':'NW','NORTHEAST':'NE','SOUTHWEST':'SW','SOUTHEAST':'SE','STREET':'ST','AVENUE':'AVE','ROAD':'RD','PLACE':'PL','DRIVE':'DR','CIRCLE':'CIR','COURT':'CT','TERRACE':'TER','PARKWAY':'PKWY','BOULEVARD':'BLVD','SQUARE':'SQ'}
def nm(s): return ' '.join(ABB.get(w,w) for w in s.upper().replace('.','').split())

def roads():
    ways=osm(); E=load_edges(ways); E=E if not AREA else stubs(E); del ways; log('edges',len(E),'bike',sum(e.bike for e in E))
    R=esri('road'); road=[(d,p) for d,p in R if d in('Road','Intersection','Hidden Road','Hidden Intersection')]
    if AREA:   # streets that are newer than the city's ground map have no roadway to drive on
        U=shapely.union_all([p for _,p in road]).buffer(1); shapely.prepare(U); no=[e for e in E if not(e.bike or e.tun or e.bri) and shapely.intersection(LineString(e.p),U).length<.5*e.len]; E=[e for e in E if e not in no]; print('no roadway on the map',[(e.name,round(e.len),e.p[0].round().tolist()) for e in no])
    rp=np.array([p for d,p in road if d in('Road','Hidden Road')],object); ip=np.array([p for d,p in road if 'Intersection' in d],object); allp=np.array([p for d,p in road],object)
    med=np.array([p for d,p in R if 'Median' in d or 'Island' in d],object)
    tr,ti,ta,tm=STRtree(rp),STRtree(ip),STRtree(allp),STRtree(med)
    cw=np.array([p for d,p in esri('sidewalk',{'Crosswalk'})],object); tc=STRtree(cw)
    log('polys',len(rp),len(ip),len(cw))
    # ---- nearest subblock facts
    sb=[f for f in json.load(open(RAW/'vec/subblock.json'))['features'] if f.get('g') and f['g'].get('paths')]
    sl=[];sa=[]
    for f in sb:
        for q in f['g']['paths']:
            q=np.asarray(q)[:,:2]
            if len(q)>1: sl.append(LineString(np.column_stack([q[:,0]-OX,OY-q[:,1]])));sa.append(f['a'])
    OV=(RAW/'osm/turns.json').exists() # the ways came through Overture, which drops lanes, bike lanes and parking
    if OV: import overture; NO=overture.forbidden(json.load(open(RAW/'osm/turns.json')))
    sl=np.array(sl,object);ts=STRtree(sl);snm=[nm(a.get('ROUTENAME') or '') for a in sa]
    # ---- cross sections
    STEP=5.; S=[];ln=[];own=[]
    for i,e in enumerate(E):
        q,s=resample(e.p,STEP if e.len>12 else max(1.5,e.len/3)); 
        if len(q)>4: q=gsm(q,.7 if e.ring else .9)
        q[0]=e.p[0];q[-1]=e.p[-1]
        e.q=q;e.s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];e.len=e.s[-1];t=tang(q);e.t2=t; nr=np.column_stack([-t[:,1],t[:,0]])  # right-hand normal (x east, z south): right of travel
        e.nr=nr;e.i0=len(ln)
        for k in range(len(q)): ln.append(np.array([q[k]-nr[k]*24,q[k]+nr[k]*24]));own.append((i,k))
    L=shapely.linestrings(np.array(ln)); own=np.array(own); lo=np.full(len(ln),np.nan);hi=lo.copy()
    def ivals(tree,ps):
        a,b=tree.query(L,predicate='intersects'); g=shapely.intersection(L[a],ps[b]); part,idx=shapely.get_parts(g,return_index=True); k=shapely.get_type_id(part)==1; part=part[k];idx0=idx[k];idx=a[idx0]
        c=shapely.get_coordinates(part[:]); n=shapely.get_num_coordinates(part); o=np.r_[0,np.cumsum(n)]; f=c[o[:-1]];l=c[o[1:]-1]; O=np.array(ln)[idx,0]; D=np.array(ln)[idx,1]-O; D/=48.
        u=((f-O)*D).sum(1)-24;v=((l-O)*D).sum(1)-24; return idx,b[idx0],np.minimum(u,v),np.maximum(u,v)
    iv=defaultdict(list)
    for a,_,u,v in zip(*ivals(tr,rp)):
        if not E[own[a][0]].ring: iv[a].append((u,v))
    vis=np.array([p for d,p in road if not d.startswith('Hidden')],object) # circles are 'intersection' polygons, and the underpass below is not part of them
    for a,_,u,v in zip(*ivals(STRtree(vis),vis)):
        if E[own[a][0]].ring: iv[a].append((u,v))
    for i,v in iv.items():
        v.sort();m=[list(v[0])]
        for u,w in v[1:]:
            if u<=m[-1][1]+.35: m[-1][1]=max(m[-1][1],w)
            else: m.append([u,w])
        best=min(m,key=lambda r:max(r[0],-r[1],0)-1e-3*(r[1]-r[0]))
        if E[own[i][0]].ring and best[1]-best[0]>13.5: continue # the mouth of a side street
        if max(best[0],-best[1],0)<5: lo[i],hi[i]=best
    log('sections',len(ln))
    # neighbours running alongside (dual roads without a kerbed median, cycle tracks)
    el=np.array([LineString(e.q) for e in E],object);te=STRtree(el); a,b=te.query(L,predicate='intersects'); 
    def lanes_n(e): return max(1,num(e.t.get('lanes'),2 if not e.one else 1))
    pt=shapely.intersection(L[a],el[b]); pt=shapely.get_coordinates(shapely.centroid(pt)); Ln=np.array(ln)
    e_dir=[None]*len(E)
    for q in range(len(a)):
        i,k=own[a[q]]; j=b[q]
        if i==j: continue
        e,f=E[i],E[j]
        if e.lay!=f.lay or {e.a,e.b}&{f.a,f.b} and e.len<30 and not f.bike: continue
        o=float((pt[q]-e.q[k])@e.nr[k]); 
        if abs(o)<.8: continue
        m=np.argmin(np.hypot(*(f.q-pt[q]).T)); c=abs(float(f.t2[m]@e.t2[k]))
        if c<.9: continue
        if e.bike: continue
        if f.bike:
            hw=1.75 if not f.one else 1.0; ed=abs(o)-hw
            if ed<1.4: continue
        else:
            na,nb=lanes_n(e),lanes_n(f); ed=abs(o)*na/(na+nb)
        if o>0: 
            if hi[a[q]]>ed: hi[a[q]]=ed; e.hc=getattr(e,'hc',0)+(1 if f.bike else 0)
        else: 
            if lo[a[q]]<-ed: lo[a[q]]=-ed
    log('neighbours')
    par_mis=Counter()
    for i,e in enumerate(E):
        n=len(e.q); l=lo[e.i0:e.i0+n].copy();h=hi[e.i0:e.i0+n].copy()
        if e.bike:
            e.W=3.2 if not e.one else 1.8; e.off=np.zeros(n); continue
        w=h-l; med_w=np.nanmedian(w) if np.isfinite(w).any() else np.nan
        if np.isfinite(med_w): bad=~(w<med_w*1.6+2); l[bad]=np.nan;h[bad]=np.nan
        if e.tun and not (np.isfinite(med_w) and med_w<16): l[:]=np.nan;h[:]=np.nan
        a=e.t
        # subblock
        best=None;mid=Point(e.q[n//2]); N=nm(e.name)
        for j in ts.query(mid.buffer(18)):
            d=sl[j].distance(mid); same=snm[j]==N
            if N and not same and snm[j]: d+=9
            if best is None or d<best[0]: best=(d,j)
        A=sa[best[1]] if best and best[0]<16 else {}; e.sb=A
        if OV and A: g=sl[best[1]]; u=g.project(mid); v=np.subtract(g.interpolate(min(g.length,u+4)).coords[0],g.interpolate(max(0,u-4)).coords[0]); a=e.t={**overture.lanes(A,1 if float(v@e.t2[n//2])>0 else -1,e.one,any(E[j].bike and el[j].distance(mid)<13 and abs(float(tang(E[j].q)[np.argmin(np.hypot(*(E[j].q-e.q[n//2]).T))]@e.t2[n//2]))>.9 for j in te.query(mid.buffer(13)))),**a}
        NL=num(a.get('lanes')); nl=NL
        if nl is None:
            nl=A.get('TOTALTRAVELLANES') or (4 if e.c>=4 else 2)
            if e.one and not NL and (A.get('SUMMARYDIRECTION')=='BD'): nl=max(1,round(nl/2))
        if e.one: fw,bw=nl,0
        else:
            fw,bw=num(a.get('lanes:forward')),num(a.get('lanes:backward'))
            if fw is None and bw is None: fw=(nl+1)//2 if nl>1 else 1;bw=max(1,nl//2)
            elif fw is None: fw=max(1,nl-bw)
            elif bw is None: bw=max(1,nl-fw)
        def cyc(side):
            v=a.get('cycleway:'+side,a.get('cycleway:both',a.get('cycleway'))); return v in('lane','track')
        bl,br=cyc('left'),cyc('right')
        if e.one and 'cycleway:left' not in a and 'cycleway:both' not in a: bl=False
        nom=(fw+bw)*3.2+(bl+br)*1.6
        W=np.nanmedian(h-l) if np.isfinite(l).any() else nom+ (0 if e.tun or e.c>=5 or e.link else 2.3*(1 if e.one else 2))
        if W<2.6: l[:]=np.nan;h[:]=np.nan;W=nom
        c=(l+h)/2; c=fillnan(rmed(c,4),0.); c=gsm(c,4 if n>9 else 1.5)
        ce=np.median(c); c=ce+np.clip(c-ce,-1.6,1.6)
        if e.ring: c=np.full(n,np.clip(ce,-2.4,2.4)); e.ce=ce; e.cl=np.nanmedian(l),np.nanmedian(h)
        if e.ring and __import__('os').environ.get('DBGR') and np.hypot(*(e.q.mean(0)-[-698,-2232]))<80: print('ring',round(e.len,1),n,'ce',round(ce,2),'W',round(W,1),'nl',nl,'l,h',np.round(e.cl,1),np.round(e.q.mean(0)))
        # parking
        def pk(side):
            v=a.get('parking:'+side,a.get('parking:both')); return None if v is None else v not in('no','separate')
        pl,pr=pk('left'),pk('right'); tp=A.get('TOTALPARKINGLANES') or 0
        hot=e.c>=6 or e.link or e.tun or e.bri or e.ring
        if pl is None: pl=(tp>=2) and not hot
        if pr is None: pr=(tp>=1) and not hot
        if a.get('dual_carriageway')=='yes' and e.one and 'parking:left' not in a: pl=False
        free=W-(bl+br)*1.45-(fw+bw)*2.75
        while fw+bw>1 and free<-.25*(fw+bw):
            if e.one: fw-=1
            elif fw>=bw and fw>1: fw-=1
            elif bw>1: bw-=1
            else: break
            free=W-(bl+br)*1.45-(fw+bw)*2.75
        if free<1.9: pl=pr=False
        elif free<3.9 and pl and pr: pl=False if e.one or True else pl
        nt=fw+bw; rest=W-(bl+br)*1.5-(pl+pr)*2.3
        if not(pl or pr) and not hot and rest/nt>5.0 and e.c<=3: pr=True; pl=rest-2.3>nt*3+2.3 and not e.one; rest=W-(bl+br)*1.5-(pl+pr)*2.3
        lw=min(3.7,rest/nt); pw=min(2.6,2.3+max(0,rest-lw*nt)/max(1,pl+pr)*.8) if pl or pr else 0; bwid=1.5
        tot=nt*lw+(pl+pr)*pw+(bl+br)*bwid; x=-tot/2; 
        sec=[]
        if pl: sec.append(('P',x+pw/2,pw,-1));x+=pw
        if bl: sec.append(('B',x+bwid/2,bwid,-1 if not e.one or a.get('cycleway:left')=='opposite_lane' else 1));x+=bwid
        for k in range(bw): sec.append(('L',x+lw/2,lw,-1));x+=lw
        for k in range(fw): sec.append(('L',x+lw/2,lw,1));x+=lw
        if br: sec.append(('B',x+bwid/2,bwid,1));x+=bwid
        if pr: sec.append(('P',x+pw/2,pw,1))
        e.W=W;e.off=c;e.sec=sec;e.fw=fw;e.bw=bw;e.lw=lw
        def tl(k,n):
            v=a.get(k); 
            if not v: return None
            v=v.split('|'); return v if len(v)==n else None
        e.tf=tl('turn:lanes',fw) if e.one else tl('turn:lanes:forward',fw); e.tb=tl('turn:lanes:backward',bw)
    log('sections solved; lanes',sum(len([s for s in e.sec if s[0]=='L']) for e in E if not e.bike),'median W',np.median([e.W for e in E if not e.bike]))
    # ---- node clusters
    par={}
    def find(x):
        par.setdefault(x,x)
        while par[x]!=x: par[x]=par[par[x]];x=par[x]
        return x
    deg=Counter();npos={}
    for e in E: deg[e.a]+=1;deg[e.b]+=1;npos[e.a]=e.p[0];npos[e.b]=e.p[-1]
    for e in E:
        if e.ring or e.a==e.b: continue
        if e.bike:
            if e.len<7: par[find(e.a)]=find(e.b)
            continue
        if deg[e.a]<3 and deg[e.b]<3: 
            continue
        if e.len<9: par[find(e.a)]=find(e.b);continue
        if e.len<32 and e.c<6 and deg[e.a]>2 and deg[e.b]>2:
            m=LineString(e.q); k=ti.query(m)
            if len(k) and shapely.intersection(m,shapely.union_all(ip[k])).length>.9*e.len: par[find(e.a)]=find(e.b)
    C={};cid={}
    for n in npos:
        r=find(n); C.setdefault(r,[]).append(n)
    keys=list(C); 
    for i,r in enumerate(keys):
        for n in C[r]: cid[n]=i
    nC=len(keys); cp=np.array([np.mean([npos[n] for n in C[r]],0) for r in keys]); log('clusters',nC)
    inc=defaultdict(list)
    for i,e in enumerate(E):
        e.ca,e.cb=cid[e.a],cid[e.b]; e.internal=e.ca==e.cb and e.len<34 and not (e.ring) or (e.bike and e.len<3)
        inc[e.ca].append((i,1));inc[e.cb].append((i,-1))   # 1: edge leaves here (its start is here)
    # ---- signals
    sg=[(f['a'],f['g']) for f in json.load(open(RAW/'vec/signals.json'))['features'] if f.get('g')]; sp=np.array([[g['x']-OX,OY-g['y']] for a,g in sg]); acisa=[int(a.get('OBJECTID') or 0) for a,g in sg]
    real=[len([1 for i,_ in inc[c] if not E[i].internal and not E[i].bike])>2 for c in range(nC)]
    from scipy.spatial import cKDTree
    ks=cKDTree(sp); csig=np.full(nC,-1)
    kr=cKDTree(cp[np.array(real)]) 
    isbike=np.array([keys[c][1] for c in range(nC)])
    for c in range(nC):
        d,j=ks.query(cp[c]); r=34 if real[c] else 14
        if d<r: csig[c]=j
        if isbike[c]:
            csig[c]=-1
    log('signalled clusters',(csig>=0).sum(),'signals used',len(set(csig[csig>=0])),'of',len(sp))
    # ---- lanes
    P=[];Y=[];lanes=[]  # lane dict
    dtm=Ras('dtm').full();dsm=Ras('dsm')
    def heights(e,p):
        g=dtm.at(p[:,0],p[:,1])
        return g
    for e in E:   # deck profile per edge
        q=e.q; g=dtm.at(q[:,0],q[:,1]); e.y=gsm(g,1.) if len(g)>4 else g
        if e.bri:
            o=[dsm.at(q[:,0]+e.nr[:,0]*k,q[:,1]+e.nr[:,1]*k) for k in(-2.5,-1,0,1,2.5)]; d=np.median(o,0)
            if len(d)>3:
                w=5; d=np.array([np.percentile(d[max(0,i-w):i+w+1],35) for i in range(len(d))]); d=gsm(d,2.5)
            e.y=np.maximum(d,g-.2)
        if e.tun:
            u=e.s/e.len; e.y=None
    # tunnels: straight between portals, always at least 5.5 m under the street in the middle
    for e in E:
        if e.y is None:
            ya=yb=None
            def nb(c):
                v=[f.y[0] if f.ca==c else f.y[-1] for f in (E[i] for i,_ in inc[c]) if f.y is not None]; return min(v) if v else None
            ya,yb=nb(e.ca),nb(e.cb); g=dtm.at(e.q[:,0],e.q[:,1]); ya=ya if ya is not None else g[0]-6; yb=yb if yb is not None else g[-1]-6
            u=e.s/e.len; e.y=np.minimum(ya*(1-u)+yb*u, g-5.6*np.clip(np.minimum(e.s if ya>g[0]-5 else 99,(e.len-e.s) if yb>g[-1]-5 else 99)/22,0,1))
    def cand(e):
        return e.sec if not e.bike else ([('B',0.,1.6,1)] if e.one else [('B',.78,1.5,1),('B',-.78,1.5,-1)])
    # distance from each end to the junction mouth
    def mouth(e,end):
        c=e.ca if end==0 else e.cb; oth=[E[i] for i,_ in inc[c] if E[i] is not e and not E[i].internal]
        if len([1 for o in oth if o.bike==e.bike])<=1 and not real[c]: return None
        q=e.q if end==0 else e.q[::-1]; m=LineString(q); k=ti.query(m); d=0.
        if len(k):
            g=shapely.intersection(m,shapely.union_all(ip[k]).buffer(.3))
            for part in shapely.get_parts(g):
                if part.geom_type!='LineString' or part.is_empty: continue
                c2=np.asarray(part.coords); a,b=m.project(Point(c2[0])),m.project(Point(c2[-1])); a,b=min(a,b),max(a,b)
                if a<9 and b<38: d=max(d,b)
        if d<2.5:
            t=e.t2[0 if end==0 else -1]; w=[o.W/2/max(.35,abs(float(t[0]*(o.t2[0] if o.ca==c else o.t2[-1])[1]-t[1]*(o.t2[0] if o.ca==c else o.t2[-1])[0]))) for o in oth if abs(float(t@(o.t2[0] if o.ca==c else o.t2[-1])))<.86]
            d=max([d]+w)+1.
        return min(d,34.)
    lid=0; ends=defaultdict(lambda:{'in':[],'out':[]}); parks=[]; RU=shapely.union_all(allp) if AREA else None
    def beside(p,w):
        """a street drawn as one line that has an island down the middle: whoever would drive on it or left of it is moved to the roadway on the right"""
        t=tang(p); n=np.column_stack([-t[:,1],t[:,0]]); sh=np.zeros(len(p)); r=shapely.linestrings(np.stack([p-n*w/2,p+n*9],1)); a,b=tm.query(r,predicate='intersects')
        for i,j in zip(a,b):
            if abs(shapely.oriented_envelope(med[j]).length/2)<12 or med[j].area<3: continue
            far=max((v-p[i])@n[i] for v in shapely.get_coordinates(shapely.intersection(r[i],med[j]))); k=shapely.intersection(LineString([p[i]+n[i]*(far+.1),p[i]+n[i]*(far+9)]),RU).length
            if k>=2.7: sh[i]=max(sh[i],far+min(k/2,.3+w/2))
        if not sh.any(): return p
        sh=np.array([sh[max(0,i-3):i+4].max() for i in range(len(p))]); return p+n*gsm(sh,2.)[:,None]
    for i,e in enumerate(E):
        e.lanes=[]
        if e.internal: continue
        e.m0,e.m1=mouth(e,0),mouth(e,1); q=e.q+e.nr*e.off[:,None]
        def joint(end):
            c=e.ca if end==0 else e.cb; o=[(E[i],k) for i,k in inc[c] if E[i] is not e and not E[i].internal and E[i].bike==e.bike]
            if len(o)!=1 or e.bike: return 4.
            f,k=o[0]; s1=sorted(x[1]+e.off[0 if end==0 else -1] for x in e.sec if x[0]=='L'); s2=sorted(x[1]+f.off[0 if k==1 else -1] for x in f.sec if x[0]=='L')
            if (k==1)==(end==0): s2=sorted(-v for v in s2)
            mis=np.mean([min(abs(a-b) for b in s2) for a in s1]) if s1 and s2 else 0
            return 3.5+6*min(1.6,mis)
        e.j0,e.j1=joint(0),joint(1)
        for sd in cand(e):
            kind,o,w,dr=sd; p=q+e.nr*o; p,ss=resample(np.column_stack([p,e.y]),2.5); 
            if len(p)>5: p[:,:2]=gsm(p[:,:2],1.6)
            if dr<0: p=p[::-1]
            if AREA and not e.one and not e.bike and kind!='P': p[:,:2]=beside(p[:,:2],w)
            s=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))]; Ln_=s[-1]
            mi=e.m0 if dr>0 else e.m1; mo=e.m1 if dr>0 else e.m0   # start mouth, end mouth
            ja,jb=(e.j0,e.j1) if dr>0 else (e.j1,e.j0); a=(mi+.6) if mi is not None else min(ja,Ln_*.35); b=(mo+1.) if mo is not None else min(jb,Ln_*.35); stop=b
            if mo is not None:   # crosswalk in front of the junction pushes the stop line back
                m=LineString(p[:,:2]); 
                for k in tc.query(m,predicate='intersects'):
                    for part in shapely.get_parts(shapely.intersection(m,cw[k])):
                        c2=shapely.get_coordinates(part); u=[Ln_-m.project(Point(v)) for v in c2]
                        if min(u)<b+7 and max(u)<b+16: stop=max(stop,max(u)+1.3)
            if kind=='P':
                if e.tun or e.bri: continue
                parks.append((i,p,s,a+5,Ln_-stop-6,dr,w)); continue
            if a+stop>Ln_-1.5:
                f=max(.2,(Ln_-1.5))/(a+stop); f=min(1,f); a*=f;stop*=f
                if Ln_<3: a=stop=Ln_*.2
            t=np.unique(np.r_[a,s[(s>a+.7)&(s<Ln_-stop-.7)],Ln_-stop]); pp=np.column_stack([np.interp(t,s,p[:,c]) for c in range(3)])
            if len(pp)<2: continue
            L_=dict(id=lid,e=i,dr=dr,kind=2 if kind=='B' else 0,p=pp,w=w,off=o*dr,mph=min(e.mph,14) if kind=='B' else e.mph,flag=(1 if e.tun else 0)|(2 if e.bri else 0)|(4 if e.ring else 0)|(8 if e.link else 0),ca=e.ca if dr>0 else e.cb,cb=e.cb if dr>0 else e.ca,succ=[],c=e.c)
            lid+=1;lanes.append(L_);e.lanes.append(L_)
    # two mapped roadways squeezed into the same asphalt: keep the bigger one's lane
    lg=np.array([LineString(l['p'][:,:2]) for l in lanes],object); t=STRtree(lg); a,b=t.query(lg,predicate='dwithin',distance=1.75); drop=set()
    for u,v in zip(a,b):
        A,B=lanes[u],lanes[v]
        if u>=v or A['e']==B['e'] or A['kind']!=0 or B['kind']!=0 or (A['flag']&3)!=(B['flag']&3) or u in drop or v in drop: continue
        near=shapely.intersection(lg[u],lg[v].buffer(1.75)).length
        if near<6: continue
        na,nb=len([1 for q in E[A['e']].lanes if q['kind']==0]),len([1 for q in E[B['e']].lanes if q['kind']==0]); ka=(A['c'],lg[u].length); kb=(B['c'],lg[v].length)
        w=(u if na>nb else v) if na!=nb and min(na,nb)==1 else (v if ka>=kb else u); drop.add(w); W_=lanes[w]; E[W_['e']].lanes.remove(W_)
    lanes=[l for i,l in enumerate(lanes) if i not in drop]; log('overlapping lanes dropped',len(drop))
    for i,l in enumerate(lanes): l['id']=i
    for l in lanes: ends[l['cb']]['in'].append(l);ends[l['ca']]['out'].append(l)
    nroad=len(lanes); log('lanes',nroad)
    # ---- connectors
    # bike clusters join road clusters that are close, so riders can move between tracks and lanes
    bmap={}
    kb=cKDTree(cp[~isbike]); ridx=np.flatnonzero(~isbike)
    for c in np.flatnonzero(isbike):
        for j in kb.query_ball_point(cp[c],14): bmap.setdefault(ridx[j],[]).append(c)
    # which edges can be reached from an edge end through internal edges
    def reach(node,bike):
        seen={node};st=[node]
        while st:
            n=st.pop()
            for i,_ in inc[cid[n]]:
                e=E[i]
                if not e.internal: continue
                for u,v in ((e.a,e.b),)+(((e.b,e.a),) if not e.one else ()):
                    if u==n and v not in seen: seen.add(v);st.append(v)
        return seen
    con=[]
    def add(a,b,th=None):
        p,th=curve(a['p'][-1],d_end(a['p'],1),b['p'][0],d_end(b['p'],0)); 
        if AREA and 2 in(a['kind'],b['kind']) and shapely.distance(RU,shapely.points(p[:,:2])).max()>2.5: return # a rider does not swing over the grass to a lane that starts behind them
        turn=0 if abs(th)<.5 else (3 if abs(th)>2.75 else 1 if th>0 else 2)
        c=dict(id=len(lanes),kind=3 if a['kind']==2 or b['kind']==2 else 1,p=p,w=min(a['w'],b['w']),mph=min(a['mph'],b['mph']),flag=(a['flag']&b['flag'])|((a['flag']|b['flag'])&3),frm=a['id'],to=b['id'],turn=turn,cl=a['cb'],succ=[b['id']],e=-1); lanes.append(c);con.append(c);a['succ'].append(c['id'])
    for c in range(nC):
        I=ends[c]['in'];O=ends[c]['out']; 
        if not I or not (O or c in bmap): continue
        byE=defaultdict(list)
        for o in O:
            if o['kind']==0: byE[(o['e'],o['dr'])].append(o)
        for v in byE.values(): v.sort(key=lambda l:l['off'])
        inE=defaultdict(list)
        for l in I:
            if l['kind']==0: inE[(l['e'],l['dr'])].append(l)
        for (i,dr),ls in inE.items():
            e=E[i]; ls.sort(key=lambda l:l['off']); n=len(ls); node=e.b if dr>0 else e.a; rs=reach(node,False); d0=d_end(ls[n//2]['p'],1); tags=e.tf if dr>0 else e.tb
            outs=[]
            for (j,d2),os in byE.items():
                f=E[j]; st=f.a if d2>0 else f.b
                if st not in rs or j==i: continue
                d1=d_end(os[len(os)//2]['p'],0); th=math.atan2(d0[0]*d1[1]-d0[1]*d1[0],float(d0@d1))
                if abs(th)>2.6: continue
                if f.name and f.name==e.name and abs(th)>1.9: continue
                if OV and (e.seg,dr*e.flip,f.seg,d2*f.flip) in NO: continue
                outs.append((th,f,os))
            if not outs: continue
            used=set(); outs.sort(key=lambda o:o[0]); sidx=int(np.argmin([abs(o[0])-(.35 if o[1].name==e.name else 0)-(.2 if o[1].c==e.c else 0) for o in outs])) # the through road
            for k,(th,f,os) in enumerate(outs):
                m=len(os); right=k>sidx and th>.3; left=k<sidx and th<-.3; allow=[]
                for x in range(n):
                    tg=tags[x] if tags else None
                    if tg and tg not in('','none'):
                        ok=('right' in tg) if right else ('left' in tg) if left else ('through' in tg or 'merge' in tg or (len(outs)==1))
                    else:
                        ok=(x==n-1) if right else (x==0) if left else True
                        if ok and k==sidx and not tags and False: pass
                    if ok: allow.append(x)
                if not allow: allow=[n-1] if right else [0] if left else []
                for q,x in enumerate(allow):
                    if right: y=m-1-min(m-1,len(allow)-1-q)
                    elif left: y=min(m-1,q)
                    else:   # keep lateral position: match offsets, right aligned
                        y=q+(m-len(allow)) if m<=len(allow) else None
                        if y is None or y<0:
                            y=min(range(m),key=lambda z:abs((os[z]['p'][0,:2]-ls[x]['p'][-1,:2])@np.array([-d0[1],d0[0]])))
                    add(ls[x],os[y]);used.add(x)
            for x in range(n):   # nobody is stranded
                if x not in used: 
                    th,f,os=outs[sidx]; y=min(range(len(os)),key=lambda z:abs((os[z]['p'][0,:2]-ls[x]['p'][-1,:2])@np.array([-d0[1],d0[0]]))); add(ls[x],os[y])
        # bikes
        nearC=[c]+bmap.get(c,[]) 
        for l in [l for cc in nearC for l in ends[cc]['in'] if l['kind']==2]:
            if len(l['succ'])>5 : continue
            d0=d_end(l['p'],1);p0=l['p'][-1]; best={}
            for cc in nearC:
                for o in ends[cc]['out']:
                    if o['e']==l['e'] and o['dr']!=l['dr']: continue
                    if o['kind']==0 and E[o['e']].c>=5: continue
                    d1=d_end(o['p'],0);v=o['p'][0,:2]-p0[:2];D=np.hypot(*v)
                    if D>45 or D<.3 or (D>4 and v@d0<.1*D): continue
                    th=math.atan2(d0[0]*d1[1]-d0[1]*d1[0],float(d0@d1))
                    if abs(th)>1.9: continue
                    if o['kind']==0:
                        sib=[z for z in ends[cc]['out'] if z['e']==o['e'] and z['dr']==o['dr']]
                        if any(z['kind']==2 for z in sib) or o['off']<max(z['off'] for z in sib if z['kind']==0): continue
                    b=0 if abs(th)<.5 else 1 if th>0 else 2; sc=D+(25 if o['kind']==0 else 0)
                    if b not in best or sc<best[b][0]: best[b]=(sc,o)
            pref=[v for v in best.values() if v[1]['kind']==2] or list(best.values())
            for sc,o in pref: add(l,o)
    log('connectors',len(con),Counter(c['turn'] for c in con),'dead ends',sum(1 for l in lanes[:nroad] if not l['succ'] and l['kind']==0))
    # ---- control at lane ends
    bs=lambda d:(math.degrees(math.atan2(d[0],-d[1]))+360)%360
    for l in lanes[:nroad]:
        c=l['cb'];j=csig[c];e=E[l['e']]; l['sig']=-1;l['ctl']=0;l['brg']=bs(d_end(l['p'],1)); 
        if l['kind']==2 and isbike[c]:
            d,q=ks.query(cp[c]); 
            if d<26 and any(lanes[k]['p'].shape[0] and np.hypot(*(lanes[k]['p'][-1,:2]-lanes[k]['p'][0,:2]))>9 for k in l['succ']): l['sig']=int(q);l['ctl']=2
            continue
        ln=np.hypot(*(l['p'][-1,:2]-l['p'][0,:2]))
        if e.tun or (e.c>=6 and not e.link): continue
        if j>=0:
            back=csig[l['ca']]==j and ln<30   # storage space inside the same signalled junction
            has=real[c] or any(1 for k in tc.query(LineString(lanes[l['succ'][0]]['p'][:,:2]))) if l['succ'] else False
            if not back and has: l['sig']=int(j);l['ctl']=2
            continue
        if not real[c]: continue
        cs=[E[i].c for i,_ in inc[c] if not E[i].internal and not E[i].bike]; rg=any(E[i].ring for i,_ in inc[c])
        if rg: l['ctl']=0 if e.ring else 3
        elif e.link or any(E[i].link for i,_ in inc[c]): l['ctl']=3 if e.link else 0
        elif e.c<max(cs): l['ctl']=1
        elif cs.count(max(cs))>=3 and max(cs)<=2 and sum(1 for q in cs if q==max(cs))==len(cs): l['ctl']=1
    if OV:   # stop and give way as the city's signs say, junction by junction; where it lists none, the rule above stays
        SG=overture.signs(); at=defaultdict(list)
        for l in lanes[:nroad]:
            if l['kind']==0 and real[l['cb']] and l['ctl']!=2 and l['sig']<0: at[l['cb']].append((l,SG(l['p'][-1,:2],d_end(l['p'],1))))
        for v in at.values():
            if any(c for _,c in v):
                for l,c in v: l['ctl']=c if c or not (E[l['e']].link or l['flag']&4) else l['ctl']
        log('junctions with stop or yield signs',sum(any(c for _,c in v) for v in at.values()),'without',sum(not any(c for _,c in v) for v in at.values()))
    # ---- conflicts between connectors
    byC=defaultdict(list)
    for c in con: byC[c['cl']].append(c)
    nconf=0
    for c in con: c['conf']=[]
    for cl,cs in byC.items():
        if len(cs)<2 or (not real[cl] and csig[cl]<0 and len(cs)<3 and False): continue
        den=[resample(c['p'][:,:2],1.)[0] for c in cs]
        for x in range(len(cs)):
            for y in range(x+1,len(cs)):
                a,b=cs[x],cs[y]
                if a['frm']==b['frm']: continue
                pa,pb=den[x],den[y]
                if pa[:,0].max()+2<pb[:,0].min() or pb[:,0].max()+2<pa[:,0].min() or pa[:,1].max()+2<pb[:,1].min() or pb[:,1].max()+2<pa[:,1].min(): continue
                D=np.hypot(pa[:,None,0]-pb[None,:,0],pa[:,None,1]-pb[None,:,1])<(1.9 if a['kind']==1 and b['kind']==1 else 1.5)
                if not D.any(): continue
                ia=np.flatnonzero(D.any(1));ib=np.flatnonzero(D.any(0)); mg=1 if a['to']==b['to'] else 0
                a['conf'].append((b['id'],ia[0],ia[-1]+1,ib[0],ib[-1]+1,mg)); b['conf'].append((a['id'],ib[0],ib[-1]+1,ia[0],ia[-1]+1,mg)); nconf+=2
    log('conflicts',nconf,'max',max(len(c['conf']) for c in con))
    # ---- crossings on lanes (matched to people crossings by index in peds)
    X=json.load(open(RAW/'tmp/crossings.json')) if (RAW/'tmp/crossings.json').exists() else []
    xl=[]
    if X:
        xg=np.array([LineString(x['p']) for x in X],object); lg=np.array([LineString(l['p'][:,:2]) for l in lanes],object); t=STRtree(lg); a,b=t.query(xg,predicate='intersects')
        pt=shapely.get_coordinates(shapely.centroid(shapely.intersection(xg[a],lg[b])))
        for q in range(len(a)):
            l=lanes[b[q]]
            if l['flag']&3: continue
            xl.append((b[q],a[q],lg[b[q]].project(Point(pt[q])),xg[a[q]].project(Point(pt[q]))))
        xl.sort()
    log('lane crossings',len(xl))
    # ---- parked cars
    bus=np.array([[f['g']['x']-OX,OY-f['g']['y']] for f in json.load(open(RAW/'vec/busstop.json'))['features'] if f.get('g')]);kbus=cKDTree(bus)
    rng=np.random.default_rng(5); rects=[];meta=[]
    blk=[]
    for i,p,s,a,b,dr,w in parks:
        e=E[i]; x=a+rng.random()*2
        occ=.86 if e.c<=2 else .74
        nmU=nm(e.name)
        while x+5.6<b:
            c=x+2.75;pt=np.array([np.interp(c,s,p[:,k]) for k in range(3)]);u=np.array([np.interp(c+1,s,p[:,k])-np.interp(c-1,s,p[:,k]) for k in range(2)]);u/=np.hypot(*u); nr=np.array([-u[1],u[0]]); x+=5.75+rng.random()*.5
            if e.sb.get('ROUTENAME','') and nmU.startswith('PENNSYLVANIA') and -350<pt[0]<100 and pt[1]<-1000: continue
            if kbus.query(pt[:2])[0]<13 : continue
            if rng.random()>occ: continue
            sh=nr*(w/2-1.02); q=pt[:2]+sh   # hug the kerb
            rects.append(np.array([q+u*2.5+nr*.98,q-u*2.5+nr*.98,q-u*2.5-nr*.98,q+u*2.5-nr*.98]));meta.append((q[0],q[1],pt[2],math.atan2(u[0],u[1]),e.c,nr[0],nr[1]))
    rc=shapely.polygons(np.array(rects)); ur=np.zeros(len(rc))
    a,b=ta.query(rc,predicate='intersects'); np.add.at(ur,a,shapely.area(shapely.intersection(rc[a],allp[b]))); inter=np.zeros(len(rc),bool); a,b=ti.query(rc,predicate='intersects'); inter[a]=True
    a,b=tc.query(rc,predicate='dwithin',distance=1.2); inter[a]=True; ok=(ur>.94*shapely.area(rc))&~inter
    # clear of every moving lane
    lg=np.array([LineString(l['p'][:,:2]) for l in lanes],object);t=STRtree(lg); a,b=t.query(rc,predicate='dwithin',distance=.75); hit=np.zeros(len(rc),bool); hit[a]=True; log('parking spots',len(rc),'on road',ok.sum(),'clear of lanes',(ok&~hit).sum()); ok&=~hit
    # clear of each other
    ix=np.flatnonzero(ok);t=STRtree(rc[ix]);a,b=t.query(rc[ix],predicate='intersects');dead=set()
    for u,v in zip(a,b):
        if u<v and u not in dead: dead.add(v)
    ix=np.array([k for n,k in enumerate(ix) if n not in dead]); meta=np.array(meta)[ix]; log('parked',len(meta))
    np.save(RAW/'tmp/parked.npy',meta)
    # ---- write
    N=len(lanes); org=np.array([origin(l['p']) for l in lanes],np.float32); po=[0];pts=[];ys=[]
    for l,o in zip(lanes,org):
        p=l['p']; k=shapely.get_coordinates(shapely.simplify(LineString(np.column_stack([p[:,:2]])),.04)) 
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))]; m=LineString(p[:,:2]); 
        # keep a vertex at least every 12 m so heights follow the hills
        t=np.array([m.project(Point(v)) for v in k]); t[0]=0;t[-1]=s[-1]; ex=[t]; 
        for u,v in zip(t[:-1],t[1:]):
            if v-u>14: ex.append(np.linspace(u,v,int((v-u)//12)+2)[1:-1])
        t=np.unique(np.concatenate(ex)); q=np.column_stack([np.interp(t,s,p[:,c]) for c in range(3)]); 
        pts.append(np.round((q[:,:2]-o)*64).clip(-32767,32767).astype(np.int16)); ys.append(np.round(q[:,2]*100).astype(np.int16)); po.append(po[-1]+len(q))
    so=[0];su=[]; co=[0];cf=[]
    for l in lanes: su+=l['succ'];so.append(len(su))
    for l in lanes:
        for c in l.get('conf',[]): cf.append((c[0],c[1],c[2],c[3],c[4],c[5]))
        co.append(len(cf))
    xo=np.zeros(N+1,np.uint32)
    for r in xl: xo[r[0]+1]+=1
    xo=np.cumsum(xo).astype(np.uint32)
    g=lambda k,d,ty: np.array([l.get(k,d) for l in lanes],ty)
    cf=np.array(cf); u8=lambda v:np.clip(v,0,255).astype(np.uint8)
    arr=dict(org=org,po=np.array(po,np.uint32),pts=np.concatenate(pts),y=np.concatenate(ys),
      kind=g('kind',0,np.uint8),flag=g('flag',0,np.uint8),mph=g('mph',20,np.uint8),width=np.round(g('w',3,float)*40).astype(np.uint8),cls=g('c',0,np.int8),
      turn=g('turn',0,np.uint8),frm=g('frm',-1,np.int32),to=g('to',-1,np.int32),cluster=np.array([l['cl'] if 'cl' in l else l['cb'] for l in lanes],np.int32),
      sig=g('sig',-1,np.int16),ctl=g('ctl',0,np.uint8),brg=np.round(g('brg',0,float)*100).astype(np.uint16),
      so=np.array(so,np.uint32),succ=np.array(su,np.uint32),co=np.array(co,np.uint32),conf=cf[:,0].astype(np.uint32),confs=u8(cf[:,1:6]),
      xo=xo,xid=np.array([r[1] for r in xl],np.uint16),xs=np.array([[r[2],r[3]] for r in xl],np.float32).reshape(-1,2),
      sigpos=sp.astype(np.float32),sigid=np.array(acisa,np.int32),
      park=np.round(meta[:,:3]*[50,50,50]).astype(np.int32),parkh=np.round(meta[:,3]*10000).astype(np.int16),parkc=np.clip(meta[:,4],0,9).astype(np.uint8))
    dcb.write(OUT/'roads.bin',dict(lanes=N,roadLanes=nroad,scale=1/64),arr,9); log('roads.bin',(OUT/'roads.bin').stat().st_size//1024,'kB points',po[-1])
    # lane layout for the paint crew: centre lines of every travel, bike and parking lane actually used
    json.dump([dict(w=round(l['w'],2),k=l['kind'],e=l['e'],d=l['dr'],p=np.round(l['p'][:,:2],2).tolist()) for l in lanes[:nroad]],open(RAW/'tmp/lanes.json','w'))

if __name__=="__main__":
    a=sys.argv[1:] or ['peds','roads']
    if 'peds' in a: import roads_peds; roads_peds.main()
    if 'roads' in a: roads()
