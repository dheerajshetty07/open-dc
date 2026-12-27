"""Metrobus runs inside the map: the city's line shapes (raw/vec/buslines.json, December 2026) with WMATA's own stops in order (raw/bus_times.json).
runs() -> [dict(r, d 'N|S|E|W', gd GTFS direction, org, dest, q 4 m polyline, ends [names], st [(stop id, name, xy, metres along q)])]"""
import sys,json,re,collections
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
from config import *
import numpy as np
from shapely.geometry import LineString,Point
def official():
    B=json.load(open(RAW/'bus_times.json')); S={}; con=collections.defaultdict(set)
    for k,v in B['routes'].items():
        for s in v['stops']: S[s[0]]=(s[1],np.array(ll(s[3],s[2]))); con[s[0]]|=set(s[4])|{k[:-2]}
    return B,S,con
inside=lambda p,m=0: XMIN+m<p[0]<XMAX-m and ZMIN+m<p[1]<ZMAX-m
def runs():
    from buses import clip
    B,S,_=official(); R=[]
    for f in json.load(open(RAW/'vec/buslines.json'))['features']:
        a=f['a']; r=a['ROUTE']
        if r+'|0' not in B['routes']: continue
        p=max(f['g']['paths'],key=len); p=np.array([loc(*v[:2]) for v in p])
        for q in clip(p):
            ln=LineString(q); x=next((x for x in R if x['r']==r and x['d']==a['DIRECTION'] and abs(x['ln'].length-ln.length)<60 and x['ln'].hausdorff_distance(ln)<30),None)
            if x: x['ends']|={a['DESTINATION']}; x['orgs']|={a['ORIGIN']}; continue
            best=None
            for g in(0,1):
                T=B['routes'][f'{r}|{g}']['stops']; o=[]; last=-30.
                for s in T:
                    xy=S[s[0]][1]
                    if not inside(xy,8): continue
                    # projection past the previous stop, right of the line or close to it
                    L0=max(0,last-10); dd=np.hypot(*(q-xy).T); sq=np.arange(len(q))*4.; k=np.flatnonzero((sq>L0)&(dd<34)); 
                    if not len(k): continue
                    # first pass of a loop
                    k=k[k<k[0]+40]; i=int(k[np.argmin(dd[k])]); t=q[min(i+1,len(q)-1)]-q[max(i-1,0)]; w=xy-q[i]; lat=(t[0]*w[1]-t[1]*w[0])/max(np.hypot(*t),1e-9)
                    if lat<-9: continue
                    o.append((s[0],s[1],xy,float(sq[i]))); last=sq[i]
                # both directions share a street: the right order wins
                al=[ln.project(Point(v[2])) for v in o]; near=[s for s in T if inside(S[s[0]][1],8) and ln.distance(Point(S[s[0]][1]))<30]; m=[ln.project(Point(S[s[0]][1])) for s in near]; order=float((np.diff(m)>-5).mean()) if len(m)>1 else .5; sc=order*100+len(o)
                if best is None or sc>best[0]: best=(sc,g,o)
            R.append(dict(r=r,d=a['DIRECTION'],gd=best[1],ends={a['DESTINATION']},orgs={a['ORIGIN']},ln=ln,q=q,st=best[2],t0=bool(np.hypot(*(q[0]-p[0]))<8),t1=bool(np.hypot(*(q[-1]-p[-1]))<8)))
    return R
def jobs(R):
    B,S,_=official(); J=[];seen=set()
    def add(*j):
        if j not in seen: seen.add(j); J.append(j)
    for x in R:
        st=x['st']; r,g=x['r'],x['gd']
        if len(st)<1: continue
        for day in('wk','sa','su'):
            if not any(re.search({'wk':'RMK.*Weekday','sa':'Saturday','su':'Sunday'}[day],t) for v in B['routes'][f'{r}|{g}']['pats'].values() for t in v['trips']): continue
            step=1250 if day=='wk' else 2300; L=st[-1][3]-st[0][3]; n=max(1,round(L/step)); tg=[st[0][3]+L*i/n for i in range(n+1)]
            for t in tg:
                have=[s for s in st if (r,g,s[0],day) in seen and abs(s[3]-t)<step*.3]
                if t in(tg[0],tg[-1]) or not have: add(r,g,min(st,key=lambda s:abs(s[3]-t))[0],day)
    # far ends decide the headsign where trips part outside the map
    for k,v in B['routes'].items():
        r,g=k.split('|');g=int(g); H={p['head'] for p in v['pats'].values() if p['d']==g}
        if len(H)<2: continue
        for f in {e for x in R if x['r']==r and x['gd']==g for e in x['ends']}:
            c=[s for s in v['stops'] if s[1]==f]
            if c and not inside(S[c[-1][0]][1]):
                for day in('wk','sa','su'): add(r,g,c[-1][0],day)
    return J
if __name__=='__main__':
    R=runs()
    for x in R: print(x['r'],x['d'],x['gd'],x['orgs'],'>',x['ends'],round(x['ln'].length),len(x['st']))
    J=jobs(R); print(len(R),'runs',len(J),'pages'); json.dump(J,open(RAW/'tmp/bus_jobs.json','w'))
    if 'go' in sys.argv: import bus_times; bus_times.times([tuple(j) for j in J])
