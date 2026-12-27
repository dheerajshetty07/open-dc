"""Which businesses stand behind which street front. Merges Overture Maps places, OpenStreetMap and DC licence data (downloaded by stores_fetch.py into raw/places/)
into raw/stores.json (one entry per open business with a street front, used by facades.py) and raw/stores_by_street.json (listing per street and block for people).
cd pipeline && ../.venv/bin/python stores.py [--walls]     (about 1 minute; --walls re-reads the wall geometry after buildings.py has run). Method and counts: docs/STORES.md"""
import json,re,sys,time,math,collections,unicodedata
import numpy as np
from shapely import STRtree
from shapely.geometry import Point,LineString,Polygon
from rapidfuzz import fuzz
from config import RAW,OUT,OX,OY,XMIN,ZMIN,ll,loc
from dcb import read
D=RAW/"places"; WALLS=D/"walls.npz"
NOW=2026.99
KINDS="coffee food bank pharmacy bar restaurant clothes hotel office gym books market lease salon".split()
# ------------------------------------------------------------------ streets and addresses
TYPES=dict(STREET="ST",AVENUE="AVE",AV="AVE",PLACE="PL",ROAD="RD",COURT="CT",LANE="LN",DRIVE="DR",CIRCLE="CIR",SQUARE="SQ",ALLEY="ALY",TERRACE="TER",PARKWAY="PKWY",PLAZA="PLZ",BOULEVARD="BLVD",WHARF="WHARF",WAY="WAY",WALK="WALK",MEWS="MEWS",ROW="ROW",PROMENADE="PROMENADE",CRESCENT="CRES")
ABB=set(TYPES.values())|{"ST","AVE"}; QUAD=dict(NORTHWEST="NW",NORTHEAST="NE",SOUTHEAST="SE",SOUTHWEST="SW")
WORDN={w:n for n,w in enumerate("FIRST SECOND THIRD FOURTH FIFTH SIXTH SEVENTH EIGHTH NINTH TENTH ELEVENTH TWELFTH THIRTEENTH FOURTEENTH FIFTEENTH SIXTEENTH SEVENTEENTH EIGHTEENTH NINETEENTH TWENTIETH".split(),1)}
def ordn(n): return f"{n}{'TH' if 10<=n%100<=20 else {1:'ST',2:'ND',3:'RD'}.get(n%10,'TH')}"
def street(s):
    "any spelling -> (name, type or None, quadrant or None)"
    s=re.sub(r"[.,']","",(s or "").upper()); s=re.sub(r"\bN ?W\b","NW",s); s=re.sub(r"\bN ?E\b","NE",s); s=re.sub(r"\bS ?W\b","SW",s); w=[QUAD.get(x,x) for x in s.split()]; q=None
    for i,x in enumerate(w):
        if i and x in("NW","NE","SE","SW","BN"): q=None if x=="BN" else x; w=w[:i]; break
    t=None
    for i in range(len(w)-1,0,-1):
        y=TYPES.get(w[i],w[i])
        if y in ABB: t=y; w=w[:i]; break
    w=[ordn(WORDN[x]) if x in WORDN else x for x in w]
    if len(w)==1 and w[0].isdigit(): w=[ordn(int(w[0]))]
    if len(w)==1 and w[0] in("EYE",): w=["I"]
    n=" ".join(w); n={"MASS":"MASSACHUSETTS","PENN":"PENNSYLVANIA","CONN":"CONNECTICUT","MARTIN LUTHER KING":"MARTIN LUTHER KING JR","E CAPITOL":"EAST CAPITOL","N CAPITOL":"NORTH CAPITOL","S CAPITOL":"SOUTH CAPITOL","MT VERNON":"MOUNT VERNON"}.get(n,n)
    return n,t,(None if "CAPITOL" in n and "CAPITOL SQ" not in n else q)
UNIT=re.compile(r"(?:\b(?:SUITE|STE|UNIT|APT|ROOM|RM|FLOOR|FL|LEVEL|LBBY|LOBBY)\b\.?\s*#?\s*|#\s*)([A-Z]?-?\d*[A-Z]?\d*)",re.I); FLOOR=re.compile(r"\b(\d+)(?:ST|ND|RD|TH)\s+(?:FLOOR|FL)\b",re.I)
def address(s):
    "-> (number, (name,type,quad), upstairs?)"
    s=(s or "").upper().strip(); up=0; m=FLOOR.search(s)
    if m: up=int(m[1])>1; s=s[:m.start()]+" "+s[m.end():]
    m=UNIT.search(s)
    if m:
        d=re.sub(r"\D","",m[1]); up=up or (bool(d) and int(d)>=200 and int(d)<9900); s=s[:m.start()]
    s=s.split(",")[0]; m=re.match(r"^\s*(\d{1,5})\s*(?:-\s*\d+)?\s*(?:[A-H]\b(?=\s+\S+\s+\S+\s+\S))?\s*(?:1/2)?\s+(.+)$",s)
    if not m: return None,None,up
    return int(m[1]),street(m[2]),up
