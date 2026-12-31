"""OpenStreetMap through Overture Maps (release files on S3), for when no Overpass server answers: writes raw/<area>/osm/highways.json, pois.json and turns.json in the form fetch_osm.py gives.
  DC_AREA="howard:2,10,-18,-12" python pipeline/overture.py <folder with ov_segment.parquet, ov_connector.parquet, ov_infrastructure.parquet>
What Overture keeps: way id, class, name, one way, access, speed, bridge, tunnel, layer, surface, crossings, shared nodes (connectors), forbidden turns. What it drops: lanes, turn:lanes, cycleway:*, parking:*, junction=roundabout, crossing=*.
roads.py takes those from the city's street records (vec/subblock.json, lanes()), never from a guess; a node list of crossings (raw/<area>/osm_new/pois.json, a real Overpass answer) gives crossing=* back where it has the node."""
import sys,json,math
from config import *
SUB=dict(sidewalk={"footway":"sidewalk"},crosswalk={"footway":"crossing"},cycle_crossing={"cycleway":"crossing"},**{k:{"service":k} for k in("alley","driveway","parking_aisle")})
CL=dict(unclassified="unclassified",unknown=None)
def tags(r):
    """OSM tags of a segment: (tags for all of it, [(from,to,tags)] for the parts that differ)"""
    t={};P=[]; c=CL.get(r["class"],r["class"]); s=r["subclass"]
    if c is None: return None,P
    t["highway"]=c; n=(r["names"] or {}).get("primary")
    if n: t["name"]=n
    def put(o,b): (t.update(o) if not b else P.append((b[0] or 0,1 if b[1] is None else b[1],o)))
    link=s=="link"
    for f in r["subclass_rules"] or ([dict(value=s,between=None)] if s else []): # a sidewalk and the crossing it leads to are often one segment: the parts carry their own subclass
        if f["value"] in SUB: put(SUB[f["value"]],f["between"])
    for f in r["road_flags"] or []:
        v=set(f["values"]); link|="is_link" in v; o={**({"bridge":"yes"} if "is_bridge" in v else {}),**({"tunnel":"yes"} if "is_tunnel" in v else {}),**({"covered":"yes"} if "is_covered" in v else {}),**({"indoor":"yes"} if "is_indoor" in v else {})}
        if o: put(o,f["between"])
    if link: t["highway"]=c+"_link"
    for f in r["level_rules"] or []: put({"layer":str(f["value"])},f["between"])
    for f in r["road_surface"] or []:
        if f["value"]!="unknown": put({"surface":f["value"]},f["between"])
    for f in r["speed_limits"] or []:
        m=f["max_speed"]
        if m and not (f["when"] or {}).get("heading"): put({"maxspeed":f'{m["value"]} mph' if m["unit"]=="mph" else str(m["value"])},f["between"])
    for a in r["access_restrictions"] or []:
        w=a["when"] or {}; k=a["access_type"]; h=w.get("heading"); md=w.get("mode")
        if w.get("during") or w.get("vehicle") or w.get("using"): continue # at some hours, some lorries, customers: not a rule for everybody
        if h:
            if k=="denied" and not md: put({"oneway":"yes" if h=="backward" else "-1"},a["between"])
            elif k=="denied" and "bicycle" in (md or ()) and h=="backward": put({"oneway:bicycle":"yes"},a["between"])
            continue
        v="private" if w.get("recognized") else {"denied":"no","allowed":"yes","designated":"designated"}[k]
        put({m:v for m in md} if md else {"access":v},a["between"])
    return t,P
class Ids:
    """numbers for nodes: the same connector always the same, other points one each"""
    def __init__(s): s.k={}
    def __call__(s,k): return s.k.setdefault(k,len(s.k)+1)
