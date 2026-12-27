"""7th and H Streets NW (Chinatown): street furniture set by hand where the generic rules of props.py put it wrong. props.tile() calls override() for every tile, props.signals() calls timing().
Pole positions: DC street-light inventory (the four combined signal and lamp poles), 2025 aerial, photographs of all four corners. The city's signal list gives this junction ALL_PED_PHASE = Barnes Dance and no turn on red.
The NO TURNS plates, lit no-turn signs, arch floodlights and DIAGONAL CROSSING plates are modelled in landmarks/arch.mjs, which holds the same pole positions.
run: .venv/bin/python pipeline/props_chinatown.py      (tiles 4_-5, 4_-4 and 5_-5 only, and landmarks/_ct_street.json: bake ct_street after it; patches this one junction in signals.json, touches no other file)"""
import math,json
from pathlib import Path
SID=65594
# Chinatown's own street lamps (maroon post on a green foot, green lantern) and red litter bins: H Street from 8th to 5th, 7th Street from G to I. Seen in photographs of
# 600-618, 711-719 and the 500 block of H and of 714 and 803 7th Street. They stand where the city inventory has its globe lamps and are modelled in landmarks/ct_street.mjs.
FURN=Path(__file__).resolve().parent.parent/"landmarks/_ct_street.json"; LAMPS={}; BINS={}
red=lambda x,z: (1040<x<1400 and -1162<z<-1130) or (1138<x<1172.5 and -1250<z<-1006)
R=lambda dx,dz: math.atan2(dx,dz)
N,S,E,W=(0,-1),(0,1),(1,0),(-1,0)
# corner: mast pole (x, z, arm direction), second post, traffic each faces, crossings seen from each pole
MAST={"SE":(1166.9,-1136.5,N,W),"NW":(1143.1,-1155.9,S,E),"NE":(1164.5,-1160.7,W,S),"SW":(1145.9,-1131.7,E,N)} # .., arm, direction the lamps face
POST={"NE":(1169.9,-1156.0,W),"SE":(1165.6,-1130.4,N),"SW":(1142.3,-1136.2,E),"NW":(1147.3,-1161.2,S)}
WALK={"mSE":[N],"pSE":[W,(-1,-1)],"mNW":[S],"pNW":[E,(1,1)],"mNE":[W],"pNE":[S,(-1,1)],"mSW":[E],"pSW":[N,(1,-1)]}
def timing(g):
    """east-west 32 s, north-south 22 s, then every walk signal together, diagonals too, while all traffic is held"""
    if g["id"]!=SID: return
    o=round((g["x"]*.055+g["z"]*.06)%100); g["cycle"]=100; ew=g["L"][0]["p"] if abs(math.sin(math.radians(g["L"][0]["b"])))>.7 else 1-g["L"][0]["p"]
    P=[None,None,[(o+66)%100,28]]; P[ew]=[o,32]; P[1-ew]=[(o+38)%100,22]; g["phases"]=P
    for l in g["L"]: l["wp"]=2; l["clr"]=20
def override(out,add,gy,text,TID,CID,SIGS,inside):
    if not (inside(1156,-1146) or inside(1156,-1020) or inside(1300,-1146)): return
    nm={v:k for k,v in TID.items()}; drop=set(); lamp={"globe1","globe2","tear1","tear2","cobra"}
    box=lambda x,z,m=0: 1138-m<x<1172.5+m and -1166<z<-1127
    zone=lambda x,z: (1070<x<1262 and -1160<z<-1132) or (1142<x<1170 and -1256<z<-1036)
    gone={"mast7","mast10","sigpost","sighead","pedhead","blade","trash","recycle","banner","tear1","tear2","cobra","sign","post","globe1"}
    L=[(k,nm[r[0]],r[1],r[2],r[5]) for k,r in enumerate(out) if nm[r[0]] in lamp and zone(r[1],r[2])]
    for k,r in enumerate(out):
        t=nm[r[0]]; x,z=r[1],r[2]
        if box(x,z) and t in gone: drop.add(k)
        if t=="globe1" and min(math.hypot(x-a,z-b) for a,b in((1184.9,-1156),(1190.65,-1136.6)))<1: drop.add(k) # arch floodlight poles, modelled with the arch
        if t=="globe1" and r[5]<.95 and zone(x,z): drop.add(k) # lamps of the old inventory, replaced by the 16 ft globes
        if t=="cobra" and zone(x,z) and z>-1200: drop.add(k)
    kept=[(q[2],q[3]) for q in L if q[0] not in drop]; lost=[(q[2],q[3]) for q in L if q[0] in drop]; near=lambda P,x,z,d: any(math.hypot(a-x,b-z)<d for a,b in P)
    for k,r in enumerate(out):
        if nm[r[0]] in("banner","sign") and near(lost,r[1],r[2],.4) and not near(kept,r[1],r[2],.4): drop.add(k)
    for k,r in enumerate(out):
        if nm[r[0]]=="pylon" and box(r[1],r[2],12): out[k]=(r[0],1172.6,-1134.7,gy(1172.6,-1134.7))+tuple(r[4:]) # M pylon by the kerb west of the arch, clear of its plinth
    out[:]=[r for k,r in enumerate(out) if k not in drop]
    lanterns(out,nm)
    if not inside(1156,-1146): return
    g=next(g for g in SIGS if g["id"]==SID); C=g["cycle"]*10; PH=g["phases"]; ew=g["L"][0]["p"] if abs(math.sin(math.radians(g["L"][0]["b"])))>.7 else 1-g["L"][0]["p"]
    def veh(x,z,f,y,lift): s,d=PH[ew if f in(E,W) else 1-ew]; add("sighead",x+f[0]*.13,z+f[1]*.13,R(*f),y=y,lift=lift,a=C,b=int(s*10),c=d*10,d=40)
    def ped(x,z,v,y): s,d=PH[2]; m=math.hypot(*v); add("pedhead",x+v[0]/m*.13,z+v[1]/m*.13,R(*v),y=y,lift=2.25,a=C,b=int(s*10),c=d*10,d=200)
    for k,(x,z,a,f) in MAST.items():
        y=gy(x,z); add("mast7",x,z,math.atan2(-a[1],a[0]),y=y); add("tear1",x,z,R(*a),y=y,a=1); veh(x+a[0]*5.0,z+a[1]*5.0,f,y,4.95); veh(x,z,f,y,3.1)
        for v in WALK["m"+k]: ped(x,z,v,y)
        add("sign",x+f[0]*.17,z+f[1]*.17,R(*f),y=y,lift=2.72,sx=.61,sy=.61,a=CID["noright"])
        if k in("NW","SE"): add("blade",x+.13,z,0,y=y,lift=4.86,sx=.442,a=text("N:H:ST:NW")); add("blade",x,z+.13,math.pi*1.5,y=y,lift=5.12,sx=.606,a=text("N:7TH:ST:NW"))
    for k,(x,z,f) in POST.items():
        y=gy(x,z); add("sigpost",x,z,0,y=y); veh(x,z,f,y,3.1)
        for v in WALK["p"+k]: ped(x,z,v,y)
    for t,x,z,f in(("trash",1165.3,-1162.4,W),("recycle",1165.35,-1163.3,W),("trash",1145.2,-1158.6,S),("trash",1143.0,-1134.9,N),("trash",1168.9,-1133.3,W)): add(t,x,z,R(*f))
    lanterns(out,nm)
    g["pc"]=[dict(x=x,z=z,used=1) for x,z,*_ in MAST.values()]
