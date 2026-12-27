"""Street signs and street names: the city's sign inventory -> public/data/signs/<i>_<j>.bin (own layer, src/modules/signs.js).
run: .venv/bin/python pipeline/signs.py [i_j ...]        all tiles about 2 min. Run after props.py: it hangs signs on the lamp and signal poles that props/*.bin holds.
     .venv/bin/python pipeline/signs.py --strip          takes the old sign, blade and post records out of props/*.bin (props.py does the same through keep())
     .venv/bin/python pipeline/signs.py --at x z [r]     lists what stands round a point, for checking
Sources: DDOT sign points (code, text, arrow, zone, up to four time bands, order on the post, 0 = top) and supports (kind of post, street, side), address points for block numbers, honorary street names, evacuation routes.
Nothing is made up: a plate whose hours are not in the inventory shows none. Rules that are ours and not the city's are marked RULE."""
import sys,json,re,math,collections,pickle
import numpy as np, dcb
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
from config import *
import props_load
KIND=json.load(open(ROOT/"src/models/signs/kinds.json")); FONT=json.load(open(ROOT/"src/models/signs/font.json"))
GONE={"sign","blade","post"}; IN=.0254; CACHE=RAW/"signs_cache.pkl"
def keep(rows,names): return [r for r in rows if names[int(r[0])] not in GONE] # hook for props.py: this file draws them now
# ---------- the words on a plate
def clock(n):
    m=(240+(n-1)*15)%1440; h,q=divmod(m,60); return f"{h%12 or 12}{':%02d'%q if q else ''}{'AM' if h<12 else 'PM'}"
DAY=["","MON","TUE","WED","THU","FRI","SAT","SUN"]; FULL=["","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY","SUNDAY"]
def bands(a):
    o=[]
    for k in "1234":
        s,e,t,u=(a.get(n+k) or 0 for n in("STARTDAY_","ENDDAY_","STARTTIME_","ENDTIME_"))
        if t in(97,98,99) or u in(97,98,99): t=u=0
        d="" if not s else "ANYTIME" if s==8 else "SCHOOL DAYS" if s==9 else FULL[s] if s<8 and (not e or e==s) else "MONDAY-FRIDAY" if (s,e)==(1,5) else f"{DAY[s]}-{DAY[e]}" if s<8 and e<8 else ""
        h="ANYTIME" if t==100 else f"{clock(t)}-{clock(u)}" if t and u and u<97 else ""
        if h==d: d=""
        if h or d: o.append(h+"^"+d)
    return ";".join(o)
def said(a):
    t=re.sub(r"[~;^#]+"," ",(a.get("SIGNTEXT") or "")).strip()
    t=t.replace("’","'").replace("\\","/").replace("CAPTIOL","CAPITOL").replace("Captiol","Capitol").strip("- "); return "" if re.search(r"unread|missing|obscur|confirm|unknown|n/a|test|arrow|sign$|problem|worn|faded|blank",t,re.I) else re.sub(r"\s+"," ",t)
CLEAN=re.compile(r"\(.*?\)|W/.*$|WITH ARROWS?.*$|-? ?ARROWS?$|TIMES?( AND| -|,)? DAYS?.*$|SYMBOLS?|\bTEXT\b|/.*$|PLAQUE.*$|\bSIGN$",re.I)
def plain(a):
    t=said(a) or CLEAN.sub("",a.get("SignDescription") or ""); return re.sub(r"\s+"," ",t).strip(" -,/").upper()[:64]
def key(*a): 
    a=[str(q or "") for q in a]
    while a and not a[-1]: a.pop()
    return "~".join(a)
