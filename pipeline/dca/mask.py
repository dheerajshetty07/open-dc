from lib import *; from scipy import ndimage as nd; from rasterio.features import rasterize; from rasterio.transform import Affine; from PIL import Image
AF=Affine(.5,0,X0,0,.5,Z0); H,W=(Z1-Z0)*2,(X1-X0)*2
I=np.load('inten.npy'); dtm=np.load('dtm.npy'); dsm=np.load('dsm.npy'); bl=np.load('bld.npy'); deck=np.load('deck.npy')
m=np.isnan(I); i=nd.distance_transform_edt(m,return_distances=False,return_indices=True); F=I[tuple(i)]
F=nd.median_filter(F,7); F=nd.gaussian_filter(F,1.2)
g=nd.zoom(dtm,2,order=1,grid_mode=True,mode='nearest'); chm=np.nan_to_num(dsm-g,nan=0); chm[~np.isnan(bl)]=0
veg=nd.uniform_filter((chm>2.5).astype(np.float32),15)
A=np.load('o25.npy',mmap_mode='r'); B=np.load('o09.npy',mmap_mode='r'); o=np.asarray(A[::2,::2]).astype(np.float32); b=np.asarray(B[::2,::2]).astype(np.float32); hole=o.max(2)==0; hole=nd.binary_dilation(hole,iterations=3)
wat=[r['g'] for r in ov('water') if r['g'].geom_type in('Polygon','MultiPolygon')]; wm=rasterize([(q,1) for q in wat],(H,W),transform=AF,dtype=np.uint8)
S=ov('segment'); rl=[(r['g'].buffer(6),1) for r in S if r['subtype']=='road' and r['class'] not in('footway','steps','path','cycleway','track')]; rm=rasterize(rl,(H,W),transform=AF,dtype=np.uint8)
B_=ov('building'); bm=rasterize([(r['g'],1) for r in B_],(H,W),transform=AF,dtype=np.uint8)
ok=~hole&(b.max(2)>0)&(wm==0); fit=[np.polyfit(b[ok][::50,c],o[ok][::50,c],1) for c in range(3)]; print('2009->2025',fit); 
for c in range(3): o[...,c]=np.where(hole,np.clip(np.polyval(fit[c],b[...,c]),0,255),o[...,c])
np.save('orth05.npy',o.astype(np.uint8)); np.save('Ismooth.npy',F.astype(np.float32)); np.save('chm.npy',chm.astype(np.float32)); np.save('veg.npy',veg.astype(np.float32))
P=(F<2050)&(wm==0)&((veg<.35)|(rm>0)); np.save('pave0.npy',P); np.save('wm.npy',wm); np.save('bm.npy',bm)
v=np.zeros((H,W,3),np.uint8); v[...]=(90,140,70); v[veg>=.35]=(40,90,40); v[P]=(120,120,120); v[wm>0]=(40,80,140); v[bm>0]=(220,120,60); Image.fromarray(v[::2,::2]).save('mask.png')
