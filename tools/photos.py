"""Reference photos from Wikimedia Commons (look at them, never copy them into the project).
python3 tools/photos.py refs/capitol "United States Capitol west front" [n=4]   -> refs/capitol_p1.jpg ... plus a contact sheet refs/capitol_sheet.jpg
python3 tools/photos.py refs/x --geo LON LAT RADIUS [n]"""
import sys,json,urllib.request,urllib.parse,io; from PIL import Image
UA={"User-Agent":"city-model-builder/1.0 (reference lookup)"}; out=sys.argv[1]; geo=sys.argv[2]=="--geo"
def api(**p): p.update(format="json",action="query",prop="imageinfo",iiprop="url|mime|size",iiurlwidth=960); return json.load(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(p),headers=UA),timeout=40))
if geo: lon,lat,r=sys.argv[3:6]; n=int(sys.argv[6]) if len(sys.argv)>6 else 4; d=api(generator="geosearch",ggscoord=f"{lat}|{lon}",ggsradius=r,ggsnamespace=6,ggslimit=n*3)
else: n=int(sys.argv[3]) if len(sys.argv)>3 else 4; d=api(generator="search",gsrsearch=sys.argv[2]+" filetype:bitmap",gsrnamespace=6,gsrlimit=n*2)
pages=sorted(d.get("query",{}).get("pages",{}).values(),key=lambda p:p.get("index",0)); ims=[]
for p in pages:
    if len(ims)>=n: break
    i=p["imageinfo"][0]
    if i["mime"] not in("image/jpeg","image/png") or i["width"]<700: continue
    try: im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(i["thumburl"],headers=UA),timeout=40).read())).convert("RGB")
    except Exception as e: print("skip",e); continue
    ims.append(im); im.save(f"{out}_p{len(ims)}.jpg",quality=85); print(f"{out}_p{len(ims)}.jpg",p["title"])
if ims:
    c=2; w=760; hs=[im.resize((w,int(im.height*w/im.width))) for im in ims]; rows=[hs[i:i+c] for i in range(0,len(hs),c)]; sh=Image.new("RGB",(w*c,sum(max(h.height for h in r) for r in rows))); y=0
    for r in rows:
        for k,h in enumerate(r): sh.paste(h,(k*w,y))
        y+=max(h.height for h in r)
    sh.save(out+"_sheet.jpg",quality=80); print(out+"_sheet.jpg",sh.size)
