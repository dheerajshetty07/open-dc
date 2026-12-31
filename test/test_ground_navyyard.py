"""The corrected river edge at the Navy Yard: basin, boardwalk and footbridges in the committed ground tiles."""
import re,sys,unittest
from pathlib import Path
R=Path(__file__).resolve().parents[1]; sys.path.insert(0,str(R/"pipeline"))
try: import numpy as np,shapely,mapbox_earcut,dcb,ground_navyyard as g # noqa: F401
except ImportError as e: raise unittest.SkipTest(str(e))
def mesh(k,pre=""):
    m,b=dcb.read(R/f"public/data/ground/{k}.bin"); M=g.Mesh(m,{n:b[pre+n] for n in("pos","nrm","col","idx")}); M.tree(); return M
class NavyYard(unittest.TestCase):
    @classmethod
    def setUpClass(c): c.w=mesh("11_7"); c.n=mesh("11_6"); c.d=mesh("11_7","d"); c.t=mesh("10_7"); c.e=mesh("10_7","d")
    def test_basin_is_level_water_below_its_rim(s):
        P=np.array([(2876,1794),(2880,1800),(2885,1815)],float); s.assertTrue(np.allclose(s.w.at(P),.92,atol=.01)); s.assertGreater(s.n.at(np.array([(2877.,1772.)]))[0],3.5)
    def test_boardwalk_stays_above_the_river(s):
        P=np.array([(x,1842) for x in range(3000,3060,5)],float); y=s.w.at(P); s.assertFalse(np.isnan(y).any()); s.assertTrue((y>g.WATER+.8).all())
    def test_footbridge_deck_has_no_holes_and_no_steps(s):
        y=s.d.at(np.array([(x,1826.8) for x in np.arange(2857.5,2920,.5)])); s.assertFalse(np.isnan(y).any()); s.assertLess(np.abs(np.diff(y)).max(),.1)
        s.assertGreater(y.min(),s.w.at(np.array([(2880.,1826.8)]))[0]+2)
    def test_riverwalk_meets_the_bank_without_a_step(s):
        a=s.t.at(np.array([(2648.,1935.5)]))[0]; b=s.e.at(np.array([(2649.2,1934.9)]))[0]; s.assertLess(abs(a-b),.12)
        L=shapely.LineString([p[:2] for p in g.RIVER]); P=np.array([L.interpolate(d).coords[0] for d in np.arange(.5,L.length,1)]); y=np.fmax(s.e.at(P),s.d.at(P)); s.assertFalse(np.isnan(y).any())
    def test_bicycle_lanes_lie_on_the_footbridges(s):
        m,b=dcb.read(R/"public/data/roads.bin"); y,hit=g.lanes(b,m["scale"]); s.assertGreater(hit.sum(),50); s.assertTrue((y==b["y"]).all())
    def test_bridge_numbers_match_the_models(s):
        t=(R/"landmarks/ny_riverwalk.mjs").read_text(); q=[tuple(map(float,v.split(","))) for v in re.findall(r"\[([\d., ]+)\]",t[t.index("const BANK"):t.index("export function")])]; s.assertEqual(q,[tuple(map(float,p)) for p in g.RIVER])
if __name__=="__main__": unittest.main()
