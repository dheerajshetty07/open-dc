"""Walk network -> public/data/peds.bin and raw/tmp/crossings.json. Called by roads.py."""
import json,math,numpy as np,shapely
from shapely import STRtree
from shapely.geometry import LineString,Point,Polygon
from collections import Counter
from scipy.spatial import cKDTree
from config import *
import dcb
from roads import osm,lin,inside,esri,num,log,resample,tang,gsm,rmed,fillnan
def main():
    ways=osm(); keep=[]
    for w in ways:
        t=w['tags'];h=t.get('highway')
        if h not in('footway','pedestrian','path','steps') or t.get('area')=='yes': continue
        g0=lin(w); laf=t.get('foot') is None and (g0[:,0].min()>-365)&(g0[:,0].max()<135)&(g0[:,1].min()>-1200)&(g0[:,1].max()<-1008) # Lafayette Square and Pennsylvania Avenue: tagged private while fenced off, normally open
        if t.get('access') in('no','private') and not laf or t.get('foot') in('no','private') or t.get('indoor')=='yes' or (t.get('tunnel') or 'no')!='no' or t.get('conveying') or t.get('covered')=='yes': continue
        if num(t.get('layer'),0)!=0 or t.get('bridge') or '-' in str(t.get('level','')): continue
        if h=='path' and t.get('foot') is None and t.get('surface') in('dirt','ground'): continue
        keep.append(w)
    del ways
    use=Counter()
    for w in keep:
        for n in w['nodes']: use[n]+=1
        use[w['nodes'][0]]+=1;use[w['nodes'][-1]]+=1
    E=[]
    for w in keep:
        p=lin(w);n=w['nodes'];t=w['tags']; 
        if len(p)!=len(n): continue
        kind=3 if t['highway']=='steps' else 1 if t.get('footway')=='crossing' else 0 if t.get('footway') in('sidewalk','traffic_island','link') else 2
        cut=[0]+[i for i in range(1,len(n)-1) if use[n[i]]>1]+[len(n)-1]
        for a,b in zip(cut[:-1],cut[1:]):
            q=p[a:b+1]
            if not inside(q).all(): continue
            L=np.hypot(*np.diff(q,axis=0).T).sum()
            if L<.2: continue
            E.append([n[a],n[b],q,kind,L,t])
    log('walk edges',len(E))
    # not through buildings
    B=[]
    for f in json.load(open(RAW/'vec/buildings.json'))['features']:
        d=f['a'].get('DESCRIPTION') or ''
        if 'Canopy' in d or 'Fountain' in d or 'Memorial' in d or 'Monument' in d: continue
        r=(f['g'] or {}).get('rings')
        if r and len(r[0])>3: a=np.asarray(r[0]); B.append(Polygon(np.column_stack([a[:,0]-OX,OY-a[:,1]])))
    B=np.array([b if b.is_valid else b.buffer(0) for b in B],object); tb=STRtree(B)
    g=np.array([LineString(e[2]) for e in E],object); a,b=tb.query(g,predicate='intersects'); ins=np.zeros(len(E)); np.add.at(ins,a,shapely.length(shapely.intersection(g[a],B[b])))
    E=[e for e,i in zip(E,ins) if i<.8]; log('outside buildings',len(E))
    # keep components larger than 150 m
    par={}
    def find(x):
        par.setdefault(x,x)
        while par[x]!=x: par[x]=par[par[x]];x=par[x]
        return x
    for e in E: par[find(e[0])]=find(e[1])
    tot=Counter()
    for e in E: tot[find(e[0])]+=e[4]
    E=[e for e in E if tot[find(e[0])]>150]; log('connected',len(E))
    # widths from the paved polygons
    S=np.array([p for d,p in esri('sidewalk',{'Sidewalk','Hidden Sidewalk'})],object); ts=STRtree(S)
    ln=[];own=[]
    for i,e in enumerate(E):
        q,_=resample(e[2],4. if e[4]>8 else 2.); t=tang(q); nr=np.column_stack([-t[:,1],t[:,0]]); e.append(q);e.append(nr)
        for k in range(len(q)): ln.append([q[k]-nr[k]*9,q[k]+nr[k]*9]);own.append(i)
    ln=np.array(ln);L=shapely.linestrings(ln);own=np.array(own); a,b=ts.query(L,predicate='intersects'); G=shapely.intersection(L[a],S[b]); part,ix=shapely.get_parts(G,return_index=True); k=(shapely.get_type_id(part)==1)&~shapely.is_empty(part); part=part[k];ix=a[ix[k]]
    c=shapely.get_coordinates(part);n=shapely.get_num_coordinates(part);o=np.r_[0,np.cumsum(n)]; D=(ln[:,1]-ln[:,0])/18; u=((c[o[:-1]]-ln[ix,0])*D[ix]).sum(1)-9; v=((c[o[1:]-1]-ln[ix,0])*D[ix]).sum(1)-9; u,v=np.minimum(u,v),np.maximum(u,v)
    lo=np.full(len(ln),np.nan);hi=lo.copy()
    for q in range(len(ix)):
        if u[q]<.6 and v[q]>-.6 and not (v[q]-u[q]<lo[ix[q]]*0+hi[ix[q]]-lo[ix[q]]): lo[ix[q]]=u[q];hi[ix[q]]=v[q]
    st=0
    for e in E:
        m=len(e[6]); l=lo[st:st+m];h=hi[st:st+m];st+=m; q=e[6]
        if e[3]==1: e.append(1.3);e.append(q);continue
        if e[3]==3 or not np.isfinite(l).any(): e.append(.7 if e[3]!=2 else 1.0);e.append(q);continue
        w=np.nanpercentile(h-l,30); hw=np.clip(w/2-.75,.25,3.4); c=fillnan((np.clip(l,-6,0)+np.clip(h,0,6))/2,0.); c=np.clip(c,-1.2,1.2); fall=np.minimum(1,np.minimum(np.arange(m),np.arange(m)[::-1])/2.); e.append(float(hw)); e.append(q+e[7]*(gsm(c,1.)*fall)[:,None])
    # keep clear of the kerb: push lines that hug or cut into a carriageway back on to the pavement and trim the usable width
    RD=np.array([p for d,p in esri('road',{'Road','Intersection'})],object); tr=STRtree(RD)
    for e in E:
        if e[3] in(1,3): continue
        q=e[-1]; pt=shapely.points(q); m=len(q); fall=np.minimum(1,np.minimum(np.arange(m),np.arange(m)[::-1])/2.) if m>4 else np.zeros(m)
        for _ in range(2):
            a,b=tr.query(pt,predicate='dwithin',distance=1.1)
            if not len(a): break
            sh=np.zeros((m,2)); bd=np.full(m,9.); R=shapely.boundary(RD[b]); g=shapely.shortest_line(pt[a],R); c=shapely.get_coordinates(g).reshape(-1,2,2); ins=shapely.contains(RD[b],pt[a]); d=np.hypot(*(c[:,1]-c[:,0]).T)
            for k in range(len(a)):
                if ins[k] and d[k]>2.2: continue
                sd=-d[k] if ins[k] else d[k]
                if sd<bd[a[k]] and d[k]>1e-3: bd[a[k]]=sd; sh[a[k]]=(c[k,0]-c[k,1])/d[k]*(1 if not ins[k] else -1)*(1.1-sd)
            q=q+np.column_stack([gsm(sh[:,0],.8),gsm(sh[:,1],.8)])*fall[:,None]; pt=shapely.points(q)
        i,d=tr.query_nearest(pt,return_distance=True,all_matches=False); e[-1]=q
        if m>4: d=d[2:-2]
        e[-2]=float(min(e[-2],max(.15,np.percentile(d,15)-.45)))
    # weights: 0..255 for office, dining and shopping, sightseeing
    P=[];
    for f in json.load(open(RAW/'osm/pois.json'))['elements']:
        t=f.get('tags',{}); 
        if not(t.get('amenity') in('restaurant','cafe','bar','pub','fast_food','theatre','cinema','nightclub','ice_cream') or 'shop' in t): continue
        q=f.get('center') or f
        if 'lat' in q: P.append(ll(q['lon'],q['lat']))
    P=np.array(P); kp=cKDTree(P); log('venues',len(P))
    off=[(-77.0395,38.9025,520,1.),(-77.0325,38.9018,420,1.),(-77.0275,38.8985,430,.95),(-77.0218,38.8985,380,.8),(-77.0220,38.8850,330,.7),(-77.0065,38.8865,330,.55),(-77.0045,38.9055,330,.6),(-77.0470,38.9010,430,.8),(-77.0064,38.8975,230,1.1),(-77.0425,38.9085,330,.75),(-77.0150,38.8995,300,.5),(-77.0190,38.8925,260,.5),(-77.0400,38.8970,260,.6)]
    if AREA: off.append((-77.0199,38.9232,260,.6)) # Howard University's campus, weighed like the campus and offices of Foggy Bottom: a rule like the others, not a count
    tou=[(-77.0502,38.8893,170,1.2),(-77.0477,38.8913,120,.9),(-77.0478,38.8878,110,.8),(-77.0405,38.8894,130,1.),(-77.0352,38.8895,170,1.),(-77.0365,38.8955,190,1.1),(-77.0365,38.8992,150,1.),(-77.0320,38.8912,130,.8),(-77.0260,38.8913,150,1.),(-77.0260,38.8888,150,.9),(-77.0199,38.8882,170,1.),(-77.0199,38.8915,150,.8),(-77.0145,38.8893,170,.7),(-77.0091,38.8899,170,.9),(-77.0045,38.8900,150,.7),(-77.0365,38.8814,130,1.),(-77.0443,38.8862,110,.9),(-77.0327,38.8867,90,.7),(-77.0230,38.8895,600,.38),(-77.0420,38.8893,560,.32),(-77.0258,38.8967,130,.7),(-77.0230,38.8979,130,.6),(-77.0230,38.8930,110,.5),(-77.0400,38.8853,430,.3),(-77.0210,38.8985,120,.6)]
    def kern(K,m): 
        v=0
        for x,z,r,s in K:
            c=ll(x,z); v=v+s*np.exp(-((m-np.array(c))**2).sum(1)/(2*r*r)*1.2)
        return v
    mid=np.array([e[9][len(e[9])//2] for e in E]); wo=kern(off,mid);wt=kern(tou,mid); d,_=kp.query(mid,k=12,distance_upper_bound=110); wd=np.where(np.isfinite(d),np.exp(-(np.where(np.isfinite(d),d,0)/55)**2),0).sum(1)/5.
    # signals
    sp=np.array([[f['g']['x']-OX,OY-f['g']['y']] for f in json.load(open(RAW/'vec/signals.json'))['features'] if f.get('g')]); ks=cKDTree(sp)
    ids={}; 
    for e in E:
        for n in e[:2]: ids.setdefault(n,len(ids))
    X=[];xid=np.full(len(E),-1,np.int32);sg=np.full(len(E),-1,np.int16);brg=np.zeros(len(E),np.uint16); po=[0];pts=[]
    # crossing ways are split at refuge nodes and at the road: join pieces that continue each other for signalling only
    for i,e in enumerate(E):
        q=e[9]; s=shapely.get_coordinates(shapely.simplify(LineString(q),.08)); pts.append(np.round(s*32).astype(np.int32)); po.append(po[-1]+len(s))
        if e[3]==1:
            v=q[-1]-q[0]; brg[i]=int((math.degrees(math.atan2(v[0],-v[1]))%360)*100); t=e[5].get('crossing') or e[5].get('crossing:markings') or ''
            dd,j=ks.query(q.mean(0)); 
            if e[5].get('crossing:signals')!='no' and (dd<33 and 'uncontrolled' not in t and 'unmarked' not in t or dd<12): sg[i]=j
            xid[i]=len(X); X.append(dict(p=np.round(q,2).tolist(),sig=int(sg[i])))
    (RAW/'tmp').mkdir(exist_ok=True); json.dump(X,open(RAW/'tmp/crossings.json','w'))
    np_=np.zeros((len(ids),2))
    for e in E: np_[ids[e[0]]]=e[9][0];np_[ids[e[1]]]=e[9][-1]
    u8=lambda v:np.clip(v*255,0,255).astype(np.uint8)
    # benches, exactly where the props crew put them
    bn=[]; T=json.load(open(ROOT/'src/models/props/types.json')); want={T.index(n) for n in('bench','benchwood')}
    for fp in sorted((OUT/'props').glob('*_*.bin')):
        i,j=map(int,fp.stem.split('_')); m,b=dcb.read(fp); t=b['t'][:,0]
        for k in np.flatnonzero(np.isin(t,list(want))): bn.append((i*TILE+b['p'][k,0]/64,j*TILE+b['p'][k,1]/64,b['y'][k,0]/64,b['r'][k,0]/65536*2*math.pi))
    log('benches',len(bn)); bn=np.array(bn or [(0,0,-99,0)],np.float32)
    dcb.write(OUT/'peds.bin',dict(edges=len(E),nodes=len(ids),crossings=len(X)),dict(a=np.array([ids[e[0]] for e in E],np.uint32),b=np.array([ids[e[1]] for e in E],np.uint32),po=np.array(po,np.uint32),pts=np.concatenate(pts),kind=np.array([e[3] for e in E],np.uint8),hw=np.array([e[8]*20 for e in E]).astype(np.uint8),w=np.column_stack([u8(wo),u8(wd),u8(wt)]),xid=xid,sig=sg,brg=brg,node=np.round(np_*32).astype(np.int32),bench=bn),9)
    log('peds.bin',(OUT/'peds.bin').stat().st_size//1024,'kB; crossings',len(X),'signalled',(sg>=0).sum(),'kinds',Counter(e[3] for e in E))
