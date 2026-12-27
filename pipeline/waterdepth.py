# Wading depth raster for the player -> public/data/waterdepth.bin (DCB, u8, 1/64 m, 3 m cells)
import json, os, sys, pathlib
sys.path.insert(0, os.path.dirname(__file__)); from config import *
import numpy as np, dcb
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = json.load(open(R + '/raw/vec/water.json'))['features']
S = 3; X0, Z0 = -13 * 256, -13 * 256; W, H = 29 * 256 // S + 1, 21 * 256 // S + 1; out = np.zeros((H, W), np.float32)
for kinds, cap, slope in [(('Pool',), .42, .3), (('Pond',), 1.7, .22), (('River', 'Stream', 'Lake', 'Bay', 'Basin'), 2.6, .3)]:
    im = Image.new('L', (W * 2, H * 2)); d = ImageDraw.Draw(im); n = 0
    for f in F:
        if not (f['a']['DESCRIPTION'] or '').startswith(kinds) or not f['g']: continue
        rs = f['g'].get('rings') or []; n += 1
        for k, r in enumerate(rs):
            q = [loc(*p[:2]) for p in r]; a = sum(u[0] * v[1] - v[0] * u[1] for u, v in zip(q, q[1:])); q = [((x - X0) / S * 2, (z - Z0) / S * 2) for x, z in q]
            if k == 0: s0 = a
            d.polygon(q, fill=255 if a * s0 > 0 else 0)
    m = np.asarray(im.resize((W, H), Image.BOX)) > 127; out = np.maximum(out, np.minimum(cap, edt(m) * S * slope)); print(kinds, n, int(m.sum()) * S * S)
dcb.write(pathlib.Path(R + '/public/data/waterdepth.bin'), dict(x=X0, z=Z0, s=S, w=W, h=H), dict(d=np.round(out * 64).clip(0, 255).astype(np.uint8).reshape(-1, 1)))
print(collections.Counter(f['a']['DESCRIPTION'] for f in F) if 'collections' in dir() else '', os.path.getsize(R + '/public/data/waterdepth.bin'))
