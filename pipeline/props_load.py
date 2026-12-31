"""Reduces the big raw layers to what props.py needs. Cached in raw/props_cache.pkl (delete to refresh)."""
import json,pickle,re,collections,math
import numpy as np, shapely
from shapely.geometry import Polygon,LineString
from config import *
CACHE=RAW/"props_cache.pkl"
def F(n): return json.load(open(RAW/f"vec/{n}.json"))["features"]
def inn(x,z,m=60): return XMIN-m<x<XMAX+m and ZMIN-m<z<ZMAX+m
def polyg(g):
    out=None
    for r in g["rings"]:
        if len(r)<4: continue
        p=Polygon([(q[0]-OX,OY-q[1]) for q in r])
        if not p.is_valid: p=p.buffer(0)
        out=p if out is None else out.symmetric_difference(p)
    return out
def pts(n,keys):
    o=[]
    for f in F(n):
        g=f["g"]
        if not g or g.get("x") in (None,"NaN"): continue
        x,z=loc(g["x"],g["y"])
        if inn(x,z): o.append((x,z,{k:f["a"].get(k) for k in keys}))
    return o
SUF={"STREET":"ST","AVENUE":"AVE","ROAD":"RD","PLACE":"PL","DRIVE":"DR","TERRACE":"TER","SQUARE":"SQ","CIRCLE":"CIR","COURT":"CT","PARKWAY":"PKWY","PKY":"PKWY","BOULEVARD":"BLVD","LANE":"LN","ALLEY":"ALY","PLAZA":"PLZ","BRIDGE":"BR"}
def ordn(n): return f"{n}{'TH' if 10<n%100<14 else {1:'ST',2:'ND',3:'RD'}.get(n%10,'TH')}"
def street(s):
    """'1400 BLOCK OF MASSACHUSETTS AVE NW' -> ('MASSACHUSETTS','AVE','NW') or None"""
    if not s: return None
    s=s.upper().strip().replace(".","")
    if re.search(r"ALLEY|WALKWAY|DRIVEWAY|RAMP|FRONTAGE|TUNNEL|BIKE|TRAIL|SERVICE|PARKING|ENTRANCE|EXIT|\bI-\d|INTERSTATE|UNNAMED|CROSSOVER|UNIT$",s): return None
    s=re.sub(r"^\d+ BLOCK OF ","",s); t=s.split()
    if len(t)>2 and re.fullmatch(r"\d{3,4}",t[0]): t=t[1:]
    q=""
    if t and t[-1] in("NW","NE","SW","SE"): q=t.pop()
    if len(t)<2: return None
    suf=SUF.get(t[-1],t[-1]); nm=t[:-1]
    if suf not in("ST","AVE","RD","PL","DR","TER","SQ","CIR","CT","PKWY","BLVD","LN","PLZ","WAY","ROW","MEWS"): nm=t; suf=""
    if len(nm)==1 and re.fullmatch(r"\d{1,2}",nm[0]): nm=[ordn(int(nm[0]))]
    return (" ".join(nm),suf,q)
