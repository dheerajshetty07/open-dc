"""ground tiles of the Virginia bank in the format of pipeline/ground.py. ground.py [i_j ...]"""
from lib import *; import pickle,triangle,dcb,json,time; from pathlib import Path; from scipy import ndimage as nd; from shapely.geometry import Polygon,LineString,box; from shapely import STRtree
UA=shapely.union_all; Q=240.; TILE=256; OUTG=PUB/'ground'
WY=.129
def load():
    G=pickle.load(open('feat.pkl','rb')); G['tree']=STRtree([f[0] for f in G['F']]); return G
class Hgt:
    def __init__(s):
        d=np.load('dtm.npy'); s.g=nd.gaussian_filter(d,.8); s.k=np.load('deckh.npy',mmap_mode='r'); m,b=dcb.read(Path('base/terrain.bin')); m=dict(m,x0=-3328,z0=-4352); s.t=m; s.T=next(iter(b.values())).reshape(m.get('h_',m.get('h')),m['w'])*m['scale']; s.edge(); w=np.load('landw.npy'); s.k=s.k*(1-w)+(s.g+.025)*w
    def edge(s):
        # against the lawn that is already there (west of x -1280, north of z 2048) the ground runs over into its height
        n=int(2048-Z0); x=np.arange(s.g.shape[1])+X0+.5; z=np.arange(n)+Z0+.5; k=np.clip((x+1280)/40,0,1); X,Z=np.meshgrid(x[:320],z); m=s.t; u=(X-m['x0'])/m['step']; v=(Z-m['z0'])/m['step']; i=u.astype(int); j=v.astype(int); u-=i; v-=j; T=s.T; o=(T[j,i]*(1-u)+T[j,i+1]*u)*(1-v)+(T[j+1,i]*(1-u)+T[j+1,i+1]*u)*v; s.g[:n,:320]=s.g[:n,:320]*k[:320]+o*(1-k[:320])
    def smp(s,a,x,z):
        u=np.clip(x-X0-.5,0,a.shape[1]-1.001); v=np.clip(z-Z0-.5,0,a.shape[0]-1.001); i=u.astype(int); j=v.astype(int); u=u-i; v=v-j; return (a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
    def ground(s,x,z): return np.maximum(s.smp(s.g,x,z),WY+.04)
    def deck(s,x,z): return s.smp(s.k,x,z)
class Buf:
    def __init__(s,c): s.c=c; s.p=[];s.n=[];s.k=[];s.i=[];s.m=0
    def add(s,xyz,nrm,mat,aux,rgb,ang,idx):
        n=len(xyz)
        if not n: return
        s.p.append(np.c_[np.round((xyz[:,0]-s.c[0])*Q),np.round(xyz[:,1]*Q),np.round((xyz[:,2]-s.c[1])*Q),np.broadcast_to(mat,n)]); s.n.append(np.c_[np.round(np.broadcast_to(nrm,(n,3))*127),np.broadcast_to(aux,n)]); s.k.append(np.c_[np.broadcast_to(rgb,(n,3)),np.broadcast_to(ang,n)]); s.i.append(np.asarray(idx).reshape(-1)+s.m); s.m+=n
    def out(s,pre,nrm=True):
        if not s.p: return {}
        n=s.m; o={pre+'pos':np.vstack(s.p).clip(-32768,32767).astype(np.int16),pre+'col':np.vstack(s.k).clip(0,255).astype(np.uint8),pre+'idx':np.concatenate(s.i).astype(np.uint16 if n<65536 else np.uint32)}
        if nrm: o[pre+'nrm']=(np.vstack(s.n).clip(-127,127).astype(np.int8),True)
        return o
def rings(g):
    for q in shapely.get_parts(g):
        if q.geom_type=='Polygon':
            yield np.asarray(q.exterior.coords)
            for h in q.interiors: yield np.asarray(h.coords)
def tri(parts,hf,extra,tol,rounds=4):
    """planar partition [(polygon,label)] -> points, triangles, label per triangle. Points are added where the ground bends more than tol"""
    L=[LineString(r) for g,_ in parts for r in rings(g)]+([l for l in shapely.get_parts(extra) if l.geom_type=='LineString'] if extra is not None else [])
    E=shapely.union_all(shapely.multilinestrings(L),grid_size=1/120) if False else shapely.union_all(np.array(L,object),grid_size=1/120)
    c=[]
    for l in shapely.get_parts(E): a=shapely.get_coordinates(l); c.append(a)
    n=np.cumsum([0]+[len(a) for a in c]); V=np.vstack(c); sg=np.vstack([np.c_[np.arange(a,b-1),np.arange(a+1,b)] for a,b in zip(n[:-1],n[1:]) if b-a>1]); V,inv=np.unique(np.round(V*Q),axis=0,return_inverse=True); V/=Q; sg=inv.ravel()[sg]; sg=np.unique(np.sort(sg[sg[:,0]!=sg[:,1]],1),axis=0)
    x0,z0=V.min(0);x1,z1=V.max(0); gx,gz=np.meshgrid(np.arange(np.ceil(x0/32)*32+16,x1,32),np.arange(np.ceil(z0/32)*32+16,z1,32)); add=np.c_[gx.ravel(),gz.ravel()]; Gx,Gz=np.meshgrid(np.arange(x0+1,x1,2.),np.arange(z0+1,z1,2.)); smp=np.c_[Gx.ravel(),Gz.ravel()]; ys=hf(smp[:,0],smp[:,1])
    for k in range(rounds+1):
        far=shapely.distance(shapely.points(add),E)>.7 if len(add) else np.zeros(0,bool); A=np.vstack([V,add[far]]) if len(add) else V; r=triangle.triangulate(dict(vertices=A,segments=sg),'p'); P,T=r['vertices'],r['triangles']
        if k==rounds: break
        import matplotlib.tri as mt; f=mt.Triangulation(P[:,0],P[:,1],T).get_trifinder(); t=f(smp[:,0],smp[:,1]); ok=t>=0; y=hf(P[:,0],P[:,1]); a,b,c_=(P[T[t[ok],q]] for q in range(3)); s=smp[ok]; v0,v1,v2=b-a,c_-a,s-a; dd=v0[:,0]*v1[:,1]-v1[:,0]*v0[:,1]; dd[dd==0]=1e-9; u=(v2[:,0]*v1[:,1]-v1[:,0]*v2[:,1])/dd; w=(v0[:,0]*v2[:,1]-v2[:,0]*v0[:,1])/dd; e=np.abs(y[T[t[ok],0]]*(1-u-w)+y[T[t[ok],1]]*u+y[T[t[ok],2]]*w-ys[ok]); o=np.lexsort((-e,t[ok])); q=t[ok][o]; first=np.r_[True,q[1:]!=q[:-1]]; o=o[first]; o=o[e[o]>tol]
        if len(o)<3: break
        add=np.vstack([add,s[o]])
    ctr=P[T].mean(1); st=STRtree([g for g,_ in parts]); lab=np.full(len(T),-1); a,b=st.query(shapely.points(ctr),predicate='intersects'); lab[a]=b
    return P,T,lab
def emit(buf,P,T,lab,parts,hf,wfn,waux):
    """write triangles, vertices split per material"""
    for l in np.unique(lab[lab>=0]):
        m=parts[l][1]; t=T[lab==l]; u,ix=np.unique(t,return_inverse=True); ix=ix.reshape(-1,3); p=P[u]; w=m['mat']==19
        y=np.full(len(u),WY) if w else hf(p[:,0],p[:,1])
        if w: N=np.array([0,1.,0]); aux=waux(p)
        else: gx=(hf(p[:,0]+1,p[:,1])-hf(p[:,0]-1,p[:,1]))/2; gz=(hf(p[:,0],p[:,1]+1)-hf(p[:,0],p[:,1]-1))/2; N=np.c_[-gx,np.ones(len(p)),-gz]; N/=np.linalg.norm(N,axis=1,keepdims=True); aux=0
        a=p[ix]; cr=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,2,0]-a[:,0,0])*(a[:,1,1]-a[:,0,1]); f=cr>0; ix[f]=ix[f][:,[0,2,1]]
        buf.add(np.c_[p[:,0],y,p[:,1]],N,m['mat']+64*m.get('lane',0),aux,m['rgb'],m.get('ang',0),ix)
