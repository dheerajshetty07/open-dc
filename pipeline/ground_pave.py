"""Ground step 2b: what every walk, plaza, alley and drive is paved with -> raw/cache/ground/pave.pkl (read by ground.py). Run after ground_prep.py and ground_land.py.
Evidence, strongest first: 2025 aerial colour at 0.5 m (brick against concrete, trained on the city's own inventory over 90 ha: median log odds +1.4 on brick, -1.5 on concrete in sunlight),
the DDOT sidewalk inventory (raw/pave/walk.json: PRIMARYMATERIAL, SECONDARYMATERIAL, CURBMATERIAL, GUTTERMATERIAL per block side) where walls or trees shade the walk, roadway blocks, OSM surface tags.
Alleys: DDOT alley condition index 2018 (raw/pave/alley2018.json). Fetch: pipeline/ground_pave.py -fetch
Inside a walk materials may only change parallel to the kerb (tree strip of brick, walk of concrete) or in patches of 25 m2 and more, so no ragged seams.
pave.pkl = dict(walk=[(key,[(polygon,key)])] per sidewalk polygon, road=[key or None] per road polygon, land=[(key,polygon)], kerb=[(line,kerb,gutter)])"""
import json,pickle,sys,time,numpy as np,shapely,rasterio,contourpy,warnings
from rasterio.features import rasterize
from rasterio.transform import Affine
from scipy import ndimage as nd
from shapely.strtree import STRtree
from shapely.geometry import Polygon,box
from config import *
from ground_prep import C,esri,log
warnings.filterwarnings("ignore")
D=RAW/"pave"; W2,H2=2*(XMAX-XMIN),2*(ZMAX-ZMIN); AF2=Affine(.5,0,XMIN,0,.5,ZMIN); G=nd.gaussian_filter; f4=np.float32
def fetch():
    import urllib.request,urllib.parse
    for path,out,fl in (("DDOT/DdotAssets/MapServer/11","walk","SWSID,TREEBOXWIDTH,PAVEDWIDTH,PRIMARYMATERIAL,SECONDARYMATERIAL,CURBMATERIAL,GUTTERMATERIAL"),("DDOT/AlleyConditionIndex/MapServer/0","alley2018","*")):
        o=[]
        while 1:
            q=dict(where="1=1",geometry=f"{E0},{N0},{E1},{N1}",geometryType="esriGeometryEnvelope",inSR=26985,outSR=26985,outFields=fl,f="json",resultOffset=len(o),resultRecordCount=1000,geometryPrecision=2)
            d=json.load(urllib.request.urlopen(urllib.request.Request("https://maps2.dcgis.dc.gov/dcgis/rest/services/"+path+"/query?"+urllib.parse.urlencode(q),headers={"User-Agent":"city-model-builder/1.0"}),timeout=120)); fs=d.get("features",[]); o+=[dict(a=f["attributes"],g=f.get("geometry")) for f in fs]; time.sleep(.6)
            if not fs or not d.get("exceededTransferLimit"): break
        D.mkdir(exist_ok=True); json.dump(dict(features=o),open(D/f"{out}.json","w")); print(out,len(o))
