"""Survey reference for one place, in the landmark's LOCAL frame (+x right, +z front, metres, y above ground).
.venv/bin/python tools/site.py --lon -77.0091 --lat 38.8898 --r 130 --front 270 --out refs/capitol
(or --x --z). front = compass bearing the front faces. Writes <out>.txt, <out>_photo.jpg (2025 aerial), <out>_height.png (2024 LiDAR height above ground), both gridded in local metres."""
import sys,json,math,pickle,argparse; sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parent.parent/"pipeline"))
from config import *; import numpy as np,rasterio; from rasterio.windows import from_bounds; from shapely.geometry import Polygon,Point; from PIL import Image,ImageDraw; from scipy.ndimage import map_coordinates
a=argparse.ArgumentParser(); [a.add_argument("--"+k,type=float) for k in ("lon","lat","x","z")]; a.add_argument("--r",type=float,default=80); a.add_argument("--front",type=float,default=180); a.add_argument("--out",required=True); a.add_argument("--simp",type=float,default=0.25); A=a.parse_args()
cx,cz=(A.x,A.z) if A.x is not None else ll(A.lon,A.lat); th=math.radians(A.front); fx,fz=math.sin(th),-math.cos(th); rx,rz=fz,-fx  # front dir, right dir
rx,rz=-math.cos(math.pi-th)*-1,0; ph=math.pi-th; rx,rz=math.cos(ph),-math.sin(ph)
L=lambda x,z:((x-cx)*rx+(z-cz)*rz,(x-cx)*fx+(z-cz)*fz); W=lambda u,v:(cx+u*rx+v*fx,cz+u*rz+v*fz)
def ras(n): return rasterio.open(RAW/f"ras/{n}.tif")
S=900; g=np.linspace(-A.r,A.r,S); U,Vv=np.meshgrid(g,g); wx,wz=W(U,Vv); E=wx+OX; Nn=OY-wz
def samp(n,order=1,bands=(1,)):
    with ras(n) as d:
        inv=~d.transform; c,r=inv*(E,Nn); c0,c1,r0,r1=int(max(0,c.min()-3)),int(min(d.width,c.max()+3)),int(max(0,r.min()-3)),int(min(d.height,r.max()+3)); return [map_coordinates(d.read(b,window=((r0,r1),(c0,c1))).astype(np.float32),[r-.5-r0,c-.5-c0],order=order,mode="nearest") for b in bands]
