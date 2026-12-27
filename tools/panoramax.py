"""Index open street-level photos (Panoramax, CC BY-SA 4.0, viewed as reference only) -> raw/panoramax.json: [id,x,z,azimuth,fov,time,sd,thumb,hd]"""
import time,json,urllib.request,concurrent.futures as cf,collections
UA={"User-Agent":"city-model-builder/1.0 (reference lookup)"}; LAT0,LON0=38.889484,-77.035242
ll=lambda x,z:(LON0+x/86753.9,LAT0-z/111005.6); S=400
def cell(c):
    x,z=c; a,b=ll(x,z+S),ll(x+S,z); u=f"https://api.panoramax.xyz/api/search?limit=1000&bbox={a[0]:.6f},{a[1]:.6f},{b[0]:.6f},{b[1]:.6f}"
    for t in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40)).get('features',[])
        except Exception as e: err=e; time.sleep(4*(t+1))
    print(c,err); return []
C=[(x,z) for x in range(-3300,4000,S) for z in range(-3300,2000,S)]; C.sort(key=lambda c:abs(c[0]-450)+abs(c[1]+1050)); O={v[0]:v for v in json.load(open('raw/panoramax0.json'))}
with cf.ThreadPoolExecutor(1) as ex:
    for c,F in zip(C,ex.map(cell,C)):
        time.sleep(1.2)
        for f in F:
            lo,la=f['geometry']['coordinates'][:2]; a=lo-LON0; b=la-LAT0; p=f['properties']; A=f.get('assets',{})
            O[f['id']]=[f['id'],round(86753.9*a+32.96*b,1),round(29.87*a-111005.6*b,1),p.get('view:azimuth'),p.get('pers:interior_orientation',{}).get('field_of_view'),(p.get('datetime') or '')[:10],A.get('sd',{}).get('href'),A.get('thumb',{}).get('href'),A.get('hd',{}).get('href')]
json.dump(list(O.values()),open('raw/panoramax.json','w')); V=list(O.values()); print(len(V),collections.Counter((v[5][:7],v[4]) for v in V).most_common(12))
g=collections.Counter((int(v[1]//200),int(v[2]//200)) for v in V)
for j in range(-16,6): print('%6d '%(j*200)+''.join('.' if not g[i,j] else ('+' if g[i,j]<15 else '#') for i in range(-16,19)))
