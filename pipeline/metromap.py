"""Metro lines for the map: shared stretches fan out side by side. public/data/metro.json + metro.bin -> public/ui/metromap.json"""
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
T={k:cKDTree(a) for k,a in L.items()}; out=[]
for k in ORD:
    a=L[k]; off=np.zeros(len(a))
    def d(a): t=np.gradient(a,axis=0); return t/np.maximum(np.hypot(*t.T)[:,None],1e-6)
    da=d(a)
    dd={o:d(L[o]) for o in ORD}
    for i,q in enumerate(a):
        g=[]
        for o in ORD:
            r,j=T[o].query(q)
            if r<34 and abs(dd[o][j]@da[i])>.8: g.append(o)
        off[i]=g.index(k)-(len(g)-1)/2
    off=uniform_filter1d(off,15,mode='nearest')
    keep=[0]
    for i in range(1,len(a)-1):
        if np.hypot(*(a[i]-a[keep[-1]]))>24: keep.append(i)
    keep.append(len(a)-1); out.append(dict(c=k,p=[v for i in keep for v in (round(a[i,0]),round(a[i,1]),round(off[i],2))]))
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
json.dump(dict(lines=out,stations=S),open(ROOT/'public'/'ui'/'metromap.json','w'),separators=(',',':'),ensure_ascii=False); print([(o['c'],len(o['p'])//3) for o in out],[(s['n'],'e' in s) for s in S])
