"""Index every geotagged Commons photo in the core once (titles and positions only) -> raw/photoindex.json. One request at a time."""
import json,time,urllib.request,urllib.parse,os
UA={"User-Agent":"city-model-builder/1.0 (reference lookup)"}; LAT0,LON0=38.889484,-77.035242
ll=lambda x,z:(LON0+(x+0.)/86753.9, LAT0-z/111005.6); out={}; P='raw/photoindex.json'
cells=[(x,z) for z in range(-2900,900,230) for x in range(-2900,3300,230) if not(z>-200 and x<900)]
cells.sort(key=lambda c:abs(c[0]-450)/1.3+abs(c[1]+1050))
for n,(x,z) in enumerate(cells):
    lon,lat=ll(x,z)
    for t in range(6):
        try:
            q=urllib.parse.urlencode(dict(action="query",list="geosearch",gscoord=f"{lat:.6f}|{lon:.6f}",gsradius=165,gslimit=500,gsnamespace=6,format="json"))
            d=json.load(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?"+q,headers=UA),timeout=30)); 
            if 'query' not in d: raise RuntimeError(str(d)[:80])
            break
        except Exception as e: print(n,e,flush=True); w=int(getattr(e,'headers',{}).get('Retry-After') or 10*(t+1)); print('wait',w,flush=True); time.sleep(min(w,120)); d={}
    for g in d.get("query",{}).get("geosearch",[]):
        a=g["lon"]-LON0; b=g["lat"]-LAT0; out[g["pageid"]]=[g["title"][5:],round(86753.9*a+32.96*b,1),round(29.87*a-111005.6*b,1)]
    if n%10==0: print(n,len(cells),len(out),flush=True); json.dump(out,open(P,'w'))
    time.sleep(3)
json.dump(out,open(P,'w')); print('done',len(out))