def bins(a): l=a.sum(0)+1; return np.clip((np.log2(l/3+1)-4)*6,0,23).astype(int),np.clip((a[0]/l-.24)/.0055,0,39).astype(int),np.clip((a[1]/l-.26)/.0035,0,39).astype(int),l/3
def odds(V,inv):
    """log odds of brick for every half-metre pixel (int8, 1/32) and where the sun reaches the ground"""
    lab=np.zeros((H2,W2),np.uint8); L=[(q,2 if a["PRIMARYMATERIAL"]==2 else 1) for a,g in inv if a["PRIMARYMATERIAL"] in(1,2) and a["SECONDARYMATERIAL"] is None and not (q:=g.buffer(-.6)).is_empty]; rasterize(L,out=lab,transform=AF2)
    wk=np.zeros((H2,W2),np.uint8); rasterize([(g,1) for k,g in V["sidewalk"] if k=="Sidewalk"],out=wk,transform=AF2); lab*=wk; del wk; hist=np.zeros((3,24,40,40)); R=np.zeros((H2,W2),np.int8); S=np.zeros((H2,W2),bool); T=np.zeros((H2,W2),bool)
    with rasterio.open(RAW/"ras/ortho.tif") as d:
        rd=lambda r:d.read([1,2,3],window=((r,min(H2,r+1024)),(0,W2))).astype(f4)
        for r in range(0,H2,1024): a=rd(r); m=lab[r:r+1024]; s=m>0; i,u,v,_=bins(a[:,s]); np.add.at(hist,(m[s],i,u,v),1)
        for k in(1,2): hist[k]=nd.gaussian_filter(hist[k],(.8,1,1)); hist[k]/=hist[k].sum()
        llr=np.log((hist[2]+2e-7)/(hist[1]+2e-7))
        for r in range(0,H2,1024): a=rd(r); i,u,v,l=bins(a); R[r:r+1024]=np.clip(llr[i,u,v]*32,-127,127); S[r:r+1024]=l>78; T[r:r+1024]=(u*.0055+.24>.360)&(v*.0035+.26>.3325)&(l>112)
    return R,S,T
def outline(m,x0,z0,known=None,st=.5,sg=1.3,tol=.3):
    """smooth polygons of a half-metre mask; known = where the mask means something (elsewhere the nearest value is used, so the line does not bend at the edge)"""
    m=np.pad(m,4); 
    if known is not None and known.any(): k=np.pad(known,4); i=nd.distance_transform_edt(~k,return_distances=False,return_indices=True); m=m[tuple(i)]; m&=nd.binary_dilation(k,iterations=3)
    f=G(m.astype(f4),sg); out=[]
    P,O=contourpy.contour_generator(x=x0+(np.arange(m.shape[1])-3.5)*st,y=z0+(np.arange(m.shape[0])-3.5)*st,z=f,fill_type="OuterOffset").filled(.5,9.)
    for p,o in zip(P,O):
        r=[p[a:b] for a,b in zip(o[:-1],o[1:])]
        if len(r[0])>3:
            g=shapely.make_valid(Polygon(r[0],[q for q in r[1:] if len(q)>3 and abs(Polygon(q).area)>2.])).simplify(tol).buffer(0); out+=[q for q in shapely.get_parts(g) if q.geom_type=="Polygon" and q.area>1.5]
    return out
def bands(x,ln,c=1.3):
    """two-state path over kerb distance; x = summed odds per half-metre ring, ln = pixels in a full ring"""
    c*=ln; s=np.array([-x[0],x[0]]); B=[]
    for v in x[1:]:
        j=np.array([s[1]-c>s[0],s[1]>=s[0]-c]); B.append(j); s=np.array([max(s[0],s[1]-c)-v,max(s[1],s[0]-c)+v])
    k=int(s[1]>s[0]); o=[k]
    for j in B[::-1]: k=int(j[k]); o.append(k)
    return np.array(o[::-1],bool)
def flat(g):
    """polygons only, valid"""
    g=g if g.is_valid and g.geom_type in("Polygon","MultiPolygon") else shapely.make_valid(g)
    return g if g.geom_type in("Polygon","MultiPolygon") else shapely.unary_union([q for q in shapely.get_parts(shapely.get_parts(g)) if q.geom_type=="Polygon"]) if not g.is_empty else Polygon()
