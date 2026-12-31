"""Bike lanes: paint for ground.py (called from ground_marks.py) and the list of posts, stops and kerbs that protect them.
Facts, in order of trust: the city's 2025 orthophoto at 8 cm (line positions measured by refs/bike/measure.py into bike_lines.json, green paint across junctions by refs/bike/joins.py into bike_joins.json,
Pennsylvania and Virginia Avenues traced by hand below), OpenStreetMap of 27 Dec 2026 and DDOT's inventory for type, side and direction (bike_facts.py -> bike_facts.json). Table for people: docs/BIKES.md.
run on its own to write public/data/bikeway.bin (barriers): .venv/bin/python pipeline/ground_bike.py"""
import os,json,math,collections,numpy as np,shapely
from shapely.geometry import LineString,Point,box
from shapely.ops import linemerge
from pathlib import Path
HERE=Path(__file__).resolve().parent
W=(205,204,197); Y=(196,142,38); GRN=(70,150,74); ASP=(74,75,77)
rd=lambda n,d: json.loads((HERE/n).read_text()) if (HERE/n).exists() else d
FACT=rd("bike_facts.json",{}); LINES=rd("bike_lines.json",{}); JOIN=rd("bike_joins.json",[]); HAND=rd("bike_hand.json",{"road":[],"up":[]})
POST,RUBBER,CONC,KERB=0,1,2,3 # flexible post, rubber wheel stop, concrete stop, concrete kerb piece
# what stands in the buffer. Seen on the aerial: Pennsylvania NW, Virginia NW, 15th south of Pennsylvania. K Street: OpenStreetMap. Elsewhere DDOT's usual flexible posts.
BAR={"PENNSYLVANIA AVE NW":RUBBER,"VIRGINIA AVE NW":CONC,"15TH ST NW":POST,"EAST BASIN DR SW":CONC}
# ---------------------------------------------------------------- cross-sections
DEF=dict(std=(1.55,None,2.4),buf=(1.55,.7,2.4),prot=(1.75,.75,2.3),dual=(2.75,.85,2.3))
PAINTED={"14TH ST NW"}
def painted(name,s):
    """a lane OpenStreetMap calls separated, but the aerial shows parked cars at the kerb and the lane outside them"""
    if s["kind"]!="prot" or s["names"][0]!="P" or name not in PAINTED: return False
    D=dict(map(tuple,s["lines"])); d=dict(zip(s["names"],s["d"])); return D.get(d["P"],0)>.3 and D.get(d["L"],0)>.3 and d["L"]-d["P"]<2.2
_nom=None
def nominal():
    """measured lines of every street, side and kind: {(name,side,kind):{line:[(x,z,distance)]}}; B is kept as the width of the buffer"""
    global _nom
    if _nom is not None: return _nom
    G=collections.defaultdict(lambda:collections.defaultdict(list))
    for b in LINES.values():
        for q in("OB","IB"):
            if q in b:
                s=b[q]; pt=painted(b["name"],s); lo={x for x,_ in s["lines"]}; seen=lambda v:any(abs(v-x)<.02 for x in lo); d=dict(zip(s["names"],s["d"])); kd=s["kind"] if not pt else "buf" if "B" in d and seen(d["B"]) else "std"; k=(b["name"],q,kd)
                if kd in("prot","dual"):
                    if d["L"]>(2.65 if kd=="prot" else 4.2) or d["L"]<1.15: continue
                    if seen(d["L"]): G[k]["L"].append((b["x"],b["z"],d["L"]))
                    if "B" in d and seen(d["L"]) and seen(d["B"]) and .3<d["B"]-d["L"]<1.6: G[k]["B"].append((b["x"],b["z"],d["B"]-d["L"]))
                else: [G[k][c+("p" if "P" in d else "")].append((b["x"],b["z"],v)) for c,v in d.items() if seen(v)]
    _nom=G; return G
def usual(k,c,x,z,dflt):
    """median of the five nearest measured blocks of the same street, side and kind"""
    v=nominal().get(k,{}).get(c)
    if not v or len(v)<2: return dflt,False
    v=sorted(v,key=lambda t:(t[0]-x)**2+(t[1]-z)**2)[:5]; return float(np.median([t[2] for t in v])),True
def near(D,v,t):
    o=[x for x,_ in D if abs(x-v)<t]; return min(o,key=lambda x:abs(x-v)) if o else None
def section(a,s,park,at=(0,0)):
    """{kind,dir,L,C,P}: distances from the kerb of the lane's outer line, the buffer's outer line and the parking line (P inside the lane for painted lanes, outside the buffer for separated ones)"""
    F=FACT.get(a["SUBBLOCKID"],{}); f=F.get(s); nm=a["ROUTENAME"]; ot=F.get("I" if s=="O" else "O")
    if nm=="NEW JERSEY AVE NW" and -985<at[1]<-585: f=dict(kind="prot",dir=1 if s=="O" else -1,src="aerial") # D to H Street, built April 2025, not in the inventory
    if nm=="WATER ST NW" or (nm=="EAST BASIN DR SW" and at[1]<868) or (nm=="FLORIDA AVE NE" and 2640<at[0]<2885): return None # drawn by hand, or the kerbs are not where the city's street map has them
    if nm in MIX: # one-way tracks on the north side the whole way, whatever the inventory still says
        e=-600<at[0]<(650 if nm[0]=="L" else 230)
        if s=="I" and (ot or e): return None
        if s=="O" and e and (not f or f["kind"] in("std","buf")): f=dict(kind="prot",dir=-1 if nm[0]=="L" else 1,src="osm")
    if not f or (f.get("up") and nm!="M ST NW"): return None
    if nm=="14TH ST NW" and f["kind"] in("prot","dual"): f=dict(f,kind="std",dir=1 if s=="O" else -1); park=True # OpenStreetMap calls it separated; the aerial shows cars parked at the kerb and the painted lane outside them
    q="OB" if s=="O" else "IB"; k=f["kind"]; m=LINES.get(a["SUBBLOCKID"],{}).get(q); D=m["lines"] if m and (m["kind"]==k or nm=="14TH ST NW") else []; pt=bool(D) and painted(nm,m)
    if ot and ot["kind"]=="dual" and "osm" in ot["src"]+("osm" if ot["src"]=="both" else "") and k in("std","buf") and f["src"]=="ddot": return None # older paint, replaced by the two-way track across the street
    if pt: k="buf" if "B" in m["names"] and m["d"][-1] in [x for x,_ in D] else "std"
    K=(nm,q,k); dl,db,dp=DEF[k]; pk=a["BIKELANE_PARKINGLANE_ADJACENT"] in(q,"BD") or (k in("std","buf") and park) or pt; dr=f["dir"]
    if ot and k!="dual" and ot["kind"]!="dual": dr=1 if s=="O" else -1 # lanes on both sides: ride on the right
    o=dict(kind=k,dir=dr,src=f["src"],seen=0)
    def pick(v,t,c):
        u,h=usual(K,c,*at,v); v=u; t=min(t,.45) if h else t; x=near(D,v,t); o["seen"]+=x is not None; return x if x is not None else v
    if k in("std","buf"):
        o["P"]=pick(dp,.5,"Pp") if pk else None; b=(o["P"] or 0); o["L"]=pick(b+dl,.45,"Lp" if pk else "L"); o["L"]=max(o["L"],b+1.2)
        o["C"]=max(pick(o["L"]+db,.35,"Bp" if pk else "B"),o["L"]+.45) if k=="buf" else None
    else:
        o["L"]=pick(dl,.55,"L"); w,_=usual(K,"B",*at,db); x=near(D,o["L"]+w,.4); o["C"]=min(max(x if x else o["L"]+w,o["L"]+.35),o["L"]+1.5); o["seen"]+=x is not None
        pk=pk or (nm=="17TH ST NW" and -2830<at[1]<-1500); x=[v for v,c in D if o["C"]+1.75<v<o["C"]+2.75 and c>(.15 if pk else .25)]; clear=o["seen"]==2 and m["mean"]>75 # a well-lit block without a parking line has no parking
        o["P"]=(x[0] if x else o["C"]+2.15) if (x or (pk and not clear)) and nm not in BUSL else None
    return o
