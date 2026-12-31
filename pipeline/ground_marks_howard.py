"""Greene Stadium, Howard University: the football field and the running track, measured on the city's 2025 orthophoto at 8 cm (imagery.dcgis.dc.gov, Ortho_2025).
Used by ground_marks.py for the tiles it touches. u = metres across the field to the east, v = along it to the south, from the middle of the 50 yard line. The bison in the middle of the field is not drawn."""
import numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point,box
C=np.array([1255.29,-4008.29]); U=np.array([.9927,-.1206]); V=np.array([.1206,.9927]); YD=.9144; HW=24.38; ZONE=box(1170,-4110,1335,-3895)
NAVY=(34,38,62); TURF=(52,92,66); GREY=(128,131,135); WH=(214,215,212); RED=(168,52,58); TRACK=(66,78,98); LANE=(168,174,182)
CH=dict(B=["0,0 0,7 3,7 4,6 4,4.4 3,3.6 0,3.6","3,3.6 4.3,2.8 4.3,1 3.2,0 0,0"],I=["1,0 1,7"],S=["0,1.2 0,0 4,0 4,3.5 0,3.5 0,7 4,7 4,5.8"],O=["0,0 4,0 4,7 0,7 0,0"],N=["0,0 0,7 4,0 4,7"],H=["0,0 0,7","4,0 4,7","0,3.5 4,3.5"],W=["0,7 1,0 2.4,5 3.8,0 4.8,7"],A=["0,0 1.6,7 2.6,7 4.2,0","0.8,2.4 3.4,2.4"],R=["0,0 0,7 3.2,7 4,6 4,4.4 3.2,3.5 0,3.5","2,3.5 4,0"],D=["0,0 0,7 2.8,7 4,5.6 4,1.4 2.8,0 0,0"]); WD=dict(I=2,W=4.8,A=4.2,B=4.3)
SEG={"1":"bc","2":"abged","3":"abgcd","4":"fgbc","5":"afgcd","0":"abcdef"}; S7=dict(a=(0,2,1,2),b=(1,1,1,2),c=(1,0,1,1),d=(0,0,1,0),e=(0,0,0,1),f=(0,1,0,2),g=(0,1,1,1))
def near(g): return g.intersects(ZONE)
def lay(m):
    if not m.box.intersects(ZONE): return
    X=lambda P:C+np.asarray(P,float)[:,:1]*U+np.asarray(P,float)[:,1:]*V
    def area(P,mat,col,lift=.012,cell=2.):
        P=Polygon(X(P)) if not hasattr(P,"geom_type") else P; P=P.intersection(m.box); x0,z0,x1,z1=P.bounds if not P.is_empty else (0,0,-1,-1)
        for a in np.arange(np.floor(x0/cell)*cell,x1,cell):
            for b in np.arange(np.floor(z0/cell)*cell,z1,cell):
                for q in shapely.get_parts(P.intersection(box(a,b,a+cell,b+cell))):
                    if q.geom_type!="Polygon" or q.area<1e-3: continue
                    for t in shapely.get_parts(shapely.constrained_delaunay_triangles(q)): m.add(shapely.get_coordinates(t)[:3],[[0,1,2]],mat,col,lift)
    rect=lambda u0,u1,v0,v1:[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]
    def line(P,w,col,lift): m.strip(shapely.get_coordinates(shapely.segmentize(LineString(X(P)),2.5)),w,"lineWhite",col,None,lift)
    # turf, the navy surround, the grey team areas, the navy end zones and the white border: cut out of each other, because two sheets one on the other flicker
    R=lambda *a:Polygon(X(rect(*a))); done=Polygon()
    G_=[("court",WH,R(-26.2,26.2,-60*YD-1.8,60*YD+1.8).difference(R(-24.38,24.38,-60*YD,60*YD))),("court",NAVY,R(-24.38,24.38,-60*YD,60*YD).difference(R(-24.38,24.38,-50*YD,50*YD))),("turf",TURF,R(-24.38,24.38,-50*YD,50*YD))]
    G_+=[("court",GREY,R(*sorted((s*24.38,s*28.8)),-27.4,27.4)) for s in(-1,1)]+[("court",NAVY,R(*sorted((s*24.38,s*u)),a,b)) for s in(-1,1) for u,a,b in((31.8,-27.4,27.4),(29.4,-60,60))]+[("turf",TURF,R(-31.6,31.6,-60.2,60.2))]
    for mat,col,P in G_:
        P=P.difference(done); done=done.union(P)
        for q in shapely.get_parts(P): area(q,mat,col)
    # a line every five yards, short marks every yard at the sides and on the two inner rows, numbers every ten
    for k in range(-10,11): line([(-HW,k*5*YD),(HW,k*5*YD)],.12,WH,.026)
    A=[]
    for k in range(-49,50):
        if k%5==0: continue
        for u in(-HW+.45,-6.1,6.1,HW-.45): c=C+u*U+k*YD*V; A.append([c+U*a+V*b for a,b in((-.3,-.05),(.3,-.05),(.3,.05),(-.3,.05))])
    m.quads(np.array(A),"lineWhite",WH,.026)
    for k in range(-4,5):
        for s in(-1,1):
            for q,d in enumerate(str(50-abs(k)*10)):
                for g in SEG[d]:
                    a,b,c,e=S7[g]; f=lambda p,r:(s*(HW-8.2+(r-1)*.92),k*10*YD+s*((.35+q*1.5-1.4+p*.85)))
                    line([f(a,b),f(c,e)],.2,WH,.026)
    # the names in the end zones, read from the north
    for word,v,w in(("BISON",-50*YD-1.25,20.5),("HOWARD",59.9*YD-2.1,28.7)):
        L=[WD.get(c,4) for c in word]; gap=1.35; k=w/(sum(L)+gap*(len(L)-1)); u=w/2
        for c,l in zip(word,L):
            for p in CH[c]:
                P=[tuple(map(float,q.split(","))) for q in p.split()]; P=[(u-a*k,v-(7-b)*.86) for a,b in P]
                for wd,col,lift in((1.35,RED,.026),(.95,WH,.04)): line(P,wd,col,lift)
            u-=(l+gap)*k
    # lanes: eight, 1.22 m wide, from the inner edge of the city's own outline of the track
    for k,g in m.r.V["rec"]:
        if k!="Track" or not near(g): continue
        for p in shapely.get_parts(g):
            for h in p.interiors:
                h=Polygon(h).simplify(.15)
                for n in range(0,9): q=h.buffer(.15+1.22*n,quad_segs=24); m.strip(shapely.get_coordinates(shapely.segmentize(q.exterior,3.)),.06,"lineWhite",LANE,None,.012)
