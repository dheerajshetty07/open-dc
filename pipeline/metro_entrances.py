"""Street entrances of the Metro -> public/data/metro_entrances.json. Read by src/models/props/entrance.js (geometry), src/modules/metro.js (way in and out) and pipeline/props.py (keeps furniture off the pits).
Plans: 2025 aerial, 2023 footprints of the glass canopies, OSM escalators, LiDAR heights. Canopies: only where LiDAR and WMATA agree that one stands (the Mall, Archives and Capitol South pits are still open to the sky).
lanes, from the rider's left: s stairs, d escalator down, u escalator up. can: glass canopy, metres in front of the edge, length, width. pyl: M pylon in the local frame (x right, z towards the rider), None = no pylon.
run: .venv/bin/python pipeline/metro_entrances.py
Without raw/: `--ask p.json` writes the points whose ground height is needed; ask the running game for app.groundY at each (the published ground tiles) and give the list of heights back with `--with h.json`. Entrances whose row did not change keep the heights they have."""
import json,math,sys
from config import OUT
PIT=[ # station, exit, x, z of the top edge, down x, down z, width, length, lanes, style, extras. can = metres of canopy in front of the edge, length, width, axis to the rider's right, crown front/middle/back (LiDAR, docs/metro_truth_entrances.md A3)
("Foggy Bottom-GWU","23rd St and I St",-1313.8,-1264.7,-1,0,7.5,14,"sddu","canopy",dict(can=[5,21,11.5,-.8,5.9,5.6,4.4],pyl=[5.6,6.4],nb=-1)),
("Smithsonian","National Mall",594.8,45.8,-1,0,7.5,14.2,"sddu","open",dict(cham=1.2,wall=["This station is dedicated","to","CARMEN E. TURNER"],pn=["Smithsonian","National Mall"],pyl=[-.9,7.2,.785],hedge=1,gravel=1,newel="steel")),
("Archives-Navy Memorial-Penn Quarter","7th St and Pennsylvania Ave",1103.2,-493.6,1,0,8.6,12.8,"dduu","open",dict(pn=["Archives-Navy Mem'l-","Penn Quarter Station"],pw=[1145.2,-470.5],name="Archives-Navy Mem'l-Penn Quarter Station")),
("Dupont Circle","Dupont Circle South",-702.1,-2121.7,.2,-.98,6,14,"ddu","canopy",dict(can=[4.2,19,7.8,.9,5.4,5.2,4.3],pw=[-700.5,-2154.5],nb=-1)),
("Dupont Circle","Q St",-822.6,-2388.5,.83,.557,6.7,21,"ddu","bowl",dict(R=10.6,mouth=1,pyl=[6.4,3.2])),
("Gallery Pl-Chinatown","9th St and G St",996.2,-951.2,0,-1,5.75,14,"ddu","canopy",dict(can=[7,22.8,8.5,-.5,5.6,5.4,4.2],pw=[989.4,-971.6],nb=-1)),
("Gallery Pl-Chinatown","7th St and H St",1186.5,-1126.45,-1,0,6,12.5,"ddu","open",dict(pw=[1172.6,-1134.7],welcome=1,brick=1)), # under the rotunda (landmarks/ct_galleryplace.mjs). Two Commons photographs taken inside place the parapet: west end x 1174.0 +- 1.2, z -1129.5 to -1123.4; the top is Metro's own point (GTFS 1187.7, -1125.4). Three machines follow from the width

("Capitol South","1st St and C St SE",2531.3,425.4,0,1,8.2,16.1,"sddu","open",dict(cham=1.3,mouth=1,pyl=[5.4,3.2])),
("Eastern Market","Pennsylvania Ave and 7th St",3426,586.2,-.88,-.47,6.2,14,"ddu","canopy",dict(can=[5.5,23.2,12.5,-1,6.2,6,4.5],pyl=[5.5,5.5],nb=-1)),
("U Street","10th St and Vermont Ave",804.7,-3024.8,0,-1,4.4,13,"du","open",dict(pn=["U St/African-Amer Civil War","Memorial/Cardozo Station"],pyl=[3.9,2.4],name="U St/African-Amer Civil War|Memorial/Cardozo Station",cham=.9)),
("U Street","13th St",525.7,-3034.3,1,0,4.4,14,"du","canopy",dict(can=[3.5,20.8,7.5,0,5.4,5,3.8],pn=["U St/African-Amer Civil War","Memorial/Cardozo Station"],pyl=[-4.6,4.2],name="U St/African-Amer Civil War|Memorial/Cardozo Station",cham=.9,nb=-1)),
("Waterfront","4th St and M St",1533.9,1386.5,0,1,4.4,14,"du","canopy",dict(can=[4.5,19.5,10.8,0,5.4,5.3,4.3],pyl=[5.4,5.6],nb=1)),
("Navy Yard-Ballpark","New Jersey Ave",2673,1424.2,-1,0,4.4,13,"du","canopy",dict(can=[4.3,20.4,10.5,0,5.8,5.4,4.4],pw=[2679.3,1428.6])),
("Metro Center","12th St and G St",636.8,-1000.3,0,-1,5.8,13.6,"sdu","canopy",dict(can=[6,22.5,8.8,0,6,5.5,4.3],pyl=[-5.4,5.4],welcome=1)),
("Judiciary Square","4th St and D St",1670.25,-638.4,0,-1,7.5,13.6,"sddu","canopy",dict(can=[6.2,18.9,11.2,0,5.5,5.2,4.2],pyl=[5.6,6.6])),
("Judiciary Square","National Building Museum",1534.5,-850.3,0,1,8.4,19.5,"du","open",dict(cham=.6,pyl=[5.6,2.2])),
("Shaw-Howard U","7th St and S St",1175.75,-2779.5,0,1,4.4,13.5,"du","canopy",dict(can=[4.5,20.5,8.5,0,5.5,5.1,4],pyl=[4.4,4.6])),
("Shaw-Howard U","8th St and R St",1090.5,-2583.6,1,0,4.4,13,"du","canopy",dict(can=[4.2,20.8,8.2,0,5.5,5.1,4],pyl=[4.9,4.4])),
("Smithsonian","Independence Ave",577.55,236,1,0,4.8,9.5,"du","canopy",dict(can=[4.35,13.4,7.8,1.1,4.9,4.6,4.1],pw=[600.6,231.2])), # 163 laser pulses of 2018 on the steps: they leave the ground at x 579.16 and span z 233.5 to 238.5
("L'Enfant Plaza","7th St and Maryland Ave",1192.97,360.1,-.934,.355,6,14.4,"ddu","canopy",dict(can=[4.8,23.5,11.8,0,5.8,5.5,4],pyl=[5.4,6.4],nb=-1)),
]
IN=[ # entrances inside buildings: station, exit, facade point, yaw of the outward normal, skin. Those in OPEN are wells under an arcade or a cut-back corner
("L'Enfant Plaza","D St between 6th and 7th St SW",1246.39,531.93,-3.1412,"conc"),("L'Enfant Plaza","9th and D St SW",1011.64,560.11,1.5708,"conc"),("Navy Yard-Ballpark","Half St and M St SE",2421.0,1490.3,-1.5708,"conc"),
("NoMa-Gallaudet U","M St at Delaware Ave NE",2726.67,-1806.15,.0182,"conc"),("NoMa-Gallaudet U","2nd St and N St NE",2764.83,-1973.0,-1.8267,"conc"),
("Mt Vernon Sq","7th St and M St",1141.84,-1768.93,1.5721,"conc"),("Farragut North","L St and Connecticut Ave NE corner",-400.19,-1601.49,-1.1453,"stone"),("Farragut North","L St and Connecticut Ave SW corner",-426.35,-1563.5,1.9918,"stone"),
("Farragut North","17th St and K St",-336.6,-1470.13,-.0049,"stone"),("Farragut West","18th St and I St",-575.1,-1335.6,1.5686,"stone"),("Farragut West","17th St and I St",-342.4,-1301.45,-3.129,"stone"),
("McPherson Square","Vermont Ave and I St",33.38,-1288.53,1.1409,"stone"),("McPherson Square","14th St and I St",268.4,-1262.3,1.5641,"stone"),
("Union Station","1st St NE, south",2427.4,-987.7,-1.8464,"conc"), # GTFS 2428.2, -987.7; the wall is where the 2018 laser ground ends under the deck; raw concrete in a photograph of 2003
("Metro Center","11th St and G St SE corner",727.56,-952.72,-1.5678,"stone"),("Metro Center","13th St and G St SE corner",503.45,-947.58,-1.5708,"stone"),("Gallery Pl-Chinatown","7th St and F St",1165.3,-893.0,-1.5708,"stone"),
("Union Station","1st St NE, station front",2420.15,-890.6,-1.85,"white"),("Metro Center","12th St and F St",578.62,-857.37,-3.1412,"stone"),("Federal Triangle","12th St, Reagan Building",562.82,-484.78,1.5141,"white"),("Federal Center SW","3rd St and D St SW",1719.4,513.39,1.5708,"conc"),
]
# open wells. W, H opening; D depth and HW half width of the space behind; col kind, size, spacing; well: top edge x, z in the frame of the facade and the direction of descent (0 in, -1 to the rider's left, 1 right, 2 out)
def og(W,H,D,HW,col,well,lanes,w=4.4,**k): return dict(W=W,H=H,D=D,HW=HW,col=col,well=well,lanes=lanes,w=w,**k)
# sources of the wells: OSM escalators and GTFS points in docs/metro_truth_entrances.md A6. Union Station front: top 2433, -897 (GTFS), other end 2425, -881 (OSM); two Commons photographs of 2018 show it falling south towards the plaza
OPEN={
("Farragut West","18th St and I St"):og(10.2,5.2,10,9,["round",.55,4.6],[-.7,-4.9,-1],"ddu",6.4,wall="#a9a69d",colc="#c9c5ba",sof="#d8d3c6",floor="slab",rail=1),
("Farragut West","17th St and I St"):og(8,4.4,8,7,["square",.8,7.4],[-1.2,-3.6,1],"du",wall="#a59c8c",colc="#b3aa99",sof="#cfc8b8",floor="slab"),
("Farragut North","L St and Connecticut Ave NE corner"):og(9.6,5,8,8,["pier",1.2,4.8],[2.7,-3.9,-1],"du",wall="#b9aa90",colc="#b59f7f",sof="#e6e1d4",floor="slab",bright=1),
("Farragut North","L St and Connecticut Ave SW corner"):og(8.6,4.6,8.5,7.5,["square",1.0,7.8],[-.3,-4.9,-1],"du",wall="#b7ab97",colc="#a8916f",sof="#d9d2c2",floor="slab"),
("Farragut North","17th St and K St"):og(9,4.6,12,7,None,[-.3,-5.2,0],"du",wall="#aaa598",colc="#aaa598",sof="#cfc9bb",floor="slab",gate=1),
("McPherson Square","Vermont Ave and I St"):og(9.2,4.8,11,6.5,["square",1.0,8.4],[0,-3.6,0],"ddu",6.4,wall="#aea797",colc="#b5ab97",sof="#dcd7ca",floor="slab"),
("McPherson Square","14th St and I St"):og(6.4,4.2,10,5,None,[0,-3.4,0],"du",wall="#b2ab9c",colc="#b5ab97",sof="#d6d0c2",floor="slab"),
("Metro Center","11th St and G St SE corner"):og(6.8,4.4,10,5,["square",.9,6.0],[0,-3.4,0],"du",wall="#a9a498",colc="#a49a8b",sof="#d2ccbe",floor="slab"),
("Metro Center","13th St and G St SE corner"):og(7.2,4.4,10,5.5,["square",.9,6.4],[0,-3.4,0],"du",wall="#9d9d9a",colc="#a7a6a1",sof="#d2ccbe",floor="slab"),
("Metro Center","12th St and F St"):og(16.8,5.4,11,10,["square",1.1,5.5],[0,-4.6,0],"du",wall="#a79a92",colc="#a88f86",sof="#cdc2b6",floor="slab",band="#8d9296"),
("Gallery Pl-Chinatown","7th St and F St"):og(13.6,5.8,12,8.5,["pier",1.5,6.2],[0,-5.6,0],"sdu",5.8,wall="#a59a86",colc="#b3a184",sof="#4b4740",floor="brick",coffer=1,out=3.4),
("Navy Yard-Ballpark","Half St and M St SE"):og(10,3.6,12,8,None,None,"",wall="#a6a29a",colc="#a6a29a",sof="#dedbd2",floor="hex",hall=1),
("L'Enfant Plaza","D St between 6th and 7th St SW"):og(12,4.4,18.7,8,["pier",1.1,4.0],[0,-12.1,0],"du",wall="#9b978d",colc="#a9a392",sof="#8d8a84",floor="slab",title="CONSTITUTION CENTER"),
("Union Station","1st St NE, station front"):og(5.2,4.6,14.5,11,None,[-9.7,-10.6,1],"du",4.6,wall="#cfcac0",colc="#d5d0c6",sof="#d9d3c6",floor="slab",arch=1),
("Federal Triangle","12th St, Reagan Building"):og(4.6,3.1,22,5.4,None,[-2.8,-18.4,2],"du",wall="#c3b9a4",colc="#c9bfa9",sof="#cfc5b0",floor="slab",arch=1),
# 2018 laser through the glass roof: steps at x 1124 to 1129 on a 31 degree plane falling north, at street level near z -1753.4 (GTFS 1126.9, -1751.1). Stair on the right going down (photograph P28). The glass rotunda round it is not modelled; the door keeps its place
("Mt Vernon Sq","7th St and M St"):og(4.6,3.2,20,18,None,[-17.1,-16,1],"dus",5.4,wall="#d6d3ca",colc="#aaa49a",sof="#dedbd2",floor="slab",bright=1),
}
# what the facades in front of some portals need: out = metres the frame stands proud of the wall line, side = pylon on the left, plain = an awning covers the lintel, so no name on it
FIX={("Federal Center SW","3rd St and D St SW"):dict(out=.6),("Mt Vernon Sq","7th St and M St"):dict(out=.9),("Farragut North","L St and Connecticut Ave NE corner"):dict(out=.62),("NoMa-Gallaudet U","M St at Delaware Ave NE"):dict(side=1)}
PYL={("Farragut West","18th St and I St"):[-568.4,-1331.5],("Farragut North","17th St and K St"):[-344.6,-1466.2],("Gallery Pl-Chinatown","7th St and F St"):[1162.9,-886.3],("Metro Center","12th St and F St"):[586.9,-862.3]} # pylons at the kerb
# line stripes on the pylon from the top down, where the photographs differ from the usual order
STRIPES={("U Street",):"GY",("Shaw",):"GY",("Federal Triangle",):"BOS",("Metro Center",):"ROBS",("L'Enfant Plaza","7th"):"SOBYG",("L'Enfant Plaza","D St"):"GYBOS",("L'Enfant Plaza",):"SOBYG"}
LINES={"Foggy":"OSB","Smithsonian":"OSB","Archives":"YG","Dupont":"R","Gallery":"RYG","Capitol South":"OSB","Eastern":"OSB","U Street":"YG","Waterfront":"G","Navy":"G","Metro Center":"ROSB","Judiciary":"R","Shaw":"YG","L'Enfant":"OSBYG","Union":"R","NoMa":"R","Farragut North":"R","Farragut West":"OSB","McPherson":"OSB","Federal":"OSB","Mt Vernon":"YG"}
lines=lambda n: next(v for k,v in LINES.items() if n.startswith(k))
f=lambda v: round(float(v),2)
def table():
    """entries without heights"""
    E=[]
    for st,ex,x,z,dx,dz,w,l,n,k,o in PIT:
        m=math.hypot(dx,dz); E.append(dict(station=st,exit=ex,kind="canopy" if k=="canopy" else "open",style=k,x=x,z=z,yaw=round(math.atan2(-dx,-dz),4),down=[round(dx/m,4),round(dz/m,4)],w=w,len=l,n=sum(c!="s" for c in n),lanes=n,lines=lines(st),**o))
    for st,ex,x,z,yaw,sk in IN: E.append(dict(station=st,exit=ex,kind="portal",style="recess",x=x,z=z,yaw=yaw,down=[round(-math.sin(yaw),4),round(-math.cos(yaw),4)],w=4.6,len=0,n=2,lanes="du",lines=lines(st),skin=sk,pyl=[4.3,1.7]))
    for e in E:
        q=FIX.get((e["station"],e["exit"]),{}) if e["kind"]=="portal" else {}
        if "out" in q: e["x"]=f(e["x"]+math.sin(e["yaw"])*q["out"]); e["z"]=f(e["z"]+math.cos(e["yaw"])*q["out"])
        if "side" in q: e["pyl"]=[-e["pyl"][0],*e["pyl"][1:]]
        if "plain" in q: e["plain"]=1
        k=(e["station"],e["exit"])
        if k in OPEN: e.update(style="loggia",lg=OPEN[k],w=OPEN[k]["W"],lanes=OPEN[k]["lanes"],n=sum(c!="s" for c in OPEN[k]["lanes"])); e["pyl"]=[e["w"]/2+1.2,1.7]
        if k in PYL: e["pw"]=PYL[k]; del e["pyl"]
        e["st"]=next((v for q,v in STRIPES.items() if e["station"].startswith(q[0]) and (len(q)<2 or e["exit"].startswith(q[1]))),e["lines"].replace("OSB","OBS"))
    return E
