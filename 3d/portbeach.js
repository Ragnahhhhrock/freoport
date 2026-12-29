/* Port Beach and Leighton Beach: Coast, Alchemy sauna, the public toilets, the surf club's Port Beach annexe, Fremantle Surf Life Saving Club, the Orange Box,
   the Leighton change rooms and oval, dunes, rock wall, beach paths, flags and parked cars. Plans from OpenStreetMap, looks from photographs (tools/refs/SOURCES.md).
   Coordinates are model metres. Everything set out by scatter is kept off roads, the rail line and the water by clear(). */
export function makePortBeach({small,THREE,K,GY,root,put,at,light,text,flag,offset}){
  const {rnd}=K,WH='#f2f1ec',SH='#dfe3e2',LS='#cdb889',DK='#2f373c',GL='#33464f',TAU=Math.PI*2;
  const clear=(b,x,z,m=.6)=>{const p=at(b,x,0,z);return!onWater(p.x,p.z)&&!nearRoad(p.x,p.z,m);};
  const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};
  const GR=['#6f7d4e','#7f8a5c','#5f7048','#8c9066','#a09c74','#56683f'],pick=a=>a[Math.floor(rnd()*a.length)];
  const lump=(b,x,y,z,r,sy,c,d=0)=>b.put(new THREE.IcosahedronGeometry(r,d).rotateY(rnd()*6).rotateX(rnd()*6).scale(1,sy,1).translate(x,y,z),c);
  const bush=(b,x,z,r)=>lump(b,x,r*.28,z,r,.62,pick(GR));
  const pine=(b,x,z,h)=>{b.cyl(x,0,z,h*.018,h*.9,'#6a5442',h*.006,6);const n=small?8:12;for(let i=0;i<n;i++){const t=i/n;b.cyl(x,h*(.14+t*.76),z,h*.19*(1-t*.86),h*.05,i%2?'#3f6438':'#4b7440',h*.03*(1-t),7);}};
  const brolly=(b,x,z,c,r=1.5)=>b.cyl(x,0,z,.04,2.4,'#d8d5cb',.04,5).cyl(x,2.1,z,r,.5,c,.05,8);
  const table=(b,x,z,c='#a9783f')=>b.box(x,.72,z,1.6,.07,.8,c).box(x,.42,z+.72,1.6,.06,.28,c).box(x,.42,z-.72,1.6,.06,.28,c).box(x,0,z,.12,.72,1.4,'#5b5f61');
  const CAR=['#e9ebea','#e9ebea','#c9cdcf','#8f979b','#3a4046','#23282c','#8c2f2b','#2d5379','#6d7f86','#b9a98a'];
  /* cars the traffic model already parks in these lots */const PARKED=[[2174,-827],[2200,-797],[2239,-812],[1518,-641],[1583,-656]],free=(w,x,z)=>{const p=at(w,x,0,z);return[[-1.1,-2.3],[1.1,-2.3],[-1.1,2.3],[1.1,2.3],[0,0]].every(o=>clear(w,x+o[0],z+o[1],.1))&&PARKED.every(q=>Math.hypot(q[0]-p.x,q[1]-p.z)>5.6);};
  const car=(b,x,z,ry)=>{const c=b.sub(x,.12,z,ry),k=pick(CAR);c.box(0,.28,0,1.78,.6,4.3,k).box(0,.86,-.2,1.6,.6,2.5,'#28323a').box(0,1.4,-.2,1.45,.07,2,k);for(const s of[-1,1])for(const e of[-1.3,1.3])c.box(s*.8,0,e,.24,.6,.6,'#1b1d1f');};
  /* dune fence: pine posts and two wires along a line of points, with gaps where it would meet a road */
  const fence=(b,pts)=>{for(let i=0;i<pts.length-1;i++){const[p,q]=[pts[i],pts[i+1]],L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/2.6));let l=null;for(let k=0;k<=n;k++){const x=p[0]+(q[0]-p[0])*k/n,z=p[1]+(q[1]-p[1])*k/n;if(!clear(b,x,z,.4)||(x>2262&&x<2312&&z>-873&&z<-840)){l=null;continue;}b.cyl(x,0,z,.06,1.1,'#8d7a5c',.05,5);if(l)for(const y of[.5,1])b.beam([l[0],y,l[1]],[x,y,z],.03,'#a9a59a');l=[x,z];}}};

  /* ---------- Coast, 42 Port Beach Road: long white rendered beachfront with banks of three-pane windows, solar roof, garden pergolas to the road.
     Local x runs north along the beach from the south corner, z from the beach (0) to the road (27) ---------- */
  {const b=root(1597.6,-681.3,-.2836),X=67.4,win=(w,x,L,n=3,y=.85,h=2)=>{w.bx(x-L/2,x+L/2,y,y+h,.02,.08,GL,'glass');for(let i=0;i<=n;i++)w.bx(x-L/2+L*i/n-.05,x-L/2+L*i/n+.05,y,y+h,.05,.14,WH);w.bx(x-L/2,x+L/2,y+h*.68,y+h*.68+.06,.05,.13,WH).bx(x-L/2-.1,x+L/2+.1,y-.12,y,0,.25,WH);};
   const beach=b.sub(0,0,0,Math.PI);// faces the sea; local x runs south, so use s(x)
   const s=x=>-x,H=3.9;
   // seafront range, taller north block, roofs behind the parapet
   b.bx(8,48,0,H,0,7.5,WH).bx(48,62,0,H+.55,-.5,20,WH).bx(8,30,0,3.6,7.5,24.5,WH).bx(30,41,0,3.6,7.5,15,WH).bx(30,40,0,3.9,17,25,WH).bx(3.6,8,0,.35,.1,8,'#cfcabd');
   for(const[x0,x1,z0,z1,h]of[[8,48,0,7.5,H],[48,62,-.5,20,H+.55]])b.bx(x0,x1,h,h+.5,z0,z0+.28,WH).bx(x0,x0+.28,h,h+.5,z0,z1,WH).bx(x1-.28,x1,h,h+.5,z0,z1,WH).bx(x0+.3,x1-.3,h,h+.06,z0+.3,z1,SH);
   // south end: hipped iron roof, stepped white roofs over the kitchens
   b.hip(9,29,6.6,14.5,H-.1,2.1,'#c3ccd0',{ov:.1}).hip(10,19,15.5,24,3.6,1.5,'#d9dedd',{ov:.2}).bx(20,30,3.6,4.1,16,24.4,SH).bx(30,40,3.9,4,17,25,SH);
   for(const[x,z]of[[21,19],[25,21],[33,20],[36,23],[27,11.2],[35,10]])b.bx(x-.7,x+.7,4,5.1,z-.6,z+.6,'#cfd4d5').cyl(x+1.3,4,z,.22,1.5,'#b9c0c2',.22,8);
   // solar panels, as seen from the air
   const solar=(x0,x1,z0,z1,y)=>{for(let x=x0;x<x1-1;x+=1.15)for(let z=z0;z<z1-1;z+=1.85)b.bx(x,x+1.05,y,y+.09,z,z+1.72,'#1d2c44','metal');};
   solar(9,47,1.1,4.9,H+.14);solar(33,47,5.1,7.2,H+.14);solar(32,40,9,14.7,3.7);solar(49,54.5,1,8,H+.72);solar(56,61.5,1,6.4,H+.72);
   // beach front: bays between pilasters, glazed doors with a porch in the middle, open terraces at each end
   for(let i=0;i<5;i++)win(beach,s(11.2+i*4.75),3.9);for(const x of[38.3,43.6])win(beach,s(x),4);const nb=beach.sub(0,0,.5);for(const x of[51.3,57.9])win(nb,s(x),5.4,4,.8,2.3);
   for(let i=0;i<=5;i++)beach.bx(s(8.8+i*4.75)-.22,s(8.8+i*4.75)+.22,0,H,0,.16,WH);
   beach.bx(s(35.6),s(32.2),.3,3,.03,.09,GL,'glass').bx(s(36),s(31.8),3.05,3.3,0,1.8,WH);for(const x of[32,33.9,35.8])beach.bx(s(x)-.09,s(x)+.09,0,3.05,1.6,1.78,WH).bx(s(x)-.05,s(x)+.05,0,3,.06,.14,WH);
   beach.bx(s(35.9),s(31.9),0,.3,0,2.2,'#cfcabd').bx(s(35.5),s(32.3),0,.15,2.2,2.9,'#cfcabd');
   for(const[x0,x1,z]of[[3.6,8,0],[62,67,0]]){b.bx(x0,x1,0,.95,z,z+.22,WH).bx(x0,x1,3.1,3.4,z,z+.3,WH);for(const x of[x0+.15,x1-.15])b.bx(x-.18,x+.18,0,3.4,z,z+.36,WH);for(let k=1;k<7;k++)b.bx(x0,x1,3.15,3.3,z+k*1.2-.06,z+k*1.2+.06,WH);b.bx(x0+.3,x1-.3,.95,1.9,z+.08,z+.12,'#a9c4c9');}
   text(beach,'COAST',s(65.6),2.2,.12,2.1,.5,'#eef2f1',{bg:'#22363d',rz:Math.PI/2});text(beach,'COAST',s(4.9),2.2,.12,2.1,.5,'#eef2f1',{bg:'#22363d',rz:Math.PI/2});
   // north end wall towards the car park
   {const w=b.sub(62,0,0,Math.PI/2);w.bx(-19.5,-9.5,.85,3,.02,.08,GL,'glass');for(let k=0;k<=6;k++)w.bx(-19.5+k*10/6-.05,-19.5+k*10/6+.05,.85,3,.05,.13,WH);b.bx(67,67.3,0,1.9,0,26.8,WH);}
   // road-side gardens under white pergolas: gravel, planting, tables, umbrellas and strings of lights
   const PZ=[20.2,26.8];b.bx(41,67,0,.12,7.6,26.8,'#d9d2c0');b.bx(41,46.6,0,1.9,26.6,26.85,WH).bx(50.4,67,0,1.9,26.6,26.85,WH);
   for(const[x0,x1,z0,z1]of[[62.4,66.8,.6,20],[41.4,66.6,PZ[0]+.3,PZ[1]-.2],[41.4,47.6,8,20]]){for(let x=x0;x<=x1+.01;x+=(x1-x0)/Math.max(1,Math.round((x1-x0)/4.2)))for(const z of[z0,z1])b.bx(x-.07,x+.07,0,3,z-.07,z+.07,WH);for(const z of[z0,(z0+z1)/2,z1])b.bx(x0-.1,x1+.1,3,3.2,z-.06,z+.06,WH);for(let x=x0;x<=x1+.01;x+=(x1-x0)/Math.max(1,Math.round((x1-x0)/2.1)))b.bx(x-.05,x+.05,3.02,3.16,z0,z1,WH);}
   for(let i=0;i<(small?26:52);i++){const x=42+rnd()*24.6,z=x>61.8&&rnd()<.4?1+rnd()*18:x<48?8.5+rnd()*17:21+rnd()*5.2;if(x>46.2&&x<50.8&&z>20)continue;lump(b,x,.5,z,.45+rnd()*.45,1,pick(['#3f6a3a','#4f7d44','#5f8a4c','#35582f']));}
   for(const[x,z]of[[43,11],[45.8,15],[43.4,18.6],[53.5,23.6],[57.5,23.4],[61.5,23.6],[64.6,9],[64.6,14]])table(b.sub(0,.1,0),x,z,'#c9a45c');for(const[x,z]of[[44.4,12.8],[55.5,23.5],[64.6,11.5]])brolly(b.sub(0,.1,0),x,z,'#f7f6f0',1.7);
   // planted tunnel entrance with the cut-out steel sign
   {const e=b.sub(48.5,0,26.8);for(const q of[-1,1]){e.bx(q*1.85-.35,q*1.85+.35,0,4.1,-.45,.25,WH).bx(q*1.85-.07,q*1.85+.07,1.4,2.6,.25,.34,'#c9d0d2');e.bx(q*1.7-.25,q*1.7+.25,0,2.6,-6.4,-.5,'#46703d');for(let k=0;k<12;k++)lump(e,q*1.62,.4+rnd()*2.2,-.8-rnd()*5.4,.38,1,pick(['#3f6a3a','#55813f','#7a4a3a']));}
     e.bx(-2.2,2.2,3.1,3.25,-.2,-.05,'#aeb6b8').bx(-2.2,2.2,4.1,4.22,-.2,-.05,'#aeb6b8');text(e,'COAST',0,3.68,.04,3,.8,'#21606b');for(let k=0;k<6;k++)e.bx(-1.9,1.9,2.85,2.98,-1-k,-.92-k,WH);}
   // enclosed playground beside the road
   {const p=b.sub(35.5,0,16);p.bx(-5.2,5.4,0,.08,-.9,.9,'#c98e58');}
   // service yard and the road wall south of the garden
   b.bx(8,30,0,2.1,24.9,25.1,WH);for(const x of[13,18.5])b.bx(x-1.3,x+1.3,.1,2.3,24.5,24.62,'#aab3b6','corr');
   text(b.sub(0,0,25.1),'COAST PORT BEACH',35,3.1,.08,6.4,.7,'#21606b');win(b.sub(0,0,25),35,8,4,.8,1.8);
   for(let x=12;x<60;x+=9)light(b,x,2.2,-1.2,6);light(b,48.5,2.6,24,6);light(b,64.5,2.4,10,5);light(b,44,2.4,14,6);
   pine(b,69.3,1.6,15);for(const[x,z]of[[64.2,24.4],[57.6,25.4],[43.2,25.2]])pine(b,x,z,small?12:12+rnd()*4);put(b,'Coast');}

  /* ---------- Alchemy Saunas: black shipping-container sauna with a full-height window, second box for the cold plunge, deck, lawn, white chairs, screen fence ---------- */
  {const b=root(1597.6,-681.3,-.2836),BK='#1f2325',X0=-1,X1=7.2;
   b.bx(X0,7.4,0,.16,9.2,20.6,'#6d5a48','board').bx(X0,7.4,0,.1,3.6,9.2,'#6f9a4f');
   const box=(x0,x1,z0,z1)=>{b.bx(x0,x1,.16,2.75,z0,z1,BK,'corr').bx(x0-.04,x1+.04,.16,.32,z0-.04,z1+.04,'#111415').bx(x0-.04,x1+.04,2.68,2.82,z0-.04,z1+.04,'#111415');for(const x of[x0,x1])for(const z of[z0,z1])b.bx(x-.09,x+.09,.16,2.82,z-.09,z+.09,'#111415');};
   box(1,7,14.2,16.6);box(4.6,7,17.4,20.4);b.bx(.6,7.2,2.84,2.95,11.6,16.8,'#2b3133');for(const x of[.8,7])b.bx(x-.06,x+.06,.16,2.85,11.7,11.82,BK);
   // glazed front looking over the lawn to the sea, warm timber inside
   const f=b.sub(4,0,14.2,Math.PI);f.bx(-2.6,1.4,.4,2.5,.03,.08,'#b8763c','glass').bx(-2.6,1.4,.4,.95,.09,.13,'#a8673a','board').bx(1.55,2.6,.3,2.55,.03,.09,GL,'glass');for(const x of[-2.6,-.6,1.45,2.6])f.bx(x-.05,x+.05,.3,2.6,.08,.16,'#0f1213');text(f,'alchemy saunas',-.7,2.3,.17,2.6,.26,'#f3e9d8',{font:'400 '});
   // sign panel, ice bath, benches, chairs, plunge shower
   b.bx(-.2,-.05,.16,2.3,12.2,14.2,BK);text(b.sub(-.2,0,13.2,-Math.PI/2),'alchemy',0,1.9,.05,1.5,.34,'#e9dfcd',{font:'400 '});
   b.cyl(2,.16,18.6,1,.85,'#8a6642',1,16,'board').cyl(2,.98,18.6,.86,.04,'#8fc3cf',.86,16).bx(-.2,.5,.16,.6,16.6,19.6,'#8a6642','board');
   for(const[x,z]of[[1.2,5.2],[2.8,4.6],[4.4,5],[5.8,6.2],[2.2,7.4]])b.cyl(x,.1,z,.42,.42,WH,.46,10).cyl(x,.5,z+.28,.42,.4,WH,.48,10);for(const[x,z]of[[.6,8.6],[6.6,8.6]])b.cyl(x,.1,z,.28,.55,'#9aa09c',.42,10),lump(b,x,.85,z,.4,.8,'#b7bd9c');
   for(let x=X0;x<7.4;x+=.32)b.bx(x,x+.25,0,1.7,3.45,3.55,'#8f7a5e');light(b,4,2,12.6,5);light(b,4,1.8,15.4,3);put(b,'Alchemy Saunas');}

  /* ---------- Port Beach public toilets: long pale block under a two-tone white roof, louvred band under the eaves, blue benches, change room with a painted sea wall ---------- */
  {const b=root(1541.9,-656.9,-.3062),X=20,Z=10.4,w0='#dfe1dc';b.bx(.4,X-3.2,0,2.7,.4,Z-.4,w0,'conc').bx(.4,X-3.2,2.7,3.15,.55,Z-.55,'#4a5358');for(let y=2.76;y<3.1;y+=.11)b.bx(.36,X-3.16,y,y+.05,.42,Z-.42,'#8f989b');
   b.gable(0,X-2.8,0,Z,3.2,.85,'#e9ecea',{ov:.25,end:.25,wall:w0,fascia:'#5a6368'});for(let x=2;x<X-4;x+=3)for(const z of[2.6,7.4])b.bx(x,x+1.4,3.62,3.72,z-.7,z+.7,'#cfe0e2');
   const fr=b.sub(0,0,Z-.4),bk=b.sub(X-3,0,.4,Math.PI);for(const[f,L]of[[fr,X-3],[bk,X-3]]){for(const[x,t]of[[4,'GENTS'],[12.6,'LADIES']]){f.bx(x-.55,x+.55,0,2.2,.02,.07,'#39434a').bx(x-1.2,x-.7,0,2.3,0,1.3,w0,'conc');text(f,t,x+1.9,2.05,.05,1.6,.42,'#33464f');}f.bx(8.3-.5,8.3+.5,0,2.15,.02,.08,'#3c5f86');text(f,'♿',8.3,1.5,.1,.5,.5,'#ffffff');for(const x of[6.2,14.8])f.bx(x-.9,x+.9,.42,.5,.25,.7,'#3f86b5').bx(x-.8,x-.7,0,.42,.3,.65,'#5a6368').bx(x+.7,x+.8,0,.42,.3,.65,'#5a6368');}
   // change room at the north end: skillion roof, two charcoal doors, sepia seascape panel
   b.bx(X-3,X-.2,0,2.75,1.6,8.8,'#8f979a','conc');b.face([[X-3.2,3.15,1],[X+.35,2.85,1],[X+.35,2.85,9.4],[X-3.2,3.15,9.4]],'#d6dbda','corr').face([[X+.35,2.65,1],[X+.35,2.65,9.4],[X+.35,2.87,9.4],[X+.35,2.87,1]],'#3f484d');
   {const m=b.sub(X-.2,0,5.2,Math.PI/2);m.bx(-2.1,2.1,.1,.55,.03,.07,'#3a3632').bx(-2.1,2.1,.55,1.35,.03,.06,'#a58f78').bx(-2.1,2.1,1.35,1.42,.03,.065,'#5d5048').bx(-2.1,2.1,1.42,2.5,.03,.06,'#e3d3bd');for(let i=0;i<7;i++)m.bx(-2+rnd()*3,-1+rnd()*3,1.6+i*.12,1.64+i*.12,.055,.068,'#cbb59c');for(let i=0;i<9;i++)lump(m,-1.9+i*.47,.3,.1,.26,.6,'#2c2a28');for(const x of[-2.8,2.8])m.bx(x-.55,x+.55,.05,2.25,.03,.08,'#3b444c');}
   // outdoor showers and tap, bins, bike rails on the beach side
   for(const x of[3,5]){b.bx(x-.9,x+.9,0,.06,-2.4,-.8,'#c9c5b8').cyl(x,0,-1.6,.09,2.3,'#aeb7ba',.09,8).cyl(x,2.2,-1.75,.13,.08,'#8d979b',.13,8);}for(const[x,c]of[[8,'#3d6b45'],[9,'#c9b23a']])b.bx(x-.3,x+.3,0,1.05,-1.5,-.9,c);
   for(let i=0;i<4;i++){const x=12+i*.9;if(clear(b,x,-1.4))b.cyl(x,0,-1.8,.03,.85,'#c3cacd',.03,5).cyl(x,0,-1,.03,.85,'#c3cacd',.03,5).beam([x,.85,-1.8],[x,.85,-1],.06,'#c3cacd');}
   light(b,4,2.4,Z+.6,5);light(b,13,2.4,Z+.6,5);put(b,'Port Beach toilets');}

  /* ---------- Port Beach annexe of Fremantle Surf Life Saving Club: small white store with a roller door, club colours, board rack and shelter ---------- */
  {const b=root(1523.6,-648.4,-1.9106+Math.PI/2);const X=6.2,Z=-9;b.bx(.2,X-.1,0,2.9,Z+.2,-.1,'#eceeea','board').bx(.2,X-.1,0,.5,Z+.15,-.05,'#28487a').gable(.1,X,Z+.1,0,2.9,1,'#f3f4f1',{ov:.3,end:.3,wall:'#eceeea',fascia:'#c8372e'});
   const s=b.sub(0,0,-.1);s.bx(1.4,4.6,0,2.4,.01,.08,'#bfc6c8','corr').bx(1.3,4.7,2.4,2.6,0,.2,'#c8372e');text(s,'FREMANTLE SURF LIFE SAVING',3,3.05,.42,4.6,.38,'#1f3f72',{bg:'#f4cf3a'});
   const e=b.sub(X-.1,0,-4.5,Math.PI/2);e.bx(-3.4,-2.4,0,2.1,.02,.07,'#28487a').bx(-1.2,1.2,1.1,2,.02,.07,GL,'glass');for(let i=0;i<4;i++)e.sub(2.1+i*.5,.35,.25,0).put(new THREE.SphereGeometry(1,8,8).scale(.2,1.05,.05).translate(0,1,0),['#59a7c9','#e9eef0','#e6c23c','#d0483b'][i]);
   light(b,3,2.4,.8,5);put(b,'Surf club annexe');}

  /* ---------- Fremantle Surf Life Saving Club, Leighton: two white-roofed halls on limestone either side of a tall white spine, watch tower and boat bays to the beach, black lettered wall to the road.
     Local x runs north, z from the beach (0) to the road (57) ---------- */
  {const b=root(2268.8,-847.1,-.4804),R='#eef0ee',sea=b.sub(0,0,0,Math.PI);
   // boat hall: roof climbs away from the beach, then runs level to the road
   b.bx(.2,17.8,0,3.3,.2,48.4,LS,'lime');
   for(const x of[.2,17.8])b.face([[x,3.3,.2],[x,3.3,48.4],[x,5.2,48.4],[x,6.6,11],[x,3.5,.2]],LS,'lime');b.face([[.2,3.3,48.4],[17.8,3.3,48.4],[17.8,5.2,48.4],[.2,5.2,48.4]],WH);
   b.face([[-.2,3.5,-.7],[18,3.5,-.7],[18,6.75,11],[-.2,6.75,11]],R,'corr').face([[-.2,6.75,11],[18,6.75,11],[18,5.3,48.9],[-.2,5.3,48.9]],R,'corr').bx(-.25,18.05,3.15,3.55,-.8,-.65,WH);for(const x of[-.25,18.05])b.beam([x,3.4,-.7],[x,6.65,11],.08,WH,.35).beam([x,6.65,11],[x,5.2,48.9],.08,WH,.35);for(let z=15;z<47;z+=6)b.bx(3,15,5.6+(48.9-z)*.038,5.72+(48.9-z)*.038,z,z+.35,'#d6dad9');
   // roller doors open on the rescue boats; high strip windows and planting to the car park side
   for(const x of[4,10.6]){sea.bx(-x-2.7,-x+2.7,.02,2.8,-.16,-.1,'#22282b').bx(-x-2.8,-x+2.8,2.8,3.05,-.2,.45,'#dfe3e2');sea.bx(-x-2.7,-x-2.5,0,2.8,-.2,.1,LS).bx(-x+2.5,-x+2.7,0,2.8,-.2,.1,LS);}
   sea.bx(-17.4,-15.2,0,3,-.18,-.1,'#c2c8c9','corr');{const s=b.sub(.2,0,0,-Math.PI/2);for(let i=0;i<9;i++)s.bx(4+i*4.8,7.2+i*4.8,2.1,2.8,.02,.08,GL,'glass');for(let i=0;i<9;i++)s.bx(4+i*4.8-.15,7.2+i*4.8+.15,2.8,2.95,0,.35,WH);}
   // spine: white blade wall with plant, taller at both ends
   b.bx(17.8,21.2,0,6.9,4.5,50.5,WH).bx(17.8,18.05,6.9,7.7,8,50.5,WH).bx(20.95,21.2,6.9,7.7,8,50.5,WH);for(let z=16;z<46;z+=5.5)b.bx(18.6,20.4,6.9,7.6,z,z+2.8,'#b6bdbf').cyl(19.5,7.6,z+1.4,.6,.15,'#8d979a',.6,12);
   // watch tower: splayed corners, wrap-round windows, club roundel
   {const P=[[16.4,3],[21.6,3],[22.6,4.2],[22.6,8.4],[16.4,8.4]];b.prism(P,0,9.6,WH).prism(offset(P,.35),9.6,9.85,WH).prism(P,6.9,8.3,GL,'glass',.05).prism(P,6.75,6.9,WH,'plain',.14).prism(P,8.3,8.45,WH,'plain',.14);for(const x of[16.4,18.1,19.8,21.6])b.bx(x-.07,x+.07,6.9,8.3,2.88,3,WH);
    const s=b.sub(19,0,2.98,Math.PI);s.put(new THREE.CylinderGeometry(.5,.5,.08,20).rotateX(Math.PI/2).translate(0,9.02,.05),'#27477c').put(new THREE.CylinderGeometry(.32,.32,.1,20).rotateX(Math.PI/2).translate(0,9.02,.06),WH).bx(-.07,.07,8.85,9.2,.1,.13,'#c8372e').bx(-.18,.18,8.98,9.08,.1,.13,'#c8372e');b.cyl(17.4,9.8,6,.04,4.5,'#aeb7ba',.02,5).cyl(21.6,9.8,7.4,.04,3.2,'#aeb7ba',.02,5);flag(b,20.4,9.8,7.8,4.2);}
   // north wing: glazed kiosk level and limestone base with a balcony above on the beach side
   b.bx(21.2,31.9,0,3.3,11,55.4,LS,'lime').bx(21.2,31.9,3.3,6.4,17,55.4,WH).bx(21.2,31.9,3.3,3.5,11,17,'#cfcabd').bx(20.9,32.4,6.4,6.75,12.4,56.2,R).bx(21,32.3,6.75,6.82,12.6,56,SH);
   {const s=b.sub(31.9,0,11,Math.PI);s.bx(.6,8.2,.3,2.7,.02,.08,GL,'glass');for(let i=0;i<=5;i++)s.bx(.6+i*1.52-.05,.6+i*1.52+.05,.3,2.7,.06,.13,DK);s.bx(0,10.7,3.5,4.4,-.1,-.04,'#a9c4c9');for(let i=0;i<=6;i++)s.bx(i*1.78-.04,i*1.78+.04,3.5,4.5,-.12,-.02,'#c3cacd');s.bx(0,10.7,4.45,4.53,-.13,-.01,'#c3cacd').bx(.2,10.5,3.6,6.1,-6.05,-5.98,GL,'glass');for(const x of[.3,5.3,10.4])s.bx(x-.06,x+.06,3.5,6.4,-1.3,-1.18,WH);for(const x of[2.5,5.4,8.2])table(s.sub(0,3.5,0),x,-3.2);
    const n=b.sub(31.9,0,0,Math.PI/2);for(let z=20;z<50;z+=6)n.bx(-z-5,-z,3.7,5.9,.02,.08,GL,'glass'),n.bx(-z-2.6,-z-2.4,3.7,5.9,.05,.13,WH);n.bx(-55.4,-11,3.3,3.5,0,.25,WH);}
   // road end: lettered white pylon, long flat canopy, glass doors, limestone planters
   {const r=b.sub(0,0,0);r.bx(15.6,20.6,0,8.2,49,51.6,WH);const t=b.sub(18.1,0,51.6);['BIB','&','TUC','KER'].forEach((q,i)=>text(t,q,0,6.95-i*1.15,.05,i===1?.8:2.7,1.05,'#1c1f21',{font:'900 '}));text(b.sub(0,0,55.4),'FREMANTLE SURF LIFE SAVING CLUB',26.5,5.6,.86,10,.8,'#27477c');
    b.bx(20.6,32.2,3,3.25,51.6,58.4,WH);for(const x of[21.4,31.6])b.bx(x-.07,x+.07,0,3,58,58.14,'#c3cacd');const g=b.sub(0,0,55.4);g.bx(21.6,28.6,.1,2.9,.02,.08,GL,'glass');for(let i=0;i<=5;i++)g.bx(21.6+i*1.4-.05,21.6+i*1.4+.05,.1,2.9,.06,.13,'#c3cacd');b.bx(28.8,33.4,0,.8,57.2,58.8,LS,'lime');for(let i=0;i<8;i++)lump(b,29.2+i*.55,.95,58,.42,.8,pick(['#a9b08e','#8d9a78','#c9c3a4']));}
   // concrete boat apron, IRBs on trailers, yellow beach buggy, ramp to the sand, side lawn with sails
   b.prism([[-1,-15],[17,-15],[32,-6],[32,10.8],[21.2,10.8],[21.2,3],[-1,0]],0,.07,'#cfcabb','conc').bx(33.6,42.5,0,.1,14,46,'#79a24f').bx(33.2,33.6,0,1.5,13.6,46,LS,'lime').bx(42.5,42.9,0,1.5,13.6,46,LS,'lime').bx(33.2,42.9,0,1.5,46,46.4,LS,'lime');for(const z of[16,21])b.face([[34,2.6,z],[42,3.2,z],[42,2.7,z+4.4],[34,3.3,z+4.4]],'#2a3238');for(const x of[34,42])for(const z of[16,20.4,25.4])b.cyl(x,0,z,.07,3.3,'#c3cacd',.07,6);
   const irb=(x,z,a)=>{const q=b.sub(x,.55,z,a);for(const s of[-.7,.7])q.put(new THREE.CapsuleGeometry(.27,3.1,3,8).rotateX(Math.PI/2).translate(s,.35,0),'#c8302a');q.put(new THREE.TorusGeometry(.7,.27,6,10,Math.PI).rotateX(-Math.PI/2).translate(0,.35,-1.6),'#c8302a').box(0,.1,0,1.2,.12,3.2,'#d7d9d6').box(0,.35,1.7,.35,.8,.35,'#22272a').box(0,-.3,0,.1,.12,4.4,'#aeb7ba');for(const s of[-.85,.85])q.put(new THREE.CylinderGeometry(.27,.27,.18,10).rotateZ(Math.PI/2).translate(s,-.27,.3),'#1c1e20');};irb(4,-4.5,.12);irb(10.6,-3.6,-.08);irb(14.6,-9,.9);
   {const q=b.sub(8,.1,-10.5,.5),Y='#f0bd22';q.box(0,.45,0,1.35,.45,2.5,Y).box(0,.9,-.75,1.3,.25,.95,Y).box(0,1.95,.25,1.35,.1,1.5,Y).cyl(0,2.05,.25,.17,.25,'#f08a22',.17,8);for(const s of[-.6,.6])for(const e of[-.45,.95])q.bx(s-.04,s+.04,.9,1.98,e-.04,e+.04,'#24282a');for(const s of[-.75,.75])for(const e of[-.9,.9])q.put(new THREE.CylinderGeometry(.38,.38,.28,10).rotateZ(Math.PI/2).translate(s,.38,e),'#1c1e20');}
   for(const[x,z]of[[7,0],[24,14],[18,52],[27,57]])light(b,x,2.5,z,7);put(b,'Fremantle Surf Life Saving Club');}

  /* ---------- the Orange Box kiosk: orange corrugated box over an open white verandah, solar roof, orange umbrellas ---------- */
  {const b=root(2335.9,-849.2,1.4098),X=15.6,Z=-10.9,O='#d9512c';// local x runs towards the road, z negative northwards
   b.bx(.3,10.6,0,2.7,Z+.3,-.3,'#e8e6de').bx(.2,X-.2,2.6,2.75,Z+.2,-.2,'#e8e6de');for(const x of[13,X-.3])for(const z of[-.4,-5.4,Z+.4])b.bx(x-.1,x+.1,0,2.7,z-.1,z+.1,WH);
   for(const z of[0,Z])b.face([[0,2.6,z],[X,2.6,z],[X,5.1,z],[0,3.7,z]],O,'corr');b.face([[X,2.6,0],[X,2.6,Z],[X,5.1,Z],[X,5.1,0]],O,'corr').face([[0,2.6,0],[0,2.6,Z],[0,3.7,Z],[0,3.7,0]],O,'corr').face([[-.2,3.75,.25],[X+.25,5.18,.25],[X+.25,5.18,Z-.25],[-.2,3.75,Z-.25]],'#f1f2ef','corr');
   for(let i=0;i<7;i++)for(let j=0;j<4;j++){const x0=3+i*1.7,y=x=>3.75+(x+.2)*.0916+.12;b.face([[x0,y(x0),-1.2-j*2.3],[x0+1.55,y(x0+1.55),-1.2-j*2.3],[x0+1.55,y(x0+1.55),-3.3-j*2.3],[x0,y(x0),-3.3-j*2.3]],'#1d2c44','metal');}
   b.bx(10.55,10.7,.95,2.3,Z+1.5,-1.5,GL,'glass').bx(10.6,11.4,.85,.98,Z+1.4,-1.4,'#b98a55');for(let i=0;i<8;i++){const x=1+i*2.1,z=Z-2.6-(i%2)*2.4;if(clear(b,x,z)&&i!==7&&i!==6)brolly(b,x,z,i%3===2?'#f1efe8':'#e2632f',1.55),table(b,x,z,'#5b4a3c');}text(b.sub(X,0,Z/2,Math.PI/2),'the orange box',0,3.75,.12,6.4,1,'#fff6ea');
   light(b,12.8,2.2,-5.4,6);light(b,5,2.4,Z-3,6);put(b,'The Orange Box');}

  /* ---------- Leighton change rooms: limestone block with a pierced breeze-block frieze under a slatted white roof, open-air showers ---------- */
  {const b=root(2325.8,-862,-.1882-Math.PI*0),L=35.4,D=9.2;b.m=new THREE.Matrix4().makeBasis(new THREE.Vector3(.9812,0,-.1931),new THREE.Vector3(0,1,0),new THREE.Vector3(.1931,0,.9812)).setPosition(2325.5,GY,-862);
   b.bx(.4,L-.4,0,2.2,.5,D-.5,'#d3b79c','lime').bx(.4,L-.4,2.2,3,.6,D-.6,'#efe9dc');for(const[f,n]of[[b.sub(0,0,D-.6),1],[b.sub(L,0,.6,Math.PI),1]])for(let x=.8;x<L-.8;x+=.62)f.bx(x,x+.3,2.35,2.6,.01,.05,'#6d6255').bx(x+.3,x+.6,2.65,2.9,.01,.05,'#6d6255');b.bx(-.2,L+.2,3,3.15,0,D,'#e9ebe8');for(let x=.2;x<L;x+=2.3)b.gable(x,x+1.9,.1,D-.1,3.15,.35,'#f3f4f1',{ov:0,end:0,ridge:0});
   for(const[x,t]of[[6,'WOMEN'],[17.5,'CHANGE'],[29,'MEN']]){const f=b.sub(0,0,D-.5);f.bx(x-.7,x+.7,0,2.2,.01,.06,'#3d3a36');text(f,t,x+2,1.8,.05,1.7,.4,'#5a4a3c');}for(const x of[10,12,24]){b.cyl(x,0,-1.4,.09,2.3,'#aeb7ba',.09,8).bx(x-.7,x+.7,0,.06,-2.1,-.7,'#c9c5b8');}light(b,6,2.6,D+.6,6);light(b,29,2.6,D+.6,6);put(b,'Leighton change rooms');}

  /* ---------- Leighton oval: lawn ringed by a path and low limestone seats, shelters, playground, Norfolk pines, red shared path ---------- */
  {const b=root(0,0),O=[[2362,-852.1],[2370.6,-861.1],[2381.8,-866.4],[2393.1,-867.8],[2404.3,-865.5],[2414.3,-859.8],[2421.9,-851.4],[2426.5,-840.8],[2427.6,-829.5],[2425.1,-818.4],[2419.2,-808.5],[2410.5,-801.2],[2399.9,-796.9],[2388.6,-796],[2376.6,-799.2],[2366.4,-806.4],[2359.3,-816.5],[2356,-828.5],[2356.9,-840.9]];
   const strip=(pts,w,c,y,m=.3)=>{for(const p of pts.slice(1,-1))if(clear(b,p[0],p[1],w/2+m))b.cyl(p[0],y-.03,p[1],w/2,.03,c,w/2,12);for(let i=0;i<pts.length-1;i++){const[p,q]=[pts[i],pts[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(l/3));for(let k=0;k<n;k++){const a=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n],e=[p[0]+(q[0]-p[0])*(k+1)/n,p[1]+(q[1]-p[1])*(k+1)/n];if(![a,e].every(v=>clear(b,v[0],v[1],w/2+m)))continue;const d=l/n,u=[(e[0]-a[0])/d*.12,(e[1]-a[1])/d*.12],v=[-(e[1]-a[1])/d*w/2,(e[0]-a[0])/d*w/2],A=[a[0]-u[0],a[1]-u[1]],E=[e[0]+u[0],e[1]+u[1]];b.face([[A[0]+v[0],y,A[1]+v[1]],[E[0]+v[0],y,E[1]+v[1]],[E[0]-v[0],y,E[1]-v[1]],[A[0]-v[0],y,A[1]-v[1]]],c);}}};
   b.prism(offset(O,3.4),0,.1,'#d9cfb8').prism(O,0,.16,'#6f9a4c');strip([...offset(O,-5),offset(O,-5)[0]],1,'#86ad5d',.18);
   strip([[2137.9,-818.6],[2144.3,-827.2],[2149.5,-843.1],[2154.7,-848.7],[2158.9,-850.9],[2166.3,-852.8],[2171.3,-851.9],[2202.3,-842.7],[2216.9,-850.9],[2222.5,-852],[2228.3,-851],[2234.4,-847.6],[2248.2,-837.5],[2259.8,-827.3],[2277.6,-807.5],[2288.6,-802.2],[2298.5,-799.3],[2313.3,-790.8],[2321.7,-790.4],[2329,-793.6],[2333.7,-798.7],[2337.1,-809.5],[2339.7,-813.3],[2348.1,-819.3],[2352,-820.6]],3.2,'#a4604a',.12);
   strip([[2453.3,-840.5],[2520.3,-853.8],[2534.8,-865],[2552,-874.6],[2576.5,-885.2],[2607.9,-883.9],[2621.6,-890.6],[2635.2,-902]],3.2,'#a4604a',.12);strip([[2428.4,-839.1],[2453.3,-840.5]],3.2,'#a4604a',.12);
   // beach paths
   for(const p of[[[2228.3,-851],[2229.5,-875],[2231.1,-894.2],[2239.7,-914.6]],[[2205.8,-843.9],[2202.2,-852],[2192.4,-863.5],[2191.2,-871.2],[2193.9,-882.9],[2214.3,-915.1]],[[2248.2,-837.5],[2259.3,-850.8],[2276.9,-861.6],[2290.1,-867.5],[2295,-874],[2298.5,-898.7]],[[2367.9,-862.4],[2364.4,-873.1],[2355.8,-908.9]],[[2389.8,-870.5],[2394.9,-918.7]]]){strip(p,2.2,'#e6dcc0',.1);for(const s of[-1.6,1.6])fence(b,p.slice(1).map((q,i)=>{const o=p[i],l=Math.hypot(q[0]-o[0],q[1]-o[1]);return[q[0]-(q[1]-o[1])/l*s,q[1]+(q[0]-o[0])/l*s];}));}
   for(let k=0;k<3;k++){const a0=-2.4+k*1.1;for(let i=0;i<9;i++){const t=a0+i*.09,x=2391.5+Math.cos(t)*(30.2),z=-832+Math.sin(t)*30.2;b.sub(x,0,z,-t).bx(-.3,.3,0,.55,-1.45,1.45,LS,'lime');}}
   for(const[x,z]of[[2365,-843],[2366.5,-826],[2414,-839],[2352.2,-850.6]]){const q=b.sub(x,0,z,.3);q.bx(-2.4,2.4,2.5,2.62,-1.9,1.9,'#eceeea');for(const s of[-2.1,2.1])for(const e of[-1.6,1.6])q.bx(s-.06,s+.06,0,2.5,e-.06,e+.06,'#7c868a');table(q,0,0);}
   {const q=b.sub(2411,.16,-849.5);q.cyl(0,0,0,6,.05,'#d8b98a',6,20).cyl(-1.5,0,0,.1,2.6,'#3d86b5',.1,8).cyl(1.5,0,0,.1,2.6,'#3d86b5',.1,8).cyl(0,2.4,0,2.3,1,'#e2632f',.1,8).box(0,1.3,0,2.4,.12,1.6,'#e8c23c').beam([1.3,1.35,0],[4.2,.15,0],.7,'#d0483b',.1);lump(q,-3.6,.5,1.6,.55,1,'#4f9a5a');}
   for(const[x,z]of[[2357,-801],[2349,-822.8],[2431,-812],[2434,-850],[2346,-806],[2440,-826]])if(clear(b,x,z,2.6))pine(b,x,z,9+rnd()*6);put(b,'Leighton oval');}

  /* ---------- dunes, rock wall, fences, flags, shade and parked cars ---------- */
  {const b=root(0,0),k=small?.45:1,BL=[[[1590,-640],[1528,-636],[1518,-664],[1531,-662],[1606,-690],[1672,-708],[1670,-670]],[[2262,-850],[2286,-866],[2305,-856],[2312,-846],[2330,-800],[2310,-800],[2290,-798],[2264,-846]],[[2322,-800],[2322,-868],[2364,-874],[2392,-872],[2432,-862],[2432,-790],[2360,-792]]];
   const blocked=(x,z)=>BL.some(p=>inP(x,z,p));
   // sand line (model): scrub sits between the car parks or buildings and this line, rocks along it south of the northern car park
   const S=[[1300,-556],[1360,-576],[1420,-636],[1480,-654],[1540,-674],[1600,-694],[1660,-716],[1720,-742],[1780,-776],[1840,-810],[1900,-836],[1960,-862],[2020,-878],[2080,-890],[2140,-902],[2200,-904],[2260,-902],[2320,-900],[2380,-914],[2440,-930],[2500,-946]],line=x=>{for(let i=1;i<S.length;i++)if(x<=S[i][0]){const t=(x-S[i-1][0])/(S[i][0]-S[i-1][0]);return S[i-1][1]+t*(S[i][1]-S[i-1][1]);}return S[S.length-1][1];};
   const gaps=[1532,1575,1631,1672,1760,1846,1900,1968,2050,2110,2214,2239,2298,2356,2394],gap=(x,w)=>gaps.some(g=>Math.abs(g-x)<w);
   const LOT=[[[1380,-576],[1384,-616],[1520,-660],[1532,-640],[1590,-684],[1600,-650],[1410,-580]],[[1660,-664],[1668,-712],[1732,-734],[1748,-686]],[[1786,-706],[1796,-772],[1892,-808],[1904,-776],[1870,-762],[1838,-712]],[[2146,-800],[2150,-846],[2170,-856],[2208,-842],[2232,-852],[2282,-804],[2264,-788],[2210,-786]]],lot=(x,z)=>LOT.some(p=>inP(x,z,p));
   let n=0;for(let i=0;i<14000&&n<1150*k;i++){const x=1420+rnd()*1080,L=line(x),deep=x<1690?9:x<1900?24:x<2130?58:46,z=L+1.5+Math.pow(rnd(),1.25)*deep;if(gap(x,1.9)||blocked(x,z)||lot(x,z)||!clear(b,x,z,2.6)||inBld(x,z))continue;bush(b,x,z,.6+rnd()*(x>1900?1.7:1.1));n++;}
   // landscaped beds between Leighton car park, club and boulevard
   for(let i=0,m=0;i<2500&&m<150*k;i++){const x=2146+rnd()*190,z=-856+rnd()*80;if(blocked(x,z)||!clear(b,x,z,2.2)||lot(x,z)||inBld(x,z)||(x>2262&&x<2334&&z<-800))continue;bush(b,x,z,.6+rnd()*1.2);m++;}
   for(let x=1420;x<1736;x+=small?2.2:1.25){if(gap(x,1.8))continue;for(let j=0;j<2;j++){const xx=x+rnd(),z=line(xx)-.4-j*1.1-rnd()*.8,r=.55+rnd()*.5;if(clear(b,xx,z,1))lump(b,xx,r*.3,z,r,.75,pick(['#d2c29c','#c4b48e','#ddd0ad','#b8a883']));}}
   const F=[];for(let x=1430;x<2440;x+=10)F.push([x,line(x)+(x<1736?1:-.6)]);for(let i=0;i<F.length-1;i++)if(!gap(F[i][0]+5,6.6))fence(b,[F[i],F[i+1]]);
   // timber beach steps through the gaps at Port Beach
   for(const x of[1532,1575,1631,1672]){const z=line(x);for(let i=0;i<9;i++){const zz=z+7-i*1.2;if(!clear(b,x,zz,.8)||(x===1631&&zz>-691))continue;b.box(x-(zz-z)*.29,0,zz,2.4,.14+.02*(8-i),.9,'#9d8763','board');}for(const s of[-1.5,1.5])for(const o of[-3,1,5])if(clear(b,x+s,z+o,.8)&&!(x===1631&&z+o>-691))b.cyl(x+s-o*.29,0,z+o,.09,1.15,'#7d6a4e',.09,6);}
   // patrolled swimming areas: red and yellow flags, shade tent, rescue boards; beach emergency markers
   const patrol=(x,off)=>{const z=line(x)-off,t=.33;for(const s of[-18,18]){const X=x+s,zz=line(X)-off-4;if(!clear(b,X,zz))continue;b.cyl(X,0,zz,.045,3,'#e6e6e0',.035,6).bx(X,X+1.25,2.45,2.95,zz-.02,zz+.02,'#f2c62a').bx(X,X+1.25,1.95,2.45,zz-.02,zz+.02,'#cf3a2c');}
     const q=b.sub(x,0,z,t);if(clear(q,0,0))q.pyr(0,2.1,0,3.2,.9,'#cf3a2c','plain').bx(-1.6,1.6,1.9,2.12,-1.6,1.6,'#f2c62a');for(const s of[-1.5,1.5])for(const e of[-1.5,1.5])q.cyl(s,0,e,.04,2,'#d7dad8',.04,5);for(let i=0;i<3;i++)q.put(new THREE.SphereGeometry(1,8,6).scale(.28,.07,1.5).translate(3+i*.8,.14,0),['#f2c62a','#e9eef0','#cf3a2c'][i]);};
   patrol(1552,12);patrol(2300,22);
   for(let i=0,m=0;i<400&&m<34*k;i++){const x=i%3?2160+rnd()*260:1470+rnd()*220,z=line(x)-(i%3?8+rnd()*30:6+rnd()*14);if(!clear(b,x,z,3)||onWater(x,z-5))continue;if(!(i%3)){pick(GR);rnd();pick(GR);rnd();pick(GR);m++;continue;}/* Port Beach has people with their own umbrellas (3d/beach.js) */const c=pick(['#d0483b','#2f7fb5','#f1c63a','#f3f1ea','#e2632f','#3f9a8a']);b.cyl(x,0,z,.03,1.9,'#e6e2d6',.03,5).cyl(x,1.6,z,1.1,.4,c,.04,8);for(const s of[-.8,.7])b.sub(x+s,0,z-.6,rnd()).bx(-.38,.38,.02,.05,-.9,.9,pick(['#e8e4d8','#5aa0c0','#d98a6a','#e3c65a']));m++;}
   for(const x of[1536,1676,1850,2114,2243,2360]){const z=line(x)+2;if(clear(b,x,z,1))b.bx(x-.05,x+.05,0,1.7,z-.05,z+.05,'#7c868a').bx(x-.3,x+.3,1.1,1.7,z-.07,z-.04,'#2f6b45');}
   // parked cars in the surveyed bays: nose to nose either side of the bay's centre line
   for(const[p,q,hw]of[[[1403,-587.5],[1396.4,-608.4],1],[[1420.8,-593],[1413.9,-614.2],1],[[1438.7,-598],[1431.9,-620],1],[[1455.8,-603.5],[1448.8,-625.4],1],[[1473.3,-609],[1466,-631],1],[[1490.8,-614.6],[1483.4,-636.7],1],[[1507.2,-620],[1499.8,-642],1],[[1688.2,-677.4],[1679.2,-707.6],1],[[1720.6,-688.7],[1710.8,-718.6],1]]){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),w=b.wall(p,q);for(let x=1.9;x<L-1.2;x+=2.6)for(const s of[-1,1]){const z=s*2.45;if(!free(w,x,z))continue;w.bx(x+1.27,x+1.33,.125,.135,z-2.2,z+2.2,'#e3e3dd');if(rnd()<.62)car(w,x,z,s>0?0:Math.PI);}}
   for(const[p,q]of[[[2168,-833],[2206,-818]],[[2216,-807],[2252,-804]],[[2226,-826],[2250,-808]]]){const w=b.wall(p,q);for(let x=1.4;x<w.L-1;x+=2.6)for(const s of[-1,1]){const z=s*2.45;if(rnd()<.6&&free(w,x,z))car(w,x,z,s>0?0:Math.PI);}}
   // coffee van in the south car park
   {const p=[1512.5,-650.5];if(clear(b,p[0],p[1],3)){const q=b.sub(p[0],.12,p[1],-.3);q.box(0,.35,0,4.2,.75,1.75,'#2f7f86').box(0,1.1,0,4.1,.9,1.65,'#f0eee6').box(-.3,1.3,.84,1.8,.6,.06,'#2b3338').box(-.3,1.95,1.3,2,.05,.9,'#e2632f');for(const x of[-1.3,1.3])for(const z of[-.8,.8])q.box(x,0,z,.6,.6,.22,'#1b1d1f');}}
   put(b,'Port Beach dunes');}
}
