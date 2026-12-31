"""the Mount Vernon Trail as one line, from the bridge at the Boundary Channel to the airport's south end -> route.json"""
from lib import *; import json,networkx as nx,pickle
S=[r for r in ov('segment') if r['subtype']=='road' and r['class'] in('footway','path','cycleway','steps','pedestrian') and r['g'].intersects(shapely.box(-1290,1300,300,5642))]
g=nx.Graph()
for r in S:
    c=shapely.get_coordinates(r['g']).round(1); mv='Mount Vernon' in ((r['names'] or {}).get('primary') or '')
    for a,b in zip(c[:-1],c[1:]):
        a,b=tuple(a),tuple(b); 
        if a!=b: L=np.hypot(a[0]-b[0],a[1]-b[1]); g.add_edge(a,b,w=L*(1 if mv else 6),mv=mv)
n=[k for k in g if any(d['mv'] for *_,d in g.edges(k,data=True))]; comp=max(nx.connected_components(g),key=len); n=[k for k in n if k in comp]; a=min(n,key=lambda k:k[1]); b=max(n,key=lambda k:k[1]); p=nx.shortest_path(g,a,b,weight='w'); L=shapely.LineString(p); print('from',a,'to',b,'length',round(L.length),'off trail',round(sum(np.hypot(u[0]-v[0],u[1]-v[1]) for u,v in zip(p[:-1],p[1:]) if not g[u][v]['mv'])))
json.dump([[round(float(v),1) for v in q] for q in p],open('route.json','w'))
V=[]
for s in np.linspace(60,L.length-60,8): q=L.interpolate(s); t=L.interpolate(s+25); V.append([f't{int(s):05d}',q.x,'g2.2',q.y,t.x,'g1.2',t.y,65])
json.dump(V,open('v2.json','w')); print(V)
