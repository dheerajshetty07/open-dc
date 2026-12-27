"""Washington Metro alignment, stations and services -> public/data/metro.json + metro.bin
Plan geometry: OSM railway=subway, one way per track (track_ref A1..L2). Station positions: OSM platforms + GTFS.
Depths: GTFS pathways escalator lengths (30 degree rise), see DEPTH below. Vertical profile: least-curvature spline with
station flats, cover under terrain, extra cover under water, and grade-separated crossings by OSM layer."""
import json, re, sys, csv, io, zipfile, collections, heapq
import numpy as np, rasterio
from scipy.ndimage import gaussian_filter1d
from scipy.optimize import lsq_linear
from scipy.spatial import cKDTree
from shapely.geometry import shape, Point, Polygon, LineString
from shapely.ops import unary_union
from shapely.prepared import prep
from config import *
import dcb
STEP = 5.0; MAXG = .042; HALF = 94.0; PLAT = 1.02          # sample step, half platform length, platform above top of rail
# id, name, sub name on signs, lines, kind (side, center, single), vault (waffle, arch, open), depth street->platform, approx xz, layer
S = [
 ("A03","Dupont Circle","","RD","side","waffle",30,(-708,-2233),-2),
 ("A02","Farragut North","","RD","center","waffle",18.5,(-375,-1503),-2),
 ("A01","Metro Center","","RD","side","waffle",16,(606,-980),-2),
 ("C01","Metro Center","","OR SV BL","center","waffle",22,(626,-934),-3),
 ("B01","Gallery Place","Chinatown","RD","side","waffle",16,(1096,-983),-2),
 ("F01","Gallery Place","Chinatown","GR YL","center","waffle",22,(1156,-1018),-3),
 ("B02","Judiciary Square","","RD","side","waffle",15,(1598,-742),-2),
 ("B03","Union Station","","RD","center","waffle",11.5,(2406,-899),-1),
 ("B35","NoMa-Gallaudet U","New York Ave","RD","center","open",0,(2776,-1918),None),
 ("C05","Rosslyn","","OR SV BL","single","waffle",30,(-3095,-723),-2),
 ("C05L","Rosslyn","","OR SV BL","single","waffle",36,(-3095,-723),-3),
 ("C06","Arlington Cemetery","","BL","side","open",0,(-2423,530),None),
 ("C04","Foggy Bottom-GWU","","OR SV BL","center","waffle",17,(-1313,-1249),-2),
 ("C03","Farragut West","","OR SV BL","side","waffle",14.5,(-472,-1318),-2),
 ("C02","McPherson Square","","OR SV BL","side","waffle",15,(152,-1318),-2),
 ("D01","Federal Triangle","","OR SV BL","center","waffle",12.5,(622,-455),-3),
 ("D02","Smithsonian","","OR SV BL","side","waffle",14,(588,150),-2),
 ("D03","L'Enfant Plaza","","OR SV BL","center","waffle",18,(1161,512),-3),
 ("F03","L'Enfant Plaza","","GR YL","side","waffle",12,(1158,512),-2),
 ("D04","Federal Center SW","","OR SV BL","center","waffle",17,(1701,487),-2),
 ("D05","Capitol South","","OR SV BL","center","waffle",19,(2643,487),-2),
 ("D06","Eastern Market","","OR SV BL","center","waffle",18,(3452,564),-2),
 ("E01","Mt Vernon Sq","7th St-Convention Center","GR YL","center","arch",17,(1156,-1850),-2),
 ("E02","Shaw-Howard U","","GR YL","center","arch",17,(1156,-2685),-2),
 ("E03","U Street","African-Amer Civil War Mem'l/Cardozo","GR YL","center","arch",14,(694,-3056),-2),
 ("F02","Archives","Navy Mem'l-Penn Quarter","GR YL","center","waffle",15,(1155,-424),-3),
 ("F04","Waterfront","","GR","center","arch",17,(1553,1446),-2),
 ("F05","Navy Yard-Ballpark","","GR","center","arch",17,(2557,1444),-2),
 ("C07","Pentagon","","BL YL","single","waffle",14,(-1648,2272),-2),
 ("C07L","Pentagon","","BL YL","single","waffle",20,(-1648,2272),-3),
]
GROUP = {"C01":"A01","F01":"B01","D03":"F03","C05L":"C05","C07L":"C07"}   # lower level -> station
OUTBOX = {"C07"}  # no street exits: the surface there is outside the map
# street exits: station id, end hint filled by projection. DC exits come from vec/metroent, VA from GTFS.
ENTN = {"RHODE ISLAND AVE-BRENTWOOD":None,"U ST/AFRICAN AMER CIVIL WAR MEM/CARDOZO":"E03","L'ENFANT PLAZA":"F03","EASTERN MARKET":"D06","WATERFRONT":"F04","NAVY YARD-BALLPARK":"F05","NOMA-GALLAUDET U-NEW YORK AVE":"B35","METRO CENTER":"A01","ARCHIVES-NAVY MEMORIAL-PENN QUARTER":"F02","FOGGY BOTTOM-GWU":"C04","JUDICIARY SQUARE":"B02","SHAW-HOWARD U":"E02","DUPONT CIRCLE":"A03","MT VERNON SQ-7TH ST-CONVENTION CENTER":"E01","FARRAGUT NORTH":"A02","FARRAGUT WEST":"C03","MCPHERSON SQUARE":"C02","GALLERY PL-CHINATOWN":"B01","UNION STATION":"B03","FEDERAL TRIANGLE":"D01","SMITHSONIAN":"D02","CAPITOL SOUTH":"D05","FEDERAL CENTER SW":"D04"}
VAENT = [("C05",-77.07141,38.89614,"N Moore St"),("C06",-77.06287,38.88445,"Memorial Ave")]
# services: chain of tracks, terminal label, stops in order, headway s, offset s at the reference station
SV = [
 ("RD",1,["A1","B1"],"Glenmont",(-1700,-4380),(3513,-3832),300,0,"A01"),
 ("RD",2,["B2","A2"],"Shady Grove",(3513,-3832),(-1700,-4380),300,140,"A01"),
 ("OR",1,["K1","C1","D1"],"New Carrollton",(-4600,60),(4341,915),600,0,"C01"),
 ("OR",2,["D2","C2","K2"],"Vienna",(4341,905),(-4600,60),600,60,"C01"),
 ("SV",1,["K1","C1","D1"],"Largo",(-4600,60),(4341,915),600,200,"C01"),
 ("SV",2,["D2","C2","K2"],"Ashburn",(4341,905),(-4600,60),600,260,"C01"),
 ("BL",1,["C1","D1"],"Largo",(-1747,2373),(4341,915),600,400,"C01"),
 ("BL",2,["D2","C2"],"Franconia-Springfield",(4341,905),(-1749,2371),600,460,"C01"),
 ("GR",1,["F1","E1"],"Greenbelt",(3358,2565),(233,-4316),360,0,"F03"),
 ("GR",2,["E2","F2"],"Branch Ave",(222,-4315),(3352,2564),360,90,"F03"),
 ("YL",1,["C1","L1","F1","E1"],"Greenbelt",(-1747,2373),(233,-4316),360,180,"F03"),    # since 31 Dec 2025 every other train runs on to Greenbelt
 ("YL",2,["E2","F2","L2","C2"],"Huntington",(222,-4315),(-1749,2371),360,270,"F03"),
]
dtm = rasterio.open(RAW/"ras/dtm.tif"); D = dtm.read(1).astype("f4"); D[~np.isfinite(D) | (D < -20)] = np.nan
def ground(x, z):
    c, r = ~dtm.transform*(np.asarray(x)+OX, OY-np.asarray(z)); c = np.clip(np.floor(c).astype(int),0,D.shape[1]-1); r = np.clip(np.floor(r).astype(int),0,D.shape[0]-1)
    v = D[r, c]; return np.where(np.isnan(v), 5.0, v)