def local(e,x,z): s,c=math.sin(e["yaw"]),math.cos(e["yaw"]); return e["x"]+c*x+s*z,e["z"]-s*x+c*z
def load():
    """for props.py: entrances and lifts as published"""
    J=json.loads((OUT/"metro_entrances.json").read_text()); return J["entrances"],J["elevators"]
def own(e):
    """the pylon in the frame of the entrance, without its height; pw = its place in the world"""
    if "pw" in e: x,z=e["pw"]; s,c=math.sin(e["yaw"]),math.cos(e["yaw"]); return [f(c*(x-e["x"])-s*(z-e["z"])),f(s*(x-e["x"])+c*(z-e["z"]))]
    p=list(e.get("pyl") or []); return p[:2]+(p[3:] if "y" in e else p[2:])
def main(g=None):
    if not g: import props; G=props.Ground(); g=lambda x,z: G.surf(x,z,0,1)
    old=json.loads((OUT/"metro_entrances.json").read_text()); E=table(); was={(e["station"],e["exit"]):e for e in old["entrances"]}
    for q in old["elevators"]: # the lift at 18th and I stands towards the kerb, clear of the arcade
        if q["station"]=="Farragut West" and math.hypot(q["x"]+576.75,q["z"]+1332.68)<9: q["x"],q["z"]=-571.6,-1326.8
    for i,e in enumerate(E):
        o=was.get((e["station"],e["exit"])) # y, pad, rim, ring and the pylon's frame are derived; anything else that differs means the entrance moved
        if "--with" in sys.argv and o and all(json.loads(json.dumps(v))==o.get(k) for k,v in e.items() if k not in("pw","pyl")) and set(o)-{"y","depth","pad","rim","ring","pyl"}<=set(e) and own(e)==own(o): E[i]=o; continue
        dx,dz=e["down"]; y=e["y"]=f(g(e["x"]-dx*.6,e["z"]-dz*.6)); h=e["w"]/2+.42; e["depth"]=f(max(0,e["len"]-1.6)*.57735); H=lambda x,z,k=1.6: f(min(k,max(-k,g(*local(e,x,z))-y)))
        # street heights relative to y at x = -1, 0, 1 half widths: landing rows towards the rider, then along the pit
        e["pad"]=[[H(k*h,q) for k in(-1,0,1)] for q in(4.2,2.8,1.4,0)]; e["rim"]=[[H(k*h,-e["len"]*q/6) for k in(-1,0,1)] for q in range(7)] if e["len"] else None
        if e["style"]=="bowl": R=e["R"]; e["ring"]=[[H(r*R*math.sin(a*math.pi/18),-R+r*R*math.cos(a*math.pi/18)) for a in range(36)] for r in(1.09,.72,.36)]
        if "pw" in e: e["pyl"]=own(e); del e["pw"]
        if e.get("pyl"): e["pyl"]=[*e["pyl"][:2],H(*e["pyl"][:2],4),*e["pyl"][2:]]
    if "--ask" in sys.argv: return
    note="x,z = middle of the top landing edge; yaw: local +z faces the approaching rider; down = unit direction of descent; escalators fall at 30 degrees from 1.6 m past the edge; pit is w wide, len long, depth deep at its far end. Written by pipeline/metro_entrances.py"
    (OUT/"metro_entrances.json").write_text(json.dumps(dict(note=note,entrances=E,elevators=old["elevators"]),separators=(",",":"))); print(len(E),"entrances",(OUT/"metro_entrances.json").stat().st_size)
    for e in E:
        if e["len"]: print(e["station"],e["exit"],"y",e["y"],"pyl",e.get("pyl"),"rim",min(map(min,e["rim"])),max(map(max,e["rim"])))
def cli(a):
    key=lambda x,z: f"{x:.3f},{z:.3f}"
    if "--ask" in a: P={}; main(lambda x,z: P.setdefault(key(x,z),0)); open(a[a.index("--ask")+1],"w").write(json.dumps([[*map(float,k.split(","))] for k in P])); print(len(P),"points")
    elif "--with" in a: H={key(x,z):y for x,z,y in json.load(open(a[a.index("--with")+1]))}; main(lambda x,z: H[key(x,z)]) # rows of x, z, height
    else: main()
if __name__=="__main__": cli(sys.argv)
