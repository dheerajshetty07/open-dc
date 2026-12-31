"""Trees and planting. Two stages:
  .venv/bin/python pipeline/trees.py crowns   # raw/trees/crowns.npz : crowns segmented from the 2024 LiDAR surface (ortho-predicted heights where LiDAR is blanked)
  .venv/bin/python pipeline/trees.py build    # public/data/trees/trees.bin, plant.bin
Street trees come from UFA (true trunk positions, species, DBH), everything else from LiDAR crowns; species from the city's tree
layer, park rules and the colour of the crown in the April 2025 orthophoto (it was flown in cherry blossom week)."""
import sys,json,re,math,numpy as np,rasterio
from pathlib import Path
from rasterio import features
from rasterio.transform import from_origin
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
import shapely
from shapely.geometry import Polygon,LineString,Point,box
from shapely import STRtree
sys.path.insert(0,str(Path(__file__).parent))
from config import *
import dcb
R=0.5; H,W=int((N1-N0)/R),int((E1-E0)/R); TF=from_origin(E0,N1,R,R); TMP=RAW/'trees'
B_BLD,B_ROAD,B_WAT,B_BR,B_BLANK,B_WALK,B_RAIL=1,2,4,8,16,32,64
def feats(n): return json.load(open(RAW/'vec'/f'{n}.json'))['features']
def rings(n):
    for f in feats(n):
        r=[q for q in (f['g'] or {}).get('rings',[]) if len(q)>3]
        if r: yield {'type':'Polygon','coordinates':r}
# rectangles where the LiDAR was flattened (White House, Capitol), local metres x0,z0,x1,z1, and areas with no LiDAR at all (Arlington side)
BLANK=[(XMIN+736*4,ZMIN+531*4,XMIN+870*4,ZMIN+667*4),(XMIN+1263*4,ZMIN+681*4,XMIN+1527*4,ZMIN+957*4),(XMIN,ZMIN+714*4,XMIN+148*4,ZMAX),(XMIN,ZMIN+1115*4,XMIN+348*4,ZMAX)] if not AREA else []
def masks():
    p=TMP/'mask.npy'
    if p.exists(): return np.load(p,mmap_mode='r')
    M=np.zeros((H,W),'u1')
    for n,b in (('buildings',B_BLD),('road',B_ROAD),('water',B_WAT),('bridge',B_BR),('sidewalk',B_WALK)):
        g=list(rings(n)); print(n,len(g)); m=features.rasterize(g,out_shape=(H,W),transform=TF,fill=0,default_value=1,dtype='u1',all_touched=(n=='buildings')); M|=m*np.uint8(b); del m,g
    for x0,z0,x1,z1 in BLANK: M[int((z0-ZMIN)/R):int((z1-ZMIN)/R),int((x0-XMIN)/R):int((x1-XMIN)/R)]|=B_BLANK
    np.save(p,M); return np.load(p,mmap_mode='r')
