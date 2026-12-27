"""The rails of the DC Streetcar on H Street NE -> public/data/streetcar.json. Service ended 31 March 2026 (DDOT); the track is still in the street.
Centre lines: DC Open Data railroads, feature code 1302 (raw/vec/railroads.json); checked on the city's 2025 aerial (refs/streetcar_*.png): tan concrete slab 2.6 m wide, two girder rails.
Run after ground.py: .venv/bin/python pipeline/streetcar.py   (10 s)"""
import json
import numpy as np, shapely
from shapely.geometry import LineString,Polygon,Point
import props
from config import *
G=props.Ground(); T=[]
cw=[]
for f in json.load(open(RAW/'vec/sidewalk.json'))['features']:
    if 'rosswalk' in str(f['a'].get('DESCRIPTION','')):
        for r in f['g'].get('rings',[]): cw.append(Polygon([(x-OX,OY-y) for x,y in r]).buffer(0))
tr=shapely.STRtree(cw); isl=[]
for f in json.load(open(RAW/'vec/road.json'))['features']:   # the track runs in the raised median on the bridge behind Union Station
    if 'Island' in str(f['a'].get('DESCRIPTION','')):
        for r in f['g'].get('rings',[]): isl.append(Polygon([(x-OX,OY-y) for x,y in r]).buffer(.3))
ti=shapely.STRtree(isl); up=lambda q:len(ti.query(Point(*q),predicate='intersects'))>0
for f in json.load(open(RAW/'vec/railroads.json'))['features']:
    if f['a']['FEATURECODE']!=1302: continue
    P=np.array([(x-OX,OY-y) for p in f['g']['paths'] for x,y in p]); l=LineString(P).intersection(shapely.box(XMIN,ZMIN,XMAX-2,ZMAX)); L=[l] if l.geom_type=='LineString' else list(l.geoms)
    for l in L:
        if l.length<60: continue
        n=int(l.length/3); d=np.linspace(0,l.length,n+1); q=np.array([l.interpolate(v).coords[0] for v in d]); t=np.gradient(q,axis=0); t/=np.hypot(*t.T)[:,None]; nr=np.column_stack([-t[:,1],t[:,0]]); o=[]
        for a,u in zip(q,nr): 
            k=up(a); y=[G.surf(*(a+u*s),0 if k else 1,1 if k else 0) for s in(-1.3,0,1.3)]; o.append([round(float(a[0]),2),round(float(a[1]),2),round(float(u[0]),3),round(float(u[1]),3),*[round(v,3) for v in y],int(len(tr.query(Point(*a),predicate='intersects'))>0)])
        T.append(o); print(round(l.length),'m',o[0],o[-1],'raised',sum(up(v[:2]) for v in o),'crosswalk samples',sum(v[7] for v in o))
json.dump(T,open(OUT/'streetcar.json','w'),separators=(',',':'))
