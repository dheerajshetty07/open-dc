"""Facade rule engine: raw/bldmeta.jsonl + raw/cama.json + OSM -> public/data/bldrec.bin (32-byte style record, roof colour, main front bearing) and bldsigns.json.
Shop names come from raw/stores.json (stores.py). Run after buildings.py, stores.py or after editing facades/*.json:  cd pipeline && ../.venv/bin/python facades.py [--roof]   (--roof resamples roof colours from the ortho)
Overrides: facades/*.json {"b123": {spec fields}} merged last. Field reference: docs/FACADES.md. Presets: facade_spec.py."""
import json,re,sys,colorsys,hashlib,datetime,collections,math
import numpy as np
from shapely.geometry import Polygon,Point
from shapely.strtree import STRtree
from config import RAW,OUT,ROOT,loc,ll,TILE,E0,N1,XMIN,ZMIN
from dcb import write
from facade_spec import P,DEFAULT,encode,rgb,MATS
def H(*k):
    return int.from_bytes(hashlib.blake2b("|".join(map(str,k)).encode(),digest_size=6).digest(),"big")/2**48
def ch(k,opts):
    "weighted choice, deterministic for key k. opts: [(value,weight)] or [value]"
    o=[(x if isinstance(x,tuple) and len(x)==2 and isinstance(x[1],(int,float)) else (x,1)) for x in opts]; t=H(*k)*sum(w for _,w in o)
    for v,w in o:
        t-=w
        if t<=0: return v
    return o[-1][0]
def hexs(c): return "#%02x%02x%02x"%tuple(max(0,min(255,int(round(v)))) for v in c)
def jit(col,k,dl=.05,dh=.008,ds=.06):
    h,l,s=colorsys.rgb_to_hls(*[v/255 for v in rgb(col)]); l+=(H(k,"l")-.5)*2*dl; h+=(H(k,"h")-.5)*2*dh; s*=1+(H(k,"s")-.5)*2*ds
    return hexs([v*255 for v in colorsys.hls_to_rgb(h%1,min(.96,max(.04,l)),min(1,max(0,s)))])
BRICK=[("#845043",6),("#8d5a4a",5),("#784438",3),("#94674f",3),("#6f4239",2),("#a37a5e",1.5),("#9c6a58",2)]
PAINT=[("#d9d2c0",5),("#e6e1d4",4),("#c7bda6",3),("#a9b3b4",2),("#8898a3",2),("#5f7280",1.5),("#c9b27e",2),("#d9c59a",2),("#7f8d78",1.5),("#4f5a58",1),("#b98370",1.5),("#9a4b3f",2),("#454a4f",1.2),("#d6b9a4",1.2),("#6d7f94",1),("#b7c0b0",1.2),("#3b4754",.6),("#c98f5e",.5)]
STONE=[("#d6ccb6",4),("#cfc3aa",3),("#ddd5c4",3),("#c9bfae",2),("#d3cbbd",2)]
PRE=[("#cbc3b4",4),("#c2b8a4",3),("#d6cfc1",3),("#b9b1a3",2),("#cdbfa6",2),("#d9d4ca",2)]
TRIMV=["#8b6a55","#d9d2c2","#efe9dc","#5a4a40","#3e4a44","#c9bda6","#7a3b33"]
def georgetown(m): return -3050<m["cx"]<-1450 and -3000<m["cz"]<-1350
def yr(m):
    c=m.get("cama") or {}
    y=c.get("AYB")
    if y and 1780<y<2027: return int(y),"cama"
    d=(m.get("hist") or {}).get("DATE_")
    if d: return (datetime.datetime(1970,1,1)+datetime.timedelta(milliseconds=d)).year,"hist"
    s=(m.get("osm") or {}).get("start_date")
    if s and re.match(r"\d{4}",str(s)): return int(str(s)[:4]),"osm"
    return None,None
