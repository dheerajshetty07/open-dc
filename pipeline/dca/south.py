"""the shared grids grown south to row 22: terrain, decks, water depth, far mesh (own file groundfar/dca.*)"""
from lib import *; import dcb,pickle; from pathlib import Path; from scipy import ndimage as nd; from rasterio.features import rasterize; from rasterio.transform import Affine; from PIL import Image
import groundmesh as gd
BASE=Path('base'); XM,ZM,XX=-3328,-4352,4096; J1=22; ZO=2048; ZN=J1*256; UP=ZN-ZO; BX=(-1280,ZO,512,ZN); ss=lambda a:(lambda t:t*t*(3-2*t))(np.clip(a,0,1))
away=lambda x,z:np.hypot(np.maximum(np.maximum(BX[0]-x,x-BX[2]),0),np.maximum(np.maximum(BX[1]-z,z-BX[3]),0))
G=gd.load(); H=gd.Hgt(); wat=[g for g,p,m in G['F'] if m['mat']==19][0]
def grid():
    m,b=dcb.read(BASE/'terrain.bin'); A=b['h'].reshape(m['h_'],m['w']); n=UP//4; x=XM+np.arange(m['w'])*4.; z=ZO+(np.arange(n)+1)*4.; X,Z=np.meshgrid(x,z); N=np.repeat(A[-1:].astype(float),n,0)
    M=H.ground(X.ravel(),Z.ravel()).reshape(X.shape)/m['scale']; e=1-ss(np.maximum(BX[0]-x,x-BX[2])/200); e=np.where((x<X0+4)|(x>X1-4),0,e); w=rasterize([(wat,1)],X.shape,transform=Affine(4,0,XM-2,0,4,ZO+2),dtype=np.uint8)>0; M=np.where(w,A[-1:].min()*0+gd.WY/m['scale'],M); N+=(M-N)*e
    # the rebuilt bank in the old rows
    k=slice((1536-ZM)//4,(ZO-ZM)//4+1); zz=ZM+np.arange(m['h_'])[k]*4.; X2,Z2=np.meshgrid(x,zz); R=rasterize([(G['zone'],1)],X2.shape,transform=Affine(4,0,XM-2,0,4,zz[0]-2),dtype=np.uint8)>0; A=A.copy(); q=A[k].astype(float); q[R]=H.ground(X2[R],Z2[R])/m['scale']; A[k]=np.round(q)
    o=np.vstack([A,np.round(N).astype(np.int16)]); dcb.write(PUB/'terrain.bin',dict(m,h_=len(o)),dict(h=o.ravel())); print('terrain',(BASE/'terrain.bin').stat().st_size,(PUB/'terrain.bin').stat().st_size)
def decks():
    m,b=dcb.read(BASE/'nav/decks.bin'); A=b['y'].reshape(m['h'],m['w']); n=UP//4; o=np.vstack([A,np.full((n,m['w']),-32768,np.int16)]); x=XM+np.arange(m['w'])*4+2.; z=ZM+np.arange(len(o))*4+2.; X,Z=np.meshgrid(x,z); R=rasterize([(G['dk'].intersection(shapely.box(-1280,1500,512,5632)),1)],X.shape,transform=Affine(4,0,XM,0,4,ZM),dtype=np.uint8)>0; o[R]=np.round(H.deck(X[R],Z[R])/m['scale']); dcb.write(PUB/'nav/decks.bin',dict(m,h=len(o)),dict(y=o.ravel()),9); print('decks',int(R.sum()))
def water():
    m,b=dcb.read(BASE/'waterdepth.bin'); s=m['s']; h=m['h']; A=b['d'].reshape(h,m['w']); z1=m['z']+h*s; n=int(np.ceil((ZN-z1)/s)); q0=int((1900-m['z'])/s); sh=(n+h-q0,m['w']); r=rasterize([(wat,1)],sh,transform=Affine(s,0,m['x'],0,s,m['z']+q0*s),dtype=np.uint8)>0; print('water old',m,A.max(), 'rows',n)
    lnd=rasterize([(G['zone'],1)],sh,transform=Affine(s,0,m['x'],0,s,m['z']+q0*s),dtype=np.uint8)>0; z=m['z']+(q0+np.arange(sh[0])+.5)*s; x=m['x']+(np.arange(m['w'])+.5)*s; out=(x<-1280)|(x>512); r|=out[None]&(z>ZO)[:,None]&(x>512)[None]; d=np.minimum(2.6,nd.distance_transform_edt(r)*s*.3); q=np.round(d*64).clip(0,255).astype(np.uint8); XX,ZZ=np.meshgrid(x,z); iw=(XX>X0+4)&(XX<X1-4)&(ZZ>Z0+4)&(ZZ<Z1-4); hi=np.zeros_like(iw); hi[iw]=H.ground(XX[iw],ZZ[iw])>gd.WY+1; q[hi]=0
    o=np.vstack([A,np.zeros((n,m['w']),np.uint8)]); new=(z>ZO)[:,None]&np.ones(m['w'],bool)[None]; t=o[q0:]; t[new]=q[new]; o[q0:]=t; dcb.write(PUB/'waterdepth.bin',dict(m,h=len(o)),dict(d=o.reshape(-1,1)))
def edge():
    "water beside the rebuilt bank in the old rows, uncovered where whole triangles of the old far mesh went"
    m,b=dcb.read(BASE/'groundfar/mesh.bin'); P,L,I=b['pos'],b['tile'],b['idx'].reshape(-1,3); C=P[I].mean(1); z=shapely.contains(G['zone'].buffer(4),shapely.points(C[:,0],C[:,2]))&(L[I[:,0],0]!=255)
    return shapely.union_all(shapely.polygons(P[I[z]][:,:,[0,2]]),grid_size=.01).difference(G['zone'].simplify(1).buffer(.5))
def far():
    import mapbox_earcut; m,b=dcb.read(BASE/'groundfar/mesh.bin'); P,N,L,I=b['pos'].copy(),b['nrm'].copy(),b['tile'].copy(),b['idx'].reshape(-1,3).copy(); o=L[:,0]==255; k=np.flatnonzero(o); xs,zs=np.unique(P[k,0]),np.unique(P[k,2]); X,Z=P[k,0].astype(float),P[k,2].astype(float); y=P[k,1].astype(float); q=k; print('row at south edge',ZN in zs)
    d=away(X,Z); cz=np.clip(X,X0+8,X1-8),np.clip(Z,Z0+8,Z1-8); g=H.ground(np.clip(X,BX[0],BX[2]).ravel(),np.clip(Z,ZO,ZN).ravel()).reshape(X.shape); isw=shapely.contains(wat,shapely.points(np.clip(X,BX[0],BX[2]),np.clip(Z,ZO,ZN))); g=np.where(isw,gd.WY,g)-.05; w=1-ss(d/500); new=Z>ZO; y=np.where(new,y+(g-y)*w,y); P[q,1]=y; ot=o[I[:,0]]; C=P[I].mean(1); I=I[~(ot&(C[:,0]>BX[0])&(C[:,0]<BX[2])&(C[:,2]>ZO)&(C[:,2]<ZN)&~((C[:,0]>256)&(C[:,2]<2304)))]
    C=P[I].mean(1); z=shapely.contains(G['zone'].buffer(4),shapely.points(C[:,0],C[:,2]))&~o[I[:,0]]; I=I[~z]; print('old far triangles cut',int(z.sum())); u=np.zeros(len(P),bool); u[I]=1; mp=np.cumsum(u)-1; dcb.write(PUB/'groundfar/mesh.bin',m,dict(pos=P[u].astype(np.float32),nrm=(N[u],True),tile=L[u],idx=mp[I].astype(np.uint32).ravel()))
    # new tiles
    PP=[];NN=[];TT=[];II=[];n=0; W=wat.simplify(1.5); R=edge(); dk=G['dk'].simplify(.8)
    for i in range(-5,2):
        for j in range(5,22):
            if not (gd.OUTG/f'{i}_{j}.bin').exists(): continue
            bx=shapely.box(i*256,j*256,i*256+256,j*256+256); Zn=bx if j>=8 else bx.intersection(G['zone'].simplify(1).buffer(.5))
            if (Zn.is_empty and (j>=8 or not R.intersects(bx))) or (i==1 and j==8): continue
            a=gd.polys(Zn.intersection(W)) if j>=8 else gd.polys(R.intersection(bx).buffer(-.05)); l=gd.polys(Zn.difference(W)) if j>=8 else gd.polys(Zn); pa=[(g,dict(mat=t)) for g,t in((a,19),(l,17)) if not g.is_empty]
            if not pa: continue
            ed=shapely.multilinestrings([[(i*256+e,j*256+v),(i*256+e+32,j*256+v)] for e in range(0,256,32) for v in(0,256)]+[[(i*256+v,j*256+e),(i*256+v,j*256+e+32)] for e in range(0,256,32) for v in(0,256)]).intersection(Zn)
            p,t,lb=gd.tri(pa,H.ground,ed,.9,2)
            for kk,(pg,mm) in enumerate(pa): add(PP,NN,TT,II,p,t[lb==kk],np.full(len(p),gd.WY) if mm['mat']==19 else H.ground(p[:,0],p[:,1]),i,j,mm['mat']==19,H.ground)
            e=gd.polys(dk.intersection(Zn))
            if not e.is_empty: p,t,lb=gd.tri([(e,{})],H.deck,None,.6,2); add(PP,NN,TT,II,p,t[lb==0],H.deck(p[:,0],p[:,1])+.1,i,j,False,H.deck)
    c=np.cumsum([0]+[len(p) for p in PP]); I=np.vstack([t+a for t,a in zip(II,c)]).astype(np.uint32); r=(-1280,1536,1792,4096); dcb.write(PUB/'groundfar/dca.bin',dict(**{'in':[r[0],r[1],1/r[2],1/r[3]]},out=m['out']),dict(pos=np.vstack(PP).astype(np.float32),nrm=(np.vstack(NN),True),tile=np.vstack(TT),idx=I.ravel())); print('dca far',c[-1],len(I),(PUB/'groundfar/dca.bin').stat().st_size)
def add(PP,NN,TT,II,p,t,y,i,j,w,hf):
    u,ix=np.unique(t,return_inverse=True); ix=ix.reshape(-1,3); p=p[u]; y=y[u]; e=2.; gx=(hf(p[:,0]+e,p[:,1])-hf(p[:,0]-e,p[:,1]))/4; gz=(hf(p[:,0],p[:,1]+e)-hf(p[:,0],p[:,1]-e))/4; N=np.c_[-gx,np.ones(len(p)),-gz]
    if w: N[:]=(0,1,0)
    N/=np.linalg.norm(N,axis=1,keepdims=True); a=p[ix]; f=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,2,0]-a[:,0,0])*(a[:,1,1]-a[:,0,1])>0; ix[f]=ix[f][:,[0,2,1]]; PP.append(np.c_[p[:,0],y,p[:,1]]); NN.append(np.c_[np.round(N*127),np.zeros(len(p))].astype(np.int8)); TT.append(np.broadcast_to(np.array([i+13,j+17],np.uint8),(len(p),2))); II.append(ix)
