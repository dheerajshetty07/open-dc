"""Decode DC 'Buildings (Detailed Roof)' multipatches (CyberCity3D) -> raw/roof3d.npz-like pickle: list of {id,h,alt,type,polys:[(kind,ring xyz local)]}"""
import json,base64,zlib,struct,pickle,numpy as np
from pyproj import Transformer
from config import *
def dec(b):
    r=base64.b64decode(b); kind,comp=struct.unpack("<HH",r[:4]); raw,cl=struct.unpack("<II",r[4:12]); return zlib.decompress(r[12:12+cl])
def parse(s):
    t,=struct.unpack_from("<I",s,0); np_,npt=struct.unpack_from("<II",s,36); o=44
    parts=np.frombuffer(s,"<i4",np_,o); o+=4*np_; types=np.frombuffer(s,"<i4",np_,o); o+=4*np_
    xy=np.frombuffer(s,"<f8",npt*2,o).reshape(-1,2); o+=16*npt; o+=16; z=np.frombuffer(s,"<f8",npt,o)
    return t,parts,types,np.c_[xy,z]
if __name__=="__main__":
    F=json.load(open(RAW/"vec/roof3d.json"))["features"]; T=Transformer.from_crs(3857,26985,always_xy=True); out=[];bad=0
    for f in F:
        g=f["g"]
        try:
            b=g.get("multiPatch") or g.get("bytes") or next(v for v in g.values() if isinstance(v,str) and len(v)>40)
            t,parts,types,P=parse(dec(b)); e,n=T.transform(P[:,0],P[:,1]); Q=np.c_[np.asarray(e)-OX,P[:,2],OY-np.asarray(n)]
            ends=list(parts[1:])+[len(Q)]; out.append(dict(a=f["a"],parts=[(int(k),Q[a:b].astype(np.float32)) for a,b,k in zip(parts,ends,types)]))
        except Exception as x:
            bad+=1
            if bad<4: print("bad",repr(x),list(g)[:6] if g else g,str(g)[:200])
    pickle.dump(out,open(RAW/"roof3d.pkl","wb")); print(len(out),"ok",bad,"bad"); r=out[1000]; print(r["a"],len(r["parts"]),r["parts"][:2]); import collections; print(collections.Counter(k for r in out for k,_ in r["parts"]))