class Src:
    def __init__(s): s.D=rasterio.open(RAW/'ras/dsm.tif'); s.T=rasterio.open(RAW/'ras/dtm.tif'); s.O=rasterio.open(RAW/'ras/ortho.tif'); s.M=masks()
    def win(s,r0,c0,h,w):
        W_=rasterio.windows.Window; d=s.D.read(1,window=W_(c0,r0,w,h),boundless=True,fill_value=0).astype('f4'); t=s.T.read(1,window=W_(c0//2,r0//2,w//2,h//2),out_shape=(h,w),boundless=True,fill_value=0,resampling=rasterio.enums.Resampling.bilinear).astype('f4')
        o=np.stack([s.O.read(i,window=W_(c0,r0,w,h),boundless=True,fill_value=0) for i in (1,2,3)],-1).astype('f4')/255
        m=np.zeros((h,w),'u1'); a,b=max(r0,0),max(c0,0); q=s.M[a:min(r0+h,H),b:min(c0+w,W)]; m[a-r0:a-r0+q.shape[0],b-c0:b-c0+q.shape[1]]=q
        return d-t,o,m
def ofeat(o):
    L=o.mean(-1); F=[np.ones_like(L)]; g=ndi.gaussian_filter
    for s in (1.5,4,9):
        l=g(L,s); F+=[l,np.sqrt(np.maximum(g(L*L,s)-l*l,0)),g(o[...,0]-o[...,2],s),g(2*o[...,1]-o[...,0]-o[...,2],s)]
    F.append(np.abs(ndi.laplace(g(L,.7)))); F[-1]=g(F[-1],3); n=len(F)
    for i in range(1,n):
        for j in range(i,n): F.append(F[i]*F[j])
    return np.stack(F,-1)
def clean(h,m,s=None):
    h=np.where(np.isfinite(h),h,0); bl=ndi.binary_dilation(m&B_BLD>0,iterations=1); h[(bl)|((m&(B_BR|B_WAT))>0)|(h>44)|(h<0)]=0; h[((m&B_ROAD)>0)&(h<4.6)]=0; return h
def train(S):
    p=TMP/'omodel.npy'
    if p.exists(): return np.load(p)
    A=0;b=0
    for lo,la in ((-77.0265,38.8896),(-77.044,38.891),(-77.0345,38.8935),(-77.040,38.8795),(-76.9985,38.8895),(-77.0225,38.8935),(-77.043,38.8975),(-77.0165,38.8835)):
        x,z=ll(lo,la); h,o,m=S.win(int((z-ZMIN)/R)-400,int((x-XMIN)/R)-500,800,1000); y=ndi.gaussian_filter(np.clip(clean(h,m),0,18),2); F=ofeat(o); k=((m&(B_BLD|B_WAT|B_BR))==0); k[::1,::2]=False; f=F[k].astype('f8'); A=A+f.T@f; b=b+f.T@y[k]
    c=np.linalg.solve(A+np.eye(len(b))*1e-2,b); np.save(p,c); return c
def crowns():
    TMP.mkdir(exist_ok=True); S=Src(); C=train(S) if BLANK else None; u=[f for f in feats('ufa')]; up=np.array([loc(f['g']['x'],f['g']['y']) for f in u]); uc=((up[:,0]-XMIN)/R).astype(int); ur=((up[:,1]-ZMIN)/R).astype(int)
    out=[];ulab=np.full(len(u),-1); BS,PD=1024,64; base=0
    for r0 in range(0,H,BS):
        for c0 in range(0,W,BS):
            h,o,m=S.win(r0-PD,c0-PD,BS+2*PD,BS+2*PD); blank=(m&B_BLANK)>0
            if blank.any():
                y=ofeat(o)@C; y=ndi.gaussian_filter(y,1.5); lum=o.mean(-1); y=np.where((y>3.3)&(lum>.02),np.clip((y-1.9)*2.3,0,23),0); h=np.where(blank,y,h); m=np.where(blank&(h<9)&((m&B_WALK)>0),m|B_ROAD,m)
            h=clean(h,m)
            op=ndi.binary_opening(h>2.2,structure=np.ones((4,4))); h=np.where(op,h,0)
            if not op.any(): continue
            s=ndi.gaussian_filter(h,1.9); pk=np.zeros(h.shape,bool)
            for lo,hi,rad in ((1.6,7,4),(7,13,6),(13,20,8),(20,50,10)):
                yy,xx=np.ogrid[-rad:rad+1,-rad:rad+1]; fp=xx*xx+yy*yy<=rad*rad; pk|=(s==ndi.maximum_filter(s,footprint=fp))&(s>=lo)&(s<hi)
            mk,n=ndi.label(pk,structure=np.ones((3,3))); 
            if not n: continue
            mk=mk.astype('i4'); mk[~op]=-1; L=ndi.watershed_ift((65000*(1-np.clip(s,0,44)/44)).astype('u2'),mk); L[~op]=0; L=np.maximum(L,0)
            f=L.ravel(); sel=f>0; ff=f[sel]; rr,cc=np.divmod(np.flatnonzero(sel),h.shape[1]); hv=h.ravel()[sel]; w=hv+.1; N=n+1; bc=lambda v=None: np.bincount(ff,v,N)
            a=bc(); a1=np.maximum(a,1); sw=np.maximum(bc(w),1e-6); cx=bc(w*cc)/sw; cy=bc(w*rr)/sw; mean=bc(hv)/a1; sd=np.sqrt(np.maximum(bc(hv*hv)/a1-mean**2,0)); top=ndi.maximum(ndi.uniform_filter(h,2),L,np.arange(N)); rough=bc(np.abs(h-s).ravel()[sel])/a1
            lum=o.mean(-1).ravel()[sel]; ml=bc(lum)/a1; br=lum>=ml[ff]; q=np.maximum(bc(br*1.),1); rgb=[bc(o[...,i].ravel()[sel]*br)/q for i in range(3)]; dk=np.maximum(a-q,1); rgbd=[bc(o[...,i].ravel()[sel]*~br)/dk for i in range(3)]
            minr=ndi.minimum(h,L,np.arange(N)); on=np.zeros(N); 
            core=(cx>=PD)&(cx<PD+BS)&(cy>=PD)&(cy<PD+BS); area=a*R*R; ok=core&(area>=3)&~((top>3.5)&(area<4.5))&~((sd<.35)&(area>14)&(rough<.12)); ok[0]=False
            gid=np.full(N,-1); gid[ok]=base+np.arange(ok.sum()); base+=ok.sum()
            bcx=np.clip(cx.astype(int),0,h.shape[1]-1); bcy=np.clip(cy.astype(int),0,h.shape[0]-1)
            out.append(np.column_stack([XMIN+(c0-PD+cx+.5)*R,ZMIN+(r0-PD+cy+.5)*R,top,area,sd,rough,*rgb,*rgbd,blank[bcy,bcx]])[ok])
            k=np.flatnonzero((uc>=c0)&(uc<c0+BS)&(ur>=r0)&(ur<r0+BS)); lr,lc=ur[k]-r0+PD,uc[k]-c0+PD
            Lg=np.where(L>0,gid[L],-1); best=Lg[lr,lc]
            for dr,dc in ((0,2),(0,-2),(2,0),(-2,0),(3,3),(-3,3),(3,-3),(-3,-3),(0,5),(5,0),(0,-5),(-5,0)): best=np.where(best<0,Lg[np.clip(lr+dr,0,h.shape[0]-1),np.clip(lc+dc,0,h.shape[1]-1)],best)
            ulab[k]=best
        print(r0,base,flush=True)
    np.savez(TMP/'crowns.npz',c=np.concatenate(out).astype('f4'),ulab=ulab)
if __name__=='__main__':
    a=sys.argv[1]
    if a=='crowns': crowns()
    else:
        import trees_build,metro_trees,tree_fixes; trees_build.build()
        if not AREA: metro_trees.main(); tree_fixes.main()