def wallq(buf,a,b,ya0,ya1,yb0,yb1,mat,rgb,side=1):
    """vertical faces from a to b (n,2), seen from the left of a->b when side=1"""
    n=len(a)
    if not n: return
    d=b-a; no=np.c_[d[:,1],-d[:,0]]*side; no/=np.maximum(np.linalg.norm(no,axis=1,keepdims=True),1e-6); V=np.empty((n*4,3)); V[0::4]=np.c_[a[:,0],ya0,a[:,1]]; V[1::4]=np.c_[b[:,0],yb0,b[:,1]]; V[2::4]=np.c_[b[:,0],yb1,b[:,1]]; V[3::4]=np.c_[a[:,0],ya1,a[:,1]]
    k=np.arange(n)[:,None]*4; I=np.vstack([np.hstack([k,k+1,k+2]),np.hstack([k,k+2,k+3])]); I=np.vstack([I,I[:,::-1]]) if side==0 else I
    e1=V[1]-V[0]; e2=V[2]-V[0]; c=np.cross(e1,e2); 
    if np.dot(c,[no[0,0],0,no[0,1]])<0: I=I[:,::-1]
    buf.add(V,np.repeat(np.c_[no[:,0],np.zeros(n),no[:,1]],4,0),mat,0,rgb,0,I)
