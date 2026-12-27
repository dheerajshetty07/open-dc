"""Metrobus trips inside the map from WMATA's scheduled arrivals at anchor stops (raw/bus_times.json, bus_runs.py go).
The rider pages list arrivals per stop without trip numbers, so arrivals at neighbouring anchors are joined in order (nobody overtakes on one line):
the pairing that leaves the fewest arrivals unpaired wins. Trip counts are checked against WMATA's own number per pattern.
trips(R) puts on every run of bus_runs.runs(): x['tr'] = {day: [(headsign, first anchor, [seconds at anchor or None])]}, x['an'] = [index in x['st']]
Run alone for diagnostics: .venv/bin/python pipeline/bus_trips.py [ROUTE ...]"""
import sys,json,re,collections
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
from config import *
import numpy as np
from bus_runs import runs,official,inside
WK={'wk':'RMK.*Weekday','sa':'RMK.*Saturday','su':'RMK.*Sunday'}; lost=collections.Counter(); filled=collections.Counter()
SK=420.   # price of an arrival without a partner
def align(A,B,tau,sk=SK):
    """monotone pairing of departures A with arrivals B, tau(i) = expected seconds; -> cost, pairs"""
    n,m=len(A),len(B)
    if not n or not m: return (n+m)*sk*.5,[]
    A=np.asarray(A,float);B=np.asarray(B,float); C=np.abs(B[None,:]-A[:,None]-(tau if np.ndim(tau)==0 else np.asarray(tau)[:,None])); C=np.where(B[None,:]-A[:,None]<=10,1e6,C); D=np.zeros((n+1,m+1)); D[:,0]=np.arange(n+1)*sk*.5; D[0]=np.arange(m+1)*sk*.5; W=np.zeros((n+1,m+1),np.int8); W[:,0]=1; W[0]=2
    for i in range(1,n+1):
        d=D[i-1]; e=D[i]; c=C[i-1]; w=W[i]
        for j in range(1,m+1):
            a=d[j-1]+c[j-1]; b=d[j]+sk*.5; f=e[j-1]+sk*.5
            if a<=b and a<=f: e[j]=a;w[j]=0
            elif b<=f: e[j]=b;w[j]=1
            else: e[j]=f;w[j]=2
    P=[];i,j=n,m
    while i and j:
        if W[i,j]==0: P.append((i-1,j-1)); i-=1;j-=1
        elif W[i,j]==1: i-=1
        else: j-=1
    return D[n,m],P[::-1]
def pair(A,B,dist,sk=SK):
    """pairs and the travel time by time of day; dist in metres sets the plausible range"""
    lo,hi,ex=dist/11.,dist/1.7+60,dist/4.2; best=None
    for t in np.arange(max(20,lo),hi+30,30.):
        c,P=align(A,B,t,sk); c+=abs(np.log(max(t,20)/max(ex,20)))*60
        if best is None or c<best[0]: best=(c,t,P)
    c,t,P=best
    for _ in range(3):   # follow the timetable: slower in the rush, faster at night
        if len(P)<4: break
        a=np.array([A[i] for i,_ in P],float); d=np.array([B[j]-A[i] for i,j in P],float); tau=[np.median(d[np.argsort(np.abs(a-x))[:5]]) for x in A]; c,Q=align(A,B,tau,sk)
        if Q==P: break
        P=Q
    return P
def head(B,r,g,ends):
    H=collections.Counter()
    for p in B['routes'][f'{r}|{g}']['pats'].values():
        if p['d']==g: H[p['head']]+=sum(p['trips'].values())
    return [h for h,_ in H.most_common()]
