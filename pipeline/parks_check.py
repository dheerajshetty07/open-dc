"""Strict check of parks/<zone>.json, the hand-made survey of parks, greens and schools. Format: docs/PARKS.md. Needs nothing but Python.
usage: parks_check.py parks/west.json [more files]   (the same as: parks.py check ...)"""
import json,math,re,sys
from pathlib import Path
KINDS=("school","park","dogpark","rec","garden","plaza","cemetery","campus")
SPORT=("basketball","tennis","pickleball","volleyball","futsal","foursquare","bocce","multi")
FIELD=("soccer","football","baseball","softball","rugby","multi")
FENCE=("chainlink","iron","picket","post_rail","wire","boards","cable"); WALL=("stone","brick","concrete")
PLAY=("structure","slide","swings","toddler_swings","climber","dome","spinner","springer","seesaw","splash","sandbox","shade","net_tower","musical")
MAT=("rubber","mulch","turf","sand","dirt","gravel","dg","asphalt","concrete")
PUT=("bench","picnic","bleacher","bike_rack","bin","fountain","light_mast","scoreboard","sign","dog_station","grill","table_chess","raised_bed","shed","gazebo","pergola","flagpole","kiosk","bocce_box","skate_ramp","seat_ring","fitness","hockey_goal","crash_mat")
class Bad(Exception): pass
def num(v): return isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)
def rng(a,b):
    def f(v):
        if not num(v) or not a<=v<=b: raise Bad(f"must be a number from {a} to {b}, is {v!r}")
    return f
def one(*o):
    def f(v):
        if v not in o or isinstance(v,bool): raise Bad(f"must be one of {', '.join(map(str,o))}, is {v!r}")
    return f
def boo(v):
    if not isinstance(v,bool): raise Bad(f"must be true or false, is {v!r}")
def txt(v):
    if not isinstance(v,str) or not v.strip(): raise Bad(f"must be text, is {v!r}")
def col(v):
    if not isinstance(v,str) or not re.fullmatch(r"#[0-9a-fA-F]{6}",v): raise Bad(f"must be a colour like \"#a1b2c3\", is {v!r}")
def on_map(x,z): return (-3328<=x<=4096 and -3328<=z<=2048) or (768<=x<=2048 and -4352<=z<=-3328)
def near_map(x,z,d=25): return any(on_map(x+a,z+b) for a in(-d,0,d) for b in(-d,0,d))
def pt(v):
    if not(isinstance(v,list) and len(v)==2 and all(map(num,v))): raise Bad(f"must be [x,z] in metres, is {v!r}")
    if not near_map(*v): raise Bad(f"{v} is outside the map (x east, z SOUTH of the Washington Monument, in metres)")
def pts(n,closed=False):
    def f(v):
        if not isinstance(v,list): raise Bad("must be a list of [x,z] points")
        for i,p in enumerate(v):
            try: pt(p)
            except Bad as e: raise Bad(f"point {i}: {e}") from None
        q=v[:-1] if closed and len(v)>1 and v[0]==v[-1] else v
        if len(q)<n: raise Bad(f"needs at least {n} points, has {len(q)}")
        for i in range(len(q)-1):
            if q[i]==q[i+1]: raise Bad(f"points {i} and {i+1} are the same: {q[i]}")
        if closed:
            if abs(area(q))<.05: raise Bad("encloses no ground")
            i=cross(q)
            if i: raise Bad(f"crosses itself between side {i[0]} and side {i[1]}")
    return f
def rows(what,*fs,least=len):
    def f(v):
        if not isinstance(v,list): raise Bad(f"must be a list of [{what}]")
        for i,r in enumerate(v):
            if not isinstance(r,list) or len(r)!=2+len(fs): raise Bad(f"entry {i} must be [{what}], is {r!r}")
            try: pt(r[:2]); [g(q) for g,q in zip(fs,r[2:])]
            except Bad as e: raise Bad(f"entry {i} [{what}]: {e}") from None
    return f