dsm=samp("dsm")[0]; dtm=samp("dtm")[0]; rgb=np.stack(samp("ortho",1,(1,2,3)),-1).clip(0,255).astype(np.uint8); base=float(dtm[S//2-8:S//2+8,S//2-8:S//2+8].mean()); H=dsm-base
def grid(im):
    d=ImageDraw.Draw(im); st=10 if A.r<=80 else 20 if A.r<=200 else 50; k=int(A.r//st)
    for i in range(-k,k+1):
        p=(i*st+A.r)/(2*A.r)*S; col=(255,60,60) if i==0 else (255,255,0); d.line([(p,0),(p,S)],fill=col,width=1); d.line([(0,p),(S,p)],fill=col,width=1); d.text((p+2,2),f"x{i*st}",fill=(255,255,255)); d.text((2,p+2),f"z{i*st}",fill=(255,255,255))
    return im
grid(Image.fromarray(rgb)).save(A.out+"_photo.jpg",quality=88)
hm=max(6,np.percentile(H,99.7)); t=(H/hm).clip(0,1); c=np.stack([np.interp(t,[0,.25,.5,.75,1],q) for q in ([20,30,60,240,255],[25,110,190,180,255],[60,160,90,40,255])],-1).astype(np.uint8); gy,gx=np.gradient(H); sh=np.clip(1-.12*(gx+gy),.55,1.25)[...,None]; grid(Image.fromarray((c*sh).clip(0,255).astype(np.uint8))).save(A.out+"_height.png")
o=[f"centre world x={cx:.1f} z={cz:.1f} ground y={base:.2f} (NAVD88). front bearing {A.front}. heights below are metres above that ground. photo/height images: right=+x, down=+z (front at the bottom)."]
B=json.load(open(RAW/"vec/buildings.json"))["features"]
o.append("\nFOOTPRINTS (2023 survey). id | description | area | roof height p50/p95/max | outline [x,z]")
def Hat(poly):
    b=poly.bounds; m=(U>=b[0])&(U<=b[2])&(Vv>=b[1])&(Vv<=b[3]); 
    from shapely import contains_xy
    m2=contains_xy(poly,U[m],Vv[m]); h=H[m][m2]; return h if len(h) else np.array([0.])
for i,f in enumerate(B):
    rs=(f["g"] or {}).get("rings")
    if not rs: continue
    x,z=loc(*rs[0][0]); 
    if abs(x-cx)>A.r*3+200 or abs(z-cz)>A.r*3+200: continue
    P=Polygon([L(*loc(*p)) for p in rs[0]]).buffer(0)
    if P.is_empty or P.distance(Point(0,0))>A.r*.95: continue
    if P.geom_type!="Polygon": P=max(P.geoms,key=lambda q:q.area)
    h=Hat(P); s=P.simplify(A.simp); o.append(f"b{i} | {f['a']['DESCRIPTION']} | {P.area:.0f} m2 | {np.percentile(h,50):.1f}/{np.percentile(h,95):.1f}/{h.max():.1f} | "+(" ".join(f"[{p[0]:.1f},{p[1]:.1f}]" for p in s.exterior.coords[:-1]) if len(s.exterior.coords)<140 else f"({len(s.exterior.coords)} pts, simplified) "+" ".join(f"[{p[0]:.1f},{p[1]:.1f}]" for p in P.simplify(1).exterior.coords[:-1])))
    for r in rs[1:]:
        q=Polygon([L(*loc(*p)) for p in r]).simplify(A.simp)
        if q.area>15: o.append(f"    courtyard {q.area:.0f} m2: "+" ".join(f"[{p[0]:.1f},{p[1]:.1f}]" for p in q.exterior.coords[:-1]))
try:
    R=pickle.load(open(RAW/"roof3d.pkl","rb")); rows=[]
    for r in R:
        p0=r["parts"][0][1][0]
        if abs(p0[0]-cx)>A.r*2 or abs(p0[2]-cz)>A.r*2: continue
        for k,q in r["parts"]:
            if len(q)<3: continue
            pts=[(*L(p[0],p[2]),p[1]-base) for p in q]; P=Polygon([(p[0],p[1]) for p in pts])
            if not P.is_valid or P.area<6 or math.hypot(P.centroid.x,P.centroid.y)>A.r: continue
            ys=[p[2] for p in pts]; s=P.simplify(.3); rows.append((P.area,f"{P.area:.0f} m2 y {min(ys):.1f}..{max(ys):.1f} | "+" ".join(f"[{c[0]:.1f},{c[1]:.1f}]" for c in list(s.exterior.coords)[:-1][:24])))
    rows.sort(reverse=True); o.append(f"\nROOF PLANES (photogrammetry 2005-13, largest {min(60,len(rows))} of {len(rows)}): area, height range, outline"); o+= [r[1] for r in rows[:60]]
except Exception as e: o.append("no roof planes "+repr(e))
o.append("\nHEIGHT PROFILE through x (z=0), every %g m: "%(A.r/20)+" ".join(f"{H[S//2,int(i)]:.1f}" for i in np.linspace(0,S-1,41))); o.append("HEIGHT PROFILE through z (x=0), back to front: "+" ".join(f"{H[int(i),S//2]:.1f}" for i in np.linspace(0,S-1,41)))
open(A.out+".txt","w").write("\n".join(o)); print("\n".join(o)[:7000])