def polys(g): return UA([z for z in shapely.get_parts(g) if z.geom_type=='Polygon' and z.area>.02])
def tile(i,j,G,Hf,write=True):
    b0=box(i*TILE,j*TILE,(i+1)*TILE,(j+1)*TILE); c=((i+.5)*TILE,(j+.5)*TILE); old=j<8; zone=G['zone'].intersection(b0) if old else b0
    if zone.area<1: return None
    rest=polys(zone); parts=[]
    for k in sorted(G['tree'].query(zone,predicate='intersects'),key=lambda k:(G['F'][k][1],k)):
        g,pr,m=G['F'][k]; q=shapely.intersection(g,rest,grid_size=1/Q); q=UA([z for z in shapely.get_parts(q) if z.geom_type=='Polygon' and z.area>.02])
        if q.is_empty: continue
        rest=polys(shapely.difference(rest,q,grid_size=1/Q)); parts.append((q,m))
        if rest.is_empty or rest.area<.05: break
    # the same points along the edges of both tiles
    e=np.arange(0,TILE+1,8.); bd=shapely.multilinestrings([[(i*TILE+a,j*TILE),(i*TILE+b,j*TILE)] for a,b in zip(e[:-1],e[1:])]+[[(i*TILE+a,(j+1)*TILE),(i*TILE+b,(j+1)*TILE)] for a,b in zip(e[:-1],e[1:])]+[[(i*TILE,j*TILE+a),(i*TILE,j*TILE+b)] for a,b in zip(e[:-1],e[1:])]+[[((i+1)*TILE,j*TILE+a),((i+1)*TILE,j*TILE+b)] for a,b in zip(e[:-1],e[1:])])
    P,T,lab=tri(parts,Hf.ground,bd.intersection(zone) if not old else bd.intersection(zone).buffer(0) if False else bd.intersection(zone),.07)
    dt=[]; main=Buf(c); deck=Buf(c); mark=Buf(c); wall=[]; shore=G['shore'].intersection(b0.buffer(25)); wa=lambda p:np.clip(shapely.distance(shapely.points(p),shore)*8,0,127) if not shore.is_empty else 127
    emit(main,P,T,lab,parts,Hf.ground,None,wa)
    # the bank below the edge of the land
    s=G['shore'].intersection(zone if not old else zone.buffer(.05))
    for l in shapely.get_parts(shapely.segmentize(s,6)):
        if l.geom_type!='LineString' or l.is_empty: continue
        a=shapely.get_coordinates(l); y=Hf.ground(a[:,0],a[:,1]); wallq(main,a[:-1],a[1:],np.full(len(a)-1,WY-.6),y[:-1]+.01,np.full(len(a)-1,WY-.6),y[1:]+.01,3,(140,132,118),0)
    # bridges
    for g,m in G['decks']:
        if not g.intersects(zone): continue
        q=g.intersection(zone); dp=[(z,dict(m)) for z in shapely.get_parts(q) if z.geom_type=='Polygon' and z.area>.3]; 
        # surfaces of the deck: its lanes, then the rest
        S=[]
        for z,mm in dp:
            r=z
            for g2,m2 in G['ontop']:
                if not g2.intersects(r): continue
                w=UA([t for t in shapely.get_parts(shapely.intersection(g2,r,grid_size=1/Q)) if t.geom_type=='Polygon' and t.area>.05]); 
                if not w.is_empty: S.append((w,m2)); r=polys(shapely.difference(r,w,grid_size=1/Q))
            if r.area>.05: S.append((r,mm))
        if not S: continue
        hd=Hf.deck
        try: P2,T2,l2=tri(S,hd,None,.05,3)
        except Exception as ex: print('deck',ex); continue
        if not len(T2): continue
        emit(deck,P2,T2,l2,S,hd,None,None); dt.append((P2,T2[l2>=0])); th=m.get('thick',1.1)
        P3=P2; a=P3[T2]; f=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,2,0]-a[:,0,0])*(a[:,1,1]-a[:,0,1])>0; t=T2.copy(); t[~f]=t[~f][:,[0,2,1]]; deck.add(np.c_[P3[:,0],hd(P3[:,0],P3[:,1])-th,P3[:,1]],np.array([0,-1.,0]),6,0,(128,124,116),0,t[l2>=0])
        edge=g.boundary.difference(b0.boundary.buffer(.02) if False else shapely.Point(1e6,1e6)).intersection(zone.buffer(-.01))
        for l in shapely.get_parts(shapely.segmentize(edge,4)):
            if l.geom_type!='LineString' or l.is_empty or l.length<.2: continue
            a=shapely.get_coordinates(l); y=hd(a[:,0],a[:,1]); hi=m.get('rail',.85); gy=Hf.ground(a[:,0],a[:,1]); ends=G['roadends']
            open_=shapely.intersects(ends,shapely.points((a[:-1]+a[1:])/2)); up=np.where(open_|((y-gy)[:-1]<.9),0,hi); n=len(a)-1
            wallq(deck,a[:-1],a[1:],y[:-1]-th,y[:-1]+up,y[1:]-th,y[1:]+up,6,m.get('side',(170,164,152)),0)
            k=up>0; 
            if k.any(): wall.append(np.c_[a[:-1][k],a[1:][k],np.minimum(y[:-1],y[1:])[k]-th,np.maximum(y[:-1],y[1:])[k]+hi])
            ab=(y-gy)[:-1]<4.5  # the ends of a bridge stand on the ground
            if False and ab.any(): pass
    B={}
    y0=min(p[:,1].min() for p in main.p)/Q; y1=max(p[:,1].max() for p in main.p+deck.p)/Q
    pt=G.get('paint',{}).get((i,j),[]); drape(mark,[q for q in pt if q[3]=='G'],P,T[lab>=0],Hf.ground)
    for P2,T2 in dt: drape(mark,[q for q in pt if q[3]=='D'],P2,T2,Hf.deck)
    for pre,b in(('',main),('d',deck),('m',mark)): B.update(b.out(pre,pre!='m'))
    if wall: B['wall']=np.vstack(wall).astype(np.float32)
    meta=dict(x=c[0],z=c[1],q=1/Q,y0=round(y0,2),y1=round(y1,2))
    if old: meta,B=splice(i,j,meta,B,G,c)
    if write: dcb.write(OUTG/f'{i}_{j}.bin',meta,B)
    return len(B['idx'] if not isinstance(B['idx'],tuple) else B['idx'][0])//3
