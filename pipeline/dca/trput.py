from lib import *; import dcb,pickle; from pathlib import Path
G=pickle.load(open('feat.pkl','rb')); m,b=dcb.read(Path('base/trees/trees.bin')); pos=b['pos'].astype(float)/8+(m['x0'],m['z0']); D0=pickle.load(open('shapes0.pkl','rb'))
hard=shapely.union_all([g for g,p,q in G['F'] if q['mat'] in(14,15,6) and p<30 and g.is_valid]+[G['dk']]).intersection(G['zone']).buffer(.3); shapely.prepare(hard); bad=shapely.contains(hard,shapely.points(pos)); print('old trees on the new roads',bad.sum())
T=[];k=np.flatnonzero(~bad); n=0
for i,j,s,c in m['tiles']: d=int((~bad[s:s+c]).sum()); T.append([i,j,n,d]) if d else 0; n+=d
dcb.write(PUB/'trees/trees.bin',dict(m,n=n,tiles=T),dict(pos=b['pos'][k],dim=b['dim'][k],ext=b['ext'][k]))
A=np.load('trees.npy'); P=shapely.points(A[:,0],A[:,1]); hd=shapely.union_all([g for g,p,q in G['F'] if q['mat'] in(14,15,6) and p<30]); shapely.prepare(hd); i=np.floor(A[:,0]/256).astype(int); j=np.floor(A[:,1]/256).astype(int); ok=(j>=8)&(j<22)&(i>=-5)&(i<2)&~((i==1)&(j==8))&~shapely.contains(hd,P); A=A[ok];i=i[ok];j=j[ok]; o=np.lexsort((-A[:,3],i,j)); A,i,j=A[o],i[o],j[o]
SP=m['species']; sp=SP.index('forest'); h,r=A[:,2],np.clip(A[:,3],1.2,10); a=(1.95,.54,.06); g=np.exp(a[0]+a[1]*np.log(h)+a[2]*np.log(r)); rng=np.random.default_rng(5); x0,z0=-1280,2048
u=j*1000+i; T=[[int(i[s]),int(j[s]),int(s),int((u==u[s]).sum())] for s in np.flatnonzero(np.r_[True,u[1:]!=u[:-1]])]; q=lambda v,s,m=255:np.clip(np.round(v/s),0,m)
dcb.write(PUB/'trees/dca.bin',dict(n=len(A),tiles=T,x0=x0,z0=z0,species=SP),dict(pos=np.c_[q(A[:,0]-x0,.125,65535),q(A[:,1]-z0,.125,65535)].astype('u2'),dim=np.c_[q(h,.2),q(r,.1),q(g/2,1),np.full(len(A),sp)].astype('u1'),ext=np.c_[rng.integers(0,256,len(A)),np.zeros((len(A),3))].astype('u1'))); print(len(A),(PUB/'trees/dca.bin').stat().st_size)