def plate(a,nps):
    """inventory record -> face key, group (r regulatory: faces drivers, k kerb: 45 degrees, p pedestrian button, n name, h special), or None"""
    c=(a["SIGNCODE"] or "").lower().strip(); d=a.get("SIGNARROWDIRECTION"); d=d if d in(1,2,3,4,5) else 0; b=bands(a); t=said(a); T=t.upper(); n=a.get("SIGNNUMBER") or 0; z=(a.get("ZONE_ID") or "").strip(); z="" if z in("0","") else z.replace("1&1","1"); D=(a.get("SignDescription") or "").upper()
    if not c or c.startswith(("unclass","not visible","u-other","m-","n/a")): return (key("txp","k",T[:40]),"k") if len(t)>5 and "UNCL" not in T else None
    if c in("d3-1","d-ns-002","d3","d3-1a"): return (c,"n")
    if c.startswith(("o-ns-003","o-ns-010","o-ns-007","o-ns-017","o-ns-019","r-ns-141","o-dc-omni")): return None # bus stop flags are props of their own
    num=(re.search(r"\d+",t) or [""])[0]; fine="727-5000" if "727" in t else "" # older tow plates carry this number
    R={ # regulatory
    "r1-1":"stop","r1-2":"yield","r5-1":"dne","r5-1a":"wrong","r6-1r":"owr","r6-1l":"owl","r6-1":"owr","r6-2l":"ovl","r6-2r":"ovr","r6-2":"ovr","r3-1":"nort","r3-2":"nolt","r3-4":"nout","r3-3":"noturn","r3-18":"nolt","r-ns-136":"nort","r-ns-137":"nolt","r4-7":"kr","r4-7c":"kr","r4-7a":"kr","r4-8":"kl","r5-2":"notr","r-ns-051":"nobs","r9-3":"noped","r10-7":"dnb","r-ns-126":"box","r10-6":"shr","r10-6a":"shr","r10-15":"tv~y","r-dc-turningvehiclesstoptopedsbicycle":"tv~b","r-ns-003":"tvt","r4-11":"bful","d-ns-079":"bful","r4-4":"brt~R","r3-17":"blane","r-ns-041":"blbus~R","r-dc-rightlanebusbikeonly":"blbus~R","r-dc-leftlanebusbikeonly":"blbus~L","r10-10b":"bsig","r10-19ap":"photo","r9-5":"bped","mutcd r9-5":"bped","r9-6":"bped~y","r1-5b":"pedx~s","r1-5c":"pedx~s","r1-5":"pedx~y","r3-7r":"must~R","r3-7l":"must~L","r3-5r":"only~r","r3-5l":"only~l","r3-5":"only~s","r-ns-102":"only~r","r10-11a":"ntor","r-ns-161":"txq~k~SCHOOL SPEED ZONE AHEAD","r1-6":"pedx~y","s5-2":"ends",
    "w11-2":"wped","w11-2a":"wped","w11-1":"wbike","w11-15":"wbp","w3-1":"wstopa","w3-1a":"wstopa","w3-3":"wsiga","w-ns-018":"wsiga","w6-3":"w2way","w-dc-twowaytrafficahead":"w2way","w4-1":"wmerge","w12-1":"wdbl","w17-1":"whump","r-dc-speedhump":"whump","w17-1c":"wt~SPEED HUMP AHEAD","w1-2":"wcurve","w11-8":"wfire","w15-1":"wplay","w16-7pl":"arl","w16-7pr":"arr","w16-7p":"arr","s1-1":"school","s4-3":"schp","s4-3p":"schp","w14-2":"wt~NO OUTLET","w14-1":"wt~DEAD END","w1-8":"chev","om3-l":"oml","om3-r":"omr","om1-1":"om1","w20-1a":"wo~ROAD WORK AHEAD","w-ns-047":"wt~NARROW ALLEY","w-ns-039":"wt~HIDDEN DRIVEWAY","w16-9p":"ply~AHEAD","w4-4p":"ply~CROSS TRAFFIC DOES NOT STOP","w1-7":"wlar~3","w20-7":"wo~FLAGGER AHEAD","w23-2":"wo~NEW TRAFFIC PATTERN AHEAD","w16-20p":"txs~k~EXCEPT BICYCLES","r-ns-236":"txs~k~EXCEPT BICYCLES","r-ns-025":"txs~k~EXCEPT BUSES","d-ns-001":"evac","d11-1bp":"bplq~BIKE ROUTE","r-ns-202":"wt~STREET ENDS NO OUTLET","w-ns-004":"wt~STREETCAR TRACKS","w-dc-speed_table":"wt~SPEED TABLE","r-dc-raised_crosswalk_ahead":"wt~RAISED CROSSWALK AHEAD","w-dc-slowchildren":"wf~SLOW CHILDREN","w-ns-031":"wt~FIRE STATION","w-ns-033":"wt~BLIND PERSON AREA"}
    if c in R:
        k=R[c]
        if k in("nort","nolt","nout","dne","nost") and b: return (k,"r",key("tpl",b))
        if k=="ntor": return key("ntor","a" if "ARROW" in D else ""),"r"
        if k=="whump" and "AHEAD" in T: return "wt~SPEED HUMP AHEAD","r"
        return k,"r"
    if c=="r1-3p": return key("allway",(T if re.fullmatch(r"[234]-WAY",T) else "")),"r"
    if c.startswith("r3-8") or c=="r3-7" or c=="r3-20r":
        s=re.sub(r"^r3-8a?-?","",c) if c.startswith("r3-8-") else {"r3-8":"l-ls","r3-8a":"l-ls-r","r3-7":"s"}.get(c,"r"); s="-".join("".join(sorted(q,key="lrs".index)) for q in s.split("-") if set(q)<=set("lrs")); return (key("lc",s) if "-" in s else key("only",s or "s")),"r"
    if c=="r2-1" or c=="r-ns-037": return (key("sl",n if 5<=n<=55 else num),"r") if (5<=n<=55 or num) else ("sl","r")
    if c in("r-ns-400","r-ns-401","r-ns-071","s5-1","r-ns-070"): return key("ssl",n if n>=10 else 15,{"r-ns-071":"WHEN CHILDREN ARE PRESENT","s5-1":"WHEN FLASHING"}.get(c) or b.replace("^"," ").replace(";"," ") or "WHEN CHILDREN ARE PRESENT"),"r"
    if c in("r10-11","noturnonredarrow"): return ("ntor~d" if c=="r10-11" else "ntor~a"),"r"
    if c=="r10-11b": return "ntob","r"
    if c=="r-ns-067": return key("ntor","",b),"r"
    if c in("r-ns-002","r-ns-069"): return ("nolt","r",key("tpl",b)) if b else ("nolt","r")
    if c in("r-ns-028","r-ns-371"): return key("tons",(re.search(r"\d[ \d/]*",T.replace("CAPACITY","")) or [""])[0].strip() and re.search(r"\d[ \d/]*",T)[0].strip()+" TON"),"r"
    if c.startswith("r10-3") or c in("r-ns-009","r-ns-162","r10-4bb"): return "push","p"
    if c=="r9-3bp" or c=="r9-2": return key("usex",d),"r"
    if c=="w13-1p": return key("adv",n if n else num),"r"
    if c in("w12-2","w12-2p"):
        m=re.search(r"(\d+)\D+(\d+)?",t); return (key("wclr",f"{m[1]}-{m[2] or 0}"),"r") if m else None
    if c=="w1-6": return key("wlar",d or 2),"r"
    # kerb plates
    if nps and c in("r-ns-017","r-dc-noparkingorstanding","r-ns-226","r-ns-222","r-ns-121"): return key("stopst",d),"k"
    if c=="r-dc-payparking3hrlimit": return key("payn",d,3),"k"
    if nps and c in("r7-1","r-dc-np","r8-3"): return (key("nptn",b.replace("^"," ") or T[:24],d) if b or t else key("np",d)),"k"
    if c in("r-ns-011","r7-4"): return key("nsa",d,fine),"k"
    if c in("r7-200(3a)-p-dc","r-ns-247","r7-200(3)-p-dc","r-dc-nsnp_exception"): return key("nst",b,d,fine) if b else key("nsa",d,fine) if "ANYTIME" in T else key("nst","",d,fine),"k"
    if c in("r-ns-356","r-ns-290","r-dc-nostandingbusunloading"): return key("busr",d,fine),"k"
    if c=="r-dc-metrobus-symbols" or c=="r-dc-noparkingbusstand": return key("bus",d),"k"
    if c in("r8-3","r8-3a","r-ns-203"): return key("np",d,T[:24] if t and not fine and not num else ""),"k"
    if c=="r-dc-noparkingsymbolwithtowaway": return key("np",d,"TOW AWAY"),"k"
    if c in("r7-1","r-dc-np","r7-2a","r-ns-210","r-ns-185","r-dc-noparkingnightrestriction"): return key("npt",b or "ANYTIME^",d,("EXCEPT "+T[7:] if T.startswith("EXCEPT ") else "")),"k"
    if c in("r-ns-017","r-ns-226","r-ns-122","r-ns-285","r-ns-263","r-ns-121","r-dc-noparkingorstanding","r-ns-222","r-dc-wharfnsnp"): return key("stp",b,d),"k"
    if c=="r-dc-noparkingstandingentrance": return key("npt","",d,"OR STANDING ENTRANCE"),"k"
    if c=="r-ns-022": return key("swp",b,d),"k"
    if c.startswith("rpp-") or c=="p2p_rpp": return (key("rpp",z,b,d) if c[0]=="r" else key("pay",b,d,f"ZONE {z} PERMIT EXEMPT" if z else "")),"k"
    if c=="r-ns_rop": return key("rop",z,b,d),"k"
    if c in("r7-20(a)-p-dc","r7-22","r7-20","r-dc-paybyspace"): return key("pay",b,d,T[:40] if "ZONE" in T else ""),"k"
    if c=="ptp-motorcycle": return key("pay",b,d,"MOTORCYCLES ONLY"),"k"
    if c in("r-dc-pmpbp-12_18","r-dc-pbc_plaque","o-ns-034","r-dc-pmpbp-kisok"): return key("app",num if len(num)>=4 else ""),"k"
    m={"r-dc-2hrold2":"2","r-dc-4hourparking":"4","r-dc-3hrparkingoldstyle":"3","r-dc-1hrold":"1","r7-5":"1","r-dc-15_min_parking1":"15","r-dc-15_min_parking2":"15","r-dc-school_parking_zone_15_min":"15","parking-10mins-parkmobile":"10","r7-5a":num,"r7-108":num}.get(c)
    if m: return key("hr",m,b,d,"SCHOOL ZONE" if "school" in c else ""),"k"
    if c.startswith("r7-6") or c=="r-dc-commercial_vehicles_loading": return key("lz",b,d),"k"
    if c.startswith(("r7-201","r-dc-towingplaque")): return ("tow~k" if "black" in c else "tow"),"k"
    if c in("r7-8","r-dc-reserved","r-dc-reserveddisabledhour","r-ns-058"): return key("dis",b,d,T[:20]),"k"
    if c=="r7-8p": return "van","k"
    if c=="r-ns-005": return "snow","r"
    if "taxi" in c or "TAXI" in D: return key("taxi",b,d,"2 VEHICLES" if "2 VEHICLES" in D else ""),"k"
    H={"r-dc-embassy":("r","NO PARKING/EXCEPT",T[:44] or "EMBASSY"),"r-ns-286":("r","PERMIT/PARKING","AUTHORIZED PERMIT ONLY"),"r-ns-151":("r","PERMIT/PARKING","ONLY"),"r-ns-080":("r","SPECIAL/PERMIT","HOLDERS ONLY"),"r-dc-hotel":("r","NO PARKING/HOTEL","LOADING ZONE"),"r-ns-180":("r","NO PARKING/VALET","STAGING ZONE"),"r-dc-no_park_stadium_event":("r","NO PARKING/STADIUM","EVENT"),"stadium-event":("r","STADIUM/EVENT","ZONE"),"r-dc-noparkinggameday":("r","EMERGENCY/NO PARKING","GAME DAY"),"r-dc-npstadium":("r","NO PARKING","STADIUM EVENT DAYS"),"r-dc-noparkingstadiumevents":("r","NO PARKING","STADIUM EVENTS"),"r-dc-reservedparkingagency":("r","RESERVED/PARKING",T[:44]),"r-dc-reserved_dcgov":("r","RESERVED/PARKING","DC GOVERNMENT VEHICLES"),"r-ns-231":("r","NO PARKING/EXCEPT","OFFICIAL GOVERNMENT VEHICLES"),"r-ns-374":("r","GOVERNMENT/VEHICLE","PARKING ONLY"),"r-ns-375":("r","NO PARKING/EXCEPT","POLICE DEPARTMENT VEHICLES"),"r-ns-373":("r","NO PARKING","DIPLOMATIC CARS ONLY"),"r-ns-053":("r","NO PARKING","DIPLOMAT CARS ONLY"),"r-dc-diplomat":("r","NO PARKING","DIPLOMAT CARS ONLY"),"r-ns-094":("r","DOUBLE/PARKING","PROHIBITED"),"r-dc-noparkingschooldaysexception":("r","NO PARKING","SCHOOL DAYS"),"r-np-school-2timeband":("r","NO PARKING","SCHOOL DAYS"),"r-np-school-1timeband":("r","NO PARKING","SCHOOL DAYS"),"bus-pudo":("r","NO PARKING","SCHOOL DAYS BUS DROP OFF"),"r-dc-firelanenoparking":("r","FIRE LANE/NO PARKING","TOWING ENFORCED"),"pudo_zone":("r","NO PARKING","PICK-UP DROP-OFF ZONE"),"r-dc1 pudo":("r","NO PARKING","DROP-OFF ZONE"),"r-ns-075":("r","NO PARKING","VENDOR STAND"),"r-dc-noparkingexceptcarshare":("r","NO PARKING/EXCEPT","CARSHARE VEHICLES"),"r-dc-noparkingexceptcarsharemulti":("r","NO PARKING/EXCEPT","CARSHARE VEHICLES"),"r-ns-377":("r","NO PARKING/EXCEPT","TOUR BUSES"),"r-dc-emergencynoparking":("r","EMERGENCY/NO PARKING","EXCEPT BY SPECIAL PLACARD"),"r-dc-back_in_parking":("g","BACK-IN/PARKING","ONLY"),"r-ns-pulloutangleparking":("g","BACK-IN/ANGLE","PARKING"),"r-dc-parallelpark":("g","PARK/PARALLEL","AT ALL TIMES"),"r-dc-tourbusparking":("g","TOUR BUS/PARKING",""),"tour bus loading zone":("r","NO PARKING/TOUR BUS","LOADING ZONE"),"r-dc-busloadingandunloading":("r","NO PARKING/BUS","LOADING AND UNLOADING"),"r-dc-12hrmotorcycleparking":("g","MOTORCYCLE/PARKING","ONLY"),"r-ns-021":("r","NO IDLING","TURN ENGINE OFF"),"r-mobileroadwayvending-green":("r","NO PARKING","MOBILE ROADWAY VENDING"),"r-mobileroadwayvending":("r","NO PARKING","MOBILE ROADWAY VENDING"),"r-ns-057":("r","TAXI/STAND","")}
    if c in H: q=H[c]; return key("rsv",q[0],q[1],q[2],b,d),"k"
    # guide signs
    if c=="d-dc-dc_wayfinder" or c=="d-ns-053": return key("way",T.title() if len(t)>5 else ""),"w"
    if c in("d-ns-006","m1-1","m1-10","m1-4","m1-4(two digits)"):
        q=num or (str(n) if n>1 else ""); return ((("ish" if c[:4] in("m1-1","d-ns") and q not in("1","29","50") else "ush")+"~"+q),"r") if q else None
    m={"m3-1":"NORTH","m3-2":"EAST","m3-3":"SOUTH","m3-4":"WEST","m4-5":"TO","m4-1a":"ALT"}.get(c)
    if m: return key("mp",m),"r"
    if c.startswith(("m6-","m5-")): return key("ma",{"m6-1":d or 2,"m6-1l":1,"m6-1r":2,"m6-3":4}.get(c,d or 4)),"r"
    if c in("d11-1","d-dc-bikeroute"): return "broute","r"
    if c.startswith("d1-1") or c in("d1-2","d1","d1-3"):
        q=re.sub(r"\s+M\s+"," ",T); return (key("bplq",q[:26],d or 4),"r") if t else None
    if c in("e2-2","d-dc-genericdirectionlaneuse","d-ns-011","d-ns-038","d-ns-015"): q={"d-ns-011":"DOWNTOWN","d-ns-038":"WATERFRONT","d-ns-015":"PUBLIC PARKING"}.get(c,T[:36]); return (key("gd",q,d),"r") if q else None
    if c=="d9-2": return key("txq","b","HOSPITAL"),"r"
    if c=="d-ns-049": return key("metro","Union Station" if "UNION" in T else "Capitol South" if "SOUTH" in T else "METRO",d or ""),"r"
    if c=="d-dc-streetnamecommemorative": return key("honor",T),"n"
    if c=="o-ns-027": return key("hist",T if 4<len(T)<22 else ""),"h"
    if c=="o-ns-016": return "watch","k"
    if c=="o-ns-014": return "adopt","k" # the inventory names the adopters, many of them private people: left off
    if c=="o-mdmta": return "mta","k"
    if c=="r7-21" or c.startswith("n-") : return None
    p=plain(a)
    if "PAY PARKING 2 HOUR" in p: return key("payn",d,2),"k"
    if "THRU BIKE" in p: return "bsig","r"
    if re.match("CURVE|REVERSE CURVE",p): return "wcurve","r"
    p=re.sub(r" MM$| WITH RED AND BLUE$| OVER AXLES$|^WARNING ","",p)
    if len(p)<4 or re.match(r"\$|GENERIC|METRO DISABLED|EXIT DEST|ADVANCED INTER|ZIPCAR|TURN$|WARNING$|ADDED LANE|T INTER|INTERSECTION$|PAVEMENT|NO MERGE",p): return None # wordless or bare descriptions: nothing certain to draw
    if p.startswith("DRUG"): return key("txq","k",p),"k"
    if c.startswith("w"): return (key("ply",p) if c.startswith("w16") else key("wt",p)),"r"
    if c.startswith("s"): return key("wf",p),"r"
    if c.startswith("d"): return key("gd",p,d),"r"
    if c.startswith("o"): return key("tx","k",p,d),"k"
    if re.search(r"PARK|STAND|STOPP|LOAD|TOW|PERMIT|ZONE",p+D): return (key("txp","r",p) if "PLAQUE" in D else key("tx","g" if "GREEN" in D else "r",(p+(" "+b.replace("^"," ").replace(";"," ") if b else ""))[:70],d)),"k"
    return (key("txs","k",p) if len(p)<18 and ("PLAQUE" in D or "EXCEPT" in p) else key("txq","k",p)),"r"