def drape(buf,pt,P,T,hf):
    "paint laid on the triangles under it, so it never sinks into them"
    if not pt or not len(T): return
    tr=shapely.polygons(P[T][:,[0,1,2,0]]); a,b=STRtree(tr).query(np.array([q[0] for q in pt],object),predicate='intersects'); g=shapely.intersection(np.array([q[0] for q in pt],object)[a],tr[b]); y=hf(P[:,0],P[:,1])
    for k,z,t in zip(a,g,b):
        for u in shapely.get_parts(z):
            if u.geom_type!='Polygon' or u.area<.004: continue
            v,x=earc(u); A,B,C=P[T[t]]; ya,yb,yc=y[T[t]]; dd=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1])
            if abs(dd)<1e-9 or not len(x): continue
            w=((v[:,0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(v[:,1]-A[1]))/dd; r=((B[0]-A[0])*(v[:,1]-A[1])-(v[:,0]-A[0])*(B[1]-A[1]))/dd; buf.add(np.c_[v[:,0],ya+w*(yb-ya)+r*(yc-ya)+.006,v[:,1]],np.array([0,1.,0]),pt[k][1],0,pt[k][2],0,x)
import mapbox_earcut as ec
def earc(g):
    """one polygon as flat triangles, facing up"""
    r=[np.asarray(g.exterior.coords)[:-1]]+[np.asarray(h.coords)[:-1] for h in g.interiors]; v=np.vstack(r); t=ec.triangulate_float64(v,np.cumsum([len(q) for q in r]).astype(np.uint32)).reshape(-1,3).astype(int); a=v[t]; f=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,2,0]-a[:,0,0])*(a[:,1,1]-a[:,0,1])>0; t[f]=t[f][:,[0,2,1]]; return v,t
