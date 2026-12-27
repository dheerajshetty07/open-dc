"""Contact sheet of Commons photos matched to a building. .venv/bin/python tools/bldphotos.py b1063 [b964 ...] [n=6] -> refs/bld/b1063.jpg (cached). 'all' prefetches every batch."""
import json,sys,os,io,time,hashlib,urllib.request,urllib.parse,fcntl; from PIL import Image,ImageDraw
UA={"User-Agent":"city-model-builder/1.0 (reference lookup)"}; os.makedirs('refs/bld/raw',exist_ok=True); P=json.load(open('raw/batches/photos.json'))
def get(t):
    f=t.replace(' ','_'); h=hashlib.md5(f.encode()).hexdigest(); c=f'refs/bld/raw/{h}.jpg'
    if os.path.exists(c): return Image.open(c) if os.path.getsize(c) else None
    q=urllib.parse.quote(f); u=f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/500px-{q}'
    with open('refs/bld/.lock','w') as L:
        fcntl.flock(L,fcntl.LOCK_EX)
        if os.path.exists(c): return Image.open(c) if os.path.getsize(c) else None
        for k in range(3):
            try: im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read())).convert('RGB'); im.save(c,quality=84); time.sleep(.35); return im
            except urllib.error.HTTPError as e:
                if e.code==429: time.sleep(int(e.headers.get('Retry-After') or 15)); continue
                break
            except Exception: time.sleep(1)
    open(c,'w').close(); return None
def sheet(i,n=6):
    o=f'refs/bld/{i}.jpg'
    if os.path.exists(o): return o
    ims=[]
    for s,t in P.get(i,[]):
        if len(ims)>=n: break
        im=get(t)
        if im: ims.append((im,f'{s} {t}'[:78]))
    if not ims: return None
    w,H=440,330; c=3; S=Image.new('RGB',(w*c,(H+14)*(-(-len(ims)//c))),'white'); d=ImageDraw.Draw(S)
    for k,(im,t) in enumerate(ims): im=im.copy(); im.thumbnail((w-4,H)); X,Y=(k%c)*w,(k//c)*(H+14); S.paste(im,(X,Y+14)); d.text((X+2,Y+1),t.encode('latin1','replace').decode('latin1'),fill='black')
    S.save(o,quality=82); return o
a=sys.argv[1:]; n=6
if a and a[-1].startswith('n='): n=int(a.pop()[2:])
if a==['all']:
    ids=[b['id'] for f in sorted(x for x in os.listdir('raw/batches') if x[0].isdigit()) for b in json.load(open('raw/batches/'+f))]
    for k,i in enumerate(ids):
        sheet(i)
        if k%25==0: print(k,len(ids),flush=True)
else:
    for i in a: print(i,sheet(i,n) or 'no photos', '| best score', (P.get(i) or [[0]])[0][0])
