"""Takes buildings that have been pulled down out of ANY finished copy of the public files: near and far models and the walls that stop you. Run it again after buildings.py; a second run changes nothing. The ids stay taken, nothing is renumbered.
run: .venv/bin/python pipeline/gone.py"""
import gzip,json,numpy as np
import dcb
from config import OUT
GONE={8048:"Brent Elementary School, small building: pulled down, city aerial of January 2026",
 23614:"Brent Elementary School, building on the south side: pulled down, city aerial of January 2026",
 18112:"Brent Elementary School: pulled down, city aerial of January 2026; being rebuilt until August 2027 (DC Public Schools)"}
def norm(p): r=p.read_bytes(); r=gzip.decompress(r) if r[:2]==b"\x1f\x8b" else r; n=int.from_bytes(r[4:8],"little"); return json.loads(r[8:8+n])["bufs"]
def save(p,m,b): h=norm(p); dcb.write(p,m,{k:(v,True) if h[k].get("norm") else v for k,v in b.items()},6)
def strip(m,b,ids):
    """one model file without these buildings, and the ends of their walls in metres (None when they are not in it)"""
    q=np.isin(b["bid"][:,0],ids)
    if not q.any(): return None,None
    s=m["scale"]; w=q&(b["kind"][:,0]==0); x=np.c_[b["pos"][w,0]*s+m["x0"],b["pos"][w,2]*s+m["z0"]]; I=b["idx"].reshape(-1,3); I=I[~q[I].any(1)]; to=np.cumsum(~q)-1
    out={k:v[~q] for k,v in b.items() if k!="idx"}; out["idx"]=to[I].reshape(-1,1).astype(b["idx"].dtype); return out,x
def main():
    ids=list(GONE); W=[]
    for f in sorted([*(OUT/"bld").glob("*.bin"),*(OUT/"bldfar").glob("*.bin")]):
        m,b=dcb.read(f); o,x=strip(m,b,ids)
        if o is None: continue
        if f.parent.name=="bld": W.append(x)
        save(f,m,o); print(f.parent.name,f.name,len(b["pos"])-len(o["pos"]),"vertices out")
    if not W: print("nothing left to take out"); return
    W=np.vstack(W); near=lambda P:(np.abs(P[:,None]-W[None]).max(2)<.06).any(1)
    for f in sorted((OUT/"bldseg").glob("*.bin")):
        m,b=dcb.read(f); s=b["seg"]*m["scale"]+[m["x0"],m["z0"]]*2; lo,hi=W.min(0)-1,W.max(0)+1; c=((s[:,:2]>lo)&(s[:,:2]<hi)).all(1); d=np.zeros(len(s),bool)
        if c.any(): d[c]=near(s[c,:2])&near(s[c,2:])
        if d.any(): save(f,m,{k:v[~d] for k,v in b.items()}); print("bldseg",f.name,int(d.sum()),"walls out")
if __name__=="__main__": main()
