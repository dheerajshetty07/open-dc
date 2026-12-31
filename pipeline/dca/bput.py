"""the bank's buildings into the city's files: near tiles, collision, far blocks, records; the simple skyline boxes that stood there go"""
from lib import *; import dcb,json,shutil,pickle,grow; from pathlib import Path; from grow import cut,put,comps; from grow_rec import insert; from scipy import ndimage as nd; import groundmesh as gd
OUT=Path('out'); B=Path('base'); N=json.load(open('grow.json')); G=pickle.load(open('feat.pkl','rb')); H=gd.Hgt()
a,o=(dcb.read(p/'bld'/'-5_7.bin') if p==OUT else dcb.read(p/'bld'/'-5_7.bin') for p in(OUT,PUB)); f=lambda q:(q[1]['pos'][:,0]*q[0]['scale']+q[0]['x0'],q[1]['pos'][:,2]*q[0]['scale']+q[0]['z0']); print('-5_7 mine',[v.mean() for v in f(a)],'old',[v.mean() for v in f(o)],o[1]['bid'][0])
for d in('bld','bldseg'):
    ks=[]; old=json.load(open(B/f'x/{d}_index.json'))['tiles']
    for p in sorted((OUT/d).glob('*.bin')):
        if p.stem in old: continue
        shutil.copy(p,PUB/d/p.name); ks.append(p.stem)
    (PUB/d/'index.json').write_text(json.dumps(dict(tiles=old+ks))); print(d,len(ks),sum((PUB/d/f'{k}.bin').stat().st_size for k in ks))
# skyline
F=json.load(open(B/'bldfar/index.json'))['tiles']
for p in sorted((B/'bldfar').glob('s*.bin')):
    m,b=dcb.read(p); s=m['scale']; x,z=b['pos'][:,0]*s+m['x0'],b['pos'][:,2]*s+m['z0']
    if not((x>-1700)&(x<900)&(z>1500)&(z<6100)).any(): continue
    q=np.round(np.c_[x,z]*4).astype(int); u,k=np.unique(np.c_[q,b['bid']],axis=0,return_inverse=True); k=k.ravel(); c=comps(k[b['idx'].reshape(-1,3)],len(u))[k]; bid=b['bid'].ravel().astype(int); c=np.where(bid>=40048,bid+10**6,c); c=np.unique(c,return_inverse=True)[1].ravel(); n=c.max()+1; w=np.maximum(np.bincount(c,minlength=n),1); cx,cz=np.bincount(c,x,n)/w,np.bincount(c,z,n)/w; go=(cx>-1280)&(cx<512)&(cz>2048)&(cz<5632)&~((cx>256)&(cz<2304))|shapely.contains(G['zone'],shapely.points(cx,cz))
    # those next to the new ground follow its edge: feet on the surveyed height where the survey reaches
    yb=nd.minimum(b['pos'][:,1]*s,c,np.arange(n)); near=~go&(cx>-1520)&(cx<=-1280)&(cz>2048)&(cz<5632); dy=np.where(near,H.ground(np.clip(cx,X0+2,X1-2),np.clip(cz,Z0+2,Z1-2))-2.5-yb,0); P=b['pos'].copy(); P[:,1]=np.clip(np.round(P[:,1]+dy[c]/s),-32768,32767); put(PUB/f'bldfar/{p.name}',m,cut({**b,'pos':P},~go[c])); print(p.stem,'gone',int(go.sum()),'moved',int(near.sum()),np.round(dy[near],1)[:8])
add=[]
for p in sorted((OUT/'bldfar').glob('*.bin')):
    m,b=dcb.read(p); k=b['bid'][:,0]>=N['id0']; b=cut(b,k)
    if p.stem in F:
        m0,a=dcb.read(B/f'bldfar/{p.name}'); assert all(m0[v]==m[v] for v in('x0','y0','z0','scale')),(m0,m); n=len(a['pos']); b={**{v:np.vstack([a[v],b[v]]) for v in a if v!='idx'},'idx':np.r_[a['idx'].ravel(),b['idx'].astype(int)+n]}
    else: add.append(p.stem)
    put(PUB/f'bldfar/{p.name}',m,b)
(PUB/'bldfar/index.json').write_text(json.dumps(dict(tiles=F+add))); print('far blocks',add)
# records
a,k=N['id0'],N['n']; m,b=dcb.read(OUT/'bldrec.bin'); s={i:v for i,v in json.load(open(OUT/'bldsigns.json')).items() if a<=int(i[1:])<a+k and v.get('n') not in('Terminal 2','TSA Systems Integration Facility')}; g=dict(id0=a,n=k,signs=s); h=dict(rec=b['rec'].reshape(-1,32)[a:a+k],roof=b['roof'][a:a+k],ent=b['ent'].reshape(-1,1)[a:a+k]); dcb.write(Path('grow_dca.bin'),g,h,9)
m,b=dcb.read(B/'x/bldrec.bin'); m,b,S=insert(m,b,json.load(open(B/'x/bldsigns.json')),g,h); dcb.write(PUB/'bldrec.bin',m,b); (PUB/'bldsigns.json').write_text(json.dumps(S,ensure_ascii=False,separators=(',',':'))); print('records',len(b['roof']),{i:v for i,v in list(s.items())[:30]})