def ways(R,ids,cross=None,con=None):
    """segments -> ways of Overpass 'out geom', cut where a tag starts or ends. con: connector id -> (lon,lat)"""
    import shapely; W=[]
    for r in R:
        if r["subtype"]!="road": continue
        t,P=tags(r)
        if t is None: continue
        g=shapely.from_wkb(r["geometry"]); c=shapely.get_coordinates(g); k=math.cos(math.radians(38.92)); d=[0]
        for a,b in zip(c[:-1],c[1:]): d.append(d[-1]+math.hypot((b[0]-a[0])*k,b[1]-a[1]))
        L=d[-1] or 1; V=[[u/L,tuple(p),None] for u,p in zip(d,c)]
        def node(u,key,pt=None):
            i=min((i for i in range(len(V)) if V[i][2] in(None,key) and (not pt or abs(V[i][0]-u)*L*111000<8)),key=lambda i:math.hypot((V[i][1][0]-pt[0])*k,V[i][1][1]-pt[1]) if pt else abs(V[i][0]-u),default=None)
            far=9 if i is None else math.hypot((V[i][1][0]-pt[0])*k,V[i][1][1]-pt[1])*111000 if pt else abs(V[i][0]-u)*L*111000
            if far<.3: V[i][2]=key; return V[i][0]
            V.append([u,pt or tuple(g.interpolate(u,normalized=True).coords[0]),key]); V.sort(key=lambda q:q[0]); return u
        for q in r["connectors"] or []: node(q["at"],q["connector_id"],(con or {}).get(q["connector_id"]))
        cut=sorted({0.,1.}|{u for p in P for u in p[:2]}); snap={}
        for u in cut[1:-1]:
            i=min(range(len(V)),key=lambda q:abs(V[q][0]-u)); snap[u]=V[i][0] if abs(V[i][0]-u)*L*111000<.4 else node(u,f'{r["id"]}@{u:.5f}')
        P=[(snap.get(x,x),snap.get(y,y),o) for x,y,o in P]; cut=sorted({0.,1.}|{u for p in P for u in p[:2]})
        for i,v in enumerate(V):
            if v[2] is None: v[2]=f'{r["id"]}#{i}'
        w=next((s["record_id"] for s in r["sources"] if (s["record_id"] or "").startswith("w")),None);
        for a,b in zip(cut[:-1],cut[1:]):
            q=[v for v in V if a-1e-6<=v[0]<=b+1e-6]
            if len(q)<2: continue
            o=dict(t); m=(a+b)/2
            for x,y,z in P:
                if x<=m<=y: o.update(z)
            if cross and o.get("footway")=="crossing":
                for v in q:
                    if (e:=cross(*v[1])): o.update(e); break
            W.append(dict(type="way",id=int(w[1:].split("@")[0]) if w else -ids(r["id"]),seg=r["id"],nodes=[ids(v[2]) for v in q],geometry=[dict(lat=float(v[1][1]),lon=float(v[1][0])) for v in q],tags=o))
    return W
def turns(R,ids):
    """forbidden turns: [segment, end (1 last point, 0 first), node, [segments on the way], segment that must not follow, direction there]"""
    O=[]
    for r in R:
        for a in r["prohibited_transitions"] or []:
            w=a["when"] or {}
            if w.get("during") or w.get("vehicle") or w.get("using") or (w.get("mode") and not {"motor_vehicle","car"}&set(w["mode"])): continue
            q=a["sequence"]; O.append(dict(frm=r["id"],dir=w.get("heading") or "forward",node=ids(q[0]["connector_id"]),via=[s["segment_id"] for s in q[:-1]],to=q[-1]["segment_id"],tdir=a["final_heading"],last=ids(q[-1]["connector_id"])))
    return O
def forbidden(T): return {(t["frm"],1 if t["dir"]=="forward" else -1,t["to"],1 if t["tdir"]=="forward" else -1) for t in T}
def lanes(a,along,one,track):
    """lanes and bike lanes of a block from the city's street records, as the OSM tags that Overture drops. The record's line runs outbound (OB): along is 1 when the way runs the same way.
    Bus lanes count as lanes there and are taken off. Nothing is said where the record says nothing. track: the bike lanes are mapped as ways of their own beside the road"""
    i,o,b=(int(a.get("TOTALTRAVELLANES"+k) or 0) for k in("INBOUND","OUTBOUND","BIDIRECTIONAL")); t={}; i-=bool(a.get("BUSLANE_INBOUND")) and i>1; o-=bool(a.get("BUSLANE_OUTBOUND")) and o>1; f,w=(o,i) if along>0 else (i,o)
    if one:
        n=f or w or b
        if n and (f or not w or a.get("SUMMARYDIRECTION")!="BD"): t["lanes"]=str(n)
    elif f and w: t.update({"lanes":str(f+w+b),"lanes:forward":str(f),"lanes:backward":str(w)})
    elif b and not f and not w: t["lanes"]=str(b)
    for k,v in(("CONVENTIONAL","lane"),("BUFFERED","lane"),("PROTECTED","track"),("CONTRAFLOW","opposite_lane")):
        s=a.get("BIKELANE_"+k)
        for q in(("OB","IB") if s=="BD" else (s,) if s in("OB","IB") else ()):
            if not track: t["cycleway:"+("right" if (q=="OB")==(along>0) else "left")]=v
    return t
