import numpy as np,time
from scipy import ndimage as nd
X0,Z0,X1,Z1=-1536,1024,640,5760
d=np.load('lid15.npz'); xz=d['xz'];y=d['y'];c=d['c'];r=d['r'];n=d['n'];it=d['i']; print('loaded',flush=True)
def bins(res,k):
    W,H=int((X1-X0)/res),int((Z1-Z0)/res); i=((xz[k,0]-X0)/res).astype(int); j=((xz[k,1]-Z0)/res).astype(int); ok=(i>=0)&(j>=0)&(i<W)&(j<H); return W,H,(j*W+i)[ok],ok
def mean(res,k,v):
    W,H,q,ok=bins(res,k); w=np.bincount(q,minlength=W*H); s=np.bincount(q,v[k][ok],minlength=W*H); return (np.where(w>0,s/np.maximum(w,1),np.nan)).reshape(H,W).astype(np.float32),w.reshape(H,W)
def mx(res,k,v):
    W,H,q,ok=bins(res,k); a=np.full(W*H,-np.inf,np.float32); np.maximum.at(a,q,v[k][ok]); a[a<-1e9]=np.nan; return a.reshape(H,W)
def fill(a):
    m=np.isnan(a); i=nd.distance_transform_edt(m,return_distances=False,return_indices=True); b=a[tuple(i)]; g=nd.gaussian_filter(b,2.5); return np.where(m,g,a),m
good=(y>-3)&(y<140)&(c!=7)&(c!=18)
g=good&(c==2); dtm,w=mean(1,g,y); f,_=fill(dtm); np.save('dtm.npy',f); np.save('dtmhole.npy',np.isnan(dtm)); print('dtm',np.isnan(dtm).mean(),flush=True)
br,_=mean(1,good&(c==17),y); np.save('deck.npy',br); wa,_=mean(1,good&(c==9),y); np.save('water.npy',wa); print('water y',np.nanpercentile(wa,[1,50,99]))
dsm=mx(.5,good&(r==1),y); np.save('dsm.npy',dsm); print('dsm nan',np.isnan(dsm).mean(),flush=True)
b=mx(.5,good&(c==6),y); np.save('bld.npy',b)
I,_=mean(.5,good&((c==2)|(c==17)|(c==9)),it.astype(np.float32)); np.save('inten.npy',I); print('I',np.nanpercentile(I,[1,25,50,75,99]))