# terminal stop -> headsign on the bus, where a line has more than one
TERM=[('D St SW',"L'Enfant Plaza"),('Seven Corners','Seven Corners'),('Ballston','Ballston'),('Rosslyn','Rosslyn'),('St George Bl','National Harbor'),('Audrey Ln','Eastover'),('Municipal Pl','Mt Rainier'),('West Hyattsville','W Hyattsville'),('24 St NW+Calvert','Woodley Park'),('Calvert St NW+Duke','Adams Morgan'),('Half St SW+T','Buzzard Point'),('Massachusetts Av NE+Columbus','Union Station'),
  ('Western Av+Pinehurst','Pinehurst Cir'),('Fort Dr NW','Tenleytown'),('New Hampshire Av NW+24','Foggy Bottom'),('17 St NW+I','Farragut Sq'),('I St NW+17','Farragut Sq'),('H St NW+16','Farragut Sq'),('15 St+I St','McPherson Sq'),('10 St NW+P','Federal Triangle'),('F St NW+12','Metro Center'),('2 St NE+T','Eckington'),('9 St NW+C','Archives'),('Takoma','Takoma'),('14 St NW+Colorado','14+Colorado Av'),('M St SW+4','Waterfront'),
  ('K St NW+13','Franklin Sq'),('Van Ness','Van Ness'),('Lamont St','Mt Pleasant'),('Virginia Av NW+E','Potomac Park'),('23 St NW+I','Potomac Park'),('9 St NW+F','Gallery Place'),('P St NW+20','Dupont Circle'),('19 St NW+N','Dupont Circle'),('Massachusetts Av NW+20','Dupont Circle'),('Bethesda','Bethesda')]