def signs():
    """control of a lane end from the city's sign records: 1 stop, 3 yield, 0 neither. The sign stands on the right, about where one stops"""
    import numpy as np; F=lambda n:json.loads((RAW/f"vec/{n}.json").read_text())["features"]
    at={f["a"]["GLOBALID"]:loc(f["g"]["x"],f["g"]["y"]) for f in F("signsup") if f.get("g") and f["g"].get("x") not in(None,"NaN") and f["a"]["SUPPORTSTATUS"] in(1,None)}
    S=[(*at[a["SUPPORTID"]],1 if c=="r1-1" else 3) for a in(f["a"] for f in F("signpts")) if a["SIGNSTATUS"]==1 and a["SUPPORTID"] in at and ((c:=(a["SIGNCODE"] or "").lower())=="r1-1" or c.startswith("r1-2"))]; S=np.array(S)
    def f(p,d):
        v=S[:,:2]-p; al=v@d; la=v@np.array([-d[1],d[0]]); k=np.flatnonzero((al>-9)&(al<14)&(la>.5)&(la<11)); return int(min(S[k,2])) if len(k) else 0
    return f
def crossings():
    """crossing=* of the nodes a real Overpass answer has: lookup by position (1.5 m)"""
    f=RAW/"osm_new/pois.json"
    if not f.exists(): return None
    from scipy.spatial import cKDTree
    N=[e for e in json.loads(f.read_text())["elements"] if e.get("tags",{}).get("highway")=="crossing" and "lat" in e]; k=math.cos(math.radians(38.92)); T=cKDTree([(e["lon"]*k,e["lat"]) for e in N])
    def at(lon,lat):
        d,i=T.query((lon*k,lat)); return {a:b for a,b in N[i]["tags"].items() if a.startswith("crossing")} if d*111000<1.5 else None
    return at
KEEP=("amenity","shop","tourism","highway","emergency","barrier","historic","leisure","man_made")
def points(R):
    """point features of the infrastructure theme with their OSM tags"""
    import shapely; O=[]
    for r in R:
        t=dict(r["source_tags"] or []); g=shapely.from_wkb(r["geometry"])
        if g.geom_type!="Point" or not any(k in t for k in KEEP): continue
        w=next((s["record_id"] for s in r["sources"] if s["dataset"]=="OpenStreetMap"),""); O.append(dict(type="node",id=int(w[1:].split("@")[0]) if w else 0,lat=g.y,lon=g.x,tags=t))
    return O
def main():
    import pyarrow.parquet as pq; D=Path(sys.argv[1]); a=to_ll.transform(E0-200,N0-200); b=to_ll.transform(E1+200,N1+200)
    def rows(n): return [r for r in pq.read_table(D/f"ov_{n}.parquet").to_pylist() if r["bbox"]["xmin"]<b[0] and r["bbox"]["xmax"]>a[0] and r["bbox"]["ymin"]<b[1] and r["bbox"]["ymax"]>a[1]]
    S=rows("segment"); ids=Ids(); import shapely; con={r["id"]:tuple(shapely.get_coordinates(shapely.from_wkb(r["geometry"]))[0]) for r in rows("connector")}; W=ways(S,ids,crossings(),con); T=turns(S,ids); (RAW/"osm").mkdir(parents=True,exist_ok=True)
    src=sorted({s["version"] for r in S for s in r["sources"] if s["dataset"]=="OpenStreetMap" and s["version"]})
    (RAW/"osm/highways.json").write_text(json.dumps(dict(generator="Overture Maps 2026-12-16",planet=src,elements=W))); (RAW/"osm/turns.json").write_text(json.dumps(T))
    P=points(rows("infrastructure")); f=RAW/"osm_new/pois.json"; o=json.loads(f.read_text())["elements"] if f.exists() else []; have={e["id"] for e in o}; new=[p for p in P if p["id"] not in have]
    (RAW/"osm/pois.json").write_text(json.dumps(dict(elements=o+new))); print("ways",len(W),"forbidden turns",len(T),"points",len(o),"from Overpass,",len(new),"more from Overture; planet",src)
if __name__=="__main__": main()
