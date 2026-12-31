"""The corrections of pipeline/fix_ground.py are in the files the game loads."""
import sys,unittest
from pathlib import Path
import numpy as np,shapely
from shapely.geometry import Polygon
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/"pipeline"))
import dcb,fix_ground as g,fix_south as f
from PIL import Image

def faces(m,b,d=""): P=b[d+"pos"].astype(float); I=b[d+"idx"].reshape(-1,3).astype(int); return P[I][:,:,:3]/f.Q+[m["x"],0,m["z"]],b[d+"pos"][I[:,0],3]&63
class FixGround(unittest.TestCase):
    def test_new_ground_is_whole_and_has_no_court(self):
        for S in(g.SITES,g.UNDER):
            for name,all_ in S.items():
                parts=[q for q in all_ if q[0]!="lines"]; R=shapely.unary_union([Polygon(c) for _,_,c in parts]); seen=0
                for t in f.tiles_of(R):
                    m,b=dcb.read(f.OUT/f"ground/{t[0]}_{t[1]}.bin"); self.assertIn(name,m["fixed"]); T,w=faces(m,b); A=T[:,:,[0,2]]; s=np.abs((A[:,1,0]-A[:,0,0])*(A[:,2,1]-A[:,0,1])-(A[:,1,1]-A[:,0,1])*(A[:,2,0]-A[:,0,0]))/2; k=shapely.contains_xy(R,*A.mean(1).T)&(s>5e-4); seen+=s[k].sum(); self.assertLessEqual(set(w[k].tolist()),{f.MAT[q[0]] for q in parts},name)
                    if S is g.SITES and "midx" in b: M=faces(m,b,"m"); lines=shapely.unary_union([Polygon(c) for _,_,c in all_]).buffer(-.2); self.assertFalse((shapely.contains_xy(lines,*M[0][:,:,[0,2]].mean(1).T)&(M[1]==31)).any(),name)
                self.assertAlmostEqual(seen/R.area,1,delta=.004,msg=name)
    def test_michigan_avenue_is_level_and_free(self):
        m,b=dcb.read(f.OUT/"ground/5_-17.bin"); T,w=faces(m,b,"d"); n=b["dnrm"][b["didx"].reshape(-1,3)[:,0].astype(int),1]; R=g.road().buffer(-.5); c=T.mean(1); k=(n>100)&shapely.contains_xy(R,c[:,0],c[:,2]); self.assertGreater(k.sum(),200); self.assertLessEqual(set(w[k].tolist()),{6,14}); self.assertGreater(c[k,1].min(),52.2); self.assertLess(c[k,1].max(),54.2) # the 2018 and 2022 laser surfaces run from 52.3 to 54.0
        G,v=faces(m,b); e=G[v==28]; q=e.mean(1); q=q[shapely.contains_xy(R,q[:,0],q[:,2])]; self.assertGreater(len(q),0); self.assertGreater((g.level(q[:,0],q[:,2],0)-q[:,1]).min(),.5) # no earth comes through the road
        q=G[v==3].mean(1); self.assertFalse((shapely.contains_xy(R,q[:,0],q[:,2])&(q[:,1]>51.5)).any()) # nor a kerb across it
        for x0,z0,x1,z1,_,_ in b["wall"]: self.assertFalse(shapely.LineString([(x0,z0),(x1,z1)]).intersects(R)) # nothing stands across the road
    def test_lanes_lie_on_the_deck(self):
        m,b=dcb.read(f.OUT/"roads.bin"); po=b["po"][:,0].astype(int); k=np.repeat(np.arange(len(po)-1),np.diff(po)); x,z=(b["org"][k]+b["pts"]*m["scale"]).T; y=b["y"][:,0]/100; q=shapely.contains_xy(g.road(),x,z)&(y>50); self.assertGreater(q.sum(),10); self.assertLess(np.abs(y[q]-g.level(x[q],z[q],0)).max(),.3)
    def test_corner_map_shows_the_same(self):
        for (x,z),c in(((3225,-1510),"turf"),((3330,-1522),"asphalt"),((3193,1285),"soil"),((2925,530),"soil"),((-1240,-2780),"grass"),((3622,-1008),"asphalt"),((777,-3653),"pave")): i,j=int(x//256),int(z//256); self.assertEqual(Image.open(f.UI/f"{i}_{j}.webp").convert("RGB").getpixel((int((x-i*256)*2),int((z-j*256)*2))),f.MAP[c])

if __name__=="__main__": unittest.main()
