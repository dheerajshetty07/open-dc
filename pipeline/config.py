"""Shared frame. EPSG:26985 metres. Local x = east, y = up (NAVD88 m), z = south. Origin = Washington Monument."""
import os
from pathlib import Path
from pyproj import Transformer
ROOT=Path(__file__).resolve().parent.parent
RAW=ROOT/"raw"; OUT=ROOT/"public"/"data"
to_sp=Transformer.from_crs(4326,26985,always_xy=True); to_ll=Transformer.from_crs(26985,4326,always_xy=True)
MON=(-77.035242,38.889484)
OX,OY=[round(v) for v in to_sp.transform(*MON)]
TILE=256
# tile index range, inclusive-exclusive: i east, j south
I0,I1=-13,16
J0,J1=-13,8
# DC_AREA="howard:2,10,-18,-12" runs the same scripts on a small window (tiles i0,i1,j0,j1) with raw data and output of its own in raw/<name>/, see pipeline/grow.py
AREA=os.environ.get("DC_AREA")
if AREA: _n,_t=AREA.split(":"); I0,I1,J0,J1=map(int,_t.split(",")); RAW=RAW/_n; OUT=RAW/"out"
XMIN,XMAX=I0*TILE,I1*TILE
ZMIN,ZMAX=J0*TILE,J1*TILE
E0,E1=OX+XMIN,OX+XMAX
N0,N1=OY-ZMAX,OY-ZMIN
def loc(e,n): return e-OX, OY-n
def ll(lon,lat): e,n=to_sp.transform(lon,lat); return loc(e,n)
if __name__=="__main__":
    print(OX,OY,"E",E0,E1,"N",N0,N1,"SW",to_ll.transform(E0,N0),"NE",to_ll.transform(E1,N1),(I1-I0)*(J1-J0),"tiles")
