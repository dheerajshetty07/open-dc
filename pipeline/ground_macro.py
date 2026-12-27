"""Ground step 5: macro truth from the April 2025 aerial, cars and shadows removed -> public/data/groundfar/macro.webp (4096 wide, whole map)
  R brightness ratio (128 = 1.0, x2), G dryness of turf (0 lush .. 255 bare soil), B 255 where the pixel is trusted lawn
and what the trees drop -> canopy.webp (2048 wide): R leaf fall, G cherry petals, B autumn hue (0 yellow .. 255 red-brown).
Run after ground_land.py and trees_build. """
import pickle,numpy as np
from PIL import Image
from scipy import ndimage as nd
import dcb
from config import *
from ground_prep import ras,C,H,W,log
from ground_land import ortho
D=OUT/"groundfar"; OW=4096; OH=round(OW*H/W); G=nd.gaussian_filter; f4=np.float32
def small(a): return np.asarray(Image.fromarray(a.astype(f4)).resize((OW,OH),Image.BOX))
def nconv(v,m,s,eps=.03): n=G(m,s); return G(v*m,s)/(n+1e-4),n
def macro():
    V=pickle.load(open(C/"vec.pkl","rb")); O=ortho()
    bld=ras([g for i,g in V["bld"]])>0; road=ras([g for k,g in V["road"] if not k.startswith("Unpaved") and not k.startswith("Hidden")])>0; walk=ras([g for k,g in V["sidewalk"]])>0; wat=ras([g for k,g in V["water"]+V["pool"]])>0
    pv=ras([g for k,g in pickle.load(open(C/"land.pkl","rb")) if k in("paving","apron","gravel","brick")])>0
    hard=road|walk|(pv&~bld); near=nd.binary_dilation(bld,iterations=2); grass=~(hard|near|wat); grass=nd.binary_erosion(grass); hard&=~near; log("masks")
    r,g,b=[np.asarray(O[i],f4) for i in range(3)]; lum=(r+g+b)/3; rg=r/np.maximum(g,1)
    # lawns: sunlit, not blossom, not bluish shade, not a dark twig tangle
    ok=grass&(lum>58)&(lum<200)&(b<g*.93)&(rg>.82)&(rg<1.45); loc,_=nconv(lum,ok.astype(f4),9); ok&=(lum>loc*.74)&(lum<loc*1.42); log("lawn valid",float(ok.mean()),float(grass.mean())); mean=float(np.median(lum[ok])); print("lawn lum",mean,"r/g pct",np.percentile(rg[ok][::50],[5,25,50,75,95]))
    var=G(np.where(ok,(lum-loc)**2,0).astype(f4),4)/(G(ok.astype(f4),4)+1e-3); tangle=np.clip((np.sqrt(var)-9)/9,0,1).astype(f4); del loc,var   # leafless crowns: trust only the broad tone below them
    w=ok.astype(f4)*(1-.93*tangle); sw=small(w); L=small(lum*w)/np.maximum(sw,1e-3); Q=small(rg*w)/np.maximum(sw,1e-3); shade=b>r*1.03; del b,tangle; log("small")
    def fillin(v,d,s=((.8,.5),(3,.25),(9,.06),(30,.004))):
        o=None; ok=d>.05; base=float(np.median(v[ok]))
        for sg,th in s[::-1]:
            m=np.where(ok,d,0).astype(f4); n=G(m,sg); a=(G(np.where(ok,v*m,0).astype(f4),sg)+2e-3*base)/(n+2e-3); o=a if o is None else o+(a-o)*np.clip(n/th,0,1)
        return o
    Lg=fillin(L,sw)/mean; Qg=fillin(Q,sw); gm=small(grass.astype(f4)); wet=gm.copy()
    # paving: brightness against its own street only, cars and paint rejected
    ok=hard&(lum>45)&(lum<235)&~shade; lo,_=nconv(lum,ok.astype(f4),7); ok&=np.abs(lum/np.maximum(lo,1)-1)<.20; 
    for _q in range(2): lo,_=nconv(lum,ok.astype(f4),25); ok&=lum>lo*.84
    lo,_=nconv(lum,ok.astype(f4),25); ratio=np.clip(lum/np.maximum(lo,1),.6,1.5); del lo; w=ok.astype(f4); sw=small(w); P=fillin(small(ratio*w)/np.maximum(sw,1e-3),sw,((1.1,.4),(4,.1),(14,.01))); hm=small(hard.astype(f4)); log("paving")
    k=np.clip(gm/(gm+hm+1e-3),0,1); k=np.where(gm+hm<.05,1,k); Lum=Lg*k+(1+(P-1)*.7)*(1-k); dry=np.clip((Qg-.93)/.30,0,1)
    o=np.dstack([np.clip(Lum*128,0,255),np.clip(dry*255,0,255),np.clip(gm*255,0,255)]).round().astype(np.uint8); Image.fromarray(o).save(D/"macro.webp",quality=88,method=5); log("macro",o.shape,(D/"macro.webp").stat().st_size); np.save(C/"macro.npy",o)
def canopy():
    m,b=dcb.read(OUT/"trees"/"trees.bin"); P=b["pos"].astype(float)/8; x=P[:,0]+m.get("x0",XMIN); z=P[:,1]+m.get("z0",ZMIN); d=b["dim"]; w=2048; h=round(w*H/W); s=w/W; A=np.zeros((h,w,3),f4); hue=np.zeros((h,w),f4)
    # species order of trees_build.SP: share of leaves dropped, hue
    drop=[.8,.9,.8,1,.45,.9,1,.9,.4,.55,.15,.05,.12,.8,.5,1,.6]; hu=[.25,.8,.55,.75,.12,0,.45,.15,.7,.7,.4,.5,.6,.6,.35,.5,.75]
    for i in range(len(x)):
        r=d[i,1]/10*1.12+.8; sp=min(int(d[i,3]),16); cx,cz,R=(x[i]-XMIN)*s,(z[i]-ZMIN)*s,r*s; a0,a1,b0,b1=max(0,int(cx-R)-1),min(w,int(cx+R)+2),max(0,int(cz-R)-1),min(h,int(cz+R)+2)
        if a1<=a0 or b1<=b0: continue
        yy,xx=np.mgrid[b0:b1,a0:a1]; q=np.clip(1.25-np.hypot(xx+.5-cx,yy+.5-cz)/max(R,.6)*.95,0,1)*min(1,(d[i,0]/5)/7)
        A[b0:b1,a0:a1,0]+=q*drop[sp]*.7; hue[b0:b1,a0:a1]+=q*drop[sp]*.7*hu[sp]
        if sp==9: A[b0:b1,a0:a1,1]+=q*.8
    A[...,2]=np.where(A[...,0]>.01,hue/np.maximum(A[...,0],.01),.4); f=G(A[...,0],1.6); A[...,0]=np.maximum(A[...,0],f)*.75+.25*G(f,4); A[...,1]=np.maximum(A[...,1],G(A[...,1],2)); A[...,2]=G(A[...,2],1)
    Image.fromarray((np.clip(A,0,1)*255).astype(np.uint8)).save(D/"canopy.webp",quality=86,method=5); log("canopy",(D/"canopy.webp").stat().st_size,m.keys())
if __name__=="__main__":
    import sys
    if "canopy" not in sys.argv: macro()
    canopy()
