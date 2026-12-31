"""The planes at National Airport: one real day of the on-time file of the US Bureau of Transportation Statistics -> public/data/flights.json
  python pipeline/flights.py            needs raw/dca/bts/oct.zip (Reporting Carrier On-Time Performance, October 2026, from transtats.bts.gov),
                                        raw/dca/b43_*.zip (Form 41 Schedule B-43, aircraft inventory by tail number, 2023 to 2025, same site) and raw/dca/ov_infrastructure.parquet (taxiways: Overture Maps, from OpenStreetMap)
Times are wheels off and wheels on, to the minute. Several runways share the traffic in life and the file does not say which: here all use runway 19, so planes of the same minutes are spread by the least shift that keeps them apart."""
import csv, heapq, io, json, re, zipfile
import numpy as np
from config import OUT, RAW
D = RAW / "dca"
DAY = "2026-10-07"
# seconds between wheels: (first, second), 1 = landing
GAP = {(1, 1): 70, (1, 0): 55, (0, 1): 35, (0, 0): 60}
# makers' names in Schedule B-43 -> the shapes in src/models/life/planes.js
KINDS = ["A319", "A320", "A321", "A220-100", "A220-300", "B737-700", "B737-800", "B737 MAX 8", "B757-200", "E170", "E175", "CRJ700", "CRJ900", ""]
TH, END = (-304.2, 3138.0), (-133.4, 5319.4)  # runway 19: threshold and far end, from OpenStreetMap, checked on the 2025 aerial


def sec(s):
    s = s.zfill(4)
    return (int(s[:2]) % 24 * 60 + int(s[2:])) * 60


def fleet():
    T = {}
    for y in (2023, 2024, 2025):
        with zipfile.ZipFile(D / f"b43_{y}.zip") as z:
            for r in csv.DictReader(io.TextIOWrapper(z.open("T_F41SCHEDULE_B43.csv"), "latin1")):
                T[r["TAIL_NUMBER"].strip().lstrip("N")] = r["MANUFACTURER"].strip() + " " + r["MODEL"].strip()
    return T


def kind(m):
    """the maker's own names: ERJ 170-200 is sold as the E175, 737-8 as the 737 MAX 8 (the file writes 737-800 for the older one), BD-500-1A10 as the A220-100"""
    m = re.sub(r"[ -]", "", m.upper())
    for k, words in (("A319", "A319"), ("A321", "A321"), ("A320", "A320"), ("A220-100", "5001A10"), ("A220-300", "A220300|5001A11"), ("B737 MAX 8", "MAX8|7378$"), ("B737-800", "7378"), ("B737-700", "7377"), ("B757-200", "7572"), ("E175", "170200"), ("E170", "170100"), ("CRJ700", "6002C10"), ("CRJ900", "6002D24")):
        if re.search(words, m):
            return k
    return ""


def day():
    T, F, seen = fleet(), [], {"all": 0, "cancelled": 0, "diverted": 0}
    models = {}
    with zipfile.ZipFile(D / "bts/oct.zip") as z:
        for r in csv.DictReader(io.TextIOWrapper(z.open(next(n for n in z.namelist() if n.endswith(".csv"))), "latin1")):
            if r["FlightDate"] != DAY or "DCA" not in (r["Origin"], r["Dest"]):
                continue
            seen["all"] += 1
            if float(r["Cancelled"]):
                seen["cancelled"] += 1
                continue
            if float(r["Diverted"]):
                seen["diverted"] += 1
                continue
            a = int(r["Dest"] == "DCA")
            m = T.get(r["Tail_Number"].strip().lstrip("N"), "")
            k = kind(m)
            models[m] = k
            F.append([sec(r["WheelsOn"] if a else r["WheelsOff"]), a, KINDS.index(k), r["Reporting_Airline"], int(r["Flight_Number_Reporting_Airline"]), r["OriginCityName" if a else "DestCityName"].split(",")[0].split("/")[0]])
    F.sort(key=lambda f: (f[0], -f[1], f[4]))
    return F, seen, models