def opt(f): # may be null
    def g(v):
        if v is not None: f(v)
    return g
def area(p): return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
def hit(a,b,c,d): o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]); return o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0
def cross(p):
    n=len(p)
    for i in range(n):
        for j in range(i+2,n):
            if (j+1)%n!=i and hit(p[i],p[i+1],p[j],p[(j+1)%n]): return i,j
deg=rng(-360,360); ALWAYS={"src":txt,"col":col}
# t: (fields it must have, fields it may have)
SPEC={
 "court":({"sport":one(*SPORT),"c":pt,"yaw":deg,"l":rng(2,80),"w":rng(1,80)},{"surf":col,"in":col,"line":col,"half":boo,"hoops":rows("x,z,facing",deg),"net":boo,"lines":boo}),
 "field":({"sport":one(*FIELD)},{"c":pt,"yaw":deg,"l":rng(5,200),"w":rng(5,200),"turf":boo,"lines":boo,"goals":rows("x,z,facing,width",deg,rng(.8,10)),"home":pt,"base":rng(9,28),"backstop":opt(pts(2)),"dugouts":rows("x,z,yaw,length",deg,rng(1,40)),"skin":boo,"inner":boo,"h":rng(1,12)}),
 "track":({"line":pts(3),"lanes":rng(1,10)},{"surf":col,"line_col":col,"lane_w":rng(.6,1.4)}),
 "fence":({"line":pts(2),"kind":one(*FENCE),"h":rng(.2,14)},{"screen":col}),
 "wall":({"line":pts(2),"kind":one(*WALL),"h":rng(.1,12)},{"w":rng(.1,3)}),
 "gate":({"at":pt,"yaw":deg,"w":rng(.6,14)},{"kind":one(*FENCE),"open":boo,"leaves":one(1,2),"h":rng(.4,6)}),
 "play":({"kind":one(*PLAY),"c":pt},{"yaw":deg,"l":rng(.2,60),"w":rng(.2,60),"h":rng(.2,16),"n":rng(1,20)}),
 "surface":({"poly":pts(3,True),"mat":one(*MAT)},{}),
 "put":({"kind":one(*PUT),"at":pt},{"yaw":deg,"n":rng(1,60),"l":rng(.1,60),"w":rng(.1,30),"h":rng(.1,45),"text":txt}),
 "paint":({"col":col},{"line":pts(2),"poly":pts(3,True),"w":rng(.03,8)}),
 "labyrinth":({"c":pt,"l":rng(2,60),"path":pts(2)},{"path_w":rng(.2,3),"ring":lambda v:[rng(0,30)(q) for q in v] if isinstance(v,list) and len(v)==2 else (_ for _ in()).throw(Bad("must be [inner radius, outer radius]")),"col":col,"dark":col}),
 "pool":({"poly":pts(3,True)},{"kind":one("pool","spray")}),
 "hedge":({"line":pts(2)},{"h":rng(.2,8),"w":rng(.2,6)}),
 "bed":({"poly":pts(3,True)},{}),
 "other":({"what":txt},{"at":pt,"c":pt,"line":pts(2),"poly":pts(3,True),"yaw":deg,"l":rng(.1,200),"w":rng(.1,200),"h":rng(.1,60),"kind":txt,"n":rng(1,99),"text":txt})}
SITE=({"id":None,"name":txt,"kind":one(*KINDS),"at":pt,"src":txt,"checked":boo,"items":None},{"missing":None,"area":pts(3,True),"cleared":pts(3,True),"note":txt})
def spots(it): # every point an item mentions
    for k in("c","at","home"):
        if it.get(k): yield it[k]
    for k in("line","poly","backstop","hoops","goals","dugouts"):
        if isinstance(it.get(k),list): # a court's "line" is a colour
            for q in it[k]: yield q[:2]
