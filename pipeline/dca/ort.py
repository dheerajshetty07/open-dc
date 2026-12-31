"""ortho window as tif at .25 m. ort.py year out"""
import sys,io,time,numpy as np,rasterio,urllib.request,urllib.parse,concurrent.futures as cf
from rasterio.transform import from_origin
X0,Z0,X1,Z1=-1536,1024,640,5760; R=.25; OX,OY=396943,135739
def tile(y,x,z,n):
    q=dict(bbox=f"{OX+x},{OY-z-n*R},{OX+x+n*R},{OY-z}",bboxSR=26985,imageSR=26985,size=f"{n},{n}",format="tiff",pixelType="U8",f="image")
    u=f"https://imagery.dcgis.dc.gov/dcgis/rest/services/Ortho/Ortho_{y}/ImageServer/exportImage?"+urllib.parse.urlencode(q)
    for t in range(5):
        try:
            with rasterio.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-model-builder/1.0"}),timeout=90).read())) as s: return s.read()[:3]
        except Exception as e: err=e; time.sleep(2+t)
    print("ERR",x,z,err); return np.zeros((3,n,n),np.uint8)
def main(y,out):
    W,H=int((X1-X0)/R),int((Z1-Z0)/R); n=2048; A=np.zeros((3,H+n,W+n),np.uint8); J=[(r,c) for r in range(0,H,n) for c in range(0,W,n)]; t=time.time()
    def j(k): r,c=k; A[:,r:r+n,c:c+n]=tile(y,X0+c*R,Z0+r*R,n)
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(j,J))
    np.save(out,A[:,:H,:W].transpose(1,2,0)); print(y,W,H,round(time.time()-t))
main(sys.argv[1],sys.argv[2])
