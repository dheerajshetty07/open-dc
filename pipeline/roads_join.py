"""Joins the traffic and walk network of new ground (raw/<area>/out/roads.bin, peds.bin) to the city's. Run after roads.py, both with DC_AREA set:
  DC_AREA="howard:2,10,-18,-12" python pipeline/roads.py && DC_AREA="howard:2,10,-18,-12" python pipeline/roads_join.py
Nothing is renumbered: every lane, junction, crossing and path the city had keeps its number and shape, and the new ones come after them, so roads.bin holds [city lanes, city connectors, new lanes, new connectors].
Only junctions on the old edge that lacked an arm change: their stop lines, signs, connectors' conflicts, and lanes that ended at the edge lead on into the new ones.
Starts from the files as they were the first time (raw/<area>/base), so it can run again; when the city's own files have changed, delete those two there first."""
import json,math,sys,numpy as np,shapely
from collections import defaultdict,Counter
from scipy.spatial import cKDTree
from shapely.geometry import LineString,Point
from shapely import STRtree
from config import *
import dcb
from grow import base,PUB,ZOLD,BX
from roads import resample,curve,d_end,origin
NEAR=1.35                                                                    # a lane of the window within this of a city lane, going the same way, is that lane
def clen(p): return np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))]
def cut(p,a,b):
    """the piece of a line between a and b metres from its start"""
    s=clen(p); t=np.unique(np.r_[a,s[(s>a+.05)&(s<b-.05)],b]); return np.column_stack([np.interp(t,s,p[:,i]) for i in range(p.shape[1])])
def load(f):
    m,b=dcb.read(f); b={k:(v[:,0] if v.shape[1]==1 else v) for k,v in b.items()}; po=b["po"].astype(int); P=np.c_[np.repeat(b["org"],np.diff(po),0)+b["pts"]/64.,b["y"]/100.]; so,co,xo=(b[k].astype(int) for k in("so","co","xo")); L=[]
    for i in range(m["lanes"]):
        L.append(dict(p=P[po[i]:po[i+1]],succ=b["succ"][so[i]:so[i+1]].astype(int).tolist(),conf=[(int(o),*map(int,c)) for o,c in zip(b["conf"][co[i]:co[i+1]],b["confs"][co[i]:co[i+1]])],x=[(int(q),float(s),float(u)) for q,(s,u) in zip(b["xid"][xo[i]:xo[i+1]],b["xs"][xo[i]:xo[i+1]])],raw=(b["org"][i],b["pts"][po[i]:po[i+1]],b["y"][po[i]:po[i+1]]),
            **{k:b[k][i].item() for k in("kind","flag","mph","width","cls","turn","frm","to","cluster","sig","ctl","brg")}))
    return m,b,L
def road(k): return k in(0,2)
class Index:
    """points every metre along lanes with their heading"""
    def __init__(s,L,ids):
        X=[];T=[];I=[];S=[]
        for i in ids:
            q,d=resample(L[i]["p"][:,:2],1.); t=np.gradient(q,axis=0); t/=np.maximum(np.hypot(*t.T),1e-9)[:,None]; X.append(q);T.append(t);I.append(np.full(len(q),i));S.append(d)
        s.X,s.T,s.I,s.S=map(np.concatenate,(X,T,I,S)); s.k=cKDTree(s.X)
    def cover(s,p,kind,kinds,r=NEAR):
        """for points every metre along p: the lane that lies there (or -1) and how far along it"""
        q,d=resample(p[:,:2],1.); t=np.gradient(q,axis=0); t/=np.maximum(np.hypot(*t.T),1e-9)[:,None]; o=np.full(len(q),-1); u=np.zeros(len(q))
        for i,c in enumerate(s.k.query_ball_point(q,r)):
            c=[j for j in c if s.T[j]@t[i]>.9 and kinds[s.I[j]]==kind]
            if c: j=min(c,key=lambda j:np.hypot(*(s.X[j]-q[i]))); o[i]=s.I[j]; u[i]=s.S[j]
        return d,o,u
