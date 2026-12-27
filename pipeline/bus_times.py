"""Official Metrobus timetable, read from WMATA's public rider pages -> raw/bus_times.json
  routes  www.wmata.com/ridertools/route/<route>?directionId=0|1   patterns, headsigns, colour, trips per service, stops in order, routes at each stop
  times   www.wmata.com/ridertools/bus-schedule?stop&date&route&directionId   scheduled arrivals (seconds after midnight of the service day)
One request at a time, 1.1 s apart, only facts are kept; finished pages are never asked for again. Run: .venv/bin/python pipeline/bus_times.py routes | times
The current GTFS is now on disk: raw/gtfs_bus_20261223 (see docs/ARCHITECTURE.md, Current bus schedule; check with tools/check_bus_times.py). raw/wmata-bus.zip is the autumn 2024 network."""
import sys,re,json,subprocess,base64,time,urllib.parse,os
from collections import Counter
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
from config import *
F=RAW/'bus_times.json'; N='WMATA_RAIL_BUS_GTFS_STATIC:'
DAYS=dict(wk='2027-01-12',sa='2027-01-09',su='2027-01-10')   # an ordinary Tuesday, Saturday and Sunday after the holidays, service B_2612
def load(): return json.load(open(F)) if F.exists() else dict(routes={},times={},read={})
def save(D): t=F.with_suffix('.tmp'); json.dump(D,open(t,'w'),separators=(',',':')); os.replace(t,F)
_t=[0.]
def page(u):
    for k in range(3):
        time.sleep(max(0,_t[0]+1.1-time.time())); _t[0]=time.time()
        t=subprocess.run(['curl','-sL','-A','city-model-builder/1.0','-m','45',u],capture_output=True,text=True).stdout
        P=re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)</script>',t,re.S)
        if P: return ''.join(json.loads('"'+p+'"',strict=False) for p in P)
        time.sleep(4*(k+1))
    return ''
def objs(s,key):
    D=json.JSONDecoder()
    for m in re.finditer(re.escape('{"'+key+'":'),s):
        try: yield D.raw_decode(s[m.start():])[0]
        except ValueError: pass
def routes(names):
    D=load()
    for r in names:
        for d in(0,1):
            if f'{r}|{d}' in D['routes']: continue
            s=page(f'https://www.wmata.com/ridertools/route/{r.lower()}?directionId={d}'); L=next((o['lineInfo'] for o in objs(s,'lineInfo') if 'mergedPattern' in (o['lineInfo'] or {})),None)
            if not L: print('no page',r,d); continue
            M=L['mergedPattern']; I=L['lineInfo']; pats={}
            for p in L['mergedPatternOptions']+I['patterns']:
                if isinstance(p,dict) and isinstance(p.get('trips'),list): pats[p['code'].split(':',1)[1]]=dict(head=p['headsign'],d=p['directionId'],trips=dict(Counter(re.sub(r'^.*?:\d+-','',base64.b64decode(t['id']+'==').decode(errors='replace').replace(N,'')) for t in p['trips'])))
            D['routes'][f'{r}|{d}']=dict(name=I['longName'],color=I['color'],text=I['textColor'],merged=M['code'].split(':',1)[1],md=M['directionId'],label=L.get('label'),pats=pats,stops=[[int(x['gtfsId'].split(':')[1]),x['name'],round(x['lat'],6),round(x['lon'],6),[c['shortName'] for c in x.get('connectingRoutes') or [] if isinstance(c,dict)]] for x in M['stops']]); D['read'][f'{r}|{d}']=time.strftime('%Y-%m-%d'); save(D); print(r,d,M['directionId'],len(M['stops']),{k:v['head'] for k,v in pats.items()},flush=True)
def times(jobs):
    """jobs: [(route, direction, stop id, day)]"""
    D=load(); n=0; jobs=[j for j in jobs if '|'.join(map(str,j)) not in D['times']]; print(len(jobs),'pages',flush=True)
    for r,d,st,day in jobs:
        q=urllib.parse.urlencode(dict(stop=f'{N}{st}',date=f'{DAYS[day]}T04:00:00.000-05:00',directionId=d,route=N+r)); s=page('https://www.wmata.com/ridertools/bus-schedule?'+q)
        if not s: print('no page',r,d,st,day,flush=True); continue
        i=s.find('"stopTimes":'); T=[]
        if i>0: T=[x['scheduledArrival'] for x in json.JSONDecoder().raw_decode(s[i+12:])[0] if not x.get('cancelled')]
        D['times'][f'{r}|{d}|{st}|{day}']=sorted(T); n+=1
        if n%20==0: save(D); print(n,r,d,st,day,len(T),flush=True)
    save(D)
if __name__=='__main__' and len(sys.argv)>1 and sys.argv[1]=='routes':
    import numpy as np
    L=json.load(open(RAW/'vec/buslines.json'))['features']; S=set()
    for f in L:
        for p in f['g']['paths']:
            q=np.array([loc(*v[:2]) for v in p]); 
            if len(q)>1:
                m=(q[1:]+q[:-1])/2; k=(m[:,0]>XMIN)&(m[:,0]<XMAX)&(m[:,1]>ZMIN)&(m[:,1]<ZMAX)
                if (np.hypot(*(q[1:]-q[:-1]).T)*k).sum()>600: S.add(f['a']['ROUTE'])
    print(len(S),sorted(S)); routes(sorted(S))