def ribbon(buf,l,w,mat,rgb,hf):
    a=np.asarray(l); d=np.gradient(a,axis=0); n=np.c_[-d[:,1],d[:,0]]; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6); p=np.empty((len(a)*2,2)); p[0::2]=a+n*w/2; p[1::2]=a-n*w/2; k=np.arange(len(a)-1)[:,None]*2; t=np.vstack([np.hstack([k,k+1,k+2]),np.hstack([k+1,k+3,k+2])]); q=p[t]; f=(q[:,1,0]-q[:,0,0])*(q[:,2,1]-q[:,0,1])-(q[:,2,0]-q[:,0,0])*(q[:,1,1]-q[:,0,1])>0; t[f]=t[f][:,[0,2,1]]; buf.add(np.c_[p[:,0],hf(p[:,0],p[:,1])+.012,p[:,1]],np.array([0,1.,0]),mat,0,rgb,0,t)
BASE=Path('base/ground')
def splice(i,j,meta,B,G,c):
    """the city's own tile with its Virginia bank taken out and the new one put in"""
    m,b=dcb.read(BASE/f'{i}_{j}.bin'); q=m['q']; O={}; Z=G['zone']; shapely.prepare(Z); un=lambda v:v[0] if isinstance(v,tuple) else v
    for pre in('','d','m'):
        if pre+'pos' not in b:
            for k in('pos','nrm','col','idx'):
                if pre+k in B: O[pre+k]=B[pre+k]
            continue
        P=b[pre+'pos']; I=b[pre+'idx'].reshape(-1,3).astype(int); X=P[:,[0,2]]*q+(m['x'],m['z']); t=shapely.points(X[I].mean(1)); go=shapely.contains(Z.buffer(.02),t); go&=(P[I[:,0],3]&63)!=19
        if pre=='d': go=shapely.contains(G['dk'].buffer(1.5),t)&shapely.contains(Z,t)
        I=I[~go]; u,ix=np.unique(I,return_inverse=True); n=len(u); R={}
        for k in('pos','nrm','col'):
            if pre+k not in b: continue
            a=b[pre+k][u]; e=un(B[pre+k]) if pre+k in B else np.zeros((0,4),a.dtype); R[pre+k]=np.vstack([a,e]).astype(a.dtype)
        e=un(B[pre+'idx']).astype(int) if pre+'idx' in B else np.zeros(0,int); N=len(R[pre+'pos']); R[pre+'idx']=np.r_[ix.ravel(),e+n].astype(np.uint16 if N<65536 else np.uint32)
        if pre+'nrm' in R: R[pre+'nrm']=(R[pre+'nrm'],True)
        O.update(R)
    w=[]; 
    if 'wall' in b: k=~shapely.contains(Z,shapely.points((b['wall'][:,:2]+b['wall'][:,2:4])/2)); k|=~shapely.contains(G['dk'].buffer(1.5),shapely.points((b['wall'][:,:2]+b['wall'][:,2:4])/2))&(b['wall'][:,4]>3); w.append(b['wall'][k])
    if 'wall' in B: w.append(B['wall'])
    if w: O['wall']=np.vstack(w).astype(np.float32)
    for k in b:
        if k not in O and k!='wall' and k[0] not in 'dm' and k not in('pos','nrm','col','idx'): O[k]=b[k]
    return dict(m,y0=min(m['y0'],meta['y0']),y1=max(m['y1'],meta['y1'])),O
_G=_H=None
def work(k):
    global _G,_H
    if _G is None: _G=load(); _H=Hgt()
    i,j=map(int,k.split('_')); t=time.time()
    try: n=tile(i,j,_G,_H); return k,n,round(time.time()-t,1)
    except Exception: import traceback; return k,'ERR',traceback.format_exc()[-700:]
if __name__=='__main__':
    ks=sys.argv[1:] or [f'{i}_{j}' for j in range(4,22) for i in range(-5,2) if (i,j)!=(1,8)]
    if len(ks)<3: print(*map(work,ks))
    else:
        import multiprocessing as mp; R=mp.Pool(4).map(work,ks,1); [print(r) for r in R if r[1]=='ERR' or r[1] is None and int(r[0].split('_')[1])>7]; R=[r for r in R if isinstance(r[1],int)]; z=[(OUTG/f'{r[0]}.bin').stat().st_size for r in R]; print('tiles',len(R),'tris',sum(r[1] for r in R),'MB',round(sum(z)/1e6,2),'max',max(z),'slow',max(r[2] for r in R))
    T=[tuple(map(int,p.stem.split('_'))) for p in OUTG.glob('*_*.bin')]; (OUTG/'index.json').write_text(json.dumps(dict(tiles=sorted(f'{i}_{j}' for i,j in T))))
