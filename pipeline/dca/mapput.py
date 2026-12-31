"""map pictures, street names, parks and sights of the bank for the game's map"""
from lib import *; import pickle,json; from pathlib import Path; from PIL import Image,ImageDraw; from shapely.geometry import box,LineString,Polygon; from shapely.ops import linemerge
W=ROOT; U=W/'public/ui/map'; B=Path('base/map'); G=pickle.load(open('feat.pkl','rb')); D0=pickle.load(open('shapes0.pkl','rb')); zone=G['zone']; H=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
C=dict(land='#ece5d6',grass='#ccd6a8',wood='#b4c58e',water='#a3c4d6',road='#ffffff',lot='#f6f1e6',walk='#f3ecdc',field='#bccd96',bld='#cdc1ab',mark='#4a4038',rail='#b5aa98',sand='#e8dcae'); C={k:H(v) for k,v in C.items()}
col={0:'water',5:'field',8:'walk',10:'road',12:'walk',14:'walk',16:'road',18:'lot',20:'lot',22:'lot',24:'rail',30:'wood',40:'grass'}; L=[(col[p],g) for g,p,q in sorted(G['F'],key=lambda f:-f[1]) if p]+[('road',G['dk'])]
# station and car park decks lie above the ground picture; buildings and landmarks on top
BL=[Polygon(np.array(f['g']['rings'][0])[:,:2]*(1,-1)+(-OX_,OZ_)) for f in json.load(open('vec/buildings.json'))['features'][43538:] if f.get('g')] if 0 else pickle.load(open('footprints.pkl','rb'))
L+=[(k,g) for k,g in BL]; L=[(k,q) for k,g in L for q in shapely.get_parts(g) if q.geom_type=='Polygon']; T=shapely.STRtree([q for k,q in L]); wat=G['F'][[f[1] for f in G['F']].index(0)][0]
def draw(i,j,old=None):
    N=1024; k=N/256; x0,z0=i*256,j*256; im=Image.new('RGB',(N,N),C['grass'] if old is None else C['land']); d=ImageDraw.Draw(im); cell=box(x0,z0,x0+256,z0+256)
    def poly(q,c):
        if q.is_empty or q.area<.2: return
        P=[[tuple(p) for p in ((np.asarray(r.coords)-(x0,z0))*k).tolist()] for r in(q.exterior,*q.interiors)]
        if len(P)==1: d.polygon(P[0],c); return
        m=Image.new('1',(N,N)); e=ImageDraw.Draw(m); e.polygon(P[0],1)
        for p in P[1:]: e.polygon(p,0)
        im.paste(c,(0,0),m)
    for q in shapely.get_parts(shapely.intersection(cell.buffer(2),shapely.difference(box(-1300,1000,600,5700),zone) if j>=8 else shapely.Point(9e6,0))):
        if q.geom_type=='Polygon': poly(q,C['water'])
    for n in sorted(T.query(cell,predicate='intersects')):
        for q in shapely.get_parts(L[n][1].intersection(cell.buffer(3))):
            if q.geom_type=='Polygon': poly(q,C[L[n][0]])
    for q in shapely.get_parts(wat.intersection(cell.buffer(2))):
        if q.geom_type=='Polygon': poly(q,C['water'])
    for q in shapely.get_parts(G['dk'].intersection(cell.buffer(2))):
        if q.geom_type=='Polygon': poly(q,C['road'])
    if old is not None:
        m=Image.new('1',(N,N)); e=ImageDraw.Draw(m)
        for q in shapely.get_parts(zone.intersection(cell.buffer(2))):
            if q.geom_type=='Polygon':
                e.polygon([tuple(p) for p in ((np.asarray(q.exterior.coords)-(x0,z0))*k).tolist()],1)
                for r in q.interiors: e.polygon([tuple(p) for p in ((np.asarray(r.coords)-(x0,z0))*k).tolist()],0)
        o=old.resize((N,N),Image.NEAREST); o.paste(im,(0,0),m); im=o
    return im.reduce(2)
