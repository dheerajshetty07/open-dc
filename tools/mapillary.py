"""Street-level photos from Mapillary (CC BY-SA 4.0; viewed as reference only, never shipped). Reads MAPILLARY_TOKEN from .env; never prints it.
python3 tools/mapillary.py index   -> raw/mapillary.json {id:[x,z,compass,date,pano]} for the core
python3 tools/mapillary.py b1063 [n=6] -> refs/map/b1063.jpg: photos that face this building's street fronts"""
import json,sys,os,io,math,time,urllib.request,urllib.parse,urllib.error,concurrent.futures as cf
LAT0,LON0=38.889484,-77.035242; P='raw/mapillary.json'; API='https://graph.mapillary.com/'
def token():
    for l in open('.env'):
        k,_,v=l.strip().partition('=')
        if k=='MAPILLARY_TOKEN' and v: return v.strip().strip('"\'')
    sys.exit('no MAPILLARY_TOKEN in .env')
def call(path,**q):
    r=urllib.request.Request(API+path+'?'+urllib.parse.urlencode(q),headers={'Authorization':'OAuth '+token(),'User-Agent':'city-model-builder/1.0'})
    for t in range(5):
        try: return json.load(urllib.request.urlopen(r,timeout=40))
        except urllib.error.HTTPError as e:
            if e.code in(400,401,403): sys.exit(f'Mapillary refused the request ({e.code}): '+e.read().decode()[:200])
            time.sleep(2*(t+1))
        except Exception: time.sleep(2*(t+1))
    return {}
def cell(c,S=100):
    x,z=c; f=lambda x,z:(LON0+x/86753.9,LAT0-z/111005.6); a,b=f(x,z+S),f(x+S,z)
    return call('images',fields='id,computed_geometry,geometry,computed_compass_angle,compass_angle,captured_at,is_pano',bbox=f'{a[0]:.6f},{a[1]:.6f},{b[0]:.6f},{b[1]:.6f}',limit=600).get('data',[])
def index():
    C=[(x,z) for x in range(-3000,3300,100) for z in range(-2900,800,100) if not(z>-150 and x<900)]; C.sort(key=lambda c:abs(c[0]-450)+abs(c[1]+1050)); O={}
    with cf.ThreadPoolExecutor(6) as ex:
        for n,F in enumerate(ex.map(cell,C)):
            for f in F:
                g=(f.get('computed_geometry') or f.get('geometry') or {}).get('coordinates')
                if not g: continue
                a=g[0]-LON0; b=g[1]-LAT0; h=f.get('computed_compass_angle'); h=f.get('compass_angle') if h is None else h
                O[f['id']]=[round(86753.9*a+32.96*b,1),round(29.87*a-111005.6*b,1),h,time.strftime('%Y-%m',time.gmtime(f.get('captured_at',0)/1000)),bool(f.get('is_pano'))]
            if n%100==0: print(n,len(C),len(O),flush=True); json.dump(O,open(P,'w'))
    json.dump(O,open(P,'w')); print('done',len(O))
def pick(b,n):
    M=json.load(open(P)); R=[]
    for i,(x,z,h,d,pano) in M.items():
        dx,dz=b['cx']-x,b['cz']-z; D=math.hypot(dx,dz)
        if D>95 or D<8 or h is None: continue
        br=math.degrees(math.atan2(dx,-dz))%360; off=abs((br-h+180)%360-180)
        best=max((L*max(0,math.cos(math.radians(((br+180-B)+180)%360-180))),B) for B,L in b['fronts']) if b.get('fronts') else (1,0)
        if not pano and off>48: continue
        want=22+b['h']*.75; R.append((best[0]/40-abs(D-want)/28-(0 if pano else off/40)+(int(d[:4])-2015)*.06,i,x,z,best[1]))
    R.sort(reverse=True); out=[]
    for r in R:
        if all(math.hypot(r[2]-o[2],r[3]-o[3])>9 for o in out): out.append(r)
        if len(out)>=n: break
    return out
def sheet(i,n=6):
    from PIL import Image,ImageDraw
    os.makedirs('refs/map',exist_ok=True); o=f'refs/map/{i}.jpg'
    if os.path.exists(o): return o
    b=next(json.loads(l) for l in open('raw/bldmeta.jsonl') if l.startswith('{"id":"%s"'%i)); ims=[]
    for s,k,x,z,B in pick(b,n):
        u=call(k,fields='thumb_1024_url').get('thumb_1024_url')
        if u:
            try: ims.append((Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=30).read())).convert('RGB'),f'toward front {B:.0f}, from {x:.0f},{z:.0f}'))
            except Exception as e: print('skip',type(e).__name__)
    if not ims: return None
    w,H=640,480; S=Image.new('RGB',(w*2,(H+14)*(-(-len(ims)//2))),'white'); d=ImageDraw.Draw(S)
    for q,(im,t) in enumerate(ims): im.thumbnail((w-4,H)); S.paste(im,((q%2)*w,(q//2)*(H+14)+14)); d.text(((q%2)*w+2,(q//2)*(H+14)+1),t,fill='black')
    S.save(o,quality=84); return o
if __name__=='__main__':
    a=sys.argv[1:]
    if a==['index']: index()
    else:
        for i in a: print(i,sheet(i))
