"""Tests for pipeline/street_fix.py and the lamp and hump lists. Run from the repository root: python -m unittest discover -s test"""
import json,math,sys,unittest
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/"pipeline"))
import dcb,street_fix as F
from config import OUT,TILE
def rec(**k): return dict(dict.fromkeys("ASSETSTATUS WHYINACTIVE FIXTURESTYLE POLETYPE POLEHEIGHT ASSETTYPE NUMBERLIGHTS NUMBERARMS POLECOLOR WATTAGE1 LIGHTTYPE CCT POLECOMPOSITION".split()),**k)

class Records(unittest.TestCase):
    def test_a_replaced_lamp_is_gone_one_of_the_park_service_stands(self):
        self.assertTrue(F.stands(rec(ASSETSTATUS="Active"))); self.assertFalse(F.stands(rec(ASSETSTATUS="Inactive",WHYINACTIVE="Replaced, due to new lighting plan.")))
        self.assertTrue(F.stands(rec(ASSETSTATUS="Inactive",WHYINACTIVE="belongs to NPS")))
    def test_what_has_no_post_is_not_drawn(self):
        for k in(dict(FIXTURESTYLE=10,ASSETTYPE=1),dict(FIXTURESTYLE=1,ASSETTYPE=4),dict(FIXTURESTYLE=12,ASSETTYPE=13),dict(FIXTURESTYLE=12,ASSETTYPE=1,POLETYPE="Wallpack")): self.assertIsNone(F.lamp(rec(**k)))
    def test_type_colour_and_paint(self):
        self.assertEqual(F.lamp(rec(FIXTURESTYLE=12,ASSETTYPE=1,POLEHEIGHT="30",LIGHTTYPE="1"))[:3],("cobra",1.,2)); t=F.lamp(rec(FIXTURESTYLE=3,ASSETTYPE=1,POLEHEIGHT="16",LIGHTTYPE="6",CCT="4000",POLECOLOR="Green",WATTAGE1="56")); self.assertEqual(t,("globe1",1.,3,100,3))
        self.assertTrue(70<=F.power("cobra",1000,False)<=135)

class Lists(unittest.TestCase):
    def test_every_post_from_the_aerial_has_its_evidence_and_is_there(self):
        P=F.posts(); self.assertGreater(len(P),330); T={}
        for a,p in enumerate(P):
            self.assertIn("shadow",p["src"]); self.assertIn(p["type"],F.LAMPS)
            for q in P[:a]: self.assertGreater(math.hypot(p["x"]-q["x"],p["z"]-q["z"]),2.5,(p,q))
            k=(int(p["x"]//TILE),int(p["z"]//TILE)); f=OUT/f"props/{k[0]}_{k[1]}.bin"; self.assertTrue(f.exists(),p)
            if k not in T: b=dcb.read(f)[1]; m=np.isin(b["t"][:,0],[F.TID[t] for t in F.LAMPS]); T[k]=b["p"][m]/64+[k[0]*TILE,k[1]*TILE]
            d=np.hypot(*(T[k]-[p["x"],p["z"]]).T).min()
            if (p["x"],p["z"])!=(-1680.8,-2639.2): self.assertLess(d,2.6,p) # that one has no ground under it in the game
    def test_no_lamp_stands_in_another_in_the_patched_tiles(self):
        n=0
        for f in (OUT/"props").glob("*_*.bin"):
            if int(f.stem.split("_")[1])<F.JMIN: continue
            b=dcb.read(f)[1]; self.assertTrue((np.diff(b["t"][:,0].astype(int))>=0).all(),f.name); q=b["p"][np.isin(b["t"][:,0],[F.TID[t] for t in F.LAMPS])]/64
            if len(q)>1: D=np.hypot(*(q[:,None]-q[None]).transpose(2,0,1)); np.fill_diagonal(D,9); n+=int((D<.3).any(1).sum())
        self.assertEqual(n,0)
    def test_index_names_every_tile(self): self.assertEqual({f.stem for f in (OUT/"props").glob("*_*.bin")},set(json.loads((OUT/"props/index.json").read_text())["tiles"]))
    def test_humps_carry_their_source(self):
        H=json.loads((ROOT/"pipeline/humps_seen.json").read_text())["humps"]; self.assertEqual(len({h["id"] for h in H}),len(H)); self.assertTrue(all(h["b"]-h["a"]>3.3 for h in H))

if __name__=="__main__": unittest.main()
