"""Which bike lane lies on which side of every block: DDOT's inventory (raw/vec/bikelane fields in subblock.json, 2025) corrected by OpenStreetMap (27 Dec 2026), which draws every separated track as its own line.
Writes pipeline/bike_facts.json {SUBBLOCKID: {side: {kind, src, ...}}}; side O right of the digitised line, I left of it, C in the middle of the road.
kind std lane | buf buffered | prot separated one way | dual separated two way; up 1 = at sidewalk level; dir +1 rides with the digitised direction, -1 against it, 0 both ways.
run: .venv/bin/python pipeline/bike_facts.py"""
import json,math,collections,numpy as np,shapely
from shapely.geometry import LineString,Point
from config import *
FN=ROOT/"pipeline"/"bike_facts.json"
def inventory(a):
    k={}; one=a["SUMMARYDIRECTION"]
    for key,kd in (("CONVENTIONAL","std"),("CONTRAFLOW","std"),("BUFFERED","buf"),("PROTECTED","prot"),("DUAL_BUFFERED","dual"),("DUAL_PROTECTED","dual")):
        v=a["BIKELANE_"+key]
        for s,q in(("O","OB"),("I","IB")):
            if v in(q,"BD"): k[s]=dict(kind=kd,src="ddot",dir=0 if kd=="dual" else k.get(s,{}).get("dir",0))
    for s in k:
        if k[s]["kind"]=="dual": continue
        q="OB" if s=="O" else "IB"; d=1 if s=="O" else -1
        if one=="OB": d=1
        elif one=="IB": d=-1
        if one in("OB","IB") and a["BIKELANE_CONTRAFLOW"] in(q,"BD"): d=-d
        k[s]["dir"]=d
    return k
# new blocks whose lane the 2025 aerial shows elsewhere than beside the kerb (Michigan Avenue from Hobart to Park Place: between turn lanes and through lanes, or behind parked cars): not painted until they are traced
ELSEWHERE={"MICHIGAN AVE NW","HOBART PL NW","Ramp-36005342","Ramp-36005352"}
def inside(p):
    from grow import BX; return BX[0]<=p.x<BX[2] and BX[1]<=p.y<BX[3]