# ------------------------------------------------------------------ names
ALIAS=[(r"^cvs\b","CVS"),(r"^walgreens\b","Walgreens"),(r"^starbucks\b","Starbucks"),(r"^(mcdonald'?s)\b","McDonald's"),(r"^7[- ]?eleven\b","7-Eleven"),(r"^bank of america\b","Bank of America"),(r"^wells fargo\b","Wells Fargo"),(r"^(chase|jp ?morgan chase)( bank|$)","Chase"),(r"^capital one caf","Capital One Café"),(r"^capital one\b(?! arena)","Capital One"),(r"^(pnc)( bank|$)","PNC Bank"),(r"^truist\b","Truist"),(r"^td bank\b","TD Bank"),(r"^citi(bank)?\b(?! ?bike)$","Citibank"),(r"^m&t bank","M&T Bank"),(r"^eagle ?bank","EagleBank"),(r"^potbelly\b","Potbelly"),(r"^chipotle\b","Chipotle"),(r"^five guys\b","Five Guys"),(r"^subway\b(?! station)","Subway"),(r"^dunkin","Dunkin'"),(r"^sweetgreen","sweetgreen"),(r"^cava( grill| mediterranean|$)","CAVA"),(r"^whole foods","Whole Foods Market"),(r"^trader joe","Trader Joe's"),(r"^safeway\b","Safeway"),(r"^giant( food| pharmacy|$)","Giant"),(r"^harris teeter","Harris Teeter"),(r"^(the )?ups store","The UPS Store"),(r"^fedex office","FedEx Office"),(r"^fedex","FedEx Office"),(r"^t-?mobile\b","T-Mobile"),(r"^at&t\b","AT&T"),(r"^verizon\b","Verizon"),(r"^xfinity\b","Xfinity"),(r"^le pain quotidien","Le Pain Quotidien"),(r"^pret a manger|^pret$","Pret A Manger"),(r"^(gregory'?s coffee)","Gregorys Coffee"),(r"^compass coffee","Compass Coffee"),(r"^blue bottle","Blue Bottle Coffee"),(r"^peet'?s\b","Peet's Coffee"),(r"^bluestone lane","Bluestone Lane"),(r"^corner bakery","Corner Bakery"),(r"^au bon pain","Au Bon Pain"),(r"^panera","Panera Bread"),(r"^shake shack","Shake Shack"),(r"^just salad","Just Salad"),(r"^chop'?t\b","Chopt"),(r"^nando'?s","Nando's Peri-Peri"),(r"^&pizza","&pizza"),(r"^wiseguy","Wiseguy Pizza"),(r"^taylor gourmet","Taylor Gourmet"),(r"^roti\b","Roti"),(r"^south block","South Block"),(r"^jimmy john","Jimmy John's"),(r"^domino'?s","Domino's"),(r"^popeyes","Popeyes"),(r"^kfc\b","KFC"),(r"^taco bell","Taco Bell"),(r"^wendy'?s","Wendy's"),(r"^chick-?fil-?a","Chick-fil-A"),(r"^planet fitness","Planet Fitness"),(r"^orangetheory","Orangetheory"),(r"^solidcore|^\[solidcore\]","[solidcore]"),(r"^sephora\b","Sephora"),(r"^ulta\b","Ulta Beauty"),(r"^h&m\b","H&M"),(r"^zara\b","Zara"),(r"^nike\b","Nike"),(r"^apple( store|,|$| georgetown)","Apple"),(r"^target\b","Target"),(r"^warby parker","Warby Parker"),(r"^lululemon","lululemon"),(r"^nordstrom rack","Nordstrom Rack"),(r"^tj ?maxx|^t\.?j\.? ?maxx","T.J.Maxx"),(r"^marshalls","Marshalls"),(r"^gnc\b","GNC"),(r"^united states postal|^us post office|^post office|^usps\b","Post Office"),(r"^ace hardware","Ace Hardware"),(r"^petco\b","Petco"),(r"^petsmart","PetSmart"),(r"^bluemercury","bluemercury"),(r"^drybar","Drybar"),(r"^supercuts","Supercuts"),(r"^hair cuttery","Hair Cuttery"),(r"^jos\.? a\.? bank","Jos. A. Bank"),(r"^men'?s wearhouse","Men's Wearhouse"),(r"^van leeuwen","Van Leeuwen"),(r"^jeni'?s","Jeni's"),(r"^foxtrot","Foxtrot"),(r"^bridgepoint|^kaiser permanente|^gw medical|^g w medical|^capital bikeshare",None),(r"^district of columbia cvs","CVS"),(r"^united states post","Post Office"),(r"^chic?k? fil",'Chick-fil-A'),(r"^fogo de ch","Fogo de Chão"),(r"^del frisco's double","Del Frisco's"),(r"^kitchen \+ kocktails","Kitchen + Kocktails"),(r"^residence inn","Residence Inn"),(r"^ac hotel","AC Hotel"),(r"^chai?se bank","Chase"),(r"^(the )?hay-adams","The Hay-Adams")]
ALIAS=[(re.compile(a,re.I),b) for a,b in ALIAS]
LEGAL=re.compile(r"[,\s]*\b(L\.?L\.?C|INC|CORP|CORPORATION|LTD|L\.?L\.?P|P\.?L\.?L\.?C|P\.?C|D\.?D\.?S|INCORPORATED)\b\.?",re.I); PLACE=re.compile(r"\s*(?:[-–|,@•:]\s*|\(\s*)(?:(?:washington|downtown|dupont( circle)?|georgetown|logan( circle)?|adams morgan|capitol hill|navy yard|penn quarter|chinatown|gallery place|foggy bottom|west end|the wharf|wharf|union market|union station|noma|shaw|u st(reet)?|14th st(reet)?|metro center|farragut( north| west| square)?|cityvista|city vista|mt\.? vernon( square| triangle)?|city ?center( ?dc)?|eastern market|barracks row|h st(reet)?( ne)?|bloomingdale|southwest|sw waterfront|k st(reet)?|l st(reet)?|m st(reet)?|ballpark|d\.?c\.?)[\s,]*)+(?:nw|ne|se|sw)?\)?\s*$",re.I)
SMALL={"of","and","the","de","la","le","du","des","at","by","in","on","for","&","a","del","di","al","el"}; KEEP={"DC","USA","TV","BBQ","DJ","NYC","UPS","CVS","PNC","TD","AC","YMCA","YWCA","IHOP","H&M","GNC","US","II","III","IV","MLK","GW","FBI","NW","NE","SE","SW","ATM","KFC","CB2","DSW","TGI","M&T","IL","AKA","DIK","JR","LGBTQ","AMC","HSBC","BGR","SEI"}
def title(s):
    o=[]
    for i,w in enumerate(s.split()):
        if w.upper() in KEEP: o.append(w.upper()); continue
        l=w.lower()
        if i and l in SMALL: o.append(l); continue
        l=re.sub(r"(^|[-/(&\"])([a-zà-ÿ])",lambda m:m[1]+m[2].upper(),l); l=re.sub(r"^(O'|Mc|D')([a-z])",lambda m:m[1]+m[2].upper(),l); o.append(l)
    return " ".join(o)
def clean(n):
    n=re.sub(r"\s+"," ",(n or "").replace("’","'").replace("`","'").replace("™","").replace("®","").strip()); n=re.sub(r"[\u200b-\u200f\ufe0f\U0001F000-\U0001FFFF]","",n).strip()
    if not n or re.fullmatch(r"(?i)n/?a|none|tbd|null|unknown|same",n): return None
    for r,b in ALIAS:
        if r.search(n): return b
    m=re.split(r"(?i)\s+(?:d/?b/?a|t/a|trading as)\s+",n); n=m[-1]
    if "|" in n: n=n.split("|")[0].strip() or n
    n=LEGAL.sub("",n); n=re.sub(r"\s*(?:#|no\.?|store|unit|location)\s*#?\d+\s*$","",n,flags=re.I); n=re.sub(r"(?i),\s*the$","",n)
    k=PLACE.sub("",n); n=k if len(k)>=3 else n; n=re.sub(r"(?i)\s+(washington,?\s*d\.?c\.?|of washington)$","",n) if len(n)>22 else n; n=n.strip(" -–,.|&/").strip() if not n.startswith("&") else n.strip(" -–,|")
    L=[c for c in n if c.isalpha()]
    if L and (sum(c.isupper() for c in L)/len(L)>.85 and len(L)>4 or not any(c.isupper() for c in L) and len(L)>12): n=title(n)
    if not re.search(r"(?i)\b(on|of|at|the|&)( o)? (\w+ )?(street|st)\b",n):
        k=re.sub(r"(?i)\s+(\d+(st|nd|rd|th)|[A-Z]) (street|st)\.?( [ns][we])?$","",n); n=k if len(k)>=4 and not re.search(r"(?i)\b(on|at|of|the)$",k) else n
    if len(n)>28:
        for c in (" - "," – ",": "," | "," at "," (",", "," by "," & "):
            if c in n and len(n.split(c)[0])>=4: n=n.split(c)[0]; break
    if len(n)>30:
        m=re.sub(r"(?i)\s+(restaurant|bar|grill|lounge|cafe|café|and|&|salon|spa|store|shop|market|deli|gallery|kitchen)(\s+(and|&)?\s*(restaurant|bar|grill|lounge|cafe|salon|spa|store|shop|carryout|catering|liquors?|deli))*$","",n); n=m if len(m)>=5 else n
    if len(n)>26 and re.search(r"\S\s*/\s*\S",n): n=re.split(r"\s*/\s*",n)[0]
    n=re.sub(r"(?i)\s+(washington,? d\.?c\.?|dc)\s+(convention.*|navy yard.*|capitol.*|downtown.*|georgetown.*)$","",n) if len(n)>26 else n
    n=re.sub(r"(?i)\s+(of|at) george washington.*$|\s+@.*$","",n) if len(n)>22 else n
    if len(n)>30: # whole words only, no loose ends
        w=n.split(); 
        while len(" ".join(w))>30 or w[-1].lower() in SMALL|{"and","-","/","+","with","from"}: w.pop()
        n=" ".join(w)
    return n.strip(' "') or None