osm = json.load(open(RAW/"osm/highways.json")); osm = osm["elements"] if isinstance(osm, dict) else osm
sub = [w for w in osm if w.get("tags",{}).get("railway") == "subway" and not w["tags"].get("service")]
xy = {}; G = collections.defaultdict(list)
for w in sub:
    t = w["tags"]; ref = t.get("railway:track_ref"); fl = 2 if t.get("bridge") else 0 if t.get("tunnel") else 1; lay = int(t.get("layer", 0))
    for n, g in zip(w["nodes"], w["geometry"]): xy[n] = ll(g["lon"], g["lat"])
    for a, b in zip(w["nodes"], w["nodes"][1:]): G[a].append((b, float(np.hypot(xy[a][0]-xy[b][0], xy[a][1]-xy[b][1])), ref, fl, lay))
# close small gaps between consecutive ways of one track
_in = {(e[0], e[2]) for n in G for e in G[n]}
_starts = [(n, e) for n in list(G) for e in G[n] if (n, e[2]) not in _in]
for n, r in _in:
    if any(e[2] == r for e in G.get(n, [])): continue
    c = [(np.hypot(xy[n][0]-xy[m][0], xy[n][1]-xy[m][1]), m, e) for m, e in _starts if e[2] == r]
    if c and min(c, key=lambda v: v[0])[0] < 400: d_, m, e = min(c, key=lambda v: v[0]); G[n].append((m, float(d_), r, e[3], e[4])); print("gap", r, np.round(xy[n]), round(d_))
