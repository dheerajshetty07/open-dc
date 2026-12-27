"""Proof that the game's buses follow WMATA: at 12 stops whose times were NOT used to build public/data/buses.json, what the game's arrival board
(src/modules/buses.js arrivals()) says against WMATA's own schedule page of that stop, at four times of the week.
.venv/bin/python pipeline/bus_check.py   reads the pages once (raw/bus_check.json), then asks the game through tools/shot.mjs"""
import json,random,subprocess,sys,time
import bus_times as BT
from config import *
F=RAW/'bus_check.json'; W=[('wk','2027-01-12',8.25,'Tue 8:15'),('wk','2027-01-15',17.5,'Fri 17:30'),('sa','2027-01-16',13.,'Sat 13:00'),('su','2027-01-17',21.,'Sun 21:00')]
j=json.load(open(OUT/'buses.json')); T=json.load(open(RAW/'bus_times.json'))['times']; R=json.load(open(RAW/'bus_times.json'))['routes']
if not F.exists():
    at={}
    for r in j['runs']:
        for v,k,ro in r['st'][1:-1]: at.setdefault(k,set()).add(r['r'])
    dirs=lambda rt,sid:[g for g in(0,1) if any(s[0]==sid for s in R[f'{rt}|{g}']['stops'])]
    c=[k for k,rs in at.items() if len(rs) in(1,2) and all(len(dirs(rt,j['stops'][k]['id']))==1 for rt in rs) and not any(f"{rt}|{g}|{j['stops'][k]['id']}|{d}" in T for rt in rs for g in(0,1) for d in('wk','sa','su'))]
    random.seed(4); random.shuffle(c); P=[];used=set()
    for k in c:   # spread over the map and over the routes
        s=j['stops'][k]
        if len(P)<12 and all((s['x']-q['x'])**2+(s['z']-q['z'])**2>600**2 for q in P) and len(at[k]-used)==len(at[k]): P.append(s|dict(rs=[(rt,dirs(rt,s['id'])[0]) for rt in sorted(at[k])])); used|=at[k]
    jobs=[(rt,g,s['id'],d) for s in P for rt,g in s['rs'] for d in('wk','sa','su')]; BT.F=RAW/'tmp/bus_check_times.json'; BT.times(jobs); D=BT.load()['times']
    json.dump(dict(read=time.strftime('%Y-%m-%d'),stops=[s|dict(times={d:{f'{rt}|{g}':D.get(f"{rt}|{g}|{s['id']}|{d}") for rt,g in s['rs']} for d in('wk','sa','su')}) for s in P]),open(F,'w'))
C=json.load(open(F)); ids=[s['id'] for s in C['stops']]; tot=[];miss=extra=0
JS="(async()=>{const B=app.byName.buses;for(let i=0;i<200&&!B.F;i++)await new Promise(r=>setTimeout(r,100));const T=B.T,d=Math.floor(T/86400)*86400;return %s.map(id=>{const i=B.stops.findIndex(s=>s.id===id);return B.arrivals(i,40).filter(a=>a.sec<3600).map(a=>[a.route,Math.round(a.at-d),a.to]);})})()"%json.dumps(ids)
f=lambda t:'%d:%02d'%(t//3600%24,t%3600//60)
for d,date,h,name in W:
    r=json.loads(subprocess.run(['node',str(ROOT/'tools/shot.mjs') if 'ROOT' in globals() else 'tools/shot.mjs','-',f'cam=0,60,0,10,0,0&mods=buses&date={date}&t={h}','320x200','--js',JS],capture_output=True,text=True).stdout)
    print('==',name,r.get('logs'))
    for s,A in zip(C['stops'],r['r']):
        o=sorted((t,k.split('|')[0]) for k,v in s['times'][d].items() for t in v or [] if h*3600<=t<h*3600+3600); g=sorted((t,rt) for rt,t,_ in A if rt in [q[0] for q in s['rs']]); left=list(g); er=[]
        for t,rt in o:
            q=min([x for x in left if x[1]==rt],key=lambda x:abs(x[0]-t),default=None)
            if q is None or abs(q[0]-t)>240: miss+=not(t>h*3600+3540 or t<h*3600+60); continue
            left.remove(q); er.append(q[0]-t)
        extra+=sum(1 for t,_ in left if h*3600+60<t<h*3600+3540); tot+=er
        print(f"  {s['id']} {s['n'][:30]:30} {'+'.join(rt for rt,_ in s['rs']):9} WMATA {len(o):2} game {len(g):2} worst {max(map(abs,er),default=0):3.0f} s  next WMATA",' '.join(f'{rt} {f(t)}' for t,rt in o[:3]),'| game',' '.join(f'{rt} {f(t)}' for t,rt in g[:3]))
a=sorted(map(abs,tot)); print(len(a),'buses matched, median error',a[len(a)//2],'s, 95%',a[int(len(a)*.95)],'s, worst',a[-1],'s, missing',miss,'extra',extra)
