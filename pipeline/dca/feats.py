"""feat.pkl for ground.py from shapes0.pkl, the bridges of the survey and the map"""
from lib import *; import pickle,collections,struct; from scipy import ndimage as nd; from shapely.geometry import Polygon,LineString,Point,box; from shapely.ops import linemerge
from rasterio.features import rasterize; from rasterio.transform import Affine; import contourpy
UA=shapely.union_all; D0=pickle.load(open('shapes0.pkl','rb')); land,oldw,oldd=pickle.load(open('old.pkl','rb')); WIN=box(-1290,1500,522,5642)
Zp=Polygon([(-1280,1940),(-1150,1900),(-1100,1750),(-1080,1600),(-1045,1578),(-1010,1570),(-960,1500),(-300,1900),(-300,2048),(-1280,2048)]); zone=max(shapely.get_parts(land.intersection(Zp)),key=lambda p:p.area); zone=Polygon(zone.exterior,[h for h in zone.interiors if Polygon(h).area>200])
AF1=Affine(1,0,X0,0,1,Z0); H,W=Z1-Z0,X1-X0; R1=lambda g:rasterize([(q,1) for q in shapely.get_parts(g) if q.geom_type=='Polygon'],(H,W),transform=AF1,dtype=np.uint8)>0
g=np.load('dtm.npy'); d=np.load('deck.npy'); bl=np.load('bld.npy'); ds=np.load('dsm.npy'); near=np.fmin(np.nan_to_num(bl,nan=np.nan),ds)
sf=np.nanmin(np.stack([bl[::2,::2],bl[1::2,1::2],bl[::2,1::2],bl[1::2,::2]]),0); up=UA([q for q,_,c in D0['up']])
upm=R1(up); h=sf-g; h=np.where(h>14,np.nan,h); med=nd.generic_filter if 0 else None
x=upm&np.isnan(d)&(h>2.5)&(h<13); f0=np.where(~np.isnan(d),d,np.where(x,sf,np.nan)); m=~np.isnan(f0); m=nd.binary_opening(nd.binary_closing(np.pad(m,4),iterations=2)[4:-4,4:-4]); L,n=nd.label(m); a=nd.sum(m,L,range(1,n+1)); m=np.isin(L,1+np.flatnonzero(a>60))
i=nd.distance_transform_edt(np.isnan(f0),return_distances=False,return_indices=True); f=f0[tuple(i)]; f=nd.median_filter(f,7); dh=nd.gaussian_filter(f,1.3); np.save('deckh.npy',dh.astype(np.float32)); print('deck cells',m.sum())
fs=nd.gaussian_filter(m.astype(np.float32),.8); gen=contourpy.contour_generator(z=fs,fill_type='OuterOffset'); P=[]
for p,of in zip(*gen.filled(.5,1e9)):
    r=[p[a:b]+(X0+.5,Z0+.5) for a,b in zip(of[:-1],of[1:])]; q=Polygon(r[0],[z for z in r[1:] if Polygon(z).area>25]).simplify(.5).buffer(0); P+=[z for z in shapely.get_parts(q) if z.area>60]
dk=UA(P).intersection(WIN)
# crossings the survey calls ground (the parkway and the trail over the inlet south of Gravelly Point), and landings: every deck runs a few metres onto the ground it meets
way=UA([q for q,c,s,br,_,w in D0['roads'] if c!='service']+[up]+[q[0].buffer(1.9) for q in D0['paths'] if q[0].length>6]).buffer(.3); cw=[q for q in shapely.get_parts(way.intersection(D0['wat'].buffer(1.2)).difference(dk).buffer(-.6).buffer(.6)) if q.area>40]
cw=UA([q for q in cw if np.nanpercentile(g[R1(q)] if R1(q).any() else [0],30)>2.4]); land_=UA([q for q in shapely.get_parts(way.intersection(dk.buffer(4.5)).difference(dk.buffer(-.2)).difference(D0['wat']).buffer(-.4).buffer(.4)) if q.area>4 and (lambda k:k.any() and np.median(np.abs(g-dh)[k])<.6)(R1(q))]); print('crossings on ground returns',[(round(q.area),round(q.centroid.x),round(q.centroid.y)) for q in shapely.get_parts(cw)],'landings',round(land_.area))
cl=way.intersection(cw.buffer(4)).difference(D0['wat']) if not cw.is_empty else cw
f0=np.where(~np.isnan(f0),f0,np.where(R1(UA([cw,cl,land_]).buffer(1.5)),g+.03,np.nan)); i=nd.distance_transform_edt(np.isnan(f0),return_distances=False,return_indices=True); f=f0[tuple(i)]; f=nd.median_filter(f,5); dh=nd.gaussian_filter(f,1.); np.save('deckh.npy',dh.astype(np.float32))
od=nd.distance_transform_edt(~R1(UA([dk,cw]))); np.save('landw.npy',np.where(R1(UA([cl,land_]).buffer(1.6)),np.clip(od/3,0,1),0).astype(np.float32))
dk=UA([dk,cw,cl,land_]).buffer(.05).buffer(-.05).intersection(WIN); dk=UA([q for q in shapely.get_parts(dk) if q.area>30])
S=[r for r in ov('segment') if r['g'].intersects(WIN)]; INF=ov('infrastructure'); LU=ov('land_use'); LD=ov('land'); BD=ov('building'); print(collections.Counter(r['class'] for r in INF if r['g'].geom_type=='LineString'))
wat=D0['wat']; AS=(80,79,81); F=[]; add=lambda g,p,mat,rgb,**k:F.append((g,p,dict(mat=mat,rgb=rgb,**k))) if not g.is_empty else None
add(wat.difference(zone.buffer(.5)) if 0 else wat,0,19,(44,74,79))
gate=box(-2000,2048,2000,6000); fresh=lambda g:UA([g.intersection(gate),g.intersection(zone.buffer(3))])
# roads (dark new asphalt), then all other paving by what the aerial shows
roads=UA([q for q,c,s,br,_,w in D0['roads'] if s!='parking_aisle' and c!='service']).buffer(.5).buffer(-.5); upg=up.difference(dk.buffer(.3)); roads=UA([roads,upg]).difference(dk.buffer(-1) if 0 else shapely.Point(9e5,9e5)); roads=roads.simplify(.1)
rwm=UA(D0['rw']); L=np.load('lum1.npy'); I=np.load('Ismooth.npy')[::2,::2]; pv=R1(D0['pave']); no=L<5
conc=np.where(no,I>1650,L>150)&pv; conc=nd.binary_opening(nd.binary_closing(nd.median_filter(conc.astype(np.uint8),9)>0,iterations=2),iterations=3)
def poly(m,tol,amin,sg=1.2):
    o=[]
    for p,of in zip(*contourpy.contour_generator(z=nd.gaussian_filter(m.astype(np.float32),sg),fill_type='OuterOffset').filled(.5,1e9)):
        r=[p[a:b]+(X0+.5,Z0+.5) for a,b in zip(of[:-1],of[1:])]; q=Polygon(r[0],[z for z in r[1:] if len(z)>3 and Polygon(z).area>amin]).simplify(tol).buffer(0); o+=[z for z in shapely.get_parts(q) if z.area>amin]
    return UA(o)
