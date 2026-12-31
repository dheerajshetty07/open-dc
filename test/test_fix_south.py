"""The corrections of pipeline/fix_south.py are in the files the game loads."""
import sys,unittest
from pathlib import Path
import numpy as np,shapely
from shapely.geometry import Polygon
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/"pipeline"))
import dcb,fix_south as f
from PIL import Image

class FixSouth(unittest.TestCase):
    def test_canopies_are_low_and_keep_their_ids(self):
        for n in("bld/7_4","bldfar/1_1"):
            m,b=dcb.read(f.OUT/f"{n}.bin")
            for i in f.CANOPY: y=b["pos"][b["bid"][:,0]==i,1]*m["scale"]; self.assertGreater(len(y),3); self.assertAlmostEqual(y.max()-y.min(),f.ROOF,delta=.06)
    def test_ground_is_whole_and_has_no_water_or_court(self):
        for name,parts in f.SITES.items():
            R=shapely.unary_union([Polygon(c) for _,_,c in parts]); seen=0
            for t in f.tiles_of(R):
                m,b=dcb.read(f.OUT/f"ground/{t[0]}_{t[1]}.bin"); self.assertIn(name,m["fixed"]); P=b["pos"]; I=b["idx"].reshape(-1,3); self.assertLess(I.max(),len(P)); T=P[I][:,:,[0,2]]/f.Q+[m["x"],m["z"]]; k=shapely.contains_xy(R,*T.mean(1).T)&(np.abs(np.cross(np.c_[T[:,1]-T[:,0],np.zeros(len(T))],np.c_[T[:,2]-T[:,0],np.zeros(len(T))])[:,2])>1e-3)
                self.assertLessEqual(set(np.unique(P[I[k,0],3]).tolist()),{f.SOIL,f.CONCRETE}); a=T[k]; seen+=np.abs((a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,1,1]-a[:,0,1])*(a[:,2,0]-a[:,0,0])).sum()/2
            self.assertAlmostEqual(seen/R.area,1,delta=.004)
    def test_corner_map_shows_the_same(self):
        for (x,z),c in(((-836,-494),"deck"),((-965,-550),"deck"),((675,1644),"soil")): i,j=int(x//256),int(z//256); self.assertEqual(Image.open(f.UI/f"{i}_{j}.webp").convert("RGB").getpixel((int((x-i*256)*2),int((z-j*256)*2))),f.MAP[c])

if __name__=="__main__": unittest.main()
