"""Embassies: pipeline/embassies.json (hand-checked city records) + the game's own buildings and addresses -> public/data/embassies.json. Needs no raw data.
Row: c flag code, n name, a address, x z yaw where you stand, b building id (or m landmark id), h history from the building permit, f the flag outside: [x, z, height, width] on a pole, [x, z, height, width, bearing] on a wall bracket."""
import json,re,math,sys,collections,numpy as np,shapely
from pathlib import Path
import dcb
ROOT=Path(__file__).resolve().parent.parent; PUB=ROOT/"public/data"
NAMES=dict(l.split("=") for l in """ag=Antigua and Barbuda|al=Albania|am=Armenia|ao=Angola|ar=Argentina|au=Australia|ba=Bosnia and Herzegovina|bb=Barbados|be=Belgium|bf=Burkina Faso|bg=Bulgaria|bj=Benin|bo=Bolivia|br=Brazil|bs=The Bahamas|bw=Botswana|by=Belarus|bz=Belize|ca=Canada|cd=Democratic Republic of the Congo|cg=Republic of the Congo|ci=Côte d’Ivoire|cl=Chile|cm=Cameroon|co=Colombia|cr=Costa Rica|cy=Cyprus|dj=Djibouti|dk=Denmark|do=Dominican Republic|dz=Algeria|ee=Estonia|er=Eritrea|es=Spain|fj=Fiji|fm=Micronesia|ga=Gabon|gd=Grenada|ge=Georgia|gn=Guinea|gq=Equatorial Guinea|gr=Greece|gt=Guatemala|gy=Guyana|hn=Honduras|hr=Croatia|ht=Haiti|hu=Hungary|id=Indonesia|ie=Ireland|in=India|iq=Iraq|is=Iceland|it=Italy|jm=Jamaica|jp=Japan|ke=Kenya|kg=Kyrgyzstan|kr=Republic of Korea|kz=Kazakhstan|la=Laos|lc=Saint Lucia|li=Liechtenstein|lk=Sri Lanka|ls=Lesotho|lu=Luxembourg|lv=Latvia|mc=Monaco|md=Moldova|me=Montenegro|mg=Madagascar|mh=Marshall Islands|mk=North Macedonia|ml=Mali|mm=Myanmar|mn=Mongolia|mr=Mauritania|mt=Malta|mu=Mauritius|mv=Maldives|mw=Malawi|mx=Mexico|mz=Mozambique|na=Namibia|ne=Niger|ni=Nicaragua|nz=New Zealand|om=Oman|pe=Peru|pg=Papua New Guinea|ph=Philippines|pt=Portugal|pw=Palau|py=Paraguay|qa=Qatar|ro=Romania|rs=Serbia|rw=Rwanda|sa=Saudi Arabia|sd=Sudan|se=Sweden|si=Slovenia|sl=Sierra Leone|sn=Senegal|so=Somalia|ss=South Sudan|sv=El Salvador|sz=Eswatini|td=Chad|tg=Togo|th=Thailand|tj=Tajikistan|tm=Turkmenistan|tn=Tunisia|tr=Türkiye|tt=Trinidad and Tobago|tz=Tanzania|ua=Ukraine|uy=Uruguay|uz=Uzbekistan|vc=Saint Vincent and the Grenadines|vn=Vietnam|ye=Yemen|zm=Zambia|zw=Zimbabwe""".split("|"))
ALSO=dict(mm="Burma",mk="Macedonia",sz="Swaziland",ci="Ivory Coast",tr="Turkey",kr="South Korea",cd="DRC Kinshasa",cg="Brazzaville",kg="Kyrgyz Republic",se="House of Sweden",is_="House of Sweden")
ART={"The Bahamas":"the Bahamas",**{n:"the "+n for n in ("Democratic Republic of the Congo","Republic of the Congo","Dominican Republic","Republic of Korea","Marshall Islands","Philippines")}}
FLIP=lambda s: s if "&" in s or "," not in s else re.sub(r"^(\S.*?), ([^,]+)(?:, (Jr\.))?(?:, Mrs\.)?$",lambda m:f"{m[2]} {m[1]}{', '+m[3] if m[3] else ''}",s)
SKIP_ARCH={"rs","in"}; SKIP_PERMIT={"es","ao"}   # a misprint, a guess ("?"); a permit for old house fronts, a permit for a carriage shed
def permit(c,p):
    if not p or c in SKIP_PERMIT: return None
    a=p["architect"]; a=None if c in SKIP_ARCH or not a else FLIP(re.sub(r"\s*(-\s*|, )(Ithaca NY|NY|NYC|Boston MA)$","",a)); w=dict(dwelling="a house",legation="a legation",school="a school",office="offices").get(p["purpose"])
    return f"Building permit of {p['year']}"+(f", for {w}" if w else "")+(f". Architect: {a.rstrip('.')}" if a else "")+"."
