# .venv/bin/python tools/video/sheet.py [out.jpg [id,id]] [--one] : first, middle and last frame of every shot on one page
import json, os, sys
from PIL import Image, ImageDraw
r = os.path.join(os.path.dirname(__file__), '../..'); S = json.load(open(r + '/tools/video/shots.json'))['shots']; one = '--one' in sys.argv; a = [x for x in sys.argv[1:] if x[0] != '-']
if len(a) > 1: S = [s for s in S if s['id'] in a[1].split(',')]
W, H = 640, 360; cols = 3; k = [1] if one else [0, 1, 2]; cells = [(s['id'], i) for s in S for i in k]; im = Image.new('RGB', (W * cols, H * -(-len(cells) // cols))); d = ImageDraw.Draw(im)
for n, (s, i) in enumerate(cells):
    f = f'{r}/shots/video/work/{s}_{i}.jpg'
    if os.path.exists(f): im.paste(Image.open(f).resize((W, H), Image.LANCZOS), (n % cols * W, n // cols * H)); d.text((n % cols * W + 6, n // cols * H + 4), f'{s} {i}', fill='red')
im.save(a[0] if a else r + '/shots/video/sheet.jpg', quality=85)
