"""Metrorail timetable in force -> public/data/metro.json ("tt").  Runs after metro.py (which keeps the geometry).
  metro_times.py read <dir>   parse saved wmata.com/ridertools station schedule pages (w*_<station>.html) -> raw/wmata-rail-now.json
  metro_times.py              raw/wmata-rail-now.json -> trips, day types and calendar in metro.json
Why not raw/wmata-rail.zip: that feed covers 1-11 October 2024. WMATA has since changed hours, headways and patterns
(22 Jun 2025, 31 Dec 2025, Dec 2026), so the feed is not used."""
import sys, re, json, glob, os, collections as C, datetime as D
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import *
NY = ZoneInfo("America/New_York"); SRC = RAW/"wmata-rail-now.json"
LN = dict(RED="RD", ORANGE="OR", SILVER="SV", BLUE="BL", YELLOW="YL", GREEN="GR")
def flight(p):
    t = open(p, errors="replace").read(); return "".join(json.loads(m[1])[1] for m in re.finditer(r'self\.__next_f\.push\((\[1,"[\s\S]*?"\])\)</script>', t))
def read(d):
    T = C.defaultdict(lambda: C.defaultdict(lambda: C.defaultdict(set))); cars = C.defaultdict(C.Counter)
    for p in sorted(glob.glob(d+"/w*_*.html")):
        st = re.search(r"_(\w+)\.html", p)[1]; s = flight(p)
        for m in re.finditer(r'\{"pattern":\{"route":\{[^{}]*"gtfsId":"WMATA_RAIL_BUS_GTFS_STATIC:([A-Z]+)"[^{}]*\}\},"stoptimes":(\[[^\]]*\])', s):
            for q in json.loads(m[2]):
                T[D.datetime.fromtimestamp(q["serviceDay"]+43200, NY).date().isoformat()][LN[m[1]]+"|"+q["headsign"]][st].add(q["scheduledArrival"])
        for m in re.finditer(r'"gtfsId":"WMATA_RAIL_BUS_GTFS_STATIC:([A-Z]+)","directionId":"?\d"?\},"tripGtfsId":"([^"]+)"[^{}]*?"carCount":(\d)', s): cars[LN[m[1]]][(m[2], int(m[3]))] = 1
    out = {d: {k: {s: sorted(v) for s, v in S.items()} for k, S in sorted(R.items())} for d, R in sorted(T.items())}
    cc = {l: dict(C.Counter(n for _, n in c)) for l, c in cars.items()}
    SRC.write_text(json.dumps(dict(source="wmata.com/ridertools station schedules", read=D.date.today().isoformat(), cars=cc, days=out), separators=(",", ":")))
    for d, R in out.items(): print(d, D.date.fromisoformat(d).strftime("%a"), {k: max(map(len, S.values())) for k, S in R.items()})
    print(cc, SRC.stat().st_size)
if __name__ == "__main__" and sys.argv[1:2] == ["read"]: read(sys.argv[2])
# ---- trips. Stations in order per line and direction (1 = towards Glenmont, New Carrollton, Largo, Greenbelt, Mt Vernon Sq); level ids as in metro.json
ORD = dict(RD=["A03","A02","A01","B01","B02","B03","B35"], OR=["C05","C04","C03","C02","C01","D01","D02","D03","D04","D05","D06"], GR=["F05","F04","F03","F02","F01","E01","E02","E03"], YL=["C07","F03","F02","F01","E01","E02","E03"])
ORD["SV"] = ORD["OR"]; ORD["BL"] = ["C07","C06"]+ORD["OR"]
PAGE = dict(C01="A01", F01="B01", F03="D03")            # complexes share one page
DIR1 = {"Glenmont","New Carrollton","Largo","Greenbelt","Mt Vernon Sq","Foggy Bottom-GWU"}
def stops_of(line, d):
    L = ORD[line] if d == 1 else ORD[line][::-1]; return [s+"L" if d == 2 and s in ("C05","C07") else s for s in L]