def street(a):
    a=re.sub(r"\b(\w)(\w*)",lambda m:m[1]+m[2].lower() if not m[0][0].isdigit() else m[0].lower(),a); a=re.sub(r"\b(Nw|Ne|Sw|Se)\b",lambda m:m[0].upper(),a); return a
class Buildings:
    """the footprint of a building = its roof and floor triangles seen from above"""
    def __init__(s): s.t={}
    def tile(s,i,j):
        if (i,j) not in s.t:
            p=PUB/f"bld/{i}_{j}.bin"; T=[]; B=[]
            if p.exists():
                m,b=dcb.read(p); P=b["pos"][:,:3]*m["scale"]+[m["x0"],m["y0"],m["z0"]]; I=b["idx"].reshape(-1,3).astype(int); v=P[I][:,:,[0,2]]; u,w=v[:,1]-v[:,0],v[:,2]-v[:,0]; a=u[:,0]*w[:,1]-u[:,1]*w[:,0]; k=np.abs(a)>.05
                T=shapely.polygons(v[k]); B=b["bid"].ravel()[I[k,0]]
            s.t[i,j]=(shapely.STRtree(T),B) if len(T) else None
        return s.t[i,j]
    def near(s,x,z,r=45):
        out={}
        for i in range(int((x-r)//256)-1,int((x+r)//256)+2):
            for j in range(int((z-r)//256)-1,int((z+r)//256)+2):
                t=s.tile(i,j)
                if t:
                    p=shapely.Point(x,z)
                    for k in t[0].query(p,"dwithin",r): d=float(shapely.distance(t[0].geometries[k],p)); b=int(t[1][k]); out[b]=min(d,out.get(b,1e9))
        return sorted((d,b) for b,d in out.items())
    def wall(s,p,d,far=30):
        """first wall met from p in direction d, and which way it faces"""
        L=shapely.LineString([p,np.add(p,np.multiply(d,far))]); T=[t[0].geometries[k] for i in range(int((p[0]-60)//256),int((p[0]+60)//256)+1) for j in range(int((p[1]-60)//256),int((p[1]+60)//256)+1) if (t:=s.tile(i,j)) for k in t[0].query(shapely.Point(p).buffer(far+15))]
        U=shapely.union_all(T,grid_size=.02); q=shapely.intersection(L,U)
        if q.is_empty: return None
        q=np.array(shapely.shortest_line(shapely.Point(p),q).coords)[1]; best=None
        for g in shapely.get_parts(U):
            for r in [g.exterior,*g.interiors]:
                c=np.array(r.coords)
                for a,b in zip(c,c[1:]):
                    e=float(shapely.distance(shapely.LineString([a,b]),shapely.Point(q)))
                    if math.dist(a,b)>.3 and (best is None or e<best[0]-1e-3): best=(e,a,b)
        _,a,b=best; n=np.array([b[1]-a[1],a[0]-b[0]])/math.dist(a,b); n=n if n@np.array(d)<0 else -n
        return q,n
def fly(bl,e,f):
    """the flag outside: [x, z, height, width] on a pole, [x, z, height, width, bearing] on a wall bracket"""
    y=math.radians(e["yaw"]); d=np.array([math.sin(y),-math.cos(y)]); p=np.array([e["x"],e["z"]])
    if f["kind"]=="pole" and "at" in f: return [*f["at"],f["h"],f["w"]]
    if "at" in f: # the nearest wall to what the aerial shows
        p=np.array(f["at"]); c=[w for k in range(24) if (w:=bl.wall(p,(math.sin(k*math.pi/12),-math.cos(k*math.pi/12)),9))]
        if not c: return None
        q,n=min(c,key=lambda w:math.dist(w[0],p))
    else:
        w=bl.wall(p+np.array([-d[1],d[0]])*f["off"]-d*4,d)
        if not w: return None
        q,n=w
    if f["kind"]=="pole": q=q-d*f["out"]; return [round(float(q[0]),1),round(float(q[1]),1),f["h"],f["w"]]
    return [round(float(q[0]),2),round(float(q[1]),2),f["h"],f["w"],round(math.degrees(math.atan2(n[0],-n[1]))%360)]
def main():
    J=json.loads((ROOT/"pipeline/embassies.json").read_text()); F=J.get("flags",{}); L=json.loads((PUB/"landmarks/index.json").read_text()); rep={int(b[1:]):m["id"] for m in L for b in m["replaces"] or []}
    own=J.get("landmark",{}); N=json.loads((PUB/"streets.json").read_text())["names"]; low={n.lower():i for i,n in enumerate(N)}; ad={a[0]:a for a in json.loads((PUB/"addr.json").read_text())}; A=np.fromfile(PUB/"addr.bin",np.int16).reshape(4,-1)
    bl=Buildings(); out=[]; bad=[]
    for r in J["records"]:
        if r["status"]!="open": continue
        c=r["code"]; n=NAMES[c]; x,z=r["at"]; q=bl.near(x,z); num,st=re.match(r"(\d+) (.+)",street(r["address"])).groups(); e=dict(c=c,n=f"Embassy of {ART.get(n,n)}",a=f"{num} {N[low[st.lower()]] if st.lower() in low else st}")
        if c in ALSO or c+"_" in ALSO: e["k"]=ALSO.get(c) or ALSO[c+"_"]
        a=ad.get(low.get(st.lower())); k=[i for i in range(a[1],a[1]+a[2]) if A[0,i]==int(num)] if a else []
        if k: e.update(x=float(A[1,k[0]]/4),z=float(A[2,k[0]]/4),yaw=int(A[3,k[0]]))
        else: bad.append((c,"no address point")); continue
        while e["z"]<-3327 and not 768<e["x"]<2048: t=math.radians(e["yaw"]); e["x"]=round(e["x"]+math.sin(t),2); e["z"]=round(e["z"]-math.cos(t),2)   # an address point just over the north edge: step towards the door
        if c in own: e["m"]=own[c]
        elif q and q[0][0]<=12: b=q[0][1]; e["b"]=b; e.update(m=rep[b]) if b in rep else None
        else: bad.append((c,"no building",q[:2])); continue
        if q and q[0][0]>0: print(c,e["a"],"nearest",[(round(d,1),b) for d,b in q[:3]])
        h=permit(c,r.get("permit")); 
        if h: e["h"]=h
        if c in F: e["f"]=fly(bl,e,F[c]); print(c,"flag",e["f"],"from",F[c].get("at","photo"),"yaw",e["yaw"]) if e["f"] and len(e["f"])>4 else None
        if c in F and not e["f"]: bad.append((c,"no wall for the flag"))
        out.append(e)
    out.sort(key=lambda e:re.sub("^Embassy of (the )?","",e["n"]))
    (PUB/"embassies.json").write_text('{"checked":"2026-12-31","items":[\n'+",\n".join(json.dumps(e,ensure_ascii=False,separators=(",",":")) for e in out)+"\n]}\n"); print(len(out),"embassies,",sum("f" in e for e in out),"with a flag;",bad); return bad
if __name__=="__main__": sys.exit(bool(main()))
