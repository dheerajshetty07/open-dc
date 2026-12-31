"""Speed humps: public/data/humps.json for src/core/humps.js, which lifts the road surface there.
run: python pipeline/fetch_vec.py bumps && python pipeline/humps.py      about 1 min; needs public/data/ground and roads.bin.
Where they are: the city's list (raw/vec/bumps.json, DC Open Data, Traffic Calming). Direction, begin, end and white arrowheads: humps_seen.json, read off the 2025 aerial.
Kerb to kerb: from the road surface of the game. Height: the list has none, so 9 cm for all, a type default (FHWA Traffic Calming ePrimer: 3 to 4 inches for humps, 3 to 3.5 for tables)."""
import json,math,collections
from config import *
from street_fix import Map
HIGH=.09; ROAD={6,14,28,31,32,33,34} # concrete and asphalt, painted lanes
def side(M,x,z,u,s):
    """metres of road to the side s (+1 right of u, -1 left) of a place, up to 14"""
    d=0
    while d<14:
        g=M.ground(x-u[1]*s*(d+.2),z+u[0]*s*(d+.2))
        if g is None or g[1] not in ROAD: break
        d+=.2
    return d
def main():
    seen=json.loads((ROOT/"pipeline/humps_seen.json").read_text())["humps"]; now={f["a"]["OBJECTID"]:(f["g"]["x"]-OX,OY-f["g"]["y"]) for f in json.loads((RAW/"vec/bumps.json").read_text())["features"]}; M=Map(); O=[]; N=collections.Counter()
    for b in seen:
        if b["id"] not in now or math.dist(now[b["id"]],(b["x"],b["z"]))>1: N["no longer in the list"]+=1; continue
        u=b["u"]; m=(b["a"]+b["b"])/2; x,z=b["x"]+u[0]*m,b["z"]+u[1]*m; L=b["b"]-b["a"]; g=M.ground(x,z)
        if g is None or g[1] not in ROAD: N[f"middle is not on the road: {g and g[1]}"]+=1; print(b["id"],round(x),round(z)); continue
        W=[min(side(M,x+u[0]*L*f,z+u[1]*L*f,u,s) for f in(-.4,0,.4)) for s in(-1,1)]
        if sum(W)<2.4: N["narrower than a lane"]+=1; print(b["id"],round(x),round(z),W); continue
        ramp=min(L/2,2.) if not b.get("zebra") else 1.9
        O.append([round(x,2),round(z,2),*u,round(L,2),round(ramp,2),round(W[0],1),round(W[1],1),HIGH,[[dict(v=1,b=.55,t=0)[k],o,round(p-m,2),q] for k,o,p,q in b["v"]]]); N["humps"]+=1; N["with a crossing on top"]+=bool(b.get("zebra")); N["with arrowheads"]+=bool(b["v"]); N["arrowheads"]+=len(b["v"])
    O.sort(key=lambda q:q[:2]); (OUT/"humps.json").write_text('{"note":"x, z, direction x, z, length along the road, length of a ramp, width left, right, height, arrowheads [size (0: outline only), 1 along or -1 against the direction, along, to the right]","humps":[\n'+",\n".join(json.dumps(q,separators=(",",":")) for q in O)+"]}\n")
    for k,v in N.items(): print(f"{v:6d}  {k}")
if __name__=="__main__": main()