pal=Image.new('P',(1,1)); k=list(C); mid=[tuple((a+b)//2 for a,b in zip(C[x],C[y])) for x,y in(('road','bld'),('walk','grass'),('road','land'),('lot','grass'),('water','grass'),('road','grass'),('bld','grass'),('mark','lot'),('rail','grass'))]; cs=[C[q] for q in k]+mid; pal.putpalette([v for c in cs for v in c]+[0]*(768-3*len(cs)))
A=Image.open(B/'all.webp').convert('RGB'); s=A.width/7424; J1=22; o=Image.new('RGB',(A.width,round((J1*256+4352)*s)),(163,196,214)); o.paste(A,(0,0)); tot=0
for j in range(5,22):
    for i in range(-5,2):
        if j>=8 and i==1 and j==8: continue
        old=None
        if j<8:
            c=box(i*256,j*256,i*256+256,j*256+256)
            if not c.intersects(zone): continue
            old=Image.open(B/f'{i}_{j}.webp').convert('RGB')
        im=draw(i,j,old); im.quantize(palette=pal,dither=0).convert('RGB').save(U/f'{i}_{j}.webp',lossless=True,quality=80,method=4); tot+=(U/f'{i}_{j}.webp').stat().st_size; n=round(256*s); o.paste(im.resize((n,n),Image.LANCZOS),(round((i*256+3328)*s),round((j*256+4352)*s)))
o.save(U/'all.webp',quality=82,method=6); print('map',o.size,'tiles',tot,'all',(U/'all.webp').stat().st_size); o.crop((950,3100,2000,o.height)).save('map.png')
# names
Z=json.load(open('base/x/streets.json')); nm,cl=Z['names'],Z['cls']; R=[r for r in ov('segment') if r['subtype']=='road' and r['names'] and r['names']['primary'] and (r['class'] not in('footway','path','steps','track','service','pedestrian') or r['names']['primary'] in('Levee Road',))]; win=box(-1290,1300,520,5632).difference(box(256,2048,600,2304)); new=win.intersection(shapely.union_all([zone,box(-1290,2048,520,5632)]))
rk=dict(motorway=11,trunk=12,primary=12,secondary=14,tertiary=16,cycleway=17); by={}
SK={'Ohio Drive Southwest','Buckeye Drive Southwest','14th Street Bridge Sidepath'}
import re
for r in R:
    n=r['names']['primary']; n=n.split(' - ')[-1] if n.startswith('T') and ' - ' in n else n; n=re.sub(r' \(.*\)$','',n)
    if n in SK: continue
    q=r['g'].intersection(new)
    if not q.is_empty: by.setdefault(n,[rk.get(r['class'],19),[]]); by[n][0]=min(by[n][0],rk.get(r['class'],19)); by[n][1]+=[p for p in shapely.get_parts(q) if p.geom_type=='LineString']
have={n.lower():k for k,n in enumerate(nm)}; cnt=0; E={}
for n,(c,g) in sorted(by.items()):
    m=shapely.get_parts(shapely.line_merge(shapely.union_all(g)))
    if sum(q.length for q in m)<60: continue
    k=have.get(n.lower())
    if k is None: k=len(nm); nm.append(n); cl.append(c)
    E[k]=shapely.union_all(m)
    for q in m:
        q=q.simplify(.6)
        if q.length>8: Z['lines'].append([k]+[round(float(v)*2)/2 for v in np.asarray(q.coords).ravel()]); cnt+=1
ks=list(E); ix=0
for a in range(len(ks)):
    for b in range(a+1,len(ks)):
        x=E[ks[a]].intersection(E[ks[b]])
        if x.is_empty: continue
        P=[]
        for q in shapely.get_parts(x):
            c=q.centroid
            if all(np.hypot(c.x-u,c.y-v)>60 for u,v in P): P.append((c.x,c.y)); Z['ix'].append([ks[a],ks[b],round(c.x,1),round(c.y,1)]); ix+=1
for r in ov('land_use'):
    n=(r['names'] or {}).get('primary')
    if n in('Gravelly Point Park','Roaches Run Waterfowl Sanctuary','Long Bridge Park') and r['class'] in('national_park','nature_reserve','park'):
        g=max(shapely.get_parts(r['g']),key=lambda q:q.area); Z['parks'].append(['Gravelly Point' if n=='Gravelly Point Park' else n]+[round(float(v)) for v in np.asarray(g.simplify(1.5).exterior.coords).ravel()]); print(Z['parks'][-1][0],round(g.area))
(W/'public/data/streets.json').write_text(json.dumps(Z,separators=(',',':'))); print('names',len(nm),'lines +',cnt,'crossings +',ix)
