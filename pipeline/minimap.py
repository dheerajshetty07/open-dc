"""Map raster in the manner of a park brochure: public/ui/map/<i>_<j>.webp (256 m = 512 px) and public/ui/map/all.webp (2 m/px).
Colours are flat and also serve as a surface lookup for footsteps and ambience (src/ui/map.js SURF)."""
import json, collections, io
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from config import *
C=dict(land='#ece5d6',grass='#ccd6a8',wood='#b4c58e',water='#a3c4d6',road='#ffffff',lot='#f6f1e6',walk='#f3ecdc',cross='#e9e4da',stair='#ddd2bd',field='#bccd96',bld='#cdc1ab',mark='#4a4038',rail='#b5aa98',far='#dbd2c0',sand='#e8dcae',plaza='#e6dcc8')
RGB={k:tuple(int(v[i:i+2],16) for i in(1,3,5)) for k,v in C.items()}
OUTD=OUT/'map' if AREA else ROOT/'public'/'ui'/'map'
def feats(n):
    return json.load(open(RAW/'vec'/f'{n}.json'))['features']
def rings(g): return [] if not g else [np.array([(x-OX,OY-y) for x,y in np.asarray(r)[:,:2]],np.float32) for r in g.get('rings',[])]
def osm_rings(e):
    if e['type']=='way' and 'geometry' in e: ws=[e['geometry']]
    elif e['type']=='relation':
        ws=[m['geometry'] for m in e.get('members',[]) if m.get('role')!='inner' and m.get('geometry')]; inn=[m['geometry'] for m in e.get('members',[]) if m.get('role')=='inner' and m.get('geometry')]
        if inn: return osm_rings(dict(type='relation',members=[dict(geometry=w) for w in ws]))+[('h',r) for r in osm_rings(dict(type='relation',members=[dict(geometry=w) for w in inn]))]
    else: return []
    out=[]
    # chain relation ways into rings
    segs=[[(p['lon'],p['lat']) for p in w if p] for w in ws]
    while segs:
        a=segs.pop(0)
        ch=True
        while a[0]!=a[-1] and ch:
            ch=False
            for k,s in enumerate(segs):
                if s[0]==a[-1]: a=a+s[1:]
                elif s[-1]==a[-1]: a=a+s[::-1][1:]
                else: continue
                segs.pop(k); ch=True; break
        if len(a)>3:
            e_,n_=to_sp.transform([p[0] for p in a],[p[1] for p in a]); out.append(np.array([np.array(e_)-OX,OY-np.array(n_)],np.float32).T)
    return out
def fix(r,s):
    a=float(np.sum(r[:-1,0]*r[1:,1]-r[1:,0]*r[:-1,1])); return r if a*s>0 else r[::-1]
def build():
    L=[]  # (order, colour, kind, rings/line, width)
    def add(c,rs,o):
        if rs: L.append((o,c,0,rs,0))
    for e in json.load(open(RAW/'osm'/'land.json'))['elements']:
        t=e.get('tags',{}); c=None;o=1
        if t.get('leisure') in('park','garden','golf_course','dog_park') or t.get('landuse') in('grass','recreation_ground','flowerbed','cemetery','village_green'): c='grass'
        if t.get('natural') in('wood','scrub') or t.get('landuse')=='forest': c='wood';o=2
        if t.get('natural')=='water': c='water';o=4
        if t.get('natural')=='sand': c='sand';o=3
        if t.get('leisure') in('pitch','track','playground'): c='field';o=3
        if t.get('leisure')=='swimming_pool': c='water';o=6
        if c:
            if 'Reflecting Pool' in t.get('name',''): o=12
            rs=osm_rings(e); H=[r[1] for r in rs if isinstance(r,tuple)]; rs=[r for r in rs if not isinstance(r,tuple)]
            for r in rs: add(c,[fix(r,1)]+[fix(h,-1) for h in H],o)
    for n in('natpark','dcpark'):
        for f in feats(n): add('grass',rings(f['g']),1)
    for f in feats('rec'): add('field',rings(f['g']),3)
    for f in feats('water')+feats('pool'): add('water',rings(f['g']),4 if f['a'].get('DESCRIPTION')!='Pool' else 7)
    for f in feats('road'):
        d=f['a']['DESCRIPTION'].lower()
        c='road' if d in('road','intersection','hidden road','hidden intersection') else 'grass' if 'unpaved' in d else 'walk' if 'median' in d or 'island' in d else 'lot'
        add(c,rings(f['g']),6 if c=='road' else 5 if c=='lot' else 7)
    for f in feats('sidewalk'):
        d=f['a']['DESCRIPTION'].strip().lower(); add({'crosswalk':'cross','stairs':'stair'}.get(d,'walk'),rings(f['g']),8 if d!='crosswalk' else 9)
    li=json.load(open(OUT/'landmarks'/'index.json')); rep={int(b[1:]) for l in li for b in(l.get('replaces') or [])}
    extra=[-1]
    try: extra=[int(b) for b in json.load(open(RAW/'mapmarks.json'))]
    except Exception: pass
    rep|=set(extra)
    for k,f in enumerate(feats('buildings')): add('mark' if k in rep else 'bld',rings(f['g']),10 if k not in rep else 11)
    from shapely import STRtree, points
    from shapely.geometry import Polygon, LineString
    P=[Polygon(r[3][0]) for r in L if r[1]=='road' and len(r[3][0])>3]; tr=STRtree(P)
    W={'motorway':16,'trunk':14,'primary':12,'secondary':11,'tertiary':10,'residential':8,'unclassified':8,'motorway_link':8,'trunk_link':8,'primary_link':8,'service':5}
    for e in json.load(open(RAW/'osm'/'highways.json'))['elements']:
        w=W.get(e.get('tags',{}).get('highway'))
        if not w or 'geometry' not in e: continue
        g=e['geometry']; ee,nn=to_sp.transform([p['lon'] for p in g],[p['lat'] for p in g]); a=np.array([np.array(ee)-OX,OY-np.array(nn)],np.float32).T
        if len(a)<2: continue
        m=LineString(a).interpolate(.5,True)
        if len(tr.query(m.buffer(9),predicate='intersects')): continue
        L.append((6,'road',1,[a],w))
    for e in json.load(open(RAW/'osm'/'far.json'))['elements']:
        if 'building' in e.get('tags',{}):
            for r in osm_rings(e):
                m=r.mean(0)
                if XMIN<m[0]<XMAX and ZMIN<m[1]<ZMAX: add('far',[r],9.5)
    for f in feats('railroads'):
        for p in f['g'].get('paths',[]): L.append((6.5,'rail',1,[np.array([(x-OX,OY-y) for x,y in np.asarray(p)[:,:2]],np.float32)],1.2))
    L.sort(key=lambda t:t[0]); return L
