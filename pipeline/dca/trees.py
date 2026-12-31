"""trees of the bank from the 2022 lidar: one per crown top. -> tr.pkl"""
from lib import *; import pickle; from scipy import ndimage as nd; from skimage.segmentation import watershed; from skimage.feature import peak_local_max; from rasterio.features import rasterize; from rasterio.transform import Affine
z=np.load('lid15.npz'); xz=z['xz']; n=z['n']; H1,W1=Z1-Z0,X1-X0; tot=np.zeros(H1*W1); mul=np.zeros(H1*W1); print(xz.dtype,xz[:2])
N=len(xz)
for a in range(0,N,20_000_000):
    q=xz[a:a+20_000_000]; j=(q[:,0].astype(np.float32)); i=(q[:,1].astype(np.float32)); x=np.floor(j-(X0 if j.min()<0 or True else 0)).astype(int); y=np.floor(i-Z0).astype(int); k=(x>=0)&(x<W1)&(y>=0)&(y<H1); c=y[k]*W1+x[k]; tot+=np.bincount(c,minlength=H1*W1); mul+=np.bincount(c,weights=(n[a:a+20_000_000][k]>1),minlength=H1*W1)
f=np.where(tot>3,mul/np.maximum(tot,1),0).reshape(H1,W1); np.save('multi.npy',f.astype(np.float32))
G=pickle.load(open('feat.pkl','rb')); D0=pickle.load(open('shapes0.pkl','rb'))
c=np.load('chm.npy'); c=np.nan_to_num(c); c[(c<0)|(c>42)]=0; f2=nd.uniform_filter(np.repeat(np.repeat(f,2,0),2,1),5); AF=Affine(.5,0,X0,0,.5,Z0); R=lambda g:rasterize([(q,1) for q in shapely.get_parts(g) if q.geom_type=='Polygon'],c.shape,transform=AF,dtype=np.uint8)>0
bm=np.load('bm.npy')>0; no=R(G['dk'].buffer(1))|R(D0['apron'].buffer(3))|R(G['runways'].buffer(60))|nd.binary_dilation(bm,iterations=2)|(np.load('wm.npy')>0)&(c<4); h=np.where(no|(f2<.22),0,c); s=nd.gaussian_filter(h,1.6)
pk=peak_local_max(s,min_distance=5,threshold_abs=2.6,exclude_border=False); mk=np.zeros(s.shape,np.int32); mk[pk[:,0],pk[:,1]]=np.arange(1,len(pk)+1); L=watershed(-s,mk,mask=s>1.8); A=np.bincount(L.ravel(),minlength=len(pk)+1)[1:]/4; top=nd.maximum(h,L,np.arange(1,len(pk)+1)); x=pk[:,1]*.5+X0+.25; z_=pk[:,0]*.5+Z0+.25; r=np.sqrt(A/np.pi); k=(A>4)&(top>3)&(top<40)&(r<14); print(len(pk),k.sum())
np.save('trees.npy',np.c_[x,z_,top,r][k])
