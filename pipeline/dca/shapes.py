"""features of the new ground: list of (geom, priority, mat, rgb, kind, tag); smaller priority wins. -> shapes.pkl"""
from lib import *; import pickle,contourpy; from scipy import ndimage as nd; from shapely.geometry import Polygon,LineString,box; from shapely import STRtree
from PIL import Image
WIN=box(-1290,1500,522,5642); UA=shapely.union_all
P0=np.load('pave0.npy'); F=np.load('Ismooth.npy'); O=np.load('orth05.npy').astype(np.float32); veg=np.load('veg.npy'); wm=np.load('wm.npy'); bm=np.load('bm.npy'); H,W=P0.shape
o9=np.load('o09.npy',mmap_mode='r')[::2,::2]; o25=np.load('o25.npy',mmap_mode='r')[::2,::2]; hole=nd.binary_dilation(np.asarray(o25).max(2)==0,iterations=3)
# 2009 aerial brought to the look of 2025 by the mean and spread of what is paved in both
k=P0&~hole&(np.asarray(o9).max(2)>0)&(np.arange(H)[:,None]>3300)
for c in range(3): a=np.asarray(o9[...,c]).astype(np.float32); m0,s0,m1,s1=a[k].mean(),a[k].std(),np.asarray(o25[...,c])[k].mean(),np.asarray(o25[...,c])[k].std(); O[...,c]=np.where(hole,np.clip((a-m0)*s1/s0+m1,0,255),O[...,c]); print(c,m0,s0,m1,s1)
np.save('orth05.npy',O.astype(np.uint8))
def contour(f,lev,tol,amin,hole=30,s=.5):
    """areas where f>lev as polygons in metres"""
    g=contourpy.contour_generator(z=f,fill_type='OuterOffset',chunk_size=0); R=[]
    for p,of in zip(*g.filled(lev,1e9)):
        r=[p[a:b]*s+(X0+s/2,Z0+s/2) for a,b in zip(of[:-1],of[1:])]; q=Polygon(r[0],[h for h in r[1:] if len(h)>3 and Polygon(h).area>hole]).simplify(tol)
        q=q if q.is_valid else q.buffer(0)
        if q.area>amin: R+=[z for z in shapely.get_parts(q) if z.geom_type=='Polygon']
    return R
S=[r for r in ov('segment') if r['g'].intersects(WIN)]; INF=ov('infrastructure'); LU=ov('land_use'); LD=ov('land')
wat=UA([r['g'] for r in ov('water') if r['g'].geom_type in('Polygon','MultiPolygon') and r['g'].area>150 and r['g'].intersects(WIN)])
apron=UA([r['g'] for r in INF if r['class']=='apron']); lots=UA([r['g'] for r in INF if r['class']=='parking' and r['g'].geom_type!='Point']); rw=[]
for r in INF:
    if r['class']=='runway' and r['g'].geom_type=='LineString': rw.append(r['g'].buffer(23,cap_style='flat'))
from rasterio.features import rasterize; from rasterio.transform import Affine; AF=Affine(.5,0,X0,0,.5,Z0); R=lambda g:rasterize([(q,1) for q in shapely.get_parts(g) if q.geom_type=='Polygon'],(H,W),transform=AF,dtype=np.uint8)>0
ap=R(apron.buffer(-2)); air=R(UA([r['g'] for r in INF if r['class']=='airport']))
grass=R(UA([r['g'] for r in LU if r['class']=='grass']).buffer(-1)); green=(O[...,1]>O[...,0]*1.04)
P=P0|(ap&~grass)|R(UA(rw).buffer(-1)); P|=(bm>0)
E=np.zeros((H,W),bool); E[:int((2800-Z0)*2),int((180-X0)*2):]=1; P&=~E; P=nd.binary_closing(P,iterations=3)&(wm==0)
# holes the parked planes and jet bridges of the survey day left in the paving: filled, unless the map says grass
L,n=nd.label(~P&(wm==0)&air); a=nd.sum(np.ones_like(L),L,np.arange(1,n+1))/4; gs=nd.sum(grass,L,np.arange(1,n+1))/4; P|=np.isin(L,1+np.flatnonzero((a<1500)&(gs<.35*a)))
fs=nd.gaussian_filter(P.astype(np.float32),1.7); pave=UA(contour(fs,.5,.22,60)); print('pave',len(shapely.get_parts(pave)),shapely.get_num_coordinates(pave))
# roads: the way of the map, as wide as the laser survey shows it
P2=nd.binary_closing(P0,iterations=2); roads=[];paths=[];decks=[]
def flags(r): return {v for f in r['road_flags'] or [] for v in f['values']}
def widths(l,mx):
    n=max(2,int(l.length/4)); t=np.linspace(0,l.length,n); a=shapely.get_coordinates(shapely.line_interpolate_point(l,np.clip(t-.5,0,l.length))); b=shapely.get_coordinates(shapely.line_interpolate_point(l,np.clip(t+.5,0,l.length))); d=b-a; d/=np.maximum(np.hypot(*d.T),1e-6)[:,None]; m=(a+b)/2; o=[]
    for s in(1,-1):
        no=np.c_[-d[:,1],d[:,0]]*s; q=np.arange(0,mx+.5,.5); X=m[:,None]+no[:,None]*q[None,:,None]; i=((X[...,1]-Z0)*2).astype(int).clip(0,H-1); j=((X[...,0]-X0)*2).astype(int).clip(0,W-1); v=P2[i,j]; e=np.where(v.all(1),mx,np.argmin(v,1)*.5); o.append(np.median(e[e>0]) if (e>0).any() else 0)
    return o
