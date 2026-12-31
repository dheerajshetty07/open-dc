from lib import ROOT
import pickle,json,re
I=pickle.load(open('binfo.pkl','rb')); o={}
for b,n,c,x,z,a,h in I:
    n_=n or ''; k=f'b{b}'; plain=lambda w='#cfcac0',**q:dict(preset='blank-stone',wall=w,wallMat='panel',trim=w,trimMat='panel',cornice='none',corniceH=.3,groundH=3,floor=4,**q)
    if n_=='Terminal 2': s=dict(preset='office-glass',wall='#d9d5ca',wallMat='panel',base='#cbc6ba',baseMat='concrete',spandrel='#cfcbc0',spandrelMat='panel',frame='white',glass='bluegreen',floor=5,groundH=4.6,ground='plain',note='white frames and panels, glass above the apron: photo 2025e and the 2018 walkway photo')
    elif n_=='Terminal 1': s=dict(preset='federal-stripped',wall='#e9e6de',wallMat='stucco',base='#e9e6de',baseMat='stucco',trim='#e9e6de',trimMat='stucco',window='punched',bay=4.2,winW=.42,winH=.5,cornice='band',corniceH=1,ground='plain',note='white walls, dark punched windows: photos of 2013 and 2015')
    elif c=='parking' or n_.startswith('Parking'): s=dict(preset='parking')
    elif c in('apartments','residential'): s=dict(preset='apt-1960s' if h<60 else 'apt-2010s-glass')
    elif c=='office' or h>25: s=dict(preset='kst-ribbon')
    elif 'Aquatics' in n_: s=dict(preset='office-glass')
    elif c=='hangar': s=plain('#d6d2c8')
    else: s=plain()
    s.setdefault('note','plain on purpose: no open photo; footprint OpenStreetMap, heights 2022 survey'); o[k]=s
p=ROOT/'facades/z_dca.json'; open(p,'w').write('{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k,v in o.items())+'\n}\n'); print(len(o))
