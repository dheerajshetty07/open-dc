"""The survey of parks and schools: the check, the build's own geometry, and the frame it shares with the game."""
import copy,json,re,tempfile,unittest
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/"pipeline"))
import config,parks,parks_check
SITE=dict(id="a",name="A",kind="school",at=[600,-2650],src="test",checked=True,items=[
    dict(t="court",sport="basketball",c=[600,-2650],yaw=0,l=26,w=15.2,hoops=[[600,-2661.8,180],[600,-2638.2,0]]),
    dict(t="fence",line=[[585,-2670],[615,-2670],[615,-2630],[585,-2630],[585,-2670]],kind="chainlink",h=3.0),
    dict(t="gate",at=[600,-2630],yaw=90,w=3,kind="chainlink",open=True,leaves=2)])
def errors(f):
    s=copy.deepcopy(SITE); f(s)
    with tempfile.TemporaryDirectory() as d: p=Path(d)/"west.json"; p.write_text(json.dumps(dict(sites=[s]))); return parks_check.check(p,{})[1]
class Frame(unittest.TestCase):
    def test_pipeline_and_game_turn_longitude_and_latitude_into_the_same_metres(self):
        t=re.search(r"\[([-0-9.]+) \* a \+ ([-0-9.]+) \* b - ([-0-9.]+) \* a \* b, ([-0-9.]+) \* a - ([-0-9.]+) \* b\]",(ROOT/"src/core/frame.js").read_text()); self.assertIsNotNone(t); k=list(map(float,t.groups()))
        for lon in(-77.073,-77.035,-76.99):
            for lat in(38.872,38.889,38.925): # the short formula of the game is within .83 m of the projection everywhere on the map, .48 m of it from an origin in whole metres
                a,b=lon-config.MON[0],lat-config.MON[1]; x,z=config.ll(lon,lat); self.assertAlmostEqual(k[0]*a+k[1]*b-k[2]*a*b,x,delta=.85); self.assertAlmostEqual(k[3]*a-k[4]*b,z,delta=.85)
class Check(unittest.TestCase):
    def test_a_good_site_passes(self): self.assertEqual(errors(lambda s:None),[])
    def test_mistakes_are_named_with_file_site_and_item(self):
        for f,say in((lambda s:s["items"][1].update(kind="chain"),"chainlink"),(lambda s:s["items"][0].update(c=[600,2650]),"outside the map"),(lambda s:s["items"][2].update(at=[600,-2600]),""),(lambda s:s["items"][0].update(colour="#ffffff"),"colour"),(lambda s:s["items"][0].update(yaw="N"),"yaw")):
            e=errors(f); 
            if say: self.assertTrue(e); self.assertIn("west.json",e[0]); self.assertIn("site a",e[0]); self.assertIn("item",e[0]); self.assertIn(say,e[0])
class Twice(unittest.TestCase):
    def test_the_same_place_in_two_files_is_reported(self):
        b=copy.deepcopy(SITE); b["id"]="b"; b["at"]=[640,-2650]; b["items"][0]["c"]=[601,-2650]; far=copy.deepcopy(b); far["id"]="c"; far["at"]=[900,-2650]; far["items"]=[dict(far["items"][0],c=[900,-2650],hoops=[])]
        t=parks_check.twice([("west.json",[SITE]),("south.json",[b,far])]); self.assertEqual(len(t),3); self.assertIn("site a, item 0 and south.json: site b, item 0",t[0]); self.assertIn("side by side",t[1])
        self.assertEqual(parks_check.twice([("west.json",[SITE,b])]),[])
    def test_the_same_id_in_two_files_is_an_error(self):
        with tempfile.TemporaryDirectory() as d:
            seen={}; e=[]
            for f in("west.json","south.json"): p=Path(d)/f; p.write_text(json.dumps(dict(sites=[SITE]))); e+=parks_check.check(p,seen)[1]
        self.assertEqual(len(e),1); self.assertIn("used twice (also in west.json)",e[0])
class Pools(unittest.TestCase):
    def test_the_city_courts_lie_on_the_painted_ground(self):
        """a shift between the two maps (parks.DATUM) shows as ground of another kind just inside the edge on one side"""
        D=json.loads(parks.DATA.read_text()); G=parks.Ground(); kind=lambda x,z:max(G.at(x,z),default=(0,-1))[1]; V=[]
        for c in [c for c in D["courts"] if c["k"] in("Tennis Court","Basketball Court")]:
            p=parks.fix(c["p"]); m=p.representative_point(); t=kind(m.x,m.y); x0,z0,x1,z1=p.bounds; edge=lambda at,lo,hi:next((v for v in [lo+k*.05 for k in range(int((hi-lo)/.05))] if at(v)==t),None)
            a,b=edge(lambda v:kind(v,m.y),x0-1.5,x0+1.5),edge(lambda v:kind(m.x,v),z0-1.5,z0+1.5); f=[v for v in(a and a-x0,b and b-z0)]
            if x1-x0<20 and abs(p.area-(x1-x0)*(z1-z0))<8 and None not in f and max(map(abs,f))<1.4: V.append(f)
        self.assertGreater(len(V),4); q=sorted(v[0] for v in V)[len(V)//2],sorted(v[1] for v in V)[len(V)//2]; self.assertLess(max(map(abs,q)),.2,(q,len(V)))
    def test_no_private_pool_is_in_the_data(self):
        D=json.loads(parks.DATA.read_text()); self.assertEqual(D["pools"],parks.public_pools(D)); self.assertTrue(4<len(D["pools"])<20)
        for x,z in((1232,1058),(1260,1280),(1379,1347),(1408,1905),(1365,1618),(1711,1596),(-211,-842)): # condo pools in Southwest and the White House
            self.assertGreater(min(parks.fix(p).distance(parks.Point(x,z)) for p in D["pools"]),40)
    def test_a_pool_counts_only_on_a_public_site(self):
        q=lambda x,r:[[x-r,1000-r],[x+r,1000-r],[x+r,1000+r],[x-r,1000+r]]; D=dict(areas=[dict(k="park",p=q(0,50)),dict(k="campus",p=q(200,50))],pools=[q(0,5),q(200,5),q(400,5)]); self.assertEqual(parks.public_pools(D),[q(0,5)])
class Build(unittest.TestCase):
    @classmethod
    def setUpClass(cls): cls.b=parks.Build(); cls.b.existing(); cls.b.site(SITE); cls.b.closed(); cls.b.cut()
    def test_the_gate_cuts_the_fence_and_hangs_two_leaves(self):
        S=self.b.spans; leaves=[q for q in S if q[6]&4]; self.assertEqual(len(leaves),2); self.assertTrue(all(q[6]&8 for q in leaves))
        for q in S:
            if not q[6]&4: self.assertFalse(abs(q[0][1]+2630)<.01 and abs(q[2][1]+2630)<.01 and min(q[0][0],q[2][0])<600<max(q[0][0],q[2][0]))
    def test_hoops_stand_where_they_were_measured(self): self.assertEqual(sorted(round(q[3],1) for q in self.b.items if q[0]==parks.KIT.index("hoop")),[-2661.8,-2638.2])
    def test_the_repository_survey_is_good(self):
        seen={}
        for f in sorted((ROOT/"parks").glob("*.json")): self.assertEqual(parks_check.check(f,seen)[1],[])
if __name__=="__main__": unittest.main()
