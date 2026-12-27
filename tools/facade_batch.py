"""Pick the ~N most visible ordinary downtown buildings, match Commons photos, split into street-coherent batches.
.venv/bin/python tools/facade_batch.py [N=900] [size=28] -> raw/batches/NN.json, raw/batches/photos.json (id -> [[file,score]...])"""
import json,re,sys,math,os,collections; N=int((sys.argv+[900])[1]) if len(sys.argv)>1 else 900; SZ=int(sys.argv[2]) if len(sys.argv)>2 else 28
B=[json.loads(l) for l in open('raw/bldmeta.jsonl')]; rep=set()
for m in json.load(open('public/data/landmarks/index.json')):
    r=m.get('replaces') or []; rep|=set([r] if isinstance(r,str) else r)
PH=[(t,x,z) for t,x,z in json.load(open('raw/photoindex.json')).values() if re.search(r'\.(jpe?g|png)$',t,re.I)]
G=collections.defaultdict(list)
for i,(t,x,z) in enumerate(PH): G[int(x//100),int(z//100)].append(i)
bad=re.compile(r'interior|inside|portrait|protest|parade|march|rally|concert|flag |plaque|sign\b|detail|statue|painting|menu|food|meeting|map of|logo|night|metro(bus|rail)|station|snow|inaugur|train|\bbus\b|speak|conference|person|people',re.I)
norm=lambda s:re.sub(r'[^a-z0-9 ]+',' ',s.lower())
STR={'street':'','st':'','avenue':'','ave':'','nw':'','ne':'','sw':'','se':'','northwest':'','the':'','of':'','and':'','building':'','washington':'','dc':'','d':'','c':''}
def toks(s): return {w for w in norm(s).split() if w not in STR and len(w)>1}
def match(b):
    o=b.get('osm') or {}; names=[o.get('name') or '',(b.get('hist') or {}).get('NAME') or '']; ad=(b.get('addr') or '').split(); num=ad[0] if ad and ad[0].isdigit() else None; st=ad[1].lower() if len(ad)>1 else ''; R=[]
    for gx in range(int((b['cx']-130)//100),int((b['cx']+130)//100)+1):
        for gz in range(int((b['cz']-130)//100),int((b['cz']+130)//100)+1):
            for i in G[gx,gz]:
                t,x,z=PH[i]; d=math.hypot(x-b['cx'],z-b['cz'])
                if d>130: continue
                T=norm(t).split(); s=0
                if num and num in T and (not st or st in T or st.replace('th','') in T): s+=6
                for nm in names:
                    k=toks(nm)
                    if k:
                        f=len(k&set(T))/len(k)
                        if f>=.6: s+=5*f
                s+=1.2*(1-d/130)
                if bad.search(t): s-=2.5
                if s>.75: R.append((round(s,2),t))
    R.sort(reverse=True); return R[:14]
HOUSE={'house','dwelling','residential','flat','rowhouse','row'}
main=re.compile(r'^(K|F|G|H|M|L|I|E|U|P|14TH|7TH|9TH|15TH|16TH|17TH|18TH|19TH|13TH|12TH|11TH|10TH|8TH|20TH|21ST) ST|PENNSYLVANIA|CONNECTICUT|MASSACHUSETTS|NEW YORK|VERMONT|RHODE|WISCONSIN|NEW HAMPSHIRE|CONSTITUTION|INDEPENDENCE|INDIANA|NEW JERSEY|MARYLAND|DUPONT|MCPHERSON|FARRAGUT|LOGAN|THOMAS|MADISON|JACKSON|LAFAYETTE')
C=[]
for b in B:
    if b['id'] in rep or b['h']<5 or b['area']<60: continue
    x,z=b['cx'],b['cz']; core=math.exp(-((x-500)/1500)**2-((z+1000)/900)**2)
    for (hx,hz,r) in [(-2300,-1650,650),(-650,-2150,500),(2900,100,550),(1100,-1100,500),(100,-3000,500),(900,700,450)]: core=max(core,.62*math.exp(-(math.hypot(x-hx,z-hz)/r)**2))
    fr=sum(f[1] for f in b.get('fronts',[])); s=core*(min(fr,160)**.75)*(1.6 if main.search(b.get('street') or '') else .8)*(1+.02*min(b['h'],40)); C.append((s,b))
C.sort(key=lambda q:-q[0]); C=C[:int(N*1.6)]; P={}
D=[]
for s,b in C:
    p=match(b); P[b['id']]=p; top=p[0][0] if p else 0; D.append((s*(1.5 if top>4 else 1.),b))
D.sort(key=lambda q:-q[0]); sel=[b for _,b in D[:N]]
# street-coherent order: k-means-like recursive split by position
def split(L):
    if len(L)<=SZ*1.25: return [L]
    xs=[b['cx'] for b in L]; zs=[b['cz'] for b in L]; k='cx' if max(xs)-min(xs)>max(zs)-min(zs) else 'cz'; L=sorted(L,key=lambda b:b[k]); h=round(len(L)/2/SZ)*SZ or len(L)//2; h=min(max(h,1),len(L)-1); return split(L[:h])+split(L[h:])
bt=split(sel); os.makedirs('raw/batches',exist_ok=True)
for f in os.listdir('raw/batches'): os.remove('raw/batches/'+f)
rank={b['id']:i for i,b in enumerate(sel)}; bt.sort(key=lambda L:sum(rank[b['id']] for b in L)/len(L))
for n,L in enumerate(bt):
    out=[]
    for b in sorted(L,key=lambda b:rank[b['id']]):
        h=b.get('hist') or {}; o=b.get('osm') or {}
        out.append(dict(id=b['id'],name=o.get('name'),addr=b.get('addr'),street=b.get('street'),x=round(b['cx']),z=round(b['cz']),front=b.get('bearing'),fronts=b.get('fronts'),h=b['h'],storeys=b.get('storeys'),area=round(b['area']),use=b.get('use'),hist={k:v for k,v in h.items() if v not in(None,' ','') and k in('ARCHITECT','BUILDER','MATERIAL','FACADE','PURPOSE','MAPYEAR','NAME','STORIES')},levels=o.get('building:levels'),year=o.get('start_date'),photos=len([p for p in P[b['id']] if p[0]>4]),near=len(P[b['id']])))
    json.dump(out,open(f'raw/batches/{n:02d}.json','w'),indent=0)
json.dump({b['id']:P[b['id']] for b in sel},open('raw/batches/photos.json','w'))
print(len(sel),'buildings',len(bt),'batches; with a named photo',sum(1 for b in sel if P[b['id']] and P[b['id']][0][0]>4),'; none at all',sum(1 for b in sel if not P[b['id']]))