def build():
    D={}
    road={k:[] for k in("road","isl")}
    for f in F("road"):
        d=f["a"]["DESCRIPTION"]; p=polyg(f["g"])
        if p is None or not inn(*p.centroid.coords[0],200): continue
        (road["isl"] if "Island" in d else road["road"] if not d.startswith("Hidden") else []).append(p)
    D["road"],D["isl"]=road["road"],road["isl"]
    sw=[];cw=[];st=[]
    for f in F("sidewalk"):
        d=(f["a"]["DESCRIPTION"] or "").strip().lower(); p=polyg(f["g"])
        if p is None or "hidden" in d: continue
        (cw if d=="crosswalk" else st if d=="stairs" else sw).append(p)
    D["sw"],D["cw"],D["st"]=sw,cw,st
    D["bld"]=[p for p in (polyg(f["g"]) for f in F("buildings") if f["g"]) if p is not None]
    D["water"]=[p for p in (polyg(f["g"]) for f in F("water") if "rings" in f["g"]) if p is not None]
    sb=[]
    for f in F("subblock"):
        a=f["a"]; nm=a["ROUTENAME"] or ""
        for p in f["g"]["paths"]:
            c=[(q[0]-OX,OY-q[1]) for q in p]
            if len(c)<2 or not inn(*c[0],100): continue
            sb.append(dict(c=np.array(c),name=street(nm),raw=nm,alley=nm.startswith("Alley") or a["ROADTYPE"]=="4",rt=a["ROADTYPE"],w=(a["TOTALCROSSSECTIONWIDTH"] or 0)*.3048,dir=a["SUMMARYDIRECTION"],lanes=a["TOTALTRAVELLANES"] or 0,park=a["TOTALPARKINGLANES"] or 0,li=a["TOTALTRAVELLANESINBOUND"] or 0,lo=a["TOTALTRAVELLANESOUTBOUND"] or 0))
    D["sb"]=sb
    D["lights"]=[(x,z,a) for x,z,a in pts("lights",["ASSETSTATUS","POLEHEIGHT","FIXTURESTYLE","NUMBERLIGHTS","NUMBERARMS","ARMLENGTH1","POLECOMPOSITION","POLETYPE","CCT","LIGHTTYPE","STREETNAME","ASSETTYPE"]) if a["ASSETSTATUS"]!="Removed"]
    D["signals"]=[(x,z,a) for x,z,a in pts("signals",["INTERSECTIONNAME","OBJECTID","STATUS","HAWK"]) if a["STATUS"]=="Active"]
    sup={}
    for f in F("signsup"):
        a=f["a"]; g=f["g"]
        if a["SUPPORTSTATUS"] not in(1,None) or not g or g.get("x") in(None,"NaN"): continue
        x,z=loc(g["x"],g["y"])
        if inn(x,z): sup[a["GLOBALID"]]=[x,z,a["SUPPORTTYPE"],[]]
    for f in F("signpts"):
        a=f["a"]; s=sup.get(a["SUPPORTID"])
        if s and a["SIGNSTATUS"]==1: s[3].append(((a["SIGNCODE"] or "").lower(),(a["SIGNTEXT"] or "").strip(),a["SIGNARROWDIRECTION"]))
    D["sup"]=[s for s in sup.values() if s[3]]
    for n,k in dict(shelter=["Site_Code"],busstop=["REG_ID","AT_STR","ON_STR","BSTP_MSG_TEXT"],metroent=["NAME","EXIT_TO_ST","LINE"],cabi=["NAME","CAPACITY","NUM_BIKES_AVAILABLE"],racks=["NUMBERRACKS"],meters=["METER_TYPE"]).items(): D[n]=pts(n,k)
    bl=[]
    for f in F("buslines"):
        for p in f["g"]["paths"]: bl.append((f["a"]["ROUTE"],LineString([(q[0]-OX,OY-q[1]) for q in p]).simplify(1)))
    D["buslines"]=bl
    np_=[]
    for f in F("natpark"):
        p=polyg(f["g"])
        if p is not None and p.area>60: np_.append((p,f["a"]["NAME"]))
    D["natpark"]=np_
    P=json.load(open(RAW/"osm/pois.json"))["elements"]; o=[]
    for e in P:
        t=e.get("tags",{}); g=e if "lat" in e else (e.get("geometry") or [None])[0]
        if not g: continue
        if t.get("amenity") in("bench","restaurant","cafe","bar","pub","waste_basket","post_box","ice_cream","recycling","fast_food") or t.get("highway")=="street_lamp" or t.get("tourism")=="hotel" or AREA and t.get("emergency")=="fire_hydrant":
            x,z=ll(g["lon"],g["lat"])
            if inn(x,z): o.append((x,z,t))
    if AREA and (RAW/"vec/cans.json").exists():   # the city's litter cans, for tiles added later
        o+=[(x,z,dict(amenity="waste_basket")) for x,z,_ in pts("cans",["TYPE"]) if not any(t.get("amenity")=="waste_basket" and math.hypot(a-x,b-z)<4 for a,b,t in o)]
    D["poi"]=o
    H=json.load(open(RAW/"osm/highways.json"))["elements"]; fw=[];es=[]
    for e in H:
        t=e.get("tags",{})
        if "geometry" not in e: continue
        hw=t.get("highway")
        if t.get("conveying"):
            c=[ll(q["lon"],q["lat"]) for q in (e["geometry"][0],e["geometry"][-1])]; es.append((c,t))
        elif hw in("footway","path","pedestrian") and t.get("footway") not in("crossing",) and t.get("tunnel")!="yes":
            c=[ll(q["lon"],q["lat"]) for q in e["geometry"]]
            if len(c)>1 and inn(*c[0]): fw.append(LineString(c))
    D["foot"],D["esc"]=fw,es
    B=json.load(open(RAW/"osm/buildings.json"))["elements"]; nb=[]
    for e in B:
        t=e.get("tags",{})
        if "name" in t and "geometry" in e:
            c=[ll(q["lon"],q["lat"]) for q in e["geometry"]]
            if len(c)>3 and inn(*c[0]): nb.append((t["name"],Polygon(c).buffer(0),t))
    D["named"]=nb
    pickle.dump(D,open(CACHE,"wb"),protocol=5); return D
def load(): return pickle.load(open(CACHE,"rb")) if CACHE.exists() else build()
if __name__=="__main__":
    D=build(); print({k:len(v) for k,v in D.items()}, CACHE.stat().st_size)
