"""contact sheet: .venv/bin/python tools/sheet.py out.jpg cols width a.jpg b.jpg ..."""
import sys; from PIL import Image
o,c,w,*f=sys.argv[1:]; c=int(c); w=int(w); im=[Image.open(x).convert('RGB') for x in f]; im=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in im]; h=max(i.height for i in im)
S=Image.new('RGB',(c*(w+4),-(-len(im)//c)*(h+4)))
for k,i in enumerate(im): S.paste(i,((k%c)*(w+4),(k//c)*(h+4)))
S.save(o,quality=88)