def lanterns(out,nm):
    """takes the globe lamps and black bins of Chinatown out of the props and notes where they stood; full-size lamps first, then nothing within 9 m on the same side"""
    L=sorted((r for r in out if nm[r[0]] in("globe1","globe2") and red(r[1],r[2])),key=lambda r:(-r[5],nm[r[0]],r[1],r[2])); B=[r for r in out if nm[r[0]]=="trash" and red(r[1],r[2])]
    for r in L:
        if all(math.hypot(r[1]-a,r[2]-b)>9 for a,b in LAMPS): LAMPS[round(float(r[1]),2),round(float(r[2]),2)]=(round(float(r[3]),2),round(float(r[4]),3))
    for (a,b),v in list(LAMPS.items()): LAMPS[a,b]=v[:2]+(int(len(v)>2 and v[2] or any(math.hypot(r[1]-a,r[2]-b)<.7 for r in out if nm[r[0]] not in("globe1","globe2","banner","trash"))),) # 1: something else hangs on this post, so no banner
    for r in B: BINS[round(float(r[1]),2),round(float(r[2]),2)]=(round(float(r[3]),2),round(float(r[4]),3))
    pos=[(r[1],r[2]) for r in L]; out[:]=[r for r in out if not(nm[r[0]] in("globe1","globe2","trash") and red(r[1],r[2])) and not(nm[r[0]] in("banner","sign") and any(math.hypot(r[1]-a,r[2]-b)<.4 for a,b in pos) and not any(math.hypot(r[1]-a,r[2]-b)<.4 for a,b in LAMPS))]
if __name__=="__main__":
    import props as p; from config import OUT; from props_chinatown import LAMPS,BINS # the copy props.py works with
    p.setup()
    for ij in((4,-5),(4,-4),(5,-5)): r=p.tile(ij); print(ij,sum(r[1].values()))
    g=next(g for g in p.SIGS if g["id"]==SID); f=OUT/"signals.json"; d=json.loads(f.read_text()); s=next(s for s in d["signals"] if s["id"]==SID); s["cycle"]=g["cycle"]; s["phases"]=g["phases"]
    for a,b in zip(s["legs"],g["L"]): a["wp"]=b["wp"]; a["clr"]=b["clr"]
    f.write_text(json.dumps(d,separators=(",",":"))); print(s)
    # posts that carry a plate of the street-sign layer (pipeline/signs.py) get no banner either
    import dcb; plates=[]
    for i,j in((4,-5),(4,-4),(5,-5)):
        q=OUT/f"signs/{i}_{j}.bin"
        if q.exists(): b=dcb.read(q)[1]["p"]; plates+=[(i*256+a/64,j*256+c/64) for a,_,c in b.reshape(-1,3)]
    for (a,b),v in list(LAMPS.items()): LAMPS[a,b]=v[:2]+(int(bool(v[2]) or any(math.hypot(a-x,b-z)<.8 for x,z in plates)),)
    FURN.write_text(json.dumps(dict(lamps=[(*k,*v) for k,v in sorted(LAMPS.items())],bins=[(*k,*v) for k,v in sorted(BINS.items())]),separators=(",",":"))); print(len(LAMPS),"lamps",len(BINS),"bins")