STOP=set("the a an of and at in dc llc inc washington restaurant restaurants cafe bar grill grille lounge kitchen store shop company co coffee house market deli hotel salon spa bank pizza pizzeria carryout northwest nw ne se sw & by st street eatery bistro pharmacy".split())
def norm(n): return " ".join(re.sub(r"[^a-z0-9& ]"," ",unicodedata.normalize("NFKD",n.lower().replace("'","")).encode("ascii","ignore").decode()).split())
def core(n): w=[x for x in norm(n).split() if x not in STOP]; return " ".join(w) or norm(n)
def same(a,b):
    "do two spellings mean the same business? (called only for records at the same place)"
    if a["nm"]==b["nm"] or a["co"]==b["co"]: return True
    x,y=a["co"],b["co"]; s,l=(x,y) if len(x)<=len(y) else (y,x)
    if len(s)>=4 and re.search(r"\b"+re.escape(s)+r"\b",l): return True
    if x.replace(" ","")==y.replace(" ",""): return True
    return fuzz.ratio(x,y)>=84 or (min(len(x.split()),len(y.split()))>=2 and fuzz.token_set_ratio(x,y)>=90)
# ------------------------------------------------------------------ categories -> kind of shop front. strict = needs a second source (often upstairs, at home or not a shop)
LEAF={}; 
def reg(kind,strict,s): 
    for x in s.split(): LEAF[x]=(KINDS.index(kind),strict)
reg("coffee",0,"coffee_shop cafe bakery bagel_shop donut_shop ice_cream_shop gelato_shop frozen_yogurt_shop dessert_shop cupcake_shop chocolatier candy_store bubble_tea_shop tea_room smoothie_juice_bar patisserie_cake_shop coffee_roastery creperie shaved_ice_shop")
reg("food",0,"casual_eatery sandwich_shop delicatessen fast_food_restaurant burger_restaurant pizza_restaurant salad_bar taco_restaurant hot_dog_restaurant poke_restaurant falafel_restaurant chicken_restaurant chicken_wings_restaurant bagel_restaurant soup_restaurant burrito_restaurant cafeteria"); reg("food",1,"food_and_drink food_service food_court kiosk")
reg("bar",0,"bar cocktail_bar wine_bar sports_bar pub irish_pub gay_bar beer_bar dive_bar speakeasy whiskey_bar lounge hookah_bar dance_club nightlife_venue brewery beer_garden distillery music_venue jazz_and_blues_venue karaoke_venue comedy_club cannabis_dispensary piano_bar"); reg("bar",1,"hotel_bar smoke_and_vape_store")
reg("bank",0,"bank_or_credit_union bank credit_union mobile_phone_store"); reg("bank",1,"telecommunications_service shipping_center car_rental shipping_or_delivery_service")
reg("pharmacy",0,"pharmacy drugstore cosmetics_and_fragrance_store beauty_supply_store"); reg("pharmacy",1,"medical_supply_store vitamin_and_supplement_store")
reg("clothes",0,"clothing_store womens_clothing_store mens_clothing_store shoe_store jewelry_store fashion_boutique fashion_accessories_store bridal_shop sportswear_store sporting_goods_store bike_store department_store furniture_store home_goods_store mattress_store art_gallery childrens_clothing_store second_hand_clothing_store lingerie_store handbag_store luggage_store discount_store toy_store hat_store denim_clothing_store designer_clothing_store kitchen_and_bath kitchen_supply_store"); reg("clothes",1,"fashion_and_apparel_store shopping second_hand_store antique_store hardware_home_and_garden_store lighting_store carpet_store t_shirt_store custom_clothing_store sewing_and_alterations fabric_store electronics_store computer_store tailor custom_t_shirt_store")
reg("hotel",0,"hotel hostel theatre_venue movie_theater museum history_museum art_museum science_museum"); reg("hotel",1,"lodging resort performing_arts_venue inn boutique_hotel")
reg("gym",0,"gym yoga_studio pilates_studio cycling_class boot_camp barre_class rock_climbing_gym"); reg("gym",1,"fitness_studio sport_or_fitness_facility dance_studio martial_arts_club boxing_gym boxing_class fitness_trainer")
reg("books",0,"bookstore gift_shop souvenir_store comic_books_store vinyl_record_store office_supply_store card_and_stationery_store used_bookstore"); reg("books",1,"flowers_and_gifts_store framing_store music_and_dvd_store arts_crafts_and_hobby_store printing_service post_office print_media toys_and_games_store camera_and_photography_store")
reg("market",0,"grocery_store convenience_store liquor_store beer_wine_spirits_store florist hardware_store pet_store tobacco_shop butcher_shop specialty_foods_store cheese_shop supermarket seafood_market organic_grocery_store wine_store cigar_shop ethnic_grocery_store"); reg("market",1,"food_and_beverage_store market pet_groomer animal_or_pet_service veterinarian home_improvement_store nursery_and_gardening_store party_supply_store")
reg("salon",0,"eyewear_store"); reg("salon",1,"hair_salon beauty_salon nail_salon barber spa day_spa massage_therapy skin_care_and_makeup waxing hair_removal tattoo_and_piercing tattoo tanning_salon personal_or_beauty_service hair_stylist medical_spa blow_dry_blow_out_service laundry_service dry_cleaning laundromat shoe_repair eye_care_clinic optometrist vision_or_eye_care_clinic wellness_service eyebrow_service eyelash_service")
def leaf(cat,tax,n):
    for x in ([tax[-1]] if tax else [])+[cat]:
        if x in LEAF: return LEAF[x]
    if (cat or "").endswith("restaurant") or cat=="restaurant" or (tax and "restaurant" in tax): return (5,0)
    if cat=="casual_eatery": return (1,0)
    if re.match(r"(?i)(the ups store|fedex office|staples)",n or ""): return (2,0)
CNAME={i:k for i,k in enumerate(KINDS)}
# ------------------------------------------------------------------ geometry: walls that face a street
def walls():
    if WALLS.exists() and "--walls" not in sys.argv: z=np.load(WALLS,allow_pickle=False); return {k:z[k] for k in z.files}
    R=[]
    for f in sorted((OUT/"bld").glob("*.bin")):
        m,b=read(f); k=b["kind"]; bid=b["bid"][:,0].astype(int); s=(k[:,0]==0)&(k[:,1]==0)&(k[:,2]==0)
        if not s.any(): continue
        n=b["nrm"][s][:,[0,2]]/127.; n/=np.maximum(np.hypot(*n.T),1e-6)[:,None]; uv=b["wuv"][s]/64.; dm=b["wdim"][s]/64.; p=b["pos"][s][:,:3]*m["scale"]+[m["x0"],m["y0"],m["z0"]]; T=np.c_[n[:,1],-n[:,0]]; o=p[:,[0,2]]-T*uv[:,:1]
        G={}
        for i,(q,d,h,ox,oz) in enumerate(zip(bid[s],dm[:,0],dm[:,1],o[:,0],o[:,1])):
            key=(q,round(d*64),round(h*64),math.floor(ox*3+.5),math.floor(oz*3+.5)); e=G.get(key); v=uv[i,1]
            if e is None: G[key]=[q,d,h,n[i,0],n[i,1],ox,oz,p[i,1]-v,v]
            else: e[8]=min(e[8],v)
        R+=[e for e in G.values() if e[8]<=1.2 and e[1]>=.9]
    R=np.array(R); r=dict(b=R[:,0].astype(np.int32),W=R[:,1],H=R[:,2],N=R[:,3:5],o=R[:,5:7],y=R[:,7])
    # the street each wall faces: first centre line hit by a ray from the middle of the wall
    L=[];LN=[]
    for f in json.load(open(RAW/"vec/subblock.json"))["features"]:
        nm=f["a"]["ROUTENAME"] or ""
        if not re.search(r" (NW|NE|SE|SW|BN)$",nm) or "TRAIL" in nm or not f.get("g"): continue
        for q in f["g"].get("paths",[]):
            if len(q)>1: L.append(LineString([(a[0]-OX,OY-a[1]) for a in q])); LN.append(nm)
    t=STRtree(L); names=sorted(set(LN)); ix={n:i for i,n in enumerate(names)}; st=np.full(len(R),-1,np.int32); T=np.c_[r["N"][:,1],-r["N"][:,0]]; mid=r["o"]+T*r["W"][:,None]/2
    for i in range(len(R)):
        a=mid[i]; best=None
        for reach,ang in((75,.8),(60,.45)):
            ray=LineString([a,a+r["N"][i]*reach])
            for j in t.query(ray,"intersects"):
                x=L[j].intersection(ray); x=x if x.geom_type=="Point" else x.representative_point(); d=math.hypot(x.x-a[0],x.y-a[1]); s=L[j].project(x); p0,p1=L[j].interpolate(max(0,s-2)),L[j].interpolate(s+2); v=np.array([p1.x-p0.x,p1.y-p0.y]); v/=max(np.hypot(*v),1e-6)
                if abs(v@T[i])>=ang and (best is None or d<best[0]): best=(d,ix[LN[j]])
            if best: break
        if best: st[i]=best[1]
    r["st"]=st; r["names"]=np.array(names); np.savez_compressed(WALLS,**r); print("walls",len(R),"with street",(st>=0).sum()); return r
