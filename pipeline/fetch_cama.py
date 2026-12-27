"""DC assessor building characteristics (CAMA: year built, exterior wall, roof, storeys) -> raw/cama.json {res:{SSL:{...}},com:{...}}. DC Open Data, CC BY 4.0."""
import json,concurrent.futures as cf
from config import RAW
from fetch_vec import g,D,G
B=D+G+"Property_and_Land_WebMercator/MapServer/"
def table(i,want):
    m=g(B+str(i),{"f":"json"}); names=[f["name"] for f in m["fields"]]; oid=next(f["name"] for f in m["fields"] if f["type"]=="esriFieldTypeOID"); fs=[w for w in want if w in names]; print(i,m["name"],[n for n in names])
    n=g(B+f"{i}/query",dict(where="1=1",returnCountOnly="true",f="json"))["count"]; step=min(m.get("maxRecordCount",1000),1000)
    def page(o): return [f["attributes"] for f in g(B+f"{i}/query",dict(where="1=1",outFields=",".join(fs),returnGeometry="false",f="json",resultOffset=o,resultRecordCount=step,orderByFields=oid)).get("features",[])]
    out={}
    with cf.ThreadPoolExecutor(6) as ex:
        for rows in ex.map(page,range(0,n,step)):
            for r in rows:
                s=r.pop("SSL"); r={k:v for k,v in r.items() if v not in(None,"",0)}
                if s not in out or r.get("GBA",0)>out[s].get("GBA",0): out[s]=r
    print(i,n,len(out)); return out
res=json.loads((RAW/"cama.json").read_text())["res"] if (RAW/"cama.json").exists() else table(25,["SSL","AYB","EYB","YR_RMDL","STORIES","STYLE_D","EXTWALL_D","ROOF_D","STRUCT_D","GBA","INTWALL_D"])
com=table(23,["SSL","EXTWALL_D","AYB","EYB","YR_RMDL","NUM_UNITS","STRUCT_CL_D","WALL_HGT","LIVING_GBA","GBA","CLASS_D","SECT_NUM"])
(RAW/"cama.json").write_text(json.dumps(dict(res=res,com=com)))
