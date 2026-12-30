"""Metro lines for the map: shared stretches fan out side by side. public/data/metro.json + metro.bin -> public/ui/metromap.json
The game's track ends near the edge of the built area. From there raw/wide/metro.json (fetch_wide.py) carries each line on to its last station; `more` lists the stations the game does not have."""
import json, numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.spatial import cKDTree
from config import *
import dcb
m,b=dcb.read(OUT/'metro.bin'); J=json.load(open(OUT/'metro.json')); p=b['p']
ORD=['BL','OR','SV','YL','GR','RD']; L={}
for s in J['services']:
    if s['d']==1 and s['line'] not in L: L[s['line']]=np.asarray(p[s['o']:s['o']+s['n']],float)[::4][:, [0,2] if p.shape[1]>2 else [0,1]]
for k,a in L.items():      # run west to east, or north to south, so neighbours share a side
    if k in('GR','YL'): L[k]=a if a[0,1]<a[-1,1] else a[::-1]
    else: L[k]=a if a[0,0]<a[-1,0] else a[::-1]
# OpenStreetMap routes that run the same way as the lines above, and the branch of the Silver Line
OSM=json.load(open(RAW/'wide'/'metro.json'))['elements']; ROUTE=dict(BL='Franconia–Springfield → Downtown Largo',OR='Vienna/Fairfax–GMU → New Carrollton',SV='Ashburn → Downtown Largo',YL='Greenbelt → Huntington',GR='Greenbelt → Branch Avenue',RD='Shady Grove → Glenmont',SV2='Ashburn → New Carrollton'); BR='SV2'
def pt(p): return np.array(ll(p['lon'],p['lat']))
def route(k):
    r=[e for e in OSM if e['type']=='relation' and e['tags']['name'].endswith(': '+ROUTE[k])]; assert len(r)==1,(k,len(r))
    W=[np.array([pt(p) for p in m['geometry']]) for m in r[0]['members'] if m['type']=='way' and not m['role']]; a=W[0]
    if min(np.hypot(*(a[0]-W[1][q])) for q in(0,-1))<min(np.hypot(*(a[-1]-W[1][q])) for q in(0,-1)): a=a[::-1]
    for w in W[1:]:
        if np.hypot(*(w[-1]-a[-1]))<np.hypot(*(w[0]-a[-1])): w=w[::-1]
        g=np.hypot(*(w[0]-a[-1])); assert g<60,(k,g); a=np.vstack([a,w[1:] if g<1 else w])
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]; t=np.linspace(0,s[-1],round(s[-1]/40)); return np.array([np.interp(t,s,a[:,q]) for q in(0,1)]).T
def join(a,o):
    """the game's track a inside the map, with the route o before and after it, led onto its ends over 600 m"""
    n=np.nonzero((a[:,0]>XMIN)&(a[:,0]<XMAX)&(a[:,1]>ZMIN)&(a[:,1]<ZMAX))[0]; a=a[n[0]:n[-1]+1]
    i,j=(int(np.argmin(np.hypot(*(o-e).T))) for e in(a[0],a[-1])); assert i<j; f=lambda n:np.clip(1-np.arange(1,n+1)*40/600,0,1)[:,None]
    h=o[:i]; t=o[j+1:]; h=h+(a[0]-o[i])*f(len(h))[::-1]; t=t+(a[-1]-o[j])*f(len(t)); print('join',np.hypot(*(a[0]-o[i])).round(1),np.hypot(*(a[-1]-o[j])).round(1)); return np.vstack([h,a,t])
for k in ROUTE:
    o=route(k)
    if k==BR: r=cKDTree(L['SV']).query(o)[0]; q=len(o)-int(np.argmax(r[::-1]<20)); L[k]=o[q-1:]
    else: L[k]=join(L[k],o)
