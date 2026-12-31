"""The facade records of the buildings of a grown area (pipeline/grow.py), put into ANY copy of public/data/bldrec.bin and bldsigns.json, and the campus names into pois.json.
  python pipeline/grow_rec.py           rows of grow_howard.bin into the files. Safe to run again, and after any other change to them: other buildings keep their bytes
  DC_AREA=... python pipeline/grow_rec.py save      write grow_howard.bin from the area's own run of facades.py (needs its raw data)
The new rows stand after the last building and before the records of single walls ("own", the fronts of a spec), which bldsigns.json names by number: those numbers move up."""
import json,sys,numpy as np
from pathlib import Path
import dcb
HERE=Path(__file__).resolve().parent; PUB=HERE.parent/"public"/"data"; F=HERE/"grow_howard.bin"
def insert(meta,b,signs,g,h):
    """meta, buffers, signs of the city; g, h meta and buffers of the grown rows -> the same with the rows in"""
    own=meta.get("own",0); R=b["rec"].reshape(-1,32); n=len(R)-own; a,k=g["id0"],g["n"]; q={f:h[f].reshape(k,-1) for f in("rec","roof","ent")}; walls=R[n:]
    if n==a: add=k
    elif n>=a+k: add=0
    else: raise ValueError(f"the city has {n} buildings, the new rows start at {a}")
    put=lambda A,v:np.vstack([A[:a],v,A[a+k-add:]])
    rec=np.vstack([put(R[:n],q["rec"]),walls]); m=len(b["roof"]); roof=put(b["roof"][:n],q["roof"]); ent=put(b["ent"].reshape(-1,1)[:n],q["ent"]); assert m==n and len(roof)==len(rec)-own
    S={i:({**s,"w":[[x,z,w+add] for x,z,w in s["w"]]} if s.get("w") else s) for i,s in signs.items() if not a<=int(i[1:])<a+k}; S.update(g["signs"])
    return dict(meta,own=own),dict(rec=rec.reshape(-1,4),roof=roof,ent=ent),S
POIS=[["Howard University",10,1330,-3726,170],["Andrew Rankin Memorial Chapel",5,1262,-3626,83],["Miner Hall, Howard University",10,1138,-3802,83],["School of Business, Howard University",10,1206,-3893,263],["Burr Gymnasium, Howard University",10,1150,-4042,350],
  ["Cathy Hughes School of Communications, Howard University",10,1386,-3432,353],["General Oliver Otis Howard House",6,1163,-3703,353],["Greene Stadium, Howard University",10,1218,-3937,170],["McMillan Reservoir",6,1492,-3810,60]] # name, kind, x, z, yaw: from the photo titles and city records in facades/z_howard.json
def pois(P):
    """the campus names in the search list (pois.json), once each"""
    n={q[0] for q in POIS}; return dict(P,items=sorted([q for q in P["items"] if q[0] not in n]+POIS,key=lambda q:q[0].lower()))
def save():
    from config import OUT,RAW,ROOT
    N=json.loads((RAW/"grow.json").read_text()); a,k=N["id0"],N["n"]; m,b=dcb.read(OUT/"bldrec.bin"); s=json.loads((OUT/"bldsigns.json").read_text()); s={i:v for i,v in s.items() if a<=int(i[1:])<a+k}; assert not any(v.get("w") for v in s.values()),"fronts of new buildings are not carried"
    dcb.write(F,dict(id0=a,n=k,signs=s),dict(rec=b["rec"].reshape(-1,32)[a:a+k],roof=b["roof"][a:a+k],ent=b["ent"].reshape(-1,1)[a:a+k]),9); print("rows",k,"signs",len(s),F.stat().st_size)
if __name__=="__main__":
    if sys.argv[1:]==["save"]: save()
    else:
        m,b=dcb.read(PUB/"bldrec.bin"); s=json.loads((PUB/"bldsigns.json").read_text()); n0=len(b["rec"])//8; g,h=dcb.read(F); m,b,s=insert(m,b,s,g,h); dcb.write(PUB/"bldrec.bin",m,b); (PUB/"bldsigns.json").write_text(json.dumps(s,ensure_ascii=False,separators=(",",":"))); P=PUB/"pois.json"; P.write_text(json.dumps(pois(json.loads(P.read_text())),ensure_ascii=False,separators=(",",":"))); print("records",n0,"->",len(b["rec"])//8)
