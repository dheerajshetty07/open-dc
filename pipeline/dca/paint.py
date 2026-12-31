"""runway, taxiway and road paint: adds G['paint'][(i,j)]=[(polygon,mat,rgb,'G'|'D')] to feat.pkl. Runway layout measured on the 2025 aerial (thresholds of the map, sizes to .25 m)"""
from lib import *; import pickle,collections; from shapely.geometry import Polygon,LineString,box; from shapely.ops import linemerge
G=pickle.load(open('feat.pkl','rb')); D0=pickle.load(open('shapes0.pkl','rb')); W=(31,(205,204,197)); Y=(32,(196,142,38)); out=[]; UA=shapely.union_all
DIG={'1':[(2.3,0,3.8,18.3),(1.2,15,2.3,16.6)],'2':[(0,0,6,2.4),(0,2.4,1.6,8),(0,8,6,10.2),(4.4,10.2,6,15.9),(0,15.9,6,18.3)],'3':[(0,0,6,2.4),(4.4,2.4,6,15.9),(1.6,8,4.4,10.2),(0,15.9,6,18.3)],'4':[(3.9,0,5.5,18.3),(0,5,3.9,7.2)],'5':[(0,0,6,2.4),(4.4,2.4,6,8),(0,8,6,10.2),(0,10.2,1.6,15.9),(0,15.9,6,18.3)],'9':[(4.4,0,6,18.3),(0,8,4.4,10.2),(0,10.2,1.6,15.9),(0,15.9,4.4,18.3)]}
DIG['1']=[(2.2,0,3.8,18.3)]; H4=[Polygon([(0,7.2),(3.9,18.3),(5.5,18.3),(1.6,7.2)])]
class F:
    def __init__(s,p,q): s.p=np.array(p,float); d=np.array(q,float)-s.p; s.L=np.hypot(*d); s.d=d/s.L; s.n=np.array([-s.d[1],s.d[0]])   # n = right hand of one who lands
    def P(s,c): c=np.asarray(c,float); return s.p+s.d*c[:,:1]+s.n*c[:,1:2]
    def rect(s,a0,a1,b0,b1): return Polygon(s.P([(a0,b0),(a1,b0),(a1,b1),(a0,b1)]))
    def line(s,pts,w): return LineString(s.P(pts)).buffer(w/2,cap_style='flat',join_style='mitre')
def end(f,num,tdz,off=0,k=W):
    o=[]; r=lambda a0,a1,b0,b1:o.append(f.rect(a0+off,a1+off,b0,b1)); r(0,3,-22.8,22.8)
    for i in range(6):
        for s in(1,-1): b=1.75+i*3.5; r(6.2,51.9,*sorted((s*b,s*(b+1.75))))
    w=len(num)*6+(len(num)-1)*5; x=-w/2
    for ch in num:
        for a in DIG[ch] if ch!='4' else DIG[ch]: r(64+a[1],64+a[3],x+a[0],x+a[2])
        if ch=='4': o.append(Polygon(f.P([(64+off+v,x+u) for u,v in H4[0].exterior.coords])))
        x+=11
    for s in(1,-1): r(311,356.7,*sorted((s*11,s*20.2)))
    if tdz:
        for a,n in((158.5,3),(466,2),(618,2),(771,1)):
            for i in range(n):
                for s in(1,-1): r(a,a+22.9,*sorted((s*(10.9+i*3.4),s*(12.7+i*3.4))))
    return [(g,)+k for g in o]
def chev(f,a,n,step,lo): # yellow arrows on the pad before a threshold
    o=[]
    for i in range(n):
        t=a-i*step; h=min(29,t-lo)
        if h>2: o.append((f.line([(t-h,-h),(t,0),(t-h,h)],.9),)+Y)
    return o
R19=((-304.2,3138.0),(-133.4,5319.4)); R15=((-701.0,3144.4),(258.8,4402.6)); R22=((115.9,3993.6),(-516.9,5312.9))
cross=[];pr=[]
def runway(p,q,na,nb,tdz,oa=0,ob=0):
    f,g=F(p,q),F(q,p); o=[]; o+=end(f,na,tdz,oa)+end(g,nb,tdz,ob); a=94.6+oa; L=f.L
    while a+36.6<L-94: o.append((f.rect(a,a+36.6,-.45,.45),)+W); a+=61
    for s in(1,-1): o.append((f.rect(0,L,*sorted((s*21.9,s*22.8))),)+W)
    return o,f,g
