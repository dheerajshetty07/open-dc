"""outline of the Virginia bank in the present tiles, and their bridge decks"""
from lib import *; import dcb,pickle; from pathlib import Path; from shapely.geometry import Polygon
G=Path('base/ground'); L=[];W=[];K=[]
for i in range(-6,2):
    for j in range(4,8):
        m,b=dcb.read(G/f'{i}_{j}.bin')
        for pre,O in(('',None),('d',K)):
            if pre+'pos' not in b: continue
            P=b[pre+'pos'].astype(float); I=b[pre+'idx'].reshape(-1,3).astype(int); mt=b[pre+'pos'][:,3]&63; q=m['q']; X=P[:,0]*q+m['x'];Z=P[:,2]*q+m['z'];Y=P[:,1]*q
            a=(X[I[:,1]]-X[I[:,0]])*(Z[I[:,2]]-Z[I[:,0]])-(X[I[:,2]]-X[I[:,0]])*(Z[I[:,1]]-Z[I[:,0]])
            for t in I[np.abs(a)>1e-4]:
                N=b[pre+'nrm'][t,1]
                if O is not None and N.max()<60: continue
                (O if O is not None else W if mt[t[0]]==19 else L).append(Polygon(np.round(np.c_[X[t],Z[t]],3)))
u=lambda q:shapely.union_all([p for p in q if p.is_valid],grid_size=.004)
land,wat,deck=u(L),u(W),u(K); P=[p for p in shapely.get_parts(land)]; print([(round(p.area),[round(v) for v in p.bounds]) for p in P if p.area>500][:12]); print('wat',round(wat.area),'deck',[(round(p.area),[round(v) for v in p.bounds]) for p in shapely.get_parts(deck) if p.area>200])
pickle.dump((land,wat,deck),open('old.pkl','wb'))
