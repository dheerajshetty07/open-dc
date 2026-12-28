// DC OCTO 2023 footprint 2656, 2025 ortho and 2024 DSM, adapted in metres.
// Bay rhythm and crowns from Commons, One Franklin Square (November 2023).
// West lobby and lettering: Washington Post, "Inside the wild ride that landed
// The Washington Post on K Street" (2015) and exterior press photo (March 2025).
// Rear, east lobby, finishes, door dimensions and lighting are interpretations.
export const meta = {
  name: 'One Franklin Square', x: 409, z: -1492, y: 22.68, front: 180,
  replaces: ['b1003'], lod: [210, 780],
  info: 'The twin towers of One Franklin Square rise above the Washington Post offices on K Street.'
};

export function build(k) {
  const near = k.lod === 0, far = k.lod === 2;
  const stone = () => k.mat('granite', '#ded6c4');
  const metal = () => k.mat('bronze', '#494648');
  const pane = (x,y,w,h,z=.04,tint='#24446a') => {
    const l=x-w/2, r=x+w/2;
    k.mat('glass',tint).quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z]);
  };
  // Paired lights framed by projecting piers. The spandrels vary in depth.
  function bays(w,n,start,rows,tower=false) {
    const pitch=w/n;
    if (far) {
      k.row(n,pitch,()=>{
        for(let j=0;j<rows;j++) pane(0,start+3.55*j,pitch*.73,2.55);
      });
      return;
    }
    k.row(n,pitch,i=>{
      for(let j=0;j<rows;j++){
        const y=start+3.55*j, width=pitch*(tower ? .73 : .76);
        pane(0,y,width,2.52);
        if(near){
          metal().box(.085,2.55,.1,0,y,.105,'b');
          metal().box(width,.08,.11,0,y+2.04,.10,'b');
          stone().box(width+.12,.12,.25,0,y-.12,.105,'b');
        }
      }
      if(near && !tower && rows>1){
        // Small paired fins at the heads of the upper window groups.
        k.both(pitch*.22,()=>stone().box(.19,1.21,.44,0,start+(rows-1)*3.55-.98,.22));
      }
      if(near || tower){
        const h=rows*3.55-.32;
        stone().box(pitch*.216,h,.38,-pitch/2,start-.42,.12,'b');
        if(i===n-1) stone().box(pitch*.216,h,.38,pitch/2,start-.42,.12,'b');
      }
    });
  }
  // Tower portals. Pavement rises about 1.2 m between the two entrances.
  function portal(west) {
    const sill = west ? -1.18 : -.04;
    const brass = () => k.mat('gold','#e1b667');
    const jamb = () => k.mat('granite','#c6ae9e');
    const ink = '#191c24';
    const lettering = (str,size) => k.text(str,{size,color:ink,font:'"STIXGeneral", "Cambria Math", math, serif',weight:400,spacing:-.018});
    // The gridded transom is set behind stepped, coursed stone jambs.
    k.solid(false);
    metal().box(5.6,8.3-sill,.18,0,sill,.20);
    pane(0,sill,5.25,8.15-sill,.32,'#1c2b39');
    if(far) return;
    const head=sill+2.82;
    k.row(8,.74,()=>metal().box(.075,8.22-head,.14,0,head,.4));
    for(let i=0;i<=5;i++) metal().box(5.34,.078,.13,0,head+i*(8.19-head)/5,.42);
    k.solid(true).both(3.59,side=>{
      for(let i=0;i<12;i++){
        const y=8.39-(i+1)*.99;
        if(!west || side<0 || (i!==7 && i!==8))
          jamb().box(1.61,.962,1.35,0,y,.72);
        else if(i===8) jamb().box(1.61,1.952,1.35,0,y,.72);
        jamb().box(.29,.958,1.05,-side*.95,y,.56);
        jamb().box(.29,.958,.75,side*.95,y,.41);
      }
    });
    jamb().box(9,3.2,1.31,0,8.39,.68);
    k.solid(false).row(5,2.14,()=>stone().box(.34,3.3,.26,0,8.5,1.42));
    for(const y of [9.84,10.16]) stone().box(8.8,.052,.12,0,y,1.64);
    if(west){
      k.at(0,10.02,1.78,()=>lettering('𝕿𝖍𝖊 𝖂𝖆𝖘𝖍𝖎𝖓𝖌𝖙𝖔𝖓 𝕻𝖔𝖘𝖙',.59));
      ['𝕿𝖍𝖊','𝖂𝖆𝖘𝖍𝖎𝖓𝖌𝖙𝖔𝖓','𝕻𝖔𝖘𝖙'].forEach((str,i)=>
        k.at(3.59,sill+1.79-i*.215,1.45,()=>lettering(str,.145)));
    } else {
      k.at(0,10,1.78,()=>k.text('1301',{size:.56,spacing:.085,color:ink}));
    }
    k.both(1.7,()=>k.light(0,3.1,1.7,{r:6,s:.7}));
    k.solid(true);
    brass().box(5.34,.17,.34,0,head-.17,.51);
    k.both(1.99,()=>{
      pane(0,sill,1.17,2.65,.55,'#233544');
      k.both(.59,()=>brass().box(.08,2.67,.12,0,sill,.58));
      brass().box(1.2,.065,.09,0,sill+1.04,.65);
      brass().box(1.2,.17,.12,0,sill,.59);
      if(near) brass().box(.045,.64,.09,-.42,sill+.77,.71);
    });
    // Brass drum, curved sidelights and the two visible wings of the door.
    k.at(0,sill, .39,()=>{
      k.solid(true);
      brass().cylinder(1.38,.17,{y:2.64,seg:32});
      brass().cylinder(.078,2.65);
      for(const side of [-1,1]){
        k.mat('glass','#223443').lathe([[1.3,0],[1.3,2.64]],{a0:side*Math.PI/2-.55,a1:side*Math.PI/2+.55,seg:10});
        k.at(side*1.11,0,.68,()=>brass().cylinder(.052,2.65));
        k.keep(()=>k.solid(false).at(0,0,side*.75,()=>{
          k.mat('glass','#374754').box(.028,2.5,1.16,0,.12,.63);
          k.at(0,0,1.25,()=>brass().cylinder(.044,2.64));
          brass().box(.055,.065,1.25,0,1.04,.62);
          brass().box(.065,.12,1.25,0,0,.62);
        }));
      }
    });
    if(near) k.row(3,1.75,()=>k.mat('emissive','#ffe3b2').cylinder(.115,.04,{y:8.35,seg:10}));
  }

  const outline=[[59.9,-2.8],[61.8,-2.9],[61.8,-22.1],[-60.3,-21.9],[-60.9,22.2],
    [-42,22.1],[-42,19],[-32.6,19],[-32.6,22],[-17.5,22],[-17.5,19.8],
    [-8.6,19.8],[-8.6,21.8],[9.5,21.7],[9.5,18.9],[18.5,18.9],[18.5,22.1],
    [33.7,22.4],[33.7,19.9],[43,19.9],[43.1,22.4],[61.8,22.4],[61.8,3.1],[59.9,3.1]];
  stone().prism(outline,-3.5,28.35);
  k.keep(()=>{
    k.solid(false);
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i], [u,v]=outline[(i+1)%outline.length];
      const w=Math.hypot(u-x,v-z), cx=(x+u)/2;
      if(w<4) continue;
      const front=v+z>36, lobby=front && Math.abs(cx)<2;
      if(front && Math.abs(Math.abs(cx)-26)<2) continue;
      const n=Math.round(w/3.05);
      k.at(cx,0,(z+v)/2,Math.atan2(z-v,u-x),()=>{
        bays(w-.62,n,4.05,lobby ? 5 : 7);
        if(lobby){
          k.row(3,5.85,()=>{
            pane(0,21.42,5.47,6.17);
            if(!far){
              metal().box(5.5,.2,.16,0,24.35,.12);
              k.both(1.36,()=>metal().box(.09,6.2,.17,0,21.4,.12));
              stone().box(.43,6.95,.51,-2.925,21.04,.21);
            }
          });
        }
        if(far) return;
        stone().box(w,.45,.55,0,27.92,.17);
        stone().box(w,.55,.65,0,3.05,.21);
        k.row(n,(w-.55)/n,()=>{
          pane(0,-2.8,2.42,5.82);
          if(near) metal().box(.11,5.8,.18,0,-2.8,.14);
        });

      });
    }
  });
  // Upper offices, perimeter terraces and penthouse.
  function level(w,d,base,top,z,rows){
    k.at(.45,base,z,()=>{
      stone().box(w,top-base,d);
      stone().box(w+.6,.32,d+.6,0,top-base-.31);
      k.keep(()=>{
        k.solid(false);
        k.sides(w,d,(_,len)=>{
          bays(len-.85,Math.round(len/3.05),.5,rows);
          if(!far){
            metal().box(len,.095,.15,0,top-base-.53,.14);
            // Bronze terrace rails stand clear of the window reveals.
            const posts=Math.floor(len/1.55);
            metal().box(len,.082,.08,0,1.02,.91);
            metal().box(len,.065,.08,0,.18,.91);
            if(near) k.row(posts,len/posts,()=>metal().box(.052,1.06,.06,0,0,.91));
          }
        });
      });
    });
  }
  level(116,39,28.35,35.6,-.2,2);
  level(108,35,35.6,42.8,-.3,2);
  k.at(0,42.8,-.6,()=>{
    k.mat('seam','#9d9b8e').box(95,3.85,23);
    if(!far) k.sides(95,23,(_,len)=>{
      metal().box(len,.26,.25,0,.07,.1);
      k.keep(()=>k.solid(false).row(Math.round(len/.92),.92,()=>
        k.mat('seam','#72746e').box(.05,3.55,.09,0,.3,.06)));
    });
  });
  k.mat('roof','#ad917d').box(94.4,.22,22.5,0,46.65,-.6);
  if(!far) for(const x of [-38,20,30,40]){
    k.mat('roof','#777979').box(8,1.7,5,x,46.87,-8);
    k.at(x,48.57,-8,()=>k.row(2,3.6,()=>metal().cylinder(1.42,.34,{seg:12})));
  }
  // The two vertical strips rise through the terrace line into fluted lanterns.
  for(const x of [-25.75,25.75]) k.at(x,0,15.25,()=>{
    stone().box(15.35,20,14,0,28.33,0);
    stone().box(12.5,4,12.5,0,48.33,0);

    k.at(0,0,7.28,()=>{
      stone().box(9.3,56.65,1.35,0,-3.2,-.58);
      k.solid(false).at(0,0,.095,()=>{
        bays(8.65,4,11.76,11,true);
        k.row(4,2.16,()=>pane(0,50.83,1.58,2.04));
        k.row(5,2.16,i=>{
          const h=i===0||i===4?54.4:53.65;
          stone().box(.43,h-11.06,.66,0,11.06,.18);
          if(!far) stone().box(.18,h-11.06,.25,0,11.06,.55);
        });
      });
      k.both(6.02,()=>{
        stone().box(2.68,51.5,.87,0,-3.2,-.39);
        if(!far){
          metal().box(1.72,5.4,.13,0,-2.52,.11);
          if(near) k.row(11,.15,()=>metal().box(.056,5.36,.19,0,-2.5,.205));
        }
        k.at(0,0,.045,()=>bays(2.38,1,4.05,12,true));
      });
      k.keep(()=>k.at(0,0,.095,()=>portal(x<0)));
    });
    if(!far) k.sides(15.35,14,(i,w)=>{
      if(i) bays(w-.85,5,29,5,true);
    });
    // Recesses on the four shoulders beneath each illuminated crown.
    if(!far) k.sides(12.5,12.5,i=>{
      if(i) bays(10.9,5,48.94,1,true);
    });
    k.glow(.72);
    k.solid(true);
    stone().box(9.72,4.15,9.72,0,52.33,0);
    k.solid(false).sides(9.72,9.72,()=>{
      if(!far) k.row(4,2.18,()=>pane(0,52.38,1.6,1.8));
      k.row(5,2.18,i=>{
        const h=i===0||i===4?5.5:4.8;
        stone().box(.6,h,.68,0,57.35-h,.16);
      });
    });
    k.solid(true);
    stone().box(8.8,.48,8.8,0,56.48);
    k.at(0,56.96,0,()=>k.mat('seam','#b4a688').hip(8.4,8.4,8.6,{over:0}));
    k.solid(false);
    if(!far) k.ring(4,0,()=>{
      for(let i=-4;i<=4;i++) k.mat('bronze','#b99a65').limb([i,57,4.23],[0,65.57,0],.075,.035,6);
    });
    k.mat('gold').cylinder(.14,2.54,{y:65.46,r2:.045,seg:8});
    k.glow(0).solid(true);
  });
}
