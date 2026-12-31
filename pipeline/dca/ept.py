"""EPT points in a window -> npz (x,z local, y NAVD88 m, class, return no, n returns, intensity)."""
import json,sys,math,io,urllib.request,concurrent.futures as cf,numpy as np,laspy,time
from pyproj import Transformer
B="https://usgs-lidar-public.s3.us-west-2.amazonaws.com/"
T=Transformer.from_crs(3857,26985,always_xy=True); I=Transformer.from_crs(26985,3857,always_xy=True); OX,OY=396943,135739
def get(u):
    for t in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-model-builder/1.0"}),timeout=60).read()
        except Exception as e: err=e; time.sleep(1+t)
    raise err
def run(ds,x0,z0,x1,z1,maxd,out):
    m=json.loads(get(B+ds+"/ept.json")); b=m["bounds"]; W=b[3]-b[0]
    c=[I.transform(OX+x,OY-z) for x in(x0,x1) for z in(z0,z1)]; a0,a1=min(p[0] for p in c),max(p[0] for p in c); b0,b1=min(p[1] for p in c),max(p[1] for p in c)
    keys={}
    def walk(k):
        h=json.loads(get(B+ds+f"/ept-hierarchy/{k}.json")); sub=[]
        for q,n in h.items():
            d,x,y,z=map(int,q.split("-")); s=W/2**d
            if d>maxd or b[0]+x*s>a1 or b[0]+(x+1)*s<a0 or b[1]+y*s>b1 or b[1]+(y+1)*s<b0: continue
            if n==-1: sub.append(q)
            else: keys[q]=n
        for q in sub: walk(q)
    walk("0-0-0-0"); print("nodes",len(keys),"points",sum(keys.values()),flush=True)
    def one(q):
        l=laspy.read(io.BytesIO(get(B+ds+f"/ept-data/{q}.laz"))); x,y=np.asarray(l.x),np.asarray(l.y); k=(x>=a0)&(x<=a1)&(y>=b0)&(y<=b1)
        if not k.any(): return None
        e,n=T.transform(x[k],y[k]); X,Z=e-OX,OY-n; q2=(X>=x0)&(X<x1)&(Z>=z0)&(Z<z1); f=lambda v:np.asarray(v)[k][q2]
        return np.c_[X,Z][q2].astype(np.float32),f(l.z).astype(np.float32),f(l.classification).astype(np.uint8),f(l.return_number).astype(np.uint8),f(l.number_of_returns).astype(np.uint8),f(l.intensity).astype(np.uint16)
    P=[];t=time.time()
    with cf.ThreadPoolExecutor(12) as ex:
        for i,r in enumerate(ex.map(one,keys)):
            if r is not None: P.append(r)
            if i%200==0: print(i,round(time.time()-t),flush=True)
    P=[np.concatenate(v) for v in zip(*P)]; np.savez(out,xz=P[0],y=P[1],c=P[2],r=P[3],n=P[4],i=P[5]); print("points",len(P[1]),{int(k):int(v) for k,v in zip(*np.unique(P[2],return_counts=True))},P[1].min(),P[1].max())
if __name__=="__main__": a=sys.argv; run(a[1],*map(float,a[2:6]),int(a[6]),a[7])