def term(n,H): return next((h for k,h in TERM if n.startswith(k) and h in H),None)
def trips(R,only=None,say=False):
    B,S,_=official(); T=B['times']; G=collections.defaultdict(list); rep=[]
    for x in R: x['tr']={};x['an']=[]; G[(x['r'],x['gd'])].append(x)
    for (r,g),V in sorted(G.items()):
        if only and r not in only: continue
        H=head(B,r,g,None); ids=[{s[0] for s in x['st']} for x in V]
        # pieces of one line that leaves the map and comes back do not share stops: each is its own street scene. Variants do.
        comp=[];left=set(range(len(V)))
        while left:
            c={left.pop()}; grew=True
            while grew:
                grew=False
                for k in list(left):
                    if any(ids[k]&ids[q] for q in c): c.add(k); left.discard(k); grew=True
            comp.append(sorted(c))
        for c in comp:
            for x in(V[k] for k in c): x['an']=[i for i,s in enumerate(x['st']) if any(f'{r}|{g}|{s[0]}|{d}' in T for d in('wk','sa','su'))]
            own={k:[s for s in ids[k] if sum(s in ids[q] for q in c)==1 and any(f'{r}|{g}|{s}|wk' in T or f'{r}|{g}|{s}|sa' in T for _ in(0,))] for k in c}
            for day in('wk','sa','su'):
                pool={}
                for k in c:
                    for i in V[k]['an']:
                        s=V[k]['st'][i][0]; q=T.get(f'{r}|{g}|{s}|{day}')
                        if q is not None: pool[s]=[t for j,t in enumerate(q) if not(t==14400 and j and q[j-1]==t)]   # the day turns at 4 am: a bus at 4:00 is printed at both ends of the list
                order=sorted(c,key=lambda k:(-len(own[k])>0 and 0 or (0 if own[k] else 1),-V[k]['ln'].length))
                for k in order:
                    x=V[k]; A=[i for i in x['an'] if x['st'][i][0] in pool]
                    if not A: continue
                    sid=[x['st'][i][0] for i in A]; di=[x['st'][i][3] for i in A]; own_=[j for j,s in enumerate(sid) if s in own[k]]
                    # start from an exclusive anchor when the variant has one, else from every arrival still free
                    chains=[]
                    seeds=[own_[0]] if own_ and len(c)>1 else None
                    if seeds:
                        j0=seeds[0]; chains=[{j0:t} for t in pool[sid[j0]]]; pool[sid[j0]]=[]
                        for rng in(range(j0+1,len(A)),range(j0-1,-1,-1)):
                            for j in rng:
                                fw=j>j0; near=[(max(q for q in ch if q<j) if fw else min(q for q in ch if q>j)) if any((q<j) if fw else (q>j) for q in ch) else None for ch in chains]
                                grp=collections.defaultdict(list)
                                for ci,q in enumerate(near):
                                    if q is not None: grp[q].append(ci)
                                for q,cis in grp.items():
                                    cis.sort(key=lambda ci:chains[ci][q]); a=[chains[ci][q] for ci in cis]; b=pool[sid[j]]; P=pair(a,b,abs(di[j]-di[q])) if fw else [(y,z) for z,y in pair(b,a,abs(di[j]-di[q]))]; used=set()
                                    for u,v in P: chains[cis[u]][j]=b[v]; used.add(v)
                                    pool[sid[j]]=[t for v,t in enumerate(b) if v not in used]
                    else:
                        for j in range(len(A)):
                            b=pool[sid[j]]; used=set()
                            for q in range(j-1,max(-1,j-3),-1):   # the previous anchor first, then the one before it
                                cis=sorted([ci for ci,ch in enumerate(chains) if max(ch)==q],key=lambda ci:chains[ci][q])
                                if not cis: continue
                                fr=[v for v in range(len(b)) if v not in used]; P=pair([chains[ci][q] for ci in cis],[b[v] for v in fr],di[j]-di[q])
                                for u,v in P: chains[cis[u]][j]=b[fr[v]]; used.add(fr[v])
                            chains+=[{j:t} for v,t in enumerate(b) if v not in used]; pool[sid[j]]=[]
                    x['tr'][day]=[[None,ch] for ch in chains]; x['_A']=x.get('_A',{}); x['_A'][day]=A
            # an arrival that found no partner leaves a trip in two halves, sometimes on two variants: put them together again
            for day in('wk','sa','su'):
                F=[(k,t) for k in c for t in V[k]['tr'].get(day,[])]; A={k:V[k].get('_A',{}).get(day,[]) for k in c}; sid={k:[V[k]['st'][i][0] for i in A[k]] for k in c}; di={k:[V[k]['st'][i][3] for i in A[k]] for k in c}; frag=[f for f in F if len(f[1][1])<len(A[f[0]])]
                for k,t in sorted(frag,key=lambda f:len(f[1][1])):
                    if t not in V[k]['tr'][day]: continue
                    best=None; mine={sid[k][j]:v for j,v in t[1].items()}
                    for q,u in frag:
                        if u is t or u not in V[q]['tr'][day] or len(u[1])<len(t[1]) or not set(mine)<=set(sid[q]): continue
                        w={sid[q].index(z):v for z,v in mine.items()}
                        if any(w[z]!=u[1][z] for z in set(w)&set(u[1])): continue
                        m=sorted({**w,**u[1]}.items()); ok=all(b[1]>a[1] and (di[q][b[0]]-di[q][a[0]])/13<b[1]-a[1]<(di[q][b[0]]-di[q][a[0]])/1.1+150 for a,b in zip(m,m[1:])); e=sum(abs((b[1]-a[1])-(di[q][b[0]]-di[q][a[0]])/4.2) for a,b in zip(m,m[1:]))
                        if ok and (best is None or e<best[0]): best=(e,u,dict(m))
                    if best: best[1][1]=best[2]; V[k]['tr'][day]=[z for z in V[k]['tr'][day] if z is not t]
            # what is still in pieces: arrivals WMATA's trip count has no room for go (the lists end with a stray 4:00 am at some terminals), holes are filled with the running time of the trips nearest in time
            for day in('wk','sa','su'):
                w=re.compile(WK[day]); N0=sum(n for p in B['routes'][f'{r}|{g}']['pats'].values() if p['d']==g for q,n in p['trips'].items() if w.search(q)); part=sorted([(len(t[1]),k,t) for k in c for t in V[k]['tr'].get(day,[]) if len(t[1])<len(V[k]['_A'][day])],key=lambda q:q[0]); over=sum(len(V[k]['tr'].get(day,[])) for k in c)-N0
                for n,k,t in part:
                    if over>0 and n<=2: V[k]['tr'][day]=[z for z in V[k]['tr'][day] if z is not t]; over-=1; lost[(r,g,day)]+=1
                for k in c:
                    x=V[k]; L=x['tr'].get(day,[]); A=x.get('_A',{}).get(day,[]); full=[t[1] for t in L if len(t[1])==len(A)]
                    if len(full)<3: continue
                    for t in L:
                        if len(t[1])==len(A): continue
                        m=t[1]
                        for j in range(len(A)):
                            if j in m: continue
                            q=min(m,key=lambda i:abs(i-j)); nb=sorted(full,key=lambda f:abs(f[q]-m[q]))[:3]; v=m[q]+float(np.median([f[j]-f[q] for f in nb])); lo=max([m[i] for i in m if i<j],default=-1e9); hi=min([m[i] for i in m if i>j],default=1e9); m[j]=int(round((lo+hi)/2 if not lo<v<hi else v)); filled[(r,g,day)]+=1
        for c in comp:   # headsigns
            for k in c:
                x=V[k]; e=[(f,term(f,H)) for f in sorted(x['ends'])]
                for day,L in x['tr'].items():
                    if len(H)==1: 
                        for t in L: t[0]=H[0]
                        continue
                    hh=[(f,h) for f,h in e if h]; far=[]
                    for f,h in hh:
                        s=next((s for s in B['routes'][f'{r}|{g}']['stops'][::-1] if s[1]==f and f'{r}|{g}|{s[0]}|{day}' in T and not inside(S[s[0]][1])),None)
                        if s: far.append((h,s[0]))
                    N0=collections.Counter()
                    for p in B['routes'][f'{r}|{g}']['pats'].values():
                        if p['d']==g: N0[p['head']]+=sum(n for q,n in p['trips'].items() if re.search(WK[day],q))
                    for y in V:   # the line goes on in another piece inside the map
                        e2={term(f,H) for f in y['ends']}
                        if y is not x and len(e2)==1 and None not in e2 and y.get('_A',{}).get(day) and not {q[0] for q in y['st']}&{q[0] for q in x['st']}: far.append((e2.pop(),y['st'][y['_A'][day][0]][0]))
                    if len({h for _,h in hh})>1 and far:   # the lines part outside the map: join to the arrivals at the far ends, first those only one headsign serves
                        A=x['_A'][day]; Ls=[t for t in L if max(t[1])==len(A)-1] or L; Ls.sort(key=lambda t:t[1][max(t[1])]); a=[t[1][max(t[1])] for t in Ls]; xy=x['st'][A[-1]][2]
                        far.sort(key=lambda q:abs(len(T[f'{r}|{g}|{q[1]}|{day}'])-N0[q[0]])); free=list(range(len(a))); done=set()
                        for h,s in far:
                            if h in done: continue
                            done.add(h)
                            if abs(len(T[f'{r}|{g}|{s}|{day}'])-N0[h])>3 or not free:   # other lines pass here too: it gets what is left
                                continue
                            d=np.hypot(*(S[s][1]-xy))*1.3; P=pair([a[i] for i in free],T[f'{r}|{g}|{s}|{day}'],max(d,300),1500.)
                            for u,_ in P: Ls[free[u]][0]=h
                            free=[i for u,i in enumerate(free) if u not in {p for p,_ in P}]
                        used={t[0] for t in L}; rest=[h for _,h in hh if h not in used] or [h for h,_ in N0.most_common()]
                        for t in L: t[0]=t[0] or rest[0]
                    h0=next((h for h in H if any(q==h for _,q in e)),H[0]); inbox=[h for f,h in hh if any(inside(S[s[0]][1]) and s[1]==f for s in B['routes'][f'{r}|{g}']['stops'])]
                    for t in L:
                        if not t[0]: t[0]=inbox[0] if inbox else h0
        for d in('wk','sa','su'):
            N=collections.Counter(t[0] for x in V for t in x['tr'].get(d,[])); w=re.compile(WK[d]); O=collections.Counter()
            for p in B['routes'][f'{r}|{g}']['pats'].values():
                if p['d']==g: O[p['head']]+=sum(n for s,n in p['trips'].items() if w.search(s))
            if say:
                sh=[(x['d'],round(x['ln'].length),len(x['tr'].get(d,[])),sum(1 for t in x['tr'].get(d,[]) if len(t[1])<len(x['_A'][d]))) for x in V if x.get('_A',{}).get(d)]
                print(r,g,d,'mine',dict(N),'official',dict(O),'runs (dir, m, trips, partial)',sh)
    return R
if __name__=='__main__':
    only=set(sys.argv[1:]) or None; R=[x for x in runs() if not only or x['r'] in only]; trips(R,only,True); print('dropped',dict(lost),'filled',dict(filled))
