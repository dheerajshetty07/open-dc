"""Takes the bus lines that stopped at the city's old edge on over new ground. Run after roads_join.py, with DC_AREA set (see grow.py):
  DC_AREA="howard:2,10,-18,-12" python pipeline/buses_join.py
Only runs the game already has (public/data/buses.*, WMATA's own trips) are made longer, along the city's published line of the same route and direction, laid on the lanes as in buses.py.
No stop is added: the times WMATA gives were read for the stops of the old map only, so on the new stretch the buses drive through and no time is claimed for them. Lines that never touch the old map have no trips here and stay out."""
import json,math,numpy as np,shapely
from shapely.geometry import LineString,Point,box
from scipy.spatial import cKDTree
from config import *
import dcb
from grow import base,PUB,ZOLD,BX
from roads import esri,gsm
import buses
from buses import Lanes,Turns,match,drive,relax,resample,FO,ART
REACH=220                                                                    # metres of the old street the line is laid over again, to meet the run's own path
def lines():
    """city's line for (route, direction): longest variant on the new ground, metres 4 apart"""
    G=box(BX[0]+6,BX[1]+6,BX[2]-6,ZOLD+REACH); O={}
    for f in json.loads((RAW/"vec/buslines.json").read_text())["features"]:
        a=f["a"]; p=np.array([loc(*v[:2]) for v in max(f["g"]["paths"],key=len)]); q,_=resample(p,4.); k=shapely.contains_xy(G,q[:,0],q[:,1]); i=np.flatnonzero(k)
        if len(i)<8: continue
        for c in np.split(i,np.flatnonzero(np.diff(i)>1)+1):
            g=q[c]; far=lambda g:g[-1]+(g[-1]-g[-4])/max(np.hypot(*(g[-1]-g[-4])),1e-9)*4*np.arange(1,19)[:,None]
            if c[0]==0: g=np.vstack([far(g[::-1])[::-1],g])   # a terminal half way down a block: straight on, so that its lane counts (as in buses.py)
            if c[-1]==len(q)-1: g=np.vstack([g,far(g)])
            if len(c)>8 and q[c,1].min()<ZOLD-30 and q[c,1].max()>ZOLD+60: O.setdefault((a["ROUTE"],a["DIRECTION"]),[]).append(g)
    return O
def lay(L,TT,q,art):
    m=match(L,q)
    if m is None: return None
    gap=sum(1 for x in m if x[3]==-2); Q,ctl=drive(L,TT,list(m),art,q); Q[:,:2]=relax(TT,Q[:,:2],art)[0]; Q,_=resample(Q,1.); s=np.r_[0,np.cumsum(np.hypot(*np.diff(Q[:,:2],axis=0).T))]; C=[];last=-9
    for pt,c,sg,brg in ctl:
        w=np.flatnonzero((s>last-5)&(np.hypot(*(Q[:,:2]-pt).T)<7))
        if not len(w): continue
        w=w[s[w]<s[w[0]]+30]; j=w[np.argmin(np.hypot(*(Q[w,:2]-pt).T))]; last=s[j]; C.append([s[j]-FO-.4,c,int(L.b["sigid"][sg]) if sg>=0 else 0,brg])
    a1=np.unwrap(np.arctan2(np.gradient(Q[:,1]),np.gradient(Q[:,0]))); kk=np.abs(gsm(np.gradient(a1),1.5)); v=np.maximum(np.minimum(np.minimum(Q[:,3],28)*.447*.98,np.sqrt(1.5/np.maximum(kk,1e-4))),2.4)
    for i in range(len(v)-2,-1,-1): v[i]=min(v[i],math.sqrt(v[i+1]**2+2*.95))
    return np.column_stack([Q[:,:3],v]),s,C,gap
def thin(K):
    """as many points as buses.py keeps: shape within 3 cm, one every 12 m, corners of the speed"""
    t=cKDTree(K[:,:2]); k=sorted(set(t.query(shapely.get_coordinates(shapely.simplify(LineString(K[:,:2]),.03)))[1].tolist())|set(range(0,len(K),12))|{0,len(K)-1}); add=[]
    for a,b in zip(k[:-1],k[1:]):
        if b-a>3: li=np.linspace(0,1,b-a+1); er=np.abs(K[a:b+1,3]-(K[a,3]*(1-li)+K[b,3]*li)); add+=[a+int(er.argmax())] if er.max()>.35 else []
    return K[sorted(set(k)|set(add))]