_L=None;_B=None
def tile(ij):
    i,j=ij; S=1024; k=S/TILE; x0,z0=i*TILE,j*TILE; im=Image.new('RGB',(S,S),RGB['land']); d=ImageDraw.Draw(im)
    hit=np.nonzero((_B[:,0]<x0+TILE)&(_B[:,2]>x0)&(_B[:,1]<z0+TILE)&(_B[:,3]>z0))[0]
    for q in hit:
        o,c,kind,rs,w=_L[q]; pts=[[tuple(p) for p in ((r-(x0,z0))*k).tolist()] for r in rs]
        if kind==1:
            d.line(pts[0],RGB[c],max(1,round(w*k)),joint='curve'); 
        elif len(pts)==1: d.polygon(pts[0],RGB[c])
        else:
            m=Image.new('1',(S,S)); dm=ImageDraw.Draw(m)
            for n,p in enumerate(pts):
                r=rs[n]; a=float(np.sum(r[:-1,0]*r[1:,1]-r[1:,0]*r[:-1,1])); 
                if n==0: s0=a>0
                dm.polygon(p,1 if (a>0)==s0 else 0)
            im.paste(RGB[c],(0,0),m)
    return i,j,np.asarray(im.reduce(2))
if __name__=='__main__':
    import shutil
    _L=build(); _B=np.array([[min(r[:,0].min() for r in l[3])-9*(l[2]),min(r[:,1].min() for r in l[3])-9*l[2],max(r[:,0].max() for r in l[3])+9*l[2],max(r[:,1].max() for r in l[3])+9*l[2]] for l in _L])
    print(len(_L),'shapes'); shutil.rmtree(OUTD,ignore_errors=True); OUTD.mkdir(parents=True)
    allim=np.zeros(((J1-J0)*128,(I1-I0)*128,3),np.uint8); tot=0
    pal=Image.new('P',(1,1)); cols=[RGB[k] for k in RGB]; mids=[tuple((a+b)//2 for a,b in zip(RGB[x],RGB[y])) for x,y in (('road','bld'),('walk','grass'),('road','land'),('bld','land'),('mark','walk'),('mark','grass'),('water','grass'),('water','walk'),('road','grass'),('bld','grass'),('walk','bld'),('bld','lot'),('far','road'),('mark','road'),('water','land'),('wood','walk'),('wood','road'),('road','walk'),('grass','land'),('far','land'))]
    allc=cols+mids; pal.putpalette([v for c in allc for v in c]+[0]*(768-3*len(allc)))
    for i,j,a in map(tile,[(i,j) for j in range(J0,J1) for i in range(I0,I1)]):
        im=Image.fromarray(a).quantize(palette=pal,dither=0).convert('RGB'); im.save(OUTD/f'{i}_{j}.webp',lossless=True,quality=80,method=4); tot+=(OUTD/f'{i}_{j}.webp').stat().st_size
        allim[(j-J0)*128:(j-J0+1)*128,(i-I0)*128:(i-I0+1)*128]=np.asarray(Image.fromarray(a).reduce(4))
    Image.fromarray(allim).save(OUTD/'all.webp',quality=82,method=6); print('tiles MB',tot/1e6,'all',(OUTD/'all.webp').stat().st_size/1e6)
