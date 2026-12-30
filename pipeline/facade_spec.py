"""Human-readable facade spec -> 32-byte style record. Field reference: docs/FACADES.md. Shader: src/core/facade.glsl.js."""
import re
MATS={"paint":0,"stucco":0,"wood":0,"marble":1,"limestone":2,"granite":3,"brick":4,"sandstone":5,"concrete":6,"precast":7,"bronze":8,"copper":9,"slate":10,"seam":11,"glass":12,"panel":0,"metal":0,"roof":23,"tile":24,"castiron":27,"rusticated":30}
WINDOWS={"none":0,"punched":1,"paired":2,"tripartite":3,"arched":4,"segmental":5,"ribbon":6,"curtain":7,"piers":8,"grid":9,"staggered":10,"balcony":12,"fins":13}
LINTELS={"none":0,"flat":1,"keystone":2,"hood":3,"arch":4,"surround":5,"soldier":6}
GROUNDS={"plain":0,"retail":1,"lobby":2,"arcade":3,"rowhouse":4,"monumental":5,"service":6,"colonnade":7}
CORNICES={"none":0,"band":1,"dentil":2,"bracketed":3,"corbelled":4,"overhang":5,"balustrade":6}
TOPS={"same":0,"arched":1,"attic":2,"glass":3}
FRAMES=["white","cream","black","darkbronze","bronze","aluminum","grey","darkgreen","verdigris","red","navy","wood","gold","charcoal","tan","blue"]
AWNINGS=["none","green","burgundy","navy","black","red","cream","blue","grey","orange","olive","brown","teal","yellow","taupe","plum"]
GLASS=["clear","grey","bronze","blue","green","bluegreen","dark","mirror"]
USES={"office":0,"home":1,"shop":2,"lobby":3}
DEFAULT=dict(wall="#b9a48a",wallMat="limestone",window="punched",lintel="none",bay=3.2,winW=.45,winH=.55,sill=.28,sillType=1,recess=.18,panes=[1,2],frame="white",glass="clear",awning="none",
 floor=3.4,groundH=4.2,ground="plain",shopBays=2,topFloors=0,topType="same",pilasters=0,cornice="band",corniceH=.9,beltGround=False,beltTop=False,beltEvery=False,quoins=False,balcony=False,rearBrick=True,stoop=False,canopy=False,upperAwnings=False,ac=False,bladeSigns=False,lit=3,blinds=2,use="office")
_hx=re.compile(r"^#[0-9a-fA-F]{6}$")
def rgb(h):
    if not _hx.match(h): raise ValueError("colour must be #rrggbb, got %r"%h)
    return [int(h[i:i+2],16) for i in (1,3,5)]
def b8(v): return max(0,min(255,int(round(v))))
def pick(table,v,name):
    if isinstance(table,dict):
        if v not in table: raise ValueError("%s: %r is not one of %s"%(name,v,sorted(table)))
        return table[v]
    if v not in table: raise ValueError("%s: %r is not one of %s"%(name,v,table))
    return table.index(v)
def split(entry):
    "an entry of facades/*.json -> the fields for encode(), and the fields facades.py handles itself: floors, fronts"
    s=dict(entry); floors=s.pop("floors",None); fronts=s.pop("fronts",[]); return s,floors,fronts
def front(w):
    "an entry of fronts -> the points on its walls (at: one [x,z], or a list of them) and the complete spec of those walls"
    s=dict(w); at=s.pop("at"); return at if isinstance(at[0],list) else [at],{**P[s["preset"]],**s}