def main():
    m,b=dcb.read(base("buses.bin")); J=json.loads(base("buses.json").read_text()); C=np.cumsum(b["xy"].astype(np.int64),0); org=b["org"].copy(); y=b["y"].ravel(); v=b["v"].ravel(); buses.OUT=PUB; L=Lanes()
    R=esri("road"); TT=Turns([p for d,p in R if d in("Road","Intersection","Hidden Road","Hidden Intersection","Parking Lot","Alley","Paved Drive","Driveway")],[p for d,p in R if "Median" in d or "Island" in d]); LN=lines(); out=[]; pt=0; done=[]
    for i,r in enumerate(J["runs"]):
        a,n=r["p"]; f=C[a:a+n]; P=np.column_stack([org[i]+f/64.,y[a:a+n]/100.,v[a:a+n]/16.]); hit=None
        for e in(0,1):
            q=P[-1 if e else 0,:2]
            if not(BX[0]+5<q[0]<BX[2]-5 and q[1]<ZOLD+90): continue
            for g in LN.get((r["r"],r["d"]),[]):
                if g[-1 if e else 0,1]>ZOLD-30 or np.hypot(*(g-q).T).min()>25: continue
                if hit is None or len(g)>len(hit[1]): hit=(e,g)
        r["p"]=[pt,n]
        if hit:
            e,g=hit; z=lay(L,TT,g,r["r"] in ART)
            if z is None: print("no way through",r["r"],r["d"]); hit=None
            else:
                Q,s,ct,gap=z; end=P[-1 if e else 0,:2]; j=int(np.argmin(np.hypot(*(Q[:,:2]-end).T))); miss=float(np.hypot(*(Q[j,:2]-end))); w=Q[j+3:] if e else Q[:max(0,j-2)]; w=w.copy(); u=np.arange(len(w)) if e else np.arange(len(w))[::-1]; h=np.clip(1-u/30.,0,1); h=h*h*(3-2*h); w[:,:2]+=(end-Q[j,:2])*h[:,None]; w=thin(w)
                if e:
                    K=np.vstack([P,w]); K[n-1,3]=max(K[n-1,3],w[0,3]); L0=r["len"]; r["c"]+=[[round(float(L0+c[0]-s[j]),1),c[1],c[2],round(c[3])] for c in ct if c[0]>s[j]+4 and (not r["c"] or L0+c[0]-s[j]>r["c"][-1][0]+8)]
                else:
                    K=np.vstack([w,P]); d=float(np.hypot(*np.diff(K[:len(w)+1,:2],axis=0).T).sum()); r["c"]=[[round(float(d+c[0]-s[j]),1),c[1],c[2],round(c[3])] for c in ct if c[0]<s[j]-4 and (not r["c"] or c[0]-s[j]<r["c"][0][0]-8)]+[[round(c[0]+d,1),*c[1:]] for c in r["c"]]; r["st"]=[[round(q[0]+d,1),*q[1:]] for q in r["st"]]
                r["len"]=round(float(np.hypot(*np.diff(K[:,:2],axis=0).T).sum()),1); r["p"]=[pt,len(K)]; org[i]=(K[:,:2].min(0)+K[:,:2].max(0))/2; out.append((np.round((K[:,:2]-org[i])*64).astype(np.int64),np.round(K[:,2]*100),np.clip(np.round(K[:,3]*16),0,255))); done.append((r["r"],r["d"],"on from" if e else "in to",end.round().tolist(),round(float(np.hypot(*np.diff(w[:,:2],axis=0).T).sum())),"m, sideways",round(miss,2),"gaps",gap,"controls",len(ct)))
        if not hit: out.append((f,y[a:a+n],v[a:a+n]))
        pt+=r["p"][1]
    f=np.vstack([o[0] for o in out]); dcb.write(PUB/"buses.bin",m,dict(org=org,xy=np.vstack([f[0],np.diff(f,axis=0)]).astype(np.int32),y=np.concatenate([o[1] for o in out]).astype(np.int16),v=np.concatenate([o[2] for o in out]).astype(np.uint8)),9)
    (PUB/"buses.json").write_text(json.dumps(J,separators=(",",":"),ensure_ascii=False)); print(*done,sep="\n")
if __name__=="__main__": main()
