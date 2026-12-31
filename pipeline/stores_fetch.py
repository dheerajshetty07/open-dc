"""Download the open business data used by stores.py into raw/places/ (run once, about 2 minutes): Overture Maps places and DC Open Data licences.
cd pipeline && ../.venv/bin/python stores_fetch.py [overture | overture_arrow] [osm | osm_undated] [dc]"""
import json,sys,time,urllib.request,urllib.parse
from config import RAW,E0,E1,N0,N1,AREA
D=RAW/"places"; D.mkdir(exist_ok=True); UA="city-model-builder/1.0"; REL="2026-12-16.0"; BB=(-77.075,-76.985,38.868,38.925) if not AREA else (-77.030,-77.004,38.916,38.932)
B="https://maps2.dcgis.dc.gov/dcgis/rest/services/"; LIC="DCGIS_DATA/Business_Licensing_and_Grants_WebMercator/FeatureServer/"; GS="DCGIS_DATA/Business_Goods_and_Service_WebMercator/MapServer/"
# name: (layer, where, fields). No personal names, phone numbers or billing addresses are kept.
DC=dict(abca=(LIC+"5","1=1","LICENSE,TRADE_NAME,APPLICANT,CLASS,ADDRESS,STATUS,TYPE,SIDEWALK_CAFE,STREATERY,EXPIRATION_DATE,MAR_ID,EDITED"),abca_gone=(LIC+"42","1=1","LICENSE,TRADE_NAME,ADDRESS,TYPE,CANCELLATION_DATE,MAR_ID"),
 cofo=(LIC+"46","ISSUE_DATE > DATE '2016-01-01' AND TRADING_AS IS NOT NULL","PERMIT_NUMBER,ISSUE_DATE,ADDRESS,TRADING_AS,DESCRIPTION_OF_OCCUPANCY,FLOORS_OCCUPIED,APPROVED_BUILDING_CODE_USE,EXPIRATION_DATE,MAR_ID"),
 bbl=("FEEDS/DCRA/FeatureServer/13","LICENSESTATUS='Active' AND MAR_ID IS NOT NULL AND BUSINESSACTIVITY IN ('Restaurant','Delicatessen','Beauty Shop','Hotel','Grocery Store','Beauty Shop (Nails)','Barber Shop','Bakery','Inn and Motel','Beauty Shop (Esthetics)','Massage Establishment','Health Spa','Health Spa Sales','Theater (Live)','Movie Theater','Dry Cleaner','Pet Shop','Marine Food Product (Retail)','Cigarette Sales (Retail)','Patent Medicine','Food Products','Bowling Alley','Skating Rink','Billiard Parlor','Beauty Booth','Secondhand Dealer (Class A)','Mattress Sales')","LICENSETYPE,BUSINESSACTIVITY,LICENSESTATUS,LICENSESTARTDATE,LICENSEENDDATE,PREMISEADDRESS,ENTITYNAME,ENTITYTRADENAME,CATEGORYSERVICETYPE,MAR_ID"),
 gbl=("FEEDS/DCRA/FeatureServer/13","LICENSESTATUS='Active' AND MAR_ID IS NOT NULL AND BUSINESSACTIVITY='General Business' AND ENTITYTYPE NOT LIKE '%Individual%' AND ENTITYTYPE NOT LIKE '%Sole%'","BUSINESSACTIVITY,LICENSESTARTDATE,PREMISEADDRESS,ENTITYNAME,ENTITYTRADENAME,MAR_ID"),
 cafe=(GS+"28","1=1","ADDRESS,IDNUM,MAR_ID,EDITED"),grocery=(GS+"4","PRESENT26='Yes'","STORENAME,ADDRESS,MAR_ID,EDITED"),bank=(GS+"0","1=1","NAME,ADDRESS,MAR_ID,EDITED"),pharmacy=(GS+"9","1=1","NAME,ADDRESS,MAR_ID,GIS_LAST_MOD_DTTM"),hotel=(GS+"6","1=1","NAME,ADDRESS,MAR_ID"),cig=(GS+"32","1=1","*"))
def get(u,q):
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(B+u+"/query",data=urllib.parse.urlencode(q).encode(),headers={"User-Agent":UA}),timeout=90) as r: d=json.load(r)
            if "error" not in d: return d
            print(d["error"])
        except Exception as e: print(u,e)
        time.sleep(4*(k+1))
    raise SystemExit("failed "+u)
