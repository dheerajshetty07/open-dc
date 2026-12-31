from lib import *; import pickle,json; from hall import O as HO,d as HD,n as HN
def huv(u0,u1,v0,v1): return shapely.Polygon([HO+HD*u+HN*v for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1))])
F=[f for f in json.load(open('vec/buildings.json'))['features'] if f.get('g')]; W=lambda r:[(x-OX,OY-y) for x,y in np.array(r)[:,:2]]; B=[('bld',shapely.Polygon(W(f['g']['rings'][0]),[W(r) for r in f['g']['rings'][1:]])) for f in F]
hall=shapely.union_all([huv(-62,442,-48,1),huv(-81,-11,0,27),huv(148,219,0,27),huv(377,452,0,27.5)]); B+=[('mark',hall),('mark',huv(-9,347,-118,-91))]; print(len(B),B[0][1].centroid,hall.centroid); pickle.dump(B,open('footprints.pkl','wb'))
