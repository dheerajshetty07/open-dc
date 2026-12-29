"""How each business signs its shop: pipeline/brands.json -> public/data/brands.json (read by src/core/signart.js), plus street numbers for the doors and railings round the sidewalk cafes.
cd pipeline && ../.venv/bin/python brands.py          rebuild (2 s; run again after props.py moved the cafe tables)
cd pipeline && ../.venv/bin/python brands.py --names  which signs in bldsigns.json have a brand and which fall into the independent styles
brand_of(name, category) returns the key of the brand, or the key of an independent style ("i:gilt"). The page works it out the same way, so nothing has to be stored with the shop.
Fields of a brand: n names it is recognised by ("=x" only the whole name), k what is inside (kinds of facades.py, or tech), t sign text ("|" new line; default the shop's own name), r pieces in several colours (j 1: no gap),
 s letters: sans grot geo geob fut cond condi slab serif serifb didone copper script scriptb round hand type deco, u 1 capitals 0 as written 2 lower case, c letter colour, d letter colour on a pale wall, b board colour,
 m mount: letters box band awning window raceway, g at night: face halo neon box spot none, f shopfront frame colour, a awning colour ("" none), p projecting sign: 0 none 1 square 2 round 3 shield, pb pc its colours, x colour used inside,
 w joinery, four digits: bulkhead 0 kick rail 1 knee high 2 panelled 3 none; transom 0 none 1 plain 2 small panes 3 tall; pane width 0 wide 1 medium 2 narrow 3 folding; door 0 framed glass 1 half glazed 2 all glass 3 panelled wood.
Kind stairs is a glazed street door with a staircase going down behind it, a wedge sign over it and a chalkboard outside: x is the colour of the posts, f of the door frames, no the number over the door, next the name of the other tenant behind the rest of the glass. It ignores m, g, a, p and w.
Independent styles have lists to choose from, k the kinds they suit, q weights in low and tall buildings, "b" as f or a means the board colour."""
import json,re,sys,unicodedata,collections,math
import numpy as np
from config import RAW,OUT,ROOT
HERE=ROOT/"pipeline"; KIND="coffee food bank pharmacy bar restaurant clothes hotel office gym books market lease salon tech stairs".split()
FONTS="sans grot geo geob fut cond condi slab serif serifb didone copper script scriptb round hand type deco".split(); MOUNT="letters box band awning window raceway".split(); NIGHT="face halo neon box spot none".split()
D=json.loads((HERE/"brands.json").read_text()); BR=D["brands"]; IND=D["indie"]
def norm(s):
    "lower case, no accents or punctuation, & = and (mirrored in signart.js)"
    s=unicodedata.normalize("NFD",s.replace("&"," and ")).lower(); s="".join(c for c in s if not unicodedata.combining(c)); s=re.sub(r"['’‘`.]","",s)
    return " ".join("".join(c if c.isalnum() else " " for c in s).split())
AL=sorted(((a.lstrip("="),a[0]=="=",k) for k,b in BR.items() for a in b["n"]),key=lambda t:(-len(t[0]),t[0]))
def h31(s,h=7):
    for c in s.encode("utf-16-le")[::2] if s.isascii() else [ord(c)&0xffff for c in s]: h=(h*31+c)&0xffffffff
    return h
def brand_of(name,category=None):
    q=norm(name)
    for a,ex,k in AL:
        if q==a or (not ex and q.startswith(a+" ")): return k
    kd=KIND[category] if isinstance(category,int) else category; L=[i for i in IND if kd in i["k"]] or IND
    return "i:"+L[h31(q)%len(L)]["i"]
def check():
    H=re.compile(r"^#[0-9a-f]{6}$"); bad=0; al={}
    for k,b in list(BR.items())+[(i["i"],i) for i in IND]:
        e=[]; L=lambda v:v if isinstance(v,list) else [v]
        if k in BR:
            if b.get("k") not in KIND: e.append("k")
            for a in b["n"]:
                if a.lstrip("=")!=norm(a.lstrip("=")): e.append("name not normalised: "+a)
                if a in al: e.append("name twice: "+a)
                al[a]=k
        for f in "cdbfax":
            if any(v not in("","b") and not H.match(v) for v in L(b.get(f,""))): e.append("colour "+f)
        if any(s not in FONTS for s in L(b["s"])) or b["m"] not in MOUNT or b["g"] not in NIGHT or not re.match(r"^[0-3]{4}$",b["w"]): e.append("s, m, g or w")
        if e: bad+=1; print("bad brand",k,e)
    return bad
