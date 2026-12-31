"""Tests for pipeline/. Run from the repository root: .venv/bin/python -m unittest discover -s test"""
import json,sys,tempfile,unittest
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/"pipeline"))
import config,dcb,grow_rec,overture,widemap
from facade_spec import DEFAULT,P,encode,front,split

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
                    fields,_,fronts=split(s); encode({**DEFAULT,**P.get(s.get("preset"),{}),**fields})
                    for w in fronts:
                        at,spec=front(w); encode(spec); walls+=1
                        for p in at: self.assertEqual(len(p),2)
        self.assertLessEqual(walls,16,"at most 16 fronts in the whole city, see docs/FACADES.md")

class GrowRec(unittest.TestCase):
    """rows of new buildings go behind the last building and before the walls of their own (pipeline/grow_rec.py)"""
    def setUp(self):
        r=lambda n,v:np.full((n,32),v,np.uint8); self.b=dict(rec=np.vstack([r(5,1),r(2,9)]).reshape(-1,4),roof=np.zeros((5,4),np.uint8),ent=np.arange(5).reshape(-1,1))
        self.g=dict(id0=5,n=3,signs={"b6":{"n":"New Hall"}}); self.h=dict(rec=r(3,7),roof=np.ones((3,4),np.uint8),ent=np.array([[50],[51],[52]])); self.s={"b2":{"w":[[1.,2.,5],[3.,4.,6]]},"b3":{"n":"Old Hall"}}
    def test_old_rows_keep_their_place_and_own_walls_move_up(self):
        m,b,s=grow_rec.insert(dict(own=2),self.b,self.s,self.g,self.h)
        self.assertEqual(b["rec"].reshape(-1,32)[:,0].tolist(),[1]*5+[7]*3+[9]*2); self.assertEqual(b["ent"][:,0].tolist(),[0,1,2,3,4,50,51,52]); self.assertEqual(len(b["roof"]),8)
        self.assertEqual(s["b2"]["w"],[[1.,2.,8],[3.,4.,9]]); self.assertEqual(s["b6"],{"n":"New Hall"}); self.assertEqual(s["b3"],{"n":"Old Hall"}); self.assertEqual(m["own"],2)
    def test_a_second_run_changes_nothing(self):
        a=grow_rec.insert(dict(own=2),self.b,self.s,self.g,self.h); b=grow_rec.insert(*a,self.g,self.h)
        np.testing.assert_array_equal(a[1]["rec"],b[1]["rec"]); np.testing.assert_array_equal(a[1]["ent"],b[1]["ent"]); self.assertEqual(a[2],b[2])
    def test_the_city_has_a_record_for_every_new_building(self):
        g,_=dcb.read(grow_rec.F); m,b=dcb.read(config.OUT/"bldrec.bin"); n=len(b["rec"])//8-m.get("own",0); self.assertGreaterEqual(n,g["id0"]+g["n"]); self.assertEqual(len(b["roof"]),n)
    def test_every_name_is_listed_once(self):
        P=dict(kinds=[],items=[["Zoo",1,0,0,0]]); q=grow_rec.pois(grow_rec.pois(P)); self.assertEqual(len(q["items"]),1+len(grow_rec.POIS))

class Overture(unittest.TestCase):
    rec=dict(TOTALTRAVELLANESINBOUND=1,TOTALTRAVELLANESOUTBOUND=3,TOTALTRAVELLANESBIDIRECTIONAL=0,BUSLANE_INBOUND=None,BUSLANE_OUTBOUND="OB",BIKELANE_CONVENTIONAL="OB",BIKELANE_BUFFERED=None,BIKELANE_PROTECTED=None,BIKELANE_CONTRAFLOW=None,SUMMARYDIRECTION="BD")
    def test_lanes_come_from_the_city_record_and_turn_with_the_way(self):
        t=overture.lanes(self.rec,1,False,False); self.assertEqual((t["lanes:forward"],t["lanes:backward"],t["cycleway:right"]),("2","1","lane")) # the bus lane is not a third lane for cars
        t=overture.lanes(self.rec,-1,False,False); self.assertEqual((t["lanes:forward"],t["lanes:backward"],t["cycleway:left"]),("1","2","lane"))
    def test_nothing_is_said_where_the_record_is_silent(self):
        self.assertEqual(overture.lanes({},1,False,False),{}); self.assertNotIn("cycleway:right",overture.lanes(self.rec,1,False,True)) # a lane mapped as its own way is not drawn twice
    def test_a_forbidden_turn_keeps_both_directions(self):
        self.assertEqual(overture.forbidden([dict(frm=1,dir="forward",to=2,tdir="backward")]),{(1,1,2,-1)})

class Terrain(unittest.TestCase):
    def test_the_ground_reaches_every_tile(self):
        m,_=dcb.read(config.OUT/"terrain.bin"); J=[j for _,j in widemap.tiles()]; self.assertEqual((m["h_"]-1)*m["step"],(max(J)+1-min(J))*config.TILE)

if __name__=="__main__": unittest.main()
