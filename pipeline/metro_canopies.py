"""The 2023 footprints hold the glass canopies over the Metro escalators as if they were buildings, so bld_mesh.py put solid shopfronts on top of the entrances. This takes them out:
whole footprints are skipped, two that are merged with the building next door are cut off it. src/models/props/entrance.js draws the canopies.
run: .venv/bin/python pipeline/metro_canopies.py [i_j ...]     (default: every tile that holds one). A full rebuild with buildings.py needs `import metro_canopies; metro_canopies.apply(bld_mesh)` after its load()."""
import sys
from shapely.geometry import box
WHOLE={18236,39828,39815,13663,31281,10553,18060,5708,13799}
CUT={25398:box(522.6,-3038.6,543.3,-3030.6),3239:box(1664.0,-669,1675.75,-634)} # U Street 13th St, Judiciary Square 4th St
def apply(m):
    m.METRO_CANOPY|=WHOLE; old=m.load_regions; S=m.S
    def load():
        old()
        for b,c in CUT.items():
            if b not in m.R: continue
            p=S["P"][b].difference(c.buffer(.05,join_style=2)); S["P"][b]=max(p.geoms,key=lambda q:q.area) if p.geom_type!="Polygon" else p
            r=m.R[b]; n=len(r["atoms"]); keep=[i for i,a in enumerate(r["atoms"]) if a.intersection(c).area<.5*a.area]
            print("cut",b,n,"->",len(keep),{k:(type(v).__name__,len(v) if hasattr(v,"__len__") else v) for k,v in r.items()})
            for k,v in r.items():
                if hasattr(v,"__len__") and not isinstance(v,(str,tuple)) and len(v)==n and k!="planes": r[k]=[v[i] for i in keep] if isinstance(v,list) else v[keep]
    m.load_regions=load
if __name__=="__main__":
    import bld_mesh as m; m.load(); apply(m); T={i:t for t,v in m.by_tile().items() for i in v}
    t=sys.argv[1:] or sorted({"%d_%d"%T[b] for b in WHOLE|set(CUT) if b in T}); print(t); m.run(t,"--dry" in sys.argv)
