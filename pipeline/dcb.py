"""Writer for the DCB container (see src/core/dcb.js)."""
import json,gzip,struct,numpy as np
N={"float32":"f32","uint32":"u32","int32":"i32","uint16":"u16","int16":"i16","uint8":"u8","int8":"i8"}
def write(path,meta,arrays,level=6):
    """arrays: {name: ndarray (count,itemsize) or (count,) , or (ndarray, True) for normalized}"""
    bufs={};parts=[];o=0
    for k,a in arrays.items():
        norm=False
        if isinstance(a,tuple): a,norm=a
        a=np.ascontiguousarray(a); n=a.shape[1] if a.ndim==2 else 1; b=a.tobytes(); pad=(-len(b))%8
        bufs[k]=dict(t=N[a.dtype.name],n=n,c=a.shape[0],o=o); 
        if norm: bufs[k]["norm"]=True
        parts.append(b+b"\0"*pad); o+=len(b)+pad
    j=json.dumps(dict(meta=meta,bufs=bufs),separators=(",",":")).encode(); j+=b" "*((-len(j))%8)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(gzip.compress(b"DCB1"+struct.pack("<I",len(j))+j+b"".join(parts),level,mtime=0))
def read(path):
    b=gzip.decompress(path.read_bytes()); jl=struct.unpack("<I",b[4:8])[0]; h=json.loads(b[8:8+jl]); inv={v:k for k,v in N.items()}
    return h["meta"],{k:np.frombuffer(b,inv[v["t"]],v["c"]*v["n"],8+jl+v["o"]).reshape(v["c"],v["n"]) for k,v in h["bufs"].items()}