def chain(line, head, S):
    """departures per station -> trips [(first index, [minute or None per stop])]; trains of one line never overtake"""
    d = 1 if head in DIR1 else 2
    ids = stops_of(line, d); done = []; live = []
    for i, s in enumerate(ids):
        T = [t//60 for t in S.get(PAGE.get(s.rstrip("L"), s.rstrip("L")), [])]; nl = []; j = 0
        for t in T:
            while j < len(live) and t-live[j][1] > 12:                                       # ended at the station before
                if s != "C06": done.append(live[j][0])
                j += 1
            if j < len(live) and 0 < t-live[j][1]: tr = live[j][0]; j += 1
            else: tr = {}
            tr[i] = t; nl.append([tr, t])
        if s == "C06":                                                                          # Arlington Cemetery closes early: trains run through
            hit = {id(x[0]) for x in nl}; nl += [x for x in live if id(x[0]) not in hit]; nl.sort(key=lambda x: x[1])
        else: done += [x[0] for x in live[j:]]
        live = nl
    done += [x[0] for x in live]; return d, ids, done
if __name__ == "__main__" and sys.argv[1:2] == ["stat"]:
    J = json.loads(SRC.read_text())["days"]; V = C.Counter(); n = 0
    for day, R in J.items():
        for k, S in R.items():
            l, h = k.split("|"); d, ids, T = chain(l, h, S); seg = C.Counter()
            for t in T:
                a, b = min(t), max(t); p = (l, d, h, a, b, tuple(None if i not in t else t[i]-t[a] for i in range(a, b+1))); V[p] += 1; seg[(ids[a], ids[b], sum(1 for i in range(a, b+1) if i not in t))] += 1; n += 1
            if day in ("2027-01-07", "2026-12-28", "2027-01-10"): print(day, k, dict(seg))
    print(n, len(V)); print(V.most_common(12)); print(sum(1 for v in V.values() if v == 1))
# ---- output: tt = { dest:[[line,label]], pat:[[service index, dest index, first stop, [minutes from the first stop, -1 = runs through]]], days:{key:[list id per line group]}, lists:[...], cal, week }
LABEL = {}                                                # headsigns are kept as WMATA writes them
WEEK = dict(mon="2027-01-07", fri="2027-01-08", sat="2027-01-09", sun="2027-01-10", hol="2027-01-01")
CAL = {"2026-12-25": "2026-12-25", "2026-12-26": "2026-12-26", "2026-12-27": "2026-12-27", "2026-12-28": "2026-12-28", "2026-12-29": "2026-12-28", "2026-12-30": "2026-12-28", "2026-12-31": "2026-12-31", "2027-01-01": "2027-01-01", "2027-01-02": "2027-01-02", "2027-01-18": "2027-01-18"}
NOTE = "2026-12-25 to 30: single tracking at McPherson Sq to Smithsonian and U St to Georgia Av"
def build():
    J = json.loads(SRC.read_text()); days = J["days"]; mp = OUT/"metro.json"; M = json.loads(mp.read_text()); SV = M["services"]; ix = {(s["line"], s["d"]): i for i, s in enumerate(SV)}
    dest, pat, lists, D_, n = [], {}, {}, {}, 0
    for key in sorted(set(CAL.values()) | set(WEEK.values())):
        out = []
        for l in ("RD", "OR", "SV", "BL", "GR", "YL"):
            rows = []
            for k in days[key]:
                if k[:2] != l: continue
                h = k[3:]; d, ids, T = chain(l, h, days[key][k]); i = ix[l, d]; assert [q[1] for q in SV[i]["stops"]] == ids, (l, d, ids, SV[i]["stops"])
                e = [l, LABEL.get(h, h)];
                if e not in dest: dest.append(e)
                for t in T:
                    a, b = min(t), max(t); p = (i, dest.index(e), a, tuple(-1 if q not in t else t[q]-t[a] for q in range(a, b+1))); rows.append((t[a], pat.setdefault(p, len(pat))))
            # one string per line and day: pattern:first start minute,gap,gap*n;...
            by = C.defaultdict(list); n += len(rows)
            for t, p in sorted(rows): by[p].append(t)
            s = ";".join(f"{p}:" + ",".join(rle(v)) for p, v in sorted(by.items())); out.append(lists.setdefault(s, len(lists)))
        D_[key] = out
    M["tt"] = dict(source=J["source"], read=J["read"], note=NOTE, dest=dest, pat=[[i, e, a, list(m)] for i, e, a, m in pat], lists=list(lists), days=D_, cal=CAL, week=WEEK, cars=dict(RD=[8], OR=[8], SV=[8], BL=[6], YL=[6], GR=[8, 8, 6]))
    t = mp.with_suffix(".tmp"); t.write_text(json.dumps(M, separators=(",", ":"))); t.replace(mp); print("trips", n, "patterns", len(pat), "lists", len(lists), "dest", dest, mp.stat().st_size)
def rle(v):
    """start minute, then gaps; n equal gaps in a row become gap*n"""
    o = [str(v[0])]; g = [b-a for a, b in zip(v, v[1:])]; i = 0
    while i < len(g):
        j = i
        while j < len(g) and g[j] == g[i]: j += 1
        o.append(f"{g[i]}*{j-i}" if j-i > 1 else str(g[i])); i = j
    return o
if __name__ == "__main__" and len(sys.argv) == 1: build()
