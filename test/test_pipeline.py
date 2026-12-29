"""Tests for pipeline/. Run from the repository root: .venv/bin/python -m unittest discover -s test"""
import json,sys,tempfile,unittest
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/"pipeline"))
import config,dcb,widemap
from facade_spec import DEFAULT,P,encode

class Config(unittest.TestCase):
    def test_origin_is_the_washington_monument(self):
        x,z=config.ll(*config.MON); self.assertLess(abs(x),1); self.assertLess(abs(z),1)
    def test_x_is_east_and_z_is_south(self):
        x,z=config.ll(-77.00905,38.88989) # Capitol: 2.3 km east, a little north
        self.assertAlmostEqual(x,2272,delta=1); self.assertAlmostEqual(z,-44,delta=1)

class Dcb(unittest.TestCase):
    def test_round_trip(self):
        pos=np.array([[1,-2,3],[32767,-32768,0]],np.int16); idx=np.array([0,1,70000],np.uint32)
        with tempfile.TemporaryDirectory() as d:
            f=Path(d)/"new"/"a.bin"; dcb.write(f,dict(scale=.5),dict(pos=pos,idx=(idx,True))); meta,b=dcb.read(f)
        self.assertEqual(meta,dict(scale=.5)); np.testing.assert_array_equal(b["pos"],pos); np.testing.assert_array_equal(b["idx"][:,0],idx)
    def test_reads_a_file_written_by_bake_mjs(self):
        _,b=dcb.read(config.OUT/"landmarks"/"peace.2.bin")
        self.assertEqual(b["pos"].shape[1],4); self.assertEqual(len(b["idx"])%3,0); self.assertLess(b["idx"].max(),len(b["pos"]))

class Outline(unittest.TestCase):
    def test_follows_added_tiles_and_leaves_holes(self):
        ts=[(i,j) for i in range(3) for j in range(3) if (i,j)!=(1,1)]+[(3,0)]; r=[widemap.flat(q)[:-2] for q in widemap.rings(widemap.outline(ts))]
        self.assertEqual(sorted(len(q)//2 for q in r),[4,6]); hole=next(q for q in r if len(q)==8); self.assertEqual((min(hole),max(hole)),(256,512))

class FacadeSpec(unittest.TestCase):
    def test_every_preset_encodes(self):
        for name,p in P.items():
            with self.subTest(preset=name):
                r=encode(p); self.assertEqual(len(r),32); self.assertTrue(all(0<=v<=255 for v in r),r)
    def test_mistakes_are_refused(self):
        for bad in (dict(windw="punched"),dict(window="round"),dict(wall="red"),dict(wallMat="limestne")):
            with self.subTest(bad), self.assertRaises(ValueError): encode({**DEFAULT,**bad})

class FacadeFiles(unittest.TestCase):
    """facades.py skips an entry it cannot read and carries on, so a typing mistake there is easy to miss."""
    def test_every_entry_is_valid(self):
        def once(pairs):
            d={}
            for k,v in pairs:
                if k in d: raise ValueError("written twice: %s"%k)
                d[k]=v
            return d
        walls=0
        for f in sorted((ROOT/"facades").glob("*.json")):
            with self.subTest(file=f.name): entries=json.loads(f.read_text(),object_pairs_hook=once)
            for b,s in entries.items():
                with self.subTest(file=f.name,building=b):
                    self.assertRegex(b,r"^b\d+$")
                    if "preset" in s: self.assertIn(s["preset"],P)
                    encode({**DEFAULT,**P.get(s.get("preset"),{}),**{k:v for k,v in s.items() if k not in("floors","fronts")}})
                    for w in s.get("fronts",[]): # single walls, each with a spec of its own
                        x,z=w["at"]; encode({**P[w["preset"]],**{k:v for k,v in w.items() if k!="at"}}); walls+=1
        self.assertLessEqual(walls,16,"at most 16 fronts in the whole city, see docs/FACADES.md")

if __name__=="__main__": unittest.main()
