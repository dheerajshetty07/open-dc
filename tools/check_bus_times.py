"""Compare every bus departure in the game with WMATA's current schedule file. Run: .venv/bin/python tools/check_bus_times.py <days.json>
days.json: {date: [[route, headsign, stop_id, stop_name, lat, lon, 'HH:MM:SS', trip_id, seq], ...]} made from the GTFS zip."""
import json,sys,collections,bisect
import numpy as np, pyproj
sys.path.insert(0,'pipeline'); from config import *
G=json.load(open(sys.argv[1])); B=json.load(open('public/data/buses.json')); DAY=dict(zip(('wk','sa','su'),G))
tr=pyproj.Transformer.from_crs(4326,26985,always_xy=True)
S={}
for g in G.values():
    for a in g:
        if a[2] not in S: e,n=tr.transform(a[5],a[4]); S[a[2]]=(a[3],e-OX,OY-n)
inb=lambda s:XMIN<S[s][1]<XMAX and ZMIN<S[s][2]<ZMAX
print('map box',XMIN,XMAX,ZMIN,ZMAX); ids={str(s['id']):s for s in B['stops']}
sid={s for s in S if inb(s)}; print('official stops in the box',len(sid),'in game',len(ids),'official but missing',len(sid-set(ids)),'in game but not official',len(set(ids)-set(S)))
dist=[np.hypot(ids[s]['x']-S[s][1],ids[s]['z']-S[s][2]) for s in ids if s in S]; print('stop position error m: median %.1f, 95%% %.1f, max %.1f'%(np.median(dist),np.percentile(dist,95),max(dist)))
have={r['r'] for r in B['runs']}
for d,date in DAY.items():
    off=collections.defaultdict(list); ours=collections.defaultdict(list); miss=collections.Counter()
    for rt,hs,s,sn,la,lo,t,trip,sq in G[date]:
        if s not in sid: continue
        h,m,x=map(int,t.split(':')); 
        if rt not in have: miss[rt]+=1; continue
        off[(rt,s)].append(h*3600+m*60+x)
    for r in B['runs']:
        v=r['tr'].get(d,[]); st=r['st']; P=[]
        for p in r['pf']:
            q={}; 
            for i in range(0,len(p),2):
                q[p[i]]=p[i+1]
                if i:
                    u,w,tu,tw=p[i-2],p[i],p[i-1],p[i+1]
                    for k in range(u+1,w): q[k]=tu+(tw-tu)*(st[k][0]-st[u][0])/max(1,st[w][0]-st[u][0])
            P.append(q)
        t=0
        for i in range(0,len(v),3):
            t+=v[i]
            for k,o in P[v[i+1]].items(): ours[(r['r'],str(B['stops'][st[k][1]]['id']))].append(t+o)
    err=[];lack=0;n=0
    for k,o in off.items():
        a=sorted(ours.get(k,[])); n+=len(o)
        for t in o:
            i=bisect.bisect(a,t); c=[abs(a[j]-t) for j in(i-1,i) if 0<=j<len(a)]
            if c and min(c)<=300: err.append(min(c))
            else: lack+=1
    e=np.array(err); extra=sum(len(v) for k,v in ours.items() if k not in off)
    print(f"{d} {date}: official calls {n}, matched {len(e)} ({100*len(e)/n:.1f}%), within 30 s {100*np.mean(e<=30):.1f}%, 60 s {100*np.mean(e<=60):.1f}%, 120 s {100*np.mean(e<=120):.1f}%, worst {e.max():.0f} s, not found {lack}, ours at stops the file does not list {extra}")
    print('   routes in the box but not in the game:',dict(miss),{s for rt in miss for s in ()})