def near_line(p,line):
    """distance to a line and the line's bearing in degrees there"""
    best=(1e9,0)
    for a,b in zip(line,line[1:]):
        ux,uz=b[0]-a[0],b[1]-a[1]; L=ux*ux+uz*uz; t=max(0,min(1,((p[0]-a[0])*ux+(p[1]-a[1])*uz)/L)) if L else 0; d=math.hypot(p[0]-a[0]-ux*t,p[1]-a[1]-uz*t)
        if d<best[0]-1e-9: best=(d,math.degrees(math.atan2(ux,-uz)))
    return best
def turn(a,b): return abs((a-b+90)%180-90) # between two bearings of a line, 0..90
def in_box(p,c,yaw,l,w): r=math.radians(yaw); dx,dz=p[0]-c[0],p[1]-c[1]; return abs(dx*math.sin(r)-dz*math.cos(r))-l/2,abs(dx*math.cos(r)+dz*math.sin(r))-w/2
def fields(o,must,may):
    for k in must:
        if k not in o: yield f'"{k}" is missing'
    for k,v in o.items():
        f=must.get(k,may.get(k,Bad))
        if f is Bad:
            yield f'unknown field "{k}" (allowed: {", ".join([*must,*may])})'; continue
        if f:
            try: f(v)
            except Bad as e: yield f'"{k}" {e}'
def item(it,i,E,Wn):
    if not isinstance(it,dict): return E(f"must be {{...}}, is {it!r}")
    t=it.get("t")
    if t not in SPEC: return E(f'"t" must be one of {", ".join(SPEC)}, is {t!r}')
    must,may=SPEC[t]; bad=list(fields({k:v for k,v in it.items() if k!="t"},must,{**may,**ALWAYS}))
    for b in bad: E(b)
    if bad: return
    if t=="court":
        if it["w"]>it["l"]+.05 and not it.get("half"): E(f'"l" is the long side and "yaw" its bearing (only a half court may be wider than it is long), but l {it["l"]} is shorter than w {it["w"]}')
        for q,h in enumerate(it.get("hoops",[])):
            a,b=in_box(h[:2],it["c"],it["yaw"],it["l"],it["w"])
            if max(a,b)>2.5: E(f"hoop {q} stands {max(a,b):.1f} m outside its court (c, yaw, l, w)")
            r=math.radians(h[2]); dx,dz=it["c"][0]-h[0],it["c"][1]-h[1]
            if not it.get("half") and it["sport"]=="basketball" and math.hypot(dx,dz)>4 and dx*math.sin(r)-dz*math.cos(r)<0: E(f"hoop {q} faces away from the court; facing is where a player stands, 0 north, clockwise")
        if it.get("net") and it["sport"] in("basketball","foursquare","bocce"): E(f'"net" does not belong to {it["sport"]}')
    if t=="field":
        if it["sport"] in("baseball","softball"):
            for k in("home","yaw"):
                if k not in it: E(f'a {it["sport"]} field needs "{k}"')
        else:
            for k in("c","yaw","l","w"):
                if k not in it: E(f'a {it["sport"]} field needs "{k}"')
            if "l" in it and "w" in it and "c" in it and "yaw" in it:
                if it["w"]>it["l"]+.05: E(f'"l" is the long side and "yaw" its bearing, but l {it["l"]} is shorter than w {it["w"]}')
                for q,g in enumerate(it.get("goals",[])):
                    a=max(in_box(g[:2],it["c"],it["yaw"],it["l"],it["w"]))
                    if a>8: E(f"goal {q} stands {a:.1f} m outside its field")
    if t=="paint" and ("line" in it)==("poly" in it): E('needs "line" (with its width "w") or "poly", one of the two')
    if t=="gate" and it.get("open") is False: Wn("gate is shut: right only if the public cannot use it")