a,f19,f1=runway(*R19,'19','1',True,3,0); b,f15,f33=runway(*R15,'15','33',False,0,-3); c,f22,f4=runway(*R22,'22','4',False)
z19=f19.rect(0,f19.L,-22.8,22.8); z15=f15.rect(0,f15.L,-22.8,22.8)
b=[(g.difference(z19),m,k) for g,m,k in b]; c=[(g.difference(z19).difference(z15),m,k) for g,m,k in c]; out+=a+b+c
out+=chev(f19,0,4,15.2,-58)+chev(f1,0,5,15.2,-62)+chev(f15,0,4,30.4,-100)+chev(f33,-3,4,15.2,-62)+chev(f22,0,4,30.4,-115)
for b0 in(-17,-5.7,5.7,17): out.append((f4.line([(-15,b0-1.6),(-3,b0),(-15,b0+1.6)],.6),)+W)   # the displaced part before runway 4
out.append((f4.line([(-62,0),(-38,0)],.5),)+W); out.append((f4.line([(-38,-1.6),(-26,0),(-38,1.6)],.6),)+W)
for s in(1,-1): out.append((f4.rect(-62,0,*sorted((s*21.9,s*22.8))),)+W)
RW=UA([z19,z15,f22.rect(0,f22.L,-22.8,22.8)]); pickle.dump(dict(f19=(f19.p,f19.d,f19.L)),open('rw.pkl','wb'))
tx=[r['g'] for r in ov('infrastructure') if r['class'] in('taxiway','taxilane') and r['g'].geom_type=='LineString']; paved=D0['pave'].union(D0['apron'])
for l in tx: out.append((l.buffer(.17,cap_style='flat',join_style='mitre').intersection(paved),)+Y)
# roads
S={}; roads=D0['roads']; surf=[q for q,*_ in roads]; st=shapely.STRtree(surf); names={}
src=[r for r in ov('segment') if r['subtype']=='road']; stS=shapely.STRtree([r['g'] for r in src])
def one(r): return any(((a.get('access_type')=='denied') and (a.get('when') or {}).get('heading')) for a in r['access_restrictions'] or [])
def dash(l,a,b): return [shapely.ops.substring(l,t,min(t+a,l.length)) for t in np.arange(0,l.length-1,a+b)]
n=0
for k,(q,c,sub,br,g,w) in enumerate(roads):
    if c not in('motorway','trunk','primary','secondary','tertiary') or g.length<8: continue
    m=g.interpolate(.5,normalized=True); r=src[min(stS.query(m.buffer(.5)),key=lambda i:src[i]['g'].distance(m))]; o=one(r); mine=[surf[i] for i in st.query(q) if i!=k and roads[i][2]!='parking_aisle']
    near=UA([z.buffer(-.4) for z in mine if not z.is_empty]); hw=w/2
    def put(l,wd,K):
        x=l.buffer(wd/2,cap_style='flat',join_style='mitre').difference(near)
        if not x.is_empty: out.append((x,)+K+('R',))
    if c in('motorway','trunk') or sub=='link' or hw>4.5: put(g.offset_curve(hw-.45),.12,W if o else W); put(g.offset_curve(-(hw-.45)),.12,Y if o else W)
    ln=max(1,int((w-.6)//3.3))
    if o:
        for i in range(1,ln):
            l=g.offset_curve(hw-.3-(w-.6)*i/ln); n+=1
            for d in shapely.get_parts(l):
                if d.length>3: put(UA(dash(d,3,9)),.13,W)
    else:
        for s in(.14,-.14): put(g.offset_curve(s),.1,Y)
print('dashed',n)
P=collections.defaultdict(list); dk=G['dk']; tot=0
for e in out:
    g,m,rgb=e[:3]
    if g.is_empty: continue
    for w,hk in((g.difference(dk),'G'),(g.intersection(dk),'D')) if len(e)>3 and g.intersects(dk) else ((g,'G'),):
        for q in shapely.get_parts(w):
            if q.geom_type!='Polygon' or q.area<.02: continue
            x0,z0,x1,z1=q.bounds
            for i in range(int(x0//256),int(x1//256)+1):
                for j in range(int(z0//256),int(z1//256)+1):
                    if not(-5<=i<=1): continue
                    t=q.intersection(box(i*256,j*256,i*256+256,j*256+256)); 
                    if j<8: t=t.intersection(G['zone'])
                    for u in shapely.get_parts(t):
                        if u.geom_type=='Polygon' and u.area>.02: P[i,j].append((u,m,rgb,hk)); tot+=1
G['paint']=dict(P); G['runways']=RW; pickle.dump(G,open('feat.pkl','wb')); print('paint',tot)
