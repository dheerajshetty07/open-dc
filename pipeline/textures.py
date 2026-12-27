"""Bakes the tileable material textures by simulating each material: scattered stones, blades, grains, bricks, bark plates.
cd pipeline && ../.venv/bin/python textures.py            all layers, writes public/data/tex/*.webp (about 3 min, 3 processes)
                ../.venv/bin/python textures.py brick,slate   only these layers, the rest come from the cache in raw/texcache
                ../.venv/bin/python textures.py --sheet out.jpg [names]   lit preview of cached layers
Work is done at 1280 px and reduced to 640. Arrays are [y, x] with y pointing up the wall (or +z on the ground), metres."""
import sys, os, re, json, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from scipy.spatial import cKDTree
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = ROOT + '/public/data/tex'; CACHE = ROOT + '/raw/texcache'
S = 1280; F = 640
src = open(ROOT + '/src/core/textures.js').read()
NAMES = re.findall(r"'(\w+)'", re.search(r'TEX_LAYERS = \[(.*?)\]', src).group(1))
SIZE = json.loads(re.search(r'TEX_SIZE = (\[\[.*?\]\]);', src).group(1))
lin = lambda h: np.array([((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)], np.float32)
pal = lambda *h: np.stack([lin(x) for x in h])
def mix(a, b, t): t = t[..., None] if np.ndim(t) == 2 and any(np.ndim(q) in (1, 3) for q in (a, b)) else t; return a + (b - a) * t
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
Y, X = np.mgrid[0:S, 0:S].astype(np.float32) / S            # 0..1
blur = lambda a, px: gaussian_filter(a, px, mode='wrap')
class Ctx:
    def __init__(s, T, seed): s.T = np.array(T, np.float32); s.r = np.random.default_rng(seed); s.px = s.T / S; s.x = X * T[0]; s.y = Y * T[1]
    def noise(s, lo, hi=None, beta=1.8, ax=1., ay=1.):
        """periodic noise with energy between wavelengths hi and lo (metres), std 1. ax < 1 stretches it along x by 1/ax."""
        fx = np.fft.rfftfreq(S, s.px[0])[None] / ax; fy = np.fft.fftfreq(S, s.px[1])[:, None] / ay; f = np.hypot(fx, fy); f[0, 0] = 1; hi = hi or 1e9
        A = f ** (-beta / 2) * np.exp(-(f * lo) ** 2 * .5) * (1 - np.exp(-(f * hi) ** 2 * 2)); A[0, 0] = 0
        n = np.fft.irfft2(np.fft.rfft2(s.r.standard_normal((S, S)).astype(np.float32)) * A, (S, S)).astype(np.float32); return n / n.std()
    def pts(s, n, relax=0):
        p = s.r.random((n, 2)).astype(np.float64)
        for _ in range(relax):
            d, i = cKDTree(p * s.T, boxsize=s.T).query(np.stack([s.r.random(n * 20) * s.T[0], s.r.random(n * 20) * s.T[1]], 1)); q = np.zeros((n, 2)); c = np.bincount(i, minlength=n)[:, None]
            smp = None; break
        return p
    def poisson(s, n):
        """n points with even spacing, best of a few candidates on a hash grid"""
        rad = (.62 * s.T[0] * s.T[1] / n) ** .5; p = s.r.random((n * 6, 2)) * s.T; t = cKDTree(p, boxsize=s.T); keep = np.ones(len(p), bool)
        for i, nb in enumerate(t.query_ball_point(p, rad)):
            if keep[i]:
                for j in nb:
                    if j > i: keep[j] = False
        return (p[keep] / s.T)[:n]
    def vor(s, p, warp=None, sx=1., sy=1., k=2):
        """periodic Voronoi. returns F1, F2 (metres, after stretch) and the cell id"""
        x, y = s.x, s.y
        if warp is not None: x = x + warp[0]; y = y + warp[1]
        B = np.array([s.T[0] * sx, s.T[1] * sy]); q = np.stack([(x * sx) % B[0], (y * sy) % B[1]], -1).reshape(-1, 2); q = np.minimum(q, B * (1 - 1e-7)); q[q < 0] = 0
        d, i = cKDTree((p * B) % B, boxsize=B).query(q, k=k); return [d[:, j].reshape(S, S).astype(np.float32) for j in range(k)], i[:, 0].reshape(S, S), i
    def warpuv(s, a, dx, dy):
        """resample a periodic image with an offset in metres"""
        return map_coordinates(a, [(Y * S + dy / s.px[1]) % S, (X * S + dx / s.px[0]) % S], order=1, mode='grid-wrap')
class Pile:
    """height-buffer that solid bits are dropped into; the highest wins"""
    def __init__(s, c, h): s.c = c; s.H = h.astype(np.float32).copy(); s.I = np.full((S, S), -1, np.int32); s.U = np.zeros((S, S), np.float32); s.V = np.zeros((S, S), np.float32)
    def add(s, i, cx, cy, R, fn):
        """fn(dx, dy) in metres from the centre -> (height or -inf, u, v)"""
        px = s.c.px; nx = int(R / px[0]) + 2; ny = int(R / px[1]) + 2; ix = int(cx / px[0]); iy = int(cy / px[1]); jx = np.arange(ix - nx, ix + nx + 1); jy = np.arange(iy - ny, iy + ny + 1)
        dx = ((jx + .5) * px[0] - cx)[None].astype(np.float32); dy = ((jy + .5) * px[1] - cy)[:, None].astype(np.float32); z, u, v = fn(dx, dy); W = np.ix_(jy % S, jx % S); h = s.H[W]; m = z > h
        if m.any(): h[m] = z[m]; s.H[W] = h; a = s.I[W]; a[m] = i; s.I[W] = a; a = s.U[W]; a[m] = np.broadcast_to(u, z.shape)[m]; s.U[W] = a; a = s.V[W]; a[m] = np.broadcast_to(v, z.shape)[m]; s.V[W] = a
def stones(c, P, n, rmin, rmax, base, bury=.5, power=1.6, rough=.18, flat=.6, squash=.7, off=0, fac=3):
    """n angular or rounded stones, radius from a power law. bury: share below the bed. base: bed height function (array) sampled at the centre. rough: outline irregularity"""
    r = c.r; u = r.random(n); rad = rmin * (1 - u * (1 - (rmin / rmax) ** power)) ** (-1 / power); rad = np.sort(rad)[::-1] if bury > .9 else rad
    for i in range(n):
        R = rad[i]; cx, cy = r.random(2) * c.T; a = r.random() * 6.283; ca, sa = np.cos(a), np.sin(a); q = squash + (1 - squash) * r.random(); ph = r.random(4) * 6.283; k = r.normal(0, rough, 4) / np.array([1.2, 1.7, 3.4, 6]); tl = r.normal(0, .22, 2)
        b = base[int(cy / c.px[1]) % S, int(cx / c.px[0]) % S]; hh = R * flat; fa = r.normal(0, 1, (fac, 2)); fa /= np.linalg.norm(fa, axis=1)[:, None] + 1e-6; fd = r.uniform(.35, .9, fac); fs = r.uniform(.4, 1.1, fac)
        def fn(dx, dy):
            x = (dx * ca + dy * sa) / R; y = (dy * ca - dx * sa) / (R * q); t = np.arctan2(y, x); d = np.sqrt(x * x + y * y) / (1 + k[0] * np.cos(2 * t + ph[0]) + k[1] * np.cos(3 * t + ph[1]) + k[2] * np.cos(5 * t + ph[2]) + k[3] * np.cos(7 * t + ph[3]))
            z = np.where(d < 1, np.sqrt(np.maximum(1 - np.abs(d) ** 2.4, 0)), -9)
            for j in range(fac): z = np.minimum(z, 1 + (fd[j] - (x * fa[j, 0] + y * fa[j, 1])) * fs[j])       # broken faces
            z = np.where(d < 1, b + hh * (z * (1 + tl[0] * x + tl[1] * y) - bury), -9); return z, d, t
        P.add(i + off, cx, cy, R * 1.6, fn)
    return rad
def blades(c, P, n, L, W, h0, dens=None, off=0, lay=1.):
    r = c.r; k = 0
    for i in range(n):
        for _ in range(8):
            cx, cy = r.random(2) * c.T
            if dens is None or r.random() < dens[int(cy / c.px[1]) % S, int(cx / c.px[0]) % S]: break
        a = r.random() * 6.283; ca, sa = np.cos(a), np.sin(a); l = L * r.uniform(.5, 1.25); w = W * r.uniform(.6, 1.2) * .5; bend = r.normal(0, .35) / l; z0 = h0 * r.uniform(-.2, .75); up = h0 * r.uniform(.2, 1.) * lay; tw = r.uniform(-.6, .6)
        def fn(dx, dy):
            u = (dx * ca + dy * sa) / l + .5; v = dy * ca - dx * sa - bend * ((u - .15) * l) ** 2; hw = w * np.clip(1.15 - u ** 3 * 1.15, 0, 1); d = v / np.maximum(hw, 1e-6)
            z = z0 + up * np.sin(np.clip(u, 0, 1) * 2.2) + w * (.9 * np.abs(d) + tw * d); return np.where((u > 0) & (u < 1) & (np.abs(d) < 1), z, -9), u, d
        P.add(i + off, cx, cy, l * .75, fn)
def pick(c, n, P, w, jit=.12, hue=.05):
    """one colour per item from a palette with weights and jitter"""
    w = np.array(w, float); q = P[c.r.choice(len(P), n, p=w / w.sum())]; return (q * np.exp(c.r.normal(0, jit, (n, 1)) + c.r.normal(0, hue, (n, 3)))).astype(np.float32)
def pits(c, n, r0, r1, depth, power=2.2):
    h = np.zeros((S, S), np.float32); P = Pile(c, h); u = c.r.random(n); rad = r0 * (1 - u * (1 - (r0 / r1) ** power)) ** (-1 / power)
    for i in range(n):
        R = rad[i]; cx, cy = c.r.random(2) * c.T; q = c.r.uniform(.6, 1); a = c.r.random() * 3.14; ca, sa = np.cos(a), np.sin(a); k = c.r.normal(0, .14, 2); ph = c.r.random(2) * 6.28
        def fn(dx, dy): x = (dx * ca + dy * sa) / R; y = (dy * ca - dx * sa) / R / q; t = np.arctan2(y, x); d = np.hypot(x, y) / (1 + k[0] * np.cos(2 * t + ph[0]) + k[1] * np.cos(3 * t + ph[1])); return np.where(d < 1, (1 - d ** 3) * depth * min(1, R / r1 * 2), -9), d, t
        P.add(i, cx, cy, R * 1.5, fn)
    return np.maximum(P.H, 0)
def grid(c, nx, ny, stag, wob=None):
    """running-bond cells. returns fx, fy (metres from the cell centre), cell id, half size"""
    x = c.x if wob is None else c.x + wob[0]; y = c.y if wob is None else c.y + wob[1]; w, h = c.T[0] / nx, c.T[1] / ny; r = np.floor(y / h); q = x / w + (r % 2) * stag; i = np.floor(q); return (q - i - .5) * w, (y / h - r - .5) * h, ((r % ny) * nx + i % nx).astype(int), (w / 2, h / 2)
def rbox(fx, fy, hx, hy, r): qx = np.abs(fx) - hx + r; qy = np.abs(fy) - hy + r; return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
one = np.ones((S, S, 3), np.float32)
g3 = lambda a: a[..., None]

# ---- layers: return colour (linear, any scale), height (m), roughness delta, options
def grass(c, n=30000, dirt=0):
    clump = c.noise(.05, .5); bed = c.noise(.004, .2) * .003 - .012; P = Pile(c, bed); blades(c, P, n, .055, .0036, .022, dens=np.clip(.62 + .2 * clump, .3, 1)); r = c.r
    p = pal('#5d7a34', '#6f8a3d', '#4c6b2c', '#86964a', '#a59a5c', '#b5a673'); C = pick(c, n, p, [30, 24, 26, 12, 4, 2.2], .2, .06); I = P.I; col = np.where(g3(I >= 0), C[np.maximum(I, 0)], lin('#4a3d28') * np.exp(c.noise(.003) * .25)[..., None])
    rib = 1 - .16 * np.exp(-(P.V / .22) ** 2); tip = .72 + .5 * P.U; col = np.where(g3(I >= 0), col * g3(rib * tip), col); H = P.H; dep = ss(-.012, .03, H); return col * g3(.34 + .85 * dep), H, .15 - .25 * dep, dict(ao=.5)
def dirt(c):
    f = c.noise(.003, .25, 2.2); bed = f * .0028 + np.abs(c.noise(.01, .12)) * -.0012; P = Pile(c, bed); stones(c, P, 5200, .0012, .007, bed, .45); stones(c, P, 160, .006, .013, bed, .55, off=5200)
    clump = c.noise(.05, .45); k = 11000; blades(c, P, k, .042, .0034, .012, dens=np.clip(clump * 1.1 - .25, .015, 1) ** 1.5, off=5360, lay=.7); C = np.concatenate([pick(c, 5360, pal('#8a7350', '#7a6244', '#9a8a6c', '#a59c8c', '#6a5038'), [30, 30, 20, 8, 16], .12), pick(c, k, pal('#6b7f3a', '#8c8f4a', '#b3a269', '#c2b283', '#9a8550'), [30, 20, 26, 14, 12], .16)])
    I = P.I; soil = lin('#84694a') * np.exp(f * .10 + c.noise(.0015, .03, 1) * .16 + c.noise(.06, .4) * .07)[..., None]; bl = I >= 5360; col = np.where(g3(I >= 0), C[np.maximum(I, 0)], soil); col = np.where(g3(bl), col * g3(.7 + .5 * P.U), col); return col * g3(.72 + .34 * ss(-.004, .012, P.H)), P.H, .05 * one[..., 0], {}
def gravel(c):
    f = c.noise(.002, .12, 2); bed = f * .0009; P = Pile(c, bed); n = 26000; stones(c, P, n, .0011, .0052, bed, .42, 1.9, .2, .55); m = 2400; stones(c, P, m, .0032, .0095, bed, .5, 1.7, .22, .5, off=n)
    p = pal('#cdb893', '#bfa67c', '#d9cbb0', '#a88f68', '#e8e0cf', '#9a9488', '#8a6a48', '#b98a5c'); C = pick(c, n + m, p, [30, 26, 20, 12, 7, 7, 4, 5], .13, .035); I = P.I; fines = lin('#c3ac84') * np.exp(c.noise(.0011, .02, .6) * .13 + c.noise(.02, .3) * .05)[..., None]; col = np.where(g3(I >= 0), C[np.maximum(I, 0)], fines); return col * g3(.74 + .3 * ss(-.0015, .003, P.H - bed)), P.H, .02 * one[..., 0], {}
def asphalt(c):
    f = c.noise(.002, .06, 1.6); bed = f * .0005 - .0009; P = Pile(c, bed); n = 15000; stones(c, P, n, .0016, .0062, bed * 0 - .0002, .78, 1.3, .2, .55); H = np.minimum(P.H, .0006 + f * .0001); wear = c.noise(.02, .25); p = pal('#77777a', '#8d8c8a', '#5f6064', '#a19b90', '#6d6358', '#b9b6b0', '#4b4c50'); C = pick(c, n, p, [24, 18, 26, 8, 6, 3, 22], .16, .03)
    I = P.I; bind = lin('#4a4b4f') * np.exp(c.noise(.0012, .01, .5) * .16)[..., None]; film = np.clip(.42 + .22 * wear, .1, .9) * ss(-.0012, .0006, P.H); col = np.where(g3(I >= 0), mix(bind, C[np.maximum(I, 0)], film), bind); pit = pits(c, 260, .002, .006, .003); return col * g3(.72 + .32 * ss(-.0014, .0006, H) - pit * 90), H - pit, np.where(I >= 0, -.12, .06) * film * 2, dict(depth=1.)
def sidewalk(c):
    broom = c.noise(.0016, .012, .6, ax=.03, ay=1.);  grain = c.noise(.0009, .004, .3); st = c.noise(.03, .4); pit = pits(c, 900, .0011, .0045, .0022); sand = Pile(c, np.zeros((S, S))); n = 9000; stones(c, sand, n, .0009, .0028, np.zeros((S, S)), .8, 1.6, .2, .5); C = pick(c, n, pal('#8c8578', '#d6d0c4', '#a0907a', '#6f6b66', '#c9b79a'), [3, 3, 2, 2, 2], .1); w = np.clip(.3 + .35 * c.noise(.03, .3), 0, .8) * (sand.I >= 0)
    col = lin('#b9b3a8') * np.exp(broom * .022 + grain * .075 + st * .05)[..., None]; col = mix(col, C[np.maximum(sand.I, 0)], w); f1, i1, _ = c.vor(c.pts(70), (c.noise(.01, .1) * .008, c.noise(.01, .1) * .008)); cr = (1 - ss(.0003, .0012, f1[1] - f1[0])) * ss(.4, 1.4, c.noise(.1, .6)); return col * g3((1 - pit * 170) * (1 - .3 * cr)), broom * .00016 + grain * .00016 + sand.H.clip(0) * .3 - pit - cr * .0006, .03 * one[..., 0], {}
def aggregate(c):
    bed = c.noise(.003, .05) * .0004 - .001; P = Pile(c, bed); n = 9500; stones(c, P, n, .0028, .0085, bed * 0, .52, 1.5, .1, .62, .7, fac=1); C = pick(c, n, pal('#a58d6c', '#8a7256', '#c4b293', '#8d8a84', '#6c5a48', '#d8d1c2', '#7d6a5c', '#5e5f60', '#b27f57'), [22, 18, 16, 14, 10, 7, 9, 7, 4], .14, .04); I = P.I
    vein = np.exp(c.noise(.001, .008, .7) * .08); col = np.where(g3(I >= 0), C[np.maximum(I, 0)] * g3(vein), lin('#a19788') * np.exp(c.noise(.001, .01, .4) * .12)[..., None]); return col * g3(.55 + .5 * ss(-.0012, .0035, P.H)), P.H, np.where(I >= 0, -.18, .05), {}
def _brick(c, nx, ny, stag, joint, col0, mortar, chip, depth, face):
    wob = (c.noise(.02, .2) * .0007, c.noise(.02, .2) * .0007); fx, fy, idn, (hx, hy) = grid(c, nx, ny, stag, wob); n = nx * ny; r = c.r; rot = r.normal(0, .006, n)[idn]; ox, oy = r.normal(0, .0009, n)[idn], r.normal(0, .0008, n)[idn]; x = fx + ox + rot * fy; y = fy + oy - rot * fx
    edge = c.noise(.003, .02, 1.6) * chip * .3 + np.maximum(c.noise(.009, .05, 2.) - 1.3, 0) * chip * 2.6; d = rbox(x, y, hx - joint / 2, hy - joint / 2, .0035) + edge; b = 1 - ss(-.0028, .0014, d); tilt = (r.normal(0, .008, n)[idn] * fx + r.normal(0, .014, n)[idn] * fy) + r.normal(0, .0006, n)[idn]
    f = c.noise(.0012, .02, .9); drag = c.noise(.001, .02, .8, ax=.12, ay=1.); H = mix(-depth + c.noise(.0012, .02, .8) * .00035, tilt + f * face, b); tone = r.normal(0, .15, n); hue = r.normal(0, .03, (n, 3)); ring = np.exp(-((np.abs(d) - .012) / .008) ** 2) * r.uniform(-.1, .16, n)[idn]
    k = np.exp(tone[idn] + f * .085 + drag * .04 + ring + c.noise(.01, .06) * .06)[..., None] * np.exp(hue[idn]); cl = np.array([[1, 1, 1], [.62, .62, .72], [1.16, 1.1, 1.02]], np.float32)[r.choice(3, n, p=[.8, .1, .1])]; col = col0 * k * cl[idn]; return H, b, col, d, idn, fx, fy
def paver(c):
    H, b, col, d, idn, fx, fy = _brick(c, 6, 12, .5, .0045, lin('#96604e'), None, .0022, .003, .00026); sand = Pile(c, np.full((S, S), -.0036)); n = 9000; stones(c, sand, n, .0008, .002, np.full((S, S), -.0036), .3); sc = pick(c, n, pal('#8a7c68', '#a39680', '#6e6252', '#5d5a4a'), [3, 2, 2, 2], .12); moss = ss(.7, 1.6, c.noise(.03, .3)); joint = mix(np.where(g3(sand.I >= 0), sc[np.maximum(sand.I, 0)], lin('#6f6454')), lin('#55603a') * np.exp(c.noise(.001, .01, .4) * .2)[..., None], moss * .8)
    pit = pits(c, 500, .0012, .004, .0018); gum = c.noise(.03, .3); return mix(joint * .75, col * g3((1 + gum * .06) * (1 - pit * 110)), b), np.where(b > .5, H, np.maximum(H, sand.H)) - pit * b, mix(.08, -.02, b), dict(mask=b)
def brick(c):
    H, b, col, d, idn, fx, fy = _brick(c, 6, 16, .5, .0105, lin('#93513f'), None, .0026, .0042, .0003); pit = pits(c, 900, .001, .004, .002); H = H - pit * b; sand = c.noise(.0009, .004, .3); mort = lin('#a68a78') * np.exp(sand * .11 + c.noise(.01, .1) * .08)[..., None]; smear = ss(1.1, 2.2, c.noise(.004, .05)) * b * ss(-.02, 0, d) * .55; sh = ss(-.012, -.001, d) * ss(0, .9, (fy - .0) / .03) * 0
    col = mix(col * g3(1 - pit * 150), mort, np.clip(smear, 0, 1)); return mix(mort * g3(.80 + .22 * ss(.0, .004, d)), col, b), H + (1 - b) * sand * .00015, mix(.06, 0., b), dict(mask=b)
def granite(c):
    p = c.pts(26000); wp = (c.noise(.001, .006) * .0006, c.noise(.001, .006) * .0006); f, i, _ = c.vor(p, wp); big = c.noise(.004, .02)[(p[:, 1] * S).astype(int) % S, (p[:, 0] * S).astype(int) % S] + c.r.normal(0, .55, len(p)); q = pal('#cfcac3', '#a9a7a6', '#8b8a8c', '#34343a', '#d9cdc2', '#b9b7b4'); t = np.argsort(np.argsort(big)) / len(p); k = np.select([t < .13, t < .36, t < .58, t < .8], [3, 2, 1, 5], 0); k = np.where(c.r.random(len(p)) < .1, 4, k); C = q[k] * np.exp(c.r.normal(0, .1, (len(p), 1))); col = C[i] * g3(1 - .1 * (1 - ss(0, .0006, f[1] - f[0])))
    h = (k == 3) * -.00022 + c.r.normal(0, .00012, len(p)); H = blur(h[i].astype(np.float32), 1.5) + c.noise(.002, .03) * .00016; return col.astype(np.float32) * np.exp(c.noise(.0012, .01, .4) * .05)[..., None], H, np.where(k[i] == 3, -.12, np.where(k[i] == 1, -.08, .04)), dict(amp=.8)
def limestone(c):
    fine = c.noise(.0009, .004, .2); bed = c.noise(.006, .12, 1.4, ax=.25, ay=1.); mott = c.noise(.03, .3); pit = pits(c, 2600, .0009, .0046, .0024, 2.4); P = Pile(c, np.zeros((S, S)) - 1); n = 2600; r = c.r; stones(c, P, n, .0014, .005, np.zeros((S, S)), .3, 2.2, .1, .3, .3, fac=0); shell = (P.I >= 0) & (np.abs(P.U - .72) < .2); tool = c.noise(.0016, .009, .5, ax=.02, ay=1.) * ss(-.3, 1., c.noise(.1, .6))
    col = lin('#d2c8b3') * np.exp(fine * .045 + bed * .035 + mott * .03 + shell * .07 - (P.I >= 0) * .025)[..., None]; warm = c.noise(.05, .5); col = col * np.exp(warm[..., None] * np.array([.012, 0, -.03], np.float32)); return col * g3(1 - pit * 150), fine * .00013 + bed * .00025 + tool * .00012 + shell * .0002 - pit, .03 * fine, {}
def marble(c):
    w1 = c.noise(.22, 1.2, 3.4); w2 = c.noise(.025, .2, 3.); L = [];
    for sc, dx, dy, w in ((.42, 1, 2, .0075), (.23, 2, 3, .0035), (.13, 3, -4, .002)):
        ph = (dx * X + dy * Y) * 6.2832 + w1 * .85 + w2 * .10; g = np.abs(np.sin(ph * .5 * 2)) ; L.append(np.exp(-(g / (.06 + w * 14)) ** 1.0) * ss(-.7, 1.4, c.noise(.08, .7)))
    vein = np.clip(L[0] * .65 + L[1] * .4 + L[2] * .28, 0, 1); cloud = c.noise(.04, .6, 2.2); f, i, _ = c.vor(c.pts(60000)); cr = c.r.normal(0, 1, 60000)[i].astype(np.float32); col = lin('#e6e2da') * np.exp(cloud * .03 + cr * .012)[..., None]; col = mix(col, lin('#a3a6aa') * np.exp(cr * .03)[..., None], vein * .55); rust = ss(1.9, 2.9, c.noise(.03, .4)); col = mix(col, lin('#c9b48f'), rust * .25); pit = pits(c, 350, .0008, .003, .0012); return col * g3(1 - pit * 110), blur(cr, 1) * .00005 + c.noise(.004, .06) * .0002 - vein * .00025 - pit, cr * .02 + vein * .06, {}
def sandstone(c):
    w = c.noise(.14, .8, 3.) * .010; f = c.noise(.0016, .02, 1.1, ax=.16, ay=1.); b2 = c.noise(.012, .16, 1.8, ax=.14, ay=1.); f = c.warpuv(f, w * 0, w); b2 = c.warpuv(b2, w * 0, w); grain = c.noise(.0009, .003, 0.); fl = ss(.75, .95, c.warpuv(c.noise(.01, .15, 2., ax=.4, ay=1.), w * 0, w)); pit = pits(c, 900, .001, .005, .002)
    col = lin('#93594a') * np.exp(f * .04 + b2 * .065 + grain * .085 + c.noise(.05, .5) * .05)[..., None] * np.exp(b2[..., None] * np.array([-.01, .012, .02], np.float32)); col = mix(col, col * np.array([1.12, 1.13, 1.12], np.float32), fl); return col * g3(1 - pit * 130), grain * .00012 + f * .0002 + b2 * .0006 - fl * .0013 - pit, .04 * grain, {}
def precast(c):
    fine = c.noise(.0009, .004, .2); mott = c.noise(.03, .5); P = Pile(c, np.zeros((S, S))); n = 8000; stones(c, P, n, .001, .004, np.zeros((S, S)), .85, 1.5, .15, .5); C = pick(c, n, pal('#d8cfbe', '#a99d8a', '#8d8475', '#c2a988', '#e8e2d6'), [3, 3, 2, 2, 2], .1); w = (P.I >= 0) * np.clip(.35 + .2 * mott, .1, .7); pit = pits(c, 330, .0012, .0062, .004, 2.2); lift = np.exp(-(((c.y + c.noise(.05, .5) * .008) % .8 - .4) / .006) ** 2)
    col = lin('#c9c0b0') * np.exp(fine * .05 + mott * .03 - lift * .07)[..., None]; col = mix(col, C[np.maximum(P.I, 0)], w); dr = np.exp(-pit * 260); return col * g3(.35 + .65 * dr), fine * .00012 + P.H.clip(0) * .25 - pit - lift * .0003 + c.noise(.05, .5, 2.4) * .0005, .02 * fine, {}
def barkfurrow(c):
    n = c.noise(.034, .12, 2., ay=.13) + .10 * c.noise(.006, .03, 1.6, ay=.5); n2 = c.noise(.022, .07, 2., ay=.16) + .1 * c.noise(.005, .02, 1.6, ay=.5); fis = np.minimum(np.abs(n), np.abs(n2) * 1.1 + .22); ridge = ss(.06, .72, fis); q = c.poisson(900); g, j, _ = c.vor(q, (c.noise(.008, .05) * .003, c.noise(.008, .05) * .003), 1., .6); plate = ss(0, .003, g[1] - g[0]); fib = c.noise(.0012, .012, .9, ay=.1); lay = c.r.normal(0, 1, len(q))[j].astype(np.float32); lay = blur(lay, 1.2); fl = c.noise(.004, .05, 1.4, ay=.45); terr = np.floor(np.clip(ridge * 2.2 + fl * .45, 0, 3.99)) / 3
    H = ridge * .012 + terr * .0036 + ridge * (plate * .0011 + lay * .0007) + fib * .0004 * (.4 + ridge); t = np.clip(ridge * .55 + terr * .38 + plate * ridge * .1, 0, 1); col = mix(lin('#40352c'), lin('#978a7b'), t) * np.exp(fib * .13 + lay * .07 * ridge + c.noise(.05, .5) * .05)[..., None]; lich = ss(1.1, 2.2, c.noise(.012, .15)) * ridge; col = mix(col, lin('#9aa38c'), lich * .4); return col, H, .05 * one[..., 0], dict(ao=1.)
def barkflaky(c):
    H = np.zeros((S, S), np.float32); fine = c.noise(.0012, .012, .8); col = lin('#c9c2a6') * np.exp(c.noise(.02, .3) * .06 + fine * .035)[..., None]; Q = [('#b5b295', .30), ('#a39d80', .1), ('#8c8468', -.05), ('#7d705f', .2), ('#6f6254', .75)]
    for l, (h, th) in enumerate(Q):
        m = c.noise(.022, .22, 3., ay=.6) + c.noise(.005, .03, 2.4) * .05; e = ss(th + .52, th + .60, m); shade = ss(th + .30, th + .53, m) * (1 - e); H += e * .0009; col = col * g3(1 - .22 * shade); col = mix(col, lin(h) * np.exp(c.noise(.008, .1) * .10 + fine * .05)[..., None], e)
    lent = pits(c, 700, .0012, .004, .001); return col * g3(1 - lent * 180), H + fine * .0002 - lent * .5, .02 * fine, {}
def mulch(c):
    bed = c.noise(.004, .1) * .003 - .012; P = Pile(c, bed); r = c.r; n = 9000
    for i in range(n):
        cx, cy = r.random(2) * c.T; a = r.random() * 6.283; ca, sa = np.cos(a), np.sin(a); l = min(.07, .013 * r.pareto(2.2) + .012); w = r.uniform(.002, .0095) * (.6 + l * 11); z0 = r.uniform(-.008, .012); tl = r.normal(0, .22); tw = r.normal(0, .3); ph = r.random(3) * 6.28; j = r.uniform(.05, .3)
        def fn(dx, dy): u = (dx * ca + dy * sa) / l * 2; v = (dy * ca - dx * sa) / w * 2; hw = 1 - .25 * np.abs(u) ** 3 + j * np.sin(u * 7 + ph[0]) * .5 + j * .5 * np.sin(u * 17 + ph[1]); ew = 1 + j * np.sin(v * 5 + ph[2]) * .4; return np.where((np.abs(u) < ew) & (np.abs(v) < hw), z0 + tl * u * l * .5 + tw * v * w * .5 + .25 * w * (1 - v * v), -9), u, v
        P.add(i, cx, cy, l * .65 + w, fn)
    C = pick(c, n, pal('#5e4330', '#73533a', '#8a6848', '#49352a', '#a28561', '#3a2b23'), [26, 24, 14, 20, 5, 12], .15, .035); I = P.I; fib = np.sin(P.V * 9 + P.U * 1.2 + I * 1.7) * .1 + c.noise(.001, .006, .5) * .1; col = np.where(g3(I >= 0), C[np.maximum(I, 0)] * np.exp(fib)[..., None], lin('#2c211a')); return col * g3(.42 + .72 * ss(-.012, .016, P.H)), P.H, .02 * one[..., 0], dict(ao=1.1)
def slate(c):
    fx, fy, idn, (hx, hy) = grid(c, 4, 6, .5, (c.noise(.03, .3) * .0006, c.noise(.004, .05) * .0008)); n = 24; r = c.r; v = fy + hy; lift = r.uniform(.0025, .005, n)[idn]; gap = ss(.0008, .0026, hx - np.abs(fx + r.normal(0, .0012, n)[idn])); riv = c.noise(.0015, .06, 1.7); terr = np.floor(c.noise(.01, .14, 2.2) * 2.2) * .00035; low = v + c.noise(.002, .03) * .0014 + r.normal(0, .0016, n)[idn]; edge = ss(.0, .0022, low)
    H = gap * edge * (lift * (1 - v / (2 * hy)) + .001) + (riv * .00022 + terr) * gap; C = pick(c, n, pal('#565c64', '#4c525c', '#626568', '#5b5a62', '#4f5b58', '#6a6460'), [34, 30, 20, 6, 6, 4], .10, .015); col = C[idn] * np.exp(riv * .05 + terr * 120 + c.noise(.03, .25) * .05)[..., None]; und = np.exp(-np.maximum(2 * hy - v, 0) / .012) * .45; st = ss(1., 2.2, c.noise(.02, .2, ax=1, ay=.4)); col = mix(col, lin('#8b8c80'), st * .25); return col * g3((1 - und) * (.3 + .7 * gap * edge)), H, .06 * riv.clip(-1, 1), dict(mask=gap * edge)
def copper(c):
    st = c.noise(.006, .12, 1.4, ax=1., ay=.05); bl = c.noise(.01, .3, 2.); fine = c.noise(.001, .008, .5); k = ss(.6, 2.2, st + bl * .5); pale = ss(.4, 2., c.noise(.004, .08, 1.2, ax=1, ay=.12) + .5 * c.noise(.02, .2)); col = lin('#7fae9b') * np.exp(fine * .05 + bl * .05)[..., None]; col = mix(col, lin('#a9cdbd'), pale * .5); col = mix(col, lin('#5a5a44') * np.exp(fine * .08)[..., None], k * .6); return col, fine * .00012 + bl * .0003 - k * .0002, k * -.1, {}
def cobble(c):
    fx, fy, idn, (hx, hy) = grid(c, 6, 10, .5, (c.noise(.03, .25) * .0035, c.noise(.03, .25) * .0035)); n = 60; r = c.r; sx, sy = r.uniform(.0065, .013, n)[idn], r.uniform(.0055, .011, n)[idn]; d = rbox(fx + r.normal(0, .002, n)[idn], fy + r.normal(0, .002, n)[idn], hx - sx, hy - sy, .017) + c.noise(.006, .04, 2.2) * .0012; t = np.clip(-d / .034, 0, 1); dome = np.sqrt(1 - (1 - t) ** 2.3) * .019; tilt = r.normal(0, .035, n)[idn] * fx + r.normal(0, .045, n)[idn] * fy + r.normal(0, .0022, n)[idn]; b = d < 0
    p = c.pts(60000); f, i, _ = c.vor(p); cr = c.r.normal(0, 1, 60000)[i].astype(np.float32); lump = c.noise(.003, .04); sand = Pile(c, np.full((S, S), -.001) + c.noise(.004, .05) * .0009); m = 9000; stones(c, sand, m, .0009, .003, sand.H.copy(), .35); sc = pick(c, m, pal('#8d8069', '#6e6350', '#a89c86', '#5a5244'), [3, 3, 2, 2], .14); H = np.where(b, np.maximum(dome + tilt + lump * .0006 + cr * .00004, sand.H), sand.H); bb = b & (dome + tilt + lump * .0006 > sand.H)
    C = pick(c, n, pal('#8f8b86', '#7c7a7a', '#a19a90', '#8a7c72', '#6c6d70', '#9b8f86'), [24, 22, 16, 12, 12, 8], .12, .02); col = np.where(g3(bb), C[idn] * np.exp(cr * .13 + lump * .05)[..., None], np.where(g3(sand.I >= 0), sc[np.maximum(sand.I, 0)], lin('#665b48')) * .8); return col * g3(.5 + .5 * ss(-.003, .014, H)), H, np.where(bb, -.1 * t, .08), dict(mask=bb.astype(np.float32))
def litter(c):
    bed = c.noise(.004, .15) * .002; P = Pile(c, bed - .004); r = c.r; blades(c, P, 5000, .04, .003, .008, off=20000); n = 620; kind = r.choice(3, n, p=[.42, .33, .25])
    for i in range(n):
        cx, cy = r.random(2) * c.T; a = r.random() * 6.283; ca, sa = np.cos(a), np.sin(a); K = kind[i]; R = r.uniform(.026, .052) * (1.15 if K else .85); z0 = .003 + .016 * i / n; tl = r.normal(0, .12, 2); cu = r.normal(.1, .25); fo = r.uniform(.02, .16); ph = r.random(2) * 6.28
        def fn(dx, dy):
            x = (dx * ca + dy * sa) / R; y = (dy * ca - dx * sa) / R; t = np.arctan2(y, x); q = np.hypot(x, y)
            if K == 0: rad = np.where(np.abs(x) < 1, 1., 0); d = np.abs(y) / np.maximum(.46 * np.cos(np.clip(x, -1, 1) * 1.5708) ** .8 * (1 - .18 * x) + .018 * np.sin(x * 46), 1e-4); d = np.where(np.abs(x) < 1, d, 9); vein = np.abs(((x - np.abs(y) * .9) * 7) % 1 - .5)
            elif K == 1: rad = .42 + .58 * np.abs(np.cos(2.5 * t)) ** .75 + .05 * np.sin(t * 23); rad = np.where(np.abs(t) > 2.75, .28, rad); d = q / rad; vein = np.abs(np.sin(2.5 * t)) ** .5 * .5
            else: w = .33 * np.cos(np.clip(x, -1, 1) * 1.45) ** .6 * (1 + .42 * np.cos(x * 12.5 + ph[0] * .15)) * (1.1 - .25 * x); d = np.where(np.abs(x) < 1, np.abs(y) / np.maximum(w, 1e-4), 9); vein = np.abs(((x - np.abs(y) * .8) * 3.5) % 1 - .5)
            z = z0 + R * (tl[0] * x + tl[1] * y + cu * q * q * .35 + fo * np.abs(y)) - .0006 * (np.abs(y) < .025); return np.where(d < 1, z, -9), d, np.where(np.abs(y) < .022, -1, vein)
        P.add(i, cx, cy, R * 1.35, fn)
    C = np.concatenate([pick(c, n, pal('#b5702c', '#c98d35', '#a34a24', '#8a5a35', '#d3aa4a', '#6e4a30', '#b98d5c'), [18, 18, 14, 20, 12, 12, 12], .15, .05)] + [np.zeros((20000 - n, 3), np.float32)] + [pick(c, 5000, pal('#5f7434', '#7c8140', '#a3925a'), [4, 3, 3], .18)]); I = P.I; lf = (I >= 0) & (I < 20000); col = np.where(g3(I >= 0), C[np.maximum(I, 0)], lin('#4d3b29') * np.exp(c.noise(.002, .03) * .2)[..., None]); v = np.where(P.V < 0, 1.35, 1 - .10 * np.exp(-(P.V / .07) ** 2)); col = np.where(g3(lf), col * g3(v * (1.04 - .18 * P.U ** 6) * np.exp(c.noise(.004, .04) * .11)), col); sh = np.clip((blur(P.H, 9) - P.H) / .006, 0, 1); return col * g3((1 - .5 * sh) * (.62 + .42 * ss(-.004, .012, P.H))), P.H, np.where(lf, -.1, .05), {}
def stucco(c):
    P = Pile(c, np.zeros((S, S))); n = 15000; stones(c, P, n, .0011, .0032, np.zeros((S, S)), .35, 1.7, .15, .55, fac=0); f = blur(P.H, 2.2); sw = c.noise(.004, .05, 1.2, ax=.35, ay=1.); sw = c.warpuv(sw, c.noise(.06, .5) * .02, c.noise(.06, .5) * .02); m = c.noise(.05, .5); fine = c.noise(.001, .004, .3); H = f * .8 + sw * .00012 + m * .0007; return lin('#d5cebf') * np.exp(fine * .03 + m * .025 + (f - f.mean()) / f.std() * .035 + sw * .008)[..., None], H, .03 * one[..., 0], {}
def weather(c):
    a = c.noise(.012, .5, 1.3, ax=1., ay=.035); b = c.noise(.03, 1., 1.8, ax=1, ay=.10); bl = c.noise(.03, 1.2, 2.2); fine = c.noise(.008, .06, 1., ax=1., ay=.12); br = c.noise(.05, .8, 1.6, ax=1., ay=.35); streak = ss(-.2, 2.4, a * .75 + b * .55) * ss(-1.3, 1.1, br); blot = ss(-.4, 2.2, bl + fine * .25); d = np.clip(streak * .75 + blot * .45, 0, 1); d = d * (1 + .12 * c.noise(.007, .03, .5)); col = np.exp(-d[..., None] * np.array([.62, .68, .78], np.float32)) * np.exp(np.maximum(-a - .9, 0) * .05)[..., None]; return col, d * 1., .1 * d, dict(flat=True)
def terrazzo(c):
    n = 5200; p = c.poisson(n); f, i, _ = c.vor(p, (c.noise(.003, .012) * .0003, c.noise(.003, .012) * .0003)); n = len(p); C = pick(c, n, pal('#e6e0d4', '#bdb3a2', '#8f8878', '#5d5a56', '#cbb493', '#a67c5e', '#d9d5cc'), [22, 18, 13, 8, 12, 5, 16], .08); b = ss(.0004, .0009, (f[1] - f[0]) - c.r.uniform(.0002, .0022, n)[i]); m = lin('#cfc8ba') * np.exp(c.noise(.0009, .004, .3) * .05)[..., None]; v = np.exp(c.noise(.001, .008, .8) * .06); return mix(m, C[i] * g3(v), b), b * .00004 + c.noise(.01, .1) * .00005, -.04 * b, {}
def ripple(c):
    r = c.r; h = np.zeros((S, S), np.float32); w0 = .6
    for _ in range(90):
        a = r.normal(w0, .75); L = np.exp(r.uniform(np.log(.07), np.log(1.6))); kx = round(np.cos(a) * 4 / L); ky = round(np.sin(a) * 4 / L)
        if kx == 0 and ky == 0: continue
        l = 4 / np.hypot(kx, ky); h += np.sin((kx * X + ky * Y) * 6.2832 + r.random() * 6.283) * l ** 1.15
    h = h / h.std(); h = h + .28 * (np.maximum(h, 0) ** 2 - .5); k = ss(-2, 3, h); return one * np.exp((k - .5) * .1)[..., None], h * .011, 0 * h, {}

HP = dict(weather=.9, ripple=9, copper=.6)
def bake(k):
    n = NAMES[k]; T = SIZE[k]; c = Ctx(T, 1000 + k * 7); col, H, R, o = globals()[n](c); col = np.maximum(np.asarray(col, np.float32), 1e-4); H = np.asarray(H, np.float32); R = np.broadcast_to(np.asarray(R, np.float32), (S, S))
    m = col.mean((0, 1)); r = col / m
    if n not in ('ripple',):                                                  # remove slow drifts so repeats never show from afar
        lum = r.mean(-1); lo = blur(lum, S * .14 * HP.get(n, 1.)); r = r / (.12 + .88 * lo)[..., None]
        for ch in range(3): r[..., ch] /= 1 + .8 * (blur(r[..., ch], S * .14) / np.maximum(blur(r.mean(-1), S * .14), 1e-3) - 1)
    dn = lambda a: a.reshape(F, 2, F, 2, *a.shape[2:]).mean((1, 3)); hs = blur(H, .8) if n != 'ripple' else H
    gx = (np.roll(hs, -1, 1) - np.roll(hs, 1, 1)) / (2 * c.px[0]); gy = (np.roll(hs, -1, 0) - np.roll(hs, 1, 0)) / (2 * c.px[1])
    if o.get('flat'): gx = gy = gx * 0
    nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = dn(-gx * nz), dn(-gy * nz)
    d1 = blur(H, 3) - H; d2 = blur(H, 10) - H; sc = max(np.percentile(H, 98) - np.percentile(H, 2), 1e-5); ao = 1 - np.clip(d1 * 2.2 / sc + d2 * 1.5 / sc, 0, 1) * .62 * o.get('ao', 1.)
    if o.get('flat') or n == 'ripple': ao = ao * 0 + 1
    if 'mask' in o: hh = .5 * (H - np.percentile(H, .5)) / (np.percentile(H, 99.5) - np.percentile(H, .5)) * o['mask'] + .5 * o['mask']      # coursed layers: above .5 is always the unit, below is the joint
    elif o.get('flat'): hh = H
    else: hh = (H - np.percentile(H, .5)) / (np.percentile(H, 99.5) - np.percentile(H, .5))
    r = dn(r); r = np.clip(r, 0, 3); 
    for _ in range(3): r = np.clip(r / r.mean((0, 1)), 0, 3)
    os.makedirs(CACHE, exist_ok=True); np.savez(f'{CACHE}/{n}.npz', C=r.astype(np.float32), h=dn(np.clip(hh, 0, 1)).astype(np.float32), nx=nx.astype(np.float32), ny=ny.astype(np.float32), r=dn(np.clip(R + .5, 0, 1)).astype(np.float32), ao=dn(ao).astype(np.float32), m=m, rng=np.percentile(H, [.5, 99.5]))
    print(n, 'range mm', round(1000 * float(np.ptp(np.percentile(H, [.5, 99.5]))), 2), 'colour sd', round(float(r.mean(-1).std()), 3), 'max', round(float(r.max()), 2), 'slope', round(float(np.abs(nx).mean()), 3), flush=True)
def load(n): return np.load(f'{CACHE}/{n}.npz')
enc = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055)
q8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
def pack():
    os.makedirs(OUT, exist_ok=True); D = [load(n) for n in NAMES]; tot = 0
    for f, fn, half, q in (('color', lambda d: q8(enc(d['C'] / 3)), 0, 84), ('height', lambda d: q8(d['h']), 0, 72), ('nx', lambda d: q8(d['nx'] * .5 + .5), 0, 82), ('ny', lambda d: q8(d['ny'] * .5 + .5), 0, 82), ('rough', lambda d: q8(d['r']), 1, 70), ('ao', lambda d: q8(d['ao']), 1, 80)):
        a = np.concatenate([fn(d) for d in D]); im = Image.fromarray(a)
        if half: im = im.resize((F // 2, F // 2 * len(D)), Image.BOX)
        p = f'{OUT}/{f}.webp'; im.save(p, quality=q, method=6 if len(sys.argv) < 2 else 4); s = os.path.getsize(p); tot += s; print(f, s // 1024, 'KB')
    print('total', round(tot / 1e6, 2), 'MB')
def sheet(out, names):
    """each layer lit by a low sun, natural colour, 1 tile"""
    ims = []; L = np.array([-.55, .55, .63]); L /= np.linalg.norm(L)
    for n in names:
        d = load(n); nz = np.sqrt(np.maximum(1 - d['nx'] ** 2 - d['ny'] ** 2, .01)); l = np.maximum(d['nx'] * L[0] + d['ny'] * L[1] + nz * L[2], 0) / L[2]; c = d['C'] * d['m'] * (l * .72 + .28 * d['ao'])[..., None]; k = .35 / max(d['m'].mean(), .12) if n != 'weather' else .5; im = Image.fromarray(q8(enc(np.clip(c * k, 0, 1)))[::-1]); ims.append(im)
    c = min(4, len(ims)); W = Image.new('RGB', (c * 644, -(-len(ims) // c) * 644)); [W.paste(i, (j % c * 644, j // c * 644)) for j, i in enumerate(ims)]; W.save(out, quality=88)
if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--sheet': sheet(a[1], a[2].split(',') if len(a) > 2 else NAMES)
    elif a and a[0] == '--pack': pack()
    else:
        from multiprocessing import Pool
        ks = [NAMES.index(n) for n in a[0].split(',')] if a else list(range(len(NAMES)))
        with Pool(min(3, len(ks)), maxtasksperchild=2) as p: list(p.imap_unordered(bake, ks, 1))
        if all(os.path.exists(f'{CACHE}/{n}.npz') for n in NAMES): pack()