def tex():
    s=1; w,h=1792,4096; A=Affine(1,0,-1280,0,1,1536); im=np.zeros((h,w,3),np.uint8); im[:]=(98,116,54); COL={17:(98,116,54),19:(24,66,76),15:(178,173,163),18:(150,136,112),40:(76,110,54),39:(204,184,142),6:(168,163,150)}
    def lay(g,c): k=rasterize([(q,1) for q in shapely.get_parts(g) if q.geom_type=='Polygon' and q.area>.01],(h*2,w*2),transform=Affine(.5,0,-1280,0,.5,1536),dtype=np.uint8); k=k.reshape(h,2,w,2).mean((1,3))[...,None]; im[:]=im*(1-k)+np.array(c)*k
    for g,p,m in sorted(G['F'],key=lambda f:-f[1]): lay(g,(74,84,46) if m['mat']==17 and m['rgb'][0]==1 else m['rgb'] if m['mat']==14 else COL.get(m['mat'],m['rgb']))
    lay(edge().buffer(1).difference(G['zone']),COL[19])
    for g,m in G['ontop']: lay(g.intersection(G['dk']),m['rgb'])
    for v in G['paint'].values():
        lay(shapely.multipolygons([q[0] for q in v if q[0].geom_type=='Polygon']),(190,188,178) if 1 else 0)
    r=np.random.default_rng(3); n=nd.zoom(r.random((h//32+1,w//32+1)),32,order=1)[:h,:w]*.6+nd.zoom(r.random((h//8+1,w//8+1)),8,order=1)[:h,:w]*.4; im=np.clip(im*(.9+.2*n[...,None]),0,255).astype(np.uint8); Image.fromarray(im).save(PUB/'groundfar/dca.webp',quality=82,method=6); print('tex',(PUB/'groundfar/dca.webp').stat().st_size)
if __name__=='__main__':
    for a in sys.argv[1:] or ['grid','decks','water','far','tex']: globals()[a]()