BUSL={"11TH ST NW"} # red bus lanes run beside the track from Pennsylvania to Massachusetts Avenue
def lanes_fix(a,P,nO,nI,nB):
    """lanes per direction where the inventory is older than the street"""
    c=P[len(P)//2]
    if a["ROUTENAME"]=="11TH ST NW" and -1490<c[1]<-725: return 2,2,1
    return nO,nI,nB
def busx(a,P):
    c=P[len(P)//2]; return a["ROUTENAME"]=="11TH ST NW" and -1490<c[1]<-725
def regular(G,span=None):
    """tidies measured green: rows of short blocks become an even row, long ones stay solid, single specks go. [(a,b,skip)]"""
    o=[]; G=sorted(G); C=[]
    for a,b in G:
        if C and a-C[-1][-1][1]<3.4: C[-1].append((a,b))
        else: C.append([(a,b)])
    for c in C:
        a,b=c[0][0],c[-1][1]; on=sum(y-x for x,y in c)/max(b-a,.1)
        if len(c)==1 or on>.74:
            if b-a>1.9: o.append((a,b,False))
        elif span and b-a>.35*(span[1]-span[0]): o.append((span[0],span[1],True))
        else: o.append((a,b,True))
    return o
def reach(o): return 0 if not o else max(v for v in(o["L"],o["C"],o["P"]) if v)
# ---------------------------------------------------------------- drawing in the frame of a line
class Fr:
    def __init__(s,L):
        s.L=L; s.S=np.unique(np.r_[np.arange(0,L.length,2.),L.length]); s.P=shapely.get_coordinates(shapely.line_interpolate_point(L,s.S)); d=np.gradient(s.P,axis=0); s.d=d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)
        k=np.array([.25,.5,.25]); p=np.pad(s.d,((1,1),(0,0)),"edge"); s.d=p[:-2]*k[0]+p[1:-1]*k[1]+p[2:]*k[2]; s.d/=np.linalg.norm(s.d,axis=1,keepdims=True); s.v=np.c_[-s.d[:,1],s.d[:,0]]
    def at(s,x,o): x=np.atleast_1d(np.asarray(x,float)); f=lambda A:np.c_[np.interp(x,s.S,A[:,0]),np.interp(x,s.S,A[:,1])]; return f(s.P)+f(s.v)*np.broadcast_to(np.asarray(o,float),x.shape)[:,None]
    def dirn(s,x): d=np.array([np.interp(x,s.S,s.d[:,0]),np.interp(x,s.S,s.d[:,1])]); return d/np.linalg.norm(d)
def ok(U,Q): return np.ones(len(Q),bool) if U is None else shapely.contains_xy(U,Q[:,0],Q[:,1])
def put(m,U,Q,w,mat,col,lift=0.):
    if len(Q)>1: k=ok(U,Q); k=k[1:]&k[:-1]&ok(U,(Q[1:]+Q[:-1])/2); (m.strip(Q,w,mat,col,k,lift) if k.any() else None)
def ln(m,F,U,N,w=.12,col=W,lift=0.):
    """painted line through nodes (s,offset)"""
    N=np.asarray(N,float); a,b=N[0,0],N[-1,0]
    if abs(b-a)<.3: Q=np.array([F.at(s,o)[0] for s,o in N]); n=max(1,int(np.linalg.norm(Q[-1]-Q[0])//2.5)); t=np.linspace(0,1,n+1)[:,None]; Q=Q[0]+(Q[-1]-Q[0])*t
    else: x=np.unique(np.r_[N[:,0],np.arange(math.ceil(a/2.5)*2.5,b,2.5)]); Q=F.at(x,np.interp(x,N[:,0],N[:,1]))
    put(m,U,Q,w,"lineYellow" if col is Y else "lineWhite",col,lift)
def dashes(m,F,U,s0,s1,o,on,per,w=.1,col=W,lift=0.):
    o=o if callable(o) else (lambda x,v=o:v)
    for a in np.arange(s0,s1-on+.01,per): ln(m,F,U,[(a,o(a)),(a+on,o(a+on))],w,col,lift)
def slashes(m,F,U,s0,s1,o0,o1,per=4.6,lean=.75,w=.2,chev=0,bar=None,off=0.):
    """buffer filling: one slanted bar per cell, or an arrow head pointing with chev; one barrier in each cell"""
    q=[]; f0=o0 if callable(o0) else (lambda x,v=o0:v); f1=o1 if callable(o1) else (lambda x,v=o1:v)
    for a in np.arange(s0+per*.4+off,s1-.6,per):
        A,B=F.at(a,f0(a))[0],F.at(a+(0 if chev else lean),f1(a))[0]; d=F.dirn(a)*w/2
        if chev: M=(F.at(a,(f0(a)+f1(a))/2)[0])+F.dirn(a)*chev*min(.75,abs(f1(a)-f0(a))*.6); q+=[[A-d,A+d,M+d,M-d],[M-d,M+d,B+d,B-d]]
        else: q.append([A-d,A+d,B+d,B-d])
        if bar is not None and a+per*.55<s1: c=a+per/2+(.2 if not chev else .3*chev); m_bar(m,F,U,c,(f0(c)+f1(c))/2,bar)
    if q: q=np.array(q); k=ok(U,q.mean(1)); m.quads(q[k],"lineWhite",W)
def m_bar(m,F,U,s,o,t):
    if not hasattr(m,"bar"): return
    c=F.at(s,o)[0]
    if U is None or shapely.contains_xy(U,*c): d=F.dirn(s); m.bar.append((c[0],c[1],math.atan2(d[0],d[1]),t))
def sym(m,c,f,arrow=True,s=1.):
    """the federal bicycle with its rider, wheels across the lane as DC paints it, and the arrow ahead"""
    import ground_marks as G
    if not m.mine(*c): return
    F=G.frame(np.asarray(c,float),np.asarray(f,float)); a=np.linspace(0,2*math.pi,11); q=[]
    for x in(-.33,.33): O=np.c_[x+np.cos(a)*.27,np.sin(a)*.36-.45]; I=np.c_[x+np.cos(a)*.17,np.sin(a)*.25-.45]; q+=[F(np.array([I[k],O[k],O[k+1],I[k+1]])*s) for k in range(10)]
    for p,r,w in(((-.33,-.45),(-.12,.1),.05),((-.12,.1),(.26,.08),.05),((-.05,-.42),(.26,.1),.05),((.33,-.45),(.22,.28),.05),((-.14,.2),(.08,.72),.12),((.06,.68),(.27,.32),.06),((-.12,.2),(.1,-.05),.08),((.1,-.05),(-.03,-.4),.07)): p,r=np.array(p),np.array(r); d=r-p; n=np.array([-d[1],d[0]])/np.linalg.norm(d)*w; q.append(F(np.array([p-n,r-n,r+n,p+n])*s))
    b=np.linspace(0,2*math.pi,8)[:-1]; m.quads(q,"lineWhite",W,.004); G.poly(m,F,np.c_[.13+np.cos(b)*.12,.92+np.sin(b)*.17]*s,lift=.004)
    if arrow: G.poly(m,F,np.array([(-.07,2.05),(.07,2.05),(.07,2.85),(-.07,2.85)])*s,lift=.004); G.poly(m,F,np.array([(-.27,2.8),(.27,2.8),(0,3.75)])*s,lift=.004)
def symbols(m,F,U,s0,s1,lo,hi,dr,step=40.):
    """lo..hi lateral limits, dr 0 two-way (keep right), else the way of riding"""
    if s1-s0<9: return
    T=[] 
    n=max(1,int((s1-s0-10)//step)+1); xs=np.linspace(s0+5,s1-5,n+1) if s1-s0>22 else [(s0+s1)/2]
    for x in xs:
        for d in((1,-1) if dr==0 else (dr,)):
            o=(lo+hi)/2+(d*(hi-lo)*.25 if dr==0 else 0); y=x-d*1.4; c=F.at(y,o)[0]
            if ok(U,np.array([c]))[0]: sym(m,c,F.dirn(y)*d)
def green(m,F,U,s0,s1,lo,hi,skip):
    w=hi-lo; mid=(lo+hi)/2
    for a,b in ([(s0,s1)] if not skip else [(x,min(x+.75,s1)) for x in np.arange(s0,s1-.3,1.83)]):
        if b-a>.2: x=np.linspace(a,b,max(2,int((b-a)/2.5)+1)); put(m,U,F.at(x,mid),w,"bikeGreen",GRN,-.006)
# ---------------------------------------------------------------- one block, lanes beside the kerb
def side(m,a,F,U,sg,kerb,o,s0,s1,name):
    """paints one side; offsets are kerb-sg*distance"""
    X=lambda d:kerb-sg*d; k=o["kind"]; L,C,P=o["L"],o["C"],o["P"]; e0,e1=s0+.2,s1-.2; Ln=s1-s0; q="OB" if sg>0 else "IB"; lm=LINES.get(a["SUBBLOCKID"],{}).get(q,{})
    if Ln<8: return
    f0,f1=s0,s1; dd=o["dir"] or sg; e=s1 if dd>0 else s0; q9=F.at(e,0)[0]+F.dirn(e)*dd*9
    if name in MIX and k=="prot" and Ln>38 and len(m.r.int.query(Point(*q9),predicate="dwithin",distance=9)): # the lane slides out to let turning cars reach the kerb
        mixing(m,F,U,X,lambda x:e-dd*x,dd,L,name,e); s0,s1=(s0,s1-36) if dd>0 else (s0+36,s1); e0,e1=s0+.2,s1-.2; Ln=s1-s0
        if hasattr(m,"tracks"): m.tracks.append(dict(name=name,kind=k,w=L-.12,p=F.at([f0,min(f0+3,(f0+f1)/2),max(f1-3,(f0+f1)/2),f1],X((L+.12)/2)).tolist()))
        if Ln<6: return
    if k in("std","buf"):
        if P: ln(m,F,U,[(e0,X(P)),(e1,X(P))],.1)
        ln(m,F,U,[(e0,X(L)),(e1,X(L))],.15 if k=="std" else .12)
        if C: ln(m,F,U,[(e0,X(C)),(e1,X(C))],.12); slashes(m,F,U,e0,e1,X(L),X(C),6.1,sg*0+.5,.15)
        lo,hi=sorted((X(P or .1),X(L))); symbols(m,F,U,s0,s1,lo,hi,o["dir"] or sg,46.)
    else:
        lo,hi=sorted((X(.12),X(L))); bar=BAR.get(name,POST); zc=F.P[len(F.P)//2][1]; kb=name=="15TH ST NW" and -640<zc<-300; mall=name=="15TH ST NW" and zc>-300
        if kb: # 15th between Constitution and Pennsylvania: precast kerbs in pieces on a white base
            c=(X(L)+X(C))/2; ln(m,F,U,[(e0,X(L)),(e1,X(L))],.12); ln(m,F,U,[(e0,X(C)),(e1,X(C))],.12); [m_bar(m,F,U,x,c,KERB) for x in np.arange(e0+2.5,e1-1.5,3.05)]
        else:
            ln(m,F,U,[(e0,X(L)),(e1,X(L))],.12); ln(m,F,U,[(e0,X(C)),(e1,X(C))],.12); d=o["dir"] or sg
            if mall: bar=RUBBER
            if C-L>.45 and not mall: slashes(m,F,U,e0,e1,X(L),X(C),3.05 if C-L>.55 else 6.1,chev=-d,w=.13)
            [m_bar(m,F,U,x,(X(L)+X(C))/2,bar) for x in np.arange(e0+1.2,e1-.6,6.1)]
        if k=="dual": cen=lm.get("cen"); cy=lm.get("cy") or 0; c=cen if cen and cy>.035 and abs(cen-L/2)<.35 else L/2; dashes(m,F,U,e0+1.5,e1-.5,X(c),.9,3.66,.1,Y)
        if P and Ln>34: # parked cars outside the buffer; the ends are hatched to keep sight lines
            t0,t1=s0+11,s1-11
            if hasattr(m,"bays"): m.bays.append(F.at(np.linspace(t0+.4,t1-.4,max(2,int((t1-t0)/4))),X(P)*.5+X(C)*.5+(.05 if X(P)>X(C) else -.05)).tolist())
            ln(m,F,U,[(t0,X(P)),(t1,X(P))],.1)
            for x,z in((t0,-1),(t1,1)):
                ln(m,F,U,[(x,X(C)),(x,X(P))],.12); ln(m,F,U,[(x,X(P)),(x+z*8.5,X(C))] if z>0 else [(x+z*8.5,X(C)),(x,X(P))],.12)
                for u in(2.,4.,6.): ln(m,F,U,[(x+z*(u-1.2),X(C)+(X(P)-X(C))*.0),(x+z*u,X(P)-(X(P)-X(C))*u/8.5)] if z>0 else [(x+z*u,X(P)-(X(P)-X(C))*u/8.5),(x+z*(u-1.2),X(C))],.14)
        symbols(m,F,U,s0,s1,lo,hi,o["dir"],44.)
    if hasattr(m,"tracks") and k in("prot","dual") and (f0,f1)==(s0,s1): m.tracks.append(dict(name=name,kind=k,w=L-.12,p=F.at([s0,min(s0+3,(s0+s1)/2),max(s1-3,(s0+s1)/2),s1],X((L+.12)/2)).tolist()))
    lo,hi=sorted((X((P or 0)+.12) if k in("std","buf") else X(.15),X(L)))
    c=F.P[len(F.P)//2]; gr=[(s0+.3,s1-.3,False)] if k=="dual" and any(name==n and x0<c[0]<x1 and z0<c[1]<z1 for n,x0,x1,z0,z1 in SOLID) else regular(lm.get("green",[]))
    for x,y,sk in gr: green(m,F,U,max(x,s0),min(y,s1),lo+.1,hi-.1,sk)
SOLID=[("1ST ST NE",2500,2600,-1800,-1440),("M ST NE",2540,2725,-1810,-1780)] # Metropolitan Branch route: green from end to end on the aerial
MIX={"L ST NW":"L","M ST NW":"R"}
BOX=[(271,-1582),(171,-1582),(-129,-1582)] # green boxes across the whole approach, seen on the aerial
def mixing(m,F,U,X,at,d,L,name,e):
    import ground_marks as G
    a=.8; c=F.at(e,0)[0]; bx=any(math.hypot(c[0]-x,c[1]-z)<14 for x,z in BOX)
    if bx:
        t=np.linspace(X(.3),X(9.6),5); q=[np.vstack([F.at(at(.6),u),F.at(at(.6),v),F.at(at(4.1),v),F.at(at(4.1),u)]) for u,v in zip(t[:-1],t[1:])]; q=np.array(q); k=ok(U,q.mean(1)); m.quads(q[k],"bikeGreen",GRN,-.006); ln(m,F,U,[(at(4.4),X(.3)),(at(4.4),X(9.6))],.3)
        for u in(1.6,6.2): sym(m,F.at(at(3.4),X(u))[0],F.dirn(e)*d,False,.8)
        a=4.8
    lo,hi=2.75,4.25; r=lambda A: sorted(A) # solid part, then skipped blocks sliding to the kerb
    for v in(lo,hi): ln(m,F,U,r([(at(a),X(v)),(at(20),X(v))]),.13)
    x=np.array(r([at(a),at(20)])); put(m,U,F.at(np.linspace(x[0],x[1],8),X((lo+hi)/2)),hi-lo-.25,"bikeGreen",GRN,-.006)
    f=lambda u:float(np.interp(u,[20,34],[(lo+hi)/2,L/2+.05]))
    for u in np.arange(20.9,35,1.83): y=np.array(r([at(u),at(u+.75)])); put(m,U,F.at(y,[X(f(abs(e-v))) for v in y]),hi-lo-.25,"bikeGreen",GRN,-.006)
    for u in(7.,17.,30.): sym(m,F.at(at(u),X(f(u)))[0],F.dirn(at(u))*d)
    for u in(5.5+a,15.): (G.arrow(m,F.at(at(u),X(1.4))[0],F.dirn(at(u))*d,MIX[name]) if ok(U,F.at(at(u),X(1.4)))[0] else None)
def lay(m,a,P,v,S,U,kl,kr,pO,pI):
    """called by ground_marks.lanes for every block: paints both sides, returns the edges of what is left for traffic and whether each side still needs parking tees"""
    name=a["ROUTENAME"] or ""; F=Fr(LineString(P)) if len(P)>1 else None; out={}
    IN=shapely.contains_xy(U,P[:,0],P[:,1]); g=S[IN] if IN.any() else S; s0,s1=float(g[0]),float(g[-1])
    for s,sg,k,p in(("O",1,kr,pO),("I",-1,kl,pI)):
        if hand(name,P):
            b=[x for x in outer(m.r,name,P) if x]; w=np.median(b,0) if b else (0,0)
            if b and abs(w.sum())>10 and np.sign(w.sum())==sg: out[s]=float(min(w*sg)*sg)
            continue
        o=section(a,s,p,P[len(P)//2])
        if o and reach(o)<(kr-kl)*.62: side(m,a,F,U,sg,k,o,s0,s1,name); out[s]=k-sg*reach(o)
    return out.get("O"),out.get("I")
def hand(name,P):
    c=P[len(P)//2]; return (name=="PENNSYLVANIA AVE NW" and c[0]>138 and c[1]>-700) or (name=="VIRGINIA AVE NW" and -1905<c[0]<-575)
def carriage(r,L,P,v,reach=26):
    """a street line lying on a wide median: the roadway polygons and, for each side, near and far edge distances per station (nan where there is none)"""
    c=[r.f[r.stI[k]][0] for k in r.st.query(L.buffer(17,cap_style="flat"),predicate="intersects")]
    if not c: return None,None
    U=shapely.unary_union(c); shapely.prepare(U); o={}
    for side in(1,-1):
        iv=np.full((len(P),2),np.nan)
        for k,q in enumerate(shapely.intersection(shapely.linestrings(np.stack([P,P+v*side*reach],1)),U)):
            pp=[np.abs((shapely.get_coordinates(x)-P[k])@v[k]) for x in shapely.get_parts(q) if x.geom_type=="LineString" and x.length>4.5]
            if pp: c=min(pp,key=lambda t:t.min()); iv[k]=(c.min(),c.max()) if c.min()<15 else np.nan
        o[side]=iv
    return U,o
def wide(m,a,L,P,v,S):
    """lane lines and bike lanes of an avenue whose line runs on a wide median, which ground_marks cannot reach; True when handled"""
    if a["ROADTYPE"]!="1" or L.length<14: return False
    U,o=carriage(m.r,L,P,v)
    if U is None or min((~np.isnan(o[z]).any(1)).mean() for z in o)<.55: return False
    import ground_marks as G
    for side,q in((1,"OUTBOUND"),(-1,"INBOUND")):
        k=~np.isnan(o[side]).any(1); lo,hi=np.nanmedian(o[side],0); n=num(a["TOTALTRAVELLANES"+q]) or 2; lo,hi=divided(m,a,P[k],S[k]-S[k][0],U,side,lo,hi)
        nn=max(1,int(round((hi-lo)/3.3))); [G.dash(m,U,P,v*side,S,lo+(hi-lo)*i/nn) for i in range(1,nn)]; G.solid(m,U,P,v*side,S,lo+.3,.1,Y)
    return True
penn_block=lambda a,P: hand(a["ROUTENAME"] or "",P)
def divided(m,a,P,S,U,sg,lo,hi):
    """carriageway of a divided avenue: sg side, kerb hi, median lo (both positive distances); paints the lane beside the kerb, returns the new limits"""
    name=a["ROUTENAME"] or ""; s="O" if sg>0 else "I"
    if hand(name,P):
        o=outer(m.r,name,P); b=[x[sg>0] for x in o if x]
        if name[0]=="V" and b:
            z=float(np.median(b)); t,u=sorted(abs(x) for x in np.median([x for x in o if x],0)); k=np.median([x for x in o if x],0)
            if k[0]*sg<=0<=k[1]*sg or min(abs(k))<4 and np.sign(k.sum())==sg: return max(lo,max(k*sg)),hi # beside the median
            if np.sign(k.sum())==sg: return lo,min(hi,min(k*sg)) # beside the kerb
        return lo,hi
    o=section(a,s,num(a["TOTALPARKINGLANES"])>=1,P[len(P)//2])
    if not o or hi-lo-reach(o)<2.6: return lo,hi-(2.4 if num(a["TOTALPARKINGLANES"])>1 else 0)
    F=Fr(LineString(P)); side(m,a,F,U,sg,sg*hi,o,float(S[0]),float(S[-1]),name); hi-=reach(o)
    if name=="PENNSYLVANIA AVE SE" and P[len(P)//2][0]<3960: x=np.linspace(S[0]+.5,S[-1]-.5,max(2,int((S[-1]-S[0])/2.5))); put(m,U,F.at(x,sg*(hi-1.6)),3.0,"busRed",(112,48,42)); hi-=3.3; ln(m,F,U,[(S[0]+.5,sg*hi),(S[-1]-.5,sg*hi)],.12) # red bus lane beside the track, 2nd to 14th Street
    return lo,hi
def num(v):
    try: return int(float(v or 0))
    except Exception: return 0
def outer(r,name,P):
    """edges of a hand-traced track along P, as offsets from the line: [(lo,hi) or None]"""
    F=pennF(r) if name[0]=="P" else virF(r); s=np.array([F.L.project(Point(*p)) for p in P]); T=pennT() if name[0]=="P" else virT(); o=[]
    for x in s:
        k=next((t for t in T if t[0]-3<=x<=t[1]+3),None); o.append((float(np.interp(x,k[2],k[3])),float(np.interp(x,k[2],k[4]))) if k else None)
    return o
def middle(a,P,S,U,r):
    """(lo,hi) arrays along P if a hand-traced two-way track lies between the two directions"""
    name=a["ROUTENAME"] or ""
    if not hand(name,P): return None
    o=outer(r,name,P); k=[i for i,x in enumerate(o) if x]
    if not k: return None
    v=np.array([o[i] for i in k]); z=np.median(v.mean(1))
    if abs(z)>5: return None
    return np.interp(np.arange(len(P)),k,v[:,0]),np.interp(np.arange(len(P)),k,v[:,1])
def split(a0,mid,a1): return max(1,int(round((float(np.median(mid[0]))-a0)/3.35))),max(1,int(round((a1-float(np.median(mid[1])))/3.35)))
def stop(r,a,c,lo,hi,sg):
    """stop bars of the car lanes end at the centre track; the track has its own"""
    n=a["ROUTENAME"] or ""
    if not hand(n,[c]): return lo,hi
    F=pennF(r) if n[0]=="P" else virF(r); s=F.L.project(Point(*c))
    if n[0]=="P" and any(abs(s-x)<5 and g==sg for x,g in HBAR): return 0,0
    o=outer(r,n,[c])[0]
    if not o or abs(sum(o))>10: return lo,hi
    return (max(lo,o[1]+.1),hi) if sg>0 else (lo,min(hi,o[0]-.1))
HBAR=[(98.5,1),(129,-1),(193.4,1),(231,-1),(298.5,1),(1349,-1),(1414.6,1),(1443.3,-1),(1509.3,1)]
def pennF(r):
    if not hasattr(r,"pennF"): r.pennF=Fr(route(r,"PENNSYLVANIA AVE NW",(100,-1300,1800,0)))
    return r.pennF
def virF(r):
    if not hasattr(r,"virF"): r.virF=Fr(route(r,"VIRGINIA AVE NW",(-2000,-1400,-400,0)))
    return r.virF
_pt=_vt=None
def pennT():
    global _pt
    if _pt is None:
        _pt=[(b["s"][0],b["s"][1],[n[0] for n in b["n"]],[n[1] for n in b["n"]],[n[5] for n in b["n"]]) for b in PENN]
        _pt+=[(20,98,[20,98],[-2.2,-2.2],[4.7,4.8]),(120,195,[120,146,168,194],[-2.45,-2.53,-2.6,-2.74],[4.55,4.6,4.6,4.6]),(229,299,[229,299],[-5.85,-5.95],[1.25,1.2]),(1348,1414,[1349,1353,1360,1366,1370,1378,1414],[-2.7,-2.75,-1.75,-.7,-.33,-.19,0],[4.7,4.1,3.75,3.0,3.0,2.8,3.1]),(1443,1509,[1443,1509,],[-1.65,-1.35],[6.1,3.1])]
        _pt[-1]=(1443,1509,[1443,1466,1472,1480,1487,1509],[-1.65,-1.6,-1.5,-1.45,-1.4,-1.34],[6.03,6.14,6.05,5.05,3.0,3.05])
    return _pt
def virT():
    global _vt
    if _vt is None:
        _vt=[]
        for b in VIRG:
            N=b["n"]; f=lambda n,o:next((n[i] for i in o if n[i] is not None),0.); ml=b.get("ml"); _vt.append((b["s"][0],b["s"][1],[n[0] for n in N],[ml[0]+(ml[1]-ml[0])*(n[0]-N[0][0])/(N[-1][0]-N[0][0]) if ml else f(n,(1,2)) for n in N],[f(n,(4,3)) for n in N]))
    return _vt
# ---------------------------------------------------------------- traced by hand
def route(r,name,clip):
    L=[g for a,g in r.V["subblock"] if a["ROUTENAME"]==name and a["ROADTYPE"]=="1" and g.interpolate(.5,normalized=True).within(box(*clip))]
    if os.environ.get("DC_AREA") and not L: return LineString([(1e6,1e6),(1e6+2e3,1e6)])   # a grown area without the avenue: a line far away, so nothing is near it
    m=linemerge(L); return m if m.geom_type=="LineString" else max(m.geoms,key=lambda g:g.length)
# Pennsylvania Avenue NW, 3rd to 15th. Metres along the avenue from (1740,-217) to (138,-665), offsets to the right (north). Nodes: s, south buffer outer and inner line, centre line, north buffer inner and outer line.
# lo/hi = how the block meets its junctions: None straight, or (centre, split) where the approaching rider gets two queue lanes over the last 15 m
PENN=[
 dict(s=(333,410.5),lo=(-.2,-1.75),hi=(-1.85,-.25),n=[(338,-3.25,-2.35,-.88,.46,1.13),(362,-3.33,-2.42,-.98,.45,1.15),(386,-3.46,-2.51,-1.07,.46,1.22),(402,-3.51,-2.6,-1.2,.46,1.24),(410,-3.57,-2.65,-1.25,.46,1.30)]),
 dict(s=(456,597),lo=None,hi=(.05,1.65),n=[(458,-3.46,-2.46,-.89,.31,1.38),(482,-3.59,-2.59,-1.06,.29,1.30),(514,-3.81,-2.78,-1.30,.10,1.07),(530,-3.34,-2.35,-.87,.54,1.54),(546,-2.90,-1.93,-.42,.98,2.01),(570,-2.29,-1.29,.22,1.66,2.66),(586,-1.82,-.94,.55,2.10,3.10),(597,-1.58,-.7,.8,2.4,3.35)]),
 dict(s=(641.8,781.5),lo=None,hi=(-.51,.82),n=[(642,-1.35,-.46,1.19,2.75,3.65),(650,-1.6,-.62,1.05,2.55,3.46),(666,-1.75,-.83,.73,2.26,3.18),(690,-2.15,-1.26,.26,1.82,2.77),(714,-2.62,-1.70,-.22,1.42,2.34),(738,-2.98,-2.06,-.61,1.03,1.94),(754,-3.11,-2.18,-.67,.94,1.86),(770,-2.77,-1.90,-.38,1.30,2.18),(778,-2.61,-1.7,-.25,1.45,2.35)]),
 dict(s=(830.5,968),lo=(1.11,-.46),hi=(-.62,.88),n=[(834,-2.22,-1.35,.26,1.85,2.73),(850,-2.29,-1.39,.14,1.81,2.65),(890,-2.45,-1.54,.07,1.59,2.49),(922,-2.50,-1.62,-.02,1.54,2.43),(962,-2.62,-1.71,-.08,1.42,2.38)]),
 dict(s=(1019,1070),lo=(.6,-1.1),hi=(-.76,.77),n=[(1026,-2.77,-1.87,-.35,1.43,2.33),(1050,-2.78,-1.90,-.38,1.42,2.27),(1066,-2.79,-1.95,-.40,1.44,2.26)]),
 dict(s=(1117,1165.5),lo=None,hi=(-.75,.95),n=[(1122,-2.63,-1.77,-.25,1.27,2.41),(1138,-2.53,-1.63,-.11,1.35,2.51),(1154,-2.38,-1.58,-.06,1.45,2.59),(1162,-2.31,-1.45,-.0,1.5,2.65)]),
 dict(s=(1211,1308),lo=(.72,-.8),hi=(-.82,.69),n=[(1218,-2.31,-1.42,.08,1.6,2.43),(1234,-2.39,-1.54,-.02,1.51,2.34),(1258,-2.53,-1.63,-.10,1.42,2.27),(1290,-2.39,-1.47,.03,1.58,2.43),(1306,-2.34,-1.42,.07,1.6,2.51)]),
 dict(s=(1552.5,1657),lo=(1.29,-.18),hi=None,chev=1,n=[(1554,-1.74,-.95,.75,2.2,3.22),(1570,-1.91,-1.02,.61,2.02,2.98),(1586,-2.07,-1.21,.33,1.82,2.77),(1610,-2.23,-1.38,.18,1.66,2.66),(1634,-2.35,-1.46,.06,1.57,2.53),(1650,-2.29,-1.38,.11,1.65,2.59)])]
ROWS=[(99,121,.55,-.35,2.95,2.65),(203,222,-1.85,-3.0,2.3,.15),(300,322,-3.85,-2.6,-.3,.2),(423,446,-2.4,-2.2,.3,.55),(610,628,-.8,-.5,2.5,2.4),(796,818.5,-1.45,-1.45,1.8,1.95),(982,1006.5,-1.75,-1.75,1.6,1.6),(1081,1103,-1.8,-1.4,1.5,1.4),(1178,1197,-1.5,-1.5,1.75,1.65),(1321,1339,-1.95,-2.0,1.65,1.65),(1416,1436.5,.6,-.3,2.45,3.65),(1521,1545,-.7,-.8,2.35,2.35),(1665,1678,-.4,-.4,1.9,2.9)]
def penn(m,r):
    F=pennF(r)
    if not m.box.intersects(F.L.buffer(9)): return
    U=None; l=lambda N,w=.13,lift=.002:ln(m,F,U,N,w,W,lift); sy=lambda s,o,d:sym(m,F.at(s,o)[0],F.dirn(s)*d)
    for b in PENN:
        s0,s1=b["s"]; N=np.array(b["n"],float); f=[(lambda x,k=k:float(np.interp(x,N[:,0],N[:,k]))) for k in range(6)]; A0,A1=(s0+7,s0+15) if b["lo"] else (s0,s0),(s1-7,s1-15) if b["hi"] else (s1,s1); g0,g1=A0[1],A1[1]
        xs=[s0]+[x for x in N[:,0] if s0<x<s1]+[s1]; l([(x,f[1](x)) for x in xs]); l([(x,f[5](x)) for x in xs]); mid=[g0]+[x for x in N[:,0] if g0<x<g1]+[g1]
        c=[(x,f[3](x)) for x in mid]
        for t,z,E in((b["lo"],-1,A0),(b["hi"],1,A1)):
            e=s0 if z<0 else s1; g=E[1]; c0=t[0] if t else f[3](e)
            if t: # queue lanes: the buffers taper out, the centre line moves over
                n=[(E[0],c0),(e,c0)]; c=n[::-1]+c if z<0 else c+n; l([(min(e,E[0]),t[1]),(max(e,E[0]),t[1])],.11)
                for i,o in((2,1),(4,5)): q=[(E[0],f[o](E[0])),(g,f[i](g))]; l(q if z<0 else q[::-1],.11)
                far=(t[1]+f[1](e))/2 if z<0 else (t[1]+f[5](e))/2; nr=(t[1]+c0)/2; ot=(c0+f[5](e))/2 if z<0 else (c0+f[1](e))/2
                sy(e-z*4.8,far,z); sy(e-z*4.8,nr,z); sy(e-z*1.8,ot,-z); l([(e,c0),(e,f[1](e) if z<0 else f[5](e))],.3)
            elif abs(e-s1)<.1 and s1>1600: l([(e,c0),(e,f[5](e))],.3)
        l(c,.28); [l([(x,f[i](x)) for x in mid]) for i in(2,4)]
        ch=b.get("chev",0); slashes(m,F,U,g0,g1,f[1],f[2],4.6,.75,.2,ch,RUBBER); slashes(m,F,U,g0,g1,f[4],f[5],4.6,.75,.2,-ch,RUBBER)
        n=max(1,int(round((g1-g0)/24)))
        for x in (np.linspace(g0+3,g1-3,n+1) if g1-g0>20 else []): sy(x+1.4,(f[2](x)+f[3](x))/2,-1); sy(x-1.4,(f[3](x)+f[4](x))/2,1)
    # 1st to 3rd-west: parked cars line the south side of the track, then two separate one-way lanes either side of a painted island
    l([(23,-2.12),(98.3,-2.2)],.2); l([(23.5,.2),(98,.25)],.1); l([(24,2.0),(97,2.0)],.3); l([(24.5,3.78),(95,3.85)]); l([(25,4.68),(94.5,4.77)]); slashes(m,F,U,25,94,3.82,4.72,4.6,.75,.2,0,RUBBER); l([(98.8,.2),(84.6,14.4)][::-1],.3); 0
    for s,o,d in((29,1.0,-1),(26,2.9,1),(54,1.0,-1),(50,2.9,1),(83,1.0,-1),(79,2.9,1)): sy(s,o,d)
    U1=[(121,-0.0),(121.5,.5),(195,.12)]; l([(121.2,.62),(130,.5),(162,.35),(193,.22)],.28); l([(121.2,1.8),(130,1.87),(162,1.71),(193,1.6)],.28); l([(121,.6),(121,1.85)],.2); l([(129,-14.8),(129,.4)],.3)
    l([(129.5,-2.45),(146,-2.53),(170,-2.62),(194,-2.74)]); l([(134,-1.55),(146,-1.61),(170,-1.70),(194,-1.79)]); l([(129.5,-2.4),(134,-1.55)],.11); slashes(m,F,U,134,194,lambda x:np.interp(x,[134,194],[-2.47,-2.74]),lambda x:np.interp(x,[134,194],[-1.57,-1.79]),4.6,.75,.2,0,RUBBER)
    l([(120.5,3.85),(146,3.73),(168,3.62),(171,4.6)]); l([(120.5,4.5),(146,4.59),(193,4.6)]); l([(120.5,3.85),(120.5,4.5)],.13); slashes(m,F,U,121,169,3.72,4.58,4.6,.75,.2,0,RUBBER); [m_bar(m,F,None,x,4.6,RUBBER) for x in(173.5,178,182.6,187.2,191.5)]; l([(178,3.0),(193.3,3.0)],.11); l([(193.4,1.6),(193.4,14.5)],.3)
    for s,o,d in((139,-.65,-1),(134,2.8,1),(160,2.75,1),(188,2.3,1),(188,3.8,1),(191,-.7,-1)): sy(s,o,d)
    l([(231,-14.8),(231,-2.8)],.3); l([(231,-2.74),(270,-2.79),(299,-2.92)],.28); l([(231,-1.34),(270,-1.41),(299,-1.47)],.28); l([(299.2,-2.95),(299.2,-1.4)],.2); l([(231.5,-4.27),(249,-4.27)],.11)
    l([(231,-5.8),(254,-5.83),(299,-5.91)]); l([(249,-5.75),(252.5,-4.9),(299,-4.98)]); l([(299.2,-5.9),(299.2,-4.95)],.13); slashes(m,F,U,252.5,299,-5.86,-4.94,4.6,.75,.2,0,RUBBER); l([(229.5,.3),(258,.3),(298.5,.22)]); l([(229.5,1.22),(258,1.22),(298.5,1.15)]); slashes(m,F,U,229.5,298.5,.3,1.2,4.6,.75,.2,0,RUBBER); l([(298.5,-1.4),(298.5,14.4)],.3); [m_bar(m,F,None,x,-5.8,RUBBER) for x in(234,238.6,243.2,247)]
    for s,o,d in((236,-5.0,-1),(236,-3.5,-1),(264,-3.9,-1),(297,-3.9,-1),(238,-.5,1),(263,-.5,1),(292,-.5,1)): sy(s,o,d)
    # 13th to 14th: two shifted blocks
    l([(1349,-2.7),(1353,-2.75),(1360,-1.75),(1366,-.7),(1370,-.33),(1378,-.19),(1394,-.06),(1414,.02)],.18); l([(1349,-1.0),(1353,-1.15),(1360,-.35),(1366,.35),(1373,1.1),(1380,1.33),(1414,1.54)]); l([(1349,1.0),(1352.5,.72),(1360,.95),(1370,1.25),(1380,1.33)]); l([(1349,2.9),(1353,2.1),(1360,2.55),(1366,2.95),(1378,2.77),(1394,2.91),(1414,3.07)],.16); l([(1349,4.7),(1353,4.1),(1360,3.75),(1366,2.95)]); l([(1347.5,-14),(1350,-1.0)],.3); l([(1414.6,1.5),(1414.6,12)],.3)
    slashes(m,F,U,1351,1364,lambda x:np.interp(x,[1353,1366],[2.1,2.9]),lambda x:np.interp(x,[1353,1366],[4.1,3.0]),3.8,.75,.2,0,RUBBER)
    for x in np.arange(1370,1413,5.4): m_bar(m,F,None,x,float(np.interp(x,[1370,1378,1394,1414],[-.33,-.19,-.06,.02])),RUBBER); m_bar(m,F,None,x+1,float(np.interp(x,[1366,1378,1394,1414],[2.95,2.77,2.91,3.07])),RUBBER)
    for s,o,d in((1355,-1.95,-1),(1351,1.8,1),(1388,.55,-1),(1384,2.05,1),(1413,.75,-1),(1409,2.25,1)): sy(s,o,d)
    l([(1443.3,-11),(1443.3,1.5)],.3); l([(1443,-1.65),(1458,-1.62),(1474,-1.49),(1490,-1.41),(1509,-1.34)]); l([(1456,-1.6),(1459,-.65),(1481,-.58),(1485,-1.44)]); slashes(m,F,U,1458,1484,-1.55,-.6,4.6,.75,.2,0,RUBBER); l([(1444,-.05),(1455.5,-.06)],.11)
    l([(1443.4,1.47),(1466,1.54),(1480,1.38),(1486,.9),(1492,.28),(1509,.24)],.28); l([(1443.6,2.99),(1458,3.07),(1471,3.05),(1476,2.5),(1482,1.4)],.28); l([(1444,5.14),(1458,5.19),(1471,5.2),(1480,4.2),(1488,2.92),(1509,3.04)]); l([(1444,6.03),(1466,6.14),(1472,6.05),(1480,5.05),(1487,3.0)]); slashes(m,F,U,1444,1486,lambda x:np.interp(x,[1444,1471,1480,1488],[5.15,5.2,4.2,2.92]),lambda x:np.interp(x,[1444,1472,1480,1487],[6.03,6.1,5.05,3.0]),4.6,.75,.2,0,RUBBER); l([(1499,1.57),(1509,1.57)],.11); l([(1509.3,.2),(1509.3,11.8)],.3)
    for s,o,d in((1448,-.85,-1),(1448,.7,-1),(1446,4.05,1),(1468,.4,-1),(1465,4.1,1),(1506,-.55,-1),(1502,.9,1),(1502,2.3,1)): sy(s,o,d)
    for x in np.arange(1489,1508,4.6): m_bar(m,F,None,x,-1.4,RUBBER); m_bar(m,F,None,x+1.5,3.0,RUBBER)
    # through the junctions: double chevrons between short dashes, no green
    for a,b,u0,u1,w0,w1 in ROWS:
        for o0,o1,d in((u0,u1,-1),(w0,w1,1)):
            f=lambda x:o0+(o1-o0)*(x-a)/(b-a)
            for e in(-.8,.8): dashes(m,F,U,a,b,lambda x:f(x)+e,.6,1.83,.1)
            for x in np.arange(a+1.3,b-1,3.66):
                D=F.dirn(x)*d; n=np.array([-D[1],D[0]])
                for z in(0,.55): c=F.at(x,f(x))[0]+D*(z-.3); m.quads([[c-n*.55-D*.55,c-n*.55-D*.33,c+D*.22,c],[c,c+D*.22,c+n*.55-D*.33,c+n*.55-D*.55]],"lineWhite",W,.003)
    l([(795.6,-.7),(795.6,1.2)],.1); l([(800.4,-.7),(800.4,1.2)],.1); l([(795.6,-.7),(800.4,-.7)],.1); l([(795.6,1.2),(800.4,1.2)],.1); sym(m,F.at(798.2,.2)[0],-F.dirn(795),False)
    for a,b,p,q in PADS:
        if m.mine(*F.at((a+b)/2,0)[0]): Q=cap(F,a,b,p,q); m.add(Q,[[0,i,i+1] for i in range(1,len(Q)-1)],"exposed",(172,162,142),.006)
# flush concrete pads under the signals where the crossings meet the track: s range, offset range
PADS=[(12.8,23.4,-2.6,2.0),(193,204,.05,1.95),(411,423.5,-3.2,1.6),(447,458,-.4,1.6),(597,607.5,-1.35,3.45),(630,641.3,1.75,3.8),(782.7,795.2,-2.4,2.4),(818.7,830.2,-2.3,2.4),(969.3,981.8,-2.65,2.2),(1006.8,1018.3,-2.65,2.2),(1070.3,1081.5,-2.75,2.1),(1105,1116.8,.4,2.05),(1166,1177.6,-2.2,2.65),(1199.3,1210.6,-2.2,2.65),(1308.2,1319.2,-2.4,2.4),(1339,1348.5,-1.05,1.6),(1509.6,1520.4,-1.35,3.35)]
ZEBRA=(222,331,1437,1547,1662) # crossings of the avenue that are striped; all the others from 3rd to 14th Street are brick between white bands
def cap(F,a,b,p,q,n=7):
    """rounded pad as points around"""
    r=min((b-a),(q-p))/2; t=np.linspace(0,math.pi/2,n); R=[]
    for x,y,k in((b-r,q-r,0),(a+r,q-r,1),(a+r,p+r,2),(b-r,p+r,3)): R+=[(x+r*math.cos(u+k*math.pi/2),y+r*math.sin(u+k*math.pi/2)) for u in t]
    return np.array([F.at(x,o)[0] for x,o in R])
def brickwalk(m,g):
    """Pennsylvania Avenue's brick crossings; True when this crosswalk polygon is one of them"""
    r=m.r
    if not hasattr(r,"pennB"): r.pennB=pennF(r).L.buffer(31)
    c=g.centroid
    if not r.pennB.contains(c): return False
    F=pennF(r); s=F.L.project(c); q=c.distance(F.L)
    if s>1538 or s<4 or g.area<12 or any(g.intersects(LineString(F.at([z-5,z+5],o))) for z in ZEBRA for o in(-8,8)): return False
    x0,z0,x1,z1=g.bounds
    for x in np.arange(math.floor(x0/3)*3,x1,3.):
        for z in np.arange(math.floor(z0/3)*3,z1,3.):
            if not m.mine(x+1.5,z+1.5): continue
            for p in shapely.get_parts(g.intersection(box(x,z,x+3,z+3))):
                if p.geom_type=="Polygon" and p.area>.02: Q=shapely.get_coordinates(p.convex_hull)[:-1]; m.add(Q,[[0,i,i+1] for i in range(1,len(Q)-1)],"paver",(130,94,80),-.004)
    G=shapely.simplify(g if g.geom_type=="Polygon" else max(g.geoms,key=lambda t:t.area),.12); G=shapely.geometry.polygon.orient(G,1.); C=shapely.get_coordinates(G.exterior)
    for A,B in zip(C[:-1],C[1:]): # white bands on every side that meets the roadway
        d=B-A; l=np.linalg.norm(d)
        if l<1.5: continue
        n=np.array([d[1],-d[0]])/l; q=(A+B)/2+n*.5
        if not(len(r.st.query(Point(*q),predicate="intersects")) or len(r.int.query(Point(*q),predicate="intersects"))) or len(r.xw.query(Point(*q),predicate="intersects")): continue
        t=np.linspace(0,1,int(l//2.5)+2)[:,None]; m.strip(A-n*.24+d*t,.42,"lineWhite",W,None,.004)
        f=F.dirn(s)
        if abs(n@f)>.6 and l>4 and not any(len(r.int.query(Point(*(q+n*x)),predicate="intersects")) for x in(2.,6.)): # stop bar for the cars, parallel to the crossing
            t=np.linspace(0,1,int(l//1.2)+2)[:,None]; Q=A+n*1.35+d*t; u=np.array([F.L.project(Point(*z)) for z in Q]); o=((Q-F.at(u,0))*np.array([[-F.dirn(z)[1],F.dirn(z)[0]] for z in u])).sum(1); k=(o>2.6) if n@f<0 else (o<-2.9)
            if not any(abs(s-x)<12 and g_==(1 if n@f<0 else -1) for x,g_ in HBAR): m.strip(Q,.32,"lineWhite",W,k[1:]&k[:-1],.0)
    return True
# Virginia Avenue NW, 18th to Rock Creek. Offsets right (north-east) of the line from (-472,-290). kind c two-way in the middle, m two-way beside the brick median, w one-way each side, n two-way along the kerb
VIRG=[
 dict(s=(130,256),two=1,y=1,n=[(130,-3.35,-2.75,.3,.85),(146,-2.97,-2.47,.68,1.2),(173,-2.34,-1.90,1.31,1.81),(200,-1.80,-1.24,1.92,2.49),(227,-1.2,-.7,2.6,3.19),(254,-.57,-.05,3.15,3.75)]),
 dict(s=(326,354),two=1,ml=(-.4,-.55),n=[(326,None,1.05,4.0,4.56),(354,None,.95,3.85,4.4)]),
 dict(s=(369,461),two=1,ml=(-.7,-2.37),n=[(369,None,.96,3.85,4.44),(389,None,1.08,4.0,4.55),(407,None,1.6,4.3,4.8),(434,None,2.16,5.03,5.64),(461,None,2.33,5.2,5.92)]),
 dict(s=(492,612),two=1,n=[(492,None,1.32,3.75,4.36),(560,None,1.37,3.92,4.55),(569,None,.6,3.2,3.75),(580,-2.75,-2.2,1.7,2.2),(596,-2.92,-2.45,1.19,1.51),(612,-2.65,-2.28,1.13,1.48)]),
 dict(s=(650,700),two=1,n=[(650,-3.24,-2.60,1.04,1.6),(659,-3.16,-2.49,1.20,1.64),(677,-2.89,-2.32,1.20,1.76),(700,-2.55,-2.05,.4,1.0)]),
 dict(s=(722,752),two=1,n=[(722,-3.83,-3.11,-.62,None),(752,-3.85,-3.24,-.72,None)]),
 dict(s=(794,964),two=0,n=[(794,-3.5,-2.6,3.0,4.0),(830,-3.67,-2.73,2.64,3.69),(848,-3.88,-3.0,2.39,3.44),(875,-3.99,-3.04,2.40,3.36),(947,-3.87,-2.96,2.55,3.44),(964,-3.8,-2.88,2.56,3.48)]),
 dict(s=(1019,1176),two=0,n=[(1019,-3.8,-2.88,2.56,3.5),(1046,-3.76,-2.88,2.56,3.48),(1100,-3.77,-2.88,2.56,3.52),(1145,-3.37,-2.63,2.44,3.36),(1172,-3.05,-2.33,2.32,3.24)]),
 dict(s=(1224,1291),two=1,n=[(1224,None,-10.95,-7.9,-7.27),(1291,None,-10.85,-7.85,-7.28)]),dict(s=(1312,1373),two=1,n=[(1312,None,-11.0,-7.99,-7.36),(1373,None,-10.9,-7.92,-7.35)]),
 dict(s=(1394,1489),two=1,n=[(1394,None,-10.9,-8.5,-8.0),(1415,None,-11.45,-8.92,-8.40),(1451,None,-11.9,-9.52,-8.92),(1489,None,-11.3,-8.6,-8.1)]),dict(s=(1504,1555),two=1,n=[(1504,None,-11.05,-7.96,-7.36),(1555,None,-11.1,-7.96,-7.36)]),dict(s=(1569,1606),two=1,n=[(1569,None,-11.1,-8.0,-7.42),(1606,None,-11.2,-8.0,-7.45)]),dict(s=(1640,1716),two=1,n=[(1640,None,-11.1,-7.9,-7.3),(1716,None,-11.0,-7.8,-7.25)])]
VGREEN=[(264,304,.6,4.0,.6,4.0,1),(355,367,1.0,3.9,1.0,3.9,1),(472,482,1.6,4.6,1.4,4.0,1),(701,717,-2.2,.7,-2.9,-.4,1),(766,785,-2.8,-1.3,-2.6,-1.2,1),(766,785,-.4,1.1,1.4,2.7,1),(1187,1213,-11.6,-8.6,-11.2,-8.4,1),(1298,1311,-10.9,-7.8,-10.9,-7.8,1),(1375,1389,-10.9,-7.8,-10.9,-8.2,1),(1492,1503,-11,-8,-11,-8,1),(1557,1568,-11,-8,-11,-8,1),(1608,1636,-11,-8,-11,-8,1),(1643,1650,-10.8,-8.1,-10.8,-8.1,1),(1657,1666,-10.8,-8.1,-10.8,-8.1,1),(1676,1687,-10.8,-8.1,-10.8,-8.1,1),(602,613,-1.2,.0,-1.2,.0,0),(650,665,-1.3,.1,-1.2,.0,0)]
# brick medians on the 2025 aerial that the city's planimetric layer does not have yet: s, left edge, right edge
VMED=[[(367.6,-.25,.35),(369,-.72,.9),(407,-1.0,1.5),(434,-1.75,2.1),(462,-2.35,2.3),(466,-1.3,1.4)],[(490.5,.1,.9),(492,-.32,1.25),(540,-.3,1.3),(563,-1.1,1.2),(566.5,-.4,.7)]]
def median(m,F,N):
    """raised median, brick inside a granite kerb"""
    x=np.unique(np.r_[[n[0] for n in N],np.arange(math.ceil(N[0][0]/2)*2,N[-1][0],2.)]); f=lambda k:np.interp(x,[n[0] for n in N],[n[k] for n in N]); a,b=f(1),f(2); H=.15; q=lambda u,v,h0,h1,mat,col:[m.add(np.vstack([F.at(x[i],u[i]),F.at(x[i+1],u[i+1]),F.at(x[i+1],v[i+1]),F.at(x[i],v[i])]),[[0,1,2],[0,2,3]],mat,col,np.array([h0,h0,h1,h1])) for i in range(len(x)-1) if m.mine(*F.at((x[i]+x[i+1])/2,0)[0])]
    k=np.minimum(.2,(b-a)*.3); q(a+k,b-k,H,H,"paver",(130,94,80)); q(a,a+k,H,H,"exposed",(150,147,140)); q(b-k,b,H,H,"exposed",(150,147,140)); q(a-.02,a,-.02,H,"exposed",(128,125,119)); q(b+.02,b,-.02,H,"exposed",(128,125,119))
    for i,e in((0,-.02),(-1,.02)): (m.add(np.vstack([F.at(x[i]+e,a[i]),F.at(x[i]+e,b[i]),F.at(x[i],b[i]),F.at(x[i],a[i])]),[[0,1,2],[0,2,3]],"exposed",(128,125,119),np.array([-.02,-.02,H,H])) if m.mine(*F.at(x[i],0)[0]) else None)
def virginia(m,r):
    F=virF(r)
    if not m.box.intersects(F.L.buffer(16)): return
    for b in VIRG:
        N=b["n"]
        s0,s1=b["s"]; X=[n[0] for n in N]; f=lambda i:(lambda x,i=i:float(np.interp(x,[n[0] for n in N if n[i] is not None],[n[i] for n in N if n[i] is not None])))
        for i,j,d in((1,2,1),(4,3,-1)):
            K=[n for n in N if n[i] is not None and n[j] is not None]
            for k in(i,j):
                if k==3 or k==2 and not K: continue
                if len(K)>1: ln(m,F,None,[(n[0],n[k]) for n in K],.12,W,.002)
            if i==4: K2=[n for n in N if n[4] is not None]; (ln(m,F,None,[(n[0],n[3]) for n in K2],.12,W,.002) if len(K2)>1 else None); K=K2
            if len(K)>1:
                g=[f(i),f(j)]; slashes(m,F,None,K[0][0],K[-1][0],g[0],g[1],3.3,chev=d if b["two"] else -d,w=.12)
                for x in np.arange(K[0][0]+1.65,K[-1][0]-1,3.3): m_bar(m,F,None,x,(g[0](x)+g[1](x))/2,CONC)
        if b["two"]: c=lambda x:(f(2)(x)+f(3)(x))/2; dashes(m,F,None,s0+4,s1-3,c,.9,3.66,.1,Y,.002)
        for x in np.linspace(s0+6,s1-6,max(2,int((s1-s0)/45)+1)):
            lo,hi=f(2)(x),f(3)(x)
            if b["two"]: q=(hi-lo)/4; sym(m,F.at(x-1.4,hi-q)[0],F.dirn(x)); sym(m,F.at(x+1.4,lo+q)[0],-F.dirn(x))
            else: sym(m,F.at(x-1.4,1.5)[0],F.dirn(x)); sym(m,F.at(x+1.4,-1.8)[0],-F.dirn(x))
    for N in VMED: median(m,F,N)
    ln(m,F,None,[(566,-2.2),(592,-2.95)],.12,W,.002); slashes(m,F,None,565,588,lambda x:float(np.interp(x,[566,592],[-2.1,-2.9])),lambda x:float(np.interp(x,[566,580,590],[1.0,-1.6,-2.8])),3.,chev=1,w=.2)
    ln(m,F,None,[(651,4.6),(674,1.85)],.12,W,.002); slashes(m,F,None,650,671,lambda x:float(np.interp(x,[651,674],[4.5,1.9])),lambda x:float(np.interp(x,[650,677],[1.75,1.85])),4.,.8,.15)
    for a,b,p,q,p1,q1,k in VGREEN:
        for x in (np.arange(a,b-.5,1.83) if k else np.arange(a,b-1.9,2.)): t=(x-a)/(b-a); l=.75 if k else 2.0; u,w=p+(p1-p)*t,q+(q1-q)*t; put(m,None,F.at([x,x+l],(u+w)/2),w-u,"bikeGreen",GRN,-.006)
# ---------------------------------------------------------------- junctions and raised tracks
def joins(m):
    """measured continuation of separated tracks across junctions: dotted edges, green blocks where the aerial shows them"""
    for J in JOIN:
        A=np.array(J["p"],float)
        if not m.box.buffer(30).intersects(LineString(A)): continue
        F=Fr(LineString(A)); w=J["w"]/2; n=F.L.length
        if n<3: continue
        free=lambda x: not len(m.r.xw.query(Point(*F.at(x,0)[0]),predicate="intersects")) and (len(m.r.st.query(Point(*F.at(x,0)[0]),predicate="intersects")) or len(m.r.int.query(Point(*F.at(x,0)[0]),predicate="intersects"))) # not over a rail bridge
        for a,b in J["dash"]: [dashes(m,F,None,x,x+.61,e*w,.6,1.83,.13,W,.002) for e in(1,-1) for x in np.arange(a,b-.5,1.83) if free(x+.3)]
        fr=[x for x in np.arange(.5,n,.5) if free(x)]
        for a,b,sk in regular(J["green"],(fr[0],fr[-1]) if fr else None):
            for x in (np.arange(a,b-.3,1.83) if sk else [a]):
                y=x+.75 if sk else b
                if free((x+y)/2): u=np.linspace(x,y,max(2,int((y-x)/2.5)+1)); put(m,None,F.at(u,0),2*w-.25,"bikeGreen",GRN,-.006)
def raised(m,r):
    """tracks at sidewalk level: a dark ribbon through the paving with its centre line (OpenStreetMap lines)"""
    for J in rd_up(): 
        L=J[0]
        if not m.box.buffer(4).intersects(L): continue
        F=Fr(L); w=J[1]; n=F.L.length; put(m,None,F.at(np.linspace(0,n,max(2,int(n/2)+1)),0),w,"asphalt",ASP,.004)
        if J[2]==0: dashes(m,F,None,1,n-.5,0,.9,3.66,.1,Y,.012)
        if n>14: [sym(m,F.at(x-1.4*d,J[2]==0 and d*w*.25 or 0)[0]+0*F.dirn(x),F.dirn(x)*d) for x in np.linspace(5,n-5,max(2,int(n/50)+1)) for d in((1,-1) if J[2]==0 else (J[2],))]
_up=None
def rd_up():
    global _up
    if _up is None: _up=[(LineString(p),w,d) for p,w,d,n in rd("bike_raised.json",[])+HAND["up"] if n!="M Street Northwest" and len(p)>1]
    return _up
def byhand(m):
    """tracks read off the aerial where the street lines do not carry them (refs/bike/hand.py)"""
    for J in HAND["road"]:
        L=LineString(J["p"])
        if not m.box.buffer(30).intersects(L): continue
        F=Fr(L); n=L.length; h=J["w"]/2; e=J["side"]*h; b=e+J["side"]*.6
        for o in(e,b): ln(m,F,None,[(0,o),(n,o)],.12)
        [m_bar(m,F,None,x,(e+b)/2,BAR.get(J["name"],POST)) for x in np.arange(1.2,n-.6,6.1)]; dashes(m,F,None,1.5,n-.5,0,.9,3.66,.1,Y); symbols(m,F,None,0,n,-h,h,0,44.)
def extras(m): penn(m,m.r); virginia(m,m.r); byhand(m); joins(m); raised(m,m.r)
# ---------------------------------------------------------------- barriers for the game
class Rec:
    """stands in for ground_marks.M and only keeps the barriers"""
    def __init__(s,r,b): s.r=r; s.box=b; s.bar=[]
    def mine(s,x,z): return False
    def quads(s,*a,**k): pass
    def add(s,*a,**k): pass
    def strip(s,*a,**k): pass
BAYS=[] # centre lines of the parking bays outside the tracks, filled by bands()
def bands(r=None):
    """every separated track as a polygon with its buffer, for whoever places cars: [(polygon,name)]"""
    import ground,ground_marks as gm; from config import XMIN,XMAX,ZMIN,ZMAX
    if r is None: r=ground.R(); gm.init(r)
    m=Rec(r,box(XMIN,ZMIN,XMAX,ZMAX)); m.tracks=[]; m.bays=BAYS; BAYS.clear(); gm.lanes(m); return [(LineString(t["p"]).buffer(t["w"]/2+.35,cap_style="flat"),t["name"]) for t in m.tracks]+[(LineString(J["p"]).buffer(J["w"]/2+.6,cap_style="flat"),J["name"]) for J in HAND["road"]]+centre(r)
def centre(r):
    """the hand-traced tracks of Pennsylvania and Virginia Avenue as polygons between their outer lines"""
    o=[]
    for F,T,n in((pennF(r),pennT(),"PENNSYLVANIA AVE NW"),(virF(r),virT(),"VIRGINIA AVE NW")):
        for a,b,S,lo,hi in T:
            x=np.arange(a,b+1.9,2.); x[-1]=b; g=shapely.Polygon(np.r_[F.at(x,np.interp(x,S,lo)),F.at(x,np.interp(x,S,hi))[::-1]]); o.append((g if g.is_valid else g.buffer(0),n))
    return o
def main():
    import ground,ground_marks as gm,dcb; from config import OUT,XMIN,XMAX,ZMIN,ZMAX
    r=ground.R(); gm.init(r); m=Rec(r,box(XMIN,ZMIN,XMAX,ZMAX)); gm.lanes(m); extras(m); B=np.array(m.bar); xw=shapely.union_all([r.f[k][0] for k in r.xwI]).buffer(.4); shapely.prepare(xw); B=B[~shapely.contains_xy(xw,B[:,0],B[:,1])]
    B=B[(B[:,0]>XMIN)&(B[:,0]<XMAX)&(B[:,1]>ZMIN)&(B[:,1]<ZMAX)]; q=np.unique(np.round(B[:,:2]*2),axis=0,return_index=True)[1]; B=B[np.sort(q)]
    P=B[:,:2]; y=r.h("Hr",P); dk=np.unique(r.dt.query(shapely.points(P),predicate="intersects")[0]); y[dk]=r.h("Ht",P[dk]); y=y+.008; o=np.lexsort((B[:,0],np.floor(P[:,1]/64),np.floor(P[:,0]/64)))
    B,y=B[o],y[o]; dcb.write(OUT/"bikeway.bin",dict(n=len(B)),dict(p=np.c_[B[:,0],y,B[:,1],B[:,2]].astype(np.float32),t=B[:,3].astype(np.uint8))); print(len(B),"barriers",np.bincount(B[:,3].astype(int)))
if __name__=="__main__": main()
