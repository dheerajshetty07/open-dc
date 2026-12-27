"""4 m whole-map terrain grid -> public/data/terrain.bin (i16, scale 0.01 m). Water flattened."""
import rasterio,numpy as np,dcb
from scipy.ndimage import gaussian_filter,zoom
from config import *
with rasterio.open(RAW/"ras/dtm.tif") as d: A=d.read(1)
A=np.maximum(A,-1.5); A=gaussian_filter(A,1.2); step=4
H,W=(ZMAX-ZMIN)//step+1,(XMAX-XMIN)//step+1
r=np.clip(np.arange(H)*step,0,A.shape[0]-1); c=np.clip(np.arange(W)*step,0,A.shape[1]-1)
g=np.round(A[np.ix_(r,c)]*100).astype(np.int16)
dcb.write(OUT/"terrain.bin",dict(w=W,h_=H,step=step,scale=0.01),dict(h=g.ravel())); print(g.shape,g.min(),g.max(),(OUT/"terrain.bin").stat().st_size)