def skey(nm): n,t,q=street(nm); return n,q
class City:
    def __init__(s):
        W=s.W=walls(); s.T=np.c_[W["N"][:,1],-W["N"][:,0]]; s.by=collections.defaultdict(list); s.nk=[skey(n) for n in W["names"]]
        for i,b in enumerate(W["b"]): s.by[int(b)].append(i)
        s.M={}; 
        for l in open(RAW/"bldmeta.jsonl"): m=json.loads(l); s.M[int(m["id"][1:])]=m
        F=json.load(open(RAW/"vec/buildings.json"))["features"]; s.P={}
        for i,m in s.M.items():
            r=F[i]["g"].get("rings") if i<len(F) and F[i].get("g") else None
            if r and len(max(r,key=len))>3: p=Polygon([(a[0]-OX,OY-a[1]) for a in max(r,key=len)]); s.P[i]=p if p.is_valid else p.buffer(0)
        ex=RAW/"bldextra.json"
        if ex.exists():
            for e in json.load(open(ex)):
                if e["id"] in s.M and len(e["ring"])>3: s.P[e["id"]]=Polygon(e["ring"]).buffer(0)
        s.ids=[i for i in s.P if s.M[i]["use"] not in("canopy","garage","bleacher") and s.M[i]["desc"] not in("Memorial","Fountain")]; s.tree=STRtree([s.P[i] for i in s.ids])
        s.A=[];s.mar={};s.num=collections.defaultdict(list);s.sta=collections.defaultdict(list)
        for f in json.load(open(RAW/"vec/addr.json"))["features"]:
            a=f["a"]
            if not a["ADDRESS_NUMBER"] or not f.get("g"): continue
            n,t,q=street(f'{a["STREET_NAME"]} {a["STREET_TYPE"] or ""} {a["QUADRANT"] or ""}'); x,z=loc(f["g"]["x"],f["g"]["y"]); k=len(s.A); s.A.append(dict(num=int(a["ADDRESS_NUMBER"]),st=n,t=t,q=q,x=x,z=z,b=None,mar=int(a["MAR_ID"] or 0),place=a["PLACEMENT"])); s.mar[s.A[-1]["mar"]]=k; s.num[(s.A[-1]["num"],n)].append(k); s.sta[(n,q)].append(k)
        for a in s.A: a["b"]=s.near(a["x"],a["z"],14)
    def near(s,x,z,d):
        p=Point(x,z); j=int(s.tree.nearest(p)); i=s.ids[j]; return i if s.P[i].distance(p)<=d else None
    def find(s,num,st,x=None,z=None):
        "address -> index of the official address point"
        if num is None: return None
        c=[k for k in s.num.get((num,st[0]),[]) if (not st[2] or s.A[k]["q"] in(st[2],None)) and (not st[1] or not s.A[k]["t"] or s.A[k]["t"]==st[1])]
        if not c or x is None: return c[0] if len(c)==1 else None
        k=min(c,key=lambda k:math.hypot(s.A[k]["x"]-x,s.A[k]["z"]-z)); return k if st[2] or math.hypot(s.A[k]["x"]-x,s.A[k]["z"]-z)<350 else None
    def front(s,b,key,x,z):
        "walls of building b on street key (name,quad), else the street front nearest to the point, else the main front -> (list of wall indices, street index)"
        w=s.by.get(b)
        if not w: return None,None
        g=collections.defaultdict(list)
        for i in w: g[int(s.W["st"][i])].append(i)
        if key:
            for t in g:
                if t>=0 and s.nk[t][0]==key[0] and (not key[1] or not s.nk[t][1] or s.nk[t][1]==key[1]) and sum(s.W["W"][i] for i in g[t])>=2: return g[t],t
        c=[(t,v) for t,v in g.items() if sum(s.W["W"][i] for i in v)>=2.5]
        if not c: return None,None
        t,v=min(c,key=lambda q:min(s.dist(i,x,z) for i in q[1])+(6 if q[0]<0 else 0)); return v,t
    def dist(s,i,x,z):
        o,T,W=s.W["o"][i],s.T[i],s.W["W"][i]; u=min(W,max(0,(x-o[0])*T[0]+(z-o[1])*T[1])); return math.hypot(o[0]+T[0]*u-x,o[1]+T[1]*u-z)
    def snap(s,v,x,z):
        i=min(v,key=lambda i:s.dist(i,x,z)); o,T,W=s.W["o"][i],s.T[i],s.W["W"][i]; u=min(max(W-1,W/2),max(min(1,W/2),(x-o[0])*T[0]+(z-o[1])*T[1])); return o[0]+T[0]*u,o[1]+T[1]*u,s.dist(i,x,z)
    def up(s,t,v,x,z):
        "unit vector along the wall in which house numbers grow, and a function number -> position along it"
        d=np.sum(s.T[v]*s.W["W"][v][:,None],0); d/=max(np.hypot(*d),1e-6)
        if t<0: return d,None
        n,q=s.nk[t]; A=[s.A[k] for k in (s.sta.get((n,q)) or (s.sta.get((n,"NW"),[])+s.sta.get((n,"SE"),[]) if q is None else []))]; A=[a for a in A if math.hypot(a["x"]-x,a["z"]-z)<260]
        if len(A)<3: return d,None
        p=np.array([(a["x"]-x)*d[0]+(a["z"]-z)*d[1] for a in A]); m=np.array([a["num"] for a in A],float); c=np.mean((p-p.mean())*(m-m.mean()))
        if c<0: d=-d; p=-p
        return d,(m,p)
    def numpos(s,mp,num):
        "position along the front (metres from the reference point) of a house number, from the official address points of the same block and side"
        if not mp: return None
        m,p=mp; k=(m//100==num//100)&(m%2==num%2)
        if k.sum()<2: return None
        o=np.argsort(m[k]); a,b=m[k][o],p[k][o]; u=np.unique(a); b=np.maximum.accumulate([np.median(b[a==q]) for q in u]); return float(np.interp(num,u,b))
# ------------------------------------------------------------------ shop cells, exactly as shopsOf() in src/modules/bldworker.js cuts them (used by facades.py)
class Cells:
    def __init__(s):
        W=s.W=walls(); s.T=np.c_[W["N"][:,1],-W["N"][:,0]]; s.by=collections.defaultdict(list); s.st=[str(n) for n in W["names"]]
        for i,b in enumerate(W["b"]): s.by[int(b)].append(i)
        s.M,h=read(OUT/"terrain.bin"); s.h=h["h"].ravel()
    def terr(s,x,z):
        M=s.M; fx=min(M["w"]-1.001,max(0,(x-M.get("xmin",XMIN))/M["step"])); fz=min(M["h_"]-1.001,max(0,(z-M.get("zmin",ZMIN))/M["step"])); i,j=int(fx),int(fz); u,v=fx-i,fz-j; o=j*M["w"]+i; h=s.h; w=M["w"]
        return float((h[o]*(1-u)+h[o+1]*u)*(1-v)+(h[o+w]*(1-u)+h[o+w+1]*u)*v)*M["scale"]
    def cut(s,b,r):
        "cells of building b for the 32-byte record r -> list of dict(i wall, c, x, z, cw, ok, st, big)"
        bay=max(r[17]*.05,.8); cap=r[28]*.05; g0=r[25]*.05; sb=max(1,r[26]>>3); out=[]
        for i in s.by.get(b,[]):
            Wd,H=float(s.W["W"][i]),float(s.W["H"][i]); m=min(.3,Wd*.12) if Wd<2.4 else .45; n=max(1,int((Wd-2*m)/bay+.5)); top=max(H-cap,H*.6); g=max(top,.1) if H<g0+1.2 else g0; nc=max(1,int(n/sb+.5)); cw=(Wd-2*m)/nc; o,T,N=s.W["o"][i],s.T[i],s.W["N"][i]; y=float(s.W["y"][i])
            gy=min(15,max(0,s.terr(o[0]+T[0]*Wd/2+N[0]*.3,o[1]+T[1]*Wd/2+N[1]*.3)-y))
            for c in range(nc): u=m+(c+.5)*cw; out.append(dict(i=i,c=c,x=float(o[0]+T[0]*u),z=float(o[1]+T[1]*u),cw=cw,ok=cw>1.9 and g-gy>2.2,st=int(s.W["st"][i]),H=H,nc=nc))
        return out
    @staticmethod
    def line(P,C):
        "stores at positions P (in order) to cells at positions C (sorted), order kept, least total shift -> cell index per store"
        n,m=len(P),len(C); INF=1e18; D=np.full((n+1,m+1),INF); D[0]=0; B=np.zeros((n+1,m+1),bool)
        for i in range(1,n+1):
            for j in range(i,m+1):
                a=D[i-1,j-1]+abs(P[i-1]-C[j-1])**1.5; D[i,j]=D[i,j-1]
                if a<D[i,j]: D[i,j]=a; B[i,j]=1
        o=[0]*n; j=m
        for i in range(n,0,-1):
            while not B[i,j]: j-=1
            o[i-1]=j-1; j-=1
        return o
    def place(s,L,cells):
        "stores L of one building into cells. Sets store['cell']; returns the stores that found no room"
        F=collections.defaultdict(list); left=[]
        for q in L: F[q.get("st")].append(q)
        for st,Q in F.items():
            C=[c for c in cells if c["ok"] and "q" not in c and c["st"]>=0 and s.st[c["st"]]==st] or [c for c in cells if c["ok"] and "q" not in c and min(math.hypot(c["x"]-q["x"],c["z"]-q["z"]) for q in Q)<9]
            if not C: left+=Q; continue
            if len(Q)>len(C): R=sorted(Q,key=lambda q:-q["w"]); left+=R[len(C):]; Q=R[:len(C)]
            Q=sorted(Q,key=lambda q:q["o"]); d=Q[0]["dir"]; f=lambda q:q["x"]*d[0]+q["z"]*d[1]; C=sorted(C,key=f); C=C if f(C[0])<=f(C[-1]) else C[::-1]
            for q,j in zip(Q,s.line([f(q) for q in Q],[f(c) for c in C])): q["cell"]=C[j]; C[j]["q"]=q
        return left
# ------------------------------------------------------------------ records from each source: name, kind, strict, address, point, weight, year of the data
def yr(ms): return None if not ms else 1970+ms/31556952000
def ty(s): return float(s[:4])+(float(s[5:7])-1)/12 if s and len(s)>=7 else None
def records(C):
    from facades import kindof
    R=[]; gone=[]; vac=[]
    def add(src,raw,kind,strict,num,st,x,z,w,y,**k):
        n=clean(raw)
        if not n: return
        R.append(dict(src=src,n=n,nm=norm(n),co=core(n),k=kind,strict=strict,num=num,st=st,x=x,z=z,w=w,y=y,**k))
    # OpenStreetMap: drawn by people on the street, the only source with a good position
    for e in json.load(open(D/"osm.json"))["elements"]:
        t=e["tags"]; la,lo=(e["lat"],e["lon"]) if "lat" in e else (e["center"]["lat"],e["center"]["lon"]); x,z=map(float,ll(lo,la)); y=max(ty(e["timestamp"]),ty(t.get("check_date") or t.get("survey:date") or "") or 0)
        num,st,up=address(f'{t.get("addr:housenumber","")} {t.get("addr:street","")}'); live="shop" in t or t.get("amenity") or t.get("leisure") or t.get("tourism"); nm=t.get("short_name") if len(t.get("name",""))>30 and len(t.get("short_name",""))>5 else t.get("name")
        for k in ("disused:name","was:name","old_name"):
            if t.get(k): gone.append((clean(t[k]),num,st,x,z,y,"OSM former name"))
        if t.get("shop")=="vacant" or not live:
            if t.get("shop")=="vacant" or "disused:shop" in t or t.get("disused:amenity") in("restaurant","cafe","fast_food","bar","pub","bank"): vac.append((x,z,num,st,y))
            if nm and not live: gone.append((clean(nm),num,st,x,z,y,"OSM disused"))
            continue
        if not nm or t.get("amenity") in("library","food_court") or t.get("disused")=="yes" or re.search(r"(?i)cafeteria|hospital|\bhall$|medical (center|faculty)|kaiser|stadium",nm) and "shop" not in t or t.get("shop") in("no","vacant") or t.get("amenity") in("events_venue",) and "shop" not in t or t.get("access")=="private" : continue
        lv=[int(float(q)) for q in re.findall(r"-?\d+",t.get("level") or "")]; 
        if lv and min(lv)>=1 and 0 not in lv and max(lv)>1: continue
        u=re.sub(r"\D","",t.get("addr:unit") or t.get("addr:suite") or ""); strict=int(t.get("amenity") in("dentist","clinic","veterinary","arts_centre","bureau_de_change") or t.get("shop") in("tailor","massage","travel_agency","tattoo") or bool(lv and min(lv)>=1) or (u.isdigit() and 200<=int(u)<9900 and "restaurant" not in str(t.get("amenity"))))
        cat=t.get("shop") or t.get("amenity") or t.get("leisure") or t.get("tourism")
        if t.get("tourism") in("hotel","hostel","museum") and "shop" not in t and not t.get("amenity"): k=7
        elif cat=="gallery": k=6
        else: k=kindof(nm,t)
        add("OSM",t.get("brand") if t.get("brand") and len(nm)>30 else nm,k,strict,num,st,x,z,1. if y>=2025 else .75 if y>=2023 else .5,y,cat=cat,area=e["type"]!="node",upstairs=False)
    import duckdb
    c=duckdb.connect(config={"memory_limit":"800MB","threads":"1"})
    for n,cat,tax,cf,st0,br,adr,src,lo,la in c.execute(f"select n,cat,tax,confidence,st,brand,addresses,sources,lon,lat from '{D/'overture.parquet'}'").fetchall():
        L=leaf(cat,tax,n)
        a=(adr[0]["freeform"] if adr else None); num,st,up=address(a); x,z=map(float,ll(lo,la)); s=[q for q in src if q["property"]=="" and q["dataset"]!="Overture"]; 
        if not s: continue
        y=max([ty(q["update_time"]) or 0 for q in s]); ds={q["dataset"] for q in s}
        if st0 in("permanently_closed","temporarily_closed"): gone.append((clean(n),num,st,x,z,max(ty(q["update_time"]) or 0 for q in src if q["dataset"]!="Overture"),"Overture "+st0)); continue
        if not L or not n or cat=="food_truck_stand" or re.search(r"(?i)food truck|\bcatering\b|\bATM\b|delivery only|airbnb|\bapartments?\b|condominium|parking|consult|\brealt|bridal by|mobile (bar|spa|massage)|cafeteria|library|hospital|foundation$|association$|wedding|photograph",n): continue
        first=ds&{"AllThePlaces","Uberall","PinMeTo","DAC","RenderSEO","Birdeye","OpenTravel"}; w=0; op=st0=="open"
        if first: add("AllThePlaces" if "AllThePlaces" in ds else "store locator",br or n,L[0],0,num,st,x,z,1.2,y,cat=tax[-1] if tax else cat,upstairs=up)
        if "meta" in ds: add("Meta",n,L[0],L[1],num,st,x,z,.85 if op and cf>=.9 else .6 if cf>=.77 else .25,y,cat=tax[-1] if tax else cat,upstairs=up)
        if "Foursquare" in ds: add("Foursquare",n,L[0],L[1],num,st,x,z,.5 if y>=2025 else .25,y,cat=tax[-1] if tax else cat,upstairs=up)
        if "Microsoft" in ds: add("Microsoft",n,L[0],L[1],num,st,x,z,.2,min(y,2024),cat=tax[-1] if tax else cat,upstairs=up)
        if "BrightQuery" in ds: add("BrightQuery",n,L[0],1,num,st,x,z,.25,2024,cat=tax[-1] if tax else cat,upstairs=up) # company register, no sign that a shop exists
    J=lambda n:json.load(open(D/f"dc_{n}.json"))
    def dc(src,r,name,kind,strict,w,y,adr=None,**k):
        num,st,up=address(adr or r.get("ADDRESS")); i=C.mar.get(int(float(r.get("MAR_ID") or 0)))
        if i is not None: num,st=(num or C.A[i]["num"]),(C.A[i]["st"],C.A[i]["t"],C.A[i]["q"])
        if r.get("E") is None or r["E"]=="NaN": return
        x,z=loc(float(r["E"]),float(r["N"])); add(src,name,kind,strict,num,st,x,z,w,y,mar=i,upstairs=up,**k)
    AK=dict(Restaurant=5,Tavern=4,Nightclub=4,Hotel=7); 
    for r in J("abca"):
        T=r["TYPE"] or ""; k=AK.get(T,11 if T.startswith("Retail") else 4 if T in("Multipurpose","Beer and Wine","Manufacturer") else None)
        if k is None: continue
        if r["STATUS"]=="Safekeeping": gone.append((clean(r["TRADE_NAME"]),*address(r["ADDRESS"])[:2],*loc(r["E"],r["N"]),2026.5,"alcohol licence in safekeeping")); continue
        if r["STATUS"]!="Active": continue
        dc("DC alcohol licence",r,r["TRADE_NAME"] or r["APPLICANT"],k,int(T in("Multipurpose","Manufacturer") or not r["TRADE_NAME"]),.9,yr(r["EDITED"]) or 2026,cat=T.lower())
    for r in J("abca_gone"):
        if r["TRADE_NAME"] and r["E"] is not None: gone.append((clean(r["TRADE_NAME"]),*address(r["ADDRESS"])[:2],*loc(r["E"],r["N"]),yr(r["CANCELLATION_DATE"]) or 0,"alcohol licence cancelled"))
    BK={"Restaurant":(5,0),"Delicatessen":(1,0),"Bakery":(0,0),"Grocery Store":(11,0),"Beauty Shop":(13,1),"Beauty Shop (Nails)":(13,1),"Beauty Shop (Esthetics)":(13,1),"Barber Shop":(13,1),"Massage Establishment":(13,1),"Health Spa":(9,1),"Health Spa Sales":(9,1),"Hotel":(7,0),"Inn and Motel":(7,1),"Theater (Live)":(7,1),"Movie Theater":(7,0),"Dry Cleaner":(13,1),"Pet Shop":(11,0),"Marine Food Product (Retail)":(11,1),"Bowling Alley":(4,1)}
    for r in J("bbl"):
        k,s=BK.get(r["BUSINESSACTIVITY"],(11,1)); nm=r["ENTITYTRADENAME"]; own=clean(nm or "") is None; dc("DC business licence",r,r["ENTITYNAME"] if own else nm,k,1 if own else s,.35 if own else .7,min(yr(r["LICENSESTARTDATE"]) or 2020,NOW-.1),adr=r["PREMISEADDRESS"],cat=r["BUSINESSACTIVITY"].lower(),legal=own)
    for r in J("gbl"): dc("DC general licence",r,r["ENTITYTRADENAME"] or r["ENTITYNAME"],6,1,.4,min(yr(r["LICENSESTARTDATE"]) or 2020,NOW-.1),adr=r["PREMISEADDRESS"],cat="general business",legal=True)
    for f,nk,kd,w,s in (("grocery","STORENAME",11,.9,0),("bank","NAME",2,.6,1),("pharmacy","NAME",3,.8,0),("hotel","NAME",7,.4,1),("cig","TRADE_NAME",11,.5,1)):
        for r in J(f): dc("DC "+dict(cig="cigarette licence").get(f,f+" list"),r,r[nk],kd,s,w,yr(r.get("EDITED") or r.get("GIS_LAST_MOD_DTTM") or r.get("BEGIN_RENEWAL")) or 2020,adr=r.get("ADDRESS") or r.get("FULL_ADDRESS"),cat=f)
    for r in J("cofo"):
        fl=r["FLOORS_OCCUPIED"] or ""; u=r["APPROVED_BUILDING_CODE_USE"] or ""; k=5 if "RESTAURANT" in u else 4 if re.search("BAR|TAVERN|NIGHT",u) else 6 if "RETAIL" in u else 13 if "PERSONAL" in u or "BEAUTY" in u else 9 if "GYMN" in u else None
        dc("DC certificate of occupancy",r,r["TRADING_AS"],k if k is not None else 8,1,.3 if (yr(r["ISSUE_DATE"]) or 0)<2023 else .5,yr(r["ISSUE_DATE"]),cat="occupancy")
    return R,gone,vac
# ------------------------------------------------------------------ merge, judge, place
PRI={"OSM":0,"AllThePlaces":1,"store locator":2,"DC alcohol licence":4,"Meta":3,"DC grocery list":4,"Foursquare":5,"DC pharmacy list":6,"DC bank list":6,"DC business licence":7,"DC general licence":8,"Microsoft":8,"DC certificate of occupancy":9,"BrightQuery":10}
SHUT=[ # closed although the open lists still carry them: name, house number (None = every one), where that is reported
    ("Barneys New York",None,"chain wound up in 2020 (general knowledge, no page looked up)"),("Bank of Georgetown",None,"bought by United Bank in 2016 (general knowledge, no page looked up)"),("Vapiano",None,"PoPville March 2021: gone from downtown and Chinatown"),("Compass Coffee",1401,"PoPville February 2026: 14th and I closed")]
BOTH={"District E"} # really a second business at the same spot
def main():
    t0=time.time(); C=City(); R,gone,vac=records(C); print("records",len(R),collections.Counter(r["src"] for r in R).most_common(),"closed notices",len(gone),"vacant",len(vac),round(time.time()-t0)); stat=collections.Counter()
    # building and address of every record
    for r in R:
        i=r.get("mar"); i=C.find(r["num"],r["st"],r["x"],r["z"]) if i is None and r["st"] else i; r["ai"]=i; a=C.A[i] if i is not None else None; near=C.near(r["x"],r["z"],12); r["b"]=None; r["d"]=None
        if a: r["d"]=math.hypot(a["x"]-r["x"],a["z"]-r["z"])
        if r["src"]=="OSM": r["b"]=near if near is not None else a and a["b"]
        elif a: r["b"]=a["b"] if a["b"] is not None else near
        elif r["num"] is None and r["src"]!="BrightQuery": r["b"]=near
        elif r["st"] and near is not None: r["b"]=near; r["w"]*=.7 # address unknown to the city
        if a and r["src"]=="OSM" and r["d"]>150: r["num"]=None; r["st"]=None; r["ai"]=None
    R=[r for r in R if r["b"] is not None or stat.update(["no building"])]
    R.sort(key=lambda r:(PRI.get(r["src"],8),-(r["y"] or 0),-r["w"])); G=[]; idx=collections.defaultdict(list)
    for r in R:
        cand={g for q in (("b",r["b"]),("a",r["ai"]),*[("c",int(r["x"]//40)+i,int(r["z"]//40)+j) for i in(-1,0,1) for j in(-1,0,1)]) if q[1] is not None for g in idx[q]}; best=None
        for g in cand:
            h=G[g][0]
            if not any(same(r,q) for q in (h,*G[g][1:4])): continue
            d=math.hypot(h["x"]-r["x"],h["z"]-r["z"]); sa=r["ai"] is not None and r["ai"]==h["ai"]
            if r["src"]=="OSM" and h["src"]=="OSM" and d>30 and not sa: continue
            if sa or h["b"]==r["b"] or d<45: s=(0 if sa else 1,d); best=min(best,(s,g)) if best else (s,g)
        if best: g=best[1]; G[g].append(r)
        else: g=len(G); G.append([r])
        for q in (("b",r["b"]),("a",r["ai"]),("c",int(r["x"]//40),int(r["z"]//40))): 
            if q[1] is not None: idx[q].append(g)
    # notices of closure
    gi=collections.defaultdict(list)
    for n,num,st,x,z,y,why in gone:
        if n: gi[(int(x//60),int(z//60))].append((dict(nm=norm(n),co=core(n)),num,st,x,z,y or 0,why))
    S=[]; drop=[]
    for g in G:
        h=g[0]; src={}; 
        for r in g: src[r["src"]]=max(src.get(r["src"],(0,0)),(r["w"],r["y"] or 0))
        w=sum(v[0] for v in src.values()); recent=[s for s,v in src.items() if v[1]>=2025 and s not in("BrightQuery","Microsoft") and v[0]>=.25]; strict=all(r["strict"] for r in g) or h["src"]=="OSM" and h["strict"]; cl=[]
        for i in(-1,0,1):
            for j in(-1,0,1):
                for q,num,st,x,z,y,why in gi[(int(h["x"]//60)+i,int(h["z"]//60)+j)]:
                    if same(q,h) and (math.hypot(x-h["x"],z-h["z"])<30 or (num and num==h["num"] and st and h["st"] and st[0]==h["st"][0])): cl.append((y,why))
        live=max([v[1] for s,v in src.items() if s in("OSM","Meta","AllThePlaces","store locator")] or [0])
        if cl:
            y,why=max(cl); strong=sum(s in("OSM","AllThePlaces","store locator","DC alcohol licence","Meta") and v[1]>=2025 for s,v in src.items())
            if "safekeeping" in why or "former" in why: bad=strong<1 or w<1
            else: bad=not(strong>=2 or (strong and live>=y-.1 and w>=1))
            if bad: stat["closed"]+=1; drop.append(["closed",h["n"],h["num"],h["st"],list(src),round(w,2)]); continue
        if all(s in("DC certificate of occupancy","BrightQuery","Microsoft","DC business licence","DC general licence","DC hotel list","DC cigarette licence","DC bank list") for s in src) and not any(s=="DC business licence" and not r["strict"] for r in g for s in[r["src"]]): stat["register only"]+=1; drop.append(["register only",h["n"],h["num"],h["st"],list(src),round(w,2)]); continue
        if h["src"]!="OSM" and any(r.get("upstairs") for r in g) and not any(r["k"] in(4,5) for r in g): stat["upstairs"]+=1; drop.append(["upstairs",h["n"],h["num"],h["st"],list(src),round(w,2)]); continue
        if not recent: stat["no source since 2025"]+=1; drop.append(["no source since 2025",h["n"],h["num"],h["st"],list(src),round(w,2)]); continue
        if w<(1.3 if strict else .8): stat["too weak"]+=1; drop.append(["too weak",h["n"],h["num"],h["st"],list(src),round(w,2)]); continue
        now=[s for s,v in src.items() if s in("AllThePlaces","store locator","DC alcohol licence","DC grocery list","DC pharmacy list","DC cigarette licence") or s=="OSM" and v[1]>=2023 or s in("DC business licence","DC general licence") or s in("Foursquare","DC certificate of occupancy") and v[1]>=2023]; food=any(r["k"] in(0,1,4,5) for r in g if not r.get("legal") and r["src"]!="DC certificate of occupancy"); dcside=any(r["ai"] is not None for r in g)
        if h["src"]=="OSM" and not food and any(r["src"]=="Meta" and r["w"]>=.85 for r in g): now=now or ["OSM"]
        if not now or food and dcside and not set(now)-{"Foursquare","DC certificate of occupancy","DC general licence"}: stat["one web listing only"]+=1; drop.append(["one web listing only",h["n"],h["num"],h["st"],list(src)]); continue
        nr=next((r for r in g if r["num"] is not None),h); pt=h if h["src"]=="OSM" else next((r for r in g if r["src"] in("AllThePlaces","store locator","Meta","Foursquare")),h); kd=next((r for r in g if r["k"]!=8 and not r.get("legal")),h)
        disp=h["n"] if h["src"]=="OSM" or not h.get("legal") else next((r["n"] for r in g if not r.get("legal")),h["n"])
        ai=next((r["ai"] for r in g if r["ai"] is not None),None); b=h["b"] if h["src"]=="OSM" else next((r["b"] for r in g if r["b"] is not None),None)
        S.append(dict(n=disp,nm=h["nm"],co=h["co"],k=kd["k"],cat=kd.get("cat"),num=nr["num"],st=nr["st"],x=pt["x"],z=pt["z"],b=b,ai=ai,w=round(w,2),score=len(recent),src=sorted(src,key=lambda s:PRI.get(s,8)),y=min(2026.9,round(max(v[1] for v in src.values()),1)),osm=h["src"]=="OSM",area=bool(h.get("area")),strict=bool(strict)))
    for s in S[:]:
        y=next((y for n,h,y in SHUT if s["n"].startswith(n) and h in(None,s["num"])),None)
        if y: S.remove(s); stat["known to be shut"]+=1; drop.append(["known to be shut: "+y,s["n"],s["num"],s["st"],s["src"],s["w"]])
    # one place under two names: a food or drink licence that no map or web listing knows, on the spot of a mapped place that has no licence of its own, is the same place under its company or licence name
    F=(0,1,4,5); own=("DC alcohol licence","DC business licence"); pub=[s for s in S if s["osm"] and s["k"] in F and not any(q in own for q in s["src"])]; two=[]
    for s in S:
        if s["k"] in F and all(q.startswith("DC ") for q in s["src"]) and s["n"] not in BOTH:
            for q in pub:
                e=math.hypot(q["x"]-s["x"],q["z"]-s["z"])
                if e<2 or e<20 and q["num"]==s["num"] is not None and (e<6 or q["b"]!=s["b"]): two.append(id(s)); stat["licence name of a mapped place"]+=1; drop.append(["licence name of a mapped place: "+q["n"],s["n"],s["num"],s["st"],s["src"],s["w"]]); break
    S=[s for s in S if id(s) not in two]
    print("businesses after merging",len(G),"kept",len(S),dict(stat)); stat=collections.Counter()
    # front, position, and predecessors at the same address
    byb=collections.defaultdict(list); out=[]; bare=[]
    for s in S: byb[s["b"]].append(s)
    for b,L in byb.items():
        m=C.M[b]; home=m["use"] in("rowhouse","house","apartments")
        for s in L:
            key=(C.A[s["ai"]]["st"],C.A[s["ai"]]["q"]) if s["ai"] is not None and (C.A[s["ai"]]["b"]==b or s["osm"]) else (s["st"][0],s["st"][2]) if s["st"] else None
            v,t=C.front(b,key,s["x"],s["z"])
            if not v:
                stat["no street wall"]+=1
                if s["k"]!=8: bare.append(s)
                continue
            s["match"]=bool(key and t>=0 and C.nk[t][0]==key[0]); X,Z,dd=C.snap(v,s["x"],s["z"])
            if s["osm"] and not s["area"] and dd>26 and m["area"]>3500 and s["k"] not in(7,9) and (dd>70 or not s["match"] or m["use"] in("government","museum")): stat["inside a mall or lobby"]+=1; drop.append(["inside a mall or lobby",s["n"],s["num"],s["st"],s["src"],s["w"]]); continue
            if home and s["w"]<1.3 and not s["osm"] and s["k"] not in(4,5,0,1,11): stat["home business"]+=1; drop.append(["home business",s["n"],s["num"],s["st"],s["src"],s["w"]]); continue
            if s["k"]==8: stat["office"]+=1; drop.append(["office",s["n"],s["num"],s["st"],s["src"],s["w"]]); continue
            mx,mz=float(np.mean(C.W["o"][v][:,0])),float(np.mean(C.W["o"][v][:,1])); d,mp=C.up(t,v,mx,mz); s["t"]=t; s["v"]=v; p=(X-mx)*d[0]+(Z-mz)*d[1]
            if not s["osm"] and s["num"] and len({q["num"] for q in L if q["num"]})>1:
                q=C.numpos(mp,s["num"]) 
                if q is not None: X,Z,_=C.snap(v,mx+d[0]*q,mz+d[1]*q); p=(X-mx)*d[0]+(Z-mz)*d[1]
            s.update(X=X,Z=Z,p=p,dir=d); out.append(s)
    byf=collections.defaultdict(list)
    for s in out: byf[(s["b"],s["t"])].append(s)
    keep=[]
    for (b,t),L in byf.items():
        wide=sum(C.W["W"][i] for i in L[0]["v"]); cap=max(1,int(wide//2.7)); L.sort(key=lambda s:(-(s["osm"] and s["w"]>=1),-s["w"])); K=[]
        for s in L:
            riv=[q for q in K if (q["ai"]==s["ai"] and s["ai"] is not None) or (abs(q["p"]-s["p"])<3 and wide<12)]
            if riv and not s["osm"] and s["w"]<1.5 and any(q["w"]>=1 for q in riv) and (wide<14 or any(q["k"] in(0,1,4,5) and s["k"] in(0,1,4,5) for q in riv) and s["w"]<1.2): stat["earlier tenant of the same address"]+=1; drop.append(["earlier tenant of the same address",s["n"],s["num"],s["st"],s["src"],s["w"]]); continue
            if len(K)>=cap: stat["no room on the front"]+=1; drop.append(["no room on the front",s["n"],s["num"],s["st"],s["src"],s["w"]]); continue
            K.append(s)
        K.sort(key=lambda s:((s["num"] or 0) if s["match"] and s["num"] else -1,s["p"])); nn=[s for s in K if s["match"] and s["num"]]; rest=[s for s in K if not(s["match"] and s["num"])]
        for r in rest: # without a house number: by position only
            j=next((i for i,q in enumerate(nn) if q["p"]>r["p"]),len(nn)); nn.insert(j,r)
        for i,s in enumerate(nn): s["o"]=i
        keep+=nn
    # vacant shops known to OpenStreetMap
    lease=[]
    for x,z,num,st,y in vac:
        b=C.near(x,z,10)
        if b is None or y<2024: continue
        v,t=C.front(b,(st[0],st[2]) if st else None,x,z)
        if not v: continue
        X,Z,dd=C.snap(v,x,z)
        if dd<22 and all(math.hypot(q["X"]-X,q["Z"]-Z)>5 for q in byf.get((b,t),[]) if q in keep): lease.append(dict(b=f"b{b}",x=round(X,1),z=round(Z,1),num=num,y=round(y,1)))
    print("street fronts",len(keep),"vacant",len(lease),dict(stat)); names=C.W["names"]
    J=[dict(b=f'b{s["b"]}',n=s["n"],k=s["k"],cat=s["cat"],num=s["num"],st=str(names[s["t"]]) if s["t"]>=0 else None,x=round(s["X"],1),z=round(s["Z"],1),o=s["o"],dir=[round(float(q),3) for q in s["dir"]],score=s["score"],w=s["w"],y=s["y"],src=s["src"],addr=None if s["match"] else (f'{s["num"]} {" ".join(q for q in s["st"] if q)}' if s["st"] else None)) for s in keep]
    J+=[dict(b=f'b{s["b"]}',n=s["n"],k=s["k"],cat=s["cat"],num=s["num"],st=" ".join(q for q in s["st"] if q) if s["st"] else None,x=round(s["x"],1),z=round(s["z"],1),o=0,wall=0,score=s["score"],w=s["w"],y=s["y"],src=s["src"],addr=None) for s in bare]
    (D/"dropped.json").write_text("[\n"+",\n".join(json.dumps(q,ensure_ascii=False) for q in sorted(drop,key=lambda q:(q[0],q[1])))+"\n]\n")
    J.sort(key=lambda s:(s["b"],s["st"] or "",s["o"])); (RAW/"stores.json").write_text('{"stores":[\n'+",\n".join(json.dumps(s,ensure_ascii=False,separators=(",",":")) for s in J)+'\n],\n"vacant":'+json.dumps(lease,separators=(",",":"))+"}\n")
    B=collections.defaultdict(lambda:collections.defaultdict(list))
    for s in J:
        st=s["st"] or "no named street"; B[st][f'{s["num"]//100*100} block' if s["num"] and not s["addr"] else "other"].append([s["num"],s["n"],s["cat"] or CNAME[s["k"]],s["score"],s["b"],s["src"]])
    txt=[]
    for st in sorted(B): txt.append(json.dumps(st)+":{\n"+",\n".join(f"  {json.dumps(k)}:[\n    "+",\n    ".join(json.dumps(r,ensure_ascii=False) for r in sorted(v,key=lambda r:((r[0] or 0)%2,r[0] or 0)))+"]" for k,v in sorted(B[st].items(),key=lambda q:int(q[0].split()[0]) if q[0][0].isdigit() else 1e9))+"}")
    (RAW/"stores_by_street.json").write_text("{"+",\n".join(txt)+"}\n")
    print("buildings",len({s["b"] for s in J}),"streets",len(B),"score",sorted(collections.Counter(s["score"] for s in J).items()),"kinds",collections.Counter(CNAME[s["k"]] for s in J).most_common(),"sources",collections.Counter(q for s in J for q in s["src"]).most_common(),"front matches address",sum(not s["addr"] for s in J),round(time.time()-t0),"s")
if __name__=="__main__": main()