def check(path,seen=None,quiet=False):
    """returns (sites, errors, warnings); every message names file, site and item"""
    er,wn,out=[],[],[]; seen={} if seen is None else seen; path=Path(path); f=path.name
    try: d=json.loads(path.read_text(encoding="utf8"))
    except (OSError,ValueError) as e: return [],[f"{f}: cannot be read: {e}"],[]
    if not isinstance(d,dict) or not isinstance(d.get("sites"),list): return [],[f'{f}: must be {{"sites":[...]}}'],[]
    for k in d:
        if k not in("sites","note"): er.append(f'{f}: unknown field "{k}" beside "sites"')
    for n,s in enumerate(d["sites"]):
        if not isinstance(s,dict): er.append(f"{f}: site {n} must be {{...}}"); continue
        nm=s.get("id"); at=f"{f}: site {nm if isinstance(nm,str) else n}"; e0=len(er)
        if not isinstance(nm,str) or not re.fullmatch(r"[a-z0-9_]+",nm): er.append(f'{at}: "id" must be small letters, digits and _, is {nm!r}')
        elif nm in seen: er.append(f"{at}: this id is used twice (also in {seen[nm]})")
        else: seen[nm]=f
        for b in fields(s,*SITE): er.append(f"{at}: {b}")
        m=s.get("missing",[])
        if not isinstance(m,list) or not all(isinstance(q,str) for q in m): er.append(f'{at}: "missing" must be a list of texts')
        I=s.get("items")
        if not isinstance(I,list): er.append(f'{at}: "items" must be a list'); continue
        e1=len(er)
        for i,it in enumerate(I):
            who=f"{at}, item {i} ({it.get('t') if isinstance(it,dict) else '?'})"
            item(it,i,lambda q,w=who:er.append(f"{w}: {q}"),lambda q,w=who:wn.append(f"{w}: {q}"))
        if len(er)>e1: continue
        if len(er)==e0:
            for i,it in enumerate(I):
                far=max((math.hypot(p[0]-s["at"][0],p[1]-s["at"][1]) for p in spots(it)),default=0)
                if far>900: er.append(f'{at}, item {i} ({it["t"]}): lies {far:.0f} m from the site\'s "at"')
        if len(er)==e0:
            L=[(it["line"],i) for i,it in enumerate(I) if it["t"] in("fence","wall","hedge")]+[(it["backstop"],i) for i,it in enumerate(I) if it.get("backstop")]
            for i,it in enumerate(I):
                if it["t"]=="gate":
                    c=[(*near_line(it["at"],q),j) for q,j in L]; lone=min((q[0] for q in c),default=1e9)
                    # a gap may be left for the gate in the fence, so look half its width away
                    if lone>it["w"]/2+1.2: er.append(f'{at}, item {i} (gate): no fence or wall within reach (nearest {lone:.1f} m)' if c else f"{at}, item {i} (gate): the site has no fence or wall"); continue
                    a=min((turn(q[1],it["yaw"]) for q in c if q[0]<=it["w"]/2+1.2),default=0)
                    if a>30: wn.append(f'{at}, item {i} (gate): yaw {it["yaw"]} is {a:.0f} degrees off the fence it stands in; yaw is the bearing ALONG the fence')
                if it["t"]=="other": wn.append(f'{at}, item {i} (other): "{it["what"]}" is not drawn: tell the coordinator')
                if it["t"]=="fence":
                    for a,b in zip(it["line"],it["line"][1:]):
                        if math.hypot(a[0]-b[0],a[1]-b[1])<.15: wn.append(f"{at}, item {i} (fence): points {a} and {b} are closer than 15 cm")
            out.append(s)
    return out,er,wn
def inside(p,P):
    o=False
    for a,b in zip(P,P[1:]+P[:1]):
        if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: o=not o
    return o
