"""raw data for the building pipeline in the window DC_AREA=dca:-5,2,5,22"""
from lib import *; import json,rasterio,pickle; from rasterio.transform import Affine; from pathlib import Path
ID0=43538; i0,i1,j0,j1=-5,2,5,22; xa,xb,za,zb=i0*256,i1*256,j0*256,j1*256; G=pickle.load(open('feat.pkl','rb'))
for d in('vec','ras','osm','out','trees','cache'): Path(d).mkdir(exist_ok=True)
a,b=(za-Z0)*2,(zb-Z0)*2; c,d=(xa-X0)*2,(xb-X0)*2
g=np.load('dtm.npy')[a//2:b//2,c//2:d//2]; ds=np.load('dsm.npy')[a:b,c:d]; bl=np.load('bld.npy')[a:b,c:d]; gg=np.repeat(np.repeat(g,2,0),2,1); ds=np.where(np.isnan(ds),gg,ds); O=np.load('orth05.npy')[a:b,c:d]
def tif(n,A,s):
    A=A if A.ndim==3 else A[None]
    with rasterio.open(f'ras/{n}.tif','w',driver='GTiff',width=A.shape[2],height=A.shape[1],count=A.shape[0],dtype=A.dtype,crs='EPSG:26985',transform=Affine(s,0,OX+xa,0,-s,OY-za),compress='deflate') as r: r.write(A)
tif('dsm',ds.astype(np.float32),.5); tif('dtm',g.astype(np.float32),1.); tif('ortho',np.moveaxis(O,2,0),.5)
H=np.nan_to_num(np.where(np.isnan(bl),np.nan,bl-gg),nan=0); from rasterio.features import rasterize
from hall import O as HO,d as HD,n as HN
def huv(u0,u1,v0,v1): return shapely.Polygon([HO+HD*u+HN*v for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1))])
LM=shapely.union_all([huv(-67.5,447.5,-62,1.5),huv(-81,-11,0,27),huv(148,219,0,27),huv(377,452,0,27.5),huv(440,449,-20,6)]) # drawn by landmarks/dca_terminal.mjs, and the road in front of it
ST=huv(-9,347,-118,-91)                                                                                 # landmarks/dca_metro.mjs
ARC=[(652.5,-4.7),(654.9,-4.9),(661.9,-5.9),(668.9,-7.2),(674.9,-8.85),(680.4,-10.8),(684.6,-12.6)]; LM=LM.union(shapely.LineString([HO+HD*u+HN*v for u,v in ARC]).buffer(2.08,cap_style='flat'))   # the portico of Terminal 1: landmarks/dca_terminal1.mjs
F=[];osm=[];skip=0; B=ov('building'); B.sort(key=lambda r:r['id']); back=Transformer.from_crs(26985,4326,always_xy=True); info=[]
for r in B:
    g_=r['g'] if not r['g'].is_valid or not r['g'].intersects(LM) else r['g'].difference(LM)
    if r['g'].within(ST.buffer(2)): continue
    for q in shapely.get_parts(g_):
        c0=q.centroid
        if q.geom_type!='Polygon' or not(xa<=c0.x<xb and za<=c0.y<zb) or q.area<14: continue
        if c0.y<2048 and not G['zone'].contains(c0): continue
        w=[int((q.bounds[1]-za)*2),int((q.bounds[3]-za)*2)+1,int((q.bounds[0]-xa)*2),int((q.bounds[2]-xa)*2)+1]; w=[max(0,v) for v in w]; h=H[w[0]:w[1],w[2]:w[3]]
        if not h.size: continue
        m=rasterize([(q,1)],h.shape,transform=Affine(.5,0,xa+w[2]*.5,0,.5,za+w[0]*.5),dtype=np.uint8)>0; v=h[m]; f=(v>2).mean() if v.size else 0
        if f<.3: skip+=1; print('no building in the survey',round(c0.x),round(c0.y),round(q.area),r['names'] and r['names']['primary'],r['class']); continue
        F.append(dict(a=dict(OBJECTID=len(F),DESCRIPTION='Building'),g=dict(rings=[[[round(x+OX,3),round(OY-z,3)] for x,z in np.asarray(k.coords)] for k in [q.exterior,*q.interiors]])))
        t={k:str(v) for k,v in dict(r['source_tags'] or []).items()} if 'source_tags' in r else {}; t['building']=r['class'] or 'yes'
        if r['names'] and r['names']['primary']: t['name']=r['names']['primary']
        if r['num_floors']: t['building:levels']=str(r['num_floors'])
        e=np.asarray(q.exterior.coords); lo,la=back.transform(e[:,0]+OX,OY-e[:,1]); osm.append(dict(type='way',tags=t,geometry=[dict(lon=x,lat=y) for x,y in zip(lo,la)])); info.append((ID0+len(F)-1,t.get('name'),t['building'],round(c0.x),round(c0.y),round(q.area),round(float(np.percentile(v[v>2],90)),1)))
json.dump(dict(sr=26985,features=[dict(a={},g=None)]*ID0+F),open('vec/buildings.json','w')); json.dump(dict(id0=ID0,n=len(F)),open('grow.json','w')); json.dump(dict(elements=osm),open('osm/buildings.json','w'))
sub=[]
for r in ov('segment'):
    if r['subtype']=='road' and r['names'] and r['names']['primary'] and r['class'] not in('footway','path','cycleway','steps','motorway'): sub.append(dict(a=dict(ROUTENAME=r['names']['primary'].upper(),STREETNAME=r['names']['primary'].upper(),STREETTYPE=''),g=dict(paths=[[[round(x+OX,2),round(OY-z,2)] for x,z in shapely.get_coordinates(r['g'])]])))
json.dump(dict(features=sub),open('vec/subblock.json','w'))
for n in('road','sidewalk','hist','ssl'): json.dump(dict(features=[]),open(f'vec/{n}.json','w'))
pickle.dump(info,open('binfo.pkl','wb')); print(len(F),'skipped',skip); [print(*k) for k in info if k[5]>2500 or k[1]]