def main():
    import ground,ground_marks as gm
    r=ground.R(); gm.init(r); sb=r.V["subblock"]; F={}; hit=collections.defaultdict(list); UP={}
    wk=shapely.STRtree([x[0] for x in r.f if x[5]=="walk"])
    for a,L in sb:
        if a["ROADTYPE"] in("4","5"): continue
        k=inventory(a)
        if k: F[a["SUBBLOCKID"]]=dict(name=a["ROUTENAME"],**k)
    for e in json.load(open(RAW/"osm/highways.json"))["elements"]:
        t=e.get("tags",{}); nm=t.get("name","")
        if t.get("highway")!="cycleway" or "geometry" not in e or t.get("cycleway") in("crossing","sidewalk") or "Trail" in nm or t.get("tunnel")=="yes" or t.get("bridge")=="yes": continue
        L=LineString([ll(p["lon"],p["lat"]) for p in e["geometry"]])
        if L.length<4: continue
        for s in np.arange(2,max(L.length-1,3),4.):
            c=L.interpolate(s); d=L.interpolate(min(L.length,s+1)); b=L.interpolate(max(0,s-1)); u=np.array([d.x-b.x,d.y-b.y]); u/=max(np.linalg.norm(u),1e-6); best=None
            for k in r.sbt.query(c,predicate="dwithin",distance=17):
                a,M=sb[k]
                if a["ROADTYPE"] in("3","4","5","6","7") or M.length<8 or a["ROUTENAME"][:5] in("WHITE","INTER"): continue
                q=M.project(c)
                if q<1 or q>M.length-1: continue
                p0,p1=M.interpolate(q-1),M.interpolate(q+1); w=np.array([p1.x-p0.x,p1.y-p0.y]); w/=np.linalg.norm(w)
                if abs(w@u)<.93: continue
                m=M.interpolate(q); off=(c.x-m.x)*-w[1]+(c.y-m.y)*w[0]
                if best is None or abs(off)<abs(best[1]): best=(k,off,1 if w@u>0 else -1)
            if best: hit[best[0]].append((best[1],best[2],t.get("oneway"),len(r.st.query(c,predicate="intersects"))>0,len(wk.query(c,predicate="intersects"))>0,t.get("cycleway:separation"),bool(nm),e["id"]))
    rep=collections.Counter()
    for k,v in hit.items():
        a,L=sb[k]; g=collections.defaultdict(list); [g["O" if x[0]>0 else "I"].append(x) for x in v]
        if len(g)==2 and np.ptp([x[0] for x in v])<4.5: g={("O" if np.median([x[0] for x in v])>0 else "I"):v} # one wavering line
        for s,x in g.items():
            if len(x)*4<.3*min(L.length,60): continue
            up=np.mean([q[4] and not q[3] for q in x])>.6; on=np.mean([q[3] for q in x])>.35
            if not up and not on: continue
            two=np.mean([q[2]!="yes" for q in x])>.5; off=float(np.median([abs(q[0]) for q in x])); d=0 if two else int(np.sign(sum(q[1] for q in x)) or 1); sep=[q[5] for q in x if q[5]]
            old=F.get(a["SUBBLOCKID"],{}); 
            if up and not any(z in old for z in"OI") and not x[0][6]: continue # nameless paths beside a road are paths, not lanes
            e=dict(kind="dual" if two else "prot",src="osm" if s not in old else "both",dir=d,off=round(off,1),**(dict(up=1) if up else {}),**(dict(sep=sep[0]) if sep else {}))
            if two: # the inventory often files a two-way track on the wrong side
                o_="I" if s=="O" else "O"
                if o_ in old and old[o_]["kind"]=="dual" and o_ not in g: old.pop(o_); e["src"]="osm side"
            if up: UP.update({q[7]:d for q in x})
            rep[s in old and old[s]["kind"] or "-",e["kind"],e.get("up",0)]+=1; old=dict(old,name=a["ROUTENAME"]); old[s]=e; F[a["SUBBLOCKID"]]=old
    # middle of the road: Pennsylvania and Virginia Avenues NW
    for a,L in sb:
        f=F.get(a["SUBBLOCKID"])
        if not f: continue
        c=L.interpolate(.5,normalized=True)
        if a["ROUTENAME"]=="PENNSYLVANIA AVE NW" and c.x>138: F[a["SUBBLOCKID"]]=dict(name=a["ROUTENAME"],C=dict(kind="dual",src="hand",dir=0))
    # tracks at sidewalk level keep their own line (drawn as a dark ribbon through the paving)
    R=[]
    for e in json.load(open(RAW/"osm/highways.json"))["elements"]:
        if e["id"] not in UP: continue
        L=LineString([ll(p["lon"],p["lat"]) for p in e["geometry"]]); w=shapely.unary_union([wk.geometries[k] for k in wk.query(L.buffer(3),predicate="intersects")]).buffer(.05); d=UP[e["id"]]; dd=0 if e["tags"].get("oneway")!="yes" else 1
        for g in shapely.get_parts(L.intersection(w)):
            if g.geom_type=="LineString" and g.length>3: R.append([[[round(x,2),round(z,2)] for x,z in g.coords],3.0 if dd==0 else 1.8,dd,e["tags"].get("name","")])
    if AREA: # a window of the map (grow.py): only blocks that are new come in, what the city's run found stays
        old=json.loads(FN.read_text()); add={k:v for k,v in F.items() if k not in old and v["name"] not in ELSEWHERE and any(inside(L.interpolate(.5,normalized=True)) for a,L in sb if a["SUBBLOCKID"]==k)}
        FN.write_text(json.dumps({**old,**add},separators=(",",":"),sort_keys=True)); print(len(old),"blocks +",len(add),collections.Counter((v["name"],s,v[s]["kind"],v[s]["src"]) for v in add.values() for s in "OIC" if s in v),"raised pieces not added:",len(R)); return
    (ROOT/"pipeline"/"bike_raised.json").write_text(json.dumps(R,separators=(",",":"))); print(len(R),"raised pieces",round(sum(LineString(x[0]).length for x in R)),"m",collections.Counter(x[3] for x in R))
    FN.write_text(json.dumps(F,separators=(",",":"),sort_keys=True)); print(len(F),"blocks"); print(rep)
if __name__=="__main__": main()
