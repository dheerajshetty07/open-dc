"""7th and H Streets NW (Chinatown): every line of paint, kerb ramp and tactile pad traced from the city's 2025 orthophoto at 8 cm (imagery.dcgis.dc.gov, Ortho_2025).
Used by ground_marks.py for tiles 4_-5 and 4_-4. Inside ZONE the generic paint is removed and this is drawn instead. World metres, x east, z south."""
import math,numpy as np,shapely
from shapely.geometry import Polygon,box
W=(205,204,197); Y=(196,142,38); RED=(104,56,52); TAN=(150,139,118); CONC=(176,170,156); TACT=(126,72,64); TACT2=(148,92,82)
ZONE=shapely.union_all([box(1077.2,-1156.2,1262,-1135.4),box(1146.4,-1249.4,1166.5,-1041.5),box(1140,-1161.5,1172.5,-1126)])
D_=1.83 # dotted line pitch, 6 ft
def lay(m):
    if not m.box.intersects(ZONE): return
    def L(x0,z0,x1,z1,w=.13,mat="lineWhite",col=W,lift=.008):
        a,b=np.array([x0,z0],float),np.array([x1,z1],float); n=max(1,int(np.linalg.norm(b-a)//2.5)); t=np.linspace(0,1,n+1)[:,None]; m.strip(a+(b-a)*t,w,mat,col,None,lift)
    def strips(P,w,**k): [L(*P[i],*P[i+1],w,**k) for i in range(len(P)-1)]
    def dots(x0,z0,x1,z1,on,pitch,w=.13):
        l=math.hypot(x1-x0,z1-z0); u=((x1-x0)/l,(z1-z0)/l)
        for s in np.arange(0,l-on+.01,pitch): L(x0+u[0]*s,z0+u[1]*s,x0+u[0]*(s+on),z0+u[1]*(s+on),w)
    def yel(x0,z0,x1,z1):
        l=math.hypot(x1-x0,z1-z0); n=(-(z1-z0)/l*.13,(x1-x0)/l*.13); [L(x0+n[0]*s,z0+n[1]*s,x1+n[0]*s,z1+n[1]*s,.11,"lineYellow",Y) for s in(1,-1)]
    def area(P,mat,col,lift=.002,cell=1.,ang=0):
        """drape a flat polygon over the kerb ramps in small pieces"""
        P=P if hasattr(P,"geom_type") else Polygon(P); x0,z0,x1,z1=P.bounds
        for x in np.arange(math.floor(x0/cell)*cell,x1,cell):
            for z in np.arange(math.floor(z0/cell)*cell,z1,cell):
                for q in shapely.get_parts(P.intersection(box(x,z,x+cell,z+cell))):
                    if q.geom_type!="Polygon" or q.area<1e-4 or not m.mine(q.centroid.x,q.centroid.y): continue
                    for t in shapely.get_parts(shapely.delaunay_triangles(q)):
                        if q.buffer(1e-4).contains(t.centroid): m.add(shapely.get_coordinates(t)[:3],[[0,1,2]],mat,col,lift,None,ang)
    # ---- ladder crosswalks on the four sides: two edge lines and 26 inch bars
    for z0,z1 in((-1159.87,-1155.33),(-1133.83,-1129.40)):
        L(1148.7,z0,1163.5,z0,.2); L(1148.7,z1,1163.5,z1,.2)
        for k in range(12):
            x=1149.3+1.225*k; a=z0+(.85 if k==11 and z0<-1150 else 0); zz=np.linspace(a,z1,3); [L(x,p,x,q,.66,lift=.006) for p,q in zip(zz[:-1],zz[1:])]
    for x0,x1,za,zb in((1142.93,1147.45,-1153.35,-1137.8),(1166.08,1170.60,-1153.7,-1137.4)):
        L(x0,za,x0,zb,.2); L(x1,za,x1,zb,.2)
        for k in range(13): z=-1152.9+1.219*k; L(x0,z,(x0+x1)/2,z,.62,lift=.006); L((x0+x1)/2,z,x1,z,.62,lift=.006)
    # ---- the scramble: an X of outlined lanes, open in the middle, three bars at each corner
    for P in([(1148.1,-1155.9),(1156.17,-1146.98),(1164.0,-1155.9)],[(1145.95,-1154.05),(1154.2,-1144.72),(1147.42,-1137.3)],[(1166.75,-1154.05),(1158.4,-1144.75),(1165.85,-1136.6)],[(1148.65,-1134.1),(1156.12,-1142.45),(1163.5,-1134.2)]): strips([p for p in P],.23,lift=.010)
    for a,b in(((1148.72,-1155.0),(1146.72,-1153.45)),((1149.63,-1154.1),(1147.55,-1152.55)),((1150.55,-1153.1),(1148.17,-1151.72)),
               ((1163.8,-1155.55),(1166.45,-1153.95)),((1162.85,-1154.45),(1165.5,-1152.8)),((1161.95,-1153.4),(1164.45,-1151.6)),
               ((1148.9,-1138.95),(1150.35,-1137.75)),((1148.0,-1137.95),(1150.5,-1136.2)),((1147.5,-1137.0),(1149.6,-1135.15)),
               ((1161.2,-1136.95),(1162.3,-1137.85)),((1162.05,-1135.95),(1164.45,-1138.05)),((1162.85,-1135.05),(1165.2,-1137.0)),((1163.0,-1138.55),(1163.45,-1139.0))): L(*a,*b,.62,lift=.006)
    # ---- 7th Street, north leg
    L(1149.25,-1161.55,1150.85,-1161.55,.3); L(1151.4,-1161.55,1154.4,-1161.55,.3); yel(1154.5,-1249,1154.5,-1161.8)
    dots(1157.88,-1230.5,1157.88,-1160.2,.68,D_); L(1157.86,-1247.6,1157.86,-1231.8,.14)
    L(1150.8,-1246.2,1150.8,-1229.4); L(1150.8,-1223.8,1150.8,-1198.9)
    L(1161.25,-1242.6,1161.25,-1186.0); L(1161.2,-1171.0,1161.2,-1162.8); [L(1161.3,z,1163.3,z,.13) for z in(-1191.35,-1187.85)]
    zig(m,L,area,1148.45,1151.42,1150.0,1.28,-1184.85,-1163.95,-1184.6)
    # ---- 7th Street, south leg
    L(1154.6,-1127.7,1163.2,-1127.7,.3); yel(1154.4,-1125.4,1154.4,-1041.5); L(1157.78,-1127.4,1157.78,-1100.3,.14); dots(1157.78,-1091.0,1157.78,-1042,3.05,12.2)
    strips([(1149.4,-1124.85),(1150.8,-1124.85),(1150.8,-1096.6)],.13); L(1150.8,-1077.6,1150.8,-1056.9); dots(1150.8,-1053.4,1150.8,-1041.5,4.6,9.); [L(1148.9,z,1150.3,z,.13) for z in(-1088.2,-1081.05)]
    L(1160.75,-1124.85,1160.75,-1087.6,.2); L(1161.1,-1087.3,1161.1,-1046.5); zig(m,L,area,1160.85,1163.45,1162.05,1.2,-1124.85,-1087.6,-1123.6)
    # ---- H Street, west leg
    area(box(1110.4,-1154.0,1142.6,-1151.45),"busRed",RED,cell=2.5); area(box(1078.3,-1139.75,1142.6,-1137.25),"busRed",RED,cell=2.5)
    for a,b in((1078.3,1081.2),(1084.4,1087.4),(1090.4,1093.4),(1096.6,1101.4),(1102.6,1103.2),(1104.5,1105.1),(1106.3,1106.9),(1108.1,1108.7)): area(box(a,-1154.0,b,-1151.6),"busRed",RED,cell=2.5) # right-turn mixing zone
    L(1110.45,-1151.32,1142.75,-1151.28,.2); L(1096.5,-1151.35,1101.4,-1151.35,.2); dots(1078.3,-1151.5,1096,-1151.4,.72,D_,.2); dots(1102.6,-1151.35,1109.4,-1151.35,.7,D_,.2)
    L(1133.0,-1148.4,1142.4,-1148.35,.14); [L(x,-1148.5,x+3.1,-1148.5,.14) for x in(1108.7,1120.7)]; L(1078.3,-1148.6,1099.5,-1148.6,.17); L(1078.05,-1153.9,1078.05,-1145.5,.36)
    yel(1078.6,-1145.6,1141.3,-1145.42)
    L(1141.42,-1145.55,1141.42,-1143.7,.36); L(1141.42,-1142.9,1141.42,-1137.35,.36); L(1123.9,-1142.75,1141.75,-1142.75,.14); [L(x,-1142.85,x+3.05,-1142.85,.14) for x in(1082.7,1095.2,1107.4)]; L(1077.3,-1140.15,1141.9,-1139.98,.2)
    # ---- H Street, east leg, under the arch
    area(box(1171.4,-1154.0,1256,-1151.4),"busRed",RED,cell=2.5); area(box(1171.4,-1139.75,1230,-1137.25),"busRed",RED,cell=2.5); area(box(1244,-1139.75,1256,-1137.25),"busRed",RED,cell=2.5)
    L(1172.3,-1151.3,1172.3,-1145.0,.34); L(1172.1,-1151.25,1238.2,-1151.2,.2); dots(1239.5,-1151.2,1247,-1151.2,.7,D_,.2); L(1247,-1151.2,1256,-1151.2,.2)
    L(1172.5,-1148.5,1199.9,-1148.5,.17); [L(x,-1148.45,x+3.05,-1148.45,.14) for x in(1209.0,1221.2,1233.4,1245.4)]
    yel(1172.5,-1145.5,1256,-1145.5) 
    P=[(1200.,-1145.3),(1207.5,-1144.85),(1217.,-1144.1),(1230.3,-1143.1)]; strips(P,.11,mat="lineYellow",col=Y); strips([(x,z+.26) for x,z in P],.11,mat="lineYellow",col=Y)
    for k in range(9): # taper hatching of the left-turn pocket
        x=1211.7+1.98*k; w=np.interp(x+.8,[p[0] for p in P],[p[1] for p in P]); L(x,-1145.3,x+.9*(w+1145.3)/1.0,w,.24,"lineYellow",Y,.007)
    [L(x,-1142.85,x+2.95,-1142.85,.14) for x in(1190.0,1202.1,1214.2)]; L(1230.3,-1142.95,1256,-1142.95,.14)
    L(1171.2,-1140.05,1230.4,-1140.05,.2); dots(1231.6,-1139.95,1244,-1139.95,.7,D_,.2); L(1244.2,-1139.9,1256,-1139.9,.2)
    # ---- arrows, symbols and words. fr(x, z, f): x right, y ahead of a driver heading f
    import ground_marks as G; fr=lambda x,z,f: G.frame(np.array([x,z],float),np.array(f,float)); So,No,Ea,We=(0,1),(0,-1),(1,0),(-1,0)
    def shape(x,z,f,Q,lift=.010):
        if m.mine(x,z): G.poly(m,fr(x,z,f),Q,lift=lift)
    def turn(x,z,f,s,sc=1.):
        """curved turn arrow, 2.4 m long; s = 1 right, -1 left"""
        if not m.mine(x,z): return
        F=fr(x,z,f); a=np.linspace(math.pi,math.pi/2,7); C=np.c_[.22+np.cos(a)*.95,-.25+np.sin(a)*.72]; C=np.vstack([[-.73,-1.2],C]); w=.17; d=np.gradient(C,axis=0); n=np.c_[-d[:,1],d[:,0]]/np.linalg.norm(d,axis=1,keepdims=True)*w; A,B=C-n,C+n; k=np.array([s*sc,sc])
        m.quads([F(np.array([A[i],A[i+1],B[i+1],B[i]])*k) for i in range(len(C)-1)],"lineWhite",W,.010); G.poly(m,F,(np.array([[.15,-.12],[.95,.47],[.15,1.08]])*k)[::int(s)],lift=.010)
    def ahead(x,z,f,l=3.,w=.17,hd=.5,hl=1.05): shape(x,z,f,[(-w,-l/2),(w,-l/2),(w,l/2-hl),(-w,l/2-hl)]); shape(x,z,f,[(-hd,l/2-hl),(hd,l/2-hl),(0,l/2)])
    turn(1156.25,-1237.9,No,-1); turn(1156.3,-1217.5,No,-1); ahead(1158.98,-1239.05,No,4.9); turn(1159.75,-1237.9,No,1,.9); turn(1083.3,-1152.75,We,1); turn(1238.9,-1144.2,Ea,-1,.9); turn(1245.6,-1144.0,We,-1,.9)
    for x,z in((1184.7,-1143.8),(1194.8,-1143.85)): ahead(x,z,(2.4,1.75),3.0,.17,.52,1.1) # left lane ends
    for x,z,f in((1152.6,-1246.6,So),(1152.6,-1181.0,So),(1152.6,-1046.9,So)): sym(m,G,fr,x,z,f,1.15,True)
    for x,z,f in((1116.7,-1152.7,We),(1194.4,-1138.5,Ea)): sym(m,G,fr,x,z,f,1.05,False)
    for t,x,z,f in(("ONLY",1130.8,-1152.75,We),("BUS",1123.4,-1152.75,We),("ONLY",1183.2,-1138.5,Ea),("BUS",1188.6,-1138.5,Ea),("ONLY",1156.25,-1226.6,No),("BUS",1104.6,-1138.5,Ea),("ONLY",1098.4,-1138.5,Ea)): word(m,fr,t,x,z,f)
    ramps(m,area)
def zig(m,L,area,x0,x1,cx,hw,z0,z1,c0):
    """painted kerb extension: tan aggregate with a white lattice"""
    area(box(x0,z0,x1,z1),"exposed",TAN,.002,1.5); p=2.775; q=p/2
    for s in(1,-1):
        z=c0-q/2*3; k=0; P=[]
        while z<z1+q: P.append((cx+hw*s*(1 if k%2 else -1),z)); z+=q; k+=1
        for a,b in zip(P[:-1],P[1:]):
            t0=max(0,(z0+.05-a[1])/q); t1=min(1,(z1-.05-a[1])/q)
            if t1>t0+.02: f=lambda t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t); L(*f(t0),*f(t1),.24,lift=.010 if s>0 else .008)
def sym(m,G,fr,x,z,f,s,chev):
    if not m.mine(x,z): return
    F=fr(x,z,f); a=np.linspace(0,2*math.pi,13)
    # the federal bicycle seen side on across the lane, stretched along it, with a rider
    for c in(-.52,.52): O=np.c_[c+np.cos(a)*.31,.55+np.sin(a)*.56]; I=np.c_[c+np.cos(a)*.20,.55+np.sin(a)*.42]; m.quads([F(np.array([I[k],O[k],O[k+1],I[k+1]])*s) for k in range(12)],"lineWhite",W,.010)
    for p,q,w in(((-.5,.5),(-.18,1.35),.06),((-.18,1.35),(.4,1.3),.06),((-.08,.55),(.42,1.35),.06),((.52,.55),(.36,1.6),.06),((-.08,.55),(-.24,1.5),.06),((-.22,1.55),(.12,2.35),.13),((.12,2.3),(.42,1.75),.08),((-.2,1.55),(.12,1.2),.10),((.12,1.2),(-.05,.6),.09)):
        p,q=np.array(p),np.array(q); d=q-p; n=np.array([-d[1],d[0]])/np.linalg.norm(d)*w; m.quads([F(np.array([p-n,q-n,q+n,p+n])*s)],"lineWhite",W,.011)
    b=np.linspace(0,2*math.pi,9)[:-1]; G.poly(m,F,(np.c_[.2+np.cos(b)*.13,2.62+np.sin(b)*.22])*s,lift=.011)
    if chev:
        for y in(3.25,3.75): m.quads([F(np.array([(-.52,y),(0,y+.5),(0,y+.72),(-.52,y+.22)])*s),F(np.array([(0,y+.5),(.52,y),(.52,y+.22),(0,y+.72)])*s)],"lineWhite",W,.010)
GL={"B":[[(0,0),(0,1),(.7,1),(1,.88),(1,.62),(.7,.52),(0,.52)],[(.7,.52),(1,.4),(1,.12),(.7,0),(0,0)]],"U":[[(0,1),(0,.16),(.25,0),(.75,0),(1,.16),(1,1)]],"S":[[(1,.84),(.75,1),(.25,1),(0,.84),(0,.64),(.25,.52),(.75,.48),(1,.36),(1,.16),(.75,0),(.25,0),(0,.16)]],"O":[[(.25,0),(0,.14),(0,.86),(.25,1),(.75,1),(1,.86),(1,.14),(.75,0),(.25,0)]],"N":[[(0,0),(0,1),(1,0),(1,1)]],"L":[[(0,1),(0,0),(1,0)]],"Y":[[(0,1),(.5,.5),(1,1)],[(.5,.5),(.5,0)]]}
def word(m,fr,t,x,z,f,h=2.44,w=.36,gap=.16):
    if not m.mine(x,z): return
    F=fr(x,z,f); n=len(t); X=-(n*w+(n-1)*gap)/2; q=[]
    for c in t:
        for P in GL[c]:
            P=np.array(P)*[w,h]+[X,-h/2]
            for a,b in zip(P[:-1],P[1:]): # stretched lettering: thin across, thick along
                d=b-a; l=np.linalg.norm(d); d=d/l; n_=np.array([-d[1],d[0]])*(.05+.07*abs(d[0])); e=d*.04; q.append(F([a-n_-e,b-n_+e,b+n_+e,a+n_-e]))
        X+=w+gap
    m.quads(q,"lineWhite",W,.010)
# kerb ramps: concrete flares and red tactile pads. (outline, pad centre, pad length along the kerb, bearing of the kerb tangent in degrees from east towards south)
RAMP=[([(1146.5,-1158.7),(1147.3,-1159.5),(1148.38,-1159.75),(1148.36,-1157.2),(1147.75,-1156.75),(1146.7,-1157.5)],(1147.75,-1158.25),1.2,90),
 ([(1145.4,-1156.3),(1146.2,-1156.85),(1147.15,-1156.9),(1147.85,-1156.3),(1147.1,-1155.25),(1145.7,-1154.5)],(1146.5,-1155.7),1.15,40),
 ([(1143.35,-1155.0),(1144.05,-1155.95),(1145.0,-1155.9),(1145.45,-1154.75),(1145.1,-1154.33),(1143.2,-1154.28)],(1144.4,-1154.9),1.2,4),
 ([(1164.05,-1158.65),(1164.75,-1158.95),(1165.6,-1158.6),(1165.75,-1157.4),(1164.85,-1156.65),(1164.3,-1156.95),(1163.92,-1158.4)],(1164.5,-1157.85),1.2,97),
 ([(1164.75,-1156.1),(1165.15,-1156.75),(1166.15,-1156.85),(1166.95,-1156.2),(1167.05,-1154.75),(1165.9,-1155.0)],(1165.85,-1155.7),1.15,-40),
 ([(1167.6,-1155.0),(1168.05,-1155.75),(1169.1,-1155.9),(1169.95,-1155.4),(1170.25,-1154.35),(1167.4,-1154.4)],(1168.75,-1154.9),1.2,-2),
 ([(1143.7,-1136.8),(1144.9,-1135.25),(1145.65,-1135.5),(1146.35,-1134.1),(1146.6,-1132.6),(1147.8,-1131.35),(1148.4,-1131.5),(1148.2,-1133.9),(1147.6,-1135.5),(1146.45,-1136.4),(1145.6,-1136.75)],(1147.15,-1134.95),1.15,-42),
 (None,(1147.8,-1132.95),1.2,-85),(None,(1144.75,-1136.35),1.0,-4),
 ([(1163.8,-1131.5),(1164.5,-1131.3),(1165.6,-1132.5),(1166.0,-1134.1),(1166.7,-1135.3),(1168.9,-1135.4),(1169.7,-1136.8),(1168.1,-1136.85),(1166.2,-1136.2),(1164.35,-1134.0),(1163.88,-1132.6)],(1165.15,-1134.85),1.15,42),
 (None,(1164.4,-1132.75),1.2,83),(None,(1168.2,-1136.3),1.0,3)] # last three: south-east corner, in shadow on the aerial, mirrored from the south-west
def ramps(m,area):
    for P,c,l,b in RAMP:
        if P: area(P,"sidewalk",CONC,.004,.5)
        t=np.array([math.cos(math.radians(b)),math.sin(math.radians(b))]); n=np.array([-t[1],t[0]]); c=np.array(c); w=.61
        area([c-t*l/2-n*w/2,c+t*l/2-n*w/2,c+t*l/2+n*w/2,c-t*l/2+n*w/2],"paint",TACT,.008,.5)
        if m.mine(*c): # truncated domes
            q=[c+t*u+n*v for u in np.arange(-l/2+.045,l/2-.02,.075) for v in np.arange(-w/2+.045,w/2-.02,.075)]; r=.017; m.quads([[p-t*r-n*r,p+t*r-n*r,p+t*r+n*r,p-t*r+n*r] for p in q],"paint",TACT2,.011)
def clear(m,k0):
    """drop generic paint whose triangle centre is in ZONE (covers and their collars stay)"""
    if not m.box.intersects(ZONE): return
    import ground as g_; shapely.prepare(ZONE); base=np.cumsum([0]+[len(p) for p in m.pts]); keep={g_.MAT["cover"],g_.MAT["concrete"]}
    for k in range(k0,len(m.pts)):
        if int(m.mat[k][0]) in keep: continue
        T=m.tri[k]; c=m.pts[k][T-base[k]].mean(1); m.tri[k]=T[~shapely.contains_xy(ZONE,c[:,0],c[:,1])]