# ---------- sizes, the same sums as faces.js
def textw(s,h):
    w=0
    for ch in s: g=FONT.get(ch) or FONT.get(ch.upper()); w+=g[0]+13 if g else 34
    return max(0,w-13)*h/100
def size(k):
    n,*a=k.split("~"); a+=[""]*4
    if n in("n","nf","nb"): return (min(60,max(24,textw(a[0],6)+max(textw(a[1],2.7),textw(a[2],2.7))+8.4))+(7.4 if n=="nf" else 0))*IN,(15 if a[3] else 9)*IN
    return KIND[n][0]*IN,KIND[n][1]*IN
# ---------- the city's records, reduced once
def F(n): return json.load(open(RAW/f"vec/{n}.json"))["features"]
def build():
    D={}; sup={}
    for f in F("signsup"):
        a=f["a"]; g=f["g"]
        if a["SUPPORTSTATUS"]!=1 or not g or g.get("x") in(None,"NaN") or re.search(r"missing|no sign|removed",a["COMMENTS"] or "",re.I): continue
        x,z=loc(g["x"],g["y"])
        if XMIN<x<XMAX and ZMIN<z<ZMAX: sup[a["GLOBALID"]]=dict(x=x,z=z,t=a["SUPPORTTYPE"],r=a["ROUTEID"],side=a["SIDE"],s=[])
    K=["SIGNCODE","SIGNTEXT","SIGNNUMBER","SIGNARROWDIRECTION","ZONE_ID","SignDescription","SignOrder","ROUTEID"]+[p+k for k in "1234" for p in("STARTDAY_","ENDDAY_","STARTTIME_","ENDTIME_")]
    for f in F("signpts"):
        a=f["a"]; s=sup.get(a["SUPPORTID"])
        if s and a["SIGNSTATUS"]==1 and not re.search(r"missing|removed",a["SignComments"] or "",re.I): s["s"].append({k:a.get(k) for k in K if a.get(k) not in(None,""," ")}|{"SIGNCODE":a["SIGNCODE"] or ""})
    D["sup"]=[s for s in sup.values() if s["s"]]
    W=[]
    for f in F("subblock"):
        a=f["a"]
        for p in f["g"]["paths"]:
            c=[loc(*q[:2]) for q in p]
            if len(c)>1 and XMIN-100<c[0][0]<XMAX+100 and ZMIN-100<c[0][1]<ZMAX+100: W.append(dict(c=c,r=a["ROUTEID"],k=a["SUBBLOCKKEY"],f={"OB":1,"IB":-1}.get(a["SUMMARYDIRECTION"],0),n=props_load.street(a["ROUTENAME"]),w=(a["TOTALCROSSSECTIONWIDTH"] or 33)*.3048))
    D["ways"]=W; by=collections.defaultdict(list)
    for f in F("addr"):
        a=f["a"]
        if a["ADDRESS_NUMBER"] and a["STATUS"]=="ACTIVE": by[a["SUBBLOCKKEY"]].append(a["ADDRESS_NUMBER"])
    D["block"]={k:min(v)//100*100 for k,v in by.items() if k and max(v)//100==min(v)//100 or len(v)>3}
    H=[(q["x"],q["z"],a) for q in D["sup"] for a in q["s"] if a["SIGNCODE"].lower()=="o-ns-027"]; T=[(x,z,said(a)) for x,z,a in H if 4<len(said(a))<22]
    for x,z,a in H: # RULE: a medallion without words takes the name of the nearest one that has them
        if not said(a) and T: d,t=min((math.hypot(x-u,z-v),t) for u,v,t in T); a["SIGNTEXT"]=t if d<700 else ""
    D["honor"]=[(f["a"]["HONORARY_STREETNAME"],LineString([loc(*q[:2]) for q in f["g"]["paths"][0]])) for f in F("symstreet") if f["g"] and f["g"].get("paths") and "BLACK LIVES" not in f["a"]["HONORARY_STREETNAME"]] # plaza signs came down in spring 2025 (NBC, AP)
    D["evac"]=[LineString([loc(*q[:2]) for q in p]) for f in F("evac") if f["g"] for p in f["g"]["paths"] if len(p)>1]
    pickle.dump(D,open(CACHE,"wb"),protocol=5); return D
PLACES=[(n,*ll(o,a)) for n,a,o in(("National Mall",38.8897,-77.023),("White House",38.8977,-77.0365),("U.S. Capitol",38.8899,-77.0091),("Union Station",38.8973,-77.0064),("Chinatown",38.8998,-77.0219),("Convention Center",38.905,-77.023),("Georgetown",38.9053,-77.0628),("Dupont Circle",38.9096,-77.0434),("Lincoln Memorial",38.8893,-77.0502),("Ford's Theatre",38.8967,-77.0258),("Eastern Market",38.884,-76.9966),("Nationals Park",38.873,-77.0074),("The Wharf",38.8789,-77.0231),("Adams Morgan",38.9216,-77.0426),("U Street",38.917,-77.0286),("Logan Circle",38.9096,-77.0297),("Kennedy Center",38.8957,-77.0559),("Jefferson Memorial",38.8814,-77.0365),("Library of Congress",38.8887,-77.0047))]
LETTER={**{c:i+1 for i,c in enumerate("ABCDEFGHI")},**{c:i+10 for i,c in enumerate("KLMNOPQRSTUVW")},"CONSTITUTION":2,"INDEPENDENCE":2}
POLE={"globe1":(.075,3.7),"globe2":(.085,4.6),"tear1":(.1,8),"tear2":(.1,8),"cobra":(.1,8),"cobra2":(.1,8),"cobrawood":(.15,8),"sigpost":(.066,4.9),"mast7":(.12,5.3),"mast10":(.12,5.3)}
unit=lambda x,z: (lambda l:(x/l,z/l))(math.hypot(x,z) or 1); dot=lambda a,b: a[0]*b[0]+a[1]*b[1]; yaw=lambda n: math.atan2(n[0],n[1])
class City:
    def __init__(s):
        import props as p; s.p=p; p.setup(); s.D=pickle.load(open(CACHE,"rb")) if CACHE.exists() else build(); s.names=p.TYPES; s.W=s.D["ways"]
        for w in s.W: w["g"]=LineString(w["c"])
        s.R=collections.defaultdict(list); [s.R[w["r"]].append(w) for w in s.W]; s.one=[w for w in s.W if w["f"]]; s.OT=STRtree([w["g"] for w in s.one]); s.road=p.TR["road"]; s.bld=p.TR["bld"]; s.sw=p.TR["sw"]; s.nps=p.NP; s.HT=[g for _,g in s.D["honor"]]; s.pole={}; s.used=collections.Counter()
        s.block=collections.defaultdict(list); [s.block[(w["n"] or ("",))[0]].append((w["g"],s.D["block"][w["k"]])) for w in s.W if w["k"] in s.D["block"]]
        f=ROOT/"landmarks/_ct_street.json"; s.ct=[(q[0],q[1],q[2],"globe1",1.0) for q in json.loads(f.read_text())["lamps"]] if f.exists() else []
        s.sup=collections.defaultdict(list)
        for q in s.D["sup"]: s.sup[int(q["x"]//TILE),int(q["z"]//TILE)].append(q)
        s.node=collections.defaultdict(list)
        for k,n in enumerate(p.NODES): s.node[int(n["x"]//TILE),int(n["z"]//TILE)].append(k)
        s.named=collections.defaultdict(list)
        for q in s.D["sup"]:
            if any((a["SIGNCODE"] or "").lower() in("d3-1","d-ns-002") for a in q["s"]): 
                k=p.NODE_NEAR(q["x"],q["z"]); q["node"]=k
                if k is not None: s.named[k].append(q)
    def poles(s,i,j):
        """lamp and signal poles of a tile, with the signal heads on them, out of the built props"""
        if (i,j) in s.pole: return s.pole[i,j]
        f=OUT/f"props/{i}_{j}.bin"; P=[];H=[]
        if f.exists():
            _,b=dcb.read(f); X,Z=i*TILE,j*TILE
            for (x,z),(y,),(t,),(sx,sy),(r,) in zip(b["p"]/64.,b["y"]/64.,b["t"],b["s"]/128.,b["r"]/65536*2*math.pi):
                n=s.names[t]
                if n in POLE: P.append((x+X,z+Z,y,n,sx))
                elif n in("sighead","pedhead"): H.append((x+X,z+Z,y,n,r))
        P+=[q for q in s.ct if q[0]//TILE==i and q[1]//TILE==j]; s.pole[i,j]=(P,H); return P,H
    def around(s,x,z):
        P=[];H=[]
        for i in range(int((x-6)//TILE),int((x+6)//TILE)+1):
            for j in range(int((z-6)//TILE),int((z+6)//TILE)+1): a,b=s.poles(i,j); P+=a; H+=b
        return P,H
    def way(s,x,z,r=None):
        """street record and tangent beside a point; the city's own route number decides which street"""
        q=Point(x,z); L=[w for w in s.R.get(r,()) if w["g"].distance(q)<45] if r else []
        if L: w=min(L,key=lambda w:w["g"].distance(q)); g=w["g"]
        else:
            n=s.p.near(x,z)
            if not n: return None
            w=dict(n[0]); g=w["g"]; w["n"]=w["name"]
        m=g.project(q); a,b=g.interpolate(max(0,m-3)),g.interpolate(min(g.length,m+3)); u=unit(b.x-a.x,b.y-a.y); f=g.interpolate(m); side=1 if (x-f.x)*-u[1]+(z-f.y)*u[0]>0 else -1; k=w["f"] or side
        return w,(u[0]*k,u[1]*k),(u[1]*side,-u[0]*side)
    def oneway(s,x,z,R=30,to=None):
        q=Point(x,z); best=None
        for k in s.OT.query(q,predicate="dwithin",distance=R):
            w=s.one[k]; g=w["g"]; m=g.project(q); a,b=g.interpolate(max(0,m-4)),g.interpolate(m+4); d=g.distance(q); u=unit((b.x-a.x)*w["f"],(b.y-a.y)*w["f"])
            if to and abs(dot(u,to))>.5: d+=18
            if best is None or d<best[0]: best=(d,u)
        return best and best[1]
    def spot(s,x,z):
        """a post never stands in the road or in a wall"""
        q=Point(x,z)
        for T,off in((s.road,.42),(s.bld,.3)):
            for k in T.query(q,predicate="intersects"):
                g=T.geometries[k]
                if T is s.road and len(s.p.TR["isl"].query(q,predicate="intersects")): break
                b=g.boundary; f=b.interpolate(b.project(q)); d=math.hypot(f.x-x,f.y-z)
                if d>4 or d<1e-6: return None if d>4 else (x,z)
                x,z=f.x+(f.x-x)/d*off,f.y+(f.y-z)/d*off; q=Point(x,z)
        return x,z
    def gy(s,x,z): q=Point(x,z); r=len(s.road.query(q,predicate="intersects"))>0 and not len(s.p.TR["isl"].query(q,predicate="intersects")); return s.p.G.surf(x,z,r,True)-.01
    def stopdir(s,x,z,w,node):
        """RULE: a STOP belongs to the inbound leg that has the post beside its right-hand kerb"""
        best=None
        if node:
            for l in node["L"]:
                if not l["inb"]: continue
                o=l["o"]; d=(x-node["x"],z-node["z"]); r=(o[1],-o[0]); lat=dot(d,r); al=dot(d,o)
                if l["inb"] and not l["out"]: lat=abs(lat)
                if lat<0 or al<-2: continue
                q=abs(lat-l["w"]/2-1)+(0 if l["name"] and w and w["n"] and l["name"][:2]==w["n"][:2] else 2)
                if best is None or q<best[0]: best=(q,o)
        return best and best[1]
    def legblock(s,name,o,n):
        """address points first; else RULE: the grid, block N00 lies beyond Nth Street and beyond the Nth letter street, counted from the Capitol"""
        c=Point(n["x"]+o[0]*45,n["z"]+o[1]*45); b=[(g.distance(c),k) for g,k in s.block.get(name,()) if g.distance(c)<40]; return min(b)[1] if b else s.grid(name,o,n)
    def grid(s,name,o,n):
        X={l["name"][0] for l in n["L"] if l["name"] and l["name"][0]!=name and l["name"][1] in("ST","AVE")}; num=re.fullmatch(r"(\d+)(ST|ND|RD|TH)",name)
        if num: I=[LETTER[q] for q in X if q in LETTER]; away=o[1]*(1 if n["z"]>0 else -1)>0
        else: I=[int(m[1]) for q in X if (m:=re.fullmatch(r"(\d+)(ST|ND|RD|TH)",q))]; away=o[0]*(1 if n["x"]>2240 else -1)>0
        return (I[0]-(0 if away else 1))*100 if len(I)==1 and abs(o[1] if num else o[0])>.6 else None
    def wayfind(s,x,z,nv):
        """RULE: the inventory seldom gives the words. Four nearest places from a fixed list, arrows worked out from the true direction"""
        h=(-nv[0],-nv[1]); o=[]
        for n,a,b in PLACES:
            d=math.hypot(a-x,b-z)
            if not 180<d<2600: continue
            v=((a-x)/d,(b-z)/d); f=dot(v,h); r=dot(v,(-h[1],h[0]))
            if f<-.6: continue
            o.append((d,n+">"+("u" if f>.8 else "r" if r>0 else "l")))
        o=sorted(o)[:4]; o.sort(key=lambda q:"ulr".index(q[1][-1])); return key("way",*[q[1] for q in o]) if o else None
PHOTO={"CONSTITUTION","PENNSYLVANIA","INDEPENDENCE"} # RULE: photographs of these three show the flag blade where the inventory still says plain
SEEN=[(1,-1175,("H","MADISON"))] # both blades in a photograph, one in the inventory
MIX=lambda n: "DC "+MIX(n[3:]) if n.startswith("DC ") else n if n in("CONSTITUTION","INDEPENDENCE") else re.sub(r"\b([A-Z])([A-Z']+)",lambda m:m[1]+m[2].lower(),n) if not re.match(r"\d",n) else n.lower()
class Tile:
    def __init__(s,C,i,j): s.C=C; s.X,s.Z=i*TILE,j*TILE; s.ij=(i,j); s.pl=[]; s.po=[]; s.occ={}
    def add(s,x,y,z,n,k,flat=0): s.pl.append((x,y,z,yaw(n),k,flat))
    def room(s,P,h,top,lo,n,gap=.022):
        """highest free place at or below top for a plate of height h facing n; plates back to back may share a height"""
        O=[q for q in s.occ.setdefault(P,[]) if not q[2] or dot(q[2],n)>-.9]; y=top
        for _ in range(12):
            c=[q for q in O if q[0]<y+gap/2 and q[1]>y-h-gap/2]
            if not c: break
            y=min(q[0] for q in c)-gap
        if y-h<lo: return None
        s.occ[P].append((y-h,y,n)); return y
    def names(s,q,node,recs,P,mount,y0,ev=False):
        """street names on one post. P pole key, mount (x,z,y,type,scale) or None"""
        C=s.C; x,z=P; L=[l for l in node["L"] if l["name"]] if node else []; by={}
        for l in L: by.setdefault(l["name"][:2],[]).append(l)
        N=list(by); want=[]
        for a,extra in recs:
            t=re.sub(r"[^A-Z0-9 ]"," ",said(a).upper()); m=next((n for n in N if re.search(rf"\b{re.escape(re.sub(r'(ST|ND|RD|TH)$','',n[0]) if n[0][0].isdigit() else n[0])}(ST|ND|RD|TH)?\b",t)),None) if t else None
            flag=(a["SIGNCODE"] or "").lower()=="d-ns-002"
            if m is None: m=next((n for n in N if n not in [w[0] for w in want]),None) if len(recs)>1 or not N else min(sorted(N),key=lambda n:C.used[id(node),n])
            if m and m not in [w[0] for w in want]: want.append((m,flag)); C.used[id(node),m]+=1
        for X,Z,M in SEEN:
            if math.hypot(X-x,Z-z)<4: want=[(n,0) for n in N if n[0] in M]
        r,top=POLE[mount[3]] if mount else (.03,9); sig=mount and mount[3] in("mast7","mast10","sigpost"); done=[]
        for m,flag in want:
            l=max(by[m],key=lambda l:dot(l["o"],(x-node["x"],z-node["z"]))); o=l["o"]; nm=l["name"]; g=Point(node["x"]+o[0]*60,node["z"]+o[1]*60); route=any(e.distance(g)<14 for e in C.D["evac"]); flag=flag or route and nm[0] in PHOTO; b=C.legblock(nm[0],o,node); b="" if b is None else "UNIT" if b<100 else str(b); qd=nm[2] or node["q"]; num=re.fullmatch(r"(\d+)(ST|ND|RD|TH)",nm[0])
            k=key("nf",MIX(nm[0]),nm[1],qd,b) if flag else key("n",num[1] if num else nm[0],nm[1],qd,b); w,h=size(k); cn=1020<node["x"]<1420 and -1262<node["z"]<-1130 and nm[0] in("H","7TH","6TH","8TH","5TH","I","G") and not(nm[0]=="I" or nm[0]=="G"); tot=h+(.25 if cn else 0)
            same=any(abs(dot(o,q))>.8 for q in done); base=(4.42 if sig else min(3.02,top*(mount[4] if mount else 1)-.75) if mount else 2.72)+(.42 if same else 0); done.append(o)
            nv=(-o[1],o[0]); off=r+.075+w/2; cx,cz=x+o[0]*off,z+o[1]*off; yt=base+tot
            s.add(cx,y0+yt-h/2,cz,nv,k,1); s.occ.setdefault(P,[]).append((yt-tot,yt+.02,None) if not mount else (yt-tot,yt,o))
            if cn: s.add(cx,y0+yt-tot+.114,cz,nv,key("nc",nm[0],nm[1]),1); s.po.append((x,y0+yt-tot+.114,z,yaw(o),5,r+.05,.2)) # Chinese under the English, 5th and H, photograph of 2011
            s.po.append((x,y0+yt-.115,z,yaw(o),5,r+.05,.2))
            if route and (flag or ev): s.add(cx,y0+yt+.075,cz,nv,"evac",1) # photographs: every flag blade on an evacuation route carries this plate
        return bool(want)
    def post(s,q):
        C=s.C; x,z=q["x"],q["z"]; w=C.way(x,z,q["r"])
        if not w or q["t"] in(12,13,15,16,17): return
        w,fl,tr=w; natl=len(C.nps.query(Point(x,z),predicate="intersects"))>0 and (z>-330 and x<1700)
        P,H=C.around(x,z); mount=None
        if P:
            d,m=min(((math.hypot(a[0]-x,a[1]-z),a) for a in P),key=lambda v:v[0]); own=q["t"] in(4,8,9,11,14,19,20,21,22,None)
            if d<(.9 if own else 3.2): mount=m
        S=sorted(q["s"],key=lambda a:(a.get("SignOrder") or 0)%500); G=[(a,g) for a in S if (g:=plate(a,natl))]; nm=[(a,g) for a,g in G if g[1]=="n"]; G=[(a,g) for a,g in G if g[1]!="n"]
        if not G and not nm: return
        if mount: px,pz,y,ty,sc=mount
        else:
            v=C.spot(x,z)
            if not v: return
            px,pz=v; y=C.gy(px,pz); ty=None
        pk=(px,pz); r=POLE[ty][0] if mount else .032; k0=C.p.NODE_NEAR(px,pz); node=C.p.NODES[k0] if k0 is not None else None; lo,top=9,0
        if mount and pk not in s.occ:
            s.occ[pk]=[(b[2]-y+(3.0 if 0 else (-.12 if b[3]=="sighead" else -.05)),b[2]-y+(1.16 if b[3]=="sighead" else .46),None) for b in H if math.hypot(b[0]-px,b[1]-pz)<.5]
        named=s.names(q,node,[(a,g) for a,g in nm if not g[0].startswith("honor")],pk,mount,y,any(g[0]=="evac" for _,g in G)) if nm and node else False; route=False
        for a,g in nm:
            if g[0].startswith("honor"):
                t=(g[0].split("~")+[""])[1]; g_=Point(px,pz); h=min(((e.distance(g_),n) for n,e in C.D["honor"]),default=(99,""))
                if "BLACK LIVES" in t: continue
                t=t if len(t)>5 and not re.search(r"\d+ BL|BLK|BLJ|\d+ BLOCK",t) else h[1] if h[0]<40 else ""
                if not t: continue
                m=re.match(r"(.*?)\s+(WAY|PLAZA|PLACE|STREET|AVENUE|COURT|SQUARE|ALLEY|DRIVE|LANE)\b.*$",t); k=key("nb",MIX(m[1])[:34],{"PLAZA":"PLZ","PLACE":"PL"}.get(m[2],m[2])) if m else key("nb",MIX(t)[:34])
                if re.search("BROWN|KHASHOGGI",t): k=k.replace("nb~","nf~",1) if "BROWN" in t else k.replace("nb~","n~",1) # photographs: green, the first with the flag
                W,Hh=size(k); o=unit(*fl); yy=s.room(pk,Hh,3.9 if named else 3.05,2.2,None) if 0 else (4.05 if mount and ty in("mast7","mast10","sigpost") else 3.55 if named else 2.95)
                s.add(px+o[0]*(r+.075+W/2),y+yy-Hh/2,pz+o[1]*(r+.075+W/2),(-o[1],o[0]),k,1); s.po.append((px,y+yy-Hh/2,pz,yaw(o),5,r+.05,.2)); s.occ.setdefault(pk,[]).append((yy-Hh,yy,None)); top=max(top,yy)
        F=[]
        for a,g in G:
            if g[0]=="noturn" and 1138<px<1172.5 and -1166<pz<-1127: continue # 7th and H: landmarks/arch.mjs has these
            if g[0]=="evac" and named: continue # hangs above the blade
            k,t=g[0],g[1]; n=k.split("~")[0]; nv=(-fl[0],-fl[1])
            if t=="k": nv=unit(-fl[0]+tr[0],-fl[1]+tr[1])
            elif t=="p": nv=(-tr[0],-tr[1])
            elif n=="stop" or n=="allway" or n=="yield": nv=C.stopdir(px,pz,w,node) or nv
            elif n in("dne","wrong"): u=fl if w["f"] else C.oneway(px,pz); nv=u or nv
            elif n in("owr","owl","ovr","ovl"):
                u=C.oneway(px,pz)
                if not u: nv=(-fl[0],-fl[1])
                else: nv=(-u[1],u[0]) if n[2]=="r" else (u[1],-u[0])
            elif n in("hist","snow"): nv=unit(-fl[0]+tr[0]*.6,-fl[1]+tr[1]*.6)
            elif n=="way" and ">" not in k:
                k=C.wayfind(px,pz,nv)
                if not k: continue
            if any(f[0]==k and dot(f[1],nv)>.9 for f in F): continue # entered twice in the inventory
            F.append((k,nv,t))
            if len(g)>2: F.append((g[2],nv,t))
        if F:
            tot=sum(size(k)[1]+.022 for k,_,t in F if t!="p"); own=not mount; big=any(size(k)[1]>.6 for k,_,_ in F); clear=max(1.45,min(2.13,(3.75 if not named else 2.68)-tot)); start=clear+tot
            if named and own: start=min(start,2.68)
            for k,nv,t in F:
                W,Hh=size(k); rr=r+.022
                if t=="p": yt=s.room(pk,Hh,1.27,.7,nv)
                elif mount: yt=s.room(pk,Hh,min(start,3.0 if ty not in("mast7","mast10","sigpost") else 2.9),1.2,nv) or s.room(pk,Hh,POLE[ty][1]-.1,1.2,nv)
                else: yt=s.room(pk,Hh,start,.75,nv)
                if yt is None: s.C.miss=getattr(s.C,"miss",0)+1; continue
                lo=min(lo,yt-Hh); top=max(top,yt); s.add(px+nv[0]*rr,y+yt-Hh/2,pz+nv[1]*rr,nv,k)
        if not mount:
            if named: top=max(top,3.32)
            if top: s.po.append((px,y,pz,yaw((-fl[0],-fl[1])) if not F else yaw(F[0][1]),3 if natl else {9:1,4:2,21:4,20:4,22:4}.get(q["t"],0),.03,top+.06))
    def corner(s,k):
        """RULE: a junction without any street name in the inventory gets a pair on two diagonal corners, one with a single named post gets a pair on the corner furthest from it (photographs at 19th and Constitution and at 18th and K show signs the inventory lacks)"""
        C=s.C; n=C.p.NODES[k]
        N=C.named.get(k,[])
        if len(N)>1 or len({l["name"][:2] for l in n["L"] if l["name"]})<2: return 0
        K=C.p.corners(n["x"],n["z"],n["L"]); K=[e for e in K if e["g"]<150] or K; first=min(K,key=lambda e:e["x"]+e["z"]) if K else None; f=N[0] if N else first and dict(x=2*n["x"]-first["x"],z=2*n["z"]-first["z"]); K=sorted(K,key=lambda e:-math.hypot(e["x"]-f["x"],e["z"]-f["z"])) if f else K; c=0; put=[]
        for e in K:
            P,H=C.around(e["x"],e["z"]); m=min(P,key=lambda a:math.hypot(a[0]-e["x"],a[1]-e["z"])) if P else None
            if m and math.hypot(m[0]-e["x"],m[1]-e["z"])>(4 if C.spot(e["x"],e["z"]) else 9): m=None
            v=m[:2] if m else C.spot(e["x"],e["z"])
            if not v or N and math.hypot(v[0]-N[0]["x"],v[1]-N[0]["z"])<5: continue
            if put:
                if c>=(1 if N else 2): break
                if math.hypot(v[0]-put[0][0],v[1]-put[0][1])<math.hypot(put[0][0]-n["x"],put[0][1]-n["z"])*1.2: continue
            y=m[2] if m else C.gy(*v); r=[({"SIGNCODE":"d3-1"},0)]*2
            if s.names(None,n,r,tuple(v),m,y):
                c+=1; put.append(v)
                if not m: s.po.append((v[0],y,v[1],0,0,.03,3.38))
        return c
    def run(s):
        g=0
        for q in s.C.sup.get(s.ij,()): s.post(q)
        for k in s.C.node.get(s.ij,()): g+=s.corner(k)
        return g
    def write(s):
        f=OUT/f"signs/{s.ij[0]}_{s.ij[1]}.bin"
        if not s.pl: f.unlink(missing_ok=True); return 0
        T=sorted({q[4] for q in s.pl}); ix={k:n for n,k in enumerate(T)}; cl=lambda v: np.clip(np.round(v),-32768,32767).astype(np.int16); ang=lambda v: (np.round(np.array(v)/(2*math.pi)*65536).astype(np.int64)%65536).astype(np.uint16)
        A=np.array([q[:3] for q in s.pl]); B=np.array([(q[0],q[1],q[2],q[5],q[6]) for q in s.po]) if s.po else np.zeros((0,5)); off=[s.X,0,s.Z]
        dcb.write(f,dict(keys=T),dict(p=cl((A-off)*64),r=ang([q[3] for q in s.pl]),k=np.array([ix[q[4]] for q in s.pl],np.uint16),pp=cl((B[:,:3]-off)*64),pr=ang([q[3] for q in s.po]),pt=np.array([q[4] for q in s.po],np.uint8),ps=np.round(B[:,3:]*200).astype(np.uint16))); return len(s.pl)
def strip():
    n=0; names=json.load(open(ROOT/"src/models/props/types.json"))
    for f in sorted((OUT/"props").glob("*.bin")):
        m,b=dcb.read(f); k=np.array([names[t] not in GONE for t in b["t"][:,0]],bool)
        if k.all() or not k.any(): continue
        n+=int((~k).sum()); dcb.write(f,m,{q:(v[k] if v.shape[1]>1 else v[k,0]) for q,v in b.items()})
    print("taken out of props:",n)
def main(a):
    if a[:1]==["--strip"]: return strip()
    if a[:1]==["--rebuild"]: CACHE.unlink(missing_ok=True); a=a[1:]
    C=City()
    if a[:1]==["--at"]:
        x,z=float(a[1]),float(a[2]); R=float(a[3]) if len(a)>3 else 25
        for i,j in {(int((x+u)//TILE),int((z+v)//TILE)) for u in(-R,R) for v in(-R,R)}:
            t=Tile(C,i,j); t.run()
            for q in sorted(t.pl,key=lambda q:(round(q[0]),round(q[2]),-q[1])):
                if math.hypot(q[0]-x,q[2]-z)<R: print(f"{q[0]:.1f} {q[2]:.1f} h{q[1]-C.gy(q[0],q[2]):.2f} faces {(180-math.degrees(q[3]))%360:.0f}  {q[4]}")
        return
    want=[tuple(map(int,q.split("_"))) for q in a] or [(i,j) for i in range(I0,I1) for j in range(J0,J1)]; tot=0;pos=0;g=0; K=collections.Counter()
    (OUT/"signs").mkdir(exist_ok=True)
    for ij in want: t=Tile(C,*ij); g+=t.run(); tot+=t.write(); pos+=len(t.po); K.update(q[4].split("~")[0] for q in t.pl)
    (OUT/"signs/index.json").write_text(json.dumps(dict(tiles=sorted(f.stem for f in (OUT/"signs").glob("*.bin")))))
    print("plates",tot,"posts and brackets",pos,"corners by rule",g,"no room",getattr(C,"miss",0),dict(K.most_common()))
if __name__=="__main__": main(sys.argv[1:])