def dc(only=None):
    for n,(u,w,f) in DC.items():
        if only and n!=only: continue
        out=[]; off=0
        while 1:
            d=get(u,dict(where=w,outFields=f,outSR=26985,inSR=26985,geometry=f"{E0},{N0},{E1},{N1}",geometryType="esriGeometryEnvelope",spatialRel="esriSpatialRelIntersects",resultOffset=off,resultRecordCount=1000,f="json"))
            F=d.get("features",[]); out+=[dict(x["attributes"],E=(x.get("geometry") or {}).get("x"),N=(x.get("geometry") or {}).get("y")) for x in F]; off+=len(F)
            if not F or not(d.get("exceededTransferLimit") or len(F)==1000): break
            time.sleep(.4)
        (D/f"dc_{n}.json").write_text(json.dumps(out)); print(n,len(out),out[:1],flush=True); time.sleep(.6)
OSMQ='''[out:json][timeout:120][bbox:38.868,-77.075,38.925,-76.985];(nwr[shop][name];nwr[amenity~"^(restaurant|fast_food|cafe|bar|bank|pub|ice_cream|theatre|cinema|pharmacy|nightclub|post_office|dentist|clinic|library|food_court|veterinary|biergarten|bureau_de_change|car_rental|arts_centre|music_venue|events_venue)$"][name];nwr[leisure~"^(fitness_centre|sports_centre|dance|bowling_alley|amusement_arcade|escape_game)$"][name];nwr[tourism~"^(hotel|hostel|gallery|museum)$"][name];nwr[shop=vacant];nwr[~"^(disused|was|abandoned|closed):(shop|amenity)$"~"."];);out center meta;'''
def osm():
    "the same shops as raw/osm/pois.json, but with the date of the last edit"
    d=json.load(urllib.request.urlopen(urllib.request.Request("https://overpass-api.de/api/interpreter",data=urllib.parse.urlencode({"data":OSMQ}).encode(),headers={"User-Agent":UA}),timeout=180))
    for e in d["elements"]:
        for k in ("user","uid","changeset","version","nodes","members"): e.pop(k,None)
    (D/"osm.json").write_text(json.dumps(d)); print("osm",len(d["elements"]))
def osm_undated():
    "the shops of raw/<area>/osm/pois.json, for when Overpass does not answer: that file has no edit dates, so stores.py weighs them as old (.5) and never as a sign of 2025 or later"
    K={"shop","amenity","leisure","tourism","office","craft"}; o=[]
    for e in json.load(open(RAW/"osm/pois.json"))["elements"]:
        t=e.get("tags",{}); g=e if "lat" in e else e.get("center") or (e.get("geometry") or [None])[0]
        if g and K&t.keys() and ("name" in t or t.get("shop")=="vacant"): o.append(dict(type=e["type"],id=e["id"],lat=g["lat"],lon=g["lon"],tags=t,timestamp="2000-01-01T00:00:00Z"))
    (D/"osm.json").write_text(json.dumps(dict(elements=o))); print("osm without dates",len(o))
def overture_arrow():
    "the same as overture() without DuckDB's extensions"
    import duckdb,pyarrow.dataset as ds,pyarrow.compute as pc,pyarrow.fs as pf
    f=lambda k:pc.field("bbox",k); t=ds.dataset(f"overturemaps-us-west-2/release/{REL}/theme=places/type=place/",filesystem=pf.S3FileSystem(anonymous=True,region="us-west-2"),format="parquet").to_table(filter=(f("xmin")<BB[1])&(f("xmax")>BB[0])&(f("ymin")<BB[3])&(f("ymax")>BB[2])).drop(["geometry"])
    c=duckdb.connect(); c.register("t",t); c.execute(f"copy (select id,names.primary n,basic_category cat,taxonomy.hierarchy tax,taxonomy.alternates alt,confidence,operating_status st,websites,brand.names.primary brand,addresses,sources,(bbox.xmin+bbox.xmax)/2 lon,(bbox.ymin+bbox.ymax)/2 lat from t) to '{D/'overture.parquet'}'"); print("overture",t.num_rows)
def overture():
    import duckdb
    c=duckdb.connect(config={"custom_user_agent":UA}); c.execute("install httpfs; load httpfs; install spatial; load spatial; set s3_region='us-west-2'; set memory_limit='1500MB'; set threads=2")
    c.execute(f"""copy (select id,names.primary n,basic_category cat,taxonomy.hierarchy tax,taxonomy.alternates alt,confidence,operating_status st,websites,brand.names.primary brand,addresses,sources,ST_X(geometry) lon,ST_Y(geometry) lat from read_parquet('s3://overturemaps-us-west-2/release/{REL}/theme=places/type=place/*') where bbox.xmin between {BB[0]} and {BB[1]} and bbox.ymin between {BB[2]} and {BB[3]}) to '{D/'overture.parquet'}' (format parquet)""")
    print("overture",c.execute(f"select count(*) from '{D/'overture.parquet'}'").fetchone())
if __name__=="__main__":
    a=sys.argv[1:] or ["overture","osm","dc"]
    for x in a: globals()[x]()