def spread(F):
    """least squares: times t_i + 30 s kept GAP apart in the recorded order (pool adjacent violators)"""
    w = np.array([f[0] + 30.0 for f in F])
    g = np.array([0] + [GAP[(a[1], b[1])] for a, b in zip(F[:-1], F[1:])]).cumsum()
    P = []
    for v in w - g:
        P.append([v, 1])
        while len(P) > 1 and P[-2][0] > P[-1][0]:
            b, a = P.pop(), P.pop()
            P.append([(a[0] * a[1] + b[0] * b[1]) / (a[1] + b[1]), a[1] + b[1]])
    t = np.concatenate([[v] * n for v, n in P]) + g
    return t, np.abs(t - w)


def taxi():
    """the shortest way on the airport's taxiways between runway 19 and the aprons of Terminal 2. The file has no gates, so the planes start and end on the lanes between the piers"""
    import pyarrow.parquet as pq
    import shapely
    from pyproj import Transformer
    from config import loc
    tr = Transformer.from_crs(4326, 26985, always_xy=True)
    N, E = [], {}

    def node(p):
        for i, q in enumerate(N):
            if abs(q[0] - p[0]) + abs(q[1] - p[1]) < 1.2:
                return i
        N.append(p)
        return len(N) - 1
    for r in pq.read_table(D / "ov_infrastructure.parquet").to_pylist():
        if r["class"] not in ("taxiway", "taxilane", "runway"):
            continue
        g = shapely.from_wkb(r["geometry"])
        if g.geom_type != "LineString" or (r["class"] == "runway" and "01/19" not in str(r["names"])):
            continue
        c = [loc(*tr.transform(x, y)) for x, y in shapely.get_coordinates(g)]
        c = [node((x + .2, z + .87)) for x, z in c]
        for a, b in zip(c[:-1], c[1:]):
            d = float(np.hypot(*np.subtract(N[a], N[b]))) * (1.6 if r["class"] == "runway" else 1)
            E.setdefault(a, []).append((b, d))
            E.setdefault(b, []).append((a, d))
    P = np.array(N)

    def way(p, q, ban=()):
        s, e = (int(np.argmin(np.hypot(*(P - v).T))) for v in (p, q))
        B, H = {s: (0, None)}, [(0, s)]
        while H:
            d, i = heapq.heappop(H)
            if i == e:
                break
            if d > B[i][0]:
                continue
            for j, w in E[i]:
                if any(np.hypot(*(P[j] - b)) < 60 for b in ban):
                    continue
                if d + w < B.get(j, (1e9,))[0]:
                    B[j] = (d + w, i)
                    heapq.heappush(H, (d + w, j))
        o = [e]
        while B[o[-1]][1] is not None:
            o.append(B[o[-1]][1])
        L = shapely.LineString([N[i] for i in o[::-1]]).simplify(.25)
        return [[round(float(v), 1) for v in p] for p in L.coords]
    img = lambda x, y: (-760 + x, 2980 + y)
    return way(img(87, 863), (TH[0] + 3, TH[1] + 32)), way(img(556, 1475), img(150, 1085))


def main():
    F, seen, models = day()
    t, off = spread(F)
    for m, k in sorted(models.items()):
        print(f"{m!r:48} -> {k!r}")
    print(seen, "flown", len(F), "shift s: median", round(float(np.median(off)), 1), "max", round(float(off.max()), 1), "over a minute", int((off > 60).sum()))
    for f, s in zip(F, t):
        f[0] = round(float(s))
    city = sorted({f[5] for f in F})
    out, back = taxi()
    J = dict(date=DAY, runway="19", th=TH, end=END, kinds=KINDS, city=city, out=out, back=back, f=[[*f[:5], city.index(f[5])] for f in F])
    (OUT / "flights.json").write_text(json.dumps(J, separators=(",", ":")))
    print("unknown type", sum(KINDS[f[2]] == "" for f in F), "bytes", (OUT / "flights.json").stat().st_size)
    print(out, back, sep="\n")


if __name__ == "__main__":
    main()
