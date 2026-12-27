"""DSM/DTM 2024 at 0.5/1 m and 2025 ortho at 0.5 m -> raw/ras/*.tif"""
import json,urllib.request,urllib.parse,concurrent.futures as cf,numpy as np,rasterio,io,sys,time
from rasterio.transform import from_origin
from config import *
H="https://imagery.dcgis.dc.gov/dcgis/rest/services/"
S=dict(dsm=("Lidar/DSM_2024",0.5,"F32",1),dtm=("Lidar/Hydro_Enforced_DTM_2024",1.0,"F32",1),dsm22=("Lidar/DSM_2022",1.0,"F32",1),ortho=("Ortho/Ortho_2025",0.5,"U8",3))
def tile(svc,res,pt,e,n,sz):
    q=dict(bbox=f"{e},{n-sz*res},{e+sz*res},{n}",bboxSR=26985,imageSR=26985,size=f"{sz},{sz}",format="tiff",pixelType=pt,interpolation="RSP_BilinearInterpolation",f="image")
    u=H+svc+"/ImageServer/exportImage?"+urllib.parse.urlencode(q)
    for t in range(5):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-model-builder/1.0"}),timeout=180).read()
            with rasterio.open(io.BytesIO(b)) as s: return s.read(),s.nodata
        except Exception as x: err=x; time.sleep(3*(t+1))
    raise RuntimeError(err)
def run(k):
    svc,res,pt,nb=S[k]; W=int((E1-E0)/res);Hh=int((N1-N0)/res); sz=2048
    A=np.zeros((nb,Hh+sz,W+sz),dtype=np.float32 if pt=="F32" else np.uint8)
    jobs=[(r,c) for r in range(0,Hh,sz) for c in range(0,W,sz)]
    def j(rc):
        r,c=rc; a,nd=tile(svc,res,pt,E0+c*res,N1-r*res,sz); a=a[:nb]
        if pt=="F32": a=np.where((a<-500)|(a>1000),np.nan,a)
        A[:,r:r+sz,c:c+sz]=a
    with cf.ThreadPoolExecutor(2) as ex: list(ex.map(j,jobs))
    A=A[:,:Hh,:W]
    with rasterio.open(RAW/"ras"/f"{k}.tif","w",driver="GTiff",width=W,height=Hh,count=nb,dtype=A.dtype,crs="EPSG:26985",transform=from_origin(E0,N1,res,res),compress="deflate",tiled=True,predictor=3 if pt=="F32" else 2) as d: d.write(A)
    print(k,A.shape,float(np.nanmin(A)),float(np.nanmax(A)),"nan%",float(np.isnan(A).mean()*100) if pt=="F32" else 0,flush=True)
if __name__=="__main__":
    (RAW/"ras").mkdir(parents=True,exist_ok=True)
    for k in sys.argv[1:] or S: run(k)