def conflicts(cs):
    """where the paths of junction pieces meet, as in roads.py: only pairs with a new or changed piece, the rest is there already"""
    den={id(c):resample(c["p"][:,:2],1.)[0] for c in cs}; n=0
    for x,a in enumerate(cs):
        for b in cs[x+1:]:
            if not(a.get("new") or b.get("new")) or a["frm"]==b["frm"]: continue
            pa,pb=den[id(a)],den[id(b)]; D=np.hypot(pa[:,None,0]-pb[None,:,0],pa[:,None,1]-pb[None,:,1])<(1.9 if a["kind"]==1 and b["kind"]==1 else 1.5)
            if not D.any(): continue
            i=np.flatnonzero(D.any(1)); j=np.flatnonzero(D.any(0)); g=int(a["to"]==b["to"]); q=tuple(int(min(v,255)) for v in(i[0],i[-1]+1,j[0],j[-1]+1)); a["conf"].append((b["id"],*q,g)); b["conf"].append((a["id"],q[2],q[3],q[0],q[1],g)); n+=2
    return n
def signals(b,wb):
    """signals of the window in the city's list, the missing ones at its end"""
    k=cKDTree(b["sigpos"]); pos=b["sigpos"].tolist(); sid=b["sigid"].tolist(); at={}
    def f(j):
        if j<0: return -1
        if j not in at:
            d,i=k.query(wb["sigpos"][j])
            if d>3: i=len(pos); pos.append(wb["sigpos"][j].tolist()); sid.append(int(wb["sigid"][j]))
            at[j]=int(i)
        return at[j]
    return f,pos,sid