ORD.insert(3,BR)
T={k:cKDTree(a) for k,a in L.items()}; out=[]
for k in ORD:
    a=L[k]; off=np.zeros(len(a))
    def d(a): t=np.gradient(a,axis=0); return t/np.maximum(np.hypot(*t.T)[:,None],1e-6)
    da=d(a)
    dd={o:d(L[o]) for o in ORD}
    shift=np.zeros_like(a)
    for i,q in enumerate(a):
        g=[]; w=None
        for o in ORD:
            r,j=T[o].query(q)
            if r<34 and abs(dd[o][j]@da[i])>.8 and o[:2] not in g:
                if w is None: w=dd[o][j]@da[i]; shift[i]=L[o][j]+dd[o][j]*((q-L[o][j])@dd[o][j])-q # onto the first line
                g.append(o[:2])
        off[i]=(g.index(k[:2])-(len(g)-1)/2)*(1 if w>0 else -1) # sides as seen along the first line, so lines that run opposite ways do not swap over
    off=uniform_filter1d(off,15,mode='nearest')
    a=a+uniform_filter1d(shift,15,axis=0,mode='nearest')*~((a[:,0]>XMIN)&(a[:,0]<XMAX)&(a[:,1]>ZMIN)&(a[:,1]<ZMAX))[:,None]; keep=[0] # one middle line for a shared stretch outside the game's own track
    for i in range(1,len(a)-1):
        c,z=a[keep[-1]],a[i+1]-a[keep[-1]]; far=not(XMIN<a[i,0]<XMAX and ZMIN<a[i,1]<ZMAX); e=np.hypot(*(a[i]-c)); m=a[keep[-1]+1:i+1]
        if e>24 and not(far and e<400 and np.ptp(off[keep[-1]:i+2])<.02 and np.abs((m[:,0]-c[0])*z[1]-(m[:,1]-c[1])*z[0]).max()<3*np.hypot(*z)): keep.append(i) # farther out a straight run needs no points
    keep.append(len(a)-1); out.append(dict(c=k[:2],p=[v for i in keep for v in (round(a[i,0]),round(a[i,1]),round(off[i],2))]))
st={}
for s in J['stations']:
    if not(XMIN<s['x']<XMAX and ZMIN<s['z']<ZMAX): continue
    q=st.setdefault(s['name'],dict(n=s['name'],x=[],z=[],l=[])); q['x'].append(s['x']); q['z'].append(s['z']); q['l']+=[l for l in s['lines'] if l not in q['l']]
E=json.load(open(OUT/'metro_entrances.json'))['entrances']; alias={'Archives':'Archives-Navy','Gallery Place':'Gallery Pl','Mt Vernon Sq':'Mt Vernon Sq','Navy Yard-Ballpark':'Navy Yard'}
S=[]
for q in st.values():
    a=alias.get(q['n'],q['n']); e=[v for v in E if v['station'].startswith(a[:12])]; l=[o for o in('RD','OR','SV','BL','YL','GR') if o in q['l']]
    r=dict(n=q['n'],x=round(sum(q['x'])/len(q['x'])),z=round(sum(q['z'])/len(q['z'])),l=l)
    if e: v=e[0]; r['e']=[round(v['x']-v['down'][0]*6,1),round(v['z']-v['down'][1]*6,1),round(float(np.degrees(np.arctan2(v['down'][0],-v['down'][1])))%360)]
    S.append(r)
REF=dict(R='RD',O='OR',S='SV',B='BL',Y='YL',G='GR'); STOPS={} # both directions: one of them can lack stops
for e in OSM:
    if e['type']=='relation' and e['tags'].get('ref') in REF: STOPS.setdefault(REF[e['tags']['ref']],[]).extend(pt(m) for m in e['members'] if m['type']=='node')
M={}
for e in OSM:
    if e['type']!='node': continue
    q=pt(e)
    if min(np.hypot(s['x']-q[0],s['z']-q[1]) for s in S)<300: continue
    l=[o for o in('RD','OR','SV','BL','YL','GR') if np.hypot(*(np.array(STOPS[o])-q).T).min()<250]; assert l,e['tags']['name']
    M.setdefault(e['tags']['name'].replace('–','-'),[]).append((l,*np.mean([min((L[t][T[t].query(q)[1]] for t in ORD if t[:2]==o),key=lambda a:np.hypot(*(a-q))) for o in l],0))) # on its line
M=[dict(n=n,x=round(sum(q[1] for q in v)/len(v)),z=round(sum(q[2] for q in v)/len(v)),l=[o for o in('RD','OR','SV','BL','YL','GR') if any(o in q[0] for q in v)]) for n,v in sorted(M.items())]; assert len(M)+len(S)==98,(len(M),len(S)) # every Metro station
json.dump(dict(lines=out,stations=S,more=M),open(ROOT/'public'/'ui'/'metromap.json','w'),separators=(',',':'),ensure_ascii=False); print([(o['c'],len(o['p'])//3) for o in out],[(s['n'],'e' in s) for s in S],[(s['n'],*s['l']) for s in M])
