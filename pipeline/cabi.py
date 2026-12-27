"""Capital Bikeshare stations -> public/data/cabi.json.   run: .venv/bin/python pipeline/cabi.py   (about 1 min; then pipeline/props.py keeps other furniture clear)
raw/cabi_info.json   the public GBFS station list, fetched once (names, dock counts, published points)
cabi_rows.json       dock rows read off the DC 2025 orthophoto: [station, Ax,Az,Bx,Bz (m from the published point, middle of the base plate), kind].
                     The docks' back is on the right-hand side of A->B and the bikes stand on the left. kind: S one row, D two rows back to back, ? faint or shaded in the photo, last letter = end with kiosk and map.
Stations with no readable row are laid out by rule: nearest free strip of sidewalk along the kerb.
Out: [x, z, name, docks, yaw, n, two, street (side of the street seen from the row, 1 = bike side, -1 = behind; or for stations in the street [room on the bike side, room behind]), conf, end, [y cm of every dock], [skipped docks]]; dock i sits at centre + along*(i-(n-1)/2)*.762, along = (cos yaw, -sin yaw), local +z (the bikes) = (sin yaw, cos yaw)."""
import json, math, sys, os
import numpy as np, shapely
from shapely.geometry import Point, Polygon, box
from rasterio.features import rasterize
from rasterio.transform import Affine
from scipy.ndimage import distance_transform_edt as edt, map_coordinates
import dcb, props as P
from config import *
PITCH = .762; RES = .25; W = 45  # window half size, m
def main():
    P.setup(); D = P.D; G = P.G; TR = P.TR; T = P.TREES
    I = json.load(open(RAW/'cabi_info.json'))['data']['stations']; H = {r[0]: r[1:] for r in json.load(open(ROOT/'pipeline/cabi_rows.json'))}; out = []; rep = []; taken = []
    # poles already standing (lamps and signals come from city positions, so a rebuild of props does not move them)
    TY = json.load(open(ROOT/'src/models/props/types.json')); PO = []; want = [i for i, t in enumerate(TY) if t in ('globe1', 'globe2', 'tear1', 'tear2', 'cobra', 'cobra2', 'cobrawood', 'sigpost', 'mast7', 'mast10')]
    for f in (OUT/'props').glob('*_*.bin'):
        i, j = map(int, f.stem.split('_')); _, b = dcb.read(f); PO.append((b['p'].reshape(-1, 2)/64.+[i*TILE, j*TILE])[np.isin(b['t'].ravel(), want)])
    T = np.vstack([T, *PO])
    st = []
    for s in I:
        x, z = ll(s['lon'], s['lat'])
        if XMIN < x < XMAX and ZMIN < z < ZMAX: st.append((s['short_name'] not in H, math.hypot(x-250, z+500), s, x, z))
    for auto, _, s, x, z in sorted(st, key=lambda q: q[:2]):
        n0 = s['short_name']; cap = s['capacity'] or 15; N = int(2*W/RES); A = Affine(RES, 0, x-W, 0, RES, z-W); bx = box(x-W, z-W, x+W, z+W)
        def ras(k, o=None, v=1):
            o = np.zeros((N, N), np.uint8) if o is None else o; g = [D[k][q] for q in TR[k].query(bx)]; g = [q for q in g if not q.is_empty]
            if g: rasterize([(q, v) for q in g], out=o, transform=A)
            return o
        road = ras('road'); ras('isl', road, 0); bld = ras('bld'); cw = ras('cw'); ras('st', cw); wat = ras('water'); sw = ras('sw'); ras('isl', sw); hard = bld | wat
        E = [P.rect(e, .5) for e in P.ENTS if e["len"] and P.rect(e, 1).intersects(bx)]
        if E: rasterize([(e, 1) for e in E], out=hard, transform=A)
        t = T[(abs(T[:, 0]-x) < W) & (abs(T[:, 1]-z) < W)]; tr = np.zeros((N, N), np.uint8)
        for a, b in t: tr[min(N-1, int((b-z+W)/RES)), min(N-1, int((a-x+W)/RES))] = 1
        dT = edt(tr == 0)*RES if len(t) else np.full((N, N), 99.); dR = edt(road == 0)*RES; dH = edt(hard == 0)*RES
        other = np.zeros((N, N), np.uint8); og = [q for q in taken if q.intersects(bx)]
        if og: rasterize([(q, 1) for q in og], out=other, transform=A)
        look = lambda M, px, pz: M[np.clip(((pz-z+W)/RES).astype(int), 0, N-1), np.clip(((px-x+W)/RES).astype(int), 0, N-1)]
        def foot(c, yaw, L, two): # sample points of the ground a station needs: plate and bikes
            a = np.arange(-L/2, L/2+.1, .4); w = np.array([-1.7, -1, -.4, 0, .4, 1, 1.7]) if two else np.array([-.35, 0, .4, .9, 1.4, 1.75]); a, w = np.meshgrid(a, w)
            return c[0]+a*math.cos(yaw)+w*math.sin(yaw), c[1]-a*math.sin(yaw)+w*math.cos(yaw)
        if not auto:
            ax, az, bx_, bz, kd = H[n0]; L = math.hypot(bx_-ax, bz-az); u = ((bx_-ax)/L, (bz-az)/L); two = kd[0] == 'D'; conf = 1 if '?' in kd else 2; end = kd[-1]
            back = (-u[1], u[0]); d = (-back[0], -back[1]); yaw = math.atan2(d[0], d[1]); al = (math.cos(yaw), -math.sin(yaw)); flip = al[0]*u[0]+al[1]*u[1] < 0
            if flip: end = 'AB'[end == 'A']
            full = math.ceil(cap/2) if two else cap; n = min(round(L/PITCH), full+3)
            if abs(n-full) <= 2: n = full
            c0 = (x+(ax+bx_)/2-d[0]*(0 if two else .16), z+(az+bz)/2-d[1]*(0 if two else .16)); L = n*PITCH; px, pz = foot(c0, yaw, L, two); street = look(road, px, pz).mean() > .5; best = None
            for du in np.arange(-1.6, 1.61, .4):
                for dv in np.arange(-1.6, 1.61, .2):
                    c = (c0[0]+al[0]*du+d[0]*dv, c0[1]+al[1]*du+d[1]*dv); px, pz = foot(c, yaw, L+1.6, two)
                    v = 40*look(hard, px, pz).mean()+30*(look(dT, px, pz) < .45).mean()+12*look(cw, px, pz).mean()+40*look(other, px, pz).mean()+(10*(1-look(road, px, pz)).mean() if street else 14*look(road, px, pz).mean())+.05*abs(du)+.16*abs(dv)
                    if best is None or v < best[0]: best = (v, c, du, dv)
            v, c, du, dv = best
        else:
            conf = 0; end = 'B'; best = None; near = P.near(x, z) or P.near(x, z, None, 90); ax = math.atan2(near[2][1], near[2][0]) if near else 0; dirs = {round(ax % math.pi, 2)}
            for k in P.ST.query(Point(x, z), predicate='dwithin', distance=32):
                g = D['ways'][k]['g']; m = g.project(Point(x, z)); p, q = g.interpolate(max(0, m-4)), g.interpolate(m+4); dirs.add(round(math.atan2(q.y-p.y, q.x-p.x) % math.pi, 2))
            for two, n in ([(False, cap), (False, round(cap*.8)), (True, math.ceil(cap/2)), (False, round(cap*.6))] if cap < 30 else [(True, math.ceil(cap/2)), (False, cap), (False, round(cap*.7))]):
                for street in (False, True):
                    for t0 in dirs:
                        for sd in (0, 1):
                            yaw = -t0+sd*math.pi; d = (math.sin(yaw), math.cos(yaw)); g = np.arange(-20, 20.1, .5); px, pz = foot((0, 0), yaw, n*PITCH+2.6, two)
                            for gx in g:
                                CX = np.full(len(g), x+gx)[:, None, None]+px; CZ = (z+g)[:, None, None]+pz; hd = look(dH, CX, CZ).min((1, 2)) > .5; r = look(road, CX, CZ); ok = hd & (look(dT, CX, CZ).min((1, 2)) > .7) & (look(cw, CX, CZ).max((1, 2)) == 0) & (look(other, CX, CZ).max((1, 2)) == 0) & ((r.min((1, 2)) == 1) if street else (r.max((1, 2)) == 0))
                                if not ok.any(): continue
                                kb = look(dR, np.full(len(g), x+gx)-d[0]*.4, z+g-d[1]*.4); kf = look(dR, np.full(len(g), x+gx)+d[0]*1.7, z+g+d[1]*1.7); wk = look(sw, CX, CZ).mean((1, 2)); rd2 = look(edt(road)*RES, np.full(len(g), x+gx)-d[0]*.5, z+g-d[1]*.5) if street else 0
                                q = np.hypot(gx, g)+(3*np.clip(kb-1.2, 0, 9)+(kb > kf)*2+14*(1-wk) if not street else 6+5*np.clip(rd2-.6, 0, 9)); q[~ok] = 1e9; k = int(q.argmin())
                                if q[k] < 1e8 and (best is None or q[k] < best[0]):
                                    e = n*PITCH/2; hh = [G.surf(x+gx+math.cos(yaw)*o, z+g[k]-math.sin(yaw)*o, street, True) for o in (-e, -e/2, 0, e/2, e)]
                                    if max(hh)-min(hh) < .16*e+.15: best = (q[k], (x+gx, z+g[k]), yaw, two, n, street)
                if best and best[0] < 40: break
            if not best: rep.append((n0, s['name'], 'NO ROOM')); best = (99, (x, z), yaw, False, min(cap, 10), False)
            v, c, yaw, two, n, street = best; al = (math.cos(yaw), -math.sin(yaw)); d = (math.sin(yaw), math.cos(yaw)); du = dv = 0
        ys = []; skip = []
        for k in range(n):
            o = (k-(n-1)/2)*PITCH; X, Z = c[0]+al[0]*o, c[1]+al[1]*o; q = np.array([X]), np.array([Z]); ys.append(round(100*max(G.surf(X+d[0]*w, Z+d[1]*w, look(road, np.array([X+d[0]*w]), np.array([Z+d[1]*w]))[0], look(sw, np.array([X+d[0]*w]), np.array([Z+d[1]*w]))[0]) for w in (0, .5))))
            for sg in ((1, -1) if two else (1,)):
                px = np.array([X+d[0]*w*sg for w in (0, .5, 1, 1.5)]); pz = np.array([Z+d[1]*w*sg for w in (0, .5, 1, 1.5)])
                if look(hard, px, pz).any() or (look(dT, px, pz) < .42).any() or look(cw, px[:3], pz[:3]).any(): skip.append(k if sg > 0 else -1-k)
        room = 0 # metres of carriageway left on the +z and the -z side of a station in the street
        if street:
            def out_(sg, a):
                o = np.arange(0, 14, .25); X = c[0]+al[0]*a+d[0]*(o+a0)*sg; Z = c[1]+al[1]*a+d[1]*(o+a0)*sg; r = look(road, X, Z) == 0; return float(o[r.argmax()]) if r.any() else 14.
            room = []
            for sg in (1, -1): a0 = 2 if sg > 0 or two else .4; room.append(round(float(np.median([out_(sg, a) for a in (-n*.25, 0, n*.25)])), 1))
        else: # on a sidewalk: the side on which the street lies
            o = np.linspace(-n*.35, n*.35, 5); dd = [look(dR, c[0]+al[0]*o+d[0]*3*sg, c[1]+al[1]*o+d[1]*3*sg).mean() for sg in (1, -1)]; room = 1 if dd[0] < dd[1] else -1
        L = n*PITCH; f = Polygon([(c[0]+al[0]*a+d[0]*w, c[1]+al[1]*a+d[1]*w) for a, w in ((-L/2-1.6, -1.8 if two else -.5), (L/2+1.6, -1.8 if two else -.5), (L/2+1.6, 1.8), (-L/2-1.6, 1.8))]); taken.append(f)
        out.append([round(c[0], 2), round(c[1], 2), s['name'].strip(), cap, round(yaw, 4), n, int(two), room, conf, 'AB'.index(end), ys, skip]); rep.append((n0, s['name'], conf, f"v{v:.2f} du{du:.1f} dv{dv:.1f} n{n}{'x2' if two else ''}/{cap} {'street' if street else 'walk'} skip{len(skip)} slope{(max(ys)-min(ys))}"))
    json.dump(out, open(OUT/'cabi.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    # rectangles of the stations that stand in the street: nobody parks there (src/modules/traffic.js)
    (RAW/'tmp/cabi_report.txt').write_text('\n'.join(map(str, rep))); n = sum(r[5]*(1+r[6])-len(r[11]) for r in out); print(len(out), 'stations', n, 'docks of', sum(r[3] for r in out), 'street', sum(1 for r in out if isinstance(r[7], list)), 'read', sum(r[8] == 2 for r in out), 'faint', sum(r[8] == 1 for r in out), 'rule', sum(r[8] == 0 for r in out))
if __name__ == '__main__': main()
