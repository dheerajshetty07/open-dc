from lib import *; from PIL import Image; from scipy import ndimage as nd
b=np.load('dsm.npy'); b=np.where(np.isnan(b),0,b); d=np.array([110,352.5]); d/=np.hypot(*d); n=np.array([d[1],-d[0]]) # east
O=np.array([-722.5,3789.]); print('d',d,'n',n)
def smp(u,v,o=1): X=O[0]+d[0]*u+n[0]*v; Z=O[1]+d[1]*u+n[1]*v; return nd.map_coordinates(b,[(Z-Z0)*2-.5,(X-X0)*2-.5],order=o)
if __name__=='__main__':
    U,V=np.meshgrid(np.arange(-90,470,.5),np.arange(-110,75,.5)); a=smp(U,V); gu=np.gradient(a,axis=1); gv=np.gradient(a,axis=0); v=np.clip((a-4)/28,0,1); im=np.stack([v,np.abs(1-2*np.abs(v-.5)),1-v],-1)*np.clip(.75-gu*.3-gv*.3,.2,1.4)[...,None]*255; Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save('hall.png')
    np.set_printoptions(linewidth=230,precision=1,suppress=True)
    vv=np.arange(-60,12,1.); 
    for u in(150,157,164): print('u',u,smp(np.full(len(vv),float(u)),vv))
    uu=np.arange(140,200,1.); 
    for w in(-3,-8,-14,-22,-27,-34,-37): print('v',w,smp(uu,np.full(len(uu),float(w))))
    # bay: autocorrelation of the dome row
    s=smp(np.arange(10,360,.1),np.full(3500,-8.)); s=s-nd.uniform_filter1d(s,400); f=np.abs(np.fft.rfft(s*np.hanning(3500),1<<18)); k=np.argmax(f[1000:6000])+1000; print('bay',(1<<18)/k*.1); ph=[(np.sum(s*np.cos(2*np.pi*(np.arange(10,360,.1)-p)/((1<<18)/k*.1))),p) for p in np.arange(0,14,.1)]; print('dome centre at',max(ph)[1])
