"""Download DC GIS vector layers (outSR 26985) to raw/vec/<name>.json"""
import json,sys,time,urllib.request,urllib.parse,concurrent.futures as cf
from config import *
D="https://maps2.dcgis.dc.gov/dcgis/rest/services/"
G="DCGIS_DATA/"
L=dict(buildings=G+"Planimetrics_2023/MapServer/1",stairs=G+"Facility_and_Structure_WebMercator/MapServer/9",road=G+"Planimetrics_2023/MapServer/10",sidewalk=G+"Planimetrics_2023/MapServer/11",curb=G+"Planimetrics_2023/MapServer/3",bridge=G+"Planimetrics_2023/MapServer/2",water=G+"Planimetrics_2023/MapServer/14",grate=G+"Planimetrics_2023/MapServer/5",barrier=G+"Planimetrics_2023/MapServer/13",rec=G+"Planimetrics_2023/MapServer/8",obstructed=G+"Planimetrics_2023/MapServer/7",pool=G+"Planimetrics_2023/MapServer/12",rail=G+"Planimetrics_2023/MapServer/9",
symstreet=G+"Transportation_WebMercator/MapServer/23",evac=G+"Public_Safety_WebMercator/MapServer/8",ufa=G+"Urban_Tree_Canopy/MapServer/23",dctrees=G+"Urban_Tree_Canopy/MapServer/11",lights=G+"Transportation_Signs_Signals_Lights_WebMercator/MapServer/90",signals=G+"Transportation_Signs_Signals_Lights_WebMercator/MapServer/170",markings=G+"Transportation_Traffic_Calming_WebMercator/MapServer/96",signpts="DDOT/Signworks/MapServer/1",signsup="DDOT/Signworks/MapServer/0",shelter="DDOT/Planning/MapServer/1",busstop=G+"Transportation_Rail_Bus_WebMercator/MapServer/53",buslines=G+"Transportation_Rail_Bus_WebMercator/MapServer/59",metroent=G+"Transportation_Rail_Bus_WebMercator/MapServer/50",metrolines=G+"Transportation_Rail_Bus_WebMercator/MapServer/106",metrost=G+"Transportation_Rail_Bus_WebMercator/MapServer/52",railroads=G+"Transportation_Rail_Bus_WebMercator/MapServer/78",cabi=G+"Transportation_Bikes_Trails_WebMercator/MapServer/5",memorial=G+"Cultural_and_Society_WebMercator/MapServer/55",hist=G+"Historic_WebMercator/MapServer/10",addr=G+"Location_WebMercator/MapServer/0",natpark=G+"Recreation_WebMercator/MapServer/10",dcpark=G+"Recreation_WebMercator/MapServer/9",bikelane=G+"Transportation_Bikes_Trails_WebMercator/MapServer/2",cans=G+"Public_Service_WebMercator/MapServer/10",bumps=G+"Transportation_Traffic_Calming_WebMercator/MapServer/89",racks=G+"Transportation_Bikes_Trails_WebMercator/MapServer/168",meters=G+"Transportation_Parking_WebMercator/MapServer/76",subblock=G+"Transportation_WebMercator/MapServer/162",roof3d=G+"Facility_and_Structure_WebMercator/MapServer/13",ssl=G+"Property_and_Land_WebMercator/MapServer/40")
def g(u,p,tries=4):
    d=urllib.parse.urlencode(p).encode()
    for t in range(tries):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(u,data=d),timeout=90))
            if "error" in r: raise RuntimeError(r["error"])
            return r
        except Exception as e:
            err=e; time.sleep(2*(t+1))
    raise RuntimeError(f"{u} {err}")
def one(k):
    out=RAW/"vec"/f"{k}.json"
    if out.exists(): return k,"cached"
    try:
        m=g(D+L[k],{"f":"json"}); step=min(m.get("maxRecordCount",1000),1000)
        oid=next(f["name"] for f in m["fields"] if f["type"]=="esriFieldTypeOID")
        feats=[];off=0
        while True:
            p=dict(where="1=1",geometry=f"{E0-150},{N0-150},{E1+150},{N1+150}",geometryType="esriGeometryEnvelope",inSR=26985,outSR=26985,outFields="*",f="json",resultOffset=off,resultRecordCount=step,orderByFields=oid,geometryPrecision=3)
            if k=="roof3d": p["returnZ"]="true"; p.pop("geometryPrecision"); p.pop("outSR")
            r=g(D+L[k]+"/query",p); fs=r.get("features",[]); feats+=fs
            if not r.get("exceededTransferLimit") and len(fs)<step: break
            off+=len(fs)
            if not fs: break
        out.write_text(json.dumps(dict(sr=26985,features=[dict(a=f["attributes"],g=f.get("geometry")) for f in feats])))
        return k,len(feats)
    except Exception as e: return k,"ERR "+str(e)[:200]
if __name__=="__main__":
    (RAW/"vec").mkdir(parents=True,exist_ok=True)
    ks=sys.argv[1:] or list(L)
    with cf.ThreadPoolExecutor(8) as ex:
        for f in cf.as_completed([ex.submit(one,k) for k in ks]): print(*f.result(),flush=True)