conc&=R1(UA([D0['apron'].buffer(45),UA(D0['rw']).buffer(110),box(-545,2822,-485,2862)])); conc=nd.binary_opening(nd.binary_closing(np.pad(conc,14),iterations=9)[14:-14,14:-14],iterations=6); C=poly(conc,.8,400); air=UA([r['g'] for r in INF if r['class']=='airport' and r['g'].geom_type!='Point']); apr=D0['apron']
pave=D0['pave']; dark=poly((L<100)&pv&~no,.8,400); print('concrete',C.area,'dark',dark.area)
aprc=UA([apr,C]).intersection(air) if not air.is_empty else UA([apr,C])
# paths
tr=[];fo=[];ea=[];st=[]
for gg,w,c,nm,sfc,br,sub in D0['paths']:
    s=' '.join(str(q.get('value')) for q in sfc or []); q=gg.buffer(w,cap_style='round',quad_segs=2)
    if gg.intersects(apr.buffer(-20)) and c=='footway' : continue      # jet bridges
    (tr if 'Mount Vernon' in nm or c=='cycleway' else ea if c=='path' or 'gravel' in s or 'dirt' in s or 'unpaved' in s else st if c=='steps' else fo).append(q)
MV=[gg for gg,w,c,nm,*_ in D0['paths'] if 'Mount Vernon' in nm]; print('trail',round(sum(q.length for q in MV)),len(MV))
pitch=[(r['g'],dict(r['source_tags'] or [])) for r in LU if r['class'] in('pitch','playground')]
pr=dict(roads=10)
add(UA(tr).simplify(.06),8,14,(92,92,90)); add(roads,10,14,AS); add(UA(fo+st).simplify(.06),12,15,(168,162,150)); add(UA(ea).simplify(.06),14,18,(150,136,112))
for q,t in pitch:
    s=t.get('surface'); 
    if s=='artificial_turf': add(q,5,40,(0,0,0))
    elif s=='sand': add(q,5,39,(196,180,146))
add(rwm.difference(shapely.Point(9e5,9e5)),16,14,(68,67,68))
add(pave.intersection(C),18,6,(148,144,134)); add(pave.intersection(dark),20,14,(74,73,73)); add(pave,22,14,(96,96,95))
rail=[(r['g'],r['class']) for r in S if r['subtype']=='rail' and 'is_tunnel' not in {v for f in r['rail_flags'] or [] for v in f['values']}]; add(UA([q.buffer(2.6,cap_style='flat') for q,c in rail]).simplify(.1),24,18,(122,114,104)); print('rail',collections.Counter(c for _,c in rail),[ (round(q.length),[round(v) for v in q.bounds]) for q,c in rail])
veg=np.load('veg.npy')[::2,::2]; wood=poly(veg>.72,1.5,500,2.5); add(wood,30,17,(1,0,0)); add(UA([box(-1300,1400,520,5640)]),40,17,(0,0,0))
decks=[(q,dict(mat=6,rgb=(158,152,141),rail=.85)) for q in shapely.get_parts(dk)]
ont=[(roads.simplify(.1).union(up),dict(mat=14,rgb=AS)),(UA(tr).simplify(.06),dict(mat=14,rgb=(92,92,90))),(UA(fo).simplify(.06),dict(mat=15,rgb=(168,162,150))),(UA([q.buffer(2.2,cap_style='flat') for q,c in rail]),dict(mat=18,rgb=(122,114,104)))]
ends=UA([q.buffer(1.5,cap_style='square') for q,_,_ in D0['up']]+[q[4].buffer(q[5]/2+1.5,cap_style='square') for q in D0['roads']]+[q.buffer(2.5) for q,_ in rail]+[gg.buffer(1.8) for gg,*_ in D0['paths']])
nl=UA([wat.boundary.intersection(box(-1280,2048,512,5632)),shapely.intersection(zone.boundary,oldw.buffer(.6))])
pickle.dump(dict(F=F,zone=zone,shore=nl,decks=decks,ontop=ont,roadends=ends,olddeck=oldd,dk=dk,trail=MV,wood=wood,rail=rail,rw=D0['rw']),open('feat.pkl','wb'))
