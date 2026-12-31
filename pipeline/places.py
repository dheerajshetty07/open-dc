"""Places, passport walks, street names, intersections, addresses, shops, fountains.
-> public/data/places.json, streets.json, addr.bin + addr.json, pois.json. Run: .venv/bin/python pipeline/places.py"""
import json, re, math, collections, heapq
import numpy as np
from shapely import STRtree, points
from shapely.geometry import Point, LineString, Polygon, MultiLineString
from shapely.ops import nearest_points, linemerge, unary_union
from config import *
def feats(n): return json.load(open(RAW/'vec'/f'{n}.json'))['features']
def loca(a): a=np.asarray(a,float)[:,:2]; return np.c_[a[:,0]-OX,OY-a[:,1]]
# walk, id, name, kind, lon, lat, year, (bearing to stand at, metres) or None, text. Text for landmarks here wins over the landmark index.
S=[
('monuments','washmon','Washington Monument','monument',-77.035242,38.889484,1884,(90,95),"A 555-foot marble obelisk for the first president. Work stopped for more than 20 years, and the marble changes colour about 150 feet up."),
('monuments','wwii','World War II Memorial','memorial',-77.0405,38.88944,2004,(90,62),"Fifty-six granite pillars stand for the wartime states and territories. The 4,048 gold stars represent more than 400,000 American dead."),
('monuments','vietnam','Vietnam Veterans Memorial','memorial',-77.0477,38.89128,1982,(200,26),"Maya Lin won the design competition as a 21-year-old student. More than 58,000 names are cut into the black granite in the order they were lost."),
('monuments','lincoln','Lincoln Memorial','memorial',-77.05018,38.88927,1922,(90,112),"Thirty-six columns, one for each state in the Union when Lincoln died. Martin Luther King Jr. spoke from these steps on August 28, 1963."),
('monuments','korean','Korean War Veterans Memorial','memorial',-77.0477,38.88787,1995,(75,40),"Nineteen stainless steel soldiers cross a field of juniper. Reflected in the wall behind them, they become 38."),
('monuments','mlk','Martin Luther King Jr. Memorial','memorial',-77.04423,38.8863,2011,(140,34),"Dr. King emerges from the Stone of Hope, a line from his 1963 speech. It looks across the Tidal Basin to Jefferson."),
('monuments','fdr','Franklin Delano Roosevelt Memorial','memorial',-77.0435,38.88372,1997,None,"Four outdoor rooms, one for each term, with waterfalls and red granite walls. Roosevelt's dog Fala sits beside him."),
('monuments','jefferson','Thomas Jefferson Memorial','memorial',-77.03651,38.8814,1943,(0,78),"John Russell Pope modelled it on the Pantheon in Rome and on Jefferson's own buildings. The bronze Jefferson inside stands 19 feet tall."),
('mall','nmaahc','National Museum of African American History and Culture','museum',-77.03272,38.89107,2016,(200,85),"The bronze-coloured lattice recalls ironwork made by enslaved craftsmen in Charleston and New Orleans. More than half of the museum is below ground."),
('mall','nmah','National Museum of American History','museum',-77.03004,38.89127,1964,(180,75),"Home of the flag that inspired the national anthem, Dorothy's ruby slippers and Julia Child's kitchen."),
('mall','nmnh','National Museum of Natural History','museum',-77.02605,38.89128,1910,(180,85),"A 13-foot-tall African elephant stands under the dome. The Hope Diamond is one floor up."),
('mall','nga','National Gallery of Art, West Building','museum',-77.01996,38.89131,1941,(180,85),"Andrew Mellon gave the money and the first paintings. It holds the only Leonardo da Vinci painting on public view in the Americas."),
('mall','nga_east','National Gallery of Art, East Building','museum',-77.0164,38.8912,1978,(270,62),"I. M. Pei split an awkward trapezoid into two triangles. The sharpest corner measures 19 degrees, and visitors cannot resist touching it."),
('mall','nmai','National Museum of the American Indian','museum',-77.01656,38.88818,2004,(60,75),"Curved walls of Kasota limestone suggest rock shaped by wind and water. The main door faces east, to the rising sun."),
('mall','airspace','National Air and Space Museum','museum',-77.01984,38.88814,1976,(0,80),"Gyo Obata's four marble boxes hold the 1903 Wright Flyer and the Apollo 11 command module."),
('mall','hirshhorn','Hirshhorn Museum','museum',-77.02296,38.88825,1974,(0,70),"Gordon Bunshaft raised a hollow concrete drum on four piers. The sculpture garden lies across Jefferson Drive, below street level."),
('mall','castle','Smithsonian Castle','museum',-77.026,38.88883,1855,(0,62),"James Renwick Jr. built it in red sandstone from Seneca, Maryland. James Smithson, who paid for the Smithsonian and never saw America, is buried inside."),
('hill','capitol','United States Capitol','government',-77.00905,38.8898,1800,(270,190),"Congress first met here in 1800. The cast-iron dome weighs almost nine million pounds and was finished during the Civil War."),
('hill','supremecourt','United States Supreme Court','government',-77.00444,38.89059,1935,(270,72),"The court worked inside the Capitol until this building opened. Cass Gilbert gave it 16 marble columns and the words Equal Justice Under Law."),
('hill','loc','Library of Congress','library',-77.00472,38.88868,1897,(270,70),"The largest library in the world. The Jefferson Building, the oldest of its three on Capitol Hill, opened in 1897."),
('hill','folger','Folger Shakespeare Library','library',-77.00279,38.88939,1932,(0,42),"The world's largest Shakespeare collection, behind marble reliefs of scenes from nine plays."),
('hill','unionstation','Union Station','station',-77.00637,38.8972,1908,(180,85),"Daniel Burnham took the triple arch from Rome. The main hall ceiling is 96 feet high and trimmed with gold leaf."),
('hill','botanic','United States Botanic Garden','garden',-77.01285,38.88815,1933,(0,48),"A living plant museum at the foot of Capitol Hill. The palm house rises 93 feet."),
('hill','eisenhower','Eisenhower Memorial','memorial',-77.0187,38.88695,2020,(180,60),"Frank Gehry's stainless steel tapestry shows the cliffs of Pointe du Hoc in peacetime. It is as long as a city block."),
('hill','easternmarket','Eastern Market','market',-76.99648,38.88658,1873,(270,32),"Adolf Cluss designed the brick market hall. It burned in 2007 and reopened two years later."),
('downtown','whitehouse','The White House','government',-77.03655,38.89768,1800,(0,120),"John Adams moved in before the plaster was dry. The north front looks over Pennsylvania Avenue and Lafayette Square."),
('downtown','lafayette','Lafayette Square','park',-77.03654,38.89951,1824,(180,45),"Andrew Jackson rides in the middle, and heroes of the Revolution from Europe hold the four corners."),
('downtown','treasury','Treasury Building','government',-77.03428,38.8974,1842,(90,52),"Thirty Ionic columns line 15th Street, each cut from a single block of granite. The building blocks the view from the White House to the Capitol."),
('downtown','renwick','Renwick Gallery','museum',-77.03908,38.89913,1874,(180,36),"Washington's first building made to be an art museum, by the architect of the Smithsonian Castle. It now shows American craft."),
('downtown','eeob','Eisenhower Executive Office Building','government',-77.03916,38.89757,1888,(270,62),"Built for the State, War and Navy departments with 900 columns. Mark Twain is said to have called it the ugliest building in America."),
('downtown','oldpost','Old Post Office','landmark',-77.02756,38.89408,1899,(0,48),"The 315-foot clock tower survived two demolition plans. Its bells were a gift from England for the Bicentennial."),
('downtown','archives','National Archives','museum',-77.02295,38.89283,1935,(180,75),"The Declaration of Independence, the Constitution and the Bill of Rights lie under the rotunda."),
('downtown','fords','Ford\'s Theatre','theatre',-77.02564,38.89663,1863,(270,24),"John Wilkes Booth shot Abraham Lincoln here on April 14, 1865. The president died the next morning in the house across the street."),
('downtown','portrait','National Portrait Gallery','museum',-77.02296,38.89784,1968,(180,62),"The old Patent Office took 31 years to build. Lincoln held his second inaugural ball upstairs, and two museums now share it."),
('downtown','chinatown','Friendship Archway','landmark',-77.02165,38.89982,1986,(270,40),"Alfred Liu's gate over H Street has seven roofs and more than 7,000 tiles. It was built with money from Washington and Beijing."),
('downtown','buildingmuseum','National Building Museum','museum',-77.01755,38.89775,1887,(180,60),"A brick palace for the Pension Bureau. A terracotta frieze of Civil War soldiers marches 1,200 feet around the walls."),
('further','dupont','Dupont Circle Fountain','fountain',-77.04344,38.90965,1921,(160,24),"Daniel Chester French and Henry Bacon, who made the Lincoln Memorial, carved this for a Civil War admiral. The figures are Sea, Stars and Wind."),
('further','kennedy','Kennedy Center','theatre',-77.05576,38.8959,1971,(90,110),"Edward Durell Stone's marble hall stands over the Potomac. The river terrace is open to anyone."),
('further','civilwar','African American Civil War Memorial','memorial',-77.02597,38.91654,1998,(150,18),"Ed Hamilton's bronze is ringed by the names of 209,145 soldiers who served in the United States Colored Troops."),
('further','lincolnpark','Emancipation Memorial','memorial',-76.99025,38.88981,1876,(270,22),"Formerly enslaved people paid for this statue in Lincoln Park. Frederick Douglass spoke at the unveiling."),
(None,'mason','George Mason Memorial','memorial',-77.03842,38.87914,2002,(0,26),"Mason wrote the Virginia Declaration of Rights, then refused to sign the Constitution because it had no bill of rights."),
(None,'arts_industries','Arts and Industries Building','museum',-77.02446,38.88813,1881,(0,60),"The first United States National Museum. President Garfield's inaugural ball was held here before the exhibits moved in."),
(None,'columbus','Columbus Fountain','fountain',-77.00658,38.89643,1912,(180,32),"Lorado Taft's marble fountain at the head of Delaware Avenue."),
(None,'commerce','Department of Commerce','government',-77.0329,38.894,1932,None,"It was the largest office building in the world when it opened."),
(None,'irs','Internal Revenue Service','government',-77.0269,38.8929,1936,None,"Oliver Wendell Holmes's words are carved over the door: taxes are what we pay for a civilized society."),
(None,'navymemorial','United States Navy Memorial','memorial',-77.0230,38.8942,1987,(180,28),"A granite map of the world underfoot, and the Lone Sailor beside it with his sea bag."),
(None,'japanese','Japanese American Memorial','memorial',-77.01033,38.89445,2000,None,"Two bronze cranes are caught in barbed wire. The walls name the ten camps where Japanese Americans were held."),
(None,'grant','Ulysses S. Grant Memorial','memorial',-77.01297,38.88986,1922,(270,40),"Henry Shrady spent 20 years on the cavalry and artillery groups and died two weeks before the dedication."),
(None,'peace','Peace Monument','memorial',-77.01233,38.89065,1878,(270,24),"Grief weeps on the shoulder of History, for the sailors lost in the Civil War."),
(None,'signers','Signers of the Declaration Memorial','memorial',-77.04287,38.89109,1984,None,"Fifty-six granite blocks carry the signatures, on an island in Constitution Gardens Pond."),
(None,'einstein','Albert Einstein Memorial','memorial',-77.04844,38.8924,1979,(180,14),"Robert Berks's bronze Einstein is 12 feet tall sitting down, and children climb into his lap."),
(None,'nas','National Academy of Sciences','landmark',-77.04777,38.89308,1924,(180,60),"Bertram Goodhue's marble headquarters for the nation's scientists."),
(None,'jpjones','John Paul Jones Memorial','memorial',-77.03949,38.88825,1912,None,"The sailor who answered a call to surrender with: I have not yet begun to fight."),
(None,'belmont','Belmont-Paul Women\'s Equality National Monument','museum',-77.00376,38.8922,1929,None,"Headquarters of the National Woman's Party from 1929. Alice Paul ran the campaign for the Equal Rights Amendment here."),
(None,'postal','National Postal Museum','museum',-77.00809,38.89806,1993,None,"Mail planes hang over the old sorting floor of the City Post Office, built in 1914."),
(None,'asian','National Museum of Asian Art','museum',-77.02735,38.88811,1923,None,"The Freer opened in 1923 as the Smithsonian's first art museum. Whistler's Peacock Room is inside."),
(None,'african','National Museum of African Art','museum',-77.0255,38.88797,1987,None,"The entrance pavilion stands in the Haupt Garden. The galleries are underneath it."),
(None,'holocaust','United States Holocaust Memorial Museum','museum',-77.03275,38.88664,1993,None,"James Ingo Freed drew the brick towers and steel trusses from what he saw at the camps."),
(None,'bep','Bureau of Engraving and Printing','government',-77.03273,38.88564,1914,None,"Paper money has been printed here since 1914."),
(None,'spy','International Spy Museum','museum',-77.02554,38.88391,2019,None,"Spycraft from ancient ciphers to satellites, in a tilted glass and steel box by Richard Rogers's firm."),
(None,'bible','Museum of the Bible','museum',-77.01676,38.88466,2017,None,"A former refrigerated warehouse from 1923, with bronze doors 40 feet high."),
(None,'planetword','Planet Word','museum',-77.0293,38.90223,2020,None,"A museum of language in the Franklin School. Bell made the first wireless call from its roof in 1880."),
(None,'nmwa','National Museum of Women in the Arts','museum',-77.02927,38.90003,1987,None,"The first major museum devoted to women artists took over a former Masonic temple."),
(None,'phillips','Phillips Collection','museum',-77.04688,38.91143,1921,None,"America's first museum of modern art began in Duncan Phillips's house."),
(None,'heurich','Heurich House Museum','museum',-77.04455,38.90805,1894,None,"A brewer's mansion with fireproof concrete floors and 15 fireplaces that were never lit."),
(None,'octagon','Octagon House','museum',-77.04143,38.89634,1801,None,"James Madison lived here after the British burned the White House, and signed the Treaty of Ghent upstairs."),
(None,'stjohns','St. John\'s Church','church',-77.03602,38.90037,1816,(180,30),"Benjamin Latrobe's yellow church has kept a pew for every president since Madison."),
(None,'stmatthews','Cathedral of St. Matthew the Apostle','church',-77.04027,38.90638,1913,None,"John F. Kennedy's funeral mass was held here in November 1963."),
(None,'willard','Willard Hotel','hotel',-77.03241,38.89704,1901,None,"Julia Ward Howe wrote the words of the Battle Hymn of the Republic in the hotel that stood here before."),
(None,'blair','Blair House','government',-77.03863,38.89902,1824,None,"The president's guest house. Harry Truman lived here while the White House was rebuilt around its walls."),
(None,'fbi','J. Edgar Hoover Building','government',-77.02498,38.89517,1975,None,"Built in raw concrete as the headquarters of the FBI."),
(None,'fed','Federal Reserve','government',-77.04579,38.89302,1937,(180,60),"Paul Cret designed the marble Eccles Building."),
(None,'oas','Organization of American States','landmark',-77.03972,38.89286,1910,None,"Paul Cret and Albert Kelsey's Pan American Union, built with Andrew Carnegie's money."),
(None,'watergate','Watergate','landmark',-77.05534,38.89892,1971,None,"Five men were caught breaking into an office here on June 17, 1972. President Nixon resigned two years later."),
(None,'mlklibrary','Martin Luther King Jr. Memorial Library','library',-77.02477,38.89869,1972,None,"The only library Mies van der Rohe ever built. It has a roof garden."),
(None,'arena','Capital One Arena','arena',-77.02094,38.89809,1997,None,"Home of the Capitals and the Wizards."),
(None,'convention','Walter E. Washington Convention Center','landmark',-77.02294,38.90514,2003,None,"It covers six city blocks, with a Metro station under its north end."),
(None,'nationals','Nationals Park','arena',-77.00749,38.87274,2008,(20,170),"The Nationals beat Atlanta in the first game here on a ninth-inning home run by Ryan Zimmerman."),
(None,'wharf','The Wharf','neighborhood',-77.0246,38.8786,2017,None,"A mile of piers, restaurants and music halls on the Washington Channel."),
(None,'fishmarket','Municipal Fish Market','market',-77.02768,38.88058,1805,None,"The oldest open-air fish market still running in the country, on barges tied to the quay."),
(None,'arenastage','Arena Stage','theatre',-77.02068,38.87731,1961,None,"Bing Thom wrapped two older theatres in one curving glass wall in 2010."),
(None,'howard','Howard Theatre','theatre',-77.02109,38.91531,1910,None,"Duke Ellington, Ella Fitzgerald and Marvin Gaye all played here."),
(None,'bens','Ben\'s Chili Bowl','restaurant',-77.02877,38.91716,1958,None,"Home of the half-smoke. It stayed open through the unrest of April 1968."),
(None,'lincolntheatre','Lincoln Theatre','theatre',-77.02899,38.9174,1922,None,"A movie palace from the years when U Street was called Black Broadway."),
(None,'unionmarket','Union Market','market',-76.99737,38.9086,1967,None,"The city's wholesale food terminal, reopened as a food hall in 2012."),
(None,'oldstone','Old Stone House','museum',-77.06036,38.90539,1766,None,"The oldest house in Washington still on its first foundation."),
(None,'tidalbasin','Tidal Basin','park',-77.0390,38.8862,None,None,"Tokyo sent more than 3,000 cherry trees in 1912. They usually peak around the start of April."),
(None,'reflectingpool','Reflecting Pool','park',-77.0451,38.88930,1923,(270,0),"The pool is a third of a mile long and rarely more than knee deep."),
(None,'pershing','World War I Memorial','memorial',-77.03235,38.89600,2021,None,"A Soldier's Journey, a 58-foot bronze relief, faces the statue of General Pershing."),
(None,'franklin','Franklin Park','park',-77.03079,38.90192,1832,None,"Its springs once supplied the White House with water."),
(None,'logan','Logan Circle','park',-77.02963,38.90964,None,None,"The only circle downtown still ringed entirely by Victorian houses."),
(None,'indepquay','Titanic Memorial','memorial',-77.0193,38.87189,1931,None,"The women of America raised this for the men who gave up their places in the lifeboats."),
]
WALKS=[('monuments','Monuments'),('mall','Museums on the Mall'),('hill','Capitol Hill'),('downtown','White House and downtown'),('further','Further out')]
if __name__=='__main__':
    li={} if AREA else {l['id']:l for l in json.load(open(OUT/'landmarks'/'index.json'))}
    print('surfaces'); walk=[]; road=[]
    for f in feats('sidewalk'):
        if f['a']['DESCRIPTION'].strip() in('Sidewalk',):
            for r in f['g']['rings'][:1]:
                p=Polygon(loca(r)).buffer(-.55)
                if not p.is_empty: walk+=[q for q in getattr(p,'geoms',[p]) if q.area>2]
    wt=STRtree(walk)
    bl=[]
    for f in feats('buildings'):
        if not f['g']: continue
        p=Polygon(loca(f['g']['rings'][0])); bl.append(p if p.is_valid else p.buffer(0))
    bt=STRtree(bl)
    holes={}
    def snap(x,z,R=60,avoid=True):
        """nearest walkable spot, not under a building"""
        P=Point(x,z); c=[(walk[k].distance(P),k) for k in wt.query(P.buffer(R))]
        for d,k in [q for q in sorted(c)[:12] if q[0]<=R]:
            q=nearest_points(walk[k],P)[0]
            if not len(bt.query(q.buffer(.4),predicate='intersects')): return q.x,q.y
        return x,z
    print('streets')
    T=dict(ST='Street',AVE='Avenue',PL='Place',CT='Court',RD='Road',CIR='Circle',DR='Drive',PKWY='Parkway',TER='Terrace',LN='Lane',WAY='Way',SQ='Square',BLVD='Boulevard',EXPY='Expressway',BRG='Bridge',PLZ='Plaza',FWY='Freeway',ROW='Row',WALK='Walk',MEWS='Mews',ALY='Alley',CRES='Crescent',KYS='Keys')
    AB=dict(Street='St',Avenue='Ave',Place='Pl',Court='Ct',Road='Rd',Circle='Cir',Drive='Dr',Parkway='Pkwy',Terrace='Ter',Lane='Ln',Square='Sq',Boulevard='Blvd',Plaza='Plz',Freeway='Fwy',Alley='Aly')
    FIX={'M L KING JR':'Martin Luther King Jr','MARTIN LUTHER KING JR':'Martin Luther King Jr','OHIO':'Ohio',"L'ENFANT":"L'Enfant",'MCPHERSON':'McPherson','MACARTHUR':'MacArthur','ST MATTHEWS':'St. Matthews'}
    def cap(s):
        if s in FIX: return FIX[s]
        o=[]
        for w in s.split():
            if re.match(r'\d+(ST|ND|RD|TH)$',w): o.append(w.lower())
            elif len(w)==1: o.append(w)
            else: o.append('-'.join(re.sub(r"(^|')([a-z])",lambda m:m[1]+m[2].upper(),p) for p in w.lower().split('-')))
        return ' '.join(o)
    SP=[]
    st=collections.defaultdict(list); cls={}
    for f in feats('subblock'):
        a=f['a']; n=a['STREETNAME']
        if not n or n=='Alley' or a['ROADTYPE'] not in('1','2','3') and not(a['ROADTYPE']=='5' and a['STREETTYPE'] in T): continue
        ty=T.get(a['STREETTYPE'] or '',None)
        if a['STREETTYPE']=='I': nm='I-'+re.sub(r'\D','',n)
        else:
            if not ty: continue
            m=re.match(r'(.*) (NW|NE|SW|SE)( .*)?$',a['ROUTENAME'] or ''); q=m[2] if m else {1:'NW',2:'NE',3:'SE',4:'SW'}.get(a['QUADRANT'],'')
            nm=f"{cap(n)}{' Street' if ty=='Expressway' and re.match(r'(\d+[A-Z]{2}|[A-Z])$',n) else ''} {ty} {q}".strip().replace('G W Memorial','George Washington Memorial')
        for p in f['g']['paths']: st[nm].append(loca(p))
        c=a['DCFUNCTIONALCLASS'] or 19; cls[nm]=min(cls.get(nm,99),c)
    names=sorted(st); idx={n:i for i,n in enumerate(names)}; lines=[]; geo={}
    ends=collections.defaultdict(set)
    nodes=[]
    for n in names:
        L=[LineString(p) for p in st[n] if len(p)>1]; g=linemerge(MultiLineString(L)) if len(L)>1 else L[0]; geo[n]=unary_union(L)
        for l in getattr(g,'geoms',[g]):
            c=np.asarray(l.simplify(.7).coords); lines.append([idx[n]]+[round(float(v)*2)/2 for v in c.ravel()])
        for l in L:
            for q in (l.coords[0],l.coords[-1]): nodes.append((q[0],q[1],idx[n]))
    # intersections: nodes within 9 m carrying different names, then clusters within 45 m of the same pair
    from scipy.spatial import cKDTree
    N=np.array(nodes); kt=cKDTree(N[:,:2]); pair=collections.defaultdict(list)
    for i,j in kt.query_pairs(9): 
        a,b=int(N[i,2]),int(N[j,2])
        if a!=b: pair[min(a,b),max(a,b)].append((N[i,:2]+N[j,:2])/2)
    gt=[geo[n] for n in names]; gtree=STRtree(gt)
    for i in range(len(names)):          # crossings that carry no shared node
        for j in gtree.query(gt[i],predicate='intersects'):
            if j>i and (i,int(j)) not in pair:
                q=gt[i].intersection(gt[j]); 
                for p in getattr(q,'geoms',[q]): c=p.centroid; pair[i,int(j)].append(np.array([c.x,c.y]))
    ix=[]
    for (a,b),ps in pair.items():
        ps=list(ps)
        while ps:
            c=ps[0]; near=[p for p in ps if np.hypot(*(p-c))<48]; ps=[p for p in ps if np.hypot(*(p-c))>=48]; m=np.mean(near,0); s=snap(m[0]-9,m[1]+9,40)
            if XMIN<m[0]<XMAX and ZMIN<m[1]<ZMAX: ix.append([a,b,round(float(m[0])),round(float(m[1])),round(s[0],1),round(s[1],1)])
    # named parks for the location label
    parks=[]
    ren={'National Mall & Memorial Parks':'West Potomac Park','Washington Monument & Grounds':'Washington Monument Grounds','The National Mall':'National Mall','Rock Creek & Potomac Parkway':'Rock Creek and Potomac Parkway'}
    pf=[(f['a'].get('LABEL') or '',Polygon(loca(f['g']['rings'][0]))) for f in feats('natpark')]
    seen=set(n for n,_ in pf)
    for e in json.load(open(RAW/'osm'/'land.json'))['elements']:
        t=e.get('tags',{})
        if t.get('leisure') in('park','garden') and t.get('name') and e['type']=='way' and t['name'] not in seen:
            a,b=to_sp.transform([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']])
            if len(a)>3: pf.append((t['name'],Polygon(loca(np.c_[a,b]))))
    for n,p in pf:
        n=ren.get(n,n)
        if not n or re.search('Triangle|Median|Residence|Hotel|Hilton|Library|Apart',n): continue
        if not p.is_valid: p=p.buffer(0)
        if p.area<600: continue
        for q in getattr(p,'geoms',[p]):
            q=q.simplify(2.5)
            if q.area>600: parks.append([n,round(q.area)]+[round(v) for v in np.asarray(q.exterior.coords).ravel().tolist()])
    parks.sort(key=lambda p:p[1])
    json.dump(dict(names=names,cls=[cls[n] for n in names],lines=lines,ix=ix,parks=parks),open(OUT/'streets.json','w'),separators=(',',':'),default=float)
    print(len(names),'streets',len(lines),'lines',len(ix),'intersections',len(parks),'parks')
    # ---- addresses: where you stand is the sidewalk in front of the door
    def addresses():
        print('addresses'); by=collections.defaultdict(list); low={n.lower():n for n in names}
        for f in feats('addr'):
            a=f['a']
            if not a['ADDRESS_NUMBER'] or not a['STREET_NAME']: continue
            n=f"{cap(a['STREET_NAME'])} {(a['STREET_TYPE'] or '').title()} {a['QUADRANT'] or ''}".strip()
            by[low.get(n.lower(),n)].append((int(a['ADDRESS_NUMBER']),f['g']['x']-OX,OY-f['g']['y']))
        recs=[];ad=[]
        for n in sorted(by):
            if n not in idx: continue
            g=geo[n]; s0=len(recs); done=set()
            for num,x,z in sorted(by[n]):
                if num in done or not(XMIN<x<XMAX and ZMIN<z<ZMAX): continue
                done.add(num); q=nearest_points(g,Point(x,z))[0]; dx,dz=x-q.x,z-q.y; d=math.hypot(dx,dz) or 1
                if d>140: continue
                s=None
                seg=LineString([(q.x,q.y),(x,z)])
                for k in wt.query(seg,predicate='intersects'):
                    c=walk[k].intersection(seg).centroid; e=math.hypot(c.x-q.x,c.y-q.y)
                    if s is None or e<s[2]: s=(c.x,c.y,e)
                if s is None: s=(q.x+dx/d*min(8,d*.5),q.y+dz/d*min(8,d*.5),0)
                recs.append((num,round(s[0]*4),round(s[1]*4),round(math.degrees(math.atan2(x-s[0],-(z-s[1])))%360)))
            if len(recs)>s0: ad.append([idx[n],s0,len(recs)-s0])
        R=np.array(recs,np.int32); np.concatenate([R[:,k].astype(np.int16) for k in range(4)]).tofile(OUT/'addr.bin'); json.dump(ad,open(OUT/'addr.json','w'),separators=(',',':')); print(len(recs),'addresses',len(ad),'streets')
    if AREA: addresses(); raise SystemExit # a window of the map (pipeline/grow.py) needs only the streets and house numbers
    # ---- places
    allst=[(l,k) for k,l in enumerate(lines)]; ls=[LineString(np.reshape(l[1:],(-1,2))) for l in lines]; lt=STRtree(ls)
    def across(x,z,far=9):
        k=int(lt.nearest(Point(x,z))); s=nearest_points(ls[k],Point(x,z))[0]; d=math.hypot(s.x-x,s.y-z) or 1; return snap(s.x+(s.x-x)/d*far,s.y+(s.y-z)/d*far,30)
    P=[]
    for w,id,name,kind,lon,lat,yr,v,txt in S:
        x,z=ll(lon,lat); 
        if id in li: x,z=li[id]['x'],li[id]['z']
        if id=='reflectingpool': sx,sz=ll(-77.0485,38.8893); 
        elif v: b=math.radians(v[0]); sx,sz=snap(x+math.sin(b)*v[1],z-math.cos(b)*v[1],45)
        else: sx,sz=across(x,z)
        yaw=math.degrees(math.atan2(x-sx,-(z-sz)))%360 if id!='reflectingpool' else 90
        if not(XMIN<x<XMAX and ZMIN<z<ZMAX): print('outside',id); continue
        q=dict(id=id,name=name,kind=kind,x=round(x,1),z=round(z,1),sx=round(sx,1),sz=round(sz,1),yaw=round(yaw),info=txt)
        if yr: q['year']=yr
        if w: q['walk']=w
        P.append(q)
    mk=[]
    for p in P:
        if p.get('walk') and p['kind'] not in('park','fountain','memorial','monument') and p['id'] not in li:
            k=int(bt.nearest(Point(p['x'],p['z'])))
            if bl[k].distance(Point(p['x'],p['z']))<20: mk.append(k)
    json.dump(mk,open(RAW/'mapmarks.json','w'))
    # ---- walks over footways
    print('walks'); E_=[]; ok={'footway','path','pedestrian','steps','residential','tertiary','secondary','primary','unclassified','living_street','service','cycleway','crossing','corridor'}
    nid={}; pts=[]; adj=collections.defaultdict(list)
    for e in json.load(open(RAW/'osm'/'highways.json'))['elements']:
        h=e.get('tags',{}).get('highway')
        if h not in ok or 'geometry' not in e or 'nodes' not in e: continue
        a,b=to_sp.transform([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']]); c=loca(np.c_[a,b]); f={'footway':1,'path':1,'pedestrian':1,'steps':1.15,'cycleway':1.15,'residential':1.5,'service':1.6}.get(h,2.2)
        ks=[]
        for n,q in zip(e['nodes'],c):
            if n not in nid: nid[n]=len(pts); pts.append(q)
            ks.append(nid[n])
        for i in range(len(ks)-1): d=float(np.hypot(*(c[i+1]-c[i])))*f; adj[ks[i]].append((ks[i+1],d)); adj[ks[i+1]].append((ks[i],d))
    A=np.array(pts); tr=cKDTree(A)
    # keep the largest component
    comp=np.zeros(len(A),int); cc=0
    for s in range(len(A)):
        if comp[s]: continue
        cc+=1; stk=[s]; comp[s]=cc
        while stk:
            u=stk.pop()
            for v_,_ in adj[u]:
                if not comp[v_]: comp[v_]=cc; stk.append(v_)
    big=np.argmax(np.bincount(comp)); good=np.nonzero(comp==big)[0]; tr=cKDTree(A[good])
    def path(a,b):
        s,t=int(good[tr.query(a)[1]]),int(good[tr.query(b)[1]]); D={s:0};pr={};h=[(0,s)]
        while h:
            d,u=heapq.heappop(h)
            if u==t: break
            if d>D[u]: continue
            for v_,w in adj[u]:
                nd=d+w
                if nd<D.get(v_,1e18): D[v_]=nd; pr[v_]=u; heapq.heappush(h,(nd,v_))
        r=[t]
        while r[-1]!=s and r[-1] in pr: r.append(pr[r[-1]])
        return [a]+[tuple(A[k]) for k in r[::-1]]+[b]
    W=[]
    for wid,nm in WALKS:
        L=[p for p in P if p.get('walk')==wid]; legs=[]; tot=0
        for a,b in zip(L,L[1:]+L[:1]):
            q=LineString(path((a['sx'],a['sz']),(b['sx'],b['sz']))); tot+=q.length if b is not L[0] else 0; legs.append([round(v,0) for v in np.asarray(q.simplify(1.5).coords).ravel().tolist()])
        W.append(dict(id=wid,name=nm,m=round(tot),stops=[p['id'] for p in L],legs=legs)); print(nm,len(L),round(tot),'m')
    # fountains for the sound of water
    F=[]
    for e in json.load(open(RAW/'osm'/'pois.json'))['elements']+json.load(open(RAW/'osm'/'land.json'))['elements']:
        if (e.get('tags') or {}).get('amenity')=='fountain':
            g=e if 'lat' in e else None
            if g: lo,la=g['lon'],g['lat']; r=3
            elif 'bounds' in e: b=e['bounds']; lo,la=(b['minlon']+b['maxlon'])/2,(b['minlat']+b['maxlat'])/2; r=min(40,(b['maxlat']-b['minlat'])*55500)
            else: continue
            x,z=ll(lo,la)
            if all(math.hypot(x-q[0],z-q[1])>8 for q in F): F.append([round(x),round(z),round(max(2,r))])
    for lo,la,r in ((-77.0405,38.88944,22),(-77.0436,38.8841,6),(-77.0439,38.8834,6),(-77.0431,38.8828,8)):
        x,z=ll(lo,la)
        if all(math.hypot(x-q[0],z-q[1])>8 for q in F): F.append([round(x),round(z),r])
    json.dump(dict(places=P,walks=W,fountains=F),open(OUT/'places.json','w'),separators=(',',':'),ensure_ascii=False,default=float)
    print(len(P),'places',sum('walk' in p for p in P),'sights',len(F),'fountains')
    addresses()
    # ---- shops, food, hotels
    K={'restaurant':'Restaurant','fast_food':'Food','cafe':'Cafe','bar':'Bar','pub':'Bar','theatre':'Theatre','cinema':'Cinema','library':'Library','bank':'Bank','pharmacy':'Pharmacy','university':'University','school':'School','place_of_worship':'Place of worship','embassy':'Embassy','post_office':'Post office','marketplace':'Market','nightclub':'Club','hospital':'Hospital','police':'Police','fire_station':'Fire station'}
    out=[];dup=set(p['name'].lower() for p in P); kinds=[]
    for fn in('pois','buildings'):
        for e in json.load(open(RAW/'osm'/f'{fn}.json'))['elements']:
            t=e.get('tags') or {}; n=t.get('name')
            if not n or len(n)>60: continue
            k=K.get(t.get('amenity')) or ({'hotel':'Hotel','museum':'Museum','gallery':'Gallery','artwork':'Public art','attraction':'Sight','hostel':'Hostel'}.get(t.get('tourism'))) or (t.get('shop') and t['shop'] not in('vacant','yes') and t['shop'].replace('_',' ').capitalize()) or ('Shop' if t.get('shop')=='yes' else None) or ('Memorial' if t.get('historic') in('memorial','monument') else None) or (('Embassy' if t.get('office')=='diplomatic' or t.get('diplomatic') else 'Government') if t.get('office') in('government','diplomatic') else None) or ('Building' if fn=='buildings' else None)
            if not k: continue
            if 'lat' in e: lo,la=e['lon'],e['lat']
            elif 'bounds' in e: b=e['bounds']; lo,la=(b['minlon']+b['maxlon'])/2,(b['minlat']+b['maxlat'])/2
            else: continue
            x,z=ll(lo,la); key=(n.lower(),round(x/60),round(z/60))
            if not(XMIN<x<XMAX and ZMIN<z<ZMAX) or key in dup or n.lower() in dup: continue
            dup.add(key); s=across(x,z,-7 if k!='Building' else 8)
            if k not in kinds: kinds.append(k)
            out.append([n,kinds.index(k),round(s[0]),round(s[1]),round(math.degrees(math.atan2(x-s[0],-(z-s[1])))%360)])
    out.sort(key=lambda r:r[0].lower()); json.dump(dict(kinds=kinds,items=out),open(OUT/'pois.json','w'),separators=(',',':'),ensure_ascii=False); print(len(out),'pois')
