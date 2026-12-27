import urllib.request,urllib.parse,json,time
from config import *
lo=to_ll.transform(E0-200,N0-200); hi=to_ll.transform(E1+200,N1+200)
BB=f"{lo[1]:.5f},{lo[0]:.5f},{hi[1]:.5f},{hi[0]:.5f}"
WIDE="38.835,-77.13,38.95,-76.95"
Q=dict(
 buildings=f'(way["building"]({BB});relation["building"]({BB});way["building:part"]({BB});relation["building:part"]({BB}););out geom;',
 highways=f'(way["highway"]({BB});way["railway"]({BB}););out geom;',
 land=f'(way["landuse"]({BB});relation["landuse"]({BB});way["leisure"]({BB});relation["leisure"]({BB});way["natural"]({BB});relation["natural"]({BB});way["amenity"~"fountain|parking|university|school"]({BB});way["barrier"]({BB});way["man_made"]({BB});way["area:highway"]({BB}););out geom;',
 pois=f'(node["shop"]({BB});node["amenity"]({BB});node["tourism"]({BB});node["historic"]({BB});node["office"]({BB});node["highway"]({BB});node["railway"]({BB});node["public_transport"]({BB});node["man_made"]({BB});way["shop"]({BB});way["amenity"~"restaurant|cafe|bar|bank|theatre|cinema|library|place_of_worship"]({BB});way["tourism"]({BB});way["historic"]({BB}););out center;',
 busroutes=f'(relation["route"="bus"]({BB});relation["route"="subway"]({BB}););out geom;',
 far=f'(way["building"]["height"]({WIDE});way["building"]["building:levels"]({WIDE});way["natural"="water"]({WIDE});relation["natural"="water"]({WIDE}););out geom;')
(RAW/"osm").mkdir(parents=True,exist_ok=True)
for k,q in Q.items():
    o=RAW/"osm"/f"{k}.json"
    if o.exists(): continue
    for ep in ["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"]*3:
        try:
            r=urllib.request.Request(ep,data=urllib.parse.urlencode({"data":"[out:json][timeout:170];"+q}).encode(),headers={"User-Agent":"city-model-builder/1.0"})
            b=urllib.request.urlopen(r,timeout=200).read(); n=len(json.loads(b)["elements"]); o.write_bytes(b); print(k,n,len(b),flush=True); break
        except Exception as e: print(k,ep,e,flush=True); time.sleep(12)