def peds(sig):
    """the walk network: new paths after the city's, joined at the nodes both have. Returns where every crossing is: number -> line, first new number, window number -> number"""
    m,b=dcb.read(base("peds.bin")); w,a=dcb.read(OUT/"peds.bin"); b={k:(v[:,0] if v.shape[1]==1 else v) for k,v in b.items()}; a={k:(v[:,0] if v.shape[1]==1 else v) for k,v in a.items()}
    po,qo=b["po"].astype(int),a["po"].astype(int); P,Q=b["pts"]/32.,a["pts"]/32.; k=cKDTree(b["node"]/32.); d,i=k.query(a["node"]/32.); nd={j:int(i[j]) for j in range(len(d)) if d[j]<.6}
    near=[e for e in range(m["edges"]) if P[po[e]:po[e+1],1].min()<ZOLD+400 and P[po[e]:po[e+1],0].max()>BX[0]-300 and P[po[e]:po[e+1],0].min()<BX[2]+300]; pair=defaultdict(list); [pair[tuple(sorted((int(b["a"][e]),int(b["b"][e]))))].append(e) for e in near]
    ln=lambda p:float(clen(p)[-1]); pts=[resample(P[po[e]:po[e+1]],1.)[0] for e in near if ln(P[po[e]:po[e+1]])>.05]; kk=cKDTree(np.vstack(pts)); have={}; add=[]; odd=[]; T=walls(); hw=a["hw"].astype(int); NP={}
    def off(q,r=1.,most=.9):
        """points moved away from the walls they brush along"""
        q=q.copy(); h=shapely.points(q); n=T.geometries[T.nearest(h)]; d=shapely.distance(n,h); k=np.flatnonzero((d<r)&(d>.02))
        for i in k: c=np.array(n[i].interpolate(n[i].project(h[i])).coords[0]); q[i]+=(q[i]-c)/d[i]*min(most,r-d[i])
        return q
    An=a["node"]/32.; An=np.array([v if j in nd else z for j,(v,z) in enumerate(zip(An,off(An)))])
    for e in range(w["edges"]):
        p=Q[qo[e]:qo[e+1]]; u,v=int(a["a"][e]),int(a["b"][e]); L=ln(p)
        o=[f for f in pair.get(tuple(sorted((nd.get(u,-1),nd.get(v,-1)))),()) if abs(ln(P[po[f]:po[f+1]])-L)<max(1.5,.12*L)] if u in nd and v in nd else []
        if o: have[e]=o[0]; continue
        if p[:,1].min()>ZOLD+45: continue # the city's own ground, away from the edge: left as it is
        c=(kk.query(resample(p,1.)[0])[0]<1.).mean() if L>.2 else 1
        if c>.8 and p[:,1].min()>ZOLD: odd.append((p[[0,-1]].round(1).tolist(),round(L,1))); continue
        if L>.3:
            z=resample(p,2.)[0]; d0,d1=An[u]-p[0],An[v]-p[-1]; f=np.linspace(0,1,len(z))[:,None]
            if a["kind"][e]!=1: z=off(z); z[1:-1]=(z[:-2]+2*z[1:-1]+z[2:])/4 if len(z)>2 else z[1:-1]
            z[0]=An[u]; z[-1]=An[v]; NP[e]=shapely.get_coordinates(shapely.simplify(LineString(z),.06)) if len(z)>2 else z; p=NP[e]
        g=LineString(p) if L>0 else Point(p[0]); r=T.geometries[T.nearest(g)].distance(g)
        if r==0 and a["xid"][e]<0: odd.append((p[[0,-1]].round(1).tolist(),"through a wall")); continue
        hw[e]=max(1,min(hw[e],int((r-.35)*20))); add.append(e) # nobody walks closer to a wall than their shoulders
    new={}; node=b["node"].tolist()
    def N(j):
        if j in nd: return nd[j]
        if j not in new: new[j]=len(node); node.append(np.round(An[j]*32).astype(int).tolist())
        return new[j]
    X=m["crossings"]; first=X; xm={}; xl={int(b["xid"][e]):P[po[e]:po[e+1]] for e in near if b["xid"][e]>=0}; C=defaultdict(list)
    for e in add:
        p=np.round(NP[e]*32).astype(a["pts"].dtype) if e in NP else a["pts"][qo[e]:qo[e+1]]; x=-1
        if a["xid"][e]>=0: x=X; X+=1; xm[int(a["xid"][e])]=x; xl[x]=p/32.
        for q,v in(("a",N(int(a["a"][e]))),("b",N(int(a["b"][e]))),("kind",a["kind"][e]),("hw",hw[e]),("w",a["w"][e]),("xid",x),("sig",sig(int(a["sig"][e]))),("brg",a["brg"][e])): C[q].append(v)
        C["pts"].append(p); C["po"].append(len(p))
    out={k:np.concatenate([b[k],np.array(C[k],b[k].dtype)]) for k in("a","b","kind","hw","w","xid","sig","brg")}; out["pts"]=np.concatenate([b["pts"],*C["pts"]]).astype(b["pts"].dtype); out["po"]=np.r_[b["po"],(b["po"][-1]+np.cumsum(C["po"])).astype(np.uint32)].astype(np.uint32); out["node"]=np.array(node,np.int32)
    for e,o in have.items():
        if a["xid"][e]>=0 and b["xid"][o]>=0: xm[int(a["xid"][e])]=int(b["xid"][o])
    S=json.loads((ROOT/"src/models/props/types.json").read_text()); want=[S.index(n) for n in("bench","benchwood")]; bn=[]
    for i in range(BX[0]//TILE,BX[2]//TILE):
        for j in range(BX[1]//TILE,ZOLD//TILE):
            f=PUB/f"props/{i}_{j}.bin"
            if f.exists(): _,q=dcb.read(f); bn+=[(i*TILE+q["p"][k,0]/64,j*TILE+q["p"][k,1]/64,q["y"][k,0]/64,q["r"][k,0]/65536*2*math.pi) for k in np.flatnonzero(np.isin(q["t"][:,0],want))]
    out["bench"]=np.vstack([b["bench"],np.array(bn or np.zeros((0,4)),np.float32)]).astype(np.float32); order=list(b)
    dcb.write(PUB/"peds.bin",dict(m,edges=len(out["a"]),nodes=len(node),crossings=X),{k:out[k] for k in order},9)
    par=list(range(len(node)))
    def find(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for u,v in zip(out["a"].tolist(),out["b"].tolist()): par[find(u)]=find(v)
    big=Counter(find(x) for x in range(len(node))).most_common(1)[0][0]; j=[e for e in range(m["edges"],len(out["a"]))]
    print("paths",m["edges"],"+",len(add),"nodes",m["nodes"],"+",len(new),"crossings",first,"+",X-first,"benches +",len(bn),"; of the new paths",sum(find(int(out["a"][e]))==big for e in j),"hang together with the city's; joined at",sum(1 for e in add for q in("a","b") if int(a[q][e]) in nd),"ends; same place, other nodes, left out",odd)
    return xl,first,xm
def walls():
    """the building walls of the new tiles, as lines"""
    S=[]
    for i in range(BX[0]//TILE-1,BX[2]//TILE+1):
        for j in range(BX[1]//TILE-1,ZOLD//TILE+1):
            f=PUB/f"bldseg/{i}_{j}.bin"
            if f.exists(): m,b=dcb.read(f); S.append(b["seg"].reshape(-1,2,2)*m["scale"]+(m["x0"],m["z0"]))
    return STRtree(shapely.linestrings(np.vstack(S)))
def main():
    m,b,O=load(base("roads.bin")); wm,wb,W=load(OUT/"roads.bin"); n0=len(O); nc=max(l["cluster"] for l in O)+1; near=lambda p:(p[:,0].max()>BX[0]-260)&(p[:,0].min()<BX[2]+260)&(p[:,1].min()<ZOLD+400)
    ix=Index(O,[i for i,l in enumerate(O) if road(l["kind"]) and near(l["p"])]); K=[l["kind"] for l in O]; sig,pos,sid=signals(b,wb)
    # ---- which lanes of the window are new, which are the city's, which go over the edge. MAP: window lane -> (lane that has its start, lane that has its end)
    MAP={}; new=[]; rep=Counter(); grown=(set(),set()); pre={l["to"] for l in O if not road(l["kind"])}; ends=[(e,i) for i,l in enumerate(O) if road(l["kind"]) and near(l["p"]) for e in(0,1) if (l["p"][-1 if e else 0,1]<ZOLD+40) and (not l["succ"] if e else i not in pre)]
    def fresh(i,p): l=dict(W[i],p=p,id=None,succ=[],conf=[],x=[],new=True); new.append(l); return l
    def reach(o,i,p,e):
        """a city lane that stopped at the edge goes on (e 1) or begins further back (e 0): the same lane, longer"""
        l=O[o]; q=l["p"]; g=LineString(p[:,:2]); at=g.project(Point(q[-1 if e else 0,:2])); l["p"]=np.vstack([q,cut(p,min(at+2,g.length-.5),g.length)] if e else [cut(p,0,max(at-2,.5)),q]); l["shape"]=True; grown[e].add(i)
        if e: l.update({k:W[i][k] for k in("ctl","brg")})
    for i,l in enumerate(W):
        if not road(l["kind"]): continue
        z=l["p"][:,1]; south=z.min()>=ZOLD-1; d,o,u=ix.cover(l["p"],l["kind"],K,3. if south else NEAR); k=np.flatnonzero(o>=0)
        if south and z.max()>ZOLD+45 or south and len(k)>.5*len(o):
            if len(k): MAP[i]=(int(o[k[0]]),int(o[k[-1]])); rep["the city's"]+=1
            else: rep["south, not in the city's"]+=1
            continue
        if not len(k):
            q=l["p"]; hit=None; u,v=d_end(q,0),d_end(q,1)
            for e,o in ends: # a city lane that was cut a few metres past the junction
                a,g=(q[0,:2]-O[o]["p"][-1,:2],u) if e else (O[o]["p"][0,:2]-q[-1,:2],v)
                if O[o]["kind"]==l["kind"] and -1<a@g<14 and abs(a[0]*g[1]-a[1]*g[0])<1.8 and d_end(O[o]["p"],e)@g>.9: hit=(e,o)
            if hit: e,o=hit; reach(o,i,q,e); MAP[i]=(o,o); rep["over the edge"]+=1
            else: f=fresh(i,q); MAP[i]=(f,f); rep["new"]+=1
            continue
        ho,to=int(o[k[0]]),int(o[k[-1]]); lead,tail=d[k[0]],d[-1]-d[k[-1]]; MAP[i]=(ho,to)
        if max(lead,tail)<=4: rep["the city's"]+=1; continue
        if tail>4: reach(to,i,l["p"],1)
        if lead>4: reach(ho,i,l["p"],0)
        rep["over the edge"]+=1
    for k,l in enumerate(new): l["id"]=n0+k
    num=lambda v:v["id"] if isinstance(v,dict) else v
    ALL=O+new
    for i,l in enumerate(O): l["id"]=i
    # ---- junctions: those of the window that have both a lane of the city and a new one are the old junction with more arms
    cl_in,cl_out=defaultdict(set),defaultdict(set) # by window junction: lanes that end or start there
    for c in W:
        if road(c["kind"]): continue
        cl_in[c["cluster"]].add(c["frm"]); cl_out[c["cluster"]].add(c["to"])
    for i,l in enumerate(W):
        if road(l["kind"]): cl_in[l["cluster"]].add(i)
    CL={}; mixed={}
    for c in set(cl_in)|set(cl_out):
        I=[(MAP[i][1],i in grown[1]) for i in cl_in[c] if i in MAP]; J=[(MAP[i][0],i in grown[0]) for i in cl_out[c] if i in MAP]; fr=[q for q in I+J if q[1] or isinstance(q[0],dict)]; old=[q for q,g in I if not g and not isinstance(q,dict)]; oo=[q for q,g in J if not g and not isinstance(q,dict)]
        cn=Counter([O[q]["cluster"] for q in old]+[p["cluster"] for p in O[m["roadLanes"]:n0] if p["to"] in oo]) if (old or oo) and fr else Counter(); CL[c]=cn.most_common(1)[0][0] if cn else nc+c
        if fr: mixed[c]=(set(old),set(oo))
    for i in grown[1]: O[MAP[i][1]]["cluster"]=CL[W[i]["cluster"]]; O[MAP[i][1]]["sig"]=sig(W[i]["sig"])
    changed={i for i,l in enumerate(O) if l.get("shape")}; ext=set(changed)
    def trim(o,end,p):
        """stop line of a city lane moved back (or its start moved on) to where the window has it, when an arm was added"""
        l=O[o]; g=LineString(l["p"][:,:2]); s=g.project(Point(p[:2])); L=g.length
        if end and L-s>.8 and s>2: l["p"]=cut(l["p"],0,s)
        elif not end and s>.8 and L-s>2: l["p"]=cut(l["p"],s,L)
        elif np.hypot(*(l["p"][-1 if end else 0,:2]-p[:2]))>.8 and L>3: q=l["p"]; l["p"]=np.vstack([q,p] if end else [p,q]) # the stop line was further off without the arm
        else: return
        changed.add(o); l["shape"]=True
    for c,(I,J) in mixed.items():
        for i in cl_in[c]:
            if i in MAP and i not in grown[1] and not isinstance(MAP[i][1],dict):
                l=O[MAP[i][1]]; trim(MAP[i][1],True,W[i]["p"][-1]); s,ct=sig(W[i]["sig"]),W[i]["ctl"]
                if (s,ct)!=(l["sig"],l["ctl"]) : print("  lane",l["id"],"control",(l["sig"],l["ctl"]),"->",(s,ct)); l["sig"],l["ctl"]=s,ct; changed.add(l["id"])
        for i in cl_out[c]:
            if i in MAP and i not in grown[0] and not isinstance(MAP[i][0],dict): trim(MAP[i][0],False,W[i]["p"][0])
    for l in new: l["sig"]=sig(l["sig"]); l["cluster"]=CL[l["cluster"]]
    # ---- junction pieces
    pairs={(l["frm"],l["to"]) for l in O if not road(l["kind"])}; con=[]
    def link(a,z,w=None):
        A,B=ALL[a],ALL[z]; p,th=curve(A["p"][-1],d_end(A["p"],1),B["p"][0],d_end(B["p"],0)); t=0 if abs(th)<.5 else 3 if abs(th)>2.75 else 1 if th>0 else 2
        c=dict(id=n0+len(new)+len(con),kind=3 if A["kind"]==2 or B["kind"]==2 else 1,p=p,width=min(A["width"],B["width"]),mph=min(A["mph"],B["mph"]),flag=(A["flag"]&B["flag"])|((A["flag"]|B["flag"])&3),cls=0,frm=a,to=z,turn=t,cluster=A["cluster"],sig=-1,ctl=0,brg=0,succ=[z],conf=[],x=[],new=True); con.append(c); pairs.add((a,z)); A["succ"].append(c["id"]); changed.add(a)
        return c
    skip=Counter()
    for c in W:
        if road(c["kind"]): continue
        if c["frm"] not in MAP or c["to"] not in MAP: skip["no lane"]+=1; continue
        a,z=num(MAP[c["frm"]][1]),num(MAP[c["to"]][0])
        if (a,z) in pairs or a==z or (a<n0 and z<n0 and c["cluster"] not in mixed): continue
        link(a,z)
    for l in O:   # pieces whose lane was trimmed start or end elsewhere now
        if not road(l["kind"]) and {l["frm"],l["to"]}&changed and (O[l["frm"]].get("shape") or O[l["to"]].get("shape")):
            A,B=O[l["frm"]],O[l["to"]]
            if np.hypot(*(l["p"][0,:2]-A["p"][-1,:2]))>.1 or np.hypot(*(l["p"][-1,:2]-B["p"][0,:2]))>.1: l["p"],_=curve(A["p"][-1],d_end(A["p"],1),B["p"][0],d_end(B["p"],0)); l["shape"]=l["new"]=True; changed.add(l["id"])
    ALL+=con; again={l["id"] for l in O if l.get("new")}
    for l in ALL:
        if l["conf"]: l["conf"]=[q for q in l["conf"] if q[0] not in again and l["id"] not in again]
    byC=defaultdict(list); [byC[l["cluster"]].append(l) for l in ALL if not road(l["kind"])]; nconf=sum(conflicts(cs) for cs in byC.values() if any(c.get("new") for c in cs))
    # ---- people on crossings
    xl,first,xm=peds(sig); xi=list(xl); T=STRtree([LineString(xl[x]) if len(xl[x])>1 else Point(xl[x][0]) for x in xi]); n=0
    for l in ALL:
        if l["flag"]&3 or not near(l["p"]): continue
        r=l.get("new") or l.get("shape"); g=LineString(l["p"][:,:2])
        if r: l["x"]=[]
        for q in T.query(g,predicate="intersects"):
            if r or xi[q]>=first: h=T.geometries[q]; pt=shapely.centroid(shapely.intersection(g,h)); l["x"].append((xi[q],g.project(pt),h.project(pt))); changed.add(l["id"]); n+=1
        l["x"].sort()
    # ---- parked cars that stand beside the new lanes
    ni=Index(ALL,[l["id"] for l in new]+[i for i,l in enumerate(O) if l["kind"]==0 and near(l["p"])]); q=wb["park"]/50.; _,k=ni.k.query(q[:,:2]); ok=(ni.I[k]>=n0)&(q[:,1]<ZOLD+45)&(cKDTree(b["park"][:,:2]/50.).query(q[:,:2])[0]>5.3)
    lg=STRtree([LineString(l["p"][:,:2]) for l in ALL if near(l["p"])]); u=wb["parkh"]/1e4; f=np.c_[np.sin(u),np.cos(u)]*1.9; hit=np.zeros(len(q),bool); i,_=lg.query([LineString([a-v,a+v]) for a,v in zip(q[:,:2],f)],predicate="dwithin",distance=1.6); hit[i]=True; ok&=~hit
    # ---- write
    N=len(ALL); org=[];pts=[];ys=[];cnt=[]
    for l in ALL:
        if "raw" in l and not l.get("shape"): o,p,y=l["raw"]
        else:
            p3=l["p"]; s=clen(p3); g=LineString(p3[:,:2]); t=np.array([g.project(Point(v)) for v in shapely.get_coordinates(shapely.simplify(g,.04))]); t[0]=0; t[-1]=s[-1]; t=np.unique(np.concatenate([t,*(np.linspace(a,z,int((z-a)//12)+2)[1:-1] for a,z in zip(t[:-1],t[1:]) if z-a>14)])); v=np.column_stack([np.interp(t,s,p3[:,i]) for i in range(3)]); o=origin(v).astype(np.float32); p=np.round((v[:,:2]-o)*64).clip(-32767,32767).astype(np.int16); y=np.round(v[:,2]*100).astype(np.int16)
        org.append(o);pts.append(p);ys.append(y);cnt.append(len(p))
    col=lambda k,l=ALL:np.array([q[k] for q in l],b[k].dtype); off=lambda k:np.r_[0,np.cumsum([len(l[k]) for l in ALL])].astype(np.uint32); cf=[c for l in ALL for c in l["conf"]]; xs=[x for l in ALL for x in l["x"]]
    out=dict(org=np.array(org,np.float32),po=np.r_[0,np.cumsum(cnt)].astype(np.uint32),pts=np.concatenate(pts),y=np.concatenate(ys),**{k:col(k) for k in("kind","flag","mph","width","cls","turn","frm","to","cluster","sig","ctl","brg")},so=off("succ"),succ=np.array([v for l in ALL for v in l["succ"]],np.uint32),co=off("conf"),conf=np.array([c[0] for c in cf],np.uint32),confs=np.array([c[1:] for c in cf],np.uint8),xo=off("x"),xid=np.array([x[0] for x in xs],np.uint16),xs=np.array([x[1:] for x in xs],np.float32),sigpos=np.array(pos,np.float32),sigid=np.array(sid,np.int32),**{k:np.concatenate([b[k],wb[k][ok]]) for k in("park","parkh","parkc")})
    dcb.write(PUB/"roads.bin",dict(m,lanes=N),{k:out[k] for k in b},9)
    print(dict(rep),dict(skip)); print("lanes",n0,"+",len(new),"lanes and",len(con),"junction pieces; junctions of the city with a new arm",sum(bool(a or b) for a,b in mixed.values()),"; city lanes and pieces touched",len(changed&set(range(n0))),"of which longer",len(ext),"with a moved stop line or path",sum(bool(l.get("shape")) for l in O)-len(ext),"; conflicts +",nconf,"; crossings on lanes +",n,"; signals +",len(pos)-len(b["sigpos"]),"; parked +",int(ok.sum()),"; dead ends",[(l["id"],l["p"][-1,:2].round().tolist()) for l in ALL if road(l["kind"]) and not l["succ"] and (l.get("new") or l["id"] in ext)])
if __name__=="__main__": main()