def same(a,b):
    """is b the thing a describes? None, or how far apart in metres (for lines: the length they share, as text)"""
    if a["t"]!=b["t"]: return None
    t=a["t"]; d=lambda p,q:math.hypot(p[0]-q[0],p[1]-q[1]); mid=lambda P:(sum(q[0] for q in P)/len(P),sum(q[1] for q in P)/len(P))
    if t in("court","field"):
        if "home" in a or "home" in b: return f"{d(a['home'],b['home']):.1f} m apart" if "home" in a and "home" in b and d(a["home"],b["home"])<5 else None
        return f"centres {d(a['c'],b['c']):.1f} m apart" if max(in_box(a["c"],b["c"],b["yaw"],b["l"],b["w"]))<0 or max(in_box(b["c"],a["c"],a["yaw"],a["l"],a["w"]))<0 else None
    if t in("fence","wall","hedge"):
        n=0
        for p,q in zip(a["line"],a["line"][1:]):
            L=d(p,q); m=max(1,round(L)); br=math.degrees(math.atan2(q[0]-p[0],p[1]-q[1]))
            for k in range(m):
                g=near_line([p[0]+(q[0]-p[0])*(k+.5)/m,p[1]+(q[1]-p[1])*(k+.5)/m],b["line"]); n+=L/m if g[0]<2 and turn(g[1],br)<20 else 0
        return f"run side by side for {n:.0f} m" if n>3 else None
    if t in("surface","pool","bed"): A,B=a["poly"],b["poly"]; return f"middles {d(mid(A),mid(B)):.1f} m apart" if inside(mid(A),B) or inside(mid(B),A) else None
    if t=="track": e=d(mid(a["line"]),mid(b["line"])); return f"{e:.1f} m apart" if e<8 else None
    if t!="gate" and a.get("kind")!=b.get("kind"): return None
    p,q=(o.get("c") or o.get("at") for o in(a,b)); return f"{d(p,q):.1f} m apart" if p and q and d(p,q)<2 else None
def twice(files):
    """files: [(name, sites)]. The same place described in two files, item by item. Sites may lie in any file: zones are only a way to share the work"""
    out=[]; box=lambda s:[f([p[k] for it in s["items"] for p in spots(it)] or [s["at"][k]]) for f in(min,max) for k in(0,1)]; F=[(n,s,box(s)) for n,S in files for s in S]
    for i,(f,s,a) in enumerate(F):
        for g,r,b in F[i+1:]:
            if f==g: continue
            if math.hypot(s["at"][0]-r["at"][0],s["at"][1]-r["at"][1])<15: out.append(f"{f}: site {s['id']} and {g}: site {r['id']} are at the same place")
            if a[0]>b[2]+3 or b[0]>a[2]+3 or a[1]>b[3]+3 or b[1]>a[3]+3: continue
            for m,x in enumerate(s["items"]):
                for n,y in enumerate(r["items"]):
                    w=same(x,y)
                    if w: out.append(f"{f}: site {s['id']}, item {m} and {g}: site {r['id']}, item {n}: the same {x['t']}{' ('+str(x.get('kind') or x.get('sport') or x.get('mat'))+')' if x.get('kind') or x.get('sport') or x.get('mat') else ''} twice? {w}")
    return out
def main(a):
    seen={}; bad=0; got=[]
    for p in a:
        s,e,w=check(p,seen); bad+=len(e); got.append((Path(p).name if len({Path(q).name for q in a})==len(a) else str(p),s))
        for q in w: print("note ",q)
        for q in e: print("ERROR",q)
        n={}
        for k in s:
            for it in k["items"]: n[it["t"]]=n.get(it["t"],0)+1
        print(f"{p}: {len(s)} good sites, {sum(k['checked'] for k in s)} checked, {len(e)} errors, {len(w)} notes;",", ".join(f"{v} {k}" for k,v in sorted(n.items())) or "no items")
    for q in twice(got): print("TWICE",q)
    return 1 if bad else 0
if __name__=="__main__":
    if len(sys.argv)<2: sys.exit(__doc__)
    sys.exit(main(sys.argv[1:]))
