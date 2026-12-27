"""Ground step 2: classify land that no planimetric layer describes from the 2025 leaf-off ortho -> raw/cache/ground/land.pkl [(kind, polygon)]
plus ortho statistics per road / sidewalk polygon -> stats.pkl"""
import pickle,sys,numpy as np,shapely,rasterio
from rasterio.features import shapes
from scipy import ndimage as nd
from shapely.strtree import STRtree
from config import *
from ground_prep import ras,C,H,W,AF,log
def ortho():
    p=C/"ortho1.npy"
    if not p.exists():
        O=np.empty((3,H,W),np.uint8)
        with rasterio.open(RAW/"ras/ortho.tif") as d:
            for r in range(0,H,512): w=min(512,H-r); O[:,r:r+w]=d.read(window=((2*r,2*(r+w)),(0,2*W))).reshape(3,w,2,W,2).mean((2,4))
        np.save(p,O)
    return np.load(p,mmap_mode="r")
if __name__=="__main__":
    V=pickle.load(open(C/"vec.pkl","rb")); O=ortho(); f=O.astype(np.float32); l=f.sum(0)+1; r,g=f[0]/l,f[1]/l; lum=l/3; del f,l
    bld=ras([g for i,g in V["bld"]])>0; known=bld|(ras([g for k,g in V["road"]])>0)|(ras([g for k,g in V["sidewalk"]])>0)|(ras([g for k,g in V["water"]])>0)
    log("load")
    lit=(lum>62)&~nd.binary_dilation(bld,iterations=1)
    G=nd.gaussian_filter
    cl=dict(paving=(lum>132)&(r<.352)&(g<.345)|(lum>175)&(r<.36),gravel=(lum>165)&(r>=.355)&(g>.334),brick=(g<.322)&(r>.35)&(lum>75)&(lum<175))
    n=G(lit.astype(np.float32),1.6)+.02; sc={k:G((v&lit).astype(np.float32),1.6)/n for k,v in cl.items()}; log("scores")
    K=np.zeros((H,W),np.uint8); names=["grass","paving","gravel","brick"]
    for i,k in enumerate(names[1:],1): K[(sc[k]>.55)]=i
    natl=ras([g.buffer(-4) for k,g in V["natpark"]])>0; K[natl&(K==1)&(sc["paving"]<.8)]=0   # parks: only clear paving
    dn=(G(known.astype(np.float32),9)>.72)&~natl&~((g>.336)&(g>r)&lit); K[dn&(K==0)]=1   # leftovers between buildings in dense blocks are paved
    # evidence of living grass or beds, tolerant of shade; then: bare leftovers in built-up blocks and the strip between a wall and the walk are paved, never lawn
    green=G((((g>.343)&(g>r-.004))|((g>.335)&(g>r+.012))).astype(np.float32),1.5); bd=G(bld.astype(np.float32),14); dn2=(G(known.astype(np.float32),9)>.60)&(bd>.24)&~natl&(green<.30); K[dn2&(K==0)]=1
    del bd,dn2; near_b=nd.distance_transform_edt(~bld)<=2.6; hard=(ras([g for k,g in V["road"]])>0)|(ras([g for k,g in V["sidewalk"]])>0); near_w=nd.distance_transform_edt(~hard)<=3.2
    ap=near_b&near_w&~known&~natl&(green<.42)
    gap=nd.binary_closing(bld|hard,iterations=1)&~known&~natl; ap|=gap&(green<.6)   # one-metre slots between footprint and pavement
    lw=(K==0)&~known&~natl; lab,k=nd.label(lw); sz=np.bincount(lab.ravel(),minlength=k+1); co=np.bincount(lab.ravel(),weights=nd.binary_erosion(lw,iterations=1,structure=np.ones((3,3))).ravel(),minlength=k+1); ap|=lw&(sz[lab]<70)&(co[lab]<1)&(lab>0); 
    # pockets under 260 m2 shut in by walls and walks on four fifths of their rim, with no living green to be seen: brown twigs and shade, not turf
    hb=bld|hard; e0=np.zeros((H,W),np.uint8); e1=np.zeros((H,W),np.uint8)
    for ax,d in((0,1),(0,-1),(1,1),(1,-1)): n_=np.roll(lw,d,ax); e0+=~n_; e1+=(~n_)&np.roll(hb,d,ax); del n_
    q0=np.bincount(lab.ravel(),weights=e0.ravel(),minlength=k+1); q1=np.bincount(lab.ravel(),weights=e1.ravel(),minlength=k+1); gr=np.bincount(lab.ravel(),weights=green.ravel(),minlength=k+1)/np.maximum(sz,1); ok=(sz<260)&(q1>.8*q0)&(gr<.22); ok[0]=False; ap|=ok[lab]; del hb,e0,e1
    del lw,lab,sz,co   # ribbons under two metres wide between pavings: canopy green in the photo, brick or concrete in the street
    ap=nd.binary_dilation(ap,iterations=2)&(ap|bld|hard); K[ap&~bld&~hard]=0; ap|=bld&nd.binary_dilation(hard,iterations=2)&~natl; log("apron",int(ap.sum())); del near_b,near_w,hard,gap,green
    K[known]=0
    for i in (1,2,3): # drop specks, fill pin holes
        m=nd.binary_opening(nd.binary_closing(K==i,iterations=2)&~known,iterations=1); lab,k=nd.label(m)
        if k: sz=np.bincount(lab.ravel()); m&=sz[lab]>14
        K[K==i]=0; K[m]=i
    m=(K==1)|(K==2); lab,k=nd.label(m); sz=np.bincount(lab.ravel(),minlength=k+1); hd=nd.binary_dilation(known,iterations=2); tc=np.bincount(lab.ravel(),weights=hd.ravel(),minlength=k+1); K[m&(sz[lab]<110)&(tc[lab]<6)]=0; del m,lab,hd   # lone pale blots inside lawns are bleached grass or roofs of small things, not slabs
    out=[]
    gc=g.copy()
    from ground_pave import outline
    for i in(1,2,3): # smooth outlines that run on under the walks and buildings beside them, so no ragged seam shows
        out+=[(names[i],p) for p in outline(K==i,XMIN,ZMIN,~known,1.,.9,.35) if p.area>10]
    lab,k=nd.label(ap); sz=np.bincount(lab.ravel()); ap&=sz[lab]>4
    out+=[("apron",p) for p in outline(ap,XMIN,ZMIN,None,1.,.6,.35) if p.area>2]
    del ap,lab
    log("land",len(out)); pickle.dump(out,open(C/"land.pkl","wb"))
    # per-polygon colour: median of sunlit pixels -> (lum,r,g,share brick)
    st={}
    for nm in ["road","sidewalk"]:
        gs=[g for k,g in V[nm]]; ids=np.zeros((H,W),np.int32); rasterio.features.rasterize([(g,i+1) for i,g in enumerate(gs)],out=ids,transform=AF)
        sel=(ids>0)&(lum>66); i=ids[sel]; a=np.zeros((len(gs)+1,4),np.float32); cnt=np.bincount(i,minlength=len(gs)+1)
        o=np.argsort(i,kind="stable"); i=i[o]; st_=np.searchsorted(i,np.arange(len(gs)+2)); L=lum[sel][o]; R=r[sel][o]; Gg=gc[sel][o]
        for q in range(1,len(gs)+1):
            s,e=st_[q],st_[q+1]
            if e-s>3: a[q]=(np.median(L[s:e]),np.median(R[s:e]),np.median(Gg[s:e]),e-s)
        st[nm]=a[1:]
        log(nm)
    pickle.dump(st,open(C/"stats.pkl","wb"))
