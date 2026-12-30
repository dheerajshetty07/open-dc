"""Sources for the wide map (widemap.py): large features only, from Greenbelt to Ashburn. Writes raw/wide/*.json. A file that exists is not fetched again."""
import urllib.request,urllib.parse,json,time
from config import *
# every end of the six Metro lines, with room around them: x -43..22 km, z -30..19 km
X0,X1,Z0,Z1=-43000,22000,-30000,19000
C=[to_ll.transform(OX+x,OY-z) for x in(X0,X1) for z in(Z0,Z1)]
LO0,LO1,LA0,LA1=min(c[0] for c in C),max(c[0] for c in C),min(c[1] for c in C),max(c[1] for c in C)
BB=f"{LA0:.4f},{LO0:.4f},{LA1:.4f},{LO1:.4f}"
NEAR="38.77,-77.21,39.04,-76.87" # DC and its first suburbs, where smaller roads are drawn as well
# Overpass can filter ways by length, which leaves out tens of thousands of ponds and tree groups
OSM=dict(
 roads=f'(way["highway"~"^(motorway|trunk|primary|secondary)$"]({BB});way["highway"="tertiary"]({BB});way["highway"~"^(motorway|trunk)_link$"]({NEAR}););out geom qt;',
 streets=f'way["highway"~"^(residential|unclassified)$"]["name"]({NEAR});out geom qt;',
 land=f'(way["natural"="water"]({BB})(if:length()>500);relation["natural"="water"]({BB});way["leisure"~"^(park|golf_course|nature_reserve)$"]({BB})(if:length()>700);relation["leisure"~"^(park|golf_course|nature_reserve)$"]({BB});way["landuse"~"^(cemetery|forest)$"]({BB})(if:length()>900);relation["landuse"~"^(cemetery|forest)$"]({BB});way["natural"="wood"]({BB})(if:length()>1200);relation["natural"="wood"]({BB});way["aeroway"~"^(aerodrome|runway)$"]({BB})(if:length()>900);relation["aeroway"="aerodrome"]({BB}););out geom qt;',
 names=f'(node["place"~"^(city|town|village|suburb|neighbourhood|quarter)$"]["name"]({BB});way["waterway"="river"]["name"]({BB}););out geom qt;',
 metro=f'(relation["route"="subway"]({BB});node["railway"="station"]["station"="subway"]({BB}););out geom qt;')
TW="https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/"
def census(layer,out): return TW+layer+"/query?"+urllib.parse.urlencode(dict(where="STATE IN ('11','24','51')",geometry=f"{LO0},{LA0},{LO1},{LA1}",geometryType="esriGeometryEnvelope",inSR=4326,spatialRel="esriSpatialRelIntersects",outFields=out,outSR=4326,geometryPrecision=5,maxAllowableOffset=.0002,f="geojson"))
WEB=dict(
 border="https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Administrative_Other_Boundaries_WebMercator/MapServer/10/query?where=1=1&outFields=*&outSR=4326&f=geojson",
 cities=census("Places_CouSub_ConCity_SubMCD/MapServer/4","BASENAME,STATE"),
 cdps=census("Places_CouSub_ConCity_SubMCD/MapServer/5","BASENAME,STATE"),
 counties=census("State_County/MapServer/1","NAME,STATE"))
def get(url,data=None):
    with urllib.request.urlopen(urllib.request.Request(url,data=data,headers={"User-Agent":"open-dc-map/1.0 (github.com/gregmiller00/open-dc)"}),timeout=320) as r: return r.read()
def fetch():
    D=RAW/"wide"; D.mkdir(parents=True,exist_ok=True)
    for k in [*WEB,*OSM]:
        o=D/f"{k}.json"
        if o.exists(): continue
        for n in range(5):
            try:
                b=get(WEB[k]) if k in WEB else get(["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"][n%2],urllib.parse.urlencode({"data":"[out:json][timeout:300];"+OSM[k]}).encode())
                j=json.loads(b); r=j.get("elements",j.get("features"))
                if not r or "remark" in j or j.get("exceededTransferLimit") or j.get("properties",{}).get("exceededTransferLimit"): raise ValueError(j.get("remark") or j.get("error") or "incomplete answer")
                o.write_bytes(b); print(k,len(r),len(b),flush=True); break
            except Exception as e: print(k,"try",n+1,e,flush=True); time.sleep(15*2**n)
        else: raise SystemExit(f"{k}: no answer. Run again later; finished files are kept")
        if k in OSM: time.sleep(5)
if __name__=="__main__": fetch()
