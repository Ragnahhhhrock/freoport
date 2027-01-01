/* The two big multi-storey car parks of the town centre: the FOMO car park (22 Henderson Street, once the Queensgate car park, now Times Parking) and the Collie Street Car Park (17 to 25 Collie Street, 2003).
   Plots are the surveyed OSM footprints. Fronts, colours and lettering follow Google Street View (Henderson and Queen Streets May 2026, William Street June 2024, Collie Street November 2024); roofs and the back of Collie Street follow the aerial and 3D pictures seen on 1 January 2027. Heights are estimates.
   f is the frame of each street front: x left to right as seen from the street, y up, z out over the footpath, so the building is at negative z. The ground is level at both, so nothing here is fixed.
   The painted bands at FOMO use the real colours in a pattern of our own (GEM): do not copy the artwork. No operator's logo is drawn.
   The one mapped driveway runs 2 m into the FOMO entrance at u = 58 to 64: keep everything there above 3 m or further back than z = -3.
   CARPARKS_REPLACED lists the plain footprints these stand in for. After any change run node tools/audit/carparks.js for low, medium and high; "bad" must be empty. */
export const CARPARKS_REPLACED=[[189,1028],[-160,962]];
export function makeCarParks({small,low,THREE,K,GY,root,put,at,light,text}){
  const GL='#33434e',DK='#26292c',CONC='#b7b2a8',SOF='#98958d',WH='#eceae4',STEEL='#848c90';
  let b=root(0,0),seed=2003;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  // a car on a deck: nose along z (d = 1 towards the street, -1 away from it)
  const car=(f,u,y,z,p,d=1)=>{const on=rnd()<p,r=rnd(),c=rnd(),t=rnd();if(!on||small&&t>.4)return;const q=at(f,u,y,z),e=at(f,u,y,z+d),k=carType(r);K.parked.push({x:q.x,z:q.z,a:-Math.atan2(e.z-q.z,e.x-q.x),k,c:carPaint(k,c),y:q.y+.03});};
  const line=(f,x0,x1,z0,z1,y,c='#e9e7df')=>f.bx(x0,x1,y+.01,y+.03,z0,z1,c);
  const arrow=(f,x,z,y,d=1)=>{const Y=y+.035;f.face([[x-1.5*d,Y,z-.08],[x+.4*d,Y,z-.08],[x+.4*d,Y,z+.08],[x-1.5*d,Y,z+.08]],'#e9e7df').face([[x+.4*d,Y,z-.38],[x+1.4*d,Y,z],[x+.4*d,Y,z+.38]],'#e9e7df');};
  const oval=(f,x,y,z,w,h,c,d=.1)=>f.ext(Array.from({length:small?14:24},(_,i,N=small?14:24)=>[x+Math.cos(i/N*Math.PI*2)*w/2,y+Math.sin(i/N*Math.PI*2)*h/2]),z,d,c);
  const boom=(f,x,z,w,s=1)=>{f.bx(x-.18,x+.18,.15,1.2,z-.2,z+.2,'#e07a25');for(let i=0;i<4;i++)f.bx(Math.min(x+s*w*i/4,x+s*w*(i+1)/4),Math.max(x+s*w*i/4,x+s*w*(i+1)/4),1,1.1,z-.04,z+.04,i%2?'#c8382e':'#f2f2ee');};
  const ticket=(f,x,z)=>f.bx(x-.2,x+.2,.15,1.5,z-.18,z+.18,DK).bx(x-.16,x+.16,.95,1.4,z+.18,z+.2,'#3f8fd0','glass');

  /* ================= FOMO car park, Henderson Street: shops and the entrance under five decks with painted precast bands ================= */
  {const f=b.wall([132,1047],[250,1027]),L=f.L,W=33.3,FH=3,Y=[4.2,7.2,10.2,13.2,16.2],NAVY='#252c44',YL='#e9ca3c',OR='#e4512f',PK='#c8709c',AP='#ea8a3c',CR='#efe6d2',RUST='#7b3b2b',BLK='#dedad0';
   const wf=f.sub(0,0,-W,-Math.PI/2),ef=f.sub(L,0,0,Math.PI/2),bf=f.sub(L,0,-W,Math.PI);
   // our own pattern: diamonds of nested colour, [centre along the front, height, half width, half height, colours from the outside in], over navy panels with white triangles
   const GEM=[[0,10.6,9.5,8.5,[YL,OR,PK]],[20,9,7,7,[YL,OR,CR]],[35.5,12,6.5,7.5,[PK,YL,OR]],[51.5,9,7.5,7,[OR,PK,CR]],[67,12,6.5,7.5,[YL,PK,OR]],[82.5,9,7.5,7,[PK,OR,YL]],[98,12,7,7.5,[YL,AP,OR]],[119.7,10.5,13.5,10,[AP,OR,PK]],[140,9.5,11,11,[YL,CR,AP]]];
   /* one painted strip along a side: s0 is its place along the front's measure, y0 to y1 and z0 to z1 its lower and upper edge, tri the height of the white triangles on it */
   const strip=(g,len,s0,y0,z0,y1,z1,tw,two)=>{const nl=Math.hypot(y1-y0,z1-z0),ny=(z0-z1)/nl,nz=(y1-y0)/nl,P=(x,t,e)=>[x,y0+(y1-y0)*t+ny*e,z0+(z1-z0)*t+nz*e];g.face([P(0,0,0),P(len,0,0),P(len,1,0),P(0,1,0)],NAVY);
     const half=(G,t,k)=>G[2]*(1-k/G[4].length-Math.abs(y0+(y1-y0)*t-G[1])/G[3]),cl=x=>Math.min(len,Math.max(0,x)),near=(x,t)=>GEM.some(G=>Math.abs(x+s0-G[0])<half(G,t,0)+.45);
     for(const G of GEM){const c=G[0]-s0;G[4].forEach((col,k)=>{const a=Math.max(0,half(G,0,k)),e=Math.max(0,half(G,1,k));if(a<=0&&e<=0)return;const q=[cl(c-a),cl(c+a),cl(c+e),cl(c-e)];if(q[1]-q[0]<.02&&q[2]-q[3]<.02)return;g.face([P(q[0],0,.012*(k+1)),P(q[1],0,.012*(k+1)),P(q[2],1,.012*(k+1)),P(q[3],1,.012*(k+1))],col);});}
     const w=small?tw*2:tw;for(let x=w*.5;x<len-w*.5;x+=w){if(near(x,.5))continue;if(two)g.face([P(x-w*.45,.96,.012),P(x+w*.45,.96,.012),P(x,.52,.012)],CR).face([P(x-w*.45,.06,.012),P(x+w*.45,.06,.012),P(x,.48,.012)],CR);else g.face([P(x-w*.45,.96,.012),P(x+w*.45,.96,.012),P(x,.2,.012)],CR);}};
   const band=(g,len,s0,y,first)=>{strip(g,len,s0,y+.34,.62,y+1.08,.2,.95,1);g.face([[0,y+1.08,.2],[len,y+1.08,.2],[len,y+1.08,-.05],[0,y+1.08,-.05]],NAVY).face([[0,y+.34,.62],[len,y+.34,.62],[len,y+.26,.05],[0,y+.26,.05]],NAVY).bx(0,len,y,y+1.08,-.05,0,'#4b4c50');
     if(!first)strip(g,len,s0,y-.34,.24,y+.14,.24,.95,0);g.bx(0,len,y-.35,y+.14,0,.235,SOF);
     // joints between the panels, and the little blocks that carry them
     for(let x=4;x<len-1;x+=4)g.face([[x-.05,y+.33,.665],[x+.05,y+.33,.665],[x+.05,y+1.09,.245],[x-.05,y+1.09,.245]],DK);if(!small&&!first)for(let x=1;x<len;x+=2)g.bx(x-.3,x+.3,y+.14,y+.34,.02,.3,NAVY);};
   Y.forEach((y,i)=>{f.bx(0,L,y-.35,y,-W,0,i===4?'#cfc4b0':CONC);band(f,L,0,y,!i);band(wf,W,-W,y,!i);band(ef,W,L,y,!i);bf.bx(0,L,y-.35,y+1.05,-.2,0,'#c4c1b8','conc');});
   // columns: every 8 m, in pairs at the two movement joints. Behind them the decks run back to the wall against the offices
   const N=15,p=L/N;for(let i=0;i<=N;i++)for(const d of i===6||i===11?[-.42,.42]:[i?i===N?-.9:0:.9]){const x=i*p+d;f.bx(x-.26,x+.26,Y[0],Y[4]-.35,-1.25,-.65,WH);if(!small||i%2)for(const z of[-11.2,-22.6])f.bx(x-.26,x+.26,Y[0],Y[4]-.35,z-.3,z+.3,'#c9c7c0');}
   for(const g of[wf,ef])for(const x of[8.3,16.6,25])g.bx(x-.3,x+.3,Y[0],Y[4]-.35,-1.2,-.6,WH);f.bx(.5,L-.5,Y[0],Y[4]-.35,-W+.1,-W+.3,'#6f6e6a');
   for(let i=0;i<4;i++){const y=Y[i],s=Y[i+1]-.35;if(!small)for(let x=6;x<L;x+=8)f.beam([x-.9,s-.12,-5],[x+.9,s-.12,-6.2],.09,'#f6f6f0');for(let x=2;x<L-1.5;x+=2.62)car(f,x,y,-3.1,i<2?.6:.4);for(let x=14;x<L-12;x+=2.62)car(f,x,y,-14.2,.35,-1);for(const x of[20,60,100])light(f,x,y+2.3,-4,5,'white',.45);}

   /* the ground floor under a dark canopy */
   const z0=-.3,wall=(g,a,e,c,m='plain')=>g.bx(a,e,0,3.86,z0-.3,z0,c,m);
   for(const[a,e]of[[.3,55.6],[78.4,L-.3]])f.bx(a,e,0,3.85,-W+.05,-.6,'#55565a');
   // canopy: pale soffit, dark fascia
   {const C=(g,a,e,o)=>g.bx(a,e,3.86,4,0,o,'#d9d6cd').bx(a,e,3.84,4.56,o,o+.12,'#3a404c').bx(a,e,4.5,4.58,0,o,'#3a404c');C(f,-1.6,L+1.72,1.7);C(wf,0,W,1.6);C(ef,0,W,1.6);}
   // deep rust-red window frames that stand out of the blockwork
   const fw=(g,x,y,w,h)=>{const t=.22;g.bx(x-w/2,x+w/2,y,y+h,z0,z0+.04,GL,'glass');for(const[a,e,c,d]of[[-w/2-t,-w/2,-t,h+t],[w/2,w/2+t,-t,h+t]])g.bx(x+a,x+e,y+c,y+d,z0,z0+.34,RUST);for(const[c,d]of[[-t,0],[h,h+t]])g.bx(x-w/2,x+w/2,y+c,y+d,z0,z0+.34,RUST);};
   const plinth=(g,a,e)=>g.bx(a,e,0,.28,z0,z0+.06,RUST).bx(a,e,3.72,3.86,z0,z0+.06,RUST),pier=(g,x)=>g.bx(x-.4,x+.4,.28,3.72,z0,z0+.1,'#d3cdbd');
   const glaze=(g,a,e,y0,y1,n,c=DK,fr=.08)=>{g.bx(a,e,y0,y1,z0-.02,z0+.03,GL,'glass');for(let i=0;i<=n;i++){const x=a+(e-a)*i/n;g.bx(x-fr/2,x+fr/2,y0,y1,z0,z0+.09,c);}for(const y of[y0,(y0+y1)/2+.3,y1-.08])g.bx(a,e,y,y+.08,z0,z0+.09,c);};
   // café on the William Street corner, the wall of dots, service doors
   wall(f,0,7.2,'#25282e');glaze(f,.5,6.9,1.15,3.6,5);wall(f,7.2,23.7,'#efede6');plinth(f,24,55.6);f.bx(9.3,12.6,1.9,3.05,z0,z0+.06,DK);text(f,'FOMO',10.95,2.46,z0+.08,2.7,.8,'#eceae4',{font:'400 ',lit:1});
   {const s=small?.95:.62;for(let x=7.7,i=0;x<23.4;x+=s*.87,i++)for(let y=.3+(i%2)*s/2;y<3.7;y+=s){const t=(x-7.7)/15.7;if(x>9&&x<12.9&&y>1.7&&y<3.2||rnd()>.5+t*.7)continue;const r=.05+t*.17;f.face(Array.from({length:6},(_,k)=>[x+Math.cos(k*Math.PI/3)*r,y+Math.sin(k*Math.PI/3)*r,z0+.015]),DK);}}
   wall(f,23.7,27.2,WH);for(const x of[24.6,26])f.bx(x-.6,x+.6,.05,2.6,z0,z0+.05,'#d8d7d1').bx(x-.03,x+.03,.05,2.6,z0+.05,z0+.06,'#9a9a95');wall(f,27.2,31,'#d7d5ce');glaze(f,27.6,30.6,.9,3.4,5);
   wall(f,31,47.6,BLK,'ash');for(const[x,y,w,h]of[[32.6,.9,1.3,2.1],[35.3,1.5,1.5,1.3],[38.2,1.2,1,1.8],[40.7,.75,1.35,2.3],[43.5,1.5,1.5,1.3],[46,1.2,1.1,1.8]])fw(f,x,y,w,h);
   wall(f,47.6,55.6,WH,'brick');for(const x of[31.2,47.8,55.2])pier(f,x);f.bx(50.4,53.2,.05,3.3,z0,z0+.1,RUST).bx(50.6,53,.1,3.15,z0+.1,z0+.13,GL,'glass').bx(51.75,51.85,.1,3.15,z0+.13,z0+.17,RUST);
   wall(f,78.4,87.6,BLK,'ash');for(const[x,y,w,h]of[[80,1.55,1.4,1.3],[82.1,.95,1.2,2],[84.2,1.45,1,1.4],[86.2,1.05,1.1,1.9]])fw(f,x,y,w,h);wall(f,87.6,94.2,WH,'brick');fw(f,89.5,1.8,.8,1);fw(f,92,1.8,1.7,1);
   wall(f,94.2,107.4,BLK,'ash');for(let i=0;i<6;i++)fw(f,95.9+i*2.1,1,1.35,2.1);wall(f,107.4,L,BLK,'ash');glaze(f,108,114,.1,3.3,4,RUST,.14);glaze(f,114.6,L-.5,1.3,3.3,2,RUST,.14);plinth(f,78.4,L);for(const x of[78.7,87.8,94,107.2])pier(f,x);
   for(const x of[4,18,40,52,84,100,112])light(f,x,3.6,1,4.5,'warm',.7);
   // William Street end: the café's other windows and a door. Queen Street end: more framed windows
   wall(wf,0,W,'#25282e');glaze(wf,W-9,W-5.2,1.15,3.6,3);glaze(wf,W-4,W-.5,1.15,3.6,3);wf.bx(W-5.1,W-4.1,.05,2.6,z0,z0+.06,'#3b3430');glaze(wf,W-16,W-10,1.15,3.4,4);text(wf,'FOMO',W-20,2.5,z0+.05,2.7,.8,'#eceae4',{font:'400 ',lit:1});
   wall(ef,0,W,BLK,'ash');plinth(ef,0,W);for(const[x,y,w,h]of[[2.4,.9,2,2.3],[6.2,1.4,1.7,1.5],[11,1,1,1.9],[13.6,1.5,1.5,1.3],[17.2,1.2,.9,1.7],[19.2,.9,1.1,2.1],[22.6,1.1,1,1.8]])fw(ef,x,y,w,h);for(const x of[8.9,15.4,24.6])pier(ef,x);ef.bx(27,29.4,.05,2.8,z0,z0+.05,'#4a4c50');light(wf,W-5,3.6,1,4,'warm',.7);light(ef,10,3.6,1,4,'warm',.6);

   /* the way in and out: two lanes in, three out, under a grey beam */
   {const M0=55.6,M1=78.4;f.bx(M0,M1,.005,.03,-W+.3,0,'#8b8a86').bx(M0,M1,3.05,3.86,-.75,-.35,'#63656a');f.bx(M0,M0+.06,0,3.86,-W+.3,-.6,'#6a6b6e').bx(M1-.06,M1,0,3.86,-W+.3,-.6,'#6a6b6e').bx(M0,M1,0,3.86,-W+.1,-W+.3,'#3c3d3f');
    for(const x of[65.6,71.6]){for(const z of[-1,-9,-17,-25])f.bx(x-.3,x+.3,0,3.86,z-.35,z+.35,'#d7d5cf').bx(x-.32,x+.32,0,1,z-.37,z+.37,'#5b5d62');}
    const isl=(x,w=.5,z=-3.4,l=7)=>f.bx(x-w,x+w,0,.15,z-l,z,'#d29a22').bx(x-w+.14,x+w-.14,.15,.16,z-l+.14,z-.14,'#8f8e89');
    for(const x of[57,61,65.6]){isl(x);ticket(f,x,-4.5);}for(const x of[57,61])boom(f,x,-6.4,3.3);for(const x of[68.6,71.6]){isl(x);ticket(f,x,-5.2);boom(f,x,-4,x<70?2.5:2.6,1);}
    // ramp up to the decks at the back, and bollards
    f.face([[66,.04,-12],[71,.04,-12],[71,3.4,-27],[66,3.4,-27]],'#a09d95').bx(65.9,66.1,0,2,-27,-12,'#c9c7c0').bx(70.9,71.1,0,2,-27,-12,'#c9c7c0');if(!small)for(let i=0;i<6;i++)f.cyl(72.4,0,-2.4-i*1.5,.09,1.05,'#e0a026',.09,8);
    // the turquoise wall with its big P
    f.bx(74.2,M1,0,3.05,-4,-3.8,'#7cc4ce').bx(74,M1,0,.16,-3.8,-1.3,'#d29a22').bx(74.15,M1,.16,.17,-3.65,-1.45,'#8f8e89');text(f,'P',75.6,1.6,-3.77,2,2.6,'#e9f4f4');
    f.bx(56.1,65,3.14,3.76,-.35,-.3,'#eef0f0');text(f,'ENTRY',57.7,3.45,-.27,2,.46,'#3a5f93',{lit:1});text(f,'TIMES PARKING',60.9,3.45,-.27,3.7,.46,'#1d4fa8',{lit:1});text(f,'ENTRY',64,3.45,-.27,1.8,.46,'#3a5f93',{lit:1});for(const x of[68.6,74.4]){text(f,'EXIT ONLY',x,3.45,-.33,2.9,.5,'#f0f0ec',{lit:1});for(const s of[-1.9,1.9]){oval(f,x+s,3.45,-.35,.48,.48,'#cf2f2b',.03);f.bx(x+s-.16,x+s+.16,3.41,3.49,-.32,-.3,'#f2f2ee');}}
    for(const x of[59,63,68.5,74])for(const z of[-3,-13])light(f,x,3.6,z,5,'white',.6);
    f.bx(64.6,M1+.4,.005,.04,0,5,'#7d7c78');
    // yellow bars across the footpath: paint only, kept off the mapped driveway
    for(let x=55.9;x<78.6;x+=1.35)for(let z=.15;z<5.1;z+=.33){const q=at(f,x+z*.28,0,z+.16);if(nearRoad(q.x,q.z,.25))continue;f.face([[x+z*.28,.05,z],[x+z*.28+.62,.05,z],[x+(z+.33)*.28+.62,.05,z+.33],[x+(z+.33)*.28,.05,z+.33]],'#cf9f33');}}

   /* the blue and black blade signs */
   const blade=(g,arrowS)=>{g.bx(-.75,.75,5.2,15.2,-.16,.16,'#2b2f35').bx(-1.05,1.05,8.4,11.2,-.2,.2,'#1766d2');for(const[z,ry]of[[1,0],[-1,Math.PI]]){const o={ry,lit:1};text(g,'P',0,10.3,.22*z,1.1,1.5,'#f6f8fb',o);text(g,arrowS,0,9,.22*z,1.1,.9,'#f6f8fb',o);text(g,'FOMO',0,13.2,.18*z,3.1,1,'#e9eaec',{ry,rz:Math.PI/2,lit:1,font:'400 '});text(g,'FOMO',-.22,6.8,.18*z,2.2,.48,'#e9eaec',{ry,rz:Math.PI/2,lit:1,font:'400 '});text(g,'CAR PARK',.3,6.8,.18*z,2.2,.4,'#e9eaec',{ry,rz:Math.PI/2,lit:1,font:'400 '});}};
   {const w=f.sub(-.75,0,.75,-Math.PI/4),e=f.sub(L+.75,0,.75,Math.PI/4);blade(w,'\u2192');blade(e,'\u2190');for(const g of[w,e])for(const y of[7.5,12.5])g.beam([0,y,-.15],[0,y,-1],.1,STEEL);}
   {const g=f.sub(64.3,0,1.35,Math.PI/2);g.bx(-.65,.65,6.3,9,-.14,.14,'#1766d2');for(const[z,ry]of[[1,0],[-1,Math.PI]]){text(g,'P',0,8.1,.16*z,1,1.4,'#f6f8fb',{ry,lit:1});text(g,z>0?'\u2190':'\u2192',0,6.95,.16*z,1,.8,'#f6f8fb',{ry,lit:1});}for(const y of[6.9,8.4])f.beam([64.3,y,.1],[64.3,y,.75],.08,STEEL);}

   /* the top deck: shade roofs over four rows of bays, the cross aisle, two lift towers */
   {const y=Y[4],CUT=[54.2,61.8],tone=['#8d959c','#9da5ab','#7f878f','#a9b0b5','#949ca3'];
    const row=(z1,z0,a,e,tilt,skip=[])=>{const n=Math.round((e-a)/2.62),w=(e-a)/n,zc=(z0+z1)/2;for(let i=0;i<n;i++){const x=a+i*w;if(skip.some(([s,t])=>x+w>s&&x<t))continue;const h0=y+2.5+(tilt>0?.35:0),h1=y+2.5+(tilt>0?0:.35);f.face([[x+.06,h0,z0],[x+w-.06,h0,z0],[x+w-.06,h1,z1],[x+.06,h1,z1]],tone[Math.floor(rnd()*5)],'corr');if(i%(small?4:2)===0){f.bx(x-.05,x+.05,y,y+2.55,zc-.05,zc+.05,'#dfe2e3');f.beam([x,h0-.08,z0],[x,h1-.08,z1],.1,'#dfe2e3');}if(!low)line(f,x-.05,x+.05,z0,z1,y);car(f,x+w/2,y,zc,.3,tilt);}f.beam([a,y+2.45,zc],[e,y+2.45,zc],.08,'#dfe2e3');};
    row(-.5,-5.6,.4,L-.4,1);row(-11.7,-17,26,CUT[0],1);row(-17.1,-22.4,26,CUT[0],-1);row(-11.7,-17,CUT[1],L-9.5,1);row(-17.1,-22.4,CUT[1],L-13,-1);row(-28.3,-W+.35,3,CUT[0],-1);row(-28.3,-W+.35,CUT[1],L-3,-1,[[84,93]]);
    for(const x of[14,34,72,92,108]){arrow(f,x,-8.6,y,1);arrow(f,x+6,-25.3,y,-1);}
    if(!small){text(f,'MOTORCYCLE',58,y+.05,-13.3,4.6,.8,'#8d8a80',{rx:-Math.PI/2});text(f,'PARKING ONLY',58,y+.05,-12.3,4.6,.8,'#8d8a80',{rx:-Math.PI/2});for(let i=0;i<5;i++)f.beam([85,y+.02,-29+i*-.8],[92,y+.02,-29.6+i*-.8],.14,'#d8a92f',.02);}
    // lift towers: a white box with a low glazed lobby
    const tw=(x0,x1,a,e,h)=>f.bx(x0,x1,y,y+h,a,e,'#e9e8e4').bx(x0-.1,x1+.1,y+h,y+h+.18,a-.1,e+.1,'#f4f4f1').bx(x0+.4,x1-.4,y+.1,y+2.2,e,e+.05,GL,'glass');tw(17.8,22.4,-17.5,-12.5,4.6);f.bx(22.4,25.4,y,y+2.9,-17.5,-12.5,'#dcdbd6').bx(22.2,25.6,y+2.9,y+3.1,-17.7,-12.3,'#f1f1ee');tw(103.3,109.5,-22.6,-16,4.4);
    f.bx(3.6,12,y+3.1,y+3.35,-18.8,-11.6,'#f1f1ee').bx(4,11.6,y,y+3.1,-18.4,-18.2,'#dcdbd6');for(const x of[4,11.4])for(const z of[-18.3,-12])f.bx(x-.1,x+.1,y,y+3.1,z-.1,z+.1,'#dfe2e3');
    for(const x of[18,58,98])for(const z of[-8.6,-25.3]){f.cyl(x,y,z,.07,4.6,'#d9dcdb',.05,6);f.bx(x-.35,x+.35,y+4.6,y+4.72,z-.12,z+.12,'#c3c8c8');light(f,x,y+4.5,z,9,'white',.7);}}
   put(b,'FOMO Car Park');b=root(0,0);}

  /* ================= Collie Street Car Park: brick arcade of shops with swooping gables, white lattice decks over it ================= */
  {const f=b.wall([-104,954],[-203,937]),L=f.L,W=35.6,BR='#a9573f',CAP='#d9c79c',LAT='#f0f1ef',RD='#b3a78f',MID=18.6,PE=[0,9],PM=[41.9,47.1],PW=[87.2,L];
   const back=f.sub(L,0,-W,Math.PI),F1=4.8,F2=8,F3=11.2,RF=12.5,RB=13.8;
   // white lattice panels: rails and crossed slats on the street, rails only at the back
   const lat=(g,a,e,y,h,z,fine)=>{g.bx(a,e,y-.34,y,z-.25,z,'#d5d6d2');g.bx(a,e,y+h-.12,y+h,z-.08,z+.06,LAT).bx(a,e,y,y+.1,z-.08,z+.06,LAT);const n=fine?5:4;for(let i=1;i<n;i++){const u=y+.1+(h-.22)*i/n;g.bx(a,e,u-.055,u+.055,z-.03,z+.02,LAT);}if(fine&&!small)for(let x=a+.15;x<e;x+=.3)g.bx(x-.055,x+.055,y+.1,y+h-.12,z-.02,z+.03,LAT);};
   // decks: the front half and the back half stand half a storey apart
   for(const y of[F1,F2])f.bx(.3,L-.1,y-.34,y,-MID,-.35,CONC);f.bx(.3,L-.1,F3-.34,F3,-5.2,-.35,CONC);f.bx(.3,L-.1,RF-.36,RF,-MID,-5,RD);const YB=[2.2,5.1,8,10.9,RB];YB.forEach((y,i)=>f.bx(.3,L-.1,y-.36,y,-W,-MID,i===4?RD:CONC));
   f.bx(.3,L-.1,.005,.03,-W,-2.7,'#8b8a86');
   // the long back wall, over the hotel's garden
   for(const y of YB)lat(back,0,L,y,1.05,0,0);for(let i=0;i<=13;i++){const x=Math.min(L-.25,Math.max(.25,i*L/13));back.bx(x-.22,x+.22,0,RB+1,-.5,-.08,LAT);}back.bx(0,L,0,1.9,-.3,-.05,'#cfc8b8');
   // the ends, and a dark wall along the middle so daylight does not show right through
   f.bx(0,.3,0,RF+.9,-MID,-.3,'#cbc4b6','conc').bx(0,.3,0,RB+.9,-W,-MID,'#cbc4b6','conc').bx(L-.3,L,0,RF+.9,-MID,-.3,'#cbc4b6','conc').bx(L-.3,L,0,RB+.9,-W,-MID,'#cbc4b6','conc').bx(.3,L-.3,0,RF-.4,-MID-.1,-MID+.1,'#5d5b56');
   for(let i=1;i<13;i++){const x=i*L/13;for(const z of[-8,-27])f.bx(x-.25,x+.25,0,z>-10?RF-.36:RB-.36,z-.25,z+.25,'#c9c7c0');}
   for(let x=10.5;x<86;x+=2.6)car(f,x,F2,-3.4,.62);for(let x=3;x<L-3;x+=2.6)for(const y of[YB[1],YB[2],YB[3]])car(f,x,y,-W+3,.5,-1);

   /* above the shops: two lattice bands on white posts, then the open frames that lean back to the roof deck */
   for(const[a,e]of[[PE[1],PM[0]],[PM[1],PW[0]]]){lat(f,a,e,F2,1.05,-.5,1);lat(f,a,e,F3,1.1,-.5,1);}
   {const Z=-5;f.bx(.3,L-.3,F3,RF+.95,Z-.2,Z,'#d9d3c6','conc').bx(.3,L-.3,RF+.95,RF+1.03,Z-.26,Z+.06,LAT);for(let i=0;i<=13;i++){const x=Math.min(L-.4,Math.max(.4,i*L/13));if(!(x<PE[1]||x>PW[0]||x>PM[0]-.3&&x<PM[1]+.3)){f.beam([x,F1+.5,-.62],[x,F3+1.35,-.4],.3,LAT,.3);}f.beam([x,F3+1.3,-.45],[x,RF+1.15,Z+.1],.26,LAT,.4);}}

   /* the brick arcade */
   const wave=(a,e,n)=>{const s=(e-a)/n,top=x=>{const t=((x-a)/s)%1,d=Math.min(1,Math.sqrt((2*t-1)**2+.006));return 7.1+1.95*(1-d)**1.75;},m=small?10:20,T=Array.from({length:n*m+1},(_,i)=>[a+i*s/m,top(Math.min(e-1e-4,a+i*s/m))]);
     f.ext([[a,4.15],[e,4.15],...T.slice().reverse()],-.4,.4,BR,'brick');for(let i=0;i<T.length-1;i++)f.face([[T[i][0],T[i][1]+.16,.1],[T[i+1][0],T[i+1][1]+.16,.1],[T[i+1][0],T[i+1][1]+.16,-.5],[T[i][0],T[i][1]+.16,-.5]],CAP).face([[T[i][0],T[i][1]-.03,.1],[T[i+1][0],T[i+1][1]-.03,.1],[T[i+1][0],T[i+1][1]+.16,.1],[T[i][0],T[i][1]+.16,.1]],CAP);
     // soldier course under the coping
     if(!small)for(let i=0;i<T.length-1;i++)f.face([[T[i][0],T[i][1]-.38,.012],[T[i+1][0],T[i+1][1]-.38,.012],[T[i+1][0],T[i+1][1]-.04,.012],[T[i][0],T[i][1]-.04,.012]],'#8f4634');};
   wave(PE[1],PM[0],3);wave(PM[1],PW[0],4);
   const pillar=x=>f.bx(x-.45,x+.45,.75,4.2,-.75,0,BR,'brick').bx(x-.49,x+.49,0,.75,-.79,.03,'#2a2b2c');
   const bays=[];for(const[a,e,n]of[[PE[1],PM[0],6],[PM[1],PW[0],8]])for(let i=0;i<n;i++)bays.push([a+(e-a)*i/n,a+(e-a)*(i+1)/n]);
   new Set([.5,...bays.flat().map(x=>+x.toFixed(2)),L-.5]).forEach(pillar);
   // ceiling of the arcade, paving, and the shopfronts set back behind it
   f.bx(.3,PW[0],4.05,4.2,-2.7,-.4,'#e6e4de').bx(0,L,.01,.05,-2.7,0,'#77766f');f.bx(.3,PW[0],0,4.1,-9,-2.9,'#4b4a47').bx(.3,PW[0],3,4.06,-2.9,-2.66,'#efeee9');
   const NAME={1:'RUSTIC SPOON',2:'HOLY SMOKES',6:'YARNS ON COLLIE',12:'THE PICKLED FAIRY'},shop=(a,e,i)=>{f.bx(a+.1,e-.1,.35,3,-2.9,-2.68,GL,'glass').bx(a+.1,e-.1,.05,.35,-2.9,-2.64,'#d9d8d3');const n=Math.max(2,Math.round((e-a)/1.7));for(let k=0;k<=n;k++){const x=a+.1+(e-a-.2)*k/n;f.bx(x-.05,x+.05,.05,3,-2.7,-2.6,'#e2e2de');}f.bx(a+.6,e-.6,3.2,3.85,-2.66,-2.6,i%2?'#d6d5cf':'#2d2f33');if(NAME[i])text(f,NAME[i],(a+e)/2,3.52,-2.57,Math.min(3.6,e-a-1.4),.42,i%2?'#33363a':'#eceae4',{lit:1});
     // the hanging oval sign and a bulkhead lamp
     if(i===13)return;const x=(a+e)/2;oval(f,x,3.72,.9,1.5,.72,i%3===1?'#26282b':'#eceeee',.12);f.beam([x,4.05,.96],[x,4.6,.96],.04,STEEL);light(f,x,3.6,-1.3,4,'warm',.55);};
   bays.forEach(([a,e],i)=>shop(a,e,i));shop(.9,PE[1],20);
   // glass canopies, stepped and tilted, on steel ribs
   const canopy=(a,e,y,o,rise)=>{f.face([[a,y,.05],[e,y,.05],[e,y+rise,o],[a,y+rise,o]],'#9fbdb6').face([[a,y+.03,.05],[e,y+.03,.05],[e,y+rise+.03,o],[a,y+rise+.03,o]],'#bcd6cf');const n=Math.max(2,Math.round((e-a)/1.25));for(let i=0;i<=n;i++){const x=a+(e-a)*i/n;f.beam([x,y-.08,.02],[x,y+rise-.05,o+.08],.07,STEEL,.16);}f.beam([a,y+rise*.55-.14,o*.55],[e,y+rise*.55-.14,o*.55],.09,STEEL);};
   bays.forEach(([a,e],i)=>canopy(a+.3,e-.1,i%2?5.05:4.45,1.9,.85));canopy(PE[0]+.5,PE[1]-.2,4.9,1.9,.7);canopy(PW[0]+.4,L-.3,5.3,2.1,.8);

   /* three brick pavilions with a lattice in an arch. The west one is the way in and out */
   const arch=(a,e,y0,ys,rise)=>{const c=(a+e)/2,h=(e-a)/2,y=x=>ys+rise*(1-((x-c)/h)**2);return{y,pts:Array.from({length:17},(_,i)=>{const x=a+(e-a)*i/16;return[x,y(x)];})};};
   const pav=(a,e,ia,ie,y0,ys,rise,top,base)=>{const A=arch(ia,ie,y0,ys,rise),sh=new THREE.Shape();sh.moveTo(a,base);sh.lineTo(e,base);sh.lineTo(e,top);sh.lineTo(a,top);sh.lineTo(a,base);const ho=new THREE.Path();ho.moveTo(ia,y0);[...A.pts].forEach(p=>ho.lineTo(...p));ho.lineTo(ie,y0);ho.lineTo(ia,y0);sh.holes.push(ho);f.ext(sh,-.45,.5,BR,'brick');f.bx(a,a+.4,base,top,-4.8,-.4,BR,'brick').bx(e-.4,e,base,top,-4.8,-.4,BR,'brick').bx(a-.06,e+.06,top,top+.2,-.55,.14,CAP);f.bx(ia-.2,ie+.2,y0-.2,ys+rise+.1,-1.4,-1.3,'#3b3c3d');
     const s=small?.5:.34;for(let x=ia+s/2;x<ie;x+=s)f.bx(x-.06,x+.06,y0,A.y(x),-.25,-.15,LAT);for(let y=y0+s/2;y<ys+rise;y+=s){const h=(ie-ia)/2,c=(ia+ie)/2,q=y<=ys?h:h*Math.sqrt(Math.max(0,1-(y-ys)/rise));if(q>.3)f.bx(c-q,c+q,y-.06,y+.06,-.24,-.14,LAT);}
     // voussoirs round the arch
     for(let i=0;i<16;i++){const p=A.pts[i],q=A.pts[i+1];f.face([[p[0],p[1],.065],[q[0],q[1],.065],[q[0],q[1]+.42,.065],[p[0],p[1]+.42,.065]],'#8f4634');}};
   const plate=(x,y,w,h)=>{oval(f,x,y,-.1,w,h,'#9aa6b2',.24);oval(f,x,y,.14,w-.14,h-.14,'#f1f3f3',.04);text(f,'COLLIE STREET',x,y+h*.1,.2,w*.66,h*.2,'#33507f',{font:'600 ',lit:1});text(f,'CAR PARK',x,y-h*.17,.2,w*.68,h*.28,'#33507f',{lit:1});if(!small)for(const d of[0,.12])f.beam([x-w*.16,y+h*.29+d,.19],[x+w*.16,y+h*.33+d,.19],.05,'#8aa0b5',.02);};
   pav(...PW,PW[0]+1.1,L-1.1,7.3,9.5,1.6,12.95,4.3);plate((PW[0]+L)/2,9,4.3,2);pav(...PE,1,PE[1]-1,7.3,9.6,1.4,12.95,4.2);plate(4.5,9.1,3.9,1.85);pav(...PM,PM[0]+.75,PM[1]-.75,8.5,10.1,1.2,12.95,4.2);plate((PM[0]+PM[1])/2,9,2.9,1.3);
   // the middle one: a vaulted glass canopy over an arched doorway
   {const a=PM[0]+.1,e=PM[1]-.1,c=(a+e)/2,n=8,P=i=>{const x=a+(e-a)*i/n;return[x,5+1*(1-((x-c)/(e-a)*2)**2)];};for(let i=0;i<n;i++){const p=P(i),q=P(i+1);f.face([[p[0],p[1],.05],[q[0],q[1],.05],[q[0],q[1]+.25,2],[p[0],p[1]+.25,2]],i%2?'#bcd6cf':'#cfd1a0');if(i%2===0)f.beam([p[0],p[1]-.05,.05],[p[0],p[1]+.2,2.05],.07,STEEL,.14);}for(let i=0;i<n;i++){const p=P(i),q=P(i+1);f.beam([p[0],p[1]+.2,2],[q[0],q[1]+.2,2],.09,STEEL);}
    f.bx(a,e,4.5,4.75,.05,1.9,'#3b4043');f.bx(a+.7,e-.7,.05,2.6,-2.6,-2.55,GL,'glass').bx(c-.04,c+.04,.05,2.6,-2.55,-2.5,DK).bx(a+.9,e-.9,2.75,3.35,-2.55,-2.5,DK);text(f,'SWAN RIVER GELATO',c,3.05,-2.47,2.7,.36,'#eceae4',{lit:1});light(f,c,3.6,-1.3,4,'warm',.6);}
   // the entrance: navy welcome board, entry and no entry, boom gates
   {const a=PW[0],c=(a+L)/2;for(const x of[a+.5,L-.5])f.bx(x-.5,x+.5,.75,4.4,-.9,.02,BR,'brick').bx(x-.54,x+.54,0,.75,-.94,.05,'#2a2b2c');f.bx(a+1,L-1,3.1,4.3,-.9,-.5,'#9aa0a3').bx(a+1,L-1,3.72,4.22,-.5,-.45,'#22304a');text(f,'Welcome to Collie Street Car Park',c,3.97,-.42,7,.38,'#f0f2f4',{font:'600 ',lit:1});f.bx(a+1.6,a+4.2,3.2,3.62,-.5,-.45,'#2b62a8').bx(L-4.3,L-1.7,3.2,3.62,-.5,-.45,'#c3313a');text(f,'ENTRY',a+2.9,3.41,-.42,1.9,.34,'#fff',{lit:1});text(f,'NO ENTRY',L-3,3.41,-.42,2.1,.34,'#fff',{lit:1});
    f.bx(a+1,L-1,0,.02,-MID,0,'#85847f').bx(a+.8,L-.6,.01,.045,0,5.6,'#77766f').bx(a,a+.3,0,4.5,-MID,-.9,'#8d8a83');f.bx(c-.4,c+.4,.02,.16,-9,-2,'#d29a22').bx(c-.27,c+.27,.16,.17,-8.9,-2.1,'#8f8e89').bx(c-.22,c+.22,.16,3.1,-1.6,-1.2,'#b7b9ba');ticket(f,c-.1,-3.4);boom(f,c,-5,4.3,-1);boom(f,c,-6.2,4.3,1);f.bx(a+1,L-1,0,4.4,-MID+.2,-MID+.4,'#3c3d3f');
    for(const[s,x]of[[1,a+2.9],[-1,L-3]]){const Y=.06;f.face([[x-.1,Y,s*1.1+1.9],[x+.1,Y,s*1.1+1.9],[x+.1,Y,-s*.6+1.9],[x-.1,Y,-s*.6+1.9]],'#f0efe9').face([[x-.42,Y,-s*.6+1.9],[x+.42,Y,-s*.6+1.9],[x,Y,-s*1.6+1.9]],'#f0efe9');}for(const x of[a+1.9,a+5])f.face([[x-.12,.055,.4],[x+.12,.055,.4],[x+.12,.055,4.8],[x-.12,.055,4.8]],'#cf9f33');
    for(const z of[-2.5,-9])for(const x of[a+3.4,L-3.4])light(f,x,3.8,z,5,'white',.65);
    // the blue P on the corner and the board on the next pillar
    oval(f,L-.1,4.95,.45,1.75,1.75,'#8f979c',.3);oval(f,L-.1,4.95,.75,1.6,1.6,'#1f4f9c',.03);text(f,'P',L-.1,4.95,.81,1.2,1.3,'#fff',{lit:1});f.bx(a-2.5,a-.7,3.15,4.15,.08,.16,'#1f5fb8');text(f,'P \u2192',a-1.6,3.65,.19,1.3,.7,'#fff',{lit:1});}

   /* the roof deck, empty as in the aerial pictures: two halves, bays down both sides of each, the stair tower and the plant at the far end */
   {const row=(z,a,e,y)=>{for(let x=a;x<=e;x+=2.6)if(!low)line(f,x-.05,x+.05,z-2.4,z+2.4,y);};row(-7.7,10,L-6,RF);row(-MID+2.6,18,72,RF);row(-MID-2.7,16,72,RB);row(-W+2.7,4,L-3,RB);f.bx(.3,L-.3,RF-.3,RB+.55,-MID-.12,-MID+.12,'#d5cebf','conc').bx(.3,L-.3,RB+.55,RB+.62,-MID-.18,-MID+.18,LAT);for(const y of[20,46,70])for(const[a,c]of[[RF,-12],[RB,-26]])f.bx(y-.05,y+.05,a+.01,a+.025,c-6,c+6,'#8f8672');for(const x of[30,60])arrow(f,x,-12,RF,1),arrow(f,x,-27,RB,-1);
    f.bx(75.5,79,RF-.2,RB+4.3,-MID-4,-MID+3.6,'#a87f63','brick').bx(75.3,79.2,RB+4.3,RB+4.5,-MID-4.2,-MID+3.8,'#e7e5de').bx(79,86.5,RB,RB+2.5,-MID-5.4,-MID-.4,'#bdb29d').bx(74,87.4,RB+2.6,RB+2.8,-MID-7.6,-MID+.4,'#dfe1e1','corr');for(const x of[80,87])f.bx(x-.1,x+.1,RB,RB+2.6,-MID-7.3,-MID-7.1,LAT);text(f.sub(79.02,0,-MID+2,Math.PI/2),'P',1.6,RB+2.9,.05,1.2,1.4,'#2b4f86');
    f.bx(10,16.5,RB,RB+2.2,-MID-6,-MID-1,'#c3bba9').bx(9.8,16.7,RB+2.2,RB+2.36,-MID-6.2,-MID-.8,'#dedcd4');if(!small)for(let i=0;i<4;i++)f.bx(10.6+i*1.45,11.7+i*1.45,RB+2.36,RB+3.3,-MID-5,-MID-2.2,'#cdd1d2');for(const[a,c]of[[1,-MID+6.5],[1,-MID-7]])f.bx(a,a+5,RB-.6,RB+.9,c-2.5,c-2.3,'#d5cebf').bx(a,a+5,RF+.02,c<-MID?RB+.05:RF+.05,c-2.3,c+3,'#2e2f30').bx(a+5,a+5.2,RF,RB+.9,c-2.5,c+3,'#d5cebf');
    for(const x of[22,50,70]){f.cyl(x,RB,-MID,.07,5,'#d9dcdb',.05,6);f.bx(x-.1,x+.1,RB+5,RB+5.1,-MID-.5,-MID+.5,'#c3c8c8');light(f,x,RB+4.8,-MID,11,'white',.7);}}
   for(const x of[24,64])light(f,x,F2+2.4,-3,6,'white',.5);for(const x of[20,60])light(f,x,YB[2]+2.3,-W+3,6,'white',.5);

   /* the hotel's function wing beyond the west end, on the same surveyed plot: blank pale walls, tan roof, twelve square rooflights */
   {const g=f,a=L+.1,e=123,z1=-25.4,z0=-38.1,T=12.6;g.bx(a,e,0,T,z0,z1,'#d9d1c0','conc').bx(a-.05,e+.15,T,T+.3,z0-.15,z1+.15,'#c9b79d').bx(a+.2,e-.2,T+.3,T+.36,z0+.2,z1-.2,'#b6a48e','corr');for(let i=0;i<4;i++)for(let k=0;k<3;k++){const x=a+3.4+i*5.2,z=z1-2.6-k*3.7;g.face([[x-1,T+.5,z+.9],[x+1,T+.5,z+.9],[x+1,T+1.35,z-.9],[x-1,T+1.35,z-.9]],'#39424d','glass').bx(x-1,x+1,T+.36,T+1.3,z-1,z-.9,'#d9d5cc');}}
   put(b,'Collie Street Car Park');b=root(0,0);}
}