cut=lambda a,b:flat(shapely.intersection(flat(a),flat(b),grid_size=1/64))
class Pave:
    def __init__(s):
        s.V=pickle.load(open(C/"vec.pkl","rb")); s.V["sidewalk"]=[(k,flat(g)) for k,g in s.V["sidewalk"]]; s.inv=[(f["a"],g) for f in json.load(open(D/"walk.json"))["features"] if f["g"] and (g:=esri(f["g"])) is not None]; s.it=STRtree([g for a,g in s.inv]); log("inputs",len(s.inv))
        s.R,s.S,s.T=odds(s.V,s.inv); s.O=np.load(C/"ortho1.npy",mmap_mode="r"); log("odds")
        s.rd=[g for k,g in s.V["road"] if k in("Road","Intersection","Parking lot")]; s.rt=STRtree(s.rd); sb=s.V["subblock"]; s.st=STRtree([g for a,g in sb])
        su=[(t["surface"],l) for t,l in s.V["hw"] if t.get("surface") and t.get("highway") in("footway","path","pedestrian","steps","cycleway","living_street","service")]; s.su=su; s.sut=STRtree([l for _,l in su])
    def win(s,g,m=0):
        x0,z0,x1,z1=g.bounds; c0=max(0,int((x0-XMIN)*2)-m); r0=max(0,int((z0-ZMIN)*2)-m); return r0,min(H2,int((z1-ZMIN)*2)+2+m),c0,min(W2,int((x1-XMIN)*2)+2+m)
    def mask(s,gs,w): r0,r1,c0,c1=w; o=np.zeros((r1-r0,c1-c0),np.int32); gs=[(g,v) for g,v in gs if not g.is_empty]; return rasterize(gs,out=o,transform=Affine(.5,0,XMIN+c0*.5,0,.5,ZMIN+r0*.5)) if gs else o
    def osm(s,g):
        """share of brick / stone slab / gravel tags among the mapped paths inside g"""
        t={}
        for i in s.sut.query(g,predicate="intersects"): l=s.su[i][1].intersection(g).length; t[s.su[i][0]]=t.get(s.su[i][0],0)+l
        n=sum(t.values()); q=lambda *k:sum(t.get(i,0) for i in k)/n if n>4 else 0.
        return q("brick","bricks"),q("paving_stones","sett"),q("gravel","fine_gravel","compacted","pebblestone"),q("asphalt")
    def tone(s,g,key=None):
        """median sunlit colour (lum,r,g,n) from the 1 m aerial"""
        x0,z0,x1,z1=g.bounds; c0,c1,r0,r1=max(0,int(x0-XMIN)),min(W2//2,int(x1-XMIN)+1),max(0,int(z0-ZMIN)),min(H2//2,int(z1-ZMIN)+1)
        if c1<=c0 or r1<=r0: return 0,0,0,0
        m=rasterize([(g,1)],out_shape=(r1-r0,c1-c0),transform=Affine(1,0,XMIN+c0,0,1,ZMIN+r0))>0; a=np.asarray(s.O[:,r0:r1,c0:c1]).astype(f4)[:,m]; l=a.sum(0)+1; k=l>300; return (float(np.median(l[k])/3),float(np.median(a[0][k]/l[k])),float(np.median(a[1][k]/l[k])),int(k.sum())) if k.sum()>5 else (0,0,0,0)
    def light(s,g,n0=12):
        """which kind of pale paving"""
        L,r,gg,n=s.tone(g); b,ps,gr,asp=s.osm(g)
        if n<n0: return "slab" if ps>.6 else "con"
        if L<108 and asp>.6: return "asphalt"
        if r>.366 and gg>.334 and L>120: return "tan"
        if r>.354 and gg>.333: return "warm"
        return "slab" if ps>.6 and g.area/max(g.length,1)>2.2 else "con"
    def odds_of(s,g):
        """mean log odds (sun, shade) and pixel counts of a polygon"""
        w=s.win(g); m=s.mask([(g,1)],w)>0; r0,r1,c0,c1=w; R=s.R[r0:r1,c0:c1][m]/32.; S=s.S[r0:r1,c0:c1][m]; return (R[S].mean() if S.any() else 0.),(R[~S].mean() if (~S).any() else 0.),int(S.sum()),int((~S).sum())
    def walk(s,g):
        """-> key of the whole walk, [(polygon,key)] where it differs"""
        w=s.win(g,24); r0,r1,c0,c1=w; M=s.mask([(g,1)],w)>0
        if M.sum()<8:
            j=s.it.query(g,predicate="intersects"); return ("brick" if len(j) and s.inv[j[0]][0]["PRIMARYMATERIAL"]==2 else "con"),[]
        ci=s.it.query(g,predicate="intersects"); ci=[i for i in ci if cut(s.inv[i][1],g).area>1.5]; I=s.mask([(s.inv[i][1],k+1) for k,i in enumerate(ci)],w); I[~M]=0
        near=(I==0)&M
        if near.any() and len(ci): e,ix=nd.distance_transform_edt(I==0,return_indices=True); I=np.where(near&(e<16),I[tuple(ix)],I)
        rn=[s.rd[i] for i in s.rt.query(box(*g.bounds).buffer(12),predicate="intersects")]; X=s.mask([(q,1) for q in rn],w)>0; dk=nd.distance_transform_edt(~X)*.5 if X.any() else np.full(M.shape,99.)
        R=s.R[r0:r1,c0:c1]/32.; S=s.S[r0:r1,c0:c1]; Q=np.where(S,R,(R-.1)*.35)*M; Lb=np.zeros(M.shape,bool)
        for c in np.unique(I[M]):
            m=(I==c)&M; n=m.sum(); a=s.inv[ci[c-1]][0] if c else {}; p,q=a.get("PRIMARYMATERIAL"),a.get("SECONDARYMATERIAL")
            if c: pr=1. if p==2 else -1. if p in(1,3) else 0.
            else:
                rp=g.representative_point(); i=s.st.query_nearest(rp,max_distance=30,all_matches=False); v="" if not len(i) else str(s.V["subblock"][i[0]][0].get("SIDEWALK_IB_PAVTYPE"))+str(s.V["subblock"][i[0]][0].get("SIDEWALK_OB_PAVTYPE")); pr=(v.count("Brick")-v.count("JPCP"))*.35
            if q and q!=p: pr*=.45
            if not c: pr+=s.osm(g)[0]-(.35 if S[m].mean()<.35 else .1)   # no inventory and hardly any sun: brick needs more than a guess
            E=float(Q[m].sum())+pr*min(n,240)*.55; d=dk[m]; wide=np.percentile(d,95)
            if wide>2.2 and wide<30 and n>80:
                k=np.minimum((d*2).astype(int),70); cn=np.bincount(k); x=np.bincount(k,weights=Q[m]+pr*.45); lo=int(np.argmax(cn>0)); x=x[lo:]; ln=np.percentile(cn[lo:][cn[lo:]>0],75); o=bands(x,ln,1.3 if c else 2.8)
                t=np.zeros(71,bool); t[lo:lo+len(o)]=o; Lb[m]=t[k]
            else: Lb[m]=E>0
        # patches where the photo clearly shows the other material
        ws=np.where(S,1.,.3)*M; F=G(R*ws*(S*.8+.2),2.)/(G(ws,2.)+.05); lit=G((S&M).astype(f4),2.)/(G(M.astype(f4),2.)+.02)
        for v in(True,False):
            m=M&(Lb!=v)&((F>.45) if v else (F<-.45))&(lit>.45); m=nd.binary_opening(nd.binary_closing(m,iterations=2)&M,iterations=2)
            lab,k=nd.label(m)
            if k: sz=np.bincount(lab.ravel()); m&=sz[lab]>160; Lb[m]=v
        # drop specks and ribbons under a metre
        for v in(True,False):
            m=(Lb==v)&M; o=nd.binary_opening(m,iterations=1,structure=np.ones((3,3))); lab,k=nd.label(o); sz=np.bincount(lab.ravel(),minlength=k+1); o&=sz[lab]>60; o=nd.binary_dilation(o,iterations=2)&m; Lb[m&~o]=not v
        nb=int((Lb&M).sum()); na=int(M.sum()); dom=nb*2>na; mm=M&(Lb!=dom); out=[]
        x0,z0=XMIN+c0*.5,ZMIN+r0*.5
        if mm.any(): out=[(q,"brick" if not dom else None) for q in outline(mm,x0,z0,M)]
        # pale kinds, one per block side
        rest=g if dom is False and not out else None; key="brick" if dom else s.light(g if not out else shapely.difference(g,shapely.unary_union([flat(q) for q,_ in out]),grid_size=1/64))
        out=[(q,k or s.light(cut(q,g))) for q,k in out]
        if not dom and g.area>900: # nets of park walks: exposed aggregate and plain concrete, in pieces of 120 m2 and more
            m0=M&~Lb; ws=(S&m0).astype(f4); t=G(s.T[r0:r1,c0:c1]*ws,5.)/(G(ws,5.)+.02); en=G(ws,5.)/(G(m0.astype(f4),5.)+.02)>.25; tan=key=="tan"; mm=m0&en&((t<.35) if tan else (t>.6)); mm=nd.binary_closing(mm,iterations=6)&m0; lab,k=nd.label(mm); sz=np.bincount(lab.ravel(),minlength=k+1); mm&=sz[lab]>480
            if mm.any(): out=out+[(q,"con" if tan else "tan") for q in outline(mm,x0,z0,m0)]   # brick first: the earlier piece wins
        # asphalt paths and cycle tracks that the survey files as sidewalk: mapped as asphalt and dark in the photo
        if key!="asphalt":
            for i in s.sut.query(g,predicate="intersects"):
                su,l=s.su[i]
                if su!="asphalt" or l.intersection(g).length<9: continue
                q=cut(l.buffer(2.2,cap_style="flat"),g); L,r,gg,n=s.tone(q)
                if n>12 and 68<L<122 and r<.349: out.append((q,"asphalt"))
        return key,out
    def yard(s,g):
        """paving outside the surveyed walks -> [(key,polygon)]; brick courts split off when they are 40 m2 or more"""
        a,b,n,m=s.odds_of(g); e=a*min(n,300)+(b-.1)*.35*min(m,300)
        if g.area<150 or n<200: return [("brick" if e>12 and (a>.3 or n<20) else s.light(g),g)]
        w=s.win(g,6); r0,r1,c0,c1=w; M=s.mask([(g,1)],w)>0; R=s.R[r0:r1,c0:c1]/32.; S=s.S[r0:r1,c0:c1]; ws=np.where(S,1.,.25)*M; F=G(np.where(S,R,(R-.1)*.5)*ws,2.5)/(G(ws,2.5)+.03); dom=e>0; mm=M&((F>0)!=dom)
        mm=nd.binary_opening(nd.binary_closing(mm,iterations=2)&M,iterations=2); lab,k=nd.label(mm); sz=np.bincount(lab.ravel(),minlength=k+1); mm&=sz[lab]>160
        o=outline(mm,XMIN+c0*.5,ZMIN+r0*.5,M) if mm.any() else []; o=[q for q in (cut(q,g) for q in o) if q.area>20]
        if not o: return [("brick" if dom else s.light(g),g)]
        r=flat(shapely.difference(g,shapely.unary_union(o),grid_size=1/64)); return [("brick" if dom else s.light(r),r)]+[("brick" if not dom else s.light(q),q) for q in o]
SETT=("cobble",(116,110,100)); TAWNY=("exposed",(158,126,102)) # Pennsylvania Avenue before the White House: closed to cars, laid in light brown since 2004
NAVY=("paver",(112,86,76))
def places(P):
    """streets and named places that are not asphalt: (polygon, key or (material,tint,height kind,tag), priority)"""
    V=P.V; o=[]; rd=[(k,flat(g)) for k,g in V["road"] if k in("Road","Alley","Paved drive")]; T=STRtree([g for k,g in rd]); n={}
    # setts and brick carriageways as mapped in OSM: O and P Streets NW between Wisconsin Avenue and 35th Street (granite setts relaid round the streetcar rails in 2012), 34th and 35th Streets below Prospect, 7th Street SE at Eastern Market, courts and mews
    for t,l in V["hw"]:
        su=t.get("surface"); h=t.get("highway")
        if su not in("sett","cobblestone","unhewn_cobblestone","brick","bricks") or h not in("residential","tertiary","unclassified","service","living_street") or t.get("tunnel") or l.length<4: continue
        z=l.buffer(9 if h in("residential","tertiary","unclassified") else 4.5,cap_style="flat"); g=[cut(rd[i][1],z) for i in T.query(z,predicate="intersects")]; g=[q for q in g if q.area>2]
        if g:
            g=flat(shapely.unary_union(g,grid_size=1/64)); br=su in("brick","bricks"); w=g.area/max(l.length,1)
            if w<22: o.append((g,(*(("paver",(134,104,90) if h=="residential" else (112,75,64)) if br else SETT),"R","orth"),29.6)); n[su]=n.get(su,0)+1
    rails=[l for t,l in V["hw"] if t.get("name") in("O Street Northwest","P Street Northwest") and t.get("surface")=="sett"]; P.rails=[(l.offset_curve(q) if q else l,w) for l in rails for q,w in((-.72,.07),(0,.05),(.72,.07))]   # one track with its conduit slot in the middle, as in the aerial
    log("setts and brick streets",n)
    pa=box(-252,-1050,25,-1012); jm=[box(-243,-1183,-226,-1046),box(0,-1183,17,-1046)]; ends=[box(-352,-1044,-252,-1014),box(25,-1044,124,-1014)]
    # Navy Memorial and Market Square: brown brick up to the granite circle, a dull brown in the 2025 aerial
    nm=box(1008,-566,1192,-415)
    for k,g in V["sidewalk"]:
        if k=="Sidewalk" and g.intersects(nm) and (q:=cut(g,nm)).area>2: o.append((q,(*NAVY,"G","orth"),27))
    # Freedom Plaza: the raised terrace is one field of pink granite, the walks round it are brick
    for k,g in V["sidewalk"]:
        if k=="Sidewalk" and (q:=cut(g,box(307,-727,476,-685))).area>2: o.append((q,("plaza",(190,160,142),"G","orth"),27))
    for k,g in V["road"]:
        if k not in("Road","Intersection"): continue
        for z,m in [(pa,(*TAWNY,"R","orth"))]+[(q,("exposed",(136,116,101),"R","orth")) for q in jm]+[(q,("plaza",(164,162,156),"R","orth")) for q in ends]:
            q=cut(g,z)
            if q.area>1: o.append((q,m,29.5))
    return o
def land(P,W):
    """what ground_land.py found between the surveyed things. A piece the photo cannot settle (shade, twigs) carries on the walk it touches"""
    o=[]; cnt={}; wp=[(h,k) for (g,(q,sub)) in zip([g for _,g in P.V["sidewalk"]],W) if q for h,k in [(g,q)]+[(h,k) for h,k in sub]]; nw=len(wp); T=STRtree([h for h,_ in wp])
    def near(g):
        i=T.query(g.buffer(.8),predicate="intersects"); a={}
        for q in i: l=cut(wp[q][0],g.buffer(.8)).area*(1. if wp[q][0].area<g.area*50 else .8); a[wp[q][1]]=a.get(wp[q][1],0)+l
        return max(a,key=a.get) if a else None
    for k,g in pickle.load(open(C/"land.pkl","rb")):
        if k in("wbrick","wtan"): continue
        g=flat(g)
        if g.is_empty: continue
        if k=="apron": o.append((k,None,g)); continue
        if k=="gravel": y=[("gravel" if P.osm(g)[2]>.3 or g.representative_point().within(box(340,-80,1640,62)) else "tan",g)]
        elif k=="brick": y=P.yard(g) if P.odds_of(g)[0]<.3 else [("brick",g)]
        else: y=P.yard(g)
        if k!="gravel":
            for i,(q,h) in enumerate(y):
                if h.area<700:
                    a,_,n,m=P.odds_of(h)
                    v=near(h)
                    if v and (abs(a)*n/max(n+m,1)<.45 or (q=="brick" and v!="brick" and h.area<220)): y[i]=(v,h)   # lone reddish spots beside concrete are blossom, awnings and mulch
        for q,h in y: o.append((k,q,h)); cnt[q]=cnt.get(q,0)+h.area
    log("land ha",{k:round(v/1e4,1) for k,v in cnt.items()}); return o
def save(o): pickle.dump(o,open(C/"pave.pkl.tmp","wb")); (C/"pave.pkl.tmp").rename(C/"pave.pkl"); log("done")
def main():
    P=Pave(); V=P.V
    if "-land" in sys.argv: o=pickle.load(open(C/"pave.pkl","rb")); o["land"]=land(P,o["walk"]); o["place"]=places(P); o["rails"]=P.rails; save(o); return   # walks as they are, only the rest again
    o=dict(walk=[],road=[],kerb=[]); A={}
    for n,(k,g) in enumerate(V["sidewalk"]):
        r=P.walk(g) if k=="Sidewalk" and g.intersects(box(XMIN,ZMIN,XMAX,ZMAX)) else (None,[]); o["walk"].append(r)
        if r[0]:
            q=sum(cut(x,g).area for x,_ in r[1]); A[r[0]]=A.get(r[0],0)+g.area-q
            for x,y in r[1]: A[y]=A.get(y,0)+cut(x,g).area
        if n%2000==0: log("walk",n)
    log("walks ha",{k:round(v/1e4,1) for k,v in A.items()})
    al=[(f["a"]["MATERIAL"],shapely.linestrings([(p[0]-OX,OY-p[1]) for p in q])) for f in json.load(open(D/"alley2018.json"))["features"] if f.get("g") for q in f["g"]["paths"] if len(q)>1]; at=STRtree([l for _,l in al]); cnt={}
    for k,g in V["road"]:
        key=None
        if k in("Alley","Paved drive","Paved median island","Paved traffic island") and g.intersects(box(XMIN,ZMIN,XMAX,ZMAX)):
            a,b,ns,nh=P.odds_of(g); e=a*min(ns,200)+(b-.1)*.35*min(nh,200); t={}
            if k=="Alley":
                for i in at.query(g,predicate="intersects"): t[al[i][0]]=t.get(al[i][0],0)+al[i][1].intersection(g).length
                m=max(t,key=t.get) if t else None; pr={"Brick":130,"Concrete":-130,"Asphalt":-130}.get(m,0); key="brick" if e+pr>0 and (m=="Brick" or a>.5) else {"Concrete":"con","Asphalt":"asphalt"}.get(m)
            else: key="brick" if e>70 and (ns<20 or a>.55) else None
            cnt[(k,key)]=cnt.get((k,key),0)+1
        o["road"].append(key)
    log("roads",cnt)
    o["land"]=land(P,o["walk"]); o["place"]=places(P); o["rails"]=P.rails
    o["kerb"]=[(g,{2:"granite",1:"concrete"}.get(a["CURBMATERIAL"]),{2:"brick",1:"concrete"}.get(a["GUTTERMATERIAL"])) for a,g in P.inv if a["CURBMATERIAL"] in(1,2) or a["GUTTERMATERIAL"] in(1,2)]
    save(o)
if __name__=="__main__":
    if "-fetch" in sys.argv: fetch()
    main()
