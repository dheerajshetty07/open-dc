"""Synthetic facade test street in the exact bld tile format: every preset once. -> public/data/bldtest/*, bldrec_test.bin. View: ?mods=buildings&bld=test"""
import json,numpy as np,random
from config import OUT,TILE
from dcb import write
from facade_spec import P,encode
random.seed(4)
V=[];tris=[]
def quad(b,p,nrm,W,H,kind,v0=0):
    o=len(V)
    for (x,y,z),(u,v) in zip(p,[(0,v0),(W,v0),(W,H),(0,H)]): V.append((x,y,z,*nrm,b,u,v,W,H,*kind))
    tris.extend([(o,o+1,o+2),(o,o+2,o+3)])
def box(b,x0,x1,z0,z1,H,front,setb=None):
    y=10
    # south, east, north, west: left end seen from outside first
    for a,c,n in [((x0,z1),(x1,z1),(0,0,1)),((x1,z1),(x1,z0),(1,0,0)),((x1,z0),(x0,z0),(0,0,-1)),((x0,z0),(x0,z1),(-1,0,0))]:
        W=abs(a[0]-c[0])+abs(a[1]-c[1]); f=0 if n[2]==front else 1 if n[2]==-front else (0 if W>14 else 2)
        quad(b,[(a[0],y,a[1]),(c[0],y,c[1]),(c[0],y+H,c[1]),(a[0],y+H,a[1])],n,W,H,(0,f,0,0))
    quad(b,[(x0,y+H,z1),(x1,y+H,z1),(x1,y+H,z0),(x0,y+H,z0)],(0,1,0),1,1,(1,0,0,0))
names=list(P); recs=np.zeros((256*2,32),np.uint8); roof=np.zeros((512,4),np.uint8); roof[:]=(150,148,142,23)
tx,tz=0,-6; X0=tx*TILE; Z0=tz*TILE; meta={}
x=X0+4; row=0; i=1
for nm in names:
    s=P[nm]; low=s["ground"]=="rowhouse"; reps=5 if low else 1
    for r in range(reps):
        w=random.choice([5.2,5.6,6.1]) if low else {"garage":6,"church":16}.get(nm,26); d=12 if low else 24
        if x+w>X0+TILE-4: x=X0+4; row+=1
        nf={"garage":0,"church":1}.get(nm, 3 if low or "shop" in nm else 5 if "mansion" in nm or "school" in nm or "ware" in nm else 9)
        H=s.get("groundH",4)+nf*s["floor"]+s["corniceH"]; zs=Z0+20+row*52
        front=1 if row%2==0 else -1; z0,z1=(zs-d,zs) if front==1 else (zs-26,zs-26+d)
        sp=dict(s)
        if low and r: sp["wall"]=random.choice(["#8a4636","#7d3f33","#b4573f","#c9bfae","#5f7382","#d8c9a0","#6d7f6a","#e4dfd2","#a24b3a"]); 
        if low and sp["wall"] in("#c9bfae","#5f7382","#d8c9a0","#6d7f6a","#e4dfd2") : sp["wallMat"]="brick"
        recs[i]=encode(sp,i*37); meta[i]=(nm,x+w/2,front,z1 if front==1 else z0); box(i,x,x+w,z0,z1,H,front); i+=1
        x+=w+(0 if low and r<reps-1 else 3)
b0=0; quad(0,[(X0,9.95,Z0+TILE),(X0+TILE,9.95,Z0+TILE),(X0+TILE,9.95,Z0),(X0,9.95,Z0)],(0,1,0),1,1,(1,0,0,0)); roof[0]=(120,118,114,15)
a=np.array(V,float); idx=np.array(tris,np.uint16).reshape(-1)
sc=1/64
pos=np.zeros((len(a),4),np.int16); pos[:,:3]=np.round((a[:,:3]-[X0,0,Z0])/sc); nrm=np.zeros((len(a),4),np.int8); nrm[:,:3]=a[:,3:6]*127
arr=dict(pos=pos,nrm=(nrm,True),bid=a[:,6].astype(np.uint16),wuv=np.round(a[:,7:9]*64).astype(np.int16),wdim=np.round(a[:,9:11]*64).astype(np.uint16),kind=a[:,11:15].astype(np.uint8),idx=idx)
write(OUT/"bldtest"/f"{tx}_{tz}.bin",dict(x0=X0,y0=0,z0=Z0,scale=sc),arr); (OUT/"bldtest"/"index.json").write_text(json.dumps({"tiles":[f"{tx}_{tz}"]}))
write(OUT/"bldrec_test.bin",dict(n=512),dict(rec=recs.reshape(-1,4),roof=roof))
for k,v in meta.items(): print(k,v[0],round(v[1]),"front",v[2],"z",v[3],end=" | ")