ids = list(xy); KD = cKDTree([xy[i] for i in ids])
def route(refs, a, b):
    s = min((np.hypot(xy[n][0]-a[0], xy[n][1]-a[1]), n) for n in G if any(e[2] in refs for e in G[n]))[1]; best = None
    dist = {s: 0}; prev = {}; q = [(0, s)]
    while q:
        d, n = heapq.heappop(q)
        if d > dist[n]: continue
        for m, l, ref, fl, lay in G[n]:
            if ref not in refs: continue
            if d+l < dist.get(m, 1e9): dist[m] = d+l; prev[m] = (n, ref, fl, lay); heapq.heappush(q, (d+l, m))
    e = min((np.hypot(xy[n][0]-b[0], xy[n][1]-b[1]), n) for n in dist)[1]; P = [e]; A = []
    while P[-1] != s: n, *a_ = prev[P[-1]]; A.append(a_); P.append(n)
    P = np.array([xy[n] for n in P[::-1]]); A = A[::-1]
    c = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = int(c[-1]//STEP); u = np.arange(n+1)*STEP
    X = np.c_[np.interp(u, c, P[:,0]), np.interp(u, c, P[:,1])]; k = np.clip(np.searchsorted(c, u, "right")-1, 0, len(A)-1)
    return X, np.array([A[i][0] for i in k]), np.array([A[i][1] for i in k]), np.array([A[i][2] for i in k])
# --- stations: axis from platform polygons
plats = []
for w in osm:
    t = w.get("tags", {})
    if t.get("railway") == "platform" and t.get("network") == "Washington Metro":
        p = Polygon([ll(g["lon"], g["lat"]) for g in w["geometry"]]) if len(w["geometry"]) > 3 else None
        if p is not None: r = np.array(p.minimum_rotated_rectangle.exterior.coords); plats.append((np.array(p.centroid.coords[0]), r, t.get("layer")))
ST = {}
for id_, name, sub_, lines, kind, vault, depth, (ax, az), lay in S:
    near = [p for p in plats if np.hypot(p[0][0]-ax, p[0][1]-az) < 45 and (lay is None or p[2] is None or int(p[2]) == lay)]
    assert near, id_
    c = np.mean([p[0] for p in near], axis=0); r = near[0][1]; e = max((r[1]-r[0], r[2]-r[1]), key=lambda v: np.hypot(*v)); L = np.hypot(*e); e = e/L
    ST[id_] = dict(id=id_, name=name, sub=sub_, lines=lines.split(), kind=kind, vault=vault, depth=depth, c=c, dir=e, len=L, layer=lay)
paths = []
for line, d, refs, dest, a, b, hw, off, refst in SV:
    X, R, F, Ly = route(refs, a, b)
    if line in ("BL", "YL"):  # the track data ends 150 m south of Pentagon: run the tunnel straight on so that trains do not appear at the platform
        q = X if d == 2 else X[::-1]; h = q[-1]-q[-13]; h = h/np.hypot(*h); Q = q[-1]+np.outer(np.arange(1, 101)*STEP, h); q = np.r_[q, Q]; X = q if d == 2 else q[::-1]
        R, F, Ly = (np.r_[v, np.full(100, v[-1])] if d == 2 else np.r_[np.full(100, v[0]), v] for v in (R, F, Ly))
    paths.append(dict(line=line, d=d, dest=dest, hw=hw, off=off, ref=refst, X=X, R=R, F=F, L=Ly)); print(line, d, len(X)*STEP, sorted(set(R)))
# orient axis along track 1 travel, find track offsets
OFFC = dict(side=2.2, center=5.7, single=0.0)
def closest(X, p): i = int(np.argmin(np.hypot(X[:,0]-p[0], X[:,1]-p[1]))); return i, float(np.hypot(*(X[i]-p)))
for s in ST.values():
    s["tr"] = {}
    for p in paths:
        if p["line"] not in s["lines"]: continue
        i, d = closest(p["X"], s["c"]);
        if d > 14: continue
        h = p["X"][min(i+6, len(p["X"])-1)]-p["X"][i-6]; h = h/np.hypot(*h)
        if s["kind"] == "single" and (p["L"][i] != s["layer"]): continue
        if p["d"] == 1 or (s["kind"] == "single" and "o" not in s):
            s["dir"] = s["dir"]*np.sign(s["dir"]@h); s["o"] = 1
    for p in paths:
        if p["line"] not in s["lines"]: continue
        i, d = closest(p["X"], s["c"])
        if d > 14 or (s["kind"] == "single" and p["L"][i] != s["layer"]): continue
        e = s["dir"]; right = np.array([-e[1], e[0]]); off = float((p["X"][i]-s["c"])@right); s["tr"].setdefault(p["d"], []).append(off)
    s["tr"] = {k: float(np.mean(v)) for k, v in s["tr"].items()}
    # recentre on the tracks (platform polygons are coarse), keep the real spacing where plausible
    if s["kind"] != "single":
        e = s["dir"]; right = np.array([-e[1], e[0]]); s["c"] = s["c"]+right*np.mean(list(s["tr"].values())); o = OFFC[s["kind"]]; sg = np.sign(s["tr"][1]-s["tr"][2]); s["toff"] = {1: float(sg*o), 2: float(-sg*o)}
    else: s["side"] = float(np.sign(-list(s["tr"].values())[0]) or 1); s["toff"] = {k: 0.0 for k in s["tr"]}; e = s["dir"]; right = np.array([-e[1], e[0]]); s["c"] = s["c"]+right*list(s["tr"].values())[0]
    print(s["id"], s["kind"], np.round(s["c"]), "len", round(s["len"]), "tracks", {k: round(v, 1) for k, v in s["tr"].items()}, "->", s["toff"])
for lo in ("C05L", "C07L"): up = ST[GROUP[lo]]; ST[lo].update(c=up["c"], dir=up["dir"], side=up["side"])
# --- plan: smooth, then straighten through stations
def smooth_plan(p):
    X = np.c_[gaussian_filter1d(p["X"][:,0], 3.0, mode="nearest"), gaussian_filter1d(p["X"][:,1], 3.0, mode="nearest")]; p["stops"] = []
    for s in ST.values():
        if p["line"] not in s["lines"] or p["d"] not in s["toff"]: continue
        i, d = closest(X, s["c"])
        if d > 14 or i < 3 or i > len(X)-4 or (s["kind"] == "single" and p["L"][i] != s["layer"]): continue
        e = s["dir"]; right = np.array([-e[1], e[0]]); q = X-s["c"]; a = q@e; o = q@right; m = np.abs(a) < 420; m &= np.abs(o) < 60
        lim = HALF+8; w = np.clip((np.abs(a)-lim)/150, 0, 1); w = 1-w*w*w*(w*(6*w-15)+10); w = np.where(m, w, 0)
        X = X+np.outer(w*(s["toff"][p["d"]]-o), right); p["stops"].append(s["id"])
    return X
for p in paths:
    X = smooth_plan(p); c = np.r_[0, np.cumsum(np.hypot(*np.diff(X, axis=0).T))]; n = int(c[-1]//STEP); u = np.arange(n+1)*STEP; k = np.clip(np.round(np.interp(u, c, np.arange(len(c)))).astype(int), 0, len(c)-1)
    X = np.c_[np.interp(u, c, X[:,0]), np.interp(u, c, X[:,1])]; p.update(X=X, R=p["R"][k], F=p["F"][k], L=p["L"][k]); p["s"] = u
    p["st"] = sorted((float(closest(X, ST[i]["c"]+np.array([-ST[i]["dir"][1], ST[i]["dir"][0]])*ST[i]["toff"][p["d"]])[0]*STEP), i) for i in p["stops"])
# --- profile
water = unary_union([Polygon([(x-OX, OY-y) for x, y in r]).buffer(0) for f in json.load(open(RAW/"vec/water.json"))["features"] for r in f["g"].get("rings", [])[:1] if len(r) > 3]); pw = prep(water.buffer(6))
for s in ST.values():
    u = np.linspace(-90, 90, 37); q = s["c"]+np.outer(u, s["dir"]); g = np.median(ground(q[:,0], q[:,1])); s["ground"] = float(g); s["y"] = float(g-s["depth"])
ST["C05L"]["y"] = ST["C05"]["y"]-6; ST["C07L"]["y"] = ST["C07"]["y"]-6; ST["C01"]["y"] = ST["A01"]["y"]-6; ST["F01"]["y"] = ST["B01"]["y"]-6; ST["D03"]["y"] = ST["F03"]["y"]-6
done = []  # (X, y, L, ref)
def solve(p):
    X = p["X"]; n = len(X); g = ground(X[:,0], X[:,1]).astype(float)
    z = p["F"] == 0
    for i, j in zip(np.flatnonzero(np.diff(np.r_[0, z.astype(int)]) == 1), np.flatnonzero(np.diff(np.r_[z.astype(int), 0]) == -1)):  # short underpasses that the terrain model does not cover are open air
        if 0 < i and j < n-1 and (j-i)*STEP < 90 and np.median(g[i:j+1]) < np.median(np.r_[g[max(0,i-12):i], g[j+1:j+13]])+2: p["F"][i:j+1] = 1; print("  opened", i*STEP, j*STEP, np.round(X[i]))
    gmin = np.min([ground(X[:,0]+dx, X[:,1]+dz) for dx in (-5,0,5) for dz in (-5,0,5)], axis=0).astype(float)
    gmin = np.minimum(np.array([np.median(gmin[max(0, i-14):i+15]) for i in range(n)]), gmin+5.5)
    wet = np.array([pw.contains(Point(q)) for q in X]); ub = gmin-5.8-np.where(wet, 7.0, 0); lb = np.full(n, -60.0); fix = np.full(n, np.nan); w = np.full(n, 0.0); tgt = np.zeros(n)
    op = p["F"] > 0
    for i, j in ((i, j) for i, j in zip(np.flatnonzero(np.diff(np.r_[0, op.astype(int)]) == 1), np.flatnonzero(np.diff(np.r_[op.astype(int), 0]) == -1))):  # open runs
        ub[max(0, i-60):j+61] = np.minimum(1e3, np.maximum(ub[max(0, i-60):j+61], gmin[max(0, i-60):j+61]+1.0-np.abs(np.r_[np.arange(i-max(0, i-60), 0, -1), np.zeros(j-i+1), np.arange(1, len(ub[max(0, i-60):j+61])-(i-max(0, i-60))-(j-i+1)+1)])*STEP*.045)); ub[i:j+1] = 1e3
    gs = gaussian_filter1d(g, 5, mode="nearest"); a = p["F"] == 1
    # near bridges the terrain model drops to the street: anchor open track only away from bridges
    br = np.convolve((p["F"] == 2).astype(float), np.ones(9), "same") > 0; w[a & ~br] = 1.2
    hx = np.gradient(X[:,0]); hz = np.gradient(X[:,1]); hl = np.hypot(hx, hz)+1e-9; side = np.max([ground(X[:,0]-hz/hl*o, X[:,1]+hx/hl*o) for o in (-5, -2.5, 0, 2.5, 5)], axis=0).astype(float); tgt[a] = np.clip(gaussian_filter1d(side, 3, mode="nearest"), gs, gs+1.3)[a]+.50
    for s0, id_ in p["st"]:
        if ST[id_]["vault"] == "open": i = int(round(s0/STEP)); q = slice(max(0, i-20), i+21); tgt[q] = np.maximum(tgt[q], np.percentile(side[q], 95)+.75); w[q] *= 3
    b = p["F"] == 2; lb[b] = np.where(wet[b], 9.0, g[b]+5.4)
    hold = []
    for s0, id_ in p["st"]:
        s = ST[id_]; i = int(round(s0/STEP)); k = int((HALF+16)//STEP)
        if s["vault"] == "open": continue
        fix[max(0,i-k):i+k+1] = s["y"]-PLAT
    for X2, y2, L2, R2 in done:
        u2 = np.arange(0, len(X2)-1, .1); XD = np.c_[np.interp(u2, np.arange(len(X2)), X2[:,0]), np.interp(u2, np.arange(len(X2)), X2[:,1])]; d, jd = cKDTree(XD).query(X); j = np.round(u2[jd]).astype(int); same = (d < .45) & (R2[np.minimum(j, len(R2)-1)] == p["R"]) & np.isnan(fix); fix[same] = np.interp(u2[jd[same]], np.arange(len(y2)), y2); same = d < .45
        # grade separation: crossing tunnels on different OSM layers keep 6.4 m apart
        I = LineString(X).intersection(LineString(X2)); pts = [q.coords[0] for q in getattr(I, "geoms", [I]) if not q.is_empty and q.geom_type == "Point"]; near = []
        for q in pts:
            k = np.hypot(X[:,0]-q[0], X[:,1]-q[1]); k0 = int(k.argmin()); hx = X[min(n-1,k0+2)]-X[max(0,k0-2)]; j0 = j[k0]; h2 = X2[min(len(X2)-1,j0+2)]-X2[max(0,j0-2)]
            if p["L"][k0] == L2[j0] or same[max(0,k0-3):k0+4].any(): continue
            if np.any(~np.isnan(fix[max(0,k0-1):k0+2])): continue
            sn = abs(hx[0]*h2[1]-hx[1]*h2[0])/(np.hypot(*hx)*np.hypot(*h2)); near += [i for i in np.flatnonzero(k < min(70, 6/max(sn, .05))) if np.isnan(fix[i]) and p["F"][i] == 0]; print("  crossing", np.round(q), p["R"][k0], p["L"][k0], R2[j0], L2[j0])
        for i in near:
            if p["L"][i] < L2[j[i]]: ub[i] = min(ub[i], y2[j[i]]-6.2)
            else: lb[i] = max(lb[i], y2[j[i]]+6.2)
    fx = ~np.isnan(fix); y = np.where(fx, fix, 0.0); bad = 0; q = np.flatnonzero(np.diff(np.r_[0, (~fx).astype(int), 0]))
    for i, j in zip(q[::2], q[1::2]):  # free runs i..j-1, knots every 20 m
        m = j-i; kn = np.unique(np.r_[np.arange(0, m, 4 if m > 24 else 1), m-1]); nk = len(kn); B = np.array([np.interp(np.arange(m), kn, np.eye(nk)[k]) for k in range(nk)]).T
        ext = {i-2: y[i-2] if i > 1 else None, i-1: y[i-1] if i > 0 else None, j: y[j] if j < n else None, j+1: y[j+1] if j+1 < n else None}
        xs = np.r_[kn+i]; allx = [v for v in (i-9, i-5, i-1) if v >= 0 and fx[v]]+list(xs)+[v for v in (j, j+4, j+8) if v < n and fx[v]]; M = []; r = []
        for k in range(1, len(allx)-1):
            x0, x1, x2 = allx[k-1:k+2]; h1, h2 = x1-x0, x2-x1; cf = [2/(h1*(h1+h2)), -2/(h1*h2), 2/(h2*(h1+h2))]; row = np.zeros(nk); rr = 0.0; sc = np.sqrt((h1+h2)/2)*16
            for v, cc in zip((x0, x1, x2), cf):
                if i <= v < j: row[np.searchsorted(kn, v-i)] += cc*sc
                else: rr -= cc*sc*y[v]
            M.append(row); r.append(rr)
        TL, SL = [], []
        for k in range(len(allx)-1):  # tension: keeps long spans straight instead of humped
            x0, x1 = allx[k], allx[k+1]; row = np.zeros(nk); rr = 0.0; sc = np.sqrt(x1-x0)*.55/(x1-x0)
            for v, cc in ((x0, -sc), (x1, sc)):
                if i <= v < j: row[np.searchsorted(kn, v-i)] += cc
                else: rr -= cc*y[v]
            SL.append((row, rr, sc)); M.append(row); r.append(rr)
        M = np.array(M+list(np.diag(w[xs]*.5+1e-4))); r = np.array(r+list(w[xs]*.5*tgt[xs]+1e-4*(g[xs]-15)))
        lo = np.array([lb[max(i, v-3):min(j, v+4)].max() for v in xs]); hi = np.array([ub[max(i, v-3):min(j, v+4)].min() for v in xs]); c_ = lo >= hi-.05; bad += c_.sum(); lo[c_] = hi[c_]-.5
        for it in range(8):
            c_ = lsq_linear(M, r, (lo, hi), method="bvls", max_iter=300).x; ex = []
            for row, rr, sc in SL:
                g_ = (row@c_-rr)/sc  # change per 5 m step
                if abs(g_) > MAXG*STEP: ex.append((row*12, (rr+np.sign(g_)*MAXG*STEP*sc)*12))
            if not ex: break
            M = np.r_[M, [e_[0] for e_ in ex]]; r = np.r_[r, [e_[1] for e_ in ex]]
        y[i:j] = B@c_
    y = gaussian_filter1d(y, 3.2, mode="nearest")
    p["y"] = y; done.append((X, y, p["L"], p["R"])); gr = np.abs(np.diff(y))/STEP
    print(p["line"], p["d"], "n", n, "grade max %.1f%%" % (gr.max()*100), "at", np.round(X[gr.argmax()]), "y", round(y.min(), 1), round(y.max(), 1), "bad", int(bad))
import os
order = [2,3,6,7,8,9,10,11,0,1,4,5]
for i in order: solve(paths[i])
for id_ in ("B35", "C06"):
    s = ST[id_]; ys = []
    for p in paths:
        for s0, k in p["st"]:
            if k == id_: i = int(round(s0/STEP)); ys.append(p["y"][max(0,i-18):i+19])
    s["y"] = float(np.mean([np.mean(v) for v in ys])+PLAT)
    for p in paths:
        for s0, k in p["st"]:
            if k == id_: a = np.abs(p["s"]-s0); w = np.clip((a-HALF-6)/90, 0, 1); w = 1-w*w*(3-2*w); p["y"] = p["y"]*(1-w)+w*(s["y"]-PLAT)
# --- entrances
ents = collections.defaultdict(list)
def nice(t):
    t = t.title().replace(" Nw","").replace(" Sw","").replace(" Se","").replace(" Ne","").replace("Street","St").replace("Avenue","Ave").replace("'S","'s")
    for a, b in ((" Corner Of ", " corner, "), ("Nw ", ""), ("At Intersection With ", "at "), (" And ", " & "), (" Between ", ", "), ("  ", " ")): t = t.replace(a, b)
    for c in ("Ne", "Sw", "Se", "Nw"): t = t[3:] if t.startswith(c+" ") else t
    t = re.sub(r"(\d)(St|Nd|Rd|Th)\b", lambda m: m[1]+m[2].lower(), t).replace("Corner Of ", "").replace("Ofw ", "New ").replace("12th St, 12th St", "12th St")
    return t.replace("corner, ", "").replace("South Side Of ", "").replace("North Side Of ", "").replace("East Side Of ", "").replace("West Side Of ", "").replace("Ronald Reagan Building - ", "").replace("Pennsylvania Ave & Constitution Ave", "12th St").strip()
for f in json.load(open(RAW/"vec/metroent.json"))["features"]:
    a = f["a"]; k = ENTN.get(a["NAME"])
    if k: x, z = loc(f["g"]["x"], f["g"]["y"]); ents[k].append([nice(a["EXIT_TO_ST"]), x, z])
for k, lo, la, nm in VAENT: ents[k].append([nm, *ll(lo, la)])
out = []
mez = collections.defaultdict(lambda: collections.defaultdict(list))
for par, L in ents.items():
    cand = [(k, e_) for k in ST if GROUP.get(k, k) == par and not k.endswith("L") for e_ in (-1, 1)]
    for nm, x, z in L:
        k, e_ = min(cand, key=lambda c: np.hypot(*(ST[c[0]]["c"]+ST[c[0]]["dir"]*c[1]*96-np.array([x, z])))); mez[k][e_].append(dict(name=nm, x=round(x, 1), z=round(z, 1), y=round(float(ground(x, z)), 2)))
for s in ST.values():
    par = GROUP.get(s["id"], s["id"]); e = s["dir"]; E_ = []
    out.append(dict(id=s["id"], g=par, name=s["name"], sub=s["sub"], lines=s["lines"], kind=s["kind"], vault=s["vault"], x=round(float(s["c"][0]), 2), z=round(float(s["c"][1]), 2), y=round(s["y"], 2), ground=round(s["ground"], 2), b=round(float(np.arctan2(e[0], -e[1])), 5), toff={str(k): v for k, v in s["toff"].items()}, side=s.get("side"), mez={str(k): v for k, v in mez[s["id"]].items()}))
arr = []; o = 0; sv = []
for p in paths:
    n = len(p["X"]); arr.append(np.c_[p["X"][:,0], p["y"], p["X"][:,1]]); sv.append(dict(line=p["line"], d=p["d"], dest=p["dest"], hw=p["hw"], off=p["off"], ref=p["ref"], o=o, n=n, stops=[[round(a, 2), b] for a, b in p["st"]])); o += n
P = np.concatenate(arr).astype("f4"); F = np.concatenate([p["F"] for p in paths]).astype("u1")
g = ground(P[:,0], P[:,2]).astype("f4")
dcb.write(OUT/"metro.bin", dict(step=STEP), dict(p=P, f=F, g=np.round(g*16).astype("i2")))
(OUT/"metro.json").write_text(json.dumps(dict(plat=PLAT, stations=out, services=sv), separators=(",", ":")))   # then run metro_times.py: it adds the timetable
print("pts", len(P), (OUT/"metro.bin").stat().st_size, (OUT/"metro.json").stat().st_size)