def rowkey(m,y):
    h=m.get("hist") or {}
    if h.get("DATE_"): return ("p",h["DATE_"],h.get("ARCHITECT"),m.get("street"))
    return ("s",m.get("street"),(y or 0)//4,round(m["cx"]/70),round(m["cz"]/70))
def house(m,y,rk):
    bid=m["id"]; c=m.get("cama") or {}; h=m["h"]; ew=c.get("EXTWALL_D") or ""; k=("house",)+rk; y=y or 1900; gt=georgetown(m)
    if "Siding" in ew and "Brick" not in ew or ew in("Shingle","Aluminum","Hardboard"): p="house-frame"
    elif y>=1985: p="row-new"
    elif y>=1912: p=ch(k,[("row-wardman",6),("row-brick-flat",3),("row-federal",1)])
    elif gt or y<1872: p=ch(k,[("row-federal",7),("row-brick-flat",2),("row-victorian",1)])
    elif "Stone" in ew: p="row-stone"
    else: p=ch(k,[("row-victorian",6),("row-brick-flat",3),("row-stone",.5 if y>1888 else 0)])
    if p=="house-frame" and H(*k,"brick")<.15: p="row-federal"
    s=dict(preset=p); base=P[p]
    if p=="house-frame": s["wall"]=ch((bid,"fr"),PAINT)
    elif "Stucco" in ew: s["wall"]=ch((bid,"st"),PAINT[:8]); s["wallMat"]="stucco"
    elif p!="row-stone":
        s["wall"]=jit(ch(k+("br",),BRICK),k,.03)
        if H(bid,"paint")<(.42 if gt else .36 if y<1915 else .16): s["wall"]=jit(ch((bid,"pc"),PAINT),bid,.02); s["trim"]=ch((bid,"pt"),["#efeae0","#e4dfd3","#d8d1c1","#3f4244"]); s["trimMat"]="paint"
    else: s["wall"]=jit(ch(k+("st",),["#b9a88c","#a89a86","#8f8577","#c4b394","#8b5f50"]),k)
    if p=="row-victorian":
        s["window"]=ch(k+("w",),[("segmental",4),("punched",3),("arched",1.5)]); s["lintel"]={"segmental":"arch","arched":"arch","punched":ch(k+("li",),["flat","hood","keystone"])}[s["window"]]
        s.setdefault("trim",ch(k+("t",),TRIMV)); s["cornice"]=ch(k+("c",),[("bracketed",5),("corbelled",3),("dentil",2)])
        if H(*k,"q")<.18: s["beltGround"]=True
    if p=="row-brick-flat": s["cornice"]=ch(k+("c",),["corbelled","bracketed","band","dentil"]); s["lintel"]=ch(k+("li",),["flat","soldier","arch","keystone"])
    s["frame"]=ch((bid,"f"),[("white",6),("cream",2),("black",2.5),("darkgreen",.7),("charcoal",1.5),("navy",.4),("red",.3)])
    s["groundH"]=round(min(base["groundH"]*(.8+.5*H(*k,"g")),h*.16),2)
    s["glass"]="clear"; s["blinds"]=3+int(3*H(bid,"b")); s["lit"]=2+int(3*H(bid,"l")); return s
def office(m,y,bid,k):
    a=m["area"]; h=m["h"]; c=m.get("cama") or {}; ew=c.get("EXTWALL_D") or ""; rm=c.get("YR_RMDL") or 0
    if h<9 or a<260: return ch((bid,"so"),["shop-1920s","shop-modern","shop-victorian"]) if (y or 1920)<1950 or h<14 else "office-pomo"
    if y is None: y=ch((bid,"y"),[(1926,2),(1965,3),(1974,3),(1984,3),(1991,2),(2004,3),(2015,2)])
    if y<1932: return ch((bid,"p"),[("office-beauxarts",5),("apt-1920s-limestone",1.5),("office-1930s",1.5)])
    if y<1953: return ch((bid,"p"),[("office-1930s",4),("federal-stripped",1.5)])
    if y<1983 and rm>=2005 and H(bid,"re")<.55: return ch((bid,"p"),["office-glass","office-stone-glass","office-glass-fins"])
    if y<1970: return ch((bid,"p"),[("kst-ribbon",3),("kst-concrete-grid",3),("kst-piers",2),("kst-steelglass",1.6)])
    if y<1983: return ch((bid,"p"),[("kst-concrete-grid",4),("kst-ribbon",3),("kst-piers",2),("kst-steelglass",1),("office-1980s-brick",1.5)])
    if y<1998: return ch((bid,"p"),[("office-pomo",4),("office-pomo-piers",4),("office-1980s-brick",2.5),("kst-ribbon",1.2),("office-glass",.6)])
    if y<2010: return ch((bid,"p"),[("office-stone-glass",3),("office-pomo-piers",2.4),("office-glass",3),("office-glass-fins",1)])
    return ch((bid,"p"),[("office-glass",4),("office-glass-fins",3),("office-stone-glass",3)])
def apart(m,y,bid,k):
    h=m["h"]
    if y is None: y=ch((bid,"y"),[(1925,4),(1938,2),(1964,2),(2008,2),(2017,2)] if h>13 else [(1912,3),(1928,3),(1940,2)])
    if h<13.5 and y<1960: return ch((bid,"p"),[("apt-garden",4),("apt-1920s-brick",3),("row-brick-flat",1)] if y>1915 else [("apt-1920s-brick",4),("row-victorian",2)])
    if y<1930: return ch((bid,"p"),[("apt-1920s-brick",5),("apt-1920s-limestone",3),("hotel-classic",1)])
    if y<1953: return ch((bid,"p"),[("apt-artdeco",4),("apt-garden",2),("apt-1920s-brick",1.5)])
    if y<1985: return ch((bid,"p"),[("apt-1960s",4),("apt-balcony",3),("kst-ribbon",.6)])
    if y<2003: return ch((bid,"p"),[("apt-2000s-brick",4),("office-pomo",1),("apt-1960s",1)])
    return ch((bid,"p"),[("apt-2000s-brick",3.4),("apt-2010s-glass",3),("apt-2010s-panel",3)])
# shop kinds understood by the storefront shader (order of SHOP in src/core/shopart.js)
KIND={k:i for i,k in enumerate("coffee food bank pharmacy bar restaurant clothes hotel office gym books market lease salon".split())}
KTAG=dict(cafe="coffee",ice_cream="coffee",bakery="coffee",pastry="coffee",confectionery="coffee",tea="coffee",coffee="coffee",chocolate="coffee",fast_food="food",food_court="food",deli="food",catering="food",bank="bank",mobile_phone="bank",car_rental="bank",travel_agency="bank",pharmacy="pharmacy",chemist="pharmacy",cosmetics="pharmacy",perfumery="pharmacy",medical_supply="pharmacy",bar="bar",pub="bar",nightclub="bar",cannabis="bar",restaurant="restaurant",
 clothes="clothes",shoes="clothes",jewelry="clothes",boutique="clothes",tailor="clothes",bag="clothes",fashion_accessories="clothes",sports="clothes",department_store="clothes",furniture="clothes",interior_decoration="clothes",art="clothes",bed="clothes",antiques="clothes",hotel="hotel",theatre="hotel",cinema="hotel",books="books",gift="books",stationery="books",music="books",library="books",frame="books",copyshop="books",post_office="books",games="books",toys="books",newsagent="books",
 convenience="market",supermarket="market",alcohol="market",wine="market",tobacco="market",florist="market",butcher="market",greengrocer="market",pet="market",hardware="market",doityourself="market",variety_store="market",beauty="salon",hairdresser="salon",dry_cleaning="salon",laundry="salon",optician="salon",dentist="salon",clinic="salon",doctors="salon",massage="salon",tattoo="salon",veterinary="salon",fitness_centre="gym",sports_centre="gym",dance="gym")
KNAME=[(r"coffee|caf[eé]|espresso|bakery|donut|starbucks|tea\b|bagel|cream|gelato","coffee"),(r"bank|credit union|wells fargo|t-mobile|verizon|at&t|fedex","bank"),(r"cvs|walgreen|pharmacy|sephora","pharmacy"),(r"fitness|gym|yoga|cycle|pilates|barre","gym"),(r"\bbar\b|pub\b|tavern|saloon|taproom|brew","bar"),(r"potbelly|chipotle|sweetgreen|cava|mcdonald|subway|burger|pizza|taco|sandwich|salad|deli|panera|shake shack|five guys|chop","food"),(r"grill|restaurant|kitchen|bistro|steak|sushi|thai|ramen|trattoria|osteria|house","restaurant"),(r"book|gift|cards|library|post office","books"),(r"market|7-eleven|grocery|liquor|wine|trader joe|whole foods|safeway","market"),(r"salon|barber|spa|nails|clean|optical|dental","salon"),(r"hotel|theat|inn\b","hotel")]
KNAME=[(re.compile(r,re.I),KIND[k]) for r,k in KNAME]
def kindof(nm,t=None):
    t=t or {}
    for k in ("shop","amenity","leisure"):
        if t.get(k) in KTAG: return KIND[KTAG[t[k]]]
    for r,k in KNAME:
        if r.search(nm): return k
    return KIND["clothes"] if t.get("shop") else KIND["restaurant"]
# Real buildings recognised by name (first match wins). Anything better goes in facades/*.json by id.
NAMED=[(r"Robert C\.? Weaver|Housing and Urban",dict(preset="federal-brutalist",wall="#b7ad9c",bay=3.05,winW=.62,winH=.62,recess=.9)),
(r"Forrestal|Department of Energy",dict(preset="federal-brutalist",wall="#c6bdac",bay=3.2,winW=.7,winH=.55,ground="colonnade",groundH=8)),
(r"J\.? Edgar Hoover",dict(preset="federal-brutalist",wall="#b7a88e",bay=3.6,winW=.72,winH=.5,recess=1.1,groundH=6)),
(r"L'Enfant Plaza",dict(preset="federal-brutalist",wall="#bfb4a2",bay=3.0,winW=.68,winH=.62,recess=.7)),
(r"Hubert H",dict(preset="federal-brutalist",wall="#bdb3a3",bay=3.4,recess=.9)),(r"Orville Wright|Wilbur Wright",dict(preset="kst-piers",wall="#d8d1c3",use="office",ground="colonnade")),
(r"Internal Revenue|Herbert C\.? Hoover|Commerce|Department of Justice|Robert F\.? Kennedy|William Jefferson Clinton|Environmental Protection|Mellon Auditorium|Ariel Rios|Federal Trade|Customs",dict(preset="federal-classical",frame="darkgreen")),
(r"Ronald Reagan Building",dict(preset="federal-classical",frame="aluminum",glass="green",bay=4.4)),
(r"South Building|Cotton Annex",dict(preset="federal-classical",wall="#c9b48f",wallMat="brick",trim="#d9cfba")),(r"Jamie L\. Whitten|Agriculture",dict(preset="federal-classical",wall="#e6e2d8",wallMat="marble",trim="#e9e5dc",trimMat="marble")),
(r"Harry S\.? Truman|Department of State",dict(preset="federal-stripped",bay=3.2,winW=.4)),(r"Stewart Lee Udall|Department of the Interior|Main Interior|Wilbur J\. Cohen|Mary E\. Switzer|General Services|Federal Reserve|Eccles",dict(preset="federal-stripped")),
(r"Theodore Roosevelt|Office of Personnel",dict(preset="kst-concrete-grid",wall="#cfc7b8",ground="colonnade")),(r"National Geographic",dict(preset="kst-piers",wall="#e2ded4",wallMat="marble")),
(r"World Bank",dict(preset="office-glass",wall="#d6d3cb",spandrel="#c9c8c2",spandrelMat="panel",glass="bluegreen")),(r"International Monetary",dict(preset="kst-ribbon",wall="#d9d2c4",glass="grey")),
(r"Willard",dict(preset="hotel-classic",wall="#d9cfba",wallMat="limestone",window="punched",lintel="surround")),(r"Mayflower",dict(preset="hotel-classic",wall="#b79274",base="#d8cfbb")),(r"Hay-Adams",dict(preset="hotel-classic",wall="#d6cbb4",wallMat="limestone",lintel="surround",topFloors=1)),
(r"Watergate",dict(preset="apt-balcony",wall="#d5cbb9",bay=4.6,ground="lobby")),(r"Washington Hilton",dict(preset="kst-concrete-grid",wall="#d8d2c5",use="home")),
(r"Folger Shakespeare",dict(preset="federal-stripped",wall="#e6e3da",wallMat="marble",trim="#e6e3da",trimMat="marble")),(r"Hart Senate",dict(preset="kst-concrete-grid",wall="#e2ddd2",wallMat="marble",bay=4.2,groundH=6)),
(r"(Russell|Dirksen) Senate|(Rayburn|Longworth|Cannon) House",dict(preset="federal-classical",wall="#e4dfd3",wallMat="marble",trim="#e8e4da",trimMat="marble",cornice="balustrade")),
(r"Marriott Marquis",dict(preset="hotel-modern",wall="#c9b79c",glass="bluegreen")),(r"Walter E\. Washington Convention",dict(preset="office-stone-glass",wall="#cfc2aa",groundH=7,floor=6)),
(r"National Building Museum|Pension Building",dict(preset="school-brick",wall="#8f4d3e",trim="#a05c48",trimMat="brick",window="punched",lintel="hood",cornice="dentil",quoins=False,floor=6.5)),
(r"Union Market",dict(preset="shop-modern",wall="#e2ddd2",wallMat="paint")),(r"Martin Luther King Jr\.? Memorial Library",dict(preset="kst-steelglass",wall="#23211f",glass="grey",spandrel="#1e1d1c",ground="colonnade")),
(r"Capital One Arena",dict(preset="office-glass",wall="#c8bca6",glass="grey",groundH=7,bay=5,ground="retail")),(r"Watergate Hotel",dict(preset="apt-balcony")),(r"Kennedy Center",dict(preset="institution-modern",wall="#e8e4db",wallMat="marble"))]
NAMED=[(re.compile(r,re.I),s) for r,s in NAMED]
# filed as government, school or church, but with real shops on the street
FRONTS={"b11777","b21933","b20066","b1819","b17319","b3273","b27163","b13480"}
def spec(m):
    bid=m["id"]; y,ys=yr(m); u=m["use"]; h=m["h"]; a=m["area"]; o=m.get("osm") or {}; nm=o.get("name") or ""; rk=rowkey(m,y); c=m.get("cama") or {}
    if m["desc"] in("Memorial","Fountain"): return dict(preset="blank-stone",wall="#cfcac0",wallMat="granite",groundH=.4,corniceH=.3,beltGround=False,cornice="none"),y
    if u in("canopy","bleacher"): return dict(preset="garage",wall="#6b6e70",wallMat="metal",trim="#5d6063",trimMat="metal",ground="plain",window="none",rearBrick=False),y
    for r,s in NAMED:
        if nm and r.search(nm): return dict(s),y
    if u in("rowhouse","house"):
        if h>15.5 and a>400: s=dict(preset=apart(m,y,bid,rk))
        else: return house(m,y,rk),y
    elif u=="garage": s=dict(preset="garage",wall=ch((bid,"g"),["#87604f","#a89d8c","#8a8378","#7b5548","#c5bcab"]))
    elif u=="apartments": s=dict(preset=apart(m,y,bid,rk))
    elif u=="retail":
        s=dict(preset=ch(rk+("sh",),[("shop-victorian",5),("shop-1920s",3),("shop-modern",1)] if (y or 1905)<1940 else ["shop-modern","shop-1920s"]) if h<17 else office(m,y,bid,rk))
        if s["preset"]=="shop-victorian": s.update(window=ch(rk+("w",),["segmental","punched","arched"]),wall=jit(ch((bid,"pc"),PAINT) if H(bid,"pp")<.45 else ch((bid,"b"),BRICK),bid),base=ch((bid,"sb"),["#2d2f31","#1f3a30","#5a2326","#23324a","#e0d9c9","#6b5a48","#3a3230"]),awning=ch((bid,"aw"),[("none",4),"green","burgundy","navy","black","cream","red","grey"]))
        if s["preset"]=="shop-1920s": s.update(wall=jit(ch((bid,"b"),BRICK+STONE),bid),awning=ch((bid,"aw"),[("none",4),"green","burgundy","navy","black","cream"]))
    elif u=="office": s=dict(preset=office(m,y,bid,rk))
    elif u=="hotel": s=dict(preset="hotel-classic" if (y or 1970)<1945 else ch((bid,"h"),[("hotel-modern",3),("kst-concrete-grid",1),("apt-2010s-glass",1 if (y or 0)>2005 else 0)]))
    elif u=="government": s=dict(preset=("federal-classical" if (y or 1932)<1936 else "federal-stripped" if (y or 1932)<1956 else "federal-brutalist" if (y or 1932)<1982 else "office-pomo-piers") if a>900 else ch((bid,"g"),["school-brick","office-1930s","shop-1920s"]))
    elif u=="embassy": s=dict(preset="embassy-mansion" if (y or 1912)<1945 else ch((bid,"e"),["institution-modern","row-new","office-stone-glass"])) if a>140 else house(m,y,rk)
    elif u=="church": s=dict(preset="church",wall=jit(ch((bid,"c"),["#8f8574","#7f7a70","#845043","#a39884","#8a5a4b","#c9bfab"]),bid)); s["wallMat"]="brick" if s["wall"][1]=="8" and int(s["wall"][3:5],16)<100 else "granite"
    elif u=="school": s=dict(preset="school-brick" if (y or 1920)<1950 else ch((bid,"s"),["institution-modern","office-1980s-brick","kst-concrete-grid","office-stone-glass"])) if h<20 else dict(preset=office(m,y,bid,rk))
    elif u=="museum": s=dict(preset="federal-classical" if (y or 1930)<1945 else "blank-stone")
    elif u=="industrial": s=dict(preset="warehouse" if h>5 else "garage")
    elif u=="parking": s=dict(preset="parking")
    else: s=dict(preset="garage" if a<80 or h<4.5 else "shop-modern" if h<9 else office(m,y,bid,rk))
    p=s["preset"]; b=P[p]; wm=b.get("wallMat"); k=(bid,"var")
    if "wall" not in s and p!="garage":
        if wm=="brick": s["wall"]=jit(ch(k,BRICK) if H(bid,"own")<.6 else b["wall"],bid,.035)
        elif wm=="limestone": s["wall"]=jit(ch(k,STONE),bid,.02)
        elif wm in("precast","concrete"): s["wall"]=jit(ch(k,PRE),bid,.03); s["trim"]=s["wall"] if b.get("trim")==b.get("wall") else b["trim"]
        elif wm in("metal","panel"): s["wall"]=jit(b["wall"],bid,.05)
    # small, believable changes in rhythm
    if b.get("window") not in("none",): s["bay"]=round(b.get("bay",3.2)*(.9+.24*H(bid,"bay")),2)
    if b.get("window") in("punched","paired","grid","piers"): s["winW"]=round(min(.9,b.get("winW",.45)*(.92+.2*H(bid,"ww"))),3)
    if b.get("glass","clear")!="clear": s["glass"]=ch((bid,"gl"),{"office-glass":["bluegreen","blue","green","grey","mirror"],"office-glass-fins":["blue","bluegreen","clear","grey"],"office-stone-glass":["bluegreen","grey","green"],"kst-steelglass":["bronze","dark","grey"]}.get(p,[b["glass"],b["glass"],"grey","bronze"]))
    g=b.get("ground")
    if u in("office","hotel","government") and g=="retail" and m.get("nshops",0)==0 and H(bid,"lob")<.85: s["ground"]="lobby" # nobody is known to trade here
    if g in("lobby","plain","colonnade") and m.get("nshops",0)>=(2 if u in("church","school","museum","embassy") else 1) and u!="government": s["ground"]="retail"
    if "awning" not in s and s.get("ground",g)=="retail" and H(bid,"awn")<.3: s["awning"]=ch((bid,"awc"),["green","burgundy","navy","black","cream","grey","red"])
    s["lit"]=max(0,min(7,b.get("lit",3)+int(3*H(bid,"lit"))-1)); s["blinds"]=max(0,min(7,b.get("blinds",2)+int(3*H(bid,"bl"))-1))
    return s,y
def fitted(s,m):
    "expand the preset and fit whole storeys to the measured height"
    f={**DEFAULT,**P[s["preset"]],**{k:v for k,v in s.items() if v is not None}} if s.get("preset") else {**DEFAULT,**s}
    h=max(2.5,m["h"]); fl=f["floor"]; G=m.get("g") or [0,0,0]; rise=max(0,min(G[1]-m["base"],h*.35)) # the base is the lowest corner: lift the ground storey to the mean ground level
    h-=rise
    if "floor" in s and "_ov" in s: f["groundH"]=round(min(12.7,f["groundH"]+rise),2)
    else:
        cap=f["corniceH"]; g=f["groundH"]
        if h<9: cap=min(cap,h*.11)
        if f["ground"]=="rowhouse": g=min(g,h*.17); n=max(1,round((h-g-cap)/fl)); st=m.get("lv") or 0
        else:
            if h<g+cap+1.6: g=max(2.2,h-cap)
            n=round((h-g-cap)/fl); st=(m.get("lv") or 0)-1
        if st>0 and 2.5<=(h-g-cap)/st<=6.2 and abs(st-n)<=max(2,n*.3): n=st
        if n>0:
            v=(h-g-cap)/n
            if not 2.5<=v<=6.3: n=max(1,round((h-g-cap)/3.4)); v=(h-g-cap)/n
            fl=v
        f.update(corniceH=round(cap,2),groundH=round(min(12.7,g+rise),2),floor=round(max(2.3,min(6.3,fl)),3))
    f.pop("_ov",None); return f
def roofs(B,ids):
    import rasterio; from rasterio import features; from rasterio.windows import Window
    out=np.zeros((ids,3),np.uint8); D=rasterio.open(RAW/"ras/ortho.tif"); inv=~D.transform; by=collections.defaultdict(list)
    for i,g in B:
        c=g.centroid; by[(int(c.x//512),int(c.y//512))].append((i,g))
    fx0,fy0,fx1,fy1=D.bounds
    for (tx,ty),L in by.items():
        L=[(i,g) for i,g in L if fx0+2<g.bounds[0] and g.bounds[2]<fx1-2 and fy0+2<g.bounds[1] and g.bounds[3]<fy1-2]
        if not L: continue
        x0,y0,x1,y1=min(g.bounds[0] for _,g in L),min(g.bounds[1] for _,g in L),max(g.bounds[2] for _,g in L),max(g.bounds[3] for _,g in L)
        c0,r0=inv*(x0,y1); c1,r1=inv*(x1,y0); w=Window(max(0,int(c0)),max(0,int(r0)),int(c1-c0)+2,int(r1-r0)+2).intersection(Window(0,0,D.width,D.height)); im=D.read((1,2,3),window=w); T=D.window_transform(w)
        lab=features.rasterize([(g.buffer(-.8) if not g.buffer(-.8).is_empty else g,k+1) for k,(i,g) in enumerate(L)],out_shape=im.shape[1:],transform=T,dtype="int32").ravel(); o=np.argsort(lab,kind="stable"); s=lab[o]; px=im.reshape(3,-1)[:,o]
        for k,(i,g) in enumerate(L):
            a,b=np.searchsorted(s,[k+1,k+2]); 
            if b-a<3: out[i]=(120,117,112); continue
            q=px[:,a:b].astype(float); l=q.sum(0); q=q[:,l>=np.percentile(l,45)]; q=q[:,np.argsort(q.sum(0))[:max(2,int(q.shape[1]*.8))]]; out[i]=np.clip(np.median(q,1),0,255)
    np.save(RAW/"roofrgb.npy",out); return out
def main():
    M=[json.loads(l) for l in open(RAW/"bldmeta.jsonl")]; feats=json.load(open(RAW/"vec/buildings.json"))["features"]; n=max(len(feats),max(int(m["id"][1:]) for m in M)+1)
    pol={}; 
    for i,f in enumerate(feats):
        r=f["g"] and f["g"].get("rings")
        if r: p=Polygon(max(r,key=lambda q:abs(Polygon(q).area) if len(q)>3 else 0)); pol[i]=p if p.is_valid else p.buffer(0)
    if "--roof" in sys.argv or not (RAW/"roofrgb.npy").exists(): roofs([(i,p) for i,p in pol.items() if p.geom_type=="Polygon"],n)
    RC=np.load(RAW/"roofrgb.npy")
    if len(RC)<n: RC=np.vstack([RC,np.full((n-len(RC),3),140,np.uint8)])
    # assessor records through the tax lot under each building
    C=json.load(open(RAW/"cama.json")); lots=[(f["a"]["SSL"],Polygon(max(f["g"]["rings"],key=len))) for f in json.load(open(RAW/"vec/ssl.json"))["features"] if f.get("g") and f["g"].get("rings")]; lt=STRtree([p for _,p in lots])
    from config import OX,OY
    ids=[int(m["id"][1:]) for m in M]; pts=[pol[i].representative_point() if i in pol else Point(0,0) for i in ids]; q=lt.query(pts,predicate="within"); hit=0; tax={}
    for a,b in zip(*q): tax.setdefault(int(a),lots[int(b)][0])
    for k,m in enumerate(M):
        s=tax.get(k)
        if s:
            m["cama"]=C["res"].get(s) or C["com"].get(s); hit+=bool(m["cama"])
        lv=(m.get("osm") or {}).get("building:levels"); 
        try: m["lv"]=int(float(lv)) if lv else m.get("storeys")
        except ValueError: m["lv"]=m.get("storeys")
    # open businesses with a street front, from raw/stores.json (written by stores.py: sources, dates and scores there; docs/STORES.md)
    from stores import Cells
    try: from brands import brand_of
    except Exception as e: print("no brands:",e); brand_of=lambda n,k:None
    S=json.load(open(RAW/"stores.json"))["stores"]; KI={m["id"]:k for k,m in enumerate(M)}; shops=collections.defaultdict(list); hotels={}; every=collections.defaultdict(list); CE=Cells(); sst=collections.Counter()
    for q in S:
        k=KI.get(q["b"]); every[q["b"]].append(q)
        if k is None or q.get("wall")==0 or M[k]["use"] in("canopy","garage"): sst["no street wall"]+=1; continue
        shops[k].append(q)
    for k,v in shops.items():
        M[k]["nshops"]=sum(q["k"]!=KIND["hotel"] for q in v); h=[q for q in v if q["k"]==KIND["hotel"]]
        if h: hotels[k]=max(h,key=lambda q:q["w"])["n"]
    OV={}
    for f in sorted((ROOT/"facades").glob("*.json")):
        for b,s in json.loads(f.read_text()).items(): OV.setdefault(b,{}).update(s)
    rec=np.zeros((n,32),np.uint8); roof=np.zeros((n,4),np.uint8); ent=np.zeros(n,np.uint8); signs={}; use=collections.Counter(); bad=0; default=encode(P["shop-modern"]); rec[:]=default; own=[] # records of single walls ("fronts" of a spec), appended after those of the buildings
    BIG={"office","hotel","government","embassy","museum","school","church","apartments"}
    for k,m in enumerate(M):
        i=ids[k]; s,y=spec(m)
        if m.get("nshops",0) and m["h"]<20.5 and P[s["preset"]].get("ground")=="rowhouse" and "ground" not in s:
            s={"preset":ch((m["id"],"sv"),[("shop-victorian",4),("shop-1920s",1)]),"wall":s.get("wall",BRICK[0][0]),"wallMat":s.get("wallMat","brick"),"base":ch((m["id"],"sb"),["#2d2f31","#1f3a30","#5a2326","#23324a","#e0d9c9","#6b5a48","#3a3230"]),"frame":s.get("frame","white"),"awning":ch((m["id"],"aw"),[("none",3),"green","burgundy","navy","black","cream","red"])}
            if s["preset"]=="shop-1920s": s["bay"]=2.6
        if s.get("ground",P[s["preset"]].get("ground"))!="retail" and m.get("nshops",0) and (m["id"] in FRONTS or m["use"] in("hotel","office","apartments","retail","other") and (m["nshops"]>1 or max(q["score"] for q in shops[k])>=3)): s["ground"]="retail"
        ov=OV.get(m["id"])
        if ov:
            if "preset" in ov: s={}
            s={**s,**ov}; 
            if "floor" in ov or "floors" in ov: s["_ov"]=1
            fl=s.pop("floors",None)
            if fl:
                b={**DEFAULT,**P.get(s.get("preset"),{}),**s}; g,cp=b["groundH"],b["corniceH"]; nn=fl if b["ground"]=="rowhouse" else fl-1; s["floor"]=round((m["h"]-max(0,min((m.get("g") or [0,m["base"]])[1]-m["base"],m["h"]*.35))-g-cp)/max(1,nn),3)
        fronts=s.pop("fronts",[]); wl=[]
        try:
            f=fitted(s,m); rec[i]=encode(f,i*37)
            for w in fronts: o={**P[w["preset"]],**{a:v for a,v in w.items() if a!="at"}}; wl.append([*w["at"],len(rec)+len(own)]); own.append(encode(o,i*37))
            if f["ground"]=="retail" and k in shops and "shops" not in (ov or {}):
                by=collections.Counter(q["st"] for q in shops[k])
                while f["shopBays"]>1:
                    n=collections.Counter(CE.st[c["st"]] for c in CE.cut(i,rec[i]) if c["ok"] and c["st"]>=0)
                    if all(n[t]>=v or not n[t] for t,v in by.items()) or f["bay"]*(f["shopBays"]-1)<2.6: break
                    f["shopBays"]-=1; rec[i]=encode(f,i*37)
        except Exception as e:
            bad+=1; print("bad spec",m["id"],e); 
            continue
        use[s.get("preset")]+=1
        c=RC[i].astype(float); gm=c.mean(); c=gm+(c-gm)*.85; c=np.clip(c*.88+4,38,205); rt=(m.get("cama") or {}).get("ROOF_D") or ""
        roof[i]=(*c.astype(np.uint8),11 if rt.startswith("Metal") else 24 if "Tile" in rt else 10)
        if ov and ov.get("roof"): roof[i,:3]=rgb(ov["roof"])
        if ov and ov.get("roofMat"): roof[i,3]=MATS[ov["roofMat"]]
        br=(ov or {}).get("entrance",m.get("bearing")); ent[i]=0 if br is None else 1+int(round((br%360)/2))%180
        nm=s.get("name") or ((m.get("osm") or {}).get("name") if m["use"] in BIG and m["area"]>250 else None); sg={}
        if nm and not re.match(r"^[\d\s\-–]+$",nm): sg["n"]=nm[:44]
        if not nm and k in hotels and f["ground"]!="retail": sg["n"]=hotels[k][:44]
        if f["ground"]=="retail":
            sh=[]; cells=CE.cut(i,rec[i])
            if "shops" in (ov or {}): # written by hand: these names and no others, at the place stores.json knows, else left to right along the main front
                left=[]
                for x in ov["shops"]:
                    x=(list(x) if isinstance(x,list) else [x])+[None,None]; e=next((q for q in every[m["id"]] if q["n"].lower()==x[0].lower() or q["n"].lower() in x[0].lower() or x[0].lower() in q["n"].lower()),None)
                    e=None if e is None or e.get("wall")==0 else e; c=dict(n=x[0],k=e["k"] if e else kindof(x[0]),x=x[1] if x[1] is not None else e and e["x"],z=x[2] if x[1] is not None else e and e["z"]); left.append(c)
                for c in left:
                    fr=[q for q in cells if q["ok"] and "q" not in q]
                    if c["x"] is not None and fr: q=min(fr,key=lambda q:math.hypot(q["x"]-c["x"],q["z"]-c["z"])); q["q"]=c; c["cell"]=q
                br=(ov or {}).get("entrance",m.get("bearing")) or 0; todo=[c for c in left if "cell" not in c]; fr=[q for q in cells if q["ok"] and "q" not in q]
                if todo and fr:
                    fc=lambda q:CE.W["N"][q["i"]]@np.array([math.sin(math.radians(br)),-math.cos(math.radians(br))]); top=max(map(fc,fr)); T=CE.T[next(q["i"] for q in fr if fc(q)==top)]; fr=sorted([q for q in fr if fc(q)>top-.1],key=lambda q:q["x"]*T[0]+q["z"]*T[1])+sorted([q for q in fr if fc(q)<=top-.1],key=lambda q:-fc(q)); n0=sum(fc(q)>top-.1 for q in fr); n1=min(len(todo),n0)
                    for j,c in enumerate(todo): t=int((j+.5)*n0/n1) if j<n1 else n0+j-n1; c.update(cell=fr[t]) if t<len(fr) else None
                sh=[c for c in left if "cell" in c]; sst["by hand"]+=len(sh)
            elif k in shops:
                lost=CE.place(shops[k],cells); sst["no room"]+=len(lost); sh=[q for q in shops[k] if "cell" in q]; sst["placed"]+=len(sh)
            if sh: sg["s"]=[[q["n"][:34],round(q["cell"]["x"],1),round(q["cell"]["z"],1),q["k"]]+([z] if (z:=brand_of(q["n"],q["k"])) and not z.startswith("i:") else []) for q in sh][:40]
        elif k in shops: sst["ground floor is "+f["ground"]]+=len(shops[k])
        if wl: sg["w"]=wl
        if sg: signs[m["id"]]=sg
    assert len(own)<=16,"at most 16 fronts: the shader has 16 numbers for them"
    if own: rec=np.vstack([rec,np.array(own,np.uint8)])
    write(OUT/"bldrec.bin",dict(n=n,own=len(own)),dict(rec=rec.reshape(-1,4),roof=roof,ent=ent)); (OUT/"bldsigns.json").write_text(json.dumps(signs,ensure_ascii=False,separators=(",",":")))
    print("buildings",len(M),"assessor",hit,"overrides",len(OV),"bad",bad,"signs",len(signs),"shops",len(S),dict(sst)); print(use.most_common(60)); print((OUT/"bldrec.bin").stat().st_size,(OUT/"bldsigns.json").stat().st_size)
if __name__=="__main__": main()