DEF=dict(motorway=7.4,trunk=7,primary=7,secondary=6.6,tertiary=6.4,residential=7,unclassified=6.6,living_street=6,service=5,track=3,unknown=5)
from shapely.ops import substring
def pieces(r):
    "the way cut where a bridge, a tunnel or a covered part starts or ends"
    F=[(f['between'] or [0,1],set(f['values'])) for f in r['road_flags'] or []]; F=[((b[0] or 0,1 if b[1] is None else b[1]),v) for b,v in F]; c=sorted({0.,1.}|{u for b,_ in F for u in b})
    for a,b in zip(c[:-1],c[1:]):
        v=set().union(*[v for q,v in F if q[0]<=(a+b)/2<=q[1]]) if F else set(); g=r['g'] if (a,b)==(0,1) else substring(r['g'],a,b,normalized=True)
        if g.geom_type=='LineString' and g.length>.5: yield g,v
for r,g,fl in [(r,g,v) for r in S if r['subtype']=='road' for g,v in pieces(r)]:
    c=r['class']; br='is_bridge' in fl
    if {'is_tunnel','is_indoor','is_covered','is_under_construction'}&fl: continue
    if c in('footway','path','cycleway','pedestrian','steps'):
        w={'cycleway':1.5,'path':.9,'pedestrian':2}.get(c,1.05); nm=(r['names'] or {}).get('primary') or ''; 
        if 'Mount Vernon' in nm: w=1.35
        paths.append((g,w,c,nm,r['road_surface'],br,r['subclass'])); continue
    if c not in DEF: continue
    if r['subclass']=='parking_aisle' or g.length<3: paths; 
    a,b=widths(g,9); d=DEF[c]/2; a=np.clip(a if a>1 else d,1.6,8.5); b=np.clip(b if b>1 else d,1.6,8.5)
    if r['subclass']=='parking_aisle': a=b=min(a,b,2.8)
    if abs(a-b)<1.2: a=b=(a+b)/2
    if br: a=b=min(max(d,(a+b)/2),7)
    q=UA([g.buffer(a-.15,single_sided=True,cap_style='flat'),g.buffer(-b+.15,single_sided=True,cap_style='flat')]).buffer(.6).buffer(-.6); roads.append((q,c,r['subclass'],br,g,a+b)); 
print('roads',len(roads),'paths',len(paths))
low=UA([q for q,c,s,br,g,w in roads if not br]); up=[(q,g,c) for q,c,s,br,g,w in roads if br]
pave=UA([pave,low]).buffer(.8,join_style='round').buffer(-1.6).buffer(.8).simplify(.12).difference(wat.buffer(.01))
pickle.dump(dict(pave=pave,roads=roads,paths=paths,up=up,wat=wat,lots=lots,apron=apron,rw=rw),open('shapes0.pkl','wb')); print('pave area',pave.area,shapely.get_num_coordinates(pave))
# brightness of the paving, four steps, cars and paint taken out
L=O@np.array([.3,.59,.11],np.float32); L=nd.median_filter(L[::2,::2],9); L=nd.gaussian_filter(L,1.5); np.save('lum1.npy',L); print('lum on pave',np.percentile(L[P[::2,::2]],[5,25,50,75,95]))