def rails():
    "a railing along the street side and one end of every row of cafe tables that props.py placed against a building"
    from dcb import read; from shapely.geometry import Polygon,Point; from shapely.strtree import STRtree; from config import OX,OY,XMIN,ZMIN,TILE
    ix=json.loads((OUT/"props/index.json").read_text()); ty=list(json.loads((ROOT/"src/models/props/types.json").read_text()))
    T=ty.index("cafe"); F=json.load(open(RAW/"vec/buildings.json"))["features"]; P=[Polygon(max(f["g"]["rings"],key=len)) for f in F if f["g"] and f["g"].get("rings")]; tr=STRtree(P); out={}; n=0
    for k in ix["tiles"]:
        f=OUT/f"props/{k}.bin"
        if not f.exists(): continue
        i,j=map(int,k.split("_")); m,b=read(f); s=b["t"][:,0]==T
        if not s.any(): continue
        x0,z0=((m.get("x0"),m.get("z0")) if "x0" in m else (i*TILE,j*TILE)); q=b["p"][s]/64+[x0,z0]; left=set(range(len(q))); L=[]
        while left:
            g=[left.pop()]; w=list(g)
            while w:
                a=w.pop(); nb=[c for c in left if np.hypot(*(q[c]-q[a]))<2.6]
                for c in nb: left.discard(c); g.append(c); w.append(c)
            if len(g)<2: continue
            A=q[g]; c=A.mean(0); d=np.linalg.svd(A-c)[2][0]; pt=Point(c[0]+OX,OY-c[1]); wl=P[int(tr.nearest(pt))].exterior; e=wl.interpolate(wl.project(pt)); nn=c-np.array([e.x-OX,OY-e.y]); di=np.hypot(*nn)
            if di<.4 or di>2.6: continue
            nn/=di; d=np.array([-nn[1],nn[0]]); u=(A-c)@d; off=max((A-c)@nn)+.98; a,bb=c+d*(u.min()-1.05)+nn*off,c+d*(u.max()+1.05)+nn*off; back=a-nn*(off+di-.25)
            L+=[*a,*bb,*a,*back]; n+=1
        if L: out[k]=[round(float(v),2) for v in L]
    print("cafe railings",n); return out
def main():
    bad=check()
    if "--names" in sys.argv:
        S=json.loads((OUT/"bldsigns.json").read_text()); c=collections.Counter(); un=collections.Counter()
        for v in S.values():
            for x in v.get("s",[]): k=brand_of(x[0],x[3]); c[k]+=1; k[:2]=="i:" and un.update([x[0]])
        t=sum(c.values()); print("shops",t,"with a brand style",t-sum(un.values()),"brands seen",len([k for k in c if k[:2]!="i:"])); print(c.most_common(70)); print(un.most_common(80)); return
    num={}
    for l in open(RAW/"bldmeta.jsonl"):
        m=json.loads(l); a=re.match(r"\s*(\d+)(\s1/2)?\s",m.get("addr") or "")
        if a and m["use"] in("office","retail","apartments","hotel","other","embassy","industrial","museum","school"): num[m["id"][1:]]=int(a[1])
    b={k:{f:v for f,v in x.items() if f!="n"} for k,x in BR.items()}
    o=dict(b=b,i=IND,al=[[a,int(e),k] for a,e,k in AL],kind=KIND,num=num,rail=rails()); (OUT/"brands.json").write_text(json.dumps(o,ensure_ascii=False,separators=(",",":")))
    print("brands",len(b),"independent",len(IND),"numbers",len(num),"bad",bad,"bytes",(OUT/"brands.json").stat().st_size)
if __name__=="__main__": main()