def encode(spec,seed=0):
    unknown=set(spec)-set(DEFAULT)-set("preset base baseMat trim trimMat spandrel spandrelMat seed roof roofMat name shops nameAt nameStyle note entrance".split())
    if unknown: raise ValueError("unknown fields %s"%sorted(unknown))
    s={**DEFAULT,**spec}
    base=s.get("base",s["wall"]); trim=s.get("trim","#d8cfbd"); sp=s.get("spandrel",s["wall"])
    m=lambda k,d: pick(MATS,s.get(k,d),k)
    wm=m("wallMat","limestone"); bm=m("baseMat",s["wallMat"]); tm=m("trimMat","limestone"); sm=m("spandrelMat",s["wallMat"])
    r=[0]*32
    r[0:4]=rgb(s["wall"])+[wm|pick(GLASS,s["glass"],"glass")<<5]
    r[4:8]=rgb(base)+[bm|max(0,min(7,int(s["lit"])))<<5]
    r[8:12]=rgb(trim)+[tm|max(0,min(7,int(s["blinds"])))<<5]
    r[12:16]=rgb(sp)+[sm|pick(USES,s["use"],"use")<<5]
    r[16]=pick(WINDOWS,s["window"],"window")|pick(LINTELS,s["lintel"],"lintel")<<4
    r[17]=b8(s["bay"]*20); r[18]=b8(s["winW"]*255); r[19]=b8(s["winH"]*255)
    r[20]=b8(s["sill"]*255); r[21]=min(63,b8(s["recess"]/.03))|min(3,int(s["sillType"]))<<6
    c,w=s["panes"]; r[22]=max(1,min(15,c))|max(1,min(15,w))<<4
    r[23]=pick(FRAMES,s["frame"],"frame")|pick(AWNINGS,s["awning"],"awning")<<4
    r[24]=b8(s["floor"]*40); r[25]=b8(s["groundH"]*20)
    r[26]=pick(GROUNDS,s["ground"],"ground")|max(1,min(31,int(s["shopBays"])))<<3
    r[27]=min(3,int(s["topFloors"]))|pick(TOPS,s["topType"],"topType")<<2|min(7,int(s["pilasters"]))<<4
    r[28]=b8(s["corniceH"]*20)
    r[29]=pick(CORNICES,s["cornice"],"cornice")|bool(s["beltGround"])<<3|bool(s["beltTop"])<<4|bool(s["beltEvery"])<<5|bool(s["quoins"])<<6|bool(s["balcony"])<<7
    r[30]=bool(s["rearBrick"])|bool(s["stoop"])<<1|bool(s["canopy"])<<2|bool(s["upperAwnings"])<<3|bool(s["ac"])<<4|bool(s["bladeSigns"])<<5
    r[31]=int(s.get("seed",seed))&255
    return r
