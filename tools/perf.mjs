// node tools/perf.mjs '<query>' [WxH] : ms per frame (GPU finished) while the camera drifts forward, then with parts switched off.
const [q = 'p=-300,-1470,270,walk&t=12&season=2', wh = '1728x1080', only] = process.argv.slice(2), [w, h] = wh.split('x').map(Number);
const js = `(async()=>{const F=app.frame.bind(app);app.frame=()=>{};const gl=app.renderer.getContext(),b=new Uint8Array(4);await new Promise(r=>setTimeout(r,200));
const med=a=>a.sort((x,y)=>x-y)[a.length>>1],r1=v=>+v.toFixed(1);
const run=(n=36)=>{const c=[],g=[];for(let i=0;i<n;i++){const t0=performance.now();F(1/60);const t1=performance.now();app.renderer.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);c.push(t1-t0);g.push(performance.now()-t0);}const s=[...g].sort((x,y)=>x-y);return{cpu:r1(med(c)),total:r1(med(g)),p95:r1(s[s.length*.95|0]),calls:app.renderer.info.render.calls,ktris:Math.round(app.renderer.info.render.triangles/1000)}};
run(20);const o={base:run()};
const only=${JSON.stringify(only || '')};
if(!only){const sh=app.shadow.update;app.shadow.update=()=>{};o.noShadow=run();app.shadow.update=sh;
if(app.post.ao){const a=app.post.ao.enabled;const c=app.post.ao.configuration;const i=c.intensity;const R=app.post.ao.render;const {RenderPassLike}={};const rt=app.post.c;const ao=app.post.ao;ao.render=function(r,wb,rb){r.setRenderTarget(wb);r.clear();r.render(app.scene,app.camera);this.needsSwap=true};o.noAO=run();ao.render=R;}
app.post.c.setPixelRatio(.5);o.halfRes=run();app.post.c.setPixelRatio(1);
const kids=app.scene.children.filter(c=>c.visible&&!c.isLight&&!c.isCamera);const groups={};for(const k of kids){let n=k.name||k.userData.mod||k.type;(groups[n]||=[]).push(k)}
o.groups={};const tri=c=>{let t=0;c.traverseVisible(m=>{if(m.isMesh){const g=m.geometry,n=(g.index?g.index.count:g.attributes.position?.count||0)/3;t+=Math.min(n,g.drawRange.count/3)*(m.isInstancedMesh?m.count:m.geometry.isInstancedBufferGeometry?(m.geometry.instanceCount||0):1)}});return t};
const L=Object.entries(groups).map(([n,a])=>[n,a,a.reduce((s,c)=>s+tri(c),0)]).sort((a,b)=>b[2]-a[2]);
for(const [n,a,t] of L.slice(0,9)){a.forEach(c=>c.visible=false);const r=run(14);a.forEach(c=>c.visible=true);o.groups[n+' x'+a.length+' '+Math.round(t/1000)+'k']=r1(o.base.total-r.total)}
o.mods={};for(const m of app.modules)if(m.update){const c=[];for(let i=0;i<30;i++){const t=performance.now();m.update(1/60,app);c.push(performance.now()-t)}o.mods[m.name]=+med(c).toFixed(2)}}
app.frame=F;return o})()`;
const r = await fetch('http://127.0.0.1:8099/shot', { method: 'POST', body: JSON.stringify({ q, w, h, js }) }).then(r => r.json()); console.log(JSON.stringify(r.r ?? r, null, 1), r.logs);
