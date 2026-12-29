"""Trees set by hand where the crown finder merged, missed or misnamed them. trees.py build calls it at its end, after metro_trees.py; a second run changes nothing.
run: .venv/bin/python pipeline/tree_fixes.py"""
import numpy as np,dcb
from config import OUT,TILE
# trunks taken out (x,z) and put in (x,z,height,crown radius,species and, where the photo shows it, trunk diameter in cm)
FIX=[ # Thompson Boat Center bridge: crowns from the 2024 LiDAR surface, trunks and bark from the 2025 orthophoto and a 2010 photo, which shows the forked one beside the railing (drawn with the elm shape; its species is not known). The two "cherries" by the creek are bare and brown in blossom week, the "ginkgo" has the white limbs of a sycamore
 dict(out=[(-1972.9,-1268.8),(-1972.1,-1297.3),(-2000.6,-1292.7),(-2032.0,-1277.0)],
  put=[(-1981.3,-1275.9,17,6.5,"elm",95),(-1982.8,-1269.8,18,6,"forest"),(-1973.6,-1271.4,24,7,"forest"),(-1974.8,-1265.3,25,7.5,"forest"),(-1972.1,-1297.3,25.4,9.5,"plane"),(-2000.6,-1292.7,8.4,3.6,"forest"),(-2032.0,-1277.0,9.4,4.6,"forest"),(-1998.7,-1253.4,15,4.8,"forest"),(-1992.5,-1248.2,23,6,"forest"),(-1985.9,-1243.3,20.5,7,"forest")])]
def main():
    from trees_build import girth
    p=OUT/"trees/trees.bin"; m,b=dcb.read(p); x=b["pos"][:,0]*.125+m["x0"]; z=b["pos"][:,1]*.125+m["z0"]; bad=np.zeros(len(x),bool); new=[]
    for f in FIX:
        for a,c in f["out"]: bad|=np.hypot(x-a,z-c)<.6
        for a,c,h,r,s,*t in f["put"]: bad|=np.hypot(x-a,z-c)<.6; k=m["species"].index(s); new.append((a,c,h,r,t[0] if t else float(girth(np.array([k]),np.array([h]),np.array([r]))[0]),k))
    N=np.array(new); q=lambda v,s,t:np.clip(np.round(v/s),0,65535 if t=="u2" else 255).astype(t)
    pos=np.c_[q(N[:,0]-m["x0"],.125,"u2"),q(N[:,1]-m["z0"],.125,"u2")]; dim=np.c_[q(N[:,2],.2,"u1"),q(N[:,3],.1,"u1"),q(N[:,4],2,"u1"),N[:,5].astype("u1")]; ext=np.zeros((len(N),4),"u1"); ext[:,0]=(N[:,0]*37+N[:,1]*91).astype(int)%256 # column 0 varies the shape
    T=np.zeros((len(x),2),int)
    for i,j,a,n in m["tiles"]: T[a:a+n]=i,j
    P,D,E,T=b["pos"][~bad],b["dim"][~bad],b["ext"][~bad],T[~bad]
    for k in range(len(N)): # each goes into the run of its tile, which is sorted by crown radius; every other record stays where it is
        c=np.floor(N[k,:2]/TILE).astype(int); run=np.flatnonzero((T==c).all(1)); at=run[0]+int((D[run,1]>dim[k,1]).sum()); P,D,E,T=[np.insert(q,at,v,0) for q,v in((P,pos[k]),(D,dim[k]),(E,ext[k]),(T,c))]
    s=np.flatnonzero(np.r_[True,(T[1:]!=T[:-1]).any(1)]); e=np.r_[s[1:],len(P)]
    print(int(bad.sum()),"trees out,",len(N),"in"); m["tiles"]=[[*map(int,T[a]),int(a),int(c-a)] for a,c in zip(s,e)]; m["n"]=len(P); dcb.write(p,m,dict(pos=P,dim=D,ext=E))
if __name__=="__main__": main()