BR="#845043";LS="#d6ccb6"
P={ # presets: named starting points for rules and overrides
"row-victorian":dict(wall=BR,wallMat="brick",trim="#8b5a45",trimMat="sandstone",window="segmental",lintel="arch",bay=1.75,winW=.52,winH=.62,sill=.2,recess=.12,panes=[1,2],floor=3.5,groundH=1.1,ground="rowhouse",cornice="bracketed",corniceH=1.05,stoop=True,use="home",lit=3,blinds=4,frame="white"),
"row-brick-flat":dict(wall=BR,wallMat="brick",trim="#cfc6b4",trimMat="limestone",window="punched",lintel="flat",bay=1.8,winW=.5,winH=.58,sill=.22,recess=.11,floor=3.3,groundH=1.0,ground="rowhouse",cornice="corbelled",corniceH=.8,stoop=True,use="home",lit=3,blinds=4),
"row-federal":dict(wall="#8c5a4b",wallMat="brick",trim="#e2dccd",trimMat="paint",window="punched",lintel="keystone",bay=1.9,winW=.5,winH=.52,sill=.26,recess=.1,panes=[3,4],floor=3.1,groundH=.6,ground="rowhouse",cornice="dentil",corniceH=.55,stoop=True,use="home",lit=3,blinds=4),
"row-wardman":dict(wall="#8b5747",wallMat="brick",trim="#ddd6c6",trimMat="paint",window="paired",lintel="soldier",bay=2.9,winW=.66,winH=.5,sill=.26,recess=.1,panes=[1,2],floor=3.0,groundH=.9,ground="rowhouse",cornice="band",corniceH=.5,stoop=True,use="home",lit=3,blinds=4),
"row-stone":dict(wall="#b9a88c",wallMat="limestone",trim="#c8b99c",trimMat="limestone",window="arched",lintel="arch",bay=1.9,winW=.52,winH=.62,sill=.18,recess=.18,floor=3.6,groundH=1.2,ground="rowhouse",cornice="dentil",corniceH=1.0,stoop=True,use="home",lit=3,blinds=4),
"row-new":dict(wall="#74504a",wallMat="brick",trim="#3a3d40",trimMat="panel",window="punched",lintel="soldier",bay=2.4,winW=.62,winH=.62,sill=.14,recess=.12,panes=[2,1],frame="charcoal",floor=3.1,groundH=.7,ground="rowhouse",cornice="band",corniceH=.5,stoop=True,use="home"),
"house-frame":dict(wall="#d9d4c6",wallMat="wood",trim="#f0ede4",trimMat="paint",window="punched",lintel="surround",bay=2.4,winW=.4,winH=.5,sill=.28,recess=.06,floor=2.9,groundH=.7,ground="rowhouse",cornice="band",corniceH=.35,stoop=True,use="home",rearBrick=False),
"garage":dict(wall="#87604f",wallMat="brick",trim="#bdb6a8",trimMat="concrete",window="none",ground="service",bay=3.2,groundH=2.6,floor=2.8,cornice="none",corniceH=.25,lit=0,use="home"),
"apt-1920s-brick":dict(wall="#9b7058",wallMat="brick",base=LS,baseMat="limestone",trim=LS,trimMat="limestone",window="punched",lintel="keystone",bay=2.7,winW=.42,winH=.54,sill=.26,recess=.14,panes=[2,2],floor=3.05,groundH=4.0,ground="plain",topFloors=1,topType="same",cornice="dentil",corniceH=1.3,beltGround=True,beltTop=True,canopy=True,use="home",lit=4,blinds=4),
"apt-1920s-limestone":dict(wall="#d9cfb9",wallMat="limestone",base="#cfc4ac",baseMat="rusticated",trim="#ddd4c0",trimMat="limestone",window="paired",lintel="flat",bay=3.6,winW=.58,winH=.56,sill=.24,recess=.2,panes=[1,2],floor=3.2,groundH=4.6,ground="plain",topFloors=1,topType="arched",cornice="dentil",corniceH=1.5,beltGround=True,beltTop=True,canopy=True,use="home",lit=4,blinds=4),
"apt-garden":dict(wall="#8d5a4a",wallMat="brick",trim="#d9d2c2",trimMat="limestone",window="tripartite",lintel="soldier",bay=3.6,winW=.6,winH=.48,sill=.28,recess=.1,floor=2.8,groundH=3.0,ground="plain",cornice="band",corniceH=.6,use="home",lit=4,blinds=4),
"apt-artdeco":dict(wall="#c7a779",wallMat="brick",base="#3f3c3a",baseMat="granite",trim="#d9cdb2",trimMat="limestone",spandrel="#9b7a52",spandrelMat="brick",window="piers",bay=2.6,winW=.6,winH=.52,sill=.25,recess=.22,panes=[2,3],frame="black",floor=3.0,groundH=4.0,ground="plain",pilasters=1,cornice="band",corniceH=1.0,canopy=True,use="home",lit=4,blinds=4),
"apt-1960s":dict(wall="#c9beab",wallMat="brick",trim="#d8d2c4",trimMat="concrete",window="ribbon",bay=3.4,winW=.8,winH=.46,sill=.3,sillType=1,recess=.1,panes=[3,1],frame="aluminum",floor=2.75,groundH=3.6,ground="lobby",cornice="none",corniceH=.7,balcony=True,canopy=True,use="home",lit=4,blinds=4),
"apt-balcony":dict(wall="#cfc7b8",wallMat="concrete",trim="#dcd6ca",trimMat="concrete",window="balcony",bay=4.2,winW=.76,winH=.84,sill=.02,sillType=0,recess=1.2,panes=[3,1],frame="aluminum",floor=2.8,groundH=4,ground="lobby",cornice="none",corniceH=.8,canopy=True,use="home",lit=4,blinds=4),
"apt-2000s-brick":dict(wall="#905f50",wallMat="brick",base="#c9bfab",baseMat="precast",trim="#cfc6b4",trimMat="precast",window="paired",lintel="flat",bay=3.8,winW=.62,winH=.6,sill=.2,recess=.12,panes=[2,1],frame="charcoal",floor=3.05,groundH=5,ground="retail",topFloors=1,topType="glass",cornice="band",corniceH=.8,beltGround=True,balcony=True,use="home",lit=4,blinds=3),
"apt-2010s-glass":dict(wall="#4a4f54",wallMat="panel",base="#3b3e42",baseMat="panel",trim="#8f9499",trimMat="panel",spandrel="#5c6369",spandrelMat="panel",window="curtain",bay=3.6,winW=1,winH=.78,sill=.1,recess=.05,panes=[2,1],frame="charcoal",glass="blue",floor=3.05,groundH=5.2,ground="retail",cornice="none",corniceH=.9,balcony=True,use="home",lit=4,blinds=3),
"apt-2010s-panel":dict(wall="#6e6a66",wallMat="panel",base="#9c6248",baseMat="brick",trim="#b8b2a6",trimMat="panel",window="staggered",bay=3.1,winW=.5,winH=.72,sill=.08,sillType=0,recess=.14,panes=[2,1],frame="black",floor=3.05,groundH=5,ground="retail",cornice="none",corniceH=.7,use="home",lit=4,blinds=3),
"office-beauxarts":dict(wall="#d8ceb8",wallMat="limestone",base="#cdc2aa",baseMat="rusticated",trim="#dcd3bf",trimMat="limestone",spandrel="#5a5f58",spandrelMat="bronze",window="tripartite",lintel="flat",bay=4.4,winW=.66,winH=.62,sill=.2,recess=.28,frame="darkgreen",floor=3.7,groundH=5.6,ground="retail",topFloors=1,topType="arched",cornice="dentil",corniceH=1.7,beltGround=True,beltTop=True,use="office",lit=2,blinds=2),
"office-1930s":dict(wall="#d5cbb5",wallMat="limestone",base="#6b6a68",baseMat="granite",trim="#d8cfbb",trimMat="limestone",spandrel="#4c4f4b",spandrelMat="bronze",window="piers",bay=2.9,winW=.55,winH=.6,sill=.2,recess=.3,panes=[2,3],frame="darkbronze",floor=3.7,groundH=5.4,ground="retail",pilasters=1,cornice="band",corniceH=1.2,beltGround=True,use="office",lit=2,blinds=2),
"federal-classical":dict(wall="#dcd3bf",wallMat="limestone",base="#cfc5b0",baseMat="rusticated",trim="#e0d8c6",trimMat="limestone",window="punched",lintel="surround",bay=3.9,winW=.38,winH=.58,sill=.22,sillType=2,recess=.35,panes=[2,3],frame="darkgreen",floor=4.3,groundH=5.8,ground="monumental",topFloors=1,topType="attic",cornice="dentil",corniceH=2.0,beltGround=True,beltTop=True,rearBrick=False,use="office",lit=1,blinds=3),
"federal-stripped":dict(wall="#d9d0bc",wallMat="limestone",base="#8b8883",baseMat="granite",trim="#d9d0bc",trimMat="limestone",spandrel="#5b5a52",spandrelMat="bronze",window="piers",bay=3.6,winW=.46,winH=.62,sill=.2,recess=.45,panes=[2,4],frame="darkbronze",floor=4.0,groundH=5.4,ground="monumental",pilasters=1,cornice="band",corniceH=1.8,beltGround=True,rearBrick=False,use="office",lit=1,blinds=3),
"federal-brutalist":dict(wall="#b9b0a0",wallMat="concrete",trim="#b4ab9b",trimMat="concrete",window="grid",bay=3.1,winW=.66,winH=.62,sill=.2,sillType=0,recess=.75,panes=[1,1],frame="darkbronze",glass="bronze",floor=3.7,groundH=5.5,ground="colonnade",cornice="none",corniceH=1.6,rearBrick=False,use="office",lit=2,blinds=2),
"kst-concrete-grid":dict(wall="#cbc3b4",wallMat="precast",trim="#cbc3b4",trimMat="precast",window="grid",bay=3.0,winW=.72,winH=.6,sill=.22,sillType=0,recess=.5,panes=[1,1],frame="darkbronze",glass="bronze",floor=3.35,groundH=4.6,ground="retail",cornice="none",corniceH=1.0,rearBrick=True,use="office",lit=2,blinds=3),
"kst-ribbon":dict(wall="#c8bfae",wallMat="precast",trim="#c8bfae",trimMat="precast",window="ribbon",bay=3.05,winW=1,winH=.5,sill=.27,sillType=0,recess=.18,panes=[2,1],frame="darkbronze",glass="grey",floor=3.35,groundH=4.6,ground="retail",cornice="none",corniceH=1.1,use="office",lit=2,blinds=3),
"kst-piers":dict(wall="#d6cfc1",wallMat="precast",trim="#d6cfc1",trimMat="precast",spandrel="#3c3630",spandrelMat="metal",window="piers",bay=1.6,winW=.68,winH=.62,sill=.18,sillType=0,recess=.35,panes=[1,1],frame="darkbronze",glass="bronze",floor=3.35,groundH=5.0,ground="colonnade",cornice="band",corniceH=1.3,use="office",lit=2,blinds=2),
"kst-steelglass":dict(wall="#3b3733",wallMat="metal",trim="#3b3733",trimMat="metal",spandrel="#2f3033",spandrelMat="glass",window="curtain",bay=3.05,winW=1,winH=.66,recess=.04,panes=[2,1],frame="darkbronze",glass="bronze",floor=3.35,groundH=4.8,ground="colonnade",cornice="none",corniceH=.8,use="office",lit=2,blinds=3),
"office-1980s-brick":dict(wall="#94695a",wallMat="brick",base="#b9ab95",baseMat="granite",trim="#cbbda5",trimMat="precast",window="ribbon",bay=3.05,winW=1,winH=.52,sill=.24,sillType=1,recess=.12,panes=[2,1],frame="darkbronze",glass="grey",floor=3.4,groundH=4.8,ground="retail",cornice="band",corniceH=.9,beltEvery=True,pilasters=3,use="office",lit=2,blinds=2),
"office-pomo":dict(wall="#cdbfa6",wallMat="precast",base="#8d6f5c",baseMat="granite",trim="#ddd2bd",trimMat="precast",spandrel="#7f8a86",spandrelMat="metal",window="punched",lintel="keystone",bay=3.4,winW=.56,winH=.58,sill=.22,recess=.2,panes=[2,2],frame="darkgreen",glass="green",floor=3.5,groundH=5.4,ground="retail",topFloors=2,topType="arched",pilasters=3,cornice="dentil",corniceH=1.4,beltGround=True,beltTop=True,use="office",lit=2,blinds=2),
"office-pomo-piers":dict(wall="#d1c6b0",wallMat="limestone",base="#6f625a",baseMat="granite",trim="#d9cfbb",trimMat="limestone",spandrel="#56605f",spandrelMat="metal",window="piers",bay=3.2,winW=.64,winH=.6,sill=.2,recess=.3,panes=[2,1],frame="grey",glass="bluegreen",floor=3.55,groundH=5.6,ground="lobby",topFloors=1,topType="attic",pilasters=1,cornice="band",corniceH=1.4,beltGround=True,use="office",lit=2,blinds=2),
"office-glass":dict(wall="#8b939a",wallMat="metal",base="#3c4045",baseMat="granite",trim="#9ea4a8",trimMat="metal",spandrel="#5b6a74",spandrelMat="glass",window="curtain",bay=3.05,winW=1,winH=.8,recess=.03,panes=[2,1],frame="aluminum",glass="bluegreen",floor=3.7,groundH=6.0,ground="lobby",cornice="none",corniceH=1.0,canopy=True,rearBrick=False,use="office",lit=3,blinds=1),
"office-glass-fins":dict(wall="#a9adb0",wallMat="metal",base="#d1c7b4",baseMat="limestone",trim="#b9bdc0",trimMat="metal",spandrel="#8d979c",spandrelMat="glass",window="fins",bay=3.05,winW=1,winH=.84,recess=.03,panes=[2,1],frame="aluminum",glass="blue",floor=3.7,groundH=6.0,ground="lobby",cornice="none",corniceH=.9,canopy=True,rearBrick=False,use="office",lit=3,blinds=1),
"office-stone-glass":dict(wall="#d4c8b2",wallMat="limestone",base="#c9bda6",baseMat="limestone",trim="#d8cdb8",trimMat="limestone",spandrel="#4a555c",spandrelMat="glass",window="piers",bay=3.05,winW=.8,winH=.76,sill=.1,sillType=0,recess=.3,panes=[2,1],frame="charcoal",glass="bluegreen",floor=3.7,groundH=6.0,ground="retail",topFloors=2,topType="glass",cornice="none",corniceH=.9,rearBrick=False,use="office",lit=3,blinds=1),
"hotel-classic":dict(wall="#9d6c59",wallMat="brick",base=LS,baseMat="rusticated",trim="#dbd2be",trimMat="limestone",window="punched",lintel="keystone",bay=3.0,winW=.4,winH=.56,sill=.24,recess=.16,panes=[2,2],floor=3.2,groundH=5.4,ground="arcade",topFloors=2,topType="arched",cornice="dentil",corniceH=1.5,beltGround=True,beltTop=True,canopy=True,use="home",lit=4,blinds=5),
"hotel-modern":dict(wall="#cfc5b2",wallMat="precast",trim="#d6cdbb",trimMat="precast",window="punched",bay=3.5,winW=.58,winH=.56,sill=.24,sillType=0,recess=.16,panes=[2,1],frame="darkbronze",glass="grey",floor=2.95,groundH=5.0,ground="lobby",cornice="band",corniceH=.9,beltGround=True,canopy=True,use="home",lit=4,blinds=5),
"shop-victorian":dict(wall="#8a5648",wallMat="brick",base="#4a3a34",baseMat="castiron",trim="#d5cab4",trimMat="castiron",window="segmental",lintel="hood",bay=1.9,winW=.5,winH=.64,sill=.18,recess=.14,panes=[1,2],floor=3.6,groundH=4.1,ground="retail",shopBays=3,cornice="bracketed",corniceH=1.1,beltGround=True,use="home",lit=3,blinds=3,bladeSigns=True),
"shop-1920s":dict(wall="#b08a68",wallMat="brick",base="#c9bca2",baseMat="limestone",trim="#d9d0bc",trimMat="limestone",window="tripartite",lintel="flat",bay=4.4,winW=.72,winH=.56,sill=.24,recess=.14,floor=3.4,groundH=4.2,ground="retail",shopBays=1,cornice="band",corniceH=1.0,beltGround=True,use="office",lit=2,blinds=2,bladeSigns=True),
"shop-modern":dict(wall="#c2b8a6",wallMat="stucco",base="#54524e",baseMat="panel",trim="#8a8780",trimMat="panel",window="ribbon",bay=3.0,winW=1,winH=.5,sill=.26,sillType=0,recess=.12,panes=[2,1],frame="aluminum",floor=3.4,groundH=4.2,ground="retail",shopBays=2,cornice="none",corniceH=.8,use="office",lit=2,blinds=2),
"warehouse":dict(wall="#7f5649",wallMat="brick",trim="#b7ab98",trimMat="concrete",window="segmental",lintel="arch",bay=3.4,winW=.58,winH=.6,sill=.24,recess=.2,panes=[4,4],frame="black",floor=4.0,groundH=4.4,ground="retail",cornice="corbelled",corniceH=.9,use="office",lit=2,blinds=1),
"church":dict(wall="#8f8574",wallMat="granite",trim="#d3c9b5",trimMat="limestone",window="arched",lintel="arch",bay=4.6,winW=.3,winH=.72,sill=.16,recess=.4,panes=[2,4],frame="charcoal",glass="dark",floor=7.5,groundH=1.6,ground="plain",cornice="band",corniceH=.6,rearBrick=False,use="lobby",lit=1,blinds=0),
"school-brick":dict(wall="#905b4d",wallMat="brick",base="#c5b9a3",baseMat="limestone",trim="#dbd3c0",trimMat="limestone",window="tripartite",lintel="flat",bay=4.2,winW=.7,winH=.62,sill=.22,recess=.16,panes=[2,3],floor=4.1,groundH=4.3,ground="plain",cornice="dentil",corniceH=1.1,beltGround=True,quoins=True,rearBrick=False,use="office",lit=1,blinds=3),
"embassy-mansion":dict(wall="#ddd3bd",wallMat="limestone",base="#d2c7af",baseMat="rusticated",trim="#e1d8c5",trimMat="limestone",window="punched",lintel="surround",bay=2.9,winW=.42,winH=.62,sill=.16,sillType=2,recess=.24,panes=[2,3],floor=3.8,groundH=3.6,ground="monumental",topFloors=1,topType="attic",cornice="balustrade",corniceH=1.6,beltGround=True,quoins=True,rearBrick=False,use="home",lit=3,blinds=4),
"parking":dict(wall="#b7afa2",wallMat="concrete",trim="#b7afa2",trimMat="concrete",window="ribbon",bay=3.0,winW=1,winH=.46,sill=.36,sillType=0,recess=.6,panes=[1,1],frame="grey",glass="dark",floor=3.0,groundH=3.4,ground="service",cornice="none",corniceH=1.0,rearBrick=False,use="lobby",lit=3,blinds=0),
"institution-modern":dict(wall="#cfc6b6",wallMat="concrete",trim="#cfc6b6",trimMat="concrete",window="piers",bay=2.2,winW=.42,winH=.7,sill=.12,sillType=0,recess=.5,panes=[1,1],frame="darkbronze",glass="bronze",floor=3.8,groundH=4.8,ground="colonnade",cornice="overhang",corniceH=1.4,rearBrick=False,use="office",lit=2,blinds=2),
"blank-stone":dict(wall="#d5cbb6",wallMat="limestone",window="none",bay=4,floor=5,groundH=4.5,ground="plain",cornice="band",corniceH=1.2,beltGround=True,rearBrick=False,use="lobby",lit=1),
}
